// Schießstand (Nutzer 28.12.2026): Minispiel auf Bahn 2 der Raumschießanlage, neben Richard. Übungen: Präzision (10 Schuss auf die Ringscheibe),
// Klappscheiben (30 Sekunden, gelbe treffen, blaue stehen lassen), seit 29.12. Deutschüsse (schießen, sobald die Scheibe grün wird), Bewegte Ziele
// (alle Scheiben auf drei Schienen mit möglichst wenigen Schüssen) und Versus (Präzision gegen Richard). Gezielt wird über Kimme und Korn: Maus oder rechter Daumen führt die Waffe,
// W A S D oder linker Daumen das Korn, das mit dem Atem wandert. Steht es nicht mittig in der Kimme, geht der Schuss versetzt. Bestwerte liegen in sm_schiess2.
import { an as ideeAn } from './ideen.js';   // eigene Ideen (Nutzer 30.12.)
import * as THREE from 'three';
import { DEBUG } from './debug.js';
import { TASER, PROBE, KARTUSCHEN, SCHEIBEN, NOETIG } from './taser.js';   // Taser-Probe (Nutzer 30.12.)
const $ = id => document.getElementById(id), klemm = (x, a, b) => Math.max(a, Math.min(b, x)), KEY = 'sm_schiess2';   // neuer Schlüssel seit Kimme und Korn: Die leichteren Bestwerte davor sind nicht vergleichbar
const X = 13.5, AUGE = [X, 1.62, 2.75], ZY = 1.55, FERN = -8.3, STAND = -5, HOL = 0.9;   // Bahnmitte, Augenpunkt, Höhe der Scheibe, Ruheplatz, Schussentfernung, herangeholt
const RING = 0.038, SCHUSS = 10, MAGAZIN = 15, DAUER = 30, KLAPP = 0.15;                  // Ringbreite in Metern, Schusszahl, Schüsse je Magazin (Nutzer 30.12.), Sekunden bei den Klappscheiben, deren Radius
const TIEFE = 1.2, KIMME = [0.055, 0.01], LINIE = 0.17;   // Abstand der Kimme vom Auge, ihre Lage an der Waffe (Höhe, Tiefe), Weg bis zum Korn
// Schwanken der Waffe, Wandern des Korns, Verstärkung am Ziel, Bildgröße der Waffe; alles in halben Bildhöhen
const HALTUNG = { p: { arm: 0.11, korn: 0.06, weg: 5, gross: 14 }, k: { arm: 0.04, korn: 0.032, weg: 3, gross: 10 } }, KORNMAX = 0.13; HALTUNG.v = HALTUNG.p; HALTUNG.d = HALTUNG.b = HALTUNG.l = HALTUNG.k; HALTUNG.t = { arm: 0.075, korn: 0, weg: 0, gross: 7 };
const REIHEN = [[-4, 0.8], [-6, 1.3], [-7.8, 1.85]], SPALTEN = [-0.6, 0, 0.6];             // z und Unterkante; hinten höher, damit sich nichts verdeckt
const DEUT = { n: 5, r: 0.1, z: -6, zuFrueh: 100, max: 500, orte: [[-0.55, 1.15], [0.55, 1.15], [0, 1.55], [-0.55, 1.95], [0.55, 1.95]] };   // Durchgänge, Radius, Entfernung; Aufschlag und längste Zeit in Hundertsteln; Plätze der Scheibe
const BAHN = { r: 0.12, z: -6.5, hub: 0.52, paar: 0.27, reihen: [[1.05, 0.42, 0], [1.55, 0.6, 0.35], [2.05, 0.5, 0.7]] };   // Radius, Entfernung, halber Weg und halber Abstand der zwei Scheiben; je Schiene Höhe, Tempo in m/s, Versatz (Anteil eines Hin- und Rückwegs)
const RICHARD = [[10, 0.09], [9, 0.18], [8, 0.23], [7, 0.21], [6, 0.14], [5, 0.09], [4, 0.06]];   // Ringe und Häufigkeit: im Schnitt 73 von 100, meist zwischen 65 und 80
const BALLON = { n: 5, r: 0.13, z: [-5.5, -6.5, -7.5], farben: ['#d8262c', '#2f7de0', '#2fa36b', '#e56aa6'] }, uhrwerk = a => a === 'k' || a === 'l';   // Luftballons: gleichzeitig in der Luft, Radius, Entfernungen; uhrwerk = Übungen mit 30 Sekunden und Magazin
const rund = a => a === 'p' || a === 'v', zeit = n => (n / 100).toFixed(2).replace('.', ',') + ' s', schuesse = n => `${n} ${n === 1 ? 'Schuss' : 'Schüsse'}`;
const UEBUNG = { p: { name: 'Präzision', info: '10 Schuss auf die Ringscheibe, ohne Zeitdruck', einheit: 'Ringe' }, k: { name: 'Klappscheiben', info: '30 Sekunden: gelbe treffen, blaue stehen lassen', einheit: 'Punkte' },
  d: { name: 'Deutschüsse', info: 'Schießen, sobald die Scheibe grün wird: Die Zeit zählt', wenig: true, zeig: n => zeit(n) }, b: { name: 'Bewegte Ziele', info: 'Alle sechs mit möglichst wenigen Schüssen treffen', wenig: true, zeig: schuesse },
  v: { name: 'Versus', info: '10 Schuss gegen Richard: Wer hat mehr Ringe?', zeig: n => `${n} ${n === 1 ? 'Sieg' : 'Siege'}` },
  l: { name: 'Luftballons', info: '30 Sekunden: goldene zählen dreifach', einheit: 'Punkte' },
  t: { name: 'Taser-Probe', get info() { return `${NOETIG} von ${SCHEIBEN} Scheiben treffen${TASER.hat() ? '' : ', schaltet den Taser frei'}`; }, einheit: 'Treffer' } };   // wenig = der kleinere Wert ist der bessere
const ARTEN = ['p', 'k', 'd', 'b', 'v', ...(ideeAn('ballons') ? ['l'] : []), 't'], zeig = (k, n) => UEBUNG[k].zeig ? UEBUNG[k].zeig(n) : `${n} ${UEBUNG[k].einheit}`, LEER = () => ({ p: 0, k: 0, d: 0, b: 0, v: 0, l: 0, t: 0 });   // d in Hundertstelsekunden, b in Schüssen (0 = noch offen), v = Siege
const _v = new THREE.Vector3(), _u = new THREE.Vector3(), _f = new THREE.Vector3();

export const SP = {
  an: false, phase: '', art: 'p', best: LEER(), probe: null, mag: MAGAZIN,   // mag gilt ohne Zeitdruck über die Runde hinaus, sonst käme bei zehn Schuss nie ein Nachladen
  ziel: { x: 0, y: 0 }, korr: { x: 0, y: 0 }, tasten: new Set(),
  // ---------------------------------------------------------- Bahn 2 im Raum; H: { S, B, bild, tafel, neu, schrift, schild, colored, merge, mat } aus wachraum.js
  bauen(W, H) {
    this.W = W; this.H = H; const { S, B, bild, tafel, schild, colored, merge, mat } = H;
    for (const [x, n] of [[11.35, 1], [X, 2]]) { bild(schild(`Bahn ${n}`, '#24508f', '#fff'), 0.8, 0.2, x, 2.78, 2.33, 0); B(0.84, 0.24, 0.03, x, 2.66, 2.31, '#1b3a68'); for (const a of [-0.36, 0.36]) B(0.02, 0.42, 0.02, x + a, 2.88, 2.31, '#8b9198'); }
    B(0.06, 0.04, 9.6, X, 3.22, -3.6, '#8b9198');   // Laufschiene der Scheibe
    const z = this.scheibe = new THREE.Group(), l = []; const q = (w, h, d, x, y, z, c) => { const g = new THREE.BoxGeometry(w, h, d); g.translate(x, y, z); l.push(colored(g, c)); };
    q(0.86, 0.86, 0.02, 0, 0, -0.02, '#8a6a3a'); for (const x of [-0.3, 0.3]) q(0.025, 1.3, 0.025, x, 1.0, -0.03, '#8b9198'); q(0.7, 0.05, 0.1, 0, 1.63, -0.03, '#4d545b');
    z.add(new THREE.Mesh(merge(l), mat)); this.blatt = new THREE.Mesh(new THREE.PlaneGeometry(0.8, 0.8), new THREE.MeshLambertMaterial({ map: tafel(512, 512, malRinge) })); z.add(this.blatt); z.position.set(X, ZY, FERN); S.add(z);
    // Klappscheiben auf Ständern, nur während der Übung zu sehen
    const k = this.klappen = new THREE.Group(), rund = new THREE.CylinderGeometry(KLAPP, KLAPP, 0.02, 28); rund.rotateX(Math.PI / 2); rund.translate(0, KLAPP, 0); this.farben = { gelb: new THREE.MeshLambertMaterial({ color: '#ffd23f', emissive: '#5a4200' }), blau: new THREE.MeshLambertMaterial({ color: '#2f7de0', emissive: '#0c2a5a' }) };
    this.platten = []; const st = []; for (const [pz, py] of REIHEN) for (const s of SPALTEN) { const g = new THREE.BoxGeometry(0.05, py, 0.05); g.translate(X + s, py / 2, pz - 0.03); st.push(colored(g, '#4d545b')); const m = new THREE.Mesh(rund, this.farben.gelb); m.position.set(X + s, py, pz); m.visible = false; k.add(m); this.platten.push({ m, x: X + s, y: py + KLAPP, z: pz, hoch: 0, soll: 0, rest: 0, blau: false }); }
    k.add(new THREE.Mesh(merge(st), mat)); k.visible = false; S.add(k);
    // Deutschuss-Scheibe: ein Ständer, der nach jedem Durchgang woanders steht
    const d = this.deut = new THREE.Group(), klein = (r, z) => { const g = new THREE.CylinderGeometry(r, r, 0.02, 28); g.rotateX(Math.PI / 2); return g; }; this.farben.grau = new THREE.MeshLambertMaterial({ color: '#7b838c' }); this.farben.gruen = new THREE.MeshBasicMaterial({ color: '#2fe45c' });
    this.licht = new THREE.Mesh(klein(DEUT.r), this.farben.grau); const stab = new THREE.BoxGeometry(0.05, 2.4, 0.05); stab.translate(0, -1.2, -0.04); d.add(this.licht, new THREE.Mesh(colored(stab, '#4d545b'), mat)); d.visible = false; S.add(d);
    // Bewegte Ziele: drei Schienen mit je zwei Scheiben auf einem Schlitten
    const bz = this.bahnen = new THREE.Group(), sch = []; for (const [y] of BAHN.reihen) { const g = new THREE.BoxGeometry(1.9, 0.035, 0.05); g.translate(X, y - BAHN.r - 0.05, BAHN.z - 0.05); sch.push(colored(g, '#8b9198')); } for (const s of [-0.95, 0.95]) { const g = new THREE.BoxGeometry(0.06, 2.0, 0.06); g.translate(X + s, 1.0, BAHN.z - 0.06); sch.push(colored(g, '#4d545b')); }
    bz.add(new THREE.Mesh(merge(sch), mat)); this.laeufer = []; BAHN.reihen.forEach(([y], i) => { for (const s of [-1, 1]) { const m = new THREE.Mesh(klein(BAHN.r), this.farben.gelb), fuss = new THREE.BoxGeometry(0.05, 0.08, 0.03); fuss.translate(0, -BAHN.r - 0.02, -0.02); m.add(new THREE.Mesh(colored(fuss, '#4d545b'), mat)); m.position.set(X, y, BAHN.z); bz.add(m); this.laeufer.push({ m, i, s, y, x: X, weg: false }); } }); bz.visible = false; S.add(bz);
    const lb = this.luft = new THREE.Group(), bg = new THREE.SphereGeometry(BALLON.r, 18, 14); bg.scale(1, 1.2, 1); const bk = new THREE.ConeGeometry(0.022, 0.035, 8), bs = new THREE.CylinderGeometry(0.003, 0.003, 0.4, 4); bk.translate(0, -BALLON.r * 1.2 - 0.008, 0); bs.translate(0, -BALLON.r * 1.2 - 0.22, 0);   // Luftballons steigen vom Boden auf
    this.lfarben = [...BALLON.farben.map(c => new THREE.MeshPhongMaterial({ color: c, shininess: 70 })), new THREE.MeshPhongMaterial({ color: '#ffc928', emissive: '#6b4a00', shininess: 110 })]; const bfaden = new THREE.MeshLambertMaterial({ color: '#d8d8d4' }); this.ballons = Array.from({ length: BALLON.n }, () => { const m = new THREE.Group(), h = new THREE.Mesh(bg, this.lfarben[0]), k = new THREE.Mesh(bk, this.lfarben[0]); m.add(h, k, new THREE.Mesh(bs, bfaden)); m.visible = false; lb.add(m); return { m, h, k, x: X, y: -9, z: -6, v: 0.6, ph: 0, gold: false, ab: 0 }; }); lb.visible = false; S.add(lb);
    // Dienstwaffe: liegt sonst auf der Ablage, in der Übung vor der Kamera
    const w = this.waffe = new THREE.Group(), a = [], h = [], t = (o, w, h, d, x, y, z, c) => { const g = new THREE.BoxGeometry(w, h, d); g.translate(x, y, z); o.push(colored(g, c)); };
    t(a, 0.032, 0.032, 0.185, 0, 0.03, -0.075, '#1b1e22'); t(a, 0.024, 0.02, 0.15, 0, 0.004, -0.07, '#2a2e33'); t(a, 0.028, 0.1, 0.045, 0, -0.05, 0.0, '#23272b'); t(a, 0.006, 0.03, 0.05, 0, -0.022, -0.045, '#2a2e33'); for (const s of [-1, 1]) t(a, 0.0125, 0.012, 0.008, s * 0.01075, 0.049, 0.01, '#3b424a'); t(a, 0.034, 0.004, 0.008, 0, 0.0445, 0.01, '#3b424a');   // Kimme: zwei Backen, dazwischen 9 mm: Das mittige Korn passt mit schmalem Lichtspalt ganz hinein
    const o = W.G.UNI.top; t(h, 0.05, 0.075, 0.06, 0.012, -0.045, 0.01, '#f1c9a5'); t(h, 0.045, 0.07, 0.065, -0.028, -0.055, -0.005, '#e8bd97'); t(h, 0.06, 0.06, 0.2, 0.05, -0.1, 0.12, o); t(h, 0.06, 0.06, 0.2, -0.075, -0.11, 0.11, o);
    const kern = new THREE.Group(); kern.position.set(0, -KIMME[0], -KIMME[1]); w.add(kern);   // Drehpunkt = Oberkante der Kimme
    kern.add(new THREE.Mesh(merge(a), mat)); this.haende = new THREE.Mesh(merge(h), mat); kern.add(this.haende); const hell = (w, h, x, y, z, c) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.004), new THREE.MeshBasicMaterial({ color: c })); m.position.set(x, y, z); kern.add(m); };
    hell(0.0075, 0.0095, 0, 0.05025, KIMME[1] - LINIE, '#8dff4a'); for (const s of [-1, 1]) hell(0.004, 0.004, s * 0.01075, 0.0495, 0.0135, '#ffffff');   // Leuchtkorn und zwei weiße Punkte
    const bl = this.feuer = new THREE.Mesh(new THREE.OctahedronGeometry(0.03), new THREE.MeshBasicMaterial({ color: '#ffe9a0' })); bl.position.set(0, 0.05, -0.2); bl.scale.set(0.75, 0.75, 1.8); kern.add(bl); this.kern = kern; w.add(PROBE.geraet(H, mat, this.haende)); PROBE.bauen(this, H, X, AUGE); S.add(w); this.ablegen();
    // Standplatz und Tafel der Bestwerte
    const r = new THREE.Mesh(new THREE.RingGeometry(0.36, 0.43, 36), new THREE.MeshBasicMaterial({ color: '#ffd23f', transparent: true, opacity: 0.9, depthWrite: false })); r.rotation.x = -Math.PI / 2; r.position.set(X, 0.03, 3.4); S.add(r);
    this.brett = bild(tafel(512, 300, () => { }), 1.7, 1.0, 14.555, 1.75, 4.7, -Math.PI / 2); B(0.03, 1.08, 1.78, 14.59, 1.21, 4.7, '#2b3646');
    this.oberflaeche();
  },
  ablegen() { const w = this.waffe; w.position.set(X + 0.05, 1.06, 2.24); w.rotation.set(0, 0.5, Math.PI / 2); w.scale.setScalar(1); w.visible = true; this.haende.visible = this.feuer.visible = false; this.kern.visible = true; PROBE.waffe.visible = false; },
  // ---------------------------------------------------------- Bestwerte (im Debug-Modus nur zum Ausprobieren, ohne Speichern)
  werte() { if (DEBUG.an) return this.probe = this.probe || LEER(); this.probe = null; return this.best; },
  laden() { try { const g = JSON.parse(localStorage.getItem(KEY)) || {}; this.best = { p: klemm(g.p | 0, 0, 100), k: Math.max(0, g.k | 0), d: klemm(g.d | 0, 0, 99999), b: g.b >= this.laeufer0 ? g.b | 0 : 0, v: Math.max(0, g.v | 0), l: Math.max(0, g.l | 0), t: klemm(g.t | 0, 0, SCHEIBEN) }; } catch (e) { } },
  laeufer0: BAHN.reihen.length * 2,   // so viele Scheiben, also mindestens so viele Schüsse
  werten(n) { const b = this.werte(), a = b[this.art]; if (UEBUNG[this.art].wenig ? !(n > 0) || a && n >= a : n <= a) return false; b[this.art] = n; if (!DEBUG.an) try { localStorage.setItem(KEY, JSON.stringify(b)); } catch (e) { } this.malen(); return true; },
  malen() { const b = this.werte(), { neu, schrift } = this.H; neu(this.brett, (c, w, h) => { c.fillStyle = '#12233f'; c.fillRect(0, 0, w, h); schrift(c, 'Meine Bestwerte', w / 2, 34, 40, '#ffd23f'); ARTEN.forEach((k, i) => { const ab = ARTEN.length > 6 ? 32.5 : ARTEN.length > 5 ? 38.5 : 46, y = (ARTEN.length > 5 ? 78 : 84) + i * ab; c.fillStyle = '#24508f'; c.fillRect(24, y - ab * 0.44, w - 48, ab * 0.89); schrift(c, UEBUNG[k].name, 40, y + 2, ARTEN.length > 6 ? 24 : ARTEN.length > 5 ? 26 : 29, '#fff', 'left'); schrift(c, b[k] ? zeig(k, b[k]) : 'noch offen', w - 40, y + 2, ARTEN.length > 5 ? 25 : 28, b[k] ? '#ffd23f' : '#8fa3c4', 'right'); }); }); },
  besetzen() { this.laden(); this.malen(); },
  // ---------------------------------------------------------- Öffnen, Ablauf, Schließen
  zone(x, z) { return x > 12.6 && x < 14.6 && z > 2.5 && z < 4.3; },
  oeffnen() {
    if (this.an) return; const W = this.W; this.an = true; W.redet = null; W.stick = W.zieh = null; W.vx = W.vz = 0; $('wrj').style.display = 'none'; for (const k in W.G.keys) W.G.keys[k] = false;
    document.body.classList.add('sp'); this.mag = this.pmag = MAGAZIN; this.tasten.clear(); this.blick = null; this.haende.visible = true; addEventListener('keydown', this.esc, true); addEventListener('keyup', this.los); this.wahl();
  },
  schliessen() {
    if (!this.an) return; this.an = false; this.phase = ''; document.body.classList.remove('sp'); removeEventListener('keydown', this.esc, true); removeEventListener('keyup', this.los); this.finger = this.kfinger = null; if (this.ui.contains(document.activeElement)) document.activeElement.blur();
    this.ablegen(); this.aufbau('p'); this.duell = false; this.scheibe.position.z = FERN; const W = this.W; W.cam.fov = 60; W.cam.updateProjectionMatrix(); W.x = X; W.z = 3.4; W.yaw = W.h = 0; W.pitch = 0.16; W.weit = 2.9;
  },
  aufbau(art) { this.klappen.visible = art === 'k'; this.scheibe.visible = rund(art); this.deut.visible = art === 'd'; this.bahnen.visible = art === 'b'; this.luft.visible = art === 'l'; PROBE.zeigen(art === 't'); this.kern.visible = art !== 't'; PROBE.waffe.visible = art === 't'; this.ui.classList.toggle('taser', art === 't'); },
  steigen(q, warte) { q.ab = warte; q.weg = false; q.gold = Math.random() < 0.12; const mat = this.lfarben[q.gold ? BALLON.farben.length : Math.floor(Math.random() * BALLON.farben.length)]; q.h.material = q.k.material = mat; const i = Math.floor(Math.random() * 3); q.z = BALLON.z[i]; q.x0 = X + (Math.random() * 2 - 1) * (0.62 + i * 0.1); q.y = 0.2; q.v = (0.55 + Math.random() * 0.35 + this.t * 0.012) * (q.gold ? 1.35 : 1); q.ph = Math.random() * 7; q.m.visible = false; },   // gegen Ende steigen sie schneller, goldene immer
  wahl() { this.phase = 'wahl'; this.duell = false; this.ui.classList.remove('duell'); this.aufbau('p'); this.ziel.x = this.ziel.y = 0; const b = this.werte(); this.fenster('Schießstand', 'Das grüne Korn mittig und bündig in die Kimme, sonst geht der Schuss versetzt.', ARTEN.map((k, i) => ({ k: String(i + 1), t: UEBUNG[k].name, s: UEBUNG[k].info + (b[k] ? k === 'v' ? ` (${zeig(k, b[k])})` : ` · Bestwert ${zeig(k, b[k]).replace(/ (Ringe|Punkte|Schüsse)$/, '')}` : ''), f: () => this.start(k) })).concat({ k: 'Esc', t: 'Zurück in den Wachraum', leise: 1, f: () => this.schliessen() }), 'breit'); },
  start(art) {
    this.pmag = this.art === 't' ? this.pmag : this.mag;   // die Kartuschen des Tasers zählen getrennt vom Magazin der Pistole
    Object.assign(this, { art, phase: 'vor', uhr: 3, t: 0, punkte: 0, schuss: 0, mag: art === 't' ? KARTUSCHEN : uhrwerk(art) || art === 'd' ? MAGAZIN : this.pmag, laedt: 0, pause: 0, stoss: 0, wackel: Math.random() * 50, naechste: 0.2, letzte: -1, treffer: 0, falsch: 0, zeiten: [], frueh: 0, gruen: null, warten: 0, rich: { n: 0, punkte: 0, uhr: 0 } }); this.duell = art === 'v'; this.ziel.x = 0; this.ziel.y = -0.1; this.korr.x = this.korr.y = 0; this.finger = this.kfinger = null;
    this.fensterZu(); this.ui.classList.toggle('duell', this.duell); this.aufbau(art); if (art === 'd') this.naechsteDeut(); if (art === 't') PROBE.start(); this.ballons.forEach((q, i) => this.steigen(q, i * 0.55)); for (const q of this.laeufer) { q.weg = false; q.m.visible = true; } if (this.duell) this.blattRichard(); for (const p of this.platten) { p.hoch = p.soll = 0; p.m.visible = false; } if (rund(art)) this.H.neu(this.blatt, malRinge); $('wrsm').textContent = ''; this.stand();
  },
  ende() {
    this.phase = 'ende'; const art = this.art, von = (n, s, wenig) => ['Meisterlich!', 'Stark geschossen!', 'Solide Leistung!', 'Übung macht den Meister.'][(i => i < 0 ? 3 : i)(s.findIndex(q => wenig ? n <= q : n >= q))]; let titel, text, neu;
    if (art === 'd') this.punkte = Math.max(1, Math.round(this.zeiten.reduce((a, b) => a + b, 0) / this.zeiten.length)); else if (art === 'b') this.punkte = this.schuss; const n = this.punkte = Math.max(0, this.punkte);
    if (art === 'v') { const r = this.rich.punkte, sieg = n > r; if (sieg) this.werten(this.werte().v + 1); titel = sieg ? 'Gewonnen!' : n === r ? 'Unentschieden' : 'Richard gewinnt'; text = `Du: ${n} Ringe\nRichard: ${r} Ringe\nDeine Siege: ${this.werte().v}`; }
    else if (art === 't') { this.werten(n); [titel, text] = PROBE.ergebnis(); }
    else {
      neu = this.werten(n); const b = this.werte()[art]; titel = art === 'p' ? `${n} von ${SCHUSS * 10} Ringen` : uhrwerk(art) ? `${n} ${n === 1 ? 'Punkt' : 'Punkte'}` : art === 'd' ? `${zeit(n)} im Schnitt` : `${schuesse(n)} für ${this.laeufer0} Ziele`;
      text = `${art === 'p' ? von(n, [90, 75, 50]) : art === 'l' ? von(n, [30, 20, 10]) : art === 'k' ? von(n, [25, 17, 9]) : art === 'd' ? von(n, [60, 90, 140], 1) : von(n, [7, 9, 12], 1)} ${neu ? 'Neuer Bestwert!' : `Bestwert: ${art === 'p' || uhrwerk(art) ? b : zeig(art, b)}`}` + (art === 'l' ? `\n${this.treffer} Ballons getroffen, ${this.falsch} davon golden` : art === 'k' ? `\n${this.treffer} gelbe getroffen, ${this.falsch} blaue erwischt` : art === 'd' ? `\n${this.zeiten.map(zeit).join(' · ')}` + (this.frueh ? `\n${this.frueh}-mal zu früh geschossen, je 1 s Aufschlag` : '') : '');
    }
    this.fenster(titel, text, [{ k: 'Enter', t: art === 'v' ? 'Revanche' : 'Noch einmal', f: () => this.start(this.art) }, { k: '2', t: 'Andere Übung', leise: 1, f: () => this.wahl() }, { k: 'Esc', t: 'Zurück in den Wachraum', leise: 1, f: () => this.schliessen() }], 'rechts');
  },
  // ---------------------------------------------------------- Schuss und Treffer
  punkt() { const a = this.W.cam.aspect, p = this.phase === 'laeuft' ? HALTUNG[this.art].arm : 0, t = this.wackel; return [this.ziel.x + (Math.sin(t * 1.1) * 0.7 + Math.sin(t * 2.7 + 1) * 0.3) * p / a, this.ziel.y + (Math.sin(t * 1.7 + 2) * 0.7 + Math.sin(t * 3.1) * 0.3) * p + this.stoss]; },   // Kimme im Bild (-1 bis 1)
  atem() { const p = ['laeuft', 'vor'].includes(this.phase) ? HALTUNG[this.art].korn : 0, t = this.wackel; return [(Math.sin(t * 0.83 + 4) * 0.65 + Math.sin(t * 1.9) * 0.25) * p, (Math.sin(t * 1.25) * 0.9 + Math.sin(t * 2.3 + 3) * 0.3) * p]; },
  korn() { const [x, y] = this.atem(); return [klemm(x + this.korr.x, -KORNMAX, KORNMAX), klemm(y + this.korr.y, -KORNMAX, KORNMAX)]; },   // Versatz des Korns zur Kimme in halben Bildhöhen, rechts und oben positiv
  fuehren(dx, dy) { const [x, y] = this.atem(); this.korr.x = klemm(x + this.korr.x + dx, -KORNMAX, KORNMAX) - x; this.korr.y = klemm(y + this.korr.y + dy, -KORNMAX, KORNMAX) - y; },
  trifft() { const [x, y] = this.punkt(), [kx, ky] = this.korn(), g = HALTUNG[this.art].weg; return [x + kx * g / this.W.cam.aspect, y + ky * g]; },   // wohin der Lauf zeigt
  feuern() {
    if (!this.an || this.phase !== 'laeuft' || this.pause > 0 || this.laedt > 0 || rund(this.art) && this.schuss >= SCHUSS) return; if ($('gmenu').style.display === 'flex') return;
    if (this.art === 't') { const [x, y] = this.punkt(); PROBE.feuern(this.W.cam, x, y, x, y); if (this.mag <= 0) this.nachladen(); return; }
    const W = this.W, c = W.cam, [nx, ny] = this.trifft(), [ax, ay] = this.punkt(), [kx, ky] = this.korn(), schief = Math.max(Math.abs(kx), Math.abs(ky)) < 0.018 ? '' : 'Korn ' + (Math.abs(kx) > Math.abs(ky) ? (kx > 0 ? 'rechts' : 'links') : ky > 0 ? 'zu hoch' : 'zu tief'); this.pause = rund(this.art) ? 0.4 : 0.2; this.schuss++; this.mag--; W.ton('schuss', X, 3, 1); this.blitz = 0.06;
    _v.set(nx, ny, 0.5).unproject(c).sub(c.position); const auf = z => { const k = (z - c.position.z) / _v.z; return [c.position.x + _v.x * k, c.position.y + _v.y * k]; };
    const flach = (q, r) => { const [x, y] = auf(q.z); return Math.hypot(x - q.x, y - q.y) < r + 0.012; };
    if (rund(this.art)) {
      const [x, y] = auf(this.scheibe.position.z), dx = x - X, dy = y - ZY, r = ringe(Math.hypot(dx, dy)); this.punkte += r; if (Math.abs(dx) < 0.4 && Math.abs(dy) < 0.4) this.H.neu(this.blatt, c => { const px = 256 + dx * 640, py = 256 - dy * 640; c.fillStyle = '#d8262c'; c.beginPath(); c.arc(px, py, 7, 0, 7); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(px, py, 3.4, 0, 7); c.fill(); });
      this.melden(r ? `${r}` : 'Daneben', ax, ay, r >= 9 ? 'gut' : r ? '' : 'weg', r < 9 ? schief : ''); if (this.schuss >= SCHUSS && !this.duell) { this.phase = 'aus'; this.uhr = 0.8; }
    } else if (this.art === 'd') {
      if (this.gruen === null) { if (this.warten > 0) { this.frueh++; this.straf += DEUT.zuFrueh; this.warten = 1.2 + Math.random() * 2.5; this.melden('Zu früh!', ax, ay, 'weg', '+1 s'); } }   // die Wartezeit beginnt neu
      else if (flach(this.deut.position, DEUT.r)) { W.ton('metall', W.x, W.z, 0.6); this.gewertet(this.gruen * 100, ax, ay); } else this.melden('Daneben', ax, ay, 'weg', schief);
    } else if (this.art === 'b') {
      const q = this.laeufer.find(q => !q.weg && flach({ x: q.x, y: q.y, z: BAHN.z }, BAHN.r)); if (q) { q.weg = true; q.m.visible = false; this.treffer++; W.ton('metall', W.x, W.z, 0.6); this.melden('Treffer', ax, ay, 'gut'); if (this.treffer >= this.laeufer0) { this.phase = 'aus'; this.uhr = 0.9; } } else this.melden('Daneben', ax, ay, 'weg', schief);
    } else if (this.art === 'l') {
      const q = this.ballons.filter(q => q.m.visible && flach({ x: q.x, y: q.y, z: q.z }, BALLON.r * 1.08)).sort((a, b) => b.z - a.z)[0]; if (q) { const n = q.gold ? 3 : 1; this.treffer++; this.punkte += n; if (q.gold) this.falsch++; W.ton('metall', W.x, W.z, 0.35); this.melden(`+${n}`, ax, ay, 'gut'); this.steigen(q, 0.25 + Math.random() * 0.5); } else this.melden('', ax, ay, 'weg', schief);   // falsch zählt hier die goldenen
    } else {
      let hit = null; for (const p of this.platten) if (p.soll && p.hoch > 0.5) { const [x, y] = auf(p.z); if (Math.hypot(x - p.x, y - p.y) < KLAPP + 0.012) { hit = p; break; } }
      if (hit) { hit.soll = 0; W.ton('metall', W.x, W.z, 0.6); if (hit.blau) { this.falsch++; this.punkte = Math.max(0, this.punkte - 2); this.melden('Blau: −2', ax, ay, 'weg'); } else { this.treffer++; this.punkte++; this.melden('+1', ax, ay, 'gut'); } } else if (schief) this.melden('', ax, ay, 'weg', schief);
    }
    if (this.mag <= 0) this.nachladen(); this.stoss += rund(this.art) ? 0.2 : 0.07; this.fuehren((Math.random() - 0.5) * 0.03, Math.random() * 0.02); this.stand();   // der Rückstoß verschiebt auch das Korn
  },
  // Deutschüsse: grau warten, nach zufälliger Zeit grün; gewertet wird je Durchgang die Zeit bis zum Treffer samt Aufschlag
  naechsteDeut() { this.gruen = null; this.straf = 0; this.warten = 1.5 + Math.random() * 3.5; let i; do i = Math.floor(Math.random() * DEUT.orte.length); while (i === this.ort); this.ort = i; const [x, y] = DEUT.orte[i]; this.deut.position.set(X + x, y, DEUT.z); this.licht.material = this.farben.grau; },
  gewertet(n, x, y) { n = Math.round(Math.min(DEUT.max, n)) + this.straf; this.zeiten.push(n); this.gruen = null; this.warten = 0; this.ruhe = 0.9; this.licht.material = this.farben.grau; this.melden(zeit(n), x, y, n < 100 ? 'gut' : ''); if (this.zeiten.length >= DEUT.n) { this.phase = 'aus'; this.uhr = 0.9; } this.stand(); },
  // Versus: Richard schießt auf Bahn 1, je Schuss von dir einen; seine Scheibe steht als kleines Bild am Rand
  blattRichard() { const c = $('wrsr').querySelector('canvas').getContext('2d'); malRinge(c, 512); $('wrsr').querySelector('b').textContent = '0'; },
  richard() {
    const r = this.rich; let z = Math.random(), n = 4; for (const [k, p] of RICHARD) if ((z -= p) < 0) { n = k; break; } const d = (10 - n + 0.15 + Math.random() * 0.7) * RING * 640, a = Math.random() * 7, c = $('wrsr').querySelector('canvas').getContext('2d'); r.n++; r.punkte += n; c.fillStyle = '#d8262c'; c.beginPath(); c.arc(256 + Math.cos(a) * d, 256 + Math.sin(a) * d, 15, 0, 7); c.fill(); c.strokeStyle = '#fff'; c.lineWidth = 4; c.stroke();
    $('wrsr').querySelector('b').textContent = r.punkte; this.W.ton('schuss', 11.35, 3, 0.45); this.stand();
  },
  voll() { return this.art === 't' ? KARTUSCHEN : MAGAZIN; },
  nachladen() { if (this.phase !== 'laeuft' || this.laedt > 0 || this.mag >= this.voll()) return; this.laedt = 1; this.W.ton('taste', this.W.x, this.W.z, 1); this.stand(); },
  stellen() {   // nächste Klappscheibe hochklappen; nie zweimal hintereinander dieselbe
    const l = this.platten.filter((p, i) => !p.soll && p.hoch <= 0 && i !== this.letzte); if (!l.length) return; const p = l[Math.floor(Math.random() * l.length)], f = this.t / DAUER; this.letzte = this.platten.indexOf(p); p.blau = this.t > 3 && Math.random() < 0.22; p.m.material = p.blau ? this.farben.blau : this.farben.gelb; p.soll = 1; p.rest = 2.1 - 0.8 * f;
  },
  // ---------------------------------------------------------- je Bild (dt = 0, solange das Menü offen ist)
  bild(dt, c) {
    const W = this.W, p = rund(this.art), spiel = ['vor', 'laeuft', 'aus'].includes(this.phase), a = c.aspect; this.pause -= dt; this.wackel += dt; this.stoss *= Math.exp(-dt * 7); this.blitz = (this.blitz || 0) - dt;
    if (this.phase === 'laeuft') if (this.laedt > 0 && (this.laedt -= dt) <= 0) { this.mag = this.voll(); W.ton('taste', W.x, W.z, 1); this.stand(); }
    if (this.phase === 'vor') { const n = Math.ceil(this.uhr); this.uhr -= dt * 1.4; if (this.uhr <= 0) { this.phase = 'laeuft'; $('wrsz').textContent = ''; W.ton('piep', W.x, W.z, 0.5); if (this.mag <= 0) this.nachladen(); this.stand(); } else { $('wrsz').textContent = Math.ceil(this.uhr); if (Math.ceil(this.uhr) !== n) W.ton('taste', W.x, W.z, 1); } }
    else if (this.phase === 'laeuft' && this.art === 'd' && dt > 0) {
      if (this.gruen !== null) { if ((this.gruen += dt) * 100 >= DEUT.max) { const [x, y] = this.punkt(); this.gewertet(DEUT.max, x, y); } } else if (this.warten > 0) { if ((this.warten -= dt) <= 0) { this.gruen = 0; this.licht.material = this.farben.gruen; } } else if ((this.ruhe -= dt) <= 0) this.naechsteDeut();
    } else if (this.phase === 'laeuft' && this.duell && dt > 0) {
      const r = this.rich; if (r.uhr > 0) { if ((r.uhr -= dt) <= 0) this.richard(); } else if (r.n < this.schuss) r.uhr = 0.6 + Math.random() * 0.9; else if (r.n >= SCHUSS) { this.phase = 'aus'; this.uhr = 0.8; }
    } else if (this.phase === 'laeuft' && uhrwerk(this.art) && dt > 0) {
      const s0 = Math.ceil(DAUER - this.t); this.t += dt;
      const oben = this.platten.filter(q => q.soll).length; if (this.art === 'k') if ((this.naechste -= dt) <= 0 || !oben) { if (oben < (this.t > 12 ? 2 : 1)) { this.stellen(); this.naechste = this.t > 12 ? 0.75 : 1.2; } }
      if (this.t >= DAUER) { this.phase = 'aus'; this.uhr = 0.9; for (const q of this.platten) q.soll = 0; W.ton('piep', W.x, W.z, 0.5); } if (Math.ceil(DAUER - this.t) !== s0) this.stand();
    } else if (this.phase === 'aus' && (this.uhr -= dt) <= 0) this.ende();
    if (this.art === 'l') for (const q of this.ballons) { if (this.phase !== 'laeuft') { q.m.visible = false; continue; } if ((q.ab -= dt) > 0) continue; q.y += q.v * dt; q.x = q.x0 + Math.sin(this.t * 1.6 + q.ph) * 0.09; q.m.visible = true; q.m.position.set(q.x, q.y, q.z); q.m.rotation.z = Math.sin(this.t * 1.6 + q.ph + 1.2) * 0.12; if (q.y > 3.0) this.steigen(q, 0.2 + Math.random() * 0.5); }
    for (const q of this.platten) { if (q.soll && (q.rest -= dt) <= 0) q.soll = 0; q.hoch = klemm(q.hoch + (q.soll ? 1 : -1) * dt * 8, 0, 1); q.m.visible = q.hoch > 0; q.m.rotation.x = (q.hoch - 1) * Math.PI / 2; }
    if (this.art === 'b' && spiel) { this.t += dt; for (const q of this.laeufer) { const [, v, o] = BAHN.reihen[q.i], u = (this.t * v / (4 * BAHN.hub) + o) % 1; q.x = X + (u < 0.5 ? 4 * u - 1 : 3 - 4 * u) * BAHN.hub + q.s * BAHN.paar; q.m.position.x = q.x; } }
    // Scheibe fährt auf Entfernung und zum Auswerten heran
    const zz = p && spiel ? STAND : p && this.phase === 'ende' ? HOL : FERN, sz = this.scheibe.position; sz.z += klemm(zz - sz.z, -dt * 6, dt * 6);
    if (spiel && dt > 0) { const q = this.tasten, x = (r, l) => (q.has(r) ? 1 : 0) - (q.has(l) ? 1 : 0), v = dt * (p ? 0.35 : 1.1), k = dt * 0.1; this.ziel.x = klemm(this.ziel.x + x('ArrowRight', 'ArrowLeft') * v / a, -0.97, 0.97); this.ziel.y = klemm(this.ziel.y + x('ArrowUp', 'ArrowDown') * v, -0.95, 0.95); const kx = x('KeyD', 'KeyA'), ky = x('KeyW', 'KeyS'); if (kx || ky) this.fuehren(kx * k, ky * k); }
    const tz = this.art === 't' && this.phase !== 'wahl';
    // Kamera: fest je Übung, im schmalen Fenster weiter aufgezogen
    const weit = (hoch, breit) => 2 * Math.atan(Math.max(Math.tan(hoch * Math.PI / 360), Math.tan(breit * Math.PI / 360) / a)) * 180 / Math.PI, auswertung = this.phase === 'ende' && p, soll = tz ? [weit(36, 30), X, 1.18, -1.5] : spiel ? (p ? [weit(13, 9), X, ZY, STAND] : [weit(25, 22), X, 1.5, -6]) : auswertung ? [weit(40, 58), X + Math.tan(weit(40, 58) * Math.PI / 360) * a * (AUGE[2] - HOL) * 0.42, 1.55, HOL] : [weit(42, 34), X, 1.5, -6];
    c.position.set(...AUGE); _v.set(soll[1], soll[2], soll[3]).sub(c.position).normalize(); const b = this.blick, f = Math.min(1, dt * 6); if (!b) this.blick = { r: _v.clone(), fov: soll[0] }; else { b.r.lerp(_v, f).normalize(); b.fov += (soll[0] - b.fov) * f; }
    if (Math.abs(c.fov - this.blick.fov) > 1e-3 || dt > 0) { c.fov = this.blick.fov; c.updateProjectionMatrix(); } c.up.set(0, 1, 0); c.lookAt(_v.copy(c.position).add(this.blick.r)); c.updateMatrixWorld();
    // Waffe im Bild: Kimme auf dem Zielpunkt, der Lauf so gedreht, dass das Korn um korn() daneben erscheint; in Auswahl und Auswertung gesenkt
    const [nx, ny] = this.punkt(), [kx, ky] = this.korn(), tn = Math.tan(c.fov * Math.PI / 360), hh = TIEFE * tn, gr = hh * HALTUNG[this.art].gross, w = this.waffe, weg = LINIE * gr, fern = tn * (TIEFE + weg); this.senk = (this.senk ?? 1) + ((spiel && !(this.laedt > 0) ? 0 : 1) - (this.senk ?? 1)) * Math.min(1, dt * 9);
    w.scale.setScalar(gr); w.position.set(nx * a * hh, (ny - this.senk * 2.4) * hh, -TIEFE).applyMatrix4(c.matrixWorld);
    _f.set((nx * a + kx) * fern, (ny + ky - this.senk * 2.4) * fern, -TIEFE - weg).applyMatrix4(c.matrixWorld); _u.copy(w.position).multiplyScalar(2).sub(_f); w.up.set(0, 1, 0); w.lookAt(_u); if (tz) { PROBE.halten(c, w, nx, ny, hh, gr); PROBE.bild(dt, c); } w.visible = this.senk < 0.98; this.feuer.visible = this.blitz > 0;   // lookAt richtet +z aus, der Lauf zeigt nach -z
  },
  // ---------------------------------------------------------- Anzeige und Bedienung
  stand() {
    const b = $('wrso'), a = this.art, z = a === 't' ? [['Scheibe', `${Math.min(SCHEIBEN, PROBE.n + 1)}/${SCHEIBEN}`], ['Treffer', this.treffer]] : a === 'p' ? [['Schuss', `${this.schuss}/${SCHUSS}`], ['Ringe', this.punkte]] : a === 'v' ? [['Schuss', `${this.schuss}/${SCHUSS}`], ['Du', this.punkte], ['Richard', this.rich.punkte]] : a === 'd' ? [['Scheibe', `${Math.min(DEUT.n, this.zeiten.length + 1)}/${DEUT.n}`], ['Letzte', this.zeiten.length ? zeit(this.zeiten[this.zeiten.length - 1]) : '–']] : a === 'b' ? [['Schüsse', this.schuss], ['Ziele', `${this.treffer}/${this.laeufer0}`]] : [['Zeit', Math.max(0, Math.ceil(DAUER - this.t))], ['Punkte', this.punkte]]; z.push([a === 't' ? 'Kartuschen' : 'Magazin', this.laedt > 0 ? 'lädt' : this.mag]);
    b.textContent = ''; for (const [n, w] of z) { const s = document.createElement('span'), i = document.createElement('b'); i.textContent = w; s.append(n + ' ', i); b.append(s); }
  },
  melden(s, nx, ny, art, tipp) { const m = $('wrsm'); m.textContent = s; if (tipp) { const i = document.createElement('small'); i.textContent = tipp; m.append(i); } m.className = art; m.style.left = klemm((nx + 1) / 2 * innerWidth + innerHeight * 0.2, 60, innerWidth - 110) + 'px'; m.style.top = klemm((1 - ny) / 2 * innerHeight - 46, 60, innerHeight - 40) + 'px'; m.style.animation = 'none'; void m.offsetWidth; m.style.animation = ''; },
  fenster(titel, text, wahl, lage) {   // lage: rechts = Auswertung neben der Scheibe, breit = Auswahl in zwei Spalten
    const w = $('wrsw'); w.textContent = $('wrsm').textContent = ''; const h = document.createElement('h2'); h.textContent = titel; w.append(h); if (text) { const p = document.createElement('p'); p.textContent = text; p.setAttribute('role', 'status'); w.append(p); } this.auswahl = wahl; this.sperre = performance.now() + (lage === 'rechts' ? 600 : 250);   // wer noch schnell weiterschießt, soll nichts auslösen
    for (const o of wahl) { const b = document.createElement('button'); b.type = 'button'; if (o.leise) b.className = 'leise'; const k = document.createElement('kbd'); k.className = 'kbdonly'; k.textContent = o.k; b.append(k, o.t); if (o.s) { const s = document.createElement('small'); s.textContent = o.s; b.append(s); } b.onclick = () => this.waehlen(o); w.append(b); }
    for (const k of ['rechts', 'breit']) w.classList.toggle(k, lage === k); this.ui.classList.add('fenster');
  },
  fensterZu() { this.ui.classList.remove('fenster'); this.auswahl = null; if (document.activeElement && this.ui.contains(document.activeElement)) document.activeElement.blur(); },
  waehlen(o) { if (!this.auswahl || performance.now() < this.sperre) return; this.W.G.ton(); o.f(); },
  zurueck() { if (this.phase === 'wahl' || this.phase === 'ende') this.schliessen(); else this.wahl(); },
  esc: e => { const s = SP; if (!s.an || e.code !== 'Escape' || $('gmenu').style.display === 'flex') return; e.preventDefault(); e.stopImmediatePropagation(); if (!e.repeat) s.zurueck(); },   // vor dem Spielmenü abgefangen
  los: e => { SP.tasten.delete(e.code); },
  taste(e) {
    if (e.code === 'Space' || e.code.startsWith('Arrow')) e.preventDefault(); if (e.repeat) return;
    if (this.auswahl) { const o = this.auswahl.find(o => e.code === 'Digit' + o.k || e.code === 'Numpad' + o.k || (o.k === 'Enter' && e.code === 'NumpadEnter') || e.code === o.k); if (o && !(e.code.endsWith('Enter') && this.ui.contains(document.activeElement))) this.waehlen(o); return; }
    this.tasten.add(e.code); if (e.code === 'Space') this.feuern(); else if (e.code === 'KeyR') this.nachladen();
  },
  oberflaeche() {
    const css = document.createElement('style'); css.textContent = CSS; document.head.append(css); const u = this.ui = document.createElement('div'); u.id = 'wrs';
    u.innerHTML = '<div id="wrsm"></div><div id="wrsz"></div><div id="wrso"></div><button id="wrsb" type="button">Abbrechen</button><button id="wrsn" type="button">Nachladen</button><button id="wrsf" type="button">Schuss</button><div id="wrsh"><kbd>Maus</kbd> Waffe · <i><kbd>W A S D</kbd> Korn · </i><kbd>Klick</kbd> schießen · <span><kbd>R</kbd> nachladen · </span><kbd>Esc</kbd> zurück</div><div id="wrsh2"><span>Links wischen: Korn</span><span>Rechts wischen: Waffe</span></div><div id="wrsr"><canvas width="512" height="512"></canvas><span>Richard <b>0</b></span></div><div id="wrsw" role="dialog" aria-label="Schießstand"></div>'; u.prepend(PROBE.tipp); $('wrui').append(u);
    for (const a of ['pointerdown', 'pointermove', 'pointerup', 'pointercancel']) u.addEventListener(a, e => e.stopPropagation());
    const maus = e => { this.ziel.x = klemm(e.clientX / innerWidth * 2 - 1, -1, 1); this.ziel.y = klemm(1 - e.clientY / innerHeight * 2, -1, 1); }, knopf = (id, f) => { $(id).tabIndex = -1; $(id).addEventListener('pointerdown', e => { e.preventDefault(); if (e.pointerType === 'mouse' && e.button !== 0) return; this.W.G.ton(); f(); }); };
    knopf('wrsn', () => this.nachladen()); knopf('wrsb', () => this.zurueck());
    $('wrsf').tabIndex = -1;
    u.addEventListener('pointerdown', e => {
      const f = e.target.closest('#wrsf'); if (!f && e.target.closest('button,#wrsw')) return; e.preventDefault(); this.W.G.ton(); if (e.pointerType === 'mouse') { if (!f) maus(e); if (e.button === 0) this.feuern(); return; } if (f) this.feuern();
      const art = f || this.art === 't' || e.clientX > innerWidth / 2 ? 'finger' : 'kfinger'; if (this[art]) return; this[art] = { id: e.pointerId, x: e.clientX, y: e.clientY }; try { u.setPointerCapture(e.pointerId); } catch (x) { } });   // rechte Bildhälfte (auch vom Schussknopf aus) führt die Waffe, die linke das Korn
    u.addEventListener('pointermove', e => {
      if (this.auswahl || $('gmenu').style.display === 'flex') return; if (e.pointerType === 'mouse') { maus(e); return; } const f = [this.finger, this.kfinger].find(f => f && f.id === e.pointerId); if (!f) return; const dx = e.clientX - f.x, dy = e.clientY - f.y; f.x = e.clientX; f.y = e.clientY;
      if (f === this.kfinger) { const v = 0.3 / innerHeight; this.fuehren(dx * v, -dy * v); } else { const v = (rund(this.art) ? 0.8 : 1.7) * 2 / innerHeight; this.ziel.x = klemm(this.ziel.x + dx * v * innerHeight / innerWidth, -0.97, 0.97); this.ziel.y = klemm(this.ziel.y - dy * v, -0.95, 0.95); } });
    for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) u.addEventListener(n, e => { for (const k of ['finger', 'kfinger']) if (this[k] && this[k].id === e.pointerId) this[k] = null; });
  }
};
export const ringe = d => klemm(10 - Math.floor(Math.max(0, d - 0.0045) / RING), 0, 10);   // ein angerissener Ring zählt
function malRinge(c, w) { const m = w / 2, s = w / 0.8; c.fillStyle = '#efe7d2'; c.fillRect(0, 0, w, w); for (let r = 10; r > 0; r--) { c.beginPath(); c.arc(m, m, r * RING * s, 0, 7); c.fillStyle = r <= 4 ? '#23262b' : '#efe7d2'; c.fill(); c.strokeStyle = r <= 4 ? '#cfd4da' : '#23262b'; c.lineWidth = 1.6; c.stroke(); } c.font = '700 15px "Barlow Condensed", Arial, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; for (let n = 1; n < 10; n++) { c.fillStyle = n > 6 ? '#fff' : '#23262b'; const d = (10.5 - n) * RING * s; for (const [x, y] of [[d, 0], [-d, 0], [0, d], [0, -d]]) c.fillText(n, m + x, m + y); } }
const CSS = `#wrs{position:absolute;inset:0;display:none;touch-action:none;cursor:none}body.sp #wrs{display:block}#wrs.fenster{cursor:default}
body.sp #wrkopf,body.sp #wrname,body.sp #wrf,body.sp #wrraus,body.sp #wrcam,body.sp #wrk{display:none!important}
#wrsm{position:absolute;pointer-events:none;transform:translate(-50%,-50%);font:700 40px/1 "Barlow Condensed",sans-serif;color:#fff;text-shadow:0 2px 6px #000,0 0 2px #000;white-space:nowrap;animation:wrsm 1s forwards}#wrsm small{display:block;font-size:.5em;margin-top:4px;color:#fff}#wrsm.gut{color:#ffd23f}#wrsm.weg{color:#ff9d8f}@keyframes wrsm{0%,60%{opacity:1}100%{opacity:0;margin-top:-22px}}
#wrsz{position:absolute;left:50%;top:26%;transform:translate(-50%,-50%);font:700 110px/1 "Barlow Condensed",sans-serif;color:#fff;text-shadow:0 3px 14px #000;pointer-events:none}
#wrso{position:absolute;top:calc(14px + env(safe-area-inset-top));left:50%;transform:translateX(-50%);display:flex;gap:22px;background:var(--panel);border-radius:6px;padding:8px 20px;font:600 18px/1.2 "Barlow Condensed",sans-serif;color:#c6d2e6;white-space:nowrap;pointer-events:none}#wrso b{display:inline-block;min-width:1.5em;font-size:26px;color:#fff;font-variant-numeric:tabular-nums}
#wrsb{position:absolute;top:calc(14px + env(safe-area-inset-top));right:calc(16px + env(safe-area-inset-right));padding:0 16px;background:var(--panel)}#wrsf,#wrsn,#wrsh2{display:none}
#wrsh{position:absolute;left:16px;bottom:16px;background:var(--panel);padding:8px 12px;border-radius:6px;font-size:13px;color:#c6d2e6;pointer-events:none}#wrsh kbd,#wrsw kbd{font:600 .85em "Barlow Condensed",sans-serif;background:#26334a;border-radius:3px;padding:1px 6px;color:#fff}
#wrsw{position:absolute;display:none;left:50%;top:50%;transform:translate(-50%,-50%);width:min(440px,calc(100vw - 32px));max-height:calc(100vh - 16px);box-sizing:border-box;overflow:auto;background:rgba(14,22,38,.94);border:2px solid var(--blue);border-radius:8px;padding:18px 20px;flex-direction:column;gap:10px}#wrs.fenster #wrsw{display:flex}#wrs.fenster #wrso,#wrs.fenster #wrsb,#wrs.fenster #wrsh{display:none}
#wrsr{position:absolute;display:none;left:calc(16px + env(safe-area-inset-left));top:96px;width:150px;padding:7px;box-sizing:border-box;background:var(--panel);border-radius:6px;pointer-events:none;font:600 18px/1.2 "Barlow Condensed",sans-serif;color:#c6d2e6}#wrsr canvas{display:block;width:100%;border-radius:3px;margin-bottom:4px}#wrsr b{float:right;color:#fff}#wrs.duell #wrsr{display:block}body.touch #wrsr{top:calc(92px + env(safe-area-inset-top));width:104px;padding:5px;font-size:15px}
#wrsw.breit{width:min(760px,calc(100vw - 32px));display:none;grid-template-columns:1fr 1fr}#wrs.fenster #wrsw.breit{display:grid}#wrsw.breit h2,#wrsw.breit p{grid-column:1/3}@media (max-width:560px){#wrsw.breit{grid-template-columns:1fr}#wrsw.breit h2,#wrsw.breit p{grid-column:1}}
#wrsw.rechts{left:auto;right:max(5vw,16px);transform:translateY(-50%);width:min(380px,44vw)}#wrsw h2{font:700 34px/1.05 "Barlow Condensed",sans-serif;margin:0;color:#fff}#wrsw p{margin:0 0 4px;font-size:16px;line-height:1.4;color:#c6d2e6;white-space:pre-line}
#wrsw button{text-align:left;padding:9px 14px;min-height:46px;background:var(--acc);color:#111;border:0;font-size:21px}#wrsw button small{display:block;font:500 14px/1.3 Barlow,sans-serif;color:#2b2b2b}#wrsw button kbd{margin-right:9px}#wrsw button.leise{background:#17243d;color:#fff;border:1px solid #2f4570;font-size:18px}
#wrst{position:absolute;display:none;left:16px;bottom:58px;background:var(--panel);border-radius:6px;padding:8px 16px;font:600 19px/1.2 "Barlow Condensed",sans-serif;color:#fff;pointer-events:none;text-align:center}#wrs.taser:not(.fenster) #wrst:not([hidden]){display:block}body.touch #wrst{left:calc(16px + env(safe-area-inset-left));right:auto;bottom:calc(20px + env(safe-area-inset-bottom));transform:none;max-width:210px;font-size:16px;text-align:left}
#wrsh i{font-style:normal}#wrs.taser #wrsh i,#wrs.taser #wrsh2 span:first-child{display:none}
body.touch #wrsh{display:none}body.touch #wrso{top:calc(6px + env(safe-area-inset-top));padding:4px 14px;gap:14px;font-size:15px}body.touch #wrso b{font-size:20px}body.touch #wrsb{top:calc(6px + env(safe-area-inset-top));right:calc(6px + env(safe-area-inset-right))}
body.touch #wrs:not(.fenster) #wrsf{display:block;position:absolute;right:calc(18px + env(safe-area-inset-right));bottom:calc(20px + env(safe-area-inset-bottom));width:96px;height:96px;border-radius:50%;padding:0;background:rgba(179,38,30,.92);border:3px solid #fff;font-size:22px}body.touch #wrs:not(.fenster) #wrsf:active{background:#ff5a4d}
body.touch #wrs:not(.fenster) #wrsn{display:block;position:absolute;right:calc(128px + env(safe-area-inset-right));bottom:calc(20px + env(safe-area-inset-bottom));min-height:52px;padding:0 14px;background:rgba(31,79,160,.92);font-size:17px}
body.touch #wrs:not(.fenster) #wrsh2{display:block;pointer-events:none}#wrsh2 span{position:absolute;top:calc(58px + env(safe-area-inset-top));left:calc(16px + env(safe-area-inset-left));background:var(--panel);padding:5px 10px;border-radius:6px;font-size:13px;color:#c6d2e6}#wrsh2 span+span{left:auto;right:calc(16px + env(safe-area-inset-right))}
@media (max-height:480px){#wrsw{padding:10px 14px;gap:6px}#wrsw h2{font-size:25px}#wrsw p{font-size:14px;margin:0}#wrsw button{padding:5px 12px;min-height:44px;font-size:18px}#wrsw button small{font-size:13px}#wrsw button.leise{font-size:16px}#wrsz{font-size:76px}#wrsm{font-size:30px}}`;
