// Büsche und Baumkronen mit mehr Detail (Nutzer 29.12.): nahe Bäume bekommen gewölbte Laubballen, einzelne Zweige und
// Tannen mit Astlagen; weiter weg bleibt die einfache Form mit gleicher Dreieckszahl wie früher.
// Die Bäume der Kacheln bleiben unverändert in ihren Listen. Rund um die Kamera zeichnet ein gemeinsamer Vorrat die Nahform,
// und dieselbe Grenze lässt die einfache Form im Shader verschwinden, daher steht nie beides da und nie nichts.
import * as THREE from 'three';
const zufall = sd => () => (sd = (sd * 16807) % 2147483647) / 2147483647;
const GRENZE = { value: new THREE.Vector3(0, 0, 0) };   // x, z der Mitte, Radius² der Nahform (0 = überall einfache Form)

const GRENZH = { value: new THREE.Vector3(0, 0, 0) };   // dasselbe für Hecken: x, z, Radius; darin sinkt der glatte Körper ein und die Laubballen bilden den Umriss

// Netz aus Dreiecken ohne Index; f: [Position, Helligkeit] je Ecke
function netz(P, C) {
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3));
  g.computeVertexNormals(); g.computeBoundingSphere(); return g;
}
const ton = (C, h, w = 0) => C.push(h * (1 + w), h, h * (1 - w * 0.8));   // w > 0 gelblicher, < 0 bläulicher
// Krone als Hülle mehrerer Kugeln (Laubballen), alles innerhalb der Einheitskugel; busch: unten breiter und flach
function laub(sd, fein, ballen, busch, zweige) {
  const r = zufall(sd), B = [];
  for (let i = 0; i < ballen; i++) {   // gleichmäßig verteilt (goldener Winkel), dazu Streuung
    const y = busch ? -0.45 + 1.2 * (i + 0.5) / ballen : -0.72 + 1.6 * (i + 0.5) / ballen, a = i * 2.39996 + r() * 0.7, h = Math.sqrt(Math.max(0, 1 - y * y));
    const R = 0.4 + r() * 0.13, d = 1 - R; B.push([Math.cos(a) * h * d, y * d, Math.sin(a) * h * d, R]);
  }
  const weite = (x, y, z) => {   // Abstand der Hülle in Richtung (x, y, z)
    let t = 0.58; for (const [bx, by, bz, R] of B) { const p = x * bx + y * by + z * bz, q = p * p - (bx * bx + by * by + bz * bz) + R * R; if (q > 0) t = Math.max(t, p + Math.sqrt(q)); } return t;
  };
  const K = new THREE.IcosahedronGeometry(1, fein).attributes.position.array, P = [], C = [], fest = new Map();
  for (let i = 0; i < K.length; i += 9) {
    const w = (r() - 0.5) * 0.16, hell = 0.94 + r() * 0.14;
    for (let k = 0; k < 9; k += 3) {
      const x = K[i + k], y = K[i + k + 1], z = K[i + k + 2], n = `${x.toFixed(3)},${y.toFixed(3)},${z.toFixed(3)}`;
      let e = fest.get(n); if (!e) { const t = weite(x, y, z); fest.set(n, e = [Math.min(1, t * (0.95 + r() * 0.09)), t]); }
      const t = e[0]; P.push(x * t, busch ? Math.max(-0.9, y * t) : y * t, z * t);
      // Falten zwischen den Ballen und die Unterseite dunkler, oben heller
      ton(C, hell * (0.62 + 0.55 * Math.min(1, Math.max(0, (e[1] - 0.66) / 0.3))) * (0.9 + 0.2 * y), w);
    }
  }
  const v = [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()];
  for (let i = 0; i < zweige; i++) {   // Blattbüschel, die aus der Hülle ragen
    const y = (busch ? -0.5 : -0.85) + (busch ? 1.45 : 1.8) * r(), a = r() * 6.2832, h = Math.sqrt(Math.max(0, 1 - y * y)); v[0].set(Math.cos(a) * h, y, Math.sin(a) * h);
    const t = weite(v[0].x, v[0].y, v[0].z), g = 0.1 + r() * 0.08, w = (r() - 0.5) * 0.25, H = (0.86 + r() * 0.3) * (0.92 + 0.18 * y);
    v[1].set(r() - 0.5, r() - 0.5, r() - 0.5).cross(v[0]).normalize(); v[2].crossVectors(v[0], v[1]);
    const S = Math.min(1.02, t + 0.07), e = [[0, S], [2.1, t - 0.03], [4.2, t - 0.03]].map(([b, d], j) => v[3].copy(v[0]).multiplyScalar(d).addScaledVector(v[1], Math.cos(b) * g * (j ? 0.8 : 1.1)).addScaledVector(v[2], Math.sin(b) * g).toArray());   // liegt schräg auf der Hülle, damit es Licht bekommt
    for (const [j, k, l] of [[0, 1, 2], [0, 2, 1]]) for (const m of [j, k, l]) { P.push(...e[m]); ton(C, m ? H * 0.85 : H * 1.12, w); }
  }
  return netz(P, C);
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
  return netz(P, C);
}
// Ferne Form: 20 bzw. 21 Dreiecke wie bisher, leicht unregelmäßig und unten dunkler
function fern() {
  const r = zufall(77), K = new THREE.IcosahedronGeometry(1, 0).attributes.position.array, P = [], C = [], F = new Map();
  for (let i = 0; i < K.length; i += 3) { const n = `${K[i].toFixed(3)},${K[i + 1].toFixed(3)},${K[i + 2].toFixed(3)}`; if (!F.has(n)) F.set(n, 0.93 + r() * 0.07); for (let k = 0; k < 3; k++) P.push(K[i + k] * F.get(n)); ton(C, 0.96 + 0.16 * K[i + 1]); }
  return netz(P, C);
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
// art: 'fern' = verschwindet im Umkreis der Nahform, 'nah' = Blatttextur je Baum, 'hecke' = Blatttextur auf den Heckenkörpern der Kacheln
function stoff(farbe, art) {
  const m = new THREE.MeshLambertMaterial({ color: farbe, flatShading: true, vertexColors: true, side: art === 'hecke' ? THREE.DoubleSide : THREE.FrontSide });
  m.onBeforeCompile = s => {
    if (art === 'fern') { s.uniforms.kGrenze = GRENZE; s.vertexShader = 'uniform vec3 kGrenze;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n#ifdef USE_INSTANCING\n  vec2 kAb = instanceMatrix[3].xz - kGrenze.xy; if (dot(kAb, kAb) < kGrenze.z) transformed = vec3(0.0);\n#endif'); return; }
    s.uniforms.kBlatt = { value: blatt() }; s.uniforms.kGrenzH = GRENZH;
    s.vertexShader = 'uniform vec3 kGrenzH; varying vec3 vBlatt;\n' + s.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>\n ${art === 'hecke' ? 'transformed.y *= 1.0 - 0.24 * (1.0 - smoothstep(0.8, 1.0, distance(position.xz, kGrenzH.xy) / max(kGrenzH.z, 0.01))); vBlatt = position;' : 'vBlatt = mat3(instanceMatrix) * position;'}`);
    // Textur entlang der Fläche, zu der das Dreieck zeigt; Mittelwert rund 1, daher bleibt die Farbe aus der Ferne gleich
    s.fragmentShader = 'uniform sampler2D kBlatt; varying vec3 vBlatt;\n' + s.fragmentShader.replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
      vec3 kN = abs(inverseTransformDirection(normal, viewMatrix));   // nur zwischen festen Achsen wählen: die Richtung selbst rauscht in der Ferne und ließe das Muster springen
      vec2 kUv = kN.y > 0.6 ? vBlatt.xz : kN.x > kN.z ? vBlatt.zy : vBlatt.xy;
      diffuseColor.rgb *= mix(vec3(1.0), texture2D(kBlatt, kUv / ${art === 'hecke' ? '1.5' : '1.9'}).rgb * 1.52, ${art === 'hecke' ? '0.9' : '0.75'})${art === 'hecke' ? ' * mix(0.62, 1.06, smoothstep(0.0, 1.6, vBlatt.y))' : ''};`);
  };
  m.customProgramCacheKey = () => 'krone-' + art; return m;
}
const NADELFARBE = '#33643a';
const M = { fern: stoff('#ffffff', 'fern'), nadelFern: stoff(NADELFARBE, 'fern'), nah: stoff('#ffffff', 'nah'), nadelNah: stoff(NADELFARBE, 'nah'), hecke: stoff('#ffffff', 'hecke') };

const HECKE = [[63, 107, 48], [76, 122, 54]].map(f => f.map(c => { c /= 255; return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; }));   // Farben der Hecken aus build.py
function hoch(n, c) { n.count = c; if (c) for (const q of [n.instanceMatrix, n.instanceColor]) if (q) { q.clearUpdateRanges(); q.addUpdateRange(0, c * q.itemSize); q.needsUpdate = true; } }

export const KRONE = {
  laub: fern(), nadel: nadel(5, 3, 7, false), mLaub: M.fern, mNadel: M.nadelFern, GRENZE,
  R: [150, 80], MAX: [700, 260],   // Umkreis (m) und Höchstzahl der Nahformen: PC, Handy
  RH: [85, 42], MAXH: [2400, 450], FEIN: [450, 0],   // dasselbe für die Laubballen auf Hecken und Gebüsch; FEIN = so viele der nächsten mit feiner Form
  N: null, H: null, hecken: 0, alt: [1e9, 0, 1e9], T: 0, zahl: 0,
  neu() { this.T = 0; },   // Kachel geladen oder Kronen aus-/eingeblendet: beim nächsten Bild neu wählen
  // je Baum feste Drehung um die Hochachse
  dreh: (x, z) => (Math.abs(x * 3.17 + z * 5.23) % 6.2832),
  bauen(scene, lite) {
    if (this.N) for (const n of [...this.N.flat(), ...this.H]) { scene.remove(n); n.dispose(); n.geometry.dispose(); }
    const f = lite ? 2 : 3, z = lite ? 30 : 60, mach = (g, m, max = this.MAX[lite ? 1 : 0]) => { const n = new THREE.InstancedMesh(g, m, max); n.count = 0; n.frustumCulled = false; n.instanceMatrix.setUsage(THREE.DynamicDrawUsage); if (m === M.nah) n.setColorAt(0, new THREE.Color(1, 1, 1)); scene.add(n); return n; };
    this.N = [[[11, 9], [23, 11], [37, 8], [51, 12]].map(([s, b]) => mach(laub(s, f, b, false, z), M.nah)), [[61, 7], [73, 9], [87, 6]].map(([s, b]) => mach(laub(s, f, b, true, z), M.nah)), [[5, 5], [9, 6]].map(([s, l]) => mach(nadel(s, l, lite ? 10 : 14, true), M.nadelNah))];
    const kh = lite ? 1 : 0; this.H = [1, 2].flatMap(g => [[15, 5], [27, 6], [39, 5]].map(([s, b]) => mach(laub(s, g, b, true, g * 7), M.nah, g > 1 ? this.FEIN[kh] || 1 : this.MAXH[kh])));   // erst grob, dann fein
    this.lite = lite; this.T = 0;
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
  // Laubballen eines Feldes [x, y, z, Radius, Zufall, halbe Höhe …]: entlang der Wände und auf den Deckflächen, höchstens rund 0,5 m über den Umriss hinaus
  ballen(h, k) {
    let L = h.fertig.get(k); if (L) return L; h.fertig.set(k, L = []); const { P, A } = h, W = [], T = [], O = new Map(), ort = q => Math.round(P[q] * 20) * 4194304 + Math.round(P[q + 2] * 20), r = zufall(1 + Math.abs(k) % 2147480000);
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
    for (const [a, b, c] of T) {
      const y = P[a + 1], R = Math.max(0.5, Math.min(1.15, y * 0.42)), F = Math.abs((P[b] - P[a]) * (P[c + 2] - P[a + 2]) - (P[c] - P[a]) * (P[b + 2] - P[a + 2])) / 2; let n = F / (R * R * 4.2); n = Math.floor(n) + (r() < n % 1 ? 1 : 0);
      for (let i = 0; i < n; i++) {
        let s = r(), t = r(); if (s + t > 1) { s = 1 - s; t = 1 - t; } const x = P[a] + (P[b] - P[a]) * s + (P[c] - P[a]) * t, z = P[a + 2] + (P[b + 2] - P[a + 2]) * s + (P[c + 2] - P[a + 2]) * t; let frei = true;
        for (const [p, q] of W) { const dx = P[q] - P[p], dz = P[q + 2] - P[p + 2], f = Math.max(0, Math.min(1, ((x - P[p]) * dx + (z - P[p + 2]) * dz) / (dx * dx + dz * dz || 1))); if (Math.hypot(x - P[p] - dx * f, z - P[p + 2] - dz * f) < R * 0.7) { frei = false; break; } }   // am Rand stehen schon die Kantenballen
        if (frei) { const q = R * (0.95 + r() * 0.4); L.push(x, y - R * 0.75, z, q, r(), q); }
      }
    }
    return L;
  },
  heckenSchritt(x, z, R2, tiles, k) {
    const L = [], max = this.MAXH[k], R = Math.sqrt(Math.max(0, R2));
    if (R2 > 0) for (const t of tiles.values()) if (t.obj) for (const m of t.obj.children) { const h = m.userData.hecke; if (!h) continue;
      const s = m.geometry.boundingSphere; if (s && Math.hypot(s.center.x - x, s.center.z - z) > s.radius + R) continue;
      for (let i = Math.floor((x - R) / 32); i <= Math.floor((x + R) / 32); i++) for (let j = Math.floor((z - R) / 32); j <= Math.floor((z + R) / 32); j++) { const f = i * 65536 + j; if (!h.F.has(f)) continue;
        const B = this.ballen(h, f); for (let o = 0; o < B.length; o += 6) { const d = (B[o] - x) ** 2 + (B[o + 2] - z) ** 2; if (d < R2) L.push([d, B, o]); } }
    }
    L.sort((p, q) => p[0] - q[0]); if (L.length > max) { R2 = (L[max - 1][0] + L[max][0]) / 2; L.length = max; } GRENZH.value.set(x, z, Math.sqrt(Math.max(0, R2)));
    const zahl = [0, 0, 0, 0, 0, 0]; let nr = 0; this.hecken = L.length;
    for (const [, B, o] of L) {
      const j = B[o + 4], v = Math.floor(j * 2.999) + (nr++ < this.FEIN[k] ? 3 : 0), n = this.H[v], c = zahl[v]++, a = j * 37, q = B[o + 3], w = j * 7 % 1, A = n.instanceMatrix.array, i = c * 16, cs = Math.cos(a) * q, sn = Math.sin(a) * q;
      A[i] = cs; A[i + 1] = 0; A[i + 2] = -sn; A[i + 3] = 0; A[i + 4] = 0; A[i + 5] = B[o + 5]; A[i + 6] = A[i + 7] = 0; A[i + 8] = sn; A[i + 9] = 0; A[i + 10] = cs; A[i + 11] = 0; A[i + 12] = B[o]; A[i + 13] = B[o + 1]; A[i + 14] = B[o + 2]; A[i + 15] = 1;
      const h = HECKE[w < 0.35 ? 1 : 0], hell = 1 + w * 0.35; n.instanceColor.array.set([h[0] * hell, h[1] * hell, h[2] * hell], c * 3);
    }
    this.H.forEach((n, v) => hoch(n, zahl[v]));
  },
  schritt(scene, camera, tiles, lite) {
    if (!this.N || this.lite !== lite) this.bauen(scene, lite);
    const { x, y, z } = camera.position, a = this.alt;
    if (Math.abs(x - a[0]) + Math.abs(z - a[2]) + Math.abs(y - a[1]) * 0.5 < 8 && this.T-- > 0) return;
    this.alt = [x, y, z]; this.T = 40;
    const k = lite ? 1 : 0, max = this.MAX[k], h2 = Math.max(0, y - 8) ** 2; let R2 = this.R[k] ** 2 - h2; const L = []; this.heckenSchritt(x, z, this.RH[k] ** 2 - h2, tiles, k);
    if (R2 > 0) { const R = Math.sqrt(R2);
      for (const t of tiles.values()) if (t.obj) for (const m of t.obj.children) {
        if (!m.userData.krone || !m.count) continue; const s = m.boundingSphere; if (s && Math.hypot(s.center.x - x, s.center.z - z) > s.radius + R) continue;
        const A = m.instanceMatrix.array, busch = m.userData.krone[0];
        for (let i = 0; i < m.count; i++) { const dx = A[i * 16 + 12] - x, dz = A[i * 16 + 14] - z, d = dx * dx + dz * dz; if (d < R2) L.push([d, m, i, m.geometry === this.nadel ? 2 : i < busch ? 1 : 0]); }
      }
      if (L.length > max) { L.sort((p, q) => p[0] - q[0]); R2 = (L[max - 1][0] + L[max][0]) / 2; L.length = max; }
    }
    GRENZE.value.set(x, z, Math.max(0, R2)); const zahl = this.N.map(n => n.map(() => 0)); this.zahl = L.length;
    for (const [, m, i, art] of L) {
      const A = m.instanceMatrix.array, o = i * 16, F = this.N[art], v = Math.floor(Math.abs(A[o + 12] * 1.7 + A[o + 14] * 2.3)) % F.length, n = F[v], c = zahl[art][v]++;
      n.instanceMatrix.array.set(A.subarray(o, o + 16), c * 16); if (n.instanceColor) n.instanceColor.array.set(m.instanceColor.array.subarray(i * 3, i * 3 + 3), c * 3);
    }
    this.N.forEach((F, art) => F.forEach((n, v) => hoch(n, zahl[art][v])));
  },
};
