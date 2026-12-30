// Feuer- und Rettungswache 1 (York-Ring 25) mit dem Neubau York-Ring 23, nach Fotos, Luftbild und Gebäudehöhen (Nutzer 30.12.).
// Baut beim Laden der Kachel um, die Kachel selbst bleibt unverändert. Maße in Metern: s entlang der Hallenfront nach Osten, d Tiefe nach Norden (d < 0: Vorplatz).
import { Bau, TEX, MASS, lang, auf, bild, glas, raeumen } from './theater.js';
const KEY = 't_9_15', A = [-1198.8, -1322.9], E = [-1111.7, -1326], S = lang(A, E), F = (s, d) => auf(A, E, s, d), h3 = (p, y) => [p[0], y, p[1]];
const GANZ = [[-1226, -1322], [-1201.6, -1322.8], [-1111.7, -1326], [-1112.6, -1350.4], [-1149.1, -1349.1], [-1149.1, -1349.5], [-1168, -1348.9], [-1199.7, -1347.5], [-1199.8, -1352.6], [-1202.6, -1353.1], [-1227, -1352.2]], VORBAU = [F(38.7, -3.2), F(50.7, -3.2), F(50.7, 0.3), F(38.7, 0.3)];
const N = [[-1226, -1322], [-1201.6, -1322.8], [-1202.6, -1353.1], [-1227, -1352.2]], ZWISCHEN = [[-1201.6, -1324.3], [-1198.8, -1324.4], [-1199.8, -1352.6], [-1202.6, -1352.5]];
const HALLE = 5.6, TOR = 4, TRAUFE = 15.1, FIRST = 18.3, HINTEN = 24.6, FRONT = 8.9, T0 = 31, T1 = 38.7, TD = 7.2, D0 = 23.4, D1 = 31.6, BLAU = '#3166c2', WEISS = '#eceeee', KLINKER = '#6c6a69';

// ---------------------------------------------------------------- Bilder
const ziegel = (R, r, x0, y0, b, h) => { R('#85827f', x0, y0, b, h); for (let j = 0; j * 7 < h; j++) for (let i = -1; i * 24 < b; i++) { const x = Math.max(x0, x0 + i * 24 + (j % 2) * 12), e = Math.min(x0 + b, x0 + (i + 1) * 24 + (j % 2) * 12), l = 92 + r() * 34 | 0; if (e > x) R(`rgb(${l},${l - 3},${l - 3})`, x, y0 + j * 7, e - x - 1, 6); } };
const fenster = (R, g, x, y, b, h, zu) => { R('#5d5856', x - 3, y - 3, b + 6, h + 6); R('#f3f4f3', x, y, b, h); const w = (b - 8) / 3; for (let i = 0; i < 3; i++) glas(R, g, x + 4 + i * w, y + 4, w - 4, h - 8, '#8ea5b3', '#384954'); if (zu) { R('#dcdcd8', x, y, b, h * zu); for (let k = 4; k < h * zu; k += 5) R('rgba(90,90,90,.28)', x, y + k, b, 1); } R('#d9dad8', x - 4, y + h, b + 8, 4); };
const tor = (R, g, r, x, nr, blau, offen) => { R(blau ? '#3a70cc' : '#6a7074', x, 0, 160, 160); if (offen) { R('#15181b', x + 8, 6, 144, 154); R('#8f2219', x + 24, 74, 84, 62); R('#c8281c', x + 28, 78, 76, 50); R('#26313a', x + 34, 82, 62, 18); R('#e8e6e0', x + 28, 112, 76, 5); R('#0d0f10', x + 34, 128, 18, 14); R('#0d0f10', x + 82, 128, 18, 14); for (let j = 0; j < 5; j++) R('#5d86c8', x + 118, 10 + j * 30, 26, 27); return; }
  const v = g.createLinearGradient(0, 0, 0, 160); v.addColorStop(0, '#5b7078'); v.addColorStop(0.5, '#3a474d'); v.addColorStop(1, '#566067'); R(v, x + 8, 6, 144, 150); if (r() < 0.75) { const q = 20 + r() * 50; const k = g.createRadialGradient(x + q + 24, 110, 4, x + q + 24, 110, 44); k.addColorStop(0, 'rgba(188,58,42,.8)'); k.addColorStop(0.55, 'rgba(170,56,44,.5)'); k.addColorStop(1, 'rgba(150,60,50,0)'); R(k, x + 8, 66, 144, 90); }
  for (let i = 0; i <= 4; i++) R(blau ? '#4078d2' : '#7a8084', x + 6 + i * 36, 6, i % 2 ? 4 : 6, 154); for (let j = 0; j <= 5; j++) R(blau ? '#4078d2' : '#7a8084', x + 8, 4 + j * 30, 144, 4); R(blau ? '#2b5cb2' : '#4d5357', x, 0, 8, 160); R(blau ? '#2b5cb2' : '#4d5357', x + 152, 0, 8, 160);
  g.fillStyle = '#fff'; g.font = 'bold 21px "Barlow", sans-serif'; g.fillText(nr, x + 14, 27); };
Object.assign(MASS, { fKlinker: [2.6, 2.6], fPlatte: [6, 3.9], fSilber: [6, 3], fPflaster: [4, 4] });
Object.assign(TEX, {
  fKlinker: () => bild(256, 256, (R, g, r) => ziegel(R, r, 0, 0, 256, 256)),
  fAchse: () => bild(1024, 256, (R, g, r) => { for (const i of [0, 1, 2, 3]) { const x = i * 256; if (i < 2) ziegel(R, r, x, 0, 256, 256); else R('#f1f2f1', x, 0, 256, 256); fenster(R, g, x + 70, 58, 116, 128, i % 2 ? 0.75 : 0); } }),   // je Achse 4,5 m breit, 3 m hoch
  fTore: () => bild(2048, 160, (R, g, r) => { for (let i = 0; i < 8; i++) tor(R, g, r, i * 160, String([11, 12, 13, 14, 15, 16, 17, 18][i]), true, !i); }),
  fTore2: () => bild(2048, 160, (R, g, r) => { for (let i = 0; i < 5; i++) { tor(R, g, r, i * 160, ['06', '07', '08', '09', '10'][i], true); tor(R, g, r, 800 + i * 160, '0' + (i + 1), false); } }),
  fBogen: () => bild(256, 100, (R, g, r) => { ziegel(R, r, 0, 0, 256, 100); g.strokeStyle = '#2c57a8'; g.lineWidth = 6; g.beginPath(); g.moveTo(10, 94); g.quadraticCurveTo(24, 38, 128, 32); g.quadraticCurveTo(232, 38, 246, 94); g.stroke(); R('#4f4a48', 0, 96, 256, 4); }),
  fPlatte: () => bild(512, 256, (R, g, r) => { for (let j = 0; j < 9; j++) { let x = -r() * 60; while (x < 512) { const b = 46 + r() * 60, l = 176 + r() * 46 | 0; R(`rgb(${l},${l + 1},${l - 6})`, x, j * 29, b, 29); R('rgba(90,94,90,.55)', x, j * 29, 1.5, 29); x += b; } R('rgba(90,94,90,.55)', 0, j * 29, 512, 1.5); } }),
  fSilber: () => bild(256, 256, (R, g, r) => { for (let j = 0; j < 12; j++) { const l = 196 + r() * 14 | 0; R(`rgb(${l},${l + 3},${l + 5})`, 0, j * 21.4, 256, 22); R('rgba(80,88,92,.6)', 0, j * 21.4, 256, 2); R('rgba(80,88,92,.4)', (j * 97) % 256, j * 21.4, 1.5, 21); } }),
  fBand: () => bild(512, 128, (R, g) => { R('#3f464a', 0, 0, 512, 128); for (let i = 0; i < 6; i++) glas(R, g, i * 85.3 + 4, 6, 77, 116, '#7f959f', '#2c3a42'); }),
  fEingang: () => bild(512, 384, (R, g) => { R('#eef0ef', 0, 0, 512, 384); for (let i = 0; i < 9; i++) glas(R, g, 14 + i * 54, 44, 49, 128, '#5a6970', '#232b30'); for (let i = 3; i < 9; i++) glas(R, g, 14 + i * 54, 232, 49, 104, '#5a6970', '#1f272b'); R('#2b3135', 20, 226, 140, 158); for (const x of [28, 94]) glas(R, g, x, 234, 58, 150, '#7b8d95', '#313c42'); }),
  fName: () => bild(1024, 96, (R, g) => { g.clearRect(0, 0, 1024, 96); g.fillStyle = g.strokeStyle = '#8cc0ff'; g.lineWidth = 9; g.font = '900 88px "Barlow", "Arial Black", sans-serif'; g.textBaseline = 'middle'; g.textAlign = 'center'; g.fillText('FEUERWACHE 1', 512, 52, 990); g.strokeText('FEUERWACHE 1', 512, 52, 990); }),
  fRund: () => bild(256, 128, (R, g) => { g.clearRect(0, 0, 256, 128); for (const x of [64, 192]) { g.fillStyle = '#767c80'; for (let i = 0; i < 26; i++) { const w = i / 26 * 2 * Math.PI; if (Math.sin(w) < -0.75) continue; g.beginPath(); g.ellipse(x + Math.cos(w) * 52, 64 + Math.sin(w) * 52, 9, 5, w + 0.9, 0, 7); g.fill(); } g.fillStyle = x < 128 ? '#f4f5f4' : '#dfe8f2'; g.beginPath(); g.arc(x, 64, 45, 0, 7); g.fill(); g.fillStyle = x < 128 ? '#26323a' : '#3d74c0'; g.beginPath(); g.arc(x, 64, x < 128 ? 39 : 36, 0, 7); g.fill(); if (x < 128) { R('#e9ecec', x + 2, 26, 7, 76); R('#5d737f', x + 9, 32, 14, 64); } else { R('#eef2f6', x - 4, 36, 8, 56); R('#eef2f6', x - 24, 58, 48, 8); } } }),
  fZaun: () => bild(256, 128, (R, g) => { g.clearRect(0, 0, 256, 128); R('#3a70cc', 0, 0, 256, 9); R('#3a70cc', 0, 112, 256, 16); for (let i = 0; i < 20; i++) R('#3a70cc', i * 12.8, 0, i % 10 ? 5 : 11, 128); }),
  fPflaster: () => bild(256, 256, (R, g, r) => { R('#96918a', 0, 0, 256, 256); for (let j = 0; j < 20; j++) for (let i = -1; i < 11; i++) { const l = 156 + r() * 22 | 0; R(`rgb(${l + 3},${l - 2},${l - 11})`, i * 25.6 + (j % 2) * 12.8, j * 12.8, 24, 11.6); } }),
});

// ---------------------------------------------------------------- Altbau: Hallen, Wohngeschosse, Turm, Vorbau
function wache() {
  const B = new Bau(), V = (k, a, b, y0, y1, f, u) => B.viereck(k, h3(a, y0), h3(b, y0), h3(b, y1), h3(a, y1), f, u), wand = (k, a, b, y0, y1, f, n) => B.wand(k, a, b, y0, y1, f, n), flach = (P, y, f) => B.flaeche(P, y, f), dreh = (s0, s1, d0, d1) => [F(s0, d0), F(s1, d0), F(s1, d1), F(s0, d1)];
  // Hallen: Tore mit blauen Rahmen, darüber Klinkerband mit blauen Bögen, flaches helles Blechdach
  for (const [a, b, n, tex, o] of [[0, D0, 5, 'fTore2', 0], [50.6, S, 8, 'fTore', 0]]) { const w = (b - a) / n; for (let i = 0; i < n; i++) { const s = a + i * w; V(tex, F(s, 0.12), F(s + w, 0.12), 0, TOR, '#fff', [(o + i) * 160 / 2048, 0, (o + i + 1) * 160 / 2048, 1]); V('fBogen', F(s, 0), F(s + w, 0), TOR, HALLE, '#fff'); }
    for (let i = 0; i <= n; i++) B.kasten(F(a + i * w - 0.13, 0.04), F(a + i * w + 0.13, 0.04), 0.24, 0, TOR, BLAU);
    for (let i = 1; i < n; i += 3) { const s = a + i * w; B.kasten(F(s - 0.06, -0.12), F(s + 0.06, -0.12), 0.12, 0, HALLE + 0.1, '#7d8286'); B.kasten(F(s - 0.2, -0.3), F(s + 0.2, -0.3), 0.3, HALLE - 0.05, HALLE + 0.25, '#3d4144'); } B.flaeche(dreh(a, b, 0, 0.14), TOR, '#4a4644'); }
  wand('fKlinker', F(D0, 0), F(D1 + 1, 0), TOR + 0.1, HALLE, '#fff'); V('fName', F(24, -0.06), F(31.8, -0.06), 4.5, 5.25, '#fff');
  const dachrand = (a, b, d) => B.kasten(F(a, d), F(b, d), 0.35, HALLE - 0.02, HALLE + 0.16, '#55585a'); flach(dreh(0, D1 + 1, 0, FRONT), HALLE + 0.05, '#c3c3bd'); flach(dreh(50.5, S, 0, FRONT), HALLE + 0.05, '#c3c3bd'); dachrand(0, D1 + 1, 0); dachrand(50.6, S, 0);
  for (let s = 3; s < S; s += 3) if (s < D1 || s > 51) B.kasten(F(s, 0.3), F(s, FRONT - 0.1), 0.06, HALLE + 0.05, HALLE + 0.1, '#a9aaa5');
  // Durchfahrt zum Hof: Pfeiler, Decke, aufgeschobenes blaues Tor
  B.kasten(F(D1 + 0.5, 0), F(D1 + 0.5, 4.3), 1, 0, HALLE, KLINKER); wand('fKlinker', F(D1, -0.02), F(D1 + 1, -0.02), 0, TOR + 0.1); wand('fKlinker', F(D1 + 1.02, 0), F(D1 + 1.02, 4.2), 0, HALLE); wand('fKlinker', F(D1 - 0.02, 0), F(D1 - 0.02, HINTEN), 0, TOR + 0.1); wand('fKlinker', F(D0, 0), F(D0, HINTEN), 0, TOR + 0.1);
  flach(dreh(D0, D1, 0, HINTEN), TOR + 0.1, '#8d8b87'); for (const d of [5, 11, 17, 22]) B.kasten(F(26, d), F(29, d), 0.18, TOR, TOR + 0.08, '#f4f2e4');
  V('fZaun', F(D0 + 0.1, -0.25), F(27.1, -0.25), 0.12, 2.35, '#fff', [0, 0, 1, 1]); V('fZaun', F(D0 + 0.1, 0.1), F(27.1, 0.1), 0.12, 2.35, '#fff', [0, 0, 1, 1]); B.kasten(F(27, -0.08), F(27.25, -0.08), 0.5, 0, 2.6, BLAU); B.kasten(F(D1 - 0.3, -0.08), F(D1 - 0.05, -0.08), 0.35, 0, 2.6, BLAU);
  // Eingang zwischen Durchfahrt und Vorbau
  V('fEingang', F(D1 + 1, 4.25), F(38.9, 4.25), 0.02, HALLE - 0.5, '#fff'); V('glatt', F(D1 + 1, 4.2), F(38.9, 4.2), HALLE - 0.5, HALLE + 0.1, '#dfe1e0'); flach(dreh(D1 + 1, 38.9, 4.2, TD), HALLE + 0.08, '#b9b9b3');
  // Wohngeschosse: zwei Reihen in dunklem Klinker, oben weiß verputzt
  const mitten = [[0, T0, 2.9, 4.48, 7], [T1, S, 42.8, 4.65, 10]], ZU = [1, 0, 0, 1, 1, 0, 0, 1, 0, 0, 0, 1, 0, 0, 1, 0, 1];
  const reihe = (d, a, b, m0, w, n, unten, vorn) => { const Y = [[HALLE, 9, 0], [9, 12.1, 0], [12.1, TRAUFE, 2]]; if (unten) Y.unshift([2.6, HALLE, 0]);
    Y.forEach(([y0, y1, o], j) => { for (let i = 0; i < n; i++) { const c = m0 + i * w, l = Math.max(a, c - w / 2), r = Math.min(b, c + w / 2), k = o + (ZU[(i * 3 + j * 5 + (vorn ? 0 : 7)) % 17]); if (unten && vorn === 0 && y0 < HALLE && r > D0 && l < D1) { if (l < D0) wand('fKlinker', F(l, d), F(D0, d), y0, y1); if (r > D1) wand('fKlinker', F(D1, d), F(r, d), y0, y1); continue; } V('fAchse', F(l, d), F(r, d), y0, y1, '#fff', [(k + 0.5 + (l - c) / w) / 4 + 0.004, 0, (k + 0.5 + (r - c) / w) / 4 - 0.004, 1]); }
      const fl = (x, y) => { if (y - x > 0.02) o ? V('glatt', F(x, d), F(y, d), y0, y1, WEISS) : wand('fKlinker', F(x, d), F(y, d), y0, y1); }; fl(a, m0 - w / 2); fl(m0 + (n - 0.5) * w, b); }); };
  for (const [a, b, m0, w, n] of mitten) { reihe(FRONT, a, b, m0, w, n, false, 1); for (let i = 2.5; i < n; i += 4) B.kasten(F(m0 + i * w - 0.05, FRONT - 0.07), F(m0 + i * w + 0.05, FRONT - 0.07), 0.1, HALLE, TRAUFE, '#6f7376'); }
  reihe(HINTEN, 0, S, 2.6, 4.55, 19, true, 0); wand('fKlinker', F(0, HINTEN), F(D0, HINTEN), 0, 2.6); wand('fKlinker', F(D1, HINTEN), F(S, HINTEN), 0, 2.6); wand('fKlinker', F(D0, HINTEN), F(D1, HINTEN), TOR + 0.1, HALLE);
  for (const s of [0, S]) { wand('fKlinker', F(s, 0), F(s, FRONT), 0, HALLE); wand('fKlinker', F(s, FRONT), F(s, HINTEN), 0, 12.1); V('glatt', F(s, FRONT), F(s, HINTEN), 12.1, TRAUFE, WEISS); }
  // Walmdach mit Solarfeldern
  const y0 = TRAUFE + 0.15, u = 0.5, m = (FRONT + HINTEN) / 2, R = '#9c5a45', e = [F(-u, FRONT - u), F(S + u, FRONT - u), F(S + u, HINTEN + u), F(-u, HINTEN + u)], r0 = h3(F(5, m), FIRST), r1 = h3(F(S - 5, m), FIRST), H = p => h3(p, y0);
  flach(e, TRAUFE - 0.02, '#d9dbda'); e.forEach((p, i) => V('glatt', p, e[(i + 1) % 4], TRAUFE - 0.02, y0, '#4a4442')); B.viereck('glatt', H(e[0]), H(e[1]), r1, r0, R); B.viereck('glatt', H(e[2]), H(e[3]), r0, r1, R); B.viereck('glatt', H(e[1]), H(e[2]), r1, r1, R); B.viereck('glatt', H(e[3]), H(e[0]), r0, r0, R);
  const auf0 = (s, t) => { const p = F(s, FRONT - u + t * (m - FRONT + u)); return [p[0], y0 + t * (FIRST - y0) + 0.08, p[1]]; }; for (const [a, b] of [[5.5, 27.5], [44, 82]]) B.viereck('glatt', auf0(a, 0.12), auf0(b, 0.12), auf0(b, 0.9), auf0(a, 0.9), '#3c4a5c');
  for (const s of [16, 53, 58, 70]) B.kasten(F(s, m + 1), F(s + 1, m + 1), 0.8, FIRST - 1, FIRST + 0.7, '#8a5a4a');
  // weißer Turm mit runden Fenstern und flachem Giebel
  const O = 18.9, G = 19.9, mt = (T0 + T1) / 2; V('glatt', F(T0, TD), F(T1, TD), HALLE - 0.6, O, WEISS); for (const s of [T0, T1]) V('glatt', F(s, TD), F(s, HINTEN + 0.4), HALLE - 0.6, O, WEISS); V('glatt', F(T0, HINTEN + 0.4), F(T1, HINTEN + 0.4), HALLE, O, WEISS);
  V('glatt', F(mt - 2.6, TD), F(mt + 2.6, TD), O, O + 0.45, WEISS); B.viereck('glatt', h3(F(mt - 2.6, TD), O + 0.45), h3(F(mt + 2.6, TD), O + 0.45), h3(F(mt, TD), G + 0.25), h3(F(mt, TD), G + 0.25), '#868c90');
  for (const s of [T0 - 0.15, T1 + 0.15]) B.viereck('glatt', h3(F(s, TD + 0.25), O), h3(F(s, HINTEN + 0.6), O), h3(F(mt, HINTEN + 0.6), G), h3(F(mt, TD + 0.25), G), R); B.viereck('glatt', h3(F(T0, HINTEN + 0.4), O), h3(F(T1, HINTEN + 0.4), O), h3(F(mt, HINTEN + 0.4), G), h3(F(mt, HINTEN + 0.4), G), WEISS);
  for (const [y, k] of [[17.1, 0], [13.9, 0], [10.6, 1]]) V('fRund', F(mt - 0.95, TD - 0.05), F(mt + 0.95, TD - 0.05), y - 0.95, y + 0.95, '#fff', [k / 2, 0, (k + 1) / 2, 1]);
  for (const s of [T0 - 0.04, T1 + 0.04]) for (const y of [6.8, 9.8, 12.9]) V('fAchse', F(s, TD + 0.35), F(s, TD + 1.45), y, y + 1.4, '#fff', [0.5 + 0.075, 0.3, 0.5 + 0.175, 0.76]); for (const p of [-0.3, 0.3]) B.kasten(F(mt + p - 0.03, TD + 3), F(mt + p + 0.03, TD + 3), 0.06, G - 0.2, G + 2.8, '#8b9094');
  // auskragender Vorbau mit hellen Steinplatten über dunklem Klinkersockel
  const v0 = 38.8, v1 = 50.5, vd = -3, U = 2.75, K = 6.6, q0 = 3.55, q1 = 5.4; const steif = (a, b, y0, y1) => wand('fPlatte', a, b, y0, y1);
  steif(F(v0, vd), F(v1, vd), U, q0); steif(F(v0, vd), F(v1, vd), q1, K); steif(F(v0 + 2.9, vd), F(v1 - 2.8, vd), q0, q1); for (const [s, t] of [[v0, v0 + 2.9], [v1 - 2.8, v1]]) { V('fBand', F(s + 0.08, vd + 0.12), F(t - 0.08, vd + 0.12), q0, q1, '#9fd0bd', [0, 0, 1 / 3, 1]); for (const x of [s + 0.08, (s * 2 + t) / 3, t - 0.08]) B.kasten(F(x - 0.06, vd + 0.06), F(x + 0.06, vd + 0.06), 0.12, q0, q1, '#e9ebea'); }
  for (const s of [v0, v1]) { steif(F(s, vd), F(s, FRONT), U, q0); steif(F(s, vd), F(s, FRONT), q1, K); steif(F(s, 0.2), F(s, FRONT), q0, q1); V('fBand', F(s, vd + 0.1), F(s, 0.2), q0, q1, '#9fd0bd', [0, 0, 1 / 3, 1]); }
  flach(dreh(v0, v1, vd, FRONT), U, '#5a5755'); flach(dreh(v0, v1, vd, FRONT), K - 0.15, '#a19d8c'); [[v0, vd, v1, vd], [v0, vd, v0, FRONT], [v1, vd, v1, FRONT]].forEach(([a, b, c, d]) => B.kasten(F(a, b), F(c, d), 0.3, K - 0.05, K + 0.08, '#c9cbc8'));
  wand('fKlinker', F(v0 + 0.3, vd + 0.5), F(v1 - 1.7, vd + 0.5), 0, U); wand('fKlinker', F(v1 - 1.7, vd + 0.5), F(v1 - 0.1, 0.2), 0, U); wand('fKlinker', F(v0 + 0.3, vd + 0.5), F(v0 + 0.3, 4.3), 0, U);
  for (const [s, bunt] of KUEBEL) { B.kasten(F(s - 0.75, KD), F(s + 0.75, KD), 0.9, 0.12, 0.75, '#b3aea4'); if (bunt) for (let i = 0; i < 7; i++) { const x = s - 0.55 + i * 0.18; B.kasten(F(x, KD - 0.25), F(x + 0.16, KD + 0.25), 0.25, 0.75, 0.98 + (i * 7 % 3) * 0.09, ['#4f7a34', '#e2b32c', '#5d8a3c', '#d9542b'][i % 4]); } }
  { const Q = dreh(-25, S, -11.5, 0.1), k = p => h3(p, 0.125); B.viereck('fPflaster', k(Q[0]), k(Q[1]), k(Q[2]), k(Q[3]), '#fff', [0, 0, 28, 2.9]); for (let i = 0; i < 8; i++) { const x = 40 + i * 1.25; B.viereck('glatt', h3(F(x, -4.9), 0.14), h3(F(x + 0.14, -4.9), 0.14), h3(F(x + 0.84, -3.3), 0.14), h3(F(x + 0.7, -3.3), 0.14), '#e4e4e0'); } }   // gepflasterter Vorplatz, Sperrfläche vor dem Vorbau
  return B;
}
const KUEBEL = [[39.2, 0], [44.6, 1], [49.4, 0]], KD = -4.4;

// ---------------------------------------------------------------- Neubau York-Ring 23: silberne Platten, Fensterbänder, Loggia, graue Tore 01 bis 05
function neubau(B) {
  const [a, b, c, d] = N, l = lang(a, b), H = 16.6, P = (s, t = 0) => auf(a, b, s, t), V = (k, s0, s1, y0, y1, f, u, t = -0.05) => B.viereck(k, h3(P(s0, t), y0), h3(P(s1, t), y0), h3(P(s1, t), y1), h3(P(s0, t), y1), f, u);
  N.forEach((p, i) => B.wand('fSilber', p, N[(i + 1) % 4], 0, H)); B.dach(N, H - 0.1, '#7b8178', '#e6e8e8', 0.35);
  for (let i = 0; i < 5; i++) V('fTore2', 0.8 + i * 3.9, 4.7 + i * 3.9, 0, 4.5, '#fff', [(800 + i * 160) / 2048, 0, (960 + i * 160) / 2048, 1]);
  V('fBand', 1.2, 13.4, 6.5, 8.4, '#fff', [0, 0, 2, 1]); V('fBand', 1.2, 21.5, 9.9, 11.6, '#fff', [0, 0, 3, 1]); V('fBand', 1.2, 21.5, 13.3, 15.1, '#c3c8cc', [0, 0, 3, 1]);
  V('glatt', 15.6, 23.6, 5.7, 9.3, '#4a5053', undefined, -0.08); V('fBand', 16.2, 23, 6.2, 8.8, '#5f6669', [0, 0, 1, 1], -0.12); for (const y of [6.6, 6.95, 7.3]) B.kasten(P(16.2, -0.25), P(23, -0.25), 0.05, y, y + 0.05, '#c9cdcf'); for (const s of [15.7, 23.5]) B.kasten(P(s - 0.15, -0.2), P(s + 0.15, -0.2), 0.35, 5.7, 9.3, '#5a6164'); for (const y of [5.6, 9.2]) B.kasten(P(15.6, -0.2), P(23.6, -0.2), 0.35, y, y + 0.25, '#5a6164');
  for (const [p, q, n] of [[b, c, 4], [d, a, 5], [c, d, 4]]) for (const y of [6.5, 9.9, 13.3]) { const m = lang(p, q), t = q === a || p === c ? -0.05 : -0.05; for (let i = 0; i < n; i++) { const s = m * (i + 0.5) / n; if (p === b && s < 9) continue; const x = auf(p, q, s - 1.6, t), z = auf(p, q, s + 1.6, t); B.viereck('fBand', h3(x, y), h3(z, y), h3(z, y + 1.6), h3(x, y + 1.6), '#fff', [0, 0, 0.5, 1]); } }
  // schmaler Zwischenbau mit Fenstern übereinander
  const [z0, z1, z2, z3] = ZWISCHEN, v0 = auf(z0, z3, 8), v1 = auf(z1, z2, 8); B.wand('glatt', v0, v1, 0, 14.6, '#dcdedd'); B.wand('fKlinker', z0, z1, 0, 3.4); B.flaeche([z0, z1, v1, v0], 3.4, '#8d8f8c'); for (const y of [4.6, 7.8, 11]) { const x = auf(v0, v1, 0.3, -0.05), w = auf(v0, v1, lang(v0, v1) - 0.2, -0.05); B.viereck('fBand', h3(x, y), h3(w, y), h3(w, y + 1.9), h3(x, y + 1.9), '#fff', [0, 0, 1 / 3, 1]); }
  B.flaeche([v0, v1, z2, z3], 14.6, '#8d8f8c'); B.wand('glatt', z2, z3, 0, 14.6, '#dcdedd'); B.wand('glatt', v1, z2, 0, 14.6, '#dcdedd'); B.wand('glatt', v0, z3, 0, 14.6, '#dcdedd');
}

export const FEUERWACHE = {
  start(COLL) { const C = COLL[KEY]; if (!C) return; const i = C.findIndex(q => q.length === 4 && Math.hypot((q[0] + q[2]) / 2 + 1170.9, (q[1] + q[3]) / 2 + 1323.95) < 0.6); if (i >= 0) C.splice(i, 1);   // Hoftor steht offen
    C.push([...F(D0, -0.1), ...F(27.2, -0.1)], [F(38.9, 0.4), F(38.9, -3), F(48.8, -3), F(50.4, 0.4)].flat()); for (const [s] of KUEBEL) C.push([F(s - 0.75, KD - 0.45), F(s + 0.75, KD - 0.45), F(s + 0.75, KD + 0.45), F(s - 0.75, KD + 0.45)].flat()); },
  bau(grp, key) { if (key !== KEY) return; raeumen(grp, [[GANZ, 1.1], [VORBAU, 0.6]]); const B = wache(); neubau(B); grp.add(B.gruppe('feuerwache', { fName: 0.4, fRund: 0.5, fZaun: 0.4 })); },
};
