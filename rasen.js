// Rasenflächen (Nutzer 29.12.: „ersetze alle rasenflächen durch eine neue textur, da die alte grafisch glitched“).
// Ursache des Flimmerns: Die Kacheln speichern Höhen auf 1 cm gerundet, dadurch liegen Wiese, Rasen, Waldboden und Gebüsch
// (im Bau 0,6 bis 2 cm hoch gestaffelt) in derselben Ebene und die Grafikkarte würfelt je Bild, welche Farbe vorn ist.
// Hier bekommt jede Bodenart beim Laden der Kachel wieder ihre eigene Höhe, und alles Grün eine Grastextur in Weltkoordinaten.
import * as THREE from 'three';
const S2L = c => { c /= 255; return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; };
const F = (r, g, b) => (r << 16) | (g << 8) | b, cm = (c, y) => c * 8 + y;
// alte Farbe -> neue Grundfarbe (die Textur dunkelt im Mittel um rund 12 % ab)
const GRAS = new Map([
  [F(111, 154, 77), [122, 158, 86]],   // Rasen
  [F(109, 138, 74), [118, 149, 83]],   // Böschung
  [F(95, 158, 74), [106, 165, 84]],    // Sportrasen
  [F(147, 165, 92), [150, 169, 97]],   // Wiese
  [F(152, 173, 98), [160, 178, 106]],   // Feld
  [F(95, 140, 69), [104, 144, 78]], [F(85, 128, 63), [104, 144, 78]],   // Waldboden (Laub und Nadel gleich, sie liegen auf derselben Höhe ineinander)
  [F(88, 132, 63), [97, 138, 71]],     // Gebüsch
]);
// Höhe (m) je Bodenart; Schlüssel: Farbe + gespeicherte Höhe in cm. Alles bleibt unter 4 cm, denn ab dort liegen Stege, Plätze und Fahrbahnen
const HOCH = new Map([
  [cm(F(152, 173, 98), 1), -0.010], [cm(F(143, 140, 134), 1), 0], [cm(F(168, 149, 122), 1), 0.003], [cm(F(194, 176, 140), 1), 0.008],
  [cm(F(147, 165, 92), 1), 0.006], [cm(F(111, 154, 77), 1), 0.004], [cm(F(95, 140, 69), 2), 0.011], [cm(F(85, 128, 63), 2), 0.011],
  [cm(F(147, 165, 92), 2), 0.016], [cm(F(111, 154, 77), 2), 0.021], [cm(F(109, 138, 74), 2), 0.021], [cm(F(88, 132, 63), 2), 0.026],
]);
const REST = [null, 0, 0.031, 0.036];   // übrige Farben: 1 cm = befestigt, 2 cm = Sport- und Spielfläche, 3 cm = Wasser

const ART = [...GRAS.keys()];

function textur(aniso) {
  const N = 512, c = document.createElement('canvas'); c.width = c.height = N; const g = c.getContext('2d');
  let sd = 4711; const r = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
  g.fillStyle = '#e0e1db'; g.fillRect(0, 0, N, N);
  const rund = (x, y, R, f) => { for (const a of [-N, 0, N]) for (const b of [-N, 0, N]) if (x + a > -R && x + a < N + R && y + b > -R && y + b < N + R) f(x + a, y + b); };   // nahtlos
  for (let i = 0; i < 90; i++) { const R = 30 + r() * 60, h = r() < 0.5; rund(r() * N, r() * N, R, (x, y) => { const v = g.createRadialGradient(x, y, 0, x, y, R); v.addColorStop(0, h ? 'rgba(255,255,226,.20)' : 'rgba(150,172,128,.22)'); v.addColorStop(1, h ? 'rgba(255,255,226,0)' : 'rgba(150,172,128,0)'); g.fillStyle = v; g.fillRect(x - R, y - R, 2 * R, 2 * R); }); }
  for (let i = 0; i < 5200; i++) {   // Halme: kurze Dreiecke, dunkle zuerst, helle obenauf
    const l = 7 + r() * 11, w = 1.1 + r() * 1.3, a = r() * 6.283, h = i / 5200, t = r(), C = h < 0.55 ? `rgba(${132 + t * 50 | 0},${146 + t * 48 | 0},${122 + t * 44 | 0},.42)` : `rgba(${238 + t * 17 | 0},${241 + t * 14 | 0},${216 + t * 30 | 0},.5)`;
    const dx = Math.cos(a), dy = Math.sin(a); g.fillStyle = C;
    rund(r() * N, r() * N, 20, (x, y) => { g.beginPath(); g.moveTo(x - dy * w, y + dx * w); g.lineTo(x + dy * w, y - dx * w); g.lineTo(x + dx * l, y + dy * l); g.fill(); });
  }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = aniso; return t;
}
export const RASEN = {
  mat: null,
  material(aniso) {
    const m = new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true, side: THREE.DoubleSide }), tex = textur(aniso);
    m.onBeforeCompile = s => {
      s.uniforms.gras = { value: tex };
      s.vertexShader = 'varying vec2 vGras;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vGras = position.xz;');
      s.fragmentShader = 'uniform sampler2D gras; varying vec2 vGras;\n' + s.fragmentShader
        // nah: Halme (Kachel 3,2 m); dazu dieselbe Textur gedreht und groß (41 m) gegen sichtbare Wiederholung
        .replace('#include <color_fragment>', '#include <color_fragment>\n vec3 gA = texture2D( gras, vGras / 3.2 ).rgb, gB = texture2D( gras, vec2( vGras.x * 0.8 - vGras.y * 0.6, vGras.x * 0.6 + vGras.y * 0.8 ) / 41.0 ).rgb;\n diffuseColor.rgb *= gA * ( 0.35 + 0.85 * gB );')
        // ebene Flächen: feste Normale nach oben, sonst rauscht die aus der Tiefe abgeleitete in der Ferne
        .replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\n vec3 gUp = normalize( ( viewMatrix * vec4( 0.0, 1.0, 0.0, 0.0 ) ).xyz ); if ( abs( dot( normal, gUp ) ) > 0.97 ) normal = gUp;');
    };
    return m;
  },
  bau(grp, key, MATS, aniso = 4) {   // nach allen anderen bau(): zieht die Bodenarten auseinander und legt das Grün in ein eigenes Netz
    if (!this.mat) this.mat = this.material(aniso);
    for (const m of [...grp.children]) {
      if (m.isInstancedMesh || m.material !== MATS[0] || !m.geometry?.index || !m.geometry.attributes.color) continue;
      const geo = m.geometry, P = geo.attributes.position.array, C = geo.attributes.color.array, I = geo.index.array, n = P.length / 3, gr = new Uint8Array(n); let da = 0, f = -1, neu, art = 0, c0 = -1, c1 = -1, c2 = -1;
      for (let i = 0; i < n; i++) {
        const k = 3 * i, y = Math.round(P[k + 1] * 100); if ((y < 1 || y > 3) && !(C[k + 1] > C[k] && C[k + 1] > C[k + 2])) continue;   // weder Boden noch grün
        if (C[k] !== c0 || C[k + 1] !== c1 || C[k + 2] !== c2) { c0 = C[k]; c1 = C[k + 1]; c2 = C[k + 2]; f = F(L2S(c0), L2S(c1), L2S(c2)); const q = GRAS.get(f); neu = q && q.map(S2L); art = 1 + ART.indexOf(f); }   // Nachbarpunkte haben meist dieselbe Farbe
        if (y >= 1 && y <= 3) P[k + 1] = HOCH.get(cm(f, y)) ?? REST[y];
        if (neu) { gr[i] = art; da++; C[k] = neu[0]; C[k + 1] = neu[1]; C[k + 2] = neu[2]; }
      }
      if (!da) continue;
      let ng = 0; for (let i = 0; i < I.length; i += 3) if (gr[I[i]]) ng += 3;
      if (!ng) continue;
      if (m === grp.children[0] || da > 2000) glatt(P, I, gr);
      const G = new Uint32Array(ng), R = new Uint32Array(I.length - ng); let a = 0, b = 0;
      for (let i = 0; i < I.length; i += 3) { const z = gr[I[i]]; for (let j = 0; j < 3; j++) if (z) G[a++] = I[i + j]; else R[b++] = I[i + j]; }
      geo.setIndex(new THREE.BufferAttribute(R, 1));
      const g2 = new THREE.BufferGeometry(); g2.setAttribute('position', geo.attributes.position); g2.setAttribute('color', geo.attributes.color); g2.setIndex(new THREE.BufferAttribute(G, 1)); g2.boundingSphere = geo.boundingSphere;
      const q = new THREE.Mesh(g2, this.mat); q.matrixAutoUpdate = false; q.receiveShadow = true; q.userData.rasen = ng / 3; grp.add(q);
    }
  },
};
function L2S(v) { return Math.round((v <= 0.0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - 0.055) * 255); }

// Zerfranste Ränder: Die Umrisse stammen aus einem Pixelraster und haben Zacken und Spitzen. Randpunkte rücken zur Mitte ihrer Nachbarn (höchstens 2,5 m).
// Fest bleiben Punkte an Nachbarflächen anderer Grünarten (sonst entstünden Spalten), am Kachelrand und an langen geraden Kanten.
class Tafel {   // Zahl -> Zahl mit offener Adressierung, etwa fünfmal so schnell wie Map (am Handy zählt jede Millisekunde beim Nachladen)
  constructor(n) { let g = 1024; while (g < n * 2) g *= 2; this.m = g - 1; this.k = new Float64Array(g).fill(-1); this.v = new Int32Array(g); }
  ort(k) { let h = (Math.imul(k - Math.floor(k / 4294967296) * 4294967296 | 0, 0x9E3779B1) ^ Math.imul(k / 4194304 | 0, 0x85EBCA6B)); h = (h ^ (h >>> 15)) & this.m; while (this.k[h] !== -1 && this.k[h] !== k) h = (h + 1) & this.m; return h; }
}
function glatt(P, I, gr) {
  let ne = 0, nv = 0; for (let t = 0; t < I.length; t += 3) if (gr[I[t]] === 1 || gr[I[t]] === 8) ne += 3; if (!ne) return; for (let i = 0; i < gr.length; i++) if (gr[i]) nv++;
  const K = new Tafel(ne), id = new Tafel(nv), art = [], wo = i => (Math.round(P[3 * i] * 20) + 1048576) * 4194304 + Math.round(P[3 * i + 2] * 20) + 1048576, nr = new Int32Array(gr.length).fill(-1), erst = [];
  let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9;
  for (let i = 0; i < gr.length; i++) if (gr[i] && P[3 * i + 1] < 0.04) {
    const w = wo(i), h = id.ort(w); let n; if (id.k[h] === -1) { id.k[h] = w; id.v[h] = n = erst.length; erst.push(i); art.push(gr[i]); } else { n = id.v[h]; if (art[n] !== gr[i]) art[n] = -1; } nr[i] = n;
    if (P[3 * i] < x0) x0 = P[3 * i]; if (P[3 * i] > x1) x1 = P[3 * i]; if (P[3 * i + 2] < z0) z0 = P[3 * i + 2]; if (P[3 * i + 2] > z1) z1 = P[3 * i + 2];
  }
  const N = erst.length;
  for (let t = 0; t < I.length; t += 3) { if (gr[I[t]] !== 1 && gr[I[t]] !== 8) continue; for (let j = 0; j < 3; j++) { const a = nr[I[t + j]], b = nr[I[t + (j + 1) % 3]]; if (a < 0 || b < 0 || a === b) continue; const k = a < b ? a * N + b : b * N + a; const h = K.ort(k); K.k[h] = k; K.v[h]++; } }
  const A = new Int32Array(N).fill(-1), B = new Int32Array(N).fill(-1), zahl = new Uint8Array(N), setz = (a, b) => { if (!zahl[a]) A[a] = b; else if (zahl[a] === 1) B[a] = b; if (zahl[a] < 9) zahl[a]++; };
  for (let h = 0; h <= K.m; h++) if (K.v[h] === 1) { const k = K.k[h]; const a = Math.floor(k / N), b = k % N; setz(a, b); setz(b, a); }
  const X = new Float64Array(N), Z = new Float64Array(N); for (let n = 0; n < N; n++) { const i = erst[n]; X[n] = P[3 * i]; Z[n] = P[3 * i + 2]; }
  const los = []; for (let n = 0; n < N; n++) if (zahl[n] === 2 && art[n] > 0 && X[n] > x0 + 0.1 && X[n] < x1 - 0.1 && Z[n] > z0 + 0.1 && Z[n] < z1 - 0.1
    && Math.hypot(X[A[n]] - X[n], Z[A[n]] - Z[n]) < 14 && Math.hypot(X[B[n]] - X[n], Z[B[n]] - Z[n]) < 14) los.push(n);
  let U = X.slice(), V = Z.slice();
  for (let d = 0; d < 3; d++) { const U2 = U.slice(), V2 = V.slice(); for (const n of los) { U2[n] = U[n] * 0.4 + (U[A[n]] + U[B[n]]) * 0.3; V2[n] = V[n] * 0.4 + (V[A[n]] + V[B[n]]) * 0.3; } U = U2; V = V2; }
  for (const n of los) { const dx = U[n] - X[n], dz = V[n] - Z[n], q = Math.min(1, 2.5 / (Math.hypot(dx, dz) || 1)); X[n] = dx * q; Z[n] = dz * q; zahl[n] = 99; }
  for (let i = 0; i < nr.length; i++) { const n = nr[i]; if (n >= 0 && zahl[n] === 99) { P[3 * i] += X[n]; P[3 * i + 2] += Z[n]; } }
}
