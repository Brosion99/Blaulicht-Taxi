// Wartehallen (Nutzer 29.12.: „Die haltestellen am hauptbahnhof sind noch graue boxen“). OSM führt einige Unterstände als Gebäude, deshalb standen sie als
// geschlossene graue Quader in den Kacheln. Hier werden sie beim Laden der Kachel entfernt und als offene Wartehallen aufgebaut.
// Vorlagen: Hauptbahnhof lange Hallen mit Glasdach und Querträgern (Luftbilder 2024/2026 der Stadt Münster), Bussteig B3 weinrot (Panoramax-Foto 17.02.2026),
// übrige Stadt die seit 2024 aufgestellten Hallen mit begrüntem Dach. Farben und Einzelheiten der Hallen mit Gründach sind geschätzt.
// Karte in Metern (x Ost, z Süd), Halle: u entlang, y hoch, t zur Fahrbahn (offene Seite); h Blickrichtung der offenen Seite.
import * as THREE from 'three';
// Kachel, x, z, h, Länge, Tiefe, Art, Bussteig
const BOXEN = [
  ['t_8_3', -2393.8, 10282.94, -0.63, 2.88, 1.87, 'neu'], ['t_12_11', 1236.22, 2575.48, -2.313, 4.43, 1.87, 'neu'], ['t_12_11', 1533.99, 2416.11, 2.319, 4.56, 1.44, 'neu'],
  ['t_12_11', 1534.99, 2359.45, -0.823, 4.56, 1.44, 'neu'], ['t_9_17', -1758.59, -3824.6, 0.103, 4.58, 1.48, 'neu'], ['t_9_17', -1729.13, -3798.22, -2.978, 4.65, 1.48, 'neu'],
  ['t_9_17', -1629.66, -3840.12, 0.12, 4.6, 1.65, 'neu'], ['t_9_17', -1074.42, -3923.74, -0.11, 4.54, 1.56, 'neu'], ['t_9_17', -1074.29, -3904.22, 2.958, 4.38, 1.59, 'neu'],
  ['t_12_14', 2045.51, -504.59, -2.864, 4.49, 1.41, 'neu'], ['t_6_10', -3899.62, 3652.57, -1.632, 4.58, 1.9, 'neu'], ['t_6_10', -3899.23, 3647.16, -1.632, 4.59, 1.9, 'neu'],
  ['t_3_13', -6910.11, 884.97, 0.051, 4.51, 1.9, 'neu'], ['t_3_13', -6918.18, 885.21, 0.051, 4.5, 1.9, 'neu'], ['t_3_13', -6866.85, 899.38, -1.533, 4.47, 1.92, 'neu'],
  ['t_14_17', 3687.28, -3742.23, -0.759, 4.33, 1.28, 'neu'], ['t_6_13', -4167.01, 748.7, 0.48, 4.16, 1.62, 'neu'], ['t_6_13', -4112.53, 746.09, -2.659, 4.16, 1.63, 'neu'],
  ['t_9_14', -1073.04, -999.59, 1.622, 4.28, 1.47, 'neu'], ['t_10_13', -622.38, 378.1, 2.238, 4.63, 1.42, 'neu'], ['t_10_22', -560.3, -8729.92, 2.04, 4.15, 2.8, 'neu'],
  ['t_10_22', -562.29, -8733.66, 2.04, 4.15, 2.8, 'neu'], ['t_10_22', -564.24, -8737.34, 2.04, 4.15, 2.8, 'neu'], ['t_11_13', 405.27, 679.89, -2.218, 10.11, 1.59, 'hbf', 'A'],
  ['t_11_13', 418.19, 662.45, -2.218, 10.1, 1.59, 'hbf', 'A'], ['t_11_13', 445.81, 604.51, -1.851, 10.07, 1.59, 'hbf', 'B1'], ['t_11_13', 453.78, 574.22, -1.775, 10.08, 1.59, 'hbf', 'B1'],
  ['t_11_13', 458.97, 548.89, -1.758, 10.09, 1.6, 'hbf', 'B2'], ['t_11_13', 383.55, 657.43, 0.91, 10.11, 1.59, 'hbf', 'C1'], ['t_11_13', 364.87, 681.27, 0.901, 10.1, 1.59, 'hbf', 'C2'],
  ['t_11_13', 346.25, 705.17, 0.901, 10.12, 1.6, 'hbf', 'C3'], ['t_12_14', 2043.75, -538.13, 0.009, 4.31, 1.78, 'neu'], ['t_15_15', 4462.17, -1226.76, 0.164, 4.64, 1.89, 'neu'],
  ['t_16_15', 5278.13, -1631.58, -1.198, 4.02, 2.04, 'neu'], ['t_16_15', 5235.01, -1700.67, 1.944, 4.02, 2.04, 'neu'], ['t_8_10', -2477.81, 3574.99, 0.772, 4.24, 1.39, 'neu'],
  ['t_10_9', -334.33, 4540.8, 0.111, 3.33, 1.69, 'neu'], ['t_8_10', -2397.44, 3534.07, -2.423, 4.25, 1.39, 'neu']
];
const EXTRA = [['t_11_13', 466.04, 512.85, -1.777, 4.1, 1.5, 'rot', 'B3']];   // stand schon als kleines Häuschen da, Original ist weinrot
const _c = new THREE.Color();
class Netz {
  constructor() { this.p = []; this.n = []; this.c = []; this.t = []; }
  viereck(a, b, c, d, f, uv = [0, 0, 1, 1]) {   // gegen den Uhrzeiger von außen
    const n = new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]).cross(new THREE.Vector3(d[0] - a[0], d[1] - a[1], d[2] - a[2])).normalize(); _c.set(f);
    const U = [[uv[0], uv[1]], [uv[2], uv[1]], [uv[2], uv[3]], [uv[0], uv[3]]], P = [a, b, c, d]; for (const i of [0, 1, 2, 0, 2, 3]) { this.p.push(...P[i]); this.n.push(n.x, n.y, n.z); this.c.push(_c.r, _c.g, _c.b); this.t.push(...U[i]); }
  }
  kasten(x, y, z, b, h, t, f, dy = 0) {   // Mitte x, z, Unterkante y; dy: vorn (t +) um dy höher
    const x0 = x - b / 2, x1 = x + b / 2, z0 = z - t / 2, z1 = z + t / 2, H = [y, y + dy], P = (i, j, k) => [i ? x1 : x0, H[k] + (j ? h : 0), k ? z1 : z0];
    this.viereck(P(0, 0, 1), P(1, 0, 1), P(1, 1, 1), P(0, 1, 1), f); this.viereck(P(1, 0, 0), P(0, 0, 0), P(0, 1, 0), P(1, 1, 0), f); this.viereck(P(1, 0, 1), P(1, 0, 0), P(1, 1, 0), P(1, 1, 1), f);
    this.viereck(P(0, 0, 0), P(0, 0, 1), P(0, 1, 1), P(0, 1, 0), f); this.viereck(P(0, 1, 1), P(1, 1, 1), P(1, 1, 0), P(0, 1, 0), f); if (y > 0.02) this.viereck(P(0, 0, 0), P(1, 0, 0), P(1, 0, 1), P(0, 0, 1), f);
  }
  geo() { const g = new THREE.BufferGeometry(); for (const [n, a, k] of [['position', this.p, 3], ['normal', this.n, 3], ['color', this.c, 3], ['uv', this.t, 2]]) g.setAttribute(n, new THREE.Float32BufferAttribute(a, k)); g.computeBoundingSphere(); return g; }
}
const scheibe = (N, u0, u1, y0, y1, z, f = '#fff') => N.viereck([u0, y0, z], [u1, y0, z], [u1, y1, z], [u0, y1, z], f, [0, y0 / 2.4, (u1 - u0) / 1.2, y1 / 2.4]);
const quer = (N, x, y0, y1, z0, z1, f = '#fff') => N.viereck([x, y0, z0], [x, y0, z1], [x, y1, z1], [x, y1, z0], f, [0, y0 / 2.4, (z1 - z0) / 1.2, y1 / 2.4]);
const tafel = (N, x, y, z, b, h, uv) => N.viereck([x - b / 2, y, z], [x + b / 2, y, z], [x + b / 2, y + h, z], [x - b / 2, y + h, z], '#fff', uv);   // Bild nach t +
const MODELL = {
  // Hauptbahnhof: Stützen an der Rückwand, Querträger alle 1,2 m, Glasdach 12 m x 2,6 m, zur Fahrbahn offen
  hbf(F, G, L, B, B_) {
    const S = '#4b5157', H = '#9aa1a6', r = -B / 2 + 0.05, n = 10, D = L + 1.9, y = 2.62, dz = 0.18;
    for (let i = 0; i <= 4; i++) { const u = -L / 2 + L * i / 4; F.kasten(u, 0, r, 0.1, y, 0.12, S); if (i % 2 === 0) F.kasten(u, 0, B / 2, 0.08, y + 0.1, 0.08, S); }
    for (let i = 0; i <= n; i++) F.kasten(-D / 2 + D * i / n, y, 0.15, 0.07, 0.14, 2.6, S, dz);
    F.kasten(0, y - 0.02, r, D, 0.12, 0.1, S); F.kasten(0, y + 0.1, B / 2, D, 0.08, 0.08, S);
    { const a = 0.15 - 1.25, b = 0.15 + 1.15, h = y + 0.155; G.viereck([-D / 2, h + dz, b], [D / 2, h + dz, b], [D / 2, h, a], [-D / 2, h, a], '#cfe6df', [0, 0.02, 1, 0.03]); }
    for (let i = 0; i < 4; i++) { const a = -L / 2 + L * i / 4 + 0.07; scheibe(G, a, a + L / 4 - 0.14, 0.2, 2.3, r); F.kasten(a + L / 8 - 0.07, 2.3, r, L / 4 - 0.1, 0.05, 0.05, S); }
    for (const s of [-1, 1]) quer(G, s * L / 2, 0.2, 2.3, r + 0.08, r + 0.95);
    for (const u of [-L / 4 - 0.6, L / 8]) { F.kasten(u, 0.44, r + 0.36, 2.2, 0.05, 0.38, H); for (const s of [-0.9, 0.9]) F.kasten(u + s, 0, r + 0.34, 0.06, 0.44, 0.28, S); }
    F.kasten(L * 0.36, 0.75, r + 0.09, 1.7, 1.25, 0.07, S); tafel(B_, L * 0.36, 0.8, r + 0.13, 1.6, 1.15, [0, 0, 0.5, 0.5]);   // Fahrpläne
  },
  // Bussteig B3: weinroter Stahlrahmen, Glas mit feinen weißen Linien, rote Felder, flaches Dach mit breiter Blende
  rot(F, G, L, B, B_) {
    const S = '#5c1f2d', r = -B / 2 + 0.05, n = 4, w = L / n;
    for (let i = 0; i <= n; i++) F.kasten(-L / 2 + 0.05 + (L - 0.1) * i / n, 0, r, 0.09, 2.35, 0.09, S); for (const s of [-1, 1]) F.kasten(s * (L / 2 - 0.05), 0, B / 2 - 0.05, 0.09, 2.35, 0.09, S);
    F.kasten(0, 2.35, 0, L + 0.06, 0.18, B + 0.06, S); F.viereck([-L / 2 + 0.1, 2.54, B / 2 - 0.1], [L / 2 - 0.1, 2.54, B / 2 - 0.1], [L / 2 - 0.1, 2.54, -B / 2 + 0.1], [-L / 2 + 0.1, 2.54, -B / 2 + 0.1], '#8f9698');
    for (let i = 0; i < n; i++) { const a = -L / 2 + w * i + 0.07; scheibe(G, a, a + w - 0.14, 0.12, 2.3, r); if (i % 2 === 0) F.kasten(a + w / 2 - 0.07, 1.15, r, w - 0.14, 0.75, 0.03, '#7d2a2a'); }
    for (const s of [-1, 1]) quer(G, s * (L / 2 - 0.05), 0.12, 2.3, r + 0.05, B / 2 - 0.1);
    F.kasten(-0.3, 0.44, r + 0.34, 2.2, 0.05, 0.36, '#8a6a48'); for (const s of [-1.1, 0.5]) F.kasten(s, 0, r + 0.32, 0.05, 0.44, 0.26, S); tafel(B_, L / 2 - w / 2, 1, r + 0.03, w - 0.2, 0.9, [0, 0, 0.25, 0.5]);
  },
  // Hallen mit Gründach in der übrigen Stadt; wenige Flächen, weil rund 570 davon als Instanzen stehen
  neu(F, G, L, B) {
    const S = '#4a5055', r = -B / 2 + 0.06;
    for (const s of [-1, 1]) { F.kasten(s * (L / 2 - 0.08), 0, r, 0.09, 2.38, 0.09, S); }
    F.kasten(-L / 2 + 0.08, 0, B / 2 - 0.12, 0.09, 2.38, 0.09, S); F.kasten(0, 2.38, 0, L, 0.2, B, S);
    F.viereck([-L / 2 + 0.07, 2.6, B / 2 - 0.07], [L / 2 - 0.07, 2.6, B / 2 - 0.07], [L / 2 - 0.07, 2.6, -B / 2 + 0.07], [-L / 2 + 0.07, 2.6, -B / 2 + 0.07], '#6f8a45');
    scheibe(G, -L / 2 + 0.13, L / 2 - 0.13, 0.15, 2.3, r); quer(G, -L / 2 + 0.08, 0.15, 2.3, r + 0.05, B / 2 - 0.17);
    F.kasten(L / 2 - 0.08, 0.25, 0.02, 0.14, 1.95, 1.2, S); F.viereck([L / 2 - 0.155, 0.4, -0.5], [L / 2 - 0.155, 0.4, 0.54], [L / 2 - 0.155, 2.05, 0.54], [L / 2 - 0.155, 2.05, -0.5], '#e4e0d2');   // Plakatvitrine
    F.kasten(-0.35, 0.44, r + 0.34, 1.9, 0.06, 0.38, '#8a6a48'); F.kasten(-0.35, 0, r + 0.3, 1.5, 0.44, 0.06, S); F.kasten(L / 2 - 1, 1, r + 0.05, 0.75, 1, 0.04, '#e9e6da');   // Bank, Fahrplan
  },
};
// ------------------------------------------------------------ Bilder
let STOFF = null;
const leinwand = (w, h, mal) => { const c = document.createElement('canvas'); c.width = w; c.height = h; mal(c.getContext('2d')); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; };
function schild(g, x, y, s) { g.fillStyle = '#123a6b'; g.fillRect(x, y, 256, 128); g.fillStyle = '#fff'; g.font = 'bold 34px "Barlow", sans-serif'; g.textBaseline = 'middle'; g.fillText('Hauptbahnhof', 12, y + 32, 232); g.fillStyle = '#ffd21f'; g.fillRect(12, y + 58, 84, 58); g.fillStyle = '#123a6b'; g.textAlign = 'center'; g.font = 'bold 46px "Barlow", sans-serif'; g.fillText(s, 54, y + 89, 78); g.textAlign = 'left'; g.fillStyle = '#fff'; g.font = '30px "Barlow", sans-serif'; g.fillText('Bussteig', 110, y + 89, 136); }
const STEIGE = ['A', 'B1', 'B2', 'B3', 'C1', 'C2', 'C3'];
function stoffe() {
  if (STOFF) return STOFF; const glasbild = leinwand(64, 128, g => { g.fillStyle = 'rgba(190,214,220,.24)'; g.fillRect(0, 0, 64, 128); g.fillStyle = 'rgba(245,250,252,.75)'; for (let y = 16; y < 128; y += 16) g.fillRect(0, y, 64, 1); }); glasbild.wrapS = glasbild.wrapT = THREE.RepeatWrapping;
  const bild = leinwand(512, 1024, g => { g.fillStyle = '#eeece4'; g.fillRect(0, 512, 256, 512); for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) { const x = 10 + i * 124, y = 524 + j * 248; g.fillStyle = '#fff'; g.fillRect(x, y, 112, 236); g.fillStyle = ['#0a7f8c', '#c23b32', '#3b7a3f', '#1d5aa8'][i * 2 + j]; g.fillRect(x, y, 112, 24); g.fillStyle = '#8b8f94'; for (let k = 0; k < 22; k++) g.fillRect(x + 8, y + 34 + k * 9, 40 + (k * 37) % 56, 3); }
    g.fillStyle = '#2f6d86'; g.fillRect(256, 512, 256, 512); g.fillStyle = '#e7d9a8'; g.fillRect(256, 800, 256, 224); g.fillStyle = '#f6f3ea'; g.font = 'bold 60px "Barlow", sans-serif'; g.fillText('Münster', 276, 620, 216); g.fillRect(276, 640, 150, 8); STEIGE.forEach((s, i) => { g.save(); g.translate(i % 2 * 256, 0); schild(g, 0, (i >> 1) * 128, s); g.restore(); }); });
  STOFF = { fest: new THREE.MeshLambertMaterial({ vertexColors: true }), glas: new THREE.MeshLambertMaterial({ map: glasbild, vertexColors: true, transparent: true, depthWrite: false, side: THREE.DoubleSide }), bild: new THREE.MeshLambertMaterial({ map: bild }),
    klar: new THREE.MeshLambertMaterial({ color: '#bed6dc', transparent: true, opacity: 0.3, depthWrite: false, side: THREE.DoubleSide }) }; return STOFF;
}
const steigUV = s => { const i = STEIGE.indexOf(s), x = i % 2 / 2, y = (i >> 1) / 8; return [x, 1 - y - 0.125, x + 0.5, 1 - y]; };
export const HALT = {
  boxen: BOXEN, extra: EXTRA,
  // vor addEdges und buildProps: die kleinen Häuschen aus der Karte, die neben den Hallen standen, an deren Stelle rücken (sie bleiben Treffpunkt der wartenden Leute, gezeichnet wird nur die Halle)
  start(W, COLL) {
    const P = (W.props || []).filter(p => p[0] === 'F:shelter'), nah = (q, r) => { let b = null, d = r; for (const p of P) if (!p.eigen) { const e = Math.hypot(p[1] - q[1], p[2] - q[2]); if (e < d) { d = e; b = p; } } return b; };
    for (const q of [...EXTRA, ...BOXEN]) { let p = nah(q, 13); if (!p) W.props.push(p = ['F:shelter', 0, 0, 0]); p[1] = q[1]; p[2] = q[2]; p[3] = q[3]; p.eigen = true; }
    // Kunstwerk und Fahrkartenautomat am Bussteig B1 standen vor der Halle im Weg: zurück an die Stelle aus OSM (Kunst hinter, Automat in der Halle)
    for (const p of W.props) for (const [k, x, z, x1, z1] of [['F:statue', 453.06, 571.49, 456.4, 572.1], ['F:vending_machine', 453.37, 570.42, 454.55, 570.35]]) if (p[0] === k && Math.hypot(p[1] - x, p[2] - z) < 0.3) { p[1] = x1; p[2] = z1; }
    for (const q of EXTRA) if (COLL[q[0]]) { const c = Math.cos(q[3]), s = Math.sin(q[3]), a = q[4] / 2, b = q[5] / 2; COLL[q[0]].push([[-a, -b], [a, -b], [a, b], [-a, b]].flatMap(([u, t]) => [+(q[1] + u * c + t * s).toFixed(2), +(q[2] - u * s + t * c).toFixed(2)])); }
  },
  // Häuschen im übrigen Stadtgebiet: ein Modell als Instanzen
  haeuschen(liste, inst) { const F = new Netz(), G = new Netz(), L = liste.filter(p => !p.eigen), S = stoffe(); MODELL.neu(F, G, 4.2, 1.5); inst(F.geo(), S.fest, L).castShadow = true; inst(G.geo(), S.klar, L); },
  // nach dem Laden der Kachel: graue Quader herausnehmen, Hallen einsetzen
  bau(grp, key) {
    const L = BOXEN.filter(q => q[0] === key), alle = [...L, ...EXTRA.filter(q => q[0] === key)]; if (!alle.length) return; let weg = 0;
    const O = L.map(q => [q[1], q[2], Math.cos(q[3]), Math.sin(q[3]), q[4] / 2 + 0.25, q[5] / 2 + 0.25]);
    if (O.length) for (const m of grp.children) { if (m.isInstancedMesh || !m.geometry?.index || !m.geometry.attributes.color) continue; const P = m.geometry.attributes.position.array, I = m.geometry.index.array, raus = new Set();
      for (let i = 0; i < I.length; i += 3) { const a = I[i] * 3; if (!O.some(o => Math.abs(P[a] - o[0]) < 13 && Math.abs(P[a + 2] - o[1]) < 13)) continue; const t = [a, I[i + 1] * 3, I[i + 2] * 3]; if (!t.some(v => P[v + 1] > 0.6) || t.some(v => P[v + 1] > 4)) continue;
        if (O.some(o => t.every(v => { const x = P[v] - o[0], z = P[v + 2] - o[1]; return Math.abs(x * o[2] - z * o[3]) < o[4] && Math.abs(x * o[3] + z * o[2]) < o[5]; }))) raus.add(i); }
      if (raus.size) { const neu = new I.constructor(I.length - raus.size * 3); let n = 0; for (let i = 0; i < I.length; i += 3) if (!raus.has(i)) { neu[n++] = I[i]; neu[n++] = I[i + 1]; neu[n++] = I[i + 2]; } m.geometry.setIndex(new THREE.BufferAttribute(neu, 1)); weg += raus.size; } }
    const S = stoffe(), M = {}, m4 = new THREE.Matrix4(), netz = k => M[k] || (M[k] = []);
    for (const q of alle) { const F = new Netz(), G = new Netz(), B = new Netz(); MODELL[q[6]](F, G, q[4], q[5], B);
      if (q[7]) { const u = q[6] === 'rot' ? -0.6 : 0, y = q[6] === 'rot' ? 1.86 : 2.12, t = q[5] / 2 - 0.1; F.kasten(u, y, t, 0.96, 0.46, 0.08, '#2f3438'); for (const s of [1, -1]) { const z = t + s * 0.045, b = 0.45 * s; B.viereck([u - b, y + 0.02, z], [u + b, y + 0.02, z], [u + b, y + 0.44, z], [u - b, y + 0.44, z], '#fff', steigUV(q[7])); } }   // Anzeige mit Bussteig
      m4.makeRotationY(q[3]).setPosition(q[1], 0, q[2]); for (const [k, n] of [['fest', F], ['glas', G], ['bild', B]]) if (n.p.length) netz(k).push(n.geo().applyMatrix4(m4)); }
    for (const k in M) { const g = new THREE.BufferGeometry(); for (const [n, z] of [['position', 3], ['normal', 3], ['color', 3], ['uv', 2]]) { const a = new Float32Array(M[k].reduce((s, e) => s + e.attributes[n].array.length, 0)); let o = 0; for (const e of M[k]) { a.set(e.attributes[n].array, o); o += e.attributes[n].array.length; } g.setAttribute(n, new THREE.BufferAttribute(a, z)); }
      g.computeBoundingSphere(); const m = new THREE.Mesh(g, S[k]); m.matrixAutoUpdate = false; m.castShadow = k !== 'glas'; m.receiveShadow = true; m.userData.halt = weg; grp.add(m); }
  },
};
