// Parkhaus Georgskommende am Stadtgraben (Nutzer 29.12.: aufs Dach fahren können). Das amtliche Modell zeigt dort Dachstreifen in zwei Höhen
// und eine massive Rampe ohne Fahrfläche. Hier wird das Haus nach Luftbild 2026 und OSM neu gebaut: ebenes Oberdeck, Auffahrt an der Südostseite.
// Eigene Achsen in Metern ab der Südecke: e nach Nordosten (Rampenseite), v nach Nordwesten (am Stadtgraben entlang).
import * as THREE from 'three';
const KEY = 't_10_13', OX = -592.6, OZ = 367.7, EX = 0.797, EZ = -0.604, H = 3.4;
const R0 = 11.5, R1 = 36, AUSSEN = -0.6, INNEN = 3.5;                    // Rampe: oben bei e = 11,5, unten bei e = 36, Breite von v = -0,6 bis 3,5
const G = [14.5, 33, 3.9, 7.3];                                          // Rampe ins untere Deck (nur Ansicht, mit Schranke zu)
const X = (e, v) => OX + EX * e + EZ * v, Z = (e, v) => OZ + EZ * e - EX * v, xz = (e, v) => [X(e, v), Z(e, v)];
const RAND = [[0, AUSSEN], [0, 62.7], [16.4, 62.7], [16.4, 57.6], [32.8, 57.6], [32.8, 52.7], [49, 52.6], [49, 3.2], [R1, INNEN]];   // Außenwand ohne Rampenseite
const hoch = e => H * Math.max(0, Math.min(1, (R1 - e) / (R1 - R0)));  // Höhe der Rampe
const drin = (x, z, r) => { const e = (x - OX) * EX + (z - OZ) * EZ, v = (x - OX) * EZ - (z - OZ) * EX;
  return e > -r && e < 49 + r && v > (e > R1 + r ? 3.2 : 0) - r && v < (e < 16.4 + r ? 62.7 : e < 32.8 + r ? 57.6 : 52.7) + r; };
const beton = '#b9b6ab', hell = '#d3d1c9', grau = '#8f9496', dunkel = '#77756d', _c = new THREE.Color();
class Netz {
  constructor() { this.p = []; this.c = []; this.t = []; }
  // Viereck a b c d mit Außenseite in Richtung n
  vier(a, b, c, d, n, f, u = 1, w = 1) {
    _c.set(f); const k = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = [d[0] - a[0], d[1] - a[1], d[2] - a[2]];
    const s = (k[1] * l[2] - k[2] * l[1]) * n[0] + (k[2] * l[0] - k[0] * l[2]) * n[1] + (k[0] * l[1] - k[1] * l[0]) * n[2];
    const Q = [[a, 0, 0], [b, u, 0], [c, u, w], [d, 0, w]];
    for (const i of s > 0 ? [0, 1, 2, 0, 2, 3] : [0, 2, 1, 0, 3, 2]) { this.p.push(...Q[i][0]); this.c.push(_c.r, _c.g, _c.b); this.t.push(Q[i][1], Q[i][2]); }
  }
  platte(e0, e1, v0, v1, y0, y1, f) { this.vier([X(e0, v0), y0, Z(e0, v0)], [X(e1, v0), y1, Z(e1, v0)], [X(e1, v1), y1, Z(e1, v1)], [X(e0, v1), y0, Z(e0, v1)], [0, 1, 0], f); }
  // Balken von a nach b (e, y, v), Breite b_, Höhe h, unten auf y
  balken(a, b, b_, h, f) {
    const de = b[0] - a[0], dv = b[2] - a[2], l = Math.hypot(de, dv) || 1, ne = -dv / l * b_ / 2, nv = de / l * b_ / 2;
    const P = (q, s, t) => [X(q[0] + s * ne, q[2] + s * nv), q[1] + t, Z(q[0] + s * ne, q[2] + s * nv)];
    const r = (e, v) => [EX * e + EZ * v, 0, EZ * e - EX * v];
    for (const s of [-1, 1]) this.vier(P(a, s, 0), P(b, s, 0), P(b, s, h), P(a, s, h), r(s * ne, s * nv), f);
    this.vier(P(a, -1, h), P(b, -1, h), P(b, 1, h), P(a, 1, h), [0, 1, 0], f); this.vier(P(a, -1, 0), P(b, -1, 0), P(b, 1, 0), P(a, 1, 0), [0, -1, 0], f);
    this.vier(P(a, -1, 0), P(a, 1, 0), P(a, 1, h), P(a, -1, h), r(-de, -dv), f); this.vier(P(b, -1, 0), P(b, 1, 0), P(b, 1, h), P(b, -1, h), r(de, dv), f);
  }
  // Betonsockel mit Geländer darauf
  gelaender(a, b, sockel = 0.25) {
    if (sockel) this.balken(a, b, 0.22, sockel, hell);
    const l = Math.hypot(b[0] - a[0], b[2] - a[2]), n = Math.max(1, Math.round(l / 2.2)), auf = (q, y) => [q[0], q[1] + y, q[2]];
    for (const y of [0.6, 0.98]) this.balken(auf(a, y), auf(b, y), 0.06, 0.06, grau);
    for (let i = 0; i <= n; i++) { const t = i / n, q = a.map((w, k) => w + (b[k] - w) * t); q[1] += sockel; this.balken([q[0] - 0.03, q[1], q[2]], [q[0] + 0.03, q[1], q[2]], 0.06, 0.98 - sockel, grau); }
  }
  mesh(mat, wirft = true) {
    const g = new THREE.BufferGeometry(); for (const [n, a, k] of [['position', this.p, 3], ['color', this.c, 3], ['uv', this.t, 2]]) g.setAttribute(n, new THREE.Float32BufferAttribute(a, k));
    g.computeVertexNormals(); g.computeBoundingSphere(); const m = new THREE.Mesh(g, mat); m.matrixAutoUpdate = false; m.castShadow = wirft; m.receiveShadow = true; m.userData.parkdeck = true; return m;
  }
}
const STRICH = new THREE.MeshLambertMaterial({ vertexColors: true, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 }); STRICH.userData.shared = true;
let SCHILD = null;
function schild() {
  if (SCHILD) return SCHILD; const c = document.createElement('canvas'); c.width = 128; c.height = 192; const g = c.getContext('2d');
  g.fillStyle = '#fff'; g.fillRect(0, 0, 128, 192); g.fillStyle = '#0b4ea2'; g.fillRect(5, 5, 118, 182); g.fillStyle = '#fff'; g.textAlign = 'center';
  g.font = 'bold 112px sans-serif'; g.fillText('P', 64, 104); g.font = 'bold 34px sans-serif'; g.fillText('Dach', 64, 166);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; SCHILD = new THREE.MeshLambertMaterial({ map: t }); SCHILD.userData.shared = true; return SCHILD;
}
export const PARKDECK = {
  X, Z, H, drin,
  // vor addEdges, nach den Hausnummern: alte Umrisse raus, Wände, Rampenseiten und Randsperren rein; offen bleibt nur der Fuß der Rampe
  start(COLL) {
    const L = COLL[KEY]; if (!L) return;
    COLL[KEY] = L.filter(q => { for (let i = 0; i < q.length; i += 2) if (!drin(q[i], q[i + 1], 0.6)) return true; return false; });
    const w = (a, b) => COLL[KEY].push([...xz(...a), ...xz(...b)]);
    for (let i = 1; i < RAND.length; i++) w(RAND[i - 1], RAND[i]);
    w([0, AUSSEN], [R1, AUSSEN]); w([R0, INNEN], [R1, INNEN]);
    w([G[0], INNEN], [G[0], G[3]]); w([G[0], G[3]], [G[1], G[3]]); w([G[1], INNEN], [G[1], G[3]]);
  },
  // Fahrflächen als Decks für initLev: [x1, z1, h1, x2, z2, h2, links, rechts, Böschung (2x), Deck, Böschung rechts (2x), keine runden Kappen (2x)]
  decks(L) {
    const s = (a, h1, b, h2, br) => [...xz(...a), h1, ...xz(...b), h2, br, br, 0, 0, 1, 0, 0, 1, 1], m = (AUSSEN + INNEN) / 2, b = (INNEN - AUSSEN) / 2;
    (L.s || (L.s = {})).parkdeck = [s([R1, m], 0, [R0, m], H, b), s([R0, m], H, [0, m], H, b), s([8.2, INNEN], H, [8.2, 62.7], H, 8.2), s([24.6, INNEN], H, [24.6, 57.6], H, 8.2), s([40.9, 3.2], H, [40.9, 52.7], H, 8.1)];
    return L;
  },
  bau(grp, key, MATS) {
    if (key !== KEY) return;
    for (const m of grp.children) {   // altes Parkhaus aus der Kachel nehmen, Boden und die Treppenhäuser daneben bleiben
      const g = m.geometry, ix = g && g.index; if (!ix || !m.isMesh || m.userData.parkdeck) continue; const p = g.attributes.position.array, a = ix.array, neu = [];
      for (let i = 0; i < a.length; i += 3) { const u = a[i] * 3, v = a[i + 1] * 3, w = a[i + 2] * 3;
        if (Math.max(p[u + 1], p[v + 1], p[w + 1]) > 0.5 && drin((p[u] + p[v] + p[w]) / 3, (p[u + 2] + p[v + 2] + p[w + 2]) / 3, 0.15)) continue; neu.push(a[i], a[i + 1], a[i + 2]); }
      if (neu.length !== a.length) g.setIndex(new THREE.BufferAttribute(new Uint32Array(neu), 1));
    }
    const B = new Netz(), F = new Netz(), S = new Netz(), nach = (e, v) => [EX * e + EZ * v, 0, EZ * e - EX * v];
    const wand = (N, a, b, y0, y1, n, f, u, w) => N.vier([X(...a), y0, Z(...a)], [X(...b), y0, Z(...b)], [X(...b), y1, Z(...b)], [X(...a), y1, Z(...a)], nach(...n), f, u, w);
    // Fassade: Brüstung, offene Ebene, Stützen; darauf Sockel und Geländer
    const seiten = RAND.slice(1).map((b, i) => [RAND[i], b]); seiten.push([[0, AUSSEN], [R0, AUSSEN]]);
    for (const [a, b] of seiten) { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = a[1] === AUSSEN && b[1] === AUSSEN ? [0, -1] : [-(b[1] - a[1]), b[0] - a[0]];
      wand(F, a, b, 0, H, n, '#e0e0e0', Math.max(1, Math.round(l / 5)), 1); B.gelaender([a[0], H, a[1]], [b[0], H, b[1]]); }
    // Oberdeck um die Öffnung der unteren Rampe herum
    const [g0, g1, g2, g3] = G;
    for (const [e0, e1, v0, v1] of [[0, R0, AUSSEN, INNEN], [0, g0, INNEN, g3], [g0, g1, INNEN, g2], [g1, 49, INNEN, g3], [R1, 49, 3.2, INNEN], [0, 16.4, g3, 62.7], [16.4, 32.8, g3, 57.6], [32.8, 49, g3, 52.7]]) B.platte(e0, e1, v0, v1, H, H, beton);
    // Auffahrt: Fahrbahn, Außenwand unter der Schräge, Innenwand bis zum Deck
    B.platte(R0, R1, AUSSEN, INNEN, H, 0.03, '#a5a298');
    B.vier([X(R0, AUSSEN), 0, Z(R0, AUSSEN)], [X(R1, AUSSEN), 0, Z(R1, AUSSEN)], [X(R1, AUSSEN), 0.03, Z(R1, AUSSEN)], [X(R0, AUSSEN), H, Z(R0, AUSSEN)], nach(0, -1), hell);
    wand(B, [R0, INNEN], [R1, INNEN], 0, H, [0, -1], hell); B.gelaender([R0, H, AUSSEN], [R1, 0.03, AUSSEN]); B.gelaender([R0, H, INNEN], [R1, H, INNEN]);
    // Rampe ins untere Deck, mit Schranke
    B.platte(g0, g1, g2, g3, 0.3, H, dunkel); for (const [v, n] of [[g2, 1], [g3, -1]]) wand(B, [g0, v], [g1, v], 0, H, [0, n], hell); wand(B, [g0, g2], [g0, g3], 0, H, [1, 0], '#3a3b3d');
    B.gelaender([g0, H, g3], [g1, H, g3]); B.gelaender([g0, H, g2], [g0, H, g3]);
    for (let i = 0; i < 6; i++) { const d = (g3 - g2) / 6; B.balken([g1, H + 0.85, g2 + i * d], [g1, H + 0.85, g2 + (i + 1) * d], 0.08, 0.12, i % 2 ? '#f2f2f0' : '#c62828'); }
    for (const v of [g2, g3]) B.balken([g1 - 0.1, H, v], [g1 + 0.1, H, v], 0.2, 1.05, grau);
    // Treppenhäuser neben dem Deck: ihre Wand zum Deck hin
    for (const [a, b, n] of [[[32.8, 57.3], [32.8, 52.7], [-1, 0]], [[32.8, 52.7], [38.2, 52.7], [0, -1]], [[49, 17.4], [49, 11.9], [-1, 0]]]) wand(B, a, b, H, 4.6, n, '#c9cccb');
    // Stellplätze nach dem Luftbild, Dehnfugen und Pfeile
    const y = H + 0.012, st = (e0, e1, v0, v1, f = '#e9e9e4') => S.platte(e0, e1, v0, v1, y, y, f);
    for (const e of [16.4, 32.8]) st(e - 0.05, e + 0.05, g3 + 1, e < 20 ? 57.6 : 52.7, '#6f6d66');
    for (const [e0, e1, v0, v1] of [[0.3, 5.2, 9, 61.5], [11.4, 16.3, 14, 51.5], [16.5, 21.4, 14, 51.5], [27.8, 32.7, 14, 46.5], [32.9, 37.8, 14, 46.5], [43.8, 48.7, 19, 51.5]]) for (let v = v0; v <= v1 + 0.01; v += 2.5) st(e0, e1, v - 0.05, v + 0.05);
    const pfeil = (e, v, r) => { st(e - 0.08, e + 0.08, v - 1.1, v + 1.1); const s = v + r * 1.9, t = v + r * 1.0; _c.set('#e9e9e4'); const q = [[e, s], [e - 0.38, t], [e + 0.38, t]]; if (r < 0) q.reverse(); for (const [a, b] of q) { S.p.push(X(a, b), y, Z(a, b)); S.c.push(_c.r, _c.g, _c.b); S.t.push(0, 0); } };
    for (const v of [24, 44]) { pfeil(8.3, v, 1); pfeil(24.6, v, -1); pfeil(40.8, v, 1); }
    // Leuchten auf den Dehnfugen
    for (const e of [16.4, 32.8]) for (const v of [16.5, 31.5, 46.5]) { B.balken([e - 0.06, H, v], [e + 0.06, H, v], 0.12, 5, grau); B.balken([e - 0.9, H + 5, v], [e + 0.9, H + 5, v], 0.22, 0.1, '#5d6264'); }
    // Schild am Fuß der Auffahrt
    B.balken([R1 + 0.27, 0, -1.3], [R1 + 0.33, 0, -1.3], 0.06, 2.9, grau);
    { const g = new THREE.BoxGeometry(0.8, 1.2, 0.04), m = new THREE.Mesh(g, schild()); m.position.set(X(R1 + 0.38, -1.3), 2.35, Z(R1 + 0.38, -1.3)); m.rotation.y = Math.atan2(EX, EZ); m.updateMatrix(); m.matrixAutoUpdate = false; m.castShadow = true; m.userData.parkdeck = true; grp.add(m); }
    grp.add(F.mesh(MATS[13]), B.mesh(MATS[0]), S.mesh(STRICH, false));
  },
};
