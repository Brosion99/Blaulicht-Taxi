// Fahrersicht mit Lenkrad, Armaturenbrett und Windschutzscheibe (Nutzer 29.12.).
// Der Innenraum liegt in einer eigenen kleinen Szene und wird nach der Stadt mit gelöschter Tiefe darüber gezeichnet: So darf er 10 cm vor dem Auge
// liegen, ohne dass die Stadt ihre Tiefengenauigkeit verliert. Motorhaube, Spiegel und Motorrad sind das echte Wagenmodell; seine Außenhaut ist von innen unsichtbar.
import * as THREE from 'three';
const PI = Math.PI, V = (x, y, z) => new THREE.Vector3(x, y, z), klemm = (v, a, b) => Math.max(a, Math.min(b, v));
// Maße im Wagen (m, z nach hinten): E = Auge, C = Unterkante der Scheibe [z, y], D = Oberkante, H = Dach innen, B/R = halbe Breite an Gurtlinie/Dach, G = Gurtlinie, L = Heck
// rad = Lenkrad (Radius), max = Tachoende, art = Instrumente, col = Kunststoff oben/unten, zier = Leiste, marke = Zeichen auf der Nabe, schirm = Bildschirm [Breite, Höhe]
export const KAB = {
  vito:    { E: [-0.42, 1.54, -0.30], C: [-1.50, 1.31], D: [-0.80, 1.84], H: 1.88, B: 0.91, R: 0.80, G: 1.16, L: 2.40, rad: 0.195, max: 200, art: 'rund', col: ['#5a6069', '#3d4249'], zier: '#7d848c', marke: 'stern', schirm: [0.22, 0.13] },
  smax:    { E: [-0.38, 1.35, 0.00],  C: [-1.30, 1.16], D: [-0.55, 1.54], H: 1.60, B: 0.88, R: 0.60, G: 1.08, L: 1.90, rad: 0.188, max: 240, art: 'rund', col: ['#565b63', '#383c42'], zier: '#9aa1a8', marke: 'oval', schirm: [0.22, 0.13] },
  tourneo: { E: [-0.42, 1.60, -0.26], C: [-1.52, 1.38], D: [-0.76, 1.87], H: 1.92, B: 0.95, R: 0.77, G: 1.30, L: 2.35, rad: 0.195, max: 200, art: 'digital', col: ['#5e6269', '#42464c'], zier: '#5f666e', marke: 'oval', schirm: [0.30, 0.17] },
  bmw:     { E: [-0.36, 1.21, 0.15],  C: [-0.76, 1.04], D: [-0.17, 1.37], H: 1.42, B: 0.85, R: 0.56, G: 0.95, L: 1.90, rad: 0.184, max: 260, art: 'digital', col: ['#4c5057', '#32353a'], zier: '#a7adb3', marke: 'bmw', schirm: [0.27, 0.12] },
  audi:    { E: [-0.37, 1.36, 0.00],  C: [-0.96, 1.18], D: [-0.36, 1.52], H: 1.57, B: 0.87, R: 0.60, G: 1.02, L: 1.70, rad: 0.184, max: 200, art: 'digital', col: ['#53585f', '#363a40'], zier: '#b9bec4', marke: 'ringe', schirm: [0.26, 0.15] },
  porsche: { E: [-0.35, 1.11, 0.14],  C: [-0.96, 0.92], D: [-0.17, 1.24], H: 1.28, B: 0.84, R: 0.57, G: 0.88, L: 1.30, rad: 0.180, max: 320, art: 'fuenf', col: ['#45494f', '#2c2f34'], zier: '#c3c7cb', marke: 'wappen', schirm: [0.24, 0.10] },
  zivil:   { E: [-0.36, 1.22, 0.15],  C: [-0.80, 1.06], D: [-0.17, 1.38], H: 1.43, B: 0.88, R: 0.57, G: 0.96, L: 1.80, rad: 0.186, max: 260, art: 'digital', col: ['#574c45', '#3b342f'], zier: '#8d6f4e', marke: 'bmw', schirm: [0.30, 0.12] },
  motorrad: { E: [0, 1.42, 0.36], nick: -0.22 }
};
const cv = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };
const tex = c => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; };
const farbe = (g, col) => { const q = g.index ? g.toNonIndexed() : g, n = q.attributes.position.count, a = new Float32Array(n * 3), c = new THREE.Color(col); for (let i = 0; i < n; i++) a.set([c.r, c.g, c.b], i * 3); q.setAttribute('color', new THREE.BufferAttribute(a, 3)); q.deleteAttribute('uv'); return q; };
const zusammen = l => { const g = new THREE.BufferGeometry(); for (const k of ['position', 'normal', 'color']) { const a = new Float32Array(l.reduce((s, q) => s + q.attributes[k].array.length, 0)); let o = 0; for (const q of l) { a.set(q.attributes[k].array, o); o += q.attributes[k].array.length; q.dispose(); } g.setAttribute(k, new THREE.BufferAttribute(a, 3)); } return g; };
const flaeche = (col, ...p) => { const a = []; for (let i = 1; i + 1 < p.length; i++) a.push(...p[0], ...p[i], ...p[i + 1]); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(a, 3)); g.computeVertexNormals(); return farbe(g, col); };
const klotz = (b, h, t, x, y, z, col, rx = 0, ry = 0) => farbe(new THREE.BoxGeometry(b, h, t).rotateX(rx).rotateY(ry).translate(x, y, z), col);
const stange = (a, b, r, col, n = 6, r2 = r) => { const d = b.clone().sub(a), g = new THREE.CylinderGeometry(r2, r, d.length(), n); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), d.clone().normalize())); const m = a.clone().add(b).multiplyScalar(0.5); return farbe(g.translate(m.x, m.y, m.z), col); };
const leiste = (a, b, br, ti, col, aus) => { const d = b.clone().sub(a), y = d.clone().normalize(), z = aus.clone().addScaledVector(y, -aus.dot(y)).normalize(), x = V(0, 0, 0).crossVectors(y, z), m = a.clone().add(b).multiplyScalar(0.5), g = new THREE.BoxGeometry(br, d.length(), ti); g.applyMatrix4(new THREE.Matrix4().makeBasis(x, y, z).setPosition(m)); return farbe(g, col); };

function zeichen(art) {   // Markenzeichen auf der Lenkradnabe
  const [c, g] = cv(128, 128); g.translate(64, 64); g.fillStyle = '#1a1c1f'; g.beginPath(); g.arc(0, 0, 63, 0, 7); g.fill(); g.strokeStyle = g.fillStyle = '#d5dade';
  const kreis = (r, f) => { g.beginPath(); g.arc(0, 0, r, 0, 7); if (f) { g.fillStyle = f; g.fill(); } else g.stroke(); };
  if (art === 'stern') { g.lineWidth = 5; kreis(40); for (let i = 0; i < 3; i++) { g.save(); g.rotate(i * 2 * PI / 3); g.beginPath(); g.moveTo(0, -40); g.lineTo(6, -3); g.lineTo(-6, -3); g.fill(); g.restore(); } }
  else if (art === 'oval') { g.beginPath(); g.ellipse(0, 0, 50, 22, 0, 0, 7); g.fillStyle = '#123a86'; g.fill(); g.lineWidth = 4; g.stroke(); }
  else if (art === 'bmw') { kreis(42, '#e8edf2'); kreis(39, '#14171b'); kreis(27, '#f4f7fa'); g.fillStyle = '#2f7fd0'; for (const a of [0, PI]) { g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, 26, a, a + PI / 2); g.fill(); } }
  else if (art === 'ringe') { g.lineWidth = 5; for (let i = 0; i < 4; i++) { g.beginPath(); g.arc(-31.5 + i * 21, 0, 14, 0, 7); g.stroke(); } }
  else { g.beginPath(); g.moveTo(-26, -34); g.lineTo(26, -34); g.lineTo(24, 14); g.quadraticCurveTo(14, 34, 0, 40); g.quadraticCurveTo(-14, 34, -24, 14); g.closePath(); g.fillStyle = '#d8b04a'; g.fill(); g.fillStyle = '#a3262a'; g.fillRect(-20, -8, 14, 8); g.fillRect(6, -8, 14, 8); g.fillStyle = '#1b1b1b'; g.fillRect(-7, -8, 14, 20); }
  return tex(c);
}
// Zeigerstellung: links unten 0, über oben nach rechts unten = 1 (Drehwinkel um die Blickachse, 0 = nach oben)
const zeiger = t => (0.5 - klemm(t, 0, 1)) * 1.5 * PI;
function uhren(K) {   // Kombiinstrument: links Tacho, rechts Drehzahl; art 'fuenf' mit zwei kleinen Uhren außen
  const [c, g] = cv(640, 256), dig = K.art === 'digital'; g.fillStyle = dig ? '#0a0e14' : '#101113'; g.fillRect(0, 0, 640, 256);
  const uhr = (x, r, n, wert, rot, titel) => { g.save(); g.translate(x, 128);
    g.beginPath(); g.arc(0, 0, r, 0, 7); g.fillStyle = dig ? '#0d1420' : '#17191c'; g.fill(); g.lineWidth = dig ? 5 : 4; g.strokeStyle = dig ? '#3d7fd6' : '#8d949b'; g.stroke(); g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `600 ${Math.round(r * 0.19)}px Barlow, sans-serif`;
    for (let i = 0; i <= n; i++) { const w = -zeiger(i / n) - PI / 2, C = Math.cos(w), S = Math.sin(w); g.strokeStyle = g.fillStyle = rot !== undefined && i >= rot ? '#ff5a46' : '#eef2f6'; g.lineWidth = 4; g.beginPath(); g.moveTo(C * r * 0.93, S * r * 0.93); g.lineTo(C * r * 0.8, S * r * 0.8); g.stroke(); if (wert) g.fillText(wert(i), C * r * 0.61, S * r * 0.61); }
    if (titel) { g.fillStyle = '#9aa6b3'; g.font = `600 ${Math.round(r * 0.16)}px Barlow, sans-serif`; g.fillText(titel, 0, r * 0.72); } g.restore(); };
  const st = K.max > 220 ? 40 : 20;
  if (K.art === 'fuenf') { uhr(52, 46, 4, null); uhr(588, 46, 4, null); uhr(200, 100, 8, i => String(i * 40), undefined, 'km/h'); uhr(430, 112, 8, i => String(i), 7, '1/min'); }
  else { uhr(150, 116, K.max / st, i => String(i * st), undefined, 'km/h'); uhr(490, 116, 7, i => String(i), 6, K.marke === 'ringe' ? 'Leistung' : '1/min'); }
  return tex(c);
}
function funkschirm() {   // Mittelbildschirm: Funk, mit Absicht keine Karte (der Weg soll aus dem Kopf gefunden werden)
  const [c, g] = cv(320, 192); g.fillStyle = '#0c1420'; g.fillRect(0, 0, 320, 192); g.fillStyle = '#16345f'; g.fillRect(0, 0, 320, 40); g.fillStyle = '#e9eff6'; g.textBaseline = 'middle'; g.font = '600 24px Barlow, sans-serif'; g.fillText('Digitalfunk', 14, 21); g.fillStyle = '#7fd08a'; for (let i = 0; i < 4; i++) g.fillRect(262 + i * 11, 28 - i * 6, 7, 4 + i * 6);
  g.fillStyle = '#ffd34a'; g.font = '700 34px Barlow, sans-serif'; g.fillText('Peter 11/31', 14, 78); g.fillStyle = '#b8c6d6'; g.font = '500 22px Barlow, sans-serif'; g.fillText('Leitstelle Münster', 14, 112);
  ['Status 3', 'Ruf', 'Gruppe'].forEach((t, i) => { g.fillStyle = i ? '#22344c' : '#2f6b3b'; g.fillRect(12 + i * 101, 140, 94, 38); g.fillStyle = '#e9eff6'; g.font = '600 20px Barlow, sans-serif'; g.textAlign = 'center'; g.fillText(t, 59 + i * 101, 160); }); return tex(c);
}

function kabine(K) {   // Innenraum eines Wagens als Gruppe in Wagenkoordinaten
  const N = new THREE.Group(), [ex, ey, ez] = K.E, [cz, cy] = K.C, [dz, dy] = K.D, { H, B, R, G, L } = K, [c1, c2] = K.col, hell = '#a9adb2', himmel = '#c3c6c8', bunt = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }), T = [];
  const dach = z => H + (dy - H) * klemm((dz + 0.25 - z) / 0.25, 0, 1), hinten = Math.min(L, ez + 2.2), hz = hinten - (H - G) * 0.45;   // hz = Oberkante der Heckscheibe
  // Armaturenbrett: Querschnitt [z, y], über die ganze Breite gezogen
  const vz = ez - 0.66, vy = Math.min(cy - 0.01, ey - 0.19), P = [[cz, cy], [cz + (vz - cz) * 0.55, vy + 0.012], [vz - 0.05, vy], [vz, vy - 0.03], [vz + 0.015, vy - 0.10], [vz - 0.02, vy - 0.20], [vz + 0.03, vy - 0.24], [vz - 0.06, vy - 0.52]];
  for (let i = 0; i + 1 < P.length; i++) { const [a, b] = [P[i], P[i + 1]]; T.push(flaeche(i < 2 ? c1 : i === 4 ? '#0f1012' : c2, [-B, a[1], a[0]], [B, a[1], a[0]], [B, b[1], b[0]], [-B, b[1], b[0]])); }
  T.push(flaeche('#17181a', [-B, vy - 0.5, vz - 0.07], [B, vy - 0.5, vz - 0.07], [B, ey - 1.05, vz - 0.07], [-B, ey - 1.05, vz - 0.07]));   // Fußraum
  T.push(klotz(2 * B, 0.014, 0.012, 0, vy - 0.105, vz + 0.016, K.zier));
  for (const x of [-B + 0.11, B - 0.11]) { T.push(klotz(0.15, 0.07, 0.02, x, vy - 0.063, vz + 0.008, '#0c0d0f', -0.12)); for (let i = 0; i < 3; i++) T.push(klotz(0.135, 0.006, 0.012, x, vy - 0.045 - i * 0.018, vz + 0.018, '#4b5056')); }   // Lüftungsdüsen
  // Mittelkonsole mit Bedienteil für Blaulicht und Horn, Sitze, Boden
  T.push(klotz(0.26, 0.34, 0.75, 0, vy - 0.62, vz + 0.38, c2), klotz(0.18, 0.10, 0.02, 0, vy - 0.17, vz + 0.02, '#141518', -0.3)); for (let i = 0; i < 6; i++) T.push(klotz(0.022, 0.018, 0.01, -0.06 + (i % 3) * 0.06, vy - 0.155 - (i > 2 ? 0.03 : 0), vz + 0.034, i ? '#5a6068' : '#2f63d8', -0.3));
  T.push(flaeche('#17181a', [-B, ey - 1.05, cz], [B, ey - 1.05, cz], [B, ey - 1.05, hinten], [-B, ey - 1.05, hinten])); const bei = K.E[0] * -1;
  T.push(klotz(0.48, 0.60, 0.12, bei, ey - 0.42, ez + 0.28, '#474c53', -0.2), klotz(0.26, 0.16, 0.09, bei, ey - 0.02, ez + 0.37, '#474c53', -0.2), klotz(0.48, 0.14, 0.48, bei, ey - 0.72, ez, '#474c53'));
  // Dachhimmel, Rahmen der Scheibe, Säulen, Türen, Heck
  for (const [a, b] of [[dz, dz + 0.25], [dz + 0.25, hz]]) T.push(flaeche(himmel, [-R, dach(a), a], [R, dach(a), a], [R, dach(b), b], [-R, dach(b), b]));
  T.push(klotz(2 * R, 0.035, 0.05, 0, dy - 0.012, dz + 0.02, hell)); const zB = ez + 0.42;
  for (const s of [-1, 1]) { const aus = V(-s, 0, 0.9);
    T.push(leiste(V(s * (B - 0.015), cy - 0.04, cz + 0.02), V(s * (R - 0.005), dy, dz), 0.05, 0.04, hell, aus), leiste(V(s * R, dy - 0.01, dz), V(s * R, H - 0.02, dz + 0.25), 0.05, 0.05, hell, V(-s, 0, 0)), leiste(V(s * R, H - 0.02, dz + 0.24), V(s * R, H - 0.02, hz), 0.05, 0.05, hell, V(-s, 0, 0)));
    T.push(leiste(V(s * B, G - 0.05, zB), V(s * R, H - 0.02, zB - 0.03), 0.11, 0.04, hell, V(-s, 0, 0)), leiste(V(s * B, G - 0.05, hinten), V(s * R, H - 0.02, hz), 0.14, 0.05, hell, V(-s, 0, -0.6)));
    T.push(flaeche(c2, [s * B, G, cz], [s * B, G, hinten], [s * (B - 0.03), ey - 1.05, hinten], [s * (B - 0.03), ey - 1.05, cz]), klotz(0.055, 0.03, hinten - cz, s * (B - 0.02), G, (cz + hinten) / 2, c1), klotz(0.09, 0.05, 0.34, s * (B - 0.05), G - 0.24, ez - 0.12, c1), klotz(0.02, 0.025, 0.12, s * (B - 0.045), G - 0.12, ez - 0.32, K.zier)); }
  T.push(klotz(2 * B, G - ey + 1.05, 0.03, 0, (G + ey - 1.05) / 2, hinten, c2), klotz(2 * R, 0.05, 0.05, 0, H - 0.02, hz, hell));
  // Innenspiegel, Sonnenblenden, Wischer
  const sz = dz - 0.02, sy = dy - 0.075; T.push(stange(V(0, dy, dz), V(0, sy, sz + 0.01), 0.008, '#16181a'), klotz(0.21, 0.06, 0.022, 0, sy, sz, '#131416', 0.1, -0.22));
  for (const s of [-1, 1]) T.push(klotz(0.34, 0.012, 0.13, s * R * 0.52, dach(dz + 0.1) - 0.012, dz + 0.105, '#b3b6b9', 0.16));
  { const u = V(0, dy - cy, dz - cz).normalize(), auf = (x, t) => V(x, cy + 0.012, cz - 0.012).addScaledVector(u, t); T.push(stange(auf(ex - 0.34, 0.015), auf(ex + 0.28, 0.05), 0.006, '#0c0d0e', 5), stange(auf(0.1, 0.015), auf(0.72, 0.045), 0.006, '#0c0d0e', 5)); }
  // Instrumente unter einer Haube, zum Fahrer geneigt
  const iy = vy - 0.045, neig = Math.atan2(ey - iy, 0.66) * 0.85, kombi = new THREE.Group(); kombi.position.set(ex, iy, vz + 0.035); kombi.rotation.x = -neig; N.add(kombi);
  T.push(klotz(0.40, 0.022, 0.15, ex, vy + 0.036, vz - 0.01, c1, -0.06)); for (const s of [-1, 1]) T.push(klotz(0.02, 0.14, 0.12, ex + s * 0.195, vy - 0.035, vz + 0.0, c1));
  const anz = new THREE.Mesh(new THREE.PlaneGeometry(0.36, 0.144), new THREE.MeshBasicMaterial({ map: uhren(K) })); kombi.add(anz);
  const m = 0.36 / 640, plaetze = K.art === 'fuenf' ? [[200, 100], [430, 112]] : [[150, 116], [490, 116]], nm = new THREE.MeshBasicMaterial({ color: '#ff5b3a' }), nadeln = plaetze.map(([x, r]) => { const z = new THREE.Group(); z.position.set((x - 320) * m, 0, 0.002); z.add(new THREE.Mesh(new THREE.PlaneGeometry(0.0035, r * m * 0.95).translate(0, r * m * 0.36, 0), nm), new THREE.Mesh(new THREE.CircleGeometry(r * m * 0.15, 14).translate(0, 0, 0.0005), new THREE.MeshBasicMaterial({ color: '#2a2d31' }))); kombi.add(z); return z; });
  const [dc, dg] = cv(128, 96), dt = tex(dc), ziffern = new THREE.Mesh(new THREE.PlaneGeometry(0.06, 0.045), new THREE.MeshBasicMaterial({ map: dt })); ziffern.position.set(K.art === 'fuenf' ? (430 - 320) * m : 0, K.art === 'fuenf' ? 0.036 : 0, 0.0015); if (K.art === 'fuenf') ziffern.scale.setScalar(0.62); kombi.add(ziffern);
  // Mittelbildschirm, zum Fahrer gedreht
  const [sb, sh] = K.schirm, sx = 0.02, su = K.art === 'rund' ? vy - 0.02 : vy + sh * 0.18; T.push(klotz(sb + 0.02, sh + 0.02, 0.018, sx, su, vz + 0.05, '#0d0e10', -0.2, -0.2)); const schirm = new THREE.Mesh(new THREE.PlaneGeometry(sb, sh), new THREE.MeshBasicMaterial({ map: funkschirm() })); schirm.rotation.set(-0.2, -0.2, 0, 'YXZ'); schirm.position.set(sx, su, vz + 0.05).add(V(0, 0, 0.0105).applyEuler(schirm.rotation)); N.add(schirm);
  // Spiegelglas: heller Himmel oben, Straße unten
  { const [c, g] = cv(64, 32), v = g.createLinearGradient(0, 0, 0, 32); v.addColorStop(0, '#c3d3e4'); v.addColorStop(0.5, '#a9b8c6'); v.addColorStop(0.55, '#76807f'); v.addColorStop(1, '#565a5e'); g.fillStyle = v; g.fillRect(0, 0, 64, 32); const q = new THREE.Mesh(new THREE.PlaneGeometry(0.192, 0.045), new THREE.MeshBasicMaterial({ map: tex(c) })); q.rotation.set(0.1, -0.22, 0, 'YXZ'); q.position.set(0, sy, sz).add(V(0, 0, 0.0125).applyEuler(q.rotation)); N.add(q); }
  N.add(new THREE.Mesh(zusammen(T), bunt));
  // Scheibe: Tönungsstreifen oben und ein schwacher Schimmer
  { const [c, g] = cv(128, 128), v = g.createLinearGradient(0, 0, 0, 128); v.addColorStop(0, 'rgba(40,70,95,.55)'); v.addColorStop(0.16, 'rgba(60,95,120,.10)'); v.addColorStop(1, 'rgba(170,200,220,.05)'); g.fillStyle = v; g.fillRect(0, 0, 128, 128); g.fillStyle = 'rgba(255,255,255,.055)'; g.beginPath(); g.moveTo(70, 0); g.lineTo(92, 0); g.lineTo(60, 128); g.lineTo(30, 128); g.fill();
    const s = new THREE.BufferGeometry(); s.setAttribute('position', new THREE.Float32BufferAttribute([-B, cy, cz, B, cy, cz, R, dy, dz, -R, dy, dz], 3)); s.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 1, 0, 1, 1, 0, 1], 2)); s.setIndex([0, 1, 2, 0, 2, 3]); const q = new THREE.Mesh(s, new THREE.MeshBasicMaterial({ map: tex(c), transparent: true, depthWrite: false, side: THREE.DoubleSide })); q.renderOrder = 5; N.add(q); }
  // Lenkrad
  const ly = vy - 0.125, lz = ez - 0.47, saeule = new THREE.Group(), lenk = new THREE.Group(), r = K.rad, S = []; saeule.position.set(ex, ly, lz); saeule.rotation.x = -0.42; saeule.add(lenk); N.add(saeule);
  const sport = K.art === 'fuenf' || K.marke === 'bmw'; S.push(farbe(new THREE.TorusGeometry(r, sport ? 0.0165 : 0.015, 8, 40), '#24272b'), farbe(new THREE.SphereGeometry(1, 16, 10).scale(0.062, 0.055, 0.022).translate(0, -0.004, -0.012), '#34383e'));
  for (const s of [-1, 1]) S.push(klotz(r - 0.05, 0.034, 0.014, s * (r + 0.045) / 2, 0.002, -0.010, '#34383e'), klotz(0.035, 0.024, 0.006, s * 0.085, 0.002, -0.001, K.zier), klotz(0.012, 0.010, 0.006, s * 0.078, 0.002, 0.002, '#0c0d0e'));
  if (sport) for (const s of [-1, 1]) S.push(stange(V(s * 0.012, -0.045, -0.012), V(s * 0.022, -r, 0), 0.008, K.zier)); else S.push(klotz(0.05, r - 0.045, 0.014, 0, -(r + 0.045) / 2, -0.010, '#34383e'));
  lenk.add(new THREE.Mesh(zusammen(S), bunt)); const mz = new THREE.Mesh(new THREE.CircleGeometry(0.026, 24), new THREE.MeshLambertMaterial({ map: zeichen(K.marke) })); mz.position.z = 0.0115; lenk.add(mz);
  // Blinker- und Wischerhebel
  for (const s of [-1, 1]) { const h = new THREE.Mesh(stange(V(s * 0.03, 0.01, -0.05), V(s * 0.15, 0.035, -0.045), 0.007, '#0f1011'), bunt); saeule.add(h); }
  // Hände und Unterarme: die Hand wandert am Kranz mit, der Ellbogen bleibt
  const A = arme(N, bunt, s => V(ex + s * 0.27, ly - 0.17, ez - 0.10)); let kmh = -1; const p = V(0, 0, 0);
  N.userData = { kleiden: A.kleiden, kombi, lenk, schirm, bild(st, rpm) {
    const w = klemm(st.steer * 5, -1.9, 1.9); lenk.rotation.z = w;
    for (const a of A.l) { const t = (a.s > 0 ? 0.30 : PI - 0.30) + klemm(w, -1.05, 1.05); a.hand.rotation.set(-0.42, 0, 0); a.hand.position.copy(p.set(Math.cos(t) * r, Math.sin(t) * r, 0).applyEuler(saeule.rotation).add(saeule.position)); a.hand.rotateZ(t - (a.s > 0 ? 0 : PI)); A.richten(a); }
    const v = Math.abs(st.v) * 3.6, n = Math.round(v); nadeln[0].rotation.z = zeiger(v / K.max); nadeln[1].rotation.z = zeiger(K.marke === 'ringe' ? 0.08 + klemm(rpm, 0, 1) * 0.8 : rpm);
    if (n !== kmh) { kmh = n; tafel(dg, n); dt.needsUpdate = true; } } };
  return N;
}
const tafel = (g, n) => { g.fillStyle = '#0a0e14'; g.fillRect(0, 0, 128, 96); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#f2f6fa'; g.font = '700 58px Barlow, sans-serif'; g.fillText(String(n), 64, 40); g.fillStyle = '#93a3b4'; g.font = '600 22px Barlow, sans-serif'; g.fillText('km/h', 64, 80); };
const STOFF = { langhemd: ['#a9c6e8', false], softshell: ['#d6ee1e', false], hemd: ['#a9c6e8', true], polo: ['#262b4e', true], jacke: ['#24305a', false], leder: ['#1f2025', false], pulli: ['#2a3556', false], moto: ['#1a1f2e', false], tshirt: ['#15171d', true], hjacke: ['#1c2233', false] };   // [Farbe, kurzer Ärmel]

// Hände und Unterarme in der Kleidung vom Ausrüster; die Hand setzt der Aufrufer, der Ellbogen bleibt
function arme(N, bunt, ell) {
  const l = [-1, 1].map(s => { const hand = new THREE.Group(), arm = new THREE.Mesh(new THREE.BufferGeometry(), bunt); N.add(hand, arm); return { s, hand, arm, ell: ell(s) }; }), q = new THREE.Quaternion(), p = V(0, 0, 0), hoch = V(0, 1, 0); let kleid = '';
  return { l, richten(a) { const v = a.hand.position.clone().add(p.set(a.s * 0.022, -0.012, 0.03)).sub(a.ell), n = v.length(); a.arm.position.copy(a.ell); a.arm.quaternion.copy(q.setFromUnitVectors(hoch, v.divideScalar(n))); a.arm.scale.set(1, n, 1); },
    kleiden(k, haut, handschuh) { if (kleid === k + haut) return; kleid = k + haut; const schoner = k.endsWith('+'); if (schoner) k = k.slice(0, -1); const [stoff, kurz] = STOFF[k] || STOFF.hemd, hf = handschuh || haut;
      for (const a of l) { const s = a.s, L = [farbe(new THREE.CylinderGeometry(0.027, 0.041, 1, 8).translate(0, 0.5, 0), kurz ? haut : stoff)]; if (kurz) L.push(farbe(new THREE.CylinderGeometry(0.05, 0.056, 0.3, 8).translate(0, 0.02, 0), stoff)); else if (k === 'jacke') L.push(farbe(new THREE.CylinderGeometry(0.033, 0.034, 0.07, 8).translate(0, 0.93, 0), '#d9dfe6')); if (schoner) L.push(farbe(new THREE.CylinderGeometry(0.041, 0.05, 0.5, 8).translate(0, 0.52, 0), '#1b1d23'), farbe(new THREE.CylinderGeometry(0.043, 0.045, 0.05, 8).translate(0, 0.68, 0), '#0e0f13')); a.arm.geometry.dispose(); a.arm.geometry = zusammen(L);
        for (const c of [...a.hand.children]) { c.geometry.dispose(); a.hand.remove(c); } const h = [klotz(0.036, 0.078, 0.05, s * 0.026, 0, 0.006, hf)]; for (let i = 0; i < 4; i++) h.push(klotz(0.046, 0.0185, 0.03, 0, 0.029 - i * 0.0195, 0.026, hf)); h.push(klotz(0.022, 0.05, 0.022, -s * 0.004, 0.05, 0.016, hf, 0.25)); a.hand.add(new THREE.Mesh(zusammen(h), bunt)); } } };
}
function anzeigeMotorrad(car) {   // Tacho auf der Anzeigefläche des Motorrads, Arme am Lenker (der Fahrer selbst ist in dieser Ansicht aus)
  const [c, g] = cv(128, 96), t = tex(c), m = new THREE.Mesh(new THREE.PlaneGeometry(0.105, 0.072), new THREE.MeshBasicMaterial({ map: t })), leib = car.children.find(k => k.isGroup); m.rotation.x = -0.5; m.position.set(0, 1.158, -0.425); m.visible = false; leib.add(m); let alt = -1;
  const N = new THREE.Group(), A = arme(N, new THREE.MeshLambertMaterial({ vertexColors: true }), s => V(s * 0.40, 0.98, 0.16)), M = 0.87;
  return { m, leib, N, kleiden: (k, h) => A.kleiden(k, h, '#17181b'), bild(st) { const d = st.steer * 0.35; N.rotation.z = leib.rotation.z;
    for (const a of A.l) { const x = a.s * 0.37, z = 0.065; a.hand.position.set((x * Math.cos(d) + z * Math.sin(d)) * M, 1.055 * M, (-0.30 - x * Math.sin(d) + z * Math.cos(d)) * M); a.hand.rotation.set(0, d - a.s * 0.45, PI / 2 * a.s, 'YXZ'); A.richten(a); }
    const n = Math.round(Math.abs(st.v) * 3.6); if (n !== alt) { alt = n; tafel(g, n); t.needsUpdate = true; } } };
}

export const COCKPIT = {
  an: false, da: {}, S: null,
  bauen(id, car) {
    if (!this.S) { const S = this.S = new THREE.Scene(); S.add(new THREE.HemisphereLight('#dfe9f5', '#6b6656', 1.45)); const l = new THREE.DirectionalLight('#fff1d6', 2.4); l.position.set(-300, 600, 200); this.blau = new THREE.DirectionalLight('#3d6bff', 0); this.blau.position.set(0, 3, -2); S.add(l, this.blau); this.innen = new THREE.Group(); this.innen.rotation.order = 'YXZ'; S.add(this.innen, this.blau.target); }
    return this.da[id] || (this.da[id] = id === 'motorrad' ? anzeigeMotorrad(car) : kabine(KAB[id]));
  },
  // Kamera in den Kopf des Fahrers setzen: dreh = Blick zur Seite (rad), kipp = nach oben
  kamera(camera, car, id, st, dreh, kipp) {
    const K = KAB[id], lz = id === 'motorrad' ? this.bauen(id, car).leib.rotation.z : 0;
    car.position.set(st.x, st.y + 0.08, st.z); car.rotation.y = st.h; car.rotation.x = st.pitch; car.updateMatrixWorld();
    camera.position.set(...K.E).applyAxisAngle(V(0, 0, 1), lz).applyMatrix4(car.matrixWorld);
    camera.quaternion.copy(car.quaternion).multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(kipp + (K.nick || -0.07), dreh, lz * 0.6, 'YXZ'))); this.an = true;
  },
  // nach der Stadt aufrufen; X = { renderer, camera, scene, car, id, st, rpm (0..1), kleid, haut, blau }
  zeichnen(X) {
    const { renderer: r, camera: c, scene, car, id } = X, N = this.bauen(id, car), moto = id === 'motorrad'; this.innen.clear();
    const F = moto ? N : N.userData, weg = moto ? [...car.userData.fahrer, ...car.userData.sozius].filter(k => k.visible) : [];   // auch der Kollege auf dem Rücksitz: Jacke und Weste ragen sonst vor das Auge (Nutzer 29.12.)
    this.innen.add(moto ? N.N : N); this.innen.position.copy(car.position); this.innen.rotation.copy(car.rotation); F.kleiden(X.kleid, X.haut); F.bild(X.st, X.rpm); if (moto) N.m.visible = true; for (const k of weg) k.visible = false; this.blau.intensity = X.blau ? 1.6 : 0;
    const { near, far } = c, sicht = car.visible; c.near = 0.04; c.far = 30; c.updateProjectionMatrix(); r.autoClear = false; r.clearDepth(); this.S.add(car); car.visible = true;
    try { r.render(this.S, c); } finally { scene.add(car); car.visible = sicht; if (moto) N.m.visible = false; for (const k of weg) k.visible = true; r.autoClear = true; c.near = near; c.far = far; c.updateProjectionMatrix(); }
  }
};
