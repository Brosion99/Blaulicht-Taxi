// Fahndungen (Nutzer 29.12.2026): Tafel in den Wachen mit gesuchten Personen und Fahrzeugen, die unauffällig im Verkehr mitlaufen.
// Kontrollieren lassen sich nur Gesuchte: Wer neben ihnen anhält, bekommt den Knopf dazu, der Abschluss bringt Punkte und XP. Nur in der Kampagne.
import { GRUENDE, personen, wagenteile } from './ideen.js';   // eigene Ideen (Nutzer 30.12.)
import { MENGE, aussehen, LIPP } from './menschen.js';
import * as THREE from 'three';
import { DEBUG } from './debug.js';
const KEY = 'sm_fahndung', PUNKTE = 200, XPUNKTE = 100, NAH = { p: 8, w: 9 }, FERN = 20, rnd = a => a[Math.floor(Math.random() * a.length)], el = (n, k, t) => { const e = document.createElement(n); if (k) e.className = k; if (t !== undefined) e.textContent = t; return e; };
const ganz = x => Number.isFinite(x) && x > 0 ? Math.floor(x) : 0, hex = c => new THREE.Color(c);
// Kleidungs- und Lackfarben in Worten, Schlüssel wie TOPS, PANTS, HAIR und PAINT in game.js
const OBEN = { '#2b3a55': 'dunkelblaues', '#7a2630': 'weinrotes', '#3c5a3a': 'dunkelgrünes', '#d8d4cb': 'beiges', '#1f1f22': 'schwarzes', '#b6883a': 'ockerfarbenes', '#5b6f8a': 'graublaues', '#8a4f7a': 'violettes', '#e2e2e2': 'weißes', '#33506e': 'blaues', '#a33f2c': 'rostrotes', '#6b6b6b': 'graues' };
const HOSE = { '#262a33': 'schwarze', '#3b4b66': 'blaue', '#1c1c1e': 'schwarze', '#5a5146': 'braune', '#6d7480': 'graue', '#2f3b52': 'dunkelblaue' };
const LACK = { '#5d6166': 'Grau', '#1d1f22': 'Schwarz', '#e9eaec': 'Weiß', '#22406e': 'Blau', '#a9adb2': 'Silber', '#8e1d1f': 'Rot', '#2e4a35': 'Dunkelgrün', '#7a5a3a': 'Braun' };
const GRUND = { p: ['Ladendiebstahl', 'Einbruchdiebstahl', 'Körperverletzung', 'Betrug', 'Sachbeschädigung', 'Fahrraddiebstahl', 'offener Haftbefehl', 'Taschendiebstahl', 'Raub', 'Hausfriedensbruch', 'Urkundenfälschung', 'Zechprellerei', 'Trickdiebstahl', 'Bedrohung', 'Graffiti'], w: ['Unfallflucht', 'als gestohlen gemeldet', 'Tankbetrug', 'nach Einbruch geflüchtet', 'Kennzeichenmissbrauch', 'illegales Autorennen', 'Fahren ohne Versicherung', 'Unterschlagung', 'nach Raub geflüchtet', 'Fahren ohne Fahrerlaubnis', 'Nötigung im Verkehr', 'illegale Müllentsorgung'] };

// ------------------------------------------------------------ Merkmale: Teile, die über das Modell gelegt werden
let X = null;   // Zugänge aus game.js
const teil = l => X.merge(l.map(([g, c, x = 0, y = 0, z = 0, ry = 0, rx = 0, rz = 0]) => X.colored(X.at(g, x, y, z, ry, rx, rz), c)));
const K = (r, t0, t1, p0 = 0, p1 = Math.PI * 2) => new THREE.SphereGeometry(r, 14, 8, p0, p1, t0, t1), Q = (a, b, c) => new THREE.BoxGeometry(a, b, c);
// wo: k = am Körper, arm = linker Arm, handR = rechter Arm, arme = beide Arme, bein = beide Beine; o: belegte Stellen, zwei Merkmale an derselben Stelle schließen sich aus; farbe: eigene Farbe je Person
// Neue Kopfbedeckungen, Frisuren und Bärte auch in KAPPE, KAHL und BARTIG in menschen.js eintragen
const KO = l => teil(l).translate(0, -1.66, 0).scale(1.18, 1.18, 1.18).translate(0, 1.653, 0);   // Teile am Kopf (gebaut für Kopfmitte 1,66) auf die Kopfgröße der Figuren bringen
const PERSON = {
  kapuze: { t: 'Kapuze über dem Kopf', wo: 'k', o: ['kopf'], farbe: p => p.top, bau: () => KO([[K(0.158, 0.25, 2.2, Math.PI * 1.5 + 0.72, Math.PI * 2 - 1.44), '#dcdcdc', 0, 1.672, 0.012], [K(0.158, 0, 0.42), '#dcdcdc', 0, 1.672, 0.012], [new THREE.CylinderGeometry(0.125, 0.16, 0.09, 12, 1, true), '#c4c4c4', 0, 1.515, 0.01]]) },
  cap: { t: 'dunkelrote Basecap', wo: 'k', o: ['kopf'], bau: () => KO([[K(0.134, 0, 1.45), '#7d2328', 0, 1.69, 0.008], [Q(0.17, 0.014, 0.12), '#6a1c21', 0, 1.705, -0.165, 0, 0.12]]) },
  muetze: { t: 'graue Strickmütze', wo: 'k', o: ['kopf'], bau: () => KO([[K(0.137, 0, 1.5), '#70757c', 0, 1.693, 0.01], [new THREE.CylinderGeometry(0.14, 0.14, 0.05, 14), '#5c6167', 0, 1.7, 0.01], [K(0.035, 0, 3.15), '#8b9097', 0, 1.845, 0.01]]) },
  rucksack: { t: 'schwarzer Rucksack', wo: 'k', o: ['ruecken', 'brust'], bau: () => teil([[Q(0.29, 0.4, 0.15), '#1b1c20', 0, 1.24, 0.2], [Q(0.22, 0.17, 0.05), '#2b2d33', 0, 1.15, 0.295], [Q(0.045, 0.36, 0.06), '#1b1c20', -0.12, 1.27, -0.125], [Q(0.045, 0.36, 0.06), '#1b1c20', 0.12, 1.27, -0.125]]) },
  brille: { t: 'Sonnenbrille', wo: 'k', o: ['augen'], bau: () => KO([[Q(0.075, 0.045, 0.02), '#0d0d10', -0.048, 1.658, -0.113], [Q(0.075, 0.045, 0.02), '#0d0d10', 0.048, 1.658, -0.113], [Q(0.03, 0.012, 0.018), '#0d0d10', 0, 1.668, -0.119], [Q(0.01, 0.014, 0.07), '#0d0d10', -0.096, 1.665, -0.082, -0.37], [Q(0.01, 0.014, 0.06), '#0d0d10', -0.11, 1.665, -0.022], [Q(0.01, 0.014, 0.07), '#0d0d10', 0.096, 1.665, -0.082, 0.37], [Q(0.01, 0.014, 0.06), '#0d0d10', 0.11, 1.665, -0.022]]) },
  bart: { t: 'Vollbart', wo: 'k', o: ['bart'], farbe: p => p.hair, bau: () => MENGE.G.vollbart || teil([[Q(0.17, 0.085, 0.09), '#fff', 0, 1.585, -0.075], [Q(0.1, 0.022, 0.03), '#fff', 0, 1.628, -0.108], [Q(0.03, 0.11, 0.07), '#fff', -0.1, 1.635, -0.03], [Q(0.03, 0.11, 0.07), '#fff', 0.1, 1.635, -0.03]]) },
  schal: { t: 'heller Schal', wo: 'k', nicht: ['#d8d4cb'], o: ['hals', 'brust'], bau: () => { const r = new THREE.TorusGeometry(0.092, 0.046, 7, 16); r.rotateX(Math.PI / 2); return teil([[r, '#d9cfb4', 0, 1.512, 0], [Q(0.08, 0.3, 0.05), '#cfc4a6', 0.06, 1.36, -0.137]]); } },
  tuete: { t: 'weiße Plastiktüte in der Hand', wo: 'handR', o: ['hand'], bau: () => teil([[Q(0.05, 0.12, 0.012), '#e9ebee', 0, -0.72, 0], [Q(0.1, 0.3, 0.24), '#e9ebee', 0, -0.92, 0]]) },
  gips: { t: 'linker Arm eingegipst', wo: 'arm', o: ['arm'], bau: () => teil([[Q(0.142, 0.34, 0.15), '#f0eee6', 0, -0.4, 0]]) },
  schuhe: { t: 'rote Schuhe', wo: 'bein', o: ['fuss'], bau: () => teil([[MENGE.G.schuh.clone().translate(0, 0.835, 0.04).scale(1.09, 1.1, 1.05).translate(0, -0.831, -0.04), '#b3201f']]) },
  hut: { t: 'dunkler Hut', wo: 'k', o: ['kopf'], bau: () => KO([[new THREE.CylinderGeometry(0.205, 0.205, 0.014, 18), '#2a2622', 0, 1.728, 0.008], [new THREE.CylinderGeometry(0.118, 0.142, 0.115, 16), '#2a2622', 0, 1.79, 0.008], [new THREE.CylinderGeometry(0.142, 0.1445, 0.028, 16), '#6b5a45', 0, 1.75, 0.008]]) },
  kapphinten: { t: 'blaue Kappe verkehrt herum', wo: 'k', o: ['kopf'], bau: () => KO([[K(0.134, 0, 1.45), '#2b4d7c', 0, 1.69, 0.008], [Q(0.17, 0.014, 0.11), '#223e66', 0, 1.7, 0.17, 0, 0.2]]) },
  kopfhoerer: { t: 'große Kopfhörer', wo: 'k', o: ['kopf'], bau: () => KO([[new THREE.TorusGeometry(0.139, 0.011, 6, 18, Math.PI), '#e4e6e9', 0, 1.672, 0.005], ...[-1, 1].flatMap(s => [[new THREE.CylinderGeometry(0.044, 0.044, 0.034, 14).rotateZ(Math.PI / 2), '#e4e6e9', s * 0.137, 1.662, 0.005], [new THREE.CylinderGeometry(0.03, 0.03, 0.012, 14).rotateZ(Math.PI / 2), '#8d9299', s * 0.158, 1.662, 0.005]])]) },
  irokese: { t: 'Irokesenschnitt', wo: 'k', o: ['kopf'], farbe: p => p.hair, bau: () => MENGE.frisur(9) },
  glatze: { t: 'Glatze', wo: 'k', o: ['kopf'], bau: () => null },
  zoepfe: { t: 'zwei geflochtene Zöpfe', wo: 'k', o: ['kopf', 'hals', 'brust'], farbe: p => p.hair, bau: () => MENGE.frisur(13, 1) },
  dreads: { t: 'lange Dreadlocks', wo: 'k', o: ['kopf', 'hals', 'brust'], farbe: p => p.hair, bau: () => MENGE.frisur(36) },
  afro: { t: 'Afro', wo: 'k', o: ['kopf'], farbe: p => p.hair, bau: () => MENGE.frisur(7) },
  vokuhila: { t: 'Vokuhila', wo: 'k', o: ['kopf', 'hals'], farbe: p => p.hair, bau: () => MENGE.frisur(28) },
  blauhaar: { t: 'blau gefärbte Haare', wo: 'k', o: ['kopf'], farbe: () => hex('#3f6f9e'), bau: () => MENGE.frisur(14, 1) },
  rothaar: { t: 'knallrot gefärbte Haare', wo: 'k', o: ['kopf'], farbe: () => hex('#b02a2e'), bau: () => MENGE.frisur(41) },
  ziegenbart: { t: 'Ziegenbart', wo: 'k', o: ['bart'], farbe: p => p.hair, bau: () => MENGE.bart(16) },
  backenbart: { t: 'Backenbart mit freiem Kinn', wo: 'k', o: ['bart'], farbe: p => p.hair, bau: () => MENGE.bart(18) },
  schnauzer: { t: 'buschiger Schnurrbart', wo: 'k', o: ['bart'], farbe: p => p.hair, bau: () => MENGE.bart(3) },
  maske: { t: 'hellblauer Mundschutz', wo: 'k', o: ['bart'], bau: () => KO([[K(0.116, 1.52, 2.35, Math.PI * 1.5 - 0.85, 1.7), '#a9cbdc', 0, 1.655, 0]]) },
  warnweste: { t: 'orange Warnweste', wo: 'k', o: ['brust', 'ruecken'], bau: () => teil([[X.taperBox(0.364, 0.438, 0.47, 0.226, 0.25, 1.0), '#d9641c'], [X.taperBox(0.342, 0.348, 0.045, 0.237, 0.239, 1.08), '#cfd3d6'], [X.taperBox(0.354, 0.36, 0.045, 0.244, 0.246, 1.2), '#cfd3d6']]) },
  umhaenge: { t: 'braune Umhängetasche', wo: 'k', o: ['brust', 'ruecken', 'huefte'], bau: () => teil([[Q(0.042, 0.62, 0.02), '#5b3d26', 0, 1.235, -0.108, 0, 0, 0.58], [Q(0.042, 0.62, 0.02), '#5b3d26', 0, 1.235, 0.108, 0, 0, 0.58], [Q(0.28, 0.2, 0.085), '#6e4b2f', 0.09, 0.98, 0.155], [Q(0.285, 0.1, 0.09), '#5b3d26', 0.09, 1.035, 0.157]]) },
  bauchtasche: { t: 'rote Bauchtasche', wo: 'k', o: ['huefte'], bau: () => teil([[X.taperBox(0.352, 0.356, 0.035, 0.214, 0.216, 0.985), '#6d1d20'], [Q(0.21, 0.11, 0.07), '#9c2a2c', 0, 1.0, -0.135], [Q(0.17, 0.012, 0.075), '#d0d3d6', 0, 1.02, -0.135]]) },
  krawatte: { t: 'gelbe Krawatte', wo: 'k', nicht: ['#b6883a', '#d8d4cb'], o: ['hals', 'brust'], bau: () => teil([[Q(0.055, 0.32, 0.02), '#d2ac35', 0, 1.3, -0.109], [Q(0.042, 0.036, 0.03), '#b08d22', 0, 1.472, -0.112]]) },
  kette: { t: 'dicke Goldkette', wo: 'k', o: ['hals'], bau: () => teil([[new THREE.TorusGeometry(0.075, 0.0095, 6, 16, Math.PI).rotateZ(Math.PI).scale(1, 1.25, 1), '#d3a62c', 0, 1.49, -0.118]]) },
  querstreifen: { t: 'weißer Querstreifen am Oberteil', wo: 'k', nicht: ['#e2e2e2', '#d8d4cb'], o: ['brust', 'ruecken'], bau: () => teil([[X.taperBox(0.345, 0.352, 0.065, 0.2245, 0.2275, 1.2), '#e9e9e6']]) },
  aufdruck: { t: 'gelber Aufdruck am Rücken', wo: 'k', nicht: ['#b6883a'], o: ['ruecken'], bau: () => teil([[Q(0.22, 0.05, 0.02), '#e2b21c', 0, 1.24, 0.103], [Q(0.16, 0.05, 0.02), '#e2b21c', 0, 1.16, 0.1015]]) },
  traeger: { t: 'rote Hosenträger', wo: 'k', nicht: ['#7a2630', '#a33f2c'], o: ['brust', 'ruecken'], bau: () => teil([-1, 1].flatMap(s => [-1, 1].map(r => [Q(0.034, 0.535, 0.02), '#9c2027', s * 0.09, 1.228, r * 0.1065, 0, r * 0.025]))) },
  koffer: { t: 'Aktenkoffer in der Hand', wo: 'handR', o: ['hand'], bau: () => teil([[Q(0.085, 0.28, 0.4), '#4a3020', 0.03, -0.86, 0], [Q(0.09, 0.012, 0.405), '#c2a14a', 0.03, -0.8, 0], [Q(0.022, 0.05, 0.13), '#2a1c13', 0.03, -0.695, 0]]) },
  schirm: { t: 'roter Regenschirm in der Hand', wo: 'handR', o: ['hand'], bau: () => teil([[new THREE.CylinderGeometry(0.042, 0.012, 0.52, 8), '#a02630', 0.03, -0.98, 0], [new THREE.CylinderGeometry(0.009, 0.009, 0.8, 6), '#2a2b2e', 0.03, -0.93, 0], [Q(0.028, 0.05, 0.03), '#6e4b2f', 0.03, -0.695, 0]]) },
  sporttasche: { t: 'blaue Sporttasche in der Hand', wo: 'handR', o: ['hand'], bau: () => teil([[new THREE.CylinderGeometry(0.105, 0.105, 0.46, 10).rotateX(Math.PI / 2), '#2d5590', 0.02, -0.89, 0], [new THREE.CylinderGeometry(0.108, 0.108, 0.04, 10).rotateX(Math.PI / 2), '#e6e8ea', 0.02, -0.89, -0.14], [new THREE.CylinderGeometry(0.108, 0.108, 0.04, 10).rotateX(Math.PI / 2), '#e6e8ea', 0.02, -0.89, 0.14], [Q(0.02, 0.14, 0.02), '#1d2026', 0, -0.72, -0.08, 0, 0.5], [Q(0.02, 0.14, 0.02), '#1d2026', 0, -0.72, 0.08, 0, -0.5]]) },
  handschuhe: { t: 'weiße Handschuhe', wo: 'arme', o: ['arm'], bau: () => teil([[Q(0.092, 0.125, 0.098), '#eceae4', 0, -0.61, 0]]) },
  armbinde: { t: 'gelbe Binde am linken Arm', wo: 'arm', o: ['arm'], bau: () => teil([[Q(0.116, 0.085, 0.126), '#d9b31f', 0, -0.17, 0]]) },
  loch: { t: 'Löcher in der Hose', wo: 'bein', o: ['hose'], farbe: p => p.skin, bau: () => teil([[Q(0.075, 0.05, 0.014), '#fff', 0.008, -0.43, -0.0735], [Q(0.045, 0.03, 0.014), '#e6e0dc', -0.015, -0.3, -0.0765], [Q(0.05, 0.022, 0.014), '#e6e0dc', 0.015, -0.5, -0.072]]) },
  seitenstreifen: { t: 'weiße Streifen an der Hose', wo: 'bein', o: ['hose'], bau: () => teil([-1, 1].map(s => [Q(0.012, 0.76, 0.04), '#e9e9e6', s * 0.0685, -0.4, 0, 0, 0, s * -0.0203])) },
  socken: { t: 'weiße Socken über der Hose', wo: 'bein', o: ['hose', 'fuss'], bau: () => teil([[X.taperBox(0.134, 0.142, 0.15, 0.146, 0.154, -0.81), '#eeeeea']]) },
  stiefel: { t: 'gelbe Gummistiefel', wo: 'bein', o: ['hose', 'fuss'], bau: () => teil([[X.taperBox(0.144, 0.158, 0.34, 0.156, 0.172, -0.83), '#d2a51f'], [MENGE.G.schuh.clone().translate(0, 0.835, 0.04).scale(1.12, 1.12, 1.06).translate(0, -0.831, -0.04), '#d2a51f']]) }
};
Object.assign(PERSON, personen({ teil, Q, K, KO, frisur: (...a) => MENGE.frisur(...a) })); GRUND.p.push(...GRUENDE.p); GRUND.w.push(...GRUENDE.w);
// Flächen auf der Karosserie: ein Raster aus Sehstrahlen legt das Teil auf jedes Automodell. ri: h = Heck (u = x, v = y), l = Fahrerseite (u = z, v = y), r = Beifahrerseite, o = von oben (u = x, v = z)
const RI = { r: [(u, v) => [5, v, u], [-1, 0, 0]], h: [(u, v) => [u, v, 9], [0, 0, -1]], v: [(u, v) => [u, v, -9], [0, 0, 1]], l: [(u, v) => [-5, v, u], [1, 0, 0]], o: [(u, v) => [u, 6, v], [0, -1, 0]] };
function netzVon(md) { if (!md._fahnd) { const b = new THREE.Mesh(md.body, new THREE.MeshBasicMaterial({ side: THREE.DoubleSide })), l = [b]; if (md.det) l.push(new THREE.Mesh(md.det, b.material)); md.body.computeBoundingBox(); md._fahnd = { l, rc: new THREE.Raycaster(), W: md.W || md.body.boundingBox.max.x * 2, H: md.H || md.body.boundingBox.max.y }; } return md._fahnd; }
function strahl(md, ri, u, v) { const n = netzVon(md), [von, d] = RI[ri]; n.rc.set(new THREE.Vector3(...von(u, v)), new THREE.Vector3(...d)); const t = n.rc.intersectObjects(n.l, false)[0]; return t ? t.point : null; }
function flaeche(md, ri, u0, u1, n, v0, v1, m, farbe, { ab = 0.008, maske = () => true, beule = () => 0, sprung = 0.12 } = {}) {
  const P = [], C = [], d = RI[ri][1], g = []; let ok = 0;
  for (let j = 0; j <= m; j++) for (let i = 0; i <= n; i++) { const p = strahl(md, ri, u0 + (u1 - u0) * i / n, v0 + (v1 - v0) * j / m); if (p) { const a = ab + beule(i / n, j / m); p.x -= d[0] * a; p.y -= d[1] * a; p.z -= d[2] * a; } g.push(p); }
  const tief = p => p.x * d[0] + p.y * d[1] + p.z * d[2], f = new THREE.Color();
  for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) {
    const a = j * (n + 1) + i, q = [g[a], g[a + 1], g[a + n + 2], g[a + n + 1]], s = (i + 0.5) / n, t = (j + 0.5) / m; if (q.some(p => !p) || !maske(s, t)) continue; const z = q.map(tief); if (Math.max(...z) - Math.min(...z) > sprung) continue;
    ok++; const nach = new THREE.Vector3().subVectors(q[1], q[0]).cross(new THREE.Vector3().subVectors(q[2], q[0])), r = nach.x * d[0] + nach.y * d[1] + nach.z * d[2] > 0 ? [0, 2, 1, 0, 3, 2] : [0, 1, 2, 0, 2, 3];   // Vorderseite nach außen
    f.set(farbe(s, t)); for (const k of r) { P.push(q[k].x, q[k].y, q[k].z); C.push(f.r, f.g, f.b); }
  }
  if (!ok) return null; const b = new THREE.BufferGeometry(); b.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); b.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); b.computeVertexNormals(); return b;
}
const zus = l => { l = l.filter(Boolean); return l.length ? X.merge(l) : null; }, ellipse = (s, t) => (2 * s - 1) ** 2 + (2 * t - 1) ** 2 < 1, wuerfel = (a, b) => { const q = Math.sin(a * 127.1 + b * 311.7) * 43758.5; return q - Math.floor(q); };
function kasten(md, farben) {   // Lage nach Farbe im alten Netz (Kennzeichen, Rückleuchten), solange ein Modell keine eigenen Angaben hat
  const g = md.det || md.body, p = g.attributes.position, c = g.attributes.color; if (!c) return null; const z = hex(farben), b = new THREE.Box3(), q = new THREE.Vector3();
  return t => { b.makeEmpty(); for (let i = 0; i < p.count; i++) if (Math.abs(c.getX(i) - z.r) + Math.abs(c.getY(i) - z.g) + Math.abs(c.getZ(i) - z.b) < 0.01) { q.fromBufferAttribute(p, i); if (t(q)) b.expandByPoint(q); } return b.isEmpty() ? null : b; };
}
function schild(md, hinten) { if (md.kz) return hinten ? md.kz.h : md.kz.v; const k = kasten(md, '#f2f2f2'), b = k && k(q => q.z > 0 === hinten); return b ? [(b.min.x + b.max.x) / 2, (b.min.y + b.max.y) / 2] : null; }
function leuchte(md) { if (md.rl) return md.rl; const k = kasten(md, '#a3121a'), b = k && k(q => q.x > 0 && q.z > 0); return b ? [(b.min.x + b.max.x) / 2, (b.min.y + b.max.y) / 2, 0, b.max.x - b.min.x, b.max.y - b.min.y] : null; }
const grau = c => c.r + c.g + c.b, HELL = hex('#d9dcdf'), DUNKEL = hex('#1b1c1f');
// Rad: Mitte [z, y], Halbmesser und Lage der Außenseite; linie: schmaler Streifen auf der Karosserie entlang von Punkten [u, v]
function rad(md, vorn, s) { if (!md.ax) return null; const z = md.L / 2 - md.ax[vorn ? 1 : 0], p = strahl(md, s < 0 ? 'l' : 'r', z, md.r); return p ? { z, y: md.r, r: md.r, x: p.x, s } : null; }
const scheibe = (q, g, ab, c, n = 0) => [g.rotateX(n).rotateY(q.s * Math.PI / 2), c, q.x + q.s * ab, q.y, q.z];
function linie(md, ri, pkt, b, c, ab = 0.012) {
  const P = [], C = [], f = hex(c), d = RI[ri][1]; for (let i = 0; i < pkt.length - 1; i++) { const [a, e] = [pkt[i], pkt[i + 1]], l = Math.hypot(e[0] - a[0], e[1] - a[1]), n = Math.max(1, Math.ceil(l / 0.12)), nx = -(e[1] - a[1]) / l * b / 2, ny = (e[0] - a[0]) / l * b / 2, w = (t, s) => { const p = strahl(md, ri, a[0] + (e[0] - a[0]) * t + nx * s, a[1] + (e[1] - a[1]) * t + ny * s); if (p) p.addScaledVector(new THREE.Vector3(...d), -ab); return p; };
    for (let j = 0; j < n; j++) { const q = [w(j / n, -1), w((j + 1) / n, -1), w((j + 1) / n, 1), w(j / n, 1)]; if (q.some(p => !p)) continue; const t = q.map(p => p.x * d[0] + p.y * d[1] + p.z * d[2]); if (Math.max(...t) - Math.min(...t) > 0.16) continue; const v = new THREE.Vector3().subVectors(q[1], q[0]).cross(new THREE.Vector3().subVectors(q[2], q[0])); for (const k of v.x * d[0] + v.y * d[1] + v.z * d[2] > 0 ? [0, 2, 1, 0, 3, 2] : [0, 1, 2, 0, 2, 3]) { P.push(q[k].x, q[k].y, q[k].z); C.push(f.r, f.g, f.b); } } }
  if (!P.length) return null; const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.computeVertexNormals(); return g;
}
const rohr = (a, b, r, c) => { const v = new THREE.Vector3().subVectors(new THREE.Vector3(...b), new THREE.Vector3(...a)), g = new THREE.CylinderGeometry(r, r, v.length(), 6); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), v.normalize())); return [g, c, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2]; };
const buegel = (y, c = '#8b9096') => [-0.2, 0.8].flatMap(z => [[Q(1.02, 0.035, 0.05), c, 0, y + 0.055, z], [Q(0.05, 0.1, 0.07), '#3b3e42', -0.46, y + 0.01, z], [Q(0.05, 0.1, 0.07), '#3b3e42', 0.46, y + 0.01, z]]);
const aufDach = f => md => { const p = strahl(md, 'o', 0, 0.35); return p ? teil(f(p.y)) : null; }, gegen = c => grau(c.col) > 0.9 ? DUNKEL : HELL;
const WAGEN = {
  kz: { t: 'gelbe Kennzeichen', o: ['kz'], bau: md => zus([true, false].flatMap(h => { const s = schild(md, h), r = h ? 'h' : 'v'; if (!s) return []; const [x, y] = s; return [flaeche(md, r, x - 0.265, x + 0.265, 4, y - 0.06, y + 0.06, 1, () => '#e8b90f', { ab: 0.014 }), ...[-0.17, -0.11, -0.01, 0.05, 0.13, 0.18].map(q => flaeche(md, r, x + q - 0.013, x + q + 0.013, 1, y - 0.032, y + 0.032, 1, () => '#191919', { ab: 0.02 }))]; })) },
  delle: { t: 'Delle hinten rechts', o: ['heck'], farbe: c => c.col, bau: md => { const { W, H } = netzVon(md), h = Math.min(H, 1.6); return zus([flaeche(md, 'h', W * 0.1, W * 0.45, 7, h * 0.36, h * 0.6, 6, (s, t) => { const k = 0.26 + 0.6 * Math.hypot(s - 0.5, t - 0.5) + 0.3 * wuerfel(Math.round(s * 9), Math.round(t * 9)); return new THREE.Color(k, k, k); }, { ab: 0.012, maske: (s, t) => ellipse(s, t) && wuerfel(s * 5, t * 3) > 0.04, beule: (s, t) => ellipse(s, t) ? 0.045 * wuerfel(s * 7, t * 5) : 0, sprung: 0.22 })]); } },
  licht: { t: 'rechtes Rücklicht defekt', o: ['heck'], bau: md => { const r = leuchte(md); if (!r) return null; const [x, y, , b, h] = r; return flaeche(md, 'h', x - b / 2 - 0.012, x + b / 2 + 0.012, 5, y - h / 2 - 0.012, y + h / 2 + 0.012, 4, (s, t) => wuerfel(Math.round(s * 10), Math.round(t * 8)) > 0.8 ? '#6d6f73' : '#0f1012', { ab: 0.016, sprung: 0.25 }); } },
  box: { t: 'schwarze Dachbox', o: ['dach'], hoch: 1.8, bau: md => { const p = strahl(md, 'o', 0, 0.35); if (!p) return null; const y = p.y, l = []; const k = X.taperBox(0.74, 0.62, 0.3, 1.75, 1.55, 0); l.push([k, '#1c1d20', 0.12, y + 0.07, 0.3]); for (const z of [-0.2, 0.8]) l.push([Q(1.02, 0.035, 0.05), '#8b9096', 0, y + 0.055, z], [Q(0.05, 0.1, 0.07), '#3b3e42', -0.46, y + 0.01, z], [Q(0.05, 0.1, 0.07), '#3b3e42', 0.46, y + 0.01, z]); return teil(l); } },
  tuer: { t: 'Fahrertür in anderer Farbe', o: ['seite'], farbe: c => grau(c.col) > 0.9 ? DUNKEL : HELL, bau: md => { const { H } = netzVon(md), h = Math.min(H, 1.7); return flaeche(md, 'l', -0.62, 0.36, 8, h * 0.24, h * 0.61, 8, () => '#fff', { ab: 0.01, sprung: 0.09 }); } },
  haube: { t: 'Motorhaube in anderer Farbe', o: ['haube'], hoch: 1.8, farbe: c => grau(c.col) > 0.9 ? DUNKEL : HELL, bau: md => { const { W } = netzVon(md); return flaeche(md, 'o', -W * 0.36, W * 0.36, 8, -md.L / 2 + 0.16, -md.L / 2 + 0.98, 8, () => '#fff', { ab: 0.01, sprung: 0.1 }); } },
  kleber: { t: 'runder gelber Aufkleber am Heck', o: ['heckl'], bau: md => { const { W, H } = netzVon(md), y = Math.min(H, 1.7) * 0.52; return zus([flaeche(md, 'h', -W * 0.36, -W * 0.36 + 0.24, 10, y, y + 0.24, 10, (s, t) => ellipse(s * 1.7 - 0.35, t * 1.7 - 0.35) ? '#26282c' : '#e2b21c', { ab: 0.014, maske: ellipse, sprung: 0.12 })]); } },
  folie: { t: 'abgeklebte Heckscheibe', o: ['heckscheibe'], bau: md => { const { H } = netzVon(md), h = H > 1.8 ? [H * 0.62, H * 0.86] : [H * 0.72, H * 0.93]; return zus([flaeche(md, 'h', -0.56, 0.56, 10, h[0], h[1], 7, (s, t) => Math.abs(s - t) < 0.07 || Math.abs(1 - s - t) < 0.07 ? '#a08a5c' : wuerfel(Math.round(s * 10), Math.round(t * 7)) > 0.5 ? '#c3c7ca' : '#aeb3b7', { ab: 0.012, sprung: 0.45 })]); } },
  dachtraeger: { t: 'leerer Dachgepäckträger', o: ['dach'], hoch: 1.8, bau: aufDach(y => [...buegel(y), ...[-0.36, -0.18, 0, 0.18, 0.36].map(x => [Q(0.025, 0.025, 1.3), '#8b9096', x, y + 0.085, 0.3])]) },
  dachrad: { t: 'Fahrrad auf dem Dach', o: ['dach'], hoch: 1.8, bau: aufDach(y => { const h = y + 0.42, R = 0.33, x = 0.18, v = [x, h, -0.24], w = [x, h, 0.8], tr = [x, h - 0.03, 0.36], sa = [x, h + 0.4, 0.5], le = [x, h + 0.42, -0.1]; return [...buegel(y), [Q(0.07, 0.03, 1.5), '#5b6066', x, y + 0.08, 0.28], ...[v, w].flatMap(q => [[new THREE.TorusGeometry(R, 0.02, 6, 20).rotateY(Math.PI / 2), '#17181a', ...q], ...[0, 1, 2].map(i => [Q(0.008, R * 2, 0.008), '#9aa0a6', ...q, 0, i * Math.PI / 3])]), ...[[tr, sa], [tr, le], [sa, le], [tr, w], [sa, w], [le, v]].map(([a, b]) => rohr(a, b, 0.018, '#2f7a55')), [Q(0.11, 0.035, 0.24), '#1b1c1f', x, h + 0.44, 0.52], [Q(0.46, 0.025, 0.03), '#1b1c1f', x, h + 0.47, -0.12]]; }) },
  ski: { t: 'Ski auf dem Dach', o: ['dach'], hoch: 1.8, bau: aufDach(y => [...buegel(y), ...[[-0.3, '#c33a34'], [-0.2, '#c33a34'], [0.05, '#e2e5e8'], [0.15, '#e2e5e8']].flatMap(([x, c]) => [[Q(0.075, 0.018, 1.65), c, x, y + 0.085, 0.3], [Q(0.075, 0.018, 0.16), c, x, y + 0.112, -0.595, 0, 0.36]])]) },
  leiter: { t: 'Leiter auf dem Dach', o: ['dach'], bau: aufDach(y => [...buegel(y), ...[-0.19, 0.19].map(x => [Q(0.035, 0.06, 2.1), '#b9bec3', x, y + 0.1, 0.35]), ...Array.from({ length: 7 }, (_, i) => [Q(0.36, 0.025, 0.035), '#a5abb1', 0, y + 0.1, -0.55 + i * 0.3])]) },
  dachschild: { t: 'rotes Lieferschild auf dem Dach', o: ['dach'], hoch: 1.8, bau: aufDach(y => [[Q(0.3, 0.05, 0.16), '#26282c', 0, y + 0.015, 0.3], [X.taperBox(0.56, 0.5, 0.19, 0.17, 0.12, 0), '#b72a25', 0, y + 0.035, 0.3], ...[-1, 1].map(s => [Q(0.36, 0.035, 0.012), '#f1efe8', 0, y + 0.13, 0.3 + s * 0.073, 0, s * -0.13])]) },
  antenne: { t: 'lange Antenne mit rotem Ball', o: ['antenne'], hoch: 1.8, bau: md => { const p = strahl(md, 'o', -0.34, 0.55); return p ? teil([[new THREE.CylinderGeometry(0.03, 0.036, 0.03, 8), '#1b1c1f', p.x, p.y + 0.008, p.z], rohr([p.x, p.y, p.z], [p.x, p.y + 0.62, p.z + 0.2], 0.009, '#1b1c1f'), [new THREE.SphereGeometry(0.045, 10, 8), '#c22b27', p.x, p.y + 0.62, p.z + 0.2]]) : null; } },
  streifen: { t: 'Rallyestreifen auf der Haube', o: ['haube'], hoch: 1.8, farbe: gegen, bau: md => zus([-1, 1].map(s => flaeche(md, 'o', s * 0.14 - 0.07, s * 0.14 + 0.07, 2, -md.L / 2 + 0.12, -md.L / 2 + 0.98, 10, () => '#fff', { ab: 0.01, sprung: 0.1 }))) },
  spoiler: { t: 'hoher Heckspoiler', o: ['spoiler'], nur: 'Limousine', bau: md => { const p = strahl(md, 'o', 0, md.L / 2 - 0.24); return p ? teil([[Q(1.2, 0.03, 0.2), '#1b1c1f', 0, p.y + 0.19, p.z + 0.02, 0, -0.1], ...[-1, 1].flatMap(s => [[Q(0.035, 0.2, 0.1), '#1b1c1f', s * 0.42, p.y + 0.09, p.z], [Q(0.02, 0.1, 0.22), '#1b1c1f', s * 0.605, p.y + 0.19, p.z + 0.02]])]) : null; } },
  felgen: { t: 'goldene Felgen', o: ['rad'], bau: md => { const l = [0, 1].flatMap(v => [-1, 1].map(s => rad(md, v, s))).filter(Boolean); return l.length ? teil(l.flatMap(q => [scheibe(q, new THREE.CircleGeometry(q.r * 0.68, 24), 0.006, '#17181a'), scheibe(q, new THREE.RingGeometry(q.r * 0.58, q.r * 0.7, 24), 0.012, '#c79a35'), scheibe(q, new THREE.CircleGeometry(q.r * 0.15, 12), 0.014, '#c79a35'), ...[0, 1, 2, 3, 4].map(i => scheibe(q, new THREE.PlaneGeometry(q.r * 0.12, q.r * 0.6).translate(0, q.r * 0.3, 0).rotateZ(i * Math.PI * 0.4), 0.013, '#b98d2e'))])) : null; } },
  radkappe: { t: 'Radkappe vorne links fehlt', o: ['rad'], bau: md => { const q = rad(md, 1, -1); return q ? teil([scheibe(q, new THREE.CircleGeometry(q.r * 0.7, 24), 0.007, '#33302d'), scheibe(q, new THREE.RingGeometry(q.r * 0.6, q.r * 0.7, 24), 0.012, '#5a4a3d'), scheibe(q, new THREE.CircleGeometry(q.r * 0.17, 12), 0.013, '#6b5a4b'), ...[0, 1, 2, 3, 4, 5].map(i => scheibe(q, new THREE.CircleGeometry(q.r * 0.075, 8).translate(0, q.r * 0.42, 0).rotateZ(i * Math.PI / 3), 0.012, '#0d0d0e'))]) : null; } },
  kotfluegel: { t: 'Kotflügel links in anderer Farbe', o: ['seite'], farbe: gegen, bau: md => { if (!md.ax) return null; const { H } = netzVon(md), z = md.L / 2 - md.ax[1], a = -md.L / 2 + 0.2, b = z + md.r + 0.16, y0 = 0.36, y1 = Math.min(H, 1.7) * 0.545; return flaeche(md, 'l', a, b, 30, y0, y1, 14, () => '#fff', { ab: 0.01, sprung: 0.1, maske: (s, t) => Math.hypot(a + (b - a) * s - z, y0 + (y1 - y0) * t - md.r) > md.r + 0.07 }); } },
  kratzer: { t: 'lange Kratzer an der Fahrerseite', o: ['seite'], farbe: gegen, bau: md => { const H = netzVon(md).H, h = H > 1.8 ? 2.2 : Math.min(H, 1.7); return zus([[[-0.75, 0.47], [-0.1, 0.45], [0.5, 0.475], [1.0, 0.46]], [[-0.55, 0.435], [0.2, 0.42], [0.75, 0.43]], [[0.1, 0.5], [0.45, 0.51], [0.85, 0.495]]].map((l, i) => linie(md, 'l', l.map(([z, y]) => [z, y * h]), 0.02 - i * 0.004, '#fff'))); } },
  zierstreifen: { t: 'breiter Streifen an den Seiten', o: ['seite'], farbe: gegen, bau: md => { const h = Math.min(netzVon(md).H, 1.7) * 0.42, a = md.ax ? md.L / 2 - md.ax[1] + md.r + 0.12 : -0.8, b = md.ax ? md.L / 2 - md.ax[0] - md.r - 0.12 : 0.8; return zus(['l', 'r'].map(r => flaeche(md, r, a, b, 14, h - 0.06, h + 0.05, 2, () => '#fff', { ab: 0.01 }))); } },
  schmutz: { t: 'mit Schlamm bespritzt', o: ['seite', 'heck', 'heckl'], bau: md => { if (!md.ax) return null; const a = md.L / 2 - 0.12, r = md.ax.map(x => md.L / 2 - x), b = netzVon(md).W / 2 - 0.08; return zus([['l', -a, a, 64, 1], ['r', -a, a, 64, 4], ['h', -b, b, 24, 7]].map(([ri, u0, u1, n, z]) => flaeche(md, ri, u0, u1, n, 0.24, 0.74, 10, (s, t) => new THREE.Color('#75624a').multiplyScalar(0.92 + 0.16 * wuerfel(Math.round(s * n) + z, Math.round(t * 10))), { ab: 0.01, sprung: 0.07, maske: (s, t) => { const u = u0 + (u1 - u0) * s, y = 0.24 + 0.5 * t; if (ri !== 'h' && r.some(q => Math.hypot(u - q, y - md.r) < md.r + 0.05)) return false; const rad = ri === 'h' ? 0 : Math.max(...r.map(q => 0.34 * Math.exp(-(((u - q) / 0.6) ** 2)))); return t < 0.24 + rad + 0.1 * Math.sin(u * 7 + z) + 0.08 * Math.sin(u * 19 + z * 2) || wuerfel(Math.floor(s * n) + z, Math.floor(t * 10)) > 0.93 + t * 0.06; } }))); } },
  kzweg: { t: 'hinteres Kennzeichen fehlt', o: ['kz'], bau: md => { const s = schild(md, true); if (!s) return null; const [x, y] = s; return zus([flaeche(md, 'h', x - 0.275, x + 0.275, 4, y - 0.065, y + 0.065, 1, () => '#17181a', { ab: 0.014 }), ...[-0.15, 0.15].map(q => flaeche(md, 'h', x + q - 0.012, x + q + 0.012, 1, y - 0.012, y + 0.012, 1, () => '#8d9299', { ab: 0.02 }))]); } },
  scheinwerfer: { t: 'linker Scheinwerfer defekt', o: ['front'], bau: md => { if (!md.fl) return null; const [x, y, b, h] = md.fl; return flaeche(md, 'v', -x - b / 2 - 0.01, -x + b / 2 + 0.01, 8, y - h / 2 - 0.01, y + h / 2 + 0.01, 5, (s, t) => wuerfel(Math.round(s * 12), Math.round(t * 9)) > 0.82 ? '#6d6f73' : '#101113', { ab: 0.016, sprung: 0.25 }); } },
  sprung: { t: 'Riss in der Frontscheibe', o: ['frontscheibe'], bau: md => { const { H } = netzVon(md), y = H * 0.8, x = 0.26; return zus([[[0, 0], [-0.2, 0.03], [-0.42, -0.02], [-0.62, 0.02]], [[0, 0], [-0.1, 0.09], [-0.2, 0.12]], [[0, 0], [0.08, 0.1]], [[0, 0], [0.17, 0.02], [0.25, -0.02]], [[0, 0], [0.05, -0.1]], [[0, 0], [-0.12, -0.08], [-0.25, -0.1]]].map(l => linie(md, 'v', l.map(([a, b]) => [x + a, y + b]), 0.013, '#dfe6ea', 0.014))); } },
  klebeband: { t: 'braunes Klebeband am Heck', o: ['heckl'], bau: md => zus([[[-0.66, 0.5], [-0.34, 0.38]], [[-0.66, 0.38], [-0.34, 0.5]], [[-0.5, 0.34], [-0.5, 0.54]]].map((l, i) => linie(md, 'h', l, 0.055, ['#a8874c', '#b8965a', '#9a7a42'][i], 0.012 + i * 0.004))) },
  kupplung: { t: 'Anhängerkupplung', o: ['kupplung'], bau: md => { const p = strahl(md, 'h', 0, 0.36); return p ? teil([[Q(0.06, 0.05, 0.16), '#26282b', 0, 0.35, p.z + 0.05], [new THREE.CylinderGeometry(0.018, 0.022, 0.09, 8), '#a8adb2', 0, 0.4, p.z + 0.11], [new THREE.SphereGeometry(0.034, 10, 8), '#c9ced3', 0, 0.455, p.z + 0.11]]) : null; } }
};
const MAT = () => MAT.m || (MAT.m = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }));
const MATP = () => MATP.m || (MATP.m = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }));   // Teile an Personen haben eigene Dicke; mit Versatz schienen flach gesehene Kanten durch den Körper
const geos = new Map();
Object.assign(WAGEN, wagenteile({ Q, buegel, aufDach, zus, flaeche, strahl, rohr, teil }));
function geo(k, md, m) { const s = md ? `${k}|${m}` : k; if (!geos.has(s)) geos.set(s, md ? WAGEN[k].bau(md) : PERSON[k].bau()); return geos.get(s); }
const _w = hex('#fff'), KAPPE = 14, netze = new Map();
function setze(s, g, mtx, farbe) {   // ein Teil in diesem Bild zeichnen
  if (!g) return; let n = netze.get(s); if (!n) { n = { im: new THREE.InstancedMesh(g, PERSON[s] ? MATP() : MAT(), KAPPE), n: 0 }; n.im.setColorAt(0, _w); n.im.frustumCulled = false; n.im.castShadow = true; X.scene.add(n.im); netze.set(s, n); }
  if (n.n < KAPPE) { n.im.setMatrixAt(n.n, mtx); n.im.setColorAt(n.n++, farbe || _w); }
}

// ------------------------------------------------------------ Texte
const eins = s => s[0].toUpperCase() + s.slice(1), ART = ['Kompaktwagen', 'Kombi', 'SUV', 'Transporter', 'Limousine', 'Kleinwagen'];
const autoName = m => { const q = X.modelle()[m]; return q && q.name || ART[m] || 'Pkw'; };
const titel = f => f.art === 'w' ? autoName(f.model) : 'Unbekannte Person';
const punkte = f => f.art === 'w' ? [`Farbe: ${LACK[f.col]}`, ...f.mk.map(k => eins(k === 'tuer' || k === 'haube' ? `${grau(hex(f.col)) > 0.9 ? 'schwarze' : 'helle'} ${k === 'tuer' ? 'Fahrertür' : 'Motorhaube'}` : WAGEN[k].t))] : [`${eins(OBEN[f.top])} Oberteil, ${HOSE[f.pants]} Hose`, ...f.mk.map(k => eins(PERSON[k].t))];

export const FAHND = {
  offen: false, l: [], n: { p: 0, w: 0 }, da: { p: null, w: null }, ab: { p: 0, w: 0 }, uhr: 0, k: null, ziel: null, PERSON, WAGEN, titel, punkte,
  init(x) {   // x: Zugänge aus game.js, siehe fahndung.py
    X = x; this.X = x; try { const g = JSON.parse(localStorage.getItem(KEY) || 'null'); if (g && typeof g === 'object') { this.n.p = ganz(g.p); this.n.w = ganz(g.w); if (Array.isArray(g.l)) this.l = g.l.filter(gueltig); } } catch (e) { }
    this.ab.p = 12; this.ab.w = 6; document.head.append(el('style', '', STIL)); const b = this.knopf = el('button', 'hud'); b.id = 'fkontr'; b.type = 'button'; b.tabIndex = -1;
    b.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); X.ton(); this.starten(); }); b.addEventListener('contextmenu', e => e.preventDefault()); const p = this.pop = el('div'); p.id = 'fpop'; p.setAttribute('role', 'status'); document.body.append(b, p);
  },
  sichern() { if (DEBUG.an) return; try { localStorage.setItem(KEY, JSON.stringify({ l: this.l, p: this.n.p, w: this.n.w })); } catch (e) { } },
  // Spielstand-Code: gelöste Fahndungen; immer das Höhere behalten
  code() { return { fa: [this.n.p, this.n.w] }; },
  dazu(a) { if (!Array.isArray(a)) return; this.n.p = Math.max(this.n.p, ganz(a[0])); this.n.w = Math.max(this.n.w, ganz(a[1])); this.sichern(); },
  debug(an) { if (an === !!this.echt) return; if (an) { this.echt = JSON.stringify([this.n, this.l]); this.n = { p: 15, w: 15 }; } else { [this.n, this.l] = JSON.parse(this.echt); this.echt = null; } this.weg(); },
  aktiv() { return !!X && X.aktiv(); },
  // ---------------------------------------------------------- Fahndungsliste: immer zwei Personen und zwei Fahrzeuge
  fuellen() {
    let neu = false; this.l = this.l.filter(gueltig); for (const art of ['p', 'w']) while (this.l.filter(f => f.art === art).length < 2) { this.l.push(neueFahndung(art, this.l)); neu = true; }
    this.l.sort((a, b) => a.art === b.art ? 0 : a.art === 'p' ? -1 : 1); if (neu) this.sichern();
  },
  weg() { for (const a of ['p', 'w']) this.da[a] = null; if (this.k) this.abbruch(); this.zeig(null); },
  // ---------------------------------------------------------- Einstreuen in den Verkehr
  neu(o, art) {   // frisch eingesetzter Fußgänger oder Wagen
    if (!this.aktiv()) return; this.fuellen();
    if (!this.da[art] && this.uhr > this.ab[art]) { const ort = X.ort(), l = this.l.filter(f => f.art === art), hier = l.filter(f => f.ort === ort), f = rnd(hier.length && Math.random() < 0.75 ? hier : l); this.verkleiden(o, f); this.da[art] = o; return; }
    // Unbeteiligte tragen dieselben Merkmale, aber nie so zusammen wie auf der Tafel
    const T = art === 'p' ? PERSON : WAGEN; if (Math.random() > (art === 'p' ? 0.3 : 0.16)) return; const k = rnd(Object.keys(T)); if (art === 'w' && !passt(o.model, k)) return;
    if (art === 'w') { const h = '#' + o.col.getHexString(); if (this.l.some(f => f.art === 'w' && f.model === o.model && f.col === h && f.mk.includes(k))) return; }
    o.mk = [k]; if (k === 'kapuze') o.long = false;
  },
  verkleiden(o, f) {
    o.fahnd = f; o.mk = f.mk.slice(); if (f.art === 'w') { o.model = f.model; o.col = hex(f.col); return; }
    o.top = hex(f.top); o.pants = hex(f.pants); o.skin = hex(f.skin); o.hair = hex(f.hair); o.long = f.long; o.sc = f.sc;
  },
  wagen(c, m) { if (c.mk) for (const k of c.mk) { const md = X.modelle()[c.model], T = WAGEN[k]; setze(`${k}|${c.model}`, geo(k, md, c.model), m, T.farbe && T.farbe(c)); } },
  mensch(p, m) { if (p.mk) for (const k of p.mk) { const T = PERSON[k]; if (T.wo === 'k') setze(k, geo(k), m, T.farbe && T.farbe(p)); } },
  glied(p, seite, oben, m) { if (p.mk) for (const k of p.mk) { const w = PERSON[k].wo; if (oben ? w === 'arme' || w === (seite < 0 ? 'arm' : 'handR') : w === 'bein') setze(k, geo(k), m, PERSON[k].farbe && PERSON[k].farbe(p)); } },
  // ---------------------------------------------------------- je Bild, nach Verkehr und Fußgängern
  bild(dt) {
    for (const n of netze.values()) { n.im.count = n.n; n.im.visible = n.n > 0; if (n.n) n.im.instanceMatrix.needsUpdate = n.im.instanceColor.needsUpdate = true; n.n = 0; }
    if (!this.aktiv()) { if (this.da.p || this.da.w || this.k || this.ziel) this.weg(); return; }
    this.uhr += dt; const st = X.st, v = Math.abs(st.v);
    for (const art of ['p', 'w']) {
      const L = X.liste(art); for (let i = L.length - 1; i >= 0; i--) if (L[i].erledigt) { const o = L[i]; halten(o, art); if (Math.hypot(o.x - st.x, o.z - st.z) > 55) L.splice(i, 1); }   // gestellt: bleibt stehen, bis man weit genug weg ist
      const o = this.da[art]; if (!o) continue; if (!L.includes(o)) { this.da[art] = null; if (this.k && this.k.o === o) this.abbruch(); this.ab[art] = this.uhr + 15 + Math.random() * 25; continue; }
      // Wer direkt daneben anhält, bringt Gesuchte zum Stehen; beim Weiterfahren laufen sie weiter
      const d = Math.hypot(o.x - st.x, o.z - st.z); if (this.k && this.k.o === o) o.halt = true; else if (v < 0.6 && d < NAH[art]) o.halt = true; else if (v > 2.5 || d > FERN) o.halt = false; if (o.halt) halten(o, art);
    }
    if (this.k) this.ablauf(dt); const bereit = ['p', 'w'].map(a => this.da[a]).filter(o => o && o.halt && !o.down && !this.k && v < 0.6 && !X.verdeckt()); this.zeig(bereit.sort((a, b) => Math.hypot(a.x - st.x, a.z - st.z) - Math.hypot(b.x - st.x, b.z - st.z))[0] || null);
  },
  zeig(o) {
    this.ziel = o; if (o) this.pop.classList.remove('an'); const b = this.knopf, s = o ? (o.fahnd.art === 'w' ? 'Pkw kontrollieren' : 'Person kontrollieren') : '', t = X.touch(); if (b.dataset.s === s + t) return; b.dataset.s = s + t; b.style.display = o ? 'block' : 'none'; b.textContent = ''; if (!t) b.append(el('kbd', '', 'K'), ' '); b.append(s);
  },
  // ---------------------------------------------------------- Kontrolle: aussteigen, hingehen, abgleichen
  starten() {
    const o = this.ziel; if (!o || this.k || !this.aktiv()) return; const f = o.fahnd, k = this.k = { o, f, t: 0, x: X.st.x, z: X.st.z, zeit: X.halteZeit(), da: null }; this.zeig(null); X.ruhig(); const a = k.a = X.beamter(), w = this.weg0(k, [a.x, a.z]); k.lage = lage(o);
    this.gehen(a, w, k.an = () => { k.da = k.t; a.mode = 'notes'; a.faceP = [o.x, o.z]; X.sag(f.art === 'w' ? 'Guten Tag, Verkehrskontrolle. Führerschein und Fahrzeugschein bitte.' : 'Guten Tag, Polizei. Ihren Ausweis bitte.'); });
  },
  weg0(k, von, neu) {
    const { o, f } = k, eigen = [X.st.x, X.st.z, X.st.h, ...X.masse().map(q => q + 0.3)]; if (f.art === 'p') { if (Math.hypot(von[0] - o.x, von[1] - o.z) <= 1.15) return [von]; const w0 = Math.atan2(von[1] - o.z, von[0] - o.x);   // Standplatz rund um die Person, nie im eigenen Wagen
      return Array.from({ length: 16 }, (_, i) => [o.x + Math.cos(w0 + i * Math.PI / 8) * 1.15, o.z + Math.sin(w0 + i * Math.PI / 8) * 1.15]).filter(q => !schneidet(q, q, eigen)).map(q => umweg(von, q, [eigen])).sort((a, b) => laenge(von, a) - laenge(von, b))[0] || [von]; }
    const md = X.modelle()[o.model], W = netzVon(md).W / 2, h = o.h + (o.kh || 0), x = o.x + (o.kx || 0), z = o.z + (o.kz || 0), kisten = [eigen, [x, z, h, md.L / 2 + 0.3, W + 0.3]]; if (neu && kisten.some(q => schneidet(von, von, q))) return null;   // an das nähere vordere Seitenfenster
    return [-1, 1].map(s => umweg(von, [x + Math.cos(h) * s * (W + 0.5) - Math.sin(h) * 0.3, z - Math.sin(h) * s * (W + 0.5) - Math.cos(h) * 0.3], kisten)).sort((a, b) => laenge(von, a) - laenge(von, b))[0];
  },
  gehen(a, w, fertig) { const p = w.shift(); X.geh(a, p, 2.4, () => w.length ? this.gehen(a, w, fertig) : fertig()); },
  ablauf(dt) {
    const k = this.k, st = X.st; k.t += dt; if (Math.abs(st.v) > 2 || Math.hypot(st.x - k.x, st.z - k.z) > 3.5) { this.abbruch(); return; }   // weggefahren
    if (k.da === null && !k.fertig && X.gibt(k.a)) { const n = lage(k.o), a = k.a, l = k.lage; if (Math.hypot(n[0] - l[0], n[1] - l[1]) + Math.abs(n[2] - l[2]) > 0.08) { const w = this.weg0(k, [a.x, a.z], true); if (w) { k.lage = n; this.gehen(a, w, k.an); } } }   // Wagen dreht oder rollt noch aus: Weg neu suchen
    if (k.fertig) return; if (k.da === null ? k.t < 14 : k.t < k.da + 2.6) return; k.fertig = true; this.erledigt(k);
  },
  heim(k) {   // zurück zum Wagen und einsteigen
    const a = k.a; if (!X.gibt(a)) return; const o = { t: 0 }; this.gehen(a, umweg([a.x, a.z], X.tuer(), [[X.st.x, X.st.z, X.st.h, ...X.masse().map(q => q + 0.3)], ...(k.f.art === 'w' ? [[k.o.x + (k.o.kx || 0), k.o.z + (k.o.kz || 0), k.o.h + (k.o.kh || 0), X.modelle()[k.o.model].L / 2 + 0.3, netzVon(X.modelle()[k.o.model]).W / 2 + 0.3]] : [])]), () => X.gibt(a) && X.entfernen(a)); setTimeout(() => X.gibt(a) && X.entfernen(a), 9000);
  },
  abbruch() { const k = this.k; if (!k) return; this.k = null; if (X.gibt(k.a)) X.entfernen(k.a); if (!k.fertig) X.weiterZeit(k.zeit); },
  erledigt(k) {
    const { o, f } = k; o.erledigt = true; o.fahnd = null; this.da[f.art] = null; this.ab[f.art] = this.uhr + 45 + Math.random() * 60; this.n[f.art]++; const bild = this.foto(f); this.l = this.l.filter(q => q !== f); this.fuellen(); this.sichern(); X.weiterZeit(k.zeit);
    const xp = X.lohn(PUNKTE, XPUNKTE); X.funk(f.art === 'w' ? 'Treffer, das Fahrzeug ist zur Fahndung ausgeschrieben. Eine zweite Streife übernimmt.' : 'Treffer, die Person ist zur Fahndung ausgeschrieben. Eine zweite Streife übernimmt.');
    const p = this.pop, t = el('div'); p.textContent = ''; t.append(el('b', '', 'Fahndung abgeschlossen'), el('span', '', `${titel(f)}, ${f.grund}`), el('strong', '', `+${PUNKTE} Punkte${xp > 0 ? `, +${xp} XP` : ''}`)); p.append(bild.kopie(), t); p.classList.add('an'); clearTimeout(this.popT); this.popT = setTimeout(() => p.classList.remove('an'), 6000);
    this.heim(k); this.k = null; X.erfolg();
  },
  // ---------------------------------------------------------- Fahndungsfotos aus den Figuren und Wagen des Spiels
  fotos: new Map(),
  foto(f) {
    const s = JSON.stringify([f.top, f.pants, f.skin, f.hair, f.long, f.model, f.col, f.mk]); if (this.fotos.has(s)) return this.fotos.get(s); if (this.fotos.size > 12) this.fotos.clear();
    const B = 480, H = 404, wag = f.art === 'w', S = new THREE.Scene(), cam = new THREE.PerspectiveCamera(wag ? 14 : 16, wag ? B * 2 / H : B / 2 / H, 0.1, 80); S.background = hex('#cfd6de'); S.add(new THREE.HemisphereLight('#ffffff', '#8d949c', 2.1)); const L = new THREE.DirectionalLight('#fff', 1.9); L.position.set(-3, 6, 7); S.add(L);
    const eigen = [], fig = () => { const g = new THREE.Group(), dazu = (geo, c) => { const m = new THREE.MeshLambertMaterial({ vertexColors: true, color: c || '#fff', side: THREE.DoubleSide, polygonOffset: wag, polygonOffsetFactor: -1, polygonOffsetUnits: -1 }); eigen.push(m); const q = new THREE.Mesh(geo, m); g.add(q); return q; };
      if (f.art === 'w') { const md = X.modelle()[f.model], c = { col: hex(f.col) }; if (md.farbig) { const m = md.farbig(f.col); eigen.push(m); g.add(new THREE.Mesh(md.body, m)); } else { dazu(md.body, f.col).material.polygonOffset = false; dazu(md.det).material.polygonOffset = false; } for (const k of f.mk) { const q = geo(k, md, f.model); if (q) dazu(q, WAGEN[k].farbe ? WAGEN[k].farbe(c) : null); } }
      else { const G = MENGE.G, p = { top: f.top, hair: f.hair, skin: f.skin }, u = aussehen(f), n = (q, c) => { const o = dazu(q, c); o.material.polygonOffset = false; return o; }; n(G['rumpf' + u.g], f.top); n(G.huefte, f.pants); n(G['kopf' + u.g], f.skin); n(G['h' + u.hs], f.hair); if (u.schnurr) n(G.schnurr, f.hair); if (u.lippen) n(G.lippen, LIPP[u.lippen - 1]);
        for (const [q, c, x, y, r, w] of [[G.bein, f.pants, -0.09, 0.88, 0, 'bein'], [G.bein, f.pants, 0.09, 0.88, 0, 'bein'], [G.arm, f.top, -0.25, 1.44, 0.08, 'arm'], [G.arm, f.top, 0.25, 1.44, -0.08, 'handR']]) { const l = [n(q, c), ...(y > 1 ? [n(G.hand.clone().translate(0, -0.29, 0), f.skin)] : []), ...f.mk.filter(k => PERSON[k].wo === w || y > 1 && PERSON[k].wo === 'arme').map(k => dazu(geo(k), PERSON[k].farbe && PERSON[k].farbe(p)))]; for (const o of l) { o.position.set(x, y, 0); o.rotation.z = r; } }
        for (const k of f.mk) if (PERSON[k].wo === 'k' && geo(k)) dazu(geo(k), PERSON[k].farbe ? PERSON[k].farbe(p) : null); } return g; };
    const a = fig(); if (wag) { const md = X.modelle()[f.model], q = Math.max(md.L / 4.6, netzVon(md).H / 1.75); const hoch = f.mk.some(k => k === 'dachrad' || k === 'antenne') ? 1.28 : 1; cam.position.set(0, 3.6 * q * hoch, 13.2 * q * hoch); cam.lookAt(0, netzVon(md).H * 0.46 * hoch ** 2, 0); } else { cam.position.set(0, 1.4, 7.3); cam.lookAt(0, 0.93, 0); }   // zwei Ansichten: schräg von vorn und von hinten
    const boden = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), new THREE.MeshLambertMaterial({ color: '#aeb6bf' })); boden.rotation.x = -Math.PI / 2; eigen.push(boden.material, boden.geometry); S.add(a, boden);
    const R = X.renderer, rt = new THREE.WebGLRenderTarget(B * 2, H * 2, { samples: 4 }), alt = R.getRenderTarget(), sh = R.shadowMap.autoUpdate; R.shadowMap.autoUpdate = false; for (const [k, w] of (wag ? [Math.PI * 0.78, -0.62] : [Math.PI * 1.13, -0.6]).entries()) { a.rotation.y = w; if (wag) rt.viewport.set(0, (1 - k) * H, B * 2, H); else rt.viewport.set(k * B, 0, B, H * 2); rt.scissor.copy(rt.viewport); rt.scissorTest = true; R.setRenderTarget(rt); R.render(S, cam); } const px = new Uint8Array(B * H * 16); R.readRenderTargetPixels(rt, 0, 0, B * 2, H * 2, px); R.setRenderTarget(alt); R.shadowMap.autoUpdate = sh; rt.dispose(); for (const q of eigen) q.dispose();
    const c = document.createElement('canvas'); c.width = B; c.height = H; const x = c.getContext('2d'), D = x.createImageData(B, H), W2 = B * 8;   // das Zwischenbild ist linear: beim Verkleinern in Bildschirmfarben umrechnen
    for (let j = 0; j < H; j++) for (let i = 0; i < B; i++) { const q = (2 * (H - 1 - j)) * W2 + i * 8, z = (j * B + i) * 4; for (let e = 0; e < 3; e++) { const v = (px[q + e] + px[q + 4 + e] + px[q + W2 + e] + px[q + W2 + 4 + e]) / 1020; D.data[z + e] = 255 * (v < 0.0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - 0.055); } D.data[z + 3] = 255; }
    x.putImageData(D, 0, 0); c.kopie = () => { const k = el('canvas'); k.width = B; k.height = H; k.getContext('2d').drawImage(c, 0, 0); return k; }; this.fotos.set(s, c); return c;
  },
  // ---------------------------------------------------------- Tafel im Wachraum: vier Zettel an der Pinnwand
  tafel(c, w, h, schrift, umbruch) {
    this.pop.classList.remove('an'); this.fuellen(); c.fillStyle = '#b08a5b'; c.fillRect(0, 0, w, h); for (let i = 0; i < 700; i++) { c.fillStyle = i % 2 ? 'rgba(70,45,20,.16)' : 'rgba(255,235,200,.14)'; c.fillRect(i * 97.3 % w, i * 57.7 % h, 3, 2); }
    c.fillStyle = '#12233f'; c.fillRect(0, 0, w, 62); schrift(c, 'Fahndungen', 26, 34, 46, '#ffd23f', 'left'); schrift(c, `${this.n.p + this.n.w} abgeschlossen`, w - 26, 34, 32, '#fff', 'right'); const b = (w - 50) / 4;
    this.l.forEach((f, i) => { const x = 14 + i * (b + 7), y = 78 + (i % 2) * 8, B = b - 7, H = h - 100; c.fillStyle = 'rgba(0,0,0,.28)'; c.fillRect(x + 5, y + 6, B, H); c.fillStyle = '#f7f4ea'; c.fillRect(x, y, B, H); c.fillStyle = '#b3261e'; c.fillRect(x, y, B, 40); schrift(c, 'GESUCHT', x + B / 2, y + 22, 32, '#fff');
      const q = this.foto(f), a = (B - 16) * 404 / 480; c.drawImage(q, x + 8, y + 48, B - 16, a); const Y = y + 62 + a; schrift(c, titel(f), x + B / 2, Y + 8, 29, '#16202e'); schrift(c, eins(f.grund), x + B / 2, Y + 38, 23, '#8a1f19'); let z = Y + 68; for (const t of punkte(f)) { umbruch(c, t, x + B / 2, z, B - 20, 21, '#26303c'); c.font = '600 21px "Barlow Condensed", Arial, sans-serif'; z += c.measureText(t).width > B - 20 ? 48 : 26; }
      schrift(c, `Zuletzt: ${f.ort}`, x + B / 2, y + H - 16, 20, '#51606f'); c.fillStyle = '#c1121f'; c.beginPath(); c.arc(x + B / 2, y - 1, 8, 0, 7); c.fill(); });
  },
  oeffnen() {
    if (this.offen) return; this.offen = true; this.seit = performance.now(); this.vorher = document.activeElement;
    if (!this.ui) {
      const u = this.ui = el('div'); u.id = 'fahmenu'; u.setAttribute('role', 'dialog'); u.setAttribute('aria-modal', 'true'); u.setAttribute('aria-label', 'Fahndungen'); const c = el('div', 'card'), k = el('div', 'fkopf'); this.zuB = el('button', '', 'Schließen'); this.zuB.type = 'button'; this.zuB.onclick = () => this.schliessen(); k.append(el('h2', '', 'Fahndungen'), this.zuB);
      this.liste = el('div', 'fliste'); this.liste.tabIndex = 0; c.append(k, el('p', 'fh', 'Merk dir die Merkmale. Hältst du draußen direkt neben einer gesuchten Person oder einem gesuchten Fahrzeug, kannst du kontrollieren.'), this.liste); u.append(c); document.body.append(u);
      for (const a of ['pointerdown', 'pointermove', 'pointerup', 'wheel']) u.addEventListener(a, e => { e.stopPropagation(); if (a === 'pointerdown' && e.target === u) this.schliessen(); });
      u.addEventListener('click', e => { if (performance.now() - this.seit < 450) { e.stopPropagation(); e.preventDefault(); } }, true);   // Handy: der Fingertipp, der die Ansicht öffnet, soll darin nichts auslösen
      this.taste = e => { if (!this.offen) return; e.stopImmediatePropagation(); if ((e.code === 'Escape' || e.code === 'KeyF') && !e.repeat) { e.preventDefault(); this.schliessen(); } if (e.code === 'Tab') { e.preventDefault(); (document.activeElement === this.zuB ? this.liste : this.zuB).focus(); } };
    }
    addEventListener('keydown', this.taste, true); this.fuellen(); const L = this.liste; L.textContent = ''; for (const f of this.l) { const d = el('div', 'ff'), t = el('div', 'ft'), u = el('ul'); for (const q of punkte(f)) u.append(el('li', '', q)); t.append(el('h3', '', titel(f)), el('p', 'fg', eins(f.grund)), u, el('p', 'fo', `Zuletzt gesehen: ${f.ort}`)); d.append(this.foto(f).kopie(), t); L.append(d); }
    this.ui.style.display = 'flex'; L.scrollTop = 0; this.zuB.focus({ preventScroll: true });
  },
  schliessen() { if (!this.offen) return; this.offen = false; removeEventListener('keydown', this.taste, true); this.ui.style.display = 'none'; if (this.ui.contains(document.activeElement)) document.activeElement.blur(); const v = this.vorher; if (v && v !== document.body && v.offsetParent) v.focus(); }
};
const lage = o => [o.x + (o.kx || 0), o.z + (o.kz || 0), o.h + (o.kh || 0)];
function halten(o, art) { if (art === 'w') o.stun = Math.max(o.stun || 0, 0.3); else { o.wait = Math.max(o.wait || 0, 0.5); o.yt = Math.max(o.yt || 0, 0.3); } }
const frei = (T, a, q) => q !== a && !T[a].o.some(s => T[q].o.includes(s));
function passt(m, k) { const md = X.modelle()[m]; return !!md && !(WAGEN[k].nur && md.art !== WAGEN[k].nur) && !(WAGEN[k].hoch && netzVon(md).H > WAGEN[k].hoch) && !!geo(k, md, m); }
function gueltig(f) { return !!f && (f.art === 'w' ? !!(X.modelle()[f.model] && LACK[f.col] && Array.isArray(f.mk) && f.mk.length && f.mk.every(k => WAGEN[k] && passt(f.model, k))) : f.art === 'p' && !!(OBEN[f.top] && HOSE[f.pants] && f.skin && f.hair && f.sc && Array.isArray(f.mk) && f.mk.length && f.mk.every(k => PERSON[k]))) && !!f.grund && !!f.ort; }
function neueFahndung(art, l) {
  const andere = l.filter(f => f.art === art), belegt = new Set(andere.flatMap(f => f.mk)), grund = rnd(GRUND[art].filter(g => !andere.some(f => f.grund === g))), ort = X.zufallsOrt(), kern = { art, grund, ort };
  if (art === 'p') { const k = Object.keys(PERSON).filter(q => !belegt.has(q)), a = rnd(k), b = rnd(k.filter(q => frei(PERSON, a, q))); return { ...kern, top: rnd(Object.keys(OBEN).filter(c => ![a, b].some(q => (PERSON[q].nicht || []).includes(c)))), pants: rnd(Object.keys(HOSE)), skin: rnd(X.SKIN), hair: rnd(X.HAIR), long: a !== 'kapuze' && b !== 'kapuze' && Math.random() < 0.38, sc: 0.92 + Math.random() * 0.16, mk: [a, b] }; }
  const M = X.modelle().map((m, i) => m ? i : -1).filter(i => i >= 0 && !andere.some(f => f.model === i));
  for (;;) { const model = rnd(M), k = Object.keys(WAGEN).filter(q => !belegt.has(q) && passt(model, q)); if (!k.length) continue; const a = rnd(k), r = k.filter(q => frei(WAGEN, a, q)); return { ...kern, model, col: rnd(Object.keys(LACK)), mk: r.length && Math.random() < 0.5 ? [a, rnd(r)] : [a] }; }
}
// Fußweg um die beiden Wagen herum statt hindurch: kürzester Weg über deren Ecken
export function schneidet(a, b, [x, z, h, l, w]) { const L = p => { const dx = p[0] - x, dz = p[1] - z; return [-dx * Math.sin(h) - dz * Math.cos(h), dx * Math.cos(h) - dz * Math.sin(h)]; }, p = L(a), q = L(b); let t0 = 0, t1 = 1; for (const [i, m] of [[0, l - 0.02], [1, w - 0.02]]) { const d = q[i] - p[i]; if (Math.abs(d) < 1e-6) { if (Math.abs(p[i]) > m) return false; continue; } const u = (-m - p[i]) / d, v = (m - p[i]) / d; t0 = Math.max(t0, Math.min(u, v)); t1 = Math.min(t1, Math.max(u, v)); } return t0 < t1; }
const laenge = (von, w) => { let s = 0, a = von; for (const p of w) { s += Math.hypot(p[0] - a[0], p[1] - a[1]); a = p; } return s; };
export function umweg(von, nach, kisten) {
  const P = [von, nach]; for (const [x, z, h, l, w] of kisten) for (const [a, b] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) { const p = [x - Math.sin(h) * a * (l + 0.05) + Math.cos(h) * b * (w + 0.05), z - Math.cos(h) * a * (l + 0.05) - Math.sin(h) * b * (w + 0.05)]; P.push(p); }
  const n = P.length, D = Array(n).fill(1e9), V = Array(n).fill(-1), fest = Array(n).fill(false); D[0] = 0;
  for (;;) { let i = -1; for (let j = 0; j < n; j++) if (!fest[j] && D[j] < 1e9 && (i < 0 || D[j] < D[i])) i = j; if (i < 0 || i === 1) break; fest[i] = true; for (let j = 1; j < n; j++) if (!fest[j] && !kisten.some(k => schneidet(P[i], P[j], k))) { const d = D[i] + Math.hypot(P[i][0] - P[j][0], P[i][1] - P[j][1]); if (d < D[j]) { D[j] = d; V[j] = i; } } }
  if (V[1] < 0) return [nach]; const w = []; for (let i = 1; i > 0; i = V[i]) w.unshift(P[i]); return w;
}
const STIL = `#fkontr{position:fixed;left:50%;top:70%;transform:translate(-50%,-50%);z-index:4;display:none;pointer-events:auto;touch-action:none;-webkit-user-select:none;user-select:none;cursor:pointer;min-height:52px;padding:8px 24px;border:2px solid var(--acc);border-radius:10px;background:rgba(10,18,32,.92);color:#fff;font:700 24px/1.1 "Barlow Condensed",sans-serif;white-space:nowrap}#fkontr:hover{background:#1f4fa0}#fkontr kbd{margin-right:6px}
#fpop{position:fixed;left:50%;top:104px;transform:translate(-50%,-16px);z-index:9;pointer-events:none;display:flex;align-items:center;gap:14px;background:rgba(10,18,32,.95);border:2px solid var(--acc);border-radius:8px;padding:8px 20px 8px 8px;opacity:0;visibility:hidden;transition:opacity .35s,transform .35s,visibility .35s;max-width:calc(100vw - 32px);box-sizing:border-box}#fpop.an{opacity:1;visibility:visible;transform:translate(-50%,0)}
#fpop canvas{width:112px;border-radius:4px;display:block;flex:none}#fpop b,#fpop span,#fpop strong{display:block;font-family:"Barlow Condensed",sans-serif;color:#fff}#fpop b{font-size:25px;line-height:1.1}#fpop span{font-size:17px;color:#cfdcf0}#fpop strong{font-size:22px;color:var(--acc)}body.touch #fpop{top:calc(64px + env(safe-area-inset-top))}body.touch #fpop canvas{width:84px}body.touch #fpop b{font-size:20px}body.touch #fpop span{font-size:15px}body.touch #fpop strong{font-size:18px}
#fahmenu{position:fixed;inset:0;display:none;align-items:center;justify-content:center;background:rgba(4,8,16,.72);z-index:7;touch-action:pan-y}#fahmenu .card{width:min(1120px,calc(100vw - 24px - env(safe-area-inset-left) - env(safe-area-inset-right)));max-height:calc(100vh - 16px);max-height:calc(100dvh - 16px);display:flex;flex-direction:column;padding:16px 20px;margin:0}
#fahmenu .fkopf{display:flex;align-items:center;gap:10px}#fahmenu h2{font:700 32px/1 "Barlow Condensed",sans-serif;margin:0;flex:1}#fahmenu .fkopf button{padding:0 18px;margin:0;background:var(--acc);color:#111;border:0}#fahmenu .fh{margin:8px 0 10px;font-size:15px;color:#c6d2e6}
#fahmenu .fliste{display:grid;grid-template-columns:1fr 1fr;gap:10px;overflow:auto;min-height:0;touch-action:pan-y}#fahmenu .fliste:focus-visible{outline:2px solid var(--acc)}#fahmenu .ff{display:flex;gap:12px;background:#f7f4ea;border-radius:6px;padding:8px;color:#16202e}#fahmenu .ff canvas{width:46%;align-self:start;border-radius:3px;display:block}#fahmenu .ft{flex:1;min-width:0}
#fahmenu h3{font:700 23px/1.1 "Barlow Condensed",sans-serif;margin:2px 0;color:#16202e}#fahmenu .ft p{margin:0;font-size:14px}#fahmenu .ft .fg{color:#8a1f19;font-weight:600}#fahmenu .ft .fo{color:#46535f}#fahmenu ul{margin:6px 0;padding-left:18px;font-size:15px;line-height:1.35;color:#16202e}
@media (max-height:460px){#fahmenu .card{padding:8px 12px}#fahmenu h2{font-size:24px}#fahmenu .fh{margin:4px 0 6px;font-size:13px}#fahmenu .ff canvas{width:40%}#fahmenu h3{font-size:19px}#fahmenu ul{font-size:13.5px;margin:3px 0}#fahmenu .ft p{font-size:13px}#fkontr{top:50%;font-size:21px;min-height:48px;padding:6px 18px}}@media (max-width:620px){#fahmenu .fliste{grid-template-columns:1fr}}`;
