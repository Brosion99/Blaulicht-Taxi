// Eigene Spielfigur (Nutzer 29.12.2026): Geschlecht, Größe, Statur, Gesicht, Haare, Bart, Schminke und Brille selbst einstellen.
// Gilt für die Figur im Wachraum, auf dem Motorrad und für die Hände am Schießstand. Aus denselben Bauteilen macht menschen.js alle anderen Leute.
// Kleidung kommt weiter vom Ausrüster: koerper() verformt die fertige Figur samt Uniform nach Höhe, deshalb passt jedes Kleidungsstück auf jede Statur.
// Stil (Nutzer 29.12.): gewollt einfach und aus einem Guss. Runde Körperteile, glatter Kopf, flächiges Gesicht ohne Verläufe, Haare und Bärte als wenige klare Formen.
// Haare enden genau an der Haarlinie und haben dort eine runde Kante. Unter Mütze und Helm werden sie angedrückt.
import * as THREE from 'three';
let STUFE = 0;   // Feinheit der Netze: 0 eigene Figur, 1 Kollegen und Beteiligte, 2 Passanten
export const mitStufe = (s, fn) => { const alt = STUFE; STUFE = s || 0; try { return fn(); } finally { STUFE = alt; } };
const PI = Math.PI, R = 0.12, KOPF = 1.14, KEY = 'sm_figur', klemm = (x, a, b) => Math.max(a, Math.min(b, x)), mix = (a, b, k) => a + (b - a) * k, sanft = x => { x = klemm(x, 0, 1); return x * x * (3 - 2 * x); };
const misch = (a, b, k) => '#' + new THREE.Color(a).lerp(new THREE.Color(b), k).getHexString();
const heller = (c, k) => { const q = new THREE.Color(c); q.setRGB(Math.min(1, q.r * k), Math.min(1, q.g * k), Math.min(1, q.b * k)); return '#' + q.getHexString(); };
const linie = (p, x) => { if (x <= p[0][0]) return p[0][1]; for (let i = 1; i < p.length; i++) if (x <= p[i][0]) return mix(p[i - 1][1], p[i][1], (x - p[i - 1][0]) / (p[i][0] - p[i - 1][0])); return p[p.length - 1][1]; };

const bogig = (p, x) => { for (let i = 1; i < p.length; i++) if (x <= p[i][0]) return mix(p[i - 1][1], p[i][1], sanft((x - p[i - 1][0]) / (p[i][0] - p[i - 1][0]))); return p[p.length - 1][1]; };   // wie linie, aber ohne Ecken

// ---------------------------------------------------------- Auswahl. Die Nummern stecken im Spielstand und im Spielstand-Code: Neues nur hinten anfügen
export { FRISUR, BART, VORGABE, formen, haare, bart, kopfnetz, druecken, malen, hautF, haarF, profil, linie, tiefe, zuege, normiert, KOPF };
export const HAUT = ['#fbe3d3', '#f5d6bd', '#f1c9a5', '#e8bd97', '#e0ac85', '#cf9a6e', '#b57f55', '#96643f', '#74492d', '#54331f'];
const HAARF = [['Dunkelbraun', '#4a3423'], ['Schwarz', '#17130f'], ['Schwarzbraun', '#2b1d14'], ['Braun', '#6b472b'], ['Kastanie', '#6e3320'], ['Hellbraun', '#8f6a42'], ['Dunkelblond', '#a98a58'], ['Blond', '#d3b06a'], ['Platinblond', '#ecdcb4'], ['Kupfer', '#b4552a'], ['Rot', '#8c2318'], ['Graumeliert', '#6f6c69'], ['Silbergrau', '#aeb0b2'], ['Weiß', '#ececea'], ['Blau', '#2f5fc4'], ['Grün', '#2f8a4c'], ['Pink', '#d8559a'], ['Lila', '#7a45b0']];
const AUGEN = [['Braun', '#6a4426'], ['Dunkelbraun', '#3a2417'], ['Blau', '#3f78b8'], ['Hellblau', '#7fb2d9'], ['Grün', '#4f8a54'], ['Grau', '#76828c'], ['Bernstein', '#a8742a']];
const LID = [['Ohne', ''], ['Natur', '#a5765c'], ['Rosé', '#cf7f93'], ['Gold', '#c99a3e'], ['Bronze', '#8a5530'], ['Rauchgrau', '#3d3b40'], ['Blau', '#3d6fb5'], ['Grün', '#3c8a68'], ['Lila', '#7d4fa0'], ['Türkis', '#36a3a8'], ['Kupfer', '#b8683a'], ['Pink', '#e0559c'], ['Silber', '#b9bec8'], ['Nachtblau', '#1f2c57'], ['Weinrot', '#7a2338'], ['Orange', '#e0803a']];
const LIPPEN = [['Ohne', ''], ['Nude', '#b9776a'], ['Rosé', '#d0718a'], ['Koralle', '#e0604f'], ['Rot', '#c1172b'], ['Weinrot', '#701526'], ['Pink', '#d92f86'], ['Pflaume', '#64284f'], ['Schwarz', '#1d181b'], ['Beere', '#a02458'], ['Hellrosa', '#e79bb0'], ['Braun', '#7d4433'], ['Orange', '#e5672b'], ['Lila', '#7a3f9d'], ['Blau', '#2f57b5']];
const FRISUR = ['Glatze', 'Stoppeln', 'Kurz', 'Seitenscheitel', 'Undercut', 'Igel', 'Kurze Locken', 'Afro', 'Halbglatze', 'Irokese', 'Dutt', 'Pferdeschwanz', 'Zopf', 'Zwei Zöpfe', 'Bob', 'Bob mit Pony', 'Lang glatt', 'Lang mit Pony', 'Lange Locken',
  'Hochgegelt kurz', 'Hochgegelt lang', 'Zurückgegelt kurz', 'Zurückgegelt mittel', 'Zurückgegelt lang', 'Mittelscheitel', 'Fransen', 'Pilzkopf', 'Bürstenschnitt', 'Vokuhila', 'Mittellang wellig', 'Lang gewellt', 'Pixie', 'Hoher Pferdeschwanz', 'Tiefer Dutt', 'Zwei Dutts', 'Haarknoten', 'Dreadlocks', 'Cornrows', 'Halb offen', 'Seitenzopf'];
const BART = ['Kein Bart', 'Dreitagebart', 'Schnurrbart', 'Walrossbart', 'Zwirbelbart', 'Kinnbart', 'Henriquatre', 'Koteletten', 'Kinnriemen', 'Vollbart', 'Langer Vollbart',
  'Kurzer Vollbart', 'Bleistiftbart', 'Hufeisenbart', 'Ankerbart', 'Soul Patch', 'Ziegenbart', 'Balbo', 'Backenbart', 'Schifferkrause', 'Wikingerbart'];
const MERK = ['Sommersprossen', 'Lachfalten', 'Muttermal', 'Narbe', 'Augenringe', 'Grübchen'];
const MALEN = ['Ohne', 'Glitzer', 'Sternchen', 'Herz', 'Fanstreifen', 'Deutschland', 'Tarnfarbe', 'Katze', 'Schmetterling'];
// Reihenfolge der Felder = Reihenfolge im Spielstand-Code; [Name, Vorgabe, kleinster, größter Wert]
const FELDER = [['g', 0, 0, 2], ['cm', 180, 150, 205], ['st', 0, -100, 100], ['mu', 20, 0, 100], ['haut', 2, 0, HAUT.length - 1], ['form', 0, 0, 3], ['nase', 1, 0, 2], ['auge', 0, 0, AUGEN.length - 1], ['brauen', 1, 0, 5], ['hs', 2, 0, FRISUR.length - 1], ['hf', 0, 0, HAARF.length - 1],
  ['bart', 0, 0, BART.length - 1], ['bf', 0, 0, HAARF.length], ['lid', 0, 0, LID.length - 1], ['strich', 0, 0, 5], ['wimp', 0, 0, 2], ['lippen', 0, 0, LIPPEN.length - 1], ['rouge', 0, 0, 3], ['merk', 0, 0, (1 << MERK.length) - 1], ['brille', 0, 0, 6], ['ohr', 0, 0, 3], ['lidform', 0, 0, 2], ['glanz', 0, 0, 2], ['mal', 0, 0, MALEN.length - 1]];
const VORGABE = Object.fromEntries(FELDER.map(([k, v]) => [k, v])), pruefen = f => Object.fromEntries(FELDER.map(([k, v, a, b]) => [k, f && Number.isFinite(f[k]) ? klemm(Math.round(f[k]), a, b) : v]));
const TYP = [{ cm: 180, hs: 2, wimp: 0, brauen: 1, bart: 0 }, { cm: 168, hs: 11, wimp: 0, brauen: 2, bart: 0 }, { cm: 174, hs: 4, wimp: 0, brauen: 1, bart: 0 }];   // Vorgaben je Geschlecht; beim Umschalten wandert nur mit, was noch auf der Vorgabe steht
const weibl = f => [0, 1, 0.5][f.g], hautF = f => f.hautC || HAUT[f.haut], haarF = f => f.haarC || HAARF[f.hf][1], bartF = f => f.bartC || (f.bf ? HAARF[f.bf - 1][1] : haarF(f));   // hautC, haarC, bartC: freie Farben (menschen.js)

// ---------------------------------------------------------- Kopf: Mitte 0, Gesicht nach -z, Radius 0,12. phi = Winkel von vorn (+ = +x), y = Höhe
const pkt = (y, phi, r = R) => { const c = klemm(y / R, -1, 1), s = Math.sqrt(1 - c * c); return [s * Math.sin(phi) * r, c * r, -s * Math.cos(phi) * r]; };
function formen(f) {   // Gesichtsform: unterhalb der Augen schmaler, Kinn etwas länger; oben bleibt es rund, damit Mütze und Helm sitzen
  const w = weibl(f), st = f.st / 100, [a, c, b] = [[0.15, 0.13, 0], [0.03, 0.05, 0.05], [0.04, 0.13, 0.02], [0.2, 0.19, -0.06]][f.form], eng = a + 0.05 * w - 0.1 * Math.max(0, st) + 0.04 * Math.max(0, -st), breit = b + 0.06 * Math.max(0, st), eck = f.form === 2 ? 0.12 : 0.05;
  return p => { const t = klemm(-p[1] / R, 0, 1.6), u = Math.min(1, t), q = 1 + breit * sanft((0.02 - p[1]) / 0.05) - eng * u ** 1.6 + eck * u * (1 - u) * 2; p[0] *= q * 0.95; if (p[2] < 0) p[2] *= 1 - 0.05 * u; p[1] *= 1 + c * u * (p[2] < 0 ? 1 : 0.4); return p; };
}
function gitter(P, n, m, rund, I = []) {   // Netz aus n Spalten und m Reihen; rund = letzte Spalte schließt an die erste an
  for (let i = 0; i < m - 1; i++) for (let j = 0; j < (rund ? n : n - 1); j++) { const a = i * n + j, b = i * n + (j + 1) % n, c = a + n, d = b + n; I.push(a, b, c, b, d, c); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); return g;
}
const kante = q => { q = klemm(q, 0, 1); return Math.sqrt(1 - (1 - q) ** 2); };   // runder Rand
function ort(y, phi, d, F, hang) {   // Punkt auf dem Kopf, d darüber; hang = unter der Kopfmitte fällt das Haar senkrecht
  if (!hang || y >= 0) return F(pkt(y, phi, R + d)); const p = F([Math.sin(phi) * (R + d), 0, -Math.cos(phi) * (R + d)]); p[1] = y; return p;
}
function haube(F, grenze, dicke, { hang = false, rand = 0.016, nach = null, n = 72, m = 18 } = {}) {   // Haar vom Scheitel bis grenze(phi), außen und innen
  n = Math.round(n * [1, 0.5, 0.34][STUFE]); m = Math.round(m * [1, 0.6, 0.5][STUFE]);
  const S = y => hang && y < 0 ? R * PI / 2 - y : R * Math.acos(klemm(y / R, -1, 1)), Y = s => hang && s > R * PI / 2 ? R * PI / 2 - s : R * Math.cos(s / R), P = [], I = [];
  for (const innen of [0, 1]) for (let i = 0; i < m; i++) for (let j = 0; j < n; j++) { const phi = -PI + 2 * PI * (j + 0.5) / n, e = S(grenze(phi)), s = e * (1 - (1 - i / (m - 1)) ** 1.6), y = Y(s), k = kante((e - s) / rand), tief = hang ? sanft((-0.03 - y) / 0.04) : 0, saum = mix(-0.004, 0.004, tief); const p = ort(y, phi, innen ? mix(saum, -0.01, k) : mix(saum, dicke(y, phi, ...pkt(y, phi)), k), F, hang); if (nach) nach(p, y, phi, innen ? 1 - k : 1); P.push(...p); }
  const g = gitter(P.slice(0, n * m * 3), n, m, true); if (!hang) return g; const h = gitter(P.slice(n * m * 3), n, m, true), a = h.index.array; for (let i = 0; i < a.length; i += 3) { const x = a[i]; a[i] = a[i + 1]; a[i + 1] = x; } h.computeVertexNormals();
  const G = new THREE.BufferGeometry(), v = n * m; G.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); G.setAttribute('normal', new THREE.Float32BufferAttribute([...g.attributes.normal.array, ...h.attributes.normal.array], 3)); G.setIndex([...g.index.array, ...Array.from(a, x => x + v)]); return G;
}
function polster(F, p0, p1, oben, unten, dicke, { rand = 0.012, nach = null, n = 40, m = 12 } = {}) {   // Fläche auf der Haut zwischen zwei Linien, ringsum mit runder Kante (Bärte, Haarkranz)
  n = Math.round(n * [1, 0.6, 0.35][STUFE]); m = Math.round(m * [1, 0.75, 0.5][STUFE]);
  const P = []; for (let i = 0; i < m; i++) for (let j = 0; j < n; j++) { const q = (1 - Math.cos(PI * j / (n - 1))) / 2, phi = mix(p0, p1, q), a = oben(phi), b = Math.min(a - 0.001, unten(phi)), v = (1 - Math.cos(PI * i / (m - 1))) / 2, y = mix(a, b, v), r = Math.min((a - y), (y - b), (phi - p0) * R, (p1 - phi) * R), k = kante(r / Math.min(rand, Math.max(0.004, (a - b) / 2))), p = ort(y, phi, mix(-0.004, typeof dicke === 'function' ? dicke(y, phi) : dicke, k), F); if (nach) nach(p, y, phi, k); P.push(...p); }
  return gitter(P, n, m, false);
}
const kugel = (x, y, z, r, k = [1, 1, 1], fein = 1) => (STUFE ? new THREE.SphereGeometry(r, STUFE > 1 ? 6 : 8, STUFE > 1 ? 4 : 5) : new THREE.IcosahedronGeometry(r, fein)).scale(...k).translate(x, y, z);
const stab = (a, b, r) => { const p = new THREE.Vector3(...a), q = new THREE.Vector3(...b), d = q.clone().sub(p); return new THREE.CylinderGeometry(r, r, d.length(), 6).applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize())).translate(...p.add(q).multiplyScalar(0.5)); };
function strang(P, dick, n = 8, lang = 14) {   // Schlauch durch die Punkte, dick(t) = Radius
  n = Math.max(5, Math.round(n / (1 + STUFE * 0.6)));
  const k = new THREE.CatmullRomCurve3(P.map(p => new THREE.Vector3(...p))), N = Math.round(lang / (1 + STUFE * 0.5)), g = new THREE.TubeGeometry(k, N, 1, n), a = g.attributes.position, m = new THREE.Vector3();
  for (let i = 0; i <= N; i++) { k.getPointAt(i / N, m); const r = dick(i / N); for (let j = 0; j <= n; j++) { const q = i * (n + 1) + j; a.setXYZ(q, m.x + (a.getX(q) - m.x) * r, m.y + (a.getY(q) - m.y) * r, m.z + (a.getZ(q) - m.z) * r); } }
  g.computeVertexNormals(); return g;
}
const zufall = n => { let q = n * 7919 + 13; return () => (q = (q * 9301 + 49297) % 233280) / 233280; };

// Haarlinie: Höhe je Winkel von vorn (Stirn, Kotelette, Ohr, Nacken)
const LINIE = [[0, 0.056], [0.55, 0.054], [0.85, 0.044], [1.0, 0.034], [1.1, -0.006], [1.22, -0.007], [1.36, 0.028], [1.78, 0.026], [2.3, -0.068], [PI, -0.076]], am = (T, d = 0) => p => bogig(T, Math.abs(p)) + (typeof d === 'function' ? d(p) : d);
function haare(f, F, o) {   // Liste [Geometrie, Farbe]; o.zb / o.zv = Tiefe von Rücken und Brust (Kopfkoordinaten), damit Zöpfe vor der Kleidung liegen
  const c = haarF(f), stop = f.stopC || misch(hautF(f), c, 0.6), L = [], normal = am(LINIE), oben = y => sanft((y - 0.02) / 0.09), helm = o.art === 'helm', kappe = o.art === 'muetze';
  const gummi = (x, y, z, r, rx) => L.push([new THREE.TorusGeometry(r, 0.008, 8, 16).rotateX(rx).translate(x, y, z), '#1c1f27']), perlen = (P, r) => { const K = new THREE.CatmullRomCurve3(P.map(p => new THREE.Vector3(...p))), n = Math.round(K.getLength() / (r * 0.95)); for (let i = 0; i <= n; i++) { const q = K.getPointAt(i / n); L.push([kugel(q.x, q.y, q.z, r * (1 - 0.3 * i / n), [1.12, 0.92, 0.9], 2), c]); } return K.getPointAt(1); };
  const tupfen = (n, r, sitz, unten = 0) => { for (let i = 0; i < n; i++) { const y = R * (1 - 2 * (i + 0.5) / n), p = ((i * 2.39996) % (2 * PI)) - PI; if (y < normal(p) + unten) continue; const q = F(pkt(y, p, R + sitz)); L.push([kugel(...q, r * (0.9 + 0.2 * ((i * 0.618) % 1)), [1, 1, 1], 2), c]); } };
  const glatt = () => L.push([haube(F, normal, y => 0.012 + 0.003 * oben(y)), c]), rasur = () => L.push([haube(F, normal, () => 0.0035, { rand: 0.005 }), stop]);
  const pony = p => 0.028 + 0.006 * Math.cos(p * 2), offen = (tief, hinten) => { const T = [[0, 0.056], [0.6, 0.05], [0.8, 0.035], [0.98, tief], [1.95, tief], [2.25, hinten], [PI, hinten - 0.012]]; return p => { const a = Math.abs(p); return f.hs === 15 || f.hs === 17 ? (a < 0.8 ? pony(p) : linie([[0.8, pony(0.8)], ...T.slice(3)], a)) : bogig(T, a); }; };
  // Gel und Wellen: feine Rillen in Kämmrichtung; zurueck(ab) legt langes Haar über den Rücken, schweif() bindet es unter dem Helm zusammen
  const GEL = [[0, 0.066], [0.6, 0.064], [0.95, 0.05], [1.12, 0.012], [1.24, 0.01], [1.4, 0.032], [1.78, 0.028], [2.3, -0.066], [PI, -0.074]], nass = f.haarC || heller(c, 0.86), rille = (x, z) => 0.0055 * Math.cos(x * 165 + z * 14), strähne = (p, x, y) => 0.0026 * Math.cos(mix(p * 17, x * 150, oben(y))), welle = (y, p) => Math.sin(y * 92 + Math.sin(p * 4) * 1.3);
  const zurueck = (ab, vorn = 0) => (p, y, phi, k) => { const a = sanft((Math.abs(phi) - ab) / 0.4) * sanft((-y - 0.02) / 0.1); if (p[2] > -0.02) p[2] = mix(p[2], Math.max(p[2] * 0.5, 0) + (o.zb + 0.012 + (k > 0.5 ? 0.02 : 0)) * 0.5, a); };
  const schweif = () => L.push([strang([[0, -0.1, 0.1], [0, -0.135, 0.125], [0, -0.18, o.zb + 0.012], [0, -0.28, o.zb + 0.016]], t => 0.022 + 0.014 * Math.sin(PI * Math.min(1, t)) - 0.012 * (1 - kante((1.001 - t) / 0.2)), 14).scale(2.6, 1, 1), c]);
  switch (FRISUR[f.hs]) {
    case 'Glatze': break;
    case 'Stoppeln': rasur(); break;
    case 'Kurz': L.push([haube(F, am(LINIE, p => -0.005 * Math.cos(p * 3) * (Math.abs(p) < 0.9)), (y, p, x, Y, z) => 0.011 + oben(y) * (0.01 + 0.05 * klemm(-z, 0, 0.12))), c]); break;
    case 'Seitenscheitel': L.push([haube(F, p => normal(p) + (Math.abs(p) < 0.95 ? -0.016 * Math.sin((p + 0.5) * 1.6) : 0), (y, p, x) => 0.011 + oben(y) * (mix(0.003, 0.022 - 0.06 * klemm(x, 0, 0.12), sanft((x + 0.056) / 0.022))), { n: 88, m: 22 }), c]); break;
    case 'Undercut': rasur(); L.push([haube(F, am([[0, 0.054], [0.6, 0.056], [1.1, 0.074], [2.2, 0.074], [PI, 0.045]]), (y, p, x, Y, z) => 0.022 + 0.13 * klemm(-z, 0, 0.12) * oben(y)), c]); break;
    case 'Igel': glatt(); for (let i = 0; i < 56; i++) { const y = R * (1 - 2 * (i + 0.5) / 56), p = ((i * 2.39996) % (2 * PI)) - PI; if (y < Math.max(0.03, normal(p) + 0.012)) continue; const q = F(pkt(y, p, R + 0.004)), v = new THREE.Vector3(...q).normalize(); v.y += 0.45; v.normalize(); L.push([new THREE.ConeGeometry(0.027, 0.058, 14, 1, true).applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), v)).translate(q[0] + v.x * 0.018, q[1] + v.y * 0.018, q[2] + v.z * 0.018), c]); } break;
    case 'Kurze Locken': glatt(); tupfen(84, 0.027, 0.01, 0.012); break;
    case 'Afro': L.push([haube(F, normal, y => 0.05 + 0.01 * oben(y), { rand: 0.05 }), c]); tupfen(100, 0.032, 0.04, 0.03); break;
    case 'Halbglatze': L.push([polster(F, 1.06, 2 * PI - 1.06, p => bogig([[1.06, 0.022], [1.5, 0.046], [PI, 0.05]], p > PI ? 2 * PI - p : p), p => normal(p > PI ? p - 2 * PI : p), 0.013, { n: 56 }), c]); break;
    case 'Irokese': rasur(); for (let i = 0; i < 13; i++) { const a = mix(-0.8, 2.2, i / 12), s = Math.sin(a), k = Math.cos(a); L.push([new THREE.SphereGeometry(1, 12, 8).scale(0.018, 0.056, 0.034).rotateX(a).translate(0, k * 0.126, s * 0.126), c]); } break;
    case 'Dutt': glatt(); L.push([kugel(0, kappe ? -0.012 : 0.075, kappe ? 0.15 : 0.135, 0.05, [1.1, 1, 0.95], 3), c]); break;
    case 'Pferdeschwanz': glatt(); L.push([strang(helm ? [[0, -0.09, 0.09], [0, -0.125, 0.115], [0, -0.17, o.zb + 0.02], [0, -0.3, o.zb + 0.024]] : kappe ? [[0, 0.0, 0.115], [0, 0.004, 0.155], [0, -0.05, 0.175], [0, -0.13, Math.max(0.17, o.zb + 0.035)], [0, -0.24, o.zb + 0.032]] : [[0, 0.05, 0.115], [0, 0.06, 0.16], [0, 0, 0.188], [0, -0.1, Math.max(0.175, o.zb + 0.035)], [0, -0.21, o.zb + 0.032]], t => 0.018 + 0.026 * Math.sin(PI * Math.min(1, t * 1.05)) ** 0.8 * kante((1.001 - t) / 0.12) - 0.018 * (1 - kante((1.001 - t) / 0.12)), 14), c]); if (!helm) gummi(0, kappe ? 0.004 : 0.055, 0.136, 0.02, 0.15); break;
    case 'Zopf': { glatt(); const e = perlen([[0, -0.03, 0.125], [0, -0.09, Math.max(0.14, o.zb + 0.02)], [0, -0.26, o.zb + 0.026]], 0.027); gummi(0, e.y - 0.014, e.z, 0.012, PI / 2); L.push([kugel(0, e.y - 0.034, e.z, 0.017, [1, 1.4, 0.9], 2), c]); break; }
    case 'Zwei Zöpfe': glatt(); for (const s of [-1, 1]) { const e = perlen([[0.112, -0.05, 0.03], [0.14, -0.09, -0.01], [0.13, -0.14, -0.085], [0.116, -0.19, -o.zv - 0.018], [0.112, -0.27, -o.zv - 0.026]].map(p => [p[0] * s, p[1], p[2]]), 0.022); gummi(e.x, e.y - 0.012, e.z, 0.01, PI / 2); L.push([kugel(e.x, e.y - 0.03, e.z, 0.014, [1, 1.4, 0.9], 2), c]); } break;
    case 'Bob': case 'Bob mit Pony': L.push([haube(F, offen(-0.085, -0.1), y => 0.016 + 0.004 * oben(y) + 0.014 * sanft(-y / 0.09), { hang: true, n: 88, m: 18 }), c]); break;
    case 'Lang glatt': case 'Lang mit Pony': case 'Lange Locken': { const lo = f.hs === 18, d = lo ? 0.02 : 0.015, back = (p, y, phi, k) => { const a = sanft((Math.abs(phi) - 1.9) / 0.5) * sanft((-y - 0.02) / 0.1); if (p[2] > 0) p[2] = mix(p[2], Math.max(p[2] * 0.5, 0) + (o.zb + 0.012 + (k > 0.5 ? 0.02 : 0)) * 0.5, a); };
      if (helm) { L.push([haube(F, offen(-0.1, -0.1), () => d, { hang: true, n: 96, m: 20 }), c], [strang([[0, -0.1, 0.1], [0, -0.135, 0.125], [0, -0.18, o.zb + 0.012], [0, -0.28, o.zb + 0.016]], t => 0.022 + 0.014 * Math.sin(PI * Math.min(1, t)) - 0.012 * (1 - kante((1.001 - t) / 0.2)), 14).scale(2.6, 1, 1), c]); break; }
      L.push([haube(F, offen(-0.11, -0.26), y => d + 0.004 * oben(y) + 0.008 * sanft(-y / 0.09), { hang: true, nach: back, n: 88, m: 20 }), c]);
      if (lo) { tupfen(84, 0.03, 0.014, 0.012); for (let r = 0; r < 3; r++) for (const s of [-1, 1]) for (let j = 0; j < 5; j++) { const p = s * (1.08 + j * 0.27 + (r % 2) * 0.12), q = ort(-0.012 - r * 0.042, p, 0.024, F, true); L.push([kugel(...q, 0.031, [1, 1, 1], 2), c]); } for (let r = 0; r < 6; r++) for (let j = 0; j < 4; j++) L.push([kugel(-0.084 + j * 0.05 + (r % 2) * 0.018, -0.03 - r * 0.043, mix(0.135, o.zb + 0.02, sanft(r / 3)), 0.035, [1, 1, 1], 2), c]); } break; }
    case 'Hochgegelt kurz': rasur(); L.push([haube(F, am([[0, 0.058], [0.6, 0.06], [1.1, 0.072], [2.2, 0.074], [PI, 0.05]]), (y, p, x, Y, z) => 0.016 + oben(y) * (0.018 + 0.16 * klemm(0.03 - z, 0, 0.14)) + rille(x, z) * oben(y), { n: 104, m: 24, nach: (q, y, p, k) => { const h = klemm(0.04 - q[2], 0, 0.16) * k * oben(y); q[1] += 0.16 * h; q[2] += 0.1 * h; } }), c]); break;
    case 'Hochgegelt lang': rasur(); L.push([haube(F, am([[0, 0.058], [0.6, 0.06], [1.1, 0.07], [2.2, 0.07], [PI, 0.035]]), (y, p, x, Y, z) => 0.02 + oben(y) * (0.022 + 0.24 * klemm(0.02 - z, 0, 0.13)) + 1.3 * rille(x, z) * oben(y), { n: 104, m: 26, nach: (q, y, p, k) => { const h = klemm(0.05 - q[2], 0, 0.17) * k * oben(y); q[1] += 0.36 * h; q[2] += 0.3 * h; } }), c]); break;
    case 'Zurückgegelt kurz': L.push([haube(F, am(GEL), (y, p, x, Y, z) => 0.008 + oben(y) * (0.007 + 0.05 * klemm(-z, 0, 0.1)) + strähne(p, x, y), { n: 112, m: 20 }), nass]); break;
    case 'Zurückgegelt mittel': L.push([haube(F, am([...GEL.slice(0, 6), [2.2, -0.075], [PI, -0.096]]), (y, p, x, Y, z) => 0.012 + oben(y) * (0.012 + 0.09 * klemm(-z, 0, 0.1)) + strähne(p, x, y) + 0.02 * sanft((-y - 0.03) / 0.06) * sanft((z - 0.02) / 0.05), { n: 112, m: 24 }), nass]); break;
    case 'Zurückgegelt lang': if (helm) { glatt(); schweif(); break; } L.push([haube(F, am([[0, 0.066], [0.6, 0.064], [0.95, 0.052], [1.2, 0.036], [1.5, 0.034], [1.75, 0.01], [2.0, -0.17], [2.4, -0.215], [PI, -0.225]]), (y, p, x, Y, z) => 0.012 + oben(y) * (0.008 + 0.06 * klemm(-z, 0, 0.1)) + strähne(p, x, y) + 0.006 * sanft(-y / 0.09), { hang: true, nach: zurueck(1.6), n: 104, m: 24 }), nass]); break;
    case 'Mittelscheitel': L.push([haube(F, am([[0, 0.066], [0.3, 0.056], [0.75, 0.02], [0.98, -0.022], [1.2, -0.026], [1.42, 0.012], [1.8, 0.016], [2.3, -0.07], [PI, -0.08]]), (y, p, x) => 0.014 + 0.006 * oben(y) + 0.013 * sanft(Math.abs(x) / 0.026) * sanft((y - 0.0) / 0.06), { n: 96, m: 22 }), c]); break;
    case 'Fransen': L.push([haube(F, p => { const a = Math.abs(p); return a < 0.92 ? 0.036 + 0.011 * Math.abs(((p * 3.6 + 40) % 2) - 1) : normal(p); }, (y, p, x, Y, z) => 0.012 + oben(y) * 0.016 + 0.005 * Math.sin(p * 11 + y * 60) * sanft((y - 0.01) / 0.04), { n: 112, m: 22 }), c]); break;
    case 'Pilzkopf': L.push([haube(F, am([[0, 0.026], [0.7, 0.024], [1.05, 0.004], [1.5, -0.014], [2.1, -0.05], [PI, -0.066]]), y => 0.022 + 0.007 * oben(y), { n: 80, m: 20, rand: 0.022 }), c]); break;
    case 'Bürstenschnitt': rasur(); L.push([haube(F, am([[0, 0.06], [0.7, 0.062], [1.1, 0.07], [2.2, 0.072], [PI, 0.05]]), () => 0.014, { n: 96, m: 22, nach: (q, y, p, k) => { const w = sanft((y - 0.058) / 0.03) * k; q[1] = mix(q[1], 0.158, w); q[0] *= 1 + 0.08 * w; q[2] *= 1 + 0.08 * w; } }), c]); break;
    case 'Vokuhila': if (helm) { glatt(); schweif(); break; } L.push([haube(F, am([[0, 0.05], [0.55, 0.05], [0.85, 0.044], [1.0, 0.034], [1.1, -0.004], [1.22, -0.006], [1.36, 0.028], [1.7, 0.02], [2.0, -0.12], [2.4, -0.17], [PI, -0.18]]), (y, p, x, Y, z) => 0.014 + oben(y) * (0.012 + 0.05 * klemm(-z, 0, 0.12)) + 0.005 * Math.sin(p * 9 + y * 40) * sanft((y + 0.02) / 0.08) + 0.008 * sanft(-y / 0.09), { hang: true, nach: zurueck(1.75), n: 104, m: 24 }), c]); break;
    case 'Mittellang wellig': L.push([haube(F, offen(-0.05, helm ? -0.09 : -0.125), (y, p) => 0.018 + 0.006 * oben(y) + 0.012 * sanft(-y / 0.08) + 0.0065 * welle(y, p), { hang: true, n: 104, m: 26 }), c]); break;
    case 'Lang gewellt': if (helm) { L.push([haube(F, offen(-0.1, -0.1), () => 0.018, { hang: true, n: 96, m: 20 }), c]); schweif(); break; } L.push([haube(F, offen(-0.12, -0.27), (y, p) => 0.018 + 0.005 * oben(y) + 0.012 * sanft(-y / 0.09) + 0.0085 * welle(y, p) * sanft((0.07 - y) / 0.06), { hang: true, nach: zurueck(1.9, 0.12), n: 112, m: 34 }), c]); break;
    case 'Pixie': L.push([haube(F, p => Math.abs(p) < 1.0 ? 0.03 - 0.026 * Math.sin((p + 0.15) * 1.3) + 0.006 * Math.sin(p * 13) : normal(p) - (Math.abs(p) > 2.2 ? -0.004 : 0.004), (y, p, x) => 0.013 + oben(y) * (0.016 - 0.05 * klemm(x, 0, 0.1)) + 0.004 * Math.sin(p * 12 + y * 50) * sanft(y / 0.05), { n: 108, m: 22 }), c]); break;
    case 'Hoher Pferdeschwanz': glatt(); L.push([strang(helm ? [[0, -0.09, 0.09], [0, -0.125, 0.115], [0, -0.17, o.zb + 0.02], [0, -0.3, o.zb + 0.024]] : kappe ? [[0, 0.0, 0.115], [0, 0.004, 0.155], [0, -0.05, 0.175], [0, -0.13, Math.max(0.17, o.zb + 0.035)], [0, -0.24, o.zb + 0.032]] : [[0, 0.112, 0.065], [0, 0.17, 0.1], [0, 0.155, 0.165], [0, 0.03, 0.2], [0, -0.1, Math.max(0.19, o.zb + 0.04)], [0, -0.2, o.zb + 0.034]], t => 0.018 + 0.028 * Math.sin(PI * Math.min(1, t * 1.05)) ** 0.8 * kante((1.001 - t) / 0.12) - 0.018 * (1 - kante((1.001 - t) / 0.12)), 14, 18), c]); if (!helm) kappe ? gummi(0, 0.004, 0.136, 0.02, 0.15) : gummi(0, 0.135, 0.078, 0.021, 1.0); break;
    case 'Tiefer Dutt': glatt(); L.push([kugel(0, -0.05, kappe || helm ? 0.13 : 0.135, 0.046, [1.25, 0.95, 0.85], 3), c]); break;
    case 'Zwei Dutts': glatt(); for (const s of [-1, 1]) L.push([kappe || helm ? kugel(s * 0.075, -0.045, 0.112, 0.034, [1, 1, 0.8], 3) : kugel(s * 0.082, 0.125, 0.02, 0.043, [1, 1, 1], 3), c]); break;
    case 'Haarknoten': rasur(); L.push([haube(F, am([[0, 0.062], [0.6, 0.062], [1.1, 0.066], [2.2, 0.06], [PI, 0.03]]), (y, p, x, Y, z) => 0.009 + strähne(p, x, y), { n: 112, m: 20 }), c], [kugel(0, kappe || helm ? 0.0 : 0.118, kappe || helm ? 0.136 : 0.088, kappe || helm ? 0.03 : 0.038, [1, 0.95, 1], 3), c]); if (!kappe && !helm) gummi(0, 0.098, 0.07, 0.022, 0.9); break;
    case 'Dreadlocks': { L.push([haube(F, normal, (y, p) => 0.012 + 0.006 * Math.cos(p * 22) * sanft((0.1 - y) / 0.05), { n: 128, m: 18 }), c]); if (helm) { schweif(); break; } const N = STUFE > 1 ? 11 : 19; for (let i = 0; i < N; i++) { const p = mix(1.35, 2 * PI - 1.35, i / (N - 1)), a = p > PI ? p - 2 * PI : p, h = sanft((Math.abs(a) - 1.2) / 0.7), z0 = Math.cos(p), l = 0.17 + 0.05 * ((i * 0.618) % 1), pt = (y, d) => { const q = ort(y, a, d, F, true); q[2] = Math.max(q[2], q[2] > 0.02 ? 0 : -9); if (y < -0.08 && -z0 > 0.2) q[2] = mix(q[2], Math.max(q[2], o.zb + 0.024), sanft((-y - 0.08) / 0.06) * sanft((-z0 - 0.2) / 0.4)); return q; }; L.push([strang([pt(0.05, 0.008), pt(0.0, 0.017), pt(-0.07, 0.02), pt(-0.05 - l * mix(0.45, 1, h), 0.022)], t => 0.0145 * kante((1.001 - t) / 0.07), 8, 9), c]); } break; }
    case 'Cornrows': L.push([haube(F, normal, () => 0.0035, { rand: 0.005 }), stop]); for (let i = 0; i < 9; i++) { const x = (i - 4) * 0.0245, P = []; for (let j = 0; j <= 9; j++) { const w = mix(-0.98, 2.15, j / 9), r = Math.sqrt(Math.max(0, R * R - x * x)), y = r * Math.cos(w), z = r * Math.sin(w), a = Math.atan2(x, -z); if (y > normal(a) + 0.004) { const q = F([x, y, z]), v = Math.hypot(...q); P.push(q.map(e => e * (1 + 0.005 / v))); } } if (P.length > 2) L.push([strang(P, t => 0.0095 + 0.0016 * Math.cos(t * 90), 8, 34), c]); } break;
    case 'Halb offen': if (helm) { glatt(); schweif(); break; } L.push([haube(F, am([[0, 0.066], [0.6, 0.062], [0.95, 0.046], [1.2, 0.03], [1.5, 0.026], [1.75, -0.03], [2.0, -0.2], [2.4, -0.25], [PI, -0.26]]), y => 0.014 + 0.004 * oben(y) + 0.006 * sanft(-y / 0.09), { hang: true, nach: zurueck(1.6), n: 104, m: 24 }), c], [kugel(0, kappe ? -0.02 : 0.05, kappe ? 0.146 : 0.137, kappe ? 0.026 : 0.034, [1.1, 0.95, 0.85], 3), c]); break;
    case 'Seitenzopf': { L.push([haube(F, p => normal(p) + (Math.abs(p) < 0.95 ? 0.014 * Math.sin((p - 0.5) * 1.6) : 0), (y, p, x) => 0.012 + 0.006 * oben(y)), c]); const e = perlen([[0.06, -0.06, 0.1], [0.115, -0.09, 0.045], [0.125, -0.135, -0.05], [0.1, -0.19, -o.zv - 0.02], [0.085, -0.3, -o.zv - 0.028]], 0.026); gummi(e.x, e.y - 0.013, e.z, 0.012, PI / 2); L.push([kugel(e.x, e.y - 0.034, e.z, 0.017, [1, 1.4, 0.9], 2), c]); break; }
  }
  return L;
}
function bart(f, F) {   // Mundmitte y = -0,058
  const c = bartF(f), L = [], P = (p, ob, un, d, x) => L.push([polster(F, -p, p, a => bogig(ob, Math.abs(a)), a => bogig(un, Math.abs(a)), d, x), c]), kinn = -0.1195;
  const schnurr = (p, h, d, ab = 0.012) => P(p, [[0, -0.036], [p * 0.5, -0.037], [p, -0.045 - ab]], [[0, -0.036 - h * 0.8], [p * 0.45, -0.038 - h], [p, -0.049 - ab - h * 0.35]], d, { rand: 0.008 });
  const backe = [[0, -0.073], [0.26, -0.073], [0.42, -0.05], [0.7, -0.045], [0.95, -0.028], [1.08, 0.004], [1.4, 0.004]], unter = [[0, kinn], [0.8, kinn], [1.1, -0.1], [1.4, -0.06]];
  switch (BART[f.bart]) {
    case 'Schnurrbart': schnurr(0.3, 0.013, 0.01, 0.003); break;
    case 'Walrossbart': schnurr(0.4, 0.02, 0.018, 0.012); break;
    case 'Zwirbelbart': schnurr(0.27, 0.012, 0.011, 0.002); for (const s of [-1, 1]) L.push([strang([[0.022, -0.047, -0.121], [0.043, -0.052, -0.117], [0.061, -0.043, -0.108], [0.063, -0.028, -0.106]].map(q => [q[0] * s, q[1], q[2]]), t => 0.0068 * (1 - t * 0.55), 10), c]); break;
    case 'Kinnbart': P(0.36, [[0, -0.073], [0.36, -0.08]], [[0, kinn], [0.36, -0.106]], 0.02); break;
    case 'Henriquatre': schnurr(0.36, 0.012, 0.01, 0.012); P(0.4, [[0, -0.075], [0.22, -0.075], [0.32, -0.054], [0.4, -0.052]], [[0, kinn], [0.4, -0.108]], 0.013, { rand: 0.008 }); break;
    case 'Koteletten': for (const s of [-1, 1]) { const g = polster(F, s > 0 ? 0.9 : -1.3, s > 0 ? 1.3 : -0.9, a => bogig([[0.9, -0.03], [1.08, 0.016], [1.3, 0.016]], Math.abs(a)), a => bogig([[0.9, -0.058], [1.02, -0.066], [1.3, -0.05]], Math.abs(a)), 0.013); L.push([g, c]); } break;
    case 'Kinnriemen': P(1.34, [[0, -0.094], [0.6, -0.088], [0.95, -0.066], [1.1, 0.01], [1.34, 0.01]], unter, 0.009, { n: 64 }); break;
    case 'Vollbart': schnurr(0.46, 0.013, 0.012, 0.014); P(1.34, backe, unter, 0.015, { n: 72, m: 14 }); break;
    case 'Langer Vollbart': schnurr(0.46, 0.015, 0.014, 0.014); P(1.34, backe, unter, 0.018, { n: 72, m: 18, nach: (q, y, phi) => { if (q[2] > 0.03) return; const k = sanft((-y - 0.062) / 0.05) * sanft((1.1 - Math.abs(phi)) / 0.9); q[1] -= 0.075 * k; q[2] -= 0.02 * k; } }); break;
    case 'Kurzer Vollbart': schnurr(0.42, 0.011, 0.007, 0.013); P(1.34, backe, unter, 0.0075, { n: 72, m: 14, rand: 0.008 }); break;
    case 'Bleistiftbart': schnurr(0.27, 0.004, 0.006, 0.001); break;
    case 'Hufeisenbart': schnurr(0.38, 0.013, 0.012, 0.012); for (const s of [-1, 1]) L.push([polster(F, s > 0 ? 0.27 : -0.44, s > 0 ? 0.44 : -0.27, () => -0.047, a => bogig([[0.27, kinn], [0.44, -0.112]], Math.abs(a)), 0.012, { rand: 0.009, n: 16 }), c]); break;
    case 'Ankerbart': schnurr(0.25, 0.006, 0.007, 0.002); P(0.09, [[0, -0.0735]], [[0, -0.1]], 0.008, { rand: 0.006, n: 14 }); P(0.62, [[0, -0.092], [0.3, -0.1], [0.62, -0.086]], [[0, kinn], [0.62, -0.104]], 0.013, { rand: 0.009 }); break;
    case 'Soul Patch': P(0.12, [[0, -0.0735], [0.12, -0.075]], [[0, -0.096], [0.12, -0.084]], 0.009, { rand: 0.007, n: 16 }); break;
    case 'Ziegenbart': P(0.3, [[0, -0.08], [0.3, -0.088]], [[0, kinn], [0.3, -0.11]], 0.018, { nach: (q, y, phi) => { const k = sanft((-y - 0.082) / 0.035) * sanft((0.34 - Math.abs(phi)) / 0.3); q[1] -= 0.06 * k; q[2] -= 0.012 * k; } }); break;
    case 'Balbo': schnurr(0.38, 0.012, 0.011, 0.008); P(0.1, [[0, -0.0735]], [[0, -0.095]], 0.009, { rand: 0.007, n: 14 }); P(0.7, [[0, -0.086], [0.34, -0.088], [0.7, -0.074]], [[0, kinn], [0.7, -0.112]], 0.014); break;
    case 'Backenbart': schnurr(0.44, 0.014, 0.013, 0.01); for (const s of [-1, 1]) L.push([polster(F, s > 0 ? 0.36 : -1.34, s > 0 ? 1.34 : -0.36, a => bogig([[0.36, -0.044], [0.7, -0.045], [0.95, -0.028], [1.08, 0.006], [1.34, 0.006]], Math.abs(a)), a => bogig([[0.36, -0.066], [0.6, -0.082], [1.0, -0.094], [1.34, -0.06]], Math.abs(a)), 0.015, { n: 44 }), c]); break;
    case 'Schifferkrause': P(1.34, [[0, -0.092], [0.5, -0.088], [0.9, -0.068], [1.06, 0.008], [1.34, 0.008]], unter, 0.021, { n: 72, m: 14, rand: 0.016 }); break;
    case 'Wikingerbart': schnurr(0.48, 0.017, 0.017, 0.018); P(1.34, backe, unter, 0.019, { n: 80, m: 20, nach: (q, y, phi) => { if (q[2] > 0.03) return; const k = sanft((-y - 0.06) / 0.05) * sanft((1.1 - Math.abs(phi)) / 1.0); q[1] -= 0.1 * k; q[2] -= 0.026 * k; q[0] *= 1 - 0.35 * k; } }); { const [x, y, z] = F([0, kinn, -0.03]); L.push([new THREE.TorusGeometry(0.0165, 0.0065, 8, 16).rotateX(PI / 2 - 0.15).translate(0, y - 0.112, z - 0.052), '#b98d4f'], [kugel(0, y - 0.135, z - 0.055, 0.0185, [1, 1.3, 0.9], 2), c]); } break;
  }
  return L;
}
function druecken(g, art) {   // Haare unter Mütze oder Helm: was außerhalb der Schale läge, wird nach innen gezogen
  const a = g.attributes.position; for (let i = 0; i < a.count; i++) {
    let x = a.getX(i), y = a.getY(i), z = a.getZ(i); const r = Math.hypot(x, z); if (art === 'muetze') { const m = 0.1315, w = sanft((y - 0.012) / 0.045); if (r > m && w) { const k = mix(1, m / r, w); x *= k; z *= k; } y = Math.min(y, 0.165); }
    else { if (y > 0.012) y = 0.012 + Math.min(y - 0.012, 0.146); const e = Math.sqrt(Math.max(0.02, 1 - ((Math.max(y, -0.108) - 0.012) / 0.158) ** 2)), q = Math.hypot(x / (0.14 * e), z / ((z < 0 ? 0.137 : 0.156) * e)), frei = sanft((-0.108 - y) / 0.09); if (q > 1) { const k = mix(1 / q, 1, frei); x *= k; z *= k; } }
    a.setXYZ(i, x, y, z); }
  if (g.index) g.computeVertexNormals(); return g;
}
function kopfnetz(F) {
  const [np, nt] = [[48, 32], [28, 16], [20, 12]][STUFE], P = [], uv = [], I = []; for (let i = 0; i <= nt; i++) for (let j = 0; j <= np; j++) { P.push(...F(pkt(R * Math.cos(PI * i / nt), mix(-PI, PI, j / np)))); uv.push(klemm(0.5 + mix(-PI, PI, j / np) / PI, 0.002, 0.998), 1 - i / nt); } for (let i = 0; i < nt; i++) for (let j = 0; j < np; j++) { const a = i * (np + 1) + j; I.push(a, a + 1, a + np + 1, a + 1, a + np + 2, a + np + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(I); g.computeVertexNormals(); return g;
}
export function kopf(o, head, X, mat) {   // hängt den Kopf mit Gesicht an und liefert die übrigen Teile (Ohren, Nase, Haare, Bart, Brille) mit Farbe
  const f = o.fig, F = formen(f), haut = hautF(f), st = f.st / 100, w = weibl(f), L = [];
  if (STUFE) L.push([kopfnetz(F), haut], ...zuege(f, F)); else { const m = new THREE.Mesh(kopfnetz(F), gesicht(f, o.platz || 'ich')); m.castShadow = true; m.userData.kleid = true; head.add(m); }
  for (const s of [-1, 1]) L.push([kugel(s * (0.114 + 0.006 * Math.max(0, st)), -0.004, 0.008, 0.026, [0.5, 1, 0.72], 3), haut]);
  const art = o.helm || o.haube ? 'helm' : o.muetze ? 'muetze' : '', h = [...haare(f, F, { ...tiefe(o), art }), ...bart(f, F)]; if (art) for (const q of h) druecken(q[0], art); L.push(...h);
  const Q = (b, a, d, x, y, z, ry = 0) => new THREE.BoxGeometry(b, a, d).rotateY(ry).translate(x, y, z), ring = (r, d, x, y, z, k = 1, n = 20) => new THREE.TorusGeometry(r, d, 5, n).scale(1, k, 1).rotateY(Math.asin(klemm(-x / 0.2, -1, 1))).translate(x, y, z);
  if (f.brille) { const c = ['', '#17181b', '#17181b', '#b08d3c', '#121316', '#b9975a', '#5a1f33'][f.brille], z = -0.1235, y = AUGE[1];
    for (const s of [-1, 1]) { const x = s * 0.0425, dr = -s * 0.2;
      if (f.brille === 1) L.push([ring(0.0225, 0.0021, x, y, z + 0.004), c]); else if (f.brille === 2) L.push([Q(0.05, 0.0045, 0.004, x, y + 0.0165, z + 0.004, dr), c], [Q(0.05, 0.0035, 0.004, x, y - 0.0165, z + 0.004, dr), c], [Q(0.0042, 0.034, 0.004, x - 0.0235, y, z + 0.004 + (s < 0 ? 0.005 : -0.005), dr), c], [Q(0.0042, 0.034, 0.004, x + 0.0235, y, z + 0.004 + (s < 0 ? -0.005 : 0.005), dr), c]);
      else if (f.brille === 5) L.push([kugel(x + s * 0.002, y - 0.005, z + 0.005, 0.03, [0.98, 0.92, 0.17], 3), '#3a4336'], [Q(0.056, 0.0035, 0.004, x, y + 0.0215, z + 0.001, dr), c]); else if (f.brille === 6) L.push([ring(0.0225, 0.0028, x, y - 0.001, z + 0.004, 0.8), c], [stab([s * 0.05, y + 0.013, z + 0.004], [s * 0.071, y + 0.023, z + 0.013], 0.0038), c]); else if (f.brille === 3) L.push([ring(0.024, 0.0014, x, y - 0.002, z + 0.004, 0.86), c]); else L.push([kugel(x, y - 0.002, z + 0.005, 0.029, [1, 0.82, 0.18], 3), '#15181f']);
      const bx = 0.108 + 0.006 * Math.max(0, st); L.push([stab([s * 0.063, y + 0.011, -0.1125], [s * bx, y + 0.01, -0.052], 0.0022), c], [stab([s * bx, y + 0.01, -0.053], [s * (bx + 0.006), y + 0.008, 0.004], 0.0022), c]); }
    L.push([Q(0.04, 0.0042, 0.0042, 0, y + 0.006, z - 0.001), c]); }
  if (f.ohr) for (const s of [-1, 1]) { const x = s * (0.122 + 0.006 * Math.max(0, st)), y = -0.022, z = 0.004; if (f.ohr === 1) L.push([kugel(x, y, z, 0.0045), '#d8dde3']); else if (f.ohr === 2) L.push([new THREE.TorusGeometry(0.0125, 0.0018, 5, 16).rotateY(PI / 2).translate(x, y - 0.012, z), '#d9ae45']); else L.push([kugel(x, y - 0.002, z, 0.0062, [1, 1, 1], 2), '#f3efe6']); }
  return L.map(([q, c]) => X.colored(q, c));
}
export function muetzeHoch(l, netze) { for (const g of l) g.translate(0, 0.016, 0); for (const m of netze) m.position.y += 0.016; return l; }   // sitzt etwas höher als bei den Kollegen, damit der Schirm die Augen nicht verdeckt
const TIEFE = { jacke: 0.158, leder: 0.15, moto: 0.164 }, WESTE = { jacke: 0.195, leder: 0.18, moto: 0.188 };
const normiert = g => { g.scale(KOPF, KOPF, KOPF); return g.translate(0, 1.645 + 0.12 * (KOPF - 1), 0); };   // Kopfteil an seinen Platz auf einer Figur von 1,76 m
function tiefe(o) { const f = o.fig, h = KOPF * (f.cm / 176) ** -0.5, t = (o.weste ? WESTE[o.kleid] || 0.16 : TIEFE[o.kleid] || 0.126); return { zb: t * linie(profil(f).hinten, 1.36) / h, zv: t * linie(profil(f).vorn, 1.4) / h }; }

function zuege(f, F) {   // Brauen, Lidschatten, Lippenstift und Bartschatten als dünne Auflagen für alle, die kein eigenes Gesichtsbild haben
  const L = [], [ax, ay] = AUGE, haar = haarF(f), auf = (x, y, d) => F(pkt(y, Math.asin(klemm(x / Math.sqrt(R * R - y * y), -1, 1)), R + d)), netz = (P, I) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); return g; };
  const band = (a, b, d = 0.0013) => { const P = [], I = []; a.forEach((q, i) => { P.push(...auf(...q, d), ...auf(...b[i], d)); if (i) { const k = 2 * i; I.push(k - 2, k, k - 1, k, k + 1, k - 1); } }); return netz(P, I); }, fluegel = (s, x0, x1, y, h, n) => Array.from({ length: n + 1 }, (_, i) => { const t = s > 0 ? i / n : 1 - i / n; return [s * mix(x0, x1, t), y + h * Math.sin(PI * t)]; });   // stets von links nach rechts, damit die Außenseite vorn liegt
  const n = STUFE > 1 ? 4 : 8, D = [0.0046, 0.0068, 0.0056, 0.0105, 0.0072, 0.0092][f.brauen] / 2, B = f.brauen === 2 ? 0.0085 : 0.004;
  for (const s of [-1, 1]) { const m = fluegel(s, ax - 0.0165, ax + 0.0175, ay + 0.0285, B, n), e = i => D * (i === 0 || i === n ? 0.45 : 1); L.push([band(m.map(([x, y], i) => [x, y + e(i)]), m.map(([x, y], i) => [x, y - e(i)])), misch(haar, '#1a100a', 0.3)]);
    if (f.lid) L.push([band(fluegel(s, ax - 0.017, ax + 0.019, ay + 0.007, 0.0165, n), fluegel(s, ax - 0.017, ax + 0.019, ay + 0.004, 0.002, n), 0.0011), LID[f.lid][1]]); }
  if (f.lippen) { const o = [[-0.025, -0.0565], [-0.009, -0.0497], [0, -0.0518], [0.009, -0.0497], [0.025, -0.0565]], u = [[-0.0245, -0.0575], [-0.012, -0.0668], [0, -0.0694], [0.012, -0.0668], [0.0245, -0.0575]]; L.push([band(o, u), f.lippC || LIPPEN[f.lippen][1]]); }
  if (f.bart === 1) L.push([polster(F, -1.34, 1.34, a => bogig([[0, -0.036], [0.3, -0.038], [0.5, -0.05], [0.95, -0.02], [1.1, 0.01], [1.34, 0.012]], Math.abs(a)), () => -0.108, 0.0012, { rand: 0.004, n: 48 }), misch(hautF(f), bartF(f), 0.36)]);
  return L;
}
// ---------------------------------------------------------- Gesicht als Bild: vordere Kopfhälfte, 1024 x 1024 = 180° x 180°
const PLATZ = new Map(), AUGE = [0.041, -0.002];
function gesicht(f, platz) {
  let p = PLATZ.get(platz); if (!p) { const c = document.createElement('canvas'); c.width = c.height = 1024; const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; PLATZ.set(platz, p = { c, t, m: new THREE.MeshLambertMaterial({ map: t }), k: '' }); }
  const k = JSON.stringify([f.haut, f.auge, f.brauen, f.hf, f.bf, f.bart === 1, f.lid, f.strich, f.wimp, f.lippen, f.rouge, f.merk, f.g, f.lidform, f.glanz, f.mal]); if (p.k !== k) { p.k = k; malen(p.c.getContext('2d'), f); p.t.needsUpdate = true; } return p.m;
}
function malen(c, f, frei = false) {   // frei: ohne Hautgrund, für Köpfe, deren Hautfarbe aus dem Netz kommt
  const haut = hautF(f), P = (x, y) => { const q = Math.acos(klemm(y / R, -1, 1)), s = Math.sin(q) || 1; return [512 + Math.asin(klemm(x / (R * s), -1, 1)) * 1024 / PI, q * 1024 / PI]; }, M = 1024 / PI / R, w = weibl(f), dunkel = k => misch(haut, '#5a2414', k), haar = haarF(f);
  const weg = (l, zu = true) => { c.beginPath(); l.forEach((p, i) => { const q = P(...p); i ? c.lineTo(...q) : c.moveTo(...q); }); if (zu) c.closePath(); }, kurve = (a, b, n = 14) => Array.from({ length: n + 1 }, (_, i) => { const t = i / n; return [mix(a[0], b[0], t), mix(a[1], b[1], t), t]; });
  const punkt = (x, y, rx, ry, col, k = 1) => { const [a, b] = P(x, y); c.globalAlpha = k; c.fillStyle = col; c.beginPath(); c.ellipse(a, b, rx * M, ry * M, 0, 0, 7); c.fill(); c.globalAlpha = 1; }, strich = (l, col, d, k = 1) => { c.globalAlpha = k; c.strokeStyle = col; c.lineWidth = d * M; weg(l, false); c.stroke(); c.globalAlpha = 1; }, bogen = (x0, x1, y, h, s = 1) => kurve([s * x0, y], [s * x1, y]).map(([x, q, t]) => [x, q + h * Math.sin(PI * t)]);
  c.globalAlpha = 1; c.fillStyle = haut; if (!frei) c.fillRect(0, 0, 1024, 1024); c.lineCap = c.lineJoin = 'round'; const [ax, ay] = AUGE;
  if (f.bart === 1) { c.fillStyle = frei ? bartF(f) : misch(haut, bartF(f), 0.36); if (frei) c.globalAlpha = 0.34; weg([...Array.from({ length: 61 }, (_, i) => (i - 30) * 0.13 / 30).map(x => [x, bogig([[0, -0.036], [0.036, -0.038], [0.06, -0.052], [0.1, -0.022], [0.112, 0.012], [0.13, 0.012]], Math.abs(x))]), [0.13, -0.12], [-0.13, -0.12]]); c.fill(); c.globalAlpha = 1; }
  bemalen(c, f, { P, M, punkt, strich, weg, bogen, kurve });
  if (f.rouge === 3) for (const s of [-1, 1]) { strich([[s * 0.056, -0.04], [s * 0.094, -0.014]], dunkel(0.34), 0.013); punkt(s * 0.07, -0.022, 0.014, 0.0075, '#f3b9a8', 0.7); } else if (f.rouge) for (const s of [-1, 1]) punkt(s * 0.066, -0.032, 0.017, 0.012, '#e0566a', f.rouge === 1 ? 0.3 : 0.58);
  if (f.merk & 32) for (const s of [-1, 1]) strich(kurve([s * 0.034, -0.05], [s * 0.034, -0.063]).map(([x, y, t]) => [x + s * 0.0035 * Math.sin(PI * t), y]), dunkel(0.36), 0.003);
  if (f.merk & 1) for (const s of [-1, 1]) for (const [x, y] of [[0.05, -0.027], [0.062, -0.035], [0.073, -0.026]]) punkt(s * x, y, 0.0028, 0.0028, dunkel(0.42));
  for (const s of [-1, 1]) {
    if (f.lid) { const q = LID[f.lid][1], h = [0.0165, 0.0205, 0.0235][f.lidform], sichel = (a, b) => weg([...bogen(ax - 0.017, ax + 0.019, ay + 0.007, b, s), ...bogen(ax - 0.017, ax + 0.019, ay + 0.004, a, s).reverse()]); c.fillStyle = q; c.globalAlpha = f.lidform === 1 ? 0.5 : 0.92; sichel(0.002, h); c.fill(); if (f.lidform === 1) { c.globalAlpha = 0.9; sichel(0.002, 0.0135); c.fill(); } c.globalAlpha = 1; }
    if (f.strich || f.wimp) { const lid = Array.from({ length: 15 }, (_, i) => { const a = mix(0.12, 0.92, i / 14) * PI; return [s * (ax - Math.cos(a) * 0.0146), ay + Math.sin(a) * 0.0166]; }); strich(lid, '#1b1413', [0.0024, 0.0046, 0.006, 0.0056, 0.007, 0.005][f.strich]); if (f.strich === 3) strich(lid.map(([x, y]) => [x, y + 0.0015]), '#1b1413', 0.0082); if (f.strich === 4) strich([[s * (ax + 0.008), ay + 0.0145], lid[14], [s * (ax + 0.0285), ay + 0.0175]], '#1b1413', 0.0056); if (f.strich === 5) { strich([lid[14], [s * (ax + 0.025), ay + 0.013]], '#1b1413', 0.0044); strich(bogen(ax - 0.012, ax + 0.024, ay + 0.0165, 0.005, s), '#1b1413', 0.0026); } if (f.strich === 2) strich([lid[14], [s * (ax + 0.0225), ay + 0.0125]], '#1b1413', 0.005);
    if (f.wimp) for (const [a, l] of [...(f.wimp > 1 ? [[0.45, 0.0055]] : []), [0.6, 0.006], [0.75, 0.0075], [0.9, 0.0075]]) { const x = -Math.cos(a * PI), y = Math.sin(a * PI), k = f.wimp > 1 ? l * 1.55 : l; strich([[s * (ax + x * 0.0146), ay + y * 0.0166], [s * (ax + x * (0.0146 + k)), ay + y * 0.0166 + k * 0.75]], '#1b1413', f.wimp > 1 ? 0.0034 : 0.0028); } }
    { const D = [0.0046, 0.0068, 0.0056, 0.0105, 0.0072, 0.0092][f.brauen], B = f.brauen === 2 ? 0.0085 : 0.004; strich(bogen(ax - 0.0165, ax + 0.0175, ay + 0.0285, B, s), misch(haar, '#1a100a', f.hf > 11 ? 0.12 : 0.3), D); if (f.brauen === 4) strich([[s * (ax + 0.0085), ay + 0.0275], [s * (ax + 0.0115), ay + 0.0365]], haut, 0.0032); if (f.brauen === 5 && s > 0) strich([[-ax + 0.016, ay + 0.0285], [0, ay + 0.0265], [ax - 0.016, ay + 0.0285]], misch(haar, '#1a100a', 0.3), 0.0062); }
    if (f.merk & 2) for (const d of [0.005, -0.005]) strich([[s * (ax + 0.024), ay + d * 0.6], [s * (ax + 0.033), ay + d * 1.7]], dunkel(0.4), 0.0026);
  }
  if (f.lippen) { c.fillStyle = LIPPEN[f.lippen][1]; weg([[-0.024, -0.0565], [-0.009, -0.0505], [0, -0.0525], [0.009, -0.0505], [0.024, -0.0565], [0.012, -0.066], [0, -0.0685], [-0.012, -0.066]]); c.fill(); c.strokeStyle = LIPPEN[f.lippen][1]; c.lineWidth = 0.002 * M; c.stroke(); strich(bogen(-0.0215, 0.0215, -0.0565, -0.0035), misch(LIPPEN[f.lippen][1], '#1a0608', 0.5), 0.0022); if (f.glanz === 1) { strich([[-0.009, -0.0625], [-0.001, -0.0638]], '#ffffff', 0.0028, 0.75); punkt(0.006, -0.0545, 0.0022, 0.0014, '#ffffff', 0.7); } if (f.glanz === 2) strich([[-0.0245, -0.0565], [-0.009, -0.0497], [0, -0.052], [0.009, -0.0497], [0.0245, -0.0565], [0.012, -0.0668], [0, -0.0694], [-0.012, -0.0668], [-0.0245, -0.0565]], misch(LIPPEN[f.lippen][1], '#1a0608', 0.55), 0.0026); }
  if (f.merk & 4) punkt(0.036, -0.046, 0.0032, 0.0032, dunkel(0.75)); if (f.merk & 8) strich([[-0.068, -0.022], [-0.05, -0.05]], misch(haut, '#c9584e', 0.45), 0.0036);
}

function bemalen(c, f, { P, M, punkt, strich, weg, bogen }) {   // Gesichtsbemalung, unter Augen, Brauen und Mund
  const form = (x, y, n, r, r2, col, d = 0) => { c.fillStyle = col; weg(Array.from({ length: n * 2 }, (_, i) => { const a = i * PI / n + d + PI / 2, q = i % 2 ? r2 : r; return [x + Math.cos(a) * q, y + Math.sin(a) * q]; })); c.fill(); }, balken = (x, y, b, h, col) => { c.fillStyle = col; weg([[x - b / 2, y + h / 2], [x + b / 2, y + h / 2], [x + b / 2, y - h / 2], [x - b / 2, y - h / 2]]); c.fill(); };
  switch (MALEN[f.mal || 0]) {
    case 'Glitzer': for (const s of [-1, 1]) for (let i = 0; i < 16; i++) { const a = i * 2.4, q = 0.019 * Math.sqrt((i + 0.5) / 16); punkt(s * (0.066 + Math.cos(a) * q), -0.022 + Math.sin(a) * q * 0.75, 0.0019 + (i % 3) * 0.0006, 0.0019 + (i % 3) * 0.0006, ['#ffe27a', '#ffffff', '#ff9fd0', '#9fe0ff'][i % 4]); } break;
    case 'Sternchen': for (const s of [-1, 1]) { form(s * 0.064, -0.03, 5, 0.011, 0.0048, '#ffd23f'); form(s * 0.083, -0.014, 5, 0.0068, 0.003, '#ffffff'); form(s * 0.047, -0.044, 5, 0.0052, 0.0023, '#7fd0ff'); } break;
    case 'Herz': { const x = 0.065, y = -0.031, k = 0.0125; c.fillStyle = '#d81e3f'; weg(Array.from({ length: 40 }, (_, i) => { const t = i / 40 * 2 * PI; return [x + k * Math.sin(t) ** 3, y + k * (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) / 16]; })); c.fill(); break; }
    case 'Fanstreifen': for (const s of [-1, 1]) ['#1f4fa0', '#ffffff', '#1f4fa0'].forEach((q, i) => balken(s * 0.067, -0.021 - i * 0.0075, 0.034, 0.0077, q)); break;
    case 'Deutschland': for (const s of [-1, 1]) ['#17181a', '#d0202b', '#ffcf2e'].forEach((q, i) => balken(s * 0.067, -0.021 - i * 0.0075, 0.034, 0.0077, q)); break;
    case 'Tarnfarbe': for (const [x, y, a, b, q] of [[-0.05, 0.03, 0.05, 0.017, '#4a5a34'], [0.035, 0.045, 0.035, 0.014, '#2f3a26'], [0.075, 0.0, 0.026, 0.02, '#4a5a34'], [-0.085, -0.012, 0.024, 0.018, '#6b5a3a'], [-0.04, -0.05, 0.03, 0.013, '#2f3a26'], [0.045, -0.045, 0.034, 0.013, '#6b5a3a'], [0.0, -0.09, 0.035, 0.014, '#4a5a34'], [0, 0.012, 0.018, 0.012, '#6b5a3a'], [-0.075, 0.055, 0.026, 0.012, '#6b5a3a']]) punkt(x, y, a, b, q, 0.88); break;
    case 'Katze': punkt(0, -0.027, 0.017, 0.012, '#1b1413'); strich([[0, -0.036], [0, -0.0505]], '#1b1413', 0.003); for (const s of [-1, 1]) for (const [a, b] of [[-0.03, -0.022], [-0.037, -0.037], [-0.044, -0.052]]) strich([[s * 0.044, a], [s * 0.09, b]], '#1b1413', 0.0028); break;
    case 'Schmetterling': for (const s of [-1, 1]) { punkt(s * 0.062, 0.02, 0.036, 0.024, '#2f7fd0'); punkt(s * 0.058, -0.021, 0.026, 0.017, '#7a4fc0'); punkt(s * 0.066, 0.023, 0.022, 0.013, '#7fd0ff'); for (const [x, y] of [[0.088, 0.034], [0.092, 0.014], [0.076, -0.027]]) punkt(s * x, y, 0.0034, 0.0034, '#ffffff'); } punkt(0, 0.012, 0.005, 0.026, '#1b1413'); for (const s of [-1, 1]) strich([[0, 0.035], [s * 0.012, 0.052]], '#1b1413', 0.0026); break;
  }
}

// ---------------------------------------------------------- Körper: Breite und Tiefe je Höhe, linear zwischen den Stützhöhen
const HOCH = [0.9, 0.965, 1.04, 1.12, 1.22, 1.32, 1.4, 1.47, 1.512, 1.545];
function profil(f) {
  const w = weibl(f), st = f.st / 100, d = Math.max(0, st), s = Math.max(0, -st), m = f.mu / 100;
  const B = [[0.05, 0.2, 0.08, 0], [0.045, 0.24, 0.1, 0], [-0.04, 0.32, 0.13, -0.01], [-0.12, 0.34, 0.14, -0.02], [-0.1, 0.28, 0.12, 0.03], [-0.06, 0.2, 0.1, 0.1], [-0.07, 0.15, 0.09, 0.13], [-0.1, 0.11, 0.08, 0.13], [-0.1, 0.1, 0.08, 0.11], [-0.05, 0.12, 0.08, 0.12]];
  const V = [[0.04, 0.24, 0.06, 0], [0.02, 0.42, 0.08, 0], [-0.02, 0.66, 0.1, 0], [-0.05, 0.74, 0.12, 0], [0.04, 0.6, 0.12, 0.04], [0.3, 0.36, 0.1, 0.14], [0.24, 0.24, 0.08, 0.16], [0.02, 0.12, 0.05, 0.06], [-0.03, 0.06, 0.04, 0.04], [-0.05, 0.1, 0.05, 0.08]];
  const H = [[0.14, 0.24, 0.08, 0], [0.12, 0.24, 0.1, 0], [0.02, 0.22, 0.12, 0], [-0.06, 0.22, 0.12, 0], [-0.05, 0.22, 0.1, 0.05], [-0.04, 0.2, 0.08, 0.1], [-0.04, 0.18, 0.08, 0.1], [-0.04, 0.12, 0.05, 0.06], [-0.04, 0.08, 0.04, 0.04], [-0.05, 0.1, 0.05, 0.08]];
  const p = T => T.map((q, i) => [HOCH[i], 1 + q[0] * w + q[1] * d - q[2] * s + q[3] * m]); return { breite: p(B), vorn: p(V), hinten: p(H), arm: 1 - 0.1 * w + 0.34 * d - 0.16 * s + 0.22 * m, bein: 1 + 0.02 * w + 0.3 * d - 0.15 * s + 0.1 * m };
}
const GETEILT = new Map();
function verformen(m, stufen, fn) {   // Dreiecke an den Stützstellen (je Achse) teilen, dann jede Ecke verschieben: übereinanderliegende Teile bleiben übereinander
  m.updateMatrix(); const alt = m.geometry.applyMatrix4(m.matrix); m.position.set(0, 0, 0); m.rotation.set(0, 0, 0); m.scale.set(1, 1, 1); const g = alt.index ? alt.toNonIndexed() : alt, N = Object.keys(g.attributes).filter(k => k !== 'normal'), G = N.map(k => g.attributes[k].itemSize), ip = N.indexOf('position'), op = G.slice(0, ip).reduce((a, b) => a + b, 0);
  let H = 17, H2 = 5; for (const l of [...N.map(k => g.attributes[k].array), ...stufen]) for (const x of l) { const v = Math.round(x * 1e5); H = Math.imul(H ^ v, 16777619); H2 = Math.imul(H2, 31) + v | 0; } const key = `${H},${H2},${g.attributes.position.count}`;   // Zerlegung merken: sie hängt nur an der Kleidung, nicht an der Statur
  let T = GETEILT.get(key); if (!T) { T = []; for (let i = 0; i < g.attributes.position.count; i++) { const e = []; N.forEach((k, j) => { for (let q = 0; q < G[j]; q++) e.push(g.attributes[k].array[i * G[j] + q]); }); T.push(e); }
  stufen.forEach((l, achse) => { for (const h of l) { const U = [], oy = op + achse; for (let i = 0; i < T.length; i += 3) { const t = [T[i], T[i + 1], T[i + 2]], s = t.map(e => e[oy] - h), o = s.filter(q => q > 1e-6).length, u = s.filter(q => q < -1e-6).length; if (!o || !u) { U.push(...t); continue; }
      const P = []; for (let k = 0; k < 3; k++) { const a = t[k], b = t[(k + 1) % 3], sa = s[k], sb = s[(k + 1) % 3]; P.push([a, sa]); if (sa > 1e-6 && sb < -1e-6 || sa < -1e-6 && sb > 1e-6) { const q = sa / (sa - sb); P.push([a.map((x, j) => x + (b[j] - x) * q), 0]); } }
      for (const seite of [1, -1]) { const l = P.filter(q => q[1] * seite > -1e-6).map(q => q[0]); for (let k = 2; k < l.length; k++) U.push(l[0], l[k - 1], l[k]); } } T = U; } }); if (GETEILT.size > 120) GETEILT.clear(); GETEILT.set(key, T); }
  const r = new THREE.BufferGeometry(); let o = 0; N.forEach((k, j) => { const a = new Float32Array(T.length * G[j]); T.forEach((e, i) => { for (let q = 0; q < G[j]; q++) a[i * G[j] + q] = e[o + q]; if (k === 'position') { const v = fn(a[i * 3], a[i * 3 + 1], a[i * 3 + 2]); a.set(v, i * 3); } }); r.setAttribute(k, new THREE.BufferAttribute(a, G[j])); o += G[j]; });
  const A = new Float32Array(T.length * 3); T.forEach((e, i) => A.set(e.slice(op, op + 3), i * 3)); normalen(r, A, fn); m.geometry = r; alt.dispose();
}
const NP = new THREE.Vector3(), NA = new THREE.Vector3(), NB = new THREE.Vector3(), NC = new THREE.Vector3(), NM = new THREE.Vector3();
function normalen(g, A, fn) {   // Normalen aus der Verformung selbst, damit runde Teile ruhig schattiert sind; an sanften Knicken gemittelt, echte Kanten bleiben scharf
  const n = A.length / 3, N = new Float32Array(A.length), Q = g.attributes.position.array, K = new Map(), l = new Array(n), dif = v => { const E = Math.abs(v.y) > 0.9 ? 0.014 : 3e-4, d = (v, s) => fn(NP.x + v.x * E * s, NP.y + v.y * E * s, NP.z + v.z * E * s); const a = d(v, 1), b = d(v, -1); return v.set(a[0] - b[0], a[1] - b[1], a[2] - b[2]); };
  for (let i = 0; i < n; i += 3) { NM.set(0, 0, 0); for (let k = 0; k < 3; k++) NM.add(NP.fromArray(A, (i + k) * 3)); NM.divideScalar(3); NA.fromArray(A, i * 3 + 3).sub(NP.fromArray(A, i * 3)); NB.fromArray(A, i * 3 + 6).sub(NP); const nx = NC.crossVectors(NA, NB).normalize().clone(), ta = Math.abs(nx.y) < 0.9 ? new THREE.Vector3(0, 1, 0).cross(nx).normalize() : new THREE.Vector3(1, 0, 0).cross(nx).normalize(), tb = nx.clone().cross(ta);
    for (let k = 0; k < 3; k++) { const o = (i + k) * 3; NP.fromArray(A, o); NP.x = mix(NP.x, NM.x, 0.15); NP.z = mix(NP.z, NM.z, 0.15); NP.y = mix(NP.y, NM.y, 0.03); NC.crossVectors(dif(NA.copy(ta)), dif(NB.copy(tb))).normalize().toArray(N, o); const s = (Math.round(Q[o] * 5e3) + 16384) * 1073741824 + (Math.round(Q[o + 1] * 5e3) + 16384) * 32768 + Math.round(Q[o + 2] * 5e3) + 16384; let q = K.get(s); if (!q) K.set(s, q = []); q.push(o); l[i + k] = q; } }
  const M = new Float32Array(N.length); for (let i = 0; i < n; i++) { const o = i * 3; let x = 0, y = 0, z = 0; for (const q of l[i]) if (N[o] * N[q] + N[o + 1] * N[q + 1] + N[o + 2] * N[q + 2] > 0.64) { x += N[q]; y += N[q + 1]; z += N[q + 2]; } const e = Math.hypot(x, y, z) || 1; M[o] = x / e; M[o + 1] = y / e; M[o + 2] = z / e; }
  g.setAttribute('normal', new THREE.BufferAttribute(M, 3));
}
const rund = (x, z, a, b, n) => { const u = Math.abs(x) / a, v = Math.abs(z) / b, m = Math.max(u, v); return m < 1e-6 ? 1 : m / (u ** n + v ** n) ** (1 / n); };   // Kasten zu gerundetem Querschnitt; Schichten bleiben in ihrer Reihenfolge
const beide = (l, k) => l.flatMap(q => q ? [-q * k, q * k] : [0]);
export function koerper(g, o) {   // fertige Figur mit Ellbogen und Knien (WR.figur) auf Größe und Statur bringen und abrunden
  const f = o.fig, p = profil(f), u = g.userData, bl = p.breite, ka = p.arm, kb = p.bein, mu = f.mu / 100;
  const RX = beide([[0, 0.2, 0.4, 0.6, 0.78, 0.93], [0, 0.55, 0.87], [0, 0.5, 0.86]][STUFE], 0.21), RZ = beide([[0, 0.6, 0.88], [0.62], [0.5]][STUFE], 0.12), RY = [[...HOCH, 1.27, 1.36, 1.38, 1.42, 1.44, 1.455, 1.485, 1.5], [1.0, 1.12, 1.22, 1.34, 1.42, 1.46, 1.49], [1.04, 1.18, 1.32, 1.42, 1.48]][STUFE], RG = [[0, 0.5, 0.86], [0.6], [0.45]][STUFE], teilen = T => T.filter((_, i) => STUFE < 1 || (STUFE < 2 ? i % 2 || T.length < 8 : i % 4 === 1));
  for (const m of g.children) if (m.isMesh) verformen(m, [RX, RY, RZ], (x, y, z) => {
    const s = y > 1.44 && Math.abs(x) < 0.0505 && Math.abs(z) < 0.0505 ? rund(x, z, 0.05, 0.05, 2) : mix(rund(x, z, 0.21, 0.12, 3.2), 1, sanft((y - 1.465) / 0.015) * (1 - sanft((Math.abs(x) - 0.1) / 0.05))), ax = Math.min(1.15, Math.abs(x) / 0.21), sch = sanft((y - 1.3) / 0.19);
    return [x * s * linie(bl, y) * (1 - 0.07 * sch), y - 0.045 * sch * ax ** 2.2, z * s * linie(z < 0 ? p.vorn : p.hinten, y) * (1 - 0.24 * sanft((y - 1.38) / 0.12) * sanft(ax / 0.6))]; });
  const A = [[-0.647, mix(1, ka, 0.3) * 0.5], [-0.636, mix(1, ka, 0.3) * 0.8], [-0.615, mix(1, ka, 0.3) * 1.02], [-0.58, mix(1, ka, 0.3) * 1.08], [-0.555, mix(1, ka, 0.4)], [-0.5, mix(1, ka, 0.55) * 0.94], [-0.38, mix(1, ka, 0.95) + 0.03 * mu], [-0.29, mix(1, ka, 0.8)], [-0.16, ka + 0.08 * mu], [-0.07, ka + 0.05 * mu], [-0.045, ka * 0.94], [-0.022, ka * 0.82], [-0.004, ka * 0.64], [0.012, ka * 0.36]];
  const B = [[-0.86, mix(1, kb, 0.25)], [-0.78, mix(1, kb, 0.4) * 0.9], [-0.58, mix(1, kb, 0.8) * 0.96], [-0.43, mix(1, kb, 0.75) * 0.98], [-0.2, kb * 1.03], [0.02, kb]];
  const glied = (gr, T, ab, a, b, n, schuh) => { for (const m of gr.children) if (m.isMesh && m !== u.pad) verformen(m, [beide(RG, a), [...teilen(T).map(q => q[0] - ab), ...(schuh ? [-0.8 - ab, -0.818 - ab] : [])], [...beide(RG, b), ...(schuh ? [-0.11, -0.15, -0.17] : [])]], (x, y, z) => {
    const Y = y + ab, k = linie(T, Y); const s = rund(x, z, a, b, n), w = schuh ? sanft((-0.8 - Y) / 0.018) : 0; if (!w) return [x * s * k, y, z * s * k]; const c = z + 0.05, q = rund(x, c, 0.075, 0.135, 2.8); return [x * mix(s, q, w) * k, y - 0.022 * w * sanft((-z - 0.05) / 0.14) * sanft((Y + 0.9) / 0.06), mix(z * s * k, c * q * mix(1, k, 0.4) - 0.05, w)]; }); };
  u.arms.forEach((a, i) => { glied(a, A, 0, 0.063, 0.068, 2.5); if (u.ellb) glied(u.ellb[i], A, -0.29, 0.063, 0.068, 2.5); a.position.x = (i ? 1 : -1) * (0.247 + 0.195 * (linie(bl, 1.46) - 1) + 0.06 * (ka - 1)); });
  u.legs.forEach((b, i) => { glied(b, B, 0, 0.075, 0.08, 2.7, true); if (u.knie) glied(u.knie[i], B, -0.43, 0.075, 0.08, 2.7, true); b.position.x = (i ? 1 : -1) * Math.max(0.1 * linie(bl, 0.93), 0.078 * kb); });
  const h = f.cm / 176; g.scale.setScalar(h); u.head.scale.setScalar(KOPF * h ** -0.5); u.head.position.y = 1.645 + 0.12 * (KOPF - 1); u.hoch = h; if (o.sc) { const [a, b, c] = o.sc; g.scale.set(a * h, b * h, c * h); u.head.scale.y *= a / b; }   // sc: Special Kollegen besonders klein oder groß, der Kopf bleibt rund
  u.handX = Math.max(0.3, 0.21 * Math.max(...bl.slice(0, 5).map(q => q[1])) + 0.09 + 0.05 * (ka - 1)); return g;
}

// ---------------------------------------------------------- Editor
const el = (n, k, t) => { const e = document.createElement(n); if (k) e.className = k; if (t !== undefined) e.textContent = t; return e; };
const SEITEN = [
  ['Körper', 0, [['wahl', 'g', 'Geschlecht', ['Mann', 'Frau', 'Divers']], ['regler', 'cm', 'Größe', v => `${(v / 100).toFixed(2).replace('.', ',')} m`], ['regler', 'st', 'Statur', v => v < -60 ? 'sehr schlank' : v < -20 ? 'schlank' : v <= 20 ? 'normal' : v <= 60 ? 'kräftig' : 'sehr kräftig'], ['regler', 'mu', 'Muskeln', v => v < 25 ? 'wenig' : v < 60 ? 'trainiert' : 'sehr trainiert'], ['farbe', 'haut', 'Hautton', HAUT.map((c, i) => [`Hautton ${i + 1}`, c])]]],
  ['Gesicht', 1, [['wahl', 'form', 'Gesichtsform', ['Oval', 'Rund', 'Kantig', 'Schmal']], ['wahl', 'brauen', 'Augenbrauen', ['Dünn', 'Normal', 'Geschwungen', 'Buschig', 'Mit Kerbe', 'Durchgehend']], ['viele', 'merk', 'Merkmale', MERK]]],
  ['Haare', 1, [['farbe', 'hf', 'Haarfarbe', HAARF], ['bilder', 'hs', 'Frisur', FRISUR]]],
  ['Bart', 1, [['farbe', 'bf', 'Bartfarbe', [['Wie die Haare', ''], ...HAARF]], ['bilder', 'bart', 'Bart', BART]]],
  ['Schminke', 1, [['farbe', 'lippen', 'Lippenstift', LIPPEN], ['wahl', 'glanz', 'Lippen', ['Matt', 'Glänzend', 'Konturiert']], ['farbe', 'lid', 'Lidschatten', LID], ['wahl', 'lidform', 'Form des Lidschattens', ['Klassisch', 'Smokey', 'Bis zur Braue']], ['wahl', 'strich', 'Lidstrich', ['Ohne', 'Dezent', 'Katzenauge', 'Kajal', 'Lange Flügel', 'Grafisch']], ['wahl', 'wimp', 'Wimpern', ['Natur', 'Getuscht', 'Lang']], ['wahl', 'rouge', 'Rouge', ['Ohne', 'Dezent', 'Kräftig', 'Konturiert']], ['bilder', 'mal', 'Gesichtsbemalung', MALEN]]],
  ['Brille', 1, [['wahl', 'brille', 'Brille', ['Ohne', 'Rund', 'Eckig', 'Goldrand', 'Sonnenbrille', 'Pilotenbrille', 'Katzenaugen']], ['wahl', 'ohr', 'Ohrringe', ['Ohne', 'Stecker', 'Creolen', 'Perlen']]]]
];
export const FIGUR = {
  offen: false, f: { ...VORGABE }, X: null,
  init(X) {   // X: { WR, makeFigure, mat, tracht(), farben, wechsel() } aus game.js
    this.X = X; this.laden(); document.head.append(el('style', '', STIL)); for (const id of ['sfigur', 'gfigur']) document.getElementById(id).onclick = () => this.oeffnen();
  },
  laden() { let g = null; try { g = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) { } this.f = pruefen(g); },
  sichern() { try { localStorage.setItem(KEY, JSON.stringify(this.f)); } catch (e) { } },
  o(f = this.f, platz = 'ich') { return { skin: hautF(f), hair: haarF(f), hs: 'short', fig: f, platz }; },   // Angaben für WR.figur und makeFigure
  fahrer() { return { ...this.o({ ...this.f, cm: klemm(this.f.cm, 166, 190) }), haube: true }; },   // auf dem Motorrad: immer mit Helm; nur so groß, dass Hände und Füße an Lenker und Rasten reichen
  get auge() { return 1.66 * this.f.cm / 176; },   // Augenhöhe im Wachraum
  code() { return { fig: FELDER.map(([k]) => this.f[k]) }; },
  aus(a) { const q = Array.isArray(a) ? a.find(q => q && Array.isArray(q.fig)) : null; return q && q.fig; },
  dazu(l) { if (!Array.isArray(l)) return; this.f = pruefen(Object.fromEntries(FELDER.map(([k], i) => [k, l[i]]))); this.sichern(); this.X.wechsel(); },
  // ---------------------------------------------------------- Vorschau
  buehne() {
    const S = this.S = new THREE.Scene(), licht = s => { s.add(new THREE.HemisphereLight('#f2f6ff', '#8d877d', 2.1)); const d = new THREE.DirectionalLight('#fff4e4', 1.9); d.position.set(-2, 3.4, -4); s.add(d); const e = new THREE.DirectionalLight('#9fc0ff', 0.8); e.position.set(3, 2, 3); s.add(e); }; licht(S); licht(this.T = new THREE.Scene());
    const b = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.68, 0.06, 48), new THREE.MeshLambertMaterial({ color: '#24508f' })), r = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.012, 8, 64).rotateX(PI / 2), new THREE.MeshBasicMaterial({ color: '#ffd23f' })); b.position.y = -0.031; r.position.y = -0.002; S.add(b, r); this.cam = new THREE.PerspectiveCamera(24, 1, 0.05, 30); this.tcam = new THREE.PerspectiveCamera(20, 1, 0.05, 10); this.tcam.position.set(-0.36, 0.02, -1.1); this.tcam.lookAt(0, -0.035, 0);
  },
  bauen() {   // Figur der Vorschau neu bauen; Regler setzen nur alt, gebaut wird höchstens einmal je Bild
    this.alt = false;
    const { X } = this, t = X.tracht(), o = { ...X.farben, officer: true, cap: false, ...t, ...this.o(this.e, 'probe') }; if (!this.kopfb) { o.muetze = false; o.helm = false; } this.leeren(this.ich); const g = this.ich = X.WR.figur.call({ X: X.WR.X, G: { makeFigure: X.makeFigure }, mat: X.mat, raum: this.S }, o);
    X.WR.beine(g, ''); for (const i of [0, 1]) X.WR.arm(g, i, new THREE.Vector3((i ? 1 : -1) * g.userData.handX, 0.93, -0.06), 9); this.neu = true;
  },
  leeren(g) { if (!g) return; g.removeFromParent(); g.traverse(m => m.geometry && m.geometry.dispose()); },
  bilder() {   // kleine Vorschaubilder für Frisuren und Bärte, eins je Bild, damit nichts stockt
    const q = this.warte && this.warte.shift(); if (!q) return; const [k, i, c] = q, f = { ...this.e, [k]: i, brille: 0 }, X = this.X.WR.X, g = new THREE.Group(), o = { fig: f, platz: 'klein', kleid: 'hemd' }; if (k === 'hs') f.bart = f.mal = 0;
    const l = kopf(o, g, X, this.X.mat); l.push(X.colored(new THREE.CylinderGeometry(0.052, 0.06, 0.12, 12).translate(0, -0.15, 0.012), hautF(f))); g.add(new THREE.Mesh(X.merge(l), this.X.mat)); this.T.add(g); const r = this.r, n = c.width, pr = r.getPixelRatio(), hinten = k === 'hs' && [10, 11, 12, 23, 28, 32, 33, 35, 36, 38].includes(i); g.rotation.y = hinten ? 1.75 : 0;
    r.setViewport(0, 0, n / pr, n / pr); r.setScissor(0, 0, n / pr, n / pr); r.setScissorTest(true); r.setClearColor('#2c4168', 1); r.render(this.T, this.tcam); c.getContext('2d').drawImage(r.domElement, 0, r.domElement.height - n, n, n, 0, 0, n, n); r.setScissorTest(false); r.setClearColor('#000', 0); r.setViewport(0, 0, this.w, this.h); this.leeren(g); this.neu = true;
  },
  schritt() {
    if (!this.offen) return; this.raf = requestAnimationFrame(() => this.schritt()); const r = this.r; if (!r || !this.ich) return; if (this.alt) this.bauen(); const b = this.halt.clientWidth, a = this.halt.clientHeight; if (!b || !a) return;
    if (b !== this.w || a !== this.h) { this.w = b; this.h = a; r.setSize(b, a, false); this.cam.aspect = b / a; this.neu = true; } this.bilder();
    const nah = SEITEN[this.seite][1], ziel = this.zoom, s = this.ich.scale.y, d = nah - this.k; if (Math.abs(d) > 0.002) { this.k += d * 0.16; this.neu = true; } else this.k = nah; if (!this.neu) return; this.neu = false;
    const kq = sanft(this.k), y = mix(0.98 * Math.max(1, s * 0.98), 1.6 * s, kq), hoch = mix(2.35, 0.62, kq) / ziel, breit = mix(1.35, 0.5, kq) / ziel, w = Math.max(hoch, breit / this.cam.aspect), e = w / 2 / Math.tan(this.cam.fov * PI / 360); this.cam.position.set(0, y + mix(0.25, 0.02, kq), -e); this.cam.lookAt(0, y, 0); this.cam.updateProjectionMatrix(); this.ich.rotation.y = this.dreh; r.render(this.S, this.cam);
  },
  // ---------------------------------------------------------- Bedienung
  setze(k, v) { const e = this.e; if (e[k] === v) return; if (k === 'g') for (const q in TYP[0]) if (e[q] === TYP[e.g][q]) e[q] = TYP[v][q]; e[k] = v; this.alt = true; if (!this.r) this.bauen(); },
  wuerfeln() {
    const z = n => Math.floor(Math.random() * n), w = (...l) => l[z(l.length)], g = z(9) ? z(2) : 2, f = { ...VORGABE, g, cm: TYP[g].cm + z(25) - 12, st: Math.round((Math.random() + Math.random() - 0.9) * 90), mu: z(80), haut: z(HAUT.length), form: z(4), brauen: g === 1 ? w(0, 1, 2) : w(1, 1, 3), hs: g === 1 ? w(4, 6, 7, 10, 11, 12, 13, 14, 15, 16, 17, 18, 24, 29, 30, 31, 32, 33, 34, 36, 37, 38, 39) : g ? z(FRISUR.length) : w(0, 1, 2, 2, 3, 3, 4, 5, 6, 7, 8, 9, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 35, 36, 37), hf: z(9) ? z(14) : 14 + z(4), wimp: g === 1 ? 1 : 0 };
    if (g !== 1 && z(3)) f.bart = z(BART.length); if (g && z(3)) Object.assign(f, { lid: z(LID.length), lidform: z(3), strich: z(6), wimp: z(3), lippen: z(LIPPEN.length), glanz: z(3), rouge: z(4) }); if (!z(3)) f.merk = 1 << z(MERK.length); if (!z(4)) f.brille = 1 + z(6); if (g && !z(2)) f.ohr = 1 + z(3); this.e = pruefen(f); this.bauen(); this.malen();
  },
  oeffnen() {
    if (this.offen) return; this.offen = true; this.seit = performance.now(); this.vorher = document.activeElement; this.e = { ...this.f }; this.seite = this.seite || 0; this.k = SEITEN[this.seite][1]; this.dreh = -0.35; this.zoom = 1; this.kopfb = false; this.w = this.h = 0;
    if (!this.ui) this.aufbau(); this.ui.style.display = 'flex'; addEventListener('keydown', this.taste, true); if (!this.S) this.buehne();
    try { const c = el('canvas'); this.halt.prepend(c); this.r = new THREE.WebGLRenderer({ canvas: c, antialias: true, alpha: true }); this.r.setPixelRatio(Math.min(2, devicePixelRatio || 1)); this.halt.classList.remove('ohne'); } catch (e) { this.r = null; this.halt.classList.add('ohne'); }   // ohne zweite 3D-Fläche geht die Auswahl trotzdem
    const t = this.X.tracht(); this.kb.hidden = !(t.muetze || t.helm); this.kb.setAttribute('aria-pressed', false); this.kb.textContent = t.helm ? 'Helm aufsetzen' : 'Mütze aufsetzen'; this.bauen(); this.malen(); this.schritt(); this.fertig.focus({ preventScroll: true });
  },
  schliessen(speichern) {
    if (!this.offen) return; this.offen = false; cancelAnimationFrame(this.raf); removeEventListener('keydown', this.taste, true); this.ui.style.display = 'none'; this.warte = null; this.leeren(this.ich); this.ich = null; if (this.r) { const c = this.r.domElement; this.r.dispose(); this.r.forceContextLoss(); c.remove(); this.r = null; }
    if (speichern) { this.f = { ...this.e }; this.sichern(); this.X.wechsel(); } const v = this.vorher; if (document.activeElement) document.activeElement.blur(); if (v && v !== document.body && v.isConnected && v.offsetParent) v.focus({ preventScroll: true });
  },
  aufbau() {
    const u = this.ui = el('div'), h = this.halt = el('div', 'fbild'), p = el('div', 'fpan'), kn = (t, k, fn) => { const b = el('button', k, t); b.type = 'button'; b.onclick = fn; return b; }; u.id = 'fmenu'; u.setAttribute('role', 'dialog'); u.setAttribute('aria-modal', 'true'); u.setAttribute('aria-label', 'Deine Figur');
    this.kb = kn('', 'fkopfb', () => { this.kopfb = !this.kopfb; this.kb.setAttribute('aria-pressed', this.kopfb); this.bauen(); }); h.append(el('p', 'fohne', 'Die Vorschau geht auf diesem Gerät nicht. Deine Auswahl gilt trotzdem.'), el('p', 'fhin', 'Ziehen zum Drehen'), this.kb);
    const tabs = this.tabs = el('div', 'ftabs'); tabs.setAttribute('role', 'tablist'); SEITEN.forEach(([n], i) => { const b = kn(n, '', () => { this.seite = i; this.malen(); }); b.setAttribute('role', 'tab'); tabs.append(b); }); this.liste = el('div', 'fliste');
    const f = el('div', 'ffuss'); this.fertig = kn('Fertig', 'fok', () => this.schliessen(true)); f.append(kn('Zufall', '', () => this.wuerfeln()), kn('Abbrechen', '', () => this.schliessen(false)), this.fertig); p.append(el('h2', '', 'Deine Figur'), tabs, this.liste, f); u.append(h, p); document.body.append(u);
    for (const a of ['pointerdown', 'pointermove', 'pointerup', 'wheel']) u.addEventListener(a, e => e.stopPropagation()); u.addEventListener('click', e => { if (performance.now() - this.seit < 450) { e.stopPropagation(); e.preventDefault(); } }, true);   // Handy: der Fingertipp, der den Editor öffnet, soll darin nichts auslösen
    h.addEventListener('pointerdown', e => { if (e.target.closest('button')) return; this.zieh = [e.pointerId, e.clientX]; try { h.setPointerCapture(e.pointerId); } catch (x) { } }); h.addEventListener('pointermove', e => { const z = this.zieh; if (!z || z[0] !== e.pointerId) return; this.dreh += (e.clientX - z[1]) * 0.011; z[1] = e.clientX; this.neu = true; }); for (const a of ['pointerup', 'pointercancel', 'lostpointercapture']) h.addEventListener(a, () => { this.zieh = null; }); h.addEventListener('wheel', e => { e.preventDefault(); this.zoom = klemm(this.zoom * Math.exp(-e.deltaY * 0.001), 0.8, 2.2); this.neu = true; }, { passive: false });
    this.taste = e => { e.stopImmediatePropagation(); if (e.code === 'Escape' && !e.repeat) { e.preventDefault(); this.schliessen(false); } if (e.code === 'Tab') { const l = [...u.querySelectorAll('button,input')].filter(q => q.offsetParent), i = l.indexOf(document.activeElement); e.preventDefault(); l[(i < 0 ? 0 : i + (e.shiftKey ? -1 : 1) + l.length) % l.length].focus(); } };
  },
  malen() {
    [...this.tabs.children].forEach((b, i) => b.setAttribute('aria-selected', i === this.seite)); const L = this.liste, e = this.e; L.textContent = ''; L.scrollTop = 0; this.warte = [];
    for (const [art, k, name, w] of SEITEN[this.seite][2]) {
      const d = el('div', 'fteil'), t = el('div', 'fname', name), wert = el('span'); t.append(wert); d.append(t); L.append(d); d.setAttribute('role', 'group'); d.setAttribute('aria-label', name);
      if (art === 'regler') { const [, , a, b] = FELDER.find(q => q[0] === k), i = el('input'); i.type = 'range'; i.min = a; i.max = b; i.step = k === 'cm' ? 1 : 5; i.value = e[k]; i.setAttribute('aria-label', name); const z = () => { wert.textContent = w(e[k]); i.setAttribute('aria-valuetext', w(e[k])); }; i.oninput = () => { this.setze(k, +i.value); z(); }; z(); d.append(i); continue; }
      const r = el('div', 'f' + art), B = w.map((q, i) => { const b = el('button'); b.type = 'button'; r.append(b); if (q === 'Augenringe') b.hidden = true;   // seit es keine Augen mehr gibt
        if (art === 'farbe') { b.title = q[0]; b.setAttribute('aria-label', q[0]); if (q[1]) b.style.background = q[1]; else { b.className = 'leer'; b.textContent = k === 'bf' ? 'Haar' : 'Ohne'; } } else if (art === 'bilder') { const c = el('canvas'); c.width = c.height = 144; c.setAttribute('aria-hidden', 'true'); b.append(c, el('span', '', q)); if (this.r) this.warte.push([k, i, c]); } else b.textContent = q;
        b.onclick = () => { this.setze(k, art === 'viele' ? e[k] ^ 1 << i : i); zeig(); if (k === 'hf' || k === 'bf') { this.warte = [...L.querySelectorAll('.fbilder button')].map((x, n) => [this.seite === 2 ? 'hs' : 'bart', n, x.firstChild]); } }; return b; });
      const zeig = () => { B.forEach((b, i) => b.setAttribute('aria-pressed', art === 'viele' ? !!(e[k] >> i & 1) : e[k] === i)); if (art === 'farbe') wert.textContent = k === 'haut' ? '' : w[e[k]][0]; else if (art === 'bilder') wert.textContent = w[e[k]]; }; zeig(); d.append(r);
    }
  }
};
// Umkleideraum südlich vom Wachraum, Tür rechts neben den Spinden (umkleide.py). Der Spiegel zeigt den Raum aus der gespiegelten Blickrichtung, nur wenn man ihn sehen kann
const AUSR_X = 3.35, AUSR_Z = 9.5;   // Platz des Ausrüsters, wie ORTE[8] in wachraum.js
const TUER = [8.72, 9.82], SCHNITT = new THREE.Frustum(), SCHM = new THREE.Matrix4(), KASTEN = new THREE.Box3();
export const UMKLEIDE = {
  innen: (x, y, z) => (x > 1.75 && x < 9.85 && z > 7.35 && z < 11.25) || (x > TUER[0] + 0.14 && x < TUER[1] - 0.14 && z > 6.8 && z < 7.4 && y < 2.3),
  zone: (x, z) => x > 10.1 ? 2 : z > 7.1 ? 1 : 0,   // Wachraum, Umkleide, Schießanlage: Ansprechen nur im selben Raum
  bauen(W, B, { Z, bild, schild, wand, H }) {
    wand(1.4, 1.6, 7.2, 11.6); wand(1.6, 10, 11.4, 11.6); wand(10, 10.2, 7.2, 11.6); B(8.8, 0.1, 4.4, 5.8, H, 9.4, '#e4e4e0', { decke: 1 });
    const boden = tafelBoden(), m = new THREE.Mesh(new THREE.PlaneGeometry(8.4, 4.4), new THREE.MeshLambertMaterial({ map: boden })); m.rotation.x = -PI / 2; m.position.set(5.8, 0, 9.2); m.receiveShadow = true; W.raum.add(m);
    for (const x of TUER) B(0.07, 2.45, 0.26, x, 0, 7.1, '#4a5560'); B(TUER[1] - TUER[0] + 0.07, 0.07, 0.26, (TUER[0] + TUER[1]) / 2, 2.42, 7.1, '#4a5560'); B(1.1, 0.012, 0.24, 9.27, 0, 7.1, '#6d747c');
    bild(schild('Umkleide', '#24508f', '#fff'), 1.1, 0.27, 9.27, 2.72, 6.98, PI); bild(schild('Ausrüster', '#ffd23f', '#111'), 1.1, 0.27, 9.27, 3.01, 6.98, PI);
    for (const [x, z] of [[2.9, 9.3], [5.7, 9.3], [8.4, 9.3]]) { B(1.5, 0.03, 0.6, x, H - 0.03, z, '#ffffff', { hell: 1 }); B(1.6, 0.02, 0.7, x, H - 0.02, z, '#a9adb0', { decke: 1 }); }
    // Spinde an der Nordwand, Bank davor
    for (let i = 0; i < 7; i++) { const x = 4.96 + i * 0.52; B(0.5, 1.9, 0.48, x, 0.06, 7.46, i % 2 ? '#7f93aa' : '#8b9fb6'); B(0.3, 0.02, 0.01, x, 1.65, 7.705, '#4d5a68'); B(0.3, 0.02, 0.01, x, 1.58, 7.705, '#4d5a68'); B(0.03, 0.12, 0.02, x + 0.17, 0.98, 7.71, '#33404d'); } W.fest.push([4.7, 8.34, 7.2, 7.72, 0, 2]);
    B(1.9, 0.06, 0.42, 6.2, 0.42, 9.3, '#b98d5a'); for (const x of [5.45, 6.95]) B(0.06, 0.42, 0.34, x, 0, 9.3, '#5a636d'); W.fest.push([5.25, 7.15, 9.09, 9.51, 0, 0.5]); B(0.36, 0.09, 0.26, 5.7, 0.48, 9.3, '#262b4e', { ry: 0.15 }); B(0.34, 0.05, 0.25, 5.7, 0.57, 9.3, '#a9c6e8', { ry: 0.15 }); B(0.44, 0.2, 0.34, 6.6, 0.48, 9.3, '#1b1c20', { ry: -0.2 }); B(0.3, 0.05, 0.05, 6.6, 0.68, 9.3, '#33383f', { ry: -0.2 });
    // Ausrüster (Nutzer 29.12.): Tresen quer im Westen des Raums, er steht dahinter und blickt zur Tür; dahinter Schild, Kleiderstange und Regal
    const V = (w, h, d, x, y, z, c) => B(d, h, w, AUSR_X + 6.02 - z, y, AUSR_Z + x - 4.4, c), tx = AUSR_X + 0.62, tz = AUSR_Z - 0.5;   // V: Maße wie am alten Platz, um 90 Grad gedreht
    B(0.55, 1.02, 2.2, tx, 0, tz, '#24508f', { hart: 1 }); B(0.7, 0.05, 2.36, tx, 1.02, tz, '#d8c7a6'); bild(schild('Ausrüstung', '#24508f', '#fff'), 1.7, 0.42, tx + 0.28, 0.58, tz, PI / 2, false); bild(schild('Ausrüster', '#ffd23f', '#111'), 1.9, 0.47, 1.62, 2.6, AUSR_Z - 0.3, PI / 2);
    for (const [i, c] of ['#262b4e', '#2b3157', '#a9c6e8', '#262b4e'].entries()) V(0.34 - i * 0.012, 0.045, 0.27, 4.62, 1.07 + i * 0.045, 5.42, c); V(0.1, 0.012, 0.012, 4.55, 1.23, 5.28, '#e8ecf0');
    { const mx = AUSR_X + 0.6, mz = AUSR_Z - 1.2; Z(0.137, 0.133, 0.05, mx, 1.07, mz, '#18223f', 20); Z(0.176, 0.138, 0.06, mx, 1.12, mz, '#f1f2f0', 20); Z(0.156, 0.176, 0.016, mx, 1.18, mz, '#fafaf8', 20); V(0.17, 0.012, 0.1, 3.2, 1.075, 5.26, '#0c0d11'); V(0.05, 0.05, 0.012, 3.2, 1.125, 5.262, '#cfd5dc'); V(0.02, 0.028, 0.004, 3.21, 1.136, 5.2535, '#1f8a3e'); V(0.02, 0.028, 0.004, 3.19, 1.136, 5.2535, '#d0202b'); }
    for (const z of [7.95, 9.45]) { B(0.04, 1.75, 0.04, 2.05, 0, z, '#9aa0a6'); B(0.5, 0.03, 0.05, 2.05, 0, z, '#777d84'); } B(0.03, 0.03, 1.54, 2.05, 1.75, 8.7, '#9aa0a6'); W.fest.push([1.8, 2.3, 7.9, 9.5, 0, 1.8]);
    ['#a9c6e8', '#a9c6e8', '#262b4e', '#24305a', '#24305a', '#1b1c20'].forEach((c, i) => { const z = 8.16 + i * 0.215, d = i > 2 ? 0.13 : 0.08, l = i > 2 ? 0.72 : 0.64; B(0.4, l, d, 2.05, 1.62 - l, z, c); B(0.03, 0.13, 0.012, 2.05, 1.62, z, '#c9ced3'); for (const s of [-1, 1]) B(0.1, i > 2 ? 0.6 : 0.24, d * 0.8, 2.05 + s * 0.235, 1.58 - (i > 2 ? 0.6 : 0.24), z, c); if (i === 3 || i === 4) B(0.41, 0.02, d + 0.006, 2.05, 1.38, z, '#e8ecf0'); });
    for (const y of [0.12, 0.62, 1.12, 1.62]) B(0.34, 0.04, 1.22, 1.79, y, 10.5, '#8b929a'); for (const z of [9.87, 11.13]) B(0.36, 1.75, 0.04, 1.79, 0, z, '#6d747c'); W.fest.push([1.6, 1.98, 9.85, 11.15, 0, 1.75]);
    for (let r = 0; r < 3; r++) for (let i = 0; i < 3; i++) { const z = 10.1 + i * 0.4; if (r < 2) B(0.28, 0.26 + (i + r) % 2 * 0.08, 0.34, 1.8, 0.16 + r * 0.5, z, ['#b98d5a', '#c79c69', '#a87f50'][(i + r) % 3]); else Z(0.12, 0.14, 0.2, 1.8, 1.16, z, ['#f1f2f0', '#1b1c20', '#f1f2f0'][i], 18); }
    // Regal mit Schuhen und Mützen an der Ostwand
    for (const y of [0.12, 0.62, 1.12, 1.62]) B(0.34, 0.04, 1.7, 9.8, y, 9.3, '#c9ab7c'); for (const z of [8.45, 10.15]) B(0.34, 1.7, 0.04, 9.8, 0, z, '#b4966a'); W.fest.push([9.6, 10, 8.4, 10.2, 0, 1.7]);
    for (let i = 0; i < 5; i++) for (const s of [-1, 1]) for (const y of [0.16, 0.66]) { const z = 8.68 + i * 0.31, c = ['#15171b', '#4a3524', '#e8e8e4', '#15171b', '#7a2f2f'][(i + (y > 0.5 ? 2 : 0)) % 5]; B(0.25, 0.07, 0.09, 9.79, y, z + s * 0.055, c); B(0.11, 0.1, 0.09, 9.86, y + 0.07, z + s * 0.055, c); }
    for (const [i, z] of [8.75, 9.3, 9.85].entries()) { Z(0.133, 0.13, 0.05, 9.79, 1.16, z, '#18223f', 20); Z(0.172, 0.135, 0.06, 9.79, 1.21, z, i === 1 ? '#262b4e' : '#f1f2f0', 20); } for (const [i, c] of ['#e9f0f5', '#9fc6e6', '#e9f0f5'].entries()) B(0.27, 0.06, 0.4, 9.8, 1.66 + i * 0.06, 8.8, c); B(0.26, 0.26, 0.34, 9.8, 1.66, 9.75, '#b98d5a');
    // Pflanze, Teppich, Lichtleisten am Spiegel
    Z(0.2, 0.15, 0.4, 6.35, 0, 11.05, '#8a5a3c'); W.fest.push([6.1, 6.6, 10.8, 11.3, 0, 1.5]); for (let i = 0; i < 9; i++) B(0.09, 0.85, 0.02, 6.35 + Math.sin(i * 2.4) * 0.16, 0.38, 11.05 + Math.cos(i * 2.4) * 0.16, i % 2 ? '#3f7d43' : '#4f9350', { ry: i * 2.4, rx: 0.32 });
    B(2.0, 0.014, 1.2, SPIEGEL.x, 0, 10.35, '#27466f'); B(1.8, 0.017, 1.0, SPIEGEL.x, 0, 10.35, '#2f568a'); SPIEGEL.bauen(W, B); for (const s of [-1, 1]) B(0.07, 1.9, 0.05, SPIEGEL.x + s * (SPIEGEL.b / 2 + 0.12), 0.22, 11.36, '#fff8ea', { hell: 1 });
  }
};
function tafelBoden() {   // Dielen
  const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'); ['#b08d63', '#a98459', '#b79569', '#a37f55'].forEach((q, i) => { g.fillStyle = q; g.fillRect(i * 64, 0, 64, 256); g.fillStyle = 'rgba(70,45,20,.4)'; g.fillRect(i * 64, 0, 2, 256); g.fillRect(i * 64, (i * 97) % 256, 64, 2); }); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(10.5, 3); return t;
}
export const SPIEGEL = { name: 'Spiegel', text: 'Aussehen ändern', x: 8.1, z: 11.4, b: 2.1, y0: 0.12, y1: 2.2,
  vor(W) { return W.x > 6.8 && W.z > 9 && W.x < 9.6 && Math.cos(W.h - PI) > 0.45; },
  bauen(W, B) {
    const z = this.z; B(this.b + 0.1, this.y1 - this.y0 + 0.1, 0.03, this.x, this.y0 - 0.05, z - 0.015, '#3a4654'); this.t = new THREE.WebGLRenderTarget(660, 654, { samples: 4, type: THREE.HalfFloatType }); const g = new THREE.PlaneGeometry(this.b, this.y1 - this.y0), uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setX(i, 1 - uv.getX(i));
    const m = this.m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ map: this.t.texture, color: '#e4ecf2' })); m.position.set(this.x, (this.y0 + this.y1) / 2, z - 0.035); m.rotation.y = PI; W.raum.add(m); this.c = new THREE.PerspectiveCamera(); this.c.matrixAutoUpdate = false; this.leer = true;
    KASTEN.min.set(this.x - this.b / 2, this.y0, z - 0.04); KASTEN.max.set(this.x + this.b / 2, this.y1, z);
  },
  sichtbar(cam) {   // im Blickfeld, und vom Wachraum aus nur durch die Tür
    const p = cam.position; if (p.z > this.z - 0.09 || p.x > 10) return false; if (p.z < 7) { const k = (this.z - p.z) / (7.1 - p.z), l = p.x + (TUER[0] - p.x) * k, r = p.x + (TUER[1] - p.x) * k; if (r < this.x - this.b / 2 || l > this.x + this.b / 2) return false; }
    return SCHNITT.setFromProjectionMatrix(SCHM.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse)).intersectsBox(KASTEN);
  },
  zeichnen(W, r, cam) {   // vor dem eigentlichen Bild
    const p = cam.position, e = this.z - 0.035, d = e - p.z; if (!this.sichtbar(cam) && !this.leer) return; this.leer = false; const q = Math.max(0.3, d), c = this.c, x = p.x;
    c.matrix.makeTranslation(x, p.y, e + q); c.matrixWorld.copy(c.matrix); c.matrixWorldInverse.copy(c.matrix).invert(); const k = (q + 0.01) / q, n = q + 0.01; c.near = n; c.far = 30; c.projectionMatrix.makePerspective((this.x - this.b / 2 - x) * k, (this.x + this.b / 2 - x) * k, (this.y1 - p.y) * k, (this.y0 - p.y) * k, n, 30, r.coordinateSystem); c.projectionMatrixInverse.copy(c.projectionMatrix).invert(); c.matrixWorldAutoUpdate = false;
    const da = W.ich.visible, alt = r.getRenderTarget(); W.ich.visible = true; this.m.visible = false; r.setRenderTarget(this.t); r.clear(); r.render(W.raum, c); r.setRenderTarget(alt); this.m.visible = true; W.ich.visible = da;
  }
};
const STIL = `#fmenu{position:fixed;inset:0;display:none;z-index:8;background:radial-gradient(circle at 30% 40%,#3a5483 0,#17243d 55%,#0b1220 100%);padding:env(safe-area-inset-top) env(safe-area-inset-right) env(safe-area-inset-bottom) env(safe-area-inset-left);color:#fff}
#fmenu .fbild{position:relative;flex:1 1 0;min-width:0;min-height:0;overflow:hidden;touch-action:none;cursor:grab}#fmenu .fbild:active{cursor:grabbing}#fmenu .fbild canvas{position:absolute;inset:0;width:100%;height:100%;display:block}
#fmenu .fhin{position:absolute;left:0;right:0;bottom:12px;margin:0;text-align:center;font-size:14px;color:#c6d2e6;pointer-events:none}#fmenu .fkopfb{position:absolute;left:14px;top:14px;padding:0 14px}#fmenu .fkopfb[hidden]{display:none}
#fmenu .fohne{display:none;position:absolute;inset:auto 20px 50%;text-align:center}#fmenu .ohne .fohne{display:block}#fmenu .ohne .fhin{display:none}
#fmenu .fpan{flex:0 0 min(460px,52vw);min-width:0;min-height:0;box-sizing:border-box;display:flex;flex-direction:column;background:#0f1a2e;border-left:1px solid #2a3c5e;padding:18px 20px}
#fmenu h2{font:700 32px/1 "Barlow Condensed",sans-serif;margin:0 0 12px}#fmenu .ftabs{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin-bottom:8px}#fmenu .ftabs button{padding:0 4px}#fmenu .ftabs button[aria-selected=true]{background:var(--acc);color:#111;border-color:var(--acc)}
#fmenu .fliste{flex:1;min-height:0;overflow:auto;touch-action:pan-y;padding:2px 6px 8px 2px}#fmenu .fteil{padding:10px 0;border-top:1px solid #22324f}#fmenu .fteil:first-child{border-top:0}
#fmenu .fname{display:flex;justify-content:space-between;gap:10px;font:600 18px "Barlow Condensed",sans-serif;color:#a9bad8;margin-bottom:7px}#fmenu .fname span{color:#fff}#fmenu .fteil input{width:100%;height:36px;margin:0;accent-color:var(--acc);touch-action:pan-y;box-sizing:border-box}
#fmenu .fwahl,#fmenu .fviele{display:flex;flex-wrap:wrap;gap:6px}#fmenu .fwahl button,#fmenu .fviele button{flex:1 1 auto;padding:0 12px}
#fmenu .ffarbe{display:grid;grid-template-columns:repeat(auto-fill,minmax(44px,1fr));gap:7px}#fmenu .ffarbe button{height:44px;min-width:0;padding:0;border:2px solid #0b1220;box-shadow:0 0 0 1px #3a5583;font-size:14px}#fmenu .ffarbe button[aria-pressed=true]{box-shadow:0 0 0 3px var(--acc)}
#fmenu .fbilder{display:grid;grid-template-columns:repeat(auto-fill,minmax(94px,1fr));gap:7px}#fmenu .fbilder button{padding:4px 2px 6px;min-width:0;line-height:1.1;font-size:15px;border-width:2px}#fmenu .fbilder button[aria-pressed=true]{border-color:var(--acc)}#fmenu .fbilder canvas{display:block;width:72px;height:72px;margin:0 auto 4px;border-radius:5px;background:#2c4168}
#fmenu .ffuss{display:flex;gap:8px;padding-top:10px;border-top:1px solid #2a3c5e}#fmenu .ffuss button{flex:1;padding:0 8px}#fmenu .ffuss .fok{flex:1.4;background:var(--acc);color:#111;border:0}
@media (max-height:480px){#fmenu .fpan{padding:8px 12px;flex-basis:min(440px,56vw)}#fmenu h2{display:none}#fmenu .ftabs{gap:4px;margin-bottom:4px}#fmenu .ftabs button{min-height:40px;font-size:16px}#fmenu .fteil{padding:7px 0}#fmenu .ffuss{padding-top:6px}#fmenu .ffuss button{min-height:42px}#fmenu .fhin{bottom:6px;font-size:12px}}
@media (orientation:portrait) and (max-width:700px){#fmenu{flex-direction:column}#fmenu .fbild{flex:0 0 40%}#fmenu .fpan{flex:1 1 0;border-left:0;border-top:1px solid #2a3c5e;padding:12px 14px}}`;
