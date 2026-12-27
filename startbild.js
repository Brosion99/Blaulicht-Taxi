// Startbildschirm (Nutzer 24.12.2026): Streifenwagen am Prinzipalmarkt vor St. Lamberti, langsame Kamerafahrten von unten um den Wagen.
// Nutzt die echte Spielstadt; Licht, Himmel und Requisiten gelten nur hier und werden beim Losfahren zurückgenommen.
import * as THREE from 'three';
import { MUSIK } from './musik.js';
const AUTO = { x: 1.6, z: 58, h: 3.72 }, TURM = { x: 24, z: -45 };
const RICHT = Math.atan2(TURM.x - AUTO.x, AUTO.z - TURM.z);   // vom Wagen zur Kirche (0 = Norden, positiv = Osten)
// Weitere Streifenwagen, wenn Spieler dem Raum beitreten: V-Formation hinter dem ersten. zur = Meter Richtung Kirche, quer = Meter nach rechts (vom Betrachter), h = Fahrtrichtung
const ACHSE = [0.36, -0.933], FORM = [
  { zur: 5.6, quer: 3.3 }, { zur: 5.9, quer: -4.1 }, { zur: 11.6, quer: 4.2 }, { zur: 12.2, quer: -3.2 },
  { zur: 14.0, quer: 0.5 }, { zur: 19.4, quer: 2.9 }, { zur: 19.6, quer: -2.2 }
].map(f => ({ x: AUTO.x + ACHSE[0] * f.zur - ACHSE[1] * f.quer, z: AUTO.z + ACHSE[1] * f.zur + ACHSE[0] * f.quer, h: 3.27 }));
// Kollegen neben Wagen 2 und 3 (Nutzer 26.12.): vor = Meter ab Wagenmitte nach vorn, rechts = Meter nach rechts vom Fahrer, h = Drehung gegenüber dem Wagen
const KOLLEGEN = [
  [{ vor: 1.2, rechts: -1.7, h: 0.15, o: { hair: '#2b2320', hs: 'short', skin: '#e0ac86' } }, { vor: 3.3, rechts: 0.4, h: -0.75, o: { hair: '#7a4a2a', hs: 'tail', skin: '#f3d0b4' } }],
  [{ vor: 1.5, rechts: 1.5, h: -0.15, o: { hair: '#8a6a45', hs: 'short', skin: '#f1c9a5' } }, { vor: 3.4, rechts: 0.35, h: -0.35, o: { hair: '#1f1a18', hs: 'bun', skin: '#c98f68' } }]
];
export const WAGEN_MAX = 8;   // so viele Streifenwagen stehen höchstens im Bild (Nutzer 26.12.: alle 8)
const blitz = ph => [ph < 110 || (ph > 190 && ph < 300), ph > 550 && (ph < 660 || (ph > 740 && ph < 850))];   // Doppelblitz links/rechts im Wechsel
const Z0 = 5.14 / 2, LEUCHTEN = [[0.43, 2.05, Z0 - 2.74, 1.3, true], [0.43, 2.05, Z0 - 2.36, 1.3, true], [0.36, 0.905, Z0 - 5.12, 0.5, true], [0.74, 1.96, Z0 - 0.1, 0.6, false]];   // Lage wie in makeCar: x, y, z, Größe des Scheins, Seite wie der Balken
const DREH = 0.45;   // auf den Mehrspieler-Seiten steht der erste Wagen um so viel gerader, von Anfang an und egal wie viele Spieler da sind (Nutzer 27.12.)
const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _y = new THREE.Vector3(0, 1, 0), _p = new THREE.Vector3(), _1 = new THREE.Vector3(1, 1, 1);
const weich = t => t * t * (3 - 2 * t), mix = (a, b, t) => a + (b - a) * t;
// Einstellungen: w = Winkel um den Wagen (0 = Kirche genau dahinter), r = Abstand, y = Kamerahöhe, zy = Höhe des Blickpunkts, k = Blick zwischen Wagen (0) und Kirche (1), f = Brennweite als Öffnungswinkel
const FAHRTEN = [
  { d: 17, a: { w: -20, r: 7.2, y: 0.55, zy: 9.5, k: 0.42, f: 62 }, b: { w: 24, r: 7.8, y: 0.8, zy: 10.5, k: 0.45, f: 62 } },
  { d: 14, a: { w: 26, r: 4.6, y: 0.42, zy: 5.5, k: 0.25, f: 60 }, b: { w: 6, r: 10.5, y: 1.5, zy: 11.5, k: 0.5, f: 58 } },
  { d: 15, a: { w: -30, r: 9.5, y: 2.6, zy: 9, k: 0.4, f: 56 }, b: { w: 10, r: 6.6, y: 0.5, zy: 10, k: 0.45, f: 64 } }
];
export const START = {
  an: false, seite: 'start', t: 0, grp: null, alt: null, G: null, dazu: [], kol: null, weit: 0, frist: 0, schraeg: false, blende: 1,
  init(G) { this.G = G; MUSIK.init(); MUSIK.start(); for (const b of document.querySelectorAll('#start [data-zu]')) b.addEventListener('click', () => this.zeige(b.dataset.zu)); },
  zeige(s) {
    this.seite = s; for (const d of document.querySelectorAll('#start .sseite')) d.hidden = d.dataset.s !== s;
    const m = document.getElementById('mpmeld'); if (m && s !== 'lobby') m.textContent = ''; const p = document.getElementById('spanel'); if (p) p.scrollTop = 0;
  },
  beginnen() {
    const { G } = this, { st, car, scene, sun, camera } = G; if (this.an) return; this.an = true; MUSIK.start(); this.t = 0; this.f0 = -1; this.bereit = false;
    Object.assign(st, { x: AUTO.x, z: AUTO.z, h: AUTO.h, th: AUTO.h, v: 0, steer: 0, slip: 0, pitch: 0, y: 0 }); car.position.set(AUTO.x, 0.08, AUTO.z); car.rotation.set(0, AUTO.h, 0); car.visible = true;
    for (const w of car.userData.wheels.slice(0, 2)) w.rotation.y = 0.32;
    const hemi = scene.children.find(o => o.isHemisphereLight), U = G.sky.material.uniforms;
    this.alt = { fov: camera.fov, schatten: sun.castShadow, sunC: sun.color.clone(), sunI: sun.intensity, hemi, hC: hemi.color.clone(), hG: hemi.groundColor.clone(), hI: hemi.intensity, top: U.top.value.clone(), hor: U.hor.value.clone(), sd: U.sd.value.clone(), fog: scene.fog.color.clone(), nah: scene.fog.near, sc: { ...sun.shadow.camera }, exp: G.renderer.toneMappingExposure };
    // Spätnachmittag: tiefe warme Sonne aus Südsüdwest, scheint in die Straße und auf die Kirche
    const sd = new THREE.Vector3(-0.36, 0.47, 0.80).normalize(); sun.color.set('#ffcf94'); sun.intensity = 3.3; sun.position.set(AUTO.x + sd.x * 400, sd.y * 400, AUTO.z - 25 + sd.z * 400); sun.target.position.set(AUTO.x, 0, AUTO.z - 25); sun.target.updateMatrixWorld();
    hemi.color.set('#cfdcf5'); hemi.groundColor.set('#8a7460'); hemi.intensity = 2.1; U.top.value.setStyle('#4f86cf', THREE.LinearSRGBColorSpace); U.hor.value.setStyle('#ffe3c2', THREE.LinearSRGBColorSpace); U.sd.value.copy(sd); scene.fog.color.set('#f3dcc2'); scene.fog.near = 220;
    if (!G.GFX.lite) sun.castShadow = true; Object.assign(sun.shadow.camera, { left: -75, right: 75, top: 75, bottom: -75, near: 100, far: 700 }); sun.shadow.camera.updateProjectionMatrix();
    if (!this.grp) this.requisiten(); scene.add(this.grp); this.material();
    G.renderer.domElement.style.opacity = 0; document.getElementById('start').classList.remove('laedt'); G.kacheln();
    if (G.GFX.lite) G.aufloesung(1.5); this.takt = 30; this.zt = this.mz = this.mn = 0; this.erst = 0;
    this.sperre(true); clearTimeout(this.frist); this.frist = setTimeout(() => this.sperre(false), 15000);   // lädt das Bild nicht, geht es trotzdem weiter
  },
  zeichnen(t) {   // Startbild erst zeichnen, wenn die Stadt da ist. Auf dem Handy halbe Bildrate, und wird es zu langsam, erst gröber, dann seltener: sonst reagieren die Knöpfe nicht mehr (Nutzer 26.12.)
    if (!this.an) return true; if (!this.bereit) return false;
    if (this.erst && !--this.erst) this.sperre(false);   // das erste Bild ist fertig
    if (!this.G.GFX.lite) return true;
    if (t - this.zt < this.takt) return false;
    if (!this.mz || t - this.zt > 1500) { this.mz = t; this.mn = 0; }   // erstes Bild oder Pause: Messung neu beginnen
    else if (++this.mn && t - this.mz > 2000) {
      const fps = this.mn * 1000 / (t - this.mz), pr = this.G.pr(); this.mz = t; this.mn = 0;
      if (fps < 22 && this.takt === 30) { if (pr > 1) this.G.aufloesung(Math.max(1, pr - 0.25)); if (pr <= 1 || fps < 8) this.takt = 125; }
    }
    this.zt = t; return true;
  },
  sperre(zu) {   // Einzelspieler/Mehrspieler erst freigeben, wenn das Startbild steht (Nutzer 26.12.)
    if (!zu) clearTimeout(this.frist);
    for (const b of document.querySelectorAll('#start [data-s=start] [data-zu]')) b.disabled = zu; document.getElementById('sladen').classList.toggle('fertig', !zu);
  },
  enden() {
    MUSIK.stop(); if (!this.an) return; this.an = false; const { G, alt: a } = this, { scene, sun, camera } = G, U = G.sky.material.uniforms;
    scene.remove(this.grp); this.dazu.length = 0; this.weit = 0; if (G.polInst) for (const im of G.polInst) im.count = 0; camera.clearViewOffset(); camera.fov = a.fov; camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix();
    sun.color.copy(a.sunC); sun.intensity = a.sunI; sun.castShadow = a.schatten; Object.assign(sun.shadow.camera, { left: a.sc.left, right: a.sc.right, top: a.sc.top, bottom: a.sc.bottom, near: a.sc.near, far: a.sc.far }); sun.shadow.camera.updateProjectionMatrix();
    a.hemi.color.copy(a.hC); a.hemi.groundColor.copy(a.hG); a.hemi.intensity = a.hI; U.top.value.copy(a.top); U.hor.value.copy(a.hor); U.sd.value.copy(a.sd); scene.fog.color.copy(a.fog); scene.fog.near = a.nah;
    for (const w of G.car.userData.wheels.slice(0, 2)) w.rotation.y = 0; this.licht(0, true); G.renderer.domElement.style.opacity = 1; G.aufloesung(); this.material();
  },
  leuchten(g, dy = 0, kasten = false) {   // Lichtschein an allen Blaulichtern eines Wagens: Dachbalken, Kühlergrill, Heck; zwei Gruppen im Wechsel
    if (!this.schein) { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), v = x.createRadialGradient(32, 32, 0, 32, 32, 32); v.addColorStop(0, 'rgba(225,235,255,1)'); v.addColorStop(0.22, 'rgba(110,150,255,.85)'); v.addColorStop(0.55, 'rgba(50,95,255,.28)'); v.addColorStop(1, 'rgba(30,70,255,0)'); x.fillStyle = v; x.fillRect(0, 0, 64, 64);
      this.schein = new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, fog: false, toneMapped: false }); this.lampe = new THREE.MeshBasicMaterial({ color: '#7ea2ff', toneMapped: false }); this.balken = new THREE.BoxGeometry(0.62, 0.09, 0.3); }
    const L = [[], []];
    for (const s of [-1, 1]) for (const [x, y, z, gr, seite] of LEUCHTEN) { const q = new THREE.Sprite(this.schein); q.position.set(s * x, y + dy, z); q.scale.setScalar(gr); q.renderOrder = 4; g.add(q); L[(s > 0) === seite ? 1 : 0].push(q); }
    if (kasten) for (const s of [-1, 1]) { const m = new THREE.Mesh(this.balken, this.lampe); m.position.set(s * 0.43, 2.035, Z0 - 2.55); g.add(m); L[s > 0 ? 1 : 0].push(m); }
    return L;
  },
  wagen(n) {   // n Spieler im Raum: der erste Wagen steht immer, die anderen fahren von hinten in die Formation
    n = Math.max(0, Math.min(WAGEN_MAX, n) - 1); if (!n && !this.dazu.length) return;
    if (this.dazu.length > n) this.dazu.length = n;
    while (this.dazu.length < n) this.dazu.push({ ...FORM[this.dazu.length], t: -0.35 * (n - this.dazu.length - 1) });
  },
  stellen(dt) {   // Schräge des ersten Wagens wechselt mit der Seite, verdeckt von einer kurzen Blende wie zwischen den Fahrten: man sieht ihn nie drehen
    const soll = this.seite === 'mehr' || this.seite === 'lobby', da = this.schraeg === soll;
    this.blende = Math.max(0, Math.min(1, this.blende + (da ? dt / 0.7 : -dt / 0.3))); if (!da && (!this.blende || !this.bereit)) this.schraeg = soll;
  },
  kolonne(dt) {
    const { G, dazu } = this, ziel = [0, 0.55, 0.7, 0.85, 0.95][Math.min(4, dazu.length)] + (dazu.length > 4 ? 0.05 : 0); this.weit = dt ? this.weit + (ziel - this.weit) * Math.min(1, dt * 0.9) : ziel; if (this.weit < 0.002) this.weit = 0;
    const d = this.schraeg ? -DREH : 0; this.erster.rotation.y = d; G.st.h = G.st.th = AUTO.h + d; G.car.rotation.y = AUTO.h + d;
    if (!dazu.length && !this.kol) return;
    if (!this.kol) {
      G.polInst = G.polInst || G.polizeiInstanzen(8); this.kol = [];
      for (let i = 0; i < FORM.length; i++) {
        const k = new THREE.Group(), s = this.schatten.clone(); s.position.set(0, 0.035, 0); k.add(s);
        k.blitz = this.leuchten(k, 0, true); 
        k.leute = (KOLLEGEN[i] || []).map(c => { const f = G.makeFigure({ top: G.UNI.top, pants: G.UNI.pants, officer: true, cap: false, ...c.o }); f.userData.ziel = c; k.add(f); return f; });
        this.grp.add(k); this.kol.push(k);
      }
      this.material();
    }
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    this.kol.forEach((k, i) => {
      const f = dazu[i]; k.visible = !!f; if (!f) return; f.t = still ? 9 : f.t + dt;
      const u = Math.max(0, Math.min(1, f.t / 2.6)), w = 1 - (1 - u) * (1 - u), v = 1 - w, fx = -Math.sin(f.h), fz = -Math.cos(f.h);   // Bogen (quadratische Bézierkurve), rollt sanft aus
      const cx = f.x - fx * 6, cz = f.z - fz * 6, ax = cx + ACHSE[0] * 16, az = cz + ACHSE[1] * 16;
      const x = v * v * ax + 2 * v * w * cx + w * w * f.x, z = v * v * az + 2 * v * w * cz + w * w * f.z, dx = v * (cx - ax) + w * (f.x - cx), dz = v * (cz - az) + w * (f.z - cz);
      k.position.set(x, 0.08, z); k.rotation.y = Math.atan2(-dx, -dz); _m.compose(_p.copy(k.position), _q.setFromAxisAngle(_y, k.rotation.y), _1); for (const im of G.polInst) im.setMatrixAt(i, _m);
      k.leute.forEach((c, j) => {   // steigen aus, sobald der Wagen steht, und gehen von der Tür an ihren Platz
        const z = c.userData.ziel, s = Math.sign(z.rechts), g = Math.max(0, Math.min(1, (f.t - 2.8 - j * 0.5) / 1.6)), r = z.rechts, x0 = s * 1.25, z0 = -1.0; c.visible = f.t > 2.8 + j * 0.5;
        const geht = g > 0 && g < 1, b = geht ? Math.sin(f.t * 8) * 0.42 : 0, mx = s * 1.45, mz = -(z.vor + 1.0) / 2; c.userData.legs[0].rotation.x = b; c.userData.legs[1].rotation.x = -b; c.userData.arms[0].rotation.x = -b * 0.7; c.userData.arms[1].rotation.x = b * 0.7;
        c.position.set((1 - g) ** 2 * x0 + 2 * g * (1 - g) * mx + g * g * r, 0.01, (1 - g) ** 2 * z0 + 2 * g * (1 - g) * mz - g * g * z.vor); c.rotation.y = geht ? 0 : z.h; c.rotation.z = Math.sin(this.t * 0.8 + i * 3 + j * 2) * 0.012;
        c.userData.head.rotation.y = geht ? 0 : Math.sin(this.t * 0.45 + i * 2.3 + j * 1.3) * 0.4;
      });
      const ph = (this.t * 1000 + 190 * (i + 1)) % 1100; const [a, b] = blitz(ph); for (const q of k.blitz[0]) q.visible = a; for (const q of k.blitz[1]) q.visible = b;
    });
    for (const im of G.polInst) { im.count = dazu.length; im.instanceMatrix.needsUpdate = true; }
  },
  material() { this.G.scene.traverse(o => { if (o.material && !o.isSprite) for (const m of [].concat(o.material)) m.needsUpdate = true; }); },   // Schatten an/aus und neue Lichter brauchen neue Shader
  requisiten() {
    const { G } = this, g = this.grp = new THREE.Group(), L = (c, o) => new THREE.MeshLambertMaterial({ color: c, ...o });
    const M = (geo, mat, x, y, z, p = g) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; p.add(m); return m; };
    // weicher Schatten unter dem Wagen
    const c = document.createElement('canvas'); c.width = 128; c.height = 256; const x = c.getContext('2d'); x.filter = 'blur(12px)'; x.fillStyle = 'rgba(0,0,0,.8)'; x.fillRect(26, 26, 76, 204);
    const b = new THREE.Mesh(new THREE.PlaneGeometry(2.9, 6.6), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false, fog: false })); b.rotation.set(-Math.PI / 2, 0, AUTO.h, 'YXZ'); b.rotation.set(-Math.PI / 2, 0, 0); this.schatten = b; const bg = new THREE.Group(); bg.position.set(AUTO.x, 0.115, AUTO.z); bg.rotation.y = AUTO.h; bg.add(b); g.add(bg);
    this.erster = new THREE.Group(); this.erster.position.set(AUTO.x, 0, AUTO.z); g.add(this.erster); this.erster.add(bg); bg.position.set(0, 0.115, 0); this.lampen = this.leuchten(bg, -0.035);   // dreht sich mit dem Wagen
    // zwei Kollegen am Wagen
    const fx = -Math.sin(AUTO.h), fz = -Math.cos(AUTO.h), rx = Math.cos(AUTO.h), rz = -Math.sin(AUTO.h);
    this.leute = [];
    for (const [a, q, h, o] of [[3.0, -1.35, 0.25, { hair: '#4a3423', hs: 'short', skin: '#f1c9a5' }], [-0.55, 1.75, -1.2, { hair: '#c9b28a', hs: 'tail', skin: '#f5d6bd' }]]) {
      const f = G.makeFigure({ top: G.UNI.top, pants: G.UNI.pants, officer: true, cap: false, ...o }); f.position.set(fx * a + rx * q, 0.09, fz * a + rz * q); f.rotation.y = AUTO.h + h; this.erster.add(f); this.leute.push(f);
    }
    // Straßencafé: Tische, Stühle, Schirme vor den Bogengängen
    const holz = L('#6b4a30'), stahl = L('#3a3d42'), tuch = [L('#f1e8d6', { side: THREE.DoubleSide }), L('#8f2f2c', { side: THREE.DoubleSide })];
    const tisch = (tx, tz, i) => {
      const t = new THREE.Group(); t.position.set(tx, 0.14, tz); t.rotation.y = i * 1.3; g.add(t);
      M(new THREE.CylinderGeometry(0.36, 0.36, 0.035, 18), holz, 0, 0.74, 0, t); M(new THREE.CylinderGeometry(0.03, 0.03, 0.74, 8), stahl, 0, 0.37, 0, t); M(new THREE.CylinderGeometry(0.2, 0.22, 0.03, 14), stahl, 0, 0.02, 0, t);
      for (let k = 0; k < 3; k++) { const s = new THREE.Group(), w = k * 2.1 + 0.4; s.position.set(Math.sin(w) * 0.72, 0, Math.cos(w) * 0.72); s.rotation.y = w; t.add(s); M(new THREE.BoxGeometry(0.4, 0.035, 0.4), holz, 0, 0.45, 0, s); M(new THREE.BoxGeometry(0.4, 0.34, 0.03), holz, 0, 0.72, 0.19, s); for (const [u, v] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) M(new THREE.BoxGeometry(0.025, 0.45, 0.025), stahl, u * 0.17, 0.225, v * 0.17, s); }
      if (i % 2 === 0) { M(new THREE.CylinderGeometry(0.025, 0.025, 2.5, 8), stahl, 0, 1.25, 0, t); const d = M(new THREE.ConeGeometry(1.45, 0.5, 8, 1, true), tuch[(i / 2) % 2], 0, 2.5, 0, t); d.rotation.y = 0.4; }
    };
    [[-4.6, 57.5], [-3.6, 54.6], [-2.5, 51.6], [-1.4, 48.4], [0.2, 44.8], [1.6, 41.4]].forEach(([a, z], i) => tisch(a, z, i));
    // Pflanzkübel mit Buchskugeln
    const topf = L('#5a4a40'), gruen = L('#3f6b35', { flatShading: true });
    for (const [a, z] of [[-6.3, 61.6], [-5.6, 59.6], [8.6, 52.6], [10.2, 48.6], [11.8, 44.6]]) { M(new THREE.CylinderGeometry(0.3, 0.23, 0.5, 12), topf, a, 0.39, z); M(new THREE.IcosahedronGeometry(0.42, 1), gruen, a, 0.98, z); }
    // Tauben: einige am Boden, ein Schwarm am Turm
    const V = [], push = (...p) => V.push(...p); const tri = (a, q, r) => push(...a, ...q, ...r);
    tri([0, 0, -0.17], [0.05, 0.02, 0], [0, 0.06, 0]); tri([0, 0, -0.17], [0, 0.06, 0], [-0.05, 0.02, 0]); tri([0, 0.06, 0], [0.05, 0.02, 0], [0, 0.01, 0.2]); tri([0, 0.06, 0], [0, 0.01, 0.2], [-0.05, 0.02, 0]);
    const kg = new THREE.BufferGeometry(); kg.setAttribute('position', new THREE.Float32BufferAttribute(V, 3)); kg.computeVertexNormals();
    const fg = s => { const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute([0, 0.04, -0.08, 0, 0.04, 0.09, s * 0.34, 0.05, 0.05], 3)); q.computeVertexNormals(); return q; }, tm = L('#4c515a', { side: THREE.DoubleSide });
    this.voegel = []; for (let i = 0; i < 13; i++) { const v = new THREE.Group(); v.add(new THREE.Mesh(kg, tm)); const l = new THREE.Mesh(fg(-1), tm), r = new THREE.Mesh(fg(1), tm); v.add(l, r); v.scale.setScalar(2.4); g.add(v); this.voegel.push({ v, l, r, p: i * 0.17 + (i % 3) * 0.06, r0: 13 + (i * 7 % 9), y: 24 + (i * 5 % 11) }); }
    const bt = L('#6d737d', { flatShading: true }); this.boden = []; for (let i = 0; i < 11; i++) { const t = new THREE.Group(), q = i * 2.399; M(new THREE.SphereGeometry(0.075, 7, 5).scale(0.8, 0.85, 1.55), bt, 0, 0.11, 0, t); M(new THREE.SphereGeometry(0.038, 6, 5), L('#3e4a55'), 0, 0.2, -0.1, t); t.position.set(AUTO.x - 4.1 + Math.cos(q) * (0.3 + i * 0.13), 0.1, AUTO.z + 3.4 + Math.sin(q) * (0.3 + i * 0.12)); t.rotation.y = q * 1.7; t.scale.setScalar(0.72); g.add(t); this.boden.push(t); }
    // Wolken
    const wc = document.createElement('canvas'); wc.width = 512; wc.height = 200; const w = wc.getContext('2d'); let s = 7; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < 70; i++) { const px = 90 + rnd() * 332, r = 16 + rnd() * 40 * (1 - Math.abs(px - 256) / 230), py = 125 - rnd() * 60 * (1 - Math.abs(px - 256) / 220), q = w.createRadialGradient(px, py, 0, px, py, r); q.addColorStop(0, `rgba(255,${240 + rnd() * 12 | 0},${222 + rnd() * 20 | 0},.34)`); q.addColorStop(1, 'rgba(255,244,230,0)'); w.fillStyle = q; w.fillRect(px - r, py - r, 2 * r, 2 * r); }
    const wt = new THREE.CanvasTexture(wc); wt.colorSpace = THREE.SRGBColorSpace; this.wolken = [];
    for (const [az, hh, gr] of [[-34, 420, 620], [-8, 610, 760], [17, 380, 520], [38, 560, 700], [62, 430, 640], [-62, 500, 700]]) { const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: wt, transparent: true, depthWrite: false, fog: false, opacity: 0.85 })); m.userData = { az: az * Math.PI / 180, hh }; m.scale.set(gr, gr * 0.36, 1); m.renderOrder = -0.5; g.add(m); this.wolken.push(m); }
    // Blaulicht-Schein auf dem Pflaster, warmes Licht in den Bogengängen
    this.blau = new THREE.PointLight('#3d6bff', 0, 16, 1.6); this.blau.position.set(AUTO.x, 2.5, AUTO.z); g.add(this.blau);
    for (const [a, z] of [[-7.4, 57], [13.5, 50]]) { const p = new THREE.PointLight('#ffb566', 26, 13, 1.7); p.position.set(a, 2.6, z); g.add(p); }
  },
  licht(t, aus) {   // ruhiger Doppelblitz
    const ud = this.G.car.userData, [a, b] = aus ? [false, false] : blitz(t % 1100);
    if (this.lampen) { for (const q of this.lampen[0]) q.visible = a; for (const q of this.lampen[1]) q.visible = b; }
    for (const [m, on] of [[ud.lA, a], [ud.lB, b], [ud.rA, b], [ud.rB, a]]) m.material.emissive.set(on ? '#8fb0ff' : '#000'); if (this.blau) this.blau.intensity = a || b ? 42 : 0;
  },
  bild(dt, t) {
    const { G } = this; if (!this.bereit) { if (G.kachelBereit(AUTO.x, AUTO.z) && G.kachelBereit(TURM.x, TURM.z)) { this.bereit = true; this.t = 0; this.material(); this.erst = 2; } else { const l = document.getElementById('plog'), x = 'Lade Prinzipalmarkt …'; if (l && l.textContent !== x) l.textContent = x; return; } }
    const echt = dt; if (matchMedia('(prefers-reduced-motion: reduce)').matches) dt = 0; this.t += dt;
    for (const v of this.voegel) { const w = this.t * 0.42 + v.p, r = v.r0 + Math.sin(this.t * 0.3 + v.p * 9) * 3; v.v.position.set(TURM.x - 12 + Math.sin(w) * r, v.y + Math.sin(w * 2.3) * 2.5, TURM.z + 34 + Math.cos(w) * r); v.v.rotation.set(0, w - Math.PI / 2 + Math.PI, 0.25); const f = Math.sin(this.t * 13 + v.p * 40) * 0.75; v.l.rotation.z = -f; v.r.rotation.z = f; }
    this.stellen(echt); this.kolonne(dt);
    this.boden.forEach((b, i) => { const p = Math.sin(this.t * 2.2 + i * 1.7); b.rotation.x = p > 0.6 ? -(p - 0.6) * 1.5 : 0; });
    this.leute.forEach((f, i) => { f.rotation.z = Math.sin(this.t * 0.8 + i * 2) * 0.012; const h = f.userData.head; if (h) h.rotation.y = Math.sin(this.t * 0.45 + i * 1.9) * 0.4; });
  },
  kamera() {
    const { G } = this, c = G.camera, cv = G.renderer.domElement; let ges = 0; for (const f of FAHRTEN) ges += f.d; let t = this.t % ges, i = 0; while (t > FAHRTEN[i].d) t -= FAHRTEN[i++].d;
    const F = FAHRTEN[i], u = mix(t / F.d, weich(t / F.d), 0.5), { a, b } = F, hoch = innerWidth < innerHeight, ww = mix(a.w, b.w, u) * (hoch ? 0.4 : 1) * Math.PI / 180 + RICHT; let w = ww, r = mix(a.r, b.r, u) * (hoch ? 1.5 : 1), y = mix(a.y, b.y, u), k = mix(a.k, b.k, u);
    if (this.weit) { const q = this.weit; w = RICHT + (w - RICHT) * (1 - 0.55 * q) + 0.2 * q; r += 4.6 * q + (1 - weich(Math.min(1, r / 9))) * 3 * q; y += 2.7 * q; }   // mehrere Wagen: Kamera weiter weg und höher, sonst verdeckt der erste die anderen
    const px = AUTO.x - Math.sin(w) * r, pz = AUTO.z + Math.cos(w) * r; c.position.set(px, y, pz);
    // Blickrichtung zwischen Wagen und Turm, damit beide im Bild bleiben
    const wa = Math.atan2(AUTO.x - px, pz - AUTO.z), wt = Math.atan2(TURM.x - px, pz - TURM.z), az = wa + Math.atan2(Math.sin(wt - wa), Math.cos(wt - wa)) * k;
    c.lookAt(px + Math.sin(az) * 40, mix(a.zy, b.zy, u) - 3.4 * this.weit, pz - Math.cos(az) * 40);
    c.fov = mix(a.f, b.f, u) + (hoch ? 8 : 0); c.aspect = innerWidth / innerHeight; const W = innerWidth, H = innerHeight;   // Motiv neben das Bedienfeld rücken
    if (hoch) c.setViewOffset(W, H, 0, H * 0.2, W, H); else c.setViewOffset(W, H, -Math.round(W * 0.13), 0, W, H); c.updateProjectionMatrix();
    for (const m of this.wolken) { const q = m.userData.az + RICHT + this.t * 0.0012; m.position.set(px + Math.sin(q) * 1500, m.userData.hh, pz - Math.cos(q) * 1500); }
    this.licht(this.t * 1000); G.car.visible = true;
    const rand = Math.min(t, F.d - t); cv.style.opacity = this.bereit ? Math.min(1, rand / 0.7) * this.blende : 0;   // kurze Blende zwischen den Fahrten
  }
};
