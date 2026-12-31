// Schilderbrücken, Betonwände im Mittelstreifen und Lärmschutzwände an A 1, A 43, B 51 und B 54 nach Fahrerfotos (Nutzer 30.12.).
// Daten: ms/autobahn.json, erzeugt von patches/autobahn/berechnen.py. Betonwände umhüllen vorhandene Leitplanken (Kollision bleibt), Lärmschutzwände sperren in ihrer Höhe.
import * as THREE from 'three';
let D = {};
const _c = new THREE.Color(), TEX = new Map();
const flaechenMat = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide });
const glasMat = new THREE.MeshLambertMaterial({ color: '#bfd6d2', transparent: true, opacity: 0.42, side: THREE.DoubleSide, depthWrite: false });
function leinwand(b, h, f, dicht) {
  const c = document.createElement('canvas'); c.width = b; c.height = h; f(c.getContext('2d')); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; if (dicht) t.wrapS = THREE.RepeatWrapping; return t;
}
class Netz {
  constructor() { this.p = []; this.c = []; this.u = []; }
  farbe(f, h = 1) { _c.set(f); this.f = [_c.r * h, _c.g * h, _c.b * h]; return this; }
  viereck(a, b, c, d, uv) { const q = [a, b, c, a, c, d]; for (const v of q) { this.p.push(v[0], v[1], v[2]); this.c.push(...this.f); } if (uv) for (const i of [0, 1, 2, 0, 2, 3]) this.u.push(uv[i][0], uv[i][1]); }
  kasten(o, u, v, x0, x1, y0, y1, z0, z1) {   // o Fußpunkt [x, y, z], u quer (rechts), v längs
    const E = (x, y, z) => [o[0] + u[0] * x + v[0] * z, o[1] + y, o[2] + u[1] * x + v[1] * z], f = this.f, s = k => { this.f = f.map(q => q * k); };
    s(1); this.viereck(E(x0, y0, z0), E(x1, y0, z0), E(x1, y1, z0), E(x0, y1, z0)); this.viereck(E(x1, y0, z1), E(x0, y0, z1), E(x0, y1, z1), E(x1, y1, z1));
    s(0.88); this.viereck(E(x1, y0, z0), E(x1, y0, z1), E(x1, y1, z1), E(x1, y1, z0)); this.viereck(E(x0, y0, z1), E(x0, y0, z0), E(x0, y1, z0), E(x0, y1, z1));
    s(1.08); this.viereck(E(x0, y1, z0), E(x1, y1, z0), E(x1, y1, z1), E(x0, y1, z1)); if (y0 > 1) { s(0.7); this.viereck(E(x0, y0, z1), E(x1, y0, z1), E(x1, y0, z0), E(x0, y0, z0)); } this.f = f;
  }
  mesh(mat, schatten = true) {
    const g = new THREE.BufferGeometry(), n = this.p.length / 3; g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(this.c, 3));
    if (this.u.length) g.setAttribute('uv', new THREE.Float32BufferAttribute(this.u, 2)); g.setIndex([...Array(n).keys()]); g.computeVertexNormals(); g.computeBoundingSphere();
    const m = new THREE.Mesh(g, mat); m.matrixAutoUpdate = false; m.castShadow = schatten; m.receiveShadow = true; m.name = 'autobahn'; return m;
  }
}
// ---------- Schilder
const GRUND = { blau: ['#0f4fa8', '#ffffff'], gelb: ['#f5b400', '#111111'], spur: ['#f4f4f0', '#111111'], tafel: ['#e4e6e4', '#111111'], aus: ['#3a3d40', '#111111'] };
function pfeil(g, x, y, h, schraeg) { g.save(); g.translate(x, y); if (schraeg) g.rotate(Math.PI / 4); g.beginPath(); g.moveTo(0, h / 2); g.lineTo(0, -h * 0.3); g.lineWidth = h * 0.17; g.stroke(); g.beginPath(); g.moveTo(-h * 0.32, -h * 0.08); g.lineTo(0, -h / 2); g.lineTo(h * 0.32, -h * 0.08); g.fill(); g.restore(); }
function schildBild([art, b, h, zeilen, zeichen]) {
  const M = 56, W = Math.round(b * M), H = Math.round(h * M), [grund, schrift] = GRUND[art];
  return leinwand(W, H, g => {
    g.fillStyle = art === 'aus' ? '#8d9295' : schrift; g.fillRect(0, 0, W, H); g.fillStyle = grund; g.fillRect(4, 4, W - 8, H - 8); g.fillStyle = g.strokeStyle = schrift; g.textBaseline = 'middle'; g.textAlign = 'center';
    if (art === 'aus') { g.fillStyle = '#17191b'; const n = Math.max(2, Math.round(b / 1.7)); for (let i = 0; i < n; i++) g.fillRect(10 + i * (W - 14) / n, 10, (W - 14) / n - 6, H - 20); return; }
    if (art === 'tafel') { g.fillStyle = '#1c2023'; g.fillRect(14, 14, W - 28, H * 0.2); g.fillRect(14, H * 0.27, W - 28, H * 0.56); g.fillStyle = schrift; g.font = `bold ${H * 0.09 | 0}px Arial, sans-serif`; g.fillText(zeilen[0], W / 2, H * 0.91); return; }
    if (art === 'spur') { g.lineCap = 'butt'; const linie = (...P) => { g.lineWidth = W * 0.06; g.beginPath(); P.forEach(([x, y], i) => i ? g.lineTo(W * x, H * y) : g.moveTo(W * x, H * y)); g.stroke(); }, spitze = (x, y, w) => { g.save(); g.translate(W * x, H * y); g.rotate(w); g.beginPath(); g.moveTo(0, -W * 0.11); g.lineTo(W * 0.085, W * 0.07); g.lineTo(-W * 0.085, W * 0.07); g.fill(); g.restore(); }; for (const x of [0.52, 0.78]) { linie([x, 0.66], [x, 0.18]); spitze(x, 0.13, 0); } linie([0.2, 0.66], [0.2, 0.5], [0.36, 0.38]); spitze(0.39, 0.355, 0.95); g.lineWidth = 4; g.beginPath(); g.moveTo(4, H * 0.76); g.lineTo(W - 4, H * 0.76); g.stroke(); g.font = `bold ${H * 0.16 | 0}px Arial, sans-serif`; g.fillText(zeilen[0], W / 2, H * 0.88); return; }
    const spalten = Math.max(...zeilen.map(z => z.split('|').length), 1), teile = zeichen.split('|'), zh = H * 0.86 / (zeilen.length + (zeichen ? 1.15 : 0)), oben = H * 0.07;
    const an = spalten === 2 ? [0.3, 0.76] : [0.5], br = spalten === 2 ? [0.48, 0.38] : [0.9];
    zeilen.forEach((z, i) => z.split('|').forEach((t, s) => {
      if (!t) return; const weiss = t[0] === '['; if (weiss) t = '✈ ' + t.slice(1, -1); if (weiss && art === 'gelb') t = t.slice(2); let f = Math.min(zh * 0.74, H * 0.2); const F = () => { g.font = `bold ${f | 0}px Arial, Helvetica, sans-serif`; }; F(); if (weiss) { f *= 0.8; F(); }
      const w = g.measureText(t).width, max = W * br[s]; if (w > max) { f *= max / w; F(); } const x = W * an[s], y = oben + zh * (i + 0.5);
      if (weiss) { const q = g.measureText(t).width + 12; g.fillStyle = '#fff'; g.fillRect(x - q / 2, y - f * 0.62, q, f * 1.24); g.fillStyle = '#111'; } g.fillText(t, x, y + 1); g.fillStyle = schrift;
    }));
    if (zeichen) teile.forEach((t, s) => {
      const Z = t.trim().split(' ').filter(Boolean), y = H - zh * 0.72, f = Math.min(zh * 0.62, H * 0.17), i = teile.length === 2 ? s : 0; g.font = `bold ${f | 0}px Arial, sans-serif`;
      const w = Z.map(q => q === '^' || q === '/' ? f * 1.1 : /^[AB]\d/.test(q) ? g.measureText(q.slice(1)).width + f * 0.9 : g.measureText(q).width + 4), eng = Math.max(0.5, Math.min(1, W * (teile.length === 2 ? br[i] || 0.4 : 0.9) / (w.reduce((a, q) => a + q, 0) + (Z.length - 1) * f * 0.5)));
      const ges = w.reduce((a, q) => a + q, 0) + (Z.length - 1) * f * 0.5; g.save(); g.translate(W * (teile.length === 2 ? [0.3, 0.76][s] : 0.5), y); g.scale(eng, eng); let x = -ges / 2;
      Z.forEach((q, j) => { const m = x + w[j] / 2; if (q === '^' || q === '/') pfeil(g, m, 0, f * 1.35, q === '/'); else if (/^[AB]\d/.test(q)) { const gelb = q[0] === 'B'; g.fillStyle = gelb ? '#111' : '#fff'; g.fillRect(x, -f * 0.62, w[j], f * 1.24); g.fillStyle = gelb ? '#f5b400' : '#0f4fa8'; g.fillRect(x + 3, -f * 0.62 + 3, w[j] - 6, f * 1.24 - 6); g.fillStyle = gelb ? '#111' : '#fff'; g.fillText(q.slice(1), m, 1); g.fillStyle = schrift; } else g.fillText(q, m, 1); x += w[j] + f * 0.5; }); g.restore();
    });
    if (spalten === 2) { g.lineWidth = 3; g.beginPath(); g.moveTo(W * 0.55, H * 0.08); g.lineTo(W * 0.55, H * 0.92); g.stroke(); }
  });
}
function schildMat(s) { const k = JSON.stringify(s); let m = TEX.get(k); if (!m) TEX.set(k, m = new THREE.MeshLambertMaterial({ map: schildBild(s), emissive: '#ffffff', emissiveIntensity: 0.12 })); m.emissiveMap = m.map; return m; }
const STAHL = '#b9bec1', RUECK = '#8b9094';
function schilderbruecke(grp, N, q) {
  const [x, y, z] = q.a, f = q.f, r = [-f[1], f[0]], o = [x, y, z], ende = q.art === 'T' ? null : 6.7;   // u quer nach rechts, v in Fahrtrichtung (weg vom Betrachter)
  const breit = q.s.reduce((a, s) => a + s[1], 0) + (q.s.length - 1) * 0.6; N.farbe(STAHL);
  const box = (...a) => N.kasten(o, r, f, ...a); let links;
  if (q.art === 'P') {   // Portal mit Fachwerkriegel über die eigene Fahrbahn
    for (const p of [q.l, q.r]) { box(p - 0.22, p + 0.22, -2.5, 7.4, -0.1, 0.3); box(p - 0.22, p + 0.22, -2.5, 7.4, 0.9, 1.3); for (let h = 1.2; h < 6; h += 1.6) box(p - 0.08, p + 0.08, h, h + 0.12, 0.3, 0.9); box(p - 0.45, p + 0.45, -2.5, 0.5, -0.3, 1.5); }
    for (const [h, v] of [[6.1, -0.05], [7.25, -0.05], [6.1, 1.0], [7.25, 1.0]]) box(q.l, q.r, h, h + 0.17, v, v + 0.17);
    const n = Math.max(4, Math.round((q.r - q.l) / 1.9)); for (let i = 0; i <= n; i++) { const p = q.l + (q.r - q.l) * i / n; box(p - 0.05, p + 0.05, 6.1, 7.4, -0.02, 0.08); if (i % 2 === 0) box(p - 0.05, p + 0.05, 6.1, 6.2, 0, 1.1); }
    const platz = q.r - q.l - 1.2, eng = Math.min(1, platz / breit); links = q.s.length > 1 || q.s[0][1] > 6 ? q.r - 0.8 - breit * eng : (q.l + q.r) / 2 - breit * eng / 2; links = Math.max(q.l + 0.6, Math.min(links, (q.l + q.r) / 2 - breit * eng / 2 + 1)); q.eng = eng;
  } else if (q.art === 'K') {   // Ausleger vom rechten Rand
    const p = q.r; links = p - 1.6 - breit; box(p - 0.26, p + 0.26, -2.5, 6.95, 0, 0.5); box(p - 0.6, p + 0.6, -2.5, 0.35, -0.35, 0.85); box(links + 0.3, p, 6.4, 6.85, 0.05, 0.45); q.eng = 1;
  } else { links = q.r; q.eng = 1; for (const p of [q.r + 0.5, q.r + breit - 0.5]) box(p - 0.12, p + 0.12, -3, 6.2, 0.1, 0.34); }
  for (const s of q.s) {
    const b = s[1] * q.eng, h = s[2] * q.eng, unten = q.art === 'T' ? 1.4 : Math.max(4.95, ende - h / 2), v = -0.16, P = (a, c, t) => [x + r[0] * a + f[0] * t, y + c, z + r[1] * a + f[1] * t];
    N.farbe(RUECK); N.viereck(P(links + b, unten, v + 0.08), P(links, unten, v + 0.08), P(links, unten + h, v + 0.08), P(links + b, unten + h, v + 0.08)); for (let i = 1; i < b; i += 1.4) N.kasten(o, r, f, links + i - 0.04, links + i + 0.04, unten, unten + h, v + 0.08, v + 0.16); N.farbe(STAHL);
    const S = new Netz().farbe('#ffffff'); S.viereck(P(links, unten, v), P(links + b, unten, v), P(links + b, unten + h, v), P(links, unten + h, v), [[0, 0], [1, 0], [1, 1], [0, 1]]); const m = S.mesh(schildMat(s), false); m.receiveShadow = false; grp.add(m);
    links += b + 0.6 * q.eng;
  }
}
// ---------- Betonwand: Schrammbordprofil um die Leitplanke, 0,95 m hoch
function betonwand(N, s) {
  const [x0, z0, y0, x1, z1, y1, kappe] = s, dx = x1 - x0, dz = z1 - z0, l = Math.hypot(dx, dz) || 1, n = [-dz / l, dx / l], P = [[0.27, -0.12], [0.24, 0.12], [0.16, 0.34], [0.12, 0.96]];
  const A = (i, w) => [x0 + n[0] * P[i][0] * w, y0 + P[i][1], z0 + n[1] * P[i][0] * w], B = (i, w) => [x1 + n[0] * P[i][0] * w, y1 + P[i][1], z1 + n[1] * P[i][0] * w];
  for (const w of [1, -1]) for (let i = 0; i < 3; i++) { N.farbe('#a3a4a0', [0.72, 0.95, 0.9][i]); if (w > 0) N.viereck(A(i, w), B(i, w), B(i + 1, w), A(i + 1, w)); else N.viereck(B(i, w), A(i, w), A(i + 1, w), B(i + 1, w)); }
  N.farbe('#b6b7b3'); N.viereck(A(3, 1), B(3, 1), B(3, -1), A(3, -1)); N.farbe('#a3a4a0', 0.85); if (kappe & 1) N.viereck(A(0, 1), A(3, 1), A(3, -1), A(0, -1)); if (kappe & 2) N.viereck(B(0, 1), B(0, -1), B(3, -1), B(3, 1));
}
// ---------- Lärmschutzwände: ein Bild mit vier Streifen (Graffiti-Beton, Ranken, dunkle Rippen, Beton mit Bewuchs)
let wandMat = null; const REIHE = { graffiti: 0, graffitirot: 0, gruen: 1, dunkel: 2, pfosten: 2, bewachsen: 3 }, STUECK = 24;
function wandBild() {
  let s = 7; const z = () => (s = (s * 16807) % 2147483647) / 2147483647;
  return leinwand(1024, 512, g => {
    const R = (f, x, y, b, h) => { g.fillStyle = f; g.fillRect(x, y, b, h); };
    R('#b4b3ab', 0, 0, 1024, 128); R('#c6cbc6', 0, 0, 1024, 30); for (let x = 0; x < 1024; x += 128) R('#8f8f88', x, 0, 4, 128); R('#9b9a92', 0, 30, 1024, 3);
    const F = ['#3f7fae', '#c2557a', '#4fa06a', '#d59a3a', '#6c5a9c', '#d9d9d4', '#33373b', '#58b0b4'];   // erfundene Farbflächen, keine echten Schriftzüge
    for (let x = 8; x < 1000;) {   // Gruppen aus schrägen Balken und Bögen
      const n = 3 + (z() * 4 | 0), b = 15 + z() * 9, h = 34 + z() * 26, f = F[z() * 8 | 0], r = F[z() * 8 | 0], q = (z() - 0.5) * 14; g.lineJoin = g.lineCap = 'round';
      for (const [w, c] of [[15, '#26292d'], [8, f], [2, r]]) { g.lineWidth = w; g.strokeStyle = c; let t = s; for (let k = 0; k < n; k++) { const m = x + 10 + k * b, y = 118, o = y - h * (0.75 + ((t = t * 16807 % 2147483647) % 100) / 400); g.beginPath(); if (t % 3 === 0) { g.moveTo(m, y); g.lineTo(m + q, o); g.lineTo(m + b * 0.6 + q, o + 4); g.lineTo(m + 2, (y + o) / 2); } else if (t % 3 === 1) g.ellipse(m + b * 0.3 + q / 2, (y + o) / 2, b * 0.36, (y - o) / 2, 0, 0, 7); else { g.moveTo(m, o); g.lineTo(m + b * 0.3, y); g.lineTo(m + b * 0.7 + q, o); } g.stroke(); } }
      z(); x += n * b + 16 + z() * 50;
    }
    const laub = (y, h, n, w) => { for (let i = 0; i < n; i++) { const q = z(); g.fillStyle = w[i % w.length]; g.beginPath(); const x = z() * 1024, r = 1.5 + z() * 2.5; g.ellipse(x, y + 5 + q * (h - 10), r, r * 1.5, z() * 3, 0, 7); g.fill(); } };
    R('#4a5f30', 0, 128, 1024, 128); laub(128, 128, 9000, ['#546b36', '#40552b', '#617a3e', '#4a6030', '#6f7440', '#384a26']); for (let i = 0; i < 9; i++) { const x = z() * 980; g.fillStyle = 'rgba(70,52,34,.35)'; g.fillRect(x, 134, 8 + z() * 30, 116); } R('#3a4a28', 0, 250, 1024, 6);
    R('#3d3b38', 0, 256, 1024, 128); for (let x = 0; x < 1024; x += 16) R(x % 32 ? '#33312f' : '#474541', x, 256, 7, 128); R('#a5a196', 0, 256, 1024, 12);
    R('#8b887e', 0, 384, 1024, 128); for (let x = 0; x < 1024; x += 128) R('#6d6b63', x, 384, 4, 128); for (let i = 0; i < 46; i++) { const x = z() * 1000, b = 20 + z() * 70, h = 20 + z() * 80, w = z() < 0.6; for (let k = 0; k < 90; k++) { const v = Math.pow(z(), 1.6) * h; g.fillStyle = ['#4a5c2f', '#5d6f38', '#3c4b28', '#5a5a38'][k % 4]; g.beginPath(); g.ellipse(x + (z() - 0.5) * b * (1 - v / h * 0.6), w ? 506 - v : 392 + v, 2 + z() * 2.5, 3 + z() * 3, z() * 3, 0, 7); g.fill(); } } R('#77746b', 0, 384, 1024, 5);
  }, true);
}
function laermwand(grp, N, W, G, [art, h, P], grund) {
  let weg = 0; const reihe = REIHE[art], glas = art === 'glas', abstand = glas ? 4 : art === 'pfosten' ? 6 : 5, bem = art.startsWith('graffiti') || art === 'pfosten' || glas; let naechster = 0;
  for (let i = 0; i + 1 < P.length; i++) {
    const a = P[i], b = P[i + 1], dx = b[0] - a[0], dz = b[2] - a[2], l = Math.hypot(dx, dz); if (l < 0.05) continue; const v = [dx / l, dz / l], r = [-v[1], v[0]], d = glas ? 0.04 : 0.17;
    const ya = a[1], yb = b[1], fuss = (y, g) => (g < y - 2.2 ? y : Math.min(y, g)) - 0.6, ua = fuss(ya, grund(a[0], a[2])), ub = fuss(yb, grund(b[0], b[2])),   /* auf Brücken endet der Sockel am Deck, sonst steht eine Mauer auf der Straße darunter (Nutzer 31.12.) */ Q = (p, y, s) => [p[0] + r[0] * s, y, p[2] + r[1] * s];
    if (glas) { G.farbe('#ffffff'); G.viereck(Q(a, ya + 0.9, 0), Q(b, yb + 0.9, 0), Q(b, yb + h, 0), Q(a, ya + h, 0)); N.farbe('#a19d92'); for (const s of [-0.13, 0.13]) N.viereck(Q(a, ua, s), Q(b, ub, s), Q(b, yb + 0.9, s), Q(a, ya + 0.9, s)); N.viereck(Q(a, ya + 0.9, -0.13), Q(b, yb + 0.9, -0.13), Q(b, yb + 0.9, 0.13), Q(a, ya + 0.9, 0.13)); }
    else {
      const u0 = weg / STUECK, u1 = (weg + l) / STUECK, o = 1 - reihe / 4 - 0.004, m = 1 - (reihe + 1) / 4 + 0.004; W.farbe('#ffffff');
      for (const s of [-d, d]) { W.viereck(Q(a, ya, s), Q(b, yb, s), Q(b, yb + h, s), Q(a, ya + h, s), [[u0, m], [u1, m], [u1, o], [u0, o]]); N.farbe('#8d8a81'); N.viereck(Q(a, ua, s), Q(b, ub, s), Q(b, yb, s), Q(a, ya, s)); }
      N.farbe(art === 'gruen' ? '#5f7a35' : '#b1ada2'); N.viereck(Q(a, ya + h, -d), Q(b, yb + h, -d), Q(b, yb + h, d), Q(a, ya + h, d));
      for (const [p, y, u, da] of [[a, ya, ua, i === 0], [b, yb, ub, i + 2 === P.length]]) if (da) N.viereck(Q(p, u, -d), Q(p, u, d), Q(p, y + h, d), Q(p, y + h, -d));
    }
    if (bem) for (; naechster <= weg + l; naechster += abstand) { const t = (naechster - weg) / l, o = [a[0] + dx * t, ya + (yb - ya) * t, a[2] + dz * t], b2 = art === 'pfosten' ? 0.22 : 0.09; N.farbe(art === 'pfosten' ? '#aaa598' : '#8f9698'); N.kasten(o, r, v, -d - 0.1, d + 0.1, -0.6, h + (art === 'pfosten' ? 0.05 : 0.02), -b2, b2); if (art === 'graffitirot') { N.farbe('#c9402c'); N.kasten(o, r, v, -d - 0.13, d + 0.13, h - 0.7, h + 0.06, -0.13, 0.13); } }
    weg += l;
  }
}
export const AUTOBAHN = {
  async start(url) { try { const r = await fetch(url); if (r.ok) D = await r.json(); } catch (e) { console.warn('autobahn.json', e); } },
  sperren() { const c = {}; for (const k in D) { const L = []; for (const [, h, P] of D[k].w || []) for (let i = 0; i + 1 < P.length; i++) { const a = P[i], b = P[i + 1]; L.push([a[0], a[2], b[0], b[2], Math.min(a[1], b[1]) - 1, Math.max(a[1], b[1]) + h]); } if (L.length) c[k] = L; } return { c }; },
  bau(grp, key, grund) {
    const q = D[key]; if (!q) return; const N = new Netz(), W = new Netz(), G = new Netz();
    for (const s of q.b || []) betonwand(N, s); for (const w of q.w || []) laermwand(grp, N, W, G, w, grund); for (const p of q.p || []) schilderbruecke(grp, N, p);
    if (N.p.length) grp.add(N.mesh(flaechenMat)); if (W.p.length) { wandMat ||= new THREE.MeshLambertMaterial({ map: wandBild(), side: THREE.DoubleSide }); grp.add(W.mesh(wandMat)); }
    if (G.p.length) { const m = G.mesh(glasMat, false); m.receiveShadow = false; grp.add(m); }
  },
  get daten() { return D; },
};
