// Ereignisse auf Streife (Nutzer 29.12.2026): In der Pause der Kampagne tauchen am Straßenrand Pannen, Hindernisse, Unfälle und Leute mit Fragen auf.
// Daneben anhalten und den Knopf (Taste K) drücken: melden oder selbst erledigen. Dafür gibt es wenige Punkte, Einsätze lohnen sich immer mehr.
// Leute, Wagen, Zusammenstöße und das Ausweichen des Verkehrs übernimmt szenen.js (SZ.extra), Aussteigen und Laufwege kommen aus fahndung.js.
import { ereignisse } from './ideen.js';   // eigene Ideen (Nutzer 30.12.)
import * as THREE from 'three';
import { SZ, BAU } from './szenen.js';
import { FAHND, umweg, schneidet } from './fahndung.js';
import { SELTEN } from './einsaetze.js';
const PI = Math.PI, NAH = 13, wahl = a => a[Math.floor(Math.random() * a.length)], klemm = (v, a, b) => Math.max(a, Math.min(b, v)), weich = t => { t = klemm(t, 0, 1); return t * t * (3 - 2 * t); }, wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
const el = (n, k, t) => { const e = document.createElement(n); if (k) e.className = k; if (t !== undefined) e.textContent = t; return e; };
let X = null, F = null;   // Zugänge aus game.js; F = die der Fahndungen
const RAND = 1.07;        // Abstand von der Mitte der Szene (Wagen am rechten Rand) zum Bordstein

// ------------------------------------------------------------ Fahrzeuge der Helfer, Front bei -z
const { K, Z, platte, viereck, bogen, raeder } = BAU, DUNKEL = '#1b232d';
function fahrerhaus(lack, v, kopf, B, H, achse) {
  const l = [platte([[kopf, 0.5], [kopf, H], [v + 0.3, H], [v, 1.4], [v, 0.45], ...bogen(achse, 0.52, 0.45)], B, 0, lack), viereck([-B * 0.46, 1.45, v - 0.006], [B * 0.46, 1.45, v - 0.006], [B * 0.44, H - 0.2, v + 0.24], [-B * 0.44, H - 0.2, v + 0.24], DUNKEL)];
  for (const s of [-1, 1]) { const x = s * (B / 2 + 0.006); l.push(viereck([x, 1.45, kopf - 0.3], [x, H - 0.25, kopf - 0.3], [x, H - 0.25, v + 0.42], [x, 1.45, v + 0.2], DUNKEL), viereck([x, 1.45, v + 0.2], [x, H - 0.25, v + 0.42], [x, H - 0.25, kopf - 0.3], [x, 1.45, kopf - 0.3], DUNKEL), K(0.12, 0.42, 0.1, s * (B / 2 + 0.1), 1.95, v + 0.1, '#1d1f22'), K(0.34, 0.18, 0.05, s * B * 0.36, 0.8, v - 0.01, '#eef2f4')); }
  l.push(K(B, 0.28, 0.14, 0, 0.5, v + 0.02, '#2a2d31'), K(0.9, 0.2, 0.04, 0, 1.05, v - 0.005, '#15181c'), K(0.52, 0.11, 0.02, 0, 0.55, v - 0.06, '#f2f2f2')); return l;
}
const heck = (W, h, y) => [K(W - 0.1, 0.16, 0.12, 0, 0.55, h - 0.05, '#2a2d31'), K(0.52, 0.11, 0.02, 0, 0.56, h + 0.02, '#f2f2f2'), ...[-1, 1].map(s => K(0.24, 0.13, 0.05, s * (W / 2 - 0.2), y, h + 0.01, '#a3121a'))];
const BETT = { y: 0.98, h: 3.9, rampe: 2.6, auto: 1.05 };   // Plateau des Abschleppwagens: Höhe, hinteres Ende, Länge der Auffahrschiene, Platz des Wagens darauf
const HELFER = {
  schlepper: { L: 7.8, W: 2.3, licht: [[0, 2.82, -2.9]], schild: ['Abschleppdienst', '#e8b21c', '#1b1c1f', 2.1, 0.68, 0.9], bau() {
    const v = -3.9, h = 3.9, kopf = v + 1.9, W = 2.3, l = [...fahrerhaus('#e8b21c', v, kopf, 2.2, 2.6, v + 1.15), K(W, 0.12, h - kopf - 0.1, 0, BETT.y - 0.06, (h + kopf) / 2 + 0.05, '#8b9197'), K(0.9, 0.26, 6.2, 0, 0.7, 0.6, '#2a2d31'), K(1.9, 0.9, 0.1, 0, 1.45, kopf + 0.16, '#5d6268')];
    for (const s of [-1, 1]) l.push(K(0.07, 0.16, h - kopf - 0.1, s * (W / 2 - 0.035), BETT.y + 0.05, (h + kopf) / 2 + 0.05, '#e8b21c'), K(0.06, 0.42, 3.0, s * (W / 2 - 0.05), 0.68, 0.35, '#e8b21c')); return [...l, ...heck(W, h, 0.72), ...raeder(W, [v + 1.15, h - 1.5], 0.44, 1)]; } },
  bauhof: { L: 6.4, W: 2.1, licht: [[-0.6, 2.56, -2.3], [0.6, 2.56, -2.3]], schild: ['Straßendienst', '#e8730c', '#ffffff', 1.9, 1.12, 1.35], bau() {
    const v = -3.2, h = 3.2, kopf = v + 1.8, W = 2.1, m = (h + kopf) / 2 + 0.05, L = h - kopf - 0.1, l = [...fahrerhaus('#e8730c', v, kopf, 2.0, 2.4, v + 1.05), K(W, 0.1, L, 0, 0.88, m, '#6b7076'), K(0.8, 0.24, 5, 0, 0.7, 0.5, '#2a2d31'), K(W, 0.42, 0.05, 0, 1.12, h - 0.03, '#e8730c'), K(W, 0.9, 0.05, 0, 1.36, kopf + 0.1, '#c9650b')];
    for (const s of [-1, 1]) l.push(K(0.05, 0.42, L, s * (W / 2 - 0.025), 1.12, m, '#e8730c')); for (const [x, z] of [[-0.6, -0.6], [-0.6, -0.1], [-0.2, -0.6]]) l.push(Z(0.03, 0.16, 0.5, x, 1.18, z, '#ff5a12'), Z(0.09, 0.11, 0.09, x, 1.2, z, '#f4f4f4')); l.push(K(0.05, 0.05, 1.6, 0.5, 1.0, 1.2, '#b58d55'), K(0.6, 0.35, 0.8, 0.55, 1.1, -0.3, '#4b5057')); return [...l, ...heck(W, h, 0.72), ...raeder(W, [v + 1.05, h - 1.3], 0.4, 1)]; } },
  feuerwehr: { L: 8.0, W: 2.45, blau: 1, licht: [[-0.8, 3.0, -3.2], [0.8, 3.0, -3.2], [-0.95, 3.28, 3.7], [0.95, 3.28, 3.7]], schild: ['Feuerwehr', '#c8141c', '#ffffff', 2.3, 2.5, 1.2], bau() {
    const v = -4, h = 4, kopf = v + 2.3, W = 2.45, r = '#c8141c', m = (h + kopf) / 2 + 0.03, L = h - kopf - 0.06, l = [...fahrerhaus(r, v, kopf, 2.4, 2.85, v + 1.3), K(W, 1.75, L, 0, 2.2, m, r), K(W, 0.7, 1.5, 0, 1.0, kopf + 0.9, r), K(W, 0.7, 1.3, 0, 1.0, h - 0.68, r), K(1.0, 0.3, L, 0, 0.75, m, '#2a2d31')];
    for (const s of [-1, 1]) { l.push(K(0.016, 0.2, L, s * W / 2, 1.5, m, '#f3f3ee')); for (const z of [-1.0, 0.45, 2.0]) l.push(K(0.014, 0.62, 1.2, s * W / 2, 1.98, z, '#b9bec4')); l.push(K(0.05, 0.06, 4.4, s * 0.22 + 0.4, 3.2, 1.2, '#b9bec4')); } for (let i = 0; i < 11; i++) l.push(K(0.44, 0.04, 0.05, 0.4, 3.2, -0.8 + i * 0.4, '#a3a9b0'));
    l.push(K(1.7, 1.4, 0.04, 0, 2.2, h + 0.005, '#b9bec4')); return [...l, ...heck(W, h, 1.2), ...raeder(W, [v + 1.3, h - 1.95], 0.48, 1)]; } }
};
const netze = {}; let blau = null;
function helferBauen(art) {
  const A = HELFER[art], g = new THREE.Group(), w = BAU.X(); netze[art] = netze[art] || X.merge(A.bau()); blau = blau || new THREE.MeshBasicMaterial({ color: '#3b6bff' });
  const k = new THREE.Mesh(netze[art], w.lack); k.castShadow = true; g.add(k); for (const [x, y, z] of A.licht) { const m = new THREE.Mesh(w.wuerfel, A.blau ? blau : w.warn); m.scale.set(A.blau ? 0.5 : art === 'schlepper' ? 1.3 : 0.26, 0.17, 0.24); m.position.set(x, y, z); g.add(m); }
  const [t, bg, fg, br, hy, hz] = A.schild; for (const s of [-1, 1]) { const m = new THREE.Mesh(w.ebene, BAU.schild(t, bg, fg)); m.scale.set(br, br * 112 / 512, 1); m.position.set(s * (A.W / 2 + 0.018), hy, hz); m.rotation.y = s * PI / 2; g.add(m); }
  if (art === 'schlepper') { const L = Math.hypot(BETT.rampe, BETT.y); g.rampe = new THREE.Mesh(X.merge([-0.72, 0.72].map(x => K(0.5, 0.05, L, x, BETT.y / 2 - 0.02, BETT.h + BETT.rampe / 2, '#a5abb1', 0, Math.atan2(BETT.y, BETT.rampe)))), w.lack); g.rampe.visible = false; g.add(g.rampe); }
  X.scene.add(g); return g;
}

// ------------------------------------------------------------ Bausteine einer Szene. a = in Fahrtrichtung, b = nach rechts zum Gehweg; b 0 = Wagen am Rand
function pkw(s, a, b, dh = 0, { warn = true, model } = {}) {
  const M = X.modelle(), i = model ?? X.modell(), md = M[i], [x, z] = s.W(a, b), h = s.dreh(1, 0) + dh, g = new THREE.Group(), k = new THREE.Mesh(md.body, md.farbig(X.lackfarbe())); k.castShadow = true; g.add(k);
  if (warn) for (const u of [-1, 1]) for (const v of [-1, 1]) { const m = new THREE.Mesh(BAU.X().wuerfel, BAU.X().warn); m.scale.set(0.14, 0.07, 0.12); m.position.set(u * md.W * 0.34, md.H > 1.6 ? 0.95 : 0.78, v * (md.L / 2 - (v < 0 ? 0.1 : 0.03))); g.add(m); }
  const hoe = (u, v) => { const c = Math.cos(h), q = Math.sin(h); return s.hoehe(x - q * u + c * v, z - c * u - q * v); }, r = md.W * 0.42, q = md.L * 0.3, l = (hoe(q, -r) + hoe(-q, -r)) / 2, re = (hoe(q, r) + hoe(-q, r)) / 2, y = (l + re) / 2;   // auch halb auf dem Gehweg
  g.rotation.order = 'YXZ'; g.position.set(x, y, z); g.rotation.set(0, h, Math.atan2(re - l, r * 2)); X.scene.add(g); const o = { x, z, h, l: md.L / 2, w: md.W / 2, y, g, md }; s.autos.push(o); return o;
}
function klotz(s, geo, a, b, l, w, dh = 0) {   // Gegenstand auf der Fahrbahn oder am Rand, an dem man hängen bleibt
  const [x, z] = s.W(a, b), h = s.dreh(1, 0) + dh, y = s.hoehe(x, z), g = new THREE.Mesh(geo, BAU.X().lack); g.castShadow = true; g.position.set(x, y, z); g.rotation.y = h; X.scene.add(g); const o = { x, z, h, l, w, y, g }; s.autos.push(o); return o;
}
const steht = (s, p, folge, blick, o = {}) => { const ab = new BAU.Ablauf(p, blick); for (const [d, po, b] of folge) ab.steh(d, po, b || blick); return s.person(ab, { winkt: true, ...o }); };
function geht(s, p, ab) { p.ab = ab; p.dt = -(SZ.uhr + s.t0 - s.halt); }   // neuer Ablauf ab jetzt
const wo = (s, p) => { const [a, b] = s.lok(p.x, p.z); return [a, b]; };
const KISTE = ['#b98a56', '#a97a48', '#8a6238'];
const DING = {
  ast: () => X.merge([Z(0.07, 0.13, 3.0, 0, 0.16, 0, '#5a4332', 0.35, 0, PI / 2 - 0.05, 8), Z(0.03, 0.06, 1.3, 0.75, 0.35, -0.35, '#5a4332', 0.9, 0, PI / 2 - 0.5, 6), Z(0.03, 0.05, 1.1, -0.4, 0.3, 0.45, '#66503c', -0.7, 0, PI / 2 + 0.4, 6), ...Array.from({ length: 13 }, (_, i) => { const g = new THREE.SphereGeometry(0.26 + (i % 3) * 0.07, 6, 5); g.scale(1.25, 0.7, 1); return X.colored(X.at(g, 0.35 + (i * 0.37 % 1.35), 0.2 + (i % 4) * 0.13, -0.75 + (i * 0.53 % 1.5)), ['#4a6b35', '#3f5d2d', '#587a3e'][i % 3]); })]),
  ladung: () => X.merge([...[[-0.5, -0.8, 0.3, 0.6], [0.45, -0.35, 1.1, 0.5], [-0.35, 0.35, -0.4, 0.55], [0.6, 0.75, 0.2, 0.45], [-0.1, 1.25, 0.8, 0.4]].flatMap(([x, z, r, q], i) => [K(q, q * 0.75, q * 0.85, x, q * 0.375, z, KISTE[i % 3], r), K(q + 0.006, 0.012, 0.08, x, q * 0.75 - 0.004, z, '#d8c49a', r)]), K(1.2, 0.14, 0.8, 0.1, 0.07, -1.45, '#a8865a', 0.35), K(0.35, 0.03, 0.3, -0.75, 0.02, -0.1, '#efece4', 0.7), K(0.3, 0.03, 0.25, 0.15, 0.02, 0.1, '#efece4', 1.9)]),
  bauzaun: () => X.merge([K(2.0, 0.05, 0.05, 0, 0.1, -0.9, '#b9bec4', 0.4), K(2.0, 0.05, 0.05, 0, 0.1, 0.9, '#b9bec4', 0.4), ...[-1, 1].map(s => K(0.05, 0.05, 1.8, s * 0.95 * Math.cos(0.4), 0.1, -s * 0.95 * Math.sin(0.4), '#b9bec4', 0.4)), ...Array.from({ length: 9 }, (_, i) => K(0.018, 0.018, 1.8, (i - 4) * 0.21 * Math.cos(0.4), 0.1, -(i - 4) * 0.21 * Math.sin(0.4), '#9aa0a6', 0.4)), K(0.6, 0.16, 0.24, 0.9, 0.08, 1.0, '#8f8b84', 0.6)])
};
const geos = {}, ding = n => geos[n] || (geos[n] = DING[n]());

// ------------------------------------------------------------ Die Ereignisse. platz: freie Strecke hinter und vor der Szene in m; helfer = wer nach der Meldung kommt
const ARTEN = {
  panne: { n: 'Autopanne', p: 20, xp: 10, knopf: 'Abschlepper rufen', hinten: 12, vorn: 19, helfer: 'schlepper',
    bau(s, e) { e.auto = pkw(s, 0, 0); const b = RAND + 0.85, p = s.gehweg([[-0.8, b]], 0.3) ? [-0.8, b] : [-e.auto.l - 0.9, 0.2]; e.fahrer = steht(s, p, [[7, 'handy'], [5, 'steh'], [6, 'handy']], [-0.8, -3]); X.kasten(e.B, () => X.dreieck(s.W(-10.5, 0), s.dreh(1, 0))); return true; },
    funk: o => [`Pannenfahrzeug${o}. Wir brauchen hier einen Abschlepper.`, 'Verstanden, Abschlepper ist unterwegs.'], was: 'Abschlepper ist bestellt' },
  hindernis: { n: 'Hindernis auf der Fahrbahn', p: 15, xp: 8, knopf: 'Hindernis melden', hinten: 16, vorn: 5, helfer: 'bauhof',
    bau(s, e) { const [n, t, l, w] = wahl([['ast', 'Abgebrochener Ast', 0.9, 1.3], ['ladung', 'Verlorene Ladung', 1.6, 0.85], ['bauzaun', 'Umgewehter Bauzaun', 1.0, 1.0]]); e.titel = t; e.ding = klotz(s, ding(n), 0, -0.45, l, w); return true; },
    funk: (o, e) => [`Verkehrsbehinderung${o}. ${e.titel} auf der Fahrbahn.`, 'Verstanden, der Straßendienst kümmert sich.'], was: 'Straßendienst ist unterwegs' },
  brand: { n: 'Brennender Müllcontainer', p: 25, xp: 12, knopf: 'Feuerwehr rufen', hinten: 16, vorn: 5, helfer: 'feuerwehr',
    bau(s, e) { const b = RAND + 0.95; if (!s.gehweg([[-1.2, b], [0, b], [1.2, b], [0, b + 0.3]], 0.35, 0.3)) return false; const [x, z] = s.W(0, b), h = s.dreh(0, 1); X.kasten(e.B, () => { e.c = SELTEN.container([x, z], h); }); e.c.g.position.y = s.hoehe(x, z); e.feuer = 1; s.autos.push({ x, z, h, l: 0.52, w: 0.7, y: e.c.g.position.y, g: e.c.g, rand: 1 });
      if (s.gehweg([[-4.6, b]], 0.3)) steht(s, [-4.6, b], [[8, 'zeig'], [5, 'handy'], [6, 'zeig']], [0, b]); return true; },
    funk: o => [`Brennender Müllcontainer${o}. Schick uns bitte die Feuerwehr.`, 'Verstanden, Feuerwehr rollt.'], was: 'Feuerwehr ist alarmiert' },
  parker: { n: 'Auto blockiert den Gehweg', p: 15, xp: 8, knopf: 'Falschparker aufschreiben', hinten: 5, vorn: 5, amt: { m: 'notes', t: 5, r: 0, satz: 'So geht das nicht. Der bekommt einen Zettel hinter den Wischer.' },
    bau(s, e) { const b = RAND + 0.25; for (let a = -2.4; a <= 2.4; a += 0.8) for (const q of [b - 0.8, b, b + 0.95]) if (!s.frei(a, q, 0.3)) return false; e.auto = pkw(s, 0, b, 0, { warn: false }); e.ziel = [e.auto.x, e.auto.z]; if (Math.random() < 0.6 && s.gehweg([[-3.6, b + 0.4]], 0.3)) { steht(s, [-3.6, b + 0.4], [[6, 'zeig'], [5, 'rede']], [0, b]); s.ding('kinderwagen', { a: -4.4, b: b + 0.95, h: s.dreh(1, 0), fuss: 0.6 }); } return true; }, was: 'Verwarnung geschrieben' },
  unfall: { n: 'Blechschaden', p: 25, xp: 12, knopf: 'Unfall aufnehmen', hinten: 10, vorn: 5, amt: { m: 'notes', t: 8, r: 1.15, satz: 'Guten Tag. Ist jemand verletzt? Dann einmal die Papiere bitte.' },
    bau(s, e) { const v = pkw(s, 0, 0), M = X.modelle(); let i = X.modell(); for (let k = 0; k < 9 && M[i].H > 1.8; k++) i = X.modell(); const h = pkw(s, -v.l - M[i].L / 2 + 0.06, -0.22, 0.09, { model: i }), b = RAND + 0.8, q = -v.l; let l = [[q - 0.55, b], [q + 0.55, b]]; if (!s.gehweg(l, 0.3)) l = [[v.l + 0.9, -0.1], [v.l + 2.0, 0.1]];
      const p = l.map((o, k) => steht(s, o, k ? [[4, 'rede'], [5, 'hoer'], [4, 'zeig', [q, 0]]] : [[4, 'hoer2'], [5, 'rede'], [4, 'hoer2']], l[1 - k])); e.hinten = h; e.ziel = s.W(...l[0]); e.leute = p; X.kasten(e.B, () => X.dreieck(s.W(-13, 0), s.dreh(1, 0))); return true; }, was: 'Unfall aufgenommen' },
  hund: { n: 'Entlaufener Hund', p: 20, xp: 10, knopf: 'Hund einfangen', hinten: 3, vorn: 3, amt: { m: 'kneel', t: 4, r: 0.8, satz: 'Na, wer bist du denn? Komm mal mit, wir suchen dein Herrchen.' },
    bau(s, e) { const b = RAND + 0.9; if (!s.gehweg([[0, b], [1.2, b], [-1.2, b]], 0.3)) return false; const [x, z] = s.W(0, b); e.hund = { g: X.hund(), x, z, h: s.dreh(1, 0), ph: 0, a0: 0, b }; e.ziel = [x, z]; return true; }, was: 'Hund eingefangen' },
  auskunft: { n: 'Jemand sucht den Weg', p: 20, xp: 10, knopf: 'Weg erklären', hinten: 3, vorn: 3, frage: 1,
    bau(s, e) { const b = RAND + 0.6; if (!s.gehweg([[0, b]], 0.3)) return false; e.wer = steht(s, [0, b], [[4, 'winkArm'], [3, 'steh'], [4, 'handy']], [-1, -3]); return true; }, was: 'Weg richtig erklärt' }
};
Object.assign(ARTEN, ereignisse({ RAND, steht, geht, wo, BAU, klotz, X: () => X }));

// ------------------------------------------------------------ Fahrweg der Helfer: gut 130 m heran, an der Szene vorbei oder dahinter an den Rand, danach weiter
let rein = null;
function bahn(i, dir, sd) {   // Punkte je Meter in der eigenen Spur [x, y, z]; i0 = Höhe der Szene
  const { E, out } = X.netz(), geht = j => E[j].L > 0.5 && !E[j].lg && !E[j].blocked, gerade = (a, b) => a.dx * b.dx + a.dz * b.dz;
  if (!rein) { rein = new Map(); E.forEach((e, j) => { if (e.blocked) return; const add = (n, q) => { let l = rein.get(n); if (!l) rein.set(n, l = []); l.push(q); }; add(e.t, [j, 1]); if (!e.ow) add(e.f, [j, -1]); }); }
  const v = [[i, dir]], n = [[i, dir]]; let L = sd;
  while (L < 135) { const [j, d] = v[0], e = E[j], a = X.punkt(e, Math.min(2, e.L / 2), d), l = (rein.get(d > 0 ? e.f : e.t) || []).filter(q => !v.some(w => w[0] === q[0]) && geht(q[0]) && X.darf(q[0], j)).map(q => [gerade(X.punkt(E[q[0]], Math.max(0, E[q[0]].L - 2), q[1]), a), q]).sort((x, y) => y[0] - x[0])[0]; if (!l || l[0] < -0.2) break; v.unshift(l[1]); L += E[l[1][0]].L; }
  const vor = L; L = E[i].L - sd;
  while (L < 280) { const [j, d] = n[n.length - 1], e = E[j], a = X.punkt(e, Math.max(0, e.L - 2), d), l = (out.get(d > 0 ? e.t : e.f) || []).filter(q => !n.some(w => w[0] === q[0]) && geht(q[0]) && X.darf(j, q[0])).map(q => [gerade(a, X.punkt(E[q[0]], Math.min(2, E[q[0]].L / 2), q[1])), q]).sort((x, y) => y[0] - x[0])[0]; if (!l || l[0] < -0.2) break; n.push(l[1]); L += E[l[1][0]].L; }
  let P = []; let rest = 0; for (const [j, d] of [...v, ...n.slice(1)]) { const e = E[j], o = X.spur(e); let t = rest; for (; t < e.L; t++) { const q = X.punkt(e, t, d); P.push([q.x - q.dz * o, q.y || 0, q.z + q.dx * o]); } rest = t - e.L; }
  const W = 5; for (let r = 0; r < 2; r++) P = P.map((_, k) => { const m = Math.min(W, k, P.length - 1 - k), s = [0, 0, 0]; for (let u = k - m; u <= k + m; u++) for (let c = 0; c < 3; c++) s[c] += P[u][c]; return s.map(q => q / (2 * m + 1)); });
  return { P, i0: Math.round(vor) };
}
const punktAuf = (P, u) => { u = klemm(u, 0, P.length - 1.001); const i = Math.floor(u), f = u - i; return [0, 1, 2].map(c => P[i][c] + (P[i + 1][c] - P[i][c]) * f); };
class Fahrt {   // Helferfahrzeug: a = Lage seiner Mitte zur Szene
  constructor(e, art) {
    const s = e.s, w = e.weg; this.e = e; this.art = art; this.A = HELFER[art]; this.P = w.P; let d = 1e9; for (let i = Math.max(0, w.i0 - 15); i < Math.min(w.P.length, w.i0 + 15); i++) { const q = Math.hypot(w.P[i][0] - s.x, w.P[i][2] - s.z); if (q < d) { d = q; this.i0 = i; } }
    this.spur = s.lok(w.P[this.i0][0], w.P[this.i0][2])[1]; this.a = Math.max(-this.i0, -130); this.v = 8; this.halt = art === 'schlepper' ? 13 : -10; this.stau = 0; this.fort = false; this.da = false;
    const vb = Math.min(this.spur, -(0.95 + 0.45 + 1.2)), l = null; this.key = art === 'schlepper' ? [[-24, l], [-8, vb], [6, vb], [13, -0.12], [14, -0.12], [27, l]] : [[-27, l], [-13, 0], [-9, 0], [6, l]];
    this.g = helferBauen(art); this.o = { x: 0, z: 0, h: 0, l: this.A.L / 2, w: this.A.W / 2, y: 0, g: this.g }; s.autos.push(this.o); this.setzen();
  }
  quer(a) { const g = this.grund(a), u = this.aus; if (!u) return g; const n = a < u.a ? (a - u.von) / Math.max(1, u.a - 3 - u.von) : (u.b + 11 - a) / 7; return g + (u.li ? Math.min(0, u.q - g) : Math.max(0, u.q - g)) * weich(n); }   // im Bogen um stehende Wagen herum
  lage(o) { let d = 1e9, a = 0, q = 0; for (let k = this.a; k < this.a + 34; k += 0.5) { const p = punktAuf(this.P, this.i0 + k), m = punktAuf(this.P, this.i0 + k - 1), dx = p[0] - m[0], dz = p[2] - m[2], l = Math.hypot(dx, dz) || 1, x = o.x - p[0], z = o.z - p[2], e = Math.hypot(x, z); if (e < d) { d = e; a = k; q = (-x * dz + z * dx) / l; } } return { a, q, d }; }
  vorbei(o) {   // Bogen planen, auch um die Wagen, die dahinter stehen; false = der Streifenwagen steht genau auf dem Platz des Abschleppers
    const u = this.aus; if (u && this.a < u.b + 14) return true; this.aus = null; const w = this.lage(o); if (this.wer === 'ich' && this.art === 'schlepper' && !this.fort && w.a > 3 && w.a < 24) return false;
    const li = w.q > -1 || Math.abs(w.a) < 16; let a = w.a, b = w.a, q = w.q; const mehr = [F.st, ...X.autos().filter(c => Math.abs(c.v || 0) < 0.5)].map(c => this.lage({ x: c.x + (c.kx || 0), z: c.z + (c.kz || 0) })).filter(m => m.d < 2.4).sort((m, n) => m.a - n.a);
    for (const m of mehr) if (m.a > b && m.a < b + 16 && (this.fort || this.art !== 'schlepper' || m.a < 3)) { b = m.a; q = li ? Math.min(q, m.q) : Math.max(q, m.q); } this.aus = { a, b, li, q: q + (li ? -3 : 3), von: this.a + 2.2 }; return true;
  }
  grund(a) { const k = this.key, w = q => q[1] === null ? 0 : q[1] - this.spur; if (a <= k[0][0]) return 0; for (let i = 1; i < k.length; i++) if (a < k[i][0]) return w(k[i - 1]) + (w(k[i]) - w(k[i - 1])) * weich((a - k[i - 1][0]) / (k[i][0] - k[i - 1][0])); return 0; }
  ort(a) { const u = this.i0 + a, p = punktAuf(this.P, u), q = punktAuf(this.P, u + 1), r = punktAuf(this.P, u - 1), dx = q[0] - r[0], dz = q[2] - r[2], l = Math.hypot(dx, dz) || 1, b = this.quer(a); return [p[0] - dz / l * b, p[1], p[2] + dx / l * b]; }
  setzen() { const v = this.ort(this.a + 2.2), h = this.ort(this.a - 2.2), o = this.o; o.x = (v[0] + h[0]) / 2; o.z = (v[2] + h[2]) / 2; o.y = 0.08 + (v[1] + h[1]) / 2; o.h = Math.atan2(-(v[0] - h[0]), -(v[2] - h[2])); this.g.rotation.order = 'YXZ'; this.g.position.set(o.x, o.y, o.z); this.g.rotation.set(Math.atan2(v[1] - h[1], 4.4), o.h, 0); }
  frei() {   // Strecke bis zum nächsten Hindernis in der eigenen Bahn
    const L = this.A.L / 2; let best = 1e9, wer = '', wen = null; const st = F.st, l = this.geist > 0 ? [] : [[st.x, st.z, F.masse()[0], 'ich']]; if (!(this.geist > 0)) for (const c of X.autos()) l.push([c.x + (c.kx || 0), c.z + (c.kz || 0), 2.2, 'npc']);
    for (const [x, z, r, n] of l) { if (Math.hypot(x - this.o.x, z - this.o.z) > 26) continue; for (let d = L; d < L + 14; d += 1) { const p = this.ort(this.a + d); if (Math.hypot(p[0] - x, p[2] - z) < 1.9 + (n === 'ich' ? 0.3 : 0)) { if (d - L - r < best) { best = d - L - r; wer = n; wen = { x, z }; } break; } } }
    this.wer = wer; this.wen = wen; return Math.max(0, best);
  }
  bild(dt) {
    if (this.g.rampe) this.g.rampe.visible = this.laden; const st = F.st;
    if (!this.da || this.fort) {
      const rest = this.fort ? 1e9 : this.halt - this.a, f = this.frei(); let v = Math.min(this.fort || rest > 40 ? 11 : 9, Math.sqrt(Math.max(0, 2 * 1.7 * rest)), Math.sqrt(2 * 3 * Math.max(0, f - (this.wer === 'ich' ? 5 : 1.2)))); if (Math.abs(this.a) < 25) v = Math.min(v, 6);
      this.stau = v < 0.3 && rest > 0.5 ? this.stau + dt : f > 6 ? 0 : this.stau; this.geist = (this.geist || 0) - dt; if (this.stau > (this.wer === 'npc' ? 7 : 14) && !this.bitte) this.geist = 6;   // stehen beide fest, fährt der Helfer nach 7 s weiter
       this.v += klemm(v - this.v, -7 * dt, 2.2 * dt); this.a += this.v * dt; this.setzen();
      if (this.stau > 2.5 && (this.wer === 'npc' || Math.abs(st.v) < 0.5) && (this.fort || this.art === 'schlepper' || rest >= 32) && !this.vorbei(this.wen || st) && this.wer === 'ich' && !this.bitte) { this.bitte = true; EREIG.melde('Bitte Platz machen', 'Der Abschlepper braucht den Platz vor dem Pannenwagen'); }
      if (!this.fort && (rest < 0.25 || this.art !== 'schlepper' && this.stau > 3 && this.wer === 'ich' && rest < 32)) { this.da = true; this.v = 0; this.t = 0; this.e.A.helfer && this.ankunft(); }   // steht der Streifenwagen im Weg, hält der Helfer dahinter
    } else { this.t += dt; this.arbeit(dt); }
    if (this.fort && (this.i0 + this.a > this.P.length - 4 || Math.hypot(this.o.x - st.x, this.o.z - st.z) > 230)) return false; return true;
  }
  helfen(ziel, sek, haltung, blick, versatz, kleid) {   // Mitarbeiter steigt aus, geht zum Ziel, arbeitet und steigt wieder ein
    const s = this.e.s, v = [Math.min(this.a + this.A.L / 2 - 1.2, ziel[0] - 1.5), this.A.W / 2 + 0.45], p0 = [v[0], versatz > 0 ? v[1] : -v[1]], l = versatz > 0 ? [ziel] : [[Math.max(p0[0], this.a + this.A.L / 2 + 0.5), p0[1]], ziel], ab = new BAU.Ablauf(p0, ziel).geh(l, { v: 1.7 }); const an = ab.T; ab.steh(sek, haltung, blick).geh([...l.slice(0, -1).reverse(), p0], { v: 1.5 }); this.bis = Math.max(this.bis || 0, ab.T); ab.steh(9999, 'steh', null, { weg: 1 }); const p = s.person(ab, kleid); geht(s, p, ab); return an;
  }
  ankunft() {
    const e = this.e, s = e.s; this.bis = 0;
    if (this.art === 'schlepper') { const p = wo(s, e.fahrer), b = RAND + 0.7, ab = new BAU.Ablauf(p, [9, 0]).geh([[Math.max(p[0] + 0.5, e.auto.l + 0.6), Math.max(p[1], b)], [this.a - 1, b + 0.2], [this.a + 2.7, b + 0.1]], { v: 1.5 }); this.bis = Math.max(11, ab.T + 0.5); ab.steh(9999, 'steh', null, { weg: 1 }); geht(s, e.fahrer, ab); this.laden = true; this.von = 0; }
    if (this.art === 'bauhof') { this.weg = this.helfen([-1.5, 0.1], 6, 'greif', [0, -0.4], 1, BAU.KLEID.muell) + 5; this.helfen([-1.4, -1.0], 6, 'heb', [0, -0.4], -1, BAU.KLEID.muell); }
    if (this.art === 'feuerwehr') { const k = { top: '#1f2734', pants: '#1f2734' }, b = RAND + 0.6; this.weg = this.helfen([-3.0, b - 0.5], 9, 'trag2', [0, b + 0.3], 1, k); this.strahl = e.s.leute[e.s.leute.length - 1]; this.helfen([-2.6, -0.6], 9, 'zeig', [0, b], -1, k); }
  }
  arbeit(dt) {
    const e = this.e, s = e.s, t = this.t;
    if (this.art === 'schlepper') {   // Wagen über die Schienen auf das Plateau ziehen
      const o = e.auto, H = a => { const k = this.a - BETT.h - BETT.rampe; return klemm((a - k) / BETT.rampe, 0, 1) * BETT.y; }, ziel = this.a - BETT.auto, u = klemm((t - 2) / 8, 0, 1), a = ziel * (u < 0.1 ? u * u * 5 : u > 0.9 ? 1 - (1 - u) ** 2 * 5 : 0.05 + (u - 0.1) * 1.125) , yv = H(a + 1.35), yh = H(a - 1.35), [x, z] = s.W(a, this.quer(this.a) + this.spur), y0 = this.o.y; Object.assign(o, { x, z }); o.g.position.set(x, y0 + (yv + yh) / 2, z); o.g.rotation.set(Math.atan2(yv - yh, 2.7), s.dreh(1, 0), 0, 'YXZ');
      if (u >= 1 && !this.last) { this.last = true; this.laden = false; s.autos.splice(s.autos.indexOf(o), 1); this.g.add(o.g); o.g.position.set(0, BETT.y, BETT.auto); o.g.rotation.set(0, 0, 0); }
    }
    if (this.art === 'bauhof' && t > this.weg && e.ding.g.visible) { e.ding.g.visible = false; s.autos.splice(s.autos.indexOf(e.ding), 1); }
    if (this.art === 'feuerwehr') { const an = t > this.weg && t < this.weg + 8.5; if (an && !this.w) { const g = new THREE.ConeGeometry(0.3, 2.6, 10, 1, true); g.rotateX(PI / 2); g.translate(0, 0, -1.35); this.w = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: '#dcefff', transparent: true, opacity: 0.45, depthWrite: false, side: THREE.DoubleSide })); X.scene.add(this.w); } if (this.w) { const p = this.strahl; this.w.visible = an; this.w.position.set(p.x - Math.sin(p.h) * 0.45, p.gy + 1.05, p.z - Math.cos(p.h) * 0.45); this.w.rotation.set(0.06, p.h, 0, 'YXZ'); } if (t > this.weg) e.feuer = Math.max(0, 1 - (t - this.weg) / 7); }
    if (t > this.bis + 0.5) { this.fort = true; this.v = 0; this.stau = 0; if (this.w) this.w.visible = false; }
  }
  weggeben() { const l = this.e.s.autos, i = l.indexOf(this.o); if (i >= 0) l.splice(i, 1); X.scene.remove(this.g); if (this.w) { X.scene.remove(this.w); this.w.geometry.dispose(); this.w.material.dispose(); } }
}

// ------------------------------------------------------------ Frage nach dem Weg: Richtung in Luftlinie, von der eigenen Fahrtrichtung aus
const RICHT = ['Geradeaus', 'Rechts', 'Hinter uns', 'Links'];
let namen = null;
function wegfrage() {
  const st = F.st, W = X.welt(); if (!namen) { namen = new Map(); W.streets.forEach((s, i) => { const a = (W.addr || {})[s.n]; if (a && a.length > 5) { let l = namen.get(s.n); if (!l) namen.set(s.n, l = { n: s.n, k: a.length, a: a[0], si: [] }); l.si.push(i); } }); }
  const fx = -Math.sin(st.h), fz = -Math.cos(st.h), l = [];
  for (const q of namen.values()) {
    let nah = 1e9, weit = 0, su = 0, sv = 0; const w = []; for (const i of q.si) for (const p of W.streets[i].l) for (let k = 1; k + 1 < p.length; k += 2) { const dx = p[k] - st.x, dz = p[k + 1] - st.z, d = Math.hypot(dx, dz); nah = Math.min(nah, d); weit = Math.max(weit, d); if (d < 1) continue; const v = dx * fx + dz * fz, r = -dx * fz + dz * fx; w.push(Math.atan2(r, v)); su += r / d; sv += v / d; }
    if (nah < 180 || weit > 1500 || !w.length) continue; const m = Math.round(Math.atan2(su, sv) / (PI / 2)), achse = m * PI / 2; if (w.some(a => Math.abs(wrap(a - achse)) > 0.6)) continue; l.push({ n: q.n, r: (m + 4) % 4, d: nah, g: Math.sqrt(q.k) * (X.imGebiet(q.a, q.n) ? 1 : 0.1) });
  }
  let r = Math.random() * l.reduce((a, q) => a + q.g, 0); for (const q of l) if ((r -= q.g) < 0) return q; return null;
}

export const EREIG = {
  l: [], uhr: 0, ab: 6, weg: 0, beutel: [], k: null, ziel: null, ARTEN, wegfrage, probe: '',
  init(x) {
    X = x; F = FAHND.X; document.head.append(el('style', '', STIL)); const b = this.knopf = el('button', 'hud'); b.id = 'evknopf'; b.type = 'button'; b.tabIndex = -1;
    b.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); F.ton(); this.starten(); }); b.addEventListener('contextmenu', e => e.preventDefault()); const p = this.pop = el('div'); p.id = 'evpop'; p.setAttribute('role', 'status'); document.body.append(b, p);
    const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'); g.fillStyle = '#12233f'; g.beginPath(); g.arc(64, 64, 62, 0, 7); g.fill(); g.fillStyle = '#ffd23f'; g.beginPath(); g.arc(64, 64, 54, 0, 7); g.fill(); g.fillStyle = '#12233f'; g.fillRect(56, 26, 16, 48); g.beginPath(); g.arc(64, 92, 9.5, 0, 7); g.fill();
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; this.zeichen = new THREE.SpriteMaterial({ map: t, transparent: true, depthWrite: false, fog: false });
  },
  aktiv() { return !!X && F.aktiv() && X.pause(); },
  // ---------------------------------------------------------- Platz suchen: je Aufruf ein Versuch, damit kein Bild hängt
  versuch(art, r0 = 130, r1 = 270) {
    const A = ARTEN[art], st = F.st, vor = Math.random() < 0.75 ? st.h + (Math.random() - 0.5) * 2.4 : Math.random() * PI * 2, r = r0 + Math.random() * (r1 - r0), px = st.x - Math.sin(vor) * r, pz = st.z - Math.cos(vor) * r, n = X.kante(px, pz); if (!n || n.d > 60) return null;
    const { E } = X.netz(), e = E[n.i]; if (e.v < 5 || e.v > 17 || e.lg || e.blocked || e.eh || e.cw < 5.2 || e.cw > 12) return null; const dir = e.ow || Math.random() < 0.5 ? 1 : -1, sd = dir > 0 ? n.s : e.L - n.s; if (sd < A.hinten + 3 || e.L - sd < A.vorn + 3) return null;
    const m = X.punkt(e, sd, dir), a = X.punkt(e, sd - A.hinten, dir), b = X.punkt(e, sd + A.vorn, dir); if (a.dx * m.dx + a.dz * m.dz < 0.992 || b.dx * m.dx + b.dz * m.dz < 0.992) return null; const off = e.cw / 2 - RAND, x = m.x - m.dz * off, z = m.z + m.dx * off, d = Math.hypot(x - st.x, z - st.z);
    if (d < r0 * 0.8 || !X.erlaubt(x, z) || !X.bereit(x, z) || X.deckOben(x, z) || this.l.some(q => Math.hypot(q.s.x - x, q.s.z - z) < 150) || SZ.szenen.some(q => Math.hypot(q.x - x, q.z - z) < 40)) return null;
    if (r0 > 100 && d < 190 && ((x - st.x) * -Math.sin(st.h) + (z - st.z) * -Math.cos(st.h)) / d > 0.6 && X.sicht(x, z)) return null;   // nicht vor den Augen erscheinen
    const s = new SZ.Szene('ereignis', x, z, m.dx, m.dz, Math.max(A.hinten, A.vorn) + 3, () => Math.random()).boden(); for (let q = -A.hinten; q <= A.vorn; q += 0.9) for (const w of [-2.4, -0.9, 0, 0.85]) if (!s.frei(q, w, 0.3)) return null;
    const w = A.helfer ? bahn(n.i, dir, sd) : null; if (w && w.i0 < 55) return null; const o = { art, A, s, weg: w, B: { props: [], haz: [], blue: [], actors: [], ref: {} }, fertig: false }; let ok = false; try { ok = A.bau(s, o); } finally { if (!ok) this.raeumen(o); } if (!ok) return null;
    const q = X.strasse(x, z), [v, name] = q ? X.anrede(q) : ['', '']; o.wo = q ? v + name : ''; o.titel = o.titel || A.n; o.z = new THREE.Sprite(this.zeichen); X.scene.add(o.z); this.l.push(o); SZ.extra.push(s); return o;
  },
  raeumen(o) { o.s.weggeben(); for (const p of o.B.props) X.scene.remove(p); if (o.hund) X.figWeg(o.hund.g); if (o.fahrt) o.fahrt.weggeben(); if (o.z) X.scene.remove(o.z); this.l = this.l.filter(q => q !== o); SZ.extra = SZ.extra.filter(q => q !== o.s); if (this.k && this.k.o === o) this.abbruch(); },
  leeren() { for (const o of [...this.l]) this.raeumen(o); this.frageZu(); this.zeig(null); },
  naechste() { if (!this.beutel.length) this.beutel = Object.keys(ARTEN).sort(() => Math.random() - 0.5); return this.beutel[0]; },
  // ---------------------------------------------------------- je Bild
  bild(dt) {
    if (!X) return; if (!F.aktiv()) { if (this.l.length) this.leeren(); this.zeig(null); return; }
    const st = F.st, an = this.aktiv(), v = Math.abs(st.v); if (blau) { const t = X.jetzt() % 600; blau.color.set(t < 200 || t > 300 && t < 400 ? '#4a78ff' : '#0b1638'); }
    if (!an) { this.frageZu(); if (this.k) this.abbruch(); }
    else { this.uhr += dt; this.weg += v * dt; const offen = this.l.filter(o => !o.fertig).length; if (offen < 2 && this.uhr > this.ab && (this.tick = (this.tick || 0) - dt) <= 0) { this.tick = 0.15; const a = this.naechste(); if (this.versuch(a)) { this.beutel.shift(); this.fehl = 0; this.ab = this.uhr + 50 + Math.random() * 40; } else if ((this.fehl = (this.fehl || 0) + 1) > 40) { this.fehl = 0; this.beutel.push(this.beutel.shift()); } } }
    for (const o of [...this.l]) {
      const d = Math.hypot(o.s.x - st.x, o.s.z - st.z); if (o.fahrt && !o.fahrt.bild(dt)) { o.fahrt.weggeben(); o.fahrt = null; }
      if (d > (o.fahrt ? 330 : o.fertig ? 90 : an ? 420 : 80)) { this.raeumen(o); continue; } if (o.start && (o.start -= dt) <= 0) { o.start = 0; o.fahrt = new Fahrt(o, o.A.helfer); }
      const z = o.z; z.visible = an && !o.fertig && d < 170 && !(this.k && this.k.o === o); if (z.visible) { const g = Math.max(1.1, Math.hypot(d, 6) * 0.034); z.scale.set(g, g, 1); z.position.set(o.s.x, o.s.hoehe(o.s.x, o.s.z) + 2.9 + g * 0.6 + Math.sin(this.uhr * 2.4) * 0.12, o.s.z); }
      if (o.c) { const t = this.uhr2 = (this.uhr2 || 0) + dt, f = o.feuer; o.c.fl.forEach((q, i) => { q.visible = f > 0.02; q.scale.set(0.8 + 0.3 * f, f * (0.75 + 0.35 * Math.sin(t * 11 + i * 2.1)) + 0.01, 0.8 + 0.3 * f); q.position.y = 1.1 + q.scale.y * 0.42; }); o.c.ra.forEach((q, i) => { const u = (t * 0.28 + i / 5) % 1; q.visible = f > 0.02; q.position.set(Math.sin(i * 2.3 + t * 0.5) * 0.25 + u * 0.6, 1.8 + u * 3.6, 0); q.scale.setScalar(0.5 + u * 1.5); q.material.opacity = 0.34 * (1 - u) * f; }); }
      if (o.hund) this.hundBild(o, dt);
    }
    if (this.k) this.ablauf(dt); if (this.frage && (v > 2 || Math.hypot(this.frage.o.s.x - st.x, this.frage.o.s.z - st.z) > NAH + 6 || F.verdeckt())) this.frageZu();
    let b = null, bd = NAH; if (an && !this.k && !this.frage && v < (this.ziel ? 2.5 : 0.6) && !F.verdeckt() && !FAHND.ziel && !FAHND.k) for (const o of this.l) if (!o.fertig) { const d = Math.hypot(o.s.x - st.x, o.s.z - st.z); if (d < bd) { bd = d; b = o; } } this.zeig(b);
  },
  zeig(o) { this.ziel = o; if (o) this.pop.classList.remove('an'); const b = this.knopf, t = F.touch(), s = o ? o.A.knopf + t : ''; if (!b || b.dataset.s === s) return; b.dataset.s = s; b.style.display = o ? 'block' : 'none'; b.textContent = ''; if (o) { if (!t) b.append(el('kbd', '', 'K'), ' '); b.append(o.A.knopf); } },
  // ---------------------------------------------------------- Knopf gedrückt
  starten() {
    const o = this.ziel; if (!o || this.k || this.frage || !this.aktiv()) return; this.zeig(null); F.ruhig();
    if (o.A.frage) { this.fragen(o); return; }
    if (o.A.helfer) { const [a, b] = o.A.funk(o.wo, o); X.funk([['car', `Peter für ${X.ruf()}, kommen. ${a}`], ['lst', b]]); o.start = 4; this.erledigt(o); return; }
    const a = F.beamter(), k = this.k = { o, a, t: 0, da: null, x: F.st.x, z: F.st.z }, A = o.A.amt, w = this.stehplatz(o, [a.x, a.z]); FAHND.gehen(a, w, () => { if (this.k !== k) return; k.da = k.t; a.mode = A.m; a.faceP = o.ziel; F.sag(A.satz); });
  },
  kisten(o) { const st = F.st; return [[st.x, st.z, st.h, ...F.masse().map(q => q + 0.3)], ...o.s.autos.map(a => [a.x, a.z, a.h, a.l + 0.3, a.w + 0.3])]; },
  stehplatz(o, von) {   // kürzester Weg zu einem freien Platz rund um das Ziel; beim geparkten Wagen seitlich an der Frontscheibe
    const k = this.kisten(o), [x, z] = o.ziel, r = o.A.amt.r, l = r ? Array.from({ length: 16 }, (_, i) => [x + Math.cos(i * PI / 8) * r, z + Math.sin(i * PI / 8) * r]) : [[1.0, -1.35], [1.0, 1.35], [2.9, 0]].map(([a, b]) => o.s.W(a, b + RAND + 0.25));
    const lang = w => { let s = 0, a = von; for (const p of w) { s += Math.hypot(p[0] - a[0], p[1] - a[1]); a = p; } return s; };
    return l.filter(q => !k.some(c => schneidet(q, q, c)) && !o.s.leute.some(p => p.x && Math.hypot(p.x - q[0], p.z - q[1]) < 0.6)).map(q => umweg(von, q, k)).sort((a, b) => lang(a) - lang(b))[0] || [von];
  },
  ablauf(dt) { const k = this.k, st = F.st; k.t += dt; k.los = Math.abs(st.v) > 2 ? (k.los || 0) + dt : 0; if (k.los > 0.8 || Math.hypot(st.x - k.x, st.z - k.z) > 3.5) { this.abbruch(); return; } if (k.da === null ? k.t < 25 : k.t < k.da + k.o.A.amt.t) return; this.k = null; this.erledigt(k.o); this.heim(k); },
  heim(k) { const a = k.a; if (!F.gibt(a)) return; if (k.o.hund) k.o.hund.folgt = a; FAHND.gehen(a, umweg([a.x, a.z], F.tuer(), this.kisten(k.o)), () => F.gibt(a) && F.entfernen(a)); setTimeout(() => F.gibt(a) && F.entfernen(a), 14000); },
  abbruch() { const k = this.k; if (!k) return; this.k = null; if (F.gibt(k.a)) F.entfernen(k.a); },
  erledigt(o, zusatz) {
    o.fertig = true; this.ab = Math.max(this.ab, this.uhr + 40 + Math.random() * 25); const xp = F.lohn(o.A.p, o.A.xp); this.melde(o.A.was, zusatz || o.titel, `+${o.A.p} Punkte${xp > 0 ? `, +${xp} XP` : ''}`); F.erfolg(); if (o.A.danach) o.A.danach(o); if (this.gezaehlt) this.gezaehlt();
  },
  melde(a, b, c) { const p = this.pop; p.textContent = ''; p.append(el('b', '', a), el('span', '', b)); if (c) p.append(el('strong', '', c)); p.classList.add('an'); clearTimeout(this.popT); this.popT = setTimeout(() => p.classList.remove('an'), 5000); },
  hundBild(o, dt) {   // schnüffelt auf dem Gehweg herum, danach läuft er dem Kollegen zum Wagen nach
    const h = o.hund; if (!h.g.visible) return; let x, z, v = 0.9; const a = h.folgt;
    if (a) { if (!F.gibt(a)) { h.g.visible = false; return; } x = a.x + Math.sin(a.h) * 0.8; z = a.z + Math.cos(a.h) * 0.8; v = 2.6; } else if (this.k && this.k.o === o) { x = h.x; z = h.z; } else [x, z] = o.s.W(Math.sin(this.uhr * 0.45) * 1.1, h.b);
    const dx = x - h.x, dz = z - h.z, d = Math.hypot(dx, dz), s = Math.min(d, v * dt); if (d > 0.03) { h.x += dx / d * s; h.z += dz / d * s; h.h += wrap(Math.atan2(-dx, -dz) - h.h) * Math.min(1, dt * 7); h.ph += s * 9; } const y = o.s.hoehe(h.x, h.z), w = d > 0.03 ? Math.sin(h.ph) * 0.55 : 0;
    h.g.position.set(h.x, y - 0.02, h.z); h.g.rotation.set(0, h.h, 0); h.g.userData.legs.forEach((l, i) => l.rotation.x = (i % 2 ? w : -w) * (i < 2 ? 1 : -1)); if (!a) o.ziel = [h.x, h.z];
  },
  // ---------------------------------------------------------- Wegfrage
  fragen(o) {
    const q = o.q = o.q || wegfrage(); if (!q) { this.raeumen(o); return; } const [v, n] = X.anrede(q.n), t = v === ' an der ' ? `Entschuldigung, wo geht es zur ${n}?` : v === ' am ' ? `Entschuldigung, wo geht es zum ${n}?` : `Entschuldigung, ich suche die Adresse „${q.n}“. Wo ist das?`;
    X.passant(t.replace(/[„“]/g, '')); if (!this.ui) { const u = this.ui = el('div'); u.id = 'evfrage'; u.setAttribute('role', 'dialog'); u.setAttribute('aria-label', 'Weg erklären'); for (const a of ['pointerdown', 'pointermove', 'pointerup', 'wheel']) u.addEventListener(a, e => e.stopPropagation()); u.addEventListener('click', e => { if (performance.now() - this.seit < 450) { e.stopPropagation(); e.preventDefault(); } }, true); document.body.append(u);
      this.taste = e => { if (!this.frage) return; const i = ['Digit1', 'Digit2', 'Digit3', 'Digit4'].indexOf(e.code.replace('Numpad', 'Digit')); if (i >= 0) { e.preventDefault(); e.stopImmediatePropagation(); if (!e.repeat) this.antwort(i); } else if (e.code === 'Escape') { e.preventDefault(); e.stopImmediatePropagation(); this.frageZu(); } }; addEventListener('keydown', this.taste, true); }
    const u = this.ui, r = el('div', 'evr'); u.textContent = ''; RICHT.forEach((x, i) => { const b = el('button'); b.type = 'button'; if (!F.touch()) b.append(el('kbd', '', String(i + 1)), ' '); b.append(x); b.onclick = () => this.antwort(i); r.append(b); }); const zu = el('button', 'evzu', 'Weiß ich nicht'); zu.type = 'button'; zu.onclick = () => this.frageZu(); u.append(el('b', '', t), el('span', '', 'Luftlinie, von deiner Fahrtrichtung aus'), r, zu); u.style.display = 'block'; this.seit = performance.now(); this.frage = { o, q, h: F.st.h };
  },
  antwort(i) {
    const { o, q } = this.frage, m = q.d < 950 ? `${Math.round(q.d / 50) * 50} m` : `${(q.d / 1000).toFixed(1).replace('.', ',')} km`, wohin = ['geradeaus', 'rechts', 'hinter uns', 'links'][q.r]; this.frageZu(); const p = o.wer, [a, b] = wo(o.s, p);
    geht(o.s, p, new BAU.Ablauf([a, b], [-1, -3]).steh(3, 'winkArm').steh(9999, 'handy')); if (i === q.r) { X.passant('Vielen Dank! Schönen Tag noch.'); this.erledigt(o, `${q.n}: ${wohin}, ${m}`); }
    else { o.fertig = true; this.ab = Math.max(this.ab, this.uhr + 25); this.melde('Leider falsch', `${q.n} liegt ${wohin}, ${m}`); }
  },
  frageZu() { if (!this.frage) return; this.frage = null; this.ui.style.display = 'none'; if (this.ui.contains(document.activeElement)) document.activeElement.blur(); },
  // Debug-Menü und Tests: ein bestimmtes Ereignis in der Nähe aufbauen
  stell(art, r0 = 25, r1 = 160) { for (let i = 0; i < 400; i++) { const o = this.versuch(art, r0, r1 + i * 0.5); if (o) return o; } return null; }
};
const STIL = `#evknopf{position:fixed;left:50%;top:70%;transform:translate(-50%,-50%);z-index:4;display:none;pointer-events:auto;touch-action:none;-webkit-user-select:none;user-select:none;cursor:pointer;min-height:52px;padding:8px 24px;border:2px solid var(--acc);border-radius:10px;background:rgba(10,18,32,.92);color:#fff;font:700 24px/1.1 "Barlow Condensed",sans-serif;white-space:nowrap}#evknopf:hover{background:#1f4fa0}#evknopf kbd{margin-right:6px}
#evpop{position:fixed;left:50%;top:104px;transform:translate(-50%,-16px);z-index:9;pointer-events:none;background:rgba(10,18,32,.95);border:2px solid var(--acc);border-radius:8px;padding:8px 22px;text-align:center;opacity:0;visibility:hidden;transition:opacity .35s,transform .35s,visibility .35s;max-width:calc(100vw - 32px);box-sizing:border-box}#evpop.an{opacity:1;visibility:visible;transform:translate(-50%,0)}
#evpop b,#evpop span,#evpop strong{display:block;font-family:"Barlow Condensed",sans-serif;color:#fff}#evpop b{font-size:25px;line-height:1.1}#evpop span{font-size:17px;color:#cfdcf0}#evpop strong{font-size:22px;color:var(--acc)}body.touch #evpop{top:calc(64px + env(safe-area-inset-top))}body.touch #evpop b{font-size:20px}body.touch #evpop span{font-size:15px}body.touch #evpop strong{font-size:18px}
#evfrage{position:fixed;left:50%;top:62%;transform:translate(-50%,-50%);z-index:6;display:none;box-sizing:border-box;width:min(560px,calc(100vw - 24px));background:rgba(10,18,32,.96);border:2px solid var(--acc);border-radius:10px;padding:14px 16px;text-align:center;color:#fff;font-family:"Barlow Condensed",sans-serif;touch-action:manipulation}#evfrage b{display:block;font-size:24px;line-height:1.15}#evfrage span{display:block;font-size:16px;color:#cfdcf0;margin:4px 0 10px}
#evfrage .evr{display:grid;grid-template-columns:1fr 1fr;gap:8px}#evfrage button{min-height:48px;margin:0;padding:6px 10px;border:1px solid #4a6186;border-radius:8px;background:#1b3158;color:#fff;font:700 21px/1.1 "Barlow Condensed",sans-serif;cursor:pointer}#evfrage button:hover{background:#1f4fa0}#evfrage button:focus-visible{outline:2px solid var(--acc)}#evfrage .evzu{margin-top:8px;background:none;border:0;font-size:17px;min-height:40px;color:#cfdcf0}
@media (max-height:460px){#evknopf{top:50%;font-size:21px;min-height:48px;padding:6px 18px}#evfrage{top:50%;padding:8px 12px}#evfrage b{font-size:20px}#evfrage span{margin:2px 0 6px;font-size:14px}#evfrage .evr{grid-template-columns:repeat(4,1fr)}#evfrage button{font-size:18px}#evfrage .evzu{margin-top:2px}}`;
