// Opel-Autohaus an der Westfalenstraße/Merkureck in Hiltrup nach Foto (KartaView 2021) und Luftbild (Nutzer 31.12.): verglaster Ausstellungsraum unter
// dunkelgrauer Attika mit gelben Schildern, Würfel mit Blitz auf dem Dach, gelbe Fahnen, helle Werkstatthalle dahinter. Umbau beim Laden, Kachel unverändert.
import * as THREE from 'three';
import { Bau, TEX, MASS, lang, auf, versatz, bild, glas } from './theater.js';
const E = [[378.6, 5454.3], [376.6, 5448.7], [373.7, 5440.8], [377.6, 5432.1], [387.2, 5428.6], [393.5, 5431.4], [397.3, 5442], [396.4, 5444.4], [395.1, 5447.7], [385.9, 5451.1]];   // Dachkante, im Uhrzeigersinn
const I = [[378.7, 5454.3], [376.6, 5448.7], [380.5, 5447.3], [377.2, 5438.5], [379.2, 5433.7], [387.7, 5430.6], [392.1, 5432.5], [396.4, 5444.4], [395.1, 5447.8]];   // Glaswände
const H = [[378.6, 5454.3], [385.9, 5451.1], [392.4, 5468.8], [365, 5478.8], [358.7, 5461.5]];   // Werkstatthalle
const NACHBAR = [[395.1, 5447.7], [385.9, 5451.1], [392.4, 5468.8]];   // Wand des höheren Hauses dahinter, bleibt
const GELB = '#f7d400', GRAU = '#4b4f53', U = 3.3, O = 4.75, h3 = (p, y) => [p[0], y, p[1]];
function blitz(g, x, y, r, f) { g.strokeStyle = f; g.fillStyle = f; g.lineWidth = r * 0.17; g.beginPath(); g.arc(x, y, r * 0.8, 0, 7); g.stroke(); g.beginPath(); [[-1.25, 0.1], [0.05, 0.1], [-0.3, -0.14], [1.25, -0.1], [-0.05, -0.1 + 0.02], [0.3, 0.14]].forEach(([a, b], i) => i ? g.lineTo(x + a * r, y - b * r) : g.moveTo(x + a * r, y - b * r)); g.closePath(); g.fill();
  g.lineWidth = r * 0.15; g.lineJoin = 'miter'; g.beginPath(); g.moveTo(x - r * 1.15, y - r * 0.1); g.lineTo(x + r * 0.28, y - r * 0.1); g.lineTo(x - r * 0.28, y + r * 0.1); g.lineTo(x + r * 1.15, y + r * 0.1); g.stroke(); }
const wort = (g, t, x, y, gr, f, art = 'center') => { g.fillStyle = f; g.font = `800 ${gr}px "Barlow", "Arial", sans-serif`; g.textAlign = art; g.textBaseline = 'middle'; g.fillText(t, x, y); };
Object.assign(TEX, {
  opSchild: () => bild(1024, 128, (R, g) => { R('#3a3d40', 0, 0, 1024, 128); R(GELB, 6, 6, 1012, 116); blitz(g, 150, 64, 44, '#2b2d2f'); wort(g, 'OPEL', 400, 68, 88, '#2b2d2f'); wort(g, 'Brüning', 730, 68, 70, '#2b2d2f'); }),
  opTor: () => bild(512, 256, (R, g) => { R(GELB, 0, 0, 512, 256); g.strokeStyle = '#2b2d2f'; g.lineWidth = 12; g.beginPath(); g.arc(256, 268, 196, Math.PI, 0); g.stroke(); g.beginPath(); g.arc(256, 268, 118, Math.PI, 0); g.stroke(); [...'OPEL'].forEach((b, i) => { const w = (-0.54 + i * 0.36); g.save(); g.translate(256 + Math.sin(w) * 157, 268 - Math.cos(w) * 157); g.rotate(w); wort(g, b, 0, 0, 58, '#2b2d2f'); g.restore(); }); glas(R, g, 196, 150, 58, 106, '#5d6b72', '#1f262a'); glas(R, g, 258, 150, 58, 106, '#5d6b72', '#1f262a'); }),
  opWuerfel: () => bild(256, 256, (R, g) => { R('#b9bec2', 0, 0, 256, 256); R('#c9cdd0', 8, 8, 240, 240); blitz(g, 128, 128, 84, '#4b5054'); }),
  opFahne: () => bild(128, 384, (R, g) => { R(GELB, 0, 0, 128, 384); blitz(g, 64, 78, 40, '#4a4a42'); for (let i = 0; i < 4; i++) R('rgba(120,96,0,.13)', 14 + i * 32, 0, 11, 384); }),
  opGlas: () => bild(512, 256, (R, g, r) => { R('#2f3336', 0, 0, 512, 256); for (let i = 0; i < 2; i++) { const x = i * 256 + 5; glas(R, g, x, 6, 246, 238, '#93a9b3', '#3a474e'); R('rgba(255,248,225,.55)', x + 30, 34, 60, 5); R('rgba(255,248,225,.55)', x + 150, 34, 60, 5); R('rgba(226,222,212,.35)', x, 196, 246, 48);
      const [f, f2] = i ? ['#b9bfc2', '#7f868a'] : ['#7a3432', '#4d2322'], a = x + 26, v = g.createLinearGradient(0, 140, 0, 214); v.addColorStop(0, f); v.addColorStop(1, f2); g.fillStyle = 'rgba(20,24,26,.35)'; g.beginPath(); g.ellipse(a + 98, 224, 104, 7, 0, 0, 7); g.fill();   // Wagen hinter Glas, gedämpft
      g.fillStyle = v; g.beginPath(); g.moveTo(a, 212); g.quadraticCurveTo(a - 3, 188, a + 10, 184); g.quadraticCurveTo(a + 34, 176, a + 54, 174); g.quadraticCurveTo(a + 78, 150, a + 104, 149); g.quadraticCurveTo(a + 146, 147, a + 168, 158); g.quadraticCurveTo(a + 186, 172, a + 194, 180); g.quadraticCurveTo(a + 199, 196, a + 195, 212); g.closePath(); g.fill();
      g.fillStyle = '#262f34'; g.beginPath(); g.moveTo(a + 64, 174); g.quadraticCurveTo(a + 84, 155, a + 106, 154); g.quadraticCurveTo(a + 142, 152, a + 160, 162); g.lineTo(a + 170, 174); g.closePath(); g.fill(); R(f2, a + 112, 153, 4, 22); R('rgba(255,255,255,.3)', a + 12, 185, 14, 5); R('rgba(0,0,0,.25)', a + 4, 205, 190, 6);
      for (const q of [38, 156]) { g.fillStyle = '#181a1c'; g.beginPath(); g.arc(a + q, 210, 17, 0, 7); g.fill(); g.fillStyle = '#7d8488'; g.beginPath(); g.arc(a + q, 210, 11, 0, 7); g.fill(); g.fillStyle = '#33383b'; g.beginPath(); g.arc(a + q, 210, 4, 0, 7); g.fill(); } g.globalAlpha = 0.3; R('#4b5b63', x, 6, 246, 238); g.globalAlpha = 0.16; g.fillStyle = '#fff'; g.beginPath(); g.moveTo(x + 60, 6); g.lineTo(x + 120, 6); g.lineTo(x + 40, 244); g.lineTo(x - 0, 244); g.closePath(); g.fill(); g.globalAlpha = 1; } }),
  opAttika: () => bild(256, 128, (R) => { R('#56595d', 0, 0, 256, 128); for (let i = 0; i < 4; i++) { R('#43464a', i * 64, 0, 3, 128); R('#63676b', i * 64 + 3, 0, 2, 128); } R('#3c3f42', 0, 0, 256, 7); R('#73777b', 0, 120, 256, 8); }),
  opRoll: () => bild(256, 256, (R, g) => { R('#dfe1e0', 0, 0, 256, 256); for (let y = 0; y < 256; y += 32) R('#b9bdbd', 0, y, 256, 4); for (let i = 0; i < 4; i++) glas(R, g, 12 + i * 60, 76, 48, 40, '#7f939c', '#38444a'); }),
});
MASS.opAttika = [4, 1.45];
const FAHNEN = [[368.8, 5420.6], [370.2, 5417.6], [371.6, 5414.6]];   // zwischen den geparkten Wagen an der Westfalenstraße
function bauen() {
  const B = new Bau(), n = E.length, V = (k, a, b, s0, s1, y0, y1, t) => B.viereck(k, h3(auf(a, b, s1, t), y0), h3(auf(a, b, s0, t), y0), h3(auf(a, b, s0, t), y1), h3(auf(a, b, s1, t), y1));
  // Dach, Attika, Untersicht
  B.flaeche(E, O - 0.25, '#6f7472'); B.flaeche(E, U, '#d8d8d3');
  for (let i = 0; i < 8; i++) { const a = E[i], b = E[i + 1], l = lang(a, b); B.viereck('opAttika', h3(a, U), h3(b, U), h3(b, O), h3(a, O), '#fff', [0, 0, Math.max(1, Math.round(l / 4)), 1]); }
  const J = versatz(E, -0.3); for (let i = 0; i < 8; i++) { B.viereck('glatt', h3(E[i], O), h3(E[i + 1], O), h3(J[i + 1], O), h3(J[i], O), '#8a8e91'); B.viereck('glatt', h3(J[i], O - 0.25), h3(J[i + 1], O - 0.25), h3(J[i + 1], O), h3(J[i], O), '#5a5d60'); }
  // Glaswände mit Sockel
  for (let i = 0; i + 1 < I.length; i++) { const a = I[i], b = I[i + 1], l = lang(a, b); if (i < 2) { B.wand('naht', a, b, 0, U, '#eceae4'); continue; } B.wand('glatt', a, b, 0, 0.18, '#7b7d7c'); B.wand('opGlas', a, b, 0.18, U, '#fff', Math.max(1, Math.round(l / 5.6))); }
  for (const i of [2, 3, 4, 5, 6]) { const p = versatz(E, -0.45)[i]; B.kasten([p[0] - 0.09, p[1]], [p[0] + 0.09, p[1]], 0.18, 0, U, '#5d6266'); }
  // gelbes Eingangsportal im Norden, Schilder auf der Attika
  { const a = I[4], b = I[5], l = lang(a, b), s = l / 2 - 2.6; B.kasten(auf(a, b, s - 0.05, 0.16), auf(a, b, s + 5.25, 0.16), 0.3, 0, 2.95, '#d9bb00'); V('opTor', a, b, s, s + 5.2, 0.02, 2.92, 0.34); }
  for (const [i, m] of [[2, 7.4], [3, 7.4], [5, 7.4]]) { const a = E[i], b = E[i + 1], l = lang(a, b), s = (l - m) / 2; B.kasten(auf(a, b, s, 0.05), auf(a, b, s + m, 0.05), 0.12, U + 0.25, U + 1.2, '#3a3d40'); V('opSchild', a, b, s, s + m, U + 0.25, U + 1.2, 0.14); }
  // Lichtband und Würfel auf dem Dach
  { const a = [382, 5436], b = [386.3, 5448], s = (d, t) => auf(a, b, d, t), l = lang(a, b), y = O - 0.25; for (const t of [0.9, -0.9]) B.viereck('glatt', h3(s(0, t), y), h3(s(l, t), y), h3(s(l, 0), y + 1), h3(s(0, 0), y + 1), '#cfdcdc'); for (const d of [0, l]) B.viereck('glatt', h3(s(d, 0.9), y), h3(s(d, -0.9), y), h3(s(d, 0), y + 1), h3(s(d, 0), y + 1), '#e4e8e6'); for (let d = 1.6; d < l; d += 1.6) for (const t of [0.9, -0.9]) B.kasten(s(d, t), s(d, 0), 0.07, y, y + 0.06, '#8f9696', y + 0.98, y + 1.04); }
  { const c = [379.6, 5435.6], w = [[-0.8, -0.8], [0.8, -0.8], [0.8, 0.8], [-0.8, 0.8]].map(([x, z]) => [c[0] + x * 0.94 + z * 0.34, c[1] - x * 0.34 + z * 0.94]); B.kasten([c[0] - 0.12, c[1]], [c[0] + 0.12, c[1]], 0.24, O - 0.25, O + 0.5, '#6b6f72'); w.forEach((a, i) => { const b = w[(i + 1) % 4]; V('opWuerfel', a, b, 0, lang(a, b), O + 0.4, O + 2, 0); }); B.flaeche(w, O + 2, '#b9bec2'); B.flaeche(w, O + 0.4, '#8d9296'); }
  // Werkstatthalle: helle Blechwände, Rolltore zum Hof, Dach
  const T = 4.45; B.dach(H, T, '#7b807e', '#55595c', 0.35);
  for (const i of [2, 3, 4]) { const a = H[i], b = H[(i + 1) % 5], l = lang(a, b); B.wand('naht', a, b, 0, T, '#f1f0ec'); B.wand('glatt', auf(a, b, 0, 0.03), auf(a, b, l, 0.03), 0, 0.35, '#7d7f7e'); }
  { const a = H[4], b = H[0], l = lang(a, b); for (let k = 0; k < 4; k++) { const s = 1.4 + k * 4.9; B.kasten(auf(a, b, s - 0.12, 0.03), auf(a, b, s + 3.72, 0.03), 0.1, 0, 3.32, '#5b5f62'); V('opRoll', a, b, s, s + 3.6, 0.02, 3.2, 0.1); } B.kasten(auf(a, b, 0.2, 0.06), auf(a, b, l - 0.2, 0.06), 0.1, 3.6, 4.05, GELB); }
  { const a = H[3], b = H[4], l = lang(a, b); for (let s = 1.6; s + 2.4 < l; s += 3.9) { V('laden', a, b, s, s + 2.4, 1.5, 2.9, 0.05); } }
  // Fahnen an hohen Masten
  for (const [x, z] of FAHNEN) { B.kasten([x - 0.05, z], [x + 0.05, z], 0.1, 0, 8.6, '#d4d7d8'); B.kasten([x, z], [x + 1.25 * 0.94, z - 1.25 * 0.34], 0.05, 8.35, 8.4, '#d4d7d8'); let v = null; for (let k = 0; k <= 5; k++) { const s = 0.08 + k * 0.24, w = Math.sin(k * 1.25 + x) * 0.09, p = [x + s * 0.94 + w * 0.34, z - s * 0.34 + w * 0.94]; if (v) B.viereck('opFahne', h3(v, 4.9), h3(p, 4.9), h3(p, 8.35), h3(v, 8.35), '#fff', [(k - 1) / 5, 0, k / 5, 1]); v = p; } }
  return B;
}
const seg = (x, z, a, b) => { const dx = b[0] - a[0], dz = b[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz))); return Math.hypot(x - a[0] - dx * t, z - a[1] - dz * t); };
const innen = (P, x, z) => { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const [a, b] = P[i], [d, e] = P[j]; if ((b > z) !== (e > z) && x < (d - a) * (z - b) / (e - b) + a) c = !c; } return c; };
const in1 = (x, z) => [E, H].some(P => innen(P, x, z) || P.some((a, i) => seg(x, z, a, P[(i + 1) % P.length]) < 0.6)), wand = (x, z) => seg(x, z, NACHBAR[0], NACHBAR[1]) < 0.2 || seg(x, z, NACHBAR[1], NACHBAR[2]) < 0.2;
function weg(grp) {   // alte Halle und altes Vordach; das höhere Haus dahinter bleibt
  grp.traverse(m => { const X = m.isMesh && m.geometry.index; if (!X) return; const p = m.geometry.attributes.position.array, a = X.array, neu = []; let k = 0;
    for (let i = 0; i < a.length; i += 3) { const V = [a[i] * 3, a[i + 1] * 3, a[i + 2] * 3]; if (V.every(o => p[o] > 357 && p[o] < 399 && p[o + 2] > 5427 && p[o + 2] < 5481) && V.some(o => p[o + 1] > 0.5) && V.every(o => p[o + 1] < 4.9 && in1(p[o], p[o + 2])) && !V.every(o => wand(p[o], p[o + 2]))) k++; else neu.push(a[i], a[i + 1], a[i + 2]); }
    if (k) m.geometry.setIndex(new THREE.BufferAttribute(new Uint32Array(neu), 1)); });
}
export const OPEL = {
  start(W) { const i = W.shops.findIndex(s => s[3] === 'Opel Brüning'); if (i >= 0) W.shops[i][3] = ''; },
  bau(grp, key) { if (key !== 't_11_8') return; weg(grp); const B = bauen(), G = B.gruppe('opel'), N = Object.keys(B.M); G.children.forEach((m, i) => { if (/^op(Schild|Wuerfel|Tor|Glas)$/.test(N[i])) { m.material.emissive.set('#ffffff'); m.material.emissiveMap = m.material.map; m.material.emissiveIntensity = N[i] === 'opGlas' ? 0.15 : 0.4; } }); grp.add(G); },
};
