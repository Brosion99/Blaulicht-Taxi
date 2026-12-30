// Ideensammlung (Nutzer 30.12.2026: weiterer Inhalt mit eigenen Ideen für die bestehenden Bereiche). Jeder Inhalt hat ein Kennwort und lässt sich einzeln abschalten:
// Kennwort in AUS eintragen, fertig. Nichts löschen oder umordnen, die Listenplätze von Haarfarben, Kleidung und Errungenschaften stecken in Spielständen.
// Einsätze: schafe baum koffer santa roller2 · Ereignisse in der Pause: roller kette boerse kind · Fahndung: augenklappe fliege pinkhaar dutt blumen gehstock, surfbrett tannenbaum wimpern flammen
// Aussehen: haarfarben tiger hase streifen regenbogen blitz herzbrille sportbrille · Kleidung: warn · Errungenschaften: helfer raritaet · Schießstand: ballons · Lern-PC: blitzrunde
// Straßenszenen: jongleur ballonstand kreide · Sprüche: sprueche
import * as THREE from 'three';
export const AUS = new Set([]);
export const an = id => !AUS.has(id), nur = o => Object.fromEntries(Object.entries(o).filter(([k]) => an(k)));
const PI = Math.PI, W = 0.2;

// ------------------------------------------------------------ Seltene Einsätze (einsaetze.js)
export const EINSAETZE = [
  { t: 'Schafe auf der Fahrbahn', sc: 'schafe', w: W, a: 'Eins, zwei, drei … nicht einschlafen! Los, alle Mann von der Straße.' },
  { t: 'umgestürzter Baum auf der Fahrbahn', sc: 'baum', w: W, a: 'Oh, der liegt quer. Du sicherst ab, ich schaffe die Äste zur Seite.' },
  { t: 'herrenloser Koffer', sc: 'koffer', w: W, a: 'Bitte Abstand halten! Gehört der Koffer jemandem von Ihnen?' },
  { t: 'betrunkener Weihnachtsmann', sc: 'santa', w: W, a: 'Guten Abend, Herr Weihnachtsmann. Haben Sie heute schon was getrunken?' },
  { t: 'Sturz mit dem E-Scooter, eine Person verletzt', sc: 'roller2', w: W, a: 'Bleiben Sie sitzen, wir schauen uns das mal an. Zu zweit auf dem Roller?' }
].filter(c => an(c.sc));
const nah = a => ({ get 0() { return a.x; }, get 1() { return a.z; } });
function netz(X, l) { const m = new THREE.Mesh(X.merge(l), X.figMat); m.castShadow = true; return m; }
const rund = (X, r, x, y, z, c, a = 1, b = 1, d = 1) => X.colored(X.at(new THREE.SphereGeometry(r, 9, 7).scale(a, b, d), x, y, z), c);
function schaf(X, p, h, schwarz) {   // Front bei -z
  const g = new THREE.Group(), w = schwarz ? '#3a3633' : '#efebe0', k = schwarz ? '#1f1c1a' : '#3b342f', B = X.boxG;
  g.add(netz(X, [rund(X, 0.3, 0, 0.62, 0.02, w, 0.92, 0.88, 1.45), rund(X, 0.2, 0, 0.78, -0.24, w), rund(X, 0.2, 0, 0.72, 0.3, w), rund(X, 0.07, 0, 0.72, 0.5, w)]));
  const kopf = new THREE.Group(); kopf.position.set(0, 0.82, -0.42); kopf.add(netz(X, [rund(X, 0.1, 0, 0, -0.06, k, 0.85, 1, 1.45), rund(X, 0.1, 0, 0.08, 0.02, w), B(0.13, 0.035, 0.06, -0.12, 0.03, 0.0, k), B(0.13, 0.035, 0.06, 0.12, 0.03, 0.0, k)])); g.add(kopf);
  const beine = [[-0.14, -0.24], [0.14, -0.24], [-0.14, 0.26], [0.14, 0.26]].map(([x, z]) => { const b = new THREE.Group(); b.position.set(x, 0.45, z); b.add(netz(X, [B(0.07, 0.45, 0.07, 0, -0.225, 0, k)])); g.add(b); return b; });
  g.userData = { kopf, beine }; return X.propAdd(g, p[0], p[1], h, 0.1);
}
export function scooter(K, Z, c = '#2fa36b') {   // E-Scooter, Front bei -z
  return [K(0.17, 0.05, 0.66, 0, 0.15, 0.06, '#23262b'), K(0.13, 0.012, 0.5, 0, 0.18, 0.08, c), K(0.05, 1.0, 0.05, 0, 0.64, -0.36, c, 0, -0.16), K(0.09, 0.16, 0.1, 0, 0.24, -0.38, '#23262b'), K(0.48, 0.035, 0.035, 0, 1.13, -0.28, '#1b1d21'), K(0.06, 0.05, 0.04, 0, 1.17, -0.29, '#9fc3e6'), Z(0.11, 0.11, 0.05, 0, 0.11, -0.44, '#15171a', 0, 0, PI / 2, 14), Z(0.11, 0.11, 0.05, 0, 0.11, 0.44, '#15171a', 0, 0, PI / 2, 14), K(0.08, 0.03, 0.2, 0, 0.23, 0.42, '#23262b')];
}
function weihnachtsmann(X, a) {   // rote Mütze mit weißem Rand und Rauschebart an den Kopf hängen, weiße Säume an die Jacke
  const h = a.g.userData.head, w = '#f4f2ec', r = '#b3171f'; h.add(netz(X, [X.colored(X.at(new THREE.ConeGeometry(0.135, 0.26, 14), 0, 0.2, 0.03, 0, 0.28), r), X.colored(X.at(new THREE.TorusGeometry(0.122, 0.03, 7, 18).rotateX(PI / 2), 0, 0.075, 0.004, 0, 0.1), w), rund(X, 0.042, 0, 0.325, 0.085, w),
    rund(X, 0.1, 0, -0.105, -0.075, w, 1, 1.15, 0.6), rund(X, 0.06, -0.075, -0.06, -0.065, w, 0.8, 1.1, 0.8), rund(X, 0.06, 0.075, -0.06, -0.065, w, 0.8, 1.1, 0.8), rund(X, 0.03, -0.028, -0.034, -0.122, w, 1.3, 0.6, 0.7), rund(X, 0.03, 0.028, -0.034, -0.122, w, 1.3, 0.6, 0.7)]));
  a.g.add(netz(X, [X.boxG(0.46, 0.06, 0.28, 0, 0.99, 0, w), X.boxG(0.445, 0.05, 0.262, 0, 1.08, 0, '#17181b'), X.boxG(0.08, 0.065, 0.27, 0, 1.08, -0.004, '#d3a62c')]));
}
export function einsatzPrep(m, H) {   // H: { X, R, P, LA, PA, hLane, act, civ }
  const { X, R, P, LA, PA, hLane, act, civ } = H;
  switch (m.call.sc) {
    case 'schafe': {
      const o = [[7.5, 0], [9, -0.7], [9.4, 0.7], [10.8, 0.1], [11.6, -0.8]]; R.schafe = o.map(([a, b], i) => ({ g: schaf(X, LA(a, b), hLane + i * 1.7, i === 3), heim: LA(a, b), i, t: i * 2 })); R.z = civ(PA(6, 0.4), 'point', LA(9)); R.tick = (dt, t) => schafTick(R, dt, t); break;
    }
    case 'baum': {
      const B = '#5a4332', g = new THREE.Group(), l = [X.colored(X.at(new THREE.CylinderGeometry(0.13, 0.2, 4.6, 9).rotateZ(PI / 2), 0, 0.26, 0), B)]; for (const [x, z, r, q] of [[-1.1, 0.5, 0.05, 0.9], [-1.5, -0.5, 0.05, 0.8], [-0.4, 0.4, 0.05, 0.7]]) l.push(X.boxG(r * 1.6, r * 1.6, q, x, 0.35, z, B));
      for (let i = 0; i < 16; i++) l.push(rund(X, 0.36 + (i % 3) * 0.08, -2.6 + (i * 0.37 % 1.9), 0.32 + (i % 4) * 0.17, -0.85 + (i * 0.53 % 1.7), ['#4a6b35', '#3f5d2d', '#587a3e'][i % 3], 1.2, 0.8, 1)); for (let i = 0; i < 7; i++) l.push(rund(X, 0.16, 2.35, 0.24 + (i % 3) * 0.1, -0.3 + i * 0.1, i % 2 ? '#6b5238' : '#4b3a28', 1.1, 0.9, 1.1)); g.add(netz(X, l)); X.propAdd(g, ...LA(11, -0.3), hLane + 0.12, 0.1);
      R.ast = X.propAdd(netz(X, [X.colored(X.at(new THREE.CylinderGeometry(0.035, 0.06, 1.9, 7).rotateX(PI / 2), 0, 0.1, 0), B), ...[0, 1, 2, 3, 4].map(i => rund(X, 0.22, (i % 2 - 0.5) * 0.35, 0.18 + (i % 3) * 0.07, 0.2 + i * 0.17, i % 2 ? '#4a6b35' : '#587a3e', 1.2, 0.7, 1))]), ...LA(8.6, -0.2), hLane + 1.2, 0.1); R.astP = LA(8.6, -0.2); R.z = civ(PA(5.6, 0.4), 'point', LA(11)); break;
    }
    case 'koffer': {
      const k = R.k = PA(9, 0.2); X.propAdd(netz(X, [X.boxG(0.46, 0.68, 0.27, 0, 0.42, 0, '#2d5f8a'), ...[-0.13, 0, 0.13].map(x => X.boxG(0.03, 0.62, 0.285, x, 0.42, 0, '#244d70')), X.boxG(0.02, 0.36, 0.02, -0.11, 0.94, 0.09, '#9aa0a6'), X.boxG(0.02, 0.36, 0.02, 0.11, 0.94, 0.09, '#9aa0a6'), X.boxG(0.26, 0.03, 0.035, 0, 1.12, 0.09, '#1d1f22'), ...[[-0.17, -0.09], [0.17, -0.09], [-0.17, 0.09], [0.17, 0.09]].map(([x, z]) => X.boxG(0.05, 0.08, 0.05, x, 0.04, z, '#17181b'))]), k[0], k[1], hLane + 0.4, 0.13);
      R.z = civ(PA(5.5, 0.4), 'point', k); break;
    }
    case 'santa': { const o = X.CIVIL(); R.s = act({ ...o, top: '#b3171f', pants: '#b3171f', hs: 'short', beard: undefined, long: false }, P(1.6, 0.35), 'stagger', P(1.6, -3)); weihnachtsmann(X, R.s); R.z = civ(P(-2.2, 0.5), 'point', P(1.6, 0.35)); break; }
    case 'roller2': {
      const K = (w, h, d, x, y, z, c, ry = 0, rx = 0) => X.colored(X.at(new THREE.BoxGeometry(w, h, d), x, y, z, ry, rx), c), Z = (a, b, h, x, y, z, c, ry = 0, rx = 0, rz = 0, n = 10) => X.colored(X.at(new THREE.CylinderGeometry(a, b, h, n), x, y, z, ry, rx, rz), c), g = new THREE.Group(), r = netz(X, scooter(K, Z)); r.rotation.z = PI / 2 - 0.06; r.position.y = 0.05; g.add(r); X.propAdd(g, ...LA(7.6, 0.6), hLane + 0.9, 0.1);
      R.v = civ(PA(8.4, 0.1), 'sit', LA(6)); R.f = civ(PA(9.6, 0.25), 'argue', PA(8.4, 0.1)); break;
    }
  }
}
function schafTick(R, dt, t) {
  for (const s of R.schafe) {
    s.t += dt; const g = s.g, p = g.position, { kopf, beine } = g.userData, q = R.weg ? R.weg(s.i) : [s.heim[0] + Math.sin(s.t * 0.23 + s.i) * 0.9, s.heim[1] + Math.cos(s.t * 0.19 + s.i * 2) * 0.6], wart = R.weg && R.los < s.i * 0.7, dx = q[0] - p.x, dz = q[1] - p.z, d = Math.hypot(dx, dz), v = wart || !R.weg && Math.sin(s.t * 0.5) < 0.2 ? 0 : Math.min(d, (R.weg ? 1.25 : 0.35) * dt);
    if (v > 0.0005 && d > 0.05) { p.x += dx / d * v; p.z += dz / d * v; const w = Math.atan2(-dx, -dz) - g.rotation.y; g.rotation.y += Math.atan2(Math.sin(w), Math.cos(w)) * Math.min(1, dt * 4); s.g0 = (s.g0 || 0) + v * 7; } const lauf = v > 0.0005 && d > 0.05;
    beine.forEach((b, i) => { b.rotation.x = lauf ? Math.sin((s.g0 || 0) + (i % 3 ? PI : 0)) * 0.45 : 0; }); kopf.rotation.x = lauf ? 0 : -0.55 + Math.sin(t / 300 + s.i) * 0.08;   // grast im Stehen
  }
  if (R.weg) R.los += dt;
}
export function einsatzStart(m, H) {   // H: { X, S, R, P, LA, PA, hLane, A, B, later, walkTo }; B fehlt beim Motorrad
  const { X, S, R, P, LA, PA, A, B, later, walkTo } = H, da = a => X.ACT.list.includes(a);
  switch (m.call.sc) {
    case 'schafe': {
      walkTo(B, LA(-6, 0), 1.6, 'direct', LA(-30)); walkTo(A, LA(5.6, -0.4), 1.6, 'treiben', LA(9), () => later(900, () => { R.los = 0; R.weg = i => PA(14 + (i % 3) * 1.1, 0.3 + (i % 2) * 0.35); walkTo(A, LA(11, 0), 0.9, 'treiben', PA(14.8, 0.4), () => X.subtitle('Kollege', 'Alle fünf da. Der Schäfer ist schon unterwegs.')); })); R.z.mode = 'idle'; break;
    }
    case 'baum': {
      const a = R.ast, ziel = PA(7.2, 0.35), holen = () => { A.mode = 'kneel'; later(1500, () => { if (!da(A)) return; walkTo(A, [ziel[0], ziel[1]], 0.9, 'kneel', null, () => { R.tick = null; later(1200, () => { walkTo(A, LA(7.6, -0.6), 1.3, 'radio', LA(11)); X.subtitle('Kollege', 'Für den Rest kommt die Feuerwehr mit der Säge.'); }); }); R.tick = () => { const h = A.h; a.position.x = A.x - Math.sin(h) * 0.35; a.position.z = A.z - Math.cos(h) * 0.35; a.rotation.y = h + PI; }; }); };   // zieht den Ast hinter sich zum Gehweg
      walkTo(A, LA(7.9, -0.2), 2, 'idle', R.astP, holen); const E = [LA(4, -0.9), LA(4, 0.5)], kegel = (b, i) => { if (i >= E.length) { walkTo(b, LA(-6, 0), 1.6, 'direct', LA(-30)); return; } walkTo(b, E[i], 1.7, 'idle', null, () => { X.propCone(E[i]); later(500, () => kegel(b, i + 1)); }); }; if (B) kegel(B, 0); else { X.propCone(E[0]); X.propCone(E[1]); } break;
    }
    case 'koffer': {
      const k = R.k; walkTo(R.z, PA(3, 0.5), 1.4, 'idle', k); walkTo(A, PA(7.2, -0.3), 1.5, 'radio', k); walkTo(B, PA(4.2, -0.2), 1.6, 'direct', PA(0, 0));
      later(7000, () => { const o = X.addActor(X.CIVIL(), PA(19, 0.4), 0, 'idle'); S.actors.push(o); walkTo(o, PA(10.1, 0.35), 3.6, 'talk', nah(A), () => { X.subtitle('Reisender', 'Halt, das ist meiner! Ich war nur kurz Brötchen holen!'); A.mode = 'talk'; A.faceP = nah(o); if (B) B.mode = 'idle'; later(4000, () => { A.mode = 'notes'; }); }); }); break;
    }
    case 'santa': {
      const s = R.s, sitz = P(1.6, 0.45); R.z.mode = 'idle'; walkTo(A, P(0.7, -0.5), 1.5, 'talk', nah(s), () => { later(1200, () => { X.subtitle('Weihnachtsmann', 'Ho, ho, hicks! Ich such nur meinen Schlitten.'); }); later(3500, () => { walkTo(s, sitz, 0.6, 'sit', nah(A)); A.mode = 'kneel'; later(3500, () => { A.mode = 'talk'; X.subtitle('Kollege', 'Den Rest der Geschenke liefern Sie morgen aus. Wir rufen Ihnen ein Taxi.'); }); }); }); walkTo(B, P(2.7, -0.4), 1.4, 'radio', nah(s)); break;
    }
    case 'roller2': walkTo(A, PA(7.7, -0.45), 2.6, 'kneel', nah(R.v), () => later(3500, () => X.subtitle('Kollege', 'Nur das Knie aufgeschürft. Glück gehabt!'))); R.f.mode = 'talk'; walkTo(B, PA(10.3, -0.45), 1.8, 'notes', nah(R.f)); break;
  }
}

// ------------------------------------------------------------ Ereignisse in der Pause (ereignisse.js)
export const ereignisse = ({ RAND, steht, geht, wo, BAU, klotz, X }) => nur({
  roller: { n: 'Umgekippte E-Scooter', p: 15, xp: 8, knopf: 'E-Scooter aufstellen', hinten: 3, vorn: 3, amt: { m: 'kneel', t: 5, r: 1.0, satz: 'Immer dasselbe. Komm, wir stellen die mal ordentlich hin.' },
    bau(s, e) { const b = RAND + 0.95; if (!s.gehweg([[-1.1, b], [0, b], [1.1, b]], 0.35)) return false; const l = [], w = []; [-0.9, 0, 0.9].forEach((a, i) => { l.push(s.ding('scooter' + i, { a: a, b: b + (i - 1) * 0.12, h: s.dreh(1, 0) + 0.5 + i * 0.7, rz: PI / 2 - 0.05, y: 0.07, wann: () => !e.auf })); w.push(s.ding('scooter' + i, { a: -0.6 + i * 0.6, b: b + 0.1, h: s.dreh(0.25, -1), wann: () => e.auf })); }); e.ziel = s.W(0, b); return true; },
    danach: e => { e.auf = true; }, was: 'Gehweg ist wieder frei' },
  kette: { n: 'Fahrrad mit Kettenpanne', p: 20, xp: 10, knopf: 'Beim Reparieren helfen', hinten: 3, vorn: 3, amt: { m: 'kneel', t: 6, r: 1.05, satz: 'Kette ab? Moment, das haben wir gleich.' },
    bau(s, e) { const b = RAND + 0.95; if (!s.gehweg([[0, b], [0.8, b], [-0.8, b], [-1.5, b]], 0.3)) return false; s.ding('rad1', { a: 0, b, h: s.dreh(1, 0), rz: PI, y: 1.09, fuss: 0.4, wann: () => !e.ganz }); s.ding('rad1', { a: 0, b, h: s.dreh(1, 0), wann: () => e.ganz }); e.wer = steht(s, [-1.35, b], [[7, 'greif'], [4, 'steh'], [6, 'zeig']], [0, b]); e.ziel = s.W(0, b); return true; },
    danach: e => { e.ganz = true; geht(e.s, e.wer, new BAU.Ablauf(wo(e.s, e.wer), [0, -2]).steh(5, 'winkArm').steh(9999, 'steh')); X().passant('Super, danke! Ich dachte schon, ich muss schieben.'); }, was: 'Die Kette sitzt wieder' },
  boerse: { n: 'Verlorene Geldbörse', p: 15, xp: 8, knopf: 'Geldbörse sicherstellen', hinten: 3, vorn: 3, amt: { m: 'kneel', t: 4, r: 0.65, satz: 'Da liegt eine Geldbörse. Ausweis ist drin, die bringen wir zurück.' },
    bau(s, e) { const b = RAND + 0.8; if (!s.gehweg([[0, b], [1, b], [-1, b]], 0.3)) return false; s.ding('boerse', { a: 0, b, h: s.dreh(1, 0.6), wann: () => !e.fertig }); e.ziel = s.W(0, b); return true; }, was: 'Geldbörse geht an die Besitzerin zurück' },
  kind: { n: 'Kind sucht seine Mutter', p: 20, xp: 10, knopf: 'Kind ansprechen', hinten: 3, vorn: 3, amt: { m: 'kneel', t: 6, r: 0.95, satz: 'Na du? Keine Sorge, deine Mama finden wir gleich.' },
    bau(s, e) { const b = RAND + 0.75, w = [[7.5, b + 0.1], [4, b + 0.1], [0.9, b + 0.1]]; if (!s.gehweg([[0, b], ...w], 0.3)) return false; e.klein = steht(s, [0, b], [[5, 'winkArm'], [4, 'steh'], [3, 'hoer2']], [-0.5, -3], { kind: true }); e.mama = steht(s, w[0], [[5, 'handy'], [4, 'zeig', [12, b]], [4, 'steh', [12, b]]], [12, b]); e.ziel = s.W(0, b); return true; },
    danach: e => { const b = RAND + 0.75; geht(e.s, e.mama, new BAU.Ablauf(wo(e.s, e.mama), [0, b]).steh(0.6, 'winkArm').geh([[0.95, b + 0.1]], { v: 1.9 }).steh(9999, 'hoer2', [0, b])); X().passant('Da bist du ja! Vielen Dank, dass Sie aufgepasst haben.'); }, was: 'Mutter und Kind sind wieder zusammen' }
});

// ------------------------------------------------------------ Straßenszenen (szenen.js): Requisiten, Haltungen, Szenen
export const formen = (K, Z, B, X) => ({
  scooter0: () => X().merge(scooter(K, Z, '#2fa36b')), scooter1: () => X().merge(scooter(K, Z, '#e0702a')), scooter2: () => X().merge(scooter(K, Z, '#2f7dc4')),
  boerse: () => X().merge([K(0.2, 0.035, 0.12, 0, 0.02, 0, '#6b3f1d'), K(0.19, 0.012, 0.03, 0, 0.042, 0.035, '#c9a227'), K(0.12, 0.006, 0.09, 0.09, 0.04, -0.05, '#7fa58a', 0.4)]),
  ball0: () => X().merge([B(0.05, 0, 0, 0, '#d0202b')]), ball1: () => X().merge([B(0.05, 0, 0, 0, '#ffcf2e')]), ball2: () => X().merge([B(0.05, 0, 0, 0, '#2f7dc4')]), hut: () => X().merge([Z(0.19, 0.19, 0.012, 0, 0.13, 0, '#1d1d20', 0, 0, 0, 16), Z(0.13, 0.11, 0.13, 0, 0.065, 0, '#1d1d20', 0, 0, 0, 14), Z(0.1, 0.1, 0.01, 0, 0.115, 0, '#7a2630', 0, 0, 0, 12), ...[0, 1, 2, 3].map(i => Z(0.02, 0.02, 0.006, Math.cos(i * 1.7) * 0.05, 0.125, Math.sin(i * 1.7) * 0.05, i % 2 ? '#c9a227' : '#b9bec4', 0, 0, 0, 8))]),
  ballons: () => X().merge([[0, 0.95, 0, 0], [-0.22, 0.8, 0.08, 1], [0.22, 0.82, 0.02, 2], [0.08, 0.7, -0.2, 3], [-0.1, 1.12, -0.12, 4], [0.14, 1.14, 0.12, 5], [-0.06, 0.66, 0.2, 2]].flatMap(([x, y, z, c]) => { const g = new THREE.SphereGeometry(0.145, 12, 9); g.scale(1, 1.18, 1); const L = Math.hypot(x, y - 0.17, z), s = new THREE.CylinderGeometry(0.004, 0.004, L, 4); s.translate(0, L / 2, 0); s.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(x, y - 0.17, z).normalize())); return [X().colored(X().at(g, x, y, z), ['#d0202b', '#ffcf2e', '#2f7dc4', '#2fa36b', '#e56aa6', '#e0702a'][c]), X().colored(s, '#d8d8d4')]; })),
  kreide: () => X().merge([...[[0, 0], [0, 0.42], [-0.21, 0.84], [0.21, 0.84], [0, 1.26], [-0.21, 1.68], [0.21, 1.68]].flatMap(([x, z], i) => { const c = ['#ffffff', '#f46a9f', '#3f9fe0', '#ffc928'][i % 4]; return [K(0.4, 0.008, 0.034, x, 0.014, z - 0.19, c), K(0.4, 0.008, 0.034, x, 0.014, z + 0.19, c), K(0.034, 0.009, 0.38, x - 0.19, 0.014, z, c), K(0.034, 0.009, 0.38, x + 0.19, 0.014, z, c), K(0.034, 0.009, 0.16, x, 0.014, z, c)]; }), ...[0, 1, 2, 3, 4, 5, 6, 7].map(i => K(0.18, 0.009, 0.036, 0.75 + Math.cos(i * PI / 4) * 0.24, 0.014, 0.3 + Math.sin(i * PI / 4) * 0.24, '#f6df86', -i * PI / 4))])
});
export const HALTUNG = {
  jongl: (t, f) => [0, 0.02, 0.22, Math.sin(t * 1.7) * 0.05, 0.35, -0.06, 1.05 + Math.sin(t * 7.85) * 0.22, 0.35, 0.06, 1.05 + Math.sin(t * 7.85 + PI) * 0.22, 0, 0, 0, 0],
  huepf: (t, f) => { const k = Math.max(0, Math.sin(t * 6)); return [k * 0.14, 0, 0, 0, 0.1, -0.5, 0.4, 0.1, 0.5, 0.4, 0.12, -0.25, 0.9, -1.5]; },
  halten: (t, f) => [0, 0, Math.sin(t * 0.5 + f) * 0.05, Math.sin(t * 0.3 + f) * 0.35, 0.03, -0.06, 0.12, 0.45, 0.03, 1.15, 0, 0, 0, 0]
};
export const szenen = ({ Ablauf, Szene, platzSeite, mat }) => nur({
  jongleur(o, rnd) {   // Fußgängerzone: drei Bälle in der Luft, davor Zuschauer und ein Hut für Münzen
    const s = platzSeite('jongleur', o, rnd, 6); if (!s) return null; const pl = [[2.7, -0.8], [2.9, 0.4], [2.5, 1.4]]; if (!s.gehweg([[0, 0], [1.0, 0], ...pl])) return null;
    const p = s.person(new Ablauf([0, 0], [3, 0]).steh(60, 'jongl'), { top: '#7a2630', pants: '#262a33' }), T = 0.8; [0, 1, 2].forEach(i => s.ding('ball' + i, { f: (m, t) => { if (!p.H) return false; const u = t / T + i * 2 / 3, n = Math.floor(u), k = Math.min(1, (u - n) / 0.8), hand = (u - n - 0.8) / 0.2, q = 0.24 * (n % 2 ? -1 : 1) * (1 - 2 * k), y = 1.12 + (k < 1 ? 3.4 * k * (1 - k) : -0.05 * Math.sin(hand * PI)), c = Math.cos(p.h), d = Math.sin(p.h); m.position.set(p.x + c * q - d * 0.42, p.gy + y * p.sc, p.z - d * q - c * 0.42); m.matrixAutoUpdate = false; return p.da; } }));
    s.ding('hut', { a: 1.0, b: 0.15, h: 0, fuss: 0.3 }); pl.slice(0, 2 + (rnd(4) < 0.5)).forEach((q, i) => s.person(new Ablauf(q, [0, 0]).steh(12, i ? 'steh' : 'hoer2').steh(7, 'klatsch').steh(9, i ? 'hoer' : 'steh'), { kind: i === 1 })); return s;
  },
  ballonstand(o, rnd) {   // Luftballonverkäufer mit Kundschaft
    const s = platzSeite('ballonstand', o, rnd, 6); if (!s || !s.gehweg([[0, 0], [1.6, -0.3], [1.9, 0.5]])) return null; const p = s.person(new Ablauf([0, 0], [3, 0]).steh(14, 'halten').steh(5, 'halten', [3, -1]), { top: '#e2e2e2', pants: '#7a2630' });
    s.ding('ballons', { an: p, wo: 'O', m: mat(0.24, 1.15, -0.33, 0, 0, -0.08), wann: () => true }); s.person(new Ablauf([1.6, -0.3], [0, 0]).steh(9, 'zeig').steh(8, 'steh').steh(6, 'winkArm'), { kind: true }); s.person(new Ablauf([1.9, 0.5], [0, 0]).steh(8, 'rede').steh(12, 'hoer2')); return s;
  },
  kreide(o, rnd) {   // Hüpfkästchen auf dem Gehweg, ein Kind hüpft, eins malt
    const s = new Szene('kreide', o.x, o.z, o.dx, o.dz, 5, rnd).boden(); if (!s.gehweg([[-0.9, 0], [0, 0], [0.9, 0], [1.4, 0], [0.4, 0.75]], 0.3)) return null; s.ding('kreide', { a: 0.85, b: 0, h: s.dreh(1, 0) });   // vom hinteren Ende nach vorn: Front bei -z, Kästchen laufen nach hinten
    s.person(new Ablauf([1.35, 0], [-2, 0]).steh(2.5, 'steh').geh([[-0.85, 0]], { v: 0.7, tr: 'huepf' }).steh(2, 'winkArm', [3, 0]).geh([[1.35, 0]], { v: 0.7, tr: 'huepf' }), { kind: true }); s.person(new Ablauf([0.2, 0.62], [0.55, 0.3]).steh(16, 'hocke').steh(4, 'steh'), { kind: true }); return s;
  }
});
export const SPRUECHE = an('sprueche') ? ['Endlich, mir sind schon die Finger eingefroren.', 'Hast du Kaffee dabei?', 'Pünktlicher als jeder Bus!', 'Einmal zum nächsten Einsatz, bitte.', 'Der Schreibkram kann warten, los geht’s!', 'Ich sitz heute aber nicht in der Mitte.'] : [];

// ------------------------------------------------------------ Fahndung (fahndung.js): Merkmale und Gründe
export const GRUENDE = { p: ['Schwarzfahren', 'Beleidigung', 'Geldfälschung', 'Verstoß gegen Bewährungsauflagen'], w: ['Kennzeichendiebstahl', 'illegale Müllentsorgung', 'Fahren trotz Fahrverbot'] };
export const personen = ({ teil, Q, K, KO, frisur }) => nur({
  augenklappe: { t: 'schwarze Augenklappe', wo: 'k', o: ['augen'], bau: () => KO([[Q(0.062, 0.05, 0.016), '#101113', 0.046, 1.66, -0.117, -0.3], [Q(0.17, 0.011, 0.012), '#101113', -0.02, 1.692, -0.117, 0, 0, -0.2]]) },
  fliege: { t: 'rote Fliege', wo: 'k', nicht: ['#7a2630', '#a33f2c'], o: ['hals', 'brust'], bau: () => teil([[Q(0.03, 0.034, 0.03), '#8f1c22', 0, 1.462, -0.12], ...[-1, 1].flatMap(s => [[Q(0.05, 0.05, 0.022), '#b3252b', s * 0.037, 1.462, -0.118], [Q(0.022, 0.066, 0.02), '#b3252b', s * 0.066, 1.462, -0.116]])]) },
  pinkhaar: { t: 'pink gefärbte Haare', wo: 'k', o: ['kopf'], farbe: () => new THREE.Color('#cf5a9c'), bau: () => frisur(31, 1) },
  dutt: { t: 'zwei Dutts', wo: 'k', o: ['kopf'], farbe: p => p.hair, bau: () => frisur(34, 1) },
  blumen: { t: 'Blumenstrauß in der Hand', wo: 'handR', o: ['hand'], bau: () => teil([[new THREE.CylinderGeometry(0.1, 0.025, 0.3, 9, 1, true), '#e9dfc8', 0.02, -0.6, -0.1, 0, -0.5], [new THREE.SphereGeometry(0.085, 8, 6), '#4a7a3d', 0.02, -0.5, -0.155], ...[[0, 0.05, -0.02], [0.065, 0.03, 0.02], [-0.06, 0.035, 0.015], [0.03, 0.045, 0.06], [-0.03, 0.03, -0.075], [0.045, 0.025, -0.07]].map(([x, y, z], i) => [new THREE.SphereGeometry(0.036, 7, 6), ['#d0202b', '#ffcf2e', '#e56aa6'][i % 3], 0.02 + x, -0.465 + y, -0.17 + z])]) },
  gehstock: { t: 'Gehstock in der Hand', wo: 'handR', o: ['hand'], bau: () => teil([[new THREE.CylinderGeometry(0.013, 0.011, 0.76, 7), '#6e4b2f', 0.03, -1.02, -0.02], [Q(0.028, 0.028, 0.14), '#4a3020', 0.03, -0.64, -0.03], [new THREE.CylinderGeometry(0.018, 0.018, 0.03, 7), '#1d1f22', 0.03, -1.39, -0.02]]) }
});
export const KAHL_NEU = { pinkhaar: 1, dutt: 1 };   // für menschen.js: Haare des Merkmals statt der gewöhnlichen
export const wagenteile = ({ Q, buegel, aufDach, zus, flaeche, strahl, rohr, teil }) => nur({
  surfbrett: { t: 'Surfbrett auf dem Dach', o: ['dach'], hoch: 1.8, bau: aufDach(y => [...buegel(y), [new THREE.SphereGeometry(1, 14, 8).scale(0.27, 0.045, 1.08), '#efe9dc', 0, y + 0.125, 0.32], [new THREE.SphereGeometry(1, 14, 8).scale(0.1, 0.047, 1.0), '#2f9aa8', 0, y + 0.128, 0.32], [Q(0.02, 0.15, 0.14), '#2f9aa8', 0, y + 0.22, 1.2]]) },
  tannenbaum: { t: 'Tannenbaum auf dem Dach', o: ['dach'], hoch: 1.8, bau: aufDach(y => [...buegel(y), ...[[0.27, 0.75, -0.2], [0.24, 0.7, 0.2], [0.19, 0.65, 0.58], [0.13, 0.55, 0.95]].map(([r, l, z], i) => [new THREE.ConeGeometry(r, l, 9).rotateX(PI / 2), i % 2 ? '#35602f' : '#2c5228', 0, y + 0.3, z]), [new THREE.CylinderGeometry(0.035, 0.035, 0.3, 7).rotateX(PI / 2), '#5a4332', 0, y + 0.3, -0.68]]) },
  wimpern: { t: 'Wimpern an den Scheinwerfern', o: ['front'], bau: md => { if (!md.fl) return null; const [x, y, b, h] = md.fl, l = [-1, 1].flatMap(s => [-0.36, -0.12, 0.12, 0.36].flatMap(q => { const p = strahl(md, 'v', s * x + q * b, y + h * 0.25); return p ? [rohr([p.x, p.y, p.z + 0.01], [p.x + q * 0.05 + s * 0.012, p.y + h * 0.25 + 0.075, p.z - 0.05], 0.009, '#101113')] : []; })); return l.length ? teil(l) : null; } },
  flammen: { t: 'aufgeklebte Flammen an den Seiten', o: ['seite'], hoch: 1.8, bau: md => { if (!md.ax) return null; const a = md.L / 2 - md.ax[1] + md.r + 0.1, b = md.L / 2 - md.ax[0] - md.r - 0.1, h = Math.min(md.H || 1.5, 1.7) * 0.25; return zus(['l', 'r'].map(r => flaeche(md, r, a, b, 44, h, h + 0.3, 12, (s, t) => t < 0.3 * (1 - s) ? '#ffcf2e' : t < 0.62 * (1 - s) ? '#f08a1f' : '#d8391f', { ab: 0.012, maske: (s, t) => t < (1 - s * 0.85) * (0.45 + 0.5 * Math.abs(Math.sin(s * 13))) }))); } }
});

// ------------------------------------------------------------ Aussehen (figur.js): Plätze in den Listen bleiben auch abgeschaltet erhalten
export const HAARE = [['Türkis', '#2aa5a0'], ['Orange', '#e0702a'], ['Erdbeerblond', '#cf9064'], ['Bordeaux', '#5c1a2b']];
export const GESICHT = ['Tiger', 'Hase', 'Schwarz-Weiß-Grün', 'Regenbogen', 'Blaulicht-Blitz'], BRILLEN = ['Herzbrille', 'Sportbrille'];
const ZU = { hf: i => i >= 18 && !an('haarfarben'), bf: i => i >= 19 && !an('haarfarben'), mal: i => i >= 9 && !an(['tiger', 'hase', 'streifen', 'regenbogen', 'blitz'][i - 9]), brille: i => i >= 7 && !an(['herzbrille', 'sportbrille'][i - 7]) };
export const zu = (k, i) => !!ZU[k] && ZU[k](i);   // abgeschaltet: nicht mehr wählbar, wer es trägt, bekommt die Vorgabe
export function malen(name, { punkt, strich, balken, weg, c }) {
  const D = '#1b1413';
  if (name === 'Tiger') { punkt(0, -0.027, 0.014, 0.01, D); for (const s of [-1, 1]) { punkt(s * 0.03, -0.05, 0.03, 0.02, '#ffffff', 0.9); punkt(s * 0.07, -0.02, 0.026, 0.034, '#ee8a22', 0.9); for (const [y, l] of [[-0.002, 0.03], [-0.018, 0.034], [-0.034, 0.028]]) strich([[s * 0.098, y + 0.004], [s * (0.098 - l), y - 0.003]], D, 0.0052); for (const [x, y] of [[0.022, -0.046], [0.03, -0.054]]) punkt(s * x, y, 0.0022, 0.0022, D); } punkt(0, 0.055, 0.045, 0.022, '#ee8a22', 0.9); for (const [x, y, l] of [[0, 0.064, 0.012], [0.02, 0.06, 0.009], [-0.02, 0.06, 0.009]]) strich([[x, y + l * 0.7], [x * 0.7, y - l]], D, 0.0055); }
  if (name === 'Hase') { punkt(0, -0.027, 0.012, 0.009, '#e58aa8'); strich([[0, -0.035], [0, -0.049]], D, 0.0026); for (const s of [-1, 1]) { punkt(s * 0.026, -0.043, 0.02, 0.014, '#ffffff', 0.9); punkt(s * 0.066, -0.026, 0.016, 0.012, '#f3a9c0', 0.75); for (const [a, b] of [[-0.038, -0.033], [-0.045, -0.049]]) strich([[s * 0.046, a], [s * 0.088, b]], D, 0.0024); } balken(-0.0052, -0.0725, 0.0092, 0.017, '#ffffff'); balken(0.0052, -0.0725, 0.0092, 0.017, '#ffffff'); }
  if (name === 'Schwarz-Weiß-Grün') for (const s of [-1, 1]) ['#17181a', '#ffffff', '#1d7a45'].forEach((q, i) => balken(s * 0.067, -0.021 - i * 0.0075, 0.034, 0.0077, q));
  if (name === 'Regenbogen') ['#d0202b', '#f08a1f', '#ffcf2e', '#2fa34f', '#2f7dc4', '#7a45b0'].forEach((q, i) => { const r = 0.034 - i * 0.0044; strich(Array.from({ length: 15 }, (_, j) => { const a = j / 14 * PI; return [0.066 + Math.cos(a) * r, -0.046 + Math.sin(a) * r]; }), q, 0.005); });
  if (name === 'Blaulicht-Blitz') { const P = [[-0.052, 0.07], [-0.03, 0.07], [-0.038, 0.034], [-0.022, 0.034], [-0.052, -0.052], [-0.049, 0.012], [-0.066, 0.012]]; c.fillStyle = '#1f5fd8'; weg(P); c.fill(); strich([...P, P[0]], '#dfeaff', 0.0028); }
}
export function brille(i, s, x, y, z, { Q, ring, kugel, L, dr }) {   // je Auge; Bügel und Steg kommen aus figur.js
  if (i === 7) { const h = new THREE.Shape(), k = 0.0285; for (let j = 0; j <= 28; j++) { const t = j / 28 * 2 * PI, u = k * Math.sin(t) ** 3, v = k * (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) / 16; j ? h.lineTo(u, v) : h.moveTo(u, v); } for (const [f, d, t, c] of [[1, 0, 0.004, '#c8203f'], [0.78, 0.0035, 0.003, '#5e1022']]) L.push([new THREE.ExtrudeGeometry(h, { depth: t, bevelEnabled: false }).scale(f, f, 1).rotateY(dr).translate(x, y + 0.001, z - d + 0.001), c]); }
  else L.push([kugel(x + s * 0.004, y - 0.003, z + 0.007, 0.034, [1.02, 0.66, 0.22], 3), '#d8581c'], [Q(0.064, 0.0052, 0.005, x + s * 0.002, y + 0.0135, z + 0.0005, dr), '#1b1c20']);
}

// ------------------------------------------------------------ Lern-PC: Blitzrunde (lernpc.js mischt diese Methoden ein). 60 Sekunden, jede Straße ein Versuch
const RUNDE = 60;
export const BLITZ = {
  blitz: 0,
  blitzStart() { this.punkteZ = 0; this.bisZ = performance.now() + RUNDE * 1000; clearInterval(this.uhrZ); this.uhrZ = setInterval(() => { if (!this.offen || this.art !== 'z') { clearInterval(this.uhrZ); return; } this.blitzStand(); if (performance.now() >= this.bisZ) this.blitzEnde(); }, 200); this.blitzNaechste(); },
  blitzStand() { this.zahl.textContent = `${Math.max(0, Math.ceil((this.bisZ - performance.now()) / 1000))} s · ${this.punkteZ} richtig`; },
  blitzNaechste() { this.zeig = []; this.sperre = false; this.sag(''); this.ganz(); this.blitzFrage(this.ziehe(this.M)); },
  blitzFrage(s) { this.ziel = s; this.kopf('Blitzrunde: Wo ist diese Straße?', s.n); this.setzKnoepfe(['Überspringen', () => this.blitzFalsch('')]); this.blitzStand(); this.malen(); },
  blitzKlick(l) { const s = this.ziel, t = l.find(q => q[0] === s); if (!t || t[1] > l[0][1] + 5) { this.blitzFalsch(`Das war „${l[0][0].n}“.`, l[0][0]); return; } this.punkteZ++; this.F.add(s.n); this.gewusst(s.n); this.sichern(); this.klang(true); this.zeig = [[s, 'gut']]; this.sperre = true; this.sag('Richtig!', 'gut'); this.blitzStand(); this.malen(); this.spaeter(() => this.blitzNaechste(), 450); },
  blitzFalsch(t, x) { const s = this.ziel; if (this.sperre) return; this.sperre = true; this.klang(false); this.zeig = [...(x ? [[x, 'falsch']] : []), [s, 'frage']]; this.sag(`${t} Gesucht war die gelbe Straße.`.trim(), 'schlecht'); this.malen(); this.spaeter(() => this.blitzNaechste(), 1300); },
  blitzEnde() { clearInterval(this.uhrZ); clearTimeout(this.weiterT); const n = this.punkteZ, neu = n > this.blitz; if (neu) { this.blitz = n; this.sichern(); } this.sperre = true; this.ziel = null; this.zeig = []; this.zahl.textContent = ''; this.kopf('Zeit ist um', `${n} ${n === 1 ? 'Straße' : 'Straßen'} gefunden`); this.sag(neu ? 'Neuer Bestwert!' : `Dein Bestwert: ${this.blitz}`, neu ? 'gut' : 'info'); this.setzKnoepfe(['Noch einmal', () => this.los('z'), true], ['Zu den Übungen', () => this.start()]); this.malen(); }
};
