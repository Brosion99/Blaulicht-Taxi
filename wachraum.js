// Wachraum (Nutzer 27.12.2026): begehbarer Errungenschaften-Raum. Man betritt ihn, indem man im blauen Kreis vor einer Wache anhält.
// Die besonderen Kollegen (im Spiel „Special Kollegen“ genannt), die man schon abgeholt hat, sind dort beschäftigt; in ihrer Nähe spricht F sie an (Name, Drehung, ihr Satz).
// Eigene kleine Szene mit eigener Kamera: Die Stadt steht solange still, Einsatzzeit und Funk warten bis zum Verlassen.
import * as THREE from 'three';
import { DEBUG } from './debug.js';
import { AUSRUESTER, SCHNITTE, arm as uniArm, bein as uniBein, unterarm } from './uniformen.js';   // Kleidung vom Ausrüster (Nutzer 28.12.)
import { SP } from './schiess.js';   // Minispiel auf Bahn 2 (Nutzer 28.12.)
import { LERNPC } from './lernpc.js';   // Straßennamen lernen am rechten Schreibtisch (Nutzer 29.12.)
import { figAus } from './menschen.js';
import { FIGUR, SPIEGEL, UMKLEIDE, koerper, mitStufe } from './figur.js';   // eigene Spielfigur und Spiegel (Nutzer 29.12.)
import { RAEUME } from './raeume.js';   // Aufteilung in Räume (Nutzer 29.12.)
import { FAHND } from './fahndung.js';   // Fahndungstafel (Nutzer 29.12.)
import { ERFOLGE } from './erfolge.js';   // Errungenschaften (Nutzer 28.12.)
const $ = id => document.getElementById(id), PI = Math.PI, lies = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch (e) { return d; } };
import { GRUPPE, LEUTE, ALT } from './kollegen.js';   // Dienstgruppen (Nutzer 29.12.)
const zone = (x, z) => UMKLEIDE.zone(x, z) || RAEUME.zone(x, z);   // in welchem Raum
const H = 3.3, AUS = [0, 6.25], START = [0, 3.7];
const dreh = (a, b) => Math.atan2(Math.sin(b - a), Math.cos(b - a)), klemm = (x, a, b) => Math.max(a, Math.min(b, x)), sanft = x => { x = klemm(x, 0, 1); return x * x * (3 - 2 * x); };
const _a = new THREE.Vector3(), _b = new THREE.Vector3(), _c = new THREE.Vector3(), _x = new THREE.Vector3(), _y = new THREE.Vector3(), _z = new THREE.Vector3(), _m = new THREE.Matrix4();

const EINGANG = [['Friesenring', -776, -1361], ['Innenstadt', 204.3, 25.2], ['Moltke', -323.7, 747.4], ['Patronat', 683, 6411.4], ['Hammer', -246.5, 2698.5]];   // Teil des Namens, x, z: vom Nutzer im Luftbild markiert
export const WR = {
  um: 1, an: false, wechsel: false, orte: [], gruppe: null, raum: null, pend: null, scharf: true, steht: 0, geholt: new Set(), haendler: null,   // haendler: Autohändler aus fahrzeuge.js, { name, figur, spruch, v, offen, oeffnen(), debug }
 
  init(G, X) {
    this.G = G; this.X = X; this.laden();
    const css = document.createElement('style'); css.textContent = CSS; document.head.append(css);
    const d = this.ui = document.createElement('div'); d.id = 'wrui'; d.innerHTML = `<div id="wrkopf"><b></b><span></span></div><div id="wrname"><b></b></div><button id="wrf" type="button"></button><button id="wrraus" type="button">Wache verlassen</button><button id="wrcam" type="button" aria-label="Kamera wechseln" title="Kamera wechseln (C)"><svg class="ic" viewBox="0 0 30 24" aria-hidden="true"><path d="M2.5 8.5h4l1.8-2.6h6.4l1.8 2.6h4V19h-18z"/><circle cx="11.5" cy="13.6" r="3"/><path d="M22.5 5h5.5M26 3l2 2-2 2M28 10.5h-5.5M24.5 8.5l-2 2 2 2" stroke-width="1.7"/></svg><kbd>C</kbd></button>
<div id="wrk"><kbd>W A S D</kbd> gehen · <kbd>Umschalt</kbd> laufen · <kbd>Maus ziehen</kbd> umsehen · <kbd>F</kbd> ansprechen · <kbd>C</kbd> Kamera · <kbd>Esc</kbd> Menü</div><div id="wrj"><i></i></div>`;
    $('fade').before(d); this.eingabe(); this.augen = lies('sm_camw', 0) === 1;
  },
  // ---------------------------------------------------------- Errungenschaften
  laden() {
    let l = lies('sm_kollegen', null);
    if (!Array.isArray(l)) {   // vor dem Wachraum nicht mitgeschrieben: Wer im aktuellen Durchgang des Beutels (sm_egg = noch nicht dran) schon kam, gilt als abgeholt
      const b = lies('sm_egg', null); l = Array.isArray(b) ? LEUTE.map((_, i) => i).filter(i => i < ALT && !b.includes(i)) : []; this.geholt = new Set(l); this.sichern(); return;
    }
    this.geholt = new Set(l.filter(i => LEUTE[i]));
  },
  sichern() { try { localStorage.setItem('sm_kollegen', JSON.stringify([...this.geholt])); } catch (e) { } },
  alle() { return DEBUG.an ? new Set([...LEUTE.keys()].filter(i => !DEBUG.zu.has('k' + i))) : this.geholt; },   // im Debug-Modus sind alle freigeschaltet, ohne es zu speichern
  abgeholt(i) { if (!LEUTE[i] || this.alle().has(i)) return; if (DEBUG.an) DEBUG.zu.delete('k' + i); else { this.geholt.add(i); this.sichern(); } setTimeout(() => { if (!this.an) this.G.toast(`Neu im Wachraum: ${LEUTE[i].name}`); }, 2600); },
  maske() { let m = 0; for (const i of this.geholt) if (i < ALT) m |= 1 << i; return m | AUSRUESTER.maske() << 8; },
  dazu(m, d) { for (let i = 0; i < ALT; i++) if (m >> i & 1) this.geholt.add(i); if (Array.isArray(d) && Array.isArray(d[1])) for (const i of d[1]) if (LEUTE[i]) this.geholt.add(i); this.sichern(); AUSRUESTER.dazu(m >> 8); GRUPPE.dazu(d); },   // aus einem Spielstand-Code
  // ---------------------------------------------------------- Kreise vor den Wachen
  kreise() {   // an den Eingängen der Wachen (EINGANG); ohne festen Platz 14 m vor dem Startplatz in Fahrtrichtung auf der Fahrspur
    for (const w of this.X.wachen()) {
      const e = EINGANG.find(e => w.label.includes(e[0])); if (e) { this.orte.push({ x: e[1], z: e[2], label: w.label }); continue; }
      const [dx, dz] = w.d, [ux, uz] = w.u, s = (-dz * ux + dx * uz) > 0 ? 1 : -1, k = w.hw < 4 ? 0 : w.hw * 0.45;
      const n = this.X.strecke(w.si, w.R[0] + ux * k + dx * s * 14, w.R[1] + uz * k + dz * s * 14), q = (-n.dz * ux + n.dx * uz) > 0 ? 1 : -1, b = n.w < 8 ? 0 : n.w / 2 * 0.45;
      this.orte.push({ x: n.x - n.dz * q * b, z: n.z + n.dx * q * b, label: w.label });
    }
  },
  malKreise() {
    const M = (geo, o) => new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, ...o })), wand = new THREE.CylinderGeometry(2.8, 2.8, 1.6, 48, 1, true); wand.translate(0, 0.8, 0);
    const wm = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, vertexShader: 'varying float v; void main(){ v = uv.y; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }', fragmentShader: 'varying float v; void main(){ float a = .55*(1.-v)*(1.-v); gl_FragColor = vec4(vec3(.18,.42,1.)*a, a); }' });
    const ring = M(new THREE.RingGeometry(2.4, 2.8, 48), { color: '#3d78ff', opacity: 0.95 }), fl = M(new THREE.CircleGeometry(2.4, 48), { color: '#2f6bff', opacity: 0.25 }); ring.rotation.x = fl.rotation.x = -PI / 2;
    const t = tafel(256, 64, (c, w, h) => { c.fillStyle = 'rgba(10,18,32,.86)'; c.beginPath(); c.roundRect ? c.roundRect(2, 2, w - 4, h - 4, 12) : c.rect(2, 2, w - 4, h - 4); c.fill(); c.strokeStyle = '#3d78ff'; c.lineWidth = 4; c.stroke(); schrift(c, 'Wachraum', w / 2, h / 2 + 2, 38, '#fff'); });
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, depthWrite: false })); s.scale.set(3.6, 0.9, 1); s.position.y = 3;
    const g = this.gruppe = new THREE.Group(); g.add(ring, fl, new THREE.Mesh(wand, wm), s); g.children.forEach(o => { o.renderOrder = 4; }); g.visible = false; this.G.scene.add(g); return g;
  },
  stadt(dt, t) {   // je Bild in der Stadt: nächsten Kreis zeigen, anhalten = eintreten
    if (this.wechsel || !this.orte.length) return; const { st } = this.G, g = this.gruppe || this.malKreise();
    let o = null, d = 1e9; for (const q of this.orte) { const e = Math.hypot(q.x - st.x, q.z - st.z); if (e < d) { d = e; o = q; } }
    const ok = this.X.darf() && !this.X.zielNah(o.x, o.z); g.visible = ok && d < 300; if (!g.visible) { this.steht = 0; return; } g.children[3].material.depthTest = d > 45;   // nah vor der Wache ist das Schild auch hinter einer Hausecke zu sehen (Julius-Voos-Gasse)
    g.position.set(o.x, this.G.hoehe(o.x, o.z) + 0.17, o.z); const s = 1 + 0.08 * Math.sin(t / 220); g.children[0].scale.set(s, s, 1);
    if (d > 6) this.scharf = true;
    if (d < 4.2 && this.scharf && Math.abs(st.v) < 0.8) { if ((this.steht += dt) > 0.35) this.rein(o); } else this.steht = 0;
  },
  // ---------------------------------------------------------- Betreten und Verlassen
  rein(o) {
    if (this.an || this.wechsel) return; const { G, X } = this; this.wechsel = true; this.steht = 0; this.scharf = false; this.ort = o; G.st.v = 0; G.st.steer = 0; G.hornAus(); this.zeit = X.halteZeit(); for (const k in G.keys) G.keys[k] = false;
    $('fade').style.opacity = 1; const n = this.nr = (this.nr || 0) + 1;
    setTimeout(() => {
      if (n !== this.nr) return; this.wechsel = false; if (!X.darf()) { $('fade').style.opacity = 0; X.weiterZeit(this.zeit); return; }
      if (!this.raum) this.bauen(); this.besetzen(); Object.assign(this, { x: START[0], z: START[1], h: 0, yaw: 0, pitch: 0.16, vx: 0, vz: 0, tuer: false, wer: null, redet: null, gang: 0, weit: 3.1 }); this.an = true;
      document.body.classList.add('wr'); $('wrkopf').children[0].textContent = o.label; this.kopf();
      this.bild(0.001, performance.now()); $('fade').style.opacity = 0; if (!GRUPPE.frei().length) setTimeout(() => { if (this.an && !document.body.classList.contains('tut')) G.toast(GRUPPE.nr < 0 ? 'Schalte an der Tafel eine Dienstgruppe frei' : 'Noch niemand da: Hol Special Kollegen ab'); }, 900);
    }, 850);
  },
  hin() {   // Debug-Menü: ohne Fahrt in den Raum der nächsten Wache
    const { st } = this.G, o = this.orte.reduce((a, q) => Math.hypot(q.x - st.x, q.z - st.z) < Math.hypot(a.x - st.x, a.z - st.z) ? q : a, this.orte[0]); if (o) this.rein(o);
  },
  raus() {
    if (!this.an || this.wechsel) return; this.wechsel = true; $('fade').style.opacity = 1; const n = this.nr = (this.nr || 0) + 1; for (const k in this.G.keys) this.G.keys[k] = false;
    setTimeout(() => { if (n !== this.nr) return; this.schluss(); $('fade').style.opacity = 0; }, 850);
  },
  schluss(verwerfen) {   // sofort zurück in die Stadt (auch bei „Zum Hauptmenü“ und „Zurücksetzen“, dort ohne aufgeschobenen Funkspruch)
    if (!this.an && !this.wechsel) return; SP.schliessen(); FAHND.schliessen(); LERNPC.schliessen(); if (this.pcT != null) LERNPC.zuende(); const war = this.an; this.nr = (this.nr || 0) + 1; this.an = this.wechsel = false; document.body.classList.remove('wr'); this.stick = this.zieh = null; $('wrj').style.display = 'none'; $('fade').style.opacity = 0;
    if (war) this.X.stadtBild(); this.X.weiterZeit(this.zeit); const f = this.pend; this.pend = null; if (f && !verwerfen) this.X.spaeter(f);
  },
  // ---------------------------------------------------------- Raum
  bauen() {
    const { colored, merge } = this.X, S = this.raum = new THREE.Scene(); S.background = new THREE.Color('#0c1118'); this.cam = new THREE.PerspectiveCamera(60, 1, 0.08, 60);
    S.add(new THREE.HemisphereLight('#f6f8ff', '#d3cfc6', 2.0)); const L = this.licht = new THREE.DirectionalLight('#fff4e2', 1.5); L.position.set(-1.5, 14, 2.5); L.target.position.set(1, 0, -1); S.add(L, L.target);
    L.shadow.mapSize.set(2048, 2048); Object.assign(L.shadow.camera, { left: -14, right: 16, top: 12, bottom: -14, near: 1, far: 30 }); L.shadow.bias = -0.0006; L.shadow.normalBias = 0.03;
    this.mat = new THREE.MeshLambertMaterial({ vertexColors: true }); const teile = this.teile = [], fest = this.fest = [], licht = [], oben = [];
    let ox = 0, oz = 0; const versatz = (x, z) => { ox = x; oz = z; };   // verschiebt alles, was danach gebaut wird (Möbel ziehen im Block um)
    const B = (w, h, d, x, y, z, col, o = {}) => { x += ox; z += oz;   // Quader, y = Unterkante; hart = Hindernis
      const g = new THREE.BoxGeometry(w, h, d); if (o.rx) g.rotateX(o.rx); if (o.ry) g.rotateY(o.ry); g.translate(x, y + h / 2, z); (o.hell ? licht : o.decke ? oben : teile).push(colored(g, col));
      if (o.hart) { const c = Math.abs(Math.cos(o.ry || 0)), s = Math.abs(Math.sin(o.ry || 0)), a = (w * c + d * s) / 2, b = (w * s + d * c) / 2; fest.push([x - a, x + a, z - b, z + b, y, y + h]); }
    };
    const Z = (r1, r2, h, x, y, z, col, n = 16) => { const g = new THREE.CylinderGeometry(r1, r2, h, n); g.translate(x + ox, y + h / 2, z + oz); teile.push(colored(g, col)); };
    const bild = (tex, w, h, x, y, z, ry = 0, hell = true, rx = 0) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), hell ? new THREE.MeshBasicMaterial({ map: tex, toneMapped: false }) : new THREE.MeshLambertMaterial({ map: tex })); m.rotation.set(rx, ry, 0, 'YXZ'); m.position.set(x + ox, y, z + oz); S.add(m); return m; };
    // Wände: unten graublau, darüber hell, dazwischen ein blauer Streifen
    const wand = (x0, x1, z0, z1, y0 = 0, y1 = H, hell = '#e9e7e0') => { const w = x1 - x0, d = z1 - z0, x = (x0 + x1) / 2, z = (z0 + z1) / 2, st = (a, b, c) => { a = Math.max(a, y0); b = Math.min(b, y1); if (b > a) B(w, b - a, d, x, a, z, c); }; st(0, 1, '#aebccb'); st(1, 1.07, '#1f4fa0'); st(1.07, H, hell); fest.push([x0, x1, z0, z1, y0, y1]); };
    wand(-10.2, -10, -7.2, 7.2); wand(-10.2, 10, -7.2, -7); wand(-10.2, -1, 7, 7.2); wand(1, 8.72, 7, 7.2); wand(9.82, 14.8, 7, 7.2); wand(8.72, 9.82, 7, 7.2, 2.45); wand(-1, 1, 7, 7.2, 2.45);
    wand(10, 10.2, -9.2, -2); wand(10, 10.2, 3.4, 4.2); wand(10, 10.2, 6.2, 7.2); wand(10, 10.2, 4.2, 6.2, 2.95); wand(10, 10.2, -2, 3.4, 0, 1); wand(10, 10.2, -2, 3.4, 2.7); fest.push([10, 10.2, -2, 3.4, 1, 2.7]);
    wand(14.6, 14.8, -9.2, 7.2, 0, H, '#8f969d'); wand(10, 14.8, -9.2, -9, 0, H, '#5b6066');
    // Boden mit Fliesenraster, Decke mit Leuchtfeldern
    const boden = tafel(256, 256, (c, w, h) => { c.fillStyle = '#b9bcb8'; c.fillRect(0, 0, w, h); for (let i = 0; i < 900; i++) { c.fillStyle = i % 2 ? 'rgba(255,255,255,.10)' : 'rgba(60,70,80,.10)'; c.fillRect((i * 97.3) % w, (i * 57.7) % h, 2, 2); } c.strokeStyle = 'rgba(70,80,90,.35)'; c.lineWidth = 2; c.strokeRect(0, 0, w, h); }); boden.wrapS = boden.wrapT = THREE.RepeatWrapping; boden.repeat.set(20, 14);
    const fb = new THREE.Mesh(new THREE.PlaneGeometry(20, 14), new THREE.MeshLambertMaterial({ map: boden })); fb.rotation.x = -PI / 2; fb.receiveShadow = true; S.add(fb);
    B(4.6, 0.02, 16.2, 12.3, -0.02, -1, '#6f757b'); B(25.2, 0.1, 16.6, 2.3, H, -1, '#e4e4e0', { decke: 1 });
    for (const x of [-7.5, -2.5, 2.5, 7.5]) for (const z of [-4.5, 0, 4.5]) { B(1.5, 0.03, 0.6, x, H - 0.03, z, '#ffffff', { hell: 1 }); B(1.6, 0.02, 0.7, x, H - 0.02, z, '#a9adb0', { decke: 1 }); }
    for (const z of [-7, -3, 1.2, 5]) B(0.25, 0.04, 1.6, 12.3, H - 0.04, z, '#ffffff', { hell: 1 });
    // Eingang mit Glastür, dahinter der Streifenwagen-Hof als helles Bild; blauer Kreis = Ausgang
    bild(tafel(256, 256, (c, w, h) => { let g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#9cc0e6'); g.addColorStop(0.62, '#dfe9f2'); g.addColorStop(0.63, '#8b8f92'); g.addColorStop(1, '#6d7174'); c.fillStyle = g; c.fillRect(0, 0, w, h); c.fillStyle = '#a5563f'; c.fillRect(0, 70, 90, 92); c.fillStyle = '#efe9dc'; c.fillRect(90, 90, 80, 72); c.fillStyle = '#e8ebee'; c.fillRect(150, 140, 96, 34); c.fillStyle = '#1f4fa0'; c.fillRect(150, 156, 96, 9); c.fillStyle = '#26303c'; c.fillRect(158, 143, 60, 11); c.beginPath(); c.arc(170, 175, 9, 0, 7); c.arc(228, 175, 9, 0, 7); c.fill(); }), 1.9, 2.4, 0, 1.22, 7.12, PI);
    for (const x of [-0.98, 0, 0.98]) B(0.07, 2.45, 0.08, x, 0, 7.02, '#4a5560'); B(2, 0.09, 0.08, 0, 2.4, 7.02, '#4a5560'); B(2, 0.08, 0.08, 0, 0, 7.02, '#4a5560'); fest.push([-1, 1, 7, 7.3, 0, 2.5]);
    bild(schild('Ausgang', '#0b7a3b', '#fff'), 0.9, 0.22, 0, 2.68, 6.98, PI); B(2.2, 0.02, 1.2, 0, 0, 6.3, '#4b5057');
    const kr = this.kreis = new THREE.Group(); { const r = new THREE.Mesh(new THREE.RingGeometry(0.6, 0.7, 40), new THREE.MeshBasicMaterial({ color: '#3d78ff', transparent: true, opacity: 0.95, depthWrite: false })), f = new THREE.Mesh(new THREE.CircleGeometry(0.595, 40), new THREE.MeshBasicMaterial({ color: '#2f6bff', transparent: true, opacity: 0.3, depthWrite: false })); kr.add(r, f); kr.rotation.x = -PI / 2; kr.position.set(AUS[0], 0.035, AUS[1]); S.add(kr); }
    // Fenster nach Westen: Blick auf die Türme der Innenstadt
    const blick = tafel(512, 256, (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#6fa3dc'); g.addColorStop(1, '#e6eef5'); c.fillStyle = g; c.fillRect(0, 0, w, h); c.fillStyle = '#7f8ea0'; for (let i = 0; i < 26; i++) { const x = i * 21 - 6, a = 38 + (i * 37 % 34); c.fillRect(x, h - a, 20, a); c.beginPath(); c.moveTo(x - 1, h - a); c.lineTo(x + 10, h - a - 14); c.lineTo(x + 21, h - a); c.fill(); } c.fillStyle = '#5f6f82'; c.fillRect(150, 96, 24, 160); c.beginPath(); c.moveTo(148, 98); c.lineTo(162, 14); c.lineTo(176, 98); c.fill(); for (const x of [330, 372]) { c.fillRect(x, 104, 28, 152); c.beginPath(); c.moveTo(x - 2, 104); c.lineTo(x + 14, 66); c.lineTo(x + 30, 104); c.fill(); } });
    for (const z of [0.7, 5.45]) { bild(blick, 2.4, 1.3, -9.985, 1.95, z, PI / 2); for (const q of [-1.23, 0, 1.23]) B(0.06, 1.4, 0.06, -9.96, 1.25, z + q, '#f6f6f4'); for (const y of [1.24, 2.58]) B(0.06, 0.06, 2.5, -9.96, y, z, '#f6f6f4'); B(0.24, 0.04, 2.6, -9.88, 1.2, z, '#dcdcd6'); }
    // Wachtresen links vom Eingang
    B(0.55, 1.02, 2.2, -7.3, 0, 5.5, '#24508f', { hart: 1 }); B(0.7, 0.05, 2.36, -7.3, 1.02, 5.5, '#d8c7a6'); bild(schild('POLIZEI', '#24508f', '#fff'), 1.7, 0.42, -7.02, 0.58, 5.5, PI / 2, false); B(0.2, 0.12, 0.3, -7.35, 1.07, 4.75, '#20242a'); B(0.02, 0.22, 0.02, -7.4, 1.19, 4.85, '#111'); B(0.34, 0.02, 0.26, -7.3, 1.07, 6.05, '#f7f5ee');
    { const g = this.stand = new THREE.Group(), l = [], q = (w, h, d, x, y, z, c) => { const e = new THREE.BoxGeometry(w, h, d); e.translate(x, y, z); l.push(colored(e, c)); };   // Schild und Modellauto des Autohändlers, nur wenn er da ist
      q(0.36, 0.05, 0.16, 0, 0.055, 0, '#e8ebee'); q(0.2, 0.045, 0.14, 0.02, 0.1, 0, '#26303c'); q(0.368, 0.018, 0.168, 0, 0.055, 0, '#1f4fa0'); q(0.03, 0.02, 0.12, 0.02, 0.13, 0, '#3d78ff'); for (const x of [-0.11, 0.11]) for (const z of [-0.07, 0.07]) q(0.06, 0.06, 0.03, x, 0.03, z, '#15181c');
      const m = new THREE.Mesh(merge(l), this.mat); m.position.set(-7.35, 1.07, 5.45); m.rotation.y = -PI / 2; m.castShadow = true; g.add(m); const s = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 0.47), new THREE.MeshBasicMaterial({ map: schild('Autohändler', '#ffd23f', '#111'), toneMapped: false })); s.position.set(-9.98, 2.95, 5.45); s.rotation.y = PI / 2; g.add(s); S.add(g); }
    // Infobrett und Bank an der Südwand, wo früher der Ausrüster stand (jetzt in der Umkleide, siehe figur.js)
    B(1.5, 1.0, 0.04, 2.15, 1.3, 6.98, '#6b5236'); B(1.4, 0.9, 0.02, 2.15, 1.35, 6.955, '#c9a26b'); for (const [x, y, c, q] of [[1.65, 1.8, '#fbfaf4', 0.29], [2.0, 1.75, '#ffd23f', 0.21], [2.35, 1.82, '#a9c6e8', 0.29], [2.66, 1.78, '#fbfaf4', 0.21], [1.72, 1.42, '#e98b7a', 0.21], [2.15, 1.42, '#fbfaf4', 0.24], [2.58, 1.43, '#bfe0b4', 0.26]]) { B(0.24, q, 0.006, x, y, 6.942, c); B(0.02, 0.02, 0.012, x, y + q - 0.03, 6.934, '#d8262c'); }
    B(1.5, 0.06, 0.42, 2.15, 0.42, 6.7, '#24508f'); for (const x of [1.55, 2.75]) B(0.05, 0.42, 0.36, x, 0, 6.7, '#777d84'); fest.push([1.4, 2.9, 6.49, 7, 0, 0.5]);
    // Schreibtische
    const stuhl = (x, z, h, col = '#2b3340') => { const g = [], q = (w, a, d, u, v, o, c) => { const e = new THREE.BoxGeometry(w, a, d); e.translate(u, v + a / 2, o); g.push(colored(e, c)); }; q(0.46, 0.07, 0.44, 0, 0.42, 0, col); q(0.44, 0.5, 0.06, 0, 0.56, 0.25, col); q(0.05, 0.3, 0.05, 0, 0.12, 0, '#777'); q(0.5, 0.05, 0.07, 0, 0.07, 0, '#333'); q(0.07, 0.05, 0.5, 0, 0.07, 0, '#333'); const m = new THREE.Mesh(merge(g), this.mat); m.castShadow = true; m.position.set(x + ox, 0, z + oz); m.rotation.y = h; S.add(m); return m; };
    const tisch = (x, z) => { B(1.7, 0.05, 0.8, x, 0.7, z, '#dcc9a3', { hart: 1 }); for (const a of [-0.8, 0.8]) B(0.05, 0.7, 0.7, x + a, 0, z, '#8e959c'); fest.push([x + ox - 0.85, x + ox + 0.85, z + oz - 0.4, z + oz + 0.4, 0, 0.75]); B(0.55, 0.36, 0.04, x, 0.87, z - 0.22, '#15181d'); B(0.06, 0.14, 0.05, x, 0.75, z - 0.24, '#22262c'); B(0.24, 0.02, 0.18, x, 0.75, z - 0.24, '#22262c'); B(0.46, 0.02, 0.16, x, 0.75, z + 0.16, '#2a2f36'); B(0.07, 0.03, 0.11, x + 0.34, 0.75, z + 0.16, '#2a2f36'); };
    versatz(-4.75, -0.9); tisch(-4, -1.2); tisch(-1.9, -1.2); this.stuhlRon = stuhl(-4, -0.42, 0); this.stuhlPc = stuhl(-1.8, -0.35, 0.5);
    B(0.3, 0.05, 0.22, -4.62, 0.75, -1.1, '#e9e4d6'); B(0.28, 0.05, 0.21, -4.62, 0.8, -1.1, '#cfd9e6'); Z(0.04, 0.035, 0.09, -3.45, 0.75, -1.4, '#1f4fa0'); B(1.7, 0.4, 0.04, -4, 0.75, -1.62, '#9fb0c2'); B(1.7, 0.4, 0.04, -1.9, 0.75, -1.62, '#9fb0c2');
    this.pc = bild(tafel(256, 160, () => { }), 0.51, 0.32, -4, 1.05, -1.395); bild(tafel(256, 160, (c, w, h) => { c.fillStyle = '#1f4fa0'; c.fillRect(0, 0, w, h); c.lineWidth = 7; c.lineCap = 'round'; for (const [f, ...p] of [['#6f93cf', 0, 58, 90, 44, 256, 70], ['#6f93cf', 60, 0, 84, 90, 70, 160], ['#6f93cf', 190, 0, 176, 84, 214, 160], ['#43d675', 0, 122, 100, 104, 256, 128]]) { c.strokeStyle = f; c.beginPath(); c.moveTo(p[0], p[1]); c.quadraticCurveTo(p[2], p[3], p[4], p[5]); c.stroke(); } c.fillStyle = 'rgba(12,21,38,.86)'; c.fillRect(0, 50, w, 58); schrift(c, 'Straßennamen lernen', w / 2, 80, 29, '#ffd23f'); }), 0.51, 0.32, -1.9, 1.05, -1.395);
    // Sitzecke: Laptop-Tisch, Sofa, Pflanze
    versatz(4.2, -6.1); B(1.0, 0.05, 1.5, -6.9, 0.7, 2.9, '#c9ab7c'); for (const a of [-0.4, 0.4]) for (const b of [-0.65, 0.65]) B(0.05, 0.7, 0.05, -6.9 + a, 0, 2.9 + b, '#6b7178'); fest.push([-3.2, -2.2, -3.95, -2.45, 0, 0.75]); this.stuhlSim = stuhl(-6.08, 2.9, PI / 2, '#5a3b2c');
    B(0.24, 0.02, 0.34, -6.72, 0.75, 2.9, '#a9aeb4'); B(0.02, 0.23, 0.34, -6.87, 0.76, 2.9, '#a9aeb4'); this.lap = bild(tafel(256, 170, () => { }), 0.31, 0.205, -6.855, 0.88, 2.9, PI / 2);
    ['#a33b32', '#2f6a4a', '#3b5f9a', '#c79a3a', '#5b4a7a'].forEach((c, i) => B(0.2 - i * 0.008, 0.045, 0.28, -7.0, 0.75 + i * 0.045, 3.42, c, { ry: (i * 7 % 5 - 2) * 0.07 })); B(0.21, 0.012, 0.29, -6.75, 0.75, 2.42, '#fbfaf4', { ry: 0.2 }); Z(0.042, 0.036, 0.1, -6.62, 0.75, 3.25, '#f4f4f0');
    versatz(0, 0); Z(0.2, 0.15, 0.4, -9.5, 0, 5.4, '#8a5a3c'); fest.push([-9.75, -9.25, 5.15, 5.65, 0, 1.5]); for (let i = 0; i < 9; i++) B(0.09, 0.85, 0.02, -9.5 + Math.sin(i * 2.4) * 0.16, 0.38, 5.4 + Math.cos(i * 2.4) * 0.16, i % 2 ? '#3f7d43' : '#4f9350', { ry: i * 2.4, rx: 0.32 });
    // Teeküche an der Nordwand des Aufenthaltsraums, Wasserspender an der Westwand
    versatz(4.91, -1.55);
    B(0.36, 0.98, 0.36, -9.78, 0, -1.75, '#eceff1', { hart: 1 }); B(0.03, 0.34, 0.28, -9.59, 0.6, -1.75, '#4a525b'); B(0.09, 0.03, 0.05, -9.55, 0.9, -1.75, '#2f7de0'); B(0.1, 0.02, 0.24, -9.55, 0.6, -1.75, '#7e868e'); this.flasche = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.36, 20), new THREE.MeshLambertMaterial({ color: '#7fc4f5', transparent: true, opacity: 0.55 })); this.flasche.position.set(-4.87, 1.2, -3.3); S.add(this.flasche); Z(0.05, 0.13, 0.05, -9.78, 0.98, -1.75, '#9bd0f7'); versatz(0, 0);
    this.blasen = [0, 1, 2].map(i => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.018 + i * 0.006, 8, 6), new THREE.MeshBasicMaterial({ color: '#e6f6ff' })); S.add(m); return m; });
    // Stadtkarte aus dem echten Straßennetz und Board der Errungenschaften an der Nordwand
    B(4.15, 2.25, 0.05, -7.3, 0.8, -6.99, '#6b5236'); bild(this.karte(), 4, 2.1, -7.3, 1.925, -6.955, 0, false); this.nadeln = [[-8.05, 1.2], [-7.4, 1.42], [-6.75, 1.1], [-7.85, 1.5], [-6.5, 1.45], [-7.1, 1.05]]; for (const [x, y] of this.nadeln) { const g = new THREE.SphereGeometry(0.022, 8, 6); g.translate(x, y, -6.94); teile.push(colored(g, '#d8262c')); }
    B(5.9, 2.35, 0.06, 0.2, 0.72, -6.99, '#2b3646'); this.erfolge = bild(tafel(1536, 601, () => { }), 5.7, 2.23, 0.2, 1.895, -6.95);
    B(3.62, 1.82, 0.06, -3.4, 0.99, 6.99, '#5b4227'); this.fahndung = bild(tafel(1280, 620, () => { }), 3.5, 1.695, -3.4, 1.9, 6.95, PI);
    B(0.06, 1.72, 4.22, -9.99, 0.99, -4.8, '#2b3646'); this.tafel = bild(tafel(1024, 400, () => { }), 4.1, 1.6, -9.95, 1.85, -4.8, PI / 2);
    // Asservatenecke: Regal mit Kartons, Tisch mit Waage
    for (const y of [0.1, 0.75, 1.4, 2.05]) B(3.4, 0.04, 0.5, 7, y, -6.72, '#8b929a'); for (const x of [5.32, 7, 8.68]) for (const z of [-6.95, -6.5]) B(0.05, 2.5, 0.05, x, 0, z, '#6d747c'); fest.push([5.3, 8.7, -7, -6.45, 0, 2.5]);
    for (let r = 0; r < 4; r++) for (let i = 0; i < 6; i++) { if ((r * 5 + i * 3) % 7 === 2) continue; const w = 0.36 + (i * 7 + r * 3) % 3 * 0.05, a = 0.28 + (i + r) % 3 * 0.09, x = 5.62 + i * 0.55; B(w, a, 0.36, x, 0.14 + r * 0.65, -6.72, ['#b98d5a', '#c79c69', '#a87f50'][(i + r) % 3]); B(0.14, 0.08, 0.004, x, 0.22 + r * 0.65, -6.535, '#f7f4ea'); }
    bild(schild('Asservate', '#24508f', '#fff'), 1.3, 0.32, 7, 2.86, -6.98); B(2.1, 0.05, 0.75, 7.2, 0.7, -4.9, '#b9bec4'); for (const a of [-0.95, 0.95]) B(0.05, 0.7, 0.65, 7.2 + a, 0, -4.9, '#7d848b'); fest.push([6.15, 8.25, -5.28, -4.52, 0, 0.75]);
    B(0.34, 0.06, 0.3, 7.2, 0.75, -5.05, '#30363d'); B(0.28, 0.015, 0.22, 7.2, 0.81, -5.06, '#c9ced3'); this.waage = bild(tafel(128, 48, () => { }), 0.24, 0.09, 7.2, 0.79, -4.885, 0, true, -0.35); B(0.24, 0.16, 0.32, 8.0, 0.75, -4.75, '#b98d5a'); B(0.3, 0.02, 0.22, 6.35, 0.75, -4.7, '#f7f4ea');
    // Trainingsecke: Matte und Boxsack; Spinde an der Südwand
    B(3.2, 0.05, 2.7, 6.6, 0, 2.42, '#27466f'); B(2.8, 0.01, 2.3, 6.6, 0.05, 2.42, '#2f568a'); { const g = this.sack = new THREE.Group(), l = []; const c1 = new THREE.CylinderGeometry(0.18, 0.18, 1.05, 18); c1.translate(0, -1.75, 0); l.push(colored(c1, '#7d2a24')); for (const y of [-1.32, -1.75, -2.18]) { const r = new THREE.CylinderGeometry(0.184, 0.184, 0.05, 18); r.translate(0, y, 0); l.push(colored(r, '#1b1b1d')); } const k = new THREE.CylinderGeometry(0.014, 0.014, 1.25, 6); k.translate(0, -0.62, 0); l.push(colored(k, '#9aa0a6')); const m = new THREE.Mesh(merge(l), this.mat); m.castShadow = true; g.add(m); g.position.set(6.6, H, 2.55); S.add(g); fest.push([6.44, 6.76, 2.39, 2.71, 0, 3]); }
    for (let i = 0; i < 10; i++) { const x = 3.6 + i * 0.52; B(0.5, 1.9, 0.48, x, 0.06, 6.74, i % 2 ? '#7f93aa' : '#8b9fb6'); B(0.3, 0.02, 0.01, x, 1.65, 6.495, '#4d5a68'); B(0.3, 0.02, 0.01, x, 1.58, 6.495, '#4d5a68'); B(0.03, 0.12, 0.02, x + 0.17, 0.98, 6.49, '#33404d'); } fest.push([3.35, 8.55, 6.48, 7, 0, 2]);
    // Raumschießanlage: Stände, Scheiben, Kugelfang; Fenster zum Wachraum
    bild(schild('Raumschießanlage', '#b3261e', '#fff'), 1.9, 0.3, 9.98, 3.12, 5.2, -PI / 2); for (const y of [0.98, 2.68]) B(0.26, 0.05, 5.4, 10.1, y, 0.7, '#4a5560'); for (const z of [-2, 0.7, 3.4]) B(0.24, 1.7, 0.06, 10.1, 1, z, '#4a5560');
    const glas = new THREE.Mesh(new THREE.PlaneGeometry(5.4, 1.7), new THREE.MeshBasicMaterial({ color: '#9fc6e6', transparent: true, opacity: 0.13, side: THREE.DoubleSide, depthWrite: false })); glas.rotation.y = PI / 2; glas.position.set(10.1, 1.85, 0.7); S.add(glas);
    B(4.4, 0.06, 0.45, 12.4, 0.98, 2.3, '#6b4f34'); B(4.4, 0.98, 0.08, 12.4, 0, 2.3, '#4d545b'); fest.push([10.2, 14.6, 2.05, 2.55, 0, 1.05]); for (const x of [12.45]) B(0.06, 2.3, 1.1, x, 0, 2.55, '#4d545b', { hart: 1 }); for (const z of [-1, -4, -7]) B(4.4, 0.01, 0.05, 12.4, 0.002, z, '#d9b52c'); B(4.4, 2.6, 0.3, 12.4, 0.1, -8.8, '#2c2f33');
    this.scheiben = [11.35].map(x => bild(scheibe(), 0.62, 0.93, x, 1.75, -8.3, 0, false)); B(0.03, 0.9, 0.03, 11.35, 2.2, -8.32, '#8b9198'); B(0.16, 0.05, 0.1, 14.2, 1.04, 2.3, '#8a6a3a'); SP.bauen(this, { S, B, bild, tafel, neu, schrift, schild, colored, merge, mat: this.mat }); this.blitz = new THREE.Mesh(new THREE.SphereGeometry(0.07, 8, 6), new THREE.MeshBasicMaterial({ color: '#ffe9a0' })); this.blitz.visible = false; S.add(this.blitz);
    RAEUME.bauen(this, B, { Z, bild, schild, stuhl, colored, merge });
    UMKLEIDE.bauen(this, B, { Z, bild, schild, wand, H });   // samt Spiegel
    const alles = new THREE.Mesh(merge(teile), this.mat); alles.castShadow = alles.receiveShadow = true; S.add(alles, new THREE.Mesh(merge(oben), this.mat), new THREE.Mesh(merge(licht), new THREE.MeshBasicMaterial({ color: '#fff' }))); this.teile = null;
    // eigene Figur
    this.umziehen();
  },
  umziehen() {   // eigene Figur und die Ärmel am Schießstand in der gewählten Kleidung
    if (!this.raum) return; const alt = this.ich, o = { top: this.G.UNI.top, pants: this.G.UNI.pants, skin: '#f1c9a5', hair: '#4a3423', officer: true, cap: false, ...AUSRUESTER.tracht(), ...FIGUR.o() };
    this.ich = this.figur(o); if (alt) { this.ich.position.copy(alt.position); this.ich.rotation.copy(alt.rotation); this.ich.visible = alt.visible; alt.removeFromParent(); alt.traverse(m => m.geometry && m.geometry.dispose()); }
    const c = SP.haende && SP.haende.geometry.attributes.color; if (c && c.count === 96) { const f = new THREE.Color(unterarm(o, o.skin) || o.top), hd = new THREE.Color(o.skin); for (let i = 0; i < 48; i++) { const k = i < 24 ? 1 : 0.9; c.setXYZ(i, hd.r * k, hd.g * k, hd.b * k); } for (let i = 48; i < 96; i++) c.setXYZ(i, f.r, f.g, f.b); c.needsUpdate = true; }   // die letzten zwei Quader sind die Unterarme
  },
  karte() {   // Innenstadt und Umgebung, 5,6 km breit
    const W = this.G.welt(), k = 1024 / 5600; return tafel(1024, 538, (c, w, h) => { c.fillStyle = '#eef0e6'; c.fillRect(0, 0, w, h); c.lineCap = c.lineJoin = 'round';
      const zug = l => { c.beginPath(); for (let i = 1; i < l.length; i += 2) { const x = w / 2 + l[i] * k, y = h / 2 + l[i + 1] * k; i === 1 ? c.moveTo(x, y) : c.lineTo(x, y); } c.stroke(); };
      for (const [min, br, col] of [[0, 1.5, '#8d969e'], [8, 3, '#dd9230'], [12, 4.2, '#c9631f']]) { c.strokeStyle = col; c.lineWidth = br; for (const s of W.streets) for (const l of s.l) if (l[0] >= min) zug(l); }
      c.fillStyle = 'rgba(31,79,160,.92)'; c.fillRect(0, 0, 232, 44); schrift(c, 'Münster', 116, 23, 32, '#fff'); c.fillStyle = '#1f4fa0'; for (const o of this.orte) { c.beginPath(); c.arc(w / 2 + o.x * k, h / 2 + o.z * k, 8, 0, 7); c.fill(); } }, 4);
  },
  malFahndung() { neu(this.fahndung, (c, w, h) => FAHND.tafel(c, w, h, schrift, umbruch)); },
  vorFahndung() { return this.x > -5.4 && this.x < -1.4 && this.z > 4.9 && Math.abs(dreh(this.h, PI)) < 1; },   // vor der Fahndungstafel an der Südwand, Blick zu ihr
  malErfolge() { neu(this.erfolge, (c, w, h) => ERFOLGE.tafel(c, w, h, schrift)); },
  vorBoard() { return this.x > -2 && this.x < 2.4 && this.z < -4.9; },
  belegt() { return FAHND.offen || this.pcT != null || this.zu() || ERFOLGE.offen || GRUPPE.offen || FIGUR.offen; },   // irgendein Menü offen
  malTafel() { neu(this.tafel, (c, w, h) => GRUPPE.tafel(c, w, h, schrift, umbruch)); },
  kopf() { $('wrkopf').children[1].textContent = GRUPPE.nr < 0 ? 'Noch keine Dienstgruppe freigeschaltet' : `${GRUPPE.name()}: ${GRUPPE.frei().length} von ${GRUPPE.leute().length} Special Kollegen`; },
  neuBesetzen() { if (!this.an || !this.raum) return; this.redet = this.wer = null; this.besetzen(); this.kopf(); },   // andere Dienstgruppe gewählt
  vorPc() { return this.x > -7.55 && this.x < -5.75 && this.z > -1.7 && this.z < -0.1 && Math.abs(dreh(this.h, 0)) < 1.25; },   // hinter dem Stuhl des rechten Schreibtischs, Blick zum Bildschirm
  setzen() {   // hinsetzen, Kamera fährt auf den Bildschirm zu, dann öffnet sich die Lernkarte
    this.pcT = 0; this.vx = this.vz = 0; this.pcVon = [this.cam.position.clone(), this.cam.quaternion.clone()]; this.x = -6.65; this.z = -1.32; this.h = this.yaw = 0; this.pitch = 0.16; this.stuhlPc.position.set(-6.65, 0, -1.32); this.stuhlPc.rotation.y = 0;
    LERNPC.zuende = () => { this.pcT = null; this.z = -0.65; this.weit = 1; this.stuhlPc.position.set(-6.55, 0, -1.25); this.stuhlPc.rotation.y = 0.5; };
  },
  amPc(dt) {
    this.pcT = Math.min(1, this.pcT + dt / 1.1); const g = this.ich; g.position.set(-6.65, -0.4, -1.32); g.rotation.set(0, 0, 0); g.updateMatrixWorld(true); this.beine(g, 'sitz'); for (const i of [0, 1]) this.arm(g, i, g.worldToLocal(new THREE.Vector3(i ? -6.55 : -6.75, 0.81, -1.88)), dt, 9);
    if (this.pcT >= 1 && !LERNPC.offen) LERNPC.oeffnen();
  },
  vorAlbum() { return this.x > -10 && this.x < -8.1 && this.z > -6.9 && this.z < -2.7 && Math.abs(dreh(this.h, PI / 2)) < 1; },   // vor der Tafel an der Westwand der Besprechung, Blick zu ihr
  // ---------------------------------------------------------- Figuren mit Ellbogen und Knien
  figur(o) {
    o = figAus(o); const { X, G } = this, g = G.makeFigure({ ...o, roh: true }), u = g.userData, q = (w, h, d, x, y, z, c) => { const e = new THREE.BoxGeometry(w, h, d); e.translate(x, y, z); return X.colored(e, c); }, netz = (l, p) => { const m = new THREE.Mesh(X.merge(l), this.mat); m.castShadow = true; p.add(m); return m; }; u.ellb = []; u.knie = []; u.hand = [];
    u.arms.forEach((a, i) => { const s = i ? 1 : -1; a.children[0].geometry.dispose(); a.remove(a.children[0]); const l = [q(0.11, 0.3, 0.12, 0, -0.14, 0, o.top)]; if (o.officer) { l.push(q(0.116, 0.014, 0.126, 0, -0.19, 0, '#e8ecf0')); } netz(l, a);   // Wappen kommt aus makeFigure
      const f = new THREE.Group(); f.position.y = -0.29; a.add(f); netz([q(0.1, 0.25, 0.11, 0, -0.11, 0, o.top), q(0.106, 0.04, 0.116, 0, -0.225, 0, X.mixCol(o.top, '#000', 0.2)), q(0.085, 0.1, 0.085, 0, -0.285, 0, o.skin)], f); u.ellb.push(f); const h = new THREE.Object3D(); h.position.y = -0.29; f.add(h); u.hand.push(h); });
    if (SCHNITTE.includes(o.kleid)) u.arms.forEach((a, i) => { const f = u.ellb[i]; for (const p of [a, f]) for (const m of [...p.children]) if (m.isMesh && m !== u.pad) { m.geometry.dispose(); p.remove(m); } uniArm(o, i ? 1 : -1, a, X, this.mat, f); });
    u.legs.forEach((b, i) => { const s = i ? 1 : -1; b.children[0].geometry.dispose(); b.remove(b.children[0]); const l = [q(0.15, 0.46, 0.16, 0, -0.21, 0, o.pants)]; if (o.officer) { l.push(q(0.008, 0.44, 0.014, s * 0.077, -0.22, 0, '#dfe4ea')); if (i) l.push(q(0.05, 0.2, 0.085, 0.1, -0.2, 0, '#0b0c0e')); } netz(l, b);
      const k = new THREE.Group(); k.position.y = -0.43; b.add(k); netz([q(0.14, 0.44, 0.15, 0, -0.2, 0, o.pants), q(0.15, 0.08, 0.27, 0, -0.43, -0.05, o.officer ? '#0e0f12' : '#3a3a3a')], k); u.knie.push(k); });
    if (SCHNITTE.includes(o.kleid)) u.legs.forEach((b, i) => { const k = u.knie[i]; for (const p of [b, k]) for (const m of [...p.children]) if (m.isMesh) { m.geometry.dispose(); p.remove(m); } uniBein(o, i ? 1 : -1, b, X, this.mat, k); });
    mitStufe(o.platz ? 0 : 1, () => koerper(g, o));   // Größe und Statur samt Kleidung
    u.ziel = [new THREE.Vector3(-0.32, 0.92, -0.06), new THREE.Vector3(0.32, 0.92, -0.06)]; this.raum.add(g); return g;
  },
  arm(g, i, ziel, dt, v = 11) {   // Hand zum Ziel (Figurkoordinaten) führen: Zwei-Gelenk-Kette, Ellbogen zeigt nach hinten unten
    const u = g.userData, t = u.ziel[i]; t.lerp(ziel, 1 - Math.exp(-dt * v)); const a = u.arms[i], s = i ? 1 : -1, L1 = 0.29, L2 = 0.29; _a.copy(t).sub(a.position); let d = _a.length(); const e = klemm(d, 0.12, 0.575); _a.divideScalar(d || 1);
    _b.set(s * 0.35, -0.55, 0.75); _b.addScaledVector(_a, -_b.dot(_a)).normalize(); const ca = (L1 * L1 + e * e - L2 * L2) / (2 * L1 * e), sa = Math.sqrt(Math.max(0, 1 - ca * ca)); _y.copy(_a).multiplyScalar(ca).addScaledVector(_b, sa);   // Oberarm
    _c.copy(_a).multiplyScalar(e).addScaledVector(_y, -L1).divideScalar(L2); const co = klemm(_c.dot(_y), -1, 1); _z.copy(_c).addScaledVector(_y, -co).negate().normalize(); _y.negate(); _x.crossVectors(_y, _z); a.quaternion.setFromRotationMatrix(_m.makeBasis(_x, _y, _z)); u.ellb[i].rotation.set(Math.acos(co), 0, 0);
  },
  beine(g, art, ph = 0, k = 1) {
    const u = g.userData; for (const i of [0, 1]) { const b = u.legs[i], n = u.knie[i]; b.rotation.set(0, 0, 0); n.rotation.set(0, 0, 0); if (art === 'sitz') { b.rotation.x = 1.5; b.rotation.z = i ? 0.1 : -0.1; n.rotation.x = -1.45; } else if (art === 'gang') { const p = ph + i * PI; b.rotation.x = Math.sin(p) * 0.55 * k + 0.05; n.rotation.x = -(0.12 + Math.max(0, Math.cos(p)) * 0.9) * k; } else if (art === 'stand') { b.rotation.x = i ? -0.3 : 0.3; n.rotation.x = i ? -0.05 : -0.2; } }
  },
  // ---------------------------------------------------------- Kollegen und ihre Beschäftigungen
  besetzen() {
    if (this.da) for (const p of this.da) { p.g.removeFromParent(); for (const r of p.req) r.removeFromParent(); } this.da = []; this.malTafel(); SP.besetzen(); ERFOLGE.pruefe(); this.malErfolge(); this.malFahndung(); const S = this.raum, { colored, merge } = this.X;
    const ding = (p, l) => { const m = new THREE.Mesh(merge(l.map(([w, h, d, x, y, z, c]) => { const e = new THREE.BoxGeometry(w, h, d); e.translate(x, y, z); return colored(e, c); })), this.mat); m.castShadow = true; S.add(m); p.req.push(m); return m; };
    const hd = this.haendler, wer = GRUPPE.frei().filter(i => GRUPPE.platz(i) < 7).map(i => [GRUPPE.platz(i), this.X.EGGS[i], LEUTE[i].name]); if (hd) wer.push([7, { v: { g: 'm', p: 0.95, r: 1.05 }, ...hd.figur, ...(hd.v ? { v: hd.v } : {}), t: hd.spruch || '' }, hd.name]);
    wer.push([8, { ...AUSRUESTER.figur, v: AUSRUESTER.v, t: AUSRUESTER.spruch }, AUSRUESTER.name]); this.umziehen();
    this.stand.visible = !!hd; for (const [i, e, name] of wer) { const p = { i, e, name, g: this.figur(e), req: [], t: 0, hx: 0, ...ORTE[i], bekannt: false, k: 0, ph: i * 1.7 }; p.h = p.ho = p.h0; p.x0 = p.x; p.z0 = p.z; this.X.vorladen(e);
      if (i === 0) { const c = new THREE.Mesh(new THREE.CylinderGeometry(0.034, 0.026, 0.085, 14), new THREE.MeshLambertMaterial({ color: '#f6fbff' })); const w = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.12, 6), new THREE.MeshBasicMaterial({ color: '#9bd4ff' })); S.add(c, w); p.req.push(c, w); }
      if (i === 1) { ding(p, [[0.035, 0.045, 0.2, 0, 0.03, -0.07, '#15171a'], [0.032, 0.12, 0.05, 0, -0.04, 0.01, '#1d2024']]); const h = new THREE.Mesh(merge([[0.3, 0.02, 0.05, 0, 0.14, 0, '#22252a'], [0.05, 0.1, 0.09, -0.135, 0.02, 0, '#f0b323'], [0.05, 0.1, 0.09, 0.135, 0.02, 0, '#f0b323']].map(([w, a, d, x, y, z, c]) => { const q = new THREE.BoxGeometry(w, a, d); q.translate(x, y, z); return colored(q, c); })), this.mat); p.g.userData.head.add(h); }
      if (i === 2) for (let n = 0; n < 5; n++) ding(p, [[0.17, 0.07, 0.11, 0, 0, 0, '#f4f3ee'], [0.176, 0.076, 0.025, 0, 0, 0, '#c9a24a']]);
      if (i === 4) for (const a of [0, 1]) { const m = new THREE.Mesh(colored(new THREE.SphereGeometry(0.085, 12, 9), '#c0271f'), this.mat); m.position.y = -0.3; p.g.userData.ellb[a].add(m); }
      if (i === 5) ding(p, [[0.016, 0.016, 0.14, 0, 0, 0.02, '#d8262c'], [0.021, 0.021, 0.03, 0, 0, -0.06, '#222']]);
      this.da.push(p); }
    this.stuhlRon.position.set(-8.75, 0, -1.32); this.stuhlRon.rotation.y = 0; this.stuhlSim.position.set(-1.88, 0, -3.2); this.stuhlSim.rotation.y = PI / 2; this.sack.rotation.set(0, 0, 0); this.schreiben(0, 0); this.wiegen(0); this.naechst = 0;
  },
  kollege(p, dt, t) {
    const g = p.g, u = g.userData, redet = this.redet === p; p.ph += dt; let will = p.h0; const s = p.akt === 'sitz', welt = (x, y, z) => g.worldToLocal(new THREE.Vector3(x, y, z)), ruhe = i => new THREE.Vector3((i ? 1 : -1) * 0.32, 0.92, -0.07 + Math.sin(p.ph * 1.3 + i) * 0.01), Z = [ruhe(0), ruhe(1)];
    if (redet) { p.rt += dt; if ((p.rt > 2.4 && !this.X.spricht()) || (p.rt > 16 && !this.belegt()) || Math.hypot(p.x - this.x, p.z - this.z) > 5) { this.redet = null; } will = Math.atan2(-(this.x - p.x), -(this.z - p.z)); }
    const frei = !redet && Math.abs(dreh(p.h, p.ho)) < 0.3; if (frei) p.t += dt; const T = p.t;
    if (s) { p.k += ((redet || !frei ? 1 : 0) - p.k) * Math.min(1, dt * 3.5); p.x = p.x0 + Math.sin(p.h0) * 0.42 * p.k; p.z = p.z0 + Math.cos(p.h0) * 0.42 * p.k; if (redet && p.k < 0.5) will = p.h0; }   // erst mit dem Stuhl zurückrollen, dann drehen
    let gang = 0, kopf = [0, 0], y = 0, v = 11;
    if (redet) { Z[1].set(0.24 + Math.sin(p.ph * 2.3) * 0.05, 1.2 + Math.sin(p.ph * 3.1) * 0.08, -0.33); if (Math.sin(p.ph * 0.9) > 0.2) Z[0].set(-0.25, 1.12 + Math.sin(p.ph * 2.7) * 0.06, -0.3); kopf[0] = klemm(Math.atan2(1.6 - 1.63 * g.scale.y, 1.6), -0.45, 0.45) + Math.sin(p.ph * 3.4) * 0.05; }
    g.position.set(p.x, s ? -0.4 : 0, p.z); g.rotation.set(0, p.h, 0); g.updateMatrixWorld(true);
    switch (p.i) {
      case 0: {   // Malin: zapfen, umdrehen, trinken
        const c = T % 15, zapf = frei && c > 0.8 && c < 4.6; if (!redet) { if (c > 5 && c < 13.6) will = p.h0 - 2.2; if (c < 5) { Z[1].copy(welt(-4.61, 0.8, -3.3)); if (c > 0.6 && c < 4.6) Z[0].copy(welt(-4.59, 0.93, -3.23)); } else { const tr = Math.max(sanft((c - 6.4) / 0.6) * (1 - sanft((c - 8.4) / 0.6)), sanft((c - 10.2) / 0.6) * (1 - sanft((c - 12.2) / 0.6))); Z[1].set(0.2 - tr * 0.13, 1.2 + tr * 0.34, -0.3 + tr * 0.06); kopf[0] = tr * 0.3; p.kipp = tr; } } else { p.kipp = 0; Z[1].set(0.2, 1.18, -0.3); }
        p.nach = () => { const [b, w] = p.req; u.hand[1].getWorldPosition(b.position); b.position.y += 0.035; b.rotation.set((p.kipp || 0) * 0.9 * Math.cos(p.h), 0, -(p.kipp || 0) * 0.9 * Math.sin(p.h)); w.visible = zapf && c > 1.2 && c < 4.3; w.position.set(-4.61, 0.85, -3.3); if (w.visible && (p.gl = (p.gl || 0) - dt) < 0) { p.gl = 0.5; this.ton('wasser', p.x, p.z, 0.5); } this.blasen.forEach((m, j) => { m.visible = zapf; m.position.set(-4.87 + Math.sin(j * 4 + T) * 0.05, 1.05 + ((T * 0.5 + j / 3) % 1) * 0.3, -3.3 + Math.cos(j * 3) * 0.05); }); }; break; }
      case 1: {   // Richard: anlegen, fünf Schüsse, absetzen
        const c = T % 11, hoch = frei && c > 1 && c < 7.4, k = hoch ? sanft(c - 1) * (1 - sanft((c - 6.6) / 0.8)) : 0, nr = Math.floor((c - 2.4) / 0.8); if (!redet) { const r = p.rs = Math.max(0, (p.rs || 0) - dt * 6), yy = 1.12 + 0.3 * k; Z[0].set(-0.03, yy - 0.02, -0.3 - 0.16 * k); Z[1].set(0.03, yy + r * 0.04, -0.3 - 0.17 * k + r * 0.05); kopf[0] = -0.06 * k; v = 16; if (hoch && nr >= 0 && nr < 5 && nr !== p.nr) { p.nr = nr; p.rs = 1; this.schuss(p); } if (c > 8) p.nr = -1; }
        p.nach = () => { const w = p.req[0]; if (redet || p.k2 > 0.02) { w.position.set(11.05, 1.07, 2.3); w.rotation.set(0, 0.5, PI / 2); } else { u.hand[1].getWorldPosition(w.position); w.position.y += 0.05; w.position.z -= 0.05; w.position.x -= 0.02; w.rotation.set(-(1 - k) * 0.75 + (p.rs || 0) * 0.12, 0, 0); } p.k2 = redet ? 1 : frei ? 0 : 1; this.blitz.visible = (p.rs || 0) > 0.75 && !redet; if (this.blitz.visible) this.blitz.position.copy(w.position).add(_a.set(0, 0.03, -0.24)); }; if (!redet) this.stehen = 1; break; }
      case 2: {   // Julia: Päckchen einzeln wiegen und stapeln (fünf Stück, je 1 kg)
        const c = T % 27, n = Math.floor(c / 4.6), q = c - n * 4.6, von = j => [6.72, 0.785 + (4 - j) * 0.072, -5.12], nach = j => [7.62, 0.785 + j * 0.072, -5.12], w = [7.2, 0.862, -5.06]; let hand = null;
        p.pos = p.req.map((_, j) => j < n ? nach(j) : j > n || n > 4 ? von(j) : null); if (n < 5) { const m = (a, b, f) => [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f + Math.sin(PI * f) * 0.12, a[2] + (b[2] - a[2]) * f], f1 = sanft((q - 0.7) / 0.9), f2 = sanft((q - 3.1) / 0.9); p.pos[n] = f2 > 0 ? m(w, nach(n), f2) : m(von(n), w, f1); if (q < 1.8 || q > 2.6) hand = q < 4.2 ? p.pos[n] : null; }
        if (!redet) { if (hand) { Z[0].copy(welt(hand[0] + 0.1, hand[1] + 0.02, hand[2] - 0.02)); Z[1].copy(welt(hand[0] - 0.1, hand[1] + 0.02, hand[2] - 0.02)); } else { Z[0].set(-0.2, 1.02, -0.3); Z[1].set(0.2, 1.02, -0.3); } kopf[0] = -0.35; p.seit = hand ? klemm(hand[0] - 7.2, -0.42, 0.42) : 0; } p.x += ((p.seit || 0) + 7.2 - p.x) * Math.min(1, dt * 5); const kg = n > 4 ? 5 : n + (q > 1.6 ? 1 : 0); if (frei && kg !== p.kg) { p.kg = kg; this.wiegen(kg); }
        p.nach = () => { p.req.forEach((m, j) => m.position.set(...p.pos[j])); }; break; }
      case 3: case 6: {   // Ron (Anzeige) und der Kollege mit der Bachelorarbeit: tippen, kurz nachdenken
        const c = T % (p.i === 3 ? 9 : 11), tippt = frei && c < (p.i === 3 ? 7 : 5.5), rl = p.i === 3; if (!redet) { const j = Math.sin(p.ph * 17) * 0.012, j2 = Math.sin(p.ph * 21 + 1) * 0.012; if (rl) { Z[0].copy(welt(-8.85, 0.81 + j, -1.88)); Z[1].copy(welt(-8.65, 0.81 + j2, -1.88)); } else { Z[0].copy(welt(-2.42, 0.81 + j, -3.12)); Z[1].copy(welt(-2.42, 0.81 + j2, -3.27)); } if (!tippt) { if (rl) { Z[1].copy(welt(-8.41, 0.8, -1.94)); } else { Z[1].set(0.13 + Math.sin(p.ph * 9) * 0.02, 1.78, -0.02); kopf[1] = 0.12; } } else if ((p.tk = (p.tk || 0) - dt) < 0) { p.tk = 0.09 + Math.random() * 0.12; this.ton('taste', p.x, p.z, 0.3); p.zei = (p.zei || 0) + 1; if (p.zei % 3 === 0) this.schreiben(p.i, p.zei); } kopf[0] = -0.16; }
        p.nach = () => { const q = rl ? this.stuhlRon : this.stuhlSim; q.position.set(p.x, 0, p.z); q.rotation.y = p.h; }; break; }
      case 4: {   // Maik: Kombinationen am Boxsack
        const c = T % 7, z = frei && c < 5; p.sw = p.sw || [0, 0]; if (!redet) { Z[0].set(-0.13, 1.45, -0.27); Z[1].set(0.13, 1.42, -0.24); y = Math.abs(Math.sin(p.ph * 5)) * 0.02; v = 26; if (z) { const n = Math.floor(c / 0.42), f = c / 0.42 - n, a = [0, 1, 0, 0, 1, 1][n % 6]; if (n % 4 !== 3 && f < 0.5) { Z[a].copy(welt(6.6 + (a ? 0.05 : -0.05), 1.42, 2.7)); if (f > 0.3 && p.nr !== n) { p.nr = n; p.sw[1] -= 0.55; this.ton('schlag', p.x, p.z, 0.8); } } } } p.sw[1] += (-p.sw[0] * 14 - p.sw[1] * 1.6) * dt; p.sw[0] += p.sw[1] * dt; this.sack.rotation.x = -p.sw[0] * 0.5; break; }
      case 5: {   // Ceyda: Einsatzorte auf der Stadtkarte markieren
        const n = Math.floor(T / 5.5) % this.nadeln.length, [nx, ny] = this.nadeln[n], c = T % 5.5, zx = nx - 0.17; if (!redet && Math.abs(p.x - zx) > 0.03) { const r = Math.sign(zx - p.x); p.x += r * Math.min(Math.abs(zx - p.x), dt * 0.7); will = r > 0 ? -PI / 2 : PI / 2; gang = 1; p.ho = p.h; } else { p.ho = p.h0; if (!redet && frei) { if (c > 1.2 && c < 4.6) { Z[1].copy(welt(nx + Math.sin(p.ph * 6) * 0.03, ny - 0.02 + Math.cos(p.ph * 6) * 0.03, -6.8)); kopf[0] = (ny - 1.32) * 0.8; } else Z[1].set(0.2, 1.15, -0.28); } }
        p.nach = () => { const q = p.req[0]; u.hand[1].getWorldPosition(q.position); q.rotation.set(0, p.h, 0); }; break; }
      case 8: {   // Ausrüster: streicht die gefalteten Polos glatt
        if (!redet) { const q = Math.sin(p.ph * 1.6); Z[0].copy(welt(8.97 + q * 0.07, 1.29, 12.33)); Z[1].copy(welt(9.15 + q * 0.07, 1.29, 12.33)); kopf[0] = -0.3; } break; }
      case 7: {   // Autohändler: poliert das Modellauto auf dem Tresen
        if (!redet) { Z[1].copy(welt(-7.45 + Math.cos(p.ph * 4) * 0.03, 1.2, 5.55 + Math.sin(p.ph * 4) * 0.06)); Z[0].copy(welt(-7.5, 1.12, 5.35)); kopf[0] = -0.25; } break; }
    }
    if (p.i !== 5) p.ho = will; if (redet) p.ho = p.h0;
    const dh = dreh(p.h, will); p.h += klemm(dh, -dt * 5, dt * 5); const dreht = Math.abs(dh) > 0.2 && !s; if (dreht) { gang = 0.5; }
    g.position.set(p.x, (s ? -0.4 : 0) + y, p.z); g.rotation.set(0, p.h, 0); this.beine(g, s ? 'sitz' : gang ? 'gang' : p.i === 1 || p.i === 4 ? 'stand' : '', p.ph * 8, gang || 1);
    u.head.rotation.x += (kopf[0] - u.head.rotation.x) * Math.min(1, dt * 8); u.head.rotation.z += (kopf[1] - u.head.rotation.z) * Math.min(1, dt * 8); for (const i of [0, 1]) this.arm(g, i, Z[i], dt, v); g.updateMatrixWorld(true); if (p.nach) p.nach();
  },
  schuss(p) { if (SP.duell) return; this.ton('schuss', p.x, p.z, SP.an ? 0.3 : 1); const s = this.scheiben[0].material.map, c = s.image.getContext('2d'), a = Math.random() * 7, r = Math.random() * 34; if ((s.n = (s.n || 0) + 1) > 30) { s.n = 0; malScheibe(c, 128, 192); } c.fillStyle = '#fff'; c.beginPath(); c.arc(64 + Math.cos(a) * r, 84 + Math.sin(a) * r, 2.6, 0, 7); c.fill(); s.needsUpdate = true; },
  wiegen(kg) { neu(this.waage, (c, w, h) => { c.fillStyle = '#0d1a12'; c.fillRect(0, 0, w, h); schrift(c, `${kg},00 kg`, w / 2, h / 2 + 2, 32, '#6dff8f'); }); },
  schreiben(wer, n) {
    const zeilen = (c, x, y, w, zahl, max, col) => { c.fillStyle = col; for (let i = 0; i < Math.min(zahl, max); i++) { const l = i === zahl - 1 ? (n / 3 % 12) / 12 : 0.72 + (i * 37 % 26) / 100; c.fillRect(x, y + i * 11, w * l, 4); } };
    if (wer !== 6) neu(this.pc, (c, w, h) => { const z = 1 + Math.floor(n / 36) % 8; c.fillStyle = '#e9edf2'; c.fillRect(0, 0, w, h); c.fillStyle = '#1f4fa0'; c.fillRect(0, 0, w, 26); schrift(c, 'Strafanzeige', 10, 14, 18, '#fff', 'left'); c.fillStyle = '#fff'; c.fillRect(10, 34, w - 20, h - 42); schrift(c, 'Sachverhalt', 18, 46, 13, '#1f4fa0', 'left'); zeilen(c, 18, 58, w - 40, z, 8, '#5b6470'); });
    if (wer !== 3) neu(this.lap, (c, w, h) => { const z = 1 + Math.floor(n / 36) % 7; c.fillStyle = '#cfd6de'; c.fillRect(0, 0, w, h); c.fillStyle = '#fff'; c.fillRect(34, 8, w - 68, h - 8); schrift(c, (LEUTE[GRUPPE.leute()[6]] || {}).laptop || 'Einsatzbericht', w / 2, 34, 23, '#111'); schrift(c, 'Seite 3 von 60', w / 2, 56, 13, '#667'); zeilen(c, 50, 74, w - 100, z, 8, '#7b828c'); });
  },
  zu() { return !!(this.haendler && this.haendler.offen) || AUSRUESTER.offen; },   // Menü des Autohändlers offen
  ansprechen() {
    if (!this.an || this.wechsel || this.belegt() || SP.an) return; if (SP.zone(this.x, this.z)) { SP.oeffnen(); return; } if (this.vorAlbum()) { GRUPPE.oeffnen(); return; } if (!this.wer && this.vorFahndung()) { FAHND.oeffnen(); return; } if (this.vorPc()) { this.setzen(); return; } if (!this.wer && this.vorBoard()) { ERFOLGE.oeffnen(); return; } const p = this.wer; if (p === SPIEGEL) { FIGUR.oeffnen(); return; } if (!p || (this.redet === p && performance.now() < this.bis)) return; if (this.redet && performance.now() < this.bis) return;
    this.redet = p; p.rt = 0; p.bekannt = true; this.bis = performance.now() + 2500 + p.e.t.length * 85; $('wrname').firstChild.textContent = p.name; if (p.e.t) this.X.sag(p.e, p.name); if (p.i === 7) this.haendler.oeffnen(); if (p.i === 8) AUSRUESTER.oeffnen();
  },
  // ---------------------------------------------------------- Laufen, Kamera, Bild
  frei(x, y, z) { const innen = (x > -9.85 && x < 9.85 && z > -6.85 && z < 6.85) || (x > 10.3 && x < 14.45 && z > -8.8 && z < 6.85) || (x > 9.8 && x < 10.35 && z > 4.35 && z < 6.05 && y < 2.85) || UMKLEIDE.innen(x, y, z); if (!innen || y > H - 0.15 || y < 0.15) return false; for (const f of this.fest) if (x > f[0] - 0.14 && x < f[1] + 0.14 && z > f[2] - 0.14 && z < f[3] + 0.14 && y > f[4] - 0.1 && y < f[5] + 0.1) return false; return true; },
  schieben(r = 0.28) {
    for (let n = 0; n < 2; n++) { for (const f of this.fest) { if (f[4] > 1.7) continue; const px = klemm(this.x, f[0], f[1]), pz = klemm(this.z, f[2], f[3]), dx = this.x - px, dz = this.z - pz, d = Math.hypot(dx, dz); if (d >= r) continue; if (d > 1e-5) { this.x = px + dx / d * r; this.z = pz + dz / d * r; } else { const w = [this.x - f[0], f[1] - this.x, this.z - f[2], f[3] - this.z], k = w.indexOf(Math.min(...w)); if (k === 0) this.x = f[0] - r; else if (k === 1) this.x = f[1] + r; else if (k === 2) this.z = f[2] - r; else this.z = f[3] + r; } }
      for (const p of this.da) { const dx = this.x - p.x, dz = this.z - p.z, d = Math.hypot(dx, dz), R = 0.55; if (d < R && d > 1e-5) { this.x = p.x + dx / d * R; this.z = p.z + dz / d * R; } } }
  },
  ausweichen(dt, ho, q, max) {   // Zusatzneigung (hoch) und Schulter (seite: 1 rechts, -1 links), mit denen die Kamera genug Abstand zur Figur behält
    const reicht = (h, s) => { const p = this.pitch + h, cp = Math.cos(p), sp = Math.sin(p), sy = Math.sin(this.yaw), cy = Math.cos(this.yaw); let d = 0.1; for (; d <= soll; d += 0.1) { const r = Math.min(1, d / 1.4) * q * s; if (!this.frei(this.x + sy * cp * d + cy * r, ho + sp * d, this.z + cy * cp * d - sy * r)) break; } return d - 0.1; }, soll = Math.min(max, 1.4);
    let best = -1, zh = 0, zs = 1; const s0 = this.zs ?? 1;
    suche: for (let h = 0; ; h += 0.15) { const n = Math.min(h, Math.max(0, 1.42 - this.pitch)); for (const s of [s0, 0, -s0 || 1]) { const d = reicht(n, s) - n * 0.02; if (d > best + 0.05) { best = d; zh = n; zs = s; } if (d >= soll - 0.15 - n * 0.02) break suche; } if (n < h) break; }
    this.zs = zs; const k = dt > 0.0011 ? 1 - Math.exp(-dt * 7) : dt > 0 ? 1 : 0; this.hoch = (this.hoch || 0) + (zh - (this.hoch || 0)) * k; this.seite = (this.seite ?? 1) + (zs - (this.seite ?? 1)) * k;
  },
  bild(dt, t, halt) {
    if (LERNPC.offen) return;   // die Lernkarte deckt alles zu
    const { G } = this, k = G.keys, touch = this.X.touch(); let ix = (k.KeyD || k.ArrowRight ? 1 : 0) - (k.KeyA || k.ArrowLeft ? 1 : 0), iz = (k.KeyW || k.ArrowUp ? 1 : 0) - (k.KeyS || k.ArrowDown ? 1 : 0); if (this.stick) { ix = this.stick.dx; iz = -this.stick.dy; } if (this.wechsel || halt || this.belegt() || SP.an) ix = iz = 0;
    const l = Math.hypot(ix, iz), tempo = (k.ShiftLeft || k.ShiftRight ? 4.6 : this.stick ? 1.2 + 2.6 * Math.min(1, l) : 2.9), f = l > 0.05 ? tempo / Math.max(1, l) / (this.stick ? Math.min(1, l) || 1 : 1) * (this.stick ? Math.min(1, l) : 1) : 0;
    if (dt > 0) {
      const sy = Math.sin(this.yaw), cy = Math.cos(this.yaw), wx = (cy * ix - sy * iz) * f, wz = (-sy * ix - cy * iz) * f, q = 1 - Math.exp(-dt * 12); this.vx += (wx - this.vx) * q; this.vz += (wz - this.vz) * q; const ax = this.x, az = this.z; this.x += this.vx * dt; this.z += this.vz * dt; this.schieben();
      const v = Math.hypot(this.x - ax, this.z - az) / dt, geht = v > 0.25; if (l > 0.05) this.h += klemm(dreh(this.h, Math.atan2(-wx, -wz)), -dt * 10, dt * 10); if (!this.zieh && iz >= 0 && Math.abs(ix) > 0.05) this.yaw -= ix * dt * 1.25;   // seitlich gehen schwenkt die Kamera mit
      const g0 = this.gang; this.gang += dt * (geht ? 3.2 + v * 1.9 : 0); if (geht && Math.floor(g0 / PI) !== Math.floor(this.gang / PI)) this.ton('schritt', this.x, this.z, 0.35);
      const g = this.ich, u = g.userData; g.position.set(this.x, geht ? Math.abs(Math.cos(this.gang)) * 0.025 : 0, this.z); g.rotation.set(0, this.h, 0); this.beine(g, geht ? 'gang' : '', this.gang); for (const i of [0, 1]) { const s = geht ? Math.sin(this.gang + (i ? 0 : PI)) : 0; this.arm(g, i, _x.clone().set((i ? 1 : -1) * (u.handX || 0.31), 0.93 + Math.abs(s) * 0.05, -0.08 + s * 0.2), dt, 14); }
      if (this.pcT != null) this.amPc(dt); for (const p of this.da) this.kollege(p, dt, t); const s = 1 + 0.06 * Math.sin(t / 220); this.kreis.scale.set(s, s, 1);
      const da = Math.hypot(this.x - AUS[0], this.z - AUS[1]); if (da > 1.3) this.tuer = true; if (this.tuer && da < 0.72 && !this.wechsel) this.raus();
    }
    // nächste ansprechbare Person: nah und nicht durch die Wand
    let w = null, wd = 2.3; for (const p of this.da) { const d = Math.hypot(p.x - this.x, p.z - this.z), dh = Math.abs(dreh(this.h, Math.atan2(-(p.x - this.x), -(p.z - this.z)))); if (zone(p.x, p.z) !== zone(this.x, this.z)) continue; const e = d + (dh > 1.6 ? 0.5 : 0); if (e < wd) { wd = e; w = p; } } this.wer = SP.zone(this.x, this.z) ? null : SPIEGEL.vor(this) ? SPIEGEL : w;
    // Kamera hinter der Figur, vor Wänden und Möbeln näher heran; C = eigene Augen
    const c = this.cam, a = innerWidth / innerHeight; if (c.aspect !== a) { c.aspect = a; c.updateProjectionMatrix(); } const pi = this.pitch + (this.augen || SP.an ? 0 : this.hoch || 0), cp = Math.cos(pi), sp = Math.sin(pi), bx = Math.sin(this.yaw) * cp, bz = Math.cos(this.yaw) * cp, ho = 1.55 * klemm(FIGUR.f.cm / 176, 0.92, 1.1);
    if (SP.an) { SP.bild(dt, c); this.ich.visible = false; }
    else if (this.augen) { c.position.set(this.x, FIGUR.auge, this.z); c.lookAt(this.x - bx, FIGUR.auge - sp, this.z - bz); this.ich.visible = false; }
    else { this.nah = (this.nah || 0) + ((this.redet || this.belegt() ? 1 : 0) - (this.nah || 0)) * Math.min(1, dt * 4); const q = 0.55 + this.nah * 0.5, max = 2.9 - this.nah * 0.9, rx = Math.cos(this.yaw) * q * (this.seite ?? 1), rz = -Math.sin(this.yaw) * q * (this.seite ?? 1), ort = d => { const s = Math.min(1, d / 1.4); return [this.x + bx * d + rx * s, ho + sp * d, this.z + bz * d + rz * s]; };   // etwas über die rechte Schulter, damit die eigene Figur nichts verdeckt
      this.ausweichen(dt, ho, q, max); let d = 0; for (; d < max; d += 0.1) if (!this.frei(...ort(d))) break; d = Math.max(0, d - 0.1); this.weit = d < this.weit ? d : this.weit + (d - this.weit) * Math.min(1, dt * 4); const o = ort(this.weit); c.position.set(...o); const v = pi - (this.hoch || 0) * 0.35; c.lookAt(o[0] - Math.sin(this.yaw) * Math.cos(v), o[1] - Math.sin(v), o[2] - Math.cos(this.yaw) * Math.cos(v)); this.ich.visible = this.weit > 0.5; }
    if (this.pcT != null) { const q = sanft(this.pcT), [p, r] = this.pcVon; c.position.set(-6.65, 1.16, -1.62); c.lookAt(-6.65, 1.05, -2.295); c.position.lerpVectors(p, _a.copy(c.position), q); c.quaternion.slerpQuaternions(r, c.quaternion.clone(), q); this.ich.visible = this.pcT < 0.5; }
    this.licht.castShadow = G.sun.castShadow; c.updateMatrixWorld(); if (!FIGUR.offen) { if (!SP.an) SPIEGEL.zeichnen(this, G.renderer, c); G.renderer.render(this.raum, c); } this.anzeige(touch);
  },
  anzeige(touch) {
    const n = $('wrname'), b = $('wrf'), p = this.redet, w = this.wer; if (p) { _a.set(p.x, (p.akt === 'sitz' ? 1.42 : 1.95 * p.g.scale.y + (p.g.scale.y > 1.2 ? -0.25 : 0.06)), p.z).project(this.cam); n.style.display = _a.z < 1 ? 'block' : 'none'; n.style.left = klemm((_a.x + 1) / 2 * innerWidth, 70, innerWidth - 70) + 'px'; n.style.top = klemm((1 - _a.y) / 2 * innerHeight, 70, innerHeight * 0.7) + 'px'; } else n.style.display = 'none';
    const sp = SP.zone(this.x, this.z), al = this.vorAlbum(), fa = !w && this.vorFahndung(), pc = !al && this.vorPc(), bo = !w && this.vorBoard(), zeig = (w || sp || bo || fa || al || pc) && (!p || sp) && !this.belegt() && !this.wechsel && !SP.an, s = zeig ? (sp ? 'Schießen' : fa ? 'Fahndungen ansehen' : al ? 'Album' : pc ? 'An den PC setzen' : bo ? 'Errungenschaften' : w.text ? w.text : w.bekannt ? `${w.name} ansprechen` : 'Ansprechen') : ''; if (b.dataset.s !== s + touch) { b.dataset.s = s + touch; b.style.display = zeig ? '' : 'none'; b.innerHTML = touch ? '' : '<kbd>F</kbd> '; b.append(s); }
  },
  // ---------------------------------------------------------- Bedienung
  blick(augen) { this.augen = !!augen; try { localStorage.setItem('sm_camw', augen ? 1 : 0); } catch (e) { } },   // Kamera: eigene Augen oder hinter der Figur
  taste(e) { if (SP.an) { SP.taste(e); return; } if (e.repeat || this.belegt()) return; if (e.code === 'KeyF' || e.code === 'Enter') this.ansprechen(); else if (e.code === 'KeyC') this.blick(!this.augen); },
  eingabe() {
    const d = this.ui; $('wrf').addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); this.G.ton(); this.ansprechen(); }); $('wrraus').addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); this.raus(); });
    $('wrcam').addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); if (!this.belegt()) this.blick(!this.augen); });
    for (const id of ['wrf', 'wrraus', 'wrcam']) $(id).tabIndex = -1;
    d.addEventListener('contextmenu', e => e.preventDefault());
    d.addEventListener('pointerdown', e => { if (e.pointerType === 'mouse' && e.button !== 0) return; e.preventDefault(); if (document.activeElement && document.activeElement.blur) document.activeElement.blur(); this.G.ton();
      if (e.pointerType !== 'mouse' && e.clientX < innerWidth * 0.45 && !this.stick) { this.stick = { id: e.pointerId, x: e.clientX, y: e.clientY, dx: 0, dy: 0 }; const j = $('wrj'); j.style.display = 'block'; j.style.left = e.clientX + 'px'; j.style.top = e.clientY + 'px'; j.firstChild.style.transform = ''; }
      else if (!this.zieh) this.zieh = { id: e.pointerId, x: e.clientX, y: e.clientY }; else return; try { d.setPointerCapture(e.pointerId); } catch (x) { } });
    d.addEventListener('pointermove', e => { const s = this.stick, z = this.zieh;
      if (s && s.id === e.pointerId) { let x = (e.clientX - s.x) / 48, y = (e.clientY - s.y) / 48; const l = Math.hypot(x, y); if (l > 1) { x /= l; y /= l; } s.dx = x; s.dy = y; $('wrj').firstChild.style.transform = `translate(${x * 48}px,${y * 48}px)`; }
      else if (z && z.id === e.pointerId) { this.yaw -= this.um * (e.clientX - z.x) * 0.006; this.pitch = klemm(this.pitch + this.um * (e.clientY - z.y) * 0.004, -0.5, 1.0); z.x = e.clientX; z.y = e.clientY; } });
    for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) d.addEventListener(n, e => { if (this.stick && this.stick.id === e.pointerId) { this.stick = null; $('wrj').style.display = 'none'; } if (this.zieh && this.zieh.id === e.pointerId) this.zieh = null; });
  },
  // ---------------------------------------------------------- Geräusche (erzeugt, keine Aufnahmen)
  ton(art, x, z, laut) {
    const a = this.X.ton(); if (!a || a.state !== 'running') return; const d = Math.hypot(x - this.x, z - this.z), hier = this.x > 10.1, wand = art === 'schuss' ? !hier : hier !== (x > 10.1), t = a.currentTime + 0.01; let l = laut / (1 + d * d / 9) * (this.X.spricht() ? 0.35 : 1) * (wand ? 0.35 : zone(x, z) !== zone(this.x, this.z) ? 0.6 : 1); if (art === 'schuss') l = laut * (hier ? 0.5 : 0.16) * (this.X.spricht() ? 0.5 : 1); if (l < 0.01) return;
    if (!this.rausch) { const n = a.sampleRate, b = this.rausch = a.createBuffer(1, n, n), q = b.getChannelData(0); for (let i = 0; i < n; i++) q[i] = Math.random() * 2 - 1; }
    const r = (typ, f, dauer, pegel, Q = 0.8) => { const s = a.createBufferSource(), b = a.createBiquadFilter(), g = a.createGain(); s.buffer = this.rausch; b.type = typ; b.frequency.value = f; b.Q.value = Q; g.gain.setValueAtTime(pegel * l, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dauer); s.connect(b).connect(g).connect(a.destination); s.start(t, Math.random() * 0.8); s.stop(t + dauer + 0.02); };
    const o = (f0, f1, dauer, pegel) => { const s = a.createOscillator(), g = a.createGain(); s.frequency.setValueAtTime(f0, t); s.frequency.exponentialRampToValueAtTime(f1, t + dauer); g.gain.setValueAtTime(pegel * l, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dauer); s.connect(g).connect(a.destination); s.start(t); s.stop(t + dauer + 0.02); };
    if (art === 'schuss') { r('lowpass', wand ? 380 : 2400, 0.28, 0.9); o(150, 45, 0.2, 0.7); } else if (art === 'schlag') { r('lowpass', 420, 0.12, 0.8); o(120, 55, 0.13, 0.7); } else if (art === 'taste') r('bandpass', 2600 + Math.random() * 1400, 0.03, 0.5, 2); else if (art === 'schritt') { r('lowpass', 700, 0.07, 0.4); } else if (art === 'wasser') { o(260 + Math.random() * 120, 620, 0.13, 0.35); r('highpass', 3000, 0.4, 0.05); }
    else if (art === 'metall') { o(1900, 1750, 0.35, 0.35); o(3150, 3000, 0.2, 0.2); } else if (art === 'piep') o(880, 880, 0.3, 0.4);
  }
};
// Plätze: Malin, Richard, Julia, Ron, Maik, Ceyda und der Kollege am Laptop (Reihenfolge wie LEUTE), zuletzt der Autohändler hinter dem Tresen
const ORTE = [{ x: -4.14, z: -3.17, h0: PI / 2 }, { x: 11.35, z: 3.0, h0: 0 }, { x: 7.2, z: -5.62, h0: PI }, { x: -8.75, z: -1.32, h0: 0, akt: 'sitz' }, { x: 6.6, z: 3.2, h0: 0 }, { x: -7.3, z: -6.36, h0: 0 }, { x: -1.88, z: -3.2, h0: PI / 2, akt: 'sitz' }, { x: -7.9, z: 5.45, h0: -PI / 2 }, { x: 8.85, z: 12.85, h0: 0 }];   // Platz 8: Ausrüster hinter dem Tresen in der Umkleide
function tafel(w, h, f, fein = 1) { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4 * fein; return t; }
function neu(m, f) { const t = m.material.map, c = t.image; f(c.getContext('2d'), c.width, c.height); t.needsUpdate = true; }
function schrift(c, s, x, y, px, col, al = 'center') { c.font = `700 ${px}px "Barlow Condensed", Arial, sans-serif`; c.textAlign = al; c.textBaseline = 'middle'; c.fillStyle = col; c.fillText(s, x, y); }
function umbruch(c, s, x, y, br, px, col) { c.font = `600 ${px}px "Barlow Condensed", Arial, sans-serif`; let z = '', n = 0; for (const w of s.split(' ')) { const q = z ? z + ' ' + w : w; if (z && c.measureText(q).width > br) { schrift(c, z, x, y + n++ * px * 1.1, px, col); z = w; } else z = q; } schrift(c, z, x, y + n * px * 1.1, px, col); }
function schild(s, bg, col) { return tafel(512, 512 * (s === 'Raumschießanlage' ? 0.158 : 0.246), (c, w, h) => { c.fillStyle = bg; c.fillRect(0, 0, w, h); schrift(c, s, w / 2, h / 2 + 3, h * 0.72, col); }); }
function malScheibe(c, w, h) { c.fillStyle = '#efe7d2'; c.fillRect(0, 0, w, h); c.fillStyle = '#23262b'; c.beginPath(); c.arc(w / 2, 38, 19, 0, 7); c.fill(); c.beginPath(); c.moveTo(18, h); c.lineTo(20, 84); c.quadraticCurveTo(24, 60, w / 2, 58); c.quadraticCurveTo(w - 24, 60, w - 20, 84); c.lineTo(w - 18, h); c.fill(); c.strokeStyle = '#cfd4da'; c.lineWidth = 1.5; for (const r of [12, 26, 40]) { c.beginPath(); c.arc(w / 2, 100, r, 0, 7); c.stroke(); } }
function scheibe() { return tafel(128, 192, malScheibe); }
const CSS = `#wrui{position:fixed;inset:0;z-index:1;display:none;touch-action:none;user-select:none;-webkit-user-select:none;cursor:grab}body.wr #wrui{display:block}
body.wr .hud:not(#toast):not(#sub):not(#fade),body.wr #topr,body.wr #tlrow,body.wr #ta button:not(#tM),body.wr #tc>*:not(#ta){visibility:hidden!important;pointer-events:none!important}body.wr #topc{display:none}
body.wr #fade,body.wr #toast,body.wr #sub{z-index:2}body.wr.touch #topl{z-index:3}body.wr.touch #topl #ta{position:absolute;top:0;left:0}
#wrkopf{position:absolute;top:calc(14px + env(safe-area-inset-top));left:50%;transform:translateX(-50%);background:var(--panel);border-radius:6px;padding:7px 18px;text-align:center;font:600 16px/1.25 "Barlow Condensed",sans-serif;color:#c6d2e6;white-space:nowrap}#wrkopf b{display:block;font-size:22px;color:#fff}
#wrname{position:absolute;display:none;transform:translate(-50%,-100%);pointer-events:none;background:var(--acc);color:#111;border-radius:6px;padding:3px 16px;font:700 30px/1.15 "Barlow Condensed",sans-serif;box-shadow:0 3px 12px rgba(0,0,0,.45)}
#wrf{position:absolute;left:50%;bottom:15%;transform:translateX(-50%);background:var(--panel);border:2px solid var(--acc);padding:4px 18px;font-size:22px;white-space:nowrap}#wrf kbd,#wrk kbd{font:600 .85em "Barlow Condensed",sans-serif;background:#26334a;border-radius:3px;padding:1px 6px;color:#fff}
#wrraus{position:absolute;top:calc(14px + env(safe-area-inset-top));right:calc(16px + env(safe-area-inset-right));padding:0 16px;background:var(--panel)}
#wrcam{position:absolute;top:calc(66px + env(safe-area-inset-top));right:calc(16px + env(safe-area-inset-right));display:flex;align-items:center;gap:8px;padding:0 12px;min-height:44px;background:var(--panel)}#wrcam kbd{font:600 14px "Barlow Condensed",sans-serif;background:#26334a;border-radius:3px;padding:1px 6px;color:#fff}body.touch #wrcam{top:calc(58px + env(safe-area-inset-top));right:calc(6px + env(safe-area-inset-right))}body.touch #wrcam kbd{display:none}
#wrk{position:absolute;left:16px;bottom:16px;background:var(--panel);padding:8px 12px;border-radius:6px;font-size:13px;color:#c6d2e6}
#wrj{position:absolute;display:none;width:120px;height:120px;margin:-60px 0 0 -60px;border-radius:50%;border:2px solid rgba(255,255,255,.4);background:rgba(10,18,32,.3);pointer-events:none}#wrj i{position:absolute;left:34px;top:34px;width:52px;height:52px;border-radius:50%;background:rgba(255,255,255,.55)}
body.touch #wrk{display:none}body.touch #wrkopf{padding:3px 14px;font-size:14px;top:calc(6px + env(safe-area-inset-top))}body.touch #wrkopf b{font-size:17px}body.touch #wrraus{top:calc(6px + env(safe-area-inset-top));right:calc(6px + env(safe-area-inset-right))}
body.touch #wrf{left:auto;right:calc(18px + env(safe-area-inset-right));bottom:calc(22px + env(safe-area-inset-bottom));transform:none;min-height:64px;border-radius:16px;background:rgba(31,79,160,.92)}body.touch #wrname{font-size:24px}`;
