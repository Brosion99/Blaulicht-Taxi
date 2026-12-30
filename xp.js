// XP und Sterne (Nutzer 28.12.2026): Jeder Einsatz gibt neben den Punkten auch XP. Punkte werden im Wachraum ausgegeben, XP bleiben und bringen Sterne auf die Schulterklappen.
// Die XP liegen wie die Errungenschaften außerhalb des Spielstands: „Dienst beginnen“ und „Spielstand zurücksetzen“ lassen sie stehen. Gezählt wird nur im Einzelspieler.
import { DEBUG } from './debug.js';
import { sterneSetzen, klappeSvg } from './uniformen.js';
export const AB = [0, 7500, 15000, 40000, 75000];   // XP insgesamt für 1 bis 5 Sterne (Nutzer 30.12.), also rund 75, 150, 400 und 750 Einsätze
const FRUEHER = [0, 1000, 3000, 7000, 15000], stern = (xp, ab = AB) => ab.filter(a => xp >= a).length;   // Schwellen bis 30.12.: Wer danach schon Sterne hatte, behält sie (XP.gut)
const GUT = 'sm_sterne', KEY = 'sm_xp', RANG = ['Polizeikommissar', 'Polizeioberkommissar', 'Polizeihauptkommissar', 'Polizeihauptkommissar (A 12)', 'Erster Polizeihauptkommissar', 'Gehobener Dienst'];   // 6 = goldener Stern: alle Errungenschaften auf Gold (Nutzer 28.12.)
const $ = id => document.getElementById(id), zahl = n => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '.'), ganz = x => Number.isFinite(x) && x > 0 ? Math.floor(x) : 0;
export const XP = {
  erster: true, anwaerter: false, xp: 0, gut: 1, je: 100, an: true, gold: false, probe: 0, echt: null, X: null,   // je = XP für einen Einsatz genau in der Sollzeit; an = false schaltet XP samt Anzeige ab; gold setzt erfolge.js
  init(X) {   // X: { zaehlt(), alt(), feier(sterne) } aus game.js
    this.X = X; let g = null; try { g = localStorage.getItem(KEY); } catch (e) { }
    let s = 0; try { s = ganz(+localStorage.getItem(GUT)); } catch (e) { }
    if (g === null) { this.xp = this.alt(); s = 0; } else this.xp = ganz(+g); this.gut = Math.min(5, s || stern(this.xp, FRUEHER)); this.sichern();
    $('dbst').querySelectorAll('button').forEach((b, i) => { b.onclick = () => { this.probe = i + 1; this.malen(); }; }); this.malen();
  },
  alt() { let n = 0; try { for (const v of Object.values(JSON.parse(localStorage.getItem('sm_erfolge') || '{}').v || {})) n += ganz(v); } catch (e) { } return Math.max(n, ganz(this.X.alt())) * 100; },   // Spielstand von vor den XP: bisherige Einsätze zählen nachträglich
  sichern() { if (DEBUG.an) return; this.gut = this.stufe; try { localStorage.setItem(KEY, String(this.xp)); localStorage.setItem(GUT, String(this.gut)); } catch (e) { } },
  debug(an) {   // Debug-Modus rechnet mit eigenen Werten, danach gilt wieder der echte Stand
    if (an === !!this.echt) return; if (an) { this.echt = [this.xp, this.gut]; this.xp = AB[4]; this.gut = 1; } else { [this.xp, this.gut] = this.echt; this.echt = null; } this.probe = 0; this.malen();
  },
  aktiv() { return this.an && this.X.zaehlt(); },
  get stufe() { return Math.max(this.gut, stern(this.xp)); },   // 1 bis 5 nach XP, nie weniger als schon verdient (gut)
  get sterne() { return DEBUG.an ? this.probe || (this.gold ? 6 : this.stufe) : this.anwaerter ? 0 : this.gold ? 6 : this.stufe > 1 || this.erster ? this.stufe : 0; },   // was auf der Schulter liegt; probe = im Debug-Menü nur zum Ansehen gewählt
  einsatz(rest, teleport) { return teleport ? 0 : this.geben(Math.max(this.je / 2, Math.min(this.je * 1.5, Math.round(this.je + rest / 2)))); },   // rest = Sekunden unter der Sollzeit: je 2 Sekunden 1 XP mehr oder weniger, 50 bis 150; nach Teleport nichts
  geben(n) {   // n < 0 zieht ab, höchstens bis zur Schwelle des erreichten Sterns: Sterne gehen nie verloren. Liefert die tatsächliche Änderung.
    if (!this.aktiv() || !Number.isFinite(n)) return 0; const vor = this.stufe, alt = this.xp; this.xp = Math.max(AB[stern(alt) - 1], alt + Math.trunc(n)); if (this.xp === alt) return 0;
    this.probe = 0; this.sichern(); this.malen(); if (this.stufe > vor && !this.gold) this.X.feier(this.stufe); return this.xp - alt;
  },
  dazu(xp, einsaetze, sterne) { const n = Number.isFinite(xp) ? ganz(xp) : ganz(einsaetze) * 100; this.xp = Math.max(this.xp, n); this.gut = Math.max(this.gut, Math.min(5, ganz(sterne) || stern(n, FRUEHER))); this.sichern(); this.malen(); },   // aus einem Spielstand-Code: das Höhere gilt; alte Codes kennen nur die Einsätze, Codes bis 30.12. keine Sterne
  code() { return { xs: this.stufe }; },
  aus: a => (a.find(q => q && Number.isFinite(q.xs)) || {}).xs,
  rang: n => n ? RANG[n - 1] : 'Kommissaranwärter',   // 0 Sterne: vor dem Tutorial (tutorial.js)
  rest() { const n = this.stufe; return !this.sterne ? 'Erster Stern: Tutorial im Einzelspieler abschließen' : this.gold ? 'Alle Errungenschaften auf Gold' : n > 4 ? 'Goldener Stern: alle Errungenschaften auf Gold' : `Noch ${zahl(AB[n] - this.xp)} XP bis zum ${n + 1}. Stern`; },
  malen() {
    const n = this.sterne, g = n > 5; sterneSetzen(n); $('xpb').style.display = this.an ? '' : 'none'; $('xpz').textContent = `${zahl(this.xp)} XP`; $('xps').textContent = n ? '★'.repeat(g ? 1 : n) : 'Anwärter'; $('xps').classList.toggle('gold', g); $('xps').setAttribute('aria-label', g ? 'Goldener Stern' : !n ? 'Kommissaranwärter, noch kein Stern' : `${n} ${n === 1 ? 'Stern' : 'Sterne'}`);
    $('xpk').innerHTML = klappeSvg(n); $('xpr').textContent = this.rang(n); $('xpt').textContent = `${zahl(this.xp)} XP. ${this.rest()}.`; $('dbst').querySelectorAll('button').forEach((b, i) => b.classList.toggle('on', i + 1 === n));
  }
};
