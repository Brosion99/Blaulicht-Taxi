// Fassaden markanter Häuser nach Referenzfotos (Nutzer 29.12.): eine Haut aus Wandfläche, Fenstern, Gesimsen und Giebeln dicht vor den Wänden der Kachel.
// Daten in ms/fassaden/<Kachel>.json, erzeugt von patches/fassaden/bau.py aus haeuser.py (dort steht je Haus eine Zeile). Maße in Metern, Koordinaten der Wand: s entlang, y hoch, d nach außen.
import * as THREE from 'three';
let D = new Set(), ORDNER = '', STOFF = null;
// Eigenständig (greift auf nichts außerhalb zu): leistung.js lässt denselben Text auch im Hintergrundprozess laufen
export function farbrechner() {
// Farbton so wählen, dass er nach Licht und Tonemapping ungefähr so aussieht wie angegeben (ACES macht Ziegelrot sonst dunkel und grell)
const M1 = [[0.59719, 0.35458, 0.04823], [0.076, 0.90834, 0.01566], [0.0284, 0.13383, 0.83777]], M2 = [[1.60475, -0.53108, -0.07367], [-0.10208, 1.10813, -0.00605], [-0.00327, -0.07276, 1.07602]];
const mal = (M, v) => M.map(r => r[0] * v[0] + r[1] * v[1] + r[2] * v[2]), lin = c => c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
const LICHT = [0.54, 0.51, 0.44].map(c => c * 1.15 / 0.6);   // Mittel aus Sonnen- und Schattenseite im Spiel, samt warmem Sonnenton
const aces = v => mal(M2, mal(M1, v.map((c, i) => c * LICHT[i])).map(c => (c * (c + 0.0245786) - 0.000090537) / (c * (0.983729 * c + 0.432951) + 0.238081)));
const SPEICHER = new Map();
function wandfarbe(r, g, b) {   // Bytes hinein, lineare Vertexfarbe heraus
  const k = r << 16 | g << 8 | b; let v = SPEICHER.get(k); if (v) return v;
  let z = [r, g, b].map(c => lin(c / 255));
  for (let n = 0; n < 14; n++) {   // zu hell für dieses Licht: insgesamt dunkler zielen, damit der Farbton bleibt
    v = z.map(c => c * 0.8); for (let i = 0; i < 20; i++) { const a = aces(v); v = v.map((c, j) => Math.max(0.004, Math.min(4, c * Math.max(0.5, Math.min(2, (z[j] + 0.002) / (Math.max(a[j], 0) + 0.002))) ** 0.7))); }
    if (Math.max(...v) <= 1) break; z = z.map(c => c * 0.94);
  }
  v = v.map(c => Math.min(1, c));
  SPEICHER.set(k, v); return v;
}
// Wandnetze der Kacheln: Bytes in Vertexfarben, die wie gemeint aussehen. Boden, Dächer und Kleinteile (0, 2, 3, 4, 8, 16) bleiben, wie sie sind
const WANDNETZ = new Set([1, 5, 6, 7, 9, 10, 11, 12, 13, 14, 15, 17, 18, 19, 20]);
function wandfarben(mat, col) {
  if (!WANDNETZ.has(mat)) return null; const o = new Float32Array(col.length); let l = -1, f;
  for (let k = 0; k < col.length; k += 3) { const h = col[k] << 16 | col[k + 1] << 8 | col[k + 2]; if (h !== l) { f = wandfarbe(col[k], col[k + 1], col[k + 2]); l = h; } o[k] = f[0]; o[k + 1] = f[1]; o[k + 2] = f[2]; }
  return o;
}
return { wandfarbe, wandfarben };
}
export const { wandfarbe, wandfarben } = farbrechner();
const hex = h => { const n = parseInt(h, 16); return wandfarbe(n >> 16, n >> 8 & 255, n & 255); };

// Fassade gewöhnlicher Häuser (Achse 3,2 m x 3 m) mit weißen Fensterrahmen in eigener Farbe, Zeile 0 = Unterkante; ladenBild: Schaufensterachse 4 m x 4 m
export const wandBild = (maskTex, ziegel) => maskTex(256, 256, P => {
  if (ziegel) for (let y = 0; y < 256; y += 6) for (let x = -((y / 6) % 2) * 10; x < 256; x += 20) { P.W(Math.max(0, x), y, x + 20, y + 6, 206); P.W(Math.max(0, x), y, x + 18, y + 5, 222 + P.rnd() * 33 | 0); }
  else for (let i = 0; i < 700; i++) { const x = P.rnd() * 250 | 0, y = P.rnd() * 252 | 0, l = 243 + P.rnd() * 12 | 0; P.W(x, y, x + 6, y + 3, l); }
  const a = 70, b = 186, u = 62, o = 200;
  P.O(a - 6, u - 9, b + 6, u, 186, 180, 168); P.W(a - 6, u - 12, b + 6, u - 9, 178);       // Fensterbank mit Schatten
  if (ziegel) for (let x = a - 8; x < b + 8; x += 8) P.W(x, o, x + 7, o + 18, 206 + P.rnd() * 26 | 0); else P.W(a - 6, o, b + 6, o + 6, 236);   // Sturz
  P.O(a, u, b, o, 238, 237, 231);                                                            // Rahmen
  for (const [x0, x1] of [[a + 8, 124], [132, b - 8]]) for (let y = u + 8; y < o - 8; y++) { const h = (y - u) / (o - u), v = 0.62 + h * 0.55; P.O(x0, y, x1, y + 1, 88 * v | 0, 104 * v | 0, 116 * v | 0); }
  P.O(a, o - 5, b, o, 150, 148, 142); P.O(a + 8, o - 14, b - 8, o - 8, 58, 66, 74);           // Schatten des Sturzes
});
// Büro, Schule, Klinik (Kachel 6 m x Geschoss): vier Fenster mit hellen Rahmen und schmalen Wandpfeilern statt durchgehendem Glasband
export const bueroBild = maskTex => maskTex(256, 128, P => {
  P.W(0, 0, 256, 128, 246); P.W(0, 36, 256, 38, 205);
  for (let k = 0; k < 4; k++) {
    const x = k * 64 + 7; P.O(x, 38, x + 50, 104, 226, 226, 221);
    for (const [a, b] of [[4, 23], [27, 46]]) for (let y = 42; y < 98; y++) { const v = 0.62 + (y - 38) / 66 * 0.5; P.O(x + a, y, x + b, y + 1, 92 * v | 0, 107 * v | 0, 118 * v | 0); }
    P.O(x, 100, x + 50, 104, 140, 140, 136);
  }
});
export const ladenBild = maskTex => maskTex(256, 256, P => {
  P.O(16, 12, 240, 180, 58, 62, 66);
  for (const [x0, x1] of [[22, 124], [132, 234]]) for (let y = 18; y < 174; y++) { const v = 0.55 + y / 174 * 0.5; P.O(x0, y, x1, y + 1, 92 * v | 0, 102 * v | 0, 108 * v | 0); }
  for (const [x, w, h, q] of [[30, 34, 26, 92], [72, 12, 62, 104], [92, 12, 56, 84], [142, 12, 60, 98], [166, 48, 22, 88]]) P.O(x, 20, x + w, 20 + h, q, q * 0.96 | 0, q * 0.9 | 0);   // Auslage
  P.O(22, 150, 234, 174, 128, 122, 104);                                                     // Licht im Laden
  P.O(8, 196, 248, 236, 58, 63, 69); P.W(8, 192, 248, 196, 205);                              // Schildband
});

// ------------------------------------------------------------ Bilder
const zufall = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
function leinwand(w, h, mal) { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); mal((f, x, y, b, k) => { g.fillStyle = f; g.fillRect(x, y, b, k); }, g, zufall(w + h * 3)); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }
const kachel = (w, h, m) => { const t = leinwand(w, h, m); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; };
const G = v => `rgb(${v | 0},${v | 0},${v | 0})`;
const WAND = {   // jede Kachel 2 m x 2 m, grau, die Farbe kommt aus der Wand
  z: () => kachel(256, 256, (R, g, r) => { R('#d3cfca', 0, 0, 256, 256); for (let y = 0; y < 26; y++) for (let x = -(y % 2) * 16; x < 256; x += 32) R(G(222 + r() * 33), x + 1, y * 256 / 26 + 1, 30, 256 / 26 - 2); }),
  p: () => kachel(128, 128, (R, g, r) => { R('#fbfbfb', 0, 0, 128, 128); for (let i = 0; i < 260; i++) R(`rgba(0,0,0,${0.02 + r() * 0.025})`, r() * 128, r() * 128, 3 + r() * 9, 2 + r() * 3); }),
  s: () => kachel(256, 256, (R, g, r) => { R('#c9c4ba', 0, 0, 256, 256); for (let y = 0; y < 6; y++) for (let x = -(y % 2) * 32; x < 256; x += 64 + (y % 3) * 0) R(G(226 + r() * 29), x + 1, y * 256 / 6 + 1, 62, 256 / 6 - 2); }),
  b: () => kachel(256, 256, (R, g, r) => { R('#bdb7ab', 0, 0, 256, 256); let y = 0; while (y < 256) { const h = Math.min(256 - y, 14 + r() * 14 | 0); let x = 0; while (x < 256) { const w = Math.min(256 - x, 22 + r() * 40 | 0); R(G(200 + r() * 55), x + 1, y + 1, w - 2, h - 2); x += w; } y += h; } }),   // Bruchstein
  h: () => kachel(256, 256, (R, g, r) => { for (let i = 0; i < 16; i++) { R(G(228 + r() * 27), i * 16, 0, 15, 256); R('#8d8d8d', i * 16 + 15, 0, 1, 256); } }),   // senkrechte Lamellen
};
// Fensterbilder: 8 x 4 Felder zu 256 Punkten, unten im Bild = unten am Haus
const N = 256;
function glas(R, g, x, y, w, h, hell = 0) { const v = g.createLinearGradient(0, y, 0, y + h); const c = hell ? ['#a9bcc7', '#7d919c', '#5b6c76'] : ['#7f95a3', '#4f626d', '#35444d']; v.addColorStop(0, c[0]); v.addColorStop(0.5, c[1]); v.addColorStop(1, c[2]); R(v, x, y, w, h); g.fillStyle = 'rgba(255,255,255,.10)'; g.beginPath(); g.moveTo(x, y + h * 0.55); g.lineTo(x + w * 0.6, y); g.lineTo(x + w, y); g.lineTo(x, y + h); g.fill(); }
function sprossen(R, f, x, y, w, h, nx, ny, d) { for (let i = 1; i < nx; i++) R(f, x + w * i / nx - d / 2, y, d, h); for (let j = 1; j < ny; j++) R(f, x, y + h * j / ny - d / 2, w, d); }
const bogen = (g, x, y, w, h, r) => { g.beginPath(); g.moveTo(x, y + h); g.lineTo(x, y + r); g.ellipse(x + w / 2, y + r, w / 2, r, 0, Math.PI, 2 * Math.PI); g.lineTo(x + w, y + h); g.closePath(); };
const spitz = (g, x, y, w, h) => { const r = w; g.beginPath(); g.moveTo(x, y + h); g.lineTo(x, y + w * 0.87); g.arc(x + r, y + w * 0.87, r, Math.PI, Math.PI * 4 / 3); g.arc(x, y + w * 0.87, r, -Math.PI / 3, 0); g.lineTo(x + w, y + h); g.closePath(); };
const W_ = '#f1f1ec', BILD = [
  (R, g) => { R(W_, 0, 0, N, N); for (const x of [18, 134]) { glas(R, g, x, 14, 104, 78); glas(R, g, x, 106, 104, 136); sprossen(R, W_, x, 14, 104, 78, 2, 1, 7); sprossen(R, W_, x, 106, 104, 136, 2, 3, 7); } },                 // 0 Sprossenfenster weiß
  (R, g) => { R(W_, 0, 0, N, N); for (const x of [16, 134]) glas(R, g, x, 16, 106, 224); R(W_, 0, 76, N, 14); },                                                                                                   // 1 zweiflügelig mit Kämpfer
  (R, g) => { R(W_, 0, 0, N, N); for (const x of [16, 134]) glas(R, g, x, 16, 106, 224); },                                                                                                                         // 2 zweiflügelig schlicht
  (R, g) => { R('#cdbf9d', 0, 0, N, N); for (const x of [14, 138]) for (const [y, h] of [[14, 88], [118, 126]]) { glas(R, g, x, y, 104, h); sprossen(R, '#59626a', x, y, 104, h, 4, h > 100 ? 5 : 3, 3); } },        // 3 steinernes Kreuzfenster, bleiverglast
  (R, g) => { R('#3b3f43', 0, 0, N, N); glas(R, g, 12, 12, 232, 232, 1); },                                                                                                                                        // 4 modern, dunkler Rahmen
  (R, g) => { R('#3b3f43', 0, 0, N, N); glas(R, g, 10, 10, 74, 236, 1); glas(R, g, 92, 10, 74, 236, 1); glas(R, g, 174, 10, 72, 236, 1); },                                                                        // 5 modern dreiteilig
  (R, g) => { bogen(g, 0, 0, N, N, 110); g.save(); g.clip(); R(W_, 0, 0, N, N); bogen(g, 16, 16, 224, 240, 96); g.clip(); glas(R, g, 16, 16, 224, 224); R(W_, 121, 0, 14, N); R(W_, 0, 106, N, 12); sprossen(R, W_, 16, 118, 224, 124, 4, 2, 6); g.restore(); },   // 6 Rundbogenfenster
  (R, g) => { bogen(g, 0, 0, N, N, 30); g.save(); g.clip(); R(W_, 0, 0, N, N); bogen(g, 14, 14, 228, 230, 26); g.clip(); glas(R, g, 14, 14, 228, 230); R(W_, 121, 0, 14, N); R(W_, 0, 78, N, 12); sprossen(R, W_, 14, 90, 228, 154, 4, 4, 6); g.restore(); },   // 7 Stichbogen, barock
  (R, g) => { R('#5a3a24', 0, 0, N, N); R('#46505a', 24, 14, 208, 46); for (const x of [18, 132]) { R('#6d472c', x, 74, 106, 182); R('#4d311d', x + 14, 90, 78, 62); R('#4d311d', x + 14, 168, 78, 72); } R('#c8b070', 124, 160, 8, 20); },    // 8 Holztür mit Oberlicht
  (R, g) => { bogen(g, 0, 0, N, N, 120); g.save(); g.clip(); R('#23262a', 0, 0, N, N); g.restore(); },                                                                                                              // 9 dunkler Bogen (Durchfahrt)
  (R, g) => { R('#2a2e32', 0, 0, N, N); glas(R, g, 8, 40, 116, 208, 1); glas(R, g, 132, 40, 116, 208, 1); R('#4a4f55', 0, 0, N, 32); g.fillStyle = 'rgba(255,214,140,.22)'; g.fillRect(8, 60, 240, 150); },             // 10 Schaufenster
  (R, g) => { bogen(g, 0, 0, N, N, 120); g.save(); g.clip(); R('#4b3422', 0, 0, N, N); R('#3c4850', 20, 16, 216, 84); R('#3a2718', 0, 100, N, 10); R('#2f2014', 124, 110, 8, 146); for (const x of [20, 144]) { R('#5d422c', x, 124, 92, 54); R('#5d422c', x, 192, 92, 54); } g.restore(); },   // 11 Rundbogenportal
  (R, g) => { g.beginPath(); g.ellipse(N / 2, N / 2, N / 2, N / 2, 0, 0, 7); g.save(); g.clip(); R(W_, 0, 0, N, N); g.beginPath(); g.ellipse(N / 2, N / 2, 106, 106, 0, 0, 7); g.clip(); glas(R, g, 0, 0, N, N); R(W_, 122, 0, 12, N); R(W_, 0, 122, N, 12); g.restore(); },   // 12 rundes Fenster
  (R, g) => { spitz(g, 0, 0, N, N); g.save(); g.clip(); R('#cfc4a6', 0, 0, N, N); spitz(g, 16, 18, 224, 240); g.clip(); glas(R, g, 0, 0, N, N); R('#cfc4a6', 120, 60, 16, N); R('#cfc4a6', 0, 150, N, 10); g.restore(); },   // 13 Spitzbogen
  (R, g) => { R('#24282c', 0, 0, N, N); glas(R, g, 14, 10, 228, 236); },                                                                                                                                           // 14 schmales dunkles Fenster
  (R, g) => { R(W_, 0, 0, N, N); for (const x of [12, 92, 172]) { glas(R, g, x, 14, 72, 74); glas(R, g, x, 100, 72, 142); } },                                                                                         // 15 dreiflügelig weiß
  (R, g) => { R('#39434a', 0, 0, N, N); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) glas(R, g, i * 64 + 4, j * 64 + 4, 56, 56, 1); },                                                                       // 16 Glasfassade
  (R, g) => { R('#efeee8', 0, 0, N, N); for (let i = 1; i < 16; i++) R('#cbcac2', 0, i * 16, N, 3); },                                                                                                               // 17 Rollladen geschlossen
  (R, g) => { bogen(g, 0, 0, N, N, 120); g.save(); g.clip(); R('#c9bb98', 0, 0, N, N); for (const x of [16, 136]) { bogen(g, x, 60, 104, 200, 52); g.fillStyle = '#46545e'; g.fill(); R(W_, x + 48, 60, 7, 196); R(W_, x, 150, 104, 7); } g.beginPath(); g.arc(128, 40, 18, 0, 7); g.fillStyle = '#46545e'; g.fill(); g.restore(); },   // 18 gekuppeltes Rundbogenfenster
  (R, g) => { R('#e8e8e4', 0, 0, N, N); for (let i = 0; i < 9; i++) { R('#d5d5cf', 12, 12 + i * 27, 104, 23); R('#d5d5cf', 140, 12 + i * 27, 104, 23); } },                                                           // 19 Klappläden (wird eingefärbt, siehe TON)
  (R, g) => { R('#1f5f7c', 0, 0, N, N); R('#184c63', 124, 0, 8, N); for (const x of [16, 144]) for (const y of [16, 136]) { R('#184c63', x, y, 96, 104); R('#2a7292', x + 10, y + 10, 76, 84); } },                     // 20 blaue Tür
  (R, g) => { R('#dfe3e6', 0, 0, N, N); R('#c4c9cd', 124, 0, 8, N); glas(R, g, 24, 24, 84, 120, 1); glas(R, g, 148, 24, 84, 120, 1); R('#c4c9cd', 24, 160, 84, 80); R('#c4c9cd', 148, 160, 84, 80); },                      // 21 weiße Tür
  (R, g) => { bogen(g, 0, 0, N, N, 60); g.save(); g.clip(); R('#c9bb98', 0, 0, N, N); bogen(g, 20, 22, 216, 240, 48); g.clip(); glas(R, g, 0, 0, N, N); sprossen(R, '#d8cba8', 20, 22, 216, 234, 3, 1, 14); sprossen(R, '#39434a', 20, 22, 216, 234, 6, 6, 3); g.restore(); },   // 22 dreiteiliges Fenster im Korbbogen
  (R, g) => { R(W_, 0, 0, N, N); glas(R, g, 14, 14, 228, 228); sprossen(R, W_, 14, 14, 228, 228, 4, 4, 7); },                                                                                                         // 23 quadratisches Sprossenfenster
  (R, g) => { R('#b01f24', 0, 0, N, N); glas(R, g, 26, 26, 92, 220, 1); glas(R, g, 138, 26, 92, 220, 1); },                                                                                                           // 24 rote Tür
  (R, g) => { R('#f3f2ec', 0, 0, N, N); for (const x of [8, 90, 172]) { glas(R, g, x, 12, 76, 62); glas(R, g, x, 86, 76, 158); } },                                                                                     // 25 weißes Schulfensterband
  (R, g) => { R('#e6dc8c', 0, 0, N, N); for (let i = 0; i < 4; i++) glas(R, g, 8 + i * 62, 12, 54, 232); },                                                                                                                // 26 Fensterreihe, gelb gerahmt
  (R, g) => { R('#1f4fae', 0, 0, N, N); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) glas(R, g, i * 63 + 7, j * 63 + 7, 52, 52); R('#173c86', 125, 0, 6, N); },                                                  // 27 blaues Falttor
  (R, g) => { const F = ['#2f7d32', '#1f5f2c', '#c9c832', '#3f9a36', '#256b34']; for (let i = 0; i < 5; i++) { const x = i * 51.2; if (i === 1) glas(R, g, x, 0, 51, N); else { R(F[i], x, 0, 51, N); for (let y = 6; y < N; y += 11) R('rgba(0,0,0,.20)', x + 5, y, 41, 4); } R('#174f22', x + 49, 0, 3, N); } R('#174f22', 0, 0, N, 6); },   // 28 grüne Lamellen
  (R, g) => { R('#e9ebea', 0, 0, N, N); for (let i = 0; i < 4; i++) for (let j = 0; j < 5; j++) glas(R, g, i * 64 + 6, j * 51 + 5, 52, 41); for (const x of [62, 126, 190]) R('#a9adae', x, 0, 3, N); },                    // 29 Falttor mit Glasfeldern (einfärbbar)
  (R, g) => { R('#8f8a80', 0, 0, N, N); for (let j = 0; j < 8; j++) glas(R, g, 26, j * 32 + 3, 204, 26); },                                                                                                               // 30 senkrechter Glasstreifen
  (R, g) => { R('#c3c7ca', 0, 0, N, N); for (let j = 1; j < 6; j++) R('#a3a8ab', 0, j * 43, N, 3); for (let i = 0; i < 4; i++) glas(R, g, 10 + i * 61, 48, 53, 34); },                                                   // 31 Sektionaltor mit Fensterreihe
];
const FELD = BILD.length;
function atlas() {
  const c = document.createElement('canvas'); c.width = 8 * N; c.height = 4 * N; const g = c.getContext('2d'); BILD.forEach((m, i) => { g.save(); g.translate(i % 8 * N, (i >> 3) * N); g.beginPath(); g.rect(0, 0, N, N); g.clip(); m((f, x, y, b, h) => { g.fillStyle = f; g.fillRect(x, y, b, h); }, g); g.restore(); });
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
function stoffe() {
  if (STOFF) return STOFF; STOFF = {}; const o = { vertexColors: true, side: THREE.DoubleSide, flatShading: true };
  for (const k in WAND) STOFF[k] = new THREE.MeshLambertMaterial({ ...o, map: WAND[k]() });
  STOFF.f = new THREE.MeshLambertMaterial({ ...o, map: atlas(), alphaTest: 0.5 }); STOFF.g = new THREE.MeshLambertMaterial(o); return STOFF;
}
const WORTE = new Map();
function schrift(wort, farbe) {   // Buchstaben auf durchsichtigem Grund, Höhe = Schrifthöhe; [Material, Breite zu Höhe]
  const k = wort + farbe; let q = WORTE.get(k); if (q) return q; const g0 = document.createElement('canvas').getContext('2d'), F = 'bold 56px Arial, Helvetica, sans-serif'; g0.font = F; const b = Math.ceil(g0.measureText(wort).width) + 12;
  const t = leinwand(b, 64, (R, g) => { g.font = F; g.textBaseline = 'middle'; g.fillStyle = '#' + farbe; g.fillText(wort, 6, 34); });
  q = [new THREE.MeshLambertMaterial({ map: t, vertexColors: true, alphaTest: 0.4, side: THREE.DoubleSide }), b / 64]; WORTE.set(k, q); return q;
}
class Netz {
  constructor() { this.p = []; this.c = []; this.t = []; this.i = []; }
  ecke(q, f, u, v) { this.p.push(q[0], q[1], q[2]); this.c.push(f[0], f[1], f[2]); this.t.push(u, v); return this.p.length / 3 - 1; }
  viereck(a, b, c, d, f, u0 = 0, v0 = 0, u1 = 1, v1 = 1) { const n = this.ecke(a, f, u0, v0); this.ecke(b, f, u1, v0); this.ecke(c, f, u1, v1); this.ecke(d, f, u0, v1); this.i.push(n, n + 1, n + 2, n, n + 2, n + 3); }
  mesh(m) { const g = new THREE.BufferGeometry(); for (const [n, a, k] of [['position', this.p, 3], ['color', this.c, 3], ['uv', this.t, 2]]) g.setAttribute(n, new THREE.Float32BufferAttribute(a, k)); g.setIndex(this.i); g.computeVertexNormals(); g.computeBoundingSphere(); const q = new THREE.Mesh(g, m); q.matrixAutoUpdate = false; q.castShadow = q.receiveShadow = true; q.userData.fassade = true; return q; }
}
const HELL = [0.85, 0.85, 0.85];
export const FASSADEN = {
  async start(url) { ORDNER = url; try { const r = await fetch(url + 'liste.json'); if (!r.ok) throw new Error(r.status); D = new Set(await r.json()); } catch (e) { console.warn('fassaden', e); D = new Set(); } },
  async bau(grp, key) {   // je Kachel eine Datei, erst beim Laden der Kachel geholt
    if (!D.has(key)) return; let q; try { const r = await fetch(`${ORDNER}${key}.json`); if (!r.ok) throw new Error(r.status); q = await r.json(); } catch (e) { console.warn('fassaden', key, e); return; }
    const S = stoffe(), M = {}, netz = k => M[k] || (M[k] = new Netz());
    const ort = (w, s, y, d) => [w[0] + w[2] * s + w[4] * d, y, w[1] + w[3] * s + w[5] * d];
    for (const [wi, mat, farbe, d, tiefe, P, T] of q.p) {   // Vielecke in der Wandebene, mit tiefe > 0 als Körper
      const w = q.w[wi], n = netz(mat), f = hex(farbe), a = n.p.length / 3; for (let i = 0; i < P.length; i += 2) n.ecke(ort(w, P[i], P[i + 1], d), f, P[i] / 2, P[i + 1] / 2);
      for (let i = 0; i < T.length; i += 3) n.i.push(a + T[i], a + T[i + 1], a + T[i + 2]);
      if (tiefe) { const h = netz('g'); for (let i = 0; i < P.length; i += 2) { const j = (i + 2) % P.length; h.viereck(ort(w, P[i], P[i + 1], d - tiefe), ort(w, P[j], P[j + 1], d - tiefe), ort(w, P[j], P[j + 1], d), ort(w, P[i], P[i + 1], d), f); }
        const b = n.p.length / 3; for (let i = 0; i < P.length; i += 2) n.ecke(ort(w, P[i], P[i + 1], d - tiefe), f, P[i] / 2, P[i + 1] / 2); for (let i = 0; i < T.length; i += 3) n.i.push(b + T[i], b + T[i + 2], b + T[i + 1]); }
    }
    for (const [wi, farbe, s0, s1, y0, y1, d0, d1] of q.b) {   // Quader: Gesimse, Lisenen, Balkone
      const w = q.w[wi], n = netz('g'), f = hex(farbe), e = (s, y, d) => ort(w, s, y, d);
      n.viereck(e(s0, y0, d1), e(s1, y0, d1), e(s1, y1, d1), e(s0, y1, d1), f); n.viereck(e(s0, y1, d1), e(s1, y1, d1), e(s1, y1, d0), e(s0, y1, d0), f); n.viereck(e(s0, y0, d0), e(s1, y0, d0), e(s1, y0, d1), e(s0, y0, d1), f);
      n.viereck(e(s0, y0, d0), e(s0, y0, d1), e(s0, y1, d1), e(s0, y1, d0), f); n.viereck(e(s1, y0, d1), e(s1, y0, d0), e(s1, y1, d0), e(s1, y1, d1), f);
    }
    for (const [wi, farbe, s0, y0, s1, y1, d] of q.r || []) { const w = q.w[wi]; netz('g').viereck(ort(w, s0, y0, d), ort(w, s1, y0, d), ort(w, s1, y1, d), ort(w, s0, y1, d), hex(farbe)); }   // Gewände, Eckquader
    for (const [wi, typ, farbe, s0, y0, s1, y1, d] of q.f) {   // Fenster und Türen
      const w = q.w[wi], f = farbe ? hex(farbe) : HELL, x = typ % 8 / 8, y = 1 - ((typ >> 3) + 1) / 4, r = 0.5 / N / 8, t = 0.5 / N / 4;
      netz('f').viereck(ort(w, s0, y0, d), ort(w, s1, y0, d), ort(w, s1, y1, d), ort(w, s0, y1, d), f, x + r, y + t, x + 1 / 8 - r, y + 1 / 4 - t);
    }
    for (const [wi, mat, farbe, m, d, r, y0, y1, dach, form, hh, typ, reihen, fh, gew] of q.t || []) {   // achteckige Erker und Ecktürme mit Haube
      const w = q.w[wi], f = hex(farbe), g = hex(gew), df = hex(dach), n = netz(mat), k = netz('g'), b = 2 * r * Math.tan(Math.PI / 8), R = r / Math.cos(Math.PI / 8);
      const e = (i, y, q = R) => { const a = (i + 0.5) * Math.PI / 4; return ort(w, m + Math.sin(a) * q, y, d + Math.cos(a) * q); };
      const ring = (y, h, q) => { for (let i = 0; i < 8; i++) { k.viereck(e(i - 1, y, q), e(i, y, q), e(i, y + h, q), e(i - 1, y + h, q), g); k.viereck(e(i - 1, y + h, q), e(i, y + h, q), e(i, y + h, R), e(i - 1, y + h, R), g); k.viereck(e(i - 1, y, R), e(i, y, R), e(i, y, q), e(i - 1, y, q), g); } };
      for (let i = 0; i < 8; i++) {
        n.viereck(e(i - 1, y0), e(i, y0), e(i, y1), e(i - 1, y1), f, 0, y0 / 2, b / 2, y1 / 2); if (y0 > 1) k.viereck(e(i - 1, y0 - r * 0.6, R * 0.35), e(i, y0 - r * 0.6, R * 0.35), e(i, y0), e(i - 1, y0), g);
        const a = i * Math.PI / 4; if (Math.cos(a) < -0.1 && d < r * 0.6 && form !== 'frei') continue;
        const x = typ % 8 / 8, y = 1 - ((typ >> 3) + 1) / 4, s = Math.sin(a), c = Math.cos(a), o = 0.5 / N / 8, u = 0.5 / N / 4, z = (v, h, t) => ort(w, m + s * (r + t) + c * v, h, d + c * (r + t) - s * v), br = b * 0.36;
        for (const h of reihen) { k.viereck(z(-br - 0.12, h - 0.12, 0.04), z(br + 0.12, h - 0.12, 0.04), z(br + 0.12, h + fh + 0.12, 0.04), z(-br - 0.12, h + fh + 0.12, 0.04), g); netz('f').viereck(z(-br, h, 0.07), z(br, h, 0.07), z(br, h + fh, 0.07), z(-br, h + fh, 0.07), HELL, x + o, y + u, x + 1 / 8 - o, y + 1 / 4 - u); }
      }
      ring(y1 - 0.12, 0.3, R + 0.22);
      const H = { spitz: [[1.12, 0], [0, 1]], haube: [[1.1, 0], [1.14, 0.14], [1, 0.36], [0.62, 0.56], [0.24, 0.66], [0.2, 0.76], [0.1, 0.84], [0, 1]], kuppel: [[1.08, 0], [1.02, 0.3], [0.78, 0.6], [0.4, 0.85], [0.06, 0.93], [0, 1]], flach: [[1.1, 0], [0, 1]] }[form === 'frei' ? 'haube' : form];
      for (let j = 1; j < H.length; j++) for (let i = 0; i < 8; i++) k.viereck(e(i - 1, y1 + 0.18 + H[j - 1][1] * hh, R * H[j - 1][0]), e(i, y1 + 0.18 + H[j - 1][1] * hh, R * H[j - 1][0]), e(i, y1 + 0.18 + H[j][1] * hh, R * H[j][0]), e(i - 1, y1 + 0.18 + H[j][1] * hh, R * H[j][0]), df);
    }
    for (const [mat, farbe, P, T] of q.m || []) {   // Schriften und freie Flächen: beliebige Vielecke (Tribünen, Dächer, Masten) in Weltkoordinaten
      const n = netz(mat), f = hex(farbe), a = n.p.length / 3; for (let i = 0; i < P.length; i += 3) n.ecke([P[i], P[i + 1], P[i + 2]], f, (P[i] + P[i + 2]) / 2, P[i + 1] / 2); for (const i of T) n.i.push(a + i);
    }
    for (const [wi, wort, farbe, m, y, h, d] of q.s || []) { const w = q.w[wi], [t, v] = schrift(wort, farbe), b = h * v / 2, n = new Netz(); n.viereck(ort(w, m - b, y, d), ort(w, m + b, y, d), ort(w, m + b, y + h, d), ort(w, m - b, y + h, d), HELL); const o = n.mesh(t); o.castShadow = false; grp.add(o); }
    for (const k in M) grp.add(M[k].mesh(S[k]));
  },
};
