// Schießstand (Nutzer 28.12.2026): Minispiel auf Bahn 2 der Raumschießanlage, neben Richard. Zwei Übungen: Präzision (10 Schuss auf die Ringscheibe)
// und Klappscheiben (30 Sekunden, gelbe treffen, blaue stehen lassen). Gezielt wird über Kimme und Korn: Maus oder rechter Daumen führt die Waffe,
// W A S D oder linker Daumen das Korn, das mit dem Atem wandert. Steht es nicht mittig in der Kimme, geht der Schuss versetzt. Bestwerte liegen in sm_schiess2.
import * as THREE from 'three';
import { DEBUG } from './debug.js';
const $ = id => document.getElementById(id), klemm = (x, a, b) => Math.max(a, Math.min(b, x)), KEY = 'sm_schiess2';   // neuer Schlüssel seit Kimme und Korn: Die leichteren Bestwerte davor sind nicht vergleichbar
const X = 13.5, AUGE = [X, 1.62, 2.75], ZY = 1.55, FERN = -8.3, STAND = -5, HOL = 0.9;   // Bahnmitte, Augenpunkt, Höhe der Scheibe, Ruheplatz, Schussentfernung, herangeholt
const RING = 0.038, SCHUSS = 10, MAGAZIN = 12, DAUER = 30, KLAPP = 0.15;                  // Ringbreite in Metern, Schusszahl, Magazin und Sekunden bei den Klappscheiben, deren Radius
const TIEFE = 1.2, KIMME = [0.055, 0.01], LINIE = 0.17;   // Abstand der Kimme vom Auge, ihre Lage an der Waffe (Höhe, Tiefe), Weg bis zum Korn
// Schwanken der Waffe, Wandern des Korns, Verstärkung am Ziel, Bildgröße der Waffe; alles in halben Bildhöhen
const HALTUNG = { p: { arm: 0.11, korn: 0.06, weg: 5, gross: 14 }, k: { arm: 0.04, korn: 0.032, weg: 3, gross: 10 } }, KORNMAX = 0.13;
const REIHEN = [[-4, 0.8], [-6, 1.3], [-7.8, 1.85]], SPALTEN = [-0.6, 0, 0.6];             // z und Unterkante; hinten höher, damit sich nichts verdeckt
const UEBUNG = { p: { name: 'Präzision', info: '10 Schuss auf die Ringscheibe, ohne Zeitdruck', einheit: 'Ringe' }, k: { name: 'Klappscheiben', info: '30 Sekunden: gelbe treffen, blaue stehen lassen', einheit: 'Punkte' } };
const _v = new THREE.Vector3(), _u = new THREE.Vector3(), _f = new THREE.Vector3();

export const SP = {
  an: false, phase: '', art: 'p', best: { p: 0, k: 0 }, probe: null, ziel: { x: 0, y: 0 }, korr: { x: 0, y: 0 }, tasten: new Set(),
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
    // Dienstwaffe: liegt sonst auf der Ablage, in der Übung vor der Kamera
    const w = this.waffe = new THREE.Group(), a = [], h = [], t = (o, w, h, d, x, y, z, c) => { const g = new THREE.BoxGeometry(w, h, d); g.translate(x, y, z); o.push(colored(g, c)); };
    t(a, 0.032, 0.032, 0.185, 0, 0.03, -0.075, '#1b1e22'); t(a, 0.024, 0.02, 0.15, 0, 0.004, -0.07, '#2a2e33'); t(a, 0.028, 0.1, 0.045, 0, -0.05, 0.0, '#23272b'); t(a, 0.006, 0.03, 0.05, 0, -0.022, -0.045, '#2a2e33'); for (const s of [-1, 1]) t(a, 0.0125, 0.012, 0.008, s * 0.01075, 0.049, 0.01, '#3b424a'); t(a, 0.034, 0.004, 0.008, 0, 0.0445, 0.01, '#3b424a');   // Kimme: zwei Backen, dazwischen 9 mm: Das mittige Korn passt mit schmalem Lichtspalt ganz hinein
    const o = W.G.UNI.top; t(h, 0.05, 0.075, 0.06, 0.012, -0.045, 0.01, '#f1c9a5'); t(h, 0.045, 0.07, 0.065, -0.028, -0.055, -0.005, '#e8bd97'); t(h, 0.06, 0.06, 0.2, 0.05, -0.1, 0.12, o); t(h, 0.06, 0.06, 0.2, -0.075, -0.11, 0.11, o);
    const kern = new THREE.Group(); kern.position.set(0, -KIMME[0], -KIMME[1]); w.add(kern);   // Drehpunkt = Oberkante der Kimme
    kern.add(new THREE.Mesh(merge(a), mat)); this.haende = new THREE.Mesh(merge(h), mat); kern.add(this.haende); const hell = (w, h, x, y, z, c) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.004), new THREE.MeshBasicMaterial({ color: c })); m.position.set(x, y, z); kern.add(m); };
    hell(0.0075, 0.0095, 0, 0.05025, KIMME[1] - LINIE, '#8dff4a'); for (const s of [-1, 1]) hell(0.004, 0.004, s * 0.01075, 0.0495, 0.0135, '#ffffff');   // Leuchtkorn und zwei weiße Punkte
    const bl = this.feuer = new THREE.Mesh(new THREE.OctahedronGeometry(0.03), new THREE.MeshBasicMaterial({ color: '#ffe9a0' })); bl.position.set(0, 0.05, -0.2); bl.scale.set(0.75, 0.75, 1.8); kern.add(bl); S.add(w); this.ablegen();
    // Standplatz und Tafel der Bestwerte
    const r = new THREE.Mesh(new THREE.RingGeometry(0.36, 0.43, 36), new THREE.MeshBasicMaterial({ color: '#ffd23f', transparent: true, opacity: 0.9, depthWrite: false })); r.rotation.x = -Math.PI / 2; r.position.set(X, 0.03, 3.4); S.add(r);
    this.brett = bild(tafel(512, 300, () => { }), 1.7, 1.0, 14.555, 1.75, 4.7, -Math.PI / 2); B(0.03, 1.08, 1.78, 14.59, 1.21, 4.7, '#2b3646');
    this.oberflaeche();
  },
  ablegen() { const w = this.waffe; w.position.set(X + 0.05, 1.06, 2.24); w.rotation.set(0, 0.5, Math.PI / 2); w.scale.setScalar(1); w.visible = true; this.haende.visible = this.feuer.visible = false; },
  // ---------------------------------------------------------- Bestwerte (im Debug-Modus nur zum Ausprobieren, ohne Speichern)
  werte() { if (DEBUG.an) return this.probe = this.probe || { p: 0, k: 0 }; this.probe = null; return this.best; },
  laden() { try { const g = JSON.parse(localStorage.getItem(KEY)) || {}; this.best = { p: klemm(g.p | 0, 0, 100), k: Math.max(0, g.k | 0) }; } catch (e) { } },
  werten(n) { const b = this.werte(); if (n <= b[this.art]) return false; b[this.art] = n; if (!DEBUG.an) try { localStorage.setItem(KEY, JSON.stringify(b)); } catch (e) { } this.malen(); return true; },
  malen() { const b = this.werte(), { neu, schrift } = this.H; neu(this.brett, (c, w, h) => { c.fillStyle = '#12233f'; c.fillRect(0, 0, w, h); schrift(c, 'Meine Bestwerte', w / 2, 44, 46, '#ffd23f'); [['p', 128], ['k', 218]].forEach(([k, y]) => { c.fillStyle = '#24508f'; c.fillRect(24, y - 36, w - 48, 74); schrift(c, UEBUNG[k].name, 44, y + 2, 36, '#fff', 'left'); schrift(c, b[k] ? `${b[k]} ${UEBUNG[k].einheit}` : 'noch offen', w - 44, y + 2, 34, b[k] ? '#ffd23f' : '#8fa3c4', 'right'); }); }); },
  besetzen() { this.laden(); this.malen(); },
  // ---------------------------------------------------------- Öffnen, Ablauf, Schließen
  zone(x, z) { return x > 12.6 && x < 14.6 && z > 2.5 && z < 4.3; },
  oeffnen() {
    if (this.an) return; const W = this.W; this.an = true; W.redet = null; W.stick = W.zieh = null; W.vx = W.vz = 0; $('wrj').style.display = 'none'; for (const k in W.G.keys) W.G.keys[k] = false;
    document.body.classList.add('sp'); this.tasten.clear(); this.blick = null; this.haende.visible = true; addEventListener('keydown', this.esc, true); addEventListener('keyup', this.los); this.wahl();
  },
  schliessen() {
    if (!this.an) return; this.an = false; this.phase = ''; document.body.classList.remove('sp'); removeEventListener('keydown', this.esc, true); removeEventListener('keyup', this.los); this.finger = this.kfinger = null; if (this.ui.contains(document.activeElement)) document.activeElement.blur();
    this.ablegen(); this.klappen.visible = false; this.scheibe.visible = true; this.scheibe.position.z = FERN; const W = this.W; W.cam.fov = 60; W.cam.updateProjectionMatrix(); W.x = X; W.z = 3.4; W.yaw = W.h = 0; W.pitch = 0.16; W.weit = 2.9;
  },
  wahl() { this.phase = 'wahl'; this.klappen.visible = false; this.scheibe.visible = true; this.ziel.x = this.ziel.y = 0; const b = this.werte(); this.fenster('Schießstand', 'Das grüne Korn mittig und bündig in die Kimme, sonst geht der Schuss versetzt.', ['p', 'k'].map((k, i) => ({ k: String(i + 1), t: UEBUNG[k].name, s: UEBUNG[k].info + (b[k] ? ` · Bestwert ${b[k]}` : ''), f: () => this.start(k) })).concat({ k: 'Esc', t: 'Zurück in den Wachraum', leise: 1, f: () => this.schliessen() })); },
  start(art) {
    Object.assign(this, { art, phase: 'vor', uhr: 3, t: 0, punkte: 0, schuss: 0, mag: art === 'p' ? SCHUSS : MAGAZIN, laedt: 0, pause: 0, stoss: 0, wackel: Math.random() * 50, naechste: 0.2, letzte: -1, treffer: 0, falsch: 0 }); this.ziel.x = 0; this.ziel.y = -0.1; this.korr.x = this.korr.y = 0; this.finger = this.kfinger = null;
    this.fensterZu(); this.ui.classList.toggle('klapp', art === 'k'); this.klappen.visible = art === 'k'; this.scheibe.visible = art === 'p'; for (const p of this.platten) { p.hoch = p.soll = 0; p.m.visible = false; } if (art === 'p') this.H.neu(this.blatt, malRinge); $('wrsm').textContent = ''; this.stand();
  },
  ende() {
    this.phase = 'ende'; const n = this.punkte = Math.max(0, this.punkte), p = this.art === 'p', neu = this.werten(n), b = this.werte()[this.art], stufe = p ? [90, 75, 50] : [25, 17, 9], w = ['Meisterlich!', 'Stark geschossen!', 'Solide Leistung!', 'Übung macht den Meister.'][stufe.findIndex(s => n >= s) < 0 ? 3 : stufe.findIndex(s => n >= s)];
    this.fenster(p ? `${n} von ${SCHUSS * 10} Ringen` : `${n} ${n === 1 ? 'Punkt' : 'Punkte'}`, `${w} ${neu ? 'Neuer Bestwert!' : `Bestwert: ${b}`}` + (p ? '' : `\n${this.treffer} gelbe getroffen, ${this.falsch} blaue erwischt`), [{ k: 'Enter', t: 'Noch einmal', f: () => this.start(this.art) }, { k: '2', t: 'Andere Übung', leise: 1, f: () => this.wahl() }, { k: 'Esc', t: 'Zurück in den Wachraum', leise: 1, f: () => this.schliessen() }], true);
  },
  // ---------------------------------------------------------- Schuss und Treffer
  punkt() { const a = this.W.cam.aspect, p = this.phase === 'laeuft' ? HALTUNG[this.art].arm : 0, t = this.wackel; return [this.ziel.x + (Math.sin(t * 1.1) * 0.7 + Math.sin(t * 2.7 + 1) * 0.3) * p / a, this.ziel.y + (Math.sin(t * 1.7 + 2) * 0.7 + Math.sin(t * 3.1) * 0.3) * p + this.stoss]; },   // Kimme im Bild (-1 bis 1)
  atem() { const p = ['laeuft', 'vor'].includes(this.phase) ? HALTUNG[this.art].korn : 0, t = this.wackel; return [(Math.sin(t * 0.83 + 4) * 0.65 + Math.sin(t * 1.9) * 0.25) * p, (Math.sin(t * 1.25) * 0.9 + Math.sin(t * 2.3 + 3) * 0.3) * p]; },
  korn() { const [x, y] = this.atem(); return [klemm(x + this.korr.x, -KORNMAX, KORNMAX), klemm(y + this.korr.y, -KORNMAX, KORNMAX)]; },   // Versatz des Korns zur Kimme in halben Bildhöhen, rechts und oben positiv
  fuehren(dx, dy) { const [x, y] = this.atem(); this.korr.x = klemm(x + this.korr.x + dx, -KORNMAX, KORNMAX) - x; this.korr.y = klemm(y + this.korr.y + dy, -KORNMAX, KORNMAX) - y; },
  trifft() { const [x, y] = this.punkt(), [kx, ky] = this.korn(), g = HALTUNG[this.art].weg; return [x + kx * g / this.W.cam.aspect, y + ky * g]; },   // wohin der Lauf zeigt
  feuern() {
    if (!this.an || this.phase !== 'laeuft' || this.pause > 0 || this.laedt > 0) return; if ($('gmenu').style.display === 'flex') return;
    const W = this.W, c = W.cam, [nx, ny] = this.trifft(), [ax, ay] = this.punkt(), [kx, ky] = this.korn(), schief = Math.max(Math.abs(kx), Math.abs(ky)) < 0.018 ? '' : 'Korn ' + (Math.abs(kx) > Math.abs(ky) ? (kx > 0 ? 'rechts' : 'links') : ky > 0 ? 'zu hoch' : 'zu tief'); this.pause = this.art === 'p' ? 0.4 : 0.2; this.schuss++; this.mag--; W.ton('schuss', X, 3, 1); this.blitz = 0.06;
    _v.set(nx, ny, 0.5).unproject(c).sub(c.position); const auf = z => { const k = (z - c.position.z) / _v.z; return [c.position.x + _v.x * k, c.position.y + _v.y * k]; };
    if (this.art === 'p') {
      const [x, y] = auf(this.scheibe.position.z), dx = x - X, dy = y - ZY, r = ringe(Math.hypot(dx, dy)); this.punkte += r; if (Math.abs(dx) < 0.4 && Math.abs(dy) < 0.4) this.H.neu(this.blatt, c => { const px = 256 + dx * 640, py = 256 - dy * 640; c.fillStyle = '#d8262c'; c.beginPath(); c.arc(px, py, 7, 0, 7); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(px, py, 3.4, 0, 7); c.fill(); });
      this.melden(r ? `${r}` : 'Daneben', ax, ay, r >= 9 ? 'gut' : r ? '' : 'weg', r < 9 ? schief : ''); if (this.schuss >= SCHUSS) { this.phase = 'aus'; this.uhr = 0.8; }
    } else {
      let hit = null; for (const p of this.platten) if (p.soll && p.hoch > 0.5) { const [x, y] = auf(p.z); if (Math.hypot(x - p.x, y - p.y) < KLAPP + 0.012) { hit = p; break; } }
      if (hit) { hit.soll = 0; W.ton('metall', W.x, W.z, 0.6); if (hit.blau) { this.falsch++; this.punkte = Math.max(0, this.punkte - 2); this.melden('Blau: −2', ax, ay, 'weg'); } else { this.treffer++; this.punkte++; this.melden('+1', ax, ay, 'gut'); } } else if (schief) this.melden('', ax, ay, 'weg', schief);
      if (this.mag <= 0) this.nachladen();
    }
    this.stoss += this.art === 'p' ? 0.2 : 0.07; this.fuehren((Math.random() - 0.5) * 0.03, Math.random() * 0.02); this.stand();   // der Rückstoß verschiebt auch das Korn
  },
  nachladen() { if (this.phase !== 'laeuft' || this.art !== 'k' || this.laedt > 0 || this.mag >= MAGAZIN) return; this.laedt = 1; this.W.ton('taste', this.W.x, this.W.z, 1); this.stand(); },
  stellen() {   // nächste Klappscheibe hochklappen; nie zweimal hintereinander dieselbe
    const l = this.platten.filter((p, i) => !p.soll && p.hoch <= 0 && i !== this.letzte); if (!l.length) return; const p = l[Math.floor(Math.random() * l.length)], f = this.t / DAUER; this.letzte = this.platten.indexOf(p); p.blau = this.t > 3 && Math.random() < 0.22; p.m.material = p.blau ? this.farben.blau : this.farben.gelb; p.soll = 1; p.rest = 2.1 - 0.8 * f;
  },
  // ---------------------------------------------------------- je Bild (dt = 0, solange das Menü offen ist)
  bild(dt, c) {
    const W = this.W, p = this.art === 'p', spiel = ['vor', 'laeuft', 'aus'].includes(this.phase), a = c.aspect; this.pause -= dt; this.wackel += dt; this.stoss *= Math.exp(-dt * 7); this.blitz = (this.blitz || 0) - dt;
    if (this.phase === 'vor') { const n = Math.ceil(this.uhr); this.uhr -= dt * 1.4; if (this.uhr <= 0) { this.phase = 'laeuft'; $('wrsz').textContent = ''; W.ton('piep', W.x, W.z, 0.5); this.stand(); } else { $('wrsz').textContent = Math.ceil(this.uhr); if (Math.ceil(this.uhr) !== n) W.ton('taste', W.x, W.z, 1); } }
    else if (this.phase === 'laeuft' && !p && dt > 0) {
      const s0 = Math.ceil(DAUER - this.t); this.t += dt; if (this.laedt > 0 && (this.laedt -= dt) <= 0) { this.mag = MAGAZIN; W.ton('taste', W.x, W.z, 1); this.stand(); }
      const oben = this.platten.filter(q => q.soll).length; if ((this.naechste -= dt) <= 0 || !oben) { if (oben < (this.t > 12 ? 2 : 1)) { this.stellen(); this.naechste = this.t > 12 ? 0.75 : 1.2; } }
      if (this.t >= DAUER) { this.phase = 'aus'; this.uhr = 0.9; for (const q of this.platten) q.soll = 0; W.ton('piep', W.x, W.z, 0.5); } if (Math.ceil(DAUER - this.t) !== s0) this.stand();
    } else if (this.phase === 'aus' && (this.uhr -= dt) <= 0) this.ende();
    for (const q of this.platten) { if (q.soll && (q.rest -= dt) <= 0) q.soll = 0; q.hoch = klemm(q.hoch + (q.soll ? 1 : -1) * dt * 8, 0, 1); q.m.visible = q.hoch > 0; q.m.rotation.x = (q.hoch - 1) * Math.PI / 2; }
    // Scheibe fährt auf Entfernung und zum Auswerten heran
    const zz = p && spiel ? STAND : p && this.phase === 'ende' ? HOL : FERN, sz = this.scheibe.position; sz.z += klemm(zz - sz.z, -dt * 6, dt * 6);
    if (spiel && dt > 0) { const q = this.tasten, x = (r, l) => (q.has(r) ? 1 : 0) - (q.has(l) ? 1 : 0), v = dt * (p ? 0.35 : 1.1), k = dt * 0.1; this.ziel.x = klemm(this.ziel.x + x('ArrowRight', 'ArrowLeft') * v / a, -0.97, 0.97); this.ziel.y = klemm(this.ziel.y + x('ArrowUp', 'ArrowDown') * v, -0.95, 0.95); const kx = x('KeyD', 'KeyA'), ky = x('KeyW', 'KeyS'); if (kx || ky) this.fuehren(kx * k, ky * k); }
    // Kamera: fest je Übung, im schmalen Fenster weiter aufgezogen
    const weit = (hoch, breit) => 2 * Math.atan(Math.max(Math.tan(hoch * Math.PI / 360), Math.tan(breit * Math.PI / 360) / a)) * 180 / Math.PI, auswertung = this.phase === 'ende' && p, soll = spiel ? (p ? [weit(13, 9), X, ZY, STAND] : [weit(25, 22), X, 1.5, -6]) : auswertung ? [weit(40, 58), X + Math.tan(weit(40, 58) * Math.PI / 360) * a * (AUGE[2] - HOL) * 0.42, 1.55, HOL] : [weit(42, 34), X, 1.5, -6];
    c.position.set(...AUGE); _v.set(soll[1], soll[2], soll[3]).sub(c.position).normalize(); const b = this.blick, f = Math.min(1, dt * 6); if (!b) this.blick = { r: _v.clone(), fov: soll[0] }; else { b.r.lerp(_v, f).normalize(); b.fov += (soll[0] - b.fov) * f; }
    if (Math.abs(c.fov - this.blick.fov) > 1e-3 || dt > 0) { c.fov = this.blick.fov; c.updateProjectionMatrix(); } c.up.set(0, 1, 0); c.lookAt(_v.copy(c.position).add(this.blick.r)); c.updateMatrixWorld();
    // Waffe im Bild: Kimme auf dem Zielpunkt, der Lauf so gedreht, dass das Korn um korn() daneben erscheint; in Auswahl und Auswertung gesenkt
    const [nx, ny] = this.punkt(), [kx, ky] = this.korn(), tn = Math.tan(c.fov * Math.PI / 360), hh = TIEFE * tn, gr = hh * HALTUNG[this.art].gross, w = this.waffe, weg = LINIE * gr, fern = tn * (TIEFE + weg); this.senk = (this.senk ?? 1) + ((spiel && !(this.laedt > 0) ? 0 : 1) - (this.senk ?? 1)) * Math.min(1, dt * 9);
    w.scale.setScalar(gr); w.position.set(nx * a * hh, (ny - this.senk * 2.4) * hh, -TIEFE).applyMatrix4(c.matrixWorld);
    _f.set((nx * a + kx) * fern, (ny + ky - this.senk * 2.4) * fern, -TIEFE - weg).applyMatrix4(c.matrixWorld); _u.copy(w.position).multiplyScalar(2).sub(_f); w.up.set(0, 1, 0); w.lookAt(_u); w.visible = this.senk < 0.98; this.feuer.visible = this.blitz > 0;   // lookAt richtet +z aus, der Lauf zeigt nach -z
  },
  // ---------------------------------------------------------- Anzeige und Bedienung
  stand() { const p = this.art === 'p', b = $('wrso'); b.textContent = ''; for (const [n, w] of p ? [['Schuss', `${this.schuss}/${SCHUSS}`], ['Ringe', this.punkte]] : [['Zeit', Math.max(0, Math.ceil(DAUER - this.t))], ['Punkte', this.punkte], ['Magazin', this.laedt > 0 ? 'lädt' : this.mag]]) { const s = document.createElement('span'), i = document.createElement('b'); i.textContent = w; s.append(n + ' ', i); b.append(s); } },
  melden(s, nx, ny, art, tipp) { const m = $('wrsm'); m.textContent = s; if (tipp) { const i = document.createElement('small'); i.textContent = tipp; m.append(i); } m.className = art; m.style.left = klemm((nx + 1) / 2 * innerWidth + innerHeight * 0.2, 60, innerWidth - 110) + 'px'; m.style.top = klemm((1 - ny) / 2 * innerHeight - 46, 60, innerHeight - 40) + 'px'; m.style.animation = 'none'; void m.offsetWidth; m.style.animation = ''; },
  fenster(titel, text, wahl, rechts) {
    const w = $('wrsw'); w.textContent = $('wrsm').textContent = ''; const h = document.createElement('h2'); h.textContent = titel; w.append(h); if (text) { const p = document.createElement('p'); p.textContent = text; p.setAttribute('role', 'status'); w.append(p); } this.auswahl = wahl; this.sperre = performance.now() + (rechts ? 600 : 250);   // wer noch schnell weiterschießt, soll nichts auslösen
    for (const o of wahl) { const b = document.createElement('button'); b.type = 'button'; if (o.leise) b.className = 'leise'; const k = document.createElement('kbd'); k.className = 'kbdonly'; k.textContent = o.k; b.append(k, o.t); if (o.s) { const s = document.createElement('small'); s.textContent = o.s; b.append(s); } b.onclick = () => this.waehlen(o); w.append(b); }
    w.classList.toggle('rechts', !!rechts); this.ui.classList.add('fenster');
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
    u.innerHTML = '<div id="wrsm"></div><div id="wrsz"></div><div id="wrso"></div><button id="wrsb" type="button">Abbrechen</button><button id="wrsn" type="button">Nachladen</button><button id="wrsf" type="button">Schuss</button><div id="wrsh"><kbd>Maus</kbd> Waffe · <kbd>W A S D</kbd> Korn · <kbd>Klick</kbd> schießen · <span><kbd>R</kbd> nachladen · </span><kbd>Esc</kbd> zurück</div><div id="wrsh2"><span>Links wischen: Korn</span><span>Rechts wischen: Waffe</span></div><div id="wrsw" role="dialog" aria-label="Schießstand"></div>'; $('wrui').append(u);
    for (const a of ['pointerdown', 'pointermove', 'pointerup', 'pointercancel']) u.addEventListener(a, e => e.stopPropagation());
    const maus = e => { this.ziel.x = klemm(e.clientX / innerWidth * 2 - 1, -1, 1); this.ziel.y = klemm(1 - e.clientY / innerHeight * 2, -1, 1); }, knopf = (id, f) => { $(id).tabIndex = -1; $(id).addEventListener('pointerdown', e => { e.preventDefault(); if (e.pointerType === 'mouse' && e.button !== 0) return; this.W.G.ton(); f(); }); };
    knopf('wrsn', () => this.nachladen()); knopf('wrsb', () => this.zurueck());
    $('wrsf').tabIndex = -1;
    u.addEventListener('pointerdown', e => {
      const f = e.target.closest('#wrsf'); if (!f && e.target.closest('button,#wrsw')) return; e.preventDefault(); this.W.G.ton(); if (e.pointerType === 'mouse') { if (!f) maus(e); if (e.button === 0) this.feuern(); return; } if (f) this.feuern();
      const art = f || e.clientX > innerWidth / 2 ? 'finger' : 'kfinger'; if (this[art]) return; this[art] = { id: e.pointerId, x: e.clientX, y: e.clientY }; try { u.setPointerCapture(e.pointerId); } catch (x) { } });   // rechte Bildhälfte (auch vom Schussknopf aus) führt die Waffe, die linke das Korn
    u.addEventListener('pointermove', e => {
      if (this.auswahl || $('gmenu').style.display === 'flex') return; if (e.pointerType === 'mouse') { maus(e); return; } const f = [this.finger, this.kfinger].find(f => f && f.id === e.pointerId); if (!f) return; const dx = e.clientX - f.x, dy = e.clientY - f.y; f.x = e.clientX; f.y = e.clientY;
      if (f === this.kfinger) { const v = 0.3 / innerHeight; this.fuehren(dx * v, -dy * v); } else { const v = (this.art === 'p' ? 0.8 : 1.7) * 2 / innerHeight; this.ziel.x = klemm(this.ziel.x + dx * v * innerHeight / innerWidth, -0.97, 0.97); this.ziel.y = klemm(this.ziel.y - dy * v, -0.95, 0.95); } });
    for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) u.addEventListener(n, e => { for (const k of ['finger', 'kfinger']) if (this[k] && this[k].id === e.pointerId) this[k] = null; });
  }
};
export const ringe = d => klemm(10 - Math.floor(Math.max(0, d - 0.0045) / RING), 0, 10);   // ein angerissener Ring zählt
function malRinge(c, w) { const m = w / 2, s = w / 0.8; c.fillStyle = '#efe7d2'; c.fillRect(0, 0, w, w); for (let r = 10; r > 0; r--) { c.beginPath(); c.arc(m, m, r * RING * s, 0, 7); c.fillStyle = r <= 4 ? '#23262b' : '#efe7d2'; c.fill(); c.strokeStyle = r <= 4 ? '#cfd4da' : '#23262b'; c.lineWidth = 1.6; c.stroke(); } c.font = '700 15px "Barlow Condensed", Arial, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; for (let n = 1; n < 10; n++) { c.fillStyle = n > 6 ? '#fff' : '#23262b'; const d = (10.5 - n) * RING * s; for (const [x, y] of [[d, 0], [-d, 0], [0, d], [0, -d]]) c.fillText(n, m + x, m + y); } }
const CSS = `#wrs{position:absolute;inset:0;display:none;touch-action:none;cursor:none}body.sp #wrs{display:block}#wrs.fenster{cursor:default}
body.sp #wrkopf,body.sp #wrname,body.sp #wrf,body.sp #wrraus,body.sp #wrk{display:none!important}
#wrsm{position:absolute;pointer-events:none;transform:translate(-50%,-50%);font:700 40px/1 "Barlow Condensed",sans-serif;color:#fff;text-shadow:0 2px 6px #000,0 0 2px #000;white-space:nowrap;animation:wrsm 1s forwards}#wrsm small{display:block;font-size:.5em;margin-top:4px;color:#fff}#wrsm.gut{color:#ffd23f}#wrsm.weg{color:#ff9d8f}@keyframes wrsm{0%,60%{opacity:1}100%{opacity:0;margin-top:-22px}}
#wrsz{position:absolute;left:50%;top:26%;transform:translate(-50%,-50%);font:700 110px/1 "Barlow Condensed",sans-serif;color:#fff;text-shadow:0 3px 14px #000;pointer-events:none}
#wrso{position:absolute;top:calc(14px + env(safe-area-inset-top));left:50%;transform:translateX(-50%);display:flex;gap:22px;background:var(--panel);border-radius:6px;padding:8px 20px;font:600 18px/1.2 "Barlow Condensed",sans-serif;color:#c6d2e6;white-space:nowrap;pointer-events:none}#wrso b{display:inline-block;min-width:1.5em;font-size:26px;color:#fff;font-variant-numeric:tabular-nums}
#wrsb{position:absolute;top:calc(14px + env(safe-area-inset-top));right:calc(16px + env(safe-area-inset-right));padding:0 16px;background:var(--panel)}#wrsf,#wrsn,#wrsh2{display:none}
#wrsh{position:absolute;left:16px;bottom:16px;background:var(--panel);padding:8px 12px;border-radius:6px;font-size:13px;color:#c6d2e6;pointer-events:none}#wrs:not(.klapp) #wrsh span{display:none}#wrsh kbd,#wrsw kbd{font:600 .85em "Barlow Condensed",sans-serif;background:#26334a;border-radius:3px;padding:1px 6px;color:#fff}
#wrsw{position:absolute;display:none;left:50%;top:50%;transform:translate(-50%,-50%);width:min(440px,calc(100vw - 32px));max-height:calc(100vh - 16px);box-sizing:border-box;overflow:auto;background:rgba(14,22,38,.94);border:2px solid var(--blue);border-radius:8px;padding:18px 20px;flex-direction:column;gap:10px}#wrs.fenster #wrsw{display:flex}#wrs.fenster #wrso,#wrs.fenster #wrsb,#wrs.fenster #wrsh{display:none}
#wrsw.rechts{left:auto;right:max(5vw,16px);transform:translateY(-50%);width:min(380px,44vw)}#wrsw h2{font:700 34px/1.05 "Barlow Condensed",sans-serif;margin:0;color:#fff}#wrsw p{margin:0 0 4px;font-size:16px;line-height:1.4;color:#c6d2e6;white-space:pre-line}
#wrsw button{text-align:left;padding:9px 14px;min-height:46px;background:var(--acc);color:#111;border:0;font-size:21px}#wrsw button small{display:block;font:500 14px/1.3 Barlow,sans-serif;color:#2b2b2b}#wrsw button kbd{margin-right:9px}#wrsw button.leise{background:#17243d;color:#fff;border:1px solid #2f4570;font-size:18px}
body.touch #wrsh{display:none}body.touch #wrso{top:calc(6px + env(safe-area-inset-top));padding:4px 14px;gap:14px;font-size:15px}body.touch #wrso b{font-size:20px}body.touch #wrsb{top:calc(6px + env(safe-area-inset-top));right:calc(6px + env(safe-area-inset-right))}
body.touch #wrs:not(.fenster) #wrsf{display:block;position:absolute;right:calc(18px + env(safe-area-inset-right));bottom:calc(20px + env(safe-area-inset-bottom));width:96px;height:96px;border-radius:50%;padding:0;background:rgba(179,38,30,.92);border:3px solid #fff;font-size:22px}body.touch #wrs:not(.fenster) #wrsf:active{background:#ff5a4d}
body.touch #wrs:not(.fenster).klapp #wrsn{display:block;position:absolute;right:calc(128px + env(safe-area-inset-right));bottom:calc(20px + env(safe-area-inset-bottom));min-height:52px;padding:0 14px;background:rgba(31,79,160,.92);font-size:17px}
body.touch #wrs:not(.fenster) #wrsh2{display:block;pointer-events:none}#wrsh2 span{position:absolute;top:calc(58px + env(safe-area-inset-top));left:calc(16px + env(safe-area-inset-left));background:var(--panel);padding:5px 10px;border-radius:6px;font-size:13px;color:#c6d2e6}#wrsh2 span+span{left:auto;right:calc(16px + env(safe-area-inset-right))}
@media (max-height:480px){#wrsw{padding:10px 14px;gap:6px}#wrsw h2{font-size:25px}#wrsw p{font-size:14px;margin:0}#wrsw button{padding:5px 12px;min-height:44px;font-size:18px}#wrsw button small{font-size:13px}#wrsw button.leise{font-size:16px}#wrsz{font-size:76px}#wrsm{font-size:30px}}`;
