// Neubau des LWL-Museums für Kunst und Kultur (Rothenburg, Pferdegasse, Domplatz) nach Foto, Luftbild 2026 der Stadt Münster und OSM-Umriss (Nutzer 29.12.):
// fehlte im amtlichen Gebäudemodell. Heller Sandstein, eingeschnittene Fenster, Kugelfassade „Silberne Frequenz“, Vorplatz mit Stufen, Innenhof, Glasdach.
// Kartenkoordinaten in Metern (x Ost, z Süd), Höhen y. Der Altbau am Domplatz bleibt, wie er in der Kachel steht.
import * as THREE from 'three';
const H = 17, HU = 5.2, KACHEL = 't_10_13';   // Attika, Unterkante des Obergeschosses an der Ecke
// Umriss, Außenwand rechts herum von Süden gesehen: Ecke Pferdegasse, Vorplatz, Rothenburg, Höfe, Domplatz, Spitze, Pferdegasse
const U = [[-294.2, 159.5], [-270, 165.3], [-270.2, 193.6], [-236.8, 200.4], [-230.7, 181.6], [-255.8, 175.4], [-234.5, 86.6], [-235.9, 86], [-236, 79.7], [-245.7, 79.1], [-258.1, 78.1], [-255.6, 45.4], [-256.2, 45.3], [-264.8, 59.8], [-273.3, 74], [-276.9, 88.7]];
const HOF = [[-282.3, 153.1], [-274.6, 122.1], [-262.1, 125.2], [-269.7, 156.2]], FOYER = [[-266.8, 114.7], [-254.3, 117.9], [-246.5, 86.1], [-259.2, 83.3]];
const innen = (P, x, z) => { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const [a, b] = P[i], [d, e] = P[j]; if ((b > z) !== (e > z) && x < (d - a) * (z - b) / (e - b) + a) c = !c; } return c; };
const auf = (p, q, s) => { const l = Math.hypot(q[0] - p[0], q[1] - p[1]); return [p[0] + (q[0] - p[0]) * s / l, p[1] + (q[1] - p[1]) * s / l]; }, lang = (p, q) => Math.hypot(q[0] - p[0], q[1] - p[1]);
const rechts = (p, q) => { const l = lang(p, q); return [-(q[1] - p[1]) / l, (q[0] - p[0]) / l]; };   // nach außen (Umriss läuft gegen den Uhrzeiger auf der Karte)
const ruecken = (P, d) => P.map((p, i) => { const a = rechts(P[(i + P.length - 1) % P.length], p), b = rechts(p, P[(i + 1) % P.length]), m = [a[0] + b[0], a[1] + b[1]], k = d / Math.max(0.5, 1 + a[0] * b[0] + a[1] * b[1]); return [p[0] + m[0] * k, p[1] + m[1] * k]; });
// zurückgesetztes Erdgeschoss unter der Ecke: Pferdegasse 9 m, ganze Vorplatzseite
const EIN = 1.3, W0 = auf(U[0], U[15], 9), E1 = (() => { const a = rechts(U[15], U[0]), b = rechts(U[0], U[1]); const m = [a[0] + b[0], a[1] + b[1]], k = -EIN / (1 + a[0] * b[0] + a[1] * b[1]); return [U[0][0] + m[0] * k, U[0][1] + m[1] * k]; })();
const E0 = (() => { const n = rechts(U[15], U[0]); return [W0[0] - n[0] * EIN, W0[1] - n[1] * EIN]; })(), E2 = (() => { const n = rechts(U[0], U[1]); return [U[1][0] - n[0] * EIN, U[1][1] - n[1] * EIN]; })();
// Podest mit drei Stufen vor der Ecke: s entlang der Vorplatzseite, t nach außen
const PO = (s, t) => { const p = auf(U[0], U[1], s), n = rechts(U[0], U[1]); return [p[0] + n[0] * t, p[1] + n[1] * t]; };
const PODEST = [3, 14.5, 7.2];

// ------------------------------------------------------------ Bilder
const zufall = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
function bild(w, h, mal) { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); mal((f, x, y, b, k) => { g.fillStyle = f; g.fillRect(x, y, b, k); }, g, zufall(w + h * 3));
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }
const scheibe = (R, g, x, y, b, h, o = '#8fb0c2', u = '#41555e') => { const v = g.createLinearGradient(x, y, x + b * 0.4, y + h); v.addColorStop(0, o); v.addColorStop(0.5, '#6f8d9b'); v.addColorStop(1, u); R(v, x, y, b, h); };
const TEX = {
  stein: () => bild(512, 512, (R, g, r) => { for (let i = 0; i < 10; i++) { const y = i * 51.2; for (let x = -((i * 173) % 300); x < 512;) { const b = 90 + r() * 130, l = 232 + r() * 20 | 0; R(`rgb(${l},${l - 2 | 0},${l - 6 | 0})`, x, y, b, 51.2); R('rgba(120,112,92,.45)', x, y, 1.5, 51); x += b; } R('rgba(120,112,92,.5)', 0, y, 512, 2); }
    for (let k = 0; k < 1500; k++) R(r() < 0.6 ? 'rgba(120,110,85,.16)' : 'rgba(255,255,250,.22)', r() * 512, r() * 512, 4 + r() * 16, 2); }),   // 6 m x 6 m, Lagen zu 60 cm
  putz: () => bild(64, 64, (R, g, r) => { R('#f4f2ec', 0, 0, 64, 64); for (let k = 0; k < 200; k++) R('rgba(150,145,130,.08)', r() * 64, r() * 64, 3, 3); }),
  gross: () => bild(256, 256, (R, g) => { R('#23282b', 0, 0, 256, 256); scheibe(R, g, 6, 6, 244, 244); R('#23282b', 126, 0, 5, 256); }),   // ein großes Fenster
  buero: () => bild(256, 192, (R, g) => { R('#1f2325', 0, 0, 256, 192); for (let i = 0; i < 2; i++) { scheibe(R, g, i * 128 + 6, 6, 74, 180, '#a4b7c2', '#59676e'); R('#3b4247', i * 128 + 84, 6, 38, 180); } }),   // Bürofenster mit dunklem Lüftungsflügel
  laden: () => bild(512, 256, (R, g) => { R('#2a2f30', 0, 0, 512, 256); for (let i = 0; i < 4; i++) { scheibe(R, g, i * 128 + 3, 4, 122, 248, '#7f9b94', '#2e3c3b'); R('rgba(240,214,160,.25)', i * 128 + 16, 20, 26, 60); } R('rgba(20,26,26,.55)', 0, 190, 512, 62); }),   // Glasfront, 6 m breit
  tuer: () => bild(256, 256, (R, g) => { R('#2a2f30', 0, 0, 256, 256); for (let i = 0; i < 2; i++) { scheibe(R, g, i * 128 + 8, 8, 112, 70); scheibe(R, g, i * 128 + 8, 86, 112, 164, '#62777c', '#263033'); R('#d7dadb', i ? 140 : 110, 130, 6, 80); } }),
  name: () => bild(1024, 96, (R, g) => { g.clearRect(0, 0, 1024, 96); g.fillStyle = '#4a4740'; g.font = '600 60px "Barlow", sans-serif'; g.textBaseline = 'middle'; g.fillText('LWL-Museum für Kunst und Kultur', 8, 50, 1008); }),
  banner: () => bild(256, 256, (R, g) => { R('#cfc4a6', 0, 0, 256, 256); g.fillStyle = '#b3263f'; g.font = 'bold 66px "Barlow", sans-serif'; g.textBaseline = 'middle'; g.fillText('KUNST', 14, 60, 228); g.fillText('UND', 14, 128, 140); g.fillText('KULTUR', 14, 196, 228); }),
  kiesel: () => bild(128, 128, (R, g, r) => { R('#a39d90', 0, 0, 128, 128); for (let k = 0; k < 900; k++) { const l = 130 + r() * 70 | 0; R(`rgb(${l},${l - 5},${l - 15})`, r() * 128, r() * 128, 2, 2); } }),
  glasdach: () => bild(128, 256, (R, g) => { R('#5d9c98', 0, 0, 128, 256); for (let i = 0; i < 4; i++) { R('#8cc4bd', i * 32, 0, 14, 256); R('#dfe9e6', i * 32, 0, 2, 256); } for (let j = 0; j < 4; j++) R('#dfe9e6', 0, j * 64, 128, 2); }),
  solar: () => bild(64, 64, (R) => { R('#1c2434', 0, 0, 64, 64); R('#46506a', 0, 0, 64, 1.5); R('#46506a', 0, 0, 1.5, 64); R('#2b3650', 31, 0, 1, 64); }),
};
let STOFF = null;
function stoffe() {
  if (STOFF) return STOFF; STOFF = {}; const o = { vertexColors: true, side: THREE.DoubleSide, flatShading: true };
  for (const k in TEX) STOFF[k] = new THREE.MeshLambertMaterial({ ...o, map: TEX[k]() });
  STOFF.name.transparent = true; STOFF.name.alphaTest = 0.4; STOFF.name.polygonOffset = true; STOFF.name.polygonOffsetFactor = -1;
  STOFF.glatt = new THREE.MeshLambertMaterial(o); STOFF.unten = new THREE.MeshLambertMaterial({ ...o, emissive: '#6d6a60' });
  STOFF.stahl = new THREE.MeshPhongMaterial({ vertexColors: true, specular: '#ffffff', shininess: 60, emissive: '#3a3d40' }); return STOFF;
}

// ------------------------------------------------------------ Netze
const _c = new THREE.Color();
class Netz {
  constructor() { this.p = []; this.c = []; this.t = []; this.i = []; this.n = []; }
  viereck(P, f = '#fff', uv = [0, 0, 1, 1]) { const n = this.p.length / 3; _c.set(f); for (const q of P) { this.p.push(...q); this.c.push(_c.r, _c.g, _c.b); } this.t.push(uv[0], uv[1], uv[2], uv[1], uv[2], uv[3], uv[0], uv[3]); this.i.push(n, n + 1, n + 2, n, n + 2, n + 3); }
  mesh(mat) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(this.c, 3)); if (this.t.length) g.setAttribute('uv', new THREE.Float32BufferAttribute(this.t, 2)); g.setIndex(this.i);
    if (this.n.length) g.setAttribute('normal', new THREE.Float32BufferAttribute(this.n, 3)); else g.computeVertexNormals(); g.computeBoundingSphere(); const m = new THREE.Mesh(g, mat); m.matrixAutoUpdate = false; m.receiveShadow = true; m.castShadow = true; return m; }
}
const STEIN = '#d8d0ba', BETON = '#eceae3', PUTZ = '#dcd6c6', DUNKEL = '#2b3032';
function bauNetze() {
  const M = {}, netz = k => M[k] || (M[k] = new Netz());
  // Wand p -> q (Außenseite rechts) von y0 bis y1 mit Öffnungen [s0, s1, y0, y1, Bild, Bildbreite, Tiefe, linke Laibung schräg]
  const wand = (p, q, y0, y1, k = 'stein', f = STEIN, off = [], s0 = 0, s1 = lang(p, q)) => {
    const n = rechts(p, q), P = (s, y, t = 0) => { const a = auf(p, q, s); return [a[0] - n[0] * t, y, a[1] - n[1] * t]; }, m = k === 'stein' ? 6 : 3;
    const S = [...new Set([s0, s1, ...off.flatMap(o => [o[0], o[1]])])].sort((a, b) => a - b);
    for (let i = 0; i < S.length - 1; i++) { const a = S[i], b = S[i + 1]; let y = y0; for (const o of off.filter(o => o[0] <= a + 1e-6 && o[1] >= b - 1e-6).sort((c, d) => c[2] - d[2]).concat([[0, 0, y1, y1]])) { if (o[2] > y + 1e-3) netz(k).viereck([P(a, y), P(b, y), P(b, o[2]), P(a, o[2])], f, [a / m, y / m, b / m, o[2] / m]); y = o[3]; } }
    for (const [a, b, u, o, bi, bb, t = 0.45, sch = 0] of off) { netz(bi).viereck([P(a + sch, u, t), P(b, u, t), P(b, o, t), P(a + sch, o, t)], '#fff', [0, 0, Math.max(1, Math.round((b - a - sch) / bb)), 1]);
      for (const l of [[P(a, u), P(a + sch, u, t), P(a + sch, o, t), P(a, o)], [P(b, u), P(b, u, t), P(b, o, t), P(b, o)], [P(a, u), P(b, u), P(b, u, t), P(a + sch, u, t)], [P(a, o), P(b, o), P(b, o, t), P(a + sch, o, t)]]) netz('glatt').viereck(l, BETON); } };
  const flaeche = (k, P, loecher, y, f, m = 4) => { const v = a => a.map(q => new THREE.Vector2(...q)), A = [P, ...loecher].flat(), N = netz(k), n = N.p.length / 3; _c.set(f); for (const [x, z] of A) { N.p.push(x, y, z); N.c.push(_c.r, _c.g, _c.b); N.t.push(x / m, z / m); } for (const t of THREE.ShapeUtils.triangulateShape(v(P), loecher.map(v))) N.i.push(n + t[0], n + t[1], n + t[2]); };
  const kasten = (k, Q, y0, y1, f, seite = f, sk = 'glatt') => { for (let i = 0; i < 4; i++) { const a = Q[i], b = Q[(i + 1) % 4]; netz(sk).viereck([[a[0], y0, a[1]], [b[0], y0, b[1]], [b[0], y1, b[1]], [a[0], y1, a[1]]], seite); } const l = lang(Q[0], Q[1]), w = lang(Q[1], Q[2]); netz(k).viereck(Q.map(q => [q[0], y1, q[1]]), f, k === 'solar' ? [0, 0, Math.round(l / 1.7), Math.max(1, Math.round(w))] : [0, 0, Math.max(1, Math.round(l / 6)), Math.max(1, Math.round(w / 6))]); };

  // ---- Fassaden
  const L = i => lang(U[i], U[(i + 1) % U.length]), seite = (i, ...r) => wand(U[i], U[(i + 1) % U.length], ...r);
  seite(0, HU, H, 'stein', STEIN, [[14, 20.3, 7.4, 13.3, 'gross', 9, 0.8, 2]]);   // Vorplatz, Nordseite: Obergeschoss über der Glasfront
  seite(1, 0, H, 'stein', STEIN, [[13.4, 20, 8.6, 14, 'gross', 9, 0.8, 0], [11.6, 15.4, 0, 4.7, 'glatt', 9, 0.7, 1.4], [15.4, 27.6, 0, 4.7, 'laden', 6, 0.7, 0]]);   // Vorplatz, Ostseite
  { const o = [[0.5, 11.2, 0, 5, 'laden', 6, 0.35, 0]]; [[1, 8.2, 5.8, 8], [1, 11.4, 8.9, 11.2], [1, 14.6, 12.1, 14.5]].forEach(([a, b, u, y], j) => { for (let s = a + j * 0.4; s + 2.6 <= b + 0.4; s += 3.4) o.push([s, s + 2.7, u, y, 'buero', 2.7, 0.35, 0]); });
    seite(2, 0, H, 'stein', STEIN, o); }   // Rothenburg: Laden an der Ecke, Büros, sonst geschlossen
  seite(3, 0, H, 'putz', PUTZ); seite(4, 0, H, 'putz', PUTZ, [4, 10, 16].flatMap(s => [[s, s + 3, 5.8, 8, 'buero', 2.7], [s, s + 3, 9.6, 11.8, 'buero', 2.7]]));   // Parkhof
  { const o = []; for (let s = 6; s < L(5) - 8; s += 11) o.push([s, s + 3.4, 1.2, 3.8, 'buero', 3.4], [s + 3, s + 6.4, 7, 9.6, 'buero', 3.4]); seite(5, 0, H, 'putz', PUTZ, o); }   // Jesuitengang
  seite(6, 0, H, 'putz', PUTZ); seite(7, 0, H, 'putz', PUTZ); seite(8, 0, H, 'putz', PUTZ);   // an den Altbau
  seite(9, 0, H, 'stein', STEIN, [[0.6, 4.6, 0, 4.6, 'laden', 6, 0.9], [4.6, 8, 0, 4.6, 'tuer', 3.4, 0.9], [8, 11.8, 0, 4.6, 'laden', 6, 0.9], [2.4, 10.2, 7.2, 13.2, 'gross', 5, 0.6]]);   // Eingang im Vorhof am Domplatz
  seite(10, 0, H, 'stein', STEIN, [[3, 13, 0.6, 4.2, 'laden', 6, 0.5], [23.5, 30.5, 8.4, 13.8, 'gross', 9, 0.8, 1.6]]); seite(11, 0, H);   // Vorhof und Spitze
  seite(12, 0, H, 'stein', STEIN, [[2.6, 9, 8.4, 13.8, 'gross', 9, 0.8, 1.6]]);
  seite(13, 0, H, 'stein', STEIN, [[2, 8, 0.5, 3.9, 'laden', 6, 0.4]]);
  seite(14, 0, H, 'stein', STEIN, [[3, 13.4, 0.5, 4.2, 'laden', 6, 0.5], [2.4, 13.6, 10.2, 12.6, 'buero', 3.7, 1]]);   // Buchhandlung
  { const l = L(15); seite(15, 0, H, 'stein', STEIN, [[10, 14, 0, 3.6, 'tuer', 4, 0.9], [14, 24, 0.5, 3.6, 'laden', 5, 0.4], [33, 39, 7.6, 12.6, 'gross', 9, 0.8, 1.6], [47, 52, 0.4, 3.6, 'laden', 5, 0.4]], 0, l - 9); wand(U[15], U[0], HU, H, 'stein', STEIN, [], l - 9, l); }   // Pferdegasse
  // Glasfront unter der Ecke, Haupteingang neben dem Winkel, Untersicht
  { const Q = (a, b, k, br, s0 = 0, s1 = lang(a, b)) => { const p = auf(a, b, s0), q = auf(a, b, s1); netz(k).viereck([[p[0], 0, p[1]], [q[0], 0, q[1]], [q[0], HU, q[1]], [p[0], HU, p[1]]], '#fff', [0, 0, Math.max(1, Math.round((s1 - s0) / br)), 1]); }, l = lang(E1, E2);
    Q(W0, E0, 'glatt', 6); Q(E0, E1, 'laden', 6); Q(E1, E2, 'laden', 6, 0, l - 8); Q(E1, E2, 'tuer', 4, l - 8, l - 0.2); Q(E2, U[1], 'glatt', 6);
    flaeche('unten', [W0, U[0], U[1], E2, E1, E0], [], HU, '#e9e5da'); }
  // ---- Kugelfassade „Silberne Frequenz“ (Otto Piene): zwei Felder mit zusammen rund 410 Stahlkugeln an der Ecke
  { const I = new THREE.IcosahedronGeometry(1, 0).toNonIndexed().attributes.position.array, N = netz('stahl'); _c.set('#c9ced2');
    const feld = (p, q, s0, s1, sp, ze) => { const n = rechts(p, q); for (let i = 0; i < sp; i++) for (let j = 0; j < ze; j++) { const a = auf(p, q, s0 + (s1 - s0) * i / (sp - 1)), y = HU + 0.7 + (H - HU - 1.2) * j / (ze - 1), x = a[0] + n[0] * 0.34, z = a[1] + n[1] * 0.34;
      for (let k = 0; k < I.length; k += 3) { N.i.push(N.p.length / 3); N.p.push(x + I[k] * 0.17, y + I[k + 1] * 0.17, z + I[k + 2] * 0.17); N.n.push(I[k], I[k + 1], I[k + 2]); N.c.push(_c.r, _c.g, _c.b); }
      netz('glatt').viereck([[a[0], y - 0.03, a[1]], [x, y - 0.03, z], [x, y + 0.03, z], [a[0], y + 0.03, a[1]]], '#8f959a'); } };
    const l = L(15); feld(U[0], U[1], 0.5, 11.4, 14, 15); feld(U[15], U[0], l - 10.2, l - 0.5, 13, 15); }
  // Schrift und Banner
  { const n = rechts(U[0], U[1]), sch = (p, q, s0, s1, y0, y1, k, r) => { const [a, b] = [s0, s1].map(s => { const c = auf(p, q, s); return [c[0] + r[0] * 0.03, c[1] + r[1] * 0.03]; }); netz(k).viereck([[a[0], y0, a[1]], [b[0], y0, b[1]], [b[0], y1, b[1]], [a[0], y1, a[1]]]); };
    sch(U[0], U[1], 12.6, 23.4, 5.7, 6.7, 'name', n); sch(U[1], U[2], 8.6, 13, 8.9, 13.6, 'banner', rechts(U[1], U[2])); }

  // ---- Dach: Kies hinter heller Attika, Innenhof, Glasdach über dem Foyer, Oberlichter, Solarzellen, Lüftung
  const D = H - 0.6, R = ruecken(U, -0.45); flaeche('kiesel', R, [HOF], D, '#fff');
  U.forEach((p, i) => { const j = (i + 1) % U.length; netz('glatt').viereck([[p[0], H, p[1]], [U[j][0], H, U[j][1]], [R[j][0], H, R[j][1]], [R[i][0], H, R[i][1]]], '#efeee9'); netz('glatt').viereck([[R[i][0], D, R[i][1]], [R[j][0], D, R[j][1]], [R[j][0], H, R[j][1]], [R[i][0], H, R[i][1]]], '#d9d6cc'); });
  HOF.forEach((p, i) => { const q = HOF[(i + 1) % 4], l = lang(p, q); wand(q, p, 0, H, 'putz', BETON, [[1, l - 1, 0, 4.2, 'laden', 6, 0.3]]); }); flaeche('kiesel', HOF, [], 0.04, '#b9a690');
  kasten('glasdach', FOYER, D, D + 1.3, '#fff', '#dfe6e4');
  const F = (x, y) => [-301.43 + x * 0.09524, 20 + y * 0.09524], reihe = (k, h, f, ...l) => { for (const [x0, y0, x1, y1, w] of l) { const a = F(x0, y0), b = F(x1, y1), n = rechts(a, b), t = w * 0.0476; kasten(k, [[a[0] - n[0] * t, a[1] - n[1] * t], [b[0] - n[0] * t, b[1] - n[1] * t], [b[0] + n[0] * t, b[1] + n[1] * t], [a[0] + n[0] * t, a[1] + n[1] * t]], D, D + h, f, '#c9c8c2'); } };   // Lage aus dem Luftbild
  reihe('solar', 0.35, '#fff', [290, 750, 240, 1010, 22], [350, 635, 270, 970, 25], [372, 510, 352, 600, 28], [418, 522, 405, 610, 28], [385, 660, 370, 750, 28], [357, 765, 340, 855, 28], [333, 870, 318, 960, 28], [215, 1020, 190, 1165, 22], [165, 1230, 145, 1350, 25], [130, 1395, 120, 1450, 25], [180, 1425, 360, 1463, 25], [525, 1075, 512, 1150, 80], [428, 1333, 502, 1348, 38],
    [400, 1635, 375, 1715, 22], [465, 1655, 440, 1760, 40], [540, 1665, 510, 1775, 45], [615, 1680, 600, 1730, 70], [375, 1740, 365, 1795, 25], [425, 1760, 418, 1810, 25], [485, 1770, 478, 1825, 25], [520, 1775, 512, 1815, 22]);
  reihe('glatt', 1.1, '#f4f4f1', [500, 1160, 475, 1330, 100], [450, 1390, 440, 1430, 88], [405, 1190, 370, 1375, 28], [460, 637, 655, 685, 26], [565, 828, 652, 845, 30]);
  reihe('glatt', 1, '#9db8d0', [645, 735, 632, 800, 65], [590, 915, 560, 1030, 80], [440, 1430, 432, 1488, 88]); reihe('glatt', 1, '#a9c4cf', [315, 1028, 455, 1064, 50]); reihe('glatt', 2.2, '#8d9290', [430, 1535, 415, 1600, 50]);

  // ---- Podest mit Stufen, geschlossene Sonnenschirme, Tische
  { const [a, b, t] = PODEST, B = '#cfc9ba'; for (let i = 0; i < 3; i++) { const e = (2 - i) * 0.5; kasten('glatt', [PO(a - e, 0), PO(b + e, 0), PO(b + e, t + e), PO(a - e, t + e)], 0, 0.16 * (i + 1), i % 2 ? '#c5bfb0' : B, '#a9a496'); }
    const saeule = (s, q, r, y0, y1, f, r1 = r) => { const p = PO(s, q); for (let i = 0; i < 6; i++) { const w = [i, i + 1].map(k => k / 6 * Math.PI * 2), c = (k, u) => [p[0] + Math.cos(k) * u, p[1] + Math.sin(k) * u], A = c(w[0], r), E = c(w[1], r), A1 = c(w[0], r1), E1 = c(w[1], r1); netz('glatt').viereck([[A[0], y0, A[1]], [E[0], y0, E[1]], [E1[0], y1, E1[1]], [A1[0], y1, A1[1]]], f); netz('glatt').viereck([[A1[0], y1, A1[1]], [E1[0], y1, E1[1]], [p[0], y1, p[1]], [p[0], y1, p[1]]], f); } };
    for (const [i, s] of [4.6, 7.4, 10.2, 13].entries()) { saeule(s, 2, 0.04, 0.48, 1.4, '#8b8f90'); saeule(s, 2, 0.24, 1.4, 3.3, '#e8e3d4', 0.05); for (const q of [1.3, 3.4]) { saeule(s + 0.9, q, 0.04, 0.48, 1.2, DUNKEL); saeule(s + 0.9, q, 0.36, 1.2, 1.24, i % 2 ? '#b98e5e' : '#a67c4e'); } } }
  return M;
}

const schneidet = (a, b, c, d, e, f, g, h) => { const k = (p, q, r, s, t, u) => (r - p) * (u - q) - (s - q) * (t - p); return k(a, b, c, d, e, f) * k(a, b, c, d, g, h) < 0 && k(e, f, g, h, a, b) * k(e, f, g, h, c, d) < 0; };
export const MUSEUM = {
  umriss: U,
  // vor addEdges: Wände und Podest als Hindernisse; die beiden Standbilder an den Hausecken sind in Wirklichkeit die Kunst an der Fassade
  start(W, COLL) {
    for (const p of W.props || []) if (p[0] === 'F:statue' && (Math.hypot(p[1] + 294.2, p[2] - 159.5) < 1 || Math.hypot(p[1] + 276.9, p[2] - 88.7) < 1)) p[0] = 'F:-';
    if (!COLL[KACHEL]) return; const r = P => P.flatMap(q => q.map(v => Math.round(v * 100) / 100)), [a, b, t] = PODEST;
    COLL[KACHEL].push(r([W0, E0, E1, E2, ...U.slice(1)]), r([PO(a - 1, -EIN), PO(b + 1, -EIN), PO(b + 1, t + 1), PO(a - 1, t + 1)]));
  },
  // Gehwege aus der Karte, die durch das Gebäude führen, dort unterbrechen
  wege(L) {
    const [a, b, t] = PODEST, P2 = [PO(a - 1, 0), PO(b + 1, 0), PO(b + 1, t + 1), PO(a - 1, t + 1)], zu = (x0, z0, x1, z1) => [U, P2].some(P => innen(P, x0, z0) || innen(P, x1, z1) || P.some((p, i) => { const q = P[(i + 1) % P.length]; return schneidet(x0, z0, x1, z1, ...p, ...q); }));
    return L.flatMap(l => { const aus = []; let s = null, frei = true; for (let i = 1; i + 3 < l.length; i += 2) { if (zu(l[i], l[i + 1], l[i + 2], l[i + 3])) { s = null; frei = false; } else { if (!s) aus.push(s = [l[0], l[i], l[i + 1]]); s.push(l[i + 2], l[i + 3]); } } return frei ? [l] : aus; });
  },
  // nach dem Laden der Kachel: den einzelnen Block über dem Foyer entfernen, neue Netze anhängen
  bau(grp, key) {
    if (key !== KACHEL) return; const nah = ruecken(FOYER, 0.6), drin = innen(nah, -256.7, 100.5) ? nah : FOYER; let weg = 0;
    for (const m of grp.children) { if (m.isInstancedMesh || !m.geometry || !m.geometry.index || !m.geometry.attributes.color) continue; const P = m.geometry.attributes.position.array, I = m.geometry.index.array, neu = [];
      for (let i = 0; i < I.length; i += 3) { const t = [I[i] * 3, I[i + 1] * 3, I[i + 2] * 3]; if (t.some(q => P[q + 1] > 0.6) && t.every(q => P[q] > -270 && P[q] < -243 && P[q + 2] > 80 && P[q + 2] < 121)) { const x = (P[t[0]] + P[t[1]] + P[t[2]]) / 3, z = (P[t[0] + 2] + P[t[1] + 2] + P[t[2] + 2]) / 3; if (innen(U, x, z) || innen(drin, x, z)) { weg++; continue; } } neu.push(I[i], I[i + 1], I[i + 2]); }
      if (neu.length < I.length) m.geometry.setIndex(new THREE.BufferAttribute(new Uint32Array(neu), 1)); }
    const S = stoffe(), M = bauNetze(); for (const k in M) grp.add(M[k].mesh(S[k])); MUSEUM.weg = weg;
  },
};
