// Amtsgericht (Altbau Gerichtsstraße 2), Landgericht (rote Backsteinbauten Am Stadtgraben 10) und Staatsanwaltschaft (Gerichtsstraße 6 / Badestraße)
// mit Verbindungsbrücke, nach Fotos und Luftbild (Nutzer 30.12.). Baut beim Laden der Kachel um, die Kachel selbst bleibt unverändert.
// Kartenkoordinaten in Metern (x Ost, z Süd), y Höhe, Umrisse im Uhrzeigersinn. L(px, py): Punkt im Luftbild, 1800 Bildpunkte = 190 m.
import * as THREE from 'three';
import { Bau, TEX, MASS, lang, auf, versatz, bild, glas, raeumen } from './theater.js';
const _w = 1.08 * Math.PI / 180, _co = Math.cos(_w), _si = Math.sin(_w), _f = 190 / 1800;
const L = ([px, py]) => { const u = (px - 900) * _f, v = (py - 900) * _f; return [-754.46 + u * _co + v * _si, 173.69 - u * _si + v * _co]; }, LL = P => P.map(L);
const KEY = 't_10_13', ROT = '#ffffff', WEISS = '#eceeed', SAND = '#b28676', h3 = (p, y) => [p[0], y, p[1]];

// ---------------------------------------------------------------- Bilder
const ziegel = (R, r, x0, y0, b, h, sx, sy, f) => { for (let j = 0; j * sy < h; j++) for (let i = -1; i * sx < b; i++) { const x = Math.max(x0, x0 + i * sx + (j % 2) * sx / 2), e = Math.min(x0 + b, x0 + (i + 1) * sx + (j % 2) * sx / 2); if (e > x) R(f(r()), x, y0 + j * sy, e - x - 1, sy - 1); } };
const rot = v => `rgb(${188 + v * 26 | 0},${100 + v * 18 | 0},${78 + v * 15 | 0})`, braun = v => `rgb(${178 + v * 24 | 0},${132 + v * 20 | 0},${116 + v * 18 | 0})`, gelb = v => `rgb(${212 + v * 32 | 0},${180 + v * 30 | 0},${128 + v * 28 | 0})`;
const fenster = (R, g, x, y, b, h) => { R('#f1f3f2', x, y, b, h); const m = b / 2, q = h * 0.36; for (const i of [0, 1]) { glas(R, g, x + i * m + 6, y + 6, m - 11, q - 6, '#8fa3ad', '#5d7079'); glas(R, g, x + i * m + 6, y + q + 5, m - 11, h - q - 11, '#7d929d', '#3f5059'); } };
const bogen = (g, x, y0, y1, b) => { g.beginPath(); g.moveTo(x - b / 2, y0); g.lineTo(x - b / 2, y1 + b / 2); g.arc(x, y1 + b / 2, b / 2, Math.PI, 0); g.lineTo(x + b / 2, y0); g.closePath(); g.fill(); };
Object.assign(MASS, { gRot: [3, 2.2], gGelb: [3, 2.2], gGurt: [3, 3.4], gSteg: [1.6, 3.2] });
Object.assign(TEX, {
  gRot: () => bild(256, 256, (R, g, r) => { R('#a87a68', 0, 0, 256, 256); ziegel(R, r, 0, 0, 256, 256, 32, 8, rot); }),
  gGelb: () => bild(256, 256, (R, g, r) => { R('#b79a6c', 0, 0, 256, 256); ziegel(R, r, 0, 0, 256, 256, 32, 8, gelb); }),
  gBand: () => bild(256, 256, (R, g, r) => { R('#a87a68', 0, 0, 256, 256); ziegel(R, r, 0, 0, 256, 256, 32, 8, rot); fenster(R, g, 38, 34, 180, 128); R('#e9ebea', 38, 162, 180, 54); }),
  gEcke: () => bild(256, 256, (R, g, r) => { R('#a87a68', 0, 0, 256, 256); ziegel(R, r, 0, 0, 256, 256, 32, 8, rot); R('#e9ebea', 0, 34, 256, 182); fenster(R, g, 4, 34, 248, 128); }),
  gErd: () => bild(256, 256, (R, g, r) => { R('#a87a68', 0, 0, 256, 256); ziegel(R, r, 0, 0, 256, 256, 32, 8, rot); R('#eef0ef', 62, 44, 132, 212); for (let i = 0; i < 2; i++) for (let j = 0; j < 4; j++) glas(R, g, 68 + i * 63, 50 + j * 52, 57, 46, '#6f838d', '#36444c'); }),
  gBade: () => bild(256, 256, (R, g, r) => { R('#8d6a5e', 0, 0, 256, 256); ziegel(R, r, 0, 0, 256, 256, 26, 7, v => `rgb(${164 + v * 24 | 0},${104 + v * 18 | 0},${88 + v * 16 | 0})`); R('#d8d2c4', 0, 28, 256, 138); for (const x of [10, 134]) { R('#f4f5f3', x, 36, 112, 122); for (const i of [0, 1]) glas(R, g, x + 5 + i * 53, 42, 49, 110, '#92a9b4', '#44565f'); } R('#cdc6b7', 0, 0, 7, 256); R('#cdc6b7', 126, 28, 6, 138); }),
  gGurt: () => bild(256, 256, (R, g, r) => { R('#a08070', 0, 0, 256, 256); ziegel(R, r, 0, 0, 256, 256, 26, 7, v => `rgb(${178 + v * 24 | 0},${116 + v * 18 | 0},${98 + v * 16 | 0})`); R('#ddd4c4', 0, 14, 256, 15); }),
  gSteg: () => bild(128, 256, (R, g) => { R('#d9dddd', 0, 0, 128, 256); glas(R, g, 8, 40, 112, 88, '#b5c8cf', '#6f858e'); glas(R, g, 8, 138, 112, 76, '#a3b4ba', '#7f9197'); }),
  // vier Achsen des Altbaus über die ganze Höhe: Fenster, Blendbogen, Risalit außen, Risalit Mitte (1024 Bildpunkte = 18,3 m hoch, 256 = eine Achse)
  gAlt: () => bild(1024, 1024, (R, g, r) => { const y = m => 1024 - m * 56;
    for (let c = 0; c < 4; c++) { const x = c * 256, m = x + 128, S = '#b08474', D = '#8d6152', riss = c > 1; R(riss ? '#a07868' : '#c4aa80', x, 0, 256, 1024); if (riss) ziegel(R, r, x, 0, 256, 1024, 64, 22, braun); else ziegel(R, r, x, 0, 256, 1024, 32, 10, gelb);
      const scheibe = (mx, u, o, b, blind) => { g.fillStyle = S; bogen(g, mx, y(u - 0.12), y(o + 0.3), b + 40); g.fillStyle = D; bogen(g, mx, y(u), y(o + 0.06), b + 10); if (blind) { g.save(); g.fillStyle = '#c9a873'; bogen(g, mx, y(u), y(o), b); g.globalCompositeOperation = 'source-over'; for (let j = 0; j < (o - u) * 56 - b / 2; j += 10) R('rgba(130,100,60,.35)', mx - b / 2, y(u) - j, b, 1.5); g.restore(); return; }
        g.fillStyle = '#b0803c'; bogen(g, mx, y(u), y(o), b); const v = g.createLinearGradient(0, y(o), 0, y(u)); v.addColorStop(0, '#6d8391'); v.addColorStop(1, '#2c3a43'); g.fillStyle = v; bogen(g, mx, y(u) - 5, y(o) + 6, b - 12); R('#b0803c', mx - 3, y(o), 6, (o - u) * 56); R('#b0803c', mx - b / 2 + 4, y(u + (o - u) * 0.62), b - 8, 6); };
      R('#7d6a62', x, y(2.3), 256, 2.3 * 56); ziegel(R, r, x, y(2.2), 256, 2.2 * 56, 86, 30, v => `rgb(${128 + v * 16 | 0},${112 + v * 14 | 0},${104 + v * 14 | 0})`); R('#4a3b36', m - 44, y(1.75), 88, 62); glas(R, g, m - 36, y(1.65), 72, 50, '#4a5860', '#20282d');
      const B = c === 1; scheibe(m, 3.1, 6.2, 112, B); if (c === 3) scheibe(m, 8.2, 11.6, 158); else scheibe(m, 8.2, 11.4, c === 2 ? 130 : 112, B);
      if (riss) { scheibe(m - 58, 13, 15.4, 78); scheibe(m + 58, 13, 15.4, 78); } else scheibe(m, 12.9, 15.5, 104, B);
      R(S, x, y(2.9), 256, 14); R(S, x, y(7.8), 256, 44); R(D, x, y(7.8), 256, 6); R(D, x, y(7.1), 256, 5); R(S, x, y(12.55), 256, 26); R(D, x, y(12.15), 256, 4);
      R('#ab7f6f', x, y(18.3), 256, 2.1 * 56); R(D, x, y(16.3), 256, 5); for (let i = 0; i < 8; i++) { g.fillStyle = D; bogen(g, x + 16 + i * 32, y(16.45), y(16.95), 22); R('#7c5447', x + 6 + i * 32, y(17.9), 16, 26); } R(D, x, y(17.35), 256, 6); if (!riss) for (const s of [0, 236]) R('rgba(139,91,75,.55)', x + s, y(16.3), 20, 3.7 * 56); } }),
  gName: () => bild(512, 64, (R, g) => { g.clearRect(0, 0, 512, 64); g.fillStyle = '#f2f0ea'; g.font = 'bold 50px "Barlow", sans-serif'; g.textBaseline = 'middle'; g.textAlign = 'center'; g.fillText('AMTSGERICHT', 256, 35, 500); }),
  gEfeu: () => bild(256, 512, (R, g, r) => { for (let k = 0; k < 5200; k++) { const y = r() * 512, x = r() * 256, o = y / 512; if (y < 40 + (256 - x) * 0.95 * (1 - o * 0.5) + Math.sin(x / 11) * 34) continue; if (Math.hypot((x - 92) / 24, (y - 262) / 48) < 1 || Math.hypot((x - 92) / 24, (y - 430) / 40) < 1) continue; const h = r(); g.fillStyle = `rgb(${44 + h * 42 | 0},${84 + h * 52 | 0},${34 + h * 26 | 0})`; g.beginPath(); g.ellipse(x, y, 4 + r() * 5, 3 + r() * 4, r() * 3, 0, 7); g.fill(); } }),
});
const GRUPPE = B => B.gruppe('gericht', { gName: 0.4, gEfeu: 0.5 });

// ---------------------------------------------------------------- Altbau: Amtsgericht
const RX0 = -754.3, RX1 = -741.1, RZ = 90.7, PX0 = -751.9, PX1 = -743.5, PZ = 89.4, T = 18.3;
const ALT = [[-771.6, 92.4], [-723.6, 92.4], [-723.6, 122.3], [-738.8, 122.3], [-738.8, 108], [-756.4, 108], [-756.4, 122.3], [-771.6, 122.3]];
function altbau() {
  const B = new Bau(), achsen = (a, b, S) => S.forEach((c, i) => { const l = lang(a, b) / S.length, p = auf(a, b, i * l), q = auf(a, b, (i + 1) * l); B.viereck('gAlt', h3(p, 0), h3(q, 0), h3(q, T), h3(p, T), '#fff', [c / 4 + 0.001, 0, (c + 1) / 4 - 0.001, 1]); });
  const gesims = (a, b) => { const l = lang(a, b); for (const [y0, y1, t] of [[2.25, 2.55, 0.14], [7.1, 7.75, 0.16], [12.1, 12.5, 0.1]]) B.kasten(auf(a, b, -t, 0), auf(a, b, l + t, 0), t * 2, y0, y1, SAND); }, ecke = (a, b, s) => B.kasten(auf(a, b, s - 0.55, 0), auf(a, b, s + 0.55, 0), 0.4, 0, T - 0.1, '#a87c6d');
  const wand = (a, b, S, e = 0.55) => { achsen(a, b, S); gesims(a, b); ecke(a, b, e); ecke(a, b, lang(a, b) - e); }, [A0, A1, A2, A3, A4, A5, A6, A7] = ALT;
  wand(A0, [RX0, 92.4], [0, 0, 0, 0, 0]); wand([RX1, 92.4], A1, [0, 0, 0, 0, 0]); wand(A1, A2, [1, 1, 0, 0, 0, 1, 0, 0, 0]); ecke(A1, A2, 21.2);
  wand([-772.8, 122.6], [-772.8, 113.5], [0, 0, 0]); B.wand('gGelb', [-772.8, 113.5], [-771.6, 113.5], 0, T); wand([-771.6, 113.5], A0, [0, 0, 1, 0, 1, 1]);
  B.wand('gGelb', A2, A3, 0, T, '#e2cfb4'); B.wand('gGelb', A6, [-772.8, 122.6], 0, T, '#e2cfb4'); achsen(A3, A4, [0, 0, 1, 0]); achsen(A4, A5, [0, 0, 1, 0, 0]); achsen(A5, A6, [0, 1, 0, 0]);
  // Mittelrisalit in rotbraunem Sandstein
  const r0 = [RX0, RZ], r1 = [RX1, RZ]; achsen(r0, [PX0, RZ], [2]); achsen([PX0, RZ], [PX1, RZ], [3, 3, 3]); achsen([PX1, RZ], r1, [2]); for (const [p, q] of [[[RX0, 92.4], r0], [r1, [RX1, 92.4]]]) B.viereck('glatt', h3(p, 0), h3(q, 0), h3(q, T), h3(p, T), '#a07466');
  gesims(r0, r1); for (const s of [0.4, 2.4, 10.8, 12.8]) B.kasten(auf(r0, r1, s - 0.4, 0), auf(r0, r1, s + 0.4, 0), 0.5, 7.7, T + 0.3, '#a87c6d'); for (const s of [5.2, 8]) B.kasten(auf(r0, r1, s - 0.14, 0), auf(r0, r1, s + 0.14, 0), 0.4, 7.7, 11, '#94685a');
  // Portal: drei Bögen auf dunklen Säulen, davor die breite Freitreppe
  const F = 2.1, b = PX1 - PX0, S = new THREE.Shape([[0, 0], [b, 0], [b, 7.1], [0, 7.1]].map(p => new THREE.Vector2(...p))), M = [1.55, b / 2, b - 1.55];
  for (const m of M) { const H = new THREE.Path(); H.moveTo(m - 1.05, F); H.lineTo(m + 1.05, F); H.lineTo(m + 1.05, 4.9); H.absarc(m, 4.9, 1.05, 0, Math.PI, false); H.lineTo(m - 1.05, F); S.holes.push(H); }
  const G = new THREE.ShapeGeometry(S, 6), gp = G.attributes.position, gi = G.index; for (const [z, f] of [[PZ, '#a87c6d'], [PZ + 0.45, '#7a5448']]) for (let i = 0; i < gi.count; i += 3) { const v = [0, 1, 2].map(k => { const j = gi.getX(i + k); return [PX0 + gp.getX(j), gp.getY(j), z]; }); B.viereck('glatt', v[0], v[1], v[2], v[2], f); }
  for (const m of M) { const x = PX0 + m; B.viereck('glatt', [x - 1.2, F, RZ - 0.08], [x + 1.2, F, RZ - 0.08], [x + 1.2, 6, RZ - 0.08], [x - 1.2, 6, RZ - 0.08], '#2a211d'); B.kasten([x - 0.7, RZ - 0.12], [x + 0.7, RZ - 0.12], 0.06, F, 4.7, '#5b3a22'); for (let i = 0; i < 8; i++) { const w = i / 8 * Math.PI, u = (i + 1) / 8 * Math.PI, P = (a, k) => [x + Math.cos(a) * k, 4.9 + Math.sin(a) * k, PZ - 0.05]; B.viereck('glatt', P(w, 1.05), P(u, 1.05), P(u, 1.32), P(w, 1.32), '#8d6152'); } }
  for (const s of [(M[0] + M[1]) / 2, (M[1] + M[2]) / 2]) { B.kasten([PX0 + s - 0.17, PZ - 0.12], [PX0 + s + 0.17, PZ - 0.12], 0.34, F, 4.6, '#45434a'); B.kasten([PX0 + s - 0.3, PZ - 0.1], [PX0 + s + 0.3, PZ - 0.1], 0.5, 4.6, 4.95, '#8d6152'); }
  for (const x of [PX0, PX1]) B.viereck('glatt', [x, 0, PZ], [x, 0, RZ], [x, 7.1, RZ], [x, 7.1, PZ], '#a07466'); B.kasten([PX0 - 0.25, PZ + 0.55], [PX1 + 0.25, PZ + 0.55], 1.6, 7.1, 7.75, SAND); B.flaeche([[PX0, PZ], [PX1, PZ], [PX1, RZ], [PX0, RZ]], F, '#5e5854');
  B.viereck('gName', [PX0 + 2.4, 6.35, PZ - 0.08], [PX1 - 2.4, 6.35, PZ - 0.08], [PX1 - 2.4, 6.85, PZ - 0.08], [PX0 + 2.4, 6.85, PZ - 0.08], '#fff', [1, 0, 0, 1]);
  const mx = (PX0 + PX1) / 2; for (let k = 0; k < 11; k++) { const e = (10 - k) * 0.34, y = (k + 1) * F / 11; B.kasten([mx, PZ], [mx, PZ - 0.8 - e], 9 + 2 * e, y - F / 11, y, k % 2 ? '#7a736d' : '#716a65'); }
  { const x = RX1 + 0.05, z = 92.4 - 0.2; B.viereck('gEfeu', [x, 0, z], [x + 6.4, 0, z], [x + 6.4, 12.5, z], [x, 12.5, z], '#fff', [1, 0, 0, 1]); }   // Efeu neben dem Eingang
  // Walmdach mit Überstand
  const E = versatz(ALT, 0.75), y0 = T + 0.35, D = '#55565a', R1 = [-764, 22.4, 100.2], R2 = [-731.2, 22.4, 100.2], R3 = [-731.2, 22.4, 115], R4 = [-764, 22.4, 115], e = i => h3(E[i], y0), V = (...q) => B.viereck('glatt', ...q, D);
  B.flaeche(E, T - 0.02, '#8d6152'); E.forEach((p, i) => { const q = E[(i + 1) % 8]; B.viereck('glatt', h3(p, T - 0.02), h3(q, T - 0.02), h3(q, y0), h3(p, y0), '#5b4a43'); });
  V(e(0), e(1), R2, R1); V(e(1), e(2), R3, R2); V(e(2), e(3), R3, R3); V(e(3), e(4), R2, R3); V(e(4), e(5), R1, R2); V(e(5), e(6), R4, R1); V(e(6), e(7), R4, R4); V(e(7), e(0), R1, R4);
  const dachlein = (P, t, f) => { const Q = P.map(p => h3(p, t)); B.viereck('glatt', ...Q, '#8d6152'); const O = [h3(P[0], t + 0.5), h3(P[1], t + 0.5), h3(P[2], f), h3(P[3], f)]; B.viereck('glatt', ...O, '#8b8f92'); for (let i = 0; i < 4; i++) B.viereck('glatt', Q[i], Q[(i + 1) % 4], O[(i + 1) % 4], O[i], '#6a4a3f'); };
  dachlein([[RX0 - 0.6, RZ - 0.8], [RX1 + 0.6, RZ - 0.8], [RX1 + 0.6, 94.6], [RX0 - 0.6, 94.6]], T + 0.25, 20); dachlein([[-773.5, 123], [-773.5, 113.2], [-770.4, 113.2], [-770.4, 123]], T + 0.02, 19.4);
  return GRUPPE(B);
}

// ---------------------------------------------------------------- Rote Backsteinbauten: Landgericht. Je Trakt Umriss, Obergeschosse, je Kante: 'A' Arkade, 'G' Erdgeschoss mit Fenstern, Zahl: Wand ab diesem Geschoss, null: keine
const EG = 4.2, OG = 3.3, y = n => EG + n * OG;
const BLOCK = [
  [LL([[765, 435], [1197, 435], [1197, 517], [1157, 553], [938, 551], [920, 528], [765, 512], [723, 548], [728, 460], [762, 460]]), 3, ['G', 'A', 'A', 'A', null, null, null, 'G', 'G', 'G']],
  [LL([[765, 512], [920, 528], [938, 551], [882, 602], [828, 538], [712, 625], [723, 548]]), 4, [3, 3, 'A', null, null, 'G', 3]],
  [LL([[828, 538], [882, 602], [875, 650], [868, 715], [845, 718], [775, 712], [775, 675], [712, 665], [712, 625]]), 5, [4, 'G', 'G', null, null, null, null, 'G', 4]],
  [LL([[712, 665], [775, 675], [775, 712], [845, 718], [868, 715], [942, 815], [938, 875], [920, 1018], [835, 1005], [750, 890], [690, 825]]), 7, [5, 5, 5, 5, 'G', 'G', 5, 2, 2, 'G', 'G']],
  [LL([[938, 875], [1062, 1025], [1045, 1150], [1010, 1150], [890, 1012], [920, 1018]]), 5, ['G', 3, null, 2, null, null]],
  [LL([[1062, 1025], [1118, 1025], [1240, 1180], [1225, 1300], [1180, 1350], [1100, 1350], [1105, 1280], [1000, 1150], [1045, 1150]]), 3, ['G', 'A', 'A', 'A', 'A', 'A', 'G', null, null]],
  [LL([[1064, 1034], [1104, 1034], [1190, 1130], [1165, 1290], [1108, 1280], [1002, 1150], [1045, 1150]]), 4, [3, 3, 3, 3, 3, null, null]],
];
const HOF = LL([[750, 890], [835, 1005], [890, 1012], [1010, 1150], [1085, 1248], [1045, 1278], [940, 1265], [890, 1310], [905, 1325], [845, 1370], [805, 1365], [790, 1345], [755, 1340], [735, 1358], [700, 1355], [650, 1295], [665, 1280], [628, 1235], [600, 1260], [545, 1190], [545, 1170], [595, 1130], [595, 1100], [610, 1060], [770, 935]]);
const WINTER = LL([[565, 1030], [628, 980], [655, 1010], [695, 970], [675, 945], [745, 890], [770, 935], [610, 1060], [595, 1100], [560, 1045]]);
const ACHTECK = LL([[1052, 832], [1113, 840], [1177, 920], [1172, 985], [1118, 1025], [1062, 1025], [1000, 950], [1005, 900]]), HALLE = LL([[912, 775], [988, 697], [1055, 772], [1052, 832], [1005, 900], [1000, 950], [938, 875], [942, 815]]);
function rotbau() {
  const B = new Bau(), DACHF = '#b3aa98', AB = 2.7;
  for (const [P, n, K] of BLOCK) { const m = P.length, Q = versatz(P, -2.8), oben = y(n);
    B.dach(P, oben, n === 5 && m === 6 ? '#6f6a4c' : DACHF, WEISS, 0.7); if (K.includes('A')) B.flaeche(P, EG, '#8d5a4a');
    K.forEach((k, i) => { if (k === null) return; const a = P[i], b = P[(i + 1) % m], l = lang(a, b), c = Math.max(1, Math.round(l / AB)), g = typeof k === 'number' ? k : 0, eck = l < 6 && l > 2;
      B.viereck(eck ? 'gEcke' : 'gBand', h3(a, y(g)), h3(b, y(g)), h3(b, oben), h3(a, oben), ROT, [0, g, c, n]);
      for (let j = g; j < n; j++) for (let s = 0; s < (eck ? 1 : c); s++) { const w = l / c, s0 = eck ? 0 : (s + 0.15) * w, s1 = eck ? l : (s + 0.85) * w, y1 = y(j) + OG * 0.368, y2 = y(j) + OG * 0.13; B.viereck('glatt', h3(auf(a, b, s0, 0.24), y2), h3(auf(a, b, s1, 0.24), y2), h3(auf(a, b, s1, 0.03), y1), h3(auf(a, b, s0, 0.03), y1), WEISS); }   // ausgestellte weiße Brüstung
      if (k === 'G') B.viereck('gErd', h3(a, 0), h3(b, 0), h3(b, EG), h3(a, EG), ROT, [0, 0, c, 1]);
      if (k === 'A') { const j = (i + 1) % m; B.viereck('gErd', h3(Q[i], 0), h3(Q[j], 0), h3(Q[j], EG), h3(Q[i], EG), '#cfc6c2', [0, 0, Math.max(1, Math.round(lang(Q[i], Q[j]) / AB)), 1]);
        for (let s = 0; s <= c; s++) { const t = Math.min(l - 0.4, Math.max(0.4, s * l / c)), p = auf(a, b, t - 0.36, -0.4), q = auf(a, b, t + 0.36, -0.4); B.kasten(p, q, 0.76, 0, EG, '#b4705c'); }
        for (const [e, v] of [[(i + m - 1) % m, i], [j, j]]) if (K[e] !== 'A') B.wand('gRot', P[v], Q[v], 0, EG, ROT); }
    }); }
  const aufbau = (P, u, o) => { P.forEach((p, i) => B.wand('gRot', p, P[(i + 1) % P.length], u, o, ROT)); B.dach(P, o, DACHF, WEISS, 0.4); };
  aufbau(LL([[780, 735], [835, 732], [920, 820], [905, 965], [885, 965], [760, 800]]), y(7), y(7) + 2.8); aufbau(LL([[1068, 1090], [1085, 1090], [1142, 1165], [1138, 1203], [1122, 1203], [1065, 1130]]), y(4), y(4) + 2.4);
  for (const [x, z] of [[-764, 158], [-762.5, 161]]) B.kasten([x - 0.06, z], [x + 0.06, z], 0.12, y(7) + 2.8, y(7) + 8, '#6d7378');   // Funkmasten
  // Treppenhausköpfe am Altbau
  aufbau([[-764.8, 123.4], [-757.4, 123.4], [-757.4, 131], [-764.8, 131]], y(3), 18.2); aufbau([[-738.8, 123.4], [-730.5, 123.4], [-730.5, 130.1], [-738.8, 130.1]], y(3), 17.6);
  // fensterloser Vorbau und verglaste Eingangshalle am Vorplatz
  const V = 6.9; ACHTECK.forEach((p, i) => B.wand('gRot', p, ACHTECK[(i + 1) % 8], 0, V, ROT)); B.dach(ACHTECK, V, '#6b6d6e', '#b4705c', 0.25);
  const [H0, H1, H2, H3] = HALLE, hm = auf(H1, H2, lang(H1, H2) * 0.45); B.wand('gRot', hm, H2, 0, V, ROT); B.wand('gRot', H2, H3, 0, V, ROT); B.wand('gRot', auf(hm, H2, 0, -4), hm, EG, V, ROT);
  B.wand('gSteg', H0, H1, 0, 3.6, '#fff', 7); B.wand('gSteg', H1, hm, 0, 3.6, '#fff', 4); HALLE.forEach((p, i) => { const q = HALLE[(i + 1) % 8]; if (i < 5) B.viereck('glatt', h3(p, i ? 5 : 3.6), h3(q, 5), h3(HALLE[6], 7.4), h3(HALLE[7], 7.4), '#7e98ac'); });
  for (const [p, q] of [[H0, H1], [H1, hm]]) B.kasten(auf(p, q, 0, 0.7), auf(p, q, lang(p, q) + 0.7, 0.7), 1.9, 3.5, 4.1, WEISS);
  // rückwärtiger Bau mit begrüntem Hof und Glasdächern
  B.flaeche(HOF, y(2), '#7b8456'); const I = versatz(HOF, -2), n = HOF.length; for (let i = 4; i < n; i++) { const a = HOF[i], j = (i + 1) % n, b = HOF[j], c = Math.max(1, Math.round(lang(a, b) / AB)); B.viereck('gErd', h3(a, 0), h3(b, 0), h3(b, EG), h3(a, EG), ROT, [0, 0, c, 1]); B.viereck('gBand', h3(a, EG), h3(b, EG), h3(b, y(2)), h3(a, y(2)), ROT, [0, 0, c, 2]); B.viereck('glatt', h3(a, y(2) - 0.1), h3(b, y(2) - 0.1), h3(I[j], y(2) + 1.5), h3(I[i], y(2) + 1.5), WEISS); }
  const sattel = (P, u, f) => { const [a, b, c, d] = LL(P), m = (p, q) => [(p[0] + q[0]) / 2, u + 2.6, (p[1] + q[1]) / 2]; B.viereck('glatt', h3(a, u), h3(b, u), m(b, c), m(a, d), f); B.viereck('glatt', h3(c, u), h3(d, u), m(a, d), m(b, c), f); B.viereck('glatt', h3(a, u), h3(d, u), m(a, d), m(a, d), WEISS); B.viereck('glatt', h3(b, u), h3(c, u), m(b, c), m(b, c), WEISS); };
  sattel([[800, 1060], [890, 1165], [800, 1222], [722, 1140]], y(2), '#a9bcc6'); WINTER.forEach((p, i) => B.wand('gSteg', p, WINTER[(i + 1) % WINTER.length], 0, 5.5, '#fff', Math.max(1, Math.round(lang(p, WINTER[(i + 1) % WINTER.length]) / 1.6)))); B.dach(WINTER, 5.5, '#6f8fae', WEISS, 0.2);
  return GRUPPE(B);
}

// ---------------------------------------------------------------- Staatsanwaltschaft: Fensterbänder, Stirnwände mit hellen Streifen, weit überstehendes Flachdach; Brücke zum Altbau
const BADE = [[[[-817.1, 87.2], [-789.9, 88.3], [-790.2, 96.9], [-817.5, 95.8]], 6, 'fsf-', 0.9], [[[-892.5, 77], [-816.8, 80.1], [-817.3, 92.1], [-893, 88.9]], 6, 'ffff', 0.9], [[[-831.3, 91.5], [-817.3, 92.1], [-818.9, 129.9], [-832.9, 129.4]], 7, 'ffsf', 0.9], [[[-891.1, 97], [-878.5, 97.5], [-879.7, 126.3], [-892.3, 125.8]], 4, 'sfsf', 0.15], [[[-886.1, 88.9], [-882.7, 89.1], [-883, 97.6], [-886.4, 97.4]], 4, '-f-f', 0]];
const STEG = [[-790.2, 100.2], [-771.6, 100.95]];
function bade() {
  const B = new Bau(), G = 3.4;
  for (const [P, n, art, u] of BADE) { const h = n * G + 0.5, K = versatz(P, u + 0.01);
    P.forEach((a, i) => { const b = P[(i + 1) % 4], l = lang(a, b); if (art[i] === '-') return; if (art[i] === 's') B.wand('gGurt', a, b, 0, h, '#fff'); else B.viereck('gBade', h3(a, 0), h3(b, 0), h3(b, h), h3(a, h), '#fff', [0, 0, Math.max(1, Math.round(l / 3.5)), h / G]); });
    B.flaeche(K, h, '#8a7264'); B.flaeche(K, h + 0.4, u > 0.5 ? '#5b5d5f' : '#8c9682'); K.forEach((a, i) => { const b = K[(i + 1) % 4]; B.viereck('glatt', h3(a, h), h3(b, h), h3(b, h + 0.4), h3(a, h + 0.4), u > 0.5 ? '#76574a' : '#dcdcd6'); }); }
  B.kasten([-856, 84.6], [-852, 84.8], 3, 20.8, 23, '#9ba0a2'); B.kasten([-825.4, 97], [-822, 97.1], 4, 24.2, 26, '#9ba0a2');
  const [a, b] = STEG, l = lang(a, b), u = 8, o = 11.3, w = 1.25;   // verglaste Brücke auf schlanken Stützen
  for (const s of [1, -1]) B.wand('gSteg', auf(a, b, 0, s * w), auf(a, b, l, s * w), u, o, '#fff', 12); B.kasten(a, b, 2 * w + 0.3, u - 0.25, u + 0.1, '#b9bebf'); B.kasten(a, b, 2 * w + 0.4, o - 0.1, o + 0.2, '#c6cacb');
  const E = [[-794, 96.9], [-790.2, 96.9], [-790.2, 101.5], [-794, 101.4]]; E.forEach((p, i) => B.wand('gSteg', p, E[(i + 1) % 4], u, o, '#fff', 3)); B.dach(E, o, '#9a9d9c', '#c6cacb', 0.2); B.flaeche(E, u, '#b9bebf');
  for (const s of STUETZEN) for (const t of [0.8, -0.8]) B.kasten(auf(a, b, s - 0.2, t), auf(a, b, s + 0.2, t), 0.3, 0, u, '#d5d6d2');
  return GRUPPE(B);
}
const STUETZEN = [-2.6, 2.2, 17.2];

// ---------------------------------------------------------------- Umbau beim Laden der Kachel, Kollision passend zu Treppe, Trakten und Brückenstützen
const AUSSEN = LL([[765, 420], [1200, 420], [1200, 518], [1158, 556], [938, 554], [885, 604], [878, 650], [871, 713], [917, 768], [988, 692], [1058, 770], [1056, 829], [1115, 837], [1180, 918], [1176, 987], [1124, 1027], [1243, 1179], [1228, 1302], [1181, 1354], [1096, 1354], [1100, 1278], [1086, 1254], [1045, 1282], [940, 1269], [895, 1310], [910, 1325], [846, 1374], [804, 1369], [788, 1349], [756, 1344], [736, 1362], [698, 1359], [645, 1295], [659, 1280], [627, 1240], [599, 1265], [540, 1191], [540, 1168], [590, 1128], [590, 1102], [555, 1046], [562, 1027], [629, 974], [655, 1003], [688, 970], [669, 944], [743, 888], [686, 826], [724, 456], [758, 456]]);
const ALTZONE = [[-773.4, 91.7], [-756.6, 91.7], [-756.6, 87.8], [-738.6, 87.8], [-738.6, 91.5], [-722.8, 91.5], [-722.8, 123.9], [-773.4, 123.9]], STEGZONE = [[-794.3, 96.5], [-790, 96.5], [-790, 98.6], [-771, 98.9], [-771, 102.5], [-794.3, 101.7]];
const ORTE = [[AUSSEN, 0.5], [ALTZONE, 0.3], [STEGZONE, 0.3], ...BADE.map(b => [b[0], 0.35])];
const eben = P => P.flatMap(p => [+p[0].toFixed(1), +p[1].toFixed(1)]);
export const GERICHTE = {
  start(COLL) { const C = COLL[KEY]; if (!C) return; const weg = q => { for (let i = 0; i < q.length; i += 2) if (q[i] < -774 && q[i] > -789.5 && q[i + 1] > 98 && q[i + 1] < 103) return true; return false; };
    for (let i = C.length - 1; i >= 0; i--) { const q = C[i]; if (!weg(q)) continue; if (q.length < 20) { C.splice(i, 1); continue; } const n = []; for (let k = 0; k < q.length; k += 2) if (!(q[k] < -774 && q[k + 1] > 98 && q[k + 1] < 103)) n.push(q[k], q[k + 1]); C[i] = n; }   // Durchfahrt unter der Brücke frei
    const x0 = PX0 - 3.7, x1 = PX1 + 3.7, z = PZ - 4.2; C.push([x0, PZ + 1, x0, z, x1, z, x1, PZ + 1]);
    for (const [P, , K] of BLOCK) if (K.includes('A')) C.push(eben(P)); C.push(eben(ACHTECK)); const [a, b] = STEG; for (const s of STUETZEN) C.push(eben([auf(a, b, s - 0.3, 1.1), auf(a, b, s + 0.3, 1.1), auf(a, b, s + 0.3, -1.1), auf(a, b, s - 0.3, -1.1)])); },
  bau(grp, key) { if (key !== KEY) return; raeumen(grp, ORTE); grp.add(altbau(), rotbau(), bade()); },
};
