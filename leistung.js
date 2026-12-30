// Leistung (Nutzer 30.12.): nur zeichnen, was im Blickfeld liegt, und schwere Rechnungen in einen Hintergrundprozess legen. Am Aussehen ändert sich nichts.
// 1. Kleinteile der ganzen Stadt (Laternen, Schilder, Räder, Bänke …) und Bäume: aus Feldern von 125 m wählt schritt() die sichtbaren aus und zeichnet nur diese.
//    Die ursprünglichen Netze bleiben als Datenquelle erhalten (Ampelfarben, kronen.js, Tauben), werden aber selbst nicht gezeichnet.
// 2. Große Netze der Kacheln: das Dreiecksverzeichnis wird räumlich sortiert und in Stücke geteilt, die einzeln aus dem Bild fallen können (Kinder mit userData.teil).
// 3. Entpacken der Kacheln und Sortieren laufen im Hintergrund (Worker); geht das nicht, rechnet dieselbe Funktion hier.
// 4. Neue Kacheln gehen in kleinen Portionen an die Grafikkarte.
import * as THREE from 'three';
import { farbrechner } from './fassaden.js';

// ---------------------------------------------------------------- Rechenwerk: ohne Zugriff nach außen, läuft als Text im Worker oder direkt
function werk(farbrechner, S2L) {
  const { wandfarben } = farbrechner();
  // Kachelformat v4 (tools/v4/conv.py): planar, Differenzen als Zickzack-Varints
  function v4(b, cx, cz) {
    let o = 8; const cnt = b[4] | (b[5] << 8) | (b[6] << 16) | (b[7] << 24), out = [];
    const u32 = () => { const v = (b[o] | (b[o + 1] << 8) | (b[o + 2] << 16) | (b[o + 3] << 24)) >>> 0; o += 4; return v; };
    const rv = () => { let x = b[o++]; if (x < 128) return x & 1 ? -(x + 1) / 2 : x / 2; let v = x & 127, m = 128; do { x = b[o++]; v += (x & 127) * m; m *= 128; } while (x & 128); return v % 2 ? -(v + 1) / 2 : v / 2; };
    for (let n = 0; n < cnt; n++) {
      const nv = u32(), ni = u32(), mat = u32(), pos = new Float32Array(nv * 3), SC = [0.05, 0.01, 0.05], OF = [cx, 0, cz];
      for (let k = 0; k < 3; k++) { let a = 0; const s = SC[k], f = OF[k]; for (let i = 0; i < nv; i++) { a += rv(); pos[3 * i + k] = a * s + f; } }
      const col = new Uint8Array(nv * 3); for (let k = 0; k < 3; k++) { let a = 0; for (let i = 0; i < nv; i++) { a = (a + b[o++]) & 255; col[3 * i + k] = a; } }
      let uv = null; if (mat > 0) { uv = new Float32Array(nv * 2); for (let k = 0; k < 2; k++) { let a = 0; for (let i = 0; i < nv; i++) { a += rv(); uv[2 * i + k] = a / 32; } } }
      const idx = new Uint32Array(ni); { let a = 0; for (let i = 0; i < ni; i++) { a += rv(); idx[i] = a; } }
      out.push({ pos, col, uv, idx, mat });
    }
    return out;
  }
  async function kachel({ roh, cx, cz }) {
    const t = new Uint8Array(roh), T = new Uint8Array(256).fill(255); for (let i = 0; i < 64; i++) T['ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/'.charCodeAt(i)] = i;
    const bin = new Uint8Array(Math.ceil(t.length * 3 / 4)); let n = 0, q = 0, h = 0; for (let i = 0; i < t.length; i++) { const w = T[t[i]]; if (w === 255) continue; q = (q << 6 | w) & 0xffffff; if (++h === 4) { bin[n++] = q >> 16; bin[n++] = q >> 8 & 255; bin[n++] = q & 255; h = 0; q = 0; } }
    if (h === 2) bin[n++] = q >> 4 & 255; else if (h === 3) { bin[n++] = q >> 10 & 255; bin[n++] = q >> 2 & 255; }
    const b = new Uint8Array(await new Response(new Blob([bin.subarray(0, n)]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer());
    if (!(b[0] === 83 && b[1] === 77 && b[2] === 52 && b[3] === 0)) return null;   // altes Format: rechnet game.js selbst
    return v4(b, cx, cz).map(m => {
      const { col, pos, mat } = m; let lc = wandfarben(mat, col); if (!lc) { lc = new Float32Array(col.length); for (let k = 0; k < col.length; k++) lc[k] = S2L[col[k]]; }
      let my = 0; for (let k = 1; k < pos.length; k += 3) if (pos[k] > my) my = pos[k];
      return { ...m, lc, my };
    }).map((m, i) => ({ ...m, tauben: m.mat === 2 ? tauben(m, cx, cz, 0) : m.mat === 0 && i === 0 ? tauben(m, cx, cz, 2) : undefined }));
  }
  // wie addTilePigeons in game.js: je 50-m-Feld der Punkt auf Pflaster (art 0) oder Grün (art 2), der einem festen Zufallspunkt am nächsten liegt
  const zufall = (a, b) => { let h = Math.imul(a + 1, 374761393) ^ Math.imul(b + 7, 668265263); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
  function tauben({ pos, idx, col }, cx, cz, art) {
    const F = 50, best = new Map(), Z = new Map();
    for (let i = 0; i < idx.length; i += 3) {
      const a = idx[i] * 3, b = idx[i + 1] * 3, c = idx[i + 2] * 3, ax = pos[a], az = pos[a + 2], ux = pos[b] - ax, uz = pos[b + 2] - az, vx = pos[c] - ax, vz = pos[c + 2] - az;
      if (art === 2 && !(col[a + 1] > col[a] + 15 && col[a + 1] > col[a + 2] + 40)) continue;
      if (Math.abs(ux * vz - uz * vx) < 1) continue;
      const n = Math.min(40, Math.ceil(Math.max(Math.hypot(ux, uz), Math.hypot(vx, vz), Math.hypot(ux - vx, uz - vz)) / 10));
      for (let p = 0; p < n; p++) for (let q = 0; q < n - p; q++) {
        const s = (p + 1 / 3) / n, t = (q + 1 / 3) / n, x = ax + ux * s + vx * t, z = az + uz * s + vz * t, fa = Math.floor((x - cx) / F), fb = Math.floor((z - cz) / F), k = fa * 1000 + fb;
        let e = Z.get(k); if (!e) Z.set(k, e = [cx + (fa + 0.2 + 0.6 * zufall(fa + 50, fb + cx)) * F, cz + (fb + 0.2 + 0.6 * zufall(fb + 50, fa + cz)) * F]);
        const d = Math.hypot(x - e[0], z - e[1]), o = best.get(k); if (!o || d < o.d) best.set(k, { d, x, z });
      }
    }
    return best;
  }
  // Dreiecke in ein Viererbaum-Raster legen, bis kein Stück mehr als max Dreiecke hat; innerhalb eines Stücks bleibt die Reihenfolge erhalten
  function teilen(P, I, max) {
    const n = I.length / 3; let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; const X = new Float32Array(n), Z = new Float32Array(n);
    for (let t = 0; t < n; t++) { const a = 3 * I[3 * t], b = 3 * I[3 * t + 1], c = 3 * I[3 * t + 2], x = X[t] = (P[a] + P[b] + P[c]) / 3, z = Z[t] = (P[a + 2] + P[b + 2] + P[c + 2]) / 3; if (x < x0) x0 = x; if (x > x1) x1 = x; if (z < z0) z0 = z; if (z > z1) z1 = z; }
    let O = new Uint32Array(n), H = new Uint32Array(n); for (let t = 0; t < n; t++) O[t] = t; const L = [];
    (function rek(s, e, ax, bx, az, bz, d) {
      if (e - s <= max || d > 6) { if (e > s) L.push([s, e]); return; }
      const mx = (ax + bx) / 2, mz = (az + bz) / 2, q = [0, 0, 0, 0], v = t => (X[t] >= mx ? 1 : 0) + (Z[t] >= mz ? 2 : 0);
      for (let i = s; i < e; i++) q[v(O[i])]++; const g = [s, s + q[0], s + q[0] + q[1], s + q[0] + q[1] + q[2], e], w = g.slice(0, 4);
      for (let i = s; i < e; i++) { const t = O[i]; H[w[v(t)]++] = t; } O.set(H.subarray(s, e), s);
      for (let k = 0; k < 4; k++) rek(g[k], g[k + 1], k & 1 ? mx : ax, k & 1 ? bx : mx, k & 2 ? mz : az, k & 2 ? bz : mz, d + 1);
    })(0, n, x0, x1, z0, z1, 0);
    // Winzige Nachbarstücke zusammenlegen: spart Zeichenaufrufe
    const M = []; for (const [s, e] of L) { const l = M[M.length - 1]; if (l && e - l[0] <= max * 0.6) l[1] = e; else M.push([s, e]); }
    const N = new Uint32Array(I.length); for (let i = 0; i < n; i++) { const t = 3 * O[i], o = 3 * i; N[o] = I[t]; N[o + 1] = I[t + 1]; N[o + 2] = I[t + 2]; }
    return { idx: N, teile: M.map(([s, e]) => { const a = [1e9, 1e9, 1e9], b = [-1e9, -1e9, -1e9]; for (let i = 3 * s; i < 3 * e; i++) { const p = 3 * N[i]; for (let k = 0; k < 3; k++) { if (P[p + k] < a[k]) a[k] = P[p + k]; if (P[p + k] > b[k]) b[k] = P[p + k]; } }
      const c = a.map((v, k) => (v + b[k]) / 2); let r = 0; for (let i = 3 * s; i < 3 * e; i++) { const p = 3 * N[i]; r = Math.max(r, (P[p] - c[0]) ** 2 + (P[p + 1] - c[1]) ** 2 + (P[p + 2] - c[2]) ** 2); } return [3 * s, 3 * (e - s), ...c, Math.sqrt(r)]; }) };
  }
  const A = { kachel, teile: ({ pos, netze, max }) => netze.map(([p, I]) => teilen(pos[p], I, max)) };
  const puffer = o => { const S = new Set(), g = v => { if (!v || typeof v !== 'object') return; if (ArrayBuffer.isView(v)) S.add(v.buffer); else for (const k in v) g(v[k]); }; g(o); return [...S]; };
  return { A, puffer };
}
const S2L = new Float32Array(256).map((_, i) => { const c = i / 255; return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; });
const HIER = werk(farbrechner, S2L);

const HINTEN = {
  w: null, nr: 0, offen: new Map(), aus: false,
  start() {
    if (this.w || this.aus) return;
    try {
      const u = URL.createObjectURL(new Blob([`const { A, puffer } = (${werk})(${farbrechner}, new Float32Array([${[...S2L]}])); onmessage = async e => { const { nr, was, o } = e.data; try { const r = await A[was](o); postMessage({ nr, r }, puffer(r)); } catch (f) { postMessage({ nr, f: String(f && f.stack || f) }); } }; postMessage({ nr: 0 });`], { type: 'text/javascript' }));
      this.w = new Worker(u); this.w.onmessage = e => { const { nr, r, f } = e.data, p = this.offen.get(nr); if (!p) return; this.offen.delete(nr); if (f) p.no(new Error(f)); else p.ja(r); };
      this.w.onerror = e => { e.preventDefault?.(); this.ende(); };   // z. B. verbotene Blob-Adresse: ab jetzt hier rechnen
    } catch (e) { this.ende(); }
  },
  ende() { this.aus = true; this.w = null; for (const p of this.offen.values()) p.hier(); this.offen.clear(); },
  // was: kachel oder teile; ohne Worker rechnet dieselbe Funktion im Hauptprozess. Übergeben wird eine Kopie, damit das jederzeit möglich bleibt.
  tu(was, o) {
    this.start(); if (this.aus) return Promise.resolve(HIER.A[was](o));
    return new Promise((ja, no) => { const nr = ++this.nr; this.offen.set(nr, { ja, no, hier: () => Promise.resolve(HIER.A[was](o)).then(ja, no) }); try { this.w.postMessage({ nr, was, o }); } catch (e) { this.offen.delete(nr); Promise.resolve(HIER.A[was](o)).then(ja, no); } });
  },
};

// ---------------------------------------------------------------- Auswahl der Kleinteile und Bäume
const FELD = 125, RUND = 200, DREH = 6 * Math.PI / 180, WEG = 15;   // Feldgröße, Umkreis, der wegen der Schatten immer dabei ist, Spielraum für Drehung und Weg zwischen zwei Auswahlen
const _m = new THREE.Matrix4(), _s = new THREE.Sphere(), _f = new THREE.Frustum(), _b = new THREE.Box3(), _r = new THREE.Vector3(), _k = new THREE.PerspectiveCamera(), _pv = new THREE.Matrix4();
const nurBaum = im => { im.layers.disableAll(); im.matrixAutoUpdate = false; };

class Ziel {   // ein gezeichnetes Netz, gespeist aus einer oder mehreren Quellen
  constructor(scene, im, farbe) { this.scene = scene; this.geo = im.geometry; this.mat = im.material; this.farbe = farbe; this.vor = im; this.n = 0; this.seg = []; this.cap = 0; this.im = null; if (!this.geo.boundingSphere) this.geo.computeBoundingSphere(); this.weit = Math.max(300, 1200 * this.geo.boundingSphere.radius); }   // jenseits davon kleiner als ein Bildpunkt
  platz(n) {
    if (n <= this.cap) return; const c = this.cap = Math.max(32, Math.ceil(n * 2)), v = this.vor, im = new THREE.InstancedMesh(this.geo, this.mat, 0); im.instanceMatrix = new THREE.InstancedBufferAttribute(new Float32Array(c * 16), 16); im.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    if (this.farbe) { im.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(c * 3), 3); im.instanceColor.setUsage(THREE.DynamicDrawUsage); }
    im.frustumCulled = false; im.matrixAutoUpdate = false; im.castShadow = v.castShadow; im.receiveShadow = v.receiveShadow; im.renderOrder = v.renderOrder; im.userData.auswahl = true;
    if (this.im) { this.scene.remove(this.im); this.im.dispose(); } this.im = im; this.scene.add(im);
  }
  fuellen() {
    let n = 0; for (const s of this.seg) n += s[2]; this.n = n; if (!n) { if (this.im) { this.im.visible = false; this.im.count = 0; } return; }
    this.platz(n); const A = this.im.instanceMatrix.array; let o = 0; for (const s of this.seg) { A.set(s[0].A.subarray(s[1] * 16, (s[1] + s[2]) * 16), o * 16); o += s[2]; }
    this.im.count = n; this.im.visible = true; const M = this.im.instanceMatrix; M.clearUpdateRanges(); M.addUpdateRange(0, n * 16); M.needsUpdate = true; if (this.farbe) this.faerben();
  }
  faerben() { if (!this.n) return; const q = this.im.instanceColor, C = q.array; let o = 0; for (const [s, a, n] of this.seg) { const F = s.im.instanceColor.array; for (let i = 0; i < n; i++, o++) { const k = s.O[a + i] * 3; C[o * 3] = F[k]; C[o * 3 + 1] = F[k + 1]; C[o * 3 + 2] = F[k + 2]; } } q.clearUpdateRanges(); q.addUpdateRange(0, this.n * 3); q.needsUpdate = true; }
}
// Instanzen a..e eines Netzes nach Feldern ordnen; aktiv: ob sie gerade gezeigt werden
function quelle(im, a, e, aktiv, felder, ziel) {
  const M = im.instanceMatrix.array, G = im.geometry.boundingSphere || (im.geometry.computeBoundingSphere(), im.geometry.boundingSphere), F = new Map(); let n = 0;
  for (let i = a; i < e; i++) { const o = i * 16; if (Math.abs(M[o + 5]) < 0.02) continue; const k = Math.floor(M[o + 12] / FELD) * 65536 + Math.floor(M[o + 14] / FELD); let l = F.get(k); if (!l) F.set(k, l = []); l.push(i); n++; }
  if (!n) return; const s = { im, ziel, aktiv, A: new Float32Array(n * 16), O: new Uint32Array(n) }; let o = 0;
  for (const [k, l] of F) {
    let f = felder.get(k); if (!f) felder.set(k, f = { b: [1e9, 1e9, 1e9, -1e9, -1e9, -1e9], l: [] }); const an = o;
    for (const i of l) { s.A.set(M.subarray(i * 16, i * 16 + 16), o * 16); s.O[o++] = i; _s.copy(G).applyMatrix4(_m.fromArray(M, i * 16)); const c = _s.center, r = _s.radius, b = f.b; b[0] = Math.min(b[0], c.x - r); b[1] = Math.min(b[1], c.y - r); b[2] = Math.min(b[2], c.z - r); b[3] = Math.max(b[3], c.x + r); b[4] = Math.max(b[4], c.y + r); b[5] = Math.max(b[5], c.z + r); }
    f.l.push([s, an, l.length]);
  }
}
const abdruck = g => { let h = g.index ? g.index.count : 0; for (const n of ['position', 'normal', 'uv', 'color']) { const a = g.attributes[n]; if (!a) { h = Math.imul(h, 31) + 7 | 0; continue; } const A = a.array; h = Math.imul(h, 31) + A.length | 0; for (let i = 0; i < A.length; i++) h = Math.imul(h, 31) + Math.round(A[i] * 1e4) | 0; } return h; };

export const LEISTUNG = {
  scene: null, max: 12000, hinten: HINTEN, ziele: [], fest: null, kach: new Map(), baum: new Map(), alt: null, bunt: [], warten: [], frisch: [],
  init(scene) { this.scene = scene; HINTEN.start(); },
  neu() { this.alt = null; },
  // Netze aus buildProps (nicht in der Szene): gleiche Form und gleicher Stoff werden zusammen gezeichnet, z. B. alle Schilderpfosten
  kleinteile(L) {
    const Z = new Map(), F = new Map(); this.fest = F;
    for (const im of L) { const bunt = !!im.instanceColor, k = [im.material.uuid, abdruck(im.geometry), im.castShadow, im.receiveShadow, im.renderOrder, bunt].join('|'); let z = Z.get(k); if (!z) { Z.set(k, z = new Ziel(this.scene, im, bunt)); this.ziele.push(z); if (bunt) this.bunt.push([im, -1, z]); } quelle(im, 0, im.count, null, F, z); }
    this.neu();
  },
  baeume(grp, trunk, leaf, needle, nb) {
    const F = new Map(), ziel = im => { const k = im.geometry.uuid; let z = this.baum.get(k); if (!z) { this.baum.set(k, z = new Ziel(this.scene, im, !!im.instanceColor)); this.ziele.push(z); z.weit = 1e9; } return z; };
    for (const im of [trunk, leaf, needle]) { im.computeBoundingSphere(); nurBaum(im); }
    const nl = leaf.count, nn = needle.count; quelle(trunk, 0, trunk.count, null, F, ziel(trunk)); if (nb) quelle(leaf, 0, nb, null, F, ziel(leaf)); if (nl > nb) quelle(leaf, nb, nl, () => leaf.count > nb, F, ziel(leaf)); if (nn) quelle(needle, 0, nn, () => needle.count > 0, F, ziel(needle));
    this.kach.set(grp, F);   // gilt erst, wenn die Kachel in der Szene liegt
  },
  // letzter Schritt von loadTile: große Netze teilen (max Dreiecke je Stück)
  async teilen(grp) {
    const L = grp.children.filter(m => m.isMesh && !m.isInstancedMesh && !m.isSkinnedMesh && !Array.isArray(m.material) && m.geometry.index && !m.geometry.index.isInterleavedBufferAttribute && !m.geometry.groups.length && m.geometry.drawRange.count === Infinity && !m.children.length && m.geometry.index.count > this.max * 3); if (!L.length) return;
    const R = []; for (const p of new Set(L.map(m => m.geometry.attributes.position.array))) {   // je Punktliste ein eigener Schritt, das Kopieren braucht am Handy sonst zu lange am Stück
      const N = L.filter(m => m.geometry.attributes.position.array === p), r = await HINTEN.tu('teile', { pos: [p], netze: N.map(m => [0, m.geometry.index.array]), max: this.max }); N.forEach((m, i) => R[L.indexOf(m)] = r[i]);
    }
    L.forEach((m, i) => { const { idx, teile } = R[i]; if (teile.length < 2) return; const g = m.geometry; g.setIndex(new THREE.BufferAttribute(idx, 1)); delete g.userData.bl;
      for (const [s, n, x, y, z, r] of teile) { const h = new THREE.BufferGeometry(); for (const k in g.attributes) h.setAttribute(k, g.attributes[k]); h.setIndex(g.index); h.setDrawRange(s, n); h.boundingSphere = new THREE.Sphere(new THREE.Vector3(x, y, z), r);
        const q = new THREE.Mesh(h, m.material); q.matrixAutoUpdate = false; q.castShadow = m.castShadow; q.receiveShadow = m.receiveShadow; q.renderOrder = m.renderOrder; q.customDepthMaterial = m.customDepthMaterial; q.userData.teil = true; m.add(q); }
      m.layers.disableAll(); });
  },
  // Kachel in die Szene: Lage steht fest, daher nicht mehr jedes Bild nachrechnen; ferne Kacheln gehen in Portionen an die Grafikkarte
  dazu(grp, nah) {
    grp.updateMatrixWorld(true); grp.updateMatrixWorld = () => { }; this.scene.add(grp); this.neu(); if (nah) return;
    for (const m of grp.children) { if (m.isInstancedMesh || !m.isMesh || !m.visible) continue; m.visible = false; this.warten.push(m); }
  },
  weg(grp) { if (this.kach.delete(grp)) this.neu(); this.warten = this.warten.filter(m => m.parent !== grp); },
  portion() {   // je Bild rund 1,5 MB; der erste Aufruf zeichnet das Netz einmal ohne Blickprüfung, damit es nicht erst beim Umdrehen hochgeladen wird
    for (const m of this.frisch) m.frustumCulled = true; this.frisch.length = 0; let b = 1.5e6;
    while (this.warten.length && b > 0) { const m = this.warten.shift(), q = m.children[0]?.userData.teil ? m.children[0] : m, g = q.geometry; m.visible = true; if (q.frustumCulled) { q.frustumCulled = false; this.frisch.push(q); } for (const k in g.attributes) { const a = g.attributes[k]; if (a.array && !a._da) { a._da = true; b -= a.array.byteLength; } } b -= g.index ? g.index.array.byteLength : 0; }
  },
  // Kronen und Büsche rund um die Kamera (kronen.js wählt nach Entfernung): davon nur die im Blickfeld zeichnen. Deren Netze bleiben Datenquelle.
  sieb: new Map(),
  kronen(S, neu) {
    if (this.S !== S) { this.S = S; for (const s of this.sieb.values()) { this.scene.remove(s.im); s.im.dispose(); } this.sieb.clear(); if (S) for (const q of Object.values(S)) for (const n of q.n) { nurBaum(n); const c = n.instanceMatrix.count, im = new THREE.InstancedMesh(n.geometry, n.material, 0), M = im.instanceMatrix = new THREE.InstancedBufferAttribute(new Float32Array(c * 16), 16); M.setUsage(THREE.DynamicDrawUsage); if (n.instanceColor) { im.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(c * 3), 3); im.instanceColor.setUsage(THREE.DynamicDrawUsage); } im.frustumCulled = false; im.matrixAutoUpdate = false; im.castShadow = n.castShadow; im.receiveShadow = n.receiveShadow; im.renderOrder = n.renderOrder; im.userData.krone2 = true; this.scene.add(im); this.sieb.set(n, { im, v: -1 }); } }
    for (const [n, s] of this.sieb) {
      if (neu || s.v !== n.instanceMatrix.version) {
        s.v = n.instanceMatrix.version; const A = n.instanceMatrix.array, B = s.im.instanceMatrix.array, F = n.instanceColor?.array, G = s.im.instanceColor?.array, E = _f.planes; let c = 0;
        for (let i = 0, o = 0; i < n.count; i++, o += 16) {
          const x = A[o + 12], y = A[o + 13], z = A[o + 14], r = -(1.15 * Math.max(Math.hypot(A[o], A[o + 1], A[o + 2]), Math.hypot(A[o + 4], A[o + 5], A[o + 6]), Math.hypot(A[o + 8], A[o + 9], A[o + 10])) + WEG); let drin = true;
          for (let k = 0; k < 6; k++) { const e = E[k], q = e.normal; if (q.x * x + q.y * y + q.z * z + e.constant < r) { drin = false; break; } } if (!drin) continue;
          for (let k = 0, p = c * 16; k < 16; k++) B[p + k] = A[o + k]; if (G) { G[c * 3] = F[i * 3]; G[c * 3 + 1] = F[i * 3 + 1]; G[c * 3 + 2] = F[i * 3 + 2]; } c++;
        }
        s.im.count = c; if (c) for (const q of [s.im.instanceMatrix, s.im.instanceColor]) if (q) { q.clearUpdateRanges(); q.addUpdateRange(0, c * q.itemSize); q.needsUpdate = true; }
      } s.im.visible = n.visible && s.im.count > 0;
    }
  },
  schritt(camera, S = null) {   // unmittelbar vor dem Zeichnen
    this.portion(); camera.updateMatrixWorld(); const p = camera.position, a = this.alt; camera.getWorldDirection(_r);
    if (a && a.p.distanceToSquared(p) < WEG * WEG && a.r.dot(_r) > Math.cos(DREH * 0.9) && Math.abs(a.o.dot(camera.up.clone().set(0, 1, 0).applyQuaternion(camera.quaternion)) - 1) < 0.004 && a.fov === camera.fov && a.asp === camera.aspect && a.far === camera.far) { for (const q of this.bunt) if (q[1] !== q[0].instanceColor.version) { q[1] = q[0].instanceColor.version; q[2].faerben(); } this.kronen(S, false); return; }
    this.alt = { p: p.clone(), r: _r.clone(), o: new THREE.Vector3(0, 1, 0).applyQuaternion(camera.quaternion), fov: camera.fov, asp: camera.aspect, far: camera.far };
    const v = camera.fov * Math.PI / 360, h = Math.atan(Math.tan(v) * camera.aspect), v2 = Math.min(1.5, v + DREH), h2 = Math.min(1.5, h + DREH);
    _k.fov = v2 * 360 / Math.PI; _k.aspect = Math.tan(h2) / Math.tan(v2); _k.near = 0.1; _k.far = camera.far + 40; _k.updateProjectionMatrix(); _f.setFromProjectionMatrix(_pv.multiplyMatrices(_k.projectionMatrix, camera.matrixWorldInverse));
    for (const z of this.ziele) z.seg.length = 0;
    for (const F of [this.fest, ...[...this.kach].filter(q => q[0].parent).map(q => q[1])]) if (F) for (const { b, l } of F.values()) {
      const dx = Math.max(b[0] - p.x, 0, p.x - b[3]), dz = Math.max(b[2] - p.z, 0, p.z - b[5]), d2 = dx * dx + dz * dz; if (d2 > _k.far * _k.far) continue;
      if (d2 > RUND * RUND) { _b.min.set(b[0] - WEG, b[1] - WEG, b[2] - WEG); _b.max.set(b[3] + WEG, b[4] + WEG, b[5] + WEG); if (!_f.intersectsBox(_b)) continue; }
      for (const q of l) if (d2 < q[0].ziel.weit ** 2 && (!q[0].aktiv || q[0].aktiv())) q[0].ziel.seg.push(q);
    }
    this.kronen(S, true); for (const z of this.ziele) z.fuellen(); for (const q of this.bunt) q[1] = q[0].instanceColor.version;
  },
};
