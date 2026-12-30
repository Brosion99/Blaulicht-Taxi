// Seltene Einsätze und Entfernung „Zufall“ (Nutzer 29.12.2026). game.js ruft SELTEN beim Ziehen, Aufbauen und Ablaufen eines Einsatzes auf.
// Im Mehrspielermodus kommen sie nicht vor: Dort zählt nur die Nummer in der Liste CALLS, die auf allen Geräten gleich sein muss.
// w: seltener als jeder andere Einsatz (der seltenste in CALLS hat 0,3). ort = fester Ort statt gezogener Adresse, funk/funkS = Text und Funkspruch vor und nach der Adresse.
import { EINSAETZE, einsatzPrep, einsatzStart } from './ideen.js';   // eigene Ideen (Nutzer 30.12.)
const W = 0.2;
export const TRANSPORT = { t: 'Gefangenentransport', sc: 'gef1', ort: 'wache', w: W, vor: 'Gefangenentransport zum Amtsgericht. Gefangenen an der Wache abholen, ', nach: ', Hintereingang auf der Rückseite.' };
export const TRANSPORT2 = { t: 'Gefangenentransport', sc: 'gef2', ort: 'gericht', vor: 'Gefangenen zum Amtsgericht bringen, ', nach: ', Vorplatz Am Stadtgraben.', a: 'So, wir sind da. Einmal aussteigen, bitte. Wir bringen ihn zur Vorführung.' };
export const LISTE = [
  TRANSPORT,
  { t: 'Kollegen brauchen Hilfe', sc: 'kollegen', w: W, a: 'Wir sind da! Lassen Sie sofort den Kollegen los!' },
  { t: 'Schlägerei mit mehreren Tatverdächtigen', sc: 'schlaegerei', w: W, a: 'Polizei! Sofort aufhören! Auseinander!' },
  { t: 'Raub auf Kiosk, Täter flüchtet zu Fuß', sc: 'flucht', w: W, a: 'Stehen bleiben, Polizei!' },
  { t: 'gestohlener Pkw gefunden, Tatverdächtiger am Fahrzeug', sc: 'gestohlen', w: W, a: 'Polizei! Hände dahin, wo ich sie sehen kann!' },
  { t: 'Bombenfund bei Bauarbeiten, Straße absperren', sc: 'bombe', w: W, a: 'Bitte alle zurücktreten. Wir sperren ab, bis der Kampfmittelräumdienst da ist.' },
  { t: 'brennender Müllcontainer', sc: 'brand', w: W, a: 'Abstand halten, bitte! Ich hole den Feuerlöscher.' },
  { t: 'Schwan auf der Fahrbahn', sc: 'schwan', w: W, a: 'Vorsicht, der faucht. Na komm, zurück zum Aasee mit dir.' },
  ...EINSAETZE
];
// Vom Nutzer im Luftbild markiert: Ecke an der Rückseite der Wache Friesenring, Vorplatz des Amtsgerichts am Stadtgraben. S = blauer Kreis, D = Tür.
export const FEST = {
  wache: { str: 'Friesenring', nr: '43', S: [-783, -1388], D: [-781.6, -1383.4] },
  gericht: { str: 'Gerichtsstraße', nr: '2', S: [-734, 145], D: [-736, 137.2] }
};
// Orte mit vielen Einsätzen und bekannte Plätze je Stadtteil: [Name, x, z, Umkreis in m, Gewicht]. Plätze laut OpenStreetMap, Auswahl geschätzt.
export const HAUPTORTE = [
  ['Hauptbahnhof', 420, 640, 170, 3], ['Bremer Platz', 649, 510, 150, 2], ['Prinzipalmarkt', 0, 58, 130, 1.5], ['Domplatz', -145, -25, 130, 1], ['Kuhviertel', -560, -350, 170, 2], ['Ludgeristraße', -40, 400, 170, 1.5], ['Salzstraße', 216, 96, 150, 1],
  ['Aegidiimarkt', -338, 223, 140, 1], ['Ludgeriplatz', -105, 740, 170, 1], ['Hansaring', 908, 1021, 260, 2], ['Hafen', 850, 1190, 300, 2], ['Schlossplatz', -850, -200, 260, 1], ['Hamannplatz', 1389, -3462, 300, 3], ['Idenbrockplatz', -1690, -3650, 280, 3], ['Sprickmannplatz', -2275, -4030, 280, 2],
  ['Berg Fidel', -400, 4150, 380, 2], ['Preußenstadion', -100, 3500, 420, 1.5], ['Hiltrup Marktallee', 1081, 6477, 420, 2], ['Gievenbeck Rüschhausweg', -3850, -300, 420, 1.5], ['Wolbeck Markt', 6620, 5420, 380, 1.2], ['Gremmendorf', 3000, 4080, 420, 1.2], ['Angelmodde', 4000, 4050, 420, 1],
  ['Mecklenbeck', -2300, 2750, 480, 1], ['Roxel Pantaleonplatz', -6464, 940, 380, 1], ['Albachten', -7300, 4190, 420, 0.8], ['Nienberge', -4760, -3980, 380, 0.8], ['Handorf', 4946, -2570, 420, 1], ['Geistviertel', -405, 1861, 280, 1], ['Aasee', -700, 618, 260, 1]
];
const GROSS = new Set(['primary', 'secondary', 'tertiary']), KLEIN = new Set(['residential', 'living_street', 'unclassified']), wahl = a => a[Math.floor(Math.random() * a.length)];

export const SELTEN = {
  X: null, probe: '', an: false,   // probe: im Debug-Menü festgelegter Einsatz; an: Gefangener sitzt im Wagen
  init(X) { this.X = X; },
  // ---------------------------------------------------------- Ziehen
  liste() { return LISTE.filter(c => !c.ort || this.transportGeht()); },
  transportGeht() {   // nicht mit dem Motorrad, nur in gewählten Stadtteilen und nicht quer durch die Stadt, wenn kurze Wege gewählt sind
    const X = this.X; if (X.allein()) return false; const a = this.fest('wache'), b = this.fest('gericht'); if (!a || !b) return false;
    return X.imGebiet(a.adr) && X.imGebiet(b.adr) && Math.hypot(a.S[0] - X.st.x, a.S[1] - X.st.z) < X.weit() * 1.6;
  },
  fest(n) {   // Ziel mit fester Stelle, sonst wie spotFor in game.js
    const F = FEST[n], X = this.X, si = X.W().streets.findIndex(s => s.n === F.str), adr = ((X.W().addr || {})[F.str] || []).find(a => a[0] === F.nr); if (si < 0 || !adr) return null;
    const dx = F.D[0] - F.S[0], dz = F.D[1] - F.S[1], L = Math.hypot(dx, dz), u = [dx / L, dz / L];
    return { si, adr, S: [...F.S], R: [F.S[0] - u[0] * 3, F.S[1] - u[1] * 3], d: [-u[1], u[0]], u, hw: 3, A: [...F.D], rad: 4.2, D: F.D };
  },
  // ---------------------------------------------------------- Entfernung „Zufall“
  bis: 0, zuletzt: [], orte: null, kleine: null, grosse: null,
  // Jeder dritte bis vierte Einsatz liegt in einer kleinen Straße, sonst an einem bekannten Ort oder einer Hauptstraße. Nähere Ziele kommen etwas öfter.
  zufall() {
    const X = this.X, W = X.W(); if (!this.orte) this.vorbereiten(); if (!this.bis) this.bis = 3 + Math.floor(Math.random() * 2);
    const klein = this.bis === 1, folge = klein ? ['kleine', 'grosse', 'orte'] : Math.random() < 0.6 ? ['orte', 'grosse', 'kleine'] : ['grosse', 'orte', 'kleine'];
    for (const alt of [this.zuletzt, []]) for (const art of folge) {
      const t = this.ziehen(art, alt); if (!t) continue;
      this.bis--; this.art = art; this.zuletzt = [W.streets[t[0]].n, ...this.zuletzt].slice(0, 6); return X.spotFor(t[0], t[1]);
    }
    return null;
  },
  vorbereiten() {
    const X = this.X, W = X.W(), alle = []; this.kleine = []; this.grosse = []; this.orte = HAUPTORTE.map(o => ({ n: o[0], x: o[1], z: o[2], w: o[4], a: [] }));
    W.streets.forEach((s, si) => {
      const A = (W.addr || {})[s.n]; if (!A || !X.TYPES.has(s.k) || X.laenge(si) < 70) return; const p = s.p || 0, l = X.laenge(si); alle.push([s, si, A]);
      if (GROSS.has(s.k) && l > 300 && p >= 5 || p >= 25) this.grosse.push({ si, x: 0, z: 0, w: Math.pow(1 + p, 0.5), a: A });
      else if (KLEIN.has(s.k) && l < 360 && p <= 1) this.kleine.push({ si, x: 0, z: 0, w: 1, a: A });
    });
    const klein = new Set(this.kleine.map(q => q.si));
    for (const o of this.orte) {   // je Ort die Straßen im Umkreis ohne die ganz kleinen, belebte doppelt und dreifach
      const r = HAUPTORTE.find(h => h[0] === o.n)[3]; let S = [];
      for (const [s, si, A] of alle) { const a = A.filter(a => Math.hypot(a[1] - o.x, a[2] - o.z) < r && X.distToStreet(si, a[1], a[2]) < 45); if (a.length) S.push([s.p || 0, si, a]); }
      const gut = S.filter(q => !klein.has(q[1])); if (gut.length) S = gut; for (const [p, si, a] of S) for (let i = 0; i < 1 + Math.min(4, Math.sqrt(p)); i++) o.a.push(a.map(b => [si, b]));
    }
    this.orte = this.orte.filter(o => o.a.length);
    for (const l of [this.grosse, this.kleine]) for (const q of l) { const A = q.a; q.x = A.reduce((s, a) => s + a[1], 0) / A.length; q.z = A.reduce((s, a) => s + a[2], 0) / A.length; q.a = [A.map(a => [q.si, a])]; }   // a = Liste je Straße
  },
  ziehen(art, alt) {
    const X = this.X, W = X.W(), weit = a => Math.hypot(a[1] - X.st.x, a[2] - X.st.z), l = this[art].map(q => [q.w * (art === 'kleine' ? X.lern(W.streets[q.si].n) : 1) / (1 + (Math.hypot(q.x - X.st.x, q.z - X.st.z) / 2200) ** 2), q]);
    let tot = l.reduce((s, q) => s + q[0], 0);
    for (let k = 0; k < 60 && tot > 0; k++) {
      let r = Math.random() * tot, q = l[l.length - 1][1]; for (const e of l) if ((r -= e[0]) < 0) { q = e[1]; break; }
      const t = wahl(wahl(q.a)), n = W.streets[t[0]].n; if (alt.includes(n) || weit(t[1]) < 250 || !X.imGebiet(t[1], n) || X.distToStreet(t[0], t[1][1], t[1][2]) > 45) continue;
      return t;
    }
    const m = l.flatMap(e => e[1].a.flat()).filter(t => !alt.includes(W.streets[t[0]].n) && weit(t[1]) >= 250 && X.imGebiet(t[1], W.streets[t[0]].n) && X.distToStreet(t[0], t[1][1], t[1][2]) <= 45);   // wenige Stadtteile gewählt: gezielt suchen
    return m.length ? wahl(m) : null;
  },
  // ---------------------------------------------------------- Requisiten
  gefangener() { return { ...this.X.CIVIL(), top: '#6d7480', pants: '#2f3b52', hs: 'short', fessel: true }; },
  schwan(p) {
    const { THREE: T, boxG, merge, colored, at, figMat } = this.X, g = new T.Group(), k = '#f6f5f0', S = (r, x, y, z, a, b, c) => { const q = new T.SphereGeometry(r, 10, 8); q.scale(a, b, c); return colored(at(q, x, y, z), k); };
    const m = l => { const q = new T.Mesh(merge(l), figMat); q.castShadow = true; return q; };
    g.add(m([S(0.26, 0, 0.44, 0, 0.85, 0.78, 1.5), S(0.2, 0, 0.55, 0.3, 0.7, 0.55, 1.2), boxG(0.04, 0.24, 0.05, -0.09, 0.12, 0.02, '#23262b'), boxG(0.04, 0.24, 0.05, 0.09, 0.12, 0.02, '#23262b'), boxG(0.12, 0.02, 0.16, -0.09, 0.01, -0.03, '#23262b'), boxG(0.12, 0.02, 0.16, 0.09, 0.01, -0.03, '#23262b')]));
    const h = new T.Group(); h.position.set(0, 0.52, -0.32); h.add(m([S(0.065, 0, 0.1, -0.05, 1, 2.2, 1), S(0.055, 0, 0.32, -0.08, 1, 2.4, 1), S(0.075, 0, 0.5, -0.12, 0.9, 0.9, 1.25), boxG(0.05, 0.035, 0.13, 0, 0.485, -0.25, '#e8812a'), boxG(0.055, 0.04, 0.035, 0, 0.51, -0.195, '#17181b')])); g.add(h);
    const fl = [-1, 1].map(s => { const f = new T.Group(); f.position.set(s * 0.19, 0.56, -0.12); f.add(m([boxG(0.05, 0.3, 0.6, s * 0.03, -0.08, 0.2, '#ffffff')])); g.add(f); return f; });
    g.userData = { h, fl }; return this.X.propAdd(g, p[0], p[1], 0, 0.1);
  },
  container(p, h) {
    const { THREE: T, boxG, merge, figMat, propAdd } = this.X, g = new T.Group(), q = new T.Mesh(merge([boxG(1.35, 0.95, 0.95, 0, 0.62, 0, '#3f4a44'), boxG(1.42, 0.08, 1.0, 0, 1.12, 0, '#1d2220'), boxG(0.12, 0.14, 0.12, -0.55, 0.07, 0.35, '#15171a'), boxG(0.12, 0.14, 0.12, 0.55, 0.07, 0.35, '#15171a'), boxG(0.12, 0.14, 0.12, -0.55, 0.07, -0.35, '#15171a'), boxG(0.12, 0.14, 0.12, 0.55, 0.07, -0.35, '#15171a')]), figMat); g.add(q);
    const fl = []; for (let i = 0; i < 7; i++) { const f = new T.Mesh(new T.ConeGeometry(0.2 + (i % 3) * 0.05, 0.9, 7), new T.MeshBasicMaterial({ color: ['#ff6a12', '#ffb01f', '#ffe07a'][i % 3], transparent: true, opacity: 0.85, depthWrite: false })); f.position.set(-0.5 + i * 0.165, 1.5, (i % 2 - 0.5) * 0.35); g.add(f); fl.push(f); }
    const ra = []; for (let i = 0; i < 5; i++) { const f = new T.Mesh(new T.SphereGeometry(0.4, 8, 6), new T.MeshLambertMaterial({ color: '#3a3a3c', transparent: true, opacity: 0.35, depthWrite: false })); f.position.y = 2 + i * 0.7; g.add(f); ra.push(f); }
    propAdd(g, p[0], p[1], h, 0.1); for (const f of [...fl, ...ra]) f.castShadow = false; return { g, fl, ra };
  },
  bombe(p, h) {   // Fliegerbombe in einem kleinen Aushub
    const { THREE: T, boxG, merge, colored, at, figMat, propAdd } = this.X, B = '#5b4632', z = new T.CylinderGeometry(0.17, 0.17, 0.75, 12), s = new T.SphereGeometry(0.17, 12, 8), e = new T.CylinderGeometry(0.07, 0.17, 0.3, 12); s.scale(1, 1.5, 1);
    const l = [colored(at(new T.CylinderGeometry(1.05, 1.15, 0.05, 14), 0, 0.02, 0), '#4b3a28'), colored(at(z, 0, 0.17, 0, 0, Math.PI / 2), B), colored(at(s, 0, 0.17, -0.37, 0, Math.PI / 2), B), colored(at(e, 0, 0.17, 0.5, 0, Math.PI / 2), B), boxG(0.42, 0.03, 0.2, 0, 0.17, 0.68, B), boxG(0.03, 0.36, 0.2, 0, 0.17, 0.68, B)];
    for (let i = 0; i < 9; i++) { const w = i * 0.698, q = new T.SphereGeometry(0.2 + (i % 3) * 0.05, 6, 5); q.scale(1.3, 0.7, 1.1); l.push(colored(at(q, Math.cos(w) * 1.15, 0.05, Math.sin(w) * 1.15), i % 2 ? '#6b5238' : '#5a4530')); }
    return propAdd(new T.Mesh(merge(l), figMat), p[0], p[1], h, 0.1);
  },
  loescher(a) {   // Feuerlöscher mit Löschstrahl in den Händen
    const { THREE: T, boxG, merge, colored, at, figMat } = this.X, g = new T.Group(), k = new T.ConeGeometry(0.34, 1.7, 10, 1, true); k.rotateX(Math.PI / 2); k.translate(0, 0, -0.95);
    g.add(new T.Mesh(merge([colored(at(new T.CylinderGeometry(0.075, 0.075, 0.42, 12), 0.16, 0.95, -0.36), '#c8141c'), boxG(0.06, 0.07, 0.12, 0.16, 1.19, -0.38, '#17181b'), boxG(0.035, 0.035, 0.2, 0.05, 1.18, -0.5, '#17181b')]), figMat));
    const s = new T.Mesh(k, new T.MeshBasicMaterial({ color: '#f4f8ff', transparent: true, opacity: 0.45, depthWrite: false, side: T.DoubleSide })); s.position.set(0.05, 1.18, -0.6); g.add(s); a.g.add(g); return g;
  },
  band(a, b) {   // rot-weißes Absperrband in Kniehöhe
    const { THREE: T, boxG, merge, figMat, propAdd } = this.X, L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(2, Math.round(L / 0.4)), l = []; for (let i = 0; i < n; i++) l.push(boxG(0.02, 0.07, L / n, 0, 0.5, -L / 2 + (i + 0.5) * L / n, i % 2 ? '#d0101a' : '#f4f4f4'));
    return propAdd(new T.Mesh(merge(l), figMat), (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, Math.atan2(b[0] - a[0], b[1] - a[1]), 0.1);
  },
  // ---------------------------------------------------------- Aufbau beim Funkspruch
  prep(m, B, G) {
    const X = this.X, R = B.ref, { P, LA, PA, CA, hLane } = G, act = (o, p, mode, q) => { const a = X.addActor(o, p, q ? X.sceneFace(p, q) : G.hHouse + Math.PI, mode); if (q) a.faceP = q; B.actors.push(a); return a; }, civ = (p, mode, q) => act(X.CIVIL(), p, mode, q), pol = (p, mode, q) => act(X.OFFICER(), p, mode, q);
    switch (m.call.sc) {
      case 'gef1': case 'gef2': {
        const F = FEST[m.call.ort], [ux, uz] = m.u, [dx, dz] = m.d, V = (a, b) => [F.D[0] - ux * b + dx * a, F.D[1] - uz * b + dz * a]; R.V = V; R.D = F.D;
        if (m.call.sc === 'gef1') { R.g = act(this.gefangener(), V(0, 0.9), 'idle', m.S); R.p1 = pol(V(-0.75, 0.8), 'idle', m.S); R.p2 = pol(V(0.75, 0.8), 'idle', m.S); }
        else R.w = act({ top: '#9db7d6', pants: '#23314f', skin: '#f1c9a5', hair: '#6d6d6d', hs: 'short' }, V(1, 0.7), 'idle', m.S);   // Justizwachtmeister an der Tür
        break;
      }
      case 'kollegen': {
        X.propPolizei(LA(13), hLane);
        R.t1 = civ(P(1.5, 0.3), 'shove', P(0.7, 0.3)); R.o1 = pol(P(0.74, 0.3), 'shove', P(1.5, 0.3));
        R.t2 = civ(P(-1.6, 0.3), 'rage', P(-3, 0.3)); R.o2 = pol(P(-3.1, 0.2), 'talk', P(-1.6, 0.3)); break;
      }
      case 'schlaegerei': R.t = [[-0.4, 0.1], [0.4, 0.1], [1.9, 0.5], [2.7, 0.4]].map(([a, b], i) => civ(P(a, b), i < 2 ? 'shove' : i === 2 ? 'schlag' : 'argue', P([1, -1, 4, 0][i], b))); R.z = civ(P(-3.4, 0.5), 'point', P(0, 0.1)); break;
      case 'flucht': R.z = civ(P(-1.2, 0.4), 'point', P(8, 0.3)); R.t = civ(P(3.2, 0.3), 'idle', P(9, 0.3)); break;
      case 'gestohlen': R.cp = CA(10); X.propCar(R.cp, hLane, 4, false); R.t = civ(PA(9.2, -0.1), 'kneel', R.cp); break;
      case 'bombe': {
        const c = PA(10, 0.1); this.bombe(c, hLane + 0.6); R.z = act({ ...X.CIVIL(), top: '#f26b1d' }, PA(6.6, 0.4), 'point', c); R.c = c;
        break;
      }
      case 'brand': R.b = this.container(PA(9, 0.1), hLane); R.z = civ(PA(5.6, 0.3), 'point', PA(9, 0.1)); R.kraft = 1; R.tick = (dt, t) => this.feuer(R, dt, t); break;
      case 'schwan': { const c = LA(9, -0.2); R.s = this.schwan(c); R.sc = c; R.sw = 0; R.z = civ(PA(6, 0.4), 'point', c); R.tick = (dt, t) => this.schwanTick(R, dt, t); break; }
      default: einsatzPrep(m, { X, R, P, LA, PA, hLane, act, civ });
    }
  },
  feuer(R, dt, t) {
    if (R.loeschen) R.kraft = Math.max(0, R.kraft - dt / 7); const k = R.kraft;
    R.b.fl.forEach((f, i) => { f.visible = k > 0.03; const s = k * (0.75 + 0.35 * Math.sin(t / 90 + i * 1.9)); f.scale.set(0.5 + k * 0.6, Math.max(0.01, s), 0.5 + k * 0.6); f.position.y = 1.14 + 0.45 * s; });
    R.b.ra.forEach((f, i) => { const q = (t / 2600 + i / 5) % 1; f.position.set(Math.sin(i * 2.1 + q * 2) * 0.35 + q * 0.8, 1.6 + q * 4, Math.cos(i * 1.7) * 0.25); f.scale.setScalar(0.5 + q * 1.5); f.material.opacity = 0.38 * (1 - q) * (0.35 + 0.65 * k); });
  },
  schwanTick(R, dt, t) {
    const g = R.s, { h, fl } = g.userData, p = g.position; let q;
    if (R.weg) { q = R.weg; } else { R.sw += dt * 0.5; q = [R.sc[0] + Math.cos(R.sw) * 1.4, R.sc[1] + Math.sin(R.sw) * 1.4]; }
    const dx = q[0] - p.x, dz = q[1] - p.z, d = Math.hypot(dx, dz), v = Math.min(d, (R.weg ? 1.1 : 0.8) * dt); if (d > 0.03) { p.x += dx / d * v; p.z += dz / d * v; const w = Math.atan2(-dx, -dz) - g.rotation.y; g.rotation.y += Math.atan2(Math.sin(w), Math.cos(w)) * Math.min(1, dt * 4); }
    const zorn = R.weg ? 0.15 : 1; h.rotation.x = -0.25 * zorn + Math.sin(t / 420) * 0.12; g.rotation.z = d > 0.03 ? Math.sin(t / 110) * 0.05 : 0; fl.forEach((f, i) => { f.rotation.z = (i ? 1 : -1) * zorn * (0.55 + 0.45 * Math.sin(t / 130)); });
  },
  // ---------------------------------------------------------- Ablauf nach der Ankunft; B fehlt beim Motorrad
  start(m, S, G, A, B, later) {
    const X = this.X, R = S.ref, { P, LA, PA, hLane } = G, F = a => ({ get 0() { return a.x; }, get 1() { return a.z; } }), walkTo = X.walkTo, weg = a => X.ACT.list.includes(a) && X.removeActor(a);
    const ab = (t, p, q) => { t.o.fessel = true; walkTo(t, p, 1.1, 'idle', q); };   // gefesselt zur Seite führen
    switch (m.call.sc) {
      case 'gef2': {
        const c = X.carSide(3), g = X.addActor(this.gefangener(), c, X.st.h - Math.PI / 2, 'idle'), V = R.V; S.actors.push(g); R.g = g; if (B) { B.x = X.carSide(4)[0]; B.z = X.carSide(4)[1]; }
        later(1500, () => { walkTo(g, V(0, 0.9), 1.15, 'idle', R.D); walkTo(A, V(-0.75, 1), 1.15, 'idle', R.D); walkTo(B, V(0.7, 1.5), 1.15, 'idle', R.D, () => later(2200, () => { for (const a of [g, A, B, R.w]) walkTo(a, R.D, 0.9, 'idle', null, weg); })); });
        break;
      }
      case 'kollegen':
        walkTo(A, P(1.4, -0.75), 4.4, 'talk', F(R.t1), () => { R.t1.mode = 'haende'; R.t1.faceP = F(A); R.o1.mode = 'idle'; later(1800, () => { R.t1.mode = 'lie'; A.mode = 'kneel'; R.o1.mode = 'radio'; }); if (!B) later(3500, () => { R.t2.mode = 'haende'; }); });
        walkTo(B, P(-1.7, -0.8), 4.1, 'talk', F(R.t2), () => { R.t2.mode = 'haende'; R.t2.faceP = F(B); later(3000, () => { R.t2.o.fessel = true; R.t2.mode = 'idle'; }); });
        later(6500, () => X.subtitle('Kollege vor Ort', 'Danke, dass ihr so schnell da wart!'));
        break;
      case 'schlaegerei': {
        const [a, b, c, d] = R.t;
        walkTo(A, P(0.1, -0.7), 4.3, 'talk', F(a), () => { walkTo(a, P(-1.5, 0.45), 1.4, 'haende', F(A)); b.mode = 'haende'; b.faceP = F(A); if (!B) { c.mode = d.mode = 'haende'; } later(4500, () => { a.o.fessel = true; a.mode = 'idle'; A.mode = 'notes'; }); });
        walkTo(B, P(2.3, -0.7), 4.1, 'talk', F(c), () => { c.mode = 'haende'; c.faceP = F(B); walkTo(d, P(3.9, 0.45), 1.3, 'haende', F(B)); later(5500, () => { c.o.fessel = true; c.mode = 'idle'; }); });
        R.z.mode = 'talk'; break;
      }
      case 'flucht': {
        const t = R.t, ziel = P(17, 0.35); walkTo(t, ziel, 3.9, 'haende', F(A)); walkTo(A, P(15.6, 0.2), 4.6, 'talk', F(t), () => { t.mode = 'haende'; later(2000, () => { t.o.fessel = true; t.mode = 'idle'; later(800, () => { walkTo(t, P(3.4, 0.5), 1.25, 'idle', F(A)); walkTo(A, P(4.3, 0.45), 1.25, 'radio', F(t)); }); }); });
        walkTo(B, P(-1.2, -0.7), 1.6, 'notes', F(R.z), () => { R.z.mode = 'talk'; }); break;
      }
      case 'gestohlen': { const t = R.t; t.mode = 'haende'; walkTo(A, PA(8.4, -1), 3.4, 'talk', F(t), () => { t.faceP = F(A); later(3000, () => ab(t, PA(6.4, 0.3), F(A))); }); walkTo(B, PA(11.8, -0.7), 2.4, 'notes', R.cp); break; }
      case 'bombe': {
        const c = R.c, E = [PA(7.4, -0.6), PA(12.6, -0.6), LA(12.6, -0.9), LA(7.4, -0.9)]; walkTo(R.z, PA(1.5, 0.5), 1.3, 'idle', c);
        const next = (b, i) => { if (i > E.length) { walkTo(b, LA(4.5, -0.6), 1.4, 'direct', LA(-30)); return; } const k = i % E.length; walkTo(b, E[k], 1.7, 'idle', null, () => { if (i < E.length) X.propCone(E[k]); if (i) this.band(E[i - 1], E[k]); later(400, () => next(b, i + 1)); }); };
        next(B || A, 0); if (B) walkTo(A, PA(3.6, -0.5), 1.4, 'radio', c); break;
      }
      case 'brand': walkTo(A, PA(6.9, -0.4), 3.2, 'loeschen', PA(9, 0.1), () => { R.loeschen = true; const f = this.loescher(A); later(8000, () => { A.g.remove(f); A.mode = 'idle'; X.subtitle('Kollege', 'Feuer ist aus. Die Feuerwehr schaut noch mal drüber.'); }); }); walkTo(R.z, PA(3, 0.5), 1.4, 'idle', PA(9, 0.1)); walkTo(B, LA(4, -0.4), 1.7, 'direct', LA(-30)); break;
      case 'schwan': walkTo(A, LA(5.4, 0.1), 1.3, 'treiben', F({ get x() { return R.s.position.x; }, get z() { return R.s.position.z; } }), () => { later(1500, () => { R.weg = PA(13, 0.5); later(1200, () => walkTo(A, LA(9.5, 0.4), 0.9, 'treiben', R.weg)); }); }); walkTo(B, LA(-6, 0), 1.6, 'direct', LA(-30)); break;
      default: einsatzStart(m, { X, S, R, P, LA, PA, hLane, A, B, later, walkTo });
    }
  },
  // Gefangener steigt an der Wache ein, die beiden Kollegen gehen wieder hinein
  einsteigen(S, later) {
    const X = this.X, R = S.ref, weg = a => X.ACT.list.includes(a) && X.removeActor(a); this.an = true;
    X.walkTo(R.p1, X.carSide(4), 1.3, 'idle', X.carSide(1)); X.walkTo(R.g, X.carSide(1), 1.2, 'idle', null, g => { weg(g); later(900, () => { for (const p of [R.p1, R.p2]) X.walkTo(p, R.D, 1.3, 'idle', null, weg); }); });
  },
  // Körperhaltungen, die es in pose() von game.js nicht gibt
  pose(a, A0, A1, p) {
    if (a.mode === 'haende') { A0.rotation.z = -2.75; A1.rotation.z = 2.75; A0.rotation.x = A1.rotation.x = 0.15; }
    else if (a.mode === 'schlag') { A0.rotation.x = 1.2 + Math.max(0, Math.sin(p * 7)) * 0.5; A1.rotation.x = 1.2 + Math.max(0, -Math.sin(p * 7)) * 0.5; return -0.15; }
    else if (a.mode === 'loeschen') { A0.rotation.x = 1.0; A1.rotation.x = 1.25; A0.rotation.z = 0.3; A1.rotation.z = -0.2 + Math.sin(p * 3) * 0.12; }
    else if (a.mode === 'treiben') { A0.rotation.z = -0.9 - Math.sin(p * 3) * 0.25; A1.rotation.z = 0.9 + Math.sin(p * 3) * 0.25; }
    if (a.o.fessel && a.mode !== 'lie') { A0.rotation.set(-0.55, 0, 0.32); A1.rotation.set(-0.55, 0, -0.32); }   // Hände auf dem Rücken
    return 0;
  }
};
