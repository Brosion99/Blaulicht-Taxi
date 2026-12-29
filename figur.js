// Eigene Spielfigur (Nutzer 29.12.2026): Geschlecht, Größe, Statur, Gesicht, Haare, Bart, Schminke und Brille selbst einstellen.
// Gilt für die Figur im Wachraum, auf dem Motorrad und für die Hände am Schießstand. Kollegen und Passanten bleiben, wie sie sind.
// Kleidung kommt weiter vom Ausrüster: koerper() verformt die fertige Figur samt Uniform nach Höhe, deshalb passt jedes Kleidungsstück auf jede Statur.
// Haare und Bärte sind Schalen um den Kopf (Dicke je Richtung, außerhalb der Haargrenze unter der Haut). Unter Mütze und Helm werden sie angedrückt.
import * as THREE from 'three';
const PI = Math.PI, R = 0.12, KEY = 'sm_figur', klemm = (x, a, b) => Math.max(a, Math.min(b, x)), mix = (a, b, k) => a + (b - a) * k, sanft = x => { x = klemm(x, 0, 1); return x * x * (3 - 2 * x); };
const misch = (a, b, k) => '#' + new THREE.Color(a).lerp(new THREE.Color(b), k).getHexString();
const heller = (c, k) => { const q = new THREE.Color(c); q.setRGB(Math.min(1, q.r * k), Math.min(1, q.g * k), Math.min(1, q.b * k)); return '#' + q.getHexString(); };
const linie = (p, x) => { if (x <= p[0][0]) return p[0][1]; for (let i = 1; i < p.length; i++) if (x <= p[i][0]) return mix(p[i - 1][1], p[i][1], (x - p[i - 1][0]) / (p[i][0] - p[i - 1][0])); return p[p.length - 1][1]; };

// ---------------------------------------------------------- Auswahl. Die Nummern stecken im Spielstand und im Spielstand-Code: Neues nur hinten anfügen
export const HAUT = ['#fbe3d3', '#f5d6bd', '#f1c9a5', '#e8bd97', '#e0ac85', '#cf9a6e', '#b57f55', '#96643f', '#74492d', '#54331f'];
const HAARF = [['Dunkelbraun', '#4a3423'], ['Schwarz', '#17130f'], ['Schwarzbraun', '#2b1d14'], ['Braun', '#6b472b'], ['Kastanie', '#6e3320'], ['Hellbraun', '#8f6a42'], ['Dunkelblond', '#a98a58'], ['Blond', '#d3b06a'], ['Platinblond', '#ecdcb4'], ['Kupfer', '#b4552a'], ['Rot', '#8c2318'], ['Graumeliert', '#6f6c69'], ['Silbergrau', '#aeb0b2'], ['Weiß', '#ececea'], ['Blau', '#2f5fc4'], ['Grün', '#2f8a4c'], ['Pink', '#d8559a'], ['Lila', '#7a45b0']];
const AUGEN = [['Braun', '#6a4426'], ['Dunkelbraun', '#3a2417'], ['Blau', '#3f78b8'], ['Hellblau', '#7fb2d9'], ['Grün', '#4f8a54'], ['Grau', '#76828c'], ['Bernstein', '#a8742a']];
const LID = [['Ohne', ''], ['Natur', '#a5765c'], ['Rosé', '#cf7f93'], ['Gold', '#c99a3e'], ['Bronze', '#8a5530'], ['Rauchgrau', '#3d3b40'], ['Blau', '#3d6fb5'], ['Grün', '#3c8a68'], ['Lila', '#7d4fa0'], ['Türkis', '#36a3a8']];
const LIPPEN = [['Ohne', ''], ['Nude', '#b9776a'], ['Rosé', '#d0718a'], ['Koralle', '#e0604f'], ['Rot', '#c1172b'], ['Weinrot', '#701526'], ['Pink', '#d92f86'], ['Pflaume', '#64284f'], ['Schwarz', '#1d181b']];
const FRISUR = ['Glatze', 'Stoppeln', 'Kurz', 'Seitenscheitel', 'Undercut', 'Igel', 'Kurze Locken', 'Afro', 'Halbglatze', 'Irokese', 'Dutt', 'Pferdeschwanz', 'Zopf', 'Zwei Zöpfe', 'Bob', 'Bob mit Pony', 'Lang glatt', 'Lang mit Pony', 'Lange Locken'];
const BART = ['Kein Bart', 'Dreitagebart', 'Schnurrbart', 'Walrossbart', 'Zwirbelbart', 'Kinnbart', 'Henriquatre', 'Koteletten', 'Kinnriemen', 'Vollbart', 'Langer Vollbart'];
const MERK = ['Sommersprossen', 'Lachfalten', 'Muttermal', 'Narbe', 'Augenringe'];
// Reihenfolge der Felder = Reihenfolge im Spielstand-Code; [Name, Vorgabe, kleinster, größter Wert]
const FELDER = [['g', 0, 0, 2], ['cm', 180, 150, 205], ['st', 0, -100, 100], ['mu', 20, 0, 100], ['haut', 2, 0, HAUT.length - 1], ['form', 0, 0, 3], ['nase', 1, 0, 2], ['auge', 0, 0, AUGEN.length - 1], ['brauen', 1, 0, 3], ['hs', 2, 0, FRISUR.length - 1], ['hf', 0, 0, HAARF.length - 1],
  ['bart', 0, 0, BART.length - 1], ['bf', 0, 0, HAARF.length], ['lid', 0, 0, LID.length - 1], ['strich', 0, 0, 2], ['wimp', 0, 0, 1], ['lippen', 0, 0, LIPPEN.length - 1], ['rouge', 0, 0, 2], ['merk', 0, 0, (1 << MERK.length) - 1], ['brille', 0, 0, 4], ['ohr', 0, 0, 3]];
const VORGABE = Object.fromEntries(FELDER.map(([k, v]) => [k, v])), pruefen = f => Object.fromEntries(FELDER.map(([k, v, a, b]) => [k, f && Number.isFinite(f[k]) ? klemm(Math.round(f[k]), a, b) : v]));
const TYP = [{ cm: 180, hs: 2, wimp: 0, brauen: 1, bart: 0 }, { cm: 168, hs: 11, wimp: 1, brauen: 2, bart: 0 }, { cm: 174, hs: 4, wimp: 0, brauen: 1, bart: 0 }];   // Vorgaben je Geschlecht; beim Umschalten wandert nur mit, was noch auf der Vorgabe steht
const weibl = f => [0, 1, 0.5][f.g], haarF = f => HAARF[f.hf][1], bartF = f => f.bf ? HAARF[f.bf - 1][1] : haarF(f);

// ---------------------------------------------------------- Kopf: Mitte 0, Gesicht nach -z, Radius 0,12. phi = Winkel von vorn (+ = +x), y = Höhe
const pkt = (y, phi, r = R) => { const c = klemm(y / R, -1, 1), s = Math.sqrt(1 - c * c); return [s * Math.sin(phi) * r, c * r, -s * Math.cos(phi) * r]; };
function formen(f) {   // Gesichtsform: unterhalb der Augen schmaler, Kinn etwas länger; oben bleibt es rund, damit Mütze und Helm sitzen
  const w = weibl(f), st = f.st / 100, [a, c, b] = [[0.2, 0.13, 0], [0.07, 0.03, 0.03], [0.09, 0.1, 0.02], [0.24, 0.17, -0.06]][f.form], eng = a + 0.05 * w - 0.12 * Math.max(0, st) + 0.05 * Math.max(0, -st), breit = b + 0.06 * Math.max(0, st), eck = f.form === 2 ? 0.1 : 0;
  return p => {
    const t = klemm(-p[1] / R, 0, 1.6), u = Math.min(1, t), q = 1 + breit * sanft((0.02 - p[1]) / 0.05) - eng * u ** 1.6 + eck * u * (1 - u) * 2; p[0] *= q * 0.93; if (p[2] < 0) p[2] *= 1 - 0.05 * u; p[1] *= 1 + c * u * (p[2] < 0 ? 1 : 0.4); return p; };
}
function schale(dicke, F, [p0, p1, np] = [-PI, PI, 88], [y0, y1, nt] = [R, -R, 56], nach) {   // dicke(y, phi, x) in Metern; negativ = unter der Haut, dort entfällt die Fläche
  const P = [], D = [], I = [], a0 = Math.acos(klemm(y0 / R, -1, 1)), a1 = Math.acos(klemm(y1 / R, -1, 1));
  for (let i = 0; i <= nt; i++) for (let j = 0; j <= np; j++) { const y = R * Math.cos(mix(a0, a1, i / nt)), phi = mix(p0, p1, j / np), q = pkt(y, phi), d = Math.max(-0.012, dicke(y, phi, q[0])), r = pkt(y, phi, R + d); F(r); if (nach) nach(r, d); P.push(...r); D.push(d); }
  for (let i = 0; i < nt; i++) for (let j = 0; j < np; j++) { const a = i * (np + 1) + j, b = a + 1, c = a + np + 1, d = c + 1; if (Math.max(D[a], D[b], D[c], D[d]) <= 0) continue; I.push(a, b, c, b, d, c); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); return g;
}
const kugel = (x, y, z, r, k = [1, 1, 1], fein = 1) => new THREE.IcosahedronGeometry(r, fein).scale(...k).translate(x, y, z);
const stab = (a, b, r) => { const p = new THREE.Vector3(...a), q = new THREE.Vector3(...b), d = q.clone().sub(p); return new THREE.CylinderGeometry(r, r, d.length(), 6).applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize())).translate(...p.add(q).multiplyScalar(0.5)); };
function strang(P, dick, n = 8) {   // Schlauch durch die Punkte, dick(t) = Radius
  const k = new THREE.CatmullRomCurve3(P.map(p => new THREE.Vector3(...p))), N = 14, g = new THREE.TubeGeometry(k, N, 1, n), a = g.attributes.position, m = new THREE.Vector3();
  for (let i = 0; i <= N; i++) { k.getPointAt(i / N, m); const r = dick(i / N); for (let j = 0; j <= n; j++) { const q = i * (n + 1) + j; a.setXYZ(q, m.x + (a.getX(q) - m.x) * r, m.y + (a.getY(q) - m.y) * r, m.z + (a.getZ(q) - m.z) * r); } }
  g.computeVertexNormals(); return g;
}
function vorhang(phi0, y0, y1, ro, dick = 0.02, n = 22, m = 7) {   // offene Haare rund um den Kopf, vorn frei bis phi0; ro(v, phi) = Außenradius
  const g = new THREE.BufferGeometry(), P = [], I = [], id = (s, i, j) => s * (m + 1) * (n + 1) + i * (n + 1) + j;
  for (const s of [0, 1]) for (let i = 0; i <= m; i++) for (let j = 0; j <= n; j++) { const v = i / m, phi = mix(phi0, 2 * PI - phi0, j / n), k = Math.min(1, (Math.min(j, n - j) + 0.35) / 3), r = (0.108 + (ro(v, phi) - 0.108) * sanft(v * 3.2 + 0.25) * (0.55 + 0.45 * k)) - s * dick * (0.3 + 0.7 * k); P.push(Math.sin(phi) * r, mix(y0, y1, v), -Math.cos(phi) * r); }
  const q = (a, b, c, d) => I.push(a, b, c, b, d, c); for (let i = 0; i < m; i++) for (let j = 0; j < n; j++) { q(id(0, i, j), id(0, i, j + 1), id(0, i + 1, j), id(0, i + 1, j + 1)); q(id(1, i, j + 1), id(1, i, j), id(1, i + 1, j + 1), id(1, i + 1, j)); }
  for (let j = 0; j < n; j++) q(id(0, m, j), id(0, m, j + 1), id(1, m, j), id(1, m, j + 1)); for (let i = 0; i < m; i++) { q(id(1, i, 0), id(0, i, 0), id(1, i + 1, 0), id(0, i + 1, 0)); q(id(0, i, n), id(1, i, n), id(0, i + 1, n), id(1, i + 1, n)); }
  g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); return g;
}
function flaeche(breite, y0, y1, z0, z1, dick = 0.034, n = 8, m = 10) {   // Haare über den Rücken
  const g = new THREE.BoxGeometry(1, 1, 1, n, m, 1), a = g.attributes.position; for (let i = 0; i < a.count; i++) { const u = a.getX(i) * 2, v = 0.5 - a.getY(i), s = a.getZ(i); a.setXYZ(i, u * breite(v), mix(y0, y1, v) + 0.045 * u * u * v, mix(z0, z1, sanft(v * 2.4)) + s * dick * (1 - 0.5 * v * v) * (1 - 0.6 * u * u) * sanft(v * 6 + 0.15) - u * u * mix(0.046, 0.012, sanft(v * 2))); }
  g.computeVertexNormals(); return g;
}
const GRENZE = [[0, 0.07], [0.5, 0.073], [0.9, 0.06], [1.15, 0.03], [1.32, -0.006], [1.48, 0.004], [1.72, 0.012], [1.95, -0.035], [2.3, -0.072], [PI, -0.08]];   // Haaransatz: Höhe je Winkel (Stirn, Schläfe, Ohr, Nacken)
const ansatz = (y, phi, tiefer = 0) => { const a = Math.abs(phi); return y - linie(GRENZE, a) + (tiefer && a < 1 ? tiefer * (1 - sanft((a - 0.55) / 0.4)) : 0); };
const zufall = n => { let q = n * 7919 + 13; return () => (q = (q * 9301 + 49297) % 233280) / 233280; };

function haare(f, F, o) {   // Liste [Geometrie, Farbe]; o.zb / o.zv = Tiefe von Rücken und Brust (Kopfkoordinaten), damit Zöpfe vor der Kleidung liegen
  const c = haarF(f), hell = heller(c, 1.35), dunkel = misch(c, '#000000', 0.18), stop = misch(HAUT[f.haut], c, 0.62), L = [], kappe = (T, col = c, tief = 0, steil = 0.6) => L.push([schale((y, p, x) => Math.min(typeof T === 'function' ? T(y, p, x) : T, ansatz(y, p, tief) * steil), F), col]);
  const oben = y => sanft((y - 0.03) / 0.08), gummi = (x, y, z, r = 0.017, rx = PI / 2) => L.push([new THREE.TorusGeometry(r, 0.007, 6, 12).rotateX(rx).translate(x, y, z), '#1c1f27']);
  const locken = (n, r, rand, sitz) => { const z = zufall(n); for (let i = 0; i < n; i++) { const y = R * (1 - 2 * (i + 0.5) / n), p = ((i * 2.39996) % (2 * PI)) - PI; if (ansatz(y, p) < rand) continue; const q = F(pkt(y, p, R + sitz)); L.push([kugel(...q, r * (0.85 + z() * 0.4)), z() < 0.35 ? hell : c]); } };
  const pony = () => L.push([schale((y, p) => Math.min(0.013, (y - 0.032 - 0.004 * Math.cos(p * 9)) * 0.8, (0.95 - Math.abs(p)) * 0.06), F, [-1.05, 1.05, 48], [0.112, 0.02, 24]), c]);
  switch (FRISUR[f.hs]) {
    case 'Glatze': break;
    case 'Stoppeln': kappe(0.0022, stop); break;
    case 'Kurz': kappe(y => 0.007 + 0.006 * oben(y)); break;
    case 'Seitenscheitel': kappe((y, p, x) => { const s = oben(y), g = Math.abs(x + 0.048) < 0.007 && y > 0.05 ? -0.007 : 0; return 0.007 + s * (x > -0.048 ? 0.015 * (1 - sanft((x - 0.02) / 0.12) * 0.55) : 0.004) + g; }, c, 0.004); break;
    case 'Undercut': kappe(0.0022, stop); L.push([schale((y, p, x) => Math.min(0.022 + 0.012 * sanft((-pkt(y, p)[2] - 0.02) / 0.07), (0.076 - Math.abs(x)) * 0.9, ansatz(y, p) * 1.1, (y - 0.045) * 0.9), F, undefined, [R, 0.02, 40]), c]); break;
    case 'Igel': { kappe(0.007); const z = zufall(5); for (let i = 0; i < 150; i++) { const y = R * (1 - 2 * (i + 0.5) / 150), p = ((i * 2.39996) % (2 * PI)) - PI; if (y < 0.028 || ansatz(y, p) < 0.008) continue; const q = F(pkt(y, p, R + 0.012)), n = new THREE.Vector3(...q).normalize(); n.y += 0.5; n.normalize(); L.push([new THREE.ConeGeometry(0.0115, 0.034 + z() * 0.01, 5).applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), n)).translate(...q), z() < 0.3 ? hell : c]); } break; }
    case 'Kurze Locken': kappe(0.011); locken(190, 0.0165, 0.008, 0.012); break;
    case 'Afro': kappe(y => 0.05 + 0.012 * oben(y), c, 0.004, 2.2); locken(320, 0.017, 0.03, 0.05); break;
    case 'Halbglatze': L.push([schale((y, p) => Math.min(0.008, ansatz(y, p) * 0.7, (0.05 - y) * 0.6, (Math.abs(p) - 1.05) * 0.06), F), c]); break;
    case 'Irokese': kappe(0.0018, stop); L.push([schale((y, p, x) => Math.min(0.055 + 0.006 * Math.sin(Math.atan2(y, pkt(y, p)[2]) * 22), (0.017 - Math.abs(x)) * 5, ansatz(y, p) * 1.6), F, [-PI, PI, 120], [R, -0.08, 40]), c]); break;
    case 'Dutt': kappe(0.006); L.push([kugel(0, 0.055, 0.142, 0.045, [1.1, 0.95, 0.9], 2), c]); gummi(0, 0.047, 0.118, 0.03, 0.25); break;
    case 'Pferdeschwanz': kappe(0.006); L.push([strang(o.art === 'helm' ? [[0, -0.09, 0.09], [0, -0.125, 0.115], [0, -0.17, o.zb + 0.02], [0, -0.32, o.zb + 0.024]] : [[0, 0.045, 0.115], [0, 0.05, 0.155], [0, 0, 0.178], [0, -0.1, Math.max(0.165, o.zb + 0.03)], [0, -0.22, o.zb + 0.028]], t => 0.016 + 0.02 * Math.sin(PI * Math.min(1, t * 1.15)) - 0.008 * t), c]); if (o.art !== 'helm') gummi(0, 0.047, 0.134, 0.019, 0.1); break;
    case 'Zopf': kappe(0.006); for (let i = 0; i < 9; i++) { const v = i / 8, y = -0.045 - v * 0.24, z = mix(0.118, o.zb + 0.02, sanft(v * 2.4)); for (const s of [-1, 1]) L.push([kugel(s * 0.0125, y, z + (i % 2 ? 0.004 : -0.002) * s, 0.021 * (1 - v * 0.3), [1, 1.05, 0.85]), (i + (s > 0)) % 2 ? c : dunkel]); } gummi(0, -0.302, o.zb + 0.02, 0.012, PI / 2); L.push([kugel(0, -0.32, o.zb + 0.02, 0.014, [1, 1.7, 0.8]), c]); break;
    case 'Zwei Zöpfe': kappe((y, p, x) => Math.abs(x) < 0.005 && y > 0.05 ? 0.0005 : 0.006); for (const s of [-1, 1]) { const K = new THREE.CatmullRomCurve3([[0.112, -0.045, 0.05], [0.138, -0.09, 0.0], [0.13, -0.135, -0.085], [0.118, -0.19, -o.zv - 0.012], [0.112, -0.3, -o.zv - 0.02]].map(p => new THREE.Vector3(p[0] * s, p[1], p[2]))); for (let i = 0; i < 19; i++) { const v = i / 18, q = K.getPointAt(v); for (const u of [-1, 1]) L.push([kugel(q.x + u * 0.009, q.y, q.z, 0.0165 * (1 - v * 0.25), [1, 1.15, 0.9]), (i + (u > 0)) % 2 ? c : dunkel]); } gummi(s * 0.112, -0.306, -o.zv - 0.02, 0.01); L.push([kugel(s * 0.112, -0.32, -o.zv - 0.02, 0.0115, [1, 1.6, 0.8]), c]); } break;
    case 'Bob': case 'Bob mit Pony': kappe(y => 0.012 + 0.004 * oben(y)); L.push([vorhang(1.02, 0.045, -0.118, (v, p) => 0.129 + 0.02 * Math.sin(v * 2.2) + 0.005 * v * Math.cos(p * 14)), c]); if (f.hs === 15) pony(); break;
    case 'Lang glatt': case 'Lang mit Pony': kappe(y => 0.01 + 0.004 * oben(y)); L.push([vorhang(1.1, 0.05, -0.125, (v, p) => 0.128 + 0.013 * v + 0.004 * v * Math.cos(p * 16)), c], [flaeche(v => 0.09 + 0.03 * sanft(v * 2.5) - 0.028 * v * v, 0.035, -0.36, 0.12, Math.max(0.143, o.zb + 0.012)), c]); if (f.hs === 17) pony(); break;
    case 'Lange Locken': { kappe(y => 0.018 + 0.006 * oben(y)); locken(170, 0.021, 0.012, 0.016); L.push([vorhang(1.1, 0.05, -0.12, v => 0.132 + 0.02 * v), c], [flaeche(v => 0.07 + 0.06 * sanft(v * 3) - 0.02 * v, -0.03, -0.3, 0.1, o.zb + 0.014), c]); const z = zufall(9);
      for (let r = 0; r < 5; r++) for (let j = 0; j < 14; j++) { const p = mix(1.1, 2 * PI - 1.1, j / 13), y = 0.03 - r * 0.036 - z() * 0.012, q = 0.14 + r * 0.004; L.push([kugel(Math.sin(p) * q, y, -Math.cos(p) * q, 0.021 + z() * 0.006), z() < 0.3 ? hell : c]); }
      for (let r = 0; r < 6; r++) for (let j = 0; j < 7; j++) L.push([kugel(-0.12 + j * 0.04 + (z() - 0.5) * 0.02, -0.14 - r * 0.033, o.zb + 0.02 - 0.025 * ((j - 3) / 3) ** 2, 0.024 + z() * 0.007), z() < 0.3 ? hell : c]); break; }
  }
  return L;
}
function bart(f, F) {
  const c = bartF(f), L = [], feld = (d, T, steil = 1, nach) => L.push([schale((y, p, x) => Math.min(typeof T === 'function' ? T(y, p, x) : T, d(y, p, Math.abs(x)) * steil), F, [-1.62, 1.62, 72], [0.02, -0.1195, 34], nach), c]);
  const mund = (y, x) => Math.hypot(x / 2.6, y + 0.058) - 0.0095, voll = (y, p, x) => { const a = Math.abs(p); return Math.min(linie([[0, -0.034], [0.27, -0.035], [0.5, -0.05], [0.85, -0.042], [1.2, -0.012], [1.42, 0.012], [1.62, 0.012]], a) - y, (1.52 - a) * 0.12, mund(y, x)); };
  const schnurr = (y, p, x) => Math.min(-0.0335 - 0.22 * x - y, y + 0.0475 + 0.25 * x, 0.034 - x);
  switch (BART[f.bart]) {
    case 'Schnurrbart': feld(schnurr, 0.0055, 1.3); break;
    case 'Walrossbart': feld((y, p, x) => Math.min(-0.032 - 0.2 * x - y, y + 0.058 + 0.42 * x, 0.043 - x), 0.011, 1.5); break;
    case 'Zwirbelbart': feld(schnurr, 0.007, 1.3); for (const s of [-1, 1]) L.push([strang([[0.018, -0.044, -0.119], [0.04, -0.047, -0.116], [0.056, -0.038, -0.108], [0.055, -0.026, -0.108], [0.046, -0.025, -0.113]].map(q => [q[0] * s, q[1], q[2]]), t => 0.0052 * (1 - t * 0.75), 6), c]); break;
    case 'Kinnbart': feld((y, p, x) => Math.min(-0.071 - y, 0.03 - x * 0.9, mund(y, x)), 0.012); break;
    case 'Henriquatre': feld((y, p, x) => Math.min(0.0185 - Math.abs(Math.hypot(x / 1.15, (y + 0.063) / 1.1) - 0.029) * 1.1, mund(y, x), -0.033 - y), 0.0075, 0.9); feld((y, p, x) => Math.min(-0.072 - y, 0.026 - x), 0.01); break;
    case 'Koteletten': feld((y, p) => { const a = Math.abs(p); return Math.min(0.02 - y, y + 0.062 - (1.35 - a) * 0.03, (a - 0.98 - y * 2) * 0.1, (1.5 - a) * 0.12); }, 0.0075); break;
    case 'Kinnriemen': feld((y, p) => { const a = Math.abs(p); return Math.min(0.0115 - Math.abs(y - linie([[0, -0.103], [0.6, -0.097], [1, -0.075], [1.25, -0.045], [1.4, 0.0], [1.62, 0.02]], a)) * (a > 1.1 ? 0.55 : 1), (1.5 - a) * 0.12); }, 0.0055); break;
    case 'Vollbart': feld(voll, (y, p) => 0.0085 + 0.004 * sanft((-y - 0.06) / 0.04)); break;
    case 'Langer Vollbart': feld(voll, (y, p) => 0.01 + 0.008 * sanft((-y - 0.05) / 0.05), 1, (q, d) => { if (d > 0 && q[2] < 0.02) { const k = sanft((-q[1] - 0.05) / 0.065) * sanft((0.03 - q[2]) / 0.11); q[1] -= 0.075 * k * (1 - Math.min(0.8, Math.abs(q[0]) * 9)); q[2] -= 0.026 * k; } }); break;
  }
  return L;
}
function druecken(g, art) {   // Haare unter Mütze oder Helm: was außerhalb der Schale läge, wird nach innen gezogen
  const a = g.attributes.position; for (let i = 0; i < a.count; i++) {
    let x = a.getX(i), y = a.getY(i), z = a.getZ(i); const r = Math.hypot(x, z); if (art === 'muetze') { if (y > 0.05) { const m = 0.1315; if (r > m) { x *= m / r; z *= m / r; } y = Math.min(y, 0.165); } }
    else { if (y > 0.012) y = 0.012 + Math.min(y - 0.012, 0.146); const e = Math.sqrt(Math.max(0.02, 1 - ((Math.max(y, -0.108) - 0.012) / 0.158) ** 2)), q = Math.hypot(x / (0.14 * e), z / ((z < 0 ? 0.137 : 0.156) * e)), frei = sanft((-0.108 - y) / 0.09); if (q > 1) { const k = mix(1 / q, 1, frei); x *= k; z *= k; } }
    a.setXYZ(i, x, y, z); }
  g.computeVertexNormals(); return g;
}
export function kopf(o, head, X, mat) {   // hängt den Kopf mit Gesicht an und liefert die übrigen Teile (Ohren, Nase, Haare, Bart, Brille) mit Farbe
  const f = o.fig, F = formen(f), haut = HAUT[f.haut], st = f.st / 100, w = weibl(f), L = [], dunkel = misch(haut, '#8a3f2a', 0.12);
  const g = schale(() => 0, F, [-PI, PI, 40], [R, -R, 28]), uv = []; { const I = [], np = 40, nt = 28; for (let i = 0; i <= nt; i++) for (let j = 0; j <= np; j++) uv.push(klemm(0.5 + mix(-PI, PI, j / np) / PI, 0.002, 0.998), 1 - i / nt); for (let i = 0; i < nt; i++) for (let j = 0; j < np; j++) { const a = i * (np + 1) + j; I.push(a, a + 1, a + np + 1, a + 1, a + np + 2, a + np + 1); } g.setIndex(I); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.computeVertexNormals(); }
  const m = new THREE.Mesh(g, gesicht(f, o.platz || 'ich')); m.castShadow = true; m.userData.kleid = true; head.add(m);
  for (const s of [-1, 1]) L.push([kugel(s * (0.112 + 0.006 * Math.max(0, st)), 0.002, 0.008, 0.026, [0.42, 1, 0.68], 2), haut], [kugel(s * (0.1215 + 0.006 * Math.max(0, st)), 0.004, 0.003, 0.014, [0.28, 1, 0.62]), dunkel]);
  const n = [0.8, 1, 1.28][f.nase] * (1 - 0.12 * w); L.push([kugel(0, -0.021, -0.1185, 0.0145 * n, [0.95, 0.75, 1], 2), haut], [new THREE.CylinderGeometry(0.0045 * n, 0.0085 * n, 0.04, 10).rotateX(-0.27).translate(0, -0.004, -0.1155), haut]); for (const s of [-1, 1]) L.push([kugel(s * 0.0095 * n, -0.0235, -0.115, 0.0075 * n, [1, 0.8, 1]), haut]);
  const art = o.helm || o.haube ? 'helm' : o.muetze ? 'muetze' : '', h = [...haare(f, F, { ...tiefe(o), art }), ...bart(f, F)]; if (art) for (const q of h) druecken(q[0], art); L.push(...h);
  const Q = (b, a, d, x, y, z, ry = 0) => new THREE.BoxGeometry(b, a, d).rotateY(ry).translate(x, y, z), ring = (r, d, x, y, z, k = 1, n = 20) => new THREE.TorusGeometry(r, d, 5, n).scale(1, k, 1).rotateY(Math.asin(klemm(-x / 0.2, -1, 1))).translate(x, y, z);
  if (f.brille) { const c = ['', '#17181b', '#17181b', '#b08d3c', '#121316'][f.brille], z = -0.1235, y = 0.009;
    for (const s of [-1, 1]) { const x = s * 0.0425, dr = -s * 0.2;
      if (f.brille === 1) L.push([ring(0.0225, 0.0021, x, y, z + 0.004), c]); else if (f.brille === 2) L.push([Q(0.05, 0.0045, 0.004, x, y + 0.0165, z + 0.004, dr), c], [Q(0.05, 0.0035, 0.004, x, y - 0.0165, z + 0.004, dr), c], [Q(0.0042, 0.034, 0.004, x - 0.0235, y, z + 0.004 + (s < 0 ? 0.005 : -0.005), dr), c], [Q(0.0042, 0.034, 0.004, x + 0.0235, y, z + 0.004 + (s < 0 ? -0.005 : 0.005), dr), c]);
      else if (f.brille === 3) L.push([ring(0.024, 0.0014, x, y - 0.002, z + 0.004, 0.86), c]); else L.push([kugel(x, y - 0.002, z + 0.005, 0.0255, [1, 0.8, 0.16], 2).rotateY(0), '#0d0f13'], [Q(0.056, 0.0045, 0.005, x, y + 0.017, z + 0.004, dr), c]);
      const bx = 0.113 + 0.006 * Math.max(0, st); L.push([stab([s * 0.063, y + 0.011, -0.1125], [s * bx, y + 0.012, -0.062], 0.0022), c], [stab([s * bx, y + 0.012, -0.063], [s * (bx + 0.002), y + 0.008, 0.004], 0.0022), c]); }
    L.push([Q(0.042, 0.0035, 0.0035, 0, y + 0.006, z - 0.001), c]); }
  if (f.ohr) for (const s of [-1, 1]) { const x = s * (0.122 + 0.006 * Math.max(0, st)), y = -0.022, z = 0.004; if (f.ohr === 1) L.push([kugel(x, y, z, 0.0045), '#d8dde3']); else if (f.ohr === 2) L.push([new THREE.TorusGeometry(0.0125, 0.0018, 5, 16).rotateY(PI / 2).translate(x, y - 0.012, z), '#d9ae45']); else L.push([kugel(x, y - 0.002, z, 0.0062, [1, 1, 1], 2), '#f3efe6']); }
  return L.map(([q, c]) => X.colored(q, c));
}
export function muetzeHoch(l, netze) { for (const g of l) g.translate(0, 0.016, 0); for (const m of netze) m.position.y += 0.016; return l; }   // sitzt etwas höher als bei den Kollegen, damit der Schirm die Augen nicht verdeckt
const TIEFE = { jacke: 0.158, leder: 0.15, moto: 0.164 }, WESTE = { jacke: 0.195, leder: 0.18, moto: 0.188 };
function tiefe(o) { const f = o.fig, h = (f.cm / 176) ** -0.5, t = (o.weste ? WESTE[o.kleid] || 0.16 : TIEFE[o.kleid] || 0.126); return { zb: t * linie(profil(f).hinten, 1.36) / h, zv: t * linie(profil(f).vorn, 1.4) / h }; }

// ---------------------------------------------------------- Gesicht als Bild: vordere Kopfhälfte, 1024 x 1024 = 180° x 180°
const PLATZ = new Map();
function gesicht(f, platz) {
  let p = PLATZ.get(platz); if (!p) { const c = document.createElement('canvas'); c.width = c.height = 1024; const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; PLATZ.set(platz, p = { c, t, m: new THREE.MeshLambertMaterial({ map: t }), k: '' }); }
  const k = JSON.stringify([f.haut, f.auge, f.brauen, f.hf, f.bf, f.bart === 1, f.lid, f.strich, f.wimp, f.lippen, f.rouge, f.merk, f.g]); if (p.k !== k) { p.k = k; malen(p.c.getContext('2d'), f); p.t.needsUpdate = true; } return p.m;
}
function malen(c, f) {
  const haut = HAUT[f.haut], P = (x, y) => { const q = Math.acos(klemm(y / R, -1, 1)), s = Math.sin(q) || 1; return [512 + Math.asin(klemm(x / (R * s), -1, 1)) * 1024 / PI, q * 1024 / PI]; }, M = 1024 / PI / R, w = weibl(f), dunkel = k => misch(haut, '#5a2414', k), haar = haarF(f);
  const weg = (l, zu = true) => { c.beginPath(); l.forEach((p, i) => { const q = P(...p); i ? c.lineTo(...q) : c.moveTo(...q); }); if (zu) c.closePath(); }, kurve = (a, b, n = 14) => Array.from({ length: n + 1 }, (_, i) => { const t = i / n; return [mix(a[0], b[0], t), mix(a[1], b[1], t), t]; }), fleck = (x, y, r, col, k) => { const [a, b] = P(x, y), g = c.createRadialGradient(a, b, 0, a, b, r * M); g.addColorStop(0, col); g.addColorStop(1, col + '00'); c.globalAlpha = k; c.fillStyle = g; c.fillRect(a - r * M, b - r * M, 2 * r * M, 2 * r * M); c.globalAlpha = 1; };
  c.globalAlpha = 1; c.fillStyle = haut; c.fillRect(0, 0, 1024, 1024); c.lineCap = c.lineJoin = 'round';
  fleck(0, -0.034, 0.022, dunkel(0.4), 0.3); fleck(0, -0.079, 0.022, dunkel(0.4), 0.22); for (const s of [-1, 1]) { fleck(s * 0.043, 0.012, 0.028, dunkel(0.45), 0.3); fleck(s * 0.058, -0.034, 0.034, misch(haut, '#e0604f', 0.5), 0.22); }
  if (f.rouge) for (const s of [-1, 1]) fleck(s * 0.064, -0.03, 0.036, '#d8405a', f.rouge === 1 ? 0.35 : 0.7);
  if (f.merk & 16) for (const s of [-1, 1]) { c.strokeStyle = misch(haut, '#3d2450', 0.45); c.lineWidth = 0.004 * M; c.globalAlpha = 0.5; weg(kurve([s * 0.028, -0.006], [s * 0.058, -0.004]).map(([x, y, t]) => [x, y - 0.006 * Math.sin(PI * t)]), false); c.stroke(); c.globalAlpha = 1; }
  if (f.merk & 1) { const z = zufall(3); c.fillStyle = misch(haut, '#7a3a18', 0.55); for (let i = 0; i < 74; i++) { const x = (z() - 0.5) * 0.15, y = -0.012 - z() * 0.03 + 0.012 * (1 - Math.abs(x) / 0.075); c.globalAlpha = 0.35 + z() * 0.4; c.beginPath(); c.arc(...P(x, y), (0.0009 + z() * 0.0009) * M, 0, 7); c.fill(); } c.globalAlpha = 1; }
  if (f.bart === 1) { const b = bartF(f), z = zufall(8), drin = (x, y) => { const a = Math.abs(x); return y < linie([[0, -0.036], [0.03, -0.036], [0.055, -0.05], [0.085, -0.03], [0.108, 0.005]], a) && (Math.hypot(a / 2.4, y + 0.058) > 0.0085); }; c.fillStyle = b; for (let i = 0; i < 9000; i++) { const x = (z() - 0.5) * 0.235, y = 0.01 - z() * 0.125; if (!drin(x, y) || Math.hypot(x, y) > 0.119) continue; c.globalAlpha = 0.28 + z() * 0.3; c.beginPath(); c.arc(...P(x, y), (0.0008 + z() * 0.0006) * M, 0, 7); c.fill(); } c.globalAlpha = 1; }
  for (const s of [-1, 1]) {   // Augen; u läuft von innen nach außen
    const X0 = 0.0265, X1 = 0.0595 + 0.001 * w, Y = 0.008, ob = t => 0.0088 * Math.sin(PI * t ** 0.85) + 0.002 * t, un = t => -0.0062 * Math.sin(PI * t ** 1.1) + 0.002 * t, lin = (fn, d = 0) => Array.from({ length: 17 }, (_, i) => [s * mix(X0, X1, i / 16), Y + fn(i / 16) + d]);
    if (f.lid) { c.fillStyle = LID[f.lid][1]; for (const [d, k] of [[0.0145, 0.28], [0.0105, 0.4], [0.006, 0.6]]) { c.globalAlpha = k; weg([...Array.from({ length: 17 }, (_, i) => { const t = i / 16; return [s * mix(X0 - 0.001, X1 + 0.004, t), Y + ob(t) + d * Math.sin(PI * (0.12 + 0.76 * t))]; }), ...lin(ob).reverse()]); c.fill(); } c.globalAlpha = 1; }
    c.strokeStyle = dunkel(0.5); c.lineWidth = 0.0011 * M; c.globalAlpha = 0.6; weg(lin(ob, 0.0045).slice(2, 15), false); c.stroke(); c.globalAlpha = 1;
    c.save(); weg([...lin(ob), ...lin(un).reverse()]); c.fillStyle = '#f6f4f0'; c.fill(); c.clip(); const [ax, ay] = P(s * 0.043, Y + 0.0012), iris = AUGEN[f.auge][1]; c.fillStyle = misch(iris, '#000000', 0.45); c.beginPath(); c.arc(ax, ay, 0.0082 * M, 0, 7); c.fill(); c.fillStyle = iris; c.beginPath(); c.arc(ax, ay, 0.0068 * M, 0, 7); c.fill(); c.fillStyle = '#0b0a0a'; c.beginPath(); c.arc(ax, ay, 0.0036 * M, 0, 7); c.fill(); c.fillStyle = '#ffffff'; c.beginPath(); c.arc(ax - 0.0028 * M, ay - 0.003 * M, 0.0017 * M, 0, 7); c.fill(); c.fillStyle = 'rgba(40,20,20,.22)'; weg([...lin(ob), ...lin(ob, -0.0025).reverse()]); c.fill(); c.restore();
    c.strokeStyle = f.strich || f.wimp ? '#120e0f' : misch(haar, '#150d0a', 0.75); c.lineWidth = [0.0014, 0.0022, 0.003][f.strich] * M; weg(lin(ob), false); c.stroke(); if (f.strich) { c.lineWidth = 0.0011 * M * f.strich; weg(lin(un).slice(f.strich === 2 ? 3 : 8), false); c.stroke(); } if (f.strich === 2) { c.fillStyle = '#120e0f'; weg([[s * (X1 - 0.008), Y + ob(0.78) - 0.0005], [s * (X1 + 0.011), Y + 0.0105], [s * (X1 - 0.001), Y + 0.0008]]); c.fill(); }
    if (f.wimp) { c.lineWidth = 0.0011 * M; for (let i = 5; i <= 16; i += 1.6) { const t = i / 16, x = mix(X0, X1, t), y = Y + ob(t); weg([[s * x, y], [s * (x + 0.0075 * (t - 0.3)), y + 0.0068 - 0.002 * t]], false); c.stroke(); } }
    const D = [0.0032, 0.0048, 0.0036, 0.0078][f.brauen], B = f.brauen === 2 ? 0.0085 : 0.0045; c.fillStyle = f.hf > 11 ? misch(haar, '#000000', 0.12) : misch(haar, '#1a100a', 0.35); c.globalAlpha = 0.92; const br = kurve([s * 0.0225, 0.0265], [s * 0.066, 0.0275]), hoch = t => B * Math.sin(PI * Math.min(1, t * 0.86 + 0.08)) ; weg([...br.map(([x, y, t]) => [x, y + hoch(t) + D * (1 - t * 0.6) / 2]), ...br.slice().reverse().map(([x, y, t]) => [x, y + hoch(t) - D * (1 - t * 0.75) / 2])]); c.fill(); c.globalAlpha = 1;
    if (f.merk & 2) { c.strokeStyle = dunkel(0.55); c.lineWidth = 0.0011 * M; c.globalAlpha = 0.6; for (const [a, b] of [[[s * 0.0665, 0.012], [s * 0.079, 0.018]], [[s * 0.067, 0.007], [s * 0.081, 0.007]], [[s * 0.0665, 0.002], [s * 0.078, -0.004]], [[s * 0.021, -0.031], [s * 0.034, -0.052]]]) { weg([a, b], false); c.stroke(); } for (const y of [0.052, 0.06]) { weg(kurve([0, y], [s * 0.04, y - 0.001]), false); c.stroke(); } c.globalAlpha = 1; }
  }
  // Mund: leichtes Lächeln; Lippenstift deckt stärker und reicht etwas weiter
  const lip = f.lippen ? LIPPEN[f.lippen][1] : misch(haut, '#a8403c', 0.34 + 0.12 * w), hb = 0.0225 + (f.lippen ? 0.001 : 0), dick = 0.8 + 0.35 * w + (f.lippen ? 0.12 : 0), mitte = x => -0.0575 + 5.2 * x * x, Lx = Array.from({ length: 21 }, (_, i) => -hb + 2 * hb * i / 20), n = x => 1 - (x / hb) ** 2;
  c.fillStyle = misch(lip, '#000000', 0.1); weg([...Lx.map(x => [x, mitte(x) + dick * 0.0058 * n(x) * (1 - 0.35 * Math.exp(-((x / 0.0035) ** 2)))]), ...Lx.slice().reverse().map(x => [x, mitte(x)])]); c.fill(); c.fillStyle = lip; weg([...Lx.map(x => [x, mitte(x)]), ...Lx.slice().reverse().map(x => [x, mitte(x) - dick * 0.0072 * n(x) ** 0.8])]); c.fill(); if (f.lippen) { c.globalAlpha = 0.3; c.fillStyle = '#ffffff'; c.beginPath(); c.ellipse(...P(-0.003, -0.0618), 0.006 * M, 0.0011 * M, 0, 0, 7); c.fill(); c.globalAlpha = 1; }
  c.strokeStyle = misch(lip, '#2a0a0a', 0.6); c.lineWidth = 0.0013 * M; weg(Lx.map(x => [x * 1.06, mitte(x)]), false); c.stroke();
  if (f.merk & 4) { c.fillStyle = '#3a2016'; c.beginPath(); c.arc(...P(0.037, -0.041), 0.0021 * M, 0, 7); c.fill(); }
  if (f.merk & 8) { const l = [[0.071, 0.034], [0.066, 0.02], [0.068, -0.004], [0.061, -0.022]]; c.strokeStyle = misch(haut, '#a8433f', 0.45); c.lineWidth = 0.0036 * M; weg(l, false); c.stroke(); c.strokeStyle = misch(haut, '#ffe9e0', 0.6); c.lineWidth = 0.0016 * M; weg(l, false); c.stroke(); }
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
function verformen(m, stufen, fn) {   // Dreiecke an den Stützhöhen teilen, dann jede Ecke verschieben: übereinanderliegende Teile bleiben übereinander
  m.updateMatrix(); const alt = m.geometry.applyMatrix4(m.matrix); m.position.set(0, 0, 0); m.rotation.set(0, 0, 0); m.scale.set(1, 1, 1); const g = alt.index ? alt.toNonIndexed() : alt, N = Object.keys(g.attributes).filter(k => k !== 'normal'), G = N.map(k => g.attributes[k].itemSize), n = G.reduce((a, b) => a + b, 0), ip = N.indexOf('position'), oy = G.slice(0, ip).reduce((a, b) => a + b, 0) + 1;
  let T = []; for (let i = 0; i < g.attributes.position.count; i++) { const e = []; N.forEach((k, j) => { for (let q = 0; q < G[j]; q++) e.push(g.attributes[k].array[i * G[j] + q]); }); T.push(e); }
  for (const h of stufen) { const U = []; for (let i = 0; i < T.length; i += 3) { const t = [T[i], T[i + 1], T[i + 2]], s = t.map(e => e[oy] - h), o = s.filter(q => q > 1e-6).length, u = s.filter(q => q < -1e-6).length; if (!o || !u) { U.push(...t); continue; }
      const P = []; for (let k = 0; k < 3; k++) { const a = t[k], b = t[(k + 1) % 3], sa = s[k], sb = s[(k + 1) % 3]; P.push([a, sa]); if (sa > 1e-6 && sb < -1e-6 || sa < -1e-6 && sb > 1e-6) { const q = sa / (sa - sb); P.push([a.map((x, j) => x + (b[j] - x) * q), 0]); } }
      for (const seite of [1, -1]) { const l = P.filter(q => q[1] * seite > -1e-6).map(q => q[0]); for (let k = 2; k < l.length; k++) U.push(l[0], l[k - 1], l[k]); } } T = U; }
  const r = new THREE.BufferGeometry(); let o = 0; N.forEach((k, j) => { const a = new Float32Array(T.length * G[j]); T.forEach((e, i) => { for (let q = 0; q < G[j]; q++) a[i * G[j] + q] = e[o + q]; if (k === 'position') { const v = fn(a[i * 3], a[i * 3 + 1], a[i * 3 + 2]); a.set(v, i * 3); } }); r.setAttribute(k, new THREE.BufferAttribute(a, G[j])); o += G[j]; });
  r.computeVertexNormals(); m.geometry = r; alt.dispose();
}
export function koerper(g, o) {   // fertige Figur mit Ellbogen und Knien (WR.figur) auf Größe und Statur bringen
  const f = o.fig, p = profil(f), u = g.userData, bl = p.breite, ka = p.arm, kb = p.bein, mu = f.mu / 100;
  for (const m of g.children) if (m.isMesh) verformen(m, HOCH, (x, y, z) => [x * linie(bl, y), y, z * linie(z < 0 ? p.vorn : p.hinten, y)]);
  const A = [[-0.62, mix(1, ka, 0.3)], [-0.5, mix(1, ka, 0.55)], [-0.38, mix(1, ka, 0.95) + 0.03 * mu], [-0.29, mix(1, ka, 0.8)], [-0.16, ka + 0.08 * mu], [-0.04, ka + 0.04 * mu], [0.03, ka]], B = [[-0.86, mix(1, kb, 0.25)], [-0.78, mix(1, kb, 0.4)], [-0.58, mix(1, kb, 0.8)], [-0.43, mix(1, kb, 0.75)], [-0.2, kb], [0.02, kb]];
  const glied = (gr, T, ab) => { for (const m of gr.children) if (m.isMesh && m !== u.pad) verformen(m, T.map(q => q[0] - ab), (x, y, z) => { const k = linie(T, y + ab); return [x * k, y, z * k]; }); };
  u.arms.forEach((a, i) => { glied(a, A, 0); glied(u.ellb[i], A, -0.29); a.position.x = (i ? 1 : -1) * (0.275 + 0.21 * (linie(bl, 1.46) - 1) + 0.06 * (ka - 1)); });
  u.legs.forEach((b, i) => { glied(b, B, 0); glied(u.knie[i], B, -0.43); b.position.x = (i ? 1 : -1) * Math.max(0.1 * linie(bl, 0.93), 0.078 * kb); });
  const h = f.cm / 176; g.scale.setScalar(h); u.head.scale.setScalar(h ** -0.5); u.hoch = h;
  u.handX = Math.max(0.31, 0.21 * Math.max(...bl.slice(0, 5).map(q => q[1])) + 0.1 + 0.05 * (ka - 1)); return g;
}

// ---------------------------------------------------------- Editor
const el = (n, k, t) => { const e = document.createElement(n); if (k) e.className = k; if (t !== undefined) e.textContent = t; return e; };
const SEITEN = [
  ['Körper', 0, [['wahl', 'g', 'Geschlecht', ['Mann', 'Frau', 'Divers']], ['regler', 'cm', 'Größe', v => `${(v / 100).toFixed(2).replace('.', ',')} m`], ['regler', 'st', 'Statur', v => v < -60 ? 'sehr schlank' : v < -20 ? 'schlank' : v <= 20 ? 'normal' : v <= 60 ? 'kräftig' : 'sehr kräftig'], ['regler', 'mu', 'Muskeln', v => v < 25 ? 'wenig' : v < 60 ? 'trainiert' : 'sehr trainiert'], ['farbe', 'haut', 'Hautton', HAUT.map((c, i) => [`Hautton ${i + 1}`, c])]]],
  ['Gesicht', 1, [['wahl', 'form', 'Gesichtsform', ['Oval', 'Rund', 'Kantig', 'Schmal']], ['wahl', 'nase', 'Nase', ['Klein', 'Mittel', 'Groß']], ['farbe', 'auge', 'Augenfarbe', AUGEN], ['wahl', 'brauen', 'Augenbrauen', ['Dünn', 'Normal', 'Geschwungen', 'Buschig']], ['viele', 'merk', 'Merkmale', MERK]]],
  ['Haare', 1, [['farbe', 'hf', 'Haarfarbe', HAARF], ['bilder', 'hs', 'Frisur', FRISUR]]],
  ['Bart', 1, [['farbe', 'bf', 'Bartfarbe', [['Wie die Haare', ''], ...HAARF]], ['bilder', 'bart', 'Bart', BART]]],
  ['Schminke', 1, [['farbe', 'lippen', 'Lippenstift', LIPPEN], ['farbe', 'lid', 'Lidschatten', LID], ['wahl', 'strich', 'Lidstrich', ['Ohne', 'Dezent', 'Katzenauge']], ['wahl', 'wimp', 'Wimpern', ['Natur', 'Getuscht']], ['wahl', 'rouge', 'Rouge', ['Ohne', 'Dezent', 'Kräftig']]]],
  ['Brille', 1, [['wahl', 'brille', 'Brille', ['Ohne', 'Rund', 'Eckig', 'Goldrand', 'Sonnenbrille']], ['wahl', 'ohr', 'Ohrringe', ['Ohne', 'Stecker', 'Creolen', 'Perlen']]]]
];
export const FIGUR = {
  offen: false, f: { ...VORGABE }, X: null,
  init(X) {   // X: { WR, makeFigure, mat, tracht(), farben, wechsel() } aus game.js
    this.X = X; this.laden(); document.head.append(el('style', '', STIL)); for (const id of ['sfigur', 'gfigur']) document.getElementById(id).onclick = () => this.oeffnen();
  },
  laden() { let g = null; try { g = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) { } this.f = pruefen(g); },
  sichern() { try { localStorage.setItem(KEY, JSON.stringify(this.f)); } catch (e) { } },
  o(f = this.f, platz = 'ich') { return { skin: HAUT[f.haut], hair: haarF(f), hs: 'short', fig: f, platz }; },   // Angaben für WR.figur und makeFigure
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
  bauen() {   // Figur der Vorschau neu bauen
    const { X } = this, t = X.tracht(), o = { ...X.farben, officer: true, cap: false, ...t, ...this.o(this.e, 'probe') }; if (!this.kopfb) { o.muetze = false; o.helm = false; } this.leeren(this.ich); const g = this.ich = X.WR.figur.call({ X: X.WR.X, G: { makeFigure: X.makeFigure }, mat: X.mat, raum: this.S }, o);
    X.WR.beine(g, ''); for (const i of [0, 1]) X.WR.arm(g, i, new THREE.Vector3((i ? 1 : -1) * g.userData.handX, 0.93, -0.06), 9); this.neu = true;
  },
  leeren(g) { if (!g) return; g.removeFromParent(); g.traverse(m => m.geometry && m.geometry.dispose()); },
  bilder() {   // kleine Vorschaubilder für Frisuren und Bärte, eins je Bild, damit nichts stockt
    const q = this.warte && this.warte.shift(); if (!q) return; const [k, i, c] = q, f = { ...this.e, [k]: i, brille: 0 }, X = this.X.WR.X, g = new THREE.Group(), o = { fig: f, platz: 'klein', kleid: 'hemd' }; if (k === 'hs') f.bart = 0;
    const l = kopf(o, g, X, this.X.mat); l.push(X.colored(new THREE.CylinderGeometry(0.052, 0.06, 0.12, 12).translate(0, -0.15, 0.012), HAUT[f.haut])); g.add(new THREE.Mesh(X.merge(l), this.X.mat)); this.T.add(g); const r = this.r, n = c.width, pr = r.getPixelRatio(), hinten = k === 'hs' && [10, 11, 12].includes(i); g.rotation.y = hinten ? 1.75 : 0;
    r.setViewport(0, 0, n / pr, n / pr); r.setScissor(0, 0, n / pr, n / pr); r.setScissorTest(true); r.setClearColor('#2c4168', 1); r.render(this.T, this.tcam); c.getContext('2d').drawImage(r.domElement, 0, r.domElement.height - n, n, n, 0, 0, n, n); r.setScissorTest(false); r.setClearColor('#000', 0); r.setViewport(0, 0, this.w, this.h); this.leeren(g); this.neu = true;
  },
  schritt() {
    if (!this.offen) return; this.raf = requestAnimationFrame(() => this.schritt()); const r = this.r; if (!r || !this.ich) return; const b = this.halt.clientWidth, a = this.halt.clientHeight; if (!b || !a) return;
    if (b !== this.w || a !== this.h) { this.w = b; this.h = a; r.setSize(b, a, false); this.cam.aspect = b / a; this.neu = true; } this.bilder();
    const nah = SEITEN[this.seite][1], ziel = this.zoom, s = this.ich.scale.y, d = nah - this.k; if (Math.abs(d) > 0.002) { this.k += d * 0.16; this.neu = true; } else this.k = nah; if (!this.neu) return; this.neu = false;
    const kq = sanft(this.k), y = mix(0.98 * Math.max(1, s * 0.98), 1.6 * s, kq), hoch = mix(2.35, 0.62, kq) / ziel, breit = mix(1.35, 0.5, kq) / ziel, w = Math.max(hoch, breit / this.cam.aspect), e = w / 2 / Math.tan(this.cam.fov * PI / 360); this.cam.position.set(0, y + mix(0.25, 0.02, kq), -e); this.cam.lookAt(0, y, 0); this.cam.updateProjectionMatrix(); this.ich.rotation.y = this.dreh; r.render(this.S, this.cam);
  },
  // ---------------------------------------------------------- Bedienung
  setze(k, v) { const e = this.e; if (e[k] === v) return; if (k === 'g') for (const q in TYP[0]) if (e[q] === TYP[e.g][q]) e[q] = TYP[v][q]; e[k] = v; this.bauen(); },
  wuerfeln() {
    const z = n => Math.floor(Math.random() * n), w = (...l) => l[z(l.length)], g = z(9) ? z(2) : 2, f = { ...VORGABE, g, cm: TYP[g].cm + z(25) - 12, st: Math.round((Math.random() + Math.random() - 0.9) * 90), mu: z(80), haut: z(HAUT.length), form: z(4), nase: z(3), auge: z(AUGEN.length), brauen: g === 1 ? w(0, 1, 2) : w(1, 1, 3), hs: g === 1 ? w(4, 6, 7, 10, 11, 12, 13, 14, 15, 16, 17, 18) : g ? z(FRISUR.length) : w(0, 1, 2, 2, 3, 3, 4, 5, 6, 7, 8, 9), hf: z(9) ? z(14) : 14 + z(4), wimp: g === 1 ? 1 : 0 };
    if (g !== 1 && z(3)) f.bart = z(BART.length); if (g && z(3)) Object.assign(f, { lid: z(LID.length), strich: z(3), lippen: z(LIPPEN.length), rouge: z(3) }); if (!z(3)) f.merk = 1 << z(MERK.length); if (!z(4)) f.brille = 1 + z(4); if (g && !z(2)) f.ohr = 1 + z(3); this.e = pruefen(f); this.bauen(); this.malen();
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
      const r = el('div', 'f' + art), B = w.map((q, i) => { const b = el('button'); b.type = 'button'; r.append(b);
        if (art === 'farbe') { b.title = q[0]; b.setAttribute('aria-label', q[0]); if (q[1]) b.style.background = q[1]; else { b.className = 'leer'; b.textContent = k === 'bf' ? 'Haar' : 'Ohne'; } } else if (art === 'bilder') { const c = el('canvas'); c.width = c.height = 144; c.setAttribute('aria-hidden', 'true'); b.append(c, el('span', '', q)); if (this.r) this.warte.push([k, i, c]); } else b.textContent = q;
        b.onclick = () => { this.setze(k, art === 'viele' ? e[k] ^ 1 << i : i); zeig(); if (k === 'hf' || k === 'bf') { this.warte = [...L.querySelectorAll('.fbilder button')].map((x, n) => [this.seite === 2 ? 'hs' : 'bart', n, x.firstChild]); } }; return b; });
      const zeig = () => { B.forEach((b, i) => b.setAttribute('aria-pressed', art === 'viele' ? !!(e[k] >> i & 1) : e[k] === i)); if (art === 'farbe') wert.textContent = k === 'haut' ? '' : w[e[k]][0]; else if (art === 'bilder') wert.textContent = w[e[k]]; }; zeig(); d.append(r);
    }
  }
};
// Spiegel im Wachraum: zeigt den Raum aus der gespiegelten Blickrichtung, nur wenn man davorsteht
export const SPIEGEL = { name: 'Spiegel', text: 'Aussehen ändern', x: 9.25, z: 7, b: 0.95, y0: 0.12, y1: 2.08,
  vor(W) { return W.x > 8.3 && W.z > 5.2 && W.x < 10 && Math.cos(W.h - PI) > 0.45; },
  bauen(W, B) {
    B(this.b + 0.1, this.y1 - this.y0 + 0.1, 0.03, this.x, this.y0 - 0.05, 6.985, '#3a4654'); this.t = new THREE.WebGLRenderTarget(320, 660, { samples: 4, type: THREE.HalfFloatType }); const g = new THREE.PlaneGeometry(this.b, this.y1 - this.y0), uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setX(i, 1 - uv.getX(i));
    const m = this.m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ map: this.t.texture, color: '#e4ecf2' })); m.position.set(this.x, (this.y0 + this.y1) / 2, 6.965); m.rotation.y = PI; W.raum.add(m); this.c = new THREE.PerspectiveCamera(); this.c.matrixAutoUpdate = false; this.leer = true;
  },
  zeichnen(W, r, cam) {   // vor dem eigentlichen Bild
    const p = cam.position, d = 6.965 - p.z, nah = d > 0.05 && p.x > 5.5 && p.z > 1.2 && p.x < 9.9; if (!nah && !this.leer) return; this.leer = false; const q = Math.max(0.3, d), c = this.c, x = p.x;
    c.matrix.makeTranslation(x, p.y, 6.965 + q); c.matrixWorld.copy(c.matrix); c.matrixWorldInverse.copy(c.matrix).invert(); const k = (q + 0.01) / q, n = q + 0.01; c.near = n; c.far = 30; c.projectionMatrix.makePerspective((this.x - this.b / 2 - x) * k, (this.x + this.b / 2 - x) * k, (this.y1 - p.y) * k, (this.y0 - p.y) * k, n, 30, r.coordinateSystem); c.projectionMatrixInverse.copy(c.projectionMatrix).invert(); c.matrixWorldAutoUpdate = false;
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
