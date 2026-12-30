// Errungenschaften (Nutzer 28.12.2026): Reihen mit Bronze, Silber und Gold. Board an der Nordwand des Wachraums, große Ansicht davor mit F oder im Menü.
// Gezählt wird nur im Einzelspieler. Freigeschaltetes und Schießergebnisse liest pruefe() einmal je Sekunde aus den anderen Modulen;
// neue Wagen oder Kleidungsstücke zählen dadurch von selbst mit. Eine erreichte Stufe bleibt, auch wenn „alle“ später mehr werden.
import { an as ideeAn } from './ideen.js';   // eigene Ideen (Nutzer 30.12.)
import { DEBUG } from './debug.js';
import { FAHND } from './fahndung.js';   // Fahndungen (Nutzer 29.12.)
import { LERNPC } from './lernpc.js';   // Lern-PC (Nutzer 29.12.)
import { GRUPPE } from './kollegen.js';   // Dienstgruppen (Nutzer 29.12.)
import { WR } from './wachraum.js';
import { SP } from './schiess.js';
import { WAGEN, HAENDLER } from './fahrzeuge.js';
import { KLEIDER, AUSRUESTER, klappeSvg } from './uniformen.js';
import { XP, AB } from './xp.js';
const KEY = 'sm_erfolge', STUFEN = ['Bronze', 'Silber', 'Gold'], FARBE = [['#33486c', '#6f86ad'], ['#b87333', '#ffe3c8'], ['#aeb7c2', '#26303c'], ['#ffc928', '#4a3500']];   // [Scheibe, Zeichen] für noch offen, Bronze, Silber, Gold
// Namen wie im Funkspruch (distPhrase in game.js): in Mitte das Viertel, außerhalb der Stadtteil. Die Reihenfolge steckt im Spielstand-Code, Neues nur hinten anfügen.
export const VIERTEL = [['Mitte', ['Altstadt', 'Aaseestadt', 'Bahnhof', 'Düesberg', 'Geistviertel', 'Hafen', 'Hansaviertel', 'Herz-Jesu', 'Kreuzviertel', 'Mauritz-Mitte', 'Mauritz-West', 'Neutor', 'Pluggendorf', 'Rumphorst', 'Schlachthof', 'Schloss', 'Schützenhof', 'Südviertel', 'Uppenberg']],
  ['Nord', ['Coerde', 'Kinderhaus', 'Sprakel']], ['Ost', ['Gelmer-Dyckburg', 'Handorf', 'Mauritz-Ost']], ['Südost', ['Angelmodde', 'Gremmendorf', 'Wolbeck']], ['Hiltrup', ['Amelsbüren', 'Berg Fidel', 'Hiltrup']], ['West', ['Albachten', 'Gievenbeck', 'Mecklenbeck', 'Nienberge', 'Roxel', 'Sentruper Höhe']]];
const ORTE = VIERTEL.flatMap(b => b[1]), BEZIRK = [15, 40, 80];
const teile = KLEIDER.filter(k => k.preis), wagen = WAGEN.filter(w => w.preis), anzahl = (l, wo) => l.filter(q => wo.hat(q.id)).length;
const sperren = (ids, n) => ids.forEach((id, i) => i < n ? DEBUG.zu.delete(id) : DEBUG.zu.add(id));   // nur Debug-Modus: die ersten n frei, der Rest wieder zu
const zahl = n => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '.'), el = (n, k, t) => { const e = document.createElement(n); if (k) e.className = k; if (t !== undefined) e.textContent = t; return e; };
const ganz = x => Number.isFinite(x) && x > 0 ? Math.floor(x) : 0, stufe = (n, z) => z.filter(q => n >= q).length, erreicht = l => l.klein ? (n => n > 0 ? l.ziele.filter(q => n <= q).length : 0)(l.wert()) : stufe(l.wert(), l.ziele);
const D = { unfall: 0, blau: 0, serie: 0, beste: 0, p: 0, k: 0, heil: 0, heilmax: 0, gold: 0, deut: 0, scharf: 0, helf: 0, selt: 0, v: {}, st: {} };   // heil = Einsätze in Folge ohne Unfall, blau in Sekunden, p und k = beste Schießergebnisse, deut = beste Zeit der Deutschüsse in Hundertsteln, scharf = wenigste Schüsse auf die bewegten Ziele (0 = noch keine), v = Einsätze je Viertel, st = erreichte Stufen

// setz, roh und vor braucht nur der Debug-Modus: Stand setzen, Stand im Eingabefeld, Wert kurz vor einer Stufe
const ALLE = [
  { id: 'ort', setz: n => { D.serie = D.beste = n; }, name: 'Ortskenntnisse', ziele: [10, 20, 30], wert: () => D.beste, was: 'in Folge', text: 'Navigiere zu 10, 20, 30 Einsätzen hintereinander, ohne Karte oder Hilfe.', extra: () => `Aktuelle Serie: ${D.serie}. Karte, Hilfe und Teleport beenden sie.`, bild: 'M12 21.5s-6.8-6.3-6.8-11.6a6.8 6.8 0 0 1 13.6 0c0 5.3-6.8 11.6-6.8 11.6zM12 7.4a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5z' },
  { id: 'bezirk', setz: (n, ort) => { D.v = { [ort]: n }; }, name: 'Bezirksbeamter', ziele: BEZIRK, wert: () => Math.max(0, ...ORTE.map(o => D.v[o] || 0)), was: 'Einsätze', text: 'Schließe 15, 40, 80 Einsätze in einem Viertel ab. Jedes Viertel hat eigene Medaillen.', bild: 'M2.5 20.5h19M5 20.5V9.5l7-5.5 7 5.5v11M10 20.5v-6h4v6' },
  { id: 'ub01', setz: n => { D.unfall = n; }, name: 'UB01', ziele: [50, 80, 120], wert: () => D.unfall, was: 'Unfälle', text: 'Verursache 50, 80, 120 Unfälle.', bild: 'M12 2.5l2.2 5.2 5-2.6-1.6 5.4 4.4 2.5-5 1.6 1.2 5.2-4.6-2.6-2.6 4.6-1.6-5-5.4.6 3.6-3.9L3 9.3l5.4-.4z' },
  { id: 'blau', setz: n => { D.blau = n * 60; }, roh: () => Math.round(D.blau / 6) / 10, vor: z => z - 0.2, name: 'Blaulicht Junkie', ziele: [10, 30, 60], wert: () => D.blau / 60, was: 'Minuten', text: 'Fahre insgesamt 10, 30, 60 Minuten mit Blaulicht durch die Gegend.', bild: 'M6.5 16.5v-4a5.5 5.5 0 0 1 11 0v4M4 20.5h16v-4H4zM12 2v2.2M4.3 5.3l1.7 1.6M19.7 5.3L18 6.9' },
  { id: 'fang', setz: n => { GRUPPE.sperre(n); }, vor: z => z - 0.01, name: 'Gotta catch them all', ziele: [1, Math.min(2, GRUPPE.alle.length), GRUPPE.alle.length], wert: () => GRUPPE.voll(), was: 'Dienstgruppen', eins: 'Dienstgruppe',
    text: 'Sammle alle Special Kollegen von 1, 2, allen Dienstgruppen.', extra: () => GRUPPE.nr < 0 ? 'Dienstgruppen schaltest du an der Tafel im Wachraum mit einem Code frei.' : GRUPPE.sichtbar().map(g => `${GRUPPE.name(g)}: ${GRUPPE.frei(g).length} von ${GRUPPE.leute(g).length}`).join(' · '), bild: 'M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM2.5 20v-1.5a5 5 0 0 1 5-5h3a5 5 0 0 1 5 5V20M16 4.3a3.5 3.5 0 0 1 0 6.4M18 13.8a5 5 0 0 1 3.5 4.7V20' },
  { id: 'koenig', setz: n => { D.p = Math.min(100, n); SP.werte().p = 0; }, name: 'Schützenkönig', ziele: [70, 80, 90], wert: () => D.p, was: 'Punkte', text: 'Erziele 70, 80, 90 Punkte am Schießstand in der Übung „Präzision“.', bild: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 7.5a4.5 4.5 0 1 0 0 9 4.5 4.5 0 0 0 0-9zM12 11.3a.7.7 0 1 0 0 1.4.7.7 0 0 0 0-1.4z' },
  { id: 'luke', setz: n => { D.k = n; SP.werte().k = 0; }, name: 'Lucky Luke', ziele: [10, 18, 25], wert: () => D.k, was: 'Punkte', text: 'Erziele 10, 18, 25 Punkte am Schießstand in der Übung „Klappscheiben“.', bild: 'M2.5 15.5c3 4 16 4 19 0-1.5-.2-3 .3-4.2.8C17 11.5 16.5 6 14.5 6c-1 0-1.5.9-2.5.9S10.5 6 9.5 6c-2 0-2.5 5.5-2.8 10.3-1.2-.5-2.7-1-4.2-.8z' },
  { id: 'dienst', setz: n => { sperren(teile.map(q => q.id), n); }, name: 'Shopping Queen', ziele: [1, 2, teile.length], wert: () => anzahl(teile, AUSRUESTER), was: 'Uniformteile', text: `Schalte 1, 2, alle ${teile.length} Uniformteile beim Ausrüster frei.`, bild: 'M8.5 3.5L2.8 7l2 4L7 10v10.5h10V10l2.2 1 2-4-5.7-3.5a3.5 3.5 0 0 1-7 0z' },
  { id: 'juergen', setz: n => { sperren(wagen.map(q => q.id), n); }, name: 'Jürgen freut sich', ziele: [2, 4, wagen.length], wert: () => anzahl(wagen, HAENDLER), was: 'Fahrzeuge', text: `Schalte für Jürgen 2, 4, alle ${wagen.length} Fahrzeuge beim Autohändler frei.`, bild: 'M3.5 17v-4l2-5.5A2 2 0 0 1 7.4 6h9.2a2 2 0 0 1 1.9 1.5l2 5.5v4zM3.5 13h17M6 17v2.2M18 17v2.2M7 15h1.5M15.5 15H17' },
  { id: 'gehoben', setz: n => { XP.xp = n; }, name: 'Reif für den gehobenen Dienst', ziele: [3, 4, 5], wert: () => XP.stufe, roh: () => XP.xp, vor: z => Math.max(0, AB[z - 1] - XP.je), einheit: 'XP', was: 'Sternen', text: 'Trage 3, 4, 5 Sterne auf der Schulterklappe. Sterne gibt es für XP aus Einsätzen.', extra: () => XP.rest() + '.', bild: 'M12 2.5l2.75 4.75h5.5L17.5 12l2.75 4.75h-5.5L12 21.5l-2.75-4.75h-5.5L6.5 12 3.75 7.25h5.5z' },
  { id: 'heil', setz: n => { D.heil = D.heilmax = n; }, name: 'Nicht UB01', ziele: [5, 10, 20], wert: () => D.heilmax, was: 'in Folge', text: 'Schließe 5, 10, 20 Einsätze hintereinander ohne Unfall ab.', extra: () => `Aktuelle Serie: ${D.heil}. Jeder Unfall beendet sie.`, bild: 'M12 2.5l8 3v6c0 5-3.4 8.4-8 10-4.6-1.6-8-5-8-10v-6zM8 12l3 3 5.2-5.6' },
  { id: 'plan', setz: n => { LERNPC.beste = n; }, name: 'Wandelnder Stadtplan', ziele: [50, 150, 300], wert: () => LERNPC.beste, was: 'Straßen', text: 'Finde oder benenne am PC im Wachraum 50, 150, 300 verschiedene Straßen.', bild: 'M3 6l6-2.5 6 2.5 6-2.5V18l-6 2.5L9 18l-6 2.5zM9 3.5V18M15 6v14.5' },
  { id: 'navi', setz: n => { LERNPC.wege = n; }, name: 'Lebendes Navi', ziele: [5, 15, 30], wert: () => LERNPC.wege, was: 'Wege', text: 'Beschreibe am PC im Wachraum 5, 15, 30 Wege von X nach Y ohne Tipp.', bild: 'M5.5 21a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5zM18.5 8a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5zM8 18.5h7.5a3.2 3.2 0 0 0 0-6.5h-7a3.2 3.2 0 0 1 0-6.5H16' },
  { id: 'fahndp', setz: n => { FAHND.n.p = n; }, name: 'Kennt seine Pappenheimer', ziele: [2, 8, 20], wert: () => FAHND.n.p, was: 'Personen', text: 'Stelle 2, 8, 20 Personen, nach denen gefahndet wird.', extra: () => 'Die Fahndungen hängen an der Tafel in jeder Wache.', bild: 'M10.5 3a7.5 7.5 0 1 0 0 15 7.5 7.5 0 0 0 0-15zM16 16l5 5M10.5 6.8a2 2 0 1 0 0 4 2 2 0 0 0 0-4zM6.9 14.3c.5-1.7 1.9-2.6 3.6-2.6s3.1.9 3.6 2.6' },
  { id: 'fahndw', setz: n => { FAHND.n.w = n; }, name: 'Schleierfahnder', ziele: [2, 8, 20], wert: () => FAHND.n.w, was: 'Fahrzeuge', text: 'Stoppe 2, 8, 20 Fahrzeuge, nach denen gefahndet wird.', extra: () => 'Die Fahndungen hängen an der Tafel in jeder Wache.', bild: 'M10.5 3a7.5 7.5 0 1 0 0 15 7.5 7.5 0 0 0 0-15zM16 16l5 5M6.5 13v-2.4l1.1-2.4h5.8l1.1 2.4V13zM8.2 13v1.2M12.8 13v1.2' },
  { id: 'deut', klein: true, setz: n => { D.deut = n; SP.werte().d = 0; }, name: 'Blitzmerker', ziele: [140, 90, 60], wert: () => D.deut, was: 'Hundertstel', zeig: n => (n / 100).toFixed(2).replace('.', ',') + ' s', text: 'Triff am Schießstand in der Übung „Deutschüsse“ im Schnitt in 1,40 s, 0,90 s, 0,60 s.', bild: 'M12 7a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM9.5 3h5M12 3v4M18 7l1.6-1.6M12.8 10l-2.6 4.2h3.6L11.2 18' },
  { id: 'scharf', klein: true, setz: n => { D.scharf = n && Math.max(6, n); SP.werte().b = 0; }, name: 'Scharfschütze', ziele: [12, 9, 7], wert: () => D.scharf, was: 'Schüsse', zeig: n => `${n} Schüsse`, text: 'Triff am Schießstand alle sechs „Bewegten Ziele“ mit höchstens 12, 9, 7 Schüssen.', bild: 'M12 5a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM12 2v6M12 16v6M2 12h6M16 12h6' },
  { id: 'helfer', setz: n => { D.helf = n; }, name: 'Freund und Helfer', ziele: [5, 20, 50], wert: () => D.helf, was: 'Ereignissen', text: 'Hilf bei 5, 20, 50 Ereignissen am Straßenrand.', extra: () => 'Sie tauchen auf, wenn du die Einsätze pausierst und auf Streife fährst.', bild: 'M12 20.5S3.5 15.6 3.5 9.4A4.6 4.6 0 0 1 12 7a4.6 4.6 0 0 1 8.5 2.4c0 6.2-8.5 11.1-8.5 11.1zM9 11.6l2.2 2.2 4-4.2' },
  { id: 'raritaet', setz: n => { D.selt = n; }, name: 'Schon alles gesehen', ziele: [3, 10, 25], wert: () => D.selt, was: 'seltenen Einsätzen', text: 'Fahre 3, 10, 25 seltene Einsätze, zum Beispiel den Schwan auf der Fahrbahn.', bild: 'M2.5 12S6 5.8 12 5.8 21.5 12 21.5 12 18 18.2 12 18.2 2.5 12 2.5 12zM12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z' }
];
const LISTE = ALLE.filter(l => ideeAn(l.id));   // abgeschaltete Reihen (ideen.js) behalten ihren Platz im Spielstand-Code

function medaille(s, bild, gr) {   // als SVG: Scheibe in der Farbe der Stufe mit dem Zeichen der Reihe
  const d = el('span', 'emed'); d.style.width = d.style.height = gr + 'px'; const [a, b] = FARBE[s];
  d.innerHTML = `<svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="22.5" fill="${a}"/><circle cx="24" cy="24" r="19" fill="none" stroke="${b}" stroke-opacity=".45" stroke-width="1.3"/><g transform="translate(9 9) scale(1.250)" fill="none" stroke="${b}" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round"><path d="${bild}"/></g></svg>`; return d;
}
function malMedaille(c, x, y, r, s, bild) {   // dieselbe Medaille auf der Tafel im Raum
  const [a, b] = FARBE[s]; c.fillStyle = a; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); c.save(); c.strokeStyle = b; c.globalAlpha = 0.45; c.lineWidth = r * 0.055; c.beginPath(); c.arc(x, y, r * 0.84, 0, 7); c.stroke();
  c.globalAlpha = 1; c.translate(x, y); c.scale(r / 19, r / 19); c.translate(-12, -12); c.lineWidth = 1.7; c.lineCap = c.lineJoin = 'round'; c.stroke(new Path2D(bild)); c.restore();
}

export const ERFOLGE = {
  offen: false, X: null, reihe: [], LISTE, D,
  init(X) {   // X: { zaehlt(), ruhe(), ton() } aus game.js
    this.X = X; this.laden(); this.pruefe(true); setInterval(() => { this.pruefe(); this.zeigen(); }, 1000);
    addEventListener('pagehide', () => this.sichern()); document.addEventListener('visibilitychange', () => { if (document.hidden) this.sichern(); });
    document.head.append(el('style', '', STIL)); const p = this.pop = el('div'); p.id = 'epop'; p.setAttribute('role', 'status'); document.body.append(p);
  },
  // ---------------------------------------------------------- Speichern
  laden() { let g = null; try { g = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) { } if (g && typeof g === 'object') this.dazunehmen(g); },
  dazunehmen(g) {   // immer das Höhere behalten, nichts addieren: Derselbe Code zweimal geladen zählt nicht doppelt
    for (const k of ['unfall', 'blau', 'serie', 'beste', 'p', 'k', 'heil', 'heilmax', 'helf', 'selt']) D[k] = Math.max(D[k], ganz(g[k])); for (const k of ['deut', 'scharf']) { const n = ganz(g[k]); if (n && (!D[k] || n < D[k])) D[k] = n; } D.beste = Math.max(D.beste, D.serie); D.heilmax = Math.max(D.heilmax, D.heil);
    for (const o of ORTE) { const n = ganz((g.v || {})[o]); if (n > (D.v[o] || 0)) D.v[o] = n; } for (const l of ALLE) D.st[l.id] = Math.max(D.st[l.id] || 0, Math.min(3, ganz((g.st || {})[l.id]))); D.gold = Math.max(D.gold, g.gold ? 1 : 0); XP.gold = !!D.gold;
  },
  sichern() { this.offenSek = 0; if (DEBUG.an) return; try { localStorage.setItem(KEY, JSON.stringify({ ...D, blau: Math.floor(D.blau) })); } catch (e) { } },
  code() { return [D.unfall, Math.floor(D.blau), D.serie, D.beste, D.p, D.k, ALLE.map(l => D.st[l.id] || 0).join(''), ORTE.flatMap((o, i) => D.v[o] ? [i, D.v[o]] : []), D.heil, D.heilmax, D.gold, D.deut, D.scharf, D.helf, D.selt]; },   // dreizehntes Feld im Spielstand-Code
  dazu(a) {
    if (!Array.isArray(a)) return; const [unfall, blau, serie, beste, p, k, st, l, heil, heilmax, gold, deut, scharf, helf, selt] = a, v = {}; if (Array.isArray(l)) for (let i = 0; i + 1 < l.length; i += 2) if (ORTE[l[i]]) v[ORTE[l[i]]] = l[i + 1];
    this.dazunehmen({ unfall, blau, serie, beste, p, k, heil, heilmax, gold, deut, scharf, helf, selt, v, st: Object.fromEntries(ALLE.map((q, i) => [q.id, +String(st || '')[i]])) }); this.pruefe(true); XP.malen(); this.sichern();
  },
  debug(an) {   // Debug-Modus: eigener Stand, am Anfang alles Gold; beim Verlassen kommt der echte zurück
    if (an === !!this.echt) return; this.reihe.length = 0; this.ort = '';
    if (an) { this.echt = JSON.stringify(D); Object.assign(D, { unfall: 120, blau: 3600, serie: 30, beste: 30, p: 100, k: 25, heil: 20, heilmax: 20, gold: 1, deut: 60, scharf: 7, helf: 50, selt: 25, v: Object.fromEntries(ORTE.map(o => [o, BEZIRK[2]])), st: Object.fromEntries(LISTE.map(l => [l.id, 3])) }); SP.werte(); }
    else { Object.assign(D, JSON.parse(this.echt)); this.echt = null; } XP.gold = !!D.gold; XP.debug(an); FAHND.debug(an); LERNPC.debug(an);
  },
  setzen(l, n) {   // nur Debug-Modus: Stand einer Reihe; tiefere Werte nehmen Stufe und goldenen Stern zurück, höhere lösen die Freischaltung aus
    if (!DEBUG.an || !Number.isFinite(n)) return; l.setz(Math.max(0, l.id === 'blau' || l.id === 'fang' ? n : Math.floor(n)), this.ort); XP.probe = 0; for (const q of LISTE) D.st[q.id] = Math.min(D.st[q.id], erreicht(q));
    D.gold = +this.alleGold(); XP.gold = !!D.gold; this.pruefe(); XP.malen(); if (WR.raum) { WR.malErfolge(); WR.malTafel(); } if (this.offen) this.malen();
  },
  alleGold: () => LISTE.every(l => D.st[l.id] > 2 || l.id === 'fang' && GRUPPE.voll() > 0),   // eine vollständige Dienstgruppe reicht, damit neue Gruppen niemandem den Stern verbauen
  // ---------------------------------------------------------- Zählen
  einsatz(viertel, ohneHilfe) {   // Einsatzort erreicht (Abholen und Teleport zählen nicht)
    if (!this.X.zaehlt()) return; D.heilmax = Math.max(D.heilmax, ++D.heil); if (ohneHilfe) D.beste = Math.max(D.beste, ++D.serie);
    if (ORTE.includes(viertel)) { const a = D.v[viertel] || 0, s = stufe(a + 1, BEZIRK); D.v[viertel] = a + 1; if (s > stufe(a, BEZIRK)) this.melden(LISTE[1], s, viertel); }
    this.pruefe(); this.sichern();
  },
  mehr(k) { if (!this.X.zaehlt()) return; D[k]++; this.pruefe(); this.sichern(); },   // helf = Ereignisse in der Pause, selt = seltene Einsätze
  riss() { if (!this.X.zaehlt() || !D.serie) return; D.serie = 0; this.sichern(); },   // Karte, Hilfe, Teleport oder übersprungen
  unfall() { const t = performance.now(); if (!this.X.zaehlt() || t - (this.letzter ?? -1e9) < 2000) return; this.letzter = t; D.unfall++; D.heil = 0; this.pruefe(); this.sichern(); },   // ein Zusammenstoß mit mehreren Berührungen ist ein Unfall
  blaulicht(dt) { if (!this.X.zaehlt() || !(dt > 0)) return; D.blau += dt; if ((this.offenSek = (this.offenSek || 0) + dt) > 10) this.sichern(); },
  stufe(l) { return D.st[l.id] || 0; },
  pruefe(still) {
    const b = SP.werte(); D.p = Math.max(D.p, b.p); D.k = Math.max(D.k, b.k); for (const [k, n] of [['deut', b.d], ['scharf', b.b]]) if (n && (!D[k] || n < D[k])) D[k] = n; let neu = false;
    for (const l of LISTE) { const s = erreicht(l); if (s <= (D.st[l.id] || 0)) continue; D.st[l.id] = s; neu = true; if (!still && l.id !== 'bezirk') this.melden(l, s); }
    if (!D.gold && this.alleGold()) { D.gold = 1; XP.gold = neu = true; XP.malen(); if (!still) this.melden(null, 6); }   // goldener Stern, bleibt auch, wenn später neue Reihen dazukommen
    if (neu) { this.sichern(); if (WR.raum) WR.malErfolge(); if (this.offen) this.malen(); }
  },
  // ---------------------------------------------------------- Einblendung beim Erreichen einer Stufe
  melden(l, s, ort) { this.reihe.push([l, s, ort]); },
  zeigen() {   // wartet, bis Rückblick und Menü zu sind; mehrere nacheinander
    if (!this.reihe.length || this.laeuft || this.offen || !this.X.ruhe()) return; const [l, s, ort] = this.reihe.shift(), p = this.pop; this.laeuft = true;
    p.textContent = ''; const t = el('div'); if (l) { t.append(el('b', '', ort ? `${l.name} ${ort}` : l.name), el('span', '', `${STUFEN[s - 1]} erreicht`)); p.append(medaille(s, l.bild, 46), t); } else { const k = el('div', 'eklappe'); k.innerHTML = klappeSvg(s); t.append(el('b', '', s > 5 ? 'Goldener Stern' : `${s}. Stern erreicht`), el('span', '', s > 5 ? 'Willkommen im gehobenen Dienst' : XP.rang(s))); p.append(k, t); }   // ohne Reihe: Aufstieg
    p.classList.add('an'); this.klang(s);
    setTimeout(() => { p.classList.remove('an'); setTimeout(() => { this.laeuft = false; }, 400); }, 4500);
  },
  klang(s) { const a = this.X.ton(); if (!a || a.state !== 'running') return; [523, 659, 784, 1047].slice(0, Math.min(3, s) + 1).forEach((f, i) => { const o = a.createOscillator(), g = a.createGain(), t = a.currentTime + 0.02 + i * 0.11; o.type = 'triangle'; o.frequency.value = f; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.09, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.5); o.connect(g).connect(a.destination); o.start(t); o.stop(t + 0.55); }); },
  probe() { const n = this.nr = (this.nr ?? -1) + 1, l = LISTE[n % LISTE.length]; this.melden(l, n % 3 + 1, l.id === 'bezirk' ? 'Kreuzviertel' : ''); },   // Debug-Menü: Einblendungen der Reihe nach ansehen
  // ---------------------------------------------------------- Texte
  stand(l) { const n = l.wert(), s = this.stufe(l); if (l.id === 'bezirk' && s) { const n = ORTE.filter(o => D.v[o] >= BEZIRK[s - 1]).length; return `${STUFEN[s - 1]} in ${n} von ${ORTE.length} Vierteln`; } if (s > 2) return 'Alles geschafft'; const z = l.ziele[s]; if (l.klein) return `${n ? `Bestwert ${l.zeig(n)}` : 'Noch offen'}, ${l.zeig(z)} für ${STUFEN[s]}`; return `${zahl(Math.floor(n))} von ${zahl(z)} ${z === 1 ? l.eins || 'Uniformteil' : l.was} bis ${STUFEN[s]}`; },
  anteil(l) { const s = this.stufe(l); return s > 2 ? 1 : l.klein ? (n => n ? Math.min(1, l.ziele[s] / n) : 0)(l.wert()) : Math.min(1, l.wert() / l.ziele[s]); },
  tafel(c, w, h, schrift) {   // Board im Raum: je Zeile drei Felder, das letzte zeigt den Dienstgrad; mehr als vier Zeilen werden flacher
    const zl = Math.max(4, Math.ceil((LISTE.length + 1) / 3)), ab = 504 / zl, m = ab / 126, kl = Math.sqrt(m);
    c.fillStyle = '#12233f'; c.fillRect(0, 0, w, h); schrift(c, 'Errungenschaften', 30, 46, 58, '#ffd23f', 'left'); const z = [1, 2, 3].map(s => LISTE.filter(l => this.stufe(l) === s).length);
    z.forEach((n, i) => { const x = w - 330 + i * 115; malMedaille(c, x, 44, 24, i + 1, ''); schrift(c, String(n), x + 34, 47, 40, '#fff', 'left'); });
    const eng = (t, x, y, px, max, f) => { c.font = `700 ${px}px "Barlow Condensed", Arial, sans-serif`; const br = c.measureText(t).width; schrift(c, t, x, y, br > max ? Math.floor(px * max / br) : px, f, 'left'); }, feld = (i, s) => { const x = 20 + (i % 3) * 502, y = 88 + Math.floor(i / 3) * ab; c.fillStyle = s ? '#24508f' : '#1a2c4a'; c.fillRect(x, y, 490, 117 * m); c.strokeStyle = s ? FARBE[s][0] : '#33486c'; c.lineWidth = 4; c.strokeRect(x, y, 490, 117 * m); return [x, y]; };
    LISTE.forEach((l, i) => { const s = this.stufe(l), [x, y] = feld(i, s); malMedaille(c, x + 58, y + 58 * m, 43 * m, s, l.bild); eng(l.name, x + 116, y + 31 * m, 36 * kl, 360, '#fff'); eng(this.stand(l), x + 116, y + 66 * m, 25 * kl, 360, s ? '#dbe8fb' : '#a9bad8');
      c.fillStyle = '#0d1a30'; c.fillRect(x + 116, y + 88 * m, 358, 14 * m); c.fillStyle = FARBE[Math.min(3, s + 1)][0]; c.fillRect(x + 116, y + 88 * m, 358 * this.anteil(l), 14 * m); });
    const [x, y] = feld(LISTE.length, 0), n = XP.sterne; eng(XP.rang(n), x + 20, y + 31 * m, 36 * kl, 450, '#ffd23f'); eng(XP.rest(), x + 20, y + 66 * m, 25 * kl, 450, '#a9bad8'); c.fillStyle = '#ffd23f'; if (n > 5) schrift(c, '★', x + 20, y + 95 * m, 36 * kl, '#ffc928', 'left'); else for (let k = 0; k < 5; k++) { c.globalAlpha = k < n ? 1 : 0.2; schrift(c, '★', x + 20 + k * 30, y + 96 * m, 30 * kl, '#dfe5ec', 'left'); } c.globalAlpha = 1;
  },
  // ---------------------------------------------------------- große Ansicht
  oeffnen() {
    if (this.offen) return; this.offen = true; this.viertel = false; this.seit = performance.now(); this.vorher = document.activeElement;
    if (!this.ui) {
      const u = this.ui = el('div'); u.id = 'emenu'; u.setAttribute('role', 'dialog'); u.setAttribute('aria-modal', 'true'); u.setAttribute('aria-label', 'Errungenschaften'); const c = el('div', 'card'), k = el('div', 'ekopf');
      this.titel = el('h2'); this.zurB = el('button', 'ezur', 'Zurück'); this.zuB = el('button', 'ezu', 'Schließen'); for (const b of [this.zurB, this.zuB]) b.type = 'button'; this.zurB.onclick = () => this.wechseln(false); this.zuB.onclick = () => this.schliessen(); k.append(this.titel, this.zurB, this.zuB);
      this.liste = el('div', 'eliste'); this.liste.tabIndex = 0; c.append(k, this.liste); u.append(c); document.body.append(u);
      for (const a of ['pointerdown', 'pointermove', 'pointerup', 'wheel']) u.addEventListener(a, e => { e.stopPropagation(); if (a === 'pointerdown' && e.target === u) this.schliessen(); });
      u.addEventListener('click', e => { if (performance.now() - this.seit < 450) { e.stopPropagation(); e.preventDefault(); } }, true);   // Handy: der Fingertipp, der die Ansicht öffnet, soll darin nichts auslösen
      this.taste = e => { if (!this.offen) return; e.stopImmediatePropagation(); if ((e.code === 'Escape' || e.code === 'KeyF') && !e.repeat) { e.preventDefault(); if (this.viertel) this.wechseln(false); else this.schliessen(); }
        if (e.code === 'Tab') { const l = [...u.querySelectorAll('button,.eliste,input,select')].filter(q => q.offsetParent), i = l.indexOf(document.activeElement), n = i + (e.shiftKey ? -1 : 1); e.preventDefault(); l[(i < 0 ? 0 : n + l.length) % l.length].focus(); } };
    }
    addEventListener('keydown', this.taste, true); this.ui.style.display = 'flex'; this.malen(); this.liste.scrollTop = 0; this.zuB.focus({ preventScroll: true });
  },
  malen0() { if (WR.raum) WR.malErfolge(); if (this.offen) this.malen(); },
  wechseln(an) { this.viertel = an; this.malen(); this.liste.scrollTop = 0; (an ? this.zurB : this.liste.querySelector('.evb')).focus({ preventScroll: true }); },
  schliessen() { if (!this.offen) return; this.offen = false; removeEventListener('keydown', this.taste, true); this.ui.style.display = 'none'; if (this.ui.contains(document.activeElement)) document.activeElement.blur(); const v = this.vorher; if (v && v !== document.body && v.offsetParent) v.focus(); },
  malen() {
    const L = this.liste, m = LISTE[1], oben = L.scrollTop; L.textContent = ''; L.classList.toggle('viertel', this.viertel); this.titel.textContent = this.viertel ? 'Bezirksbeamter' : 'Errungenschaften'; this.zurB.style.display = this.viertel ? '' : 'none';
    if (this.viertel) for (const [b, orte] of VIERTEL) { const s = el('section'); s.append(el('h3', '', b === 'Hiltrup' ? 'Bezirk Hiltrup' : `Bezirk ${b}`)); for (const o of orte) { const n = D.v[o] || 0, k = stufe(n, BEZIRK), z = el('div', 'ev'); z.append(medaille(k, m.bild, 28), el('span', '', o), el('small', '', k > 2 ? `Gold, ${n} Einsätze` : `${n} von ${BEZIRK[k]} bis ${STUFEN[k]}`)); s.append(z); } L.append(s); }
    else for (const l of LISTE) {
      const s = this.stufe(l), d = el('div', 'ee s' + s), t = el('div', 'et'); t.append(el('h3', '', l.name), el('p', '', l.text)); if (l.extra) t.append(el('p', 'ex', l.extra()));
      if (l.id === 'bezirk') { const b = el('button', 'evb', 'Alle Viertel ansehen'), n = ORTE.filter(o => (D.v[o] || 0) >= BEZIRK[0]).length; b.type = 'button'; b.onclick = () => this.wechseln(true); t.append(el('p', 'ex', `Medaillen in ${n} von ${ORTE.length} Vierteln`), b); }
      const f = el('div', 'ef'), i = el('i'); i.style.width = this.anteil(l) * 100 + '%'; i.style.background = FARBE[Math.min(3, s + 1)][0]; f.append(i); d.append(medaille(s, l.bild, 58), t, el('div', 'es', (s && l.id !== 'bezirk' ? STUFEN[s - 1] + ' · ' : '') + this.stand(l)), f); if (DEBUG.an) d.append(this.regler(l)); L.append(d);
    }
    L.scrollTop = oben;
  },
  regler(l) {   // Debug-Modus: Stand eintippen oder auf „kurz vor“ einer Stufe springen
    const d = el('div', 'edb'), z = el('label', '', 'Stand '), i = el('input'), ein = f => el('small', '', f); i.type = 'number'; i.min = 0; i.step = l.id === 'blau' ? 0.1 : 1; i.value = l.roh ? l.roh() : l.wert(); i.onchange = () => { if (i.value !== '') this.setzen(l, +i.value); }; z.append(i, ein(l.einheit || l.was)); d.append(z);
    if (l.id === 'bezirk') { const s = el('select'); s.setAttribute('aria-label', 'Viertel'); this.ort = this.ort || (o => ORTE.includes(o) ? o : ORTE[0])(this.X.viertel()); for (const o of ORTE) s.append(new Option(o, o, false, o === this.ort)); i.value = D.v[this.ort] || 0; s.onchange = () => { this.ort = s.value; this.malen(); }; d.append(s); }
    const r = el('div', 'edk'); r.append(ein('Kurz vor')); l.ziele.forEach((q, k) => { const b = el('button', '', STUFEN[k]); b.type = 'button'; b.onclick = () => this.setzen(l, l.vor ? l.vor(q) : l.klein ? q + 1 : q - 1); r.append(b); }); d.append(r); return d;
  }
};
const STIL = `#epop{position:fixed;left:50%;top:104px;transform:translate(-50%,-16px);z-index:8;pointer-events:none;display:flex;align-items:center;gap:12px;background:rgba(10,18,32,.94);border:2px solid var(--acc);border-radius:8px;padding:8px 20px 8px 10px;opacity:0;visibility:hidden;transition:opacity .35s,transform .35s,visibility .35s;max-width:calc(100vw - 32px)}#epop.an{opacity:1;visibility:visible;transform:translate(-50%,0)}
#epop b{display:block;font:700 24px/1.1 "Barlow Condensed",sans-serif;color:#fff}#epop span:not(.emed){font:600 17px/1.2 "Barlow Condensed",sans-serif;color:var(--acc)}.emed{display:block;flex:none}.emed svg{display:block;width:100%;height:100%}.eklappe{flex:none;width:36px}.eklappe svg{display:block;width:100%}body.touch .eklappe{width:28px}
body.touch #epop{top:calc(64px + env(safe-area-inset-top));padding:5px 16px 5px 8px}body.touch #epop b{font-size:20px}body.touch #epop .emed{width:38px!important;height:38px!important}@media (prefers-reduced-motion:reduce){#epop{transition:none}}
#emenu{position:fixed;inset:0;display:none;align-items:center;justify-content:center;background:rgba(4,8,16,.72);z-index:6;touch-action:pan-y}
#emenu .card{width:min(1240px,calc(100vw - 24px - env(safe-area-inset-left) - env(safe-area-inset-right)));max-height:calc(100vh - 16px);max-height:calc(100dvh - 16px);display:flex;flex-direction:column;padding:16px 20px;margin:0}
#emenu .ekopf{display:flex;align-items:center;gap:10px;margin-bottom:10px}#emenu h2{font:700 32px/1 "Barlow Condensed",sans-serif;margin:0;flex:1}#emenu .ekopf button{padding:0 18px}#emenu .ezu{background:var(--acc);color:#111;border:0}
#emenu .eliste{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px;overflow:auto;min-height:0;touch-action:pan-y}#emenu .eliste:focus-visible{outline:2px solid var(--acc)}
#emenu .ee{display:grid;grid-template-columns:58px minmax(0,1fr);grid-template-rows:1fr auto auto;gap:6px 12px;background:#14213a;border:2px solid #2a3c5e;border-radius:8px;padding:10px 12px}#emenu .ee.s1{border-color:#b87333}#emenu .ee.s2{border-color:#aeb7c2}#emenu .ee.s3{border-color:#ffc928}
#emenu h3{font:700 21px/1.1 "Barlow Condensed",sans-serif;margin:2px 0 4px;color:#fff}#emenu .ee p{margin:0;font-size:14px;line-height:1.35;color:#c6d2e6}#emenu .ee .ex{margin-top:4px;color:#a9bad8}#emenu .evb{margin-top:8px;padding:0 14px;font-size:16px}
#emenu .es{grid-column:1/3;font:600 16px/1.2 "Barlow Condensed",sans-serif;color:#fff}#emenu .ef{grid-column:1/3;height:9px;background:#0a1426;border-radius:5px;overflow:hidden}#emenu .ef i{display:block;height:100%}
#emenu .edb{grid-column:1/3;border-top:1px solid #2a3c5e;padding-top:7px;display:flex;flex-wrap:wrap;gap:6px;align-items:center;font-size:14px}#emenu .edb label{display:flex;align-items:center;gap:6px;margin:0}#emenu .edb input{width:74px;min-height:36px;margin:0;box-sizing:border-box;font-size:16px;background:#0d1a30;color:#fff;border:1px solid #3a5583;border-radius:5px;padding:0 6px}#emenu .edb select{flex:1 1 110px;min-width:0;min-height:36px;margin:0;font-size:15px}#emenu .edk{display:flex;align-items:center;gap:5px;width:100%}#emenu .edk button{flex:1;min-height:40px;min-width:0;padding:0 4px;font-size:15px;margin:0}
#emenu .eliste.viertel{display:block;columns:3 240px;column-gap:22px}#emenu section{margin-bottom:14px}#emenu section h3{color:var(--acc);border-bottom:1px solid #2a3c5e;padding-bottom:3px;break-after:avoid}
#emenu .ev{display:flex;align-items:center;gap:9px;padding:3px 0;break-inside:avoid;font-size:16px}#emenu .ev small{margin-left:auto;font-size:13px;color:#a9bad8;white-space:nowrap}
@media (max-width:1100px){#emenu .eliste{grid-template-columns:repeat(3,minmax(0,1fr))}}@media (max-width:900px),(max-height:460px){#emenu .eliste{grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}}@media (max-height:460px){#emenu .card{padding:8px 12px}#emenu .ekopf{margin-bottom:6px}#emenu h2{font-size:24px}#emenu .ee{padding:7px 9px}}@media (max-width:560px){#emenu .eliste{grid-template-columns:1fr}}`;
