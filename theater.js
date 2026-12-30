// Theater Münster (Voßgasse), TK Maxx und das Haus daneben (Mauritzstraße) nach Fotos und Luftbild, dazu eine überstehende Hauswand an der Voßgasse
// auf Dachhöhe gekürzt (Nutzer 30.12.). Baut beim Laden der Kachel um, die Kacheln selbst bleiben unverändert. Nur Optik, Kollision wie bisher.
// Kartenkoordinaten in Metern (x Ost, z Süd), y Höhe. L(px, py): Punkt im Luftbild des Theaters, 7 Bildpunkte je Meter.
import * as THREE from 'three';
const _w = 1.08 * Math.PI / 180, _co = Math.cos(_w), _si = Math.sin(_w);
const L = (px, py) => { const u = (px - 700) / 7, v = (py - 700) / 7; return [107.2 + u * _co + v * _si, -258.9 - u * _si + v * _co]; };
const LL = (...a) => a.map(p => L(p[0], p[1]));
// ---------------------------------------------------------------- Umrisse (im Uhrzeigersinn auf der Karte)
const FLUEGEL = LL([280, 742], [423, 480], [466, 521], [349, 750], [348, 775]), FOYER = LL([349, 750], [402, 778], [402, 912], [348, 902]);
const HAUPT = LL([402, 778], [475, 730], [535, 682], [690, 690], [800, 640], [812, 633], [945, 706], [734, 1037], [600, 1018], [600, 990], [535, 980], [535, 952], [468, 940], [468, 905], [402, 893]);
const OSTFLUEGEL = LL([847, 537], [1117, 670], [1030, 782], [945, 706], [812, 633]), STREIFEN = LL([815, 505], [855, 520], [1118, 662], [1117, 670], [847, 537]);
const NORD = [[LL([489, 428], [592, 380], [618, 385], [663, 412], [645, 445], [660, 562], [600, 542], [562, 520], [518, 508], [510, 440]), 7.4, '#8b8570'], [LL([663, 412], [687, 430], [705, 590], [664, 572], [645, 445]), 5.2, '#7d7b74'],
  [LL([600, 542], [664, 572], [664, 655], [609, 626]), 4.6, '#78805c'], [LL([687, 430], [750, 382], [850, 435], [800, 540], [812, 633], [705, 590]), 11.5, '#8c8a82'], [LL([713, 520], [735, 470], [758, 450], [805, 478], [783, 528], [760, 540]), 14.6, '#77777a']];
const BUEHNE = LL([697, 715], [740, 730], [780, 758], [803, 790], [812, 818], [805, 845], [780, 872], [740, 898], [697, 914], [682, 880], [673, 845], [671, 812], [675, 770], [684, 740]);
const ZONE_T = LL([276, 742], [420, 474], [482, 508], [488, 404], [600, 372], [668, 408], [686, 424], [750, 374], [858, 432], [826, 494], [1124, 664], [1034, 792], [948, 716], [738, 1043], [596, 1024], [530, 986], [462, 946], [400, 918], [342, 908], [342, 780]);
const TK = [[229.5, -0.2], [229.6, -4.2], [231.8, -7.1], [260.2, -21.9], [263.9, -22.4], [267, -19.8], [273.9, -6.7], [274.1, -2.9], [271.7, 0.1], [243.5, 14.9], [239.7, 15.3], [236.5, 12.9]];
const HAUS = [[247, 32.4], [293.2, 0.6], [295.6, -1.1], [298.5, -1.8], [301.4, -1.6], [304.1, -0.4], [320.7, 13.2], [334, 24.3], [327.3, 32.7], [325.3, 35.2], [321.7, 38], [286, 63], [269.4, 74.8], [253.3, 48.8], [246.3, 35.2]];
const DACH = 21.1, KANTE = [[104, -184.4], [116.2, -178.5], [123.6, -175], [118.4, -164.1], [116.9, -161.3], [117.9, -163.8], [122.1, -174.3]];   // überstehende Wand: Dachhöhe des Hauses, Verlauf

const lang = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1]), auf = (a, b, s, t = 0) => { const l = lang(a, b), x = (b[0] - a[0]) / l, z = (b[1] - a[1]) / l; return [a[0] + x * s + z * t, a[1] + z * s - x * t]; };   // s entlang, t nach außen
const naheSeg = (x, z, a, b) => { const dx = b[0] - a[0], dz = b[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz))); return Math.hypot(x - a[0] - dx * t, z - a[1] - dz * t); };
const innen = (P, x, z) => { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const [a, b] = P[i], [d, e] = P[j]; if ((b > z) !== (e > z) && x < (d - a) * (z - b) / (e - b) + a) c = !c; } return c; };
const drin = (P, r) => (x, z) => innen(P, x, z) || P.some((a, i) => naheSeg(x, z, a, P[(i + 1) % P.length]) < r);
const versatz = (P, d) => P.map((p, i) => { const a = P[(i + P.length - 1) % P.length], b = P[(i + 1) % P.length], la = lang(a, p), lb = lang(p, b), n = [(p[1] - a[1]) / la, -(p[0] - a[0]) / la], m = [(b[1] - p[1]) / lb, -(b[0] - p[0]) / lb], k = d / Math.max(0.5, 1 + n[0] * m[0] + n[1] * m[1]); return [p[0] + (n[0] + m[0]) * k, p[1] + (n[1] + m[1]) * k]; });

// ---------------------------------------------------------------- Bilder
function bild(w, h, mal) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); let s = w * 7 + h; const zu = () => (s = (s * 16807) % 2147483647) / 2147483647;
  mal((f, x, y, b, k) => { g.fillStyle = f; g.fillRect(x, y, b, k); }, g, zu); const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
const glas = (R, g, x, y, b, h, o, u) => { const v = g.createLinearGradient(x, y, x + b * 0.5, y + h); v.addColorStop(0, o); v.addColorStop(1, u); R(v, x, y, b, h); };
const PLAKAT = [['#1c2a2c', '#5fb0a8'], ['#d8c65a', '#7a5a34'], ['#23262b', '#c9ccd0'], ['#7d2f35', '#e0b48a']];
const TEX = {   // Kachelgröße in Metern steht in MASS
  klinker: () => bild(256, 256, (R, g, r) => { R('#d6d0c3', 0, 0, 256, 256); for (let j = 0; j < 32; j++) for (let i = -1; i < 9; i++) { const l = 196 + r() * 52 | 0; R(`rgb(${l},${l - 5},${l - 15})`, i * 30 + (j % 2) * 15, j * 8, 28, 7); if (r() < 0.1) R('rgba(128,112,96,.42)', i * 30 + (j % 2) * 15, j * 8, 28, 7); } }),
  beton: () => bild(128, 128, (R, g, r) => { R('#d4d2cb', 0, 0, 128, 128); for (let k = 0; k < 260; k++) R(r() < 0.5 ? 'rgba(110,105,95,.10)' : 'rgba(255,255,255,.14)', r() * 128, r() * 128, 3 + r() * 6, 3); }),
  naht: () => bild(128, 256, (R) => { R('#d9d8d2', 0, 0, 128, 256); R('#b5b3ac', 0, 0, 3, 256); R('#c2c0b9', 0, 0, 128, 2); }),
  band: () => bild(256, 256, (R, g) => { R('#dcdad3', 0, 0, 256, 256); R('#8f8b7e', 6, 58, 220, 132); for (const [x, b] of [[12, 62], [80, 72], [158, 62]]) { R('#c8b765', x - 3, 62, b + 6, 124); glas(R, g, x, 66, b, 116, '#a9c4ce', '#4b5f69'); } }),
  blau: () => bild(256, 256, (R, g) => { R('#2f66ad', 0, 0, 256, 256); glas(R, g, 8, 8, 240, 186, '#86a9c4', '#2c4256'); glas(R, g, 8, 202, 240, 46, '#4a6274', '#22313d'); }),
  tuer: () => bild(256, 256, (R, g) => { R('#cfccc3', 0, 0, 256, 256); for (let i = 0; i < 2; i++) { glas(R, g, i * 128 + 7, 8, 114, 52, '#56656c', '#2a3338'); glas(R, g, i * 128 + 7, 68, 114, 188, '#3d484d', '#1d2326'); } }),
  gerahmt: () => bild(256, 512, (R, g) => { R('#c9c6bd', 0, 0, 256, 512); R('#22262a', 0, 0, 256, 44); for (const [y, h] of [[52, 190], [300, 200]]) { glas(R, g, 8, y, 70, h, '#6f8792', '#2b363c'); glas(R, g, 86, y, 162, h, '#7f97a2', '#303c42'); } R('#22262a', 0, 250, 256, 42); }),
  trommel: () => bild(128, 256, (R, g) => { R('#dfe3e4', 0, 0, 128, 256); glas(R, g, 5, 14, 118, 126, '#52708a', '#24384c'); glas(R, g, 5, 152, 118, 104, '#46617a', '#1e2f40'); }),
  plakat: () => bild(512, 256, (R, g, r) => PLAKAT.forEach(([a, b], i) => { const x = i * 128; R(a, x, 0, 128, 256); R(b, x + 18, 70 + i * 12, 92, 120 - i * 14); g.fillStyle = '#eef0ee'; g.beginPath(); g.arc(x + 64, 110 + i * 8, 22, 0, 7); g.fill(); g.font = 'bold 17px "Barlow", sans-serif'; g.fillText('THEATER', x + 14, 36); g.fillText('MÜNSTER', x + 14, 236); R('#2aa3b8', x + 14, 44, 30, 6); })),
  ruine: () => bild(256, 512, (R, g, r) => { R('#6d4a3c', 0, 0, 256, 512); for (let j = 0; j < 52; j++) for (let i = -1; i < 11; i++) { const l = r() * 46; R(`rgb(${132 + l | 0},${72 + l * 0.7 | 0},${56 + l * 0.6 | 0})`, i * 25 + (j % 2) * 12, j * 10, 24, 9); }
    g.globalCompositeOperation = 'destination-out'; for (const [y, h] of [[96, 150], [318, 194]]) { g.beginPath(); g.moveTo(70, y + h); g.lineTo(70, y + 40); g.arc(128, y + 40, 58, Math.PI, 0); g.lineTo(186, y + h); g.fill(); } g.globalCompositeOperation = 'source-over'; }),
  lamellen: () => bild(128, 256, (R, g, r) => { R('#5d6264', 0, 0, 128, 256); for (let j = 0; j < 16; j++) { R('#c3c5c3', 0, j * 16, 128, 9); R('#8f9493', 0, j * 16 + 9, 128, 3); } R('#e3e3df', 0, 0, 12, 256); }),
  laden: () => bild(256, 256, (R, g) => { R('#262b2f', 0, 0, 256, 256); for (let i = 0; i < 2; i++) { glas(R, g, i * 128 + 5, 6, 118, 250, '#68797f', '#20282c'); R('rgba(244,214,150,.28)', i * 128 + 20, 60, 34, 40); } }),
  tkglas: () => bild(256, 512, (R, g) => { R('#b9b08a', 0, 0, 256, 512); for (const y of [8, 262]) for (const x of [6, 134]) { glas(R, g, x, y, 116, 242, '#b4cfc6', '#4a6a64'); } R('rgba(240,236,214,.30)', 24, 330, 60, 90); R('rgba(30,44,42,.45)', 134, 400, 116, 104); }),
  tkplatte: () => bild(256, 512, (R) => { R('#b9b08a', 0, 0, 256, 512); for (const y of [8, 262]) for (const x of [6, 134]) R(y > 200 ? '#dfe5e0' : '#cfd8d2', x, y, 116, 242); }),
  tkname: () => bild(512, 128, (R, g) => { g.clearRect(0, 0, 512, 128); g.fillStyle = '#ffffff'; g.font = 'bold 104px "Barlow", sans-serif'; g.textBaseline = 'middle'; g.fillText('TK maxx', 18, 68, 476); }),
};
const MASS = { klinker: [3, 2.2], beton: [4, 4], naht: [2.6, 5.2], lamellen: [1.35, 4], trommel: [1.7, 7.5] };
let STOFF = null;
function stoff(k) {
  if (!STOFF) STOFF = { glatt: new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide, flatShading: true }), rand: new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide, flatShading: true, emissive: '#3c4238' }) };
  if (!STOFF[k]) { const m = STOFF[k] = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide, flatShading: true, map: TEX[k]() }); if (k === 'ruine' || k === 'tkname') m.alphaTest = 0.45; }
  return STOFF[k];
}
const _c = new THREE.Color(), stoffOhneBild = k => k === 'glatt' || k === 'rand';
class Bau {
  constructor() { this.M = {}; }
  netz(k) { return this.M[k] || (this.M[k] = { p: [], c: [], t: [] }); }
  viereck(k, a, b, c, d, f = '#fff', u = [0, 0, 1, 1]) {   // a, b unten, c, d oben
    const N = this.netz(k); _c.set(f); const T = [[u[0], u[1]], [u[2], u[1]], [u[2], u[3]], [u[0], u[3]]], Q = [a, b, c, d];
    for (const i of [0, 1, 2, 0, 2, 3]) { N.p.push(...Q[i]); N.c.push(_c.r, _c.g, _c.b); N.t.push(...T[i]); }
  }
  wand(k, a, b, y0, y1, f = '#fff', n = 0) {   // n Felder nebeneinander (0: nach Metern)
    const l = lang(a, b), m = MASS[k] || [2, 2], u = n ? [0, 0, n, 1] : k === 'lamellen' ? [0, y0 / m[1], Math.max(1, Math.round(l / m[0])), y1 / m[1]] : [0, y0 / m[1], l / m[0], y1 / m[1]];
    this.viereck(k, [a[0], y0, a[1]], [b[0], y0, b[1]], [b[0], y1, b[1]], [a[0], y1, a[1]], f, u);
  }
  flaeche(P, y, f, h = () => 0) { const v = P.map(q => new THREE.Vector2(...q)), N = this.netz('glatt'); _c.set(f); for (const d of THREE.ShapeUtils.triangulateShape(v, [])) for (const i of d) { N.p.push(P[i][0], y + h(i), P[i][1]); N.c.push(_c.r, _c.g, _c.b); N.t.push(0, 0); } }
  kasten(a, b, br, y0, y1, f, y2 = y0, y3 = y1) {   // Balken von a nach b, br breit; y0..y1 am Anfang, y2..y3 am Ende
    const l = lang(a, b), sx = (b[1] - a[1]) / l * br / 2, sz = -(b[0] - a[0]) / l * br / 2, E = (p, s, y) => [p[0] + sx * s, y, p[1] + sz * s], V = (...q) => this.viereck('glatt', ...q, f);
    for (const s of [1, -1]) V(E(a, s, y0), E(b, s, y2), E(b, s, y3), E(a, s, y1)); V(E(a, 1, y1), E(b, 1, y3), E(b, -1, y3), E(a, -1, y1)); V(E(a, 1, y0), E(b, 1, y2), E(b, -1, y2), E(a, -1, y0));
    V(E(a, 1, y0), E(a, -1, y0), E(a, -1, y1), E(a, 1, y1)); V(E(b, 1, y2), E(b, -1, y2), E(b, -1, y3), E(b, 1, y3));
  }
  dach(P, y, f, rand = '#77736a', d = 0.35) { this.flaeche(P, y, f); const Q = versatz(P, 0.12); P.forEach((a, i) => { const j = (i + 1) % P.length; const V = (...q) => this.viereck('glatt', ...q, rand), h = (p, k) => [p[0], k, p[1]]; V(h(Q[i], y - 0.1), h(Q[j], y - 0.1), h(Q[j], y + d), h(Q[i], y + d)); V(h(Q[i], y + d), h(Q[j], y + d), h(P[j], y), h(a, y)); }); }
  plakat(a, b, s, i, y = 4.3) { const p = auf(a, b, s, 0.14), q = auf(a, b, s + 1.6, 0.14); this.viereck('plakat', [p[0], y, p[1]], [q[0], y, q[1]], [q[0], y + 3.1, q[1]], [p[0], y + 3.1, p[1]], '#fff', [(i + 1) / 4, 0, i / 4, 1]); this.kasten(auf(a, b, s - 0.06, 0.07), auf(a, b, s + 1.66, 0.07), 0.12, y - 0.06, y + 3.16, '#2a2c2e'); }
  gruppe(name = 'theater', alpha = null) { const G = new THREE.Group(); G.name = name; for (const k in this.M) { const N = this.M[k], g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(N.p, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(N.c, 3)); if (!stoffOhneBild(k)) g.setAttribute('uv', new THREE.Float32BufferAttribute(N.t, 2)); g.computeVertexNormals(); g.computeBoundingSphere(); const m = new THREE.Mesh(g, stoff(k)); if (alpha?.[k]) m.material.alphaTest = alpha[k]; m.matrixAutoUpdate = false; m.castShadow = m.receiveShadow = true; m.name = name; G.add(m); } return G; }
}

// ---------------------------------------------------------------- Theater
const H = 8.4, U = 3.8, WEISS = '#eef0f0', DACHF = '#a59a85';
function theater() {
  const B = new Bau(); B.flaeche(versatz(ZONE_T, -0.6), 0.13, '#a8a398');   // Pflaster unter Arkaden und im Hof
  B.flaeche(KANTE, DACH - 0.01, '#8a8271');   // Dachstreifen an der gekürzten Wand
  // Flügel an der Neubrückenstraße und Foyer: Obergeschoss auf Stützen
  const [A, C, D, E, F] = FLUEGEL, K = 9; for (const P of [FLUEGEL, FOYER]) { B.dach(P, H, DACHF); B.flaeche(P, U, '#d9d7d0'); }
  B.wand('band', A, C, U, H, WEISS, 9); B.wand('klinker', C, D, U, H, WEISS); B.wand('band', D, E, U, H, WEISS, 7); B.wand('klinker', F, A, U, H, WEISS);
  const [, G1, G2, G3] = FOYER, a = auf(G3, F, 0.5), b = auf(G3, F, lang(G3, F) - 0.4), n = lang(a, b);   // große blaue Glaswand mit Betonrahmen
  B.wand('beton', G3, F, U, U + 0.75, '#c9c7c0'); B.wand('beton', G3, F, H - 0.75, H + 0.3, '#c9c7c0'); B.wand('beton', G3, a, U, H, '#c9c7c0'); B.wand('beton', b, F, U, H, '#c9c7c0');
  const a2 = auf(G3, F, 0.5, -0.25), b2 = auf(G3, F, 0.5 + n, -0.25); B.wand('blau', a2, b2, U + 0.75, H - 0.75, '#fff', 5);
  B.wand('klinker', G2, G3, U, H + 0.3, WEISS); B.wand('beton', G1, G2, U, H, '#c9c7c0');
  const i0 = L(322, 752), i1 = L(452, 512), i2 = L(400, 780), i3 = L(400, 905);
  B.wand('laden', i0, i1, 0.1, U, '#fff', 14); B.wand('klinker', i0, i2, 0.1, U, '#a9c0d8'); B.wand('tuer', i2, i3, 0.1, U, '#fff', 7); B.wand('klinker', i1, D, 0.1, U, WEISS); B.plakat(i2, i0, 3, 0, 0.6);
  const stuetze = p => B.kasten([p[0] - 0.2, p[1]], [p[0] + 0.2, p[1]], 0.4, 0.1, U, '#cbc8bf');
  for (let i = 0; i < K; i++) stuetze(auf(A, C, 0.6 + i * (lang(A, C) - 1.2) / (K - 1), -0.5)); for (let i = 0; i < 4; i++) stuetze(auf(G3, F, 0.6 + i * (n - 0.6) / 3.2, -0.6)); stuetze(auf(F, A, 4.5, -0.5));
  // Hauptbau: gestaffelte weiße Backsteinwände zur Voßgasse, dazwischen verglaste Rücksprünge mit Freitreppen
  B.dach(HAUPT, H, DACHF); const m = HAUPT.length, glasSeite = new Set([8, 10, 12]);
  HAUPT.forEach((p, i) => { const q = HAUPT[(i + 1) % m]; if (i === m - 1) return; if (glasSeite.has(i)) { const e = auf(p, q, 0.55); B.wand('beton', p, e, 0, H + 0.3, '#cbc8c0'); B.wand('gerahmt', e, q, 0.1, H, '#fff', 1); } else if (i < 5) B.wand('tuer', p, q, 0.1, H, '#fff', Math.max(1, Math.round(lang(p, q) / 3))); else { B.wand('klinker', p, q, 0, H, WEISS); B.kasten(auf(p, q, 0.05, 0.02), auf(p, q, lang(p, q) - 0.05, 0.02), 0.08, 3.75, 3.95, '#c3bcae'); } });
  for (const [i, k] of [[9, 1], [11, 2], [13, 3]]) {   // Freitreppen: unten im Westen, oben an der Tür im Rücksprung
    const p = HAUPT[i], q = HAUPT[i + 1], l = lang(p, q), T = 13; for (let j = 0; j < T; j++) { const s = 1.6 + (T - j) * (l - 2.6) / T, y = (j + 1) * 3.85 / T; B.kasten(auf(p, q, s, 0.95), auf(p, q, s - 0.62, 0.95), 1.4, y - 0.09, y, '#77716a'); }
    B.kasten(auf(p, q, 1.7, 0.95), auf(p, q, 0, 0.95), 1.4, 3.75, 3.9, '#8a857b'); B.kasten(auf(p, q, 1.6, 1.62), auf(p, q, l - 1, 1.62), 0.05, 4.8, 4.85, '#4c4f52', 0.95, 1); B.kasten(auf(p, q, 0, 1.62), auf(p, q, 1.6, 1.62), 0.05, 4.8, 4.85, '#4c4f52');
    B.plakat(p, q, l - 3.2, k % 4, 4.4);
  }
  { const p = HAUPT[7], q = HAUPT[8], l = lang(p, q); B.plakat(p, q, l - 2.6, 1, 4.4); const s0 = l - 10.5, x = auf(p, q, s0, 0.06), y = auf(p, q, s0 + 3.6, 0.06); B.viereck('tuer', [x[0], 0.1, x[1]], [y[0], 0.1, y[1]], [y[0], 2.7, y[1]], [x[0], 2.7, x[1]], '#8a8f92', [0, 0, 1.5, 1]);
    const c = auf(p, q, 3.6, 2.1); let v = null;   // Wendeltreppe mit weißer Brüstung
    for (let i = 0; i < 6; i++) { const w = i / 6 * 2 * Math.PI, u = (i + 1) / 6 * 2 * Math.PI, r = 0.35; B.viereck('glatt', [c[0] + Math.cos(w) * r, 0, c[1] + Math.sin(w) * r], [c[0] + Math.cos(u) * r, 0, c[1] + Math.sin(u) * r], [c[0] + Math.cos(u) * r, 11, c[1] + Math.sin(u) * r], [c[0] + Math.cos(w) * r, 11, c[1] + Math.sin(w) * r], '#b9b5aa'); }
    for (let i = 0; i <= 40; i++) { const w = i / 16 * 2 * Math.PI + 1, y0 = 0.15 + i * 0.21, P = r => [c[0] + Math.cos(w) * r, c[1] + Math.sin(w) * r], N = [P(0.35), P(1.75), y0]; if (v) { const V = (g, h, y1, y2, f) => B.viereck('glatt', [g[0], v[2] + y1, g[1]], [h[0], N[2] + y1, h[1]], [h[0], N[2] + y2, h[1]], [g[0], v[2] + y2, g[1]], f); V(v[1], N[1], -0.1, 0.95, '#efeee9'); B.viereck('glatt', [v[0][0], v[2], v[0][1]], [v[1][0], v[2], v[1][1]], [N[1][0], N[2], N[1][1]], [N[0][0], N[2], N[0][1]], '#8b867b'); } v = N; } }
  // Nebenbauten
  B.dach(OSTFLUEGEL, 9.2, '#77797a'); OSTFLUEGEL.forEach((p, i) => B.wand('band', p, OSTFLUEGEL[(i + 1) % 5], 0, 9.2, WEISS, 0)); B.dach(STREIFEN, 5, '#5f625f'); STREIFEN.forEach((p, i) => B.wand('klinker', p, STREIFEN[(i + 1) % 5], 0, 5, WEISS));
  for (const [P, h, f] of NORD) { B.dach(P, h, f); P.forEach((p, i) => { const q = P[(i + 1) % P.length], l = lang(p, q); B.wand('klinker', p, q, 0, h, WEISS); if (l > 7 && h !== 14.6) for (let y = 0; y + 3.6 < h; y += 3.6) for (let s = 1.2; s + 2 < l; s += 3) { const x = auf(p, q, s, 0.05), z = auf(p, q, s + 1.8, 0.05); B.viereck('blau', [x[0], y + 1, x[1]], [z[0], y + 1, z[1]], [z[0], y + 2.7, z[1]], [x[0], y + 2.7, x[1]], '#c9ccd0'); } }); }
  // Ruine des Romberger Hofs im Innenhof
  const r0 = L(470, 566), r1 = L(398, 728), rl = lang(r0, r1); for (const [t, f] of [[0.35, '#ffffff'], [-0.35, '#ffe9bd']]) { const p = auf(r0, r1, 0, t), q = auf(r0, r1, rl, t); B.viereck('ruine', [p[0], 0, p[1]], [q[0], 0, q[1]], [q[0], 11.2, q[1]], [p[0], 11.2, p[1]], f, [0, 0, 8, 1]); }
  B.kasten(auf(r0, r1, 0), auf(r0, r1, rl), 1, 11.1, 11.5, '#c9b993'); B.kasten(auf(r0, r1, rl - 0.1), auf(r0, r1, rl + 0.9), 1.3, 0, 12.2, '#d2c4a0');
  // Zuschauerraum: runde Glastrommel hinter hellblauen Lamellen, dahinter der Bühnenturm
  const E1 = (w, k) => L(598 + Math.cos(w) * 118 * k, 812 + Math.sin(w) * 113 * k), w0 = 0.67, w1 = 2 * Math.PI - 0.67, S = 46, T = i => w0 + (w1 - w0) * i / S;
  for (let i = 0; i < S; i++) {
    const p = E1(T(i), 0.95), q = E1(T(i + 1), 0.95), s = E1(T(i), 0.87), t = E1(T(i + 1), 0.87); B.wand('trommel', p, q, H, 15.9, '#fff', 1); const h = (o, y) => [o[0], y, o[1]], V = (...z) => B.viereck('glatt', ...z);
    V(h(p, 15.9), h(q, 15.9), h(q, 16.3), h(p, 16.3), '#e4e4df'); V(h(p, 16.3), h(q, 16.3), h(t, 16.3), h(s, 16.3), '#d5d5cf'); V(h(s, 16.3), h(t, 16.3), L(672, 812).toSpliced(1, 0, 17.6), L(540, 812).toSpliced(1, 0, 17.3), '#8f9291');
  }
  for (let i = 0; i <= S; i++) B.kasten(E1(T(i), 0.96), E1(T(i), 1.02), 0.2, H - 0.1, 17, '#7fb2dc', H - 0.1, 16.6);
  B.dach(BUEHNE, 24, '#7f8874', '#e2e1db', 0.6); BUEHNE.forEach((p, i) => B.wand('naht', p, BUEHNE[(i + 1) % BUEHNE.length], H, 24.4, '#e9e7e0')); B.kasten(L(719, 813), L(762, 813), 5.2, 24, 24.7, '#5b6068');
  return B.gruppe();
}

// ---------------------------------------------------------------- TK Maxx: Glashalle mit weit ausgestelltem, graugrünem Dachrand
function tkmaxx() {
  const B = new Bau(), n = TK.length, G = '#b4beac', Y = 5.7, sockel = versatz(TK, 0.15); TK.forEach((p, i) => { const q = TK[(i + 1) % n], l = lang(p, q); B.wand('beton', sockel[i], sockel[(i + 1) % n], 0, 0.45, '#cfccc4');
    if (i === 5) { const k = auf(p, q, l * 0.5); B.wand('tkglas', p, k, 0.4, Y, '#fff', 2); B.wand('tkplatte', k, q, 0.4, Y, '#fff', 2); for (const s of [0.9, 2.3]) { const x = auf(p, q, l * 0.5 + s, 0.05), z = auf(p, q, l * 0.5 + s + 1.2, 0.05); B.viereck('glatt', [x[0], 0.45, x[1]], [z[0], 0.45, z[1]], [z[0], 2.75, z[1]], [x[0], 2.75, x[1]], '#f4f4f1'); }
      const x = auf(p, q, 1, 0.12), z = auf(p, q, 5, 0.12); B.viereck('tkname', [x[0], 3.3, x[1]], [z[0], 3.3, z[1]], [z[0], 4.3, z[1]], [x[0], 4.3, x[1]], '#fff', [1, 0, 0, 1]); }
    else B.wand(i >= 6 && i <= 9 ? 'tkplatte' : 'tkglas', p, q, 0.4, Y, '#fff', Math.max(1, Math.round(l / 2.7))); });
  const R = [[0, Y], [0.35, Y + 0.12], [1, Y + 0.75], [1.55, Y + 1.6], [1.9, Y + 2.55], [1.8, Y + 2.65], [0.9, Y + 2.75]].map(([d, y]) => versatz(TK, d).map(p => [p[0], y, p[1]]));   // Hohlkehle nach außen und oben
  for (let k = 0; k < R.length - 1; k++) for (let i = 0; i < n; i++) { const j = (i + 1) % n; B.viereck(k > 3 ? 'glatt' : 'rand', R[k][i], R[k][j], R[k + 1][j], R[k + 1][i], k > 3 ? '#c4c8ba' : G); }
  const f0 = [244.3, 9.5, 1.3], f1 = [260, 9.5, -7.3], Z = R[R.length - 1]; for (let i = 0; i < n; i++) { const a = Z[i], b = Z[(i + 1) % n], w = p => lang([p[0], p[2]], [f0[0], f0[2]]) < lang([p[0], p[2]], [f1[0], f1[2]]) ? f0 : f1; B.viereck('glatt', a, b, w(b), w(a), '#a3a996'); }
  return B.gruppe();
}
// ---------------------------------------------------------------- Haus daneben: Glas im Erdgeschoss, darüber silbergraue Lamellen, rostrote Dachkante
function haus() {
  const B = new Bau(), n = HAUS.length, T = 16.4, vorn = i => i <= 5 || i >= 12;
  HAUS.forEach((p, i) => { const q = HAUS[(i + 1) % n], l = lang(p, q); if (!vorn(i)) { B.wand('klinker', p, q, 0, T, i === 6 ? '#b98a78' : '#cfc9bd'); return; }
    B.wand('laden', p, q, 0, 3.7, '#fff', Math.max(1, Math.round(l / 2.7))); B.wand('lamellen', p, q, 4.5, T, '#fff'); B.kasten(auf(p, q, -0.05, 0.03), auf(p, q, l + 0.05, 0.03), 0.2, 3.7, 4.5, '#7e8b93');
    if (l > 15) for (let s = 1.35 * 2; s < l - 6; s += 1.35 * 11) for (const y of [7, 11]) { const x = auf(p, q, s, 0.04), z = auf(p, q, s + 1.35 * 3, 0.04); B.viereck('lamellen', [x[0], y, x[1]], [z[0], y, z[1]], [z[0], y + 2, z[1]], [x[0], y + 2, x[1]], '#8b9092', [0, 0, 3, 0.5]); }
    for (let s = 0; s < l; s += 2.7) B.kasten(auf(p, q, s, 0.12), auf(p, q, s + 0.12, 0.12), 0.16, 0, T, '#dcdcd8'); });
  const A = versatz(HAUS, 1.1), I = versatz(HAUS, -2.5), h = (p, y) => [p[0], y, p[1]]; HAUS.forEach((p, i) => { const j = (i + 1) % n, V = (...q) => B.viereck('glatt', ...q); V(h(p, T), h(HAUS[j], T), h(A[j], T + 0.15), h(A[i], T + 0.15), '#8a4435'); V(h(A[i], T + 0.15), h(A[j], T + 0.15), h(A[j], T + 0.75), h(A[i], T + 0.75), '#a24a37'); V(h(A[i], T + 0.75), h(A[j], T + 0.75), h(I[j], T + 1.35), h(I[i], T + 1.35), '#cfcac0'); });
  B.flaeche(I, T + 1.35, '#d6d1c7'); return B.gruppe();
}

// ---------------------------------------------------------------- Umbau beim Laden einer Kachel
const rahmen = P => { const x = P.map(p => p[0]), z = P.map(p => p[1]); return [Math.min(...x) - 2, Math.min(...z) - 2, Math.max(...x) + 2, Math.max(...z) + 2]; };
const ORTE = { t_10_14: [[ZONE_T, 0.4]], t_11_14: [[TK, 1], [HAUS, 0.6]], t_11_13: [[TK, 1], [HAUS, 0.6]] };
const NEU = { t_10_14: [theater], t_11_14: [], t_11_13: [tkmaxx, haus] };
function raeumen(grp, orte) {   // alte Häuser aus den Netzen nehmen: Dreiecke, die ganz im Umriss liegen und über den Boden ragen
  for (const [P, r] of orte) { const [x0, z0, x1, z1] = rahmen(P), im = drin(P, r); grp.traverse(m => { const I = m.isMesh && m.geometry.index; if (!I) return; const p = m.geometry.attributes.position.array, a = I.array, neu = []; let weg = 0;
    for (let i = 0; i < a.length; i += 3) { let ok = 0, hoch = 0; for (let k = 0; k < 3; k++) { const o = a[i + k] * 3, x = p[o], z = p[o + 2]; if (x < x0 || x > x1 || z < z0 || z > z1) break; ok++; if (p[o + 1] > 0.5) hoch = 1; }
      if (ok === 3 && hoch && [0, 1, 2].every(k => im(p[a[i + k] * 3], p[a[i + k] * 3 + 2]))) weg++; else neu.push(a[i], a[i + 1], a[i + 2]); }
    if (weg) m.geometry.setIndex(new THREE.BufferAttribute(new Uint32Array(neu), 1)); }); }
}
function kuerzen(grp) {   // Wand, die über das Dach ragt, auf Dachhöhe abschneiden
  const nah = (x, z) => KANTE.some((a, i) => i + 1 < KANTE.length && naheSeg(x, z, a, KANTE[i + 1]) < 1) || naheSeg(x, z, KANTE[0], KANTE[6]) < 0.35;
  grp.traverse(m => { const g = m.geometry, I = m.isMesh && g.index; if (!I) return; const p = g.attributes.position.array, a = I.array, S = [], neu = [];
    for (let i = 0; i < a.length; i += 3) { let ok = 0, hoch = 0; for (let k = 0; k < 3; k++) { const o = a[i + k] * 3; if (p[o] < 103 || p[o] > 125 || p[o + 2] < -186 || p[o + 2] > -160 || !nah(p[o], p[o + 2])) break; ok++; if (p[o + 1] > DACH + 0.05) hoch = 1; } if (ok === 3 && hoch) S.push([a[i], a[i + 1], a[i + 2]]); else neu.push(a[i], a[i + 1], a[i + 2]); }
    if (!S.length) return; const N = Object.entries(g.attributes).map(([k, A]) => [k, A, Array.from(A.array)]); let n = p.length / 3;
    const ecke = (i, j, t) => { for (const [, A, w] of N) for (let k = 0; k < A.itemSize; k++) w.push(w[i * A.itemSize + k] * (1 - t) + w[j * A.itemSize + k] * t); return n++; }, P = N.find(e => e[0] === 'position')[2], y = i => P[i * 3 + 1];
    for (const d of S) { const v = d.map(i => new THREE.Vector3(P[i * 3], P[i * 3 + 1], P[i * 3 + 2])), q = v[1].clone().sub(v[0]).cross(v[2].clone().sub(v[0])).normalize();
      if (Math.abs(q.y) > 0.4) { const e = d.map(i => { const j = ecke(i, i, 0); P[j * 3 + 1] = Math.min(P[j * 3 + 1], DACH); return j; }); neu.push(...e); continue; }   // Dachstreifen auf Dachhöhe senken
      const e = []; for (let k = 0; k < 3; k++) { const i = d[k], j = d[(k + 1) % 3]; if (y(i) <= DACH) e.push(i); if ((y(i) <= DACH) !== (y(j) <= DACH)) e.push(ecke(i, j, (DACH - y(i)) / (y(j) - y(i)))); } for (let k = 1; k + 1 < e.length; k++) neu.push(e[0], e[k], e[k + 1]); }
    for (const [k, A, w] of N) g.setAttribute(k, new THREE.BufferAttribute(new A.array.constructor(w), A.itemSize, A.normalized)); g.setIndex(new THREE.BufferAttribute(new Uint32Array(neu), 1)); g.computeBoundingSphere(); });
}
export const THEATER = { bau(grp, key) { if (!ORTE[key]) return; raeumen(grp, ORTE[key]); if (key === 't_10_14') kuerzen(grp); for (const f of NEU[key]) grp.add(f()); } };
export { Bau, TEX, MASS, lang, auf, versatz, bild, glas, raeumen };   // Baukasten, auch für gerichte.js
