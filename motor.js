// Motorgeräusche der Streifenwagen (Nutzer 29.12.: für jedes Fahrzeug ein eigenes; später am Tag: blecherner, die reinen Töne davor klangen nach Sci-Fi und
// Aufziehauto). Alles künstlich erzeugt, keine Aufnahmen. Aufgebaut wie ein echter Motor statt aus einzelnen Tönen:
//  1. Jede Zündung ist ein Druckstoss mit etwas Rauschen, jeder Zylinder und jeder Takt fällt leicht anders aus (kein sauberer Dauerton).
//  2. Der Stoss läuft durch ein Auspuffrohr mit Topf (feste Resonanzen, die bei steigender Drehzahl stehen bleiben).
//  3. Dazu schlagen Einspritzung und Ventile auf Blech: viele kurze, verstimmte Eigenfrequenzen von Haube, Block und Hitzeschild.
// zuend = Zündwinkel (Grad im Arbeitsspiel von 720), bank = Lautstärke je Zündung (zwei Auspuffbänke, ungleiche Zylinder), streu = Unterschied von Takt zu Takt,
// stoss = Länge des Druckstosses (Grad), fauch = Rauschen im Stoss, rohr = Auspufflänge (m), dumpf = Auspufftopf dämpft ab (Hz), hart = Verzerrung bei Last,
// blech = [tiefste, höchste Eigenfrequenz (Hz), Nachklingen (ms)], klapper = Anteil Blech [Leerlauf, Vollgas], tick = Ventile zwischen den Zündungen,
// aus = Anteil Auspuff [ohne Gas, Vollgas], hell = Dämpfung aussen/innen (Hz), wind = Fahrtwind, pfeif = Turbo, pegel = Ausgleich der Lautstärke (gemessen),
// R/fd/r = Gänge, Achse, Reifen (genähert), hoch/runter = Schaltdrehzahl [ohne Gas, Zuschlag bei Vollgas] / [ohne Gas, mit Gas], schlupf = Anfahrdrehzahl
export const KLANG = (() => {
  const acht = [5.25, 3.36, 2.172, 1.72, 1.316, 1, 0.822, 0.64], ford = [4.69, 3.31, 3.01, 1.92, 1.45, 1, 0.75, 0.62], sechs = [0, 120, 240, 360, 480, 600];
  const vito = { zuend: [0, 180, 360, 540], bank: [1, 0.86, 0.95, 0.9], streu: 0.12, stoss: 60, fauch: 0.3, rohr: 2.9, dumpf: 700, hart: 1.6, blech: [480, 4200, 6.1], klapper: [0.8, 1], tick: 0.35, aus: [0.7, 1], hell: [6000, 2300], wind: 1, pfeif: 1, pegel: 1.1,
    R: [5.503, 3.333, 2.315, 1.661, 1.211, 1.0, 0.865, 0.717, 0.601], fd: 3.27, r: 0.34, idle: 750, max: 4400, hoch: [1500, 1250], runter: [900, 1250], schlupf: 1000 };
  return {
    vito,                                                                                                                                                                  // 2.1-Diesel, nagelt mässig
    smax: { ...vito, pegel: 1.15, bank: [1, 0.92, 0.97, 0.94], stoss: 65, rohr: 2.3, dumpf: 850, blech: [700, 4800, 4.4], klapper: [0.55, 0.75], tick: 0.25, pfeif: 2.5, R: ford, fd: 3.2, idle: 780, hoch: [1500, 1400] },   // leiser gedämmter Diesel, Turbo hörbar
    tourneo: { ...vito, pegel: 0.9, bank: [1, 0.78, 0.94, 0.84], streu: 0.17, stoss: 60, rohr: 3.6, dumpf: 560, blech: [380, 3600, 8.8], klapper: [1.3, 1.5], tick: 0.5, R: ford, fd: 3.9, r: 0.35, idle: 820, hoch: [1550, 1150] },   // Transporter: tief, nagelt und scheppert
    bmw: { ...vito, pegel: 1.05, bank: [1, 0.94, 0.98, 0.92], stoss: 55, rohr: 1.9, dumpf: 1200, hart: 2.6, blech: [650, 5200, 5.0], klapper: [0.6, 0.8], tick: 0.3, aus: [0.7, 1.25], hell: [7000, 2500], pfeif: 1.4, R: acht, fd: 2.81, r: 0.325, idle: 800, max: 4900, hoch: [1600, 2300], runter: [1000, 1600] },   // sportlicher Diesel, dreht höher
    zivil: { ...vito, pegel: 0.82, zuend: sechs, bank: [1, 0.95, 0.98, 0.93, 0.99, 0.95], streu: 0.08, stoss: 55, rohr: 2.5, dumpf: 1000, hart: 2.2, blech: [600, 4600, 4.4], klapper: [0.45, 1], tick: 0.25, aus: [0.75, 1.2], hell: [6500, 2400], R: acht, fd: 2.65, r: 0.345, idle: 680, max: 4900, hoch: [1500, 2200], runter: [950, 1500] },   // Reihen-Sechszylinder: dicht und ruhig
    porsche: { ...vito, pegel: 0.5, zuend: sechs, bank: [1, 0.62, 0.95, 0.66, 0.98, 0.6], streu: 0.12, stoss: 50, fauch: 0.45, rohr: 1.25, dumpf: 2400, hart: 4.5, blech: [900, 6500, 5.0], klapper: [1.1, 1.9], tick: 0.9, aus: [0.7, 1.4], hell: [9500, 3400], pfeif: 0.8, R: [4.89, 3.17, 2.15, 1.56, 1.18, 0.94, 0.76, 0.61], fd: 3.39, r: 0.36, idle: 820, max: 7200, hoch: [2200, 4300], runter: [1300, 2600], schlupf: 1500 },   // Boxer: zwei Bänke, heiser, Ventilrasseln
    motorrad: { ...vito, pegel: 0.95, zuend: [0, 360], bank: [1, 0.88], streu: 0.16, stoss: 75, fauch: 0.4, rohr: 1.05, dumpf: 1900, hart: 3.8, blech: [800, 6000, 5.5], klapper: [1, 1], tick: 1.1, aus: [0.8, 1.35], hell: [8500, 8500], wind: 2, pfeif: 0, R: [2.438, 1.714, 1.296, 1.059, 0.943, 0.848], fd: 4.8, r: 0.32, idle: 1100, max: 7800, hoch: [2600, 3900], runter: [1700, 2900], schlupf: 1800 },   // Boxer-Zweizylinder, luftig, klappert
    audi: { ...vito, pegel: 1, elektro: true, hell: [6000, 2300], R: [1], fd: 11.5, r: 0.36, idle: 0, max: 17000, hoch: [1e9, 0], runter: [-1, -1], schlupf: 0 }                        // elektrisch: im Stand still, sonst Abrollen, Getriebe und leises Surren
  };
})();
const BASIS = 2000, SPIELE = 72;   // Aufnahme-Drehzahl der Schleife (1/min) und Zahl der Arbeitsspiele: so lang, dass keine Wiederholung auffällt
const zufall = s => () => (s = s * 16807 % 2147483647) / 2147483647;
const VORRAT = new Map(), rauschen = [];
function normiert(d, ziel) { let q = 0, m = 0; for (const x of d) m += x; m /= d.length; for (let i = 0; i < d.length; i++) { d[i] -= m; q += d[i] * d[i]; } const f = ziel / Math.sqrt(q / d.length || 1); for (let i = 0; i < d.length; i++) d[i] *= f; return d; }
function schleifen(p, sr) {   // trockene Zündstösse und Schläge aufs Blech, nahtlos wiederholbar
  const T = sr * 120 / BASIS, N = Math.round(T * SPIELE), aus = new Float32Array(N), schlag = new Float32Array(N), Z = zufall(p.zuend.length * 1000 + p.rohr * 997 | 0), g = T / 720;
  const stoss = (ort, laut) => { const a = p.stoss * g, n = Math.round(a * 4.5), o = Math.round(ort); let r = 0; for (let i = 0; i < n; i++) { const t = i / a, e = t < 0.12 ? t / 0.12 : Math.exp(-(t - 0.12) * 2.6); r += (Z() * 2 - 1 - r) * 0.5; aus[((o + i) % N + N) % N] += laut * e * (1 - 0.55 * t + p.fauch * r * 2.2); } };
  const klack = (ort, laut, ms) => { const a = ms * sr / 1000, n = Math.round(a * 5), o = Math.round(ort); for (let i = 0; i < n; i++) schlag[((o + i) % N + N) % N] += laut * Math.exp(-i / a) * (Z() * 2 - 1); };
  for (let k = 0; k < SPIELE; k++) p.zuend.forEach((w, i) => {
    const s = 1 + p.streu * (Z() + Z() - 1) * 1.6, o = (k * 720 + w + (Z() - 0.5) * 5) * g; stoss(o, p.bank[i] * s); klack(o - 6 * g, p.bank[i] * s, 0.5 + Z() * 0.4);
    klack(o + (70 + Z() * 8) * g, p.tick * (0.6 + Z() * 0.6), 0.3); klack(o + (130 + Z() * 8) * g, p.tick * (0.4 + Z() * 0.5), 0.25); });
  return [normiert(aus, 0.3), normiert(schlag, 0.3)];
}
function rohr(p, sr) {   // Auspuff: Rohrresonanzen (ungerade Vielfache), Topf dämpft nach oben; dazu der direkte Schall
  const n = Math.round(sr * 0.12), d = new Float32Array(n), Z = zufall(77 + p.rohr * 100 | 0), f1 = 460 / (4 * p.rohr);
  for (let m = 1; m < 60; m++) { const f = f1 * (2 * m - 1) * (1 + (Z() - 0.5) * 0.06); if (f > 7000) break; const h = Math.min(1, f / 170) / (1 + (f / p.dumpf) ** 1.4) * (0.6 + 0.8 * Z()), ab = 0.02 / (1 + f / 900), ph = Z() * 6.28; for (let i = 0; i < n; i++) d[i] += h * Math.exp(-i / sr / ab) * Math.sin(6.2832 * f * i / sr + ph); }
  d[0] += 1.5; return d;
}
function blech(p, sr) {   // Haube, Block, Hitzeschild: viele verstimmte Eigenfrequenzen, kurz nachklingend
  const n = Math.round(sr * 0.09), d = new Float32Array(n), Z = zufall(4711 + p.blech[0]), [a, b, ms] = p.blech;
  for (let m = 0; m < 110; m++) { const f = a * Math.pow(b / a, (m + Z()) / 110), h = (0.35 + Z() ** 2 * 1.3) * Math.pow(a / f, 0.35), ab = ms / 1000 * (0.35 + 0.8 * Z()) * Math.pow(a / f, 0.3), ph = Z() * 6.28; for (let i = 0; i < n; i++) d[i] += h * Math.exp(-i / sr / ab) * Math.sin(6.2832 * f * i / sr + ph); }
  return d;
}
function energie1(d) { let q = 0; for (const x of d) q += x * x; const f = 1 / Math.sqrt(q); for (let i = 0; i < d.length; i++) d[i] *= f; return d; }
export function buildEngine(a, dest, p) {
  const sr = a.sampleRate, puffer = d => { const b = a.createBuffer(1, d.length, sr); b.copyToChannel(d, 0); return b; }, G = (x = 0) => { const g = a.createGain(); g.gain.value = x; return g; };
  const bq = (type, f, Q, g) => { const b = a.createBiquadFilter(); b.type = type; b.frequency.value = f; if (Q != null) b.Q.value = Q; if (g != null) b.gain.value = g; return b; };
  const quelle = b => { const s = a.createBufferSource(); s.buffer = b; s.loop = true; return s; };
  // Rauschen aus langen Puffern (13 s und 17 s): eine kurze Schleife ist als wiederkehrendes „Wuschen“ hörbar
  if (!rauschen[0] || rauschen[0].sampleRate !== sr) [13, 17].forEach((s, i) => { rauschen[i] = puffer(Float32Array.from({ length: Math.round(sr * s) }, () => Math.random() * 2 - 1)); });
  const noise = quelle(rauschen[0]), noise2 = quelle(rauschen[1]), eng = G(), quellen = [noise, noise2], n = { p, quellen, eng };
  if (p.elektro) {   // Zahneingriff mit unruhigem Lauf (schmales Rauschen statt Pfeifton) und ein leises tiefes Summen
    n.mahl = [[1, 7, 1], [2.02, 9, 0.5], [3.4, 8, 0.28]].map(([k, Q, g]) => { const f = bq('bandpass', 200, Q), v = G(g * Q * 0.5); noise.connect(f).connect(v).connect(eng); return { k, f }; });
    const o = a.createOscillator(); o.type = 'triangle'; o.frequency.value = 40; n.summ = G(); o.connect(n.summ).connect(eng); n.o = o; quellen.push(o);
  } else {
    const id = JSON.stringify([p.zuend, p.bank, p.streu, p.stoss, p.fauch, p.rohr, p.dumpf, p.blech, p.tick, sr]); let v = VORRAT.get(id);
    if (!v) { v = [...schleifen(p, sr), energie1(rohr(p, sr)), energie1(blech(p, sr))].map(puffer); VORRAT.set(id, v); }
    const aus = n.aus = quelle(v[0]), schlag = n.schlag = quelle(v[1]), falte = b => { const c = a.createConvolver(); c.normalize = false; c.buffer = b; return c; }; quellen.push(aus, schlag);
    n.druck = G(1); const hart = a.createWaveShaper(), K = 1025, kurve = new Float32Array(K); for (let i = 0; i < K; i++) { const x = i / (K - 1) * 2 - 1; kurve[i] = Math.tanh(x * p.hart * 1.5 + 0.25) - Math.tanh(0.25); } hart.curve = kurve;
    n.ausG = G(); n.blechG = G(); aus.connect(n.druck).connect(hart).connect(falte(v[2])).connect(bq('lowshelf', 280, null, -6)).connect(n.ausG).connect(eng);
    const bl = falte(v[3]); schlag.connect(bl); n.mit = G(0.3); hart.connect(n.mit).connect(bl); bl.connect(n.blechG).connect(eng);   // die Zündstösse bringen das Blech mit zum Scheppern
    const turb = bq('bandpass', 2300, 3); n.turbG = G(); noise.connect(turb).connect(n.turbG).connect(eng);
  }
  const roll = bq('lowpass', 420, 0.5), hiss = bq('lowpass', 2400, 0.5), wind = bq('bandpass', 1100, 0.5); n.rollG = G(); n.hissG = G(); n.windG = G();   // Reifen, helles Abrollen, Fahrtwind
  n.cam = bq('lowpass', 3000, 0.6); const hp = bq('highpass', 45, 0.7); n.out = G();
  noise2.connect(roll).connect(n.rollG).connect(n.cam); noise2.connect(hiss).connect(n.hissG).connect(n.cam); noise2.connect(wind).connect(n.windG).connect(n.cam);
  eng.connect(n.cam); n.cam.connect(hp).connect(n.out).connect(dest); quellen.forEach(o => o.start(a.currentTime)); return n;
}
export function setEngine(n, a, rpm, load, v, inside, vol, k) {   // k: Zeitkonstante
  const t = a.currentTime, p = n.p, T = (q, x) => q.setTargetAtTime(x, t, k), m = (q, x) => q[0] + (q[1] - q[0]) * x;
  if (p.elektro) {
    const f = Math.max(30, rpm / 60 * 2.6), an = Math.min(1, v / 6);
    for (const q of n.mahl) T(q.f.frequency, Math.min(9000, f * q.k)); T(n.o.frequency, Math.min(220, 38 + v * 3.2)); T(n.summ.gain, 0.05 * an * (0.4 + 0.6 * load)); T(n.eng.gain, p.pegel * an * (0.35 + 0.65 * load));
  } else {
    const d = rpm / p.max; T(n.aus.playbackRate, rpm / BASIS); T(n.schlag.playbackRate, rpm / BASIS); T(n.druck.gain, 0.45 + 0.75 * load);
    T(n.ausG.gain, m(p.aus, load) * 0.16); T(n.blechG.gain, m(p.klapper, load) * (0.2 + 0.2 * load) * (0.7 + 0.9 * d)); T(n.turbG.gain, 0.012 * load * Math.min(1, rpm / 2500) * p.pfeif); T(n.eng.gain, p.pegel * (0.5 + 0.4 * load + 0.4 * d));
  }
  T(n.rollG.gain, Math.min(0.35, v * 0.018)); T(n.hissG.gain, Math.min(0.06, v * 0.0035)); T(n.windG.gain, Math.min(0.03, (v / 34) ** 2 * 0.03) * p.wind);
  T(n.cam.frequency, p.hell[inside ? 1 : 0]); T(n.out.gain, 0.3 * vol * (inside ? 1.2 : 1));
}
export function motorLauf(E, p, v, rev, dt) {   // Gang und Drehzahl aus Tempo und Gas (E.thr)
  const wheel = v / (2 * Math.PI * p.r) * 60 * p.fd; E.shiftCd -= dt;
  if (rev || v < 0.5) E.gear = 1;
  else if (E.shiftCd <= 0) {
    const g = E.gear, now = wheel * p.R[g - 1];
    if (g < p.R.length && now > p.hoch[0] + p.hoch[1] * E.thr) { E.gear++; E.shiftCd = 0.7; }        // sparsam früh, bei Vollgas spät
    else if (g > 1 && now < p.runter[E.thr > 0.5 ? 1 : 0]) { E.gear--; E.shiftCd = 0.7; }   // Rückschalten
  }
  let target = Math.max(p.idle, wheel * p.R[E.gear - 1]);
  if (E.gear === 1 && v < 7) target = Math.max(target, p.idle + p.schlupf * E.thr * (1 - v / 9));   // Wandler-Schlupf beim Anfahren
  target = Math.min(p.max, target);
  E.rpm += (target - E.rpm) * Math.min(1, dt * (E.shiftCd > 0.45 ? 14 : 6));
}
