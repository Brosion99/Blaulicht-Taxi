// Alle anderen Leute im Spiel aus den Bauteilen der eigenen Figur (Nutzer 29.12.): Passanten, Radfahrer, Leute der Zufallsszenen und Gesuchte als Menge
// (je Bauteil ein InstancedMesh), Kollegen und Beteiligte an Einsätzen als einzelne Figuren (figAus für makeFigure). Kein Gesicht außer Brauen und Schminke.
import { KAHL_NEU } from './ideen.js';   // eigene Ideen (Nutzer 30.12.)
import * as THREE from 'three';
import { mitStufe, formen, haare, bart, kopfnetz, druecken, tiefe, zuege, normiert, VORGABE } from './figur.js';
const PI = Math.PI, M4 = THREE.Matrix4, mix = (a, b, k) => a + (b - a) * k, W = '#ffffff';
const zahl = c => c && c.isColor ? c.getHex() : new THREE.Color(c || 0).getHex();
function streuung(...l) { let h = 2166136261; for (const x of l) h = Math.imul(h ^ x, 16777619); h = Math.imul(h ^ (h >>> 15), 0x2c1b3c6d); h ^= h >>> 12; return n => { h = Math.imul(h ^ (h >>> 13), 0x297a2d39); h ^= h >>> 16; return (h >>> 0) % n; }; }

// ---------------------------------------------------------- Aussehen. Es folgt nur aus den Farben: im Mehrspieler sehen alle dieselben Leute, und das Fahndungsfoto passt zur Person
const KURZ = [2, 40, 3, 3, 19, 42, 21, 44, 24, 25, 0], KURZ_F = [31, 10, 33, 24], LANG = [29, 23], LANG_F = [11, 11, 12, 14, 16, 16, 29, 30, 32, 38], LIPPENROT = ['#a8433f', '#b3122b', '#c4707a'];
const TYPEN = [...new Set([...KURZ, ...KURZ_F, ...LANG, ...LANG_F])], KAPPE = { kapuze: 1, cap: 1, muetze: 1, hut: 1, kapphinten: 1, kopfhoerer: 1 },
  KAHL = { glatze: 1, irokese: 1, zoepfe: 1, dreads: 1, afro: 1, vokuhila: 1, blauhaar: 1, rothaar: 1, ...KAHL_NEU }, BARTIG = { bart: 1, ziegenbart: 1, backenbart: 1, schnauzer: 1 };   // Merkmale aus fahndung.js: Haar unter einer Kopfbedeckung, eigene Frisur auf kahlem Kopf, eigener Bart
export const LIPP = LIPPENROT;
export function aussehen(p) {   // { g, hs, lippen, schnurr }; hs auch 'k'/'l' = kurzes oder langes Haar unter einer Kopfbedeckung
  const z = streuung(zahl(p.top), zahl(p.pants), zahl(p.skin), zahl(p.hair)), g = z(10) < (p.long ? 8 : 3) && !(p.mk || []).some(k => BARTIG[k]) ? 1 : 0, l = p.long ? (g ? LANG_F : LANG) : g ? KURZ_F : KURZ, hs = l[z(l.length)], lippen = g && z(10) < 4 ? 1 + z(3) : 0, schnurr = !g && z(12) === 0, mk = p.mk || [], hat = T => mk.some(k => T[k]);
  return { g, hs: hat(KAPPE) ? (p.long ? 'l' : 'k') : hat(KAHL) ? 0 : hs, lippen: mk.includes('maske') ? 0 : lippen, schnurr: schnurr && !hat(BARTIG) && !mk.includes('maske') };
}
export function figAus(o) {   // Angaben von makeFigure (skin, hair, hs, beard, glasses, lips) in eine Figur übersetzen
  if (o.fig) return o; const z = streuung(zahl(o.top), zahl(o.pants), zahl(o.skin), zahl(o.hair)), w = l => l[z(l.length)], frau = !['short'].includes(o.hs) && (o.hs ? true : z(2) === 1) && !o.beard, polizei = o.officer;
  const hs = { bun: 10, tail: 11, curly: 18, straight: 16, short: w([2, 40, 3, 21, 24, 25, 19, 41, 46, 50]) }[o.hs] ?? (frau ? w([10, 11, 12, 14, 16, 29, 30, 31, 54, 57]) : w([2, 3, 19, 21, 22, 24, 25, 40, 42, 44, 45]));
  const fig = { ...VORGABE, g: frau ? 1 : 0, cm: o.sc ? 176 : Math.round((frau ? 168 : 180) + z(13) - 6), st: o.sc ? 0 : z(71) - 30, mu: polizei ? 20 + z(50) : z(40), form: z(4), brauen: frau ? w([0, 1, 2]) : w([1, 1, 3]), hs, hautC: o.skin, haarC: o.hair, bartC: o.bc || o.hair,
    bart: { full: 9, light: 11, stubble: 1 }[o.beard] || 0, brille: o.glasses ? 2 : 0, lippen: o.lips ? 1 : frau && !polizei && z(3) === 0 ? 1 : 0, lippC: o.lips || LIPPENROT[z(3)], ...o.aus };
  const { beard, glasses, lips, ...rest } = o; if (o.officer && o.cap !== false) rest.muetze = true; return { ...rest, fig };
}

// ---------------------------------------------------------- Bauteile der Menge: wenige Dreiecke, alles weiß, die Farbe kommt je Person
function kasten(R) {   // Kästen übereinander wie bei den alten Passanten; R: [y, halbe Breite, vorn, hinten, z, Helligkeit] von oben nach unten
  const P = [], C = [], n = R.length, e = R.map(([y, a, v, h, z = 0]) => [[-a, y, z - v], [a, y, z - v], [a, y, z + h], [-a, y, z + h]]), viereck = (a, b, c, d, f) => { for (const q of [a, b, c, a, c, d]) { P.push(...q); C.push(f, f, f); } };
  for (let i = 0; i < n - 1; i++) for (let j = 0; j < 4; j++) viereck(e[i][j], e[i][(j + 1) % 4], e[i + 1][(j + 1) % 4], e[i + 1][j], R[i + 1][5] || 1); viereck(e[0][3], e[0][2], e[0][1], e[0][0], R[0][5] || 1); viereck(...e[n - 1], R[n - 1][5] || 1);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.computeVertexNormals(); return g;
}
const MATT = new THREE.MeshLambertMaterial({ vertexColors: true });
export const MENGE = {
  l: {}, T: null, X: null, n: 220,
  init(X) {   // X: { scene, colored, merge }
    if (this.T) return; this.X = X; const { colored: c } = X, merge = l => X.merge(l.map(g => g.index ? g.toNonIndexed() : g)), T = this.T = {}, G = this.G = {}, haus = l => merge(l.map(([g, f]) => c(g, f)));
    mitStufe(2, () => {
      for (const g of [0, 1]) { const f = { ...VORGABE, g }, F = formen(f), b = g ? 0.94 : 1;
        G['rumpf' + g] = merge([kasten([[1.5, 0.2 * b, 0.11, 0.11], [1.44, 0.2 * b, 0.11, 0.11]]), kasten([[1.485, 0.21 * b, 0.115, 0.115], [0.92, 0.165 * b, 0.1, 0.1]])]);
        const hals = new THREE.CylinderGeometry(0.05, 0.053, 0.13, 8, 1, true).translate(0, 1.53, 0);
        G['kopf' + g] = haus([[normiert(merge([kopfnetz(F)].map(q => c(q, W)))), W], [hals, W]]); }
      const fr = (g, hs, art = '') => { const f = { ...VORGABE, g, hs, haarC: W, hautC: W, stopC: '#d2cdc8', brauen: g ? 2 : 1 }, F = formen(f), l = haare(f, F, { ...tiefe({ fig: f }), art }); if (art) for (const q of l) druecken(q[0], art); return haus([...l, ...zuege(f, F)].map(([q, k]) => [normiert(q), k])); };
      for (const hs of TYPEN) G['h' + hs] = fr([...KURZ, 23].includes(hs) ? 0 : 1, hs); G.hk = fr(0, 2, 'muetze'); G.hl = fr(1, 16, 'muetze');
      const b = nr => { const f = { ...VORGABE, bart: nr, bartC: W, haarC: W }; return haus(bart(f, formen(f)).map(([q, k]) => [normiert(q), k])); }; G.schnurr = b(2); G.vollbart = b(9);
      { const f = { ...VORGABE, g: 1, lippen: 1, lippC: W, brauen: 0 }; G.lippen = haus(zuege(f, formen(f)).slice(-1).map(([q, k]) => [normiert(q), k])); }
    });
    const kugel = (r, n, m, t = PI) => new THREE.SphereGeometry(r, n, m, 0, 2 * PI, 0, t);   // ab 45 m genügen einfache Köpfe
    G.kopfw = haus([[normiert(kugel(0.118, 8, 6).scale(0.95, 1.06, 1).translate(0, -0.006, 0)), W], [new THREE.CylinderGeometry(0.05, 0.053, 0.13, 5, 1, true).translate(0, 1.53, 0), W]]); G.hwk = haus([[normiert(kugel(0.13, 8, 5, PI * 0.56).rotateX(0.35).translate(0, 0.006, 0.004)), W]]); G.hwl = haus([[normiert(kugel(0.13, 8, 5, PI * 0.56).rotateX(0.35).translate(0, 0.006, 0.004)), W], [normiert(new THREE.CylinderGeometry(0.1, 0.11, 0.26, 7, 1, true, -PI / 2, PI).translate(0, -0.1, 0.03)), W]]);
    // Maße der alten Passanten; Gelenke: Hüfte 0,88, Schulter 1,44, Knie 0,44 und Ellbogen 0,29 darunter
    G.hand = kasten([[-0.285, 0.0375, 0.04, 0.04], [-0.375, 0.0375, 0.04, 0.04]]); G.huefte = kasten([[0.97, 0.16, 0.1, 0.1], [0.8, 0.17, 0.11, 0.11]]);
    const bein = (a, b, ab = 0) => { const q = y => { const k = -y / 0.86; return [y + ab, mix(0.0775, 0.06, k), mix(0.085, 0.065, k), mix(0.085, 0.065, k)]; }; return kasten([q(a), q(b)]); }, arm = (a, b, ab = 0) => { const q = y => { const k = -y / 0.58; return [y + ab, mix(0.055, 0.0425, k), mix(0.06, 0.045, k), mix(0.06, 0.045, k)]; }; return kasten([q(a), q(b)]); };
    const schuh = ab => kasten([[-0.8 + ab, 0.065, 0.185, 0.085, 0, 0.24], [-0.88 + ab, 0.065, 0.185, 0.085, 0, 0.24]]);
    G.schuh = schuh(0); G.bein = merge([bein(0, -0.86), schuh(0)]); G.ober = bein(0, -0.47); G.unter = merge([bein(-0.4, -0.86, 0.44), schuh(0.44)]);
    G.arm = arm(0.02, -0.58); G.oarm = arm(0.02, -0.32); G.uarm = arm(-0.26, -0.58, 0.29);
    const lenk = q => [-1, 1].map(s => q.clone().rotateX(0.98).translate(s * 0.235, 1.51, -0.01)), lang = arm(0.02, -0.55); G.fahrer = {};
    for (const g of [0, 1]) G.fahrer[g] = merge([G['rumpf' + g].clone().translate(0, -0.92, 0).rotateX(-0.28).translate(0, 1.0, 0.13), ...lenk(lang)]);
    G.fahrerhand = merge(lenk(G.hand.clone().translate(0, -0.27, 0)));
    for (const k of ['rumpf0', 'rumpf1', 'kopf0', 'kopf1', 'kopfw', 'hand', 'schnurr', 'lippen', 'hwk', 'hwl', ...TYPEN.map(q => 'h' + q), 'hk', 'hl']) T[k] = this.netz(G[k], this.n * (k === 'hand' ? 2 : 1)); T.f0 = this.netz(G.fahrer[0], 60); T.f1 = this.netz(G.fahrer[1], 60); T.fh = this.netz(G.fahrerhand, 60);
    this.lipp = LIPPENROT.map(q => new THREE.Color(q));
  },
  // Einzelne Frisur (ohne Brauen) oder einzelner Bart für die Merkmale der Gesuchten
  einzeln(l) { const { colored: c, merge } = this.X; return merge(l.map(([q, k]) => { const g = c(normiert(q), k); return g.index ? g.toNonIndexed() : g; })); },
  frisur(hs, g = 0) { return mitStufe(2, () => { const f = { ...VORGABE, g, hs, haarC: W, hautC: W, stopC: '#d2cdc8' }; return this.einzeln(haare(f, formen(f), { ...tiefe({ fig: f }), art: '' })); }); },
  bart(nr) { return mitStufe(2, () => { const f = { ...VORGABE, bart: nr, bartC: W, haarC: W }; return this.einzeln(bart(f, formen(f))); }); },
  netz(g, n) { const m = new THREE.InstancedMesh(g, MATT, n); m.count = 0; m.frustumCulled = false; m.castShadow = true; m.setColorAt(0, new THREE.Color(W)); this.X.scene.add(m); return m; },
  // Jede Gruppe (fuss, rad, szene) meldet ihre Leute je Bild: p.mT = Rumpf, p.mK = Kopf, p.mH = Hände (bei Radfahrern im Rumpf enthalten)
  melden(gruppe, l) { this.l[gruppe] = l; },
  bild(cam) {
    if (!this.T) return; const T = this.T, px = cam.position.x, pz = cam.position.z, da = new Set(), dazu = (k, m, f) => { const q = T[k], n = da.has(k) ? q.count : 0; da.add(k); if (n >= q.instanceMatrix.count) return; q.setMatrixAt(n, m); q.setColorAt(n, f); q.count = n + 1; };
    for (const gr in this.l) for (const p of this.l[gr]) {
      if (!p.mK) continue; const a = p.aus || (p.aus = aussehen(p)), nah = Math.hypot(p.x - px, p.z - pz) < 45; if (gr === 'rad') { dazu('f' + a.g, p.mT, p.top); dazu('fh', p.mT, p.skin); } else { dazu('rumpf' + a.g, p.mT, p.top); if (nah) for (const h of p.mH) dazu('hand', h, p.skin); }
      if (nah) { dazu('kopf' + a.g, p.mK, p.skin); dazu('h' + a.hs, p.mK, p.hair); if (a.schnurr) dazu('schnurr', p.mK, p.hair); if (a.lippen) dazu('lippen', p.mK, this.lipp[a.lippen - 1]); }
      else { dazu('kopfw', p.mK, p.skin); if (a.hs !== 0) dazu(p.long ? 'hwl' : 'hwk', p.mK, p.hair); }
    }
    for (const k in T) { const q = T[k]; if (!da.has(k)) q.count = 0; else { q.instanceMatrix.needsUpdate = q.instanceColor.needsUpdate = true; } }
  }
};

// ---------------------------------------------------------- Brustbild eines Special Kollegen für Tafel und Album (durchsichtiger Grund)
const BILDER = new Map(); let BUEHNE = null;
export function brustbild(o, w = 264, h = 280) {
  const X = MENGE.X, key = JSON.stringify([o.top, o.pants, o.vest, o.skin, o.hair, o.hs, o.beard, o.bc, o.lips, o.glasses, o.kleid, o.unter, o.weste, o.aus]); if (BILDER.has(key)) return BILDER.get(key); if (BILDER.size > 40) BILDER.clear(); if (!X || !X.makeFigure) return null;
  if (!BUEHNE) { const S = new THREE.Scene(), c = new THREE.PerspectiveCamera(11, w / h, 0.1, 30), d = new THREE.DirectionalLight('#fff4e4', 1.9); d.position.set(-2, 3.4, -4); S.add(new THREE.HemisphereLight('#f2f6ff', '#8d877d', 2.2), d); BUEHNE = { S, c }; }
  const { S, c } = BUEHNE, r = X.renderer, g = X.makeFigure({ ...o, muetze: false, helm: false, sc: null }); S.add(g); g.position.set(0, 0, 0); g.rotation.set(0, -0.3, 0); const y = 1.58 * g.scale.y, e = 0.76 / 2 / Math.tan(5.5 * PI / 180); c.position.set(0, y + 0.06, -e); c.lookAt(0, y, 0); c.updateMatrixWorld();
  const q = 2, rt = new THREE.WebGLRenderTarget(w * q, h * q, { samples: 4 }), alt = r.getRenderTarget(), sh = r.shadowMap.autoUpdate, hell = r.getClearAlpha(), px = new Uint8Array(w * h * q * q * 4); r.shadowMap.autoUpdate = false; r.setClearAlpha(0); r.setRenderTarget(rt); r.clear(); r.render(S, c); r.readRenderTargetPixels(rt, 0, 0, w * q, h * q, px); r.setRenderTarget(alt); r.setClearAlpha(hell); r.shadowMap.autoUpdate = sh; rt.dispose(); S.remove(g); g.traverse(m => m.geometry && m.geometry.dispose());
  const k = document.createElement('canvas'); k.width = w; k.height = h; const x = k.getContext('2d'), D = x.createImageData(w, h), Z = w * q * 4;
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const a = (h - 1 - j) * q * Z + i * q * 4, z = (j * w + i) * 4, al = px[a + 3] + px[a + 7] + px[a + Z + 3] + px[a + Z + 7]; for (let e = 0; e < 3; e++) { const v = (px[a + e] + px[a + 4 + e] + px[a + Z + e] + px[a + Z + 4 + e]) / (al || 1); D.data[z + e] = 255 * (v < 0.0031308 ? v * 12.92 : 1.055 * Math.min(1, v) ** (1 / 2.4) - 0.055); } D.data[z + 3] = al / 4; }
  x.putImageData(D, 0, 0); BILDER.set(key, k); return k;
}

// ---------------------------------------------------------- Vorrat fertiger Figuren für Einsätze, damit beim Aufbau einer Szene kein Bild hängt
const schluessel = ({ vor, ...o }) => JSON.stringify(o);
export const VORRAT = {
  l: { pol: [], ziv: [] }, t: 0, X: null,   // X: { pol(), ziv(), tracht(), bauen(o) }
  init(X) { this.X = X; for (const art of ['pol', 'ziv', 'pol', 'ziv', 'pol']) this.dazu(art); },
  dazu(art) { const { X } = this, o = X[art](), voll = o.officer ? { ...o, ...X.tracht() } : o, g = X.bauen(voll); g.removeFromParent(); o.vor = { g, k: schluessel(voll), frei: true }; this.l[art].push(o); },
  hole(art) { return this.l[art].pop() || this.X[art](); },
  nimm(o) { const v = o.vor; if (!v || !v.frei) return null; v.frei = false; if (v.k === schluessel(o)) return v.g; v.g.traverse(m => m.geometry && m.geometry.dispose()); return null; },   // sonst passt die Kleidung nicht mehr
  schritt(dt) { if (!this.X || (this.t -= dt) > 0) return; this.t = 0.8; const art = this.l.pol.length < 4 ? 'pol' : this.l.ziv.length < 4 ? 'ziv' : null; if (art) this.dazu(art); }
};
