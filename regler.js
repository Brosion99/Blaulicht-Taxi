// Reiter im Menü und Regler für das Leben in der Stadt (Nutzer 30.12.: „gestalte die einstellungen auch etwas um ... Als reiter“, „dichte geparkter pkw“, „dichte des
// verkehrs in 5 schritten“, „Busverkehrs, sowie müllabfuhr und paketvoten etc. sollen an/abschaltbar sein“, „Fußgänger/radfahrerdichte ebenfalls in 5 stufen“).
// Gilt je Gerät (localStorage sm_dichte), nicht im Spielstand. Stufe 2 von 0 bis 4 ist die bisherige Menge, bei geparkten Autos ist es Stufe 4 (alle aus dem Luftbild).
const KEY = 'sm_dichte', $ = id => document.getElementById(id);
export const STUFEN = { park: [0, 0.25, 0.5, 0.75, 1], auto: [0, 0.5, 1, 2.2, 5], fuss: [0, 0.5, 1, 1.8, 3], rad: [0, 0.5, 1, 1.8, 3] };
const VORGABE = { park: 4, auto: 2, fuss: 2, rad: 2, bus: 1, lkw: 1, muell: 1, paket: 1, liefer: 1, szenen: 1 };
const SZENE = { muell: 'muell', paket: 'paket', lieferung: 'liefer', umzug: 'liefer' };   // übrige Szenen: Leute auf der Straße (Schalter szenen)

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
