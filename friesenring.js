// Polizeipräsidium Friesenring 43 nach Fotos und Luftbild 2026 der Stadt Münster (Nutzer 29.12.): Hochhaus auf drei Wandpfeilern mit offenem Eingang,
// Klinkergiebel, Fensterraster mit dunkelblauen Brüstungen, niedrige Seitenflügel, Klinkerbauten mit Metalldach. Ersetzt die Wände und Dächer der Kachel
// (dort war der ganze Komplex ein einziger 14,4 m hoher Block). Maße in Metern: a nach Osten, b nach Norden, ab der Südwestecke des Giebels.
import * as THREE from 'three';
const O = [-703.5, -1341.2], U = [0.9972, -0.0745], N = [-0.0745, -0.9972], B = 13.14, L = 39, BAY = 1.85;
const DECK = 3.9, H = 3.6, OBEN = 23.05, NIEDRIG = 8.2;
const ort = (a, b) => [O[0] + a * U[0] + b * N[0], O[1] + a * U[1] + b * N[1]], lokal = (x, z) => [(x - O[0]) * U[0] + (z - O[1]) * U[1], (x - O[0]) * N[0] + (z - O[1]) * N[1]];
// Umriss des Komplexes (wie in coll.json): was in der Kachel darin steht, wird ersetzt
const UMRISS = [-704.1, -1349.9, -703.5, -1341.2, -690.4, -1342.2, -691.0, -1350.8, -692.6, -1372.7, -671.0, -1374.3, -672.0, -1387.6, -694.8, -1386.0, -695.2, -1391.1, -693.6, -1392.7, -694.7, -1405.8, -694.1, -1407.3, -694.6, -1408.5, -696.2, -1409.0, -737.0, -1444.0, -737.8, -1445.7, -739.2, -1446.0, -740.4, -1445.1, -753.4, -1444.3, -755.0, -1442.5, -754.2, -1430.9, -743.0, -1431.5, -743.0, -1434.4, -741.0, -1434.5, -740.8, -1429.7, -719.8, -1411.5, -719.0, -1404.3, -712.0, -1404.8, -708.6, -1401.8, -710.7, -1399.4, -707.5, -1396.7, -707.0, -1390.1, -701.7, -1390.5, -701.3, -1385.5, -762.9, -1381.1, -763.5, -1390, -764.2, -1398.3, -777.5, -1397.3, -776.5, -1382.1, -780.6, -1381.7, -780.7, -1383.1, -786.8, -1382.7, -785.6, -1366.1, -783.4, -1364.2, -774.1, -1364.9, -772.4, -1366.9, -741.0, -1369.2, -740.8, -1366.4, -726.7, -1367.4, -726.9, -1370.3, -705.7, -1371.8];
function innen(x, z, r = 0.35) {
  let ins = false, d = 1e9; const P = UMRISS, n = P.length;
  for (let i = 0, j = n - 2; i < n; j = i, i += 2) { const xi = P[i], zi = P[i + 1], xj = P[j], zj = P[j + 1]; if ((zi > z) !== (zj > z) && x < (xj - xi) * (z - zi) / (zj - zi) + xi) ins = !ins;
    const t = Math.max(0, Math.min(1, ((x - xi) * (xj - xi) + (z - zi) * (zj - zi)) / ((xj - xi) ** 2 + (zj - zi) ** 2))); d = Math.min(d, Math.hypot(x - xi - t * (xj - xi), z - zi - t * (zj - zi))); }
  return ins || d < r;
}

// ------------------------------------------------------------ Bilder
const zufall = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
function bild(w, h, mal) { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); mal((f, x, y, b, k) => { g.fillStyle = f; g.fillRect(x, y, b, k); }, g, zufall(w + h * 3));
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }
const WEISS = '#e4e6e3', GRAU = '#b9bdbc', BLAU = '#3d4d74';
function glas(R, g, r, x, y, b, h, jal = 0.3) {   // Scheibe mit Spiegelung, manchmal Jalousie halb oder ganz unten
  R('#8d9496', x - 3, y - 3, b + 6, h + 6); const v = g.createLinearGradient(0, y, 0, y + h); v.addColorStop(0, '#8ba3b1'); v.addColorStop(0.55, '#566a74'); v.addColorStop(1, '#3a4a50'); R(v, x, y, b, h);
  if (r() < jal) { const k = h * (r() < 0.5 ? 0.45 : 0.95); R('#62686d', x, y, b, k); for (let i = 0; i < k; i += 5) R('#8b9196', x, y + i, b, 2); }
}
const TEX = {   // Kachelgröße in Metern steht jeweils bei der Verwendung
  raster: () => bild(1024, 512, (R, g, r) => { R(WEISS, 0, 0, 1024, 512);   // 8 Achsen x 2 Geschosse
    for (let i = 0; i < 8; i++) { R('#7f8587', i * 128 - 1, 0, 2, 512); for (let j = 0; j < 2; j++) { const x = i * 128 + 11, y = j * 256; glas(R, g, r, x + 3, y + 12, 100, 142); R('#9aa0a1', x, y + 163, 106, 76); R(BLAU, x + 3, y + 166, 100, 70); R('#485a83', x + 3, y + 166, 100, 10); } }
    for (let j = 0; j < 2; j++) { R(GRAU, 0, j * 256, 1024, 3); R(GRAU, 0, j * 256 + 247, 1024, 2); } }),
  gross: () => bild(512, 256, (R, g, r) => { R(WEISS, 0, 0, 512, 256); for (let i = 0; i < 2; i++) { const x = i * 256; glas(R, g, r, x + 16, 34, 106, 150, 0.5); glas(R, g, r, x + 134, 34, 106, 150, 0.5); R('#d3d6d3', x + 12, 196, 232, 50); R('#7f8587', x - 1, 0, 2, 256); } }),   // 2 Achsen x Erdgeschoss
  streifen: () => bild(128, 256, (R, g, r) => { R(WEISS, 0, 0, 128, 256); glas(R, g, r, 12, 12, 104, 146, 0); R('#f1f2ef', 12, 168, 104, 76); R(GRAU, 0, 0, 128, 3); }),   // Fensterband im Giebel
  klinker: () => bild(256, 256, (R, g, r) => { R('#7d6a62', 0, 0, 256, 256); for (let z = 0; z < 32; z++) for (let x = -(z % 2) * 16; x < 256; x += 32) { const l = r(); R(`rgb(${128 + l * 26 | 0},${76 + l * 18 | 0},${66 + l * 16 | 0})`, x + 1, z * 8 + 1, 30, 6); } }),   // 2 m x 2 m
  gitter: () => bild(256, 256, (R, g) => { R('#dcddd6', 0, 0, 256, 256); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { R('#9c9d97', i * 64 + 13, j * 64 + 13, 38, 38); R('#3b3f42', i * 64 + 18, j * 64 + 20, 33, 31); } }),   // 4 x 4 Betonsteine
  tuer: () => bild(512, 384, (R, g, r) => { R('#6d1524', 0, 0, 512, 384); for (let i = 0; i < 4; i++) { const x = i * 128 + 9; R('#2b3337', x, 12, 110, 58); R('#36434a', x, 80, 110, 200); R('#2b3337', x, 292, 110, 80); }
    R('#e9edf0', 20, 96, 70, 46); R('#1d4f9c', 20, 150, 70, 34); R('#f0efe6', 150, 100, 40, 54); R('#e8c63c', 200, 180, 36, 50); R('#f3f3f0', 148, 200, 40, 54); R('#c9ced1', 250, 150, 5, 90); R('#c9ced1', 384, 150, 5, 90); R('#eceeef', 412, 110, 60, 8); R('#eceeef', 412, 124, 44, 6); }),
  nummer: () => bild(128, 64, (R, g) => { R('#6b352e', 0, 0, 128, 64); g.fillStyle = '#f2f2ee'; g.font = 'bold 54px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('43', 64, 35); }),
  stele: () => bild(1024, 1024, (R, g) => { const v = g.createLinearGradient(0, 0, 1024, 0); for (let i = 0; i <= 8; i++) v.addColorStop(i / 8, i % 2 ? '#a9abaa' : '#cfd0ce'); R(v, 0, 0, 1024, 1024);
    g.fillStyle = '#1f4f94'; g.textBaseline = 'middle'; for (const x of [256, 768]) { g.save(); g.translate(x, 965); g.rotate(-Math.PI / 2); g.scale(1, 2.1); g.font = '600 74px "Barlow", sans-serif'; g.letterSpacing = '4px'; g.fillText('Polizeipräsidium Münster', 0, 0, 900); g.restore(); } }),
};
let STOFF = null;
function stoffe() {
  if (STOFF) return STOFF; STOFF = {}; const o = { vertexColors: true, side: THREE.DoubleSide, flatShading: true };
  for (const k in TEX) STOFF[k] = new THREE.MeshLambertMaterial({ ...o, map: TEX[k]() });
  STOFF.glatt = new THREE.MeshLambertMaterial(o); STOFF.unten = new THREE.MeshLambertMaterial({ ...o, emissive: '#6d6a60' }); return STOFF;   // unten: Deckenuntersichten bekommen kaum Licht
}

// ------------------------------------------------------------ Netze
const _c = new THREE.Color();
class Netz {
  constructor() { this.p = []; this.c = []; this.t = []; this.i = []; }
  viereck(P, f = '#fff', uv = [0, 0, 1, 1]) {   // P: vier Punkte [x, y, z] unten links, unten rechts, oben rechts, oben links
    const n = this.p.length / 3; _c.set(f); for (const q of P) { this.p.push(...q); this.c.push(_c.r, _c.g, _c.b); } this.t.push(uv[0], uv[1], uv[2], uv[1], uv[2], uv[3], uv[0], uv[3]); this.i.push(n, n + 1, n + 2, n, n + 2, n + 3); }
  mesh(mat) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(this.c, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(this.t, 2)); g.setIndex(this.i); g.computeVertexNormals(); g.computeBoundingSphere();
    const m = new THREE.Mesh(g, mat); m.matrixAutoUpdate = false; m.castShadow = m.receiveShadow = true; return m; }
}
function bauNetze() {
  const M = {}, netz = k => M[k] || (M[k] = new Netz()), W = (a, b, y) => { const [x, z] = ort(a, b); return [x, y, z]; };
  // Wand zwischen zwei Punkten (a, b): Bild in Kacheln von tw x th Metern
  const wand = (k, a0, b0, a1, b1, y0, y1, tw, th, f, u0 = 0, v0 = 0) => { const l = Math.hypot(a1 - a0, b1 - b0); netz(k).viereck([W(a0, b0, y0), W(a1, b1, y0), W(a1, b1, y1), W(a0, b0, y1)], f, [u0, v0, u0 + l / tw, v0 + (y1 - y0) / th]); };
  const platte = (k, a0, a1, b0, b1, y, f) => netz(k).viereck([W(a0, b0, y), W(a1, b0, y), W(a1, b1, y), W(a0, b1, y)], f);
  const koerper = (u, o, f, k = 'glatt') => { const n = netz(k); for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; n.viereck([W(...u[i]), W(...u[j]), W(...o[j]), W(...o[i])], f); } n.viereck(u.map(q => W(...q)), f); n.viereck(o.map(q => W(...q)), f); };
  const quader = (a0, a1, b0, b1, y0, y1, f, k) => koerper([[a0, b0, y0], [a1, b0, y0], [a1, b1, y0], [a0, b1, y0]], [[a0, b0, y1], [a1, b0, y1], [a1, b1, y1], [a0, b1, y1]], f, k);
  const PUTZ = '#f0e8cf', PUTZH = '#eee9d8', DACH = '#74757a', METALL = '#9aa9b4';
  // Rasterfassade mit n Achsen und g Geschossen, darüber weiße Attika bis yo
  const raster = (a0, b0, a1, b1, y0, g, h, yo, n, s = 0) => { const l = Math.hypot(a1 - a0, b1 - b0), y1 = y0 + g * h; n = n || Math.round(l / BAY); wand('raster', a0, b0, a1, b1, y0, y1, l / n * 8, h * 2, '#fff', s / 8, (s % 2) / 2); wand('glatt', a0, b0, a1, b1, y1, yo, 1, 1, WEISS); };

  // ---- Hochhaus: Deckenplatte, Giebel aus Klinker mit Fensterband, Längsseiten im Raster (12 cm vor dem Klinker)
  const E = 0.12, Y0 = DECK + 0.3, G0 = Y0 - 0.06;
  quader(0, B, 0, L, DECK, Y0, PUTZ); platte('unten', -0.01, B + 0.01, -0.01, L, DECK - 0.01, PUTZH);
  const m0 = B / 2 - 0.95, m1 = B / 2 + 0.95;
  for (const [b, e] of [[0, -0.06], [L, 0.06]]) { wand('klinker', 0, b, m0, b, Y0, OBEN - 0.15, 2, 2); wand('klinker', m1, b, B, b, Y0, OBEN - 0.15, 2, 2, '#fff', m1 / 2); wand('streifen', m0, b + e, m1, b + e, G0, G0 + 5 * H, 1.9, H); wand('glatt', m0, b + e, m1, b + e, G0 + 5 * H, OBEN - 0.15, 1, 1, WEISS);
    for (const a of [m0, m1]) wand('glatt', a, b, a, b + e, Y0, OBEN - 0.15, 1, 1, GRAU); }
  const lang = (a, s) => { const x = a + s * E; for (const b of [0.12, L - 0.12]) wand('glatt', a, b, x, b, G0, OBEN, 1, 1, WEISS); netz('glatt').viereck([W(a, 0.12, G0), W(a, L - 0.12, G0), W(x, L - 0.12, G0), W(x, 0.12, G0)], GRAU);
    wand('klinker', a, 0, a, 0.12, Y0, OBEN - 0.15, 2, 2); wand('klinker', a, L - 0.12, a, L, Y0, OBEN - 0.15, 2, 2); return x; };
  { const x = lang(0, -1); raster(x, 0.12, x, L - 0.12, G0, 5, H, OBEN, 21); }
  { const x = lang(B, 1), b1 = 0.12 + 8 * BAY, b2 = b1 + 0.85, b3 = b2 + 4, b4 = b3 + 0.85;   // Ostseite: 8 Achsen, Treppenhaus aus Betonsteinen zwischen Klinkerpfeilern, 10 Achsen
    raster(x, 0.12, x, b1, G0, 5, H, OBEN, 8, 3); raster(x, b4, x, L - 0.12, G0, 5, H, OBEN, 10, 6);
    for (const [p, q] of [[b1, b2], [b3, b4]]) wand('klinker', x + 0.1, p, x + 0.1, q, Y0, OBEN, 2, 2);
    for (const p of [b1, b2, b3, b4]) wand('klinker', x, p, x + 0.1, p, Y0, OBEN, 2, 2); wand('gitter', x, b2, x, b3, G0, OBEN - 0.3, 2, 2, '#fff'); wand('glatt', x, b2, x, b3, OBEN - 0.3, OBEN, 1, 1, WEISS); }
  platte('glatt', -E, B + E, 0, L, OBEN - 0.15, DACH); for (const a of [-E, B]) quader(a, a + E, 0.12, L - 0.12, OBEN - 0.3, OBEN + 0.04, GRAU); for (const b of [0, L - 0.15]) quader(0, B, b, b + 0.15, OBEN - 0.15, OBEN + 0.04, '#8b8f92');
  quader(2.3, 10.9, 20.5, 29.2, OBEN - 0.2, OBEN + 2.5, '#6c747b'); quader(2.2, 11, 20.4, 29.3, OBEN + 2.5, OBEN + 2.6, METALL);   // Dachaufbau
  quader(5.35, 5.47, 14, 14.12, OBEN - 0.2, OBEN + 11, '#b8bcc0'); for (const [y, r] of [[6, 0.5], [8, 0.35], [10, 0.25]]) { quader(5.41 - r, 5.41 + r, 14.03, 14.09, OBEN + y, OBEN + y + 0.06, '#b8bcc0'); quader(5.38, 5.44, 14.06 - r, 14.06 + r, OBEN + y, OBEN + y + 0.06, '#b8bcc0'); }

  // ---- Erdgeschoss: drei Wandpfeiler, Rahmenbalken, zurückgesetzter Eingang
  const V = 1.3, BU = 3.12, R = 8.7;   // V = Rücksprung der Pfeiler hinter dem Giebel, BU = Unterkante der Balken, R = Eingangswand
  for (const s of [0, 1]) { const A = a => s ? B - a : a;   // Außenpfeiler: nach oben breiter, Rückseite und Außenseite schräg
    koerper([[A(0.72), V, 0], [A(1.32), V, 0], [A(1.32), V + 1.1, 0], [A(0.72), V + 1.1, 0]], [[A(0.4), V, BU], [A(1.2), V, BU], [A(1.2), V + 1.95, BU], [A(0.4), V + 1.95, BU]], PUTZ);
    koerper([[A(0.4), V, BU], [A(1.2), V, BU], [A(1.2), V + 1.95, BU], [A(0.4), V + 1.95, BU]], [[A(0.35), V, DECK], [A(1.2), V, DECK], [A(1.2), V + 1.95, DECK], [A(0.35), V + 1.95, DECK]], PUTZ);
    const x = [A(0.35), A(0.85)].sort((p, q) => p - q); quader(x[0], x[1], V + 0.02, s ? R + 1.5 : R + 0.3, BU, DECK, PUTZ); }
  quader(B / 2 - 0.27, B / 2 + 0.27, V, V + 1.6, 0, BU + 0.1, PUTZ);   // Mittelpfeiler gerade
  quader(0.5, B - 0.5, V, V + 0.55, BU, DECK, PUTZ); quader(B / 2 + 0.27, B - 1.3, V + 0.1, V + 0.65, 0, 0.42, PUTZ); quader(B / 2 + 0.27, B - 1.3, V + 0.05, V + 0.7, 0.42, 0.5, '#8d8a84');   // Balken, Bank
  platte('unten', 0.8, B - 0.8, V + 0.5, R, BU + 0.33, '#efede6'); for (const a of [2.8, 5.4, 7.9, 10.4]) for (const b of [4.2, 6.6]) platte('glatt', a - 0.13, a + 0.13, b - 0.13, b + 0.13, BU + 0.31, '#77736a');   // Decke mit Leuchten
  const w0 = 0.5, w1 = B - 0.5; wand('klinker', w0, R, w1, R, 0, DECK, 2, 2); wand('klinker', w1, R, w1, L, 0, DECK, 2, 2); wand('klinker', w0, L, w1, L, 0, DECK, 2, 2); wand('klinker', w0, R, w0, R + 0.6, 0, DECK, 2, 2);
  wand('gross', w0, R + 0.6, w0, L, 0, DECK, 5.6, DECK, '#fff');
  quader(4.1, 7.75, R - 0.09, R + 0.02, 0, 2.62, '#6d1524'); wand('tuer', 4.15, R - 0.1, 7.7, R - 0.1, 0.03, 2.6, 3.55, 2.57, '#fff'); quader(3.7, 8.2, R - 0.8, R, 2.66, 2.95, PUTZH); wand('nummer', 7.95, R - 0.03, 8.45, R - 0.03, 2.25, 2.5, 0.5, 0.25, '#fff');
  { const r = zufall(43); const y0 = 1.25; for (let a = 8.3; a < 12.5;) { const b = 0.28 + r() * 0.3; for (let y = y0 + (r() < 0.3 ? 0.12 : 0); y < 2.3;) { const h = 0.16 + r() * 0.3, t = 0.08 + r() * 0.26, l = 165 + r() * 68 | 0; quader(a, Math.min(a + b, 12.6), R - t, R, y, Math.min(y + h, 2.42), `rgb(${l},${l - 5},${l - 24})`); y += h; } a += b; } }   // Betonrelief
  for (const b of [12, 13.4, 17.2, 18.6, 21.5, 24, 25.4]) { quader(w1, w1 + 0.05, b, b + 0.85, 1.15, 2.35, '#d9dcda'); for (let i = 0; i < 6; i++) quader(w1 + 0.05, w1 + 0.07, b + 0.08 + i * 0.12, b + 0.14 + i * 0.12, 1.22, 2.28, '#8d9599'); }   // Fenster mit Läden
  quader(2.9, 3.45, R - 0.75, R - 0.2, 0, 1.15, '#33373a'); quader(2.88, 3.47, R - 0.77, R - 0.18, 1.15, 1.25, '#24272a');   // Abfallbehälter

  // ---- niedrige Flügel mit zwei Geschossen (Karte -> a, b)
  const flach = (P, seiten, yo) => { const Q = P.map(q => lokal(...q)); netz('glatt').viereck(Q.map(q => W(q[0], q[1], yo - 0.12)), '#6f6e70'); Q.forEach((q, i) => { const p = Q[(i + 1) % 4]; if (seiten[i]) raster(q[0], q[1], p[0], p[1], 0.35, 2, H, yo, 0, i * 3); wand('glatt', q[0], q[1], p[0], p[1], 0, seiten[i] ? 0.35 : yo, 1, 1, seiten[i] ? '#8a8883' : WEISS); }); };
  flach([[-773.2, -1366.9], [-704.9, -1371.9], [-705.9, -1385.2], [-774.2, -1380.3]], [1, 0, 1, 0], NIEDRIG);
  flach([[-693.0, -1372.7], [-671.0, -1374.3], [-672.0, -1387.6], [-694.0, -1386.0]], [1, 1, 1, 0], NIEDRIG);
  flach([[-706.3, -1379.5], [-692.5, -1380.5], [-692.9, -1386.1], [-706.7, -1385.1]], [0, 0, 1, 0], NIEDRIG);
  // Saal: höheres Stück mit vorgezogenem Obergeschoss auf Stützen
  { const Q = [[-740.8, -1366.4], [-726.7, -1367.4], [-727.4, -1376.0], [-741.5, -1375.0]].map(q => lokal(...q)), y0 = 3.0, yo = 10.7; netz('glatt').viereck(Q.map(q => W(q[0], q[1], yo - 0.12)), DACH); netz('unten').viereck(Q.map(q => W(q[0], q[1], y0)), PUTZH);
    Q.forEach((q, i) => { const p = Q[(i + 1) % 4]; raster(q[0], q[1], p[0], p[1], y0 + 0.3, 2, 3.4, yo, 0, i); wand('glatt', q[0], q[1], p[0], p[1], y0, y0 + 0.3, 1, 1, WEISS); }); for (let i = 0; i < 4; i++) { const a = Q[0][0] + 0.4 + i * 4.4, b = Q[0][1] + 0.4; quader(a, a + 0.3, b, b + 0.3, 0, y0, PUTZ); } }

  // ---- Klinkerbauten mit karminroten Fensterbändern (Material 20 des Spiels) und Walmdach aus Metall: Mittellinie, halbe Breite
  const lg = (P, w, h, neig, walm = [1, 1]) => { const n = P.length, d = []; for (let i = 0; i < n - 1; i++) { const x = P[i + 1][0] - P[i][0], z = P[i + 1][1] - P[i][1], l = Math.hypot(x, z); d.push([x / l, z / l]); }
    const ecke = P.map((p, i) => { const a = d[Math.max(0, i - 1)], b = d[Math.min(n - 2, i)], m = [-(a[1] + b[1]), a[0] + b[0]], l = Math.hypot(...m), k = 1 / Math.max(0.3, (m[0] * -a[1] + m[1] * a[0]) / l); return [m[0] / l * k, m[1] / l * k]; });   // Gehrung
    const p3 = (i, s, y, v = 0) => [P[i][0] + ecke[i][0] * s + v * d[Math.min(i, n - 2)][0], y, P[i][1] + ecke[i][1] * s + v * d[Math.min(i, n - 2)][1]], yf = h + w * neig, g = 3, W9 = 9;
    const bk = (p, q) => { const l = Math.hypot(q[0] - p[0], q[2] - p[2]), k = Math.max(1, Math.round(l / W9)); netz('bucht').viereck([p, q, [q[0], h, q[2]], [p[0], h, p[2]]], '#a4543e', [0, 0, k, g]); };
    for (let i = 0; i < n - 1; i++) for (const s of [-1, 1]) { bk(p3(i, s * w, 0), p3(i + 1, s * w, 0)); const f0 = i === 0 && walm[0] ? w : 0, f1 = i === n - 2 && walm[1] ? -w : 0, e = 0.35;
      const r1 = [P[i + 1][0] + f1 * d[i][0], yf, P[i + 1][1] + f1 * d[i][1]], r0 = [P[i][0] + f0 * d[i][0], yf, P[i][1] + f0 * d[i][1]]; netz('glatt').viereck([p3(i, s * (w + e), h - e * neig, i === 0 ? -e : 0), p3(i + 1, s * (w + e), h - e * neig, 0), r1, r0], s > 0 ? METALL : '#a3b1bb'); }
    for (const [i, s] of [[0, -1], [n - 1, 1]]) { bk(p3(i, -w, 0), p3(i, w, 0)); const f = P[i], q = d[Math.min(i, n - 2)], z = walm[i ? 1 : 0] ? w : 0, r = [f[0] - s * q[0] * z, yf, f[1] - s * q[1] * z]; netz('glatt').viereck([p3(i, -w - 0.35, h - 0.35 * neig), p3(i, w + 0.35, h - 0.35 * neig), r, r], z ? '#93a2ad' : '#a4543e'); } };
  lg([[-754.7, -1437.6], [-740.38, -1438.18], [-700.98, -1404.4], [-699.98, -1390.4]], 6.6, 10.8, 0.5);
  lg([[-698.3, -1392], [-697.6, -1380.9]], 3.2, 9.6, 0.4, [0, 0]);   // Übergang zum Hochhaus
  lg([[-780.35, -1382.9], [-778.9, -1364.6]], 6.8, 10.8, 0.5); lg([[-770.8, -1397.9], [-769.2, -1374.6]], 6.6, 10.8, 0.5);
  for (const [x, z] of [[-695.2, -1407.6], [-738.9, -1444.4]]) for (let i = 0; i < 10; i++) { const w = [i, i + 1].map(k => k / 10 * Math.PI * 2), p = w.map(q => [x + Math.cos(q) * 1.7, z + Math.sin(q) * 1.7]); netz('glatt').viereck([[p[0][0], 0, p[0][1]], [p[1][0], 0, p[1][1]], [p[1][0], 11, p[1][1]], [p[0][0], 11, p[0][1]]], '#9e2a35'); netz('glatt').viereck([[p[0][0], 11, p[0][1]], [p[1][0], 11, p[1][1]], [x, 12.4, z], [x, 12.4, z]], METALL); }   // Rundtürme
  { const Q = [[-719.8, -1411.6], [-719, -1404.3], [-712, -1404.8], [-706.5, -1400]]; netz('glatt').viereck(Q.map(([x, z]) => [x, 4, z]), '#77705f'); for (let i = 0; i < 3; i++) netz('klinker').viereck([[Q[i][0], 0, Q[i][1]], [Q[i + 1][0], 0, Q[i + 1][1]], [Q[i + 1][0], 4, Q[i + 1][1]], [Q[i][0], 4, Q[i][1]]], '#fff', [0, 0, 3.5, 2]); }

  // ---- Stele und Fahnenmasten
  { const [a, b] = STELE, n = 20, y1 = 3.7; for (let i = 0; i < n; i++) { const p = [i, i + 1].map(k => { const w = k / n * Math.PI * 2; return [Math.cos(w) * 0.46, Math.sin(w) * 0.17, k / n]; }), q = p.map(([x, z]) => { const c = Math.cos(DREH), s = Math.sin(DREH); return [a + x * c - z * s, b + x * s + z * c]; });
      netz('stele').viereck([W(...q[0], 0), W(...q[1], 0), W(...q[1], y1), W(...q[0], y1)], '#fff', [p[0][2], 0, p[1][2], 1]); netz('glatt').viereck([W(...q[0], y1), W(...q[1], y1), W(a, b, y1), W(a, b, y1)], '#b4b6b5'); } }
  for (const [x, z] of MASTEN) { const [a, b] = lokal(x, z); quader(a - 0.06, a + 0.06, b - 0.06, b + 0.06, 0, 9.5, '#eceeee'); }
  return M;
}
const STELE = [16.6, 0.9], DREH = 0.25, MASTEN = [[-736.5, -1345.6], [-732.8, -1345.9], [-728.8, -1346.2]];

export const FRIESENRING = {
  // vor addEdges: Schild am alten Giebel weg (dafür die Stele), Pfeiler, Stele und Masten als Hindernisse
  start(W, COLL) {
    W.shops = (W.shops || []).filter(s => !(s[3] === 'POLIZEI' && Math.hypot(s[0] + 690.4, s[1] + 1342.2) < 3));
    const k = `t_${Math.floor((O[0] - W.x0) / W.tile)}_${Math.floor((W.z0 - O[1]) / W.tile)}`; FRIESENRING.kachel = k; if (!COLL[k]) return;
    const P = (a0, a1, b0, b1) => [[a0, b0], [a1, b0], [a1, b1], [a0, b1]].flatMap(q => ort(...q).map(v => Math.round(v * 100) / 100)), pfahl = (x, z, r) => [x - r, z - r, x + r, z - r, x + r, z + r, x - r, z + r];
    COLL[k].push(P(0.6, 1.32, 1.3, 2.7), P(B - 1.32, B - 0.6, 1.3, 2.7), P(B / 2 - 0.27, B - 1.32, 1.35, 2.0), P(B / 2 - 0.27, B / 2 + 0.27, 1.3, 2.9), P(STELE[0] - 0.45, STELE[0] + 0.45, STELE[1] - 0.2, STELE[1] + 0.2), ...MASTEN.map(m => pfahl(...m, 0.1)));
  },
  // nach dem Laden der Kachel: alte Wände und Dächer im Umriss entfernen, neue Netze anhängen
  bau(grp, key, bucht) {
    if (key !== FRIESENRING.kachel) return; let weg = 0;
    for (const m of grp.children) { if (m.isInstancedMesh || !m.geometry || !m.geometry.index || !m.geometry.attributes.color) continue; const P = m.geometry.attributes.position.array, I = m.geometry.index.array, neu = [];
      for (let i = 0; i < I.length; i += 3) { const t = [I[i] * 3, I[i + 1] * 3, I[i + 2] * 3]; if (Math.max(...t.map(q => P[q + 1])) > 0.6 && t.every(q => P[q] > -788 && P[q] < -670 && P[q + 2] > -1447 && P[q + 2] < -1340 && innen(P[q], P[q + 2]))) weg++; else neu.push(I[i], I[i + 1], I[i + 2]); }
      if (neu.length < I.length) m.geometry.setIndex(new THREE.BufferAttribute(new Uint32Array(neu), 1)); }
    const S = stoffe(), M = bauNetze(); for (const k in M) grp.add(M[k].mesh(k === 'bucht' ? bucht : S[k])); FRIESENRING.weg = weg;
  },
};
