// Reiter im Menü und Regler für das Leben in der Stadt (Nutzer 30.12.: „gestalte die einstellungen auch etwas um ... Als reiter“, „dichte geparkter pkw“, „dichte des
// verkehrs in 5 schritten“, „Busverkehrs, sowie müllabfuhr und paketvoten etc. sollen an/abschaltbar sein“, „Fußgänger/radfahrerdichte ebenfalls in 5 stufen“).
// Gilt je Gerät (localStorage sm_dichte), nicht im Spielstand. Stufe 2 von 0 bis 4 ist die bisherige Menge, bei geparkten Autos ist es Stufe 4 (alle aus dem Luftbild).
const KEY = 'sm_dichte', $ = id => document.getElementById(id);
export const STUFEN = { park: [0, 0.25, 0.5, 0.75, 1], auto: [0, 0.5, 1, 2.2, 5], fuss: [0, 0.5, 1, 1.8, 3], rad: [0, 0.5, 1, 1.8, 3] };
const VORGABE = { park: 4, auto: 2, fuss: 2, rad: 2, bus: 1, lkw: 1, muell: 1, paket: 1, liefer: 1, szenen: 1 };
const SZENE = { muell: 'muell', paket: 'paket', lieferung: 'liefer', umzug: 'liefer' };   // übrige Szenen: Leute auf der Straße (Schalter szenen)

// ---------------------------------------------------------- Innenstadt: mehr Fußgänger und Räder (Nutzer 30.12.: „erhöhe die dichte von radfahrern und fußgängern am
// dom/prinzipalmarkt und generell innenstadtbereich mit fußgängerzonen“). Zone = Fußgängerzonen aus OSM und die Straßen in NAMEN; der Grad (0 bis 1) je 150-m-Feld
// folgt aus der Länge der Zonen im Umkreis. Die Karte ist bei allen gleich, darum passt es auch im Mehrspieler zusammen.
const NAMEN = new Set(['Prinzipalmarkt', 'Domplatz', 'Michaelisplatz', 'Lambertikirchplatz', 'Drubbel', 'Roggenmarkt', 'Bogenstraße', 'Spiekerhof', 'Alter Fischmarkt', 'Ludgeristraße', 'Salzstraße', 'Rothenburg', 'Klemensstraße', 'Stubengasse', 'Windthorststraße']);
const KERN = { Prinzipalmarkt: 3, Drubbel: 3, Domplatz: 2, Michaelisplatz: 2, Lambertikirchplatz: 2, Roggenmarkt: 2 };   // hier am meisten
const PLATZ = { t_10_13: [[100, -243.6, -62.9, -219.3, -14.3, -195.0, 14.3, -165.0, 35.7], [100, -250.7, -22.9, -199.3, -15.7, -139.3, -2.9, -95.0, -8.6], [100, -199.3, -22.3, -179.3, 5.7, -156.4, 38.6], [100, -179.3, -18.6, -145.0, -28.6, -116.4, -28.6, -96.4, -51.4], [100, -96.4, -42.9, -105.0, -8.6, -93.5, 30.0], [100, -186.4, 25.7, -159.3, 14.3, -116.4, -20.0], [100, -137.8, 31.4, -156.4, -2.9, -147.9, -34.3]] };   // Wege quer über den Domplatz (die Karte kennt nur die beiden Diagonalen): [Gewicht, x, z, …]
const MAL = { fuss: 2.2, rad: 1.6 }, FELD = 20, VOLL = 1300;   // Zuschlag bei Grad 1 (3,2-fach, 2,6-fach); Feld für „liegt an einer Zone“ (m); Zonenlänge für Grad 1 (m)
export const MITTE = {
  c: 0, zonen: new Map(), laenge: new Map(), grade: new Map(),
  kam: null,
  init(W, GC, kam) { this.kam = kam;
    this.zonen.clear(); this.laenge.clear(); this.grade.clear(); const L = [];
    for (const r of W.rules || []) if (r[0] === 'P') L.push([1, r.slice(1)]); for (const s of W.streets) if (NAMEN.has(s.n)) for (const l of s.l) L.push([KERN[s.n] ? KERN[s.n] : s.k === 'pedestrian' ? 0 : 1, l]);   // [Breite, x, z, x, z, …]
    for (const [art, l] of L) for (let i = 3; i + 1 < l.length; i += 2) { const dx = l[i] - l[i - 2], dz = l[i + 1] - l[i - 1], d = Math.hypot(dx, dz), n = Math.max(1, Math.ceil(d / 5));
      for (let k = 0; k < n; k++) { const x = l[i - 2] + dx * (k + 0.5) / n, z = l[i - 1] + dz * (k + 0.5) / n, q = Math.floor(x / GC) * 100000 + Math.floor(z / GC); const f = Math.floor(x / FELD) * 100000 + Math.floor(z / FELD); if (art > (this.zonen.get(f) || 0)) this.zonen.set(f, art); if (art) this.laenge.set(q, (this.laenge.get(q) || 0) + d / n); } }
  },
  grad(k) { let g = this.grade.get(k); if (g === undefined) { g = 0; for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) g += this.laenge.get(k + a * 100000 + b) || 0; this.grade.set(k, g = Math.min(1, g / VOLL)); } return g; },
  mal(k, c = this.c) { return 1 + MAL[k] * c; },
  ring(aussen, innen) { return aussen + (innen - aussen) * this.c; },   // Umkreis in der Innenstadt enger: dort sieht man nicht so weit, und die Leute sind da, wo man fährt
  sicht(x, z) { const e = this.kam.matrixWorld.elements, a = x - e[12], b = z - e[14], v = Math.hypot(e[8], e[10]) || 1; return -(a * e[8] + b * e[10]) > 0.5 * v * Math.hypot(a, b); },   // vor der Kamera (großzügig, 60° je Seite)
  bleibt(p, px, pz, R) { const d = Math.hypot(p.x - px, p.z - pz); return d < this.ring(R, 170) || (d < this.ring(R, 220) && this.sicht(p.x, p.z)); },   // hinter der Kamera früher weg
  linie(l, o) {   // verläuft ein Weg überwiegend an einer Zone (1) am Dom (2) oder am Prinzipalmarkt (3)? o: erste Stelle der Punkte in l
    let n = 0, da = 0, kern = 0, prinz = 0; for (let i = o; i + 3 < l.length; i += 2) { const d = Math.hypot(l[i + 2] - l[i], l[i + 3] - l[i + 1]), m = Math.max(1, Math.round(d / 15)); for (let k = 0; k < m; k++) { n++; const w = this.an(l[i] + (l[i + 2] - l[i]) * (k + 0.5) / m, l[i + 1] + (l[i + 3] - l[i + 1]) * (k + 0.5) / m); if (w) da++; if (w > 1) kern++; if (w > 2) prinz++; } }
    return !n || da / n <= 0.6 ? 0 : prinz / n > 0.6 ? 3 : kern / n > 0.6 ? 2 : 1;
  },
  an(x, z) { const a = Math.floor((x - 9) / FELD), b = Math.floor((x + 9) / FELD), c = Math.floor((z - 9) / FELD), d = Math.floor((z + 9) / FELD); let w = 0; for (let i = a; i <= b; i++) for (let j = c; j <= d; j++) w = Math.max(w, this.zonen.get(i * 100000 + j) || 0); return w; },
  hinter(b, l) {   // fährt dicht vor diesem Rad ein anderes in dieselbe Richtung? Dann langsamer, sonst stecken Räder ineinander
    if (b.gh === undefined) return false; const s = -Math.sin(b.h), c = -Math.cos(b.h); for (const o of l) { const x = o.x - b.x; if (x > 3 || x < -3 || o === b) continue; const z = o.z - b.z; if (z > 3 || z < -3) continue; const a = x * s + z * c; if (a > 0 && a < 2.8 && Math.abs(x * c - z * s) < 0.7 && Math.cos(o.h - b.h) > 0.7) return true; } return false;
  },
  dazu(key, l) { return PLATZ[key] ? [...l, ...PLATZ[key].map(q => Object.assign([...q], { platz: true }))] : l; }
};
export function teilweise(im) { for (const q of [im.instanceMatrix, im.instanceColor]) if (q) { q.clearUpdateRanges(); if (im.count) { q.addUpdateRange(0, im.count * q.itemSize); q.needsUpdate = true; } } }   // nur belegte Plätze zur Grafikkarte

const zufall = n => { n = Math.imul(n ^ (n >>> 15), 0x2c1b3c6d); n = Math.imul(n ^ (n >>> 12), 0x297a2d39); return ((n ^ (n >>> 15)) >>> 0) / 4294967296; };
const ausText = s => { let h = 0x811c9dc5; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 0x01000193); return zufall(h); };
let X = null, kanten = new Map();

export const REGLER = {
  w: { ...VORGABE }, STUFEN, reiter: 'spiel',
  laden() { try { const g = JSON.parse(localStorage.getItem(KEY) || 'null'); if (g) for (const k in VORGABE) { const n = Math.round(+g[k]); if (n >= 0 && n <= (STUFEN[k] ? 4 : 1)) this.w[k] = n; } } catch (e) { } },
  init(x) { X = x; X.GROSS.an = !!this.w.bus; X.SZ.darf = a => this.szene(a); this.menue(); },
  faktor(k) { return STUFEN[k][this.w[k]]; },
  setz(k, v) { v = +v; if (this.w[k] === v) return; this.w[k] = v; try { localStorage.setItem(KEY, JSON.stringify(this.w)); } catch (e) { } this.zeigen(); if (k === 'bus') X.GROSS.an = !!v; else X.neu(k); },
  // ---------------------------------------------------------- Verkehr, Fußgänger, Radfahrer
  // Im Mehrspieler fahren für alle dieselben Autos: weniger = ein fester Teil davon wird nicht gezeigt, mehr = die Obergrenze der Anzeige steigt
  grenze(k, cap) { return Math.round(cap * Math.max(1, this.faktor(k))); },
  sieb(l, k, mp) { const f = this.faktor(k), ohne = k === 'auto' && !this.w.lkw; if (!ohne && (!mp || f >= 1)) return l; return l.filter(c => !(ohne && c.gr) && (!mp || f >= 1 || (c.kl0 ??= ausText(c.key)) < f)); },
  // Dichter Verkehr rückt näher heran und nimmt vor allem die größeren Straßen
  ring() { return this.w.auto === 4 ? [230, 400, 430] : this.w.auto === 3 ? [270, 440, 470] : [300, 480, 520]; },   // einsetzen von/bis, entfernen ab (m)
  gross: e => e.v < 3 ? 0.03 : e.v < 9 && e.lanes < 2 ? 0.12 : e.v < 12.5 && e.lanes < 2 ? 0.45 : 1,
  nimmt(e) { return this.w.auto > 2 ? Math.random() < this.gross(e) : e.v < 3 ? Math.random() >= 0.8 : !(e.v < 9 && e.lanes < 2 && Math.random() < 0.5); },   // Straße zum Einsetzen; bis Normal wie bisher
  weiter(nx, E) { if (this.w.auto < 3 || nx.length < 2) return nx[Math.floor(Math.random() * nx.length)]; let s = 0; for (const [j] of nx) s += this.gross(E[j]); s *= Math.random(); for (const q of nx) if ((s -= this.gross(E[q[0]])) < 0) return q; return nx[nx.length - 1]; },   // Abbiegen
  her(c, warm, px, pz, ort) { if (this.w.auto < 3 || !warm) return true; const o = ort(c); return o.dx * (px - o.x) + o.dz * (pz - o.z) > 0 || Math.random() < 0.25; },   // außer Sicht eingesetzte Autos fahren meist auf den Spieler zu, sonst leert sich die Mitte
  platz(c, l, ort) { if (c.gr && !this.w.lkw) return false; const o = ort(c); for (const q of l) if (Math.abs(q.x - o.x) < 9 && Math.abs(q.z - o.z) < 9) return false; c.x = o.x; c.z = o.z; return true; },   // nicht in ein anderes Auto hinein einsetzen
  // Vordermann auch hinter der nächsten Einmündung sehen, sonst fahren die Autos bei dichtem Verkehr vor Ampeln ineinander
  merken(l) { kanten.clear(); for (const c of l) { const k = c.e * 2 + (c.dir > 0 ? 1 : 0), a = kanten.get(k); if (a) a.push(c); else kanten.set(k, [c]); } },
  vorn(c, E) { if (!c.pe || c.bus) return 1e9; let d = E[c.e].L - c.s; for (let k = c.i + 1; k < c.pe.length && d < 24; k++) { let m = 1e9; for (const o of kanten.get(c.pe[k] * 2 + (c.pr[k] > 0 ? 1 : 0)) || []) if (o !== c && !o.gr && o.s < m) m = o.s; if (m < 1e9) return d + m; d += E[c.pe[k]].L; } return 1e9; },
  // Ab Stufe Viel: warten, wenn an einer Einmündung gerade jemand quer vor der Haube fährt; nach 4 s weiter, damit sich nichts verkeilt
  quer(c, l, dt) {
    if (this.w.auto < 3 || c.dx === undefined || c.gr) return false; if (c.qa > 0) { c.qa -= dt; return false; } const w = 1.6 + c.v * 0.12;
    for (const o of l) { const x = o.x - c.x, z = o.z - c.z; if (o === c || o.dx === undefined || Math.abs(x) > 14 || Math.abs(z) > 14 || Math.abs(o.dx * c.dx + o.dz * c.dz) > 0.8 || o.v < 0.3) continue; const vx = x + o.dx * o.v * 0.7, vz = z + o.dz * o.v * 0.7, vor = (a, b) => { const al = a * c.dx + b * c.dz; return al > 2 && al < 7 + c.v * 0.6 && Math.abs(-a * c.dz + b * c.dx) < w + 1; };
      if (vor(x, z) || vor(vx, vz)) { const gegen = -x * o.dx - z * o.dz, seit = Math.abs(x * o.dz - z * o.dx); if (gegen > 2 && gegen < 7 + o.v * 0.6 && seit < 2.6 && (o.qt > 0 || c.vf > o.vf)) continue; c.qt = (c.qt || 0) + dt; if (c.qt > 4) { c.qt = 0; c.qa = 3; return false; } return true; } }
    c.qt = 0; return false;
  },
  parkt(i) { return this.w.park === 4 || zufall(Math.imul(i + 1, 0x9e3779b1)) < this.faktor('park'); },
  szene(a) { const s = SZENE[a]; return s ? !!this.w[s] : a === 'panne' ? !!this.w.szenen : !!this.w.szenen && this.w.fuss > 0; },
  // ---------------------------------------------------------- Menü
  menue() {
    const T = $('gtabs'), l = [...T.children]; T.addEventListener('click', e => { const b = e.target.closest('button'); if (b) this.zu(b.dataset.r); });
    T.addEventListener('keydown', e => { const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.code]; if (!d) return; e.preventDefault(); e.stopPropagation(); const s = l.filter(b => !b.hidden), n = s[(s.findIndex(b => b.dataset.r === this.reiter) + d + s.length) % s.length]; this.zu(n.dataset.r); n.focus(); });
    for (const q of document.querySelectorAll('#gmenu [data-stufe]')) q.addEventListener('click', e => { const b = e.target.closest('button'); if (b) this.setz(q.dataset.stufe, [...q.children].indexOf(b)); });
    for (const q of document.querySelectorAll('#gmenu [data-schalter]')) q.addEventListener('change', () => this.setz(q.dataset.schalter, q.checked ? 1 : 0));
    this.zeigen();
  },
  zeigen() { for (const q of document.querySelectorAll('#gmenu [data-stufe]')) [...q.children].forEach((b, i) => b.setAttribute('aria-pressed', i === this.w[q.dataset.stufe])); for (const q of document.querySelectorAll('#gmenu [data-schalter]')) q.checked = !!this.w[q.dataset.schalter]; },
  auf() {   // Menü geöffnet: Reiter ohne Inhalt (etwa Debug) weglassen
    const S = [...document.querySelectorAll('#gmenu .mbody>section[data-r]')]; for (const s of S) s.classList.add('da'); for (const b of $('gtabs').children) b.hidden = !S.some(s => s.dataset.r === b.dataset.r && getComputedStyle(s).display !== 'none');
    const da = [...$('gtabs').children].some(b => b.dataset.r === this.reiter && !b.hidden); this.zu(da ? this.reiter : 'spiel');
  },
  zu(r) { this.reiter = r; for (const s of document.querySelectorAll('#gmenu .mbody>section[data-r]')) s.classList.toggle('da', s.dataset.r === r); for (const b of $('gtabs').children) { const an = b.dataset.r === r; b.setAttribute('aria-selected', an); b.tabIndex = an ? 0 : -1; if (an) for (const w of [0, 200]) setTimeout(() => { if (this.reiter === r) b.scrollIntoView({ block: 'center', inline: 'center' }); }, w); } document.querySelector('#gmenu .mbody').scrollTop = 0; }
};
REGLER.laden();
