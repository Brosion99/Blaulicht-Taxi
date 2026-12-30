// Tankstellen nach Vorlagen (Nutzer 30.12.: „Passe alle Tankstellen in Münster den Vorlagen an“). In den Kacheln standen nur graue Dachplatten auf Pfosten und Ziegelkästen als Shop.
// Beim Laden der Kachel werden sie herausgenommen und je Marke neu aufgebaut: Dach mit Blende und Schriftzug, Zapfinseln, Preismast, Shop oder Waschhalle.
// Lage und Maße: ms/tankstellen.json (aus Luftbildern, Dachhöhen und OSM, siehe patches/tankstellen/daten.py). Farben nach Fotos; Schriftzüge vereinfacht nachgezeichnet, Preise erfunden.
import * as THREE from 'three';
// Marke: band = Streifen der Blende [von, bis, Farbe], feld = farbiges Feld hinter dem Schriftzug, zapf = Zapfsäule, wand/attika = Shop, mast = Art und Farben
const W = '#eef0ee', G = '#8d9296';
const STIL = {
  westfalen: { band: [[0, .1, '#f2c21a'], [.1, 1, '#152f63']], feld: '#f6c414', zapf: '#f6c414', insel: '#b9bab6', wand: '#e9e7e1', attika: '#152f63', shop: ['Shop', '#fff', '#152f63'], mast: ['saeule', '#f6c414', '#f6c414'], logo: 1, text: ['Westfalen', '#16181c', '#f6c414', 'italic 800'], fahne: '#f6c414' },
  aral: { band: [[0, .82, '#0b63b5'], [.82, 1, '#f3f6f8']], zapf: '#0b63b5', insel: '#2b78bf', wand: '#f1f2f1', attika: '#0b63b5', shop: ['Aral Shop', '#fff', '#0b63b5'], mast: ['saeule', '#0b63b5', '#0b63b5'], text: ['Aral.  Alles super.', '#fff', '#0b63b5', '700'], fahne: '#0b63b5' },
  shell: { band: [[0, .16, '#d3202b'], [.16, 1, '#fbcf0c']], zapf: '#fbcf0c', insel: '#c4c4c0', wand: '#f0efea', attika: '#d3202b', shop: ['Shell Shop', '#fff', '#d3202b'], mast: ['saeule', '#f4f4f1', '#d3202b'], logo: 1, fahne: '#fbcf0c' },
  esso: { band: [[0, .82, '#f2f3f2'], [.82, .95, '#d8232f'], [.95, 1, '#f2f3f2']], zapf: '#e9ebec', insel: '#c4c4c0', wand: '#efefec', attika: '#d8232f', shop: ['Shop', '#fff', '#d8232f'], mast: ['saeule', '#f2f3f2', '#1d3f94'], text: ['Esso', '#d8232f', '#f2f3f2', '800'] },
  jet: { band: [[0, 1, '#fdd306']], zapf: '#fdd306', insel: '#c4c4c0', wand: '#f0efea', attika: '#fdd306', shop: ['JET Shop', '#0a4a9b', '#fdd306'], mast: ['saeule', '#fdd306', '#fdd306'], text: ['JET', '#0a4a9b', '#fdd306', 'italic 900'] },
  star: { band: [[0, .8, '#dc1f2e'], [.8, 1, '#f2f3f2']], zapf: '#dc1f2e', insel: '#c4c4c0', wand: '#f0efea', attika: '#dc1f2e', shop: ['Shop', '#fff', '#dc1f2e'], mast: ['saeule', '#f2f3f2', '#dc1f2e'], text: ['star', '#fff', '#dc1f2e', '900'] },
  raiffeisen: { band: [[0, 1, '#0a7a3c']], zapf: '#0a7a3c', insel: '#c4c4c0', stuetze: '#8b9094', wand: '#e8e8e3', attika: '#0a7a3c', shop: ['24h tanken', '#fff', '#0a7a3c'], mast: ['saeule', '#dfe2e2', '#0a7a3c'], text: ['Raiffeisen', '#fff', '#0a7a3c', '700'] },
  bft: { band: [[0, .07, '#f08a1c'], [.07, .14, '#1b1c1f'], [.14, .21, '#d3202b'], [.21, 1, '#f2f3f2']], zapf: '#e9ebec', insel: '#c4c4c0', wand: '#efeeea', attika: '#d3202b', shop: ['Shop', '#fff', '#d3202b'], mast: ['saeule', '#f2f3f2', '#d3202b'], text: ['bft', '#d3202b', '#f2f3f2', '900'] },
  os: { band: [[0, 1, '#dfe1df']], zapf: '#ee7d1a', insel: '#c4c4c0', mast: ['schild', '#8b9094', '#ee7d1a'], logo: 1, text: ['OS', '#ee7d1a', '#dfe1df', '900'] },
  ratio: { band: [[0, 1, '#e8eaea']], zapf: '#d8232f', insel: '#c4c4c0', wand: '#dfe2e2', attika: '#e8eaea', shop: ['Tank & Shop', '#c9202c', '#e8eaea'], mast: ['schraeg', '#eceeee', '#c9202c'], text: ['RATIO', '#c9202c', '#e8eaea', '900'], gitter: 1 },
  deim: { zapf: '#e9ebec', insel: '#c4c4c0', mast: ['schraeg', '#eceeee', '#1b1c1f'], text: ['Deim', '#1b1c1f', '#f2f3f2', '800'] },
  weihermann: { band: [[0, 1, '#1d3767']], zapf: '#2a5ca8', insel: '#c4c4c0', stuetze: '#2a5ca8', mast: ['saeule', '#2a5ca8', '#2a5ca8'], text: ['Weihermann', '#fff', '#1d3767', '700'] },
  wiesmann: { band: [[0, 1, '#eceeec']], zapf: '#e9ebec', insel: '#c4c4c0', mast: ['schild', '#8b9094', '#5b6166'], text: ['Wiesmann', '#5b6166', '#eceeec', '700'] },
  washtime: { band: [[0, 1, '#1a5fb4']], zapf: '#1a5fb4', insel: '#c4c4c0', wand: '#e6e9ea', attika: '#1a5fb4', shop: ['WASHTIME', '#fff', '#1a5fb4'], mast: ['saeule', '#1a5fb4', '#1a5fb4'], text: ['WASHTIME', '#fff', '#1a5fb4', '800'], fahne: '#1a5fb4', sauger: 1 },
  mrwash: { band: [[0, 1, '#e7e9e9']], zapf: '#d3202b', insel: '#c4c4c0', wand: '#e7e9e9', attika: '#d3202b', shop: ['Mr. Wash', '#fff', '#d3202b'], mast: ['saeule', '#f2f3f2', '#d3202b'], text: ['Mr. Wash', '#d3202b', '#e7e9e9', '800'] },
  ectank: { band: [[0, .16, '#1f6fb7'], [.16, 1, '#eef0ee']], zapf: '#1f6fb7', insel: '#c4c4c0', wand: '#efeeea', attika: '#1f6fb7', shop: ['Shop', '#fff', '#1f6fb7'], mast: ['saeule', '#eef0ee', '#1f6fb7'], text: ['EC-Tank', '#1f6fb7', '#eef0ee', '800'] },
  markant: { band: [[0, .16, '#e2231a'], [.16, 1, '#f7d117']], zapf: '#f7d117', insel: '#c4c4c0', wand: '#efeeea', attika: '#e2231a', shop: ['Shop', '#fff', '#e2231a'], mast: ['schild', '#8b9094', '#e2231a'], text: ['Markant', '#e2231a', '#f7d117', '900'] },
  bs: { zapf: '#e9ebec', insel: '#c4c4c0', mast: ['schild', '#8b9094', '#1f6fb7'], text: ['Autogas', '#fff', '#1f6fb7', '800'] },
  ebbing: { zapf: '#e9ebec', insel: '#c4c4c0', mast: ['schild', '#8b9094', '#3f6f4a'], text: ['Ebbing', '#fff', '#3f6f4a', '700'] },
  lng: { band: [[0, .16, '#2c8fc4'], [.16, 1, '#eef0ee']], zapf: '#2c8fc4', insel: '#c4c4c0', mast: ['schild', '#8b9094', '#2c8fc4'], text: ['LNG', '#2c8fc4', '#eef0ee', '900'] },
};
STIL.shell.text = ['Shell', '#d3202b', '#fbcf0c', '900'];
const NAMEN = Object.keys(STIL), ZB = 512, ZH = 200, BB = 1024, BH = 2048;   // Bild: je Marke eine Zelle, 2 Spalten, 10 Reihen
const _c = new THREE.Color();
class Netz {
  constructor() { this.p = []; this.n = []; this.c = []; this.t = []; }
  dreieck(a, b, c, n, f, uv) { _c.set(f); const P = [a, b, c]; for (let i = 0; i < 3; i++) { this.p.push(...P[i]); this.n.push(...n); this.c.push(_c.r, _c.g, _c.b); if (uv) this.t.push(...uv[i]); } }
  viereck(a, b, c, d, f, uv) {   // gegen den Uhrzeiger von außen
    const x1 = b[0] - a[0], y1 = b[1] - a[1], z1 = b[2] - a[2], x2 = d[0] - a[0], y2 = d[1] - a[1], z2 = d[2] - a[2]; let n = [y1 * z2 - z1 * y2, z1 * x2 - x1 * z2, x1 * y2 - y1 * x2]; const l = Math.hypot(...n) || 1; n = n.map(v => v / l);
    const u = uv && [[uv[0], uv[1]], [uv[2], uv[1]], [uv[2], uv[3]], [uv[0], uv[3]]]; this.dreieck(a, b, c, n, f, u && [u[0], u[1], u[2]]); this.dreieck(a, c, d, n, f, u && [u[0], u[2], u[3]]);
  }
  // Quader in gedrehter Lage o = {x, z, c, s}: u entlang (c, s), t quer (-s, c)
  kasten(o, u, y, t, b, h, d, f, boden) {
    const P = (i, j, k) => { const a = u + i * b / 2, e = t + k * d / 2; return [o.x + a * o.c - e * o.s, y + j * h, o.z + a * o.s + e * o.c]; };
    this.viereck(P(-1, 0, 1), P(1, 0, 1), P(1, 1, 1), P(-1, 1, 1), f); this.viereck(P(1, 0, -1), P(-1, 0, -1), P(-1, 1, -1), P(1, 1, -1), f); this.viereck(P(1, 0, 1), P(1, 0, -1), P(1, 1, -1), P(1, 1, 1), f); this.viereck(P(-1, 0, -1), P(-1, 0, 1), P(-1, 1, 1), P(-1, 1, -1), f);
    this.viereck(P(-1, 1, 1), P(1, 1, 1), P(1, 1, -1), P(-1, 1, -1), f); if (boden) this.viereck(P(-1, 0, -1), P(1, 0, -1), P(1, 0, 1), P(-1, 0, 1), f);
  }
  rohr(x, z, y0, y1, r, n, f, deckel) { for (let i = 0; i < n; i++) { const a = i / n * 2 * Math.PI, b = (i + 1) / n * 2 * Math.PI, P = (w, y) => [x + Math.cos(w) * r, y, z - Math.sin(w) * r]; this.viereck(P(a, y0), P(b, y0), P(b, y1), P(a, y1), f); if (deckel) this.dreieck([x, y1, z], P(a, y1), P(b, y1), [0, 1, 0], f); } }
  // Bild oder Fläche an beiden Seiten einer Tafel
  tafel(o, u, y, t, b, h, uv, f = '#fff', seiten = [1, -1]) { for (const s of seiten) { const P = (i, j) => { const a = u + s * i * b / 2, e = s * t; return [o.x + a * o.c - e * o.s, y + j * h, o.z + a * o.s + e * o.c]; }; this.viereck(P(-1, 0), P(1, 0), P(1, 1), P(-1, 1), f, uv); } }
  geo(k) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(this.n, 3)); if (k === 'bild') g.setAttribute('uv', new THREE.Float32BufferAttribute(this.t, 2)); else g.setAttribute('color', new THREE.Float32BufferAttribute(this.c, 3)); g.computeBoundingSphere(); return g; }
}
// ------------------------------------------------------------ Umrisse
function kanten(L, d = 0) {   // Umriss als Kanten p -> q von außen gesehen von links nach rechts, um d nach außen versetzt
  const n = L.length / 2, P = [...Array(n)].map((_, i) => [L[2 * i], L[2 * i + 1]]); let A = 0; for (let i = 0; i < n; i++) { const a = P[i], b = P[(i + 1) % n]; A += a[0] * b[1] - b[0] * a[1]; }
  const v = A > 0 ? 1 : -1, N = P.map((a, i) => { const b = P[(i + 1) % n], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [v * (b[1] - a[1]) / l, -v * (b[0] - a[0]) / l]; });
  const Q = P.map((a, i) => { const e = N[(i + n - 1) % n], f = N[i], k = Math.max(0.35, 1 + e[0] * f[0] + e[1] * f[1]); return [a[0] + d * (e[0] + f[0]) / k, a[1] + d * (e[1] + f[1]) / k]; });
  const K = Q.map((a, i) => { const b = Q[(i + 1) % n], m = N[i], um = (b[0] - a[0]) * m[1] - (b[1] - a[1]) * m[0] > 0; return { p: um ? a : b, q: um ? b : a, n: m, l: Math.hypot(b[0] - a[0], b[1] - a[1]) }; }); K.ecken = Q; return K;
}
function flaeche(N, ecken, y, f, unten) {
  const V = ecken.map(p => new THREE.Vector2(p[0], p[1])); for (const [a, b, c] of THREE.ShapeUtils.triangulateShape(V, [])) { const A = V[a], B = V[b], C = V[c], k = (B.x - A.x) * (C.y - A.y) - (B.y - A.y) * (C.x - A.x), T = (k > 0) !== !!unten ? [A, C, B] : [A, B, C]; N.dreieck(...T.map(v => [v.x, y, v.y]), [0, unten ? -1 : 1, 0], f); }
}
const wand = (N, k, y0, y1, f, a = 0, b = k.l, raus = 0, uv) => { const P = (s, y) => { const t = s / k.l; return [k.p[0] + (k.q[0] - k.p[0]) * t + k.n[0] * raus, y, k.p[1] + (k.q[1] - k.p[1]) * t + k.n[1] * raus]; }; N.viereck(P(a, y0), P(b, y0), P(b, y1), P(a, y1), f, uv); };
const nahe = (L, x, z, r) => {   // im Umriss oder höchstens r daneben
  let drin = false, n = L.length; for (let i = 0, j = n - 2; i < n; j = i, i += 2) { const ax = L[i], az = L[i + 1], bx = L[j], bz = L[j + 1]; if ((az > z) !== (bz > z) && x < (bx - ax) * (z - az) / (bz - az) + ax) drin = !drin; if (r > 0) { const dx = bx - ax, dz = bz - az, t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1))); if (Math.hypot(ax + dx * t - x, az + dz * t - z) < r) return true; } } return drin;
};
// ------------------------------------------------------------ Bilder
let STOFF = null;
const zelle = m => { const i = NAMEN.indexOf(m); return [(i % 2) * ZB, (i >> 1) * ZH]; };
const uv = (m, x, y, b, h) => { const [X, Y] = zelle(m); return [(X + x + 1) / BB, 1 - (Y + y + h - 1) / BH, (X + x + b - 1) / BB, 1 - (Y + y + 1) / BH]; };
const UV = { text: m => uv(m, 0, 0, 288, 96), shop: m => uv(m, 0, 100, 288, 96), logo: m => uv(m, 292, 0, 98, 98), zapf: m => uv(m, 292, 100, 98, 98), preis: m => uv(m, 394, 0, 116, 198) };
const WASCH = [2 / BB, 1 - (2000 + 46) / BH, 286 / BB, 1 - 2002 / BH];
function zeichen(g, m, x, y, s) {   // vereinfachte Markenzeichen auf 100 x 100
  g.save(); g.translate(x, y); g.scale(s / 100, s / 100); const F = (f, ...P) => { g.fillStyle = f; g.beginPath(); P.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.closePath(); g.fill(); }, T = (t, f, gr, art = '800') => { g.fillStyle = f; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `${art} ${gr}px "Barlow", sans-serif`; g.fillText(t, 50, 54, 92); };
  const S = STIL[m], hg = f => { g.fillStyle = f; g.fillRect(0, 0, 100, 100); };
  if (m === 'westfalen') { hg('#c8202c'); F('#fff', [14, 84], [24, 62], [30, 44], [42, 38], [56, 40], [64, 24], [72, 12], [78, 20], [88, 32], [84, 38], [76, 34], [74, 48], [66, 60], [80, 70], [76, 76], [60, 66], [44, 62], [34, 68], [26, 86]); }
  else if (m === 'aral') { hg('#0b63b5'); F('#fff', [50, 8], [92, 50], [50, 92], [8, 50]); F('#0b63b5', [50, 20], [80, 50], [50, 80], [20, 50]); g.fillStyle = '#fff'; g.fillRect(12, 41, 76, 18); T('ARAL', '#0b63b5', 20, '900'); }
  else if (m === 'shell') { hg('#f4f4f1'); const P = []; for (let i = 0; i <= 12; i++) { const a = Math.PI * (1.08 - i * 1.16 / 12), r = i % 2 ? 41 : 44; P.push([50 + Math.cos(a) * r, 54 - Math.sin(a) * r]); } F('#d3202b', ...P, [66, 84], [66, 90], [34, 90], [34, 84]); F('#fbcf0c', ...P.map(p => [50 + (p[0] - 50) * .82, 54 + (p[1] - 54) * .82]), [61, 78], [61, 84], [39, 84], [39, 78]); g.strokeStyle = '#d3202b'; g.lineWidth = 3; for (let i = 1; i < 6; i++) { const a = Math.PI * i / 6; g.beginPath(); g.moveTo(50 + Math.cos(a) * 6, 78); g.lineTo(50 + Math.cos(a) * 33, 54 - Math.sin(a) * 33); g.stroke(); } }
  else if (m === 'esso') { hg('#f2f3f2'); g.strokeStyle = '#1d3f94'; g.lineWidth = 7; g.beginPath(); g.ellipse(50, 50, 44, 30, 0, 0, 7); g.stroke(); T('Esso', '#d8232f', 36); }
  else if (m === 'raiffeisen') { hg('#0a7a3c'); g.strokeStyle = '#fff'; g.lineWidth = 11; g.beginPath(); g.moveTo(20, 80); g.lineTo(68, 22); g.moveTo(80, 80); g.lineTo(32, 22); g.stroke(); }
  else if (m === 'os') { hg('#ee7d1a'); T('OS', '#fff', 62, '900'); }
  else if (m === 'washtime') { hg('#1a5fb4'); g.fillStyle = '#f7d117'; g.beginPath(); g.moveTo(50, 10); g.quadraticCurveTo(84, 54, 70, 74); g.arc(50, 66, 22, .4, Math.PI - .4); g.quadraticCurveTo(16, 54, 50, 10); g.fill(); }
  else { hg(S.text[2]); T(S.text[0], S.text[1], S.text[0].length > 5 ? 24 : 40, S.text[3]); }
  g.restore();
}
function stoffe() {
  if (STOFF) return STOFF; const c = document.createElement('canvas'); c.width = BB; c.height = BH; const g = c.getContext('2d');
  NAMEN.forEach((m, i) => {
    const S = STIL[m], [X, Y] = zelle(m); g.save(); g.translate(X, Y); const schrift = (t, y, f, hg, art) => { if (hg) { g.fillStyle = hg; g.fillRect(0, y, 288, 96); } g.fillStyle = f; g.textAlign = 'center'; g.textBaseline = 'middle'; let gr = 78; do g.font = `${art} ${gr}px "Barlow", sans-serif`; while (g.measureText(t).width > 268 && (gr -= 3) > 20); g.fillText(t, 144, y + 51); };
    schrift(S.text[0], 0, S.text[1], null, S.text[3]); if (S.shop) schrift(S.shop[0], 100, S.shop[1], null, '700'); zeichen(g, m, 292, 0, 98);
    g.fillStyle = '#23272b'; g.fillRect(292, 100, 98, 98); g.fillStyle = '#a9c3a4'; g.fillRect(300, 106, 82, 26); g.fillStyle = '#1b1d1f'; g.font = '700 20px "Barlow", sans-serif'; g.textAlign = 'right'; g.textBaseline = 'middle'; g.fillText('42,17 €', 378, 120); ['#1d1f22', '#2f8a48', '#2c67b0'].forEach((f, k) => { g.fillStyle = '#e8eaea'; g.fillRect(300 + k * 28, 140, 24, 50); g.fillStyle = f; g.fillRect(303 + k * 28, 144, 18, 26); });   // Zapfsäule: Anzeige und Zapfpistolen
    g.fillStyle = '#14171a'; g.fillRect(394, 0, 116, 198); [['Diesel', '1,59'], ['Super', '1,74'], ['E10', '1,68']].forEach(([n, p], k) => { g.fillStyle = '#e9ebec'; g.font = '600 20px "Barlow", sans-serif'; g.textAlign = 'left'; g.fillText(n, 402, 16 + k * 64); g.fillStyle = m === 'weihermann' ? '#f4f6f8' : '#ffd84a'; g.font = '700 40px "Barlow", sans-serif'; g.textAlign = 'right'; g.fillText(p, 494, 44 + k * 64); g.font = '700 20px "Barlow", sans-serif'; g.fillText('9', 506, 34 + k * 64); }); g.restore();
  });
  g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '700 40px "Barlow", sans-serif'; g.fillText('Autowäsche', 144, 2025, 270);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  return STOFF = { fest: new THREE.MeshLambertMaterial({ vertexColors: true }), bild: new THREE.MeshLambertMaterial({ map: t, transparent: true, alphaTest: 0.08 }), licht: new THREE.MeshBasicMaterial({ vertexColors: true }) };
}
// ------------------------------------------------------------ Bauteile
const lage = (x, z, w) => ({ x, z, c: Math.cos(w), s: Math.sin(w) });
function schriftzug(N, k, y, h, bild, mitte) { const b = h * 3; wand(N.bild, k, y, y + h, '#fff', mitte - b / 2, mitte + b / 2, 0.06, bild); }
function dach(N, o, d, S) {
  const y1 = d.y, y0 = y1 - d.b, A = kanten(d.p, 0.12);
  A.forEach(k => { for (const [a, b, f] of S.band) wand(N.fest, k, y0 + a * d.b, y0 + b * d.b, f); }); flaeche(N.fest, A.ecken, y1, o.farbe || '#c6c8c4'); flaeche(N.licht, A.ecken, y0, '#8f9492', true);
  for (const i of d.k) { const k = A[i]; if (k.l < 3.2) continue; const h = Math.min(d.b * .86, k.l / 3.4), y = y0 + (d.b - h) / 2, nb = STIL[o.m] === STIL.westfalen;
    if (nb) { const b = Math.min(5.4, k.l * .5), a = k.l - b; wand(N.fest, k, y0, y1, S.feld, a, k.l, 0.03); schriftzug(N, k, y, h, UV.text(o.m), a + b / 2); }
    else if (k.l > 12) { schriftzug(N, k, y, h, UV.text(o.m), h * 1.9); schriftzug(N, k, y, h, UV.text(o.m), k.l - h * 1.9); } else schriftzug(N, k, y, h, UV.text(o.m), k.l / 2); }
  if (S.logo && d.k.length && d.y > 4.4) { const k = A[d.k[0]], w = Math.atan2(k.q[1] - k.p[1], k.q[0] - k.p[0]), t = 1 - 1.6 / k.l, L = lage(k.p[0] + (k.q[0] - k.p[0]) * t - k.n[0] * .5, k.p[1] + (k.q[1] - k.p[1]) * t - k.n[1] * .5, w); N.fest.kasten(L, 0, y1, 0, 1.3, 1.35, .16, '#d5d7d5'); N.bild.tafel(L, 0, y1 + .06, .12, 1.2, 1.2, UV.logo(o.m)); }
  if (S.gitter) A.forEach(k => { const w = Math.atan2(k.q[1] - k.p[1], k.q[0] - k.p[0]), n = Math.round(k.l / 1.6); for (let i = 0; i < n; i++) if ((i + .5) * k.l / n > 3.5 && (i + .5) * k.l / n < k.l - 3.5) wand(N.fest, k, y0 + .12, y1 - .12, '#aeb4b6', (i + .45) * k.l / n, (i + .55) * k.l / n, 0.03); });
}
function leuchten(N, o, x, z, c, s, y) { const L = { x, z, c, s }; for (const t of [-2.4, 2.4]) if (o.dach.some(d => nahe(d.p, x - t * s, z + t * c, 0) && nahe(d.p, x + 1.2 * c - t * s, z + 1.2 * s + t * c, 0) && nahe(d.p, x - 1.2 * c - t * s, z - 1.2 * s + t * c, 0))) { const P = (u, v) => [x + u * c - (t + v) * s, y, z + u * s + (t + v) * c]; N.licht.viereck(P(-1.1, -.22), P(1.1, -.22), P(1.1, .22), P(-1.1, .22), '#fbfaf2'); } }
function insel(N, o, q, S) {
  const [x0, z0, x1, z1] = q, l = Math.hypot(x1 - x0, z1 - z0), L = lage((x0 + x1) / 2, (z0 + z1) / 2, Math.atan2(z1 - z0, x1 - x0)), F = N.fest, d = o.dach.find(e => nahe(e.p, L.x, L.z, 0)), gross = l > 3.6;
  F.kasten(L, 0, 0, 0, l, .16, 1.15, S.insel); const zapf = u => {
    if (S.sauger) { F.kasten(L, u, .16, 0, .6, 1.5, .55, '#dfe3e5'); F.kasten(L, u, 1.66, 0, .66, .22, .6, S.zapf); return; }
    F.kasten(L, u, .16, 0, .98, .75, .52, S.zapf); F.kasten(L, u, .91, 0, .94, .85, .48, '#e4e6e6'); N.bild.tafel(L, u, .95, .265, .78, .78, UV.zapf(o.m)); F.kasten(L, u, 1.76, 0, 1.02, .3, .56, S.zapf);
    for (const t of [-1, 1]) { F.kasten(L, u + .54, .5, t * .16, .05, 1.35, .05, '#1c1e20'); }
  };
  if (gross) { zapf(-l * .27); zapf(l * .27); F.kasten(L, l * .08 + .4, .16, 0, .34, .8, .34, '#6d7377'); } else zapf(d ? -.55 : 0);
  for (const u of [-1, 1]) F.rohr(L.x + u * (l / 2 - .2) * L.c, L.z + u * (l / 2 - .2) * L.s, .16, .95, .07, 5, '#e8c21a', true);
  if (d) { const u = gross ? 0 : .75; F.rohr(L.x + u * L.c, L.z + u * L.s, .16, d.y - d.b, gross ? .2 : .16, 8, S.stuetze || W); leuchten(N, o, L.x, L.z, L.c, L.s, d.y - d.b - .03); }
}
function mast(N, o, S) {
  const [x, z, w] = o.mast, L = lage(x, z, w + Math.PI / 2), [art, f, f2] = S.mast, F = N.fest, B = N.bild;   // Tafeln quer zur Straße, von beiden Richtungen lesbar
  if (art === 'saeule') { F.kasten(L, 0, 0, 0, 1.75, .5, .5, f2); F.kasten(L, 0, .5, 0, 1.7, 5.7, .42, f); F.kasten(L, 0, 6.2, 0, 1.75, .14, .48, f2); B.tafel(L, 0, 4.55, .24, 1.45, 1.45, UV.logo(o.m)); B.tafel(L, 0, 1.75, .24, 1.45, 2.5, UV.preis(o.m)); }
  else if (art === 'schild') { for (const u of [-.6, .6]) F.kasten(L, u, 0, 0, .12, 2, .12, f); F.kasten(L, 0, 2, 0, 1.6, 3, .28, f2); B.tafel(L, 0, 4, .17, .94, .94, UV.logo(o.m)); B.tafel(L, 0, 2.08, .17, 1.05, 1.82, UV.preis(o.m)); }
  else { const h = o.m === 'ratio' ? 9 : 5.2, P = (u, y, t) => [x + u * L.c - t * L.s, y, z + u * L.s + t * L.c]; for (const t of [.12, -.12]) { const s = t > 0 ? 1 : -1, a = P(-1.1 * s - .12, 0, t), b = P(-1.1 * s + .12, 0, t), c = P(-.5 * s + .12, h, t), d = P(-.5 * s - .12, h, t); F.viereck(a, b, c, d, f); F.viereck(b, a, d, c, f); }
    F.kasten(L, 0, h - 1.15, 0, 3, 1.05, .3, f, true); B.tafel(L, 0, h - 1.08, .19, 2.7, .9, UV.text(o.m)); F.kasten(L, 0, h - 3.4, 0, 1.4, 2.15, .28, '#14171a', true); B.tafel(L, 0, h - 3.38, .18, 1.25, 2.12, UV.preis(o.m)); }
}
function haus(N, o, b, S) {
  const F = N.fest, blende = b.a === 'blende', K = kanten(b.p, blende ? .14 : 0), h = b.h, ya = Math.max(2.75, h - .75), yo = h + .25, halle = b.a === 'halle', nr = new Set(b.f), wf = halle ? '#d2d5d4' : S.wand, af = halle ? '#b9bebf' : S.attika; let schild = -1, wl = 0; for (const i of b.f) if (K[i] && K[i].l > wl) { wl = K[i].l; schild = i; }
  K.forEach((k, i) => {
    if (k.l < .05 || (blende && !nr.has(i))) return; const vorn = nr.has(i) && k.l > 2.4;
    if (!vorn) wand(F, k, 0, ya, wf);
    else if (b.a === 'wasch') { const t = Math.min(4, k.l * .6), a = (k.l - t) / 2; wand(F, k, 0, ya, wf, 0, a); wand(F, k, 0, ya, wf, a + t, k.l); wand(F, k, 2.7, ya, wf, a, a + t); wand(F, k, 0, 2.7, '#2a3238', a, a + t); for (const u of [a, a + t - .18]) wand(F, k, 0, 2.7, af, u, u + .18, .05); }
    else { const y = Math.min(2.65, ya - .05), n = Math.max(1, Math.round(k.l / 2.1)), e = k.l / n; wand(F, k, 0, .32, '#7d8286'); wand(F, k, .32, y, '#4d626d'); wand(F, k, y, ya, wf); for (let j = 0; j <= n; j++) { const u = Math.max(0, Math.min(k.l - .1, j * e - .05)); wand(F, k, .32, y, '#e2e5e5', u, u + .1, .03); }
      if (i === schild && !halle) { const j = Math.floor(n / 2) * e; wand(F, k, 0, 2.4, '#2f3d45', j + .12, Math.min(k.l, j + Math.min(2, e)) - .05, .05); for (const [v, f] of [[.22, '#d9b45a'], [.55, '#b8564a']]) if (n > 2) wand(F, k, .5, 1.5, f, e * (n - 1) + e * v, e * (n - 1) + e * (v + .22), .045); } }   // Tür und Aushänge
    wand(F, k, ya, yo, af);
    if (i === schild && k.l > 3 && !halle) { const s = Math.min(.8, (yo - ya) * .86, k.l / 3.2); schriftzug(N, k, ya + (yo - ya - s) / 2, s, b.a === 'wasch' ? WASCH_UV : UV.shop(o.m), k.l / 2); }
  });
  if (!blende) flaeche(F, K.ecken, yo, halle ? '#b4b8b7' : '#b9b8b2');
}
const WASCH_UV = [1 / BB, 1 - 2047 / BH, 287 / BB, 1 - 2001 / BH];
let D = [];
export const TANK = {
  get orte() { return D; },
  // vor addEdges: Daten laden, alte Pfosten aus der Kollision nehmen, Inseln und Masten hinein
  async start(W, COLL, url) {
    try { const r = await fetch(url); if (r.ok) D = await r.json(); } catch (e) { console.warn('Tankstellen', e); } const hart = [];
    for (const o of D) { for (const [k, n, x, z] of o.weg) { const L = COLL[k]; if (L) { const i = L.findIndex(e => e.length === n && e[0] === x && e[1] === z); if (i >= 0) L.splice(i, 1); } } for (const p of o.neu) { (COLL[o.heim] || (COLL[o.heim] = [])).push(p); hart.push(p); } }
    if (W.props) { const n = W.props.length; W.props = W.props.filter(p => !hart.some(q => Math.abs(q[0] - p[1]) < 40 && Math.abs(q[1] - p[2]) < 40 && nahe(q, p[1], p[2], .7))); this.props = n - W.props.length; }
  },
  frei(x, z) { return D.some(o => Math.abs(o.x - x) < 70 && Math.abs(o.z - z) < 70 && (o.neu.some(p => nahe(p, x, z, 2.4)) || o.dach.some(d => nahe(d.p, x, z, 1)))); },   // hier parkt niemand: Zapfinsel, Mast, unter dem Dach
  bau(grp, key) {
    const L = D.filter(o => o.k.includes(key)); if (!L.length) return; let weg = 0;
    const O = L.map(o => ({ x: o.x, z: o.z, zu: o.zu, d: o.dach, b: o.bau.filter(b => b.a !== 'blende') })), U = [Math.min(...L.map(o => o.x)) - 76, Math.max(...L.map(o => o.x)) + 76, Math.min(...L.map(o => o.z)) - 76, Math.max(...L.map(o => o.z)) + 76];   // weiter weg liegt keine Tankstelle
    for (const m of grp.children) {
      if (m.isInstancedMesh || !m.geometry?.index || !m.geometry.attributes.color) continue; const P = m.geometry.attributes.position.array, I = m.geometry.index.array; let raus = null;
      for (let i = 0; i < I.length; i += 3) {
        const a = I[i] * 3; if (P[a] < U[0] || P[a] > U[1] || P[a + 2] < U[2] || P[a + 2] > U[3]) continue; for (const o of O) { if (Math.abs(P[a] - o.x) > 75 || Math.abs(P[a + 2] - o.z) > 75) continue; const t = [a, I[i + 1] * 3, I[i + 2] * 3], lo = Math.min(...t.map(v => P[v + 1])), hi = Math.max(...t.map(v => P[v + 1])); if (hi < .35 || hi > 12) continue;
          const xs = t.map(v => P[v]), zs = t.map(v => P[v + 2]), pfosten = hi > 2.8 && Math.max(...xs) - Math.min(...xs) < .7 && Math.max(...zs) - Math.min(...zs) < .7;
          const klein = hi < 3.2 && Math.max(...xs) - Math.min(...xs) < 2.5 && Math.max(...zs) - Math.min(...zs) < 2.5;   // Türen und Vordächer der alten Kästen
          const ok = t.every((v, j) => o.b.some(b => hi < b.alt && nahe(b.p, xs[j], zs[j], klein ? 1.1 : .5)) || o.d.some(d => hi < d.alt && (lo > 3 || pfosten || o.zu) && nahe(d.p, xs[j], zs[j], hi - lo < .5 ? 2.2 : 1.3)));
          if (ok) { (raus || (raus = new Set())).add(i); break; } }
      }
      if (raus) { const neu = new I.constructor(I.length - raus.size * 3); let n = 0; for (let i = 0; i < I.length; i += 3) if (!raus.has(i)) { neu[n++] = I[i]; neu[n++] = I[i + 1]; neu[n++] = I[i + 2]; } m.geometry.setIndex(new THREE.BufferAttribute(neu, 1)); weg += raus.size; }
    }
    const N = { fest: new Netz(), bild: new Netz(), licht: new Netz() }; let da = false;
    for (const o of L) if (o.heim === key) { da = true; const S = STIL[o.m];
      for (const d of o.dach) { dach(N, o, d, S); if (!o.insel.some(q => nahe(d.p, (q[0] + q[2]) / 2, (q[1] + q[3]) / 2, 0))) for (const e of kanten(d.p, -.8).ecken) N.fest.rohr(e[0], e[1], 0, d.y - d.b, .14, 6, W); }
      for (const q of o.insel) insel(N, o, q, S); for (const b of o.bau) haus(N, o, b, S); mast(N, o, S);
      for (const [x, z] of o.fahnen || []) { N.fest.rohr(x, z, 0, 7, .06, 5, '#e4e6e6'); const A = lage(x, z, o.mast[2]), P = (u, y, t) => [x + u * A.c, y, z + u * A.s]; N.fest.viereck(P(.08, 4), P(1.05, 4), P(1.05, 6.8), P(.08, 6.8), S.fahne); N.fest.viereck(P(1.05, 4), P(.08, 4), P(.08, 6.8), P(1.05, 6.8), S.fahne); }
      for (const [x, z, r, h] of o.tanks || []) N.fest.rohr(x, z, 0, h, r, 12, '#eceeed', true); for (const [x, z, w, l, b, h] of o.kasten || []) N.fest.kasten(lage(x, z, w * Math.PI / 180), 0, 0, 0, l, h, b, '#dfe2e2'); }
    if (!da) return; const M = stoffe();
    for (const k in N) if (N[k].p.length) { const m = new THREE.Mesh(N[k].geo(k), M[k]); m.name = 'tankstelle'; m.matrixAutoUpdate = false; m.castShadow = k === 'fest'; m.receiveShadow = k !== 'licht'; m.userData.weg = weg; grp.add(m); }
  },
};
