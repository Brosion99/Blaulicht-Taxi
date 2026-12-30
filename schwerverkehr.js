// Buslinien und Lkw (Nutzer 30.12.: „Füge zudem buslinien nach dem vorbild des originalnetzes münster und lkws (primär auf der autobahn aber auch vereinzelt
// im stadtverkehr, wo auf größeren straßen) hinzu“). Linienwege, Haltestellen und Straßenklassen stehen in ms/verkehr.json (aus OpenStreetMap, linien.py).
// Busse fahren nach einem Fahrplan, der nur von der Uhr abhängt, im Mehrspieler also bei allen gleich. Lkw sind gewöhnlicher Fremdverkehr mit größerem Wagen.
// Maße in Metern. Koordinaten eines Wagenteils: Bug bei -z, rechts +x, y ab Fahrbahn. Ursprung: Mitte des Zugwagens, beim Anhänger der Drehpunkt.
import * as THREE from 'three';
import { lackmaterial } from './npcautos.js';
const GLAS = '#1a242d', DUNKEL = '#16191c', PLASTE = '#2b2e32', LICHT = '#eef4fa', ROT = '#b3141d', GELB = '#ffb52e';
const BLAU = '#1f63ad', REGIO = '#d5121f';
// L Länge, W Breite, H Höhe, ue Überhang vorn, rad Radstand; hk Drehpunkt hinter der Mitte; Anhänger: v/h Länge vor und hinter dem Drehpunkt, achse Lage der Achsen dahinter
const TEIL = {
  solo: { L: 12.1, W: 2.55, H: 3.12, ue: 2.7, rad: 5.9 }, gvorn: { L: 10.3, W: 2.55, H: 3.12, ue: 2.7, rad: 5.9, hk: 5.15 }, ghinten: { v: 0.15, h: 7.8, W: 2.55, H: 3.12, achse: 4.3, anh: 1 },
  zug: { L: 6.0, W: 2.5, H: 3.7, ue: 1.4, rad: 3.7, hk: 1.5 }, plane: { v: 1.45, h: 12.1, W: 2.55, H: 4.0, achse: 7.7, anh: 1 }, tank: { v: 1.2, h: 10.4, W: 2.5, H: 3.7, achse: 6.9, anh: 1 }, container: { v: 1.0, h: 11.4, W: 2.45, H: 3.9, achse: 7.6, anh: 1 },
  koffer: { L: 8.6, W: 2.5, H: 3.55, ue: 1.35, rad: 4.9 }, kipper: { L: 8.0, W: 2.5, H: 3.15, ue: 1.4, rad: 4.3 }
};
export const ART = { solo: ['solo'], gelenk: ['gvorn', 'ghinten'], plane: ['zug', 'plane'], tank: ['zug', 'tank'], container: ['zug', 'container'], koffer: ['koffer'], kipper: ['kipper'] };
const MASSE = { solo: 13, gelenk: 19, plane: 24, tank: 24, container: 22, koffer: 9, kipper: 14 };
const LACK = { zug: ['#e8eaec', '#1f3f78', '#a3181f', '#2d6b45', '#f0f1f2', '#3a3f45', '#d98a1c'], plane: ['#e9ebec', '#23508f', '#c9a227', '#9b1c22', '#2f7a58', '#e4e6e8', '#5b636b'], tank: ['#eceef0', '#dfe3e6'], container: ['#1f4f86', '#a5402a', '#2f6f5a', '#8b9299', '#c46a1d'], koffer: ['#f0f1f2', '#f0f1f2', '#e3b324', '#2a5b9c', '#b32027', '#dfe3e6'], kipper: ['#d9771a', '#d8b021', '#3c6e9e', '#b32a22'] };
const ANTEIL = [0, 0.015, 0.05, 0.08, 0.16, 0.38];   // Anteil der Lkw am Verkehr je Straßenklasse (klein, Kreis-, Landes-, Bundesstraße, Schnellstraße, Autobahn)
const TAKT = [720, 1800], HALTE = 15, VLKW = 23.5;   // s zwischen zwei Bussen je Richtung (Stadt, Umland); s je Haltestelle im Fahrplan; m/s

// ------------------------------------------------------------ Bild je Wagenteil: rechte Seite, linke Seite, Bug, Heck, Farbfelder. Alpha 1 = Lack
const B = 1024;
function blatt(L, H, W, px, malen) {
  const cv = () => { const c = document.createElement('canvas'); c.width = c.height = px; const g = c.getContext('2d', { willReadFrequently: true }); g.scale(px / B, px / B); return [c, g]; }, [c, g] = cv(), [d, m] = cv();
  const s = Math.min((B - 8) / L, 300 / H), y2 = H * s + 8, y3 = 2 * y2; g.fillStyle = '#fff'; g.fillRect(0, 0, B, B); m.fillStyle = '#fff'; m.fillRect(0, 0, B, B);
  const feld = (X, Y, b) => {   // eigene Zeichenfläche: x ab links, y ab Fahrbahn
    const r = { b,
      rect(x, y, w, h, f, lack = 0) { for (const [k, q] of [[g, f], [m, lack ? '#fff' : '#000']]) { k.save(); k.beginPath(); k.rect(X, Y, b * s, H * s + 4); k.clip(); k.fillStyle = q; k.fillRect(X + x * s, Y + (H - y - h) * s, w * s, h * s); k.restore(); } },
      viel(p, f, lack = 0) { for (const [k, q] of [[g, f], [m, lack ? '#fff' : '#000']]) { k.save(); k.beginPath(); k.rect(X, Y, b * s, H * s + 4); k.clip(); k.beginPath(); p.forEach(([x, y], i) => k[i ? 'lineTo' : 'moveTo'](X + x * s, Y + (H - y) * s)); k.closePath(); k.fillStyle = q; k.fill(); k.restore(); } },
      kreis(x, y, q, f) { const p = []; for (let i = 0; i < 26; i++) p.push([x + Math.cos(i * Math.PI / 13) * q, y + Math.sin(i * Math.PI / 13) * q]); r.viel(p, f); },
      glas(x, y, w, h) { r.rect(x, y, w, h, '#0c0f12'); r.rect(x + 0.03, y + 0.03, w - 0.06, h - 0.06, GLAS); r.viel([[x + w * 0.12, y + 0.04], [x + w * 0.42, y + 0.04], [x + w * 0.62, y + h - 0.04], [x + w * 0.32, y + h - 0.04]], '#2c3b48'); },
      ton(x, y, w, h, f) { g.fillStyle = f; g.fillRect(X + x * s, Y + (H - y - h) * s, w * s, h * s); },
      wort(t, x, y, h, f, max = 9) { for (const [k, q] of [[g, f], [m, '#000']]) { k.fillStyle = q; k.font = `700 ${h * s * 1.35}px "Barlow Condensed", Arial, sans-serif`; k.textAlign = 'center'; k.textBaseline = 'middle'; k.fillText(t, X + x * s, Y + (H - y) * s, max * s); } } };
    return r;
  };
  const F = { r: feld(4, 0, L), l: feld(4, y2, L), v: feld(4, y3, W), h: feld(4 + W * s + 8, y3, W) }, felder = {}; let n = 0; const farb = (f, lack) => { const x = 4 + 2 * (W * s + 8) + (n % 8) * 36, y = y3 + 4 + Math.floor(n / 8) * 36; n++; g.fillStyle = f; g.fillRect(x, y, 32, 32); m.fillStyle = lack ? '#fff' : '#000'; m.fillRect(x, y, 32, 32); return [(x + 16) / B, 1 - (y + 16) / B]; };
  const U = { farb: (f, lack = 0) => felder[f + lack] || (felder[f + lack] = farb(f, lack)), r: (x, y) => [(4 + x * s) / B, 1 - ((H - y) * s) / B], l: (x, y) => [(4 + x * s) / B, 1 - (y2 + (H - y) * s) / B], v: (x, y) => [(4 + x * s) / B, 1 - (y3 + (H - y) * s) / B], h: (x, y) => [(4 + W * s + 8 + x * s) / B, 1 - (y3 + (H - y) * s) / B] };
  malen(F);
  return { U, textur() {
    const a = g.getImageData(0, 0, px, px).data, b = m.getImageData(0, 0, px, px).data, z = new Uint8Array(a.length); for (let y = 0; y < px; y++) for (let x = 0; x < px; x++) { const i = (y * px + x) * 4, j = ((px - 1 - y) * px + x) * 4; z[j] = a[i]; z[j + 1] = a[i + 1]; z[j + 2] = a[i + 2]; z[j + 3] = b[i]; }
    c.width = d.width = 1; const t = new THREE.DataTexture(z, px, px); t.colorSpace = THREE.SRGBColorSpace; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true; return t; } };
}
class Netz {
  constructor() { this.p = []; this.n = []; this.u = []; }
  flaeche(P, N, uv) {   // ebenes Vieleck, N zeigt nach außen; uv(p) oder fester Punkt
    const [a, b, c] = P, k = [(b[1] - a[1]) * (c[2] - a[2]) - (b[2] - a[2]) * (c[1] - a[1]), (b[2] - a[2]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[2] - a[2]), (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])]; if (k[0] * N[0] + k[1] * N[1] + k[2] * N[2] < 0) P = P.slice().reverse();
    const l = Math.hypot(...N) || 1; for (let i = 1; i < P.length - 1; i++) for (const q of [P[0], P[i], P[i + 1]]) { this.p.push(...q); this.n.push(N[0] / l, N[1] / l, N[2] / l); this.u.push(...(typeof uv === 'function' ? uv(q) : uv)); }
  }
  kasten(x0, x1, y0, y1, z0, z1, uv, ohne = '') {   // uv: fester Punkt oder { r, l, v, h, o } je Seite
    const f = s => uv.length ? uv : uv[s] || uv.o, P = (x, y, z) => [x, y, z];
    if (!ohne.includes('r')) this.flaeche([P(x1, y0, z0), P(x1, y0, z1), P(x1, y1, z1), P(x1, y1, z0)], [1, 0, 0], f('r')); if (!ohne.includes('l')) this.flaeche([P(x0, y0, z0), P(x0, y0, z1), P(x0, y1, z1), P(x0, y1, z0)], [-1, 0, 0], f('l'));
    if (!ohne.includes('v')) this.flaeche([P(x0, y0, z0), P(x1, y0, z0), P(x1, y1, z0), P(x0, y1, z0)], [0, 0, -1], f('v')); if (!ohne.includes('h')) this.flaeche([P(x0, y0, z1), P(x1, y0, z1), P(x1, y1, z1), P(x0, y1, z1)], [0, 0, 1], f('h'));
    this.flaeche([P(x0, y1, z0), P(x1, y1, z0), P(x1, y1, z1), P(x0, y1, z1)], [0, 1, 0], uv.length ? uv : uv.o); if (y0 > 0.5 && !ohne.includes('u')) this.flaeche([P(x0, y0, z0), P(x1, y0, z0), P(x1, y0, z1), P(x0, y0, z1)], [0, -1, 0], uv.length ? uv : uv.o);
  }
  rad(x, z, r, b, um, um2) {   // Rad: Lauffläche, Außenseite, Felge
    const n = 14, s = Math.sign(x), a = x + s * b / 2, i = x - s * b / 2, q = k => [Math.cos(k * 2 * Math.PI / n), Math.sin(k * 2 * Math.PI / n)], K = (t, R) => { const l = []; for (let k = 0; k < n; k++) { const [c, d] = q(k); l.push([t, r + d * R, z + c * R]); } return l; };
    for (let k = 0; k < n; k++) { const [c, d] = q(k), [e, f] = q(k + 1); this.flaeche([[i, r + d * r, z + c * r], [a, r + d * r, z + c * r], [a, r + f * r, z + e * r], [i, r + f * r, z + e * r]], [0, d + f, c + e], um); }
    this.flaeche(K(a, r), [s, 0, 0], um); this.flaeche(K(a + s * 0.012, r * 0.58), [s, 0, 0], um2); this.flaeche(K(a + s * 0.02, r * 0.22), [s, 0, 0], um);
  }
  // Wagenkasten mit gerundeten Kanten: S = Querschnitte [z, halbe Breite, Oberkante] von vorn nach hinten, y0 Unterkante, k Dachrundung
  rumpf(S, y0, k, U, L0, W, dach, Lv = L0) {
    const ring = ([z, w, y]) => [[w, y0, z], [w, y - k, z], [w - k * 0.45, y - k * 0.3, z], [w - k * 1.3, y, z], [-w + k * 1.3, y, z], [-w + k * 0.45, y - k * 0.3, z], [-w, y - k, z], [-w, y0, z]];
    const re = q => U.r(L0 - q[2], q[1]), li = q => U.l(q[2] + Lv, q[1]);   // rechts gesehen liegt der Bug rechts, links gesehen links
    for (let i = 1; i < S.length; i++) { const a = ring(S[i - 1]), b = ring(S[i]), dw = S[i][1] - S[i - 1][1], dz = S[i][0] - S[i - 1][0], N = [[1, 0], [0.9, 0.42], [0.45, 0.9], [0, 1], [-0.45, 0.9], [-0.9, 0.42], [-1, 0]];
      for (let j = 0; j < 7; j++) this.flaeche([a[j], a[j + 1], b[j + 1], b[j]], [N[j][0], N[j][1], -Math.abs(N[j][0]) * dw / (dz || 1)], j < 2 ? re : j > 4 ? li : dach); }
    this.flaeche(ring(S[0]), [0, 0, -1], q => U.v(q[0] * W / 2 / S[0][1] * -1 + W / 2, q[1])); const e = S[S.length - 1]; this.flaeche(ring(e), [0, 0, 1], q => U.h(q[0] * W / 2 / e[1] + W / 2, q[1]));   // von vorn gesehen liegt die rechte Wagenseite links
  }
  fertig() { const g = new THREE.BufferGeometry(); for (const [n, a, k] of [['position', this.p, 3], ['normal', this.n, 3], ['uv', this.u, 2]]) g.setAttribute(n, new THREE.Float32BufferAttribute(a, k)); return g; }
}

// ------------------------------------------------------------ Wagenteile
const reifen = (N, U, W, r, ax, zwilling = []) => { const a = U.farb('#17181a'), b = U.farb('#a7adb3'), c = U.farb('#6c7278'); ax.forEach((z, i) => { for (const s of [-1, 1]) N.rad(s * (W / 2 - 0.17), z, r, 0.3, a, zwilling[i] ? c : b); }); };
function radhaus(F, L, ax, r) { for (const a of ax) { F.r.kreis(L - a, r, r + 0.09, '#08090a'); F.r.rect(L - a - r - 0.09, 0, 2 * r + 0.18, r, '#08090a'); F.l.kreis(a, r, r + 0.09, '#08090a'); F.l.rect(a - r - 0.09, 0, 2 * r + 0.18, r, '#08090a'); } }   // a = Abstand vom Bug
function busSeite(F, L, tueren, fenster, von, bis) {   // Fensterband, Türen (nur rechts), Schriftzug
  for (const [q, rechts] of [[F.r, 1], [F.l, 0]]) {
    const X = (a, b) => rechts ? L - a - b : a;   // a = Abstand vom Bug, b = Breite
    q.ton(0, 0, L, 0.75, 'rgba(0,0,0,.10)'); q.rect(X(von, bis - von), 1.12, bis - von, 1.42, '#0d1013'); for (const [a, b] of fenster) q.glas(X(a, b), 1.16, b, 1.34);
    q.rect(0, 0.30, L, 0.12, DUNKEL); q.rect(0, 0.98, L, 0.045, '#e9eef3');
    if (rechts) for (const a of tueren) { q.rect(X(a, 1.3), 0.32, 1.3, 2.26, '#0b0d0f'); for (const k of [0, 1]) q.glas(X(a, 1.3) + 0.05 + k * 0.62, 0.42, 0.58, 2.08); }
  }
}
const BAU = {
  solo: px => bus(px, 12.1, 0), gvorn: px => bus(px, 10.3, 1),
  ghinten(px) {
    const T = TEIL.ghinten, L = T.v + T.h, b = blatt(L, T.H, T.W, px, F => {
      busSeite(F, L, [4.95 + T.v - 3.4, 5.9], [[1.0, 0.7], [3.0, 1.35], [4.4, 1.35]], 0.95, L - 0.35); radhaus(F, L, [T.v + T.achse], 0.48); for (const q of [F.r, F.l]) q.rect(q === F.r ? L - 0.95 : 0, 0.3, 0.95, 2.82, '#24272b'); for (const q of [F.r, F.l]) for (let i = 0; i < 6; i++) q.rect((q === F.r ? L - 0.95 : 0) + 0.06 + i * 0.15, 0.3, 0.05, 2.82, '#3b4046'); busHeck(F);
    }), N = new Netz(), U = b.U, w = T.W / 2; N.rumpf([[-T.v, w - 0.06, T.H - 0.04], [0.8, w - 0.06, T.H - 0.04], [0.801, w, T.H], [T.h - 0.2, w, T.H], [T.h, w - 0.12, T.H - 0.06]], 0.3, 0.2, U, T.h, T.W, q => U.farb(q[2] < 0.79 ? "#24272b" : "#dfe4e8"), T.v);
    N.kasten(-0.85, 0.85, T.H - 0.02, T.H + 0.24, 1.6, 5.6, U.farb('#cfd5da')); reifen(N, U, T.W, 0.48, [T.achse], [1]); return [N.fertig(), b.textur()];
  },
  zug(px) {
    const T = TEIL.zug, L = T.L, b = blatt(L, T.H, T.W, px, F => {
      for (const [q, x] of [[F.r, L - 2.25], [F.l, 0]]) { q.ton(x, 0.4, 2.25, 0.8, 'rgba(0,0,0,.12)'); const a = q === F.r ? L - 1.55 : 0.35; q.glas(a, 1.95, 1.2, 0.85); q.rect(a, 1.0, 1.2, 0.02, '#23272b'); q.rect(a - 0.02, 0.9, 0.02, 1.95, '#23272b'); q.rect(a + 1.2, 0.9, 0.02, 1.95, '#23272b'); q.rect(q === F.r ? a + 0.1 : a + 0.9, 1.7, 0.2, 0.05, DUNKEL); q.rect(0, 0, L, 0.95, PLASTE); q.rect(q === F.r ? L - 2.25 : 1.95, 0.55, 0.3, 0.4, '#8d949a'); }
      radhaus(F, L, [T.ue, T.ue + T.rad], 0.5); lkwFront(F, T.W, 2.0, 0.95);
    }), N = new Netz(), U = b.U, w = T.W / 2, z = -L / 2, la = U.farb('#ffffff', 1), du = U.farb(PLASTE), gr = U.farb('#3a3f44'), al = U.farb('#a9afb5');
    N.rumpf([[z, w - 0.1, 2.95], [z + 0.12, w, 3.2], [z + 0.9, w, T.H], [z + 2.25, w, T.H]], 0.42, 0.12, U, L / 2, T.W, la); N.kasten(-w + 0.02, w - 0.02, 0.28, 0.5, z - 0.04, z + 0.6, du);
    N.kasten(-0.45, 0.45, 0.55, 0.95, z + 2.2, L / 2, gr); N.kasten(-w + 0.05, w - 0.05, 0.42, 1.0, z + 2.5, z + 3.75, al); N.kasten(-0.5, 0.5, 0.95, 1.13, 0.9, 2.1, du); for (const s of [-1, 1]) { N.kasten(s < 0 ? -w - 0.24 : w + 0.02, s < 0 ? -w - 0.02 : w + 0.24, 1.95, 2.75, z + 0.12, z + 0.24, du); N.kasten(s < 0 ? -w : w - 0.55, s < 0 ? -w + 0.55 : w, 1.02, 1.1, L / 2 - 1.5, L / 2 - 0.35, du); }
    for (const s of [-1, 1]) N.kasten(s * 0.95 - 0.2, s * 0.95 + 0.2, 0.62, 0.76, L / 2 - 0.02, L / 2 + 0.03, U.farb(ROT)); reifen(N, U, T.W, 0.5, [z + T.ue, z + T.ue + T.rad], [0, 1]); return [N.fertig(), b.textur()];
  },
  plane(px) {
    const T = TEIL.plane, L = T.v + T.h, b = blatt(L, T.H, T.W, px, F => {
      for (const q of [F.r, F.l]) { for (let i = 1; i < 14; i++) q.ton(i * L / 14, 1.25, 0.035, 2.65, 'rgba(0,0,0,.16)'); for (let i = 0; i < 14; i++) q.ton(i * L / 14 + 0.1, 1.25, 0.25, 2.65, 'rgba(255,255,255,.35)'); q.rect(0, 1.0, L, 0.24, '#8f969c'); q.rect(0, 3.9, L, 0.1, '#c9ced3'); for (let i = 0; i < 20; i++) q.rect(0.2 + i * (L - 0.4) / 20, 1.12, 0.22, 0.05, i % 2 ? GELB : '#d8dce0'); q.rect(0, 0, L, 1.0, '#202327'); }
      heckTueren(F.h, T);
    }), N = new Netz(), U = b.U, w = T.W / 2; N.kasten(-w, w, 1.0, T.H, -T.v, T.h, { r: q => U.r(T.h - q[2], q[1]), l: q => U.l(q[2] + T.v, q[1]), v: U.farb('#dfe3e6'), h: q => U.h(q[0] + w, q[1]), o: U.farb('#dfe3e6') });
    aufliegerUnten(N, U, T); return [N.fertig(), b.textur()];
  },
  container(px) {
    const T = TEIL.container, L = T.v + T.h, b = blatt(L, T.H, T.W, px, F => {
      for (const q of [F.r, F.l]) { for (let x = 0.15; x < L - 0.1; x += 0.28) { q.ton(x, 1.35, 0.1, 2.45, 'rgba(0,0,0,.20)'); q.ton(x + 0.1, 1.35, 0.06, 2.45, 'rgba(255,255,255,.35)'); } q.rect(0, 1.0, L, 0.2, '#30353a'); q.ton(0, 1.2, L, 0.14, 'rgba(0,0,0,.25)'); q.ton(0, 3.78, L, 0.12, 'rgba(0,0,0,.18)'); }
      heckTueren(F.h, T, 1);
    }), N = new Netz(), U = b.U, w = T.W / 2; N.kasten(-w, w, 1.2, T.H, -T.v, T.h, { r: q => U.r(T.h - q[2], q[1]), l: q => U.l(q[2] + T.v, q[1]), v: U.farb('#d8d8d8', 1), h: q => U.h(q[0] + w, q[1]), o: U.farb('#e6e6e6', 1) });
    N.kasten(-0.5, 0.5, 0.9, 1.2, -T.v, T.h, U.farb('#30353a')); aufliegerUnten(N, U, T); return [N.fertig(), b.textur()];
  },
  tank(px) {
    const T = TEIL.tank, L = T.v + T.h, b = blatt(L, T.H, T.W, px, F => { heckLeuchten(F.h, T.W); }), N = new Netz(), U = b.U, la = U.farb('#ffffff', 1), ho = U.farb('#c8cdd2', 1), du = U.farb('#30353a'), n = 16, ell = (z, f) => { const l = []; for (let k = 0; k < n; k++) { const a = (k + 0.5) * 2 * Math.PI / n; l.push([Math.cos(a) * 1.22 * f, 2.35 + Math.sin(a) * 1.05 * f, z]); } return l; }, S = [[-T.v, 0.72], [-T.v + 0.3, 1], [T.h - 0.4, 1], [T.h - 0.1, 0.72]];
    for (let i = 1; i < S.length; i++) { const a = ell(...S[i - 1]), c = ell(...S[i]); for (let k = 0; k < n; k++) { const j = (k + 1) % n, m = (k + 1) * 2 * Math.PI / n; N.flaeche([a[k], a[j], c[j], c[k]], [Math.cos(m), Math.sin(m), i === 1 ? -0.8 : i === 3 ? 0.8 : 0], Math.sin(m) < -0.5 ? ho : la); } }
    N.flaeche(ell(...S[0]), [0, 0, -1], ho); N.flaeche(ell(...S[3]), [0, 0, 1], ho); N.kasten(-0.35, 0.35, 3.36, 3.5, -0.6, T.h - 1.4, du); for (const z of [1.6, 4.6, 7.6]) N.kasten(-0.3, 0.3, 3.5, 3.66, z - 0.3, z + 0.3, du); N.kasten(-0.5, 0.5, 0.95, 1.4, -T.v + 0.2, T.h - 0.3, du);
    N.kasten(-1.24, 1.24, 1.25, 1.31, 0.8, T.h - 0.5, U.farb('#c23a1c')); N.kasten(-T.W / 2, T.W / 2, 0.75, 1.1, T.h - 0.2, T.h, { o: du, h: q => U.h(q[0] + T.W / 2, q[1]) }); N.kasten(-0.2, 0.2, 1.5, 1.8, T.h - 0.1, T.h - 0.06, U.farb('#f08a1c')); aufliegerUnten(N, U, T); return [N.fertig(), b.textur()];
  },
  koffer(px) {
    const T = TEIL.koffer, L = T.L, b = blatt(L, T.H, T.W, px, F => {
      for (const q of [F.r, F.l]) { const x = q === F.r ? L - 1.4 : 0.3; q.glas(x, 1.6, 1.1, 0.8); q.rect(x - 0.02, 0.8, 0.02, 1.65, '#23272b'); q.rect(x + 1.12, 0.8, 0.02, 1.65, '#23272b'); q.rect(0, 0, L, 0.72, PLASTE); const k = q === F.r ? 0 : 2.05; q.ton(k, 0.98, L - 2.05, 2.5, 'rgba(255,255,255,.0)'); q.rect(k, 0.9, L - 2.05, 0.1, '#8f969c'); q.rect(k, 3.45, L - 2.05, 0.1, '#b9bfc5'); for (const a of [0, L - 2.13]) q.rect(k + a, 0.98, 0.08, 2.5, '#b9bfc5'); for (let i = 0; i < 9; i++) q.rect(k + 0.2 + i * 0.7, 0.92, 0.2, 0.05, i % 2 ? GELB : '#d8dce0'); }
      radhaus(F, L, [T.ue, T.ue + T.rad], 0.45); lkwFront(F, T.W, 1.6, 0.8); heckTueren(F.h, T, 0, 0.95);
    }), N = new Netz(), U = b.U, w = T.W / 2, z = -L / 2, la = U.farb('#ffffff', 1), du = U.farb(PLASTE);
    N.rumpf([[z, w - 0.12, 2.35], [z + 0.12, w - 0.06, 2.5], [z + 0.5, w - 0.06, 2.68], [z + 1.9, w - 0.06, 2.7]], 0.4, 0.1, U, L / 2, T.W, la); N.kasten(-w, w, 0.9, T.H, z + 2.05, L / 2, { r: q => U.r(L / 2 - q[2], q[1]), l: q => U.l(q[2] + L / 2, q[1]), v: U.farb('#e8eaec'), h: q => U.h(q[0] + w, q[1]), o: U.farb('#e2e5e8') });
    N.kasten(-0.42, 0.42, 0.55, 0.9, z + 1.8, L / 2 - 0.1, du); N.kasten(-w + 0.05, w - 0.05, 0.4, 0.75, z + 2.4, z + 4.9, U.farb('#8d949a')); N.kasten(-w + 0.05, w - 0.05, 0.45, 0.58, L / 2 - 0.2, L / 2 - 0.08, du); heckKasten(N, U, w, L / 2); for (const s of [-1, 1]) N.kasten(s < 0 ? -w - 0.2 : w - 0.04, s < 0 ? -w + 0.04 : w + 0.2, 1.6, 2.2, z + 0.14, z + 0.24, du);
    reifen(N, U, T.W, 0.45, [z + T.ue, z + T.ue + T.rad], [0, 1]); return [N.fertig(), b.textur()];
  },
  kipper(px) {
    const T = TEIL.kipper, L = T.L, b = blatt(L, T.H, T.W, px, F => {
      for (const q of [F.r, F.l]) { const x = q === F.r ? L - 1.5 : 0.35; q.glas(x, 1.75, 1.15, 0.8); q.rect(x - 0.02, 0.9, 0.02, 1.7, '#23272b'); q.rect(x + 1.17, 0.9, 0.02, 1.7, '#23272b'); q.rect(0, 0, L, 0.85, PLASTE); const k = q === F.r ? 0 : 2.3; for (let i = 0; i < 7; i++) { q.ton(k + 0.2 + i * 0.8, 1.2, 0.12, 1.6, 'rgba(0,0,0,.22)'); q.ton(k + 0.32 + i * 0.8, 1.2, 0.06, 1.6, 'rgba(255,255,255,.4)'); } }
      radhaus(F, L, [T.ue, T.ue + T.rad - 0.68, T.ue + T.rad + 0.68], 0.5); lkwFront(F, T.W, 1.75, 0.9);
    }), N = new Netz(), U = b.U, w = T.W / 2, z = -L / 2, la = U.farb('#ffffff', 1), du = U.farb(PLASTE), k = L / 2;
    N.rumpf([[z, w - 0.12, 2.65], [z + 0.12, w - 0.04, 2.85], [z + 0.45, w - 0.04, 3.0], [z + 2.0, w - 0.04, 3.02]], 0.45, 0.1, U, L / 2, T.W, la);
    const s0 = z + 2.3, P = (x, y, q) => [x, y, q], y0 = 1.15, y1 = 2.75, a = 0.95; for (const s of [-1, 1]) N.flaeche([P(s * a, y0, s0), P(s * a, y0, k - 0.1), P(s * w, y1, k), P(s * w, y1, s0 - 0.1)], [s, -0.18, 0], s > 0 ? q => U.r(L / 2 - q[2], q[1]) : q => U.l(q[2] + L / 2, q[1]));
    N.flaeche([P(-a, y0, s0), P(a, y0, s0), P(w, y1, s0 - 0.1), P(-w, y1, s0 - 0.1)], [0, 0, -1], la); N.flaeche([P(-a, y0, k - 0.1), P(a, y0, k - 0.1), P(w, y1, k), P(-w, y1, k)], [0, 0, 1], U.farb('#d4d4d4', 1)); N.flaeche([P(-a, y0, s0), P(a, y0, s0), P(a, y0, k - 0.1), P(-a, y0, k - 0.1)], [0, -1, 0], du);
    N.flaeche([P(-w, y1 - 0.02, s0 - 0.1), P(w, y1 - 0.02, s0 - 0.1), P(w, y1 - 0.02, k), P(-w, y1 - 0.02, k)], [0, 1, 0], U.farb('#8a7458')); N.kasten(-w + 0.1, w - 0.1, y1, y1 + 0.08, s0 - 0.9, s0 - 0.1, la);   // beladen mit Erde
    N.kasten(-0.42, 0.42, 0.6, 1.15, z + 1.9, k - 0.2, du); N.kasten(-w + 0.05, w - 0.05, 0.45, 0.95, z + 2.2, z + 3.4, U.farb('#4a5056')); heckKasten(N, U, w, k - 0.05); for (const s of [-1, 1]) N.kasten(s < 0 ? -w - 0.2 : w - 0.02, s < 0 ? -w + 0.02 : w + 0.2, 1.75, 2.4, z + 0.14, z + 0.24, du);
    reifen(N, U, T.W, 0.5, [z + T.ue, z + T.ue + T.rad - 0.68, z + T.ue + T.rad + 0.68], [0, 1, 1]); return [N.fertig(), b.textur()];
  }
};
function bus(px, L, gelenk) {
  const T = TEIL.solo, b = blatt(L, T.H, T.W, px, F => {
    busSeite(F, L, gelenk ? [0.55, 5.75] : [0.55, 5.6], gelenk ? [[2.0, 1.75], [3.85, 1.75], [5.7, 1.75], [7.55, 1.35], [8.95, 0.9]] : [[2.0, 1.75], [3.85, 1.6], [5.55, 1.75], [7.4, 1.75], [9.25, 1.8]], 0.35, gelenk ? L : L - 0.5);
    for (const [q, x] of [[F.r, L - 1.8], [F.l, 0.35]]) if (q === F.l) q.glas(x, 1.05, 1.5, 1.5); radhaus(F, L, [2.7, 8.6], 0.48);
    const v = F.v, W = T.W; v.rect(0.08, 1.02, W - 0.16, 2.0, '#0b0d10'); v.glas(0.16, 1.08, W - 0.32, 1.42); v.rect(0.2, 2.58, W - 0.4, 0.36, '#050607'); v.rect(0, 0.28, W, 0.14, DUNKEL); for (const x of [0.12, W - 0.52]) { v.rect(x, 0.62, 0.4, 0.2, '#59646e'); v.rect(x + 0.05, 0.66, 0.3, 0.12, LICHT); } v.rect(W / 2 - 0.26, 0.45, 0.52, 0.11, '#f4f6f8'); v.rect(W / 2 - 0.6, 1.05, 0.03, 0.9, DUNKEL); if (!gelenk) busHeck(F);
  }), N = new Netz(), U = b.U, w = T.W / 2, z = -L / 2, H = T.H, da = U.farb('#dfe4e8');
  N.rumpf([[z, w - 0.22, H - 0.1], [z + 0.1, w - 0.09, H - 0.04], [z + 0.32, w, H], ...(gelenk ? [[L / 2, w, H]] : [[L / 2 - 0.2, w, H], [L / 2, w - 0.12, H - 0.06]])], 0.3, 0.2, U, L / 2, T.W, da);
  N.kasten(-0.85, 0.85, H - 0.02, H + 0.24, z + 2.2, z + (gelenk ? 7.6 : 9.4), U.farb('#cfd5da')); for (const s of [-1, 1]) N.kasten(s < 0 ? -w - 0.2 : w - 0.02, s < 0 ? -w + 0.02 : w + 0.2, 1.75, 2.3, z - 0.12, z + 0.02, U.farb(DUNKEL)); reifen(N, U, T.W, 0.48, [z + 2.7, z + 8.6], [0, 1]); return [N.fertig(), b.textur()];
}
const heckLeuchten = (h, W) => { h.rect(0, 0.75, W, 0.35, '#25292d'); for (const x of [0.08, W - 0.58]) { h.rect(x, 0.82, 0.5, 0.18, ROT); h.rect(x + 0.17, 0.82, 0.12, 0.18, GELB); } h.rect(W / 2 - 0.26, 0.85, 0.52, 0.11, '#f4f6f8'); };
function heckKasten(N, U, w, z) { N.kasten(-w + 0.08, w - 0.08, 0.6, 0.88, z - 0.12, z - 0.04, U.farb('#2a2e32')); for (const s of [-1, 1]) { N.kasten(s * 0.9 - 0.24, s * 0.9 + 0.24, 0.66, 0.82, z - 0.06, z + 0.03, U.farb(ROT)); } N.kasten(-0.26, 0.26, 0.66, 0.77, z - 0.05, z + 0.025, U.farb('#f4f6f8')); }
function busHeck(F) { const h = F.h, W = h.b; h.glas(0.35, 1.75, W - 0.7, 0.75); h.rect(0.35, 2.55, W - 0.7, 0.36, '#07090a'); h.rect(0.3, 0.72, W - 0.6, 0.6, '#20262c'); for (let i = 0; i < 5; i++) h.rect(0.4, 0.8 + i * 0.1, W - 0.8, 0.03, '#39424b'); for (const x of [0.06, W - 0.22]) { h.rect(x, 0.75, 0.16, 0.85, ROT); h.rect(x, 1.1, 0.16, 0.18, GELB); } h.rect(0, 0.28, W, 0.14, DUNKEL); h.rect(W / 2 - 0.26, 0.5, 0.52, 0.11, '#f4f6f8'); }
function lkwFront(F, W, scheibe, licht) { const v = F.v; v.glas(0.14, scheibe - 0.05, W - 0.28, 0.95); v.rect(0.3, licht + 0.12, W - 0.6, scheibe - licht - 0.3, '#1b1f23'); for (let y = licht + 0.2; y < scheibe - 0.25; y += 0.14) v.rect(0.36, y, W - 0.72, 0.045, '#4a5158'); v.rect(0, 0.28, W, 0.2, DUNKEL); for (const x of [0.08, W - 0.5]) { v.rect(x, licht - 0.25, 0.42, 0.22, '#59646e'); v.rect(x + 0.05, licht - 0.2, 0.32, 0.12, LICHT); } v.rect(W / 2 - 0.26, 0.5, 0.52, 0.11, '#f4f6f8'); v.rect(W / 2 - 0.5, scheibe, 0.03, 0.6, DUNKEL); }
function heckTueren(h, T, lack = 0, u = 1.1) { const W = T.W; if (!lack) { h.rect(0, u, W, T.H - u, '#dfe3e6'); } h.rect(W / 2 - 0.012, u + 0.05, 0.024, T.H - u - 0.15, '#4a5056'); for (const x of [W * 0.28, W * 0.43, W * 0.57, W * 0.72]) h.rect(x - 0.015, u + 0.1, 0.03, T.H - u - 0.25, '#7c848b'); h.rect(0, u, W, 0.05, ROT); heckLeuchten(h, W); }
function aufliegerUnten(N, U, T) {
  const w = T.W / 2, du = U.farb('#2a2e32'); for (const s of [-1, 1]) { N.kasten(s < 0 ? -w + 0.02 : w - 0.07, s < 0 ? -w + 0.07 : w - 0.02, 0.5, 0.95, 2.9, T.achse - 1.95, du); N.kasten(s * 0.75 - 0.06, s * 0.75 + 0.06, 0.35, 1.0, 2.2, 2.34, du); }
  N.kasten(-0.5, 0.5, 0.72, 1.0, T.achse - 2.6, T.h - 0.1, du); N.kasten(-w + 0.05, w - 0.05, 0.45, 0.58, T.h - 0.25, T.h - 0.12, du); if (!(T === TEIL.tank)) N.kasten(-w, w, 0.75, 1.05, T.h - 0.08, T.h + 0.01, { o: du, h: q => U.h(q[0] + w, q[1]) }); reifen(N, U, T.W, 0.48, [T.achse - 1.31, T.achse, T.achse + 1.31]);
}

// ------------------------------------------------------------ Zielanzeige: ein Bild je Linie und Richtung
const kurz = t => t.replace(/ \/ .*/, '').replace(/^Münster, ?/, '').replace(/^([^,]+), \1/, '$1').replace(/, ?/, ' ').replace(/Sankt /, 'St. ');
function anzeige(nr, ziel) {
  const c = document.createElement('canvas'); c.width = 512; c.height = 64; const g = c.getContext('2d'); g.fillStyle = '#050607'; g.fillRect(0, 0, 512, 64); g.fillStyle = '#ffa51f'; g.textBaseline = 'middle';
  g.font = '700 58px "Barlow Condensed", Arial, sans-serif'; g.fillText(nr, 8, 35, 96); g.font = '600 46px "Barlow Condensed", Arial, sans-serif'; g.fillText(ziel, 116, 35, 388); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return new THREE.MeshBasicMaterial({ map: t });
}
const tafel = l => { const N = new Netz(); for (const [P, n, u0, u1] of l) { const uv = [[u0, 0], [u1, 0], [u1, 1], [u0, 1]]; let i = 0; const [a, b, c] = P; N.flaeche(P, n, q => uv[P.indexOf(q)]); } return N.fertig(); };

export const GROSS = {
  X: null, D: null, linien: [], busse: [], mesh: {}, uhrSolo: 0, pruefT: 0, kalt: true, ort: null, an: true, schilder: [], anz: null, maxBus: 10,   // an = false schaltet den Busverkehr ab (jederzeit, auch im Mehrspieler nur für diesen Spieler)
  init(X) { this.X = X; this.maxBus = X.lite ? 6 : 10; this.uhrSolo = Math.random() * 7200; },
  // Daten übernehmen. Passt das Straßennetz nicht mehr zu verkehr.json, bleiben Busse und Lkw weg, statt über falsche Straßen zu fahren
  start(D, W) {
    const N = this.X.netz(); if (!N) return; let k = 0; for (const e of W.net) k = (k * 31 + e[0] * 7 + e[1]) % 2147483647;
    if (D.netz[0] !== W.net.length || D.netz[1] !== k) { console.warn('verkehr.json passt nicht zum Straßennetz: linien.py neu laufen lassen'); return; }
    this.D = D; this.weg = new Set((D.frei || []).map(q => q.join())); const { E } = N; for (let i = 0; i < D.kl.length; i++) { const e = E[i], n = e.lanes; e.kl = +D.kl[i]; if (e.kl > 3 && e.ow && n > 1 && e.cw - n * 3.75 > 2.2) { e.sw = Math.min(3.75, (e.cw - 1.2) / n); e.sp = 0.6 + (n - 0.5) * e.sw - e.cw / 2; } }   // mit Standstreifen: Fahrstreifen so, wie sie markiert sind (knoten.py)
    for (const [f, t, ...p] of D.extra) { const cum = [0]; for (let i = 2; i < p.length; i += 2) cum.push(cum[cum.length - 1] + Math.hypot(p[i] - p[i - 2], p[i + 1] - p[i - 1])); E.push({ f, t, ow: 1, cw: 3.4, v: 30 / 3.6, lanes: 1, p, cum, L: cum[cum.length - 1], eh: null, kl: 0, bus: 1 }); }   // Busspuren: in keinem Verzeichnis, daher fahren dort nur Busse
    this.linien = D.linien.map(([nr, ziel, umland, a, e, w, h], i) => {
      const pe = w.map(q => q >> 1), pr = w.map(q => q & 1 ? 1 : -1), pd = [0]; for (const q of pe) pd.push(pd[pd.length - 1] + E[q].L);
      const halt = []; for (let j = 0; j < h.length; j += 2) if (h[j] > a + 5 && h[j] < e - 4) halt.push([h[j], D.namen[h[j + 1]]]);
      const zeit = [0], weg = [a]; let t = 0, hi = 0, x = a;   // Stützstellen Zeit/Strecke
      for (let j = 0; j < pe.length; j++) { const v = this.tempo(E[pe[j]]) * 0.66; while (hi < halt.length && halt[hi][0] <= pd[j + 1]) { const s = halt[hi++][0]; if (s > x) { t += (s - x) / v; x = s; } zeit.push(t); weg.push(x); t += HALTE; zeit.push(t); weg.push(x); } const s = Math.min(e, pd[j + 1]); if (s > x) { t += (s - x) / v; x = s; zeit.push(t); weg.push(x); } }
      return { i, nr, ziel: kurz(ziel), umland, a, e, pe, pr, pd, halt, zeit, weg, dauer: t, takt: TAKT[umland], phase: (i * 7919 % 97) / 97 * TAKT[umland], art: !umland && !['13', '14', '18', '19', '20', '33', '34'].includes(nr) ? 'gelenk' : 'solo' };
    });
    const l = Object.keys(BAU), vor = () => { const n = l.shift(); if (n) { this.netz(n); setTimeout(vor, 700); } }; setTimeout(vor, 4000);   // Wagen vorab bauen, damit es beim ersten Auftauchen nicht ruckelt
  },
  frei(x, z) { return !!this.weg && this.weg.has(Math.round(x) + ',' + Math.round(z)); },   // geparkte Autos aus dem Luftbild, durch die sonst ein Bus führe
  tempo: e => Math.min(e.v, e.v > 15 ? 20 : 13.4),
  uhr() { return this.X.MP.on ? this.X.MP.uhr() / 1000 : this.uhrSolo; },
  soll(l, t) { const Z = l.zeit; if (t <= 0) return l.a; if (t >= l.dauer) return l.e; let a = 0, b = Z.length - 1; while (b - a > 1) { const m = (a + b) >> 1; if (Z[m] <= t) a = m; else b = m; } return l.weg[a] + (l.weg[b] - l.weg[a]) * Math.min(1, (t - Z[a]) / ((Z[b] - Z[a]) || 1)); },
  setzen(c) { const l = c.bus, n = l.pe.length - 1; while (c.i < n && c.D >= l.pd[c.i + 1]) c.i++; while (c.i > 0 && c.D < l.pd[c.i]) c.i--; c.s = Math.min(c.D - l.pd[c.i], l.pd[c.i + 1] - l.pd[c.i]); c.e = l.pe[c.i]; c.dir = l.pr[c.i]; },
  neuerBus(l, k, t) {
    const D = this.soll(l, t), c = { bus: l, key: l.i + '_' + k, k, gr: l.art, model: 3, lane: 0, vf: 1, vmax: 20, col: new THREE.Color(l.umland ? REGIO : BLAU), pe: l.pe, pr: l.pr, i: 0, D, v: 0, x: 0, z: 0, h: 0, hn: 0, hw: 0 }; while (c.hn < l.halt.length && l.halt[c.hn][0] < D - 1) c.hn++;
    const h = l.halt[c.hn]; c.v = h && h[0] - D < 25 ? 0 : 7; this.setzen(c); return c;
  },
  // Alle Fahrzeuge dieses Bildes: gewöhnlicher Verkehr und die Busse in der Nähe
  alle(cars, dt, px, pz) {
    if (!this.linien.length || !this.an) { this.busse = []; this.kalt = true; this.ort = [px, pz]; return cars; } this.uhrSolo += dt; const t = this.uhr(), o = this.ort;
    if (!o || Math.hypot(px - o[0], pz - o[1]) > 250) { this.busse = []; this.kalt = true; this.pruefT = 0; } this.ort = [px, pz];
    this.busse = this.busse.filter(c => { const d = Math.hypot(c.x - px, c.z - pz); return d < 540 && !(c.ende && d > 130) && !(c.ende > 45 && d > 60); });
    if ((this.pruefT -= dt) <= 0) {
      this.pruefT = 0.5; const da = new Set(this.busse.map(c => c.key)), neu = [], { E } = this.X.netz(), q = {};
      for (const l of this.linien) { const k1 = Math.floor((t - l.phase) / l.takt); for (let k = k1; ; k--) { const u = t - l.phase - k * l.takt; if (u > l.dauer) break; if (da.has(l.i + '_' + k)) continue;
        const D = this.soll(l, u); let a = 0, b = l.pd.length - 1; while (b - a > 1) { const m = (a + b) >> 1; if (l.pd[m] <= D) a = m; else b = m; } const e = E[l.pe[a]], [x, z] = this.X.punkt(e, D - l.pd[a], l.pr[a], q), d = Math.hypot(x - px, z - pz);
        if (d > 490 || d < (this.kalt ? 22 : 150)) continue; neu.push([d, l, k, u, x, z]); } }
      neu.sort((a, b) => a[0] - b[0]); for (const [, l, k, u, x, z] of neu) { if (this.busse.length >= this.maxBus) break; if (this.busse.some(c => Math.hypot(c.x - x, c.z - z) < 24) || cars.some(c => Math.hypot(c.x - x, c.z - z) < 14)) continue; const c = this.neuerBus(l, k, u); c.x = x; c.z = z; this.busse.push(c); }
      this.kalt = false;
    }
    return this.busse.length ? cars.concat(this.busse) : cars;
  },
  // Einsetzen (Einzelspieler): nahe der Autobahn vor allem dort, nicht vor den Augen und nicht in einen Lkw hinein
  fern: (l, E) => l && l.some(i => E[i].kl === 5),
  passt(c, cars, px, pz, rmin) {
    const { E, grid, GC } = this.X.netz(), e = E[c.e]; if (!this.D) return true; if (!(e.kl >= 4) && Math.random() < 0.75 && this.fern(grid.get(Math.floor(px / GC) * 100000 + Math.floor(pz / GC)), E)) return false;
    const [x, z] = this.X.punkt(e, c.s, c.dir, _e2), d = Math.hypot(x - px, z - pz); if (e.kl >= 4 && (d < rmin || d > 500)) return false; if (e.kl >= 4) c.v = Math.min(c.vmax || 99, e.v * c.vf) * 0.95; return !cars.some(o => (o.gr || c.gr) && o.x && Math.hypot(o.x - x, o.z - z) < (e.kl >= 4 ? 48 : 24));
  },
  // Lkw: Würfel nach Straßenklasse; in der Stadt eher Kofferwagen und Kipper, auf der Autobahn Sattelzüge
  lkw(e, r) {
    if (!this.D || r() >= ANTEIL[e.kl || 0]) return null; const u = r(), art = e.kl >= 4 ? (u < 0.5 ? 'plane' : u < 0.62 ? 'tank' : u < 0.77 ? 'container' : u < 0.93 ? 'koffer' : 'kipper') : (u < 0.58 ? 'koffer' : u < 0.8 ? 'kipper' : u < 0.94 ? 'plane' : 'container');
    const w = n => new THREE.Color(LACK[n][Math.floor(r() * LACK[n].length)]), T = ART[art]; return { gr: art, model: 3, lane: 0, vmax: VLKW, col: w(T[0]), col2: T[1] ? w(T[1]) : null };
  },
  // Autobahn: Ein Teil der Pkw nutzt die linke Spur und überholt die Lkw
  spur(e, r) { const u = r(); return e.kl === 5 && e.ow && e.lanes > 1 && u < 0.5 ? (e.lanes > 2 && u < 0.12 ? 2 : 1) : 0; },
  links: (c, e) => c.lane && e.kl === 5 && e.ow && e.lanes > c.lane ? c.lane * (e.sw || e.cw / e.lanes) : 0,
  strassen(nx, E) { const a = nx.filter(([j]) => E[j].kl >= 2); if (a.length) return a; const b = nx.filter(([j]) => E[j].kl >= 1); return b.length ? b : nx; },   // Lkw bleiben auf größeren Straßen
  vorn: c => c.gr ? TEIL[ART[c.gr][0]].L / 2 : 2.25, hinten: c => { if (!c.gr) return 2.25; const [a, b] = ART[c.gr], T = TEIL[a]; return b ? T.hk + TEIL[b].h : T.L / 2; },
  mehr(o, c) { return this.vorn(c) + this.hinten(o) - 4.5; },   // so viel länger als zwei Pkw sind die beiden zusammen
  luecke(c, A) {   // Abstand zu großen Wagen voraus auf anderen Straßenstücken (Bus hinter der Kreuzung), als Abstand der Mitten zweier Pkw
    let m = 1e9; if (c.dx === undefined) return m; const vx = c.x + c.dx * this.vorn(c), vz = c.z + c.dz * this.vorn(c);
    for (const o of A) { if (o === c || (!o.gr && !c.gr) || (o.e === c.e && o.dir === c.dir) || o.dx === undefined || Math.abs(o.x - c.x) > 45 || Math.abs(o.z - c.z) > 45) continue; const R = o.r || o, dx = R.hx ?? R.dx, dz = R.hz ?? R.dz; if (dx * c.dx + dz * c.dz < 0.5) continue;
      const ab = o.r ? TEIL[ART[o.gr][1]].h : this.hinten(o), rx = R.x - dx * ab - vx, rz = R.z - dz * ab - vz, al = rx * c.dx + rz * c.dz, q = -rx * c.dz + rz * c.dx; if (al > -3 && Math.abs(q) < 1.7) m = Math.min(m, al + 4.5); }
    return m;
  },
  voraus(c) { return c.gr ? this.vorn(c) + 4.7 : 7; },
  tempoVor(c, vt, dt) {   // Bus: Haltestellen, Fahrplan, Ende der Linie
    const l = c.bus; if (!l) return vt; const t = this.uhr() - l.phase - c.k * l.takt, gap = this.soll(l, t) - c.D; if (gap < -20) vt *= 0.75; const h = l.halt[c.hn], ziel = h ? h[0] : l.e - 1; c.ds = ziel - c.D;
    if (c.ds < 60) vt = Math.min(vt, Math.sqrt(2 * 1.15 * Math.max(0, c.ds - 0.25))); if (c.ds < 0.9 && c.v < 0.5) { vt = 0; c.hw += dt; if (!h) c.ende = (c.ende || 0) + dt + 1e-3; else if (c.hw > 7 && (gap > -4 || c.hw > 20)) { c.hn++; c.hw = 0; } }
    return vt;
  },
  schritt(c, dt, vt, brems) { c.v += Math.max(-brems * dt, Math.min(1.25 * dt, vt - c.v)); if (c.v < 0) c.v = 0; c.D = Math.min(c.bus.e, c.D + c.v * dt); this.setzen(c); },
  rand(c, e, spur) { return c.bus && c.ds < 16 ? Math.max(0, Math.min(0.9, e.cw / 2 - 1.4 - spur)) : 0; },   // an der Haltestelle nah an den Bordstein
  // Weg des Zugwagens: Vorderachse auf der Spur, Hinterachse zieht nach. Rückgabe wie glZiehen
  ziehen(c, dt, spur, ep) { const T = TEIL[ART[c.gr][0]], X = this.X, av = T.L / 2 - T.ue, w = 6 + Math.max(0, c.v - 8) * 0.8, tr = c.f || c; X.bahn(tr, c.i, c.s + av - T.rad, w, spur, ep); c.yh = ep.y || 0; X.bahn(tr, c.i, c.s + av, w, spur, ep); c.yv = ep.y || 0; if (ART[c.gr][1]) { const A = TEIL[ART[c.gr][1]]; X.bahn(tr, c.i, c.s - T.hk - A.achse, w, spur, _e2); c.ya = _e2.n > 0 ? _e2.y : c.yh; } return X.ziehen(c, ep, T.rad, av, dt); },
  netz(n) { let m = this.mesh[n]; if (!m) { const [geo, map] = BAU[n](this.X.lite ? 512 : 1024); m = this.mesh[n] = this.X.netzNeu(geo, lackmaterial(map), 24); } return m; },
  beginn() { this.zahl = {}; this.nSch = 0; },
  zeichne(c) {
    const [a, b] = ART[c.gr], T = TEIL[a], h = c.h + (c.kh || 0), sx = -Math.sin(h), sz = -Math.cos(h), x = c.x + (c.kx || 0), z = c.z + (c.kz || 0), av = T.L / 2 - T.ue, p = Math.atan2(c.yv - c.yh, T.rad), y = c.yv - (c.yv - c.yh) / T.rad * av; this.teil(a, x, y, z, h, p, c.col);
    let hz = _m;
    if (b) {
      const A = TEIL[b], kx = x - sx * T.hk, kz = z - sz * T.hk, ky = y - (c.yv - c.yh) / T.rad * T.hk; let r = c.r; if (!r || Math.hypot(kx - r.x, kz - r.z) > 6) { r = c.r = { ax: kx - sx * A.achse, az: kz - sz * A.achse }; const e = _e2; if (e.n) { r.ax = kx - e.dx * A.achse; r.az = kz - e.dz * A.achse; } }
      let dx = kx - r.ax, dz = kz - r.az; const l = Math.hypot(dx, dz) || 1; dx /= l; dz /= l; r.ax = kx - dx * A.achse; r.az = kz - dz * A.achse; r.x = kx; r.z = kz; r.hx = dx; r.hz = dz; r.h = Math.atan2(-dx, -dz); this.teil(b, kx, ky, kz, r.h, Math.atan2(ky - c.ya, A.achse), c.col2 || c.col);
    }
    if (c.bus) this.schild(c, a, b);
  },
  teil(n, x, y, z, h, p, col) { const m = this.netz(n), k = this.zahl[n] = (this.zahl[n] || 0) + 1; if (k > 24) return; _q.setFromEuler(_eu.set(p, h, 0, 'YXZ')); _m.compose(_v.set(x, y + 0.08, z), _q, _eins); m.setMatrixAt(k - 1, _m); m.setColorAt(k - 1, col); if (!TEIL[n].anh) _mv.copy(_m); },
  schild(c, a, b) {   // Anzeige vorn, an der Seite und hinten
    if (Math.hypot(c.x - this.ort[0], c.z - this.ort[1]) > 260) return; const w = 1.275, H = 2.76, l = c.bus; if (!this.anz) {
      const vs = L => { const z = -L / 2 - 0.012, s = -L / 2 + 2.05; return tafel([[[[0.98, H - 0.15, z], [-0.98, H - 0.15, z], [-0.98, H + 0.15, z], [0.98, H + 0.15, z]], [0, 0, -1], 0, 1], [[[w + 0.012, 2.2, s + 1.6], [w + 0.012, 2.2, s], [w + 0.012, 2.42, s], [w + 0.012, 2.42, s + 1.6]], [1, 0, 0], 0, 1]]); }, hs = z => tafel([[[[-0.35, H - 0.15, z], [0.35, H - 0.15, z], [0.35, H + 0.15, z], [-0.35, H + 0.15, z]], [0, 0, 1], 0, 0.21]]);
      this.anz = { solo: vs(12.1), gvorn: vs(10.3), hsolo: hs(12.1 / 2 + 0.012), hgelenk: hs(TEIL.ghinten.h + 0.012) }; }
    l.mat ||= anzeige(l.nr, l.ziel); const setz = (g, m) => { let o = this.schilder[this.nSch++]; if (!o) { o = new THREE.Mesh(g, l.mat); o.matrixAutoUpdate = false; this.X.scene.add(o); this.schilder.push(o); } o.geometry = g; o.material = l.mat; o.matrix.copy(m); o.matrixWorldNeedsUpdate = true; o.visible = true; };
    setz(this.anz[a], _mv); setz(b ? this.anz.hgelenk : this.anz.hsolo, b ? _m : _mv);
  },
  schluss() { for (const n in this.mesh) this.X.zahl(this.mesh[n], Math.min(24, this.zahl[n] || 0)); for (let i = this.nSch; i < this.schilder.length; i++) this.schilder[i].visible = false; },
  // Kisten für Zusammenstöße: [x, z, Richtung, halbe Länge, halbe Breite, Masse in t]
  teile(c, M) {
    const x = c.x + (c.kx || 0), z = c.z + (c.kz || 0), h = c.h + (c.kh || 0); if (!c.gr) { const m = M[c.model]; return [[x, z, h, m.L / 2, m.W / 2, c.model === 3 ? 2.0 : 1.5]]; }
    const [a, b] = ART[c.gr], T = TEIL[a], l = [[x, z, h, T.L / 2, T.W / 2, MASSE[c.gr]]]; if (b && c.r && c.r.hx !== undefined) { const A = TEIL[b], r = c.r, m = (A.h - A.v) / 2; l.push([r.x - r.hx * m, r.z - r.hz * m, r.h, (A.h + A.v) / 2, A.W / 2, MASSE[c.gr]]); } return l;
  }
};
const _e2 = {}, _m = new THREE.Matrix4(), _mv = new THREE.Matrix4(), _q = new THREE.Quaternion(), _eu = new THREE.Euler(), _v = new THREE.Vector3(), _eins = new THREE.Vector3(1, 1, 1);
export const _bau = { TEIL, ART, BAU, LACK, BLAU, REGIO, anzeige, kurz };
