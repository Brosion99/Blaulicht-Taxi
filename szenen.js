// Zufallsszenen am Straßenrand (Nutzer 29.12.): Lieferwagen, die be- und entladen werden, Leute, die sich unterhalten, und anderes Leben in der Stadt.
// Es sind keine Einsätze. Je 100-m-Feld entscheidet ein Würfel (Dichte wie bei den anderen Leuten nach der Bebauung), ob und welche Szene dort läuft;
// neu gewürfelt wird erst, wenn man weg war. Im Mehrspieler hängt der Würfel an der Lage und der gemeinsamen Uhr, damit alle dieselben Szenen sehen.
// Jede Bewegung ist eine reine Funktion der Zeit (Klasse Ablauf). Eingebaut in game.js: SZ.init, SZ.bild, SZ.kontakt, SZ.seite.
import * as THREE from 'three';
const PI = Math.PI, V3 = THREE.Vector3, M4 = THREE.Matrix4, klemm = (v, a, b) => Math.max(a, Math.min(b, v));
let X = null, GEO = null, PMESH = null;
const FELD = 100, felder = new Map(), CAP = 16;
function wuerfel(a, b) { let h = Math.imul(a + 1, 374761393) ^ Math.imul(b + 7, 668265263); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; }
const feldNr = (x, z) => Math.floor(x / FELD) * 100000 + Math.floor(z / FELD);

// ------------------------------------------------------------ Bauteile
const K = (w, h, d, x, y, z, c, ry = 0, rx = 0, rz = 0) => X.colored(X.at(new THREE.BoxGeometry(w, h, d), x, y, z, ry, rx, rz), c);
const Z = (r1, r2, h, x, y, z, c, ry = 0, rx = 0, rz = 0, n = 10) => X.colored(X.at(new THREE.CylinderGeometry(r1, r2, h, n), x, y, z, ry, rx, rz), c);
const B = (r, x, y, z, c) => X.colored(X.at(new THREE.SphereGeometry(r, 8, 6), x, y, z), c);
function platte(pts, dicke, x, c) {   // Seitenprofil [z, y] als Platte, Mitte bei x
  const s = new THREE.Shape(); pts.forEach(([z, y], i) => i ? s.lineTo(-z, y) : s.moveTo(-z, y));
  const g = new THREE.ExtrudeGeometry(s, { depth: dicke, bevelEnabled: false }).toNonIndexed(); g.translate(0, 0, -dicke / 2); g.rotateY(PI / 2); g.translate(x, 0, 0); return X.colored(g, c);
}
function viereck(a, b, c, d, col) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([...a, ...b, ...c, ...a, ...c, ...d], 3)); g.computeVertexNormals(); return X.colored(g, col); }
const bogen = (z, r, y) => { const l = []; for (let k = 0; k <= 8; k++) { const t = k / 8 * PI; l.push([z - Math.cos(t) * r, Math.max(y, 0.34 + Math.sin(t) * r)]); } return l; };   // Radlauf im Profil, von vorn (-z) nach hinten
function raeder(W, achsen, r, zwilling = 0) {
  const l = []; for (const sx of [-1, 1]) achsen.forEach((z, i) => { const b = i && zwilling ? 0.42 : 0.23; l.push(Z(r, r, b, sx * (W / 2 - b / 2 - 0.01), r, z, '#141518', 0, 0, PI / 2, 14), Z(r * 0.58, r * 0.58, b + 0.012, sx * (W / 2 - b / 2 - 0.01), r, z, '#a7adb4', 0, 0, PI / 2, 10)); }); return l;
}
const FARBE = { kasten: '#b98a56', kasten2: '#a97a48', klebe: '#d8c49a' };
function karton(w, h, d, x = 0, y = 0, z = 0, c = FARBE.kasten) { return [K(w, h, d, x, y + h / 2, z, c), K(w + 0.004, 0.012, 0.07, x, y + h - 0.004, z, FARBE.klebe), K(0.07, h * 0.4, d + 0.004, x, y + h * 0.8, z, FARBE.klebe)]; }
// Kastenwagen (Sprinter-Klasse), Front bei -z, Hecktüren offen, Laderaum hohl
function kastenwagen(lack, streif, laden) {
  const L = 5.9, W = 2.0, v = -L / 2, h = L / 2, wand = h - 3.75, r = 0.34, hinten = h - 1.2, vorn = v + 0.95, l = [], dunkel = '#1b232d', innen = '#8d9196';
  const seite = [[h, 0.4], [h, 2.5], [h - 0.06, 2.58], [wand, 2.62], [wand, 0.4], ...bogen(hinten, 0.42, 0.4)];
  for (const s of [-1, 1]) {
    l.push(platte(seite, 0.05, s * (W / 2 - 0.025), lack), K(0.02, 1.7, 3.6, s * (W / 2 - 0.065), 1.6, h - 1.9, innen));
    l.push(K(0.012, 0.16, 3.5, s * W / 2, 1.02, h - 1.85, streif), K(0.03, 0.09, 3.2, s * W / 2, 0.62, h - 2.15, '#2a2d31'));
    l.push(viereck([s * 0.95, 1.6, wand - 0.12], [s * 0.93, 2.28, wand - 0.12], [s * 0.93, 2.28, v + 1.42], [s * 0.95, 1.6, v + 0.92], dunkel), viereck([s * 0.95, 1.6, v + 0.92], [s * 0.93, 2.28, v + 1.42], [s * 0.93, 2.28, wand - 0.12], [s * 0.95, 1.6, wand - 0.12], dunkel));
    l.push(K(0.012, 1.55, 0.015, s * 0.94, 1.45, wand - 0.02, '#33383d'), K(0.012, 0.035, 0.16, s * 0.945, 1.42, wand - 0.2, '#1d1f22'), K(0.12, 0.3, 0.1, s * 1.08, 1.78, v + 0.98, '#1d1f22'));
    l.push(K(0.34, 0.2, 0.05, s * 0.68, 1.02, v + 0.015, '#eef2f4'), K(0.1, 0.36, 0.04, s * 0.93, 1.05, h + 0.01, '#a3121a'));
    // Türflügel, gut 100 Grad aufgeschwenkt
    const t = X.merge([K(0.05, 1.95, 0.94, 0, 1.55, 0.47, lack), K(0.056, 0.5, 0.6, 0, 2.05, 0.47, dunkel), K(0.054, 1.0, 0.7, 0, 1.2, 0.47, innen)]); t.rotateY(s * 0.2); t.translate(s * (W / 2 - 0.02), 0, h); l.push(t);
  }
  const cab = [[wand, 0.4], [wand, 2.62], [v + 1.5, 2.55], [v + 0.82, 1.6], [v + 0.1, 1.28], [v, 1.12], [v, 0.45], [v + 0.06, 0.38], ...bogen(vorn, 0.42, 0.38)];
  l.push(platte(cab, 1.86, 0, lack), viereck([-0.88, 1.66, v + 0.83], [0.88, 1.66, v + 0.83], [0.82, 2.46, v + 1.405], [-0.82, 2.46, v + 1.405], dunkel));
  l.push(K(W, 0.05, 3.72, 0, 2.6, h - 1.87, lack), K(W - 0.1, 0.06, 3.72, 0, 0.62, h - 1.87, '#5b5f64'), K(W - 0.1, 1.95, 0.05, 0, 1.6, wand + 0.03, innen));
  l.push(K(0.9, 0.2, 0.05, 0, 0.98, v + 0.0, '#15181c'), K(1.9, 0.24, 0.14, 0, 0.5, v + 0.03, '#2a2d31'), K(1.96, 0.16, 0.14, 0, 0.5, h - 0.03, '#2a2d31'), K(0.52, 0.11, 0.02, 0, 0.62, v - 0.035, '#f2f2f2'), K(0.52, 0.11, 0.02, 0, 0.52, h + 0.05, '#f2f2f2'));
  l.push(...raeder(W, [vorn, hinten], r)); if (laden) for (const k of laden) l.push(...karton(...k));
  return X.merge(l);
}
// Möbelwagen (7,5 t): Fahrerhaus, Koffer offen, Rampe hinten
function moebelwagen(lack, plane) {
  const L = 7.0, W = 2.3, v = -L / 2, h = L / 2, kopf = v + 1.75, r = 0.42, l = [], dunkel = '#1b232d', b = h - kopf;
  l.push(platte([[kopf, 0.55], [kopf, 2.45], [v + 0.35, 2.45], [v + 0.02, 1.45], [v, 0.5], ...bogen(v + 1.0, 0.5, 0.5)], 2.1, 0, lack), viereck([-0.98, 1.5, v - 0.005], [0.98, 1.5, v - 0.005], [0.94, 2.3, v + 0.265], [-0.94, 2.3, v + 0.265], dunkel));
  for (const s of [-1, 1]) {
    l.push(viereck([s * 1.06, 1.5, kopf - 0.35], [s * 1.06, 2.25, kopf - 0.35], [s * 1.06, 2.25, v + 0.48], [s * 1.06, 1.5, v + 0.25], dunkel), viereck([s * 1.06, 1.5, v + 0.25], [s * 1.06, 2.25, v + 0.48], [s * 1.06, 2.25, kopf - 0.35], [s * 1.06, 1.5, kopf - 0.35], dunkel));
    l.push(K(0.05, 2.25, b - 0.1, s * (W / 2 - 0.025), 2.1, h - b / 2 + 0.05, plane), K(0.02, 2.1, b - 0.2, s * (W / 2 - 0.06), 2.1, h - b / 2 + 0.05, '#b9a98a'), K(0.12, 0.42, 0.1, s * 1.18, 1.9, v + 0.2, '#1d1f22'));
    l.push(K(0.34, 0.18, 0.05, s * 0.75, 0.82, v - 0.01, '#eef2f4'), K(0.2, 0.12, 0.05, s * 0.95, 0.75, h + 0.01, '#a3121a'), K(0.06, 0.3, b - 1.9, s * (W / 2 - 0.1), 0.7, h - b / 2 - 0.5, '#6b7076'));
  }
  l.push(K(W, 0.05, b - 0.1, 0, 3.22, h - b / 2 + 0.05, plane), K(W, 0.1, b - 0.1, 0, 0.93, h - b / 2 + 0.05, '#5b5f64'), K(W, 2.25, 0.05, 0, 2.1, kopf + 0.12, plane), K(0.8, 0.22, L - 1.5, 0, 0.72, 0.6, '#2a2d31'));
  l.push(K(2.1, 0.26, 0.14, 0, 0.5, v + 0.02, '#2a2d31'), K(1.0, 0.2, 0.04, 0, 1.05, v, '#15181c'), K(0.52, 0.11, 0.02, 0, 0.55, v - 0.06, '#f2f2f2'), K(0.52, 0.11, 0.02, 0, 0.62, h + 0.03, '#f2f2f2'));
  const ra = Math.atan2(0.93, 2.5); l.push(K(0.95, 0.05, Math.hypot(0.93, 2.5), 0, 0.485, h + 1.25, '#9aa0a6', 0, ra));   // Rampe
  l.push(...raeder(W, [v + 1.0, h - 1.6], r, 1));
  l.push(...karton(0.6, 0.5, 0.5, -0.75, 0.98, kopf + 0.6), ...karton(0.55, 0.45, 0.5, -0.75, 1.48, kopf + 0.6, FARBE.kasten2), ...karton(0.6, 0.6, 0.6, 0.7, 0.98, kopf + 0.6, FARBE.kasten2), K(0.45, 1.7, 0.9, 0.85, 1.83, kopf + 1.5, '#7a5a3a'));
  return X.merge(l);
}
// Müllwagen: Fahrerhaus, Aufbau, Schüttung hinten
function muellwagen() {
  const L = 8.0, W = 2.4, v = -L / 2, h = L / 2, kopf = v + 1.9, r = 0.46, o = '#e8730c', w = '#eceae4', dunkel = '#1b232d', l = [];
  l.push(platte([[kopf, 0.5], [kopf, 2.75], [v + 0.25, 2.75], [v, 1.35], [v, 0.45], ...bogen(v + 1.35, 0.54, 0.45)], 2.3, 0, o), viereck([-1.08, 1.4, v - 0.005], [1.08, 1.4, v - 0.005], [1.04, 2.5, v + 0.2], [-1.04, 2.5, v + 0.2], dunkel));
  l.push(platte([[h - 1.5, 0.95], [h - 1.5, 3.15], [kopf + 0.35, 3.15], [kopf + 0.15, 2.95], [kopf + 0.15, 0.95]], W, 0, w), platte([[h, 1.0], [h - 0.1, 1.5], [h - 0.75, 3.0], [h - 1.5, 3.15], [h - 1.5, 0.7], [h - 0.3, 0.7]], W - 0.02, 0, o));
  l.push(viereck([1.0, 1.05, h + 0.012], [1.0, 1.55, h - 0.1], [-1.0, 1.55, h - 0.1], [-1.0, 1.05, h + 0.012], '#15181c'), viereck([1.0, 1.55, h - 0.1], [1.0, 2.3, h - 0.425], [-1.0, 2.3, h - 0.425], [-1.0, 1.55, h - 0.1], '#15181c'));
  for (const s of [-1, 1]) {
    l.push(viereck([s * 1.155, 1.4, kopf - 0.3], [s * 1.155, 2.45, kopf - 0.3], [s * 1.155, 2.45, v + 0.32], [s * 1.155, 1.4, v + 0.15], dunkel), viereck([s * 1.155, 1.4, v + 0.15], [s * 1.155, 2.45, v + 0.32], [s * 1.155, 2.45, kopf - 0.3], [s * 1.155, 1.4, kopf - 0.3], dunkel));
    l.push(K(0.014, 0.5, 3.0, s * W / 2, 2.0, 0, o), K(0.014, 0.14, 1.2, s * W / 2, 1.2, h - 0.75, '#f2f2f2'), K(0.12, 0.45, 0.1, s * 1.27, 2.0, v + 0.05, '#1d1f22'), K(0.34, 0.18, 0.05, s * 0.82, 0.8, v - 0.01, '#eef2f4'), K(0.16, 0.3, 0.05, s * 1.06, 2.75, h - 0.58, '#a3121a'), K(0.05, 1.0, 0.05, s * 1.12, 1.7, h + 0.02, '#f0c419'));
  }
  l.push(K(0.9, 0.26, L - 1.2, 0, 0.72, 0.2, '#2a2d31'), K(2.3, 0.3, 0.14, 0, 0.5, v + 0.02, '#2a2d31'), K(1.7, 0.1, 0.14, 0, 0.92, h + 0.06, '#6b7076'), K(0.52, 0.11, 0.02, 0, 0.6, v - 0.06, '#f2f2f2'), K(0.52, 0.11, 0.02, 0, 0.62, h - 0.28, '#f2f2f2'));
  l.push(...raeder(W, [v + 1.35, h - 3.1, h - 1.85], r, 1)); return X.merge(l);
}
function fahrrad(c) {   // Vorderrad bei -z
  const rad = z => { const g = new THREE.TorusGeometry(0.33, 0.026, 5, 18); g.rotateY(PI / 2); return X.colored(X.at(g, 0, 0.35, z), '#141414'); }, speiche = z => [0, 1, 2].map(k => K(0.008, 0.62, 0.008, 0, 0.35, z, '#8d9399', 0, k * PI / 3));
  const rohr = (y0, z0, y1, z1, r = 0.04, f = c) => K(r, Math.hypot(y1 - y0, z1 - z0), r, 0, (y0 + y1) / 2, (z0 + z1) / 2, f, 0, Math.atan2(z1 - z0, y1 - y0));
  return X.merge([rad(-0.52), rad(0.52), ...speiche(-0.52), ...speiche(0.52), rohr(0.86, -0.4, 0.4, 0.05), rohr(0.86, -0.4, 0.82, 0.14), rohr(0.4, 0.05, 0.92, 0.17), rohr(0.35, 0.52, 0.8, 0.14, 0.03), rohr(0.4, 0.05, 0.35, 0.52, 0.03), rohr(0.35, -0.52, 1.05, -0.37, 0.035),
    K(0.12, 0.05, 0.25, 0, 0.95, 0.18, '#2a2018'), K(0.54, 0.03, 0.03, 0, 1.07, -0.36, '#202020'), K(0.05, 0.05, 0.1, -0.26, 1.07, -0.31, '#202020'), K(0.05, 0.05, 0.1, 0.26, 1.07, -0.31, '#202020'), K(0.15, 0.025, 0.42, 0, 0.75, 0.5, '#33373b')]);
}
function tonne(deckel) { return X.merge([X.colored(X.taperBox(0.44, 0.56, 0.86, 0.5, 0.66, 0.1), '#3b4148'), K(0.6, 0.06, 0.72, 0, 0.99, 0, deckel), K(0.5, 0.05, 0.05, 0, 0.97, 0.38, '#2c3137'), Z(0.1, 0.1, 0.06, -0.24, 0.1, 0.24, '#141414', 0, 0, PI / 2), Z(0.1, 0.1, 0.06, 0.24, 0.1, 0.24, '#141414', 0, 0, PI / 2)]); }
const kiste = (x, y, z, c) => [K(0.4, 0.28, 0.3, x, y + 0.14, z, c), ...[-0.12, 0, 0.12].flatMap(a => [-0.07, 0.07].map(b => Z(0.03, 0.035, 0.1, x + a, y + 0.32, z + b, '#3a5a34', 0, 0, 0, 6)))];
// alle Vorlagen, erst beim ersten Gebrauch gebaut
const VOR = {
  liefer: () => kastenwagen('#eef0f1', '#2f7d4a', [[0.6, 0.45, 0.5, -0.6, 0.65, 0.6], [0.55, 0.4, 0.5, -0.6, 1.1, 0.6, FARBE.kasten2], [0.6, 0.5, 0.55, 0.55, 0.65, 0.5, FARBE.kasten2], [0.5, 0.35, 0.5, 0.55, 1.15, 0.5], [0.6, 0.45, 0.5, -0.55, 0.65, 1.3]]),
  getraenke: () => kastenwagen('#35597f', '#e6c24a', [[0.6, 0.9, 0.5, -0.6, 0.65, 0.6, '#8a2f2a'], [0.6, 1.2, 0.5, 0.05, 0.65, 0.5, '#2f5d8a'], [0.6, 0.6, 0.5, 0.65, 0.65, 0.8, '#8a2f2a']]),
  paketwagen: () => kastenwagen('#d9a514', '#6b3f1d', [[0.7, 0.4, 0.5, -0.55, 0.65, 0.6], [0.45, 0.3, 0.4, -0.5, 1.05, 0.6, FARBE.kasten2], [0.6, 0.5, 0.5, 0.55, 0.65, 0.5], [0.4, 0.25, 0.4, 0.55, 1.15, 0.5, FARBE.kasten2], [0.5, 0.35, 0.45, -0.6, 0.65, 1.3, FARBE.kasten2], [0.45, 0.3, 0.4, 0.6, 0.65, 1.25]]),
  moebel: () => moebelwagen('#b33a2b', '#ece6d6'), muell: muellwagen,
  karton: () => X.merge(karton(0.46, 0.34, 0.38, 0, -0.17, 0)), paket: () => X.merge([...karton(0.4, 0.24, 0.3, 0, -0.12, 0, '#c79a62'), K(0.14, 0.005, 0.1, 0.09, 0.122, -0.06, '#f4f4f0')]),
  stapel: () => X.merge([...karton(0.55, 0.45, 0.45), ...karton(0.45, 0.35, 0.4, 0.03, 0.45, 0.02, FARBE.kasten2)]), kartons: () => X.merge([...karton(0.6, 0.45, 0.5), ...karton(0.5, 0.4, 0.45, 0.62, 0, 0.1, FARBE.kasten2), ...karton(0.5, 0.35, 0.45, 0.2, 0.45, 0.03)]),
  karre: () => X.merge([K(0.03, 1.25, 0.03, -0.17, 0.72, 0, '#b33a2b'), K(0.03, 1.25, 0.03, 0.17, 0.72, 0, '#b33a2b'), K(0.34, 0.03, 0.03, 0, 0.5, 0, '#b33a2b'), K(0.34, 0.03, 0.03, 0, 1.0, 0, '#b33a2b'), K(0.42, 0.02, 0.3, 0, 0.09, -0.16, '#8d9399'), Z(0.12, 0.12, 0.05, -0.24, 0.12, 0.06, '#141414', 0, 0, PI / 2), Z(0.12, 0.12, 0.05, 0.24, 0.12, 0.06, '#141414', 0, 0, PI / 2)]),
  kisten: () => X.merge([...kiste(0, 0.1, -0.18, '#8a2f2a'), ...kiste(0, 0.4, -0.18, '#8a2f2a'), ...kiste(0, 0.7, -0.18, '#2f5d8a')]),
  sofa: () => X.merge([K(0.8, 0.3, 1.8, 0, 0.0, 0, '#4d6b77'), K(0.2, 0.5, 1.8, -0.38, 0.2, 0, '#446069'), K(0.8, 0.42, 0.18, 0, 0.12, -0.9, '#446069'), K(0.8, 0.42, 0.18, 0, 0.12, 0.9, '#446069'), K(0.56, 0.12, 0.76, 0.08, 0.2, -0.4, '#5a7b88'), K(0.56, 0.12, 0.76, 0.08, 0.2, 0.4, '#5a7b88')]),
  kommode: () => X.merge([K(0.5, 0.8, 1.2, 0, 0.12, 0, '#8a6238'), ...[-0.12, 0.13, 0.38].flatMap(y => [K(0.012, 0.21, 1.1, 0.25, y, 0, '#a07646'), K(0.02, 0.03, 0.2, 0.262, y, 0, '#2a2018')])]),
  pflanze: () => X.merge([Z(0.18, 0.13, 0.3, 0, 0.15, 0, '#a4553a'), Z(0.02, 0.03, 0.5, 0, 0.5, 0, '#5a4332', 0, 0, 0, 5), B(0.28, 0, 0.9, 0, '#3f6b35'), B(0.2, 0.15, 0.72, 0.08, '#4a7a3d'), B(0.2, -0.14, 0.74, -0.05, '#386030')]),
  tonne: () => tonne('#2c3137'), tonneP: () => tonne('#2f5d9a'), tonneG: () => tonne('#d8b21c'),
  handy: () => X.merge([K(0.07, 0.14, 0.012, 0, 0, 0, '#16181b'), K(0.06, 0.12, 0.004, 0, 0, 0.007, '#9fc3e6')]), becher: () => X.merge([Z(0.04, 0.03, 0.11, 0, 0, 0, '#efe9dc', 0, 0, 0, 8), Z(0.043, 0.043, 0.015, 0, 0.06, 0, '#5a3b28', 0, 0, 0, 8)]), eis: () => X.merge([Z(0.028, 0.006, 0.12, 0, -0.02, 0, '#d8a25c', 0, 0, 0, 7), B(0.036, 0, 0.06, 0, '#f3c6cf'), B(0.03, 0, 0.1, 0, '#6b4632')]),
  zeitung: () => X.merge([K(0.3, 0.38, 0.006, -0.145, 0, 0, '#ecebe4', 0.3), K(0.3, 0.38, 0.006, 0.145, 0, 0, '#ecebe4', -0.3), ...[0.13, 0.04, -0.05, -0.13].flatMap(y => [K(0.22, 0.03, 0.003, -0.145, y, 0.006, '#9b9a94', 0.3), K(0.22, 0.03, 0.003, 0.145, y, 0.006, '#9b9a94', -0.3)])]),
  besen: () => X.merge([Z(0.014, 0.014, 1.5, 0, 0, 0, '#b58d55', 0, 0, 0, 6), K(0.42, 0.06, 0.07, 0, -0.74, 0, '#7a5a3a'), K(0.42, 0.1, 0.06, 0, -0.81, 0, '#8a2f2a')]), laub: () => X.merge([0, 1, 2, 3, 4, 5, 6].map(i => X.colored(X.at(new THREE.SphereGeometry(0.16, 6, 4).scale(1, 0.35, 1), Math.cos(i * 2.4) * 0.17 * (i > 0), 0.03, Math.sin(i * 2.4) * 0.17 * (i > 0)), ['#8a5a2b', '#a8752f', '#6b4a26'][i % 3]))),
  gitarre: () => X.merge([X.colored(X.at(new THREE.CylinderGeometry(0.17, 0.17, 0.09, 14), 0, 0, 0, 0, PI / 2), '#b9772f'), X.colored(X.at(new THREE.CylinderGeometry(0.13, 0.13, 0.09, 14), 0.2, 0, 0, 0, PI / 2), '#b9772f'), Z(0.045, 0.045, 0.004, 0.1, 0, -0.048, '#201510', 0, PI / 2), K(0.5, 0.05, 0.03, 0.55, 0, -0.03, '#4a2f1c'), K(0.13, 0.08, 0.025, 0.86, 0, -0.03, '#2a1c12'), K(0.03, 0.1, 0.012, -0.08, 0, -0.05, '#2a1c12')]),
  koffer: () => X.merge([K(0.42, 0.1, 1.15, 0, 0.05, 0, '#1d1d20'), K(0.36, 0.02, 1.08, 0, 0.1, 0, '#7a2630'), K(0.42, 0.42, 0.06, 0, 0.28, 0, '#1d1d20').rotateY(PI / 2).translate(-0.24, 0, 0), ...[0, 1, 2, 3, 4, 5].map(i => Z(0.02, 0.02, 0.006, -0.1 + (i * 37 % 20) / 90, 0.115, -0.3 + i * 0.12, i % 2 ? '#d9b23c' : '#c9ccd0', 0, 0, 0, 8))]),
  kamera: () => X.merge([K(0.14, 0.09, 0.06, 0, 0, 0, '#1a1b1e'), Z(0.035, 0.038, 0.07, 0, 0, -0.06, '#101113', 0, PI / 2), K(0.05, 0.025, 0.04, 0, 0.055, 0, '#1a1b1e')]),
  rad0: () => fahrrad('#2a4d7a'), rad1: () => fahrrad('#7a2626'), rad2: () => fahrrad('#2f3336'), kasten: () => X.merge([K(0.4, 0.16, 0.2, 0, 0.08, 0, '#b3261e'), K(0.36, 0.03, 0.03, 0, 0.2, 0, '#25282b')]),
  kinderwagen: () => X.merge([K(0.44, 0.2, 0.75, 0, 0.72, 0, '#2f3f55'), K(0.46, 0.3, 0.32, 0, 0.92, -0.2, '#26344a'), K(0.38, 0.06, 0.4, 0, 0.84, 0.14, '#e8e3d6'), K(0.025, 0.72, 0.025, -0.2, 0.42, 0.02, '#8d9399', 0, 0.7), K(0.025, 0.72, 0.025, 0.2, 0.42, 0.02, '#8d9399', 0, 0.7), K(0.025, 0.72, 0.025, -0.2, 0.42, 0.02, '#8d9399', 0, -0.7), K(0.025, 0.72, 0.025, 0.2, 0.42, 0.02, '#8d9399', 0, -0.7), K(0.44, 0.03, 0.03, 0, 1.02, 0.6, '#25282b'), K(0.025, 0.4, 0.025, -0.2, 0.9, 0.48, '#8d9399', 0, 0.7), K(0.025, 0.4, 0.025, 0.2, 0.9, 0.48, '#8d9399', 0, 0.7), ...[-0.24, 0.24].flatMap(x => [-0.27, 0.27].map(z => Z(0.13, 0.13, 0.04, x, 0.13, z, '#1b1c1e', 0, 0, PI / 2, 12)))]),
  tasche: () => X.merge([K(0.3, 0.3, 0.13, 0, -0.32, 0, '#d8c9a6'), K(0.015, 0.2, 0.015, -0.09, -0.1, 0, '#8a6a48'), K(0.015, 0.2, 0.015, 0.09, -0.1, 0, '#8a6a48'), K(0.04, 0.16, 0.04, 0.06, -0.12, 0, '#4a7a3d')]),
  hund: () => X.merge([K(0.2, 0.42, 0.24, 0, 0.32, 0.02, '#8a5a2b', 0, -0.55), K(0.18, 0.18, 0.22, 0, 0.62, -0.14, '#8a5a2b'), K(0.09, 0.08, 0.12, 0, 0.59, -0.28, '#2a1c10'), K(0.05, 0.1, 0.03, -0.08, 0.72, -0.1, '#5a3a1c'), K(0.05, 0.1, 0.03, 0.08, 0.72, -0.1, '#5a3a1c'), K(0.06, 0.34, 0.06, -0.06, 0.17, -0.14, '#8a5a2b'), K(0.06, 0.34, 0.06, 0.06, 0.17, -0.14, '#8a5a2b'), K(0.24, 0.12, 0.26, 0, 0.07, 0.12, '#7d5126'), K(0.04, 0.04, 0.26, 0.05, 0.05, 0.34, '#8a5a2b')]),
  eimer: () => X.merge([Z(0.15, 0.12, 0.28, 0, 0.14, 0, '#2f6fb0'), Z(0.135, 0.135, 0.01, 0, 0.26, 0, '#cfe4f2')]), abzieher: () => X.merge([Z(0.012, 0.012, 1.0, 0, 0.45, 0, '#c9ccd0', 0, 0, 0, 6), K(0.38, 0.05, 0.03, 0, 0.96, 0, '#25282b')]),
};
const geo = n => GEO[n] || (GEO[n] = VOR[n]());
const schilder = new Map();
function schild(txt, bg, fg) {
  let m = schilder.get(txt); if (m) return m; const c = document.createElement('canvas'); c.width = 512; c.height = 112; const g = c.getContext('2d'); g.fillStyle = bg; g.fillRect(0, 0, 512, 112); g.fillStyle = fg;
  let fs = 82; do { g.font = `700 ${fs}px Barlow Condensed, Arial Narrow, sans-serif`; fs -= 3; } while (g.measureText(txt).width > 490 && fs > 20); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, 256, 60);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; m = new THREE.MeshLambertMaterial({ map: t }); schilder.set(txt, m); return m;
}
const WAGEN = { liefer: { L: 5.9, W: 2.0, schild: ['Frischelieferung', '#eef0f1', '#2f7d4a', 2.4, 1.75, 1.1] }, getraenke: { L: 5.9, W: 2.0, schild: ['Getränkelieferung', '#35597f', '#f0e3b4', 2.4, 1.75, 1.1] }, paketwagen: { L: 5.9, W: 2.0, schild: ['Paketdienst', '#d9a514', '#5a3417', 2.2, 1.75, 1.1] },
  moebel: { L: 7.0, W: 2.3, schild: ['Umzüge', '#ece6d6', '#b33a2b', 3.4, 2.2, 0.95] }, muell: { L: 8.0, W: 2.4 } };

// ------------------------------------------------------------ Haltungen: [dy, Rumpf, Kopf x, Kopf y, linker Arm x, z, Ellbogen, rechter Arm x, z, Ellbogen, linke Hüfte, Knie, rechte Hüfte, Knie]; Arme und Hüften positiv = nach vorn
const S = Math.sin;
const HALT = {
  steh: (t, f) => [0, S(t * 0.7 + f) * 0.012, S(t * 0.31 + f) * 0.06, S(t * 0.23 + f * 3) * 0.35, 0.03, -0.06, 0.12, 0.03, 0.06, 0.12, 0, 0, 0, 0],
  rede: (t, f) => [0, S(t * 1.3 + f) * 0.03, S(t * 2.3 + f) * 0.09, S(t * 0.7 + f) * 0.2, 0.2 + S(t * 1.9 + f) * 0.18, -0.1, 0.9 + S(t * 2.7) * 0.35, 0.35 + S(t * 2.4 + f) * 0.3, 0.12, 1.1 + S(t * 3.1 + f) * 0.4, 0, 0, 0, 0],
  hoer: (t, f) => [0, 0, -0.03 + Math.max(0, S(t * 0.9 + f)) * S(t * 5) * 0.09, 0, 0.5, 0.25, 1.75, 0.5, -0.25, 1.65, 0, 0, 0, 0],   // Arme verschränkt, nickt ab und zu
  hoer2: (t, f) => [0, 0, -0.03 + Math.max(0, S(t * 0.8 + f)) * S(t * 5) * 0.09, S(t * 0.3 + f) * 0.15, 0.1, -0.22, 0.75, 0.05, 0.08, 0.15, 0, 0, 0, 0],
  lach: (t, f) => [0, 0.06 + S(t * 11) * 0.02, 0.12, 0, 0.15, -0.1, 0.5, 0.5, -0.1, 1.5, 0, 0, 0, 0],
  halt: (t, f) => [0, 0, 0, S(t * 0.25 + f) * 0.3, 0.55, -0.02, 0.55, 0.55, 0.02, 0.55, 0, 0, 0, 0],   // Lenker, Kinderwagen, Sackkarre
  handy: (t, f) => [0, 0, -0.45 + (S(t * 0.4 + f) > 0.92 ? 0.4 : 0), 0, 0.03, -0.05, 0.12, 0.55, -0.1, 1.55, 0, 0, 0, 0],
  trink: (t, f) => { const k = klemm(S(t * 0.6 + f) * 6 - 4.8, 0, 1); return [0, k * 0.05, k * 0.2, S(t * 0.3 + f) * 0.25 * (1 - k), 0.03, -0.05, 0.12, 0.35 + k * 0.55, -0.12 * k, 1.35 + k * 0.75, 0, 0, 0, 0]; },
  trag: () => [0, 0.05, 0, 0, 0.6, 0.03, 0.95, 0.6, -0.03, 0.95, 0, 0, 0, 0],
  trag2: () => [0, 0.03, 0, 0, 0.42, 0.02, 0.5, 0.42, -0.02, 0.5, 0, 0, 0, 0],   // schwere Möbel, tief gehalten
  greif: (t, f) => [-0.1, -0.5, -0.15, 0, 1.1, 0.02, 0.45 + S(t * 3) * 0.12, 1.15, -0.02, 0.4 + S(t * 3 + 1) * 0.12, 0.42, -0.75, 0.42, -0.75],
  heb: (t, f) => [0, -0.12, -0.2, 0, 0.95 + S(t * 2.2) * 0.2, 0.02, 0.75, 1.0 + S(t * 2.2 + 1.5) * 0.25, -0.02, 0.7, 0, 0, 0, 0],   // im Laderaum kramen
  klingel: () => [0, 0, 0, 0, 0.6, 0.1, 1.0, 1.35, -0.05, 0.12, 0, 0, 0, 0],
  gib: () => [0, -0.08, -0.05, 0, 1.0, 0.03, 0.4, 1.0, -0.03, 0.4, 0, 0, 0, 0],
  tipp: (t, f) => [0, 0, -0.4, 0, 0.5, 0.15, 1.35, 0.6, -0.2, 1.35 + S(t * 9) * 0.08, 0, 0, 0, 0],
  hocke: (t, f) => [-0.44, -0.2, -0.3, 0, 0.7, 0, 0.6 + S(t * 3.1) * 0.2, 0.8, 0, 0.55 + S(t * 4.2 + 1) * 0.25, 1.5, -1.5, 0.05, -1.6],
  sitz: (t, f) => [-0.33, 0.1, S(t * 0.3 + f) * 0.05, S(t * 0.21 + f) * 0.5, 0.55, 0.05, 0.55, 0.55, -0.05, 0.55, 1.5, -1.45, 1.5, -1.45],
  sitzRede: (t, f) => [-0.33, 0.08, S(t * 2.1 + f) * 0.07, 0, 0.55, 0.05, 0.6, 0.6 + S(t * 2.2 + f) * 0.3, 0.05, 1.1 + S(t * 2.9) * 0.4, 1.5, -1.45, 1.5, -1.45],
  sitzHandy: (t, f) => [-0.33, 0.06, -0.5, 0, 0.5, 0.05, 0.6, 0.6, -0.12, 1.45, 1.5, -1.45, 1.5, -1.45],
  lese: (t, f) => [-0.33, 0.1, -0.3 + S(t * 0.4) * 0.04, S(t * 0.55 + f) * 0.18, 0.75, 0, 0.95, 0.75, 0, 0.95, 1.5, -1.45, 1.55, -1.3],
  gitarre: (t, f) => [0, 0.04, -0.2 + S(t * 2.6) * 0.05, 0.25 + S(t * 0.6) * 0.15, 0.35, -0.75, 1.55 + S(t * 1.3) * 0.08, 0.15, 0.3, 1.3 + S(t * 10.4) * 0.14, S(t * 2.6) > 0 ? 0.04 : 0, 0, 0, 0],
  klatsch: (t, f) => { const k = Math.abs(S(t * 5.2 + f)); return [0, 0, S(t * 2.6) * 0.05, 0, 0.75, 0.05 + 0.22 * (1 - k), 1.05, 0.75, -0.05 - 0.22 * (1 - k), 1.05, 0, 0, 0, 0]; },
  foto: (t, f) => [0, 0.02, 0, 0, 1.05, 0.28, 1.15, 1.05, -0.28, 1.15, 0, 0, 0, 0],
  winkArm: (t) => [0, 0, 0, 0, 0.03, -0.06, 0.12, 0, 2.55 + S(t * 8) * 0.22, 0.25, 0, 0, 0, 0],
  pose: (t, f) => [0, 0.03, 0.04, S(f) * 0.2, 0.05, -0.08, 0.15, 0.1, 2.35, 0.3, 0, 0, 0, 0],
  arm: (t, f) => [0, 0.02, 0.05, 0, 0.25, -0.95, 0.35, 0.03, 0.06, 0.15, 0, 0, 0, 0],
  fege: (t, f) => [0, -0.16, -0.32, 0, 0.75 + S(t * 3.4) * 0.22, 0.32, 0.6, 0.95 + S(t * 3.4) * 0.22, -0.1, 0.35, 0.08, -0.08, -0.08, 0],
  wisch: (t, f) => [0, 0, 0.25, S(t * 1.4) * 0.15, 0.03, -0.06, 0.12, 2.1 + S(t * 2.8) * 0.28, S(t * 1.4) * 0.3, 0.45 - S(t * 2.8) * 0.2, 0, 0, 0, 0],
  zeig: (t, f) => [0, 0, 0, 0, 0.03, -0.06, 0.12, 1.45 + S(t * 1.5) * 0.08, 0.15, 0.1, 0, 0, 0, 0],
};

// ------------------------------------------------------------ Ablauf: Kette aus Stehen und Gehen in Szenenkoordinaten [a entlang der Straße, b zum Haus]; läuft im Kreis
class Ablauf {
  constructor(p, blick) { this.l = []; this.T = 0; this.S = 0; this.p = p; this.y = 0; this.r = blick ? [blick[0] - p[0], blick[1] - p[1]] : [1, 0]; norm(this.r); }
  steh(d, po = 'steh', blick, o = {}) { if (blick) this.r = norm([blick[0] - this.p[0], blick[1] - this.p[1]]); this.l.push({ t0: this.T, t1: this.T += d, p: this.p, q: this.p, r: this.r, s0: this.S, L: 0, y0: this.y, y1: this.y, po, ...o }); return this; }
  geh(ziele, o = {}) {   // Punkte [a, b, (Höhe über dem Boden)]
    for (const z of ziele) { const L = Math.hypot(z[0] - this.p[0], z[1] - this.p[1]), y1 = z[2] || 0; if (L < 0.02) continue; this.r = norm([z[0] - this.p[0], z[1] - this.p[1]]); this.l.push({ t0: this.T, t1: this.T += L / (o.v || 1.25), p: this.p, q: z, r: o.rueck ? [-this.r[0], -this.r[1]] : this.r, s0: this.S, L, y0: this.y, y1, po: 'gang', ...o }); this.S += L; this.p = z; this.y = y1; } return this;
  }
  bei(t) { const T = this.T; t = ((t % T) + T) % T; let a = 0, b = this.l.length - 1; while (a < b) { const m = (a + b) >> 1; if (this.l[m].t1 > t) b = m; else a = m + 1; } return [this.l[a], t]; }
}
const norm = v => { const l = Math.hypot(v[0], v[1]) || 1; v[0] /= l; v[1] /= l; return v; };
const _o = { a: 0, b: 0, y: 0, ra: 0, rb: 0, s: 0, v: 0, H: new Float32Array(14), k: null };
function lage(p, t) {   // Ort, Blick, Weg und Haltung zur Zeit t; an Übergängen über 0,6 s gemittelt, daher weiche Ecken und Bewegungen
  const A = p.ab, [k, u] = A.bei(t), o = _o; o.a = o.b = o.y = o.ra = o.rb = o.s = o.v = 0; o.H.fill(0); o.k = k;
  const W = 0.3, n = A.l.length === 1 || (u - W >= k.t0 && u + W <= k.t1) ? 1 : 7;
  for (let i = 0; i < n; i++) {
    const w = n === 1 ? 0 : (i - 3) * W / 3, [e, v] = n === 1 ? [k, u] : A.bei(t + w), f = (v - e.t0) / (e.t1 - e.t0), c = 1 / n;
    o.a += (e.p[0] + (e.q[0] - e.p[0]) * f) * c; o.b += (e.p[1] + (e.q[1] - e.p[1]) * f) * c; o.y += (e.y0 + (e.y1 - e.y0) * f) * c; o.ra += e.r[0] * c; o.rb += e.r[1] * c; o.v += e.L / (e.t1 - e.t0) * c;
    let s = e.s0 + e.L * f; if (n > 1) { const d = s - (k.s0 + k.L * (u - k.t0) / (k.t1 - k.t0)); if (d > A.S / 2) s -= A.S; else if (d < -A.S / 2) s += A.S; } o.s += s * c;
    const h = HALT[e.po === 'gang' ? (e.tr || 'steh') : e.po](t, p.f); for (let j = 0; j < 14; j++) o.H[j] += h[j] * c;
  }
  if (Math.abs(o.ra) + Math.abs(o.rb) < 1e-3) { o.ra = k.r[0]; o.rb = k.r[1]; }
  return o;
}

// ------------------------------------------------------------ Szene: Lage, freier Platz, Leute, Wagen, Dinge
const KLEID = { bote: { top: '#6b3f1d', pants: '#3a2a1e' }, fahrer: { top: '#2f7d4a', pants: '#2f3b52' }, getr: { top: '#35597f', pants: '#262a33' }, umzug: { top: '#b33a2b', pants: '#2f3b52' }, muell: { top: '#f26b1d', pants: '#f26b1d' } };
class Szene {
  constructor(art, x, z, fx, fz, R, rnd) { Object.assign(this, { art, x, z, fx, fz, R, rnd, leute: [], autos: [], dinge: [], halt: 0, hoch: new Map(), blink: 0 }); this.t0 = rnd(900) * 300; this.g = { x, z }; }
  boden() { X.boden(this.g, this.R); this.kanten = X.kanten(this.x, this.z, this.R + 4); this.rad = X.radwege(this.x, this.z, this.R + 2); return this; }
  W(a, b) { return [this.x + this.fx * a - this.fz * b, this.z + this.fz * a + this.fx * b]; }   // b nach rechts von der Fahrtrichtung
  lok(x, z) { const dx = x - this.x, dz = z - this.z; return [dx * this.fx + dz * this.fz, -dx * this.fz + dz * this.fx]; }
  dreh(ra, rb) { return Math.atan2(-(this.fx * ra - this.fz * rb), -(this.fz * ra + this.fx * rb)); }
  // frei: kein Baum, Mast, geparktes Auto, keine Wand; tuer = dicht am Haus (Dachüberstand erlaubt)
  frei(a, b, r = 0.35, tuer = false) {
    const [x, z] = this.W(a, b); for (const [u, v, q] of this.g.hin) if (Math.hypot(u - x, v - z) < q + r - 0.3) return false;
    if (tuer) return true; if (X.platz({ hin: [], tri: this.g.tri }, x, z) === null) return false; const p = { x, z }; return !X.collide(p, r);
  }
  strasse(a, b) { const [x, z] = this.W(a, b); let d = 1e9; for (const [x1, z1, x2, z2, hw] of this.kanten) d = Math.min(d, X.pdist(x, z, x1, z1, x2, z2) - hw); return d; }   // Abstand zum Fahrbahnrand
  radweg(a, b) { const [x, z] = this.W(a, b); let d = 1e9; for (const [x1, z1, x2, z2] of this.rad) d = Math.min(d, X.pdist(x, z, x1, z1, x2, z2)); return d; }
  gehweg(pts, r = 0.35, rad = 1.0) { return pts.every(([a, b]) => this.strasse(a, b) > 0.3 && this.radweg(a, b) > rad && this.frei(a, b, r)); }
  weg(pts, bis = 1.2) { for (let i = 1; i < pts.length; i++) { const [a, b] = pts[i - 1], [c, d] = pts[i], n = Math.ceil(Math.hypot(c - a, d - b) / 0.4); for (let k = 0; k <= n; k++) { const u = a + (c - a) * k / n, v = b + (d - b) * k / n, e = pts[pts.length - 1]; if (!this.frei(u, v, 0.3, Math.hypot(u - e[0], v - e[1]) < bis)) return false; } } return true; }
  hoehe(x, z) {   // Boden aus der Kachel, auf 25 cm gemerkt
    const k = Math.round(x * 4) * 1e6 + Math.round(z * 4); let y = this.hoch.get(k); if (y !== undefined) return y;
    const g = X.surf(x, z); y = -1e9; for (const [ax, ay, az, bx, by, bz, cx, cy, cz, D] of this.g.tri) { const u = ((bz - cz) * (x - cx) + (cx - bx) * (z - cz)) / D, v = ((cz - az) * (x - cx) + (ax - cx) * (z - cz)) / D; if (u < 0 || v < 0 || u + v > 1) continue; const h = u * ay + v * by + (1 - u - v) * cy; if (h <= g + 0.4 && h > y) y = h; }
    if (y < g - 1) y = g + 0.08; this.hoch.set(k, y); return y;
  }
  person(ab, o = {}) {
    const n = this.leute.length, q = (i, a) => a[Math.floor(this.rnd(100 + n * 13 + i) * a.length)], c = v => new THREE.Color(v);
    const p = { sz: this, ab, dt: o.dt || 0, f: this.rnd(101 + n * 13) * 6, top: c(o.top || q(2, X.TOPS)), pants: c(o.pants || q(3, X.PANTS)), skin: c(q(4, X.SKIN)), hair: c(q(5, X.HAIR)), long: this.rnd(106 + n * 13) < 0.4, sc: (o.kind ? 0.72 : 0.92) + this.rnd(107 + n * 13) * 0.16, winkt: o.winkt, starr: o.starr,
      x: 0, z: 0, h: 0, kopf: 0, w: 0, mB: new M4(), mO: new M4(), mL: new M4(), mR: new M4(), da: true };
    this.leute.push(p); return p;
  }
  auto(art, a, b) { const [x, z] = this.W(a, b), h = this.dreh(1, 0), w = WAGEN[art], g = new THREE.Group(), y = Math.max(this.hoehe(x, z), ...[-1, 1].map(s => this.hoehe(...this.W(a + s * w.L * 0.35, b)))); g.add(new THREE.Mesh(geo(art), X.lack)); g.children[0].castShadow = true;
    if (w.schild) for (const s of [-1, 1]) { const [t, bg, fg, br, hy, hz] = w.schild, m = new THREE.Mesh(X.ebene, schild(t, bg, fg)); m.scale.set(br, br * 112 / 512, 1); m.position.set(s * (w.W / 2 + 0.008), hy, hz); m.rotation.y = s * PI / 2; g.add(m); }
    for (const sx of [-1, 1]) for (const [zz, yy] of art === 'muell' ? [[-0.6 - 0, 3.25]] : [[-w.L / 2 - 0.02, 0.82], [w.L / 2 + 0.03, 1.38]]) { const m = new THREE.Mesh(X.wuerfel, X.warn); if (art === 'muell') { m.scale.set(0.2, 0.18, 0.2); m.position.set(sx * 0.95, 2.86, -w.L / 2 + 0.9); } else { m.scale.set(0.09, 0.1, 0.05); m.position.set(sx * (w.W / 2 - 0.07), yy, zz); } g.add(m); }
    g.position.set(x, y, z); g.rotation.y = h; X.scene.add(g); this.autos.push({ x, z, h, l: w.L / 2, w: w.W / 2, y, g }); return g; }
  // Ding: fest am Ort (a, b, Blick, Höhe), oder an einer Person (an: B Boden, O Oberkörper, L/R Hand; m = Lage dort), wann(k, t) = sichtbar im Schritt k
  ding(name, o) { const m = new THREE.Mesh(geo(name), X.figMat); m.castShadow = true; m.matrixAutoUpdate = false; X.scene.add(m); const d = { ...o, m, mm: o.m }; if (!o.an && !o.f) { const [x, z] = this.W(o.a, o.b); m.position.set(x, this.hoehe(x, z) + (o.y || 0), z); m.rotation.set(o.rx || 0, o.h === undefined ? 0 : o.h, o.rz || 0, 'YXZ'); if (o.sc) m.scale.setScalar(o.sc); m.updateMatrix(); m.updateMatrixWorld(true); } this.dinge.push(d); if (o.fuss) this.g.hin.push([...this.W(o.a, o.b), o.fuss]); return d; }
  weggeben() { for (const a of this.autos) X.scene.remove(a.g); for (const d of this.dinge) X.scene.remove(d.m); }
}
const mat = (x, y, z, rx = 0, ry = 0, rz = 0) => new M4().compose(new V3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz, 'YXZ')), new V3(1, 1, 1));

// Halteplatz am rechten Fahrbahnrand vor einem Haus: Wagenmitte = Ursprung, a = Fahrtrichtung, b = zum Haus. [px, pz] Tür an der Fassade
function halteplatz(art, wagen, px, pz, rnd, heck, weit = 15) {
  const w = WAGEN[wagen], n = X.kante(px, pz); if (!n || n.d > weit) return null; const e = X.netz().E[n.i];
  if (e.v < 5 || e.v > 14.5 || e.lg || e.eh || e.cw - w.W - 0.1 < 3.0) return null;
  let gross = null;   // Boden nur einmal für alle fünf möglichen Stellen lesen
  for (const v of [0, 7, -7, 14, -14]) {
    const s = n.s + v; if (s < 15 || e.L - s < 15) continue; const m = X.punkt(e, s, 1), v1 = X.punkt(e, s - 6, 1), v2 = X.punkt(e, s + 6, 1); if (v1.dx * v2.dx + v1.dz * v2.dz < 0.985) continue;
    let fx = m.dx, fz = m.dz; if ((px - m.x) * -fz + (pz - m.z) * fx < 0) { if (e.ow) return null; fx = -fx; fz = -fz; }   // Haus rechts, sonst andere Fahrtrichtung; in Einbahnstraßen nur rechts
    const off = e.cw / 2 - w.W / 2 - 0.12, S0 = new Szene(art, m.x - fz * off, m.z + fx * off, fx, fz, w.L / 2 + 9, rnd); S0.rand = w.W / 2 + 0.12;
    if (!X.erlaubt(S0.x, S0.z)) return null; if (!gross) { gross = { x: m.x, z: m.z, v }; X.boden(gross, S0.R + (v ? 26 : 16)); }
    { const { x, z, R } = S0, q = Math.max; S0.g.hin = gross.hin.slice(); S0.g.tri = gross.tri.filter(t => Math.min(t[0], t[3], t[6]) < x + R && q(t[0], t[3], t[6]) > x - R && Math.min(t[2], t[5], t[8]) < z + R && q(t[2], t[5], t[8]) > z - R); S0.kanten = X.kanten(x, z, R + 4); S0.rad = X.radwege(x, z, R + 2); }
    let ok = true; for (let a = -w.L / 2 - heck; a <= w.L / 2 + 0.6 && ok; a += 0.9) for (const b of [-w.W / 2 - 2.9, -w.W / 2 - 1.9, -w.W / 2 - 0.9, -w.W / 2, 0, w.W / 2 - 0.1]) if (!S0.frei(a, b, 0.3)) { ok = false; break; }
    if (ok) return S0;
  } return null;
}
function tuerWeg(s, px, pz, nx, nz, von) {   // vom Heck über den Gehweg zur Tür; Punkt vor der Tür und Punkt hinter der Fassade
  const v = s.lok(px + nx * 1.0, pz + nz * 1.0), d = s.lok(px, pz), i = s.lok(px - nx * 0.9, pz - nz * 0.9); if (d[1] - v[1] < 0.7 || v[1] < s.rand + 0.9 || Math.abs(v[0]) > s.R - 1) return null;
  const pts = [von, [von[0], s.rand + 0.6], v, d]; return s.weg(pts, 1.6) ? { v, i, hin: [[von[0], s.rand + 0.6], v], her: [[von[0], s.rand + 0.6], von] } : null;
}
const waehl = (r, l) => l[Math.floor(r * l.length)];

// ------------------------------------------------------------ Die Szenen. Jede bekommt ihren Ankerpunkt und liefert eine Szene oder null (kein Platz)
const ART = {
  lieferung(o, rnd) {   // Lieferwagen vor einem Laden: Kartons tragen oder Getränke mit der Sackkarre, hinein oder heraus
    const nx = Math.sin(o.h), nz = Math.cos(o.h), karre = /restaurant|bar|pub|biergarten|fast_food|hotel|nightclub/.test(o.cat), w = karre ? 'getraenke' : 'liefer', s = halteplatz('lieferung', w, o.x, o.z, rnd, 1.7); if (!s) return null;
    const heck = [-3.75, 0], r = tuerWeg(s, o.x, o.z, nx, nz, [-4.25, 0.35]); if (!r) return null; const ein = rnd(3) < 0.35, k = karre ? 'halt' : 'trag';
    const ab = new Ablauf(heck, [0, 0]), L = { v: karre ? 1.1 : 1.15, tr: k, last: !ein }, Q = { v: 1.35, tr: karre || ein ? k : undefined, last: ein };
    ab.steh(karre ? 6 : 2.6, 'heb', [0, 0], { park: 1 }).geh([[-4.25, 0.35], ...r.hin, r.i], L).steh(5 + rnd(4) * 5, 'steh', null, { weg: 1 }).geh([r.v, ...r.her, heck], Q).steh(1.6, 'heb', [0, 0], { park: 1, zu: 1 });
    s.auto(w, 0, 0); const p = s.person(ab, karre ? KLEID.getr : KLEID.fahrer);
    if (karre) { s.ding('karre', { an: p, wo: 'B', m: mat(0, 0, -0.52, -0.28), wann: q => !q.weg && !q.park }); s.ding('kisten', { an: p, wo: 'B', m: mat(0, 0, -0.52, -0.28), wann: q => q.last && !q.weg }); s.ding('karre', { a: -3.55, b: -0.62, h: s.dreh(1, 0), rx: 0.1, wann: () => p.schritt && p.schritt.park }); s.ding('kisten', { a: -3.55, b: -0.62, h: s.dreh(1, 0), rx: 0.1, wann: () => p.schritt && p.schritt.park && !p.schritt.zu !== ein }); }
    else { s.ding('karton', { an: p, wo: 'O', m: mat(0, 1.14, -0.42), wann: q => q.last && !q.weg }); s.ding('stapel', { a: -4.0, b: s.rand + 0.9, h: s.dreh(1, 0.2), wann: null }); }
    if (rnd(5) < 0.35) { const c = [r.v[0] + 1.3, r.v[1] - 0.2]; if (s.frei(...c)) s.person(new Ablauf(c, [-3, 0]).steh(60, 'hoer')); }   // jemand aus dem Laden schaut zu
    return s;
  },
  paket(o, rnd) {   // Paketbote: klingelt, übergibt, geht zurück und sucht das nächste Paket
    const s = halteplatz('paket', 'paketwagen', o.x, o.z, rnd, 1.5); if (!s) return null; const heck = [-3.75, 0], r = tuerWeg(s, o.x, o.z, o.nx, o.nz, [-4.25, 0.35]); if (!r) return null;
    const v = r.v, n = norm([v[0] - r.i[0], v[1] - r.i[1]]), bew = [v[0] - n[0] * 0.95 + 0, v[1] - n[1] * 0.95], hs = [v[0] + n[0] * 0.1, v[1] + n[1] * 0.1], P = { tr: 'trag', last: 1, v: 1.3 };
    const ab = new Ablauf(heck, [0, 0]).steh(9, 'heb', [0, 0]).geh([[-4.25, 0.35], r.hin[0], hs], P).steh(1.6, 'klingel', r.i, { last: 1 }).steh(4.5, 'trag', r.i, { last: 1 }); const tG = ab.T; ab.steh(1.2, 'gib', r.i, { last: 1 }).steh(3.2, 'tipp', r.i).geh([...r.her, heck], { v: 1.5 });
    const auf = tG - 2.2, b2 = new Ablauf(r.i, v).steh(auf, 'steh', v, { weg: 1 }).geh([bew], { v: 0.75 }).steh(tG + 1.2 - auf - 0.95 / 0.75, 'steh', v).steh(2.4, 'trag', v, { last: 1 }).geh([r.i], { tr: 'trag', last: 1, v: 0.8 }); b2.steh(Math.max(0.5, ab.T - b2.T), 'steh', v, { weg: 1 });
    if (Math.abs(b2.T - ab.T) > 0.01) ab.steh(b2.T - ab.T, 'heb', [0, 0]);
    s.auto('paketwagen', 0, 0); const p = s.person(ab, KLEID.bote), q = s.person(b2); for (const x of [p, q]) s.ding('paket', { an: x, wo: 'O', m: mat(0, 1.17, -0.4), wann: k => k.last && !k.weg }); s.ding('handy', { an: p, wo: 'L', m: mat(0, -0.36, -0.03, 0.4), wann: k => k.po === 'tipp' }); return s;
  },
  umzug(o, rnd) {   // zwei tragen Sofa und Kommode aus dem Haus über die Rampe in den Möbelwagen
    const s = halteplatz('umzug', 'moebel', o.x, o.z, rnd, 3.6); if (!s) return null; const fuss = [-6.4, 0], r = tuerWeg(s, o.x, o.z, o.nx, o.nz, fuss); if (!r) return null;
    const hoch = [-3.5, 0, 0.93], tief = [1.0, 0, 0.98], D = 2.3, v = 0.8, weit = norm([r.i[0] - r.v[0], r.i[1] - r.v[1]]), innen = [r.i[0] + weit[0] * 2.2, r.i[1] + weit[1] * 2.2];
    const lauf = vorn => { const ab = new Ablauf(innen, r.v), wart = vorn ? 0 : D / v; if (wart) ab.steh(wart, 'trag2', r.v, { weg: 1 }); const e = vorn ? tief : [tief[0] - D, 0, 0.98]; ab.geh([r.v, ...r.her, hoch, e], { tr: 'trag2', last: 1, v }).steh(3 + (vorn ? D / v : 0), 'greif', [3, 0]); ab.geh([hoch, fuss, ...r.hin, innen], { v: 1.2 }); return ab; };
    const A = lauf(true), C = lauf(false), T = Math.max(A.T, C.T) + 5; for (const x of [A, C]) x.steh(T - x.T, 'steh', r.v, { weg: 1 });
    s.auto('moebel', 0, 0); const p = s.person(A, KLEID.umzug), q = s.person(C, KLEID.umzug); s.R += 2;
    for (const [i, n] of [[0, 'sofa'], [1, 'kommode']]) s.ding(n, { f: (m, t) => { const run = Math.floor(t / T) % 2 === i, k = p.schritt; if (!run || !k || !k.last && !(q.schritt && q.schritt.last)) return false; const dx = p.x - q.x, dz = p.z - q.z, l = Math.hypot(dx, dz); if (l < 0.8) return false; const g = Math.asin(klemm((p.gy - q.gy) / Math.max(l, 1), -0.6, 0.6)); m.position.set((p.x + q.x) / 2, (p.gy + q.gy) / 2 + 0.85, (p.z + q.z) / 2); m.rotation.set(g, Math.atan2(-dx, -dz), 0, 'YXZ'); return true; } });
    const c = [r.v[0] + (r.v[0] > -3 ? 1.6 : -1.6), Math.max(s.rand + 0.9, r.v[1] - 0.4)]; if (s.frei(...c, 0.6) && s.strasse(...c) > 0.3) { s.ding('kartons', { a: c[0], b: c[1], h: s.dreh(1, 0.15) }); const e = [c[0] + Math.sign(c[0] - r.v[0]) * 1.3, c[1]]; if (s.frei(...e) && s.strasse(...e) > 0.3) s.ding('pflanze', { a: e[0], b: e[1] }); }
    return s;
  },
  muell(o, rnd) {   // Müllabfuhr: zwei Leute holen Tonnen vom Gehweg, der Wagen leert sie
    const s = halteplatz('muell', 'muell', o.x, o.z, rnd, 2.2); if (!s) return null; const b0 = s.rand + 0.75, pl = [];
    for (let a = -8.5; a <= -5.2; a += 0.85) if (s.frei(a, b0, 0.45) && s.radweg(a, b0) > 0.7) pl.push(a); if (pl.length < 3) return null;
    s.auto('muell', 0, 0); const T1 = 17, dk = waehl(rnd(7), ['tonne', 'tonneP', 'tonneG']);
    const seiten = [[0, -0.55], [1, 0.55]], n = Math.min(4, pl.length); for (let i = 0; i < n; i++) pl[i] = pl[Math.floor(i * pl.length / n)];
    const lader = seiten.map(([j, bz]) => { const h2 = Math.ceil(n / 2), meine = [...Array(n).keys()].filter(i => (i < h2 ? 0 : 1) === j), z = [-4.95, bz], ab = new Ablauf([pl[meine[0]] - 0.0, b0 - 0.62], [pl[meine[0]], b0]); for (const i of meine) { const h = [pl[i], b0 - 0.62], t0 = ab.T; ab.geh([h]).steh(0.8, 'halt', [pl[i], b0]).geh(j ? [z] : [[pl[i], -0.4], z], { tr: 'halt', rolle: i, v: 1.1 }).steh(4.2, 'halt', [0, bz], { hebt: i }).geh(j ? [h] : [[pl[i], -0.4], h], { tr: 'halt', rolle: i, v: 1.1 }).steh(0.8, 'halt', [pl[i], b0]); ab.steh(Math.max(0.5, T1 - (ab.T - t0)), 'steh', [0, 0]); } if (meine.length > 1) ab.geh([[pl[meine[0]], b0 - 0.62]]); return ab; });
    const T = Math.max(...lader.map(a => a.T)); for (const a of lader) if (T - a.T > 0.01) a.steh(T - a.T, 'steh', [0, 0]);
    const leute = lader.map(a => s.person(a, KLEID.muell)), h0 = s.dreh(0, 1);
    for (let i = 0; i < n; i++) { const p = leute[i < Math.ceil(n / 2) ? 0 : 1], [x, z] = s.W(pl[i], b0), y = s.hoehe(x, z);
      s.ding(dk, { f: (m, t) => { const k = p.schritt; if (k && k.rolle === i) { const d = 0.62; m.position.set(p.x - Math.sin(p.h) * d, p.gy, p.z - Math.cos(p.h) * d); m.rotation.set(0.3, p.h, 0, 'YXZ'); }
        else if (k && k.hebt === i) { const u = (p.zeit - k.t0) / (k.t1 - k.t0), q = klemm(Math.min(u * 4, (1 - u) * 4), 0, 1), e = q * q * (3 - 2 * q), [hx, hz] = s.W(-4.33 + e * 0.12, p.ab === lader[0] ? -0.55 : 0.55); m.position.set(hx, p.gy + e * 1.15, hz); m.rotation.set(-e * 2.0, s.dreh(1, 0), 0, 'YXZ'); }
        else { m.position.set(x, y, z); m.rotation.set(0, h0, 0, 'YXZ'); } return true; } }); }
    return s;
  },
  gespraech(o, rnd) {   // zwei oder drei Leute unterhalten sich, dazu mal Hund, Fahrrad, Kinderwagen oder Einkauf
    const s = new Szene('gespraech', o.x, o.z, o.dx, o.dz, 5, rnd).boden(), n = rnd(1) < 0.65 ? 2 : 3, r = n === 2 ? 0.52 : 0.66, w0 = rnd(2) * PI * 2, pl = [...Array(n).keys()].map(i => [Math.cos(w0 + i * 2 * PI / n) * r, Math.sin(w0 + i * 2 * PI / n) * r]);
    if (!s.gehweg([...pl, ...pl.map(([a, b]) => [a * 1.6, b * 1.6])])) return null; const zug = rnd(8), extra = zug < 0.2 ? 'hund' : zug < 0.42 ? 'rad' : zug < 0.58 ? 'kinderwagen' : zug < 0.78 ? 'tasche' : zug < 0.9 ? 'becher' : '';
    const takt = 3 + rnd(9) * 2, runden = 9, folge = [...Array(runden).keys()].map(k => Math.floor(rnd(20 + k) * n)); for (let k = 1; k < runden; k++) if (folge[k] === folge[k - 1]) folge[k] = (folge[k] + 1) % n;
    pl.forEach((p, i) => { const ab = new Ablauf(p, [0, 0]), fest = i === 0 && /rad|kinderwagen/.test(extra); folge.forEach((d, k) => ab.steh(takt, fest ? 'halt' : d === i ? 'rede' : rnd(40 + k * 3 + i) < 0.2 ? 'lach' : i % 2 ? 'hoer' : 'hoer2', [0, 0])); s.person(ab, { winkt: rnd(50 + i) < 0.3 }); });
    const [p] = s.leute, q = pl[0], aus = norm([...q]);
    if (extra === 'hund') { const h = [q[0] + aus[0] * 0.15 - aus[1] * 0.6, q[1] + aus[1] * 0.15 + aus[0] * 0.6]; if (s.gehweg([h])) s.ding('hund', { a: h[0], b: h[1], h: s.dreh(-aus[1], aus[0]) }); }
    else if (extra === 'rad' || extra === 'kinderwagen') {   // quer vor der Person, zur Seite geschoben
      const d = [-aus[1], aus[0]], c = extra === 'rad' ? [q[0] + aus[0] * 0.5, q[1] + aus[1] * 0.5] : [q[0] + d[0] * 0.95, q[1] + d[1] * 0.95]; if (!s.gehweg([c, [c[0] + d[0] * 0.8, c[1] + d[1] * 0.8], [c[0] - d[0] * 0.8, c[1] - d[1] * 0.8]].slice(0, extra === 'rad' ? 3 : 2), 0.3)) return null;
      s.ding(extra === 'rad' ? 'rad' + Math.floor(rnd(30) * 3) : 'kinderwagen', { a: c[0], b: c[1], h: s.dreh(d[0], d[1]), rz: extra === 'rad' ? 0.06 : 0, fuss: 0.6 }); for (const k of p.ab.l) k.po = extra === 'rad' ? 'hoer2' : 'hoer2'; }
    else if (extra === 'tasche') { s.ding('tasche', { an: s.leute[1], wo: 'L', haengt: 1, wann: () => true }); for (const k of s.leute[1].ab.l) if (k.po === 'hoer') k.po = 'hoer2'; for (const k of s.leute[1].ab.l) if (k.po === 'hoer2' || k.po === 'lach') k.po = 'steh'; }
    else if (extra === 'becher') for (const x of s.leute) { s.ding('becher', { an: x, wo: 'R', m: mat(0, -0.36, -0.03, -1.6), wann: () => true }); for (const k of x.ab.l) if (k.po !== 'rede') k.po = 'trink'; else k.po = 'trink'; }
    return s;
  },
  bank(o, rnd) {   // auf einer Parkbank: Zeitung, Handy oder ein Schwatz
    const fx = -Math.sin(o.h), fz = -Math.cos(o.h), s = new Szene('bank', o.x, o.z, fx, fz, 4, rnd).boden(); s.g.hin = s.g.hin.filter(h => Math.hypot(h[0] - o.x, h[1] - o.z) > 0.7); if (!s.gehweg([[0.75, -0.45], [0.75, 0.45]], 0.3, 0.6) || !s.frei(0, 0, 0.2)) return null;
    const zwei = rnd(1) < 0.5; for (const b of zwei ? [-0.43, 0.43] : [rnd(2) < 0.5 ? -0.4 : 0.4]) {
      const i = s.leute.length, po = zwei ? (i ? 'sitzRede' : 'sitz') : waehl(rnd(3), ['lese', 'sitzHandy', 'sitz']), ab = new Ablauf([0.02, b], [2, b]); if (zwei) for (let k = 0; k < 6; k++) ab.steh(4 + rnd(5 + k) * 3, (k + i) % 2 ? 'sitzRede' : 'sitz', [2, b - Math.sign(b) * 1.3]); else ab.steh(60, po, [2, b]);
      const p = s.person(ab, { starr: 1 }); if (po === 'lese') s.ding('zeitung', { an: p, wo: 'O', m: mat(0, 1.2, -0.5, -0.35, PI), wann: () => true }); if (po === 'sitzHandy') s.ding('handy', { an: p, wo: 'R', m: mat(0, -0.37, -0.02, -1.9), wann: () => true }); }
    return s;
  },
  haltestelle(o, rnd) {   // Leute warten am Wartehäuschen auf den Bus
    const fx = Math.sin(o.h), fz = Math.cos(o.h), s = new Szene('haltestelle', o.x, o.z, fx, fz, 6, rnd).boden(); s.g.hin = s.g.hin.filter(h => Math.hypot(h[0] - o.x, h[1] - o.z) > 0.7); const n = 1 + Math.floor(rnd(1) * 3), pl = [];
    for (const [a, b] of [[1.1, 1.2], [1.05, -1.0], [0.95, 0.1], [0.9, 2.5]]) if (s.gehweg([[a, b]], 0.3, 0.7)) pl.push([a, b]); if (pl.length < n || s.strasse(0, 0) > 9) return null;
    for (let i = 0; i < n; i++) { const p = pl[i], v = i === 0 && rnd(5) < 0.7, ab = new Ablauf(p, [9, p[1]]); if (v) ab.steh(60, 'handy', [9, p[1] + 2]); else ab.steh(9, 'steh', [9, p[1]]).steh(5, 'steh', [2, -9]).steh(7, 'steh', [9, p[1] + 3]).steh(4, 'steh', [3, 9]); const q = s.person(ab); if (v) s.ding('handy', { an: q, wo: 'R', m: mat(0, -0.37, -0.02, -1.9), wann: () => true }); else if (rnd(8 + i) < 0.4) s.ding('tasche', { an: q, wo: 'L', haengt: 1, wann: () => true }); }
    return s;
  },
  schlange(o, rnd) {   // Schlange vor Eisdiele, Café oder Bäckerei; wer drankommt, geht hinein und isst danach daneben
    const nx = Math.sin(o.h), nz = Math.cos(o.h), s = new Szene('schlange', o.x + nx * 1.0, o.z + nz * 1.0, nx, nz, 7, rnd).boden(), n = 3 + (rnd(1) < 0.4 ? 1 : 0), d = rnd(2) < 0.5 ? 1 : -1, T = 13;
    for (const q of [d, -d]) { const pl = [[0.05, 0]]; for (let i = 1; i < n; i++) pl.push([0.35 + (i % 2) * 0.08, q * (0.15 + i * 0.85)]); const ess = [[0.6, -q * 1.9], [1.35, -q * 1.7], [2.1, -q * 1.0]], drin = [-1.9, 0], raus = [0.35, -q * 0.75]; if (!s.gehweg([...pl.slice(1), ...ess]) || !s.frei(0.05, 0, 0.3, true)) continue;
      for (let j = 0; j < n + 2; j++) { const hint = pl[n - 1], um = [1.35, q * 0.4], ab = new Ablauf(ess[0], [3, 0]); const e = j === n + 1 && n % 2 ? ess[2] : ess[j % 2]; ab.p = e; const G = { v: 0.9 }, zeit = (k, f) => { const z = k * T; f(); if (ab.T < z) ab.steh(z - ab.T, 'steh', null); };
        zeit(1, () => { const l = [e, um, [1.35, hint[1]], hint]; let w = 0; for (let i = 1; i < 4; i++) w += Math.hypot(l[i][0] - l[i - 1][0], l[i][1] - l[i - 1][1]); ab.steh(Math.max(2, T - w / G.v - 0.05), 'trink', [4, -q * 2], { eis: 1 }).geh(l.slice(1), G);   // kommt an, wenn der Platz frei wird
          }); for (let i = n - 1; i > 0; i--) zeit(n - i + 1, () => ab.steh(T - 1.4, i === 2 ? 'handy' : 'steh', i > 1 ? pl[i - 1] : [-1, 0]).geh([pl[i - 1]], G)); zeit(n + 1, () => ab.steh(3, 'zeig', [-2, 0]).geh([drin], G).steh(2, 'steh', null, { weg: 1 }).geh([[-1.9, -q * 0.75]], { ...G, weg: 1 }).geh([raus], { ...G, tr: 'trink', eis: 1 })); zeit(n + 2, () => ab.geh([e], { ...G, tr: 'trink', eis: 1 }).steh(4, 'trink', [4, -q * 2], { eis: 1 }));
        ab.T0 = ab.T; const p = s.person(ab, { dt: j * T }); s.ding(o.cat === 'ice_cream' ? 'eis' : 'becher', { an: p, wo: 'R', m: mat(0, -0.38, -0.03, -1.6), wann: k => k.eis && !k.weg }); }
      return s; } return null;
  },
  musik(o, rnd) {   // Straßenmusik in der Fußgängerzone
    const s = platzSeite('musik', o, rnd, 6); if (!s) return null; const pl = [[2.6, -0.9], [2.9, 0.3], [2.5, 1.5]]; if (!s.gehweg([[0, 0], [1.0, 0.1], ...pl])) return null;
    const p = s.person(new Ablauf([0, 0], [3, 0]).steh(60, 'gitarre')); s.ding('gitarre', { an: p, wo: 'O', m: mat(0.0, 1.08, -0.21, 0, PI, -0.35), wann: () => true }); s.ding('koffer', { a: 1.0, b: 0.1, h: s.dreh(0, 1), fuss: 0.5 });
    pl.slice(0, 2 + (rnd(4) < 0.5)).forEach((q, i) => s.person(new Ablauf(q, [0, 0]).steh(14, i === 1 ? 'klatsch' : 'hoer2').steh(8, 'steh').steh(6, 'klatsch').steh(9, i ? 'hoer' : 'steh'), { kind: i === 2 })); return s;
  },
  foto(o, rnd) {   // Erinnerungsfoto: zwei stellen sich auf, jemand fotografiert
    const s = platzSeite('foto', o, rnd, 6); if (!s) return null; if (!s.gehweg([[0, -0.3], [0, 0.3], [2.9, 0]])) return null;
    s.person(new Ablauf([0, -0.27], [3, -0.1]).steh(9, 'arm').steh(5, 'pose').steh(4, 'lach')); s.person(new Ablauf([0, 0.29], [3, 0.1]).steh(6, 'steh').steh(12, 'pose')); s.leute[1].ab.l[0].r = s.leute[0].ab.l[0].r;
    const p = s.person(new Ablauf([2.9, 0], [0, 0]).steh(14, 'foto').steh(4, 'zeig')); s.ding('kamera', { an: p, wo: 'O', m: mat(0, 1.66, -0.2), wann: k => k.po === 'foto' }); return s;
  },
  panne(o, rnd) {   // Rad steht auf Sattel und Lenker, jemand repariert
    const s = new Szene('panne', o.x, o.z, o.dx, o.dz, 5, rnd).boden(); if (!s.gehweg([[0, 0], [0.7, 0], [-0.7, 0], [0.1, 0.75], [0.1, -0.8]], 0.3)) return null;
    s.ding('rad' + Math.floor(rnd(1) * 3), { a: 0, b: 0, h: s.dreh(1, 0), rz: PI, y: 1.09, fuss: 0.6 }); s.ding('kasten', { a: 0.75, b: 0.75, h: s.dreh(0.4, 1) }); s.person(new Ablauf([-0.4, 0.62], [-0.45, 0]).steh(17, 'hocke').steh(5, 'steh').steh(9, 'hocke')); if (rnd(2) < 0.6) s.person(new Ablauf([0.15, -0.72], [-0.3, 0]).steh(11, 'hoer').steh(8, 'rede').steh(10, 'steh')); return s;
  },
  fegen(o, rnd) {   // Gehweg fegen vor Haus oder Laden
    const s = new Szene('fegen', o.x + o.nx * 1.5, o.z + o.nz * 1.5, -o.nz, o.nx, 6, rnd).boden(), l = [[-1.6, 0], [1.6, 0]]; if (!s.gehweg([...l, [0, 0], [0, 0.5], [2.4, 0.3]])) return null;
    const ab = new Ablauf(l[0], l[1]); for (let k = 0; k < 4; k++) ab.steh(3.4, 'fege', [3, 0.2]).geh([[-1.6 + (k + 1) * 0.8, 0]], { v: 0.5, tr: 'fege' }); ab.steh(4, 'steh', [1, 4]).geh([[1.2, 0.25], [-1.4, 0.25], l[0]]); const p = s.person(ab); s.ding('besen', { an: p, wo: 'O', m: mat(0.04, 0.72, -0.52, 0.42), wann: () => true, schwung: 1 }); s.ding('laub', { a: 2.35, b: 0.15 }); return s;
  },
  fenster(o, rnd) {   // Fensterputzer am Schaufenster
    const nx = Math.sin(o.h), nz = Math.cos(o.h), s = new Szene('fenster', o.x + nx * 0.85, o.z + nz * 0.85, -nx, -nz, 6, rnd).boden(); if (!s.gehweg([[-0.4, 0], [-0.4, 0.9], [-0.4, -0.9]], 0.3)) return null;
    const ab = new Ablauf([0.05, -0.8], [2, -0.8]).steh(9, 'wisch').geh([[0.05, 0]], { v: 0.6 }).steh(10, 'wisch', [2, 0]).geh([[0.05, 0.8]], { v: 0.6 }).steh(9, 'wisch', [2, 0.8]).steh(3, 'greif', [-0.1, 1.4]).geh([[-0.1, 0], [0.05, -0.8]], { v: 0.9 }); const p = s.person(ab, { top: '#5b6f8a' });
    s.ding('abzieher', { an: p, wo: 'R', m: mat(0, -0.33, -0.02, PI - 0.35), wann: () => true }); s.ding('eimer', { a: -0.35, b: 1.45, fuss: 0.3 }); return s;
  },
};
function platzSeite(art, o, rnd, R) {   // Fußgängerzone: an den Rand statt auf die Fahrgasse, Blick zur Mitte
  const q = rnd(11) < 0.5 ? 1 : -1, w = klemm(o.w / 2 - 1.4, 1.9, 5); for (const s of [q, -q]) { const x = o.x - o.dz * s * w, z = o.z + o.dx * s * w; if (!X.erlaubt(x, z)) return null; const S0 = new Szene(art, x, z, o.dz * s, -o.dx * s, R, rnd).boden(); if (S0.frei(0, 0)) return S0; } return null;
}

// ------------------------------------------------------------ Orte je Feld
function anker(k) { let f = felder.get(k); if (!f) felder.set(k, f = { laden: [], haus: [], bank: [], halt: [], ep: -1, n: 0 }); return f; }
function orte(f, fx, fz) {   // mögliche Szenen eines Felds: [Gewicht, Art, Liste]
  const l = [], dazu = (w, art, a) => { if (a.length) l.push([w * Math.min(1, 0.4 + a.length * 0.2), art, a]); }, schl = f.laden.filter(o => /ice_cream|cafe/.test(o.cat) || /bäck|back(haus|stube|shop)|eis(café|diele)|krimphove|brot/i.test(o.name)), wege = [], zone = [];
  dazu(3.2, 'lieferung', f.laden.filter(o => !/bank|police|court|theatre/.test(o.cat))); dazu(1.8, 'schlange', schl); dazu(0.8, 'fenster', f.laden); dazu(2.2, 'paket', f.haus); dazu(0.8, 'umzug', f.haus); dazu(1.0, 'muell', f.haus); dazu(0.9, 'fegen', f.haus); dazu(2, 'bank', f.bank); dazu(2.4, 'haltestelle', f.halt);
  X.tauben(fx, fz, FELD, q => { if (q.art === 0 && q.x >= fx && q.x < fx + FELD && q.z >= fz && q.z < fz + FELD) zone.push(q); });
  X.gehwege(fx + FELD / 2, fz + FELD / 2, FELD / 2, (x, z, dx, dz) => wege.push({ x, z, dx, dz }));
  dazu(2.6, 'gespraech', wege); dazu(0.7, 'panne', wege); if (zone.length) { const z = zone.filter(q => q.w >= 5); dazu(1.6, 'musik', z); dazu(1.5, 'foto', z); }
  return l;
}
function wuerfeln(f, k, ep) {   // ein Versuch je Aufruf; liefert eine Szene oder null
  const [fx, fz] = [Math.floor(k / 100000 + 0.5) * FELD, 0], nr = X.MP.on ? 0 : SZ.seed, rnd = i => wuerfel(f.id + i * 7919, nr + ep * 31 + f.n * 101), l = orte(f, f.x, f.z);
  let su = 0; for (const [w] of l) su += w; if (!su) { f.n = 9; return null; } let r = rnd(1) * su, w = l[0]; for (const q of l) if ((r -= q[0]) < 0) { w = q; break; }
  return bauen(w[1], w[2][Math.floor(rnd(2) * w[2].length)], i => rnd(i + 5));
}
function bauen(art, o, rnd) {
  if (!X.erlaubt(o.x, o.z)) return null; if (o.adr) { const t = X.tuer(o.x, o.z); if (!t) return null; o = { ...o, x: t[0], z: t[1], nx: t[2], nz: t[3] }; }
  if (SZ.szenen.some(s => Math.hypot(s.x - o.x, s.z - o.z) < 28)) return null;
  const s = ART[art](o, rnd); if (s && (X.deckOben(s.x, s.z) || Math.hypot(s.x - X.st.x, s.z - X.st.z) < 10)) { s.weggeben(); return null; } return s;
}

// ------------------------------------------------------------ Zeichnen der Leute (Gliederpuppen mit Ellbogen und Knien, je Teil ein InstancedMesh)
function figurenBauen() {
  const { colored: c, at, merge, taperBox: tb } = X, box = (w, h, d, x, y, z, f) => c(at(new THREE.BoxGeometry(w, h, d), x, y, z), f), W = '#fff';
  const haar = c(at(new THREE.SphereGeometry(0.125, 10, 6, 0, PI * 2, 0, PI * 0.55), 0, 1.675, 0.012), W);
  const g = { rumpf: merge([c(tb(0.33, 0.42, 0.52, 0.2, 0.23, 0.92), W), box(0.40, 0.08, 0.22, 0, 1.47, 0, W)]), huefte: c(tb(0.34, 0.32, 0.17, 0.22, 0.2, 0.80), W),
    kopf: merge([c(at(new THREE.CylinderGeometry(0.055, 0.06, 0.12, 6), 0, 1.54, 0), W), c(at(new THREE.SphereGeometry(0.115, 10, 8), 0, 1.66, 0), W), box(0.035, 0.05, 0.05, 0, 1.65, -0.115, W)]),
    haarK: haar, haarL: merge([haar.clone(), box(0.25, 0.30, 0.1, 0, 1.55, 0.08, W)]),
    ober: c(tb(0.135, 0.155, 0.46, 0.145, 0.17, -0.45), W), unter: merge([c(tb(0.115, 0.13, 0.43, 0.12, 0.14, -0.41), W), box(0.13, 0.08, 0.27, 0, -0.4, -0.05, '#3a3a3a')]),
    oarm: c(tb(0.095, 0.11, 0.31, 0.105, 0.12, -0.3), W), uarm: merge([c(tb(0.08, 0.095, 0.3, 0.085, 0.1, -0.29), W)]), hand: box(0.075, 0.09, 0.08, 0, -0.33, 0, W) };
  PMESH = {}; for (const n in g) { const m = new THREE.InstancedMesh(g[n], new THREE.MeshLambertMaterial({ vertexColors: true }), CAP * (/ober|unter|arm|hand/.test(n) ? 2 : 1)); m.count = 0; m.frustumCulled = false; m.castShadow = true; X.scene.add(m); PMESH[n] = m; }
}
const _a = new M4(), _b = new M4(), _c = new M4(), _t = new M4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _v = new V3(), _s = new V3(), _y = new V3(0, 1, 0);
const dreh3 = (m, x, y, z, rx, ry, rz) => { _t.makeRotationFromEuler(_e.set(rx, ry, rz, 'YXZ')); _t.setPosition(x, y, z); return m.multiply(_t); };
function zeichne(p, i) {
  const M = PMESH, H = p.H; p.mB.compose(_v.set(p.x, p.gy, p.z), _q.setFromAxisAngle(_y, p.h), _s.setScalar(p.sc)); X.fallMat(p.mB, p, p.x, p.gy, p.z, false);
  _b.copy(p.mB); dreh3(_b, 0, H[0], 0, 0, 0, 0); M.huefte.setMatrixAt(i, _b);
  p.mO.copy(_b); dreh3(p.mO, 0, 0.85, 0, H[1], 0, 0); dreh3(p.mO, 0, -0.85, 0, 0, 0, 0); M.rumpf.setMatrixAt(i, p.mO);
  _a.copy(p.mO); dreh3(_a, 0, 1.55, 0, H[2], H[3], 0); dreh3(_a, 0, -1.55, 0, 0, 0, 0); M.kopf.setMatrixAt(i, _a); M.haarK.setMatrixAt(i, p.long ? NULL : _a); M.haarL.setMatrixAt(i, p.long ? _a : NULL);
  M.rumpf.setColorAt(i, p.top); M.huefte.setColorAt(i, p.pants); M.kopf.setColorAt(i, p.skin); M.haarK.setColorAt(i, p.hair); M.haarL.setColorAt(i, p.hair);
  for (const s of [0, 1]) { const x = s ? 1 : -1, j = 2 * i + s, o = 4 + s * 3, b = 10 + s * 2;
    _a.copy(p.mO); dreh3(_a, x * 0.25, 1.44, 0, H[o], 0, H[o + 1]); M.oarm.setMatrixAt(j, _a); const m = s ? p.mR : p.mL; m.copy(_a); dreh3(m, 0, -0.29, 0, H[o + 2], 0, 0); M.uarm.setMatrixAt(j, m); M.hand.setMatrixAt(j, m);
    _a.copy(_b); dreh3(_a, x * 0.09, 0.88, 0, H[b], 0, 0); M.ober.setMatrixAt(j, _a); dreh3(_a, 0, -0.44, 0, H[b + 1], 0, 0); M.unter.setMatrixAt(j, _a);
    M.oarm.setColorAt(j, p.top); M.uarm.setColorAt(j, p.top); M.hand.setColorAt(j, p.skin); M.ober.setColorAt(j, p.pants); M.unter.setColorAt(j, p.pants); }
}
const NULL = new M4().makeScale(0, 0, 0);

export const SZ = {
  szenen: [], leute: [], t: 0, uhr: 0, max: 4, R: 200, anteil: [0.03, 0.22], seed: Math.floor(Math.random() * 1e6), an: true, felder, ART, HALT,
  init(x) {
    X = x; GEO = {}; X.lack = new THREE.MeshPhongMaterial({ color: '#fff', shininess: 45, specular: '#444', vertexColors: true, side: THREE.DoubleSide }); X.warn = new THREE.MeshBasicMaterial({ color: '#ff9a1a' }); X.ebene = new THREE.PlaneGeometry(1, 1); X.wuerfel = new THREE.BoxGeometry(1, 1, 1);
    const W = X.welt(), feld = (a, b) => { const k = feldNr(a, b), f = anker(k); if (f.id === undefined) { f.x = Math.floor(a / FELD) * FELD; f.z = Math.floor(b / FELD) * FELD; f.id = Math.imul(f.x, 73856093) ^ Math.imul(f.z, 19349663); } return f; };
    for (const [a, b, h, name, cat] of W.shops || []) feld(a, b).laden.push({ x: a, z: b, h, name, cat });
    for (const p of W.props || []) if (p[0] === 'F:bench') feld(p[1], p[2]).bank.push({ x: p[1], z: p[2], h: p[3] }); else if (p[0] === 'F:shelter') feld(p[1], p[2]).halt.push({ x: p[1], z: p[2], h: p[3] });
    for (const n in W.addr || {}) for (const a of W.addr[n]) feld(a[1], a[2]).haus.push({ x: a[1], z: a[2], adr: 1 });
    figurenBauen(); this.stufe(X.GFX.lite);
  },
  stufe(lite) { this.max = lite ? 3 : 4; this.R = lite ? 150 : 200; },
  weg(s) { s.weggeben(); this.szenen = this.szenen.filter(q => q !== s); },
  leeren() { for (const s of this.szenen) s.weggeben(); this.szenen = []; this.leute.length = 0; for (const f of felder.values()) f.ep = -1; if (PMESH) for (const n in PMESH) PMESH[n].count = 0; },
  stell(art, o, rnd = i => wuerfel(i, 77)) { const s = bauen(art, o, rnd); if (s) this.szenen.push(s); return s; },   // für Tests
  suchen(px, pz) {
    const neu = Object.keys(VOR).find(n => !GEO[n]); if (neu) { geo(neu); return; }   // erst alle Vorlagen bauen, je Durchgang eine, damit nichts ruckelt
    const R = this.R; for (const s of [...this.szenen]) if (Math.hypot(s.x - px, s.z - pz) > R + 40 || !X.erlaubt(s.x, s.z)) this.weg(s);
    const ep = Math.floor(X.jetzt() / 300000), offen = [];
    for (let a = Math.floor((px - R - 90) / FELD); a <= Math.floor((px + R + 90) / FELD); a++) for (let b = Math.floor((pz - R - 90) / FELD); b <= Math.floor((pz + R + 90) / FELD); b++) {
      const f = felder.get(a * 100000 + b); if (!f || f.id === undefined) continue; const d = Math.hypot(f.x + FELD / 2 - px, f.z + FELD / 2 - pz); if (d > R) { if (d > R + 40) { f.ep = -1; f.n = 0; } continue; } if (f.ep < 0 || f.n < 6 && f.dran) offen.push([d, f, a * 100000 + b]); }
    if (this.szenen.length >= this.max) { for (const [d, f] of offen) if (d < R - 60) { f.ep = ep; f.dran = false; } return; }   // schon nah und kein Platz mehr: bleibt leer, damit nichts vor den Augen erscheint
     offen.sort((a, b) => a[0] - b[0]);
    for (const [, f, k] of offen) {
      if (!X.bereit(f.x + FELD / 2, f.z + FELD / 2)) continue;
      if (f.ep < 0) { f.ep = ep; f.n = 0; f.dran = wuerfel(f.id, (X.MP.on ? 0 : this.seed) + ep) < this.anteil[0] + this.anteil[1] * X.belebt(f.x + FELD / 2, f.z + FELD / 2); if (!f.dran) continue; }
      const s = wuerfeln(f, k, f.ep); f.n++; if (s) { f.dran = false; this.szenen.push(s); } break;   // je Durchgang höchstens ein Versuch, damit kein Bild hängt
    }
  },
  bild(dt, px, pz) {
    if (!PMESH) return; if (X.START.an || !this.an) { if (this.szenen.length) this.leeren(); this.t = 0; return; }
    if ((this.t -= dt) <= 0) { this.t = Object.keys(GEO).length < Object.keys(VOR).length ? 0.05 : 0.3; this.suchen(px, pz); }
    this.uhr = X.MP.on ? X.jetzt() / 1000 : this.uhr + dt; X.warn.color.set(this.uhr % 0.8 < 0.4 ? '#ff9a1a' : '#5a3208');
    this.leute.length = 0; let n = 0; const st = X.st, sir = X.sirene();
    for (const s of this.szenen) {
      let fest = false; for (const p of s.leute) if (X.knock(p, dt)) fest = true; if (fest) s.halt += dt;   // Umgestoßen: die ganze Szene wartet
      const t = this.uhr + s.t0 - s.halt;
      for (const p of s.leute) {
        const o = lage(p, t + p.dt), k = p.schritt = o.k; p.zeit = (((t + p.dt) % p.ab.T) + p.ab.T) % p.ab.T; if (k.weg && n < CAP || n >= CAP) { p.da = false; continue; }
        const [x, z] = s.W(o.a, o.b), neu = !p.da || !p.H, y = s.hoehe(x, z) + o.y; p.da = true; p.H = p.H || new Float32Array(14); p.H.set(o.H); p.x = x + (p.kx || 0); p.z = z + (p.kz || 0); p.h = s.dreh(o.ra, o.rb); p.gy = neu || Math.abs(y - p.gy) > 1 ? y : p.gy + (y - p.gy) * Math.min(1, dt * 10);
        const g = Math.min(1, o.v / 0.9); if (g > 0.01) { const w = S(o.s * 5.2 + p.f) * 0.45 * g, H = p.H; H[10] += w; H[12] -= w; H[11] -= Math.max(0, -S(o.s * 5.2 + p.f + 0.9)) * 0.7 * g; H[13] -= Math.max(0, S(o.s * 5.2 + p.f + 0.9)) * 0.7 * g; if (!k.tr) { H[4] -= w * 0.8; H[7] += w * 0.8; } p.gy += Math.abs(Math.cos(o.s * 5.2 + p.f)) * 0.02 * g * dt * 10; }
        // Martinshorn: alle schauen hin; manche winken dem Streifenwagen, wenn er langsam vorbeifährt
        const dx = st.x - p.x, dz = st.z - p.z, d = Math.hypot(dx, dz), sieht = sir && d < 45 || p.winkt && d < 14; let kz = 0; if (sieht) kz = klemm(Math.atan2(Math.sin(Math.atan2(-dx, -dz) - p.h), Math.cos(Math.atan2(-dx, -dz) - p.h)), -1.25, 1.25);
        p.kopf += (kz - p.kopf) * Math.min(1, dt * 5); p.w += ((p.winkt && d < 14 && Math.abs(st.v) < 9 && Math.abs(kz) < 1.2 ? 1 : 0) - p.w) * Math.min(1, dt * 4); p.H[3] = p.H[3] * (1 - Math.min(1, Math.abs(p.kopf))) + p.kopf;
        if (p.w > 0.01) { const w = HALT.winkArm(this.uhr); for (const j of [7, 8, 9]) p.H[j] += (w[j] - p.H[j]) * p.w; }
        zeichne(p, n++); this.leute.push(p);
      }
      for (const d of s.dinge) {
        const m = d.m; if (d.f) { m.visible = !!d.f(m, t) && s.leute.some(p => p.da); if (m.visible) { m.updateMatrix(); m.matrixWorldNeedsUpdate = true; } continue; }
        if (!d.an) { if (d.wann) m.visible = !!d.wann(); continue; }
        const p = d.an; m.visible = p.da && !!d.wann(p.schritt); if (!m.visible) continue;
        m.matrix.copy(d.wo === 'B' ? p.mB : d.wo === 'O' ? p.mO : d.wo === 'L' ? p.mL : p.mR);
        if (d.haengt) { _v.set(0, -0.35, 0).applyMatrix4(m.matrix); m.matrix.makeRotationY(p.h).setPosition(_v); } else { if (d.schwung) dreh3(m.matrix, 0, 0, p.schritt.po === 'fege' ? S(t * 3.4 + p.dt) * -0.12 : 0, 0, 0, 0); m.matrix.multiply(d.m0 || (d.m0 = d.mm)); }
        m.matrixWorldNeedsUpdate = true;
      }
    }
    for (const q in PMESH) { const im = PMESH[q]; im.count = n * (/ober|unter|arm|hand/.test(q) ? 2 : 1); if (n) { im.instanceMatrix.needsUpdate = true; if (im.instanceColor) im.instanceColor.needsUpdate = true; } }
  },
  hindernisse(l) { for (const s of this.szenen) for (const a of s.autos) l.push(a); },   // für den Verkehr: links vorbei
  // Seitlich ausweichen: p mit x, z, h und bisheriger Versetzung alt (rechts positiv); liefert die neue
  seite(p, alt, dt, rad) {
    let ziel = 0; const fx = -Math.sin(p.h), fz = -Math.cos(p.h);
    for (const s of this.szenen) { if (Math.abs(s.x - p.x) > 26 || Math.abs(s.z - p.z) > 26) continue;
      if (rad) for (const a of s.autos) { const ax = -Math.sin(a.h), az = -Math.cos(a.h), c = ax * fx + az * fz; if (Math.abs(c) < 0.6) continue; const ux = c > 0 ? ax : -ax, uz = c > 0 ? az : -az, rx = a.x - p.x, rz = a.z - p.z, al = rx * ux + rz * uz, lb = -rx * uz + rz * ux + alt; if (al > -a.l - 1.4 && al < a.l + 10 && Math.abs(lb) < a.w + 0.8) ziel = Math.min(ziel, lb - a.w - 0.75); }
      else { const pr = (x, z, r) => { const rx = x - p.x, rz = z - p.z, al = rx * fx + rz * fz, lb = -rx * fz + rz * fx + alt; if (al > -0.6 && al < 3.2 && Math.abs(lb) < r) { const q = lb > 0 ? lb - r : lb + r; if (Math.abs(q) > Math.abs(ziel)) ziel = q; } }; for (const q of s.leute) if (q.da) pr(q.x, q.z, 0.75); for (const d of s.dinge) if (d.fuss && d.m.visible) pr(d.m.position.x, d.m.position.z, 0.9); } }
    const v = (rad ? 1.6 : 1.0) * dt; return alt + klemm(ziel - alt, -v, v);
  },
  kontakt(hl, hw) {   // Streifenwagen gegen die Wagen der Szenen: schwer und mit Handbremse, sie bleiben stehen
    const st = X.st; let worst = 0; for (const s of this.szenen) for (const a of s.autos) { if (Math.abs(a.x - st.x) > 11 || Math.abs(a.z - st.z) > 11 || Math.abs(a.y - st.y) > 2.5) continue; const t = X.obbHit(st.x, st.z, st.h, hl, hw, a.x, a.z, a.h, a.l, a.w); if (!t) continue;
      const [nx, nz, ov] = t; st.x += nx * ov; st.z += nz * ov; const [vx, vz] = X.polVel(), vn = vx * nx + vz * nz; if (vn < 0) { X.setPolVel(vx - 1.15 * vn * nx, vz - 1.15 * vn * nz); worst = Math.max(worst, -vn); } }
    return worst;
  },
};
