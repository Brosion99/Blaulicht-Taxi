// Büsche und Baumkronen mit mehr Detail (Nutzer 29.12.): gewölbte Laubballen, einzelne Zweige, Tannen mit Astlagen, Büsche statt glatter Heckenblöcke.
// Drei Stufen: fein (nah), mittel (weit), einfach (ganz fern, liegt unverändert in den Kacheln). Damit beim Näherkommen nichts aufploppt
// (Nutzer 29.12.: „nervt sehr“), wandert jede Ecke einer Stufe mit der Entfernung auf die Fläche der nächstgröberen (Attribute ziel, zfarbe).
// Gewechselt wird erst dahinter, wenn beide Formen genau gleich aussehen. Ballen auf Hecken wachsen aus dem Heckenkörper heraus.
import * as THREE from 'three';
const zufall = sd => () => (sd = (sd * 16807) % 2147483647) / 2147483647;
const GRENZE = { value: new THREE.Vector3(0, 0, 0) };   // x, z der Mitte, Radius²: darin zeichnet der Vorrat, die einfache Form der Kachel verschwindet
const GRENZH = { value: new THREE.Vector4(0, 0, 0, 1) };   // Hecken: x, z der Kamera, Beginn und Ende des Übergangs; darin sinkt der glatte Körper ein und die Büsche bilden den Umriss

const ton = (C, h, w = 0) => C.push(h * (1 + w), h, h * (1 - w * 0.8));   // w > 0 gelblicher, < 0 bläulicher
// Netz aus Dreiecken ohne Index; Z, F: Ziel und Farbe am Ende des Übergangs
function netz(P, C, Z, F) {
  const g = new THREE.BufferGeometry(); for (const [n, a] of [['position', P], ['color', C], ['ziel', Z], ['zfarbe', F]]) if (a) g.setAttribute(n, new THREE.Float32BufferAttribute(a, 3));
  g.computeVertexNormals(); g.computeBoundingSphere(); return g;
}
const name = (x, y, z) => `${x.toFixed(3)},${y.toFixed(3)},${z.toFixed(3)}`, kugel = d => new THREE.IcosahedronGeometry(1, d).attributes.position.array;
// Ferne Form: 20 Dreiecke wie früher, leicht unregelmäßig und unten dunkler
const FERN = (() => { const r = zufall(77), K = kugel(0), P = [], C = [], F = new Map(); for (let i = 0; i < K.length; i += 3) { const n = name(K[i], K[i + 1], K[i + 2]); if (!F.has(n)) F.set(n, 0.93 + r() * 0.07); for (let k = 0; k < 3; k++) P.push(K[i + k] * F.get(n)); ton(C, 0.96 + 0.16 * K[i + 1]); } return { d: 0, K, P, C }; })();
// Anteile (a, b, c) der Richtung v am Dreieck o der Kugel K, Summe 1
function anteil(K, o, x, y, z) {
  const [a, b, c, d, e, f, g, h, i] = K.subarray(o, o + 9), A = x * (e * i - f * h) - y * (d * i - f * g) + z * (d * h - e * g), B = a * (y * i - z * h) - b * (x * i - z * g) + c * (x * h - y * g), C = a * (e * z - f * y) - b * (d * z - f * x) + c * (d * y - e * x), S = A + B + C; return [A / S, B / S, C / S];
}
// Ziel jeder Ecke der feineren Stufe auf der gröberen; beide teilen dieselben 20 Flächen, die gröbere Teilung geht in der feineren auf
function ziele(f, g) {
  const Z = [], F = [], nf = (f.d + 1) ** 2 * 9, ng = (g.d + 1) ** 2 * 9;
  for (let o = 0; o < f.K.length; o += 9) {
    const m = [0, 1, 2].map(j => f.K[o + j] + f.K[o + 3 + j] + f.K[o + 6 + j]), a = Math.floor(o / nf) * ng; let best = a, wert = -9;
    for (let q = a; q < a + ng; q += 9) { const t = Math.min(...anteil(g.K, q, ...m)); if (t > wert) { wert = t; best = q; } }
    for (let k = 0; k < 9; k += 3) { const t = anteil(g.K, best, f.K[o + k], f.K[o + k + 1], f.K[o + k + 2]); for (const [V, L] of [[g.P, Z], [g.C, F]]) for (let j = 0; j < 3; j++) L.push(t[0] * V[best + j] + t[1] * V[best + 3 + j] + t[2] * V[best + 6 + j]); }
  }
  return [Z, F];
}
// Krone als Hülle mehrerer Kugeln (Laubballen), alles innerhalb der Einheitskugel; busch: unten breiter und flach. stufen: Teilungen von fein nach grob, ende: letzte Zielform
function laub(sd, stufen, ballen, busch, zweige, ende) {
  const r = zufall(sd), B = [];
  for (let i = 0; i < ballen; i++) {   // gleichmäßig verteilt (goldener Winkel), dazu Streuung
    const y = busch ? -0.45 + 1.2 * (i + 0.5) / ballen : -0.72 + 1.6 * (i + 0.5) / ballen, a = i * 2.39996 + r() * 0.7, h = Math.sqrt(Math.max(0, 1 - y * y));
    const R = 0.4 + r() * 0.13, d = 1 - R; B.push([Math.cos(a) * h * d, y * d, Math.sin(a) * h * d, R]);
  }
  const weite = (x, y, z) => {   // Abstand der Hülle in Richtung (x, y, z)
    let t = 0.58; for (const [bx, by, bz, R] of B) { const p = x * bx + y * by + z * bz, q = p * p - (bx * bx + by * by + bz * bz) + R * R; if (q > 0) t = Math.max(t, p + Math.sqrt(q)); } return t;
  };
  const fest = new Map(), S = stufen.map(d => {
    const K = kugel(d), P = [], C = [];
    for (let i = 0; i < K.length; i += 9) {
      const w = (r() - 0.5) * 0.16, hell = 0.94 + r() * 0.14;
      for (let k = 0; k < 9; k += 3) {
        const x = K[i + k], y = K[i + k + 1], z = K[i + k + 2], n = name(x, y, z);
        let e = fest.get(n); if (!e) { const t = weite(x, y, z); fest.set(n, e = [Math.min(1, t * (0.95 + r() * 0.09)), t]); }
        const t = e[0]; P.push(x * t, busch ? Math.max(-0.9, y * t) : y * t, z * t);
        // Falten zwischen den Ballen und die Unterseite dunkler, oben heller
        ton(C, hell * (0.62 + 0.55 * Math.min(1, Math.max(0, (e[1] - 0.66) / 0.3))) * (0.9 + 0.2 * y), w);
      }
    }
    return { d, K, P, C };
  });
  const netze = S.map((f, i) => { const g = S[i + 1] || ende; return [f.P.slice(), f.C.slice(), ...(g ? ziele(f, g) : [f.P.slice(), f.C.slice()])]; }), [P, C, Z, F] = netze[0];
  const v = [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()];
  for (let i = 0; i < zweige; i++) {   // Blattbüschel, die aus der Hülle ragen
    const y = (busch ? -0.5 : -0.85) + (busch ? 1.45 : 1.8) * r(), a = r() * 6.2832, h = Math.sqrt(Math.max(0, 1 - y * y)); v[0].set(Math.cos(a) * h, y, Math.sin(a) * h);
    const t = weite(v[0].x, v[0].y, v[0].z), g = 0.1 + r() * 0.08, w = (r() - 0.5) * 0.25, H = (0.86 + r() * 0.3) * (0.92 + 0.18 * y);
    v[1].set(r() - 0.5, r() - 0.5, r() - 0.5).cross(v[0]).normalize(); v[2].crossVectors(v[0], v[1]);
    const S = Math.min(1.02, t + 0.07), e = [[0, S], [2.1, t - 0.03], [4.2, t - 0.03]].map(([b, d], j) => v[3].copy(v[0]).multiplyScalar(d).addScaledVector(v[1], Math.cos(b) * g * (j ? 0.8 : 1.1)).addScaledVector(v[2], Math.sin(b) * g).toArray());   // liegt schräg auf der Hülle, damit es Licht bekommt
    for (const [j, k, l] of [[0, 1, 2], [0, 2, 1]]) for (const m of [j, k, l]) { P.push(...e[m]); ton(C, m ? H * 0.85 : H * 1.12, w); Z.push(v[0].x * t * 0.6, v[0].y * t * 0.6, v[0].z * t * 0.6); F.push(1, 1, 1); }   // ziehen sich ins Innere zurück
  }
  return netze.map(n => netz(...n));
}
// Nadelbaum: Astlagen mit gezacktem Saum, Spitze bei y = 1, Saum innerhalb Radius 1
function nadel(sd, lagen, ecken, unten) {
  const r = zufall(sd), P = [], C = [];
  for (let l = 0; l < lagen; l++) {
    const y0 = l / lagen * 0.86, y1 = l === lagen - 1 ? 1 : Math.min(1, y0 + 1.55 / lagen), R = (1 - y0) ** 0.85, dreh = r() * 6, S = [];
    for (let i = 0; i < ecken; i++) { const a = dreh + i / ecken * 6.2832, k = unten ? (i % 2 ? 0.74 : 1) * (0.93 + r() * 0.07) : 1; S.push([Math.cos(a) * R * k, y0 + (unten && i % 2 ? 0.045 : 0) + (unten ? r() * 0.02 : 0), Math.sin(a) * R * k]); }
    for (let i = 0; i < ecken; i++) {
      const A = S[i], B = S[(i + 1) % ecken], w = (r() - 0.5) * 0.12, h = 0.92 + r() * 0.16;
      P.push(...B, ...A, 0, y1, 0); ton(C, h * 1.08, w); ton(C, h * 1.08, w); ton(C, h * 0.68, w);   // Saum hell, unter der nächsten Lage dunkel
      if (unten) { P.push(...A, ...B, 0, y0 + 0.1, 0); for (let k = 0; k < 3; k++) ton(C, k < 2 ? 0.6 : 0.4); }
    }
  }
  if (!unten) return netz(P, C);
  // Übergang: die Zacken wandern auf den Umriss der fernen Form (drei Lagen)
  const Z = [], F = [], fern = y => { let R = 0; for (let l = 0; l < 3; l++) { const a = l / 3 * 0.86, b = l === 2 ? 1 : Math.min(1, a + 1.55 / 3); if (y >= a - 0.001 && y <= b) R = Math.max(R, (1 - a) ** 0.85 * (1 - Math.max(0, y - a) / (b - a))); } return R * 0.95; };
  for (let i = 0; i < P.length; i += 3) { const y = P[i + 1] < 0.07 ? 0 : P[i + 1], h = Math.hypot(P[i], P[i + 2]), k = h > 0.001 ? fern(y) / h : 0; Z.push(P[i] * k, y, P[i + 2] * k); F.push(C[i] * 0.5 + 0.45, C[i + 1] * 0.5 + 0.45, C[i + 2] * 0.5 + 0.45); }
  return netz(P, C, Z, F);
}
// Blatttextur, grau, wird mit der Farbe von Krone oder Hecke malgenommen
let BLATT = null;
function blatt() {
  if (BLATT) return BLATT; const N = 256, c = document.createElement('canvas'); c.width = c.height = N; const g = c.getContext('2d'), r = zufall(1234);
  g.fillStyle = '#8f8f8f'; g.fillRect(0, 0, N, N);
  for (let i = 0; i < 1500; i++) {   // Blätter: spitze Ellipsen, dunkle zuerst, helle obenauf; an den Rändern nahtlos
    const h = i / 1500, l = 6 + r() * 6, w = l * 0.42, a = r() * 6.2832, x = r() * N, y = r() * N, v = 95 + h * 120 + r() * 40 | 0; g.fillStyle = `rgba(${v},${v},${v * 0.94 | 0},.8)`;
    for (const p of [-N, 0, N]) for (const q of [-N, 0, N]) { const X = x + p, Y = y + q; if (X < -14 || X > N + 14 || Y < -14 || Y > N + 14) continue; const u = Math.cos(a), o = Math.sin(a); g.beginPath(); g.moveTo(X - u * l, Y - o * l); g.quadraticCurveTo(X - o * w, Y + u * w, X + u * l, Y + o * l); g.quadraticCurveTo(X + o * w, Y - u * w, X - u * l, Y - o * l); g.fill(); }
  }
  BLATT = new THREE.CanvasTexture(c); BLATT.wrapS = BLATT.wrapT = THREE.RepeatWrapping; BLATT.anisotropy = 4; return BLATT;
}
// art: 'fern' = einfache Form der Kachel, verschwindet im Umkreis des Vorrats; 'nah' = Stufe eines Vorrats mit Übergang; 'wachs' = letzte Stufe der Heckenbüsche, schrumpft in die Hecke; 'hecke' = Heckenkörper der Kacheln
// u: { mitte: x, z der Kamera, Beginn, Ende des Übergangs; innen: x, z, Radius² der feineren Stufe; tex: Ausblenden der Blatttextur }
function stoff(farbe, art, u) {
  const m = new THREE.MeshLambertMaterial({ color: farbe, flatShading: true, vertexColors: true, side: art === 'hecke' ? THREE.DoubleSide : THREE.FrontSide });
  m.onBeforeCompile = s => {
    if (art === 'fern') { s.uniforms.kGrenze = GRENZE; s.vertexShader = 'uniform vec3 kGrenze;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n#ifdef USE_INSTANCING\n  vec2 kAb = instanceMatrix[3].xz - kGrenze.xy; if (dot(kAb, kAb) < kGrenze.z) transformed = vec3(0.0);\n#endif'); return; }
    s.uniforms.kBlatt = { value: blatt() }; const hecke = art === 'hecke';
    if (hecke) { s.uniforms.kGrenzH = GRENZH; s.vertexShader = 'uniform vec4 kGrenzH; varying vec3 vBlatt; varying float vTex;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n transformed.y *= 1.0 - 0.24 * (1.0 - smoothstep(kGrenzH.z, kGrenzH.w, distance(position.xz, kGrenzH.xy))); vBlatt = position; vTex = 1.0;'); }
    else {
      s.uniforms.kMitte = u.mitte; s.uniforms.kInnen = u.innen; s.uniforms.kTexR = u.tex;
      s.vertexShader = 'attribute vec3 ziel, zfarbe; uniform vec4 kMitte; uniform vec3 kInnen; uniform vec2 kTexR; varying vec3 vBlatt; varying float vTex;\n' + s.vertexShader
        .replace('#include <color_vertex>', `vec2 kOrt = instanceMatrix[3].xz, kI = kOrt - kInnen.xy; float kD = distance(kOrt, kMitte.xy), kW = smoothstep(kMitte.z, kMitte.w, kD); vTex = 1.0 - smoothstep(kTexR.x, kTexR.y, kD);
  vColor = mix(color, zfarbe, kW);
#ifdef USE_INSTANCING_COLOR
  vColor *= instanceColor;
#endif`)
        .replace('#include <begin_vertex>', `vec3 transformed = ${art === 'wachs' ? 'position * (1.0 - kW)' : 'mix(position, ziel, kW)'}; vBlatt = mat3(instanceMatrix) * transformed; if (dot(kI, kI) < kInnen.z) transformed = vec3(0.0);`);
    }
    // Textur entlang der Fläche, zu der das Dreieck zeigt; Mittelwert rund 1, daher bleibt die Farbe aus der Ferne gleich
    s.fragmentShader = 'uniform sampler2D kBlatt; varying vec3 vBlatt; varying float vTex;\n' + s.fragmentShader.replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
      vec3 kN = abs(inverseTransformDirection(normal, viewMatrix));   // nur zwischen festen Achsen wählen: die Richtung selbst rauscht in der Ferne und ließe das Muster springen
      vec2 kUv = kN.y > 0.6 ? vBlatt.xz : kN.x > kN.z ? vBlatt.zy : vBlatt.xy;
      diffuseColor.rgb *= mix(vec3(1.0), texture2D(kBlatt, kUv / ${hecke ? '1.5' : '1.9'}).rgb * 1.52, ${hecke ? '0.9' : '0.75'} * vTex)${hecke ? ' * mix(0.62, 1.06, smoothstep(0.0, 1.6, vBlatt.y))' : ''};`);
  };
  m.customProgramCacheKey = () => 'krone-' + art; return m;
}
const NADELFARBE = '#33643a';
const M = { fern: stoff('#ffffff', 'fern'), nadelFern: stoff(NADELFARBE, 'fern'), hecke: stoff('#ffffff', 'hecke') };

const HECKE = [[63, 107, 48], [76, 122, 54]].map(f => f.map(c => { c /= 255; return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; }));   // Farben der Hecken aus build.py
function hoch(n, c) { n.count = c; if (c) for (const q of [n.instanceMatrix, n.instanceColor]) if (q) { q.clearUpdateRanges(); q.addUpdateRange(0, c * q.itemSize); q.needsUpdate = true; } }

const TEXAUS = { value: new THREE.Vector2(1e6, 2e6) };
// Eine Stufe: gemeinsame Netze rund um die Kamera. Der Übergang ist hart Meter vor der Auswahlgrenze sicher fertig (größer als der Kameraweg zwischen zwei Auswahlen), rand Meter davor im Normalfall
class Stufe {
  constructor(scene, geos, max, anteil, rand, hart, art = 'nah', tex = TEXAUS, farbe = '#ffffff') {
    this.u = { mitte: { value: new THREE.Vector4(0, 0, 0, 1) }, innen: { value: new THREE.Vector3(0, 0, 0) }, tex }; this.max = max; this.anteil = anteil; this.rand = rand; this.hart = hart; this.r = 0; this.soll = 0; this.art = art;
    const m = this.stoff = stoff(farbe, art, this.u);
    this.n = geos.map(g => { const n = new THREE.InstancedMesh(g, m, max); n.count = 0; n.frustumCulled = false; n.instanceMatrix.setUsage(THREE.DynamicDrawUsage); if (farbe === '#ffffff') { n.setColorAt(0, new THREE.Color(1, 1, 1)); n.instanceColor.setUsage(THREE.DynamicDrawUsage); } scene.add(n); return n; });
    this.z = geos.map(() => 0);
  }
  leer() { this.z.fill(0); }
  dazu(v, M, o, F, i) { const n = this.n[v], c = this.z[v]++, A = n.instanceMatrix.array, p = c * 16; for (let k = 0; k < 16; k++) A[p + k] = M[o + k]; if (F && n.instanceColor) { const B = n.instanceColor.array; B[c * 3] = F[i]; B[c * 3 + 1] = F[i + 1]; B[c * 3 + 2] = F[i + 2]; } }
  fertig() { this.n.forEach((n, v) => hoch(n, this.z[v])); }
  // jedes Bild: Übergang folgt der Kamera stufenlos und nähert sich langsam seinem Umkreis; über die harte Grenze darf er nie
  bild(x, z) { const s = Math.max(0, this.soll - this.rand), v = Math.max(0.25, s * 0.004); this.r = Math.min(Math.max(0, this.soll - this.hart), this.neu ? s : this.r < s ? Math.min(s, this.r + v) : Math.max(s, this.r - v)); this.neu = false; this.u.mitte.value.set(x, z, this.r * this.anteil, Math.max(0.01, this.r)); }
  zahl() { return this.n.reduce((s, n) => s + n.count, 0); }
  weg(scene) { for (const n of this.n) { scene.remove(n); n.dispose(); n.geometry.dispose(); } this.stoff.dispose(); }
}
// Radius², in dem höchstens max der Abstände² liegen
function grenze(D, n, max, R2) { if (n <= max) return R2; const S = D.slice(0, n).sort(); return (S[max - 1] + S[max]) / 2; }
class Liste { constructor() { this.D = new Float32Array(4096); this.o = []; this.i = []; this.n = 0; } dazu(d, o, i) { if (this.n === this.D.length) { const D = new Float32Array(this.n * 2); D.set(this.D); this.D = D; } this.D[this.n] = d; this.o[this.n] = o; this.i[this.n++] = i; } leer() { this.n = this.o.length = this.i.length = 0; } }

export const KRONE = {
  laub: netz(FERN.P, FERN.C), nadel: nadel(5, 3, 7, false), mLaub: M.fern, mNadel: M.nadelFern, GRENZE, GRENZH,
  // Umkreis in m und Höchstzahl: [PC, Handy]
  WEIT: [480, 360], MAXW: [4500, 2200], NAH: [160, 110], MAXN: [700, 300],   // Bäume und Einzelbüsche, mittlere und feine Stufe
  HW: [230, 180], MAXHW: [6000, 3000], HT: [120, 90], MAXHT: [3000, 1800], HN: [60, 45], MAXHN: [700, 450],   // Hecken: Büsche an den Wänden, Ballen obenauf, beide fein
  S: null, einfach: false, alt: { w: null, n: null }, T: 0, L: new Liste(), LW: new Liste(), LT: new Liste(), sprung: true,
  neu() { this.T = 0; },   // Kachel geladen oder Kronen aus-/eingeblendet: beim nächsten Bild neu wählen
  // je Baum feste Drehung um die Hochachse
  dreh: (x, z) => (Math.abs(x * 3.17 + z * 5.23) % 6.2832),
  bauen(scene, lite) {
    if (this.S) for (const s of Object.values(this.S)) s.weg(scene);
    const k = lite ? 1 : 0, tex = this.tex = { value: new THREE.Vector2(1, 2) }, B = [[11, 9, false], [23, 11, false], [37, 8, false], [51, 12, false], [61, 7, true], [73, 9, true], [87, 6, true]].map(([s, b, u]) => laub(s, [3, 1], b, u, lite ? 40 : 60, FERN)), H = [[15, 5], [27, 6], [39, 5]].map(([s, b]) => laub(s, [lite ? 1 : 2, 0], b, true, lite ? 8 : 14, null));
    this.S = {
      baum: new Stufe(scene, B.map(g => g[1]), this.MAXW[k], 0.55, 30, 20, 'nah', tex), nadel: new Stufe(scene, [[5, 5], [9, 6]].map(([s, l]) => nadel(s, l, lite ? 10 : 14, true)), this.MAXW[k], 0.55, 30, 20, 'nah', tex, NADELFARBE), baumNah: new Stufe(scene, B.map(g => g[0]), this.MAXN[k], 0.5, 13, 8.5, 'nah', tex),
      wand: new Stufe(scene, H.map(g => g[1]), this.MAXHW[k], 0.6, 30, 20, 'wachs'), oben: new Stufe(scene, H.map(g => g[1].clone()), this.MAXHT[k], 0.6, 30, 20, 'wachs'), hNah: new Stufe(scene, H.map(g => g[0]), this.MAXHN[k], 0.45, 13, 8.5),
    };
    this.lite = lite; this.T = 0; this.sprung = true;
  },
  // Hecken und Gebüsch der Kachel (grüne Körper mit glatten Wänden) in ein eigenes Netz mit Blatttextur legen, Dreiecke nach 32-m-Feldern merken
  bau(grp, MATS) {
    for (const m of [...grp.children]) {
      if (m.isInstancedMesh || m.material !== MATS[0] || !m.geometry?.index || !m.geometry.attributes.color) continue;
      const geo = m.geometry, P = geo.attributes.position.array, C = geo.attributes.color.array, I = geo.index.array, ist = i => HECKE.some(h => Math.abs(C[3 * i] - h[0]) < 1e-3 && Math.abs(C[3 * i + 1] - h[1]) < 1e-3 && Math.abs(C[3 * i + 2] - h[2]) < 1e-3);
      let n = 0; const da = new Uint8Array(I.length / 3); for (let i = 0; i < I.length; i += 3) if (ist(I[i])) { da[i / 3] = 1; n += 3; }
      if (!n) continue;
      const A = new Uint32Array(n), R = new Uint32Array(I.length - n), F = new Map(); let a = 0, b = 0;
      for (let i = 0; i < I.length; i += 3) {
        if (!da[i / 3]) { R[b++] = I[i]; R[b++] = I[i + 1]; R[b++] = I[i + 2]; continue; }
        const k = Math.floor(P[3 * I[i]] / 32) * 65536 + Math.floor(P[3 * I[i] + 2] / 32); let l = F.get(k); if (!l) F.set(k, l = []); l.push(a); A[a++] = I[i]; A[a++] = I[i + 1]; A[a++] = I[i + 2];
      }
      geo.setIndex(new THREE.BufferAttribute(R, 1));
      const g = new THREE.BufferGeometry(); g.setAttribute('position', geo.attributes.position); g.setAttribute('color', geo.attributes.color); g.setIndex(new THREE.BufferAttribute(A, 1)); g.boundingSphere = geo.boundingSphere;
      const q = new THREE.Mesh(g, M.hecke); q.matrixAutoUpdate = false; q.receiveShadow = m.receiveShadow; q.castShadow = m.castShadow; q.userData.hecke = { P, A, F, fertig: new Map() }; grp.add(q);
    }
  },
  // Laubballen eines Feldes Matrix, Farbe und Form je Ballen: entlang der Wände und auf den Deckflächen, höchstens rund 0,5 m über den Umriss hinaus
  ballen(h, k) {
    let E = h.fertig.get(k); if (E) return E; const L = []; let grenz = 0; const { P, A } = h, W = [], T = [], O = new Map(), ort = q => Math.round(P[q] * 20) * 4194304 + Math.round(P[q + 2] * 20), r = zufall(1 + Math.abs(k) % 2147480000);
    for (const o of h.F.get(k)) {
      const p = [0, 1, 2].map(j => 3 * A[o + j]), y = p.map(q => P[q + 1]), u = Math.min(...y), v = Math.max(...y);
      if (v - u < 0.3) { T.push(p); continue; }
      for (let j = 0; j < 3; j++) if (y[j] - u > 0.3) O.set(ort(p[j]), Math.max(y[j], O.get(ort(p[j])) || 0));   // Wandhöhe je Ecke, die Oberkante ist absichtlich uneben
      const f = y.findIndex((q, j) => q - u < 0.05 && y[(j + 1) % 3] - u < 0.05); if (f >= 0) W.push([p[f], p[(f + 1) % 3], v, u]);   // Wanddreieck mit der Unterkante
    }
    for (const [a, b, v, u] of W) {
      const dx = P[b] - P[a], dz = P[b + 2] - P[a + 2], l = Math.hypot(dx, dz), va = O.get(ort(a)) ?? v, vb = O.get(ort(b)) ?? v, H = (va + vb) / 2 - u; if (l < 0.25) continue;
      const R = Math.max(0.5, Math.min(1.15, H * 0.42)), nx = dz / l, nz = -dx / l, n = Math.max(1, Math.round(l / (R * 1.15)));   // (nx, nz) zeigt ins Innere
      if (l < R && r() > l / R) continue;
      for (let i = 0; i < n; i++) {   // je ein Busch vom Boden bis zur Oberkante, dicht genug, dass die glatte Wand dahinter verschwindet
        const t = Math.min(1, (i + r() * 0.35) / n), q = R * (0.92 + r() * 0.28), e = q * 0.45, hh = va + (vb - va) * t - u; L.push(P[a] + dx * t + nx * e, u + hh * 0.44, P[a + 2] + dz * t + nz * e, q, r(), hh * (0.57 + r() * 0.1));
      }
    }
    grenz = L.length / 6;
    for (const [a, b, c] of T) {
      const y = P[a + 1], R = Math.max(0.5, Math.min(1.15, y * 0.42)), F = Math.abs((P[b] - P[a]) * (P[c + 2] - P[a + 2]) - (P[c] - P[a]) * (P[b + 2] - P[a + 2])) / 2; let n = F / (R * R * 4.2); n = Math.floor(n) + (r() < n % 1 ? 1 : 0);
      for (let i = 0; i < n; i++) {
        let s = r(), t = r(); if (s + t > 1) { s = 1 - s; t = 1 - t; } const x = P[a] + (P[b] - P[a]) * s + (P[c] - P[a]) * t, z = P[a + 2] + (P[b + 2] - P[a + 2]) * s + (P[c + 2] - P[a + 2]) * t; let frei = true;
        for (const [p, q] of W) { const dx = P[q] - P[p], dz = P[q + 2] - P[p + 2], f = Math.max(0, Math.min(1, ((x - P[p]) * dx + (z - P[p + 2]) * dz) / (dx * dx + dz * dz || 1))); if (Math.hypot(x - P[p] - dx * f, z - P[p + 2] - dz * f) < R * 0.7) { frei = false; break; } }   // am Rand stehen schon die Kantenballen
        if (frei) { const q = R * (0.95 + r() * 0.4); L.push(x, y - R * 0.75, z, q, r(), q); }
      }
    }
    const n = L.length / 6; E = { n, wand: grenz, M: new Float32Array(n * 16), F: new Float32Array(n * 3), v: new Uint8Array(n) };
    for (let i = 0; i < n; i++) {
      const o = i * 6, j = L[o + 4], a = j * 37, q = L[o + 3], w = j * 7 % 1, cs = Math.cos(a) * q, sn = Math.sin(a) * q, h = HECKE[w < 0.35 ? 1 : 0], hell = 1 + w * 0.35;
      E.M.set([cs, 0, -sn, 0, 0, L[o + 5], 0, 0, sn, 0, cs, 0, L[o], L[o + 1], L[o + 2], 1], i * 16); E.F.set([h[0] * hell, h[1] * hell, h[2] * hell], i * 3); E.v[i] = Math.floor(j * 2.999);
    }
    h.fertig.set(k, E); return E;
  },
  // weite Auswahl der Bäume
  baeume(x, z, h2, tiles, k) {
    const { baum, nadel } = this.S, L = this.L; L.leer(); let R2 = Math.max(0, this.WEIT[k] ** 2 - h2); const R = Math.sqrt(R2);
    if (R2 > 0) for (const t of tiles.values()) if (t.obj) for (const m of t.obj.children) {
      if (!m.userData.krone || !m.count) continue; const s = m.boundingSphere; if (s && Math.hypot(s.center.x - x, s.center.z - z) > s.radius + R) continue;
      const A = m.instanceMatrix.array; for (let i = 0, e = m.count; i < e; i++) { const dx = A[i * 16 + 12] - x, dz = A[i * 16 + 14] - z, d = dx * dx + dz * dz; if (d < R2) L.dazu(d, m, i); }
    }
    R2 = grenze(L.D, L.n, this.MAXW[k], R2); baum.leer(); nadel.leer();
    for (let q = 0; q < L.n; q++) { if (L.D[q] >= R2) continue; const m = L.o[q], i = L.i[q], A = m.instanceMatrix.array, w = Math.floor(Math.abs(A[i * 16 + 12] * 1.7 + A[i * 16 + 14] * 2.3)); if (m.geometry === this.nadel) nadel.dazu(w % 2, A, i * 16); else baum.dazu(i < m.userData.krone[0] ? 4 + w % 3 : w % 4, A, i * 16, m.instanceColor.array, i * 3); }
    baum.fertig(); nadel.fertig(); GRENZE.value.set(x, z, R2); baum.soll = nadel.soll = Math.sqrt(R2);
  },
  // weite Auswahl der Heckenbüsche; neue Felder werden auf mehrere Bilder verteilt (sie liegen am Rand und sind dort noch unsichtbar). false = noch nicht alle da
  hecken(x, z, h2, tiles, k) {
    const { wand, oben } = this.S, W = this.LW, T = this.LT; W.leer(); T.leer(); let W2 = Math.max(0, this.HW[k] ** 2 - h2), T2 = Math.max(0, this.HT[k] ** 2 - h2), rest = this.sprung ? 1e9 : 4, ganz = true; const R = Math.sqrt(W2);
    if (W2 > 0) for (const t of tiles.values()) if (t.obj) for (const m of t.obj.children) { const h = m.userData.hecke; if (!h) continue;
      const s = m.geometry.boundingSphere; if (s && Math.hypot(s.center.x - x, s.center.z - z) > s.radius + R) continue;
      for (let i = Math.floor((x - R) / 32); i <= Math.floor((x + R) / 32); i++) for (let j = Math.floor((z - R) / 32); j <= Math.floor((z + R) / 32); j++) { const f = i * 65536 + j; if (!h.F.has(f)) continue;
        if (!h.fertig.has(f) && rest-- <= 0) { ganz = false; continue; }
        const B = this.ballen(h, f); for (let o = 0; o < B.n; o++) { const d = (B.M[o * 16 + 12] - x) ** 2 + (B.M[o * 16 + 14] - z) ** 2; if (o < B.wand) { if (d < W2) W.dazu(d, B, o); } else if (d < T2) T.dazu(d, B, o); } }
    }
    W2 = grenze(W.D, W.n, this.MAXHW[k], W2); T2 = grenze(T.D, T.n, this.MAXHT[k], T2);
    for (const [S, L, R2] of [[wand, W, W2], [oben, T, T2]]) { S.leer(); for (let q = 0; q < L.n; q++) if (L.D[q] < R2) { const B = L.o[q], o = L.i[q]; S.dazu(B.v[o], B.M, o * 16, B.F, o * 3); } S.fertig(); S.soll = Math.sqrt(R2); }
    return ganz;
  },
  // feine Stufe aus dem, was die weiten schon gewählt haben; quellen: Stufen, deren Formen dieselbe Nummer haben
  nah(S, quellen, x, z, R2, max) {
    const L = this.L2 || (this.L2 = new Liste()); L.leer();
    for (const q of quellen) for (const n of q.n) { const A = n.instanceMatrix.array; for (let i = 0; i < n.count; i++) { const d = (A[i * 16 + 12] - x) ** 2 + (A[i * 16 + 14] - z) ** 2; if (d < R2) L.dazu(d, n, i); } }
    R2 = Math.max(0, grenze(L.D, L.n, max, R2)); S.leer(); for (let q = 0; q < L.n; q++) if (L.D[q] < R2) { const n = L.o[q], i = L.i[q]; S.dazu(quellen.find(s => s.n.includes(n)).n.indexOf(n), n.instanceMatrix.array, i * 16, n.instanceColor.array, i * 3); }
    S.fertig(); S.soll = Math.sqrt(R2); for (const q of quellen) q.u.innen.value.set(x, z, R2);
  },
  // vor jedem Bild
  schritt(scene, camera, tiles, lite) {
    if (this.einfach) { if (this.S) { for (const s of Object.values(this.S)) s.weg(scene); this.S = null; GRENZE.value.set(0, 0, 0); GRENZH.value.set(0, 0, 0, 0.01); } return; }
    if (!this.S || this.lite !== lite) this.bauen(scene, lite);
    const { x, y, z } = camera.position, k = lite ? 1 : 0, S = this.S, weg = a => a ? Math.hypot(x - a[0], z - a[2]) + Math.abs(y - a[1]) * 0.5 : 1e9, h2 = Math.max(0, y - 25) ** 2, w = weg(this.alt.w);
    if (w > 150) this.sprung = true;   // versetzt statt gefahren
    let neu = false; if (w > 18 || this.T <= 0) { this.alt.w = [x, y, z]; this.T = 90; this.baeume(x, z, h2, tiles, k); if (!this.hecken(x, z, h2, tiles, k)) this.T = 3; neu = true; } else this.T--;
    if (neu || weg(this.alt.n) > 7) { this.alt.n = [x, y, z]; this.nah(S.baumNah, [S.baum], x, z, Math.max(0, Math.min(this.NAH[k], S.baum.soll * 0.5) ** 2 - h2), this.MAXN[k]); this.nah(S.hNah, [S.wand, S.oben], x, z, Math.max(0, Math.min(this.HN[k], S.wand.soll * 0.5, S.oben.soll * 0.5) ** 2 - h2), this.MAXHN[k]); }
    for (const s of Object.values(S)) { if (this.sprung) s.neu = true; s.bild(x, z); } this.sprung = false;
    this.tex.value.set(S.baum.r * 0.4, Math.max(0.01, S.baum.r * 0.95)); GRENZH.value.set(x, z, S.wand.r * 0.6, Math.max(0.01, S.wand.r));
  },
};
