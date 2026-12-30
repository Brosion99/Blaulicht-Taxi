// Lern-PC im Wachraum (Nutzer 29.12.2026): Straßennamen auf einer 2D-Karte lernen. Vier Übungen: Straße finden, Straße benennen, Fehler wiederholen,
// Weg von X nach Y mit Straßennamen beschreiben. Gewusste Straßen werden grün und bekommen ihren Namen auf die Karte.
// Gespeichert wird nach Straßennamen (sm_lernpc). Der Stand für die Errungenschaften (beste, wege) bleibt beim Zurücksetzen erhalten.
import { an as ideeAn, BLITZ } from './ideen.js';   // eigene Ideen (Nutzer 30.12.)
import { DEBUG } from './debug.js';
import { WASSER } from './lernkarte.js';
const KEY = 'sm_lernpc', el = (n, k, t) => { const e = document.createElement(n); if (k) e.className = k; if (t !== undefined) e.textContent = t; return e; };
const klemm = (x, a, b) => Math.max(a, Math.min(b, x)), wahl = l => l[Math.floor(Math.random() * l.length)], anz = (n, e, m) => `${n} ${n === 1 ? e : m}`;
const FEHLT = /^(Burger King|Perfect Wash|Tiefgeragen|Zufahrt |Stützpunkt|Preußenstadion|Tierheim|Lehrerparkplatz|Sankt Franziskus-Hospital|Geländefahr|P\+R|dock14|Kunsthaus|Titus Aachen|Siegelkammer|Zum Mexikaner|Kreuzgang|Umweltspur|Überflieger|Am GAD-Parkhaus|Feuerwehr Straße|Ziegen-Kreisel)/;   // Zufahrten und Betriebe aus den Kartendaten, keine Straßennamen
const NUMMER = /^[AB] \d/, OHNE = /^([KL] \d|Anschluss)/;   // Autobahn und Bundesstraße lassen sich beim Weg nennen; Kreisstraßennummern und Rampen nur überfahren
const FARBE = { grund: '#101b2f', gebiet: '#182742', wasser: '#2d5f8f', fern: '#2c3a55', neben: '#51648a', klick: '#c9d6ec', auto: '#e0913a', bund: '#cdb25a', gut: '#43d675', frage: '#ffd23f', falsch: '#ff6a5c', wahl: '#5fd9ff' };
const ABSTAND = [2, 5, 11], LAENGEN = [['Kurz', 1, 2], ['Mittel', 3, 4], ['Lang', 5, 8]];

// ------------------------------------------------------------ Schreibweise
const glatt = s => s.toLowerCase().replace(/ß/g, 'ss').replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').normalize('NFD').replace(/[\u0300-\u036f]/g, '')
  .replace(/str\.|str(?![a-z])/g, 'strasse').replace(/(^|[ -])pl\./g, '$1platz').replace(/pl\.$/, 'platz').replace(/(^|[ -])(st\.|skt\.?)/g, '$1sankt').replace(/(^|[ -])v\. ?/g, '$1von').replace(/[^a-z0-9]/g, '').replace(/str(asse|ase|sse|asee|aase|assse|aße|asses)$/, 'strasse');
const ENDUNG = /(strasse|weg|platz|allee|ring|stiege|gasse|kamp|damm|wall|heide|hof|ufer|markt|pfad|esch|busch|berg|tor)$/, stamm = g => { const r = g.replace(ENDUNG, ''); return r.length > 1 ? r : g; };
function abstand(a, b, max = 4) {   // Tippfehler zählen: einfügen, weglassen, ersetzen, zwei Nachbarn vertauschen
  if (Math.abs(a.length - b.length) > max) return max + 1; let v = null, p = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) { const c = [i]; let m = i; for (let j = 1; j <= b.length; j++) { let q = Math.min(p[j] + 1, c[j - 1] + 1, p[j - 1] + (a[i - 1] !== b[j - 1])); if (v && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) q = Math.min(q, v[j - 2] + 1); c[j] = q; if (q < m) m = q; } if (m > max) return max + 1; v = p; p = c; }
  return p[b.length];
}
const erlaubt = g => { const n = stamm(g).length; return n < 4 ? 0 : n < 7 ? 1 : n < 11 ? 2 : 3; };   // wie viele Tippfehler im eigentlichen Namen „fast richtig“ sind
const platt = g => g.replace(/([aou])e/g, '$1');   // ü als u getippt oder ein e zu viel: kein Fehler
function naehe(e, g) {   // Abstand der Eingabe zum Namen; Vertipper in der Endung (Strase, Wge) zählen kaum, damit sie dem Namen keinen Spielraum nehmen
  if (e === g) return 0; if (Math.abs(e.length - g.length) > 5) return 9; let d = Math.min(abstand(e, g), abstand(platt(e), platt(g)) + 0.25); const m = g.match(ENDUNG); if (!m || m.index < 2) return d;
  const E = m[0], s = platt(g.slice(0, m.index)); for (let n = Math.max(1, E.length - 2); n <= E.length + 2 && n < e.length; n++) { const q = abstand(e.slice(-n), E, 2); if (q <= (E.length > 5 ? 2 : 1)) d = Math.min(d, abstand(platt(e.slice(0, -n)), s) + 0.25 + q * 0.2); } return d;
}
const passtZu = (d, g) => Math.floor(d) <= erlaubt(g);

const UMBENANNT = {'Lüderitzweg': 'Rotkehlchenweg', 'Woermannweg': 'Zaunkönigweg'};   // alter Name: neuer Name, seit 30.12. im Spiel
export const LERNPC = {
  ...BLITZ, offen: false, X: null, S: null, F: new Set(), B: new Set(), K: new Set(), W: new Map(), z: 0, beste: 0, wege: 0, art: '', zuende: null,   // F gefunden, B benannt, K je gewusst, W Fehlerkartei: Name -> [Stufe, fällig bei Frage z]; beste = je gewusste Straßen, wege = Wege ohne Tipp
  wahlen: { teile: null, haupt: true, laenge: 0 }, v: { x: 0, z: 0, sc: 0.1 },
  init(X) { this.X = X; let g = null; try { g = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) { } if (g && typeof g === 'object') this.lesen(g); },   // X: { welt(), gebiete(), ton() } aus game.js
  // ---------------------------------------------------------- Speichern
  lesen(g) {
    const l = q => Array.isArray(q) ? q.filter(n => typeof n === 'string').map(n => UMBENANNT[n] || n) : [], n = q => Number.isFinite(q) && q > 0 ? Math.floor(q) : 0; this.F = new Set(l(g.F)); this.B = new Set(l(g.B)); this.K = new Set([...l(g.K), ...this.F, ...this.B]);
    this.W = new Map((Array.isArray(g.W) ? g.W : []).filter(q => Array.isArray(q) && typeof q[0] === 'string').map(q => [UMBENANNT[q[0]] || q[0], [klemm(n(q[1]), 0, 2), n(q[2])]])); this.z = n(g.z); this.beste = Math.max(n(g.beste), this.K.size); this.wege = n(g.wege); this.blitz = n(g.blitz); this.neu = Array.isArray(g.neu) ? g.neu : null;
    if (g.wahlen && typeof g.wahlen === 'object') this.wahlen = { teile: Array.isArray(g.wahlen.teile) && g.wahlen.teile.length ? l(g.wahlen.teile) : null, haupt: g.wahlen.haupt !== false, laenge: klemm(n(g.wahlen.laenge), 0, 2) };
  },
  stand() { return { F: [...this.F], B: [...this.B], K: [...this.K].filter(n => !this.F.has(n) && !this.B.has(n)), W: [...this.W].map(([n, q]) => [n, ...q]), z: this.z, beste: this.beste, wege: this.wege, blitz: this.blitz, neu: this.neu || undefined, wahlen: this.wahlen }; },
  sichern() { if (DEBUG.an) return; try { localStorage.setItem(KEY, JSON.stringify(this.stand())); } catch (e) { } },
  debug(an) { if (an === !!this.echt) return; if (an) { this.echt = this.stand(); this.lesen({ beste: 300, wege: 30, wahlen: this.wahlen }); } else { const g = this.echt; this.echt = null; this.lesen(g); } },   // Debug-Modus: eigener Stand, danach gilt wieder der echte
  // Teil des Spielstand-Codes: Straßen als Bitfeld in der Reihenfolge von world.json, mit Prüfwert der Liste. Passt sie nicht (andere Kartenfassung), zählen nur beste und wege.
  sig() { /* mit den alten Namen gerechnet, sonst gälten alte Codes nicht mehr */ const NEU = Object.fromEntries(Object.entries(UMBENANNT).map(([a, b]) => [b, a])); const S = this.X.welt().streets; let h = 7; for (const s of S) { const n = NEU[s.n] || s.n; for (let i = 0; i < n.length; i++) h = Math.imul(h, 31) + n.charCodeAt(i) | 0; } return h; },
  code() {
    const W = this.X.welt(), d = this.echt ? { ...this.echt, K: [...this.echt.K, ...this.echt.F, ...this.echt.B] } : { ...this.stand(), K: [...this.K] }, a = [d.beste, d.wege]; if (!W || !d.K.length && !d.W.length) return { lp: a };
    const nr = new Map(W.streets.map((s, i) => [s.n, i])), bits = l => { const b = new Uint8Array(Math.ceil(W.streets.length / 8)); let m = 0; for (const n of l) { const i = nr.get(n); if (i === undefined) continue; b[i >> 3] |= 1 << (i & 7); m = Math.max(m, (i >> 3) + 1); } return btoa(String.fromCharCode(...b.subarray(0, m))).replace(/=+$/, ''); };
    return { lp: [...a, this.sig(), bits(d.F), bits(d.B), bits(d.K), d.W.flatMap(q => nr.has(q[0]) ? [nr.get(q[0]), q[1]] : [])] };
  },
  dazu(a) {   // immer das Höhere behalten; vor dem Laden der Stadt bleibt der Straßenteil bis zum ersten Öffnen liegen
    if (!Array.isArray(a)) return; const n = q => Number.isFinite(q) && q > 0 ? Math.floor(q) : 0; this.beste = Math.max(this.beste, n(a[0])); this.wege = Math.max(this.wege, n(a[1])); if (a.length > 5) this.neu = a; if (this.X.welt()) this.einlesen(); this.sichern();
  },
  einlesen() {
    const a = this.neu; if (!a) return; this.neu = null; if (a[2] !== this.sig()) return; const S = this.X.welt().streets, l = t => { try { const b = atob(String(t)), r = []; for (let i = 0; i < b.length * 8 && i < S.length; i++) if (b.charCodeAt(i >> 3) >> (i & 7) & 1) r.push(S[i].n); return r; } catch (e) { return []; } };
    for (const n of l(a[3])) this.F.add(n); for (const n of l(a[4])) this.B.add(n); for (const n of [...l(a[5]), ...this.F, ...this.B]) this.K.add(n); const w = Array.isArray(a[6]) ? a[6] : []; for (let i = 0; i + 1 < w.length; i += 2) if (S[w[i]] && !this.W.has(S[w[i]].n)) this.W.set(S[w[i]].n, [klemm(w[i + 1] | 0, 0, 2), this.z]); this.beste = Math.max(this.beste, this.K.size);
  },
  gewusst(n) { if (this.K.has(n)) return; this.K.add(n); this.beste++; },
  fehler(n) { this.W.set(n, [0, this.z + ABSTAND[0]]); this.sichern(); },
  loeschen(was) { if (was === 'f' || was === 'alles') this.F.clear(); if (was === 'b' || was === 'alles') this.B.clear(); if (was === 'w' || was === 'alles') this.W.clear(); this.sichern(); },   // K, beste und wege bleiben: Errungenschaften gehen nicht verloren

  // ---------------------------------------------------------- Straßen vorbereiten (beim ersten Öffnen)
  bereiten() {
    if (this.S) return; const W = this.X.welt(), G = this.X.gebiete(); this.einlesen();
    this.S = W.streets.map((s, i) => {
      const p = new Path2D(), bb = [1e9, 1e9, -1e9, -1e9]; let len = 0, br = 0, lang = null, ll = -1; const orte = new Map();
      for (const l of s.l) { let L = 0; br = Math.max(br, l[0]); for (let k = 1; k < l.length; k += 2) { const x = l[k], z = l[k + 1]; k > 1 ? p.lineTo(x, z) : p.moveTo(x, z); bb[0] = Math.min(bb[0], x); bb[1] = Math.min(bb[1], z); bb[2] = Math.max(bb[2], x); bb[3] = Math.max(bb[3], z);
        if (k > 1) { const dx = x - l[k - 2], dz = z - l[k - 1], d = Math.hypot(dx, dz), n = Math.max(1, Math.round(d / 80)); L += d; for (let q = 0; q < n; q++) { const g = this.ort(G, x - dx * (q + 0.5) / n, z - dz * (q + 0.5) / n); if (g >= 0) orte.set(g, (orte.get(g) || 0) + d / n); } } } len += L; if (L > ll) { ll = L; lang = l; } }
      const art = s.x || NUMMER.test(s.n) || OHNE.test(s.n) || FEHLT.test(s.n) || len < 25 ? 0 : /^(primary|secondary|tertiary)$/.test(s.k) || (s.p || 0) >= 12 ? 2 : 1;   // 2 = Haupt- und bekannte Straßen (viele Geschäfte, Lokale, Schulen)
      return { i, n: s.n, k: s.k, l: s.l, p, bb, len, br, art, lang, ll, ...this.kern(s.l, bb), g: glatt(s.n), orte: [...orte].filter(q => q[1] > 200 || q[1] > len * 0.25).sort((a, b) => b[1] - a[1]).map(q => q[0]) };
    });
    this.nach = new Map(this.S.map(s => [s.n, s])); const w = this.wasser = new Path2D(); for (const f of WASSER) for (const r of f) { let x = r[0], z = r[1]; w.moveTo(x, z); for (let k = 2; k < r.length; k += 2) w.lineTo(x += r[k], z += r[k + 1]); w.closePath(); }
    this.netzen(W);
  },
  kern(l, bb) {   // Hauptteil einer Straße für Ausschnitt und Beschriftung: einige Namen gibt es am Stadtrand noch einmal, weit weg vom Rest (Wolbecker Straße). Teile bis 150 m Abstand gehören zusammen, dazu Teile ab 40 % der Länge.
    if (l.length < 2 || bb[2] - bb[0] < 600 && bb[3] - bb[1] < 600) return { hb: bb }; const K = l.map(q => { const b = [1e9, 1e9, -1e9, -1e9]; let L = 0; for (let k = 1; k < q.length; k += 2) { b[0] = Math.min(b[0], q[k]); b[1] = Math.min(b[1], q[k + 1]); b[2] = Math.max(b[2], q[k]); b[3] = Math.max(b[3], q[k + 1]); if (k > 1) L += Math.hypot(q[k] - q[k - 2], q[k + 1] - q[k - 1]); } return { q, b, L }; });
    const offen = new Set(K), T = []; while (offen.size) { const [a] = offen; offen.delete(a); const t = [a]; for (const c of t) for (const d of offen) if (d.b[0] < c.b[2] + 150 && d.b[2] > c.b[0] - 150 && d.b[1] < c.b[3] + 150 && d.b[3] > c.b[1] - 150) { offen.delete(d); t.push(d); } T.push([t, t.reduce((m, c) => m + c.L, 0)]); }
    const m = Math.max(...T.map(t => t[1])), g = T.filter(t => t[1] >= m * 0.4).flatMap(t => t[0]), hb = [Math.min(...g.map(c => c.b[0])), Math.min(...g.map(c => c.b[1])), Math.max(...g.map(c => c.b[2])), Math.max(...g.map(c => c.b[3]))];
    const ab = Math.max(...g.map(c => c.L)) * 0.4, mitte = c => Math.hypot(c.b[0] + c.b[2] - hb[0] - hb[2], c.b[1] + c.b[3] - hb[1] - hb[3]), a = g.filter(c => c.L >= ab).sort((c, d) => mitte(c) - mitte(d))[0]; return { hb, lang: a.q, ll: a.L };   // Name möglichst mittig
  },
  ort(G, x, z) { for (let i = 0; i < G.l.length; i++) { const L = G.l[i]; if (x < L.bb[0] || x > L.bb[2] || z < L.bb[1] || z > L.bb[3]) continue; for (const r of L.r) { let c = false; for (let a = 0, b = r.length - 2; a < r.length; b = a, a += 2) if ((r[a + 1] > z) !== (r[b + 1] > z) && x < (r[b] - r[a]) * (z - r[a + 1]) / (r[b + 1] - r[a + 1]) + r[a]) c = !c; if (c) return i; } } return -1; },
  nennbar: s => s.art > 0 || NUMMER.test(s.n),
  netzen(W) {   // welche Straßen treffen sich? Aus dem Fahrnetz (gemeinsame Kreuzung), damit Brücken nicht als Kreuzung gelten. Knoten hier = zusammenhängendes Stück einer Straße.
    const S = this.S, st = this.st = [], von = new Map(), an = new Map(), glied = [], finde = a => { while (von.get(a) !== a) a = von.get(a); return a; }, dazu = (k, w) => { let l = an.get(k); if (!l) an.set(k, l = []); l.push(w); };
    W.net.forEach((e, i) => { const si = (W.netn || [])[i] ?? -1, s = S[si]; if (s && this.nennbar(s)) { const a = si + '_' + e[0], b = si + '_' + e[1]; for (const q of [a, b]) if (!von.has(q)) von.set(q, q); von.set(finde(a), finde(b)); } else { let L = 0; for (let k = 6; k + 3 < e.length; k += 2) L += Math.hypot(e[k + 2] - e[k], e[k + 3] - e[k + 1]); if (s && /^Anschluss/.test(s.n)) L *= 0.25; glied.push([e[0], e[1], L]); } });
    const nr = new Map(), amKnoten = new Map(); for (const k of von.keys()) { const r = finde(k), [si, kn] = k.split('_').map(Number); let c = nr.get(r); if (c === undefined) { nr.set(r, c = st.length); st.push({ s: S[si], zu: new Set() }); } let l = amKnoten.get(kn); if (!l) amKnoten.set(kn, l = new Set()); l.add(c); }
    const paar = (a, b) => { if (a !== b) { st[a].zu.add(b); st[b].zu.add(a); } }; for (const l of amKnoten.values()) for (const a of l) for (const b of l) if (a < b) paar(a, b);
    for (const [a, b, L] of glied) { dazu(a, [b, L]); dazu(b, [a, L]); }   // namenlose Verbindungen bis 250 m (Rampen bis 1 km) zählen als Anschluss
    for (const [k, l] of amKnoten) { if (!an.has(k)) continue; const d = new Map([[k, 0]]), q = [k]; while (q.length) { q.sort((a, b) => d.get(b) - d.get(a)); const a = q.pop(); if (a !== k && amKnoten.has(a)) { for (const x of l) for (const y of amKnoten.get(a)) paar(x, y); continue; } for (const [b, L] of an.get(a) || []) { const n = d.get(a) + L; if (n < 250 && n < (d.get(b) ?? 1e9)) { d.set(b, n); if (!q.includes(b)) q.push(b); } } } }
    const da = new Set(st.map(c => c.s.i)), rest = S.filter(s => this.nennbar(s) && !da.has(s.i)); for (const s of rest) st.push({ s, zu: new Set() });   // Gassen und Wege, die im Fahrnetz fehlen: wer sie auf 6 m berührt, grenzt an
    const erst = new Map(); st.forEach((c, i) => { const l = erst.get(c.s.i); if (l) l.push(i); else erst.set(c.s.i, [i]); }); this.stueck = erst;
    for (const s of rest) for (const t of S) { if (t === s || !erst.has(t.i) || t.bb[0] > s.bb[2] + 6 || t.bb[2] < s.bb[0] - 6 || t.bb[1] > s.bb[3] + 6 || t.bb[3] < s.bb[1] - 6) continue; if (this.beruehrt(s, t) || this.beruehrt(t, s)) for (const b of erst.get(t.i)) paar(erst.get(s.i)[0], b); }
  },
  beruehrt(a, b) { for (const l of a.l) for (const k of [1, l.length - 2]) if (this.fern(b, l[k], l[k + 1]) < 6) return true; return false; },   // Ende von a an b
  fern(s, x, z) { let m = 1e9; for (const l of s.l) for (let i = 1; i + 3 < l.length; i += 2) { const dx = l[i + 2] - l[i], dz = l[i + 3] - l[i + 1], t = klemm(((x - l[i]) * dx + (z - l[i + 1]) * dz) / (dx * dx + dz * dz || 1), 0, 1), d = Math.hypot(x - l[i] - t * dx, z - l[i + 1] - t * dz); if (d < m) m = d; } return m; },
  nachbarn(s) { const r = new Set(); for (const c of this.stueck.get(s.i) || []) for (const b of this.st[c].zu) if (this.st[b].s !== s) r.add(this.st[b].s); return [...r]; },

  // ---------------------------------------------------------- Auswahl
  // gewählte Stadtteile: ohne eigene Auswahl gilt die des Spiels (Einsätze); sind alle gewählt, zählen auch Straßen außerhalb
  teile() { const G = this.X.gebiete(), w = this.wahlen.teile, on = w ? new Set(G.l.filter(L => L.use && w.includes(L.n)).map(L => L.i)) : new Set(G.on); return on.size ? on : new Set(G.on); },
  alleTeile() { return this.X.gebiete().l.filter(L => L.use).length; },
  imGebiet(s, on) { return on.size >= this.alleTeile() || s.orte.some(o => on.has(o)); },
  menge() { const on = this.teile(); return this.S.filter(s => s.art >= (this.wahlen.haupt ? 2 : 1) && this.imGebiet(s, on)); },
  gebietName() { const n = this.teile().size, a = this.alleTeile(); return n >= a ? `alle (${a})` : `${n} von ${a} gewählt`; },
  waehlen() {   // dieselbe Ansicht wie für die Einsätze (game.js openDistMenu), mit eigener Auswahl
    const G = this.X.gebiete(), on = this.teile(), m = this.wahlen.haupt ? 2 : 1, je = new Map(); for (const s of this.S) if (s.art >= m) for (const o of s.orte) { const q = je.get(o) || [0, 0]; q[0]++; if (this.K.has(s.n)) q[1]++; je.set(o, q); }
    this.X.teile({ on, info: L => { const [n, k] = je.get(L.i) || [0, 0]; return k ? ` ${k} von ${n} Straßen gewusst` : ` ${anz(n, 'Straße', 'Straßen')}`; }, zu: () => {
      const gleich = on.size === G.on.size && [...on].every(i => G.on.has(i)); this.wahlen.teile = gleich ? null : G.l.filter(L => on.has(L.i)).map(L => L.n); this.sichern(); this.start(); this.heim.querySelector('.lgeb').focus(); } });
  },
  kasten(l) { const b = [1e9, 1e9, -1e9, -1e9]; for (const s of l) { b[0] = Math.min(b[0], s.hb[0]); b[1] = Math.min(b[1], s.hb[1]); b[2] = Math.max(b[2], s.hb[2]); b[3] = Math.max(b[3], s.hb[3]); } return b; },
  // Eingabe mit einer Straße vergleichen: genau, fast (Tippfehler), endung (nur Straße/Weg/Platz falsch oder vergessen), falsch (andere = gemeinte Straße, falls es sie gibt)
  vergleich(text, s) {
    const e = glatt(text); if (e === s.g) return { art: 'genau' }; const d = naehe(e, s.g); let andere = null, ad = 9; for (const t of this.S) { if (t === s || !this.nennbar(t)) continue; const q = naehe(e, t.g); if (q < ad && passtZu(q, t.g)) { ad = q; andere = t; } }
    if (passtZu(d, s.g) && ad > 0) return { art: 'fast' };   // nur wer eine andere Straße genau richtig schreibt, meint auch diese
    if (andere && !ad) return { art: 'falsch', andere }; const a = stamm(e), b = stamm(s.g); if (b !== s.g && abstand(a, b) <= Math.min(1, erlaubt(s.g))) return { art: 'endung', fehlt: a === e }; return { art: 'falsch', andere };
  },

  // ---------------------------------------------------------- Oberfläche
  oeffnen() {
    if (this.offen) return; this.offen = true; this.seit = performance.now(); if (!this.ui) this.bauen(); addEventListener('keydown', this.taste, true); this.ui.style.display = 'flex'; this.passen(); this.bereiten(); this.start();
  },
  schliessen() { if (!this.offen) return; this.offen = false; clearTimeout(this.weiterT); this.art = ''; removeEventListener('keydown', this.taste, true); if (this.ui.contains(document.activeElement)) document.activeElement.blur(); this.ui.style.display = 'none'; this.sichern(); if (this.zuende) this.zuende(); },
  bauen() {
    document.head.append(el('style', '', STIL)); const u = this.ui = el('div'); u.id = 'lpc'; u.setAttribute('role', 'dialog'); u.setAttribute('aria-modal', 'true'); u.setAttribute('aria-label', 'Straßennamen lernen');
    const knopf = (t, k, f) => { const b = el('button', k, t); b.type = 'button'; b.onclick = f; return b; }; this.knopf = knopf;
    const h = this.heim = el('div', 'lheim'), s = this.spiel = el('div', 'lspiel'), k = this.leiste = el('div', 'lkopf'); this.frage = el('div', 'lfrage'); this.zurB = knopf('Übungen', 'lzur', () => this.start()); this.zahl = el('div', 'lzahl');
    const F = this.form = el('form'), i = this.feld = el('input'), ok = this.okB = el('button', 'lgelb', 'Prüfen'); ok.type = 'submit'; const zu = this.tastB = knopf('', 'ltast', () => i.blur()); zu.title = 'Tastatur einklappen'; zu.setAttribute('aria-label', zu.title); zu.innerHTML = '<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="3" width="20" height="12" rx="2"/><path d="M6 7h.01M10 7h.01M14 7h.01M18 7h.01M8 11h8M9 19l3 3 3-3"/></svg>';
    i.addEventListener('focus', () => { if (!this.finger()) return; F.classList.add('fok'); this.deckt = false; clearTimeout(this.tastT); this.tastT = setTimeout(() => { if (this.offen && document.activeElement === i && !this.tast) { this.deckt = true; this.passen(); } }, 900); this.passen(); });   // meldet der Browser die Tastatur nicht (Vollbild), gilt die untere Hälfte als verdeckt
    i.addEventListener('blur', () => { clearTimeout(this.tastT); F.classList.remove('fok'); this.deckt = false; this.passen(); });
    Object.assign(i, { type: 'text', maxLength: 60, autocomplete: 'off', spellcheck: false, enterKeyHint: 'go' }); i.setAttribute('autocapitalize', 'words'); i.setAttribute('autocorrect', 'off'); i.name = 'lp' + Math.random().toString(36).slice(2); F.autocomplete = 'off'; F.append(i, zu, ok);
    F.onsubmit = e => { e.preventDefault(); const t = i.value.trim(); if (!t) { i.focus(); return; } if (this.art === 'r') this.wegEingabe(t); else this.nenneEingabe(t); };
    this.knoepfe = el('div', 'lkn'); this.meld = el('div', 'lmeld'); this.meld.setAttribute('role', 'status'); this.kette = el('div', 'lkette'); k.append(this.zurB, this.frage, F, this.knoepfe, this.zahl);
    const m = this.feldK = el('div', 'lkarte'), c = this.c = el('canvas'); c.setAttribute('aria-label', 'Karte von Münster'); const z = el('div', 'lzoom'); const zk = (t, n, f) => { const b = knopf(t, '', f); b.setAttribute('aria-label', n); b.title = n; return b; };
    z.append(zk('+', 'Näher heran', () => this.zoom(1.6)), zk('−', 'Weiter weg', () => this.zoom(1 / 1.6)), zk('⤢', 'Ganzes Gebiet zeigen', () => this.ganz())); m.append(c, this.meld, this.kette, z); s.append(k, m); u.append(h, s); document.body.append(u);
    for (const a of ['pointerdown', 'pointermove', 'pointerup', 'wheel', 'touchstart', 'touchmove']) u.addEventListener(a, e => e.stopPropagation(), { passive: true });
    u.addEventListener('click', e => { if (performance.now() - this.seit < 450) { e.stopPropagation(); e.preventDefault(); } }, true);   // Handy: der Fingertipp, der den PC öffnet, soll hier nichts auslösen
    this.taste = e => { if (!this.offen) return; e.stopImmediatePropagation(); const dm = document.getElementById('dmenu'), dan = dm.style.display === 'flex'; if (dan && e.code === 'Escape') { e.preventDefault(); const k = document.getElementById('dok'); if (!k.disabled && !e.repeat) k.click(); return; } if (e.code === 'Escape' && !e.repeat) { e.preventDefault(); if (this.art) this.start(); else this.schliessen(); }
      if (e.code === 'Tab') { const l = [...(dan ? dm : u).querySelectorAll('button,input')].filter(q => q.offsetParent && !q.disabled), n = l.indexOf(document.activeElement); e.preventDefault(); if (l.length) l[(n < 0 ? 0 : n + (e.shiftKey ? -1 : 1) + l.length) % l.length].focus(); } };
    this.zeiger(c); const p = () => this.passen(); addEventListener('resize', p); if (window.visualViewport) { visualViewport.addEventListener('resize', p); visualViewport.addEventListener('scroll', p); }
    if (window.ResizeObserver) new ResizeObserver(() => this.malen()).observe(m);
  },
  // Handy: Die offene Bildschirmtastatur verkleinert die Fläche. Frage und Eingabe bleiben oben, darunter rückt die gefragte Straße in den freien Streifen.
  passen() {
    if (!this.offen) return; const v = window.visualViewport, z = v && v.scale > 1.05, echt = v && !z ? v.height : innerHeight, u = this.ui; if (this.vollB !== innerWidth) { this.vollB = innerWidth; this.voll = 0; } this.voll = Math.max(this.voll, echt);
    const klein = echt < this.voll - 90, tast = this.finger() && document.activeElement === this.feld && (klein || !!this.deckt); if (klein) this.deckt = false; const h = tast && this.deckt ? this.voll * 0.45 : echt;
    u.style.height = h + 'px'; u.style.top = (v && !z ? v.offsetTop : 0) + 'px'; u.classList.toggle('eng', tast || h < 250);
    if (tast && !this.tast) this.vorV = { ...this.v }; const zu = this.tast && !tast; this.tast = tast; if (tast) this.blick(); else if (zu && this.vorV) { this.v = this.vorV; this.vorV = null; }
    const q = this.zuletztP; if (!tast && q && this.art && performance.now() - q[2] < 1500 && this.groesse()[1] > q[3] + 40) this.passt(q[0], q[1]); this.malen();   // die Tastatur geht erst nach dem Einpassen zu
  },
  finger: () => matchMedia('(pointer:coarse)').matches,
  blick() {   // gefragte Straße über der Tastatur: ganz, wenn sie passt, sonst die angetippte Stelle
    const s = this.ziel; if (!s || !this.tast) return; const [w, h] = this.groesse(), m = this.meld.textContent ? this.meld.offsetHeight + 4 : 0, b = s.hb, alt = (this.vorV || this.v).sc, voll = Math.min(w * 0.8 / Math.max(60, b[2] - b[0]), (h - m) * 0.7 / Math.max(40, b[3] - b[1])), sc = klemm(voll, alt * 0.4, Math.max(alt, 0.25)), [x, z] = voll >= sc ? [(b[0] + b[2]) / 2, (b[1] + b[3]) / 2] : this.stelle || this.anker(s, -1e9, 1e9, -1e9, 1e9);
    this.v = { x, z: z + m / 2 / sc, sc }; this.malen();
  },
  fokus() { this.feld.focus({ preventScroll: true }); },
  sag(t, art = '') { this.meld.textContent = t; this.meld.className = 'lmeld ' + art; if (this.tast) this.blick(); },
  kopf(klein, gross, unten = '') { this.frage.textContent = ''; this.frage.append(el('small', '', klein), el('b', '', gross)); if (unten) this.frage.append(el('small', 'lunt', unten)); },
  setzKnoepfe(...l) { this.knoepfe.textContent = ''; for (const [t, f, gelb] of l) this.knoepfe.append(this.knopf(t, gelb ? 'lgelb' : '', f)); },
  eingabe(an, platz = '') { this.form.hidden = !an; this.spiel.classList.toggle('tippt', an); if (an) { this.feld.value = ''; this.feld.placeholder = platz; this.feld.setAttribute('aria-label', platz); } else if (document.activeElement === this.feld) this.feld.blur(); },
  klang(gut) { const a = this.X.ton(); if (!a || a.state !== 'running') return; (gut ? [660, 990] : [220, 175]).forEach((f, i) => { const o = a.createOscillator(), g = a.createGain(), t = a.currentTime + 0.01 + i * 0.09; o.type = 'triangle'; o.frequency.value = f; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.07, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.22); o.connect(g).connect(a.destination); o.start(t); o.stop(t + 0.25); }); },

  // ---------------------------------------------------------- Startseite
  start() {
    clearTimeout(this.weiterT); this.art = ''; this.eingabe(false); this.heim.style.display = ''; this.spiel.style.display = 'none'; const h = this.heim, w = this.wahlen; h.textContent = '';
    const kopf = el('div', 'lhk'); kopf.append(el('h2', '', 'Straßennamen lernen'), this.knopf('Aufstehen', 'lgelb', () => this.schliessen())); h.append(kopf);
    const o = el('div', 'lopt'), ge = el('div', 'lfeld'); ge.append(el('span', '', 'Gebiet'), this.knopf(`Stadtteile: ${this.gebietName()}`, 'lgeb', () => this.waehlen())); o.append(ge);
    const um = el('div', 'lseg'); for (const [t, x] of [['Haupt- und bekannte Straßen', true], ['Alle Straßen', false]]) { const b = this.knopf(t, '', () => { w.haupt = x; this.sichern(); this.start(); }); b.setAttribute('aria-pressed', w.haupt === x); um.append(b); } const uf = el('div', 'lfeld'); uf.append(el('span', '', 'Umfang'), um); o.append(uf); h.append(o);
    const M = this.menge(), n = M.length, f = M.filter(s => this.F.has(s.n)).length, b = M.filter(s => this.B.has(s.n)).length, kn = el('div', 'lkarten'), offen = [...this.W.keys()].filter(q => this.nach.has(q)).length;
    const karte = (art, t, x, st, anteil, aus) => { const q = el('button', 'lk'); q.type = 'button'; q.dataset.art = art; q.disabled = !!aus; q.append(el('b', '', t), el('p', '', x), el('span', '', st)); if (anteil !== null) { const r = el('i'), a = el('i'); a.style.width = anteil * 100 + '%'; r.append(a); q.append(r); } q.onclick = () => this.los(art); return q; };
    kn.append(karte('f', 'Straße finden', '„Wo ist die Straße?“ Klicke sie auf der Karte an.', `${f} von ${n} gefunden`, n ? f / n : 0, !n), karte('b', 'Straße benennen', 'Klicke eine Straße an und tippe ihren Namen ein.', `${b} von ${n} benannt`, n ? b / n : 0, !n),
      karte('w', 'Fehler wiederholen', 'Falsch genannte Straßen kommen wieder, bis sie dreimal sitzen.', offen ? `${anz(offen, 'Straße', 'Straßen')} offen` : 'Keine offenen Fehler', null, !offen), karte('r', 'Weg beschreiben', 'Nenne die Straßen von X nach Y, bis beide verbunden sind.', `${anz(this.wege, 'Weg', 'Wege')} ohne Tipp geschafft`, null, n < 4)); h.append(kn);
    if (ideeAn('blitzrunde')) kn.insertBefore(karte('z', 'Blitzrunde', 'Finde in 60 Sekunden so viele Straßen wie möglich.', this.blitz ? `Bestwert: ${anz(this.blitz, 'Straße', 'Straßen')}` : 'Noch kein Bestwert', null, n < 4), kn.lastChild);
    const wk = kn.lastChild, wr = el('div', 'lkw'); wk.replaceWith(wr);
    const l = el('div', 'lwl'), seg = el('div', 'lseg'); LAENGEN.forEach(([t, a, z], i) => { const q = this.knopf(`${a} bis ${z}`, '', () => { w.laenge = i; this.sichern(); for (const x of seg.children) x.setAttribute('aria-pressed', x === q); }); q.title = t; q.setAttribute('aria-pressed', w.laenge === i); q.disabled = n < 4; seg.append(q); }); l.append(el('span', '', 'Straßen zwischen X und Y'), seg); wr.append(wk, l);
    const r = el('div', 'lreset'), auf = this.knopf('Lernstand zurücksetzen', 'lleise', () => { zeile.hidden = !zeile.hidden; auf.setAttribute('aria-expanded', !zeile.hidden); if (!zeile.hidden) zeile.scrollIntoView({ block: 'nearest' }); }), zeile = el('div', 'lrz'); zeile.hidden = true; auf.setAttribute('aria-expanded', false);
    for (const [was, t] of [['f', `Straße finden (${this.F.size})`], ['b', `Straße benennen (${this.B.size})`], ['w', `Fehler (${this.W.size})`], ['alles', 'Alles']]) { const q = this.knopf(t, '', () => { if (q.dataset.sicher) { this.loeschen(was); this.start(); return; } for (const y of zeile.querySelectorAll('button')) if (y.dataset.sicher) { delete y.dataset.sicher; y.textContent = y.dataset.t; } q.dataset.sicher = 1; q.dataset.t = t; q.textContent = 'Wirklich löschen?'; }); zeile.append(q); } zeile.append(el('small', '', 'Gilt für alle Gebiete. Deine Errungenschaften bleiben.')); r.append(auf, zeile); h.append(r);
  },
  los(art) {
    this.art = art; this.heim.style.display = 'none'; this.spiel.style.display = ''; this.zeig = []; this.ziel = null; this.sperre = false; this.kette.textContent = ''; this.eingabe(false); this.sag(''); this.klickbar = new Set(art === 'w' ? [] : art === 'r' ? this.S.filter(s => this.nennbar(s)) : this.menge()); this.letzte = []; this.gemerkt = new Set(); this.M = this.menge(); this.R = null; this.spiel.classList.toggle('weg', art === 'r'); this.stand2(); this.ganz();
    if (art === 'z') this.blitzStart(); else if (art === 'f') this.findeNaechste(); else if (art === 'b') this.nenneBereit(); else if (art === 'w') this.wiederNaechste(); else this.wegNeu();
  },
  gut() { return this.art === 'f' ? this.F : this.art === 'b' ? this.B : this.art === 'w' ? null : null; },   // grün auf der Karte
  stand2() { if (this.art === 'z') this.zahl.textContent = ''; else if (this.art === 'w') this.zahl.textContent = `Offen: ${this.W.size}`; else if (this.art === 'r') this.zahl.textContent = ''; else { const g = this.gut(); this.zahl.textContent = `${this.M.filter(s => g.has(s.n)).length} / ${this.M.length}`; } },
  spaeter(f, ms) { clearTimeout(this.weiterT); const a = this.art; this.weiterT = setTimeout(() => { if (this.offen && this.art === a) f(); }, ms); },
  ziehe(l) { let q = l.filter(s => !this.letzte.includes(s.n)); if (!q.length) q = l; const s = wahl(q); this.letzte.push(s.n); if (this.letzte.length > 6) this.letzte.shift(); return s; },

  // ---------------------------------------------------------- Straße finden
  findeNaechste() {
    this.stand2(); this.zeig = []; this.sperre = false; const l = this.M.filter(s => !this.F.has(s.n)); if (!l.length) { this.fertig('Alle Straßen gefunden'); return; }
    this.ganz(); this.findeFrage(this.ziehe(l));   // jede Frage beginnt mit dem ganzen Gebiet, sonst verriete der Ausschnitt etwas
  },
  findeFrage(s) { this.ziel = s; this.fehl = 0; this.kopf('Wo ist diese Straße?', s.n, this.art === 'w' ? this.punkte(s) : ''); this.setzKnoepfe(['Weiß ich nicht', () => this.findeLoesung()]); this.malen(); },
  findeKlick(l) {   // l: getroffene Straßen, nächste zuerst
    const s = this.ziel, t = l.find(q => q[0] === s); if (t && t[1] <= l[0][1] + 5) { this.zeig = [[s, 'gut']]; this.richtig(s, 'Richtig!'); return; }
    const x = l[0][0]; this.fehl++; this.klang(false); this.fehlerNotiz(s); this.zeig = [[x, 'falsch']]; if (this.fehl > 2) { this.findeLoesung(`Das ist „${x.n}“. `); return; }
    this.sag(`Das ist „${x.n}“. Noch ${anz(3 - this.fehl, 'Versuch', 'Versuche')}.`, 'schlecht'); this.malen();
  },
  findeLoesung(vor = '') { const s = this.ziel; this.fehlerNotiz(s); this.sperre = true; this.zeig = [...this.zeig.filter(q => q[1] === 'falsch' && q[0] !== s), [s, 'frage']]; this.zeigen(s); this.sag(`${vor}Hier liegt „${s.n}“, ${this.lage(s)}.`, 'info'); this.setzKnoepfe(['Weiter', () => this.weiter(), true]); this.knoepfe.lastChild.focus({ preventScroll: true }); },
  fehlerNotiz(s) { if (this.art === 'w') this.wiederFalsch(s); else this.fehler(s.n); },
  richtig(s, text) {
    this.sperre = true; this.klang(true); this.sag(text, 'gut'); if (this.art === 'w') { this.wiederGut(s); return; } this.gut().add(s.n); this.gewusst(s.n); this.sichern(); this.stand2(); this.malen();
    if (this.art === 'f') { this.setzKnoepfe(['Weiter', () => this.weiter(), true]); this.spaeter(() => this.weiter(), 1100); }
  },
  weiter() { clearTimeout(this.weiterT); this.sag(''); if (this.art === 'f') this.findeNaechste(); else if (this.art === 'w') this.wiederNaechste(); else if (this.art === 'b') this.nenneBereit(); },
  fertig(t) { this.ziel = null; this.sperre = true; this.eingabe(false); this.kopf('Geschafft', t, `Stadtteile: ${this.gebietName()}`); this.sag('Wähle andere Stadtteile oder setze den Lernstand zurück.', 'gut'); this.setzKnoepfe(['Zu den Übungen', () => this.start(), true]); this.malen(); },
  lage(s) { const G = this.X.gebiete(), n = this.nachbarn(s).filter(q => q.art).sort((a, b) => b.art - a.art || b.len - a.len).slice(0, 3).map(q => q.n), o = s.orte.slice(0, 2).map(i => G.l[i].n).join(' und '); return (o ? `Stadtteil ${o}` : 'am Stadtrand') + (n.length ? `, trifft auf ${n.length > 1 ? n.slice(0, -1).join(', ') + ' und ' + n[n.length - 1] : n[0]}` : ''); },

  // ---------------------------------------------------------- Straße benennen
  nenneBereit() {
    this.stand2(); this.ziel = null; this.sperre = false; this.zeig = []; this.eingabe(false); const l = this.M.filter(s => !this.B.has(s.n)); if (!l.length) { this.fertig('Alle Straßen benannt'); return; }
    this.kopf('Straße benennen', 'Klicke eine Straße an'); this.setzKnoepfe(['Zufällige Straße', () => { this.nenneFrage(this.ziehe(this.M.filter(s => !this.B.has(s.n))), true); }]); this.malen();
  },
  nenneFrage(s, hin, stelle = null) {
    this.ziel = s; this.stelle = stelle; this.fehl = 0; this.sperre = false; this.sag(''); this.zeig = [[s, 'frage']]; this.kopf(this.art === 'w' ? 'Wie heißt sie?' : 'Straße benennen', 'Wie heißt diese Straße?', this.art === 'w' ? this.punkte(s) : ''); this.eingabe(true, 'Straßenname'); this.setzKnoepfe(['Weiß ich nicht', () => this.nenneLoesung()]); if (hin) this.zeigen(s); else this.malen(); this.fokus();
  },
  nenneEingabe(t) {
    const s = this.ziel; if (!s || this.sperre) return; const v = this.vergleich(t, s);
    if (v.art === 'genau' || v.art === 'fast') { this.zeig = [[s, 'gut']]; this.eingabe(false); this.richtig(s, v.art === 'genau' ? `Richtig: ${s.n}` : `Fast richtig geschrieben, zählt: ${s.n}`); if (this.art === 'b') { this.ziel = null; this.sperre = false; const l = this.M.filter(q => !this.B.has(q.n)); if (!l.length) { this.fertig('Alle Straßen benannt'); return; } this.kopf('Richtig', s.n); this.setzKnoepfe(['Nächste zufällige', () => this.nenneFrage(this.ziehe(this.M.filter(q => !this.B.has(q.n))), true), true]); this.knoepfe.lastChild.focus({ preventScroll: true }); } return; }
    this.feld.select(); if (v.art === 'endung') { this.sag(v.fehlt ? 'Fast. Da fehlt noch etwas: Straße, Weg, Platz …?' : 'Fast. Der vordere Teil stimmt, die Endung nicht.', 'info'); return; }
    this.fehl++; this.klang(false); this.fehlerNotiz(s); this.zeig = [[s, 'frage'], ...(v.andere ? [[v.andere, 'falsch']] : [])]; this.sag(v.andere ? `„${v.andere.n}“ liegt woanders${this.sichtbar(v.andere) ? ' (rot)' : ''}.` : 'Diesen Namen gibt es hier nicht.', 'schlecht'); this.malen();
  },
  nenneLoesung() { const s = this.ziel; this.fehlerNotiz(s); this.sperre = true; this.eingabe(false); this.zeig = [[s, 'frage']]; this.kopf('Das ist', s.n); this.sag(this.lage(s) + '.', 'info'); this.setzKnoepfe(['Weiter', () => this.weiter(), true]); this.knoepfe.lastChild.focus({ preventScroll: true }); this.malen(); },

  // ---------------------------------------------------------- Fehler wiederholen: Karteikasten mit drei Stufen. Erst einprägen, dann finden (Stufe 1), benennen (Stufe 2), gemischt (Stufe 3); ein Fehler wirft auf Stufe 1 zurück.
  // Dazwischen liegen 2, 5 und 11 andere Fragen, damit man sich erinnern muss; sind nur wenige Straßen offen, kommen sie eher dran.
  punkte(s) { const q = this.W.get(s.n); return q ? `Stufe ${q[0] + 1} von 3` : ''; },
  wiederNaechste() {
    for (const n of this.W.keys()) if (!this.nach.has(n)) this.W.delete(n); this.stand2(); this.zeig = []; this.sperre = false; this.falschHier = false; this.eingabe(false); if (!this.W.size) { this.ziel = null; this.sperre = true; this.kopf('Geschafft', 'Keine offenen Fehler mehr'); this.sag('Neue kommen dazu, wenn du bei den anderen Übungen danebenliegst.', 'gut'); this.setzKnoepfe(['Zu den Übungen', () => this.start(), true]); this.malen(); return; }
    let l = [...this.W].filter(([n]) => n !== this.zuletzt || this.W.size < 2).sort((a, b) => a[1][1] - b[1][1]); const s = this.nach.get(l[0][0]); this.z++; this.zuletzt = s.n; this.klickbar = new Set(this.S.filter(q => q.art >= (s.art > 1 ? 2 : 1)));
    if (!this.gemerkt.has(s.n) && !this.W.get(s.n)[0]) { this.merken(s); return; } const st = this.W.get(s.n)[0]; this.ausschnitt(s); if (st === 0 || st === 2 && Math.random() < 0.5) this.findeFrage(s); else this.nenneFrage(s, false);
  },
  merken(s) { this.gemerkt.add(s.n); this.ziel = s; this.sperre = true; this.zeig = [[s, 'frage']]; this.kopf('Präge dir ein', s.n, this.punkte(s)); this.sag(this.lage(s) + '.', 'info'); this.zeigen(s); this.setzKnoepfe(['Gemerkt', () => { this.W.get(s.n)[1] = this.z + 1; this.sichern(); this.weiter(); }, true]); this.knoepfe.lastChild.focus({ preventScroll: true }); },
  wiederGut(s) {
    const q = this.W.get(s.n); if (!q) return; if (this.falschHier) q[0] = 0; else q[0]++; if (q[0] > 2) { this.W.delete(s.n); this.F.add(s.n); this.B.add(s.n); this.gewusst(s.n); this.sag(`Sitzt! „${s.n}“ ist jetzt grün.`, 'gut'); } else { q[1] = this.z + ABSTAND[q[0]]; this.sag(this.falschHier ? `Gefunden: „${s.n}“. Sie kommt gleich noch einmal.` : `Richtig: „${s.n}“. Jetzt Stufe ${q[0] + 1} von 3.`, 'gut'); }
    this.sichern(); this.stand2(); this.malen(); this.setzKnoepfe(['Weiter', () => this.weiter(), true]); this.knoepfe.lastChild.focus({ preventScroll: true }); this.spaeter(() => this.weiter(), 1700);
  },
  wiederFalsch(s) { this.falschHier = true; this.gemerkt.delete(s.n); this.W.set(s.n, [0, this.z + ABSTAND[0]]); this.sichern(); },

  // ---------------------------------------------------------- Weg von X nach Y
  huelle(l) { const r = new Set(l), q = [...r]; while (q.length) { const a = this.st[q.pop()]; for (const b of a.zu) if (!r.has(b) && this.st[b].s === a.s) { r.add(b); q.push(b); } } return r; },   // Stücke derselben Straße, die aneinander anschließen
  erreicht() { const R = this.R, r = new Set(this.stueck.get(R.x.i)), q = [...r]; while (q.length) for (const b of this.st[q.pop()].zu) { const s = this.st[b].s; if (!r.has(b) && (s === R.x || R.w.includes(s))) { r.add(b); q.push(b); } } return r; },   // von X über benannte Straßen erreichbare Stücke
  wegDa() { const R = this.R; return this.kurz(this.huelle(this.stueck.get(R.x.i)), R.y, s => s === R.x || R.w.includes(s)); },   // verbinden die benannten Straßen X und Y? Dann die Straßen dazwischen in Reihenfolge
  wegRest() { const R = this.R, da = this.erreicht(); return ((R.eng && this.kurz(da, R.y, s => R.eng(s) || R.w.includes(s), R.w)) || this.kurz(da, R.y, null, R.w) || []).filter(s => s !== R.x && !R.w.includes(s)); },   // was noch fehlt, Benanntes kostet nichts
  kurz(von, s, nur, frei) {   // Weg mit den wenigsten Straßen, Breitensuche über die Stücke; bei gleich vielen der mit den kürzeren Straßen zuerst
    const vor = new Map([...von].map(a => [a, -1])); let rand = [...von]; while (rand.length) { const neu = []; for (const a of rand) for (const b of [...this.st[a].zu].sort((x, y) => this.st[x].s.len - this.st[y].s.len)) { if (vor.has(b)) continue; const t = this.st[b].s; if (t !== s && nur && !nur(t)) continue; vor.set(b, a); if (t === s) { const r = []; for (let q = a; q >= 0; q = vor.get(q)) if (r[0] !== this.st[q].s) r.unshift(this.st[q].s); return r.slice(1); } (frei && frei.includes(t) ? rand : neu).push(b); } rand = neu; } return null;   // nur die Straßen dazwischen
  },
  wegNeu() {
    const M = this.M.filter(s => this.stueck.has(s.i)), [, a, b] = LAENGEN[this.wahlen.laenge], eng = this.wahlen.haupt ? s => s.art > 1 : null; let best = null;
    for (const nur of eng ? [eng, null] : [null]) { for (let k = 0; k < 60; k++) { const x = wahl(M), y = wahl(M); if (x === y || x.n === this.alt) continue; const w = this.kurz(this.huelle(this.stueck.get(x.i)), y, nur); if (!w || !w.length) continue; const d = Math.max(a - w.length, w.length - b, 0); if (!best || d < best.d) best = { d, x, y, w }; if (!d) break; } if (best && !best.d) break; }
    if (!best) { this.kopf('Weg beschreiben', 'Hier gibt es zu wenige verbundene Straßen'); this.setzKnoepfe(['Zu den Übungen', () => this.start(), true]); return; }
    this.R = { x: best.x, y: best.y, soll: best.w, eng, w: [], hilfe: false }; this.alt = best.x.n; this.sperre = false; this.ziel = null; this.sag('Tippe eine Straße auf der Karte an und benenne sie, bis X und Y verbunden sind.', 'info'); this.kasten2 = this.kasten([best.x, best.y]); this.passt(this.kasten2, 1.5); this.wegStand();
  },
  wegStand() {   // erst eine Straße auf der Karte wählen (ziel), dann ihren Namen eintippen
    const R = this.R, s = this.ziel; this.kopf('Verbinde die beiden Straßen', `${R.x.n} → ${R.y.n}`); this.eingabe(!!s, 'Wie heißt die blaue Straße?');
    this.setzKnoepfe(['Zurück', () => { if (this.ziel) this.ziel = null; else R.w.pop(); this.sag(''); this.wegStand(); }], ['Tipp', () => this.wegTipp()], ['Auflösen', () => this.wegLoesung()]); this.knoepfe.firstChild.disabled = !s && !R.w.length; this.wegKette(); this.zeig = [...R.w.map(q => [q, 'gut']), ...(s ? [[s, 'wahl']] : [])]; this.malen(); if (s) this.fokus();
  },
  wegWahl(s, stelle = null) { this.ziel = s; this.stelle = stelle; this.sag(''); this.wegStand(); if (this.tast) this.blick(); },
  wegKlick(l, dicht, x, z) {   // l: getroffene Straßen; jede darf gewählt werden, Hauptstraßen vor kleinen
    const R = this.R, vor = q => q[1] - (q[0].art > 1 ? 8 : 0), an = l.filter(([s]) => s !== R.x && s !== R.y && !R.w.includes(s)).sort((a, b) => vor(a) - vor(b));
    if (an.length) { if (dicht) return false; this.wegWahl(an[0][0], [x, z]); return true; }
    const s = l[0][0]; this.sag(s === R.x ? `„${s.n}“ ist der Start.` : s === R.y ? `„${s.n}“ ist das Ziel.` : `„${s.n}“ hast du schon benannt.`, 'info'); return true;
  },
  wegKette() { const R = this.R, k = this.kette; k.textContent = ''; const q = (t, c) => k.append(el('span', c, t)); q('X ' + R.x.n, 'x'); for (const s of R.weg || R.w) q(s.n, 'g'); if (!R.fertig) q('…', 'o'); q('Y ' + R.y.n, 'x'); k.scrollLeft = k.scrollWidth; },
  wegEingabe(t) {
    const R = this.R, s = this.ziel; if (this.sperre || !s) return; const v = this.vergleich(t, s);
    if (v.art === 'genau' || v.art === 'fast') { R.w.push(s); this.ziel = null; R.weg = this.wegDa(); if (R.weg) { this.wegFertig(); return; } this.klang(true); this.wegStand(); this.sag(v.art === 'fast' ? `Fast richtig geschrieben, zählt: ${s.n}` : `${s.n}, weiter.`, 'gut'); return; }
    this.feld.select(); if (v.art === 'endung') { this.sag(v.fehlt ? 'Fast. Da fehlt noch etwas: Straße, Weg, Platz …?' : 'Fast. Der vordere Teil stimmt, die Endung nicht.', 'info'); return; }
    this.klang(false); if (s.art) this.fehler(s.n); this.sag(v.andere ? `„${v.andere.n}“ liegt woanders.` : 'So heißt diese Straße nicht.', 'schlecht');
  },
  wegTipp() {
    const R = this.R; let s = this.ziel; R.hilfe = true; if (!s) { s = this.wegRest()[0]; if (!s) return; if (!this.sichtbar(s, 0.3) || Math.max(s.hb[2] - s.hb[0], s.hb[3] - s.hb[1]) * this.v.sc < 60) this.zeigen(s); this.wegWahl(s); }
    this.sag(`Die blaue Straße beginnt mit „${s.n.slice(0, 2)}“ und hat ${s.n.length} Zeichen. Der Weg zählt nicht mehr für die Errungenschaft.`, 'info'); this.fokus();
  },
  wegLoesung() { const R = this.R, w = this.wegRest(); R.hilfe = true; R.fertig = true; this.sperre = true; this.ziel = null; this.eingabe(false); const alt = [...R.w]; R.w.push(...w); R.weg = this.wegDa() || w; this.wegKette(); this.zeig = R.w.map(s => [s, alt.includes(s) ? 'gut' : 'frage']); this.passt(this.kasten([R.x, R.y, ...R.weg]), 1.2); this.kopf('Ein möglicher Weg', `${R.x.n} → ${R.y.n}`); this.sag(`Über ${R.weg.map(s => s.n).join(', ')}.`, 'info'); this.wegEnde(); },
  wegFertig() {
    const R = this.R, n = R.weg.length; R.fertig = true; this.sperre = true; this.klang(true); this.eingabe(false); if (!R.hilfe && n) { this.wege++; this.sichern(); } this.wegKette(); this.zeig = R.w.map(s => [s, 'gut']); this.passt(this.kasten([R.x, R.y, ...R.weg]), 1.2); this.kopf(R.hilfe ? 'Verbunden, mit Hilfe' : 'Verbunden', `${R.x.n} → ${R.y.n}`);
    this.sag(`${n === 1 ? 'Eine Straße' : `${n} Straßen`} dazwischen.${R.soll.length < n ? ` Es geht auch mit ${R.soll.length === 1 ? 'einer' : R.soll.length}: ${R.soll.map(s => s.n).join(', ')}.` : ' Mit weniger geht es nicht.'}`, 'gut'); this.wegEnde();
  },
  wegEnde() { this.setzKnoepfe(['Nächster Weg', () => { this.kette.textContent = ''; this.wegNeu(); }, true]); this.knoepfe.lastChild.focus({ preventScroll: true }); this.malen(); },

  // ---------------------------------------------------------- Karte
  groesse() { const r = this.feldK.getBoundingClientRect(); return [r.width, r.height, r]; },
  passt(b, f = 1.08) { const [w, h] = this.groesse(); this.zuletztP = [b, f, performance.now(), h]; const u = Math.min(120, h * 0.25), sc = klemm(Math.min(w / Math.max(400, (b[2] - b[0]) * f), (h - u) / Math.max(300, (b[3] - b[1]) * f)), 0.01, 3); this.vorV = null; this.v = { x: (b[0] + b[2]) / 2, z: (b[1] + b[3]) / 2 - u * (this.art === 'r' ? 0.25 : 0.4) / sc, sc }; this.malen(); },   // etwas nach unten gerückt, oben liegt die Meldung
  ganz() { this.passt(this.art === 'r' && this.kasten2 && this.R ? this.kasten2 : this.kasten(this.art === 'w' ? this.S.filter(s => s.art) : this.M), this.art === 'r' ? 1.5 : 1.05); },
  zeigen(s, weit) { const b = s.hb, m = weit ? 1500 : 700, dx = Math.max(0, m - (b[2] - b[0])) / 2, dz = Math.max(0, m * 0.7 - (b[3] - b[1])) / 2; if (weit) { this.v.x = (b[0] + b[2]) / 2; this.v.z = (b[1] + b[3]) / 2; this.malen(); return; } this.passt([b[0] - dx, b[1] - dz, b[2] + dx, b[3] + dz], 1.35); },
  ausschnitt(s) { const b = s.hb, q = Math.max(3000, (b[2] - b[0]) * 1.5, (b[3] - b[1]) * 1.5) / 2, v = () => (Math.random() - 0.5) * q * 0.5, x = (b[0] + b[2]) / 2 + v(), z = (b[1] + b[3]) / 2 + v(); this.passt([x - q, z - q, x + q, z + q], 1); },   // Wiederholung: Umgebung der Straße, aber nicht genau in der Mitte
  sichtbar(s, teil = 0) { const [w, h] = this.groesse(), { x, z, sc } = this.v, a = w / 2 / sc, b = h / 2 / sc; if (teil) return Math.abs((s.hb[0] + s.hb[2]) / 2 - x) < a && Math.abs((s.hb[1] + s.hb[3]) / 2 - z) < b; for (const l of s.l) for (let i = 1; i < l.length; i += 2) if (Math.abs(l[i] - x) < a && Math.abs(l[i + 1] - z) < b) return true; return false; },   // teil: Mitte der Straße im Bild, sonst irgendein Punkt
  zoom(f, px, py) { const [w, h] = this.groesse(), v = this.v, n = klemm(v.sc * f, 0.012, 4); if (px === undefined) { px = w / 2; py = h / 2; } const wx = v.x + (px - w / 2) / v.sc, wz = v.z + (py - h / 2) / v.sc; v.sc = n; v.x = wx - (px - w / 2) / n; v.z = wz - (py - h / 2) / n; this.malen(); },
  zeiger(c) {
    const P = new Map(); let zieh = null, zwei = null, weg = false; const ort = e => { const r = c.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
    c.addEventListener('mousedown', e => e.preventDefault());   // sonst nimmt der Klick auf die Karte dem Eingabefeld den Fokus und das Handy klappt die Tastatur zu
    c.addEventListener('contextmenu', e => e.preventDefault());
    c.addEventListener('pointerdown', e => { if (e.pointerType === 'mouse' && e.button !== 0) return; const p = ort(e); P.set(e.pointerId, p); try { c.setPointerCapture(e.pointerId); } catch (x) { }
      if (P.size === 2) { const [a, b] = [...P.values()]; zwei = { d: Math.hypot(a[0] - b[0], a[1] - b[1]) || 1, m: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2] }; zieh = null; weg = true; } else if (P.size === 1) { weg = false; zieh = [...p, this.v.x, this.v.z]; } });
    c.addEventListener('pointermove', e => { if (!P.has(e.pointerId)) return; const p = ort(e); P.set(e.pointerId, p);
      if (zwei && P.size > 1) { const [a, b] = [...P.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]) || 1, m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; this.v.x -= (m[0] - zwei.m[0]) / this.v.sc; this.v.z -= (m[1] - zwei.m[1]) / this.v.sc; this.zoom(d / zwei.d, ...m); zwei = { d, m }; return; }
      if (zieh) { if (Math.hypot(p[0] - zieh[0], p[1] - zieh[1]) > (e.pointerType === 'mouse' ? 5 : 10)) weg = true; if (weg) { this.v.x = zieh[2] - (p[0] - zieh[0]) / this.v.sc; this.v.z = zieh[3] - (p[1] - zieh[1]) / this.v.sc; this.malen(); } } });
    const auf = e => { if (!P.delete(e.pointerId)) return; if (P.size < 2) zwei = null; if (P.size) return; if (!weg && zieh && e.type === 'pointerup') this.klick(...ort(e), e.pointerType === 'mouse'); zieh = null; }; for (const n of ['pointerup', 'pointercancel']) c.addEventListener(n, auf);
    c.addEventListener('wheel', e => { e.preventDefault(); this.zoom(Math.exp(-e.deltaY * (e.deltaMode ? 0.05 : 0.0015)), ...ort(e)); }, { passive: false });
  },
  klick(px, py, maus) {
    if (this.sperre || this.art === 'r' && !this.R || this.art === 'w' && !this.form.hidden) return; const [w, h] = this.groesse(), v = this.v, x = v.x + (px - w / 2) / v.sc, z = v.z + (py - h / 2) / v.sc, r = maus ? 10 : 22, R = r / v.sc + 12, l = [];
    for (const s of this.klickbar) { if (x < s.bb[0] - R || x > s.bb[2] + R || z < s.bb[1] - R || z > s.bb[3] + R) continue; const d = Math.max(0, this.fern(s, x, z) - s.br / 2) * v.sc; if (d < r) l.push([s, d]); }
    if (!l.length) return; l.sort((a, b) => a[1] - b[1]); const dicht = l.length > 3 && v.sc < 0.6; if (this.art === 'r' && this.wegKlick(l, dicht, x, z)) return; if (dicht) { this.zoom(2.6, px, py); this.v.x = x; this.v.z = z; this.malen(); this.sag('Hier liegen viele Straßen dicht beieinander. Jetzt noch einmal genau antippen.', 'info'); return; }
    if (this.art === 'b') { const s = l[0][0]; if (this.B.has(s.n)) { this.sag(`${s.n}, schon benannt.`, 'gut'); if (this.ziel) this.fokus(); return; } this.nenneFrage(s, false, [x, z]); } else if (this.art === 'z') this.blitzKlick(l); else this.findeKlick(l);
  },
  malen() { if (this.raf || !this.offen || !this.art) return; this.raf = requestAnimationFrame(() => { this.raf = 0; if (this.offen && this.art) this.zeichnen(); }); },
  zeichnen() {
    const [w, h] = this.groesse(), c = this.c, q = Math.min(2, window.devicePixelRatio || 1), W = Math.round(w * q), H = Math.round(h * q); if (!W || !H) return; if (c.width !== W || c.height !== H) { c.width = W; c.height = H; } const g = c.getContext('2d'), { x, z, sc } = this.v, G = this.X.gebiete();
    g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = FARBE.grund; g.fillRect(0, 0, W, H); const k = sc * q, welt = () => g.setTransform(k, 0, 0, k, W / 2 - x * k, H / 2 - z * k); welt(); const x0 = x - w / 2 / sc, x1 = x + w / 2 / sc, z0 = z - h / 2 / sc, z1 = z + h / 2 / sc, da = s => s.bb[0] < x1 && s.bb[2] > x0 && s.bb[1] < z1 && s.bb[3] > z0, wahlT = this.teile();
    for (const L of G.l) { if (!L.use || L.bb[0] > x1 || L.bb[2] < x0 || L.bb[1] > z1 || L.bb[3] < z0) continue; g.beginPath(); for (const r of L.r) { for (let i = 0; i < r.length; i += 2) i ? g.lineTo(r[i], r[i + 1]) : g.moveTo(r[i], r[i + 1]); g.closePath(); } if (this.art === 'w' || wahlT.has(L.i)) { g.fillStyle = FARBE.gebiet; g.fill(); } g.strokeStyle = '#35486c'; g.lineWidth = 1 / sc; g.setLineDash([6 / sc, 5 / sc]); g.stroke(); g.setLineDash([]); }
    g.fillStyle = FARBE.wasser; g.fill(this.wasser, 'evenodd'); const zeig = new Map((this.zeig || []).map(t => [t[0], t[1]])), gut = this.gut(), R = this.art === 'r' ? this.R : null; if (R) for (const s of [R.x, R.y]) if (!zeig.has(s)) zeig.set(s, 'frage');
    const strich = (s, farbe, min, plus = 0) => { g.strokeStyle = farbe; g.lineWidth = Math.max(min, s.br * 0.8 * sc) / sc + plus / sc; g.stroke(s.p); }, eng = sc < 0.12; g.lineCap = g.lineJoin = eng ? 'butt' : 'round'; if (eng) g.lineJoin = 'bevel'; const gruen = [], hell = [];
    for (const s of this.S) { if (!da(s) || zeig.has(s)) continue; if (gut && gut.has(s.n)) { gruen.push(s); continue; } if (this.klickbar.has(s) && this.art !== 'r') { hell.push(s); continue; } const a = /^motorway/.test(s.k), b = /^trunk/.test(s.k) || NUMMER.test(s.n); strich(s, a ? FARBE.auto : b ? FARBE.bund : R && s.art > 1 ? FARBE.klick : R || this.art === 'w' || this.wahlen.haupt && s.art ? FARBE.neben : FARBE.fern, a || b ? 1.6 : R && s.art > 1 ? 1.4 : 0.7); }
    for (const s of hell) strich(s, FARBE.klick, s.art > 1 ? 1.8 : 1.1); g.lineCap = g.lineJoin = 'round'; for (const s of gruen) strich(s, FARBE.gut, 2.6);
    for (const [s, a] of zeig) { if (!da(s)) continue; strich(s, '#0a1322', 5, 5); strich(s, FARBE[a], 5); }
    // Beschriftung: Stadtteile, Fernstraßen, Gewusstes und Aufgedecktes. Gefragte Straßen bleiben ohne Namen.
    g.setTransform(q, 0, 0, q, 0, 0); const belegt = [], P = (a, b) => [(a - x) * sc + w / 2, (b - z) * sc + h / 2], platz = (a, b, br, ho) => { for (const r of belegt) if (Math.abs(r[0] - a) < (r[2] + br) / 2 && Math.abs(r[1] - b) < (r[3] + ho) / 2) return false; belegt.push([a, b, br, ho]); return true; }; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
    const name = (s, farbe, immer) => { const px = immer ? 16 : 13; g.font = `700 ${px}px "Barlow Condensed", Arial, sans-serif`; const br = g.measureText(s.n).width; if (!immer && s.ll * sc < br * 0.8) return; const [a, b, wi] = this.anker(s, x0, x1, z0, z1), [X, Y] = P(a, b); if (X < 0 || Y < 0 || X > w || Y > h) return; const co = Math.abs(Math.cos(wi)), si = Math.abs(Math.sin(wi)); if (!platz(X, Y, br * co + px * si, br * si + px * co) && immer !== 1) return; g.save(); g.translate(X, Y); if (immer) g.translate(0, -16); else g.rotate(wi); g.strokeStyle = '#0a1322'; g.lineWidth = 4; g.strokeText(s.n, 0, 0); g.fillStyle = farbe; g.fillText(s.n, 0, 0); g.restore(); };
    const auf = !this.ziel || this.sperre; for (const [s, a] of [...zeig].sort((u, v) => (u[1] === 'gut') - (v[1] === 'gut'))) if (da(s) && (s !== this.ziel || auf)) name(s, a === 'gut' ? '#c9ffdb' : a === 'falsch' ? '#ffc4bd' : '#ffe99a', a === 'gut' && zeig.size > 2 ? 2 : 1);
    for (const s of this.S) if (/^(A 1|A 43|B 51|B 54|B 481|Umgehungsstraße)$/.test(s.n) && da(s) && !zeig.has(s) && !(this.klickbar.has(s) && this.art !== 'r')) name(s, '#f0d9a8'); for (const s of gruen.sort((a, b) => b.art - a.art || b.len - a.len)) name(s, '#c9ffdb');
    if (sc < 0.25) { g.font = '600 13px "Barlow Condensed", Arial, sans-serif'; g.fillStyle = 'rgba(200,214,238,.8)'; for (const L of G.l) { if (!L.use) continue; const [a, b] = P((L.bb[0] + L.bb[2]) / 2, (L.bb[1] + L.bb[3]) / 2), br = g.measureText(L.n).width; if (a > 0 && b > 0 && a < w && b < h && platz(a, b, br + 8, 16)) g.fillText(L.n, a, b); } }
    if (R) for (const [t, s] of [['X', R.x], ['Y', R.y]]) { const [a, b] = this.anker(s, x0, x1, z0, z1), [X, Y] = P(a, b); g.fillStyle = FARBE.frage; g.strokeStyle = '#0a1322'; g.lineWidth = 2; g.beginPath(); g.arc(X, Y + 8, 12, 0, 7); g.fill(); g.stroke(); g.fillStyle = '#111'; g.font = '700 16px "Barlow Condensed", Arial, sans-serif'; g.fillText(t, X, Y + 9); }
  },
  anker(s, x0, x1, z0, z1) {   // Mitte des sichtbaren Teils der längsten Linie, dazu die Richtung (lesbar, nie kopfüber)
    const l = s.lang; let sum = 0; const t = []; for (let i = 1; i + 3 < l.length; i += 2) { const a = (l[i] + l[i + 2]) / 2, b = (l[i + 1] + l[i + 3]) / 2; if (a > x0 && a < x1 && b > z0 && b < z1) { const d = Math.hypot(l[i + 2] - l[i], l[i + 3] - l[i + 1]); t.push([i, d]); sum += d; } } if (!t.length) for (let i = 1; i + 3 < l.length; i += 2) { const d = Math.hypot(l[i + 2] - l[i], l[i + 3] - l[i + 1]); t.push([i, d]); sum += d; }
    let r = sum / 2, i = t[0][0], f = 0.5; for (const [k, d] of t) { i = k; f = d ? klemm(r / d, 0, 1) : 0; if ((r -= d) <= 0) break; } let w = Math.atan2(l[i + 3] - l[i + 1], l[i + 2] - l[i]); if (w > Math.PI / 2) w -= Math.PI; if (w < -Math.PI / 2) w += Math.PI; return [l[i] + (l[i + 2] - l[i]) * f, l[i + 1] + (l[i + 3] - l[i + 1]) * f, w];
  }
};
const STIL = `#lpc{position:fixed;left:0;right:0;top:0;height:100vh;display:none;flex-direction:column;background:#101b2f;color:#fff;z-index:7;overflow:hidden;font:400 16px/1.35 Barlow,sans-serif}#lpc [hidden]{display:none!important}
#lpc button{margin:0;padding:0 16px}#lpc .lgelb{background:var(--acc);color:#111;border:0}#lpc button:disabled{opacity:.45;cursor:default}
#lpc .lheim{flex:1;min-height:0;overflow:auto;touch-action:pan-y;padding:18px calc(24px + env(safe-area-inset-right)) 18px calc(24px + env(safe-area-inset-left));box-sizing:border-box;width:100%;max-width:1180px;margin:0 auto}
#lpc .lhk{display:flex;align-items:center;gap:12px;margin-bottom:14px}#lpc h2{font:700 34px/1 "Barlow Condensed",sans-serif;margin:0;flex:1}
#lpc .lopt{display:flex;flex-wrap:wrap;gap:12px 20px;margin-bottom:14px}#lpc .lfeld{display:flex;flex-direction:column;gap:4px;flex:1 1 280px;min-width:0;margin:0}#lpc .lfeld>span{font:600 15px/1.2 "Barlow Condensed",sans-serif;color:#a9bad8}
#lpc .lgeb{text-align:left;font-size:18px}
#lpc .lkw{display:flex;flex-direction:column;gap:8px;min-width:0}#lpc .lkw .lk{flex:1;width:100%}#lpc .lwl>span{display:block;font:600 15px/1.2 "Barlow Condensed",sans-serif;color:#a9bad8;margin-bottom:4px}
#lpc .lseg{display:flex;gap:6px}#lpc .lseg button{flex:1 1 0;min-width:0;padding:0 8px;line-height:1.1}
#lpc .lkarten{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px}#lpc .lk{display:flex;flex-direction:column;align-items:flex-start;text-align:left;padding:14px;background:#1a2c4a;border:2px solid #35507f;border-radius:8px;min-height:150px}#lpc .lk:not(:disabled):hover{border-color:var(--acc)}
#lpc .lk b{font:700 24px/1.1 "Barlow Condensed",sans-serif}#lpc .lk p{margin:6px 0 10px;font:400 15px/1.35 Barlow,sans-serif;color:#c6d2e6;flex:1}#lpc .lk span{font:600 16px/1.2 "Barlow Condensed",sans-serif;color:#8fe3a5}#lpc .lk>i{display:block;width:100%;height:7px;margin-top:7px;background:#0a1426;border-radius:4px;overflow:hidden}#lpc .lk>i i{display:block;height:100%;background:#43d675}
#lpc .lreset{margin-top:16px}#lpc .lleise{background:none;border-color:#35486c;color:#c6d2e6}#lpc .lrz{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin-top:8px}#lpc .lrz small{color:#a9bad8;font-size:14px}#lpc .lrz [data-sicher]{background:#a3271c;border-color:#ff8a7d}
#lpc .lspiel{flex:1;min-height:0;display:flex;flex-direction:column}#lpc .lkopf{display:flex;align-items:center;gap:8px 12px;padding:8px calc(12px + env(safe-area-inset-right)) 8px calc(12px + env(safe-area-inset-left));background:#0c1526;border-bottom:1px solid #2a3c5e}
#lpc .lfrage{flex:1 1 200px;min-width:0}#lpc .lfrage small{display:block;font:600 14px/1.2 "Barlow Condensed",sans-serif;color:#a9bad8}#lpc .lfrage b{display:block;font:700 26px/1.1 "Barlow Condensed",sans-serif;color:var(--acc);overflow-wrap:anywhere}#lpc .lfrage .lunt{color:#8fe3a5}
#lpc form{display:flex;gap:8px;margin:0;flex:1 1 300px;max-width:460px}#lpc input{flex:1;min-width:0;min-height:44px;box-sizing:border-box;margin:0;background:#17243d;color:#fff;border:1px solid #4a679c;border-radius:6px;font-size:18px;padding:0 12px}#lpc input:focus{outline:3px solid var(--acc);outline-offset:0}
#lpc .lkn{display:flex;gap:8px}#lpc .lkn button{white-space:nowrap}#lpc .lzahl{font:700 20px/1 "Barlow Condensed",sans-serif;color:#8fe3a5;white-space:nowrap}#lpc .lzahl:empty{display:none}
#lpc .lkarte{position:relative;flex:1;min-height:0;overflow:hidden}#lpc canvas{position:absolute;inset:0;width:100%;height:100%;touch-action:none;cursor:pointer}
#lpc .lmeld{position:absolute;left:50%;top:12px;transform:translateX(-50%);max-width:min(720px,calc(100% - 130px));width:max-content;box-sizing:border-box;background:#0c1526;border:2px solid #4a679c;border-radius:8px;padding:7px 16px;font:600 18px/1.25 "Barlow Condensed",sans-serif;text-align:center;pointer-events:none}#lpc .lmeld:empty{display:none}#lpc .lmeld.gut{border-color:#43d675;color:#c9ffdb}#lpc .lmeld.schlecht{border-color:#ff6a5c;color:#ffd5d0}#lpc .lmeld.info{border-color:var(--acc);color:#fff1b8}
#lpc .lzoom{position:absolute;right:calc(12px + env(safe-area-inset-right));bottom:12px;display:flex;flex-direction:column;gap:6px}#lpc .lzoom button{width:46px;padding:0;font-size:24px;background:rgba(12,21,38,.92)}
#lpc .lkette{position:absolute;left:calc(12px + env(safe-area-inset-left));right:calc(72px + env(safe-area-inset-right));bottom:12px;display:flex;flex-wrap:wrap;gap:6px;max-height:40%;overflow:auto;pointer-events:none}#lpc .lkette:empty{display:none}#lpc .lkette span{background:#0c1526;border:2px solid #43d675;color:#c9ffdb;border-radius:14px;padding:2px 11px;font:600 16px/1.3 "Barlow Condensed",sans-serif;white-space:nowrap}#lpc .lkette .x{border-color:var(--acc);color:#fff1b8}#lpc .lkette .o{border-color:#4a679c;color:#fff}
@media (max-width:900px){#lpc .lkarten{grid-template-columns:repeat(2,minmax(0,1fr))}#lpc .lkopf{flex-wrap:wrap}}
@media (max-height:460px){#lpc .lheim{padding-top:8px;padding-bottom:8px}#lpc .lhk{margin-bottom:6px}#lpc h2{font-size:25px}#lpc .lopt{margin-bottom:8px}#lpc .lk{min-height:0;padding:8px 12px}#lpc .lk p{margin:2px 0 4px;font-size:14px;line-height:1.25}#lpc .lk b{font-size:20px}#lpc .lkarten{gap:8px}
#lpc .lkopf{padding-top:5px;padding-bottom:5px;gap:5px 8px;flex-wrap:nowrap}#lpc .lfrage b{font-size:20px}#lpc .lfrage small{font-size:12px}#lpc .lkopf button{padding:0 11px}#lpc .tippt .lfrage{flex:1 1 120px}#lpc .tippt form{flex:2 1 200px}#lpc .weg.tippt .lfrage,#lpc .weg.tippt .lzahl{display:none}#lpc .weg.tippt form{max-width:none}#lpc .lmeld{top:6px;padding:4px 12px;font-size:16px}#lpc .lkette{bottom:6px;flex-wrap:nowrap;max-height:none}#lpc .lkette span{font-size:14px;padding:1px 9px}#lpc .lzoom{bottom:6px;gap:4px}#lpc .lzoom button{min-height:40px;width:44px}}
@media (max-width:640px){#lpc .lkopf{flex-wrap:wrap!important}#lpc .lheim{padding-left:14px;padding-right:14px}}
#lpc .ltast{display:none;padding:0 9px!important;line-height:0}#lpc .fok .ltast{display:block}
#lpc.eng .lkopf{padding-top:3px;padding-bottom:3px;gap:6px;flex-wrap:nowrap!important}#lpc.eng .lkopf button{padding:0 10px}#lpc.eng .lkopf button,#lpc.eng input{min-height:40px;height:40px}#lpc.eng form{gap:6px}#lpc.eng .lmeld{top:auto;bottom:3px;padding:2px 10px;font-size:15px;border-width:1px;max-width:calc(100% - 12px)}
@media (max-width:640px){#lpc.eng .tippt .lkn{display:none}#lpc.eng .tippt form{flex:1 1 auto}}
#lpc.eng .tippt .lfrage,#lpc.eng .tippt .lzur,#lpc.eng .tippt .lzahl,#lpc.eng .lkette,#lpc.eng .lzoom{display:none}#lpc.eng .tippt form{max-width:none}`;
