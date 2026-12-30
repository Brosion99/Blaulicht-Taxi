// Tutorial (Nutzer 30.12.2026): Als Kommissaranwärter mit einem Streifen auf der Schulter geht man geführt durch alle Bereiche und verdient den ersten Stern.
// Jeder Abschnitt ist einzeln überspringbar (Weiter, Enter), die Kapitelliste springt an jede Stelle. Die Stimme liest vor; ist sie fertig, geht es von allein weiter.
// Im Tutorial wird nichts gespeichert außer dem Stern und dem Kapitel, bei dem es weitergeht: Punkte, XP, Lernstand und Errungenschaften bleiben unberührt.
import { XP, AB } from './xp.js';
import { WR } from './wachraum.js';
import { SP } from './schiess.js';
import { FIGUR } from './figur.js';
import { ERFOLGE } from './erfolge.js';
import { HAENDLER } from './fahrzeuge.js';
import { klappeSvg } from './uniformen.js';
const $ = id => document.getElementById(id), PI = Math.PI, lies = k => { try { return localStorage.getItem(k); } catch (e) { return null; } }, merk = (k, v) => { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch (e) { } };
const el = (n, k, t) => { const e = document.createElement(n); if (k) e.className = k; if (t) e.textContent = t; return e; }, zahl = n => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
let X = null;   // Zugänge aus game.js
const m = () => X.mission(), taste = c => TUT.tasten.has(c);
// Ein Abschnitt: t = Text, z = was leuchtet, tun = Aufgabe in einer Zeile, ok = geschafft, hilf = „Überspringen“ erledigt es, vor = Vorbereitung.
// Paare [PC, Handy], wo sich die Bedienung unterscheidet. menue/karte: bleibt über Menü oder Karte stehen; raum/ort: im Wachraum an dieser Stelle [x, z, Blick]; einsatz: braucht diesen Einsatz.
const KAPITEL = [
  { n: 'Willkommen', l: [
    { t: 'Willkommen bei der Polizei Münster! Du startest als Kommissaranwärter: Auf deinen Schultern liegt noch kein Stern, nur ein Streifen.' },
    { t: 'Wir gehen einmal durch alle Bereiche des Spiels. Zum Schluss kommt eine kurze Prüfungsfahrt, und dann gibt es deinen ersten Stern.' },
    { t: ['Du liest schneller, als ich spreche? „Weiter“ oder <kbd>Enter</kbd> springt zum nächsten Abschnitt. Mit „Kapitel“ kommst du direkt an jede Stelle.', 'Du liest schneller, als ich spreche? „Weiter“ springt zum nächsten Abschnitt. Mit „Kapitel“ kommst du direkt an jede Stelle.'], z: '#tutw,#tutl' }] },
  { n: 'Fahren', l: [
    { t: ['Gas gibst du mit <kbd>W</kbd>, gelenkt wird mit <kbd>A</kbd> und <kbd>D</kbd>. Die Pfeiltasten gehen auch.', 'Rechts unten ist das Gas, links lenkst du mit den beiden Pfeilen.'], z: ['', '#tg,#tl,#tr'], tun: 'Fahr ein kleines Stück', vor: () => { TUT.weg = 0; }, ok: () => TUT.weg > 30 },
    { t: ['Mit <kbd>S</kbd> bremst du. Hältst du die Taste nach dem Anhalten weiter gedrückt, fährst du rückwärts.', 'Daneben liegt die Bremse. Hältst du sie nach dem Anhalten weiter gedrückt, fährst du rückwärts.'], z: ['', '#tb'], tun: 'Bremse und fahr kurz rückwärts', ok: () => X.st.v < -0.8 },
    { t: ['Die <kbd>Leertaste</kbd> ist die Handbremse. <kbd>Strg</kbd> schaltet den Driftmodus: Dann bricht das Heck in Kurven aus, bis du anhältst oder noch einmal drückst.', '„Handbremse“ schaltet den Driftmodus: Dann bricht das Heck in Kurven aus, bis du anhältst oder noch einmal tippst.'], z: ['#dmode', '#thb'], tun: 'Schalte den Driftmodus ein', ok: () => X.st.dmode },
    { t: ['Im Feld unter dem Tacho stellst du den Tempomat ein: Zahl anklicken, Höchsttempo eintippen. Schneller wird der Wagen dann nicht. Leer heißt aus.', 'Im kleinen Feld über der Kamera stellst du den Tempomat ein: antippen, Höchsttempo eingeben. Schneller wird der Wagen dann nicht.'], z: '#tempof', vor: () => X.drift(false) },
    { t: 'Neben dem Tempo steht das Tempolimit der Straße. Die Zahl wird rot, wenn du ohne Martinshorn deutlich zu schnell bist.', z: '#dash' },
    { t: 'Oben liest du, in welcher Straße und in welchem Stadtteil du bist. Um diese Namen geht es: Mit der Zeit findest du jede Adresse aus dem Kopf.', z: '#topc' },
    { t: ['Steckst du irgendwo fest? <kbd>R</kbd> stellt dich zurück auf die Straße. Das kostet nichts.', 'Steckst du irgendwo fest? Dieser Knopf stellt dich zurück auf die Straße. Das kostet nichts.'], z: ['', '#tR'], tun: ['Drück R', 'Tippe auf „Zurück auf die Straße“'], ok: () => taste('KeyR') }] },
  { n: 'Kamera und Blaulicht', l: [
    { t: ['Mit <kbd>C</kbd> wechselst du die Kamera: hinter dem Wagen, vom Fahrersitz aus und von oben.', 'Die Kamera wechselst du hier: hinter dem Wagen, vom Fahrersitz aus und von oben.'], z: ['', '#tCam'], tun: 'Wechsle die Kamera', ok: () => taste('KeyC') },
    { t: ['Umsehen kannst du dich, indem du mit gedrückter Maustaste ziehst.', 'Umsehen kannst du dich, indem du mit dem Finger über das Bild wischst.'] },
    { t: ['<kbd>H</kbd> schaltet Blaulicht und Martinshorn ein. Die anderen Autos machen dir dann Platz.', 'Hier schaltest du Blaulicht und Martinshorn ein. Die anderen Autos machen dir dann Platz.'], z: ['', '#tH'], tun: 'Schalte das Blaulicht ein', ok: () => X.siren() },
    { t: ['Noch einmal <kbd>H</kbd> schaltet es aus. Lautstärke und Klang stellst du im Menü ein.', 'Noch einmal tippen schaltet es aus. Lautstärke und Klang stellst du im Menü ein.'], z: ['', '#tH'], tun: 'Schalte das Blaulicht aus', ok: () => !X.siren(), hilf: () => X.hornAus() }] },
  { n: 'Funk und Kollegen', crew: 0, l: [
    { t: 'Dein Auftrag: Du holst Kollegen ab und bringst sie zu ihren Einsätzen. Wohin es geht, sagt dir die Leitstelle über Funk.', z: '#radio' },
    { t: ['Das war dein Funkspruch. Oben links steht er zum Nachlesen, ein Klick klappt ihn auf und zu.', 'Das war dein Funkspruch. Oben links steht er zum Nachlesen, antippen klappt ihn auf und zu.'], z: '#radio', einsatz: 'holen' },
    { t: ['Nicht verstanden? <kbd>F</kbd> wiederholt den letzten Funkspruch.', 'Nicht verstanden? Dieser Knopf wiederholt den letzten Funkspruch.'], z: ['#radio', '#tF'], einsatz: 'holen', tun: 'Lass ihn wiederholen', ok: () => taste('KeyF') },
    { t: 'Im Funkfeld läuft deine Zeit, daneben steht die Sollzeit. Je schneller du bist, desto mehr Punkte und XP bringt ein Einsatz.', z: '#radio', einsatz: 'holen' },
    { t: 'Ausnahmsweise zeigen dir eine Linie und eine Lichtsäule den Weg. Halte im blauen Kreis an, dann steigen die Kollegen ein.', einsatz: 'holen', vor: () => X.weg(true), fahrt: 1, tun: 'Folge der Linie und halte im blauen Kreis', ok: () => da('pickup'), hilf: () => X.hin() },
    { t: 'Nach jedem Halt kommt der Rückblick. Gelb war dein Weg, grün der kürzeste erlaubte. So lernst du die besten Strecken.' },
    { t: ['Mit <kbd>B</kbd> öffnest du den letzten Rückblick später noch einmal.', 'Solange der Rückblick offen ist, steht das Spiel. Erst mit „Weiter“ geht es los.'] },
    { t: 'Jetzt sitzen vier Kollegen im Wagen. Bei jedem Einsatz steigen zwei aus. Ist der Wagen leer, holst du neue ab.', z: ['#crew', ''] }] },
  { n: 'Einsatz und Hilfen', l: [
    { t: 'Jetzt kommt ein Einsatz. Eigentlich findest du die Adresse aus dem Kopf. Wenn nicht, gibt es Hilfen, die in der Kampagne Punkte kosten.', z: '#radio', einsatz: 'bringen' },
    { t: ['<kbd>G</kbd> holt dir einen Tipp: Die Leitstelle nennt einen bekannten Ort in der Nähe. Das kostet 25 Punkte.', 'Hier holst du dir einen Tipp: Die Leitstelle nennt einen bekannten Ort in der Nähe. Das kostet 25 Punkte.'], z: ['', '#tTipp'], einsatz: 'bringen', tun: 'Hol dir einen Tipp', ok: () => !!(m() && m().tipp) },
    { t: ['<kbd>T</kbd> zeigt dir das Ziel: einmal die Lichtsäule (50 Punkte), gleich noch einmal den Pfeil dazu (zusammen 75), ein drittes Mal den ganzen Weg (zusammen 100).', 'Hier siehst du das Ziel: einmal tippen zeigt die Lichtsäule (50 Punkte), noch einmal den Pfeil dazu (zusammen 75), ein drittes Mal den ganzen Weg (zusammen 100).'], z: ['', '#tT'], einsatz: 'bringen', tun: ['Drück T dreimal kurz nacheinander', 'Tippe dreimal kurz nacheinander'], ok: () => X.hilfe() === 5, hilf: () => X.weg() },
    { t: 'Später schaltet derselbe Griff die Hilfe wieder aus. Nach dem Einsatz endet sie von allein, damit sie nie ungewollt Punkte kostet.', einsatz: 'bringen' },
    { t: ['<kbd>M</kbd> öffnet die Karte von ganz Münster. Während eines Einsatzes kostet jedes Öffnen 50 Punkte.', 'Dieser Knopf öffnet die Karte von ganz Münster. Während eines Einsatzes kostet jedes Öffnen 50 Punkte.'], z: ['', '#tMap'], einsatz: 'bringen', tun: 'Öffne die Karte', ok: () => X.karte(), hilf: () => X.karteAuf(true), karte: 1 },
    { t: ['Ziehen verschiebt die Karte, das Mausrad zoomt. Ein Doppelklick bringt dich sofort dorthin, dann gibt der Einsatz aber keine Punkte und XP.', 'Ziehen verschiebt die Karte, zwei Finger zoomen. Doppelt tippen bringt dich sofort dorthin, dann gibt der Einsatz aber keine Punkte und XP.'], z: '#mbtn', einsatz: 'bringen', karte: 2, tun: ['Schließ die Karte mit M oder ✕', 'Schließ die Karte mit ✕'], ok: () => !X.karte(), hilf: () => X.karteAuf(false) },
    { t: 'Abzüge gehen nur vom laufenden Einsatz ab, nie unter null. Auch ein Unfall kostet Punkte und dazu 10 XP. Was du gesammelt hast, bleibt dir.', einsatz: 'bringen' },
    { t: 'Bring die Kollegen jetzt zum Einsatzort. Auch hier gilt: im blauen Kreis anhalten, dann steigen sie aus.', einsatz: 'bringen', vor: () => X.weg(), fahrt: 1, tun: 'Halte am Einsatzort im blauen Kreis', ok: () => da('deliver'), hilf: () => X.hin() }] },
  { n: 'Punkte und Sterne', l: [
    { t: 'Punkte sammelst du mit jedem Einsatz. Auf der Wache gibst du sie für neue Fahrzeuge und Kleidung aus.', z: '#stat' },
    { t: () => `XP behältst du für immer, sie bringen Sterne. Den ersten gibt es für dieses Tutorial, die nächsten bei ${zahl(AB[1])}, ${zahl(AB[2])}, ${zahl(AB[3])} und ${zahl(AB[4])} XP.`, z: '#xpb' },
    { t: 'Im Funkfeld steht manchmal „dringend“, „eilig“ oder „ohne Eile“. Ist es dringend, zählt vor allem die Zeit. Ohne Eile zählt vor allem, dass du keinen Unfall baust.', z: '#radio' }] },
  { n: 'Abbruch und Pause', l: [
    { t: ['Passt dir ein Einsatz nicht? Drück kurz <kbd>X</kbd>, dann bekommst du einen neuen.', 'Passt dir ein Einsatz nicht? Tippe kurz auf diesen Knopf, dann bekommst du einen neuen.'], z: ['', '#tX'], einsatz: 'bringen', tun: ['Drück kurz X', 'Tippe kurz auf den Knopf'], ok: () => TUT.neuN > 0 || X.pause() },
    { t: ['Hältst du <kbd>X</kbd> gedrückt, brichst du den Einsatz ab und machst Pause.', 'Hältst du den Knopf gedrückt, brichst du den Einsatz ab und machst Pause.'], z: ['', '#tX'], einsatz: 'bringen', pause: 1, tun: ['Halte X gedrückt', 'Halte den Knopf gedrückt'], ok: () => X.pause(), hilf: () => X.pausieren(true) },
    { t: 'In der Pause fährst du frei herum. Karte, Teleport und Unfälle kosten dann nichts. So lernst du in Ruhe Straßennamen.', pause: 2 },
    { t: ['Unterwegs siehst du manchmal ein gelbes Ausrufezeichen, etwa bei einer Panne. Halte daneben und hilf mit <kbd>K</kbd>, das bringt ein paar Punkte.', 'Unterwegs siehst du manchmal ein gelbes Ausrufezeichen, etwa bei einer Panne. Halte daneben und tippe auf den Knopf, der dann erscheint. Das bringt ein paar Punkte.'], pause: 2 },
    { t: ['Mit <kbd>X</kbd> endet die Pause und der nächste Einsatz kommt.', 'Derselbe Knopf beendet die Pause und holt den nächsten Einsatz.'], z: ['', '#tX'], pause: 2, tun: 'Beende die Pause', ok: () => !X.pause(), hilf: () => X.pausieren(false) }] },
  { n: 'Die Wache', vor: () => X.anWache(), l: [
    { t: 'Vor jeder Wache leuchtet ein blauer Kreis mit dem Schild „Wachraum“. Halte darin an, dann gehst du hinein.', wache: 1, fahrt: 1, tun: 'Halte im blauen Kreis vor der Wache', ok: () => WR.an, hilf: () => X.hinein() },
    { t: ['Drinnen gehst du mit <kbd>W A S D</kbd> und siehst dich mit gedrückter Maustaste um. <kbd>Umschalt</kbd> läuft, <kbd>C</kbd> wechselt in deine Augen.', 'Drinnen wischst du links über das Bild, um zu gehen, und rechts, um dich umzusehen. Der Kameraknopf rechts oben wechselt in deine Augen.'], raum: 1, vor: () => { TUT.gang = null; }, tun: 'Geh ein paar Schritte', ok: () => { if (!WR.an) return false; if (!TUT.gang) TUT.gang = [WR.x, WR.z]; return Math.hypot(WR.x - TUT.gang[0], WR.z - TUT.gang[1]) > 1.2; } },
    { t: ['Stehst du vor etwas Besonderem, erscheint ein Knopf. Mit <kbd>F</kbd> sprichst du Leute an und öffnest Tafeln. Ich führe dich jetzt einmal herum.', 'Stehst du vor etwas Besonderem, erscheint ein Knopf. Damit sprichst du Leute an und öffnest Tafeln. Ich führe dich jetzt einmal herum.'], raum: 1 },
    { t: 'Das ist die Tafel der Dienstgruppen. Mit einem Code schaltest du deine Gruppe frei. Dann warten beim Abholen manchmal Special Kollegen, die du hier sammelst.', raum: 1, ort: [-8.8, -4.3, PI / 2] },
    { t: 'An diesem PC lernst du Straßennamen auf der Karte: Straßen finden, benennen, Wege beschreiben und Fehler wiederholen.', raum: 1, ort: [-6.45, -0.6, 0] },
    { t: 'Hier hängen deine Errungenschaften mit Medaillen in Bronze, Silber und Gold. Alles auf Gold bringt am Ende den goldenen Stern.', raum: 1, ort: [0.2, -5.6, 0] },
    { t: ['Die Fahndungstafel zeigt gesuchte Personen und Autos. Entdeckst du draußen eines der Merkmale, halte daneben und kontrolliere mit <kbd>K</kbd>: 200 Punkte.', 'Die Fahndungstafel zeigt gesuchte Personen und Autos. Entdeckst du draußen eines der Merkmale, halte daneben und tippe auf „kontrollieren“: 200 Punkte.'], raum: 1, ort: [-3.4, 5.4, PI] },
    { t: 'Beim Autohändler schaltest du mit Punkten neue Streifenwagen und ein Motorrad frei. Jedes Fahrzeug fährt sich anders und hat eigene Sitzplätze.', raum: 1, ort: [-5.6, 5.45, PI / 2] },
    { t: 'Vor dem Spiegel in der Umkleide änderst du deine Figur: Größe, Statur, Haare, Bart, Brille und mehr.', raum: 1, ort: [4.4, 10.2, PI / 2] },
    { t: 'Der Ausrüster hat Kleidung in drei Lagen, dazu Hosen, Holster, Mützen und Helme. Bezahlt wird auch hier mit Punkten.', raum: 1, ort: [8.2, 11.4, PI] },
    { t: 'Auf dem Schießstand übst du mit Kimme und Korn. Es gibt mehrere Übungen, auch auf Zeit und gegen einen Kollegen.', raum: 1, ort: [13.5, 3.4, 0] },
    { t: 'Raus geht es durch den Kreis an der Tür oder mit dem Knopf „Wache verlassen“ oben rechts.', z: '#wrraus', raum: 1, ort: [0, 3.2, PI], tun: 'Verlass die Wache', ok: () => TUT.drin && !WR.an && !WR.wechsel, hilf: () => WR.schluss(true) }] },
  { n: 'Das Menü', l: [
    { t: ['<kbd>Esc</kbd> öffnet das Menü. Das Spiel steht dann, auch deine Einsatzzeit.', 'Hier öffnest du das Menü. Das Spiel steht dann, auch deine Einsatzzeit.'], z: ['#menubtn', '#tM'], menue: 1, tun: 'Öffne das Menü', ok: () => X.menue(), hilf: () => X.menueAuf(true) },
    { t: ['Die Einstellungen sind in Reiter geteilt. Unter „Gameplay“ stehen zuerst dein Dienstgrad, deine Figur und die Errungenschaften.', 'Die Einstellungen sind links in Reiter geteilt. Unter „Gameplay“ stehen zuerst dein Dienstgrad, deine Figur und die Errungenschaften.'], menue: 2, z: '#gtab-spiel,#xpf', roll: '#xpf' },
    { t: 'Wähle hier, in welchen Stadtteilen deine Einsätze liegen, von welcher Wache du startest und wie weit die Fahrten sind. Fang ruhig klein an.', menue: 2, z: '#gdist,#gwache,#gdiff', roll: '#gdist' },
    { t: 'Unter „Grafik“ bestimmst du, wie viel in der Stadt los ist: geparkte Autos, Verkehr, Fußgänger, Radfahrer, Busse. Ruckelt es, hilft weniger davon oder „Einfache Grafik“.', menue: 2, z: '#gtab-grafik,[data-stufe=auto]', roll: '[data-stufe=park]' },
    { t: 'Unter „Ton“ wählst du die Funkstimme und die Lautstärken.', menue: 2, z: '#gtab-ton,#gvoice', roll: '#gvoice' },
    { t: 'Unter „Speichern“ bekommst du einen Code. Damit nimmst du deinen Spielstand auf ein anderes Gerät mit.', menue: 2, z: '#gtab-stand,#gscode', roll: '#gscode' },
    { t: ['Unter „Steuerung“ stehen Kamera und alle Tasten zum Nachlesen. Mit „Zum Hauptmenü“ hörst du auf, in der Kampagne wird dabei gespeichert.', 'Unter „Steuerung“ stehen Kamera und Bedienung. Mit „Zum Hauptmenü“ hörst du auf, in der Kampagne wird dabei gespeichert.'], menue: 2, z: '#gtab-steuer,#ghaupt', roll: '#gcam' },
    { t: ['Schließ das Menü mit <kbd>Esc</kbd> oder „Weiterfahren“.', 'Schließ das Menü mit „Weiterfahren“.'], menue: 2, z: '#gclose', tun: 'Schließ das Menü', ok: () => !X.menue(), hilf: () => X.menueAuf(false) },
    { t: 'Im Hauptmenü wartet neben der Kampagne auch das Freie Lernen: nur Einsätze, ohne Punkte, alle Hilfen frei.' },
    { t: 'Und es gibt den Mehrspieler: Bis zu acht Streifenwagen fahren um die Wette zum selben Einsatz.' }] },
  { n: 'Prüfungsfahrt', l: [
    { t: 'Jetzt zählt es. Du bekommst einen kurzen Einsatz und fährst ihn selbst. Hilfen sind erlaubt, nur Teleport und Überspringen nicht.', z: '' },
    { t: ['Finde die Adresse und halte im blauen Kreis. Kommst du nicht weiter: <kbd>G</kbd> für einen Tipp, <kbd>T</kbd> für den Weg.', 'Finde die Adresse und halte im blauen Kreis. Kommst du nicht weiter, nutze Tipp und Hilfe.'], z: ['', '#tTipp,#tT'], einsatz: 'bringen', pflicht: 1, fahrt: 1, tun: 'Prüfung: Fahr zum Einsatzort', ok: () => da('deliver') }] }
];
const da = art => !!(m() && m().ok && m().kind === art && !X.rueckblick());
const PRUEFUNG = KAPITEL.length - 1, FLAG = 'sm_tut', STAND = 'sm_tutk', STUMM = 'sm_tutv';
const SPRICH = { Strg: 'Steuerung', Esc: 'Escape', Umschalt: 'die Umschalttaste' };
export const TUT = {
  an: false, kap: 0, nr: 0, liste: false, feier: false, tasten: new Set(), weg: 0, neuN: 0, gang: null, drin: false, laut: true, war: new Set(),
  // ---------------------------------------------------------- Der erste Stern
  laden(alt) {   // alt: schon gespielt? Wer vor dem Tutorial angefangen hat, behält seinen Stern
    let f = lies(FLAG); if (f !== '0' && f !== '1') { f = alt ? '1' : '0'; merk(FLAG, f); } XP.erster = f === '1'; XP.malen();
  },
  verdient() { XP.erster = true; merk(FLAG, '1'); },
  code() { return { tu: XP.erster ? 1 : 0 }; },
  aus: a => { const o = a.find(q => q && typeof q === 'object' && !Array.isArray(q) && 'tu' in q); return o ? o.tu : 1; },   // Codes von vor dem Tutorial: Stern war schon da
  dazu(n) { if (n !== 0) this.verdient(); XP.malen(); this.knopf(); },
  // ---------------------------------------------------------- Start und Ende
  init(x) {
    X = x; this.laut = lies(STUMM) !== '0'; document.head.append(el('style', '', STIL)); const d = this.ui = el('div'); d.id = 'tut'; d.setAttribute('role', 'region'); d.setAttribute('aria-label', 'Tutorial');
    d.innerHTML = `<div class="tk"><b id="tutn"></b><span id="tutz"></span><button id="tutv" type="button"></button></div><p id="tutt" aria-live="polite"></p><p id="tuta"></p><div class="tb"><button id="tutr" type="button" aria-label="Zurück">‹</button><button id="tutl" type="button">Kapitel</button><button id="tutw" type="button"></button></div>`;
    const l = this.wahl = el('div'); l.id = 'tutwahl'; l.setAttribute('role', 'dialog'); l.setAttribute('aria-label', 'Kapitel wählen'); l.innerHTML = '<div class="card"><div class="tkopf"><h2>Kapitel</h2><button id="tutende" type="button">Tutorial beenden</button><button id="tutzu" type="button">Schließen</button></div><div id="tutkl"></div></div>';
    const f = this.stern = el('div'); f.id = 'tutstern'; f.setAttribute('role', 'dialog'); f.setAttribute('aria-label', 'Tutorial geschafft'); f.innerHTML = '<div class="card"><div id="tutkp"><div class="alt"></div><div class="neu"></div></div><h2 id="tutsh"></h2><p id="tutst"></p><div class="tb"><button id="tutka" type="button">Zur Kampagne</button><button id="tuthm" type="button">Zum Hauptmenü</button></div></div>';
    document.body.append(d, l, f);
    for (const q of [d, l, f]) for (const a of ['pointerdown', 'pointermove', 'pointerup', 'wheel']) q.addEventListener(a, e => e.stopPropagation(), { passive: true });
    const tipp = (id, fn) => { const b = $(id); b.addEventListener('click', e => { e.preventDefault(); b.blur(); fn(); }); };
    tipp('tutw', () => this.vor()); tipp('tutr', () => this.zurueck()); tipp('tutl', () => this.kapitel(true)); tipp('tutzu', () => this.kapitel(false)); tipp('tutende', () => X.hauptmenue());
    tipp('tutv', () => { this.laut = !this.laut; merk(STUMM, this.laut ? null : '0'); this.still(); this.gesagt = false; this.stimme(); });
    tipp('tutka', () => { X.hauptmenue(); X.kampagne(); }); tipp('tuthm', () => X.hauptmenue());
    l.addEventListener('click', e => { if (e.target === l) this.kapitel(false); });
    $('tutstart').addEventListener('click', () => this.beginnen()); this.knopf();
  },
  knopf() {   // Auswahl im Einzelspieler: für Neue steht das Tutorial vorn
    const b = $('tutstart'); if (!b) return; const k = +lies(STAND) || 0; $('tutstand').textContent = k ? `weiter bei Kapitel ${k + 1}` : XP.erster ? 'erneut ansehen' : 'für den ersten Stern';
    b.parentNode.classList.toggle('tutneu', !XP.erster);
  },
  beginnen() {
    if (this.an || !X.bereit()) return; this.an = true; this.feier = false; this.war.clear(); XP.anwaerter = true; document.body.classList.add('tut'); X.start(); XP.malen(); this.stimme();
    const k = Math.min(PRUEFUNG, Math.max(0, Math.floor(+lies(STAND) || 0))); for (let i = 0; i < k; i++) this.war.add(i); this.geh(k, 0, true);
  },
  ende() {   // aufgerufen aus zumHauptmenue
    if (!this.an) return; this.still(); this.an = this.liste = this.feier = false; XP.anwaerter = false; HAENDLER.fest = ''; this.zeig(''); for (const q of [this.ui, this.wahl, this.stern]) q.style.display = 'none'; document.body.classList.remove('tut'); XP.malen(); this.knopf();
  },
  get halt() { return this.liste || this.feier; },   // Spiel steht
  get abschnitt() { return this.an ? KAPITEL[this.kap].l[this.nr] : null; },
  darfWache() { return KAPITEL[this.kap].n === 'Die Wache'; }, darfPause() { const s = this.abschnitt; return !!(s && s.pause); },
  // ---------------------------------------------------------- Ablauf
  geh(k, n, neu) {
    this.still(); const K = KAPITEL[k]; this.kap = k; this.nr = n; const s = K.l[n];
    if (neu) { X.sauber(K.crew); if (K.vor) K.vor(); merk(STAND, k ? k : null); this.neuN = 0; }
    this.tasten.clear(); this.fertig = false; this.zeit = this.warte = 0; this.gesagt = this.zuende = this.gestellt = this.drin = false;
    if (s.menue === 2 && !X.menue()) X.menueAuf(true); if (s.karte === 2 && !X.karte()) X.karteAuf(true); if (!s.menue && X.menue()) X.menueAuf(false); if (!s.karte && X.karte()) X.karteAuf(false);
    if (!s.raum && (WR.an || WR.wechsel) && !s.wache) WR.schluss(true); if (s.raum && !WR.an && !WR.wechsel) X.hinein();
    if (s.pause === 2 && !X.pause()) X.pausieren(true); else if (!s.pause && X.pause()) X.pausieren(false);
    if (s.einsatz && !(m() && !m().ok && m().kind === (s.einsatz === 'holen' ? 'pickup' : 'deliver'))) this.einsatz(s.einsatz);
    if (s.vor) s.vor(); this.text(); if (s.roll) requestAnimationFrame(() => { const q = document.querySelector(s.roll), r = q && q.closest('section[data-r]'), b = q && q.closest('.mbody'); if (r) document.getElementById('gtab-' + r.dataset.r).click(); const o = q && (q.closest('.opt') || q); if (b) b.scrollTop += o.getBoundingClientRect().top - b.getBoundingClientRect().top - 8; });
  },
  einsatz(art) { const pr = this.kap === PRUEFUNG; X.einsatz(art, pr ? 350 : 220, pr ? 800 : 520); },
  neu() {   // X, Menü „Einsatz überspringen“ und Ende der Pause
    const s = this.abschnitt; if (!s) return; if (s.pflicht) { X.toast('In der Prüfung wird nicht übersprungen'); return; } if (!s.einsatz && !s.pause) { X.toast('Einsätze kommen gleich'); return; } this.neuN++; this.einsatz(s.einsatz || 'bringen'); if (s.fahrt && s.vor) s.vor();
  },
  vor() {   // „Weiter“ und „Überspringen“
    const s = this.abschnitt; if (!s || this.halt) return; if (s.pflicht && !this.fertig) return; if (s.tun && !this.fertig && s.hilf) s.hilf(); this.weiter();
  },
  weiter() {
    const K = KAPITEL[this.kap]; if (this.nr + 1 < K.l.length) { this.geh(this.kap, this.nr + 1); return; }
    this.war.add(this.kap); if (this.kap < PRUEFUNG) this.geh(this.kap + 1, 0, true); else this.schluss();
  },
  zurueck() { if (this.nr) { this.geh(this.kap, this.nr - 1); return; } if (this.kap) this.geh(this.kap - 1, 0, true); else this.geh(0, 0); },
  schluss() {
    const neu = !XP.erster; this.still(); this.verdient(); merk(STAND, null); this.feier = true; this.zeig(''); this.ui.style.display = 'none'; X.sauber(); const q = $('tutkp').children; q[0].innerHTML = klappeSvg(0); q[1].innerHTML = klappeSvg(1);
    $('tutsh').textContent = neu ? 'Dein erster Stern!' : 'Tutorial geschafft!'; $('tutst').textContent = neu ? 'Prüfung bestanden, du bist jetzt Polizeikommissar. Der Streifen weicht dem ersten Stern. Ab jetzt zählt jeder Einsatz: Viel Erfolg auf Streife!' : 'Du kennst jetzt wieder jeden Knopf. Deinen Dienstgrad und deine Punkte behältst du.';
    this.stern.style.display = 'flex'; this.stern.classList.remove('an'); void this.stern.offsetWidth; this.stern.classList.add('an'); ERFOLGE.klang(3); if (this.laut) this.stumm = X.sprich($('tutsh').textContent + ' ' + $('tutst').textContent, () => { this.stumm = null; });
  },
  bild(dt) {   // je Bild, auch wenn das Spiel steht
    if (!this.an || this.halt) return; const s = this.abschnitt; this.weg += Math.abs(X.st.v) * dt;
    if (WR.an) this.drin = true; else if (s.raum && this.drin && !WR.wechsel && !s.tun) { const l = KAPITEL[this.kap].l, n = l.findIndex((q, i) => i > this.nr && !q.raum); n < 0 ? this.geh(this.kap + 1, 0, true) : this.geh(this.kap, n); return; }   // Wache mitten im Rundgang verlassen
    if (s.raum && s.ort && WR.an && !this.gestellt) { this.gestellt = true; const [x, z, h] = s.ort; Object.assign(WR, { x, z, h, yaw: h, vx: 0, vz: 0, pitch: 0.12, weit: 2.4, redet: null }); }
    const zu = this.zu(s); if (zu !== this.war0) { this.war0 = zu; this.ui.style.display = zu ? 'none' : ''; if (zu) { this.still(); if (!this.zuende) this.gesagt = false; } }
    if (s.pflicht && m() && m().tele) { X.toast('Mit Teleport zählt die Prüfung nicht: neuer Anlauf'); X.sauber(); this.geh(this.kap, this.nr); return; }
    if (s.ok && !this.fertig && s.ok()) { this.fertig = true; this.zeit = 0; this.text(); } if (zu) return; this.zeit += dt;
    if (this.laut && !this.gesagt) { this.warte += dt; if (X.ruhig() && this.warte > 0.35 || this.warte > 15) this.sagen(); }
    if (this.fertig ? this.zeit > (this.stumm ? 2.6 : 1) : !s.tun && this.laut && this.gesagt && this.zuende && (this.nach += dt) > 0.7) { this.weiter(); return; }
    const klein = !!s.fahrt && !this.fertig && Math.abs(X.st.v) > 2.5 && !this.stumm && (this.gesagt || !this.laut); this.ui.classList.toggle('klein', klein);
    this.ui.classList.toggle('breit', X.menue() || X.karte() || WR.an); const h = Math.round(this.ui.offsetHeight); if (h !== this.hoch) { this.hoch = h; document.documentElement.style.setProperty('--tuth', h + 'px'); } if (!X.touch()) { const k = $('keys').offsetHeight; if (k !== this.kh) { this.kh = k; document.documentElement.style.setProperty('--tutk', k + 'px'); } }
  },
  zu(s) { return X.rueckblick() || X.gebiete() || X.menue() && !s.menue || X.karte() && !s.karte || WR.wechsel || WR.an && !s.raum && !s.wache || WR.belegt() || SP.an || FIGUR.offen; },   // etwas anderes liegt davor
  taste(e) {   // vor den anderen Spieltasten; true = erledigt
    if (!this.an) return false; if (this.feier) return true; if (this.liste) { if (e.code === 'Escape') { e.preventDefault(); this.kapitel(false); } return true; }
    if (!e.repeat) this.tasten.add(e.code); if (e.code !== 'Enter' && e.code !== 'NumpadEnter') return false; if (e.repeat) return true; const s = this.abschnitt, q = document.activeElement; if (this.zu(s) || X.menue() && $('gmenu').contains(q) && (s.tun || q.id !== 'gclose')) return false; e.preventDefault(); if (document.activeElement && this.ui.contains(document.activeElement)) document.activeElement.blur(); if (s.tun && !this.fertig) { X.toast(s.pflicht ? 'Erst die Prüfungsfahrt' : 'Erst die Aufgabe, oder „Überspringen“ anklicken'); return true; } this.vor(); return true;
  },
  // ---------------------------------------------------------- Karte mit Text
  wahlText(t) { return typeof t === 'function' ? t() : Array.isArray(t) ? t[X.touch() ? 1 : 0] : t || ''; },
  text() {
    const s = this.abschnitt, K = KAPITEL[this.kap], tun = this.wahlText(s.tun); $('tutn').textContent = `${this.kap + 1}. ${K.n}`; $('tutz').textContent = `${this.nr + 1} von ${K.l.length}`; $('tutt').innerHTML = this.wahlText(s.t); const a = $('tuta'); a.textContent = tun ? (this.fertig ? '✓ ' : '➤ ') + tun : ''; a.classList.toggle('ok', !!this.fertig);
    const w = $('tutw'); w.textContent = ''; w.append(tun && !this.fertig ? 'Überspringen' : 'Weiter'); if (!(tun && !this.fertig)) w.append(el('span', 'kbdonly', ' (Enter)')); w.classList.toggle('leise', !!tun && !this.fertig); w.style.display = s.pflicht && !this.fertig ? 'none' : ''; $('tutr').disabled = !this.kap && !this.nr; this.zeig(this.fertig ? '' : this.wahlText(s.z)); this.ui.classList.remove('klein');
  },
  zeig(sel) { for (const q of document.querySelectorAll('.tutzeig')) q.classList.remove('tutzeig'); if (sel) for (const q of document.querySelectorAll(sel)) q.classList.add('tutzeig'); },
  kapitelZu() { if (this.liste) this.kapitel(false); },
  kapitel(auf) {
    this.liste = auf; this.wahl.style.display = auf ? 'flex' : 'none'; if (!auf) { this.ui.style.display = ''; this.war0 = false; return; } this.still(); if (!this.zuende) this.gesagt = false; this.ui.style.display = 'none'; const l = $('tutkl'); l.textContent = '';
    KAPITEL.forEach((K, i) => { const b = el('button', i === this.kap ? 'hier' : ''); b.type = 'button'; b.append(el('i', '', this.war.has(i) ? '✓' : String(i + 1)), K.n); b.onclick = () => { this.kapitel(false); this.geh(i, 0, true); }; l.append(b); }); (l.querySelector('.hier') || l.firstChild).focus({ preventScroll: true });
  },
  // ---------------------------------------------------------- Stimme
  stimme() { const b = $('tutv'); b.textContent = this.laut ? 'Stimme an' : 'Stimme aus'; b.setAttribute('aria-pressed', this.laut); },
  sagen() {
    const s = this.abschnitt, h = el('div'); h.innerHTML = this.wahlText(s.t); for (const k of h.querySelectorAll('kbd')) k.textContent = SPRICH[k.textContent] || k.textContent; const t = h.textContent.replace(/\bXP\b/g, 'X P'), t0 = performance.now(), n = this.sn = (this.sn || 0) + 1; this.gesagt = true; this.zuende = false; this.nach = 0;
    const aus = () => { if (n !== this.sn) return; clearTimeout(this.frist); this.stumm = null; this.zuende = true; }, dauer = 1000 + t.length * 70;
    this.stumm = X.sprich(t, gut => { if (n !== this.sn) return; const rest = (gut ? t.length * 35 : dauer) - (performance.now() - t0); clearTimeout(this.frist); if (rest > 0) this.frist = setTimeout(aus, rest); else aus(); }); this.frist = setTimeout(aus, dauer * 2 + 4000);   // ohne Stimme im Browser bleibt die Zeit zum Lesen
  },
  still() { this.sn = (this.sn || 0) + 1; clearTimeout(this.frist); const f = this.stumm; this.stumm = null; if (f) f(); }
};
export { KAPITEL };
const STIL = `#tut{position:fixed;z-index:5;left:50%;bottom:calc(28px + var(--tutk,34px));transform:translateX(-50%);width:min(560px,calc(100vw - 32px));box-sizing:border-box;background:rgba(10,18,32,.93);border:2px solid var(--acc);border-radius:10px;padding:10px 14px 12px;color:#fff;display:none;pointer-events:auto;user-select:none;-webkit-user-select:none}
body.tut.playing #tut{display:block}#tut p{margin:0}
#tut .tk{display:flex;align-items:center;gap:10px;font:600 15px "Barlow Condensed",sans-serif;color:#a9bad8}#tut .tk b{color:var(--acc);font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}#tut .tk span{white-space:nowrap}
#tutv{margin-left:auto;min-height:30px;padding:0 10px;font-size:14px;background:none;white-space:nowrap}#tutv[aria-pressed=false]{color:#a9bad8}
#tutt{margin:5px 0 0!important;font:500 18px/1.38 "Barlow",sans-serif}#tut kbd{font:600 .85em "Barlow Condensed",sans-serif;background:#2c3d5c;border-radius:3px;padding:1px 6px;color:#fff}
#tuta{margin-top:7px!important;font:700 20px/1.2 "Barlow Condensed",sans-serif;color:var(--acc)}#tuta:empty{display:none}#tuta.ok{color:#6ee7a0}
#tut .tb,#tutstern .tb{display:flex;gap:8px;margin-top:10px}#tutr{width:46px;font-size:24px;line-height:1}#tutr:disabled{opacity:.35;cursor:default}#tutl{padding:0 16px}#tutw{flex:1;background:var(--acc);color:#111;border:0;font-weight:700}#tutw.leise{background:#24365a;color:#fff;border:1px solid #4a659a}
#tut.klein #tutt,#tut.klein .tk{display:none}#tut.klein{padding:7px 12px}#tut.klein #tuta{margin:0!important}#tut.klein .tb{display:none}
.tutzeig{outline:3px solid var(--acc)!important;outline-offset:3px;animation:tutzeig 1.1s ease-in-out infinite}@keyframes tutzeig{50%{outline-color:rgba(255,210,63,.25)}}@media (prefers-reduced-motion:reduce){.tutzeig{animation:none}}
body.tut #sub{bottom:calc(var(--tuth,150px) + var(--tutk,34px) + 44px)}body.tut .nichttut{display:none!important}
body.tut.wr:not(.touch) #tut{left:auto;right:16px;bottom:16px;transform:none;width:min(440px,calc(100vw - 32px))}
body.tut #gmenu{align-items:flex-start;padding-top:12px;box-sizing:border-box}body.tut #gmenu .card{max-height:calc(100vh - var(--tuth,150px) - var(--tutk,34px) - 54px)}body.tut #map{bottom:calc(var(--tuth,150px) + var(--tutk,34px) + 42px)}
body.touch #tut{bottom:calc(8px + env(safe-area-inset-bottom));left:calc(224px + env(safe-area-inset-left));right:calc(268px + env(safe-area-inset-right));width:auto;max-width:460px;margin:0 auto;transform:none;padding:6px 10px 8px;border-width:1.5px}
body.touch #tut .tk{font-size:13px;gap:7px}body.touch #tutv{min-height:28px;padding:0 7px;font-size:12px}body.touch #tutt{font-size:14px;line-height:1.28;margin-top:3px!important}body.touch #tuta{font-size:15px;margin-top:4px!important}
body.touch #tut .tb{margin-top:6px;gap:6px}body.touch #tut .tb button{min-height:38px;font-size:15px}body.touch #tutr{width:38px}body.touch #tutl{padding:0 10px}
body.touch #tut.breit{left:calc(10px + env(safe-area-inset-left));right:calc(10px + env(safe-area-inset-right));max-width:none}body.touch.wr #tut.breit{right:calc(240px + env(safe-area-inset-right))}body.touch.tut #sub,body.touch.tut #note{bottom:calc(var(--tuth,150px) + 14px + env(safe-area-inset-bottom))}
body.touch.tut #gmenu{padding-top:calc(4px + env(safe-area-inset-top))}body.touch.tut #gmenu .card{max-height:calc(100vh - var(--tuth,130px) - 18px);padding:8px 14px}body.touch.tut #gmenu h2{font-size:22px}body.touch.tut #gmenu .mhead button{min-height:36px}
body.touch.tut #map{bottom:calc(var(--tuth,130px) + 14px + env(safe-area-inset-bottom))}
#tutwahl,#tutstern{position:fixed;inset:0;z-index:7;display:none;align-items:center;justify-content:center;background:rgba(4,8,16,.72)}
#tutwahl .card{width:min(620px,calc(100vw - 32px));max-height:calc(100vh - 24px);display:flex;flex-direction:column;padding:18px 22px;overflow:auto}#tutwahl .tkopf{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:10px}#tutwahl h2,#tutstern h2{font:700 30px/1.1 "Barlow Condensed",sans-serif;margin:0}#tutzu{padding:0 16px}
#tutkl{display:grid;grid-template-columns:1fr 1fr;gap:8px}#tutkl button{display:flex;align-items:center;gap:10px;text-align:left;padding:0 12px}#tutkl i{font-style:normal;width:20px;text-align:center;color:var(--acc)}#tutkl .hier{background:var(--blue);border-color:#6d95da}#tutende{margin-left:auto;padding:0 14px;background:none}
body.touch #tutwahl .card{padding:10px 14px}body.touch #tutkl{gap:6px}body.touch #tutkl button{min-height:40px;font-size:15px}
#tutstern .card{width:min(480px,calc(100vw - 32px));text-align:center;padding:24px}#tutstern p{margin:8px 0 6px}#tutstern .tb button{flex:1}#tutka{background:var(--acc);color:#111;border:0}
#tutkp{position:relative;width:104px;height:166px;margin:0 auto 14px}#tutkp>div{position:absolute;inset:0}#tutkp svg{width:100%;height:100%}#tutkp .neu{opacity:0}#tutstern.an .alt{animation:tutaus .5s .7s both}#tutstern.an .neu{animation:tutein .9s .8s cubic-bezier(.2,1.5,.4,1) both}
@keyframes tutaus{to{opacity:0}}@keyframes tutein{from{opacity:0;transform:scale(1.7)}to{opacity:1;transform:none}}@media (prefers-reduced-motion:reduce){#tutstern.an .neu,#tutstern.an .alt{animation-duration:.01s}}
@media (max-height:480px){#tutstern .card{display:grid;grid-template-columns:auto 1fr;column-gap:18px;text-align:left;padding:14px 18px;width:min(600px,calc(100vw - 32px))}#tutkp{grid-row:1/4;margin:0}}
#tutstart{order:3}[data-s=einzel]>.tutt{order:3}[data-s=einzel]>.szur{order:4}[data-s=einzel].tutneu>#tutstart,[data-s=einzel].tutneu>.tutt{order:-1}#spanel .tutneu>#tutstart{background:var(--acc);color:#111}#spanel .tutneu>[data-modus=kampagne]{background:var(--blue);color:#fff}#spanel #tutstart small{display:inline}
@media (max-height:480px){[data-s=einzel]>.tutt{display:none}[data-s=einzel]:not([hidden]){gap:6px}#spanel [data-s=einzel]>p{font-size:14px;line-height:1.3}#spanel [data-s=einzel]>.sgross{min-height:42px;font-size:20px;text-align:left}#spanel [data-s=einzel]>.szur{min-height:34px}}`;
