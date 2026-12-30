// Mehrspielermodus (Nutzer 24.12.2026): bis zu 8 Streifenwagen je Raum, alle bekommen denselben Einsatz, die Zeit läuft bis zur Ankunft.
// Diese Datei enthält Verbindung, Lobby, Anzeige, die anderen Streifenwagen und den gemeinsamen Verkehr. game.js ruft nur wenige Stellen
// auf (Objekt MP) und reicht über MP.init(G) herein, was hier gebraucht wird. Raum-Server: server/worker.js.
import * as THREE from 'three';
import { START } from './startbild.js';

const SERVER = window.SM_MP_URL || 'wss://mehrspieler-test.blaulicht-taxi.workers.dev';
export const FARBEN = [['Rot', '#ff5252'], ['Blau', '#4d9dff'], ['Gelb', '#ffd23f'], ['Grün', '#45d67b'], ['Orange', '#ff9433'], ['Violett', '#b98aff'], ['Türkis', '#2fd9d9'], ['Pink', '#ff7ac8']];
const ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
const $ = id => document.getElementById(id);
const el = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt !== undefined) e.textContent = txt; return e; };
const zeit = ms => { const s = Math.max(0, Math.floor(ms / 1000)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };
const lies = (k, d) => { try { return localStorage.getItem(k) ?? d; } catch (e) { return d; } };
const merke = (k, v) => { try { localStorage.setItem(k, v); } catch (e) { } };
export const ruf = id => `Peter 11/3${id}`;   // wer den Raum öffnet, ist 11/31, dann der Reihe nach bis 11/38

export const MODI = [['rennen', 'Klassisches Rennen', 'Alle fahren zur selben Adresse, der Schnellste gewinnt.']];   // weitere Modi: hier und in server/worker.js ergänzen
let G = null, ws = null, ich = 0, raum = null, code = '', offen = false, versuche = 0, wiederT = 0, gewollt = false, seed = 0;
const bilder = new Map();
const spieler = id => raum && raum.spieler.find(p => p.id === id);
const selbst = () => spieler(ich);

// ------------------------------------------------------------ Gemeinsame Uhr (Serverzeit), Versatz aus den schnellsten Antworten
const UHR = { d: 0, best: 1e9, da: false, soll: 0 };
function uhr() { return performance.now() + UHR.d; }
function zeitAntwort(m) {
  const jetzt = performance.now(), rtt = jetzt - m.c; if (rtt > 4000) return;
  if (rtt <= UHR.best + 15) { UHR.best = Math.min(UHR.best, rtt); UHR.soll = m.s + rtt / 2 - jetzt; if (!UHR.da) { UHR.da = true; UHR.d = UHR.soll; } }
  UHR.best += 0.5;   // alte Bestwerte verfallen langsam (Uhren laufen auseinander)
}

// ------------------------------------------------------------ Verbindung
function sende(o) { if (ws && ws.readyState === 1) ws.send(typeof o === 'string' ? o : JSON.stringify(o)); }
function sid() { let s = null; try { s = sessionStorage.getItem('sm_mpsid'); if (!s) { s = [...crypto.getRandomValues(new Uint8Array(16))].map(b => b.toString(16).padStart(2, '0')).join(''); sessionStorage.setItem('sm_mpsid', s); } } catch (e) { s = s || 'x' + Math.random().toString(36).slice(2) + Math.random().toString(36).slice(2); } return s; }
const GRUND = { 4001: '', 4002: 'Der Raum wurde geschlossen.', 4004: 'Diesen Raum gibt es nicht. Stimmt der Code?', 4008: 'Zu viele Nachrichten, Verbindung getrennt.', 4009: 'Der Raum ist voll (8 Spieler).', 4010: 'Der Raum ist in einem anderen Fenster geöffnet.' };
function verbinde(c, neu, n = 0) {
  code = c; gewollt = true; clearTimeout(wiederT); melde('Verbinde …');
  const w = new WebSocket(`${SERVER}/raum/${c}`); ws = w; let begruesst = false;
  const frist = setTimeout(() => { if (!begruesst) w.close(); }, 9000);
  w.onopen = () => {
    gehoert = performance.now();
    w.send(JSON.stringify({ t: 'zeit', c: performance.now() }));
    w.send(JSON.stringify({ t: 'hallo', sid: sid(), name: lies('sm_name', ''), farbe: +lies('sm_farbe', -1), neu: !!neu, ver: (window.SM_VER || '') + '~' + G.wagenNr() + '~' + G.trachtCode() }));
  };
  w.onmessage = e => { if (w !== ws) return; gehoert = performance.now(); if (typeof e.data === 'string') { if (e.data[0] === 'p') position(e.data); else { const m = JSON.parse(e.data); if (m.t === 'willkommen') { begruesst = true; versuche = 0; clearTimeout(frist); } nachricht(m); } } };
  w.onclose = e => {
    clearTimeout(frist); if (w !== ws) return; ws = null; if (!gewollt) return;
    if (e.code === 4001 && neu && n < 5) return verbinde(neuerCode(), true, n + 1);
    if (GRUND[e.code] !== undefined && e.code >= 4000) { if (raum) verlassen(GRUND[e.code]); else { gewollt = false; melde(GRUND[e.code], true); } return; }
    if (!raum) { gewollt = false; melde('Der Mehrspieler-Server ist gerade nicht erreichbar. Bitte später nochmal versuchen.', true); return; }
    if (++versuche > 8) return verlassen('Verbindung verloren.');
    G.toast('Verbindung weg, verbinde neu …'); wiederT = setTimeout(() => verbinde(code, false), Math.min(4000, 500 * versuche));
  };
}
// Ein Funkloch meldet der Browser oft erst nach Minuten: Kommt 9 s lang nichts, nicht einmal die Uhrzeit, wird neu verbunden
let gehoert = 0, takt = performance.now();
setInterval(() => {
  const nu = performance.now(), pause = nu - takt > 5000; takt = nu; if (!ws || !raum) return; if (pause) { gehoert = nu; sende({ t: 'zeit', c: nu }); return; }   // Fenster war im Hintergrund
  if (nu - gehoert > 9000) { const w = ws, zu = w.onclose; w.onclose = w.onmessage = null; try { w.close(); } catch (e) { } zu({ code: 1006 }); }
}, 2000);
const neuerCode = () => [...crypto.getRandomValues(new Uint8Array(4))].map(b => ALPHABET[b % ALPHABET.length]).join('');
setInterval(() => { if (ws) sende({ t: 'zeit', c: performance.now() }); }, 4000);

function nachricht(m) {
  if (m.t === 'zeit') return zeitAntwort(m);
  if (m.t === 'willkommen') { ich = m.id; seed = m.seed >>> 0; if (!UHR.da) UHR.d = m.s - performance.now(); if (lies('sm_bild', '')) sende({ t: 'bild', b: lies('sm_bild', '') }); return; }
  if (m.t === 'bild') { if (/^data:image\/(jpeg|webp|png);base64,[A-Za-z0-9+/]+=*$/.test(m.b)) bilder.set(m.id, m.b); else bilder.delete(m.id); if (MP.on) anzeige(true); else lobby(); return; }
  if (m.t === 'meldung') return melde(m.text, true);
  if (m.t === 'waehle') return waehle(m);
  if (m.t === 'abzug') { G.toast(m.grund === 'karte' ? `Karte: −${m.p} Punkte` : `Unfall: −${m.p} Punkte`); return; }
  if (m.t === 'kartefrei') { G.toast('Keiner kennt den Weg: Karte frei'); return; }
  if (m.t === 'da') { if (m.id !== ich) { const p = spieler(m.id); G.toast(m.platz === 1 ? `${p ? p.name : 'Jemand'} ist als Erster da! Karte ist frei` : `${p ? p.name : 'Jemand'} ist da (Platz ${m.platz})`); } else if (AN.m) ankunftText(m); return; }
  if (m.t === 'raum') return raumStand(m);
}

// ------------------------------------------------------------ Raumzustand
const AN = { m: null, rnr: 0, frei: null, zurueck: null };   // m: laufender eigener Einsatz; frei: Zuschauen
function raumStand(m) {
  const vor = raum, ersterStand = !vor; raum = m;
  for (const id of bilder.keys()) if (!spieler(id)) bilder.delete(id);
  for (const id of ANDERE.keys()) { const p = spieler(id); if (!p || !p.da) weg(id); }
  if (ersterStand) { lobbyZeigen(true); melde(''); }
  if (m.phase === 'lobby') { START.wagen(m.spieler.filter(p => p.da).length); lobby(); anzeige(true); return; }
  if (!MP.on) betreten();
  const r = m.runde, s = selbst();
  if (m.phase === 'fahrt' && r && s && AN.rnr !== r.nr) {
    AN.rnr = r.nr; ergebnis(false); zuschauen(null);
    if (s.dabei && !s.fertig) neuerEinsatz(r); else if (!s.dabei) { AN.m = null; G.toast('Du steigst beim nächsten Einsatz ein'); }
  }
  if (m.phase === 'pause') { if (!vor || vor.phase !== 'pause') { AN.m = null; zuschauen(null); G.mpHin([r.ziel.x, r.ziel.z]); SEND.t = 0; ergebnis(true); } }   // schon zum nächsten Startort, damit die Stadt dort in der Pause lädt
  if (m.phase === 'waehlen') { AN.m = null; ergebnis(false); }
  anzeige(true);
}
function betreten() {   // aus der Lobby in die Stadt
  MP.on = true; AN.rnr = 0; lobbyZeigen(false); document.body.classList.add('mp');
  AN.zurueck = G.mpStart(ruf(ich)); VK.zuruecksetzen(); G.punkte(selbst() ? selbst().punkte : 0);
}
function verlassen(text) {
  gewollt = false; clearTimeout(wiederT); if (ws) { sende({ t: 'tschuess' }); const w = ws; ws = null; try { w.close(); } catch (e) { } }
  zuschauen(null); ergebnis(false); for (const id of [...ANDERE.keys()]) weg(id); for (const T of TYP) if (T) for (const im of T.im) im.count = 0; hornStumm();
  const war = MP.on; MP.on = false; raum = null; ich = 0; START.wagen(1); AN.m = null; AN.rnr = 0; UHR.da = false; UHR.best = 1e9; bilder.clear();
  document.body.classList.remove('mp'); lobbyZeigen(false); anzeige(true); if (war) { VK.zuruecksetzen(); G.mpEnde(AN.zurueck); } melde(text || '', !!text);
}

// Der Server fragt einen Spieler nach einer Adresse, weil nur das Spiel die Stadt kennt
function waehle(m) {
  const z = G.zielWaehlen(m.von); if (z) sende({ t: 'einsatz', nr: m.nr, ziel: z });
}
function neuerEinsatz(r) {
  AN.m = G.mpEinsatz(r.ziel, r.von, r.start - uhr());
  SEND.t = 0;
}
function ankunftText(m) { G.toast(m.platz === 1 ? `Erster! ${zeit(m.ms)}` : `Platz ${m.platz} in ${zeit(m.ms)}`); }

// ------------------------------------------------------------ Die anderen Streifenwagen: Position alle ~140 ms, dazwischen interpoliert (200 ms Verzug)
const ANDERE = new Map(), KAP = 8, LICHT = { geo: null };
let INST = null; const TYP = [];   // { k, im, n }: Sammelgeometrien je Wagenart (Nutzer 27.12.), das erste ist der Vito
const wagenNr = p => { const n = +String(p.ver || '').split('~')[1]; return G.wagenListe[n] ? n : 0; };
const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(0, 0, 0, 'YXZ'), _v = new THREE.Vector3(), _1 = new THREE.Vector3(1, 1, 1);
function position(t) {
  const v = t.slice(1).split(',').map(Number); if (v.length !== 8 || !v.every(Number.isFinite) || !MP.on) return;
  const id = v[0]; if (id === ich || !spieler(id)) return;
  let a = ANDERE.get(id); if (!a) ANDERE.set(id, a = { id, p: [], x: v[1], z: v[2], y: v[3], h: v[4], v: 0, fl: 0, schild: null, licht: null, key: '' });
  const nu = uhr(); let ts = Math.floor(nu / 1e6) * 1e6 + v[7]; if (ts - nu > 5e5) ts -= 1e6; else if (nu - ts > 5e5) ts += 1e6;
  const l = a.p[a.p.length - 1]; if (l && ts <= l[0]) return;
  if (l && Math.hypot(l[1] - v[1], l[2] - v[2]) > 80) a.p.length = 0;   // versetzt (neuer Einsatz): nicht durch die Stadt gleiten
  a.p.push([ts, v[1], v[2], v[3], v[4], v[5], v[6]]); if (a.p.length > 12) a.p.shift(); a.zuletzt = nu;
}
function weg(id) { const a = ANDERE.get(id); if (!a) return; for (const o of [a.schild, a.licht]) if (o) G.scene.remove(o); if (a.schild) { a.schild.material.map.dispose(); a.schild.material.dispose(); } ANDERE.delete(id); if (AN.frei === id) zuschauen(naechster(1)); }
function zwischen(a, t) {
  const P = a.p; if (!P.length) return; let i = P.length - 1; while (i > 0 && P[i][0] > t) i--;
  const p = P[i], q = P[i + 1]; a.fl = p[6];
  if (q && t >= p[0]) { const f = (t - p[0]) / (q[0] - p[0] || 1); a.x = p[1] + (q[1] - p[1]) * f; a.z = p[2] + (q[2] - p[2]) * f; a.y = p[3] + (q[3] - p[3]) * f; a.h = p[4] + Math.atan2(Math.sin(q[4] - p[4]), Math.cos(q[4] - p[4])) * f; a.v = p[5] + (q[5] - p[5]) * f; }
  else {   // nichts Neues: höchstens 0,4 s in Fahrtrichtung weiter
    const d = Math.max(0, Math.min(400, t - p[0])) / 1000, k = t - p[0] > 1500 ? 0 : 1; a.v = p[5] * k; a.x = p[1] - Math.sin(p[4]) * p[5] * d; a.z = p[2] - Math.cos(p[4]) * p[5] * d; a.y = p[3]; a.h = p[4];
  }
}
function schildMalen(a, p) {
  const key = `${p.name}|${p.farbe}`; if (a.key === key) return; a.key = key;
  const c = document.createElement('canvas'); c.width = 512; c.height = 112; const g = c.getContext('2d'), col = FARBEN[p.farbe][1];
  let fs = 62; do { g.font = `700 ${fs}px "Barlow Condensed", sans-serif`; } while (g.measureText(p.name).width > 440 && (fs -= 4) > 24);
  const w = g.measureText(p.name).width + 48; g.fillStyle = 'rgba(8,14,26,.85)'; g.strokeStyle = col; g.lineWidth = 7;
  g.beginPath(); g.roundRect(256 - w / 2, 8, w, 84, 18); g.fill(); g.stroke(); g.fillStyle = col; g.beginPath(); g.moveTo(240, 94); g.lineTo(272, 94); g.lineTo(256, 111); g.fill();
  g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(p.name, 256, 52);
  const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace;
  if (!a.schild) { a.schild = new THREE.Sprite(new THREE.SpriteMaterial({ map: tx, transparent: true, fog: false, toneMapped: false, depthWrite: false })); a.schild.center.set(0.5, 0); a.schild.renderOrder = 9; G.scene.add(a.schild); }
  else { a.schild.material.map.dispose(); a.schild.material.map = tx; }
}
function lichtBauen(a, nr) {
  const [y, z] = G.wagenListe[nr].balken; if (a.licht) G.scene.remove(a.licht); a.nr = nr;
  if (!LICHT.geo) LICHT.geo = new THREE.BoxGeometry(0.62, 0.09, 0.3);
  const g = new THREE.Group(); for (const s of [-1, 1]) { const m = new THREE.Mesh(LICHT.geo, new THREE.MeshBasicMaterial({ color: '#5b86ff', transparent: true, opacity: 0.95, toneMapped: false })); m.position.set(s * 0.43, y, z); g.add(m); }
  G.scene.add(g); a.licht = g;
  const lw = G.wagenListe[nr].leuchte; if (lw) for (const q of g.children) { q.scale.set(lw[0], lw[1], lw[2]); q.position.x = q.position.x * lw[3] + (lw[4] || 0); }
}
function schraege(a, dt) {   // Schräglage eines fremden Motorrads aus Tempo und Drehrate, geglättet
  const d = a.hAlt === undefined ? 0 : Math.atan2(Math.sin(a.h - a.hAlt), Math.cos(a.h - a.hAlt)); a.hAlt = a.h; const z = dt > 0 && Math.abs(d) < 0.5 ? G.neigung(a.v, d / dt) : 0;
  return a.nei = (a.nei || 0) + (z - (a.nei || 0)) * Math.min(1, dt * 4);
}
function typ(nr, p) {   // Motorrad je nach Kleidung des Fahrers und mit Kollege auf dem Rücksitz, bis er am Ziel abgestiegen ist
  const tr = G.wagenListe[nr].plaetze === 1 ? String(p.ver).split('~')[2] || '' : '', soz = G.wagenListe[nr].plaetze === 1 && !p.fertig, k = `${nr}~${tr}~${soz}`;
  let T = nr ? TYP.find(q => q.k === k) : TYP[0]; if (!T) TYP.push(T = { k, im: G.polizeiInstanzen(KAP, nr, tr, soz), n: 0 }); return T;
}
function andere(dt, t) {
  if (!INST) INST = G.polInst = G.polInst || G.polizeiInstanzen(KAP);   // dieselben Wagen wie im Startbild
  TYP[0] = TYP[0] || { im: INST }; for (const T of TYP) if (T) T.n = 0;
  const st = G.st, cam = G.camera, jetzt = uhr(), r = raum.runde, zu = raum.phase === 'fahrt' && r && jetzt < r.sicht; let n = 0, horn = 1e9;
  for (const a of ANDERE.values()) {
    const p = spieler(a.id); if (!p) continue; zwischen(a, jetzt - 200);
    const d = Math.hypot(a.x - cam.position.x, a.z - cam.position.z), innen = AN.frei === a.id && G.kamera() === 1, sicht = !zu && a.p.length && p.da && jetzt - a.zuletzt < 8000;
    a.sicht = sicht; schildMalen(a, p); const nr = wagenNr(p); if (!a.licht || a.nr !== nr) lichtBauen(a, nr);
    a.schild.visible = sicht && !innen && d < 1400; const k = Math.max(0.75, Math.min(22, d * 0.047)); a.schild.scale.set(k * 4.57, k, 1); a.schild.position.set(a.x, a.y + 2.5, a.z);
    if (sicht && !innen && d < 900 && n < KAP) { _e.set(0, a.h, G.wagenListe[nr].plaetze === 1 ? schraege(a, dt) : 0); _q.setFromEuler(_e); _m.compose(_v.set(a.x, a.y + 0.08, a.z), _q, _1); const T = typ(nr, p); for (const im of T.im) im.setMatrixAt(T.n, _m); T.n++; n++; }
    const ph = t % 600, an = a.fl & 1; a.licht.visible = sicht && !innen && !!an && d < 900;
    if (a.licht.visible) { a.licht.position.set(a.x, a.y + 0.08, a.z); a.licht.rotation.y = a.h; a.licht.children[0].visible = ph < 70 || (ph > 140 && ph < 210); a.licht.children[1].visible = ph > 300 && (ph < 370 || (ph > 440 && ph < 510)); }
    if (sicht && an) horn = Math.min(horn, Math.hypot(a.x - st.x, a.z - st.z));
  }
  for (const T of TYP) if (T) for (const im of T.im) { im.count = T.n; im.instanceMatrix.needsUpdate = true; }
  hornFern(horn);
}
// Martinshorn der anderen: eine Aufnahme, Lautstärke nach dem nächsten Wagen mit Horn
const HF = { src: null, g: null, t: 0 };
function hornFern(d) {
  const nu = performance.now(); if (nu - HF.t < 200) return; HF.t = nu;
  const H = G.horn(), laut = d < 450 && H ? 0.5 * Math.pow(1 - d / 450, 2) : 0;
  if (laut > 0.004 && !HF.src) { const { a, buf, bus, start, ende } = H; HF.src = a.createBufferSource(); HF.src.buffer = buf; HF.src.loop = true; HF.src.loopStart = start; HF.src.loopEnd = ende; HF.src.playbackRate.value = 0.985; const lp = a.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 3200; HF.g = a.createGain(); HF.g.gain.value = 0; HF.src.connect(lp).connect(HF.g).connect(bus); HF.src.start(); }
  if (HF.src) { HF.g.gain.setTargetAtTime(laut * 0.226, HF.g.context.currentTime, 0.15); if (!laut) { if (!HF.aus) HF.aus = nu; if (nu - HF.aus > 1500) hornStumm(); } else HF.aus = 0; }
}
function hornStumm() { if (HF.src) { try { HF.src.stop(); } catch (e) { } HF.src = null; HF.aus = 0; } }

const SEND = { t: 0, k: '' };
function meinePosition(sofort) {
  const nu = performance.now(), s = AN.frei !== null || AN.halt ? AN.halt : G.st; if (!s) return; const v = AN.halt ? 0 : s.v;
  const key = `${s.x.toFixed(1)},${s.z.toFixed(1)},${s.h.toFixed(2)},${G.horn_an() ? 1 : 0}`, still = key === SEND.k;
  if (!sofort && nu - SEND.t < (still ? 1500 : 140)) return; SEND.t = nu; SEND.k = key;
  sende(`p${s.x.toFixed(2)},${s.z.toFixed(2)},${s.y.toFixed(2)},${s.h.toFixed(3)},${v.toFixed(1)},${(G.horn_an() && !AN.halt ? 1 : 0)},${Math.round(uhr() % 1e6)}`);
}

// ------------------------------------------------------------ Zuschauen nach der Ankunft (Nutzer 24.12.): der eigene Zustand folgt dem Gewählten,
// dadurch laden Kacheln, Verkehr, Straßenname und Tempo von selbst um ihn herum
const waehlbar = () => raum ? raum.spieler.filter(p => p.id !== ich && p.da && p.dabei && ANDERE.get(p.id)) : [];
function naechster(r) { const L = waehlbar(); if (!L.length) return null; const fahrend = L.filter(p => !p.fertig), M = fahrend.length ? fahrend : L; const i = M.findIndex(p => p.id === AN.frei); return M[((i < 0 ? (r > 0 ? -1 : 0) : i) + r + M.length) % M.length].id; }
function zuschauen(id) {
  if (id === undefined) id = naechster(1);
  if (id !== null && !AN.halt) { const s = G.st; AN.halt = { x: s.x, z: s.z, y: s.y, h: s.h, v: 0 }; if (G.horn_an()) G.hornAus(); }
  const vor = AN.frei; AN.frei = id;
  if (id === null) { if (AN.halt) { Object.assign(G.st, AN.halt, { v: 0, steer: 0, th: AN.halt.h, slip: 0, drift: 0 }); AN.halt = null; G.sprung(); } }
  else if (id !== vor) { folge(); G.sprung(); }
  $('mpzu').style.display = id === null ? 'none' : 'flex'; anzeige(true);
}
function folge() { const a = ANDERE.get(AN.frei); if (!a) return; const s = G.st; s.x = a.x; s.z = a.z; s.y = a.y; s.h = s.th = a.h; s.v = a.v; s.slip = s.pitch = 0; }

// ------------------------------------------------------------ Gemeinsamer Verkehr
// Jede Fahrt ist eine reine Funktion aus Raum-Startwert, Rasterzelle und Serverzeit: gleiche Autos, gleiche Wege, gleiche Ampelhalte auf allen
// Geräten, ohne dass etwas übertragen wird. Was ein Spieler auslöst (Unfall, Platz machen), verschiebt das Auto nur bei ihm; danach holt es auf.
const hash = (a, b, c, d) => { let h = (a ^ 0x9e3779b9) >>> 0; for (const v of [b, c, d]) { h = Math.imul(h ^ (v | 0), 0x85ebca6b); h ^= h >>> 13; h = Math.imul(h, 0xc2b2ae35); h ^= h >>> 16; } return h >>> 0; };
const wuerfel = s => () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const DAUER = 240, NACH = 60, TAKT = 0.25;   // s: Länge einer Fahrt, Überhang bis das Auto außer Sicht ist, Rechenschritt
const VK = {
  fahrten: new Map(), akt: { auto: new Map(), rad: new Map(), fuss: new Map() }, t: { auto: 0, rad: 0, fuss: 0 }, dichte: new Map(), warm: { auto: false, rad: false, fuss: false }, letzte: 0,
  zuruecksetzen() { this.fahrten.clear(); this.dichte.clear(); this.leeren(); },
  leeren() { for (const k of ['auto', 'rad', 'fuss']) { this.akt[k].clear(); this.t[k] = 0; this.warm[k] = false; } },
  f(x, z) { const k = Math.floor(x / 150) * 100000 + Math.floor(z / 150); let f = this.dichte.get(k); if (!f) this.dichte.set(k, f = G.dichte(k)); return f; },
  bauen(art, zelle, platz, ep, beginn) {   // Weg und Sollstrecke einer Fahrt; nur Grundrechenarten, damit alle Geräte dasselbe erhalten
    const N = G.netz(), { E, out, grid } = N, rnd = wuerfel(hash(seed, zelle, platz * 2 + (art === 'rad' ? 1 : 0), ep)), l = grid.get(zelle); if (!l) return null;
    let i = -1, e = null; const rad = art === 'rad', bab = !rad && G.fern(l, E);
    for (let k = 0; k < 12; k++) { const j = l[Math.floor(rnd() * l.length)], q = E[j]; if (q.lg) continue; if (rad ? q.v > 16 || G.keinRad(j) : (q.v < 3 && rnd() < 0.8) || (q.v < 9 && q.lanes < 2 && rnd() < 0.5) || (bab && q.kl < 4 && rnd() < 0.6)) continue; if (rad && platz > 1 && k < 8 && !G.zone(j)) continue; i = j; e = q; break; }
    if (!e) return null;
    let d = e.ow ? 1 : rnd() < 0.5 ? 1 : -1, s = rnd() * e.L; const s0 = s, look = rad ? G.radAussehen(rnd) : G.autoAussehen(rnd, e), vf = 0.85 + rnd() * 0.25, pe = [i], pr = [d], pd = [-s0]; let D = 0, Ds = null, w = 0; const weg = { pe, pr };
    const weiter = () => { const end = d > 0 ? e.t : e.f; let nx = (out.get(end) || []).filter(([j, dj]) => !(j === i && dj === -d) && !E[j].lg && (rad ? E[j].v <= 16 && !G.keinRad(j) : G.abbiegen(i, j))); if (!nx.length) nx = [[i, -d]]; if (look.gr) nx = G.strassen(nx, E); if (rad && platz > 1 && rnd() < 0.8) { const z = nx.filter(([j]) => G.zone(j)); if (z.length) nx = z; } pd.push(pd[pd.length - 1] + e.L); const p = nx[Math.floor(rnd() * nx.length)]; i = p[0]; d = p[1]; e = E[i]; pe.push(i); pr.push(d); };
    if (rad) { const soll = look.v * (DAUER + NACH); while (pd[pd.length - 1] + e.L < soll && pe.length < 900) weiter(); }
    else {
      const n = (DAUER + NACH) / TAKT; Ds = new Float32Array(n + 1); let v = e.v * 0.6, q = e, L = e.L; const voraus = () => { while (L - s < 45 && pe.length < 900) { weiter(); L += e.L; } }; voraus();
      for (let k = 1; k <= n; k++) {
        let vt = Math.min(q.v * vf, look.vmax || 99, G.kurve(weg, w, s)); const sl = G.haltelinien(pe[w], pr[w]), T = beginn + k * TAKT * 1000;
        if (sl) for (const [sa, J, p] of sl) { const ds = sa - s; if (ds < -0.3 || ds > 45) continue; const ph = G.ampel(J, p, T); if (ph === 2 || (ph === 1 && ds > 6)) vt = Math.min(vt, Math.max(0, (ds - 1.5) * 0.9)); }
        v += Math.max(-7 * TAKT, Math.min(2.2 * TAKT, vt - v)); s += v * TAKT; D += v * TAKT; Ds[k] = D;
        while (s > q.L && w < pe.length - 1) { s -= q.L; L -= q.L; q = E[pe[++w]]; } voraus();
      }
    }
    return { art, beginn, pe, pr, pd, Ds, look, vf };
  },
  soll(f, jetzt) { const u = (jetzt - f.beginn) / 1000; if (!f.Ds) return [f.look.v * u, f.look.v]; const i = Math.max(0, Math.min(f.Ds.length - 2, Math.floor(u / TAKT))), a = f.Ds[i], b = f.Ds[i + 1]; return [a + (b - a) * Math.min(1, u / TAKT - i), (b - a) / TAKT]; },
  ort(f, D, ab = 0) { let i = ab; const { E } = G.netz(); while (i < f.pe.length - 1 && D >= f.pd[i + 1]) i++; while (i > 0 && D < f.pd[i]) i--; return [i, Math.max(0, Math.min(E[f.pe[i]].L, D - f.pd[i]))]; },
  auswahl(art, px, pz) {   // alle 0,4 s: welche Fahrten gibt es jetzt im Umkreis?
    const N = G.netz(); if (!N) return; const R = art === 'auto' ? 1700 : 900, sicht = art === 'auto' ? 520 : 290, jetzt = uhr(), A = this.akt[art], warm = this.warm[art];
    const g0 = Math.floor((px - R) / 150), g1 = Math.floor((px + R) / 150), h0 = Math.floor((pz - R) / 150), h1 = Math.floor((pz + R) / 150); let bau = warm ? 25 : 90, offen = 0;
    for (let a = g0; a <= g1; a++) for (let b = h0; b <= h1; b++) {
      const zelle = a * 100000 + b; if (!N.grid.has(zelle)) continue; const mx = (a + 0.5) * 150 - px, mz = (b + 0.5) * 150 - pz; if (mx * mx + mz * mz > R * R) continue;
      const f = this.f((a + 0.5) * 150, (b + 0.5) * 150), lam = art === 'auto' ? 0.72 * f[0] : 0.35 * f[2];
      const plz = art === 'rad' ? 2 + Math.round(10 * G.mitte(zelle)) : 2;
      for (let pl = 0; pl < plz; pl++) {
        const h = hash(seed, zelle, 1000 + pl, art === 'rad' ? 7 : 3), phase = (h % 100000) / 100000 * DAUER * 1000, ep = Math.floor((jetzt + phase) / (DAUER * 1000));
        for (const e of [ep, ep - 1]) {
          const beginn = e * DAUER * 1000 - phase; if (jetzt - beginn > (DAUER + NACH) * 1000) continue;
          if (hash(seed, zelle, 2000 + pl, e * 2 + (art === 'rad' ? 1 : 0)) / 4294967296 > (pl > 1 ? 0.6 : lam / 2)) continue;
          const key = `${art[0]}${zelle}_${pl}_${e}`; if (A.has(key)) continue;
          let fa = this.fahrten.get(key); if (fa === undefined) { if (bau-- <= 0) { offen++; continue; } fa = this.bauen(art, zelle, pl, e, beginn); this.fahrten.set(key, fa); }
          if (!fa) continue; const [D, v] = this.soll(fa, jetzt), [i, s] = this.ort(fa, D), q = G.punkt(fa.pe[i], s, fa.pr[i]), dd = Math.hypot(q.x - px, q.z - pz);
          if (dd > sicht - 30 || (warm && dd < (art === 'auto' ? 140 : 100)) || (e !== ep && warm)) continue;   // nicht vor den Augen auftauchen
          A.set(key, Object.assign({}, fa.look, { key, f: fa, D, i, v: art === 'auto' ? v : fa.look.v, e: fa.pe[i], dir: fa.pr[i], s, vf: fa.vf, x: q.x, z: q.z, h: Math.atan2(-q.dx, -q.dz), dx: q.dx, dz: q.dz }));
        }
      }
    }
    if (!offen) this.warm[art] = true;
    if (this.fahrten.size > 3000) for (const [k, f] of this.fahrten) if (!f || jetzt - f.beginn > (DAUER + NACH + 5) * 1000) this.fahrten.delete(k);
  },
  linien(art, px, pz, warm) {   // Fußgänger und Räder auf Geh-/Radweglinien: gehen auf ihrer Linie hin und her
    const A = this.akt[art], jetzt = uhr(), fuss = art === 'fuss', sicht = fuss ? 250 : 290;
    for (const [tile, L] of G.linien(art)) {
      const [, ti, tj] = tile.split('_').map(Number), [cx, cz] = G.kachel(ti, tj); if (Math.abs(cx - px) > sicht + 520 || Math.abs(cz - pz) > sicht + 520) continue;
      L.forEach((l, li) => {
        if (Math.hypot(l[1] - px, l[2] - pz) > sicht + l.len) return; const f = this.f(l[1], l[2]), w = fuss ? Math.abs(l[0]) * Math.min(l.len, 120) * f[1] * 0.00095 : (2 + Math.abs(l[0])) * Math.min(l.len, 150) * f[2] * 0.00022;
        const plz = fuss && l.zone ? l.zone * 6 : 3;
        for (let pl = 0; pl < plz; pl++) {
          const h0 = hash(seed, ti * 1000 + tj, li, (fuss ? 50 : 90) + pl); if (h0 / 4294967296 > w / plz) continue; const key = `${art[0]}l${tile}_${li}_${pl}`; if (A.has(key)) continue;
          const rnd = wuerfel(h0), look = fuss ? G.fussAussehen(rnd) : G.radAussehen(rnd), ph0 = rnd() * 2 * l.len, D = ph0 + look.v * jetzt / 1000, o = Object.assign(look, { key, l, ph0, D, wait: 0 }); this.linienOrt(o);
          let k = 1; while (k < l.cum.length - 1 && l.cum[k] < o.s) k++; const q = (o.s - l.cum[k - 1]) / (l.cum[k] - l.cum[k - 1] || 1), x = l[2 * k - 1] + (l[2 * k + 1] - l[2 * k - 1]) * q, z = l[2 * k] + (l[2 * k + 2] - l[2 * k]) * q, dd = Math.hypot(x - px, z - pz);
          if (dd > sicht || (warm && dd < 60)) continue; o.x = x; o.z = z; o.frisch = true; A.set(key, o);
        }
      });
    }
    if (fuss) this.warm.fuss = G.linien(art).size > 0;
  },
  linienOrt(o) { const L = o.l.len, m = ((o.D % (2 * L)) + 2 * L) % (2 * L); o.dir = m < L ? 1 : -1; o.s = m < L ? m : 2 * L - m; },
  liste(art, px, pz, max) {
    const nu = performance.now(), A = this.akt[art], weit = art === 'auto' ? 540 : art === 'rad' ? 310 : 265, jetzt = uhr();
    if (nu - this.letzte > 2500 && this.letzte) this.leeren(); if (art === 'auto') { this.fehlt = this.bildT ? Math.min(1, Math.max(0, (nu - this.bildT) / 1000 - 0.05)) : 0; this.bildT = nu; } this.letzte = nu;   // Fenster war im Hintergrund: neu einsetzen statt hinterherrasen
    if (nu - this.t[art] > 400) { const warm = this.warm[art]; this.t[art] = nu; if (art !== 'fuss') this.auswahl(art, px, pz); if (art !== 'auto') this.linien(art, px, pz, warm); }
    const L = [];
    for (const [k, c] of A) {
      const d = Math.hypot(c.x - px, c.z - pz), u = c.f ? (jetzt - c.f.beginn) / 1000 : 0;
      if (d > weit || c.ende || (c.f && (u > DAUER + NACH || (u > DAUER && d > 140))) || (c.l && !G.linien(art).has(k.slice(2).split('_').slice(0, 3).join('_')))) { A.delete(k); continue; }
      c.dist = d; L.push(c);
    }
    if (L.length > max) { L.sort((a, b) => a.dist - (a.gez ? 25 : 0) - b.dist + (b.gez ? 25 : 0)); L.forEach((c, i) => { c.gez = i < max; });   // wer schon zu sehen ist, bleibt es: sonst flackern Leute an der Grenze
       if (nu === this.t[art]) for (const c of L.slice(max)) if (c.f) { const [D, v] = this.soll(c.f, jetzt); c.D = D; if (art === 'auto') c.v = v; this.setzen(c); const q = G.punkt(c.e, c.s, c.dir); c.x = q.x; c.z = q.z; }   // gerade nicht gezeichnet: auf der gemeinsamen Bahn mitführen
      L.length = max; } return L;
  },
  schritt(c, dt, vt, brems) {   // Auto auf seiner Fahrt weiterschieben: vt = was die Lage bei diesem Spieler erlaubt
    const [Ds, vs] = this.soll(c.f, uhr()); let gap = Ds - c.D;
    if (c.dist > 200) { if (Math.abs(gap) > 60) { c.D = Ds; c.v = vs; return this.setzen(c); } vt = 99; }   // weit weg: ungehindert und ohne Sprung zurück auf die gemeinsame Bahn
    if (this.fehlt > 0 && gap > 0 && c.v > 0.5 && c.dist > 30) { const n = Math.min(gap, c.v * this.fehlt); c.D += n; gap -= n; }   // nach einem Ruckler die verlorene Zeit nachholen
    const frei = vt >= Math.min(c.vmax || 99, G.netz().E[c.e].v * c.vf) * 0.97;
    const ziel = Math.min(Math.max(0, vs + Math.max(-4, Math.min(4, gap * 0.5))), frei ? vt * 1.3 : vt);
    c.v += Math.max(-brems * dt, Math.min(3.2 * dt, ziel - c.v)); c.D += c.v * dt; if (frei && Math.abs(gap) < 1.5) c.D += gap * Math.min(1, dt * 1.5);
    this.setzen(c);
  },
  setzen(c) { const [i, s] = this.ort(c.f, c.D, c.i); c.i = i; c.s = s; c.e = c.f.pe[i]; c.dir = c.f.pr[i]; if (i === c.f.pe.length - 1 && c.D > c.f.pd[i] + G.netz().E[c.e].L) c.ende = true; },
  gehen(p, dt, halt, sofort) {   // Fußgänger und Radfahrer; bremsen und anlaufen, nur bei einem Stoß sofort stehen
    const D = p.f ? this.soll(p.f, uhr())[0] : p.ph0 + p.v * uhr() / 1000, gap = D - p.D, ziel = halt ? 0 : p.v * Math.max(0.5, Math.min(2, 1 + gap * 0.3)), v0 = p.gv === undefined ? p.v : p.gv, v = p.gv = sofort ? 0 : v0 + Math.max(-4 * dt, Math.min(2 * dt, ziel - v0));
    p.D += v * dt; if (!halt && Math.abs(gap) < 0.6) p.D += gap * Math.min(1, dt); if (p.f) this.setzen(p); else this.linienOrt(p); return v;
  }
};

// ------------------------------------------------------------ Oberfläche
const CSS = `
#mpleg{pointer-events:auto;background:var(--panel);border-radius:6px;font:600 16px/1.2 "Barlow Condensed",sans-serif;color:#fff;overflow:hidden}
.hud#mpleg{position:fixed;top:176px;right:16px;width:236px}
#mpleg button{width:100%;min-height:0;display:flex;align-items:center;justify-content:space-between;gap:8px;background:transparent;border:0;border-radius:0;padding:7px 12px;font-size:15px;color:#9fb6dc}
#mpleg.zu .mpz{display:none}#mpleg.zu .hud,#mpleg:not(.zu) .mpkurz{display:none}
#mpleg .mpkurz{display:flex;gap:4px;align-items:center}
.mpz{display:grid;grid-template-columns:34px minmax(0,1fr) auto;gap:0 9px;align-items:center;padding:4px 12px 5px;border-top:1px solid rgba(120,150,200,.16)}
.mpz.ich{background:rgba(255,255,255,.07)}.mpz.weg{opacity:.45}
.mpz b{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:17px;font-weight:700}
.mpz small{grid-column:2/4;font-size:13px;color:#b9c7de;font-weight:500;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.mpz .pkt{font-size:19px;font-variant-numeric:tabular-nums}
.mpsym{width:34px;height:34px;border-radius:50%;display:grid;place-items:center;overflow:hidden;box-sizing:border-box;flex:none}
.mpz .mpsym{grid-row:1/3}
.mpsym img{width:100%;height:100%;object-fit:cover;border-radius:50%}
.mpsym svg{width:78%;height:78%;display:block}
.mpkurz .mpsym{width:20px;height:20px}
#mpinfo{background:rgba(10,18,32,.8);border-radius:14px;padding:3px 14px;font:600 16px/1.3 "Barlow Condensed",sans-serif;color:#dbe6f7;white-space:nowrap}
#mpinfo:empty{display:none}
#mpzu{position:fixed;left:50%;bottom:20px;transform:translateX(-50%);display:none;gap:6px;align-items:center;background:var(--panel);border-radius:8px;padding:6px;z-index:2;font:600 17px "Barlow Condensed",sans-serif;max-width:calc(100vw - 24px)}
#mpzu button{padding:0 14px}#mpzu span{min-width:150px;text-align:center;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
#mperg{position:fixed;left:50%;top:50%;transform:translate(-50%,-50%);width:min(460px,calc(100vw - 32px));max-height:calc(100dvh - 24px);overflow:auto;display:none;background:rgba(12,21,38,.95);border:1px solid #2f4570;border-radius:10px;padding:18px 0 14px;z-index:3;font-family:"Barlow Condensed",sans-serif;color:#fff}
#mperg h2{margin:0 20px 2px;font-size:28px;line-height:1.1}#mperg p{margin:0 20px 10px;color:#b9c7de;font:500 15px "Barlow",sans-serif}
#mperg .mpz{padding:6px 20px}
body.mp #gskip,body.mp #ghint,body.mp #tT,body.mp #tX{opacity:.35;pointer-events:none}
body.zuschauen.touch #tl,body.zuschauen.touch #tr,body.zuschauen.touch #tg,body.zuschauen.touch #tb,body.zuschauen.touch #thb,body.zuschauen #keys{display:none}
body.touch #mpleg{position:static;width:auto;max-width:min(33vw,230px);max-height:calc(100dvh - 205px);overflow-y:auto}#mpleg.zu{overflow:hidden}
body.mp .solo,body:not(.mp) .nurmp{display:none}
body.touch #mpleg button{padding:5px 10px;min-height:32px}
body.touch #mpleg .mpz{padding:2px 8px 3px;grid-template-columns:24px minmax(0,1fr) auto}body.touch #mpleg .mpz .mpsym{width:24px;height:24px}body.touch #mpleg .mpz b{font-size:14px}body.touch #mpleg .mpz small{display:none}body.touch #mpleg .mpz .mpsym{grid-row:1}body.touch #mpleg .mpz .pkt{font-size:15px}
body.touch #mpinfo{font-size:13px;padding:2px 10px}
#mplobby .mpz{border:0;padding:5px 0}#mplobby .mpz small{font-size:14px}
#mpcode{font:700 52px/1 "Barlow Condensed",sans-serif;letter-spacing:.14em;color:var(--acc);user-select:all;-webkit-user-select:all}
#mpfarben{display:flex;gap:8px;flex-wrap:wrap}
#mpfarben button{width:36px;height:36px;min-height:0;border-radius:50%;border:3px solid transparent;padding:0}
#mpfarben button[aria-pressed=true]{border-color:#fff}#mpfarben button:disabled{opacity:.2}
`;
const WAGEN = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2.5 15.5V9.2c0-1 .7-1.7 1.7-1.7h9.6c.7 0 1.300.3 1.700.8l2.700 3.200 2.300.5c.8.2 1.300.8 1.300 1.600v1.900c0 .5-.4.9-.9.9H3.400c-.5 0-.9-.4-.9-.9z" fill="currentColor"/><path d="M8 7.400V6h3.600v1.400z" fill="#2f6bff"/><path d="M4.400 9.300h4v2.500h-4zM9.600 9.300h4.100l2 2.500H9.600z" fill="#0c1526"/><circle cx="7" cy="16.400" r="2" fill="#0c1526"/><circle cx="17" cy="16.400" r="2" fill="#0c1526"/></svg>';
function symbol(p) {
  const s = el('span', 'mpsym'), col = FARBEN[p.farbe][1], b = bilder.get(p.id);
  if (b) { const i = el('img'); i.src = b; i.alt = ''; s.append(i); s.style.background = col; s.style.padding = '3px'; } else { s.innerHTML = WAGEN; s.style.color = col; s.style.background = 'rgba(255,255,255,.09)'; }
  return s;
}
function zeile(p, unten, punkte) {
  const z = el('div', 'mpz' + (p.id === ich ? ' ich' : '') + (p.da ? '' : ' weg')), n = el('b', '', p.name); n.style.color = FARBEN[p.farbe][1];
  z.append(symbol(p), n, el('span', 'pkt', punkte ?? String(p.punkte)), el('small', '', unten)); return z;
}
const rang = () => [...raum.spieler].sort((a, b) => b.punkte - a.punkte || a.id - b.id);
function status(p) {
  if (!p.da) return 'Verbindung weg'; const f = p.fertig;
  if (raum.phase === 'fahrt') { if (!p.dabei) return 'ab dem nächsten Einsatz'; if (f) return f.auf ? 'aufgegeben' : `Platz ${f.platz} · ${zeit(f.ms)}`; if (p.karte && !raum.runde.erster && !raum.runde.frei) return 'möchte die Karte'; return AN.frei === p.id ? 'wird beobachtet' : 'unterwegs'; }
  return raum.host === p.id ? 'hat den Raum geöffnet' : '';
}
let zu = false, anzT = 0;
function anzeige(voll) {
  if (!raum || !MP.on) { const l = $('mpleg'); if (l) l.style.display = 'none'; const i = $('mpinfo'); if (i) i.textContent = ''; return; }
  const nu = performance.now(); if (!voll && nu - anzT < 250) return; anzT = nu; const r = raum.runde, jetzt = uhr(), s = selbst();
  if (voll) {
    const L = $('mpleg'), touch = document.body.classList.contains('touch'), heim = touch ? $('topl') : document.body; if (L.parentNode !== heim) heim.append(L);
    L.style.display = ''; L.classList.toggle('zu', zu); L.textContent = '';
    const b = el('button'); b.type = 'button'; b.setAttribute('aria-expanded', !zu); b.title = zu ? 'Mitspieler zeigen' : 'Mitspieler einklappen'; b.tabIndex = -1;
    const k = el('span', 'mpkurz'); for (const p of rang()) k.append(symbol(p)); b.append(k); if (!zu) b.append(el('span', '', `Mitspieler · Raum ${code}`)); b.append(el('span', '', zu ? '▾' : '▴'));
    b.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); zu = !zu; merke('sm_mpleg', zu ? 1 : 0); anzeige(true); }); L.append(b);
    for (const p of rang()) L.append(zeile(p, `${ruf(p.id)}${status(p) ? ' · ' + status(p) : ''}`));
    if (s) G.punkte(s.punkte);
  }
  let t = '';
  if (raum.phase === 'waehlen') t = 'Nächster Einsatz kommt gleich …';
  else if (raum.phase === 'fahrt' && r) {
    const F = raum.spieler.filter(p => p.dabei && p.da && !p.fertig);
    if (jetzt < r.start) t = `Losfahren in ${Math.ceil((r.start - jetzt) / 1000)}`;
    else if (r.erster) t = `${F.length ? 'Noch ' + zeit(r.ende - jetzt) : ''}${s && s.dabei && !s.fertig ? ' · Karte −10' : ''}`;
    else if (jetzt < r.sicht) t = `Andere sichtbar in ${Math.ceil((r.sicht - jetzt) / 1000)} s`;
    else if (r.frei) t = 'Karte frei'; else { const n = F.filter(p => p.karte).length; t = n ? `Karte gesperrt, ${n} von ${F.length} möchten sie` : 'Karte gesperrt'; }
  }
  $('mpinfo').textContent = t;
  document.body.classList.toggle('zuschauen', AN.frei !== null);
  if (AN.frei !== null) { const p = spieler(AN.frei); if (p) { const n = $('mpzun'); n.textContent = p.name; n.style.color = FARBEN[p.farbe][1]; } }
  if (raum.phase === 'pause' && $('mpergz')) $('mpergz').textContent = `Nächster Einsatz in ${Math.max(0, Math.ceil((r.weiter - jetzt) / 1000))} s, Start am letzten Einsatzort`;
}
function ergebnis(an) {
  const E = $('mperg'); if (!an) { E.style.display = 'none'; return; } E.textContent = ''; const r = raum.runde;
  E.append(el('h2', '', `${r.ziel.str} ${r.ziel.nr}`)); const p0 = el('p'); p0.id = 'mpergz'; E.append(p0);
  const L = raum.spieler.filter(p => p.dabei).sort((a, b) => (a.fertig?.platz || 99) - (b.fertig?.platz || 99));
  for (const p of L) { const f = p.fertig, d = [f && f.platz ? `Platz ${f.platz} in ${zeit(f.ms)}, +${p.plus}` : 'nicht angekommen']; const ka = p.abzug - p.unfaelle * 5; if (ka > 0) d.push(`Karte −${ka}`); if (p.unfaelle) d.push(`${p.unfaelle} ${p.unfaelle === 1 ? 'Unfall' : 'Unfälle'} −${p.unfaelle * 5}`); E.append(zeile(p, d.join(' · '), `${p.punkte}`)); }
  E.style.display = 'block';
}
function melde(t, warn) { const m = $('mpmeld'); if (m) { m.textContent = t; m.classList.toggle('warn', !!warn); } }
function lobbyZeigen(an) { if (an) { G.startSeite('lobby'); lobby(); } else if (!MP.on) G.startSeite(raum ? 'lobby' : 'mehr'); }
function lobby() {
  if (!raum) return; const s = selbst(), chef = raum.host === ich; $('mpcode').textContent = code;
  const L = $('mpliste'); L.textContent = ''; for (const p of [...raum.spieler].sort((a, b) => a.id - b.id)) L.append(zeile(p, ruf(p.id) + (status(p) ? ' · ' + status(p) : ''), ''));
  const vs = new Set(raum.spieler.map(p => String(p.ver).split('~')[0])); if (vs.size > 1) melde('Nicht alle haben denselben Spielstand der Karte. Bitte alle einmal neu laden.', true);
  const F = $('mpfarben'); F.textContent = ''; FARBEN.forEach(([n, c], i) => { const b = el('button'); b.type = 'button'; b.style.background = c; b.title = n; b.setAttribute('aria-label', n); b.setAttribute('aria-pressed', !!s && s.farbe === i); b.disabled = raum.spieler.some(p => p.id !== ich && p.farbe === i); b.onclick = () => { merke('sm_farbe', i); sende({ t: 'farbe', f: i }); }; F.append(b); });
  const M = $('mpmodus'); M.value = raum.modus; M.disabled = !chef; for (const b of $('mpdiff').children) b.setAttribute('aria-pressed', +b.dataset.d === G.entfernung());
  $('mpstart').style.display = chef ? '' : 'none'; $('mpwart').style.display = chef ? 'none' : ''; $('mpchef').style.display = chef ? '' : 'none';
  $('mpstart').textContent = raum.spieler.length > 1 ? `Starten mit ${raum.spieler.length} Spielern` : 'Allein starten, andere kommen nach';
}
function bildLesen(datei) {   // auf dem Gerät auf 64 x 64 verkleinern (entfernt auch Ort und Kameradaten), dann nur an den Raum
  const u = URL.createObjectURL(datei), i = new Image();
  i.onload = () => { const n = Math.min(i.naturalWidth, i.naturalHeight), c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(i, (i.naturalWidth - n) / 2, (i.naturalHeight - n) / 2, n, n, 0, 0, 64, 64); URL.revokeObjectURL(u); merke('sm_bild', c.toDataURL('image/jpeg', 0.82)); bildVorschau(); sende({ t: 'bild', b: lies('sm_bild', '') }); };
  i.onerror = () => { URL.revokeObjectURL(u); melde('Dieses Bild lässt sich nicht öffnen.', true); }; i.src = u;
}
function bildVorschau() { const b = lies('sm_bild', ''); $('mpbildweg').style.display = b ? '' : 'none'; $('mpbildk').textContent = b ? 'Anderes Bild' : 'Profilbild wählen'; }

export const MP = {
  on: false, uhr, FARBEN, get schaut() { return AN.frei !== null; },
  init(g) {
    G = g; const st = el('style'); st.textContent = CSS; document.head.append(st); zu = lies('sm_mpleg', document.body.classList.contains('touch') ? '1' : '0') === '1';
    const L = el('div', 'hud'); L.id = 'mpleg'; L.style.display = 'none'; document.body.append(L); const i = el('div', 'hud'); i.id = 'mpinfo'; $('topc').append(i);
    const E = el('div'); E.id = 'mperg'; E.setAttribute('role', 'status'); document.body.append(E);
    const Z = el('div'); Z.id = 'mpzu'; const a = el('button', '', '◀'), n = el('span'), b = el('button', '', '▶'), c = el('button', '', 'Eigener Wagen'); a.setAttribute('aria-label', 'Vorheriger Spieler'); b.setAttribute('aria-label', 'Nächster Spieler'); n.id = 'mpzun'; Z.append(a, n, b, c); document.body.append(Z);
    for (const [k, f] of [[a, () => zuschauen(naechster(-1))], [b, () => zuschauen(naechster(1))], [c, () => zuschauen(null)]]) { k.type = 'button'; k.addEventListener('click', () => { f(); k.blur(); }); }
    // Startbildschirm: Name, Raum öffnen, beitreten, Lobby (Markup in index.html)
    const nm = $('spname'); if (!nm.value) nm.value = lies('sm_name', ''); nm.oninput = () => merke('sm_name', nm.value.trim().slice(0, 16));
    const ci = $('mpcodein'); ci.oninput = () => { ci.value = ci.value.toUpperCase().replace(/[^A-Z]/g, '').slice(0, 4); }; for (const x of [nm, ci]) x.addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Enter' && x === ci) $('mpbei').click(); });
    const name = () => { if (nm.value.trim()) return true; melde('Bitte zuerst deinen Namen eintragen.', true); nm.focus(); return false; };
    $('mpneu').onclick = () => { if (name()) verbinde(neuerCode(), true); };
    $('mpbei').onclick = () => { if (!name()) return; if (ci.value.length !== 4) { melde('Der Code hat vier Buchstaben.', true); ci.focus(); return; } verbinde(ci.value, false); };
    $('mpstart').onclick = () => { G.ton(); sende({ t: 'start' }); }; $('mpraus').onclick = () => verlassen();
    $('mpteil').onclick = async () => { const text = `Komm in meinen Raum bei Blaulicht-Taxi, Code ${code}`, url = location.origin + location.pathname + '?raum=' + code; try { if (navigator.share) await navigator.share({ title: 'Blaulicht-Taxi', text, url }); else { await navigator.clipboard.writeText(`${text}: ${url}`); melde('Einladung kopiert.'); } } catch (e) { if (e.name !== 'AbortError') melde(`Code zum Weitersagen: ${code}`); } };
    for (const [k, n] of MODI) { const o = el('option', '', n); o.value = k; $('mpmodus').append(o); } $('mpmodus').onchange = e => sende({ t: 'modus', m: e.target.value });
    $('mpdiff').onclick = e => { const b = e.target.closest('button'); if (b) { G.entfernung(+b.dataset.d); lobby(); } }; $('mpdist').onclick = () => G.stadtteile(); $('mpneu').disabled = $('mpbei').disabled = false;
    const fi = $('mpbild'); $('mpbildk').onclick = () => fi.click(); fi.onchange = () => { if (fi.files[0]) bildLesen(fi.files[0]); fi.value = ''; }; $('mpbildweg').onclick = () => { merke('sm_bild', ''); bildVorschau(); sende({ t: 'bild', b: '' }); }; bildVorschau();
    if (window.SM_APP && !window.SM_APP_DATEI) $('mpbildrow').style.display = 'none';   // Android-App bis 1.4 kann keine Dateiauswahl öffnen
    const q = new URLSearchParams(location.search).get('raum'); if (q && /^[A-Za-z]{4}$/.test(q)) { ci.value = q.toUpperCase(); G.startSeite('mehr'); }
    addEventListener('pagehide', () => { if (ws && !MP.on) sende({ t: 'tschuess' }); });
  },
  verlassen,
  // ---- Aufrufe aus game.js
  steht() { const r = raum && raum.runde, s = selbst(); return AN.frei !== null || !raum || raum.phase === 'pause' || (raum.phase === 'fahrt' && !!s && s.dabei && uhr() < r.start); },
  bild(dt, t) {   // je Bild
    if (!raum) return; if (UHR.da) { const d = UHR.soll - UHR.d; UHR.d += Math.abs(d) > 250 ? d : d * Math.min(1, dt * 0.5); }
    andere(dt, t); if (AN.frei !== null) { const p = spieler(AN.frei); folge(); if (p && p.fertig && waehlbar().some(q => !q.fertig)) { AN.weiterT = (AN.weiterT || 0) + dt; if (AN.weiterT > 4) { AN.weiterT = 0; zuschauen(naechster(1)); } } else AN.weiterT = 0; }
    meinePosition(); anzeige();
  },
  angekommen() {   // vom Spiel erkannt: am Einsatzort und angehalten
    meinePosition(true); sende({ t: 'da' }); AN.m = null; const nr = raum.runde.nr;
    setTimeout(() => { if (MP.on && raum && raum.phase === 'fahrt' && raum.runde.nr === nr && AN.frei === null && waehlbar().some(p => !p.fertig)) zuschauen(naechster(1)); }, 6000);
  },
  gestartet() { return !!(raum && raum.phase === 'fahrt' && raum.runde && uhr() >= raum.runde.start); },
  karteDarf() {
    const r = raum && raum.runde, s = selbst(); if (!r || raum.phase !== 'fahrt' || !s || !s.dabei || s.fertig || r.frei) return true;
    if (r.erster) { if (!s.karte) { s.karte = true; sende({ t: 'karte' }); } return true; }
    if (uhr() < r.start) { G.toast('Karte ist gesperrt'); return false; }
    if (!s.karte) { s.karte = true; sende({ t: 'karte' }); G.toast('Karte angefragt, offen erst wenn alle sie möchten'); } else G.toast('Karte ist noch gesperrt'); return false;
  },
  karteMalen(g, P) { for (const a of ANDERE.values()) { const p = spieler(a.id); if (!p || !a.sicht) continue; const [x, y] = P(a.x, a.z); g.save(); g.translate(x, y); g.rotate(-a.h); g.fillStyle = FARBEN[p.farbe][1]; g.strokeStyle = '#111'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(0, -10); g.lineTo(7, 8); g.lineTo(-7, 8); g.closePath(); g.fill(); g.stroke(); g.restore(); g.font = '700 14px "Barlow Condensed", sans-serif'; g.textAlign = 'center'; g.fillStyle = FARBEN[p.farbe][1]; g.fillText(p.name, x, y - 14); } },
  unfall(v) {   // v: eigenes Tempo beim Stoß. Wer im Stand angefahren wird, zahlt nichts, auch nicht für das Weiterrutschen
    const nu = performance.now(); if (v <= 1.5 || nu - (AN.opfer || -1e9) < 1500) { AN.opfer = nu; return; }
    if (raum && raum.phase === 'fahrt' && AN.m) sende({ t: 'unfall' });
  },
  aufgeben() { const s = selbst(); if (!raum || raum.phase !== 'fahrt' || !s || !s.dabei || s.fertig) return; const n = performance.now(); if (n - (AN.aufT || -1e9) > 3000) { AN.aufT = n; G.toast('Einsatz aufgeben? Nochmal drücken'); return; } AN.aufT = -1e9; sende({ t: 'aufgeben' }); AN.m = null; G.aufgegeben(); setTimeout(() => { if (MP.on && raum && raum.phase === 'fahrt' && AN.frei === null && waehlbar().length) zuschauen(naechster(1)); }, 600); },
  taste(e) { if (AN.frei === null) { const s = selbst(); if (e.code === 'KeyV' && s && s.fertig && waehlbar().length) { zuschauen(naechster(1)); return true; } return false; } if (['ArrowLeft', 'KeyA'].includes(e.code)) { zuschauen(naechster(-1)); return true; } if (['ArrowRight', 'KeyD'].includes(e.code)) { zuschauen(naechster(1)); return true; } return false; },
  get imRaum() { return !!raum; },
  verkehr: VK, _test: { G: () => G, trennen: () => ws && ws.close(), ANDERE, AN, UHR, raum: () => raum, zuschauen, sende, ich: () => ich }
};
