// Ladenschilder und Hausnummern bündig an die sichtbare Hauswand hängen (Nutzer 29.12.: nicht in der Luft, nicht über Straße oder Gehweg).
// Gemessen wird an den gezeichneten Wänden der geladenen Kacheln, nicht am Grundriss: Ein Schild hängt nur dort, wo hinter seiner ganzen Fläche
// eine ebene Außenwand liegt und davor frei ist. Geänderte Gebäude brauchen deshalb keine Nacharbeit an den Schildern.
const Z = 4, U = 0.125, V = 0.11, T = 0.6, EBEN = 0.12, LUFT = 0.03, VOR = 1.2, Y0 = 1.2, Y1 = 6.6;   // Rasterzelle, Messraster, Messtiefe, erlaubte Unebenheit, Abstand vor der Wand
const zelle = (a, b) => a * 100000 + b;

// Wanddreiecke eines Netzes: 9 Koordinaten, dann Art (1 Fassade, 0 glattes Bauteil, 2 Drehsinn unbekannt)
class Waende {
  constructor(netze) { this.netze = netze; this.n = 0; this.k = 0; this.d = []; this.g = new Map(); this.fertig = !netze.length; }
  weiter(bis) {   // in Häppchen, damit das Bild nicht stockt
    while (!this.fertig) {
      const { pos: p, idx, art } = this.netze[this.n], ende = Math.min(idx.length, this.k + 6000);
      for (let k = this.k; k < ende; k += 3) {
        const a = idx[k] * 3, b = idx[k + 1] * 3, c = idx[k + 2] * 3, ya = p[a + 1], yb = p[b + 1], yc = p[c + 1];
        if (Math.max(ya, yb, yc) < Y0 || Math.min(ya, yb, yc) > Y1) continue;
        const ux = p[b] - p[a], uy = yb - ya, uz = p[b + 2] - p[a + 2], vx = p[c] - p[a], vy = yc - ya, vz = p[c + 2] - p[a + 2];
        const nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx, l = Math.hypot(nx, ny, nz); if (l < 1e-4 || Math.abs(ny) > 0.97 * l) continue;
        const i = this.d.length; this.d.push(p[a], ya, p[a + 2], p[b], yb, p[b + 2], p[c], yc, p[c + 2], art);
        const x0 = Math.floor(Math.min(p[a], p[b], p[c]) / Z), x1 = Math.floor(Math.max(p[a], p[b], p[c]) / Z), z0 = Math.floor(Math.min(p[a + 2], p[b + 2], p[c + 2]) / Z), z1 = Math.floor(Math.max(p[a + 2], p[b + 2], p[c + 2]) / Z);
        for (let q = x0; q <= x1; q++) for (let r = z0; r <= z1; r++) { const s = zelle(q, r), L = this.g.get(s); if (L) L.push(i); else this.g.set(s, [i]); }
      }
      this.k = ende; if (ende >= idx.length) { this.k = 0; if (++this.n >= this.netze.length) { this.fertig = true; this.netze = null; } }
      if (performance.now() > bis) break;
    } return this.fertig;
  }
}
// Schnitt eines Dreiecks mit der Höhe y: [x1, z1, x2, z2, nx, nz, art] mit Außennormale, sonst null
function schnitt(d, i, y) {
  const P = []; for (let k = 0; k < 3; k++) { const a = i + 3 * k, b = i + 3 * ((k + 1) % 3), ya = d[a + 1] - y, yb = d[b + 1] - y; if ((ya > 0) === (yb > 0)) continue; const t = ya / (ya - yb); P.push(d[a] + (d[b] - d[a]) * t, d[a + 2] + (d[b + 2] - d[a + 2]) * t); }
  if (P.length < 4) return null;
  const ux = d[i + 3] - d[i], uy = d[i + 4] - d[i + 1], uz = d[i + 5] - d[i + 2], vx = d[i + 6] - d[i], vy = d[i + 7] - d[i + 1], vz = d[i + 8] - d[i + 2], nx = uy * vz - uz * vy, nz = ux * vy - uy * vx, l = Math.hypot(nx, nz) || 1;
  return [P[0], P[1], P[2], P[3], nx / l, nz / l, d[i + 9]];
}
function schnitte(waende, x0, z0, x1, z1, y) {
  const L = []; for (const w of waende) { const da = new Set(); for (let a = Math.floor(x0 / Z); a <= Math.floor(x1 / Z); a++) for (let b = Math.floor(z0 / Z); b <= Math.floor(z1 / Z); b++) for (const i of w.g.get(zelle(a, b)) || []) if (!da.has(i)) { da.add(i); const s = schnitt(w.d, i, y); if (s) L.push(s); } }
  return L;
}
// Freie Sicht: von (x, z) nach außen. Trifft der Strahl zuerst eine Wand von innen, steckt das Schild in einem Haus.
function frei(waende, x, z, y, nx, nz, weit = 30, nah = 1.5) {
  const da = new Set(); let bt = 1e9, bs = null;
  for (let l = 0; l < weit && bt > l; l += Z / 2) {   // Zelle für Zelle den Strahl entlang, bis er etwas trifft
    const xa = x + nx * l, xb = x + nx * (l + Z / 2), za = z + nz * l, zb = z + nz * (l + Z / 2);
    for (let a = Math.floor(Math.min(xa, xb) / Z); a <= Math.floor(Math.max(xa, xb) / Z); a++) for (let b = Math.floor(Math.min(za, zb) / Z); b <= Math.floor(Math.max(za, zb) / Z); b++) {
      const c = zelle(a, b); if (da.has(c)) continue; da.add(c);
      for (const w of waende) for (const i of w.g.get(c) || []) { const s = schnitt(w.d, i, y); if (!s) continue; const ex = s[2] - s[0], ez = s[3] - s[1], q = nx * ez - nz * ex; if (Math.abs(q) < 1e-9) continue; const t = ((s[0] - x) * ez - (s[1] - z) * ex) / q, u = ((s[0] - x) * nz - (s[1] - z) * nx) / q; if (t > 1e-3 && t < bt && u >= -1e-6 && u <= 1 + 1e-6) { bt = t; bs = s; } }
    }
  }
  return !bs || bt >= weit || (bt >= nah && (bs[6] !== 1 || bs[4] * nx + bs[5] * nz < 0.05));
}
// Sucht den Platz für ein Schild w x h möglichst nah an (x, y, z), Blickrichtung möglichst (rx, rz). belegt: [x, y, z, w, h] schon hängender Schilder
export function platz(waende, { x, y, z, w, h, rx, rz, R, hoehen, haus }, belegt = []) {
  const zeilen = new Map(), M = R + w / 2 + 1, zeile = j => { let L = zeilen.get(j); if (!L) zeilen.set(j, L = schnitte(waende, x - M, z - M, x + M, z + M, j * V)); return L; };
  const linien = new Map(), rows = [...new Set(hoehen.map(q => Math.round(q / V)))];
  for (const j of rows) for (const s of zeile(j)) {
    const ex = s[2] - s[0], ez = s[3] - s[1], L = Math.hypot(ex, ez); if (L < 0.02) continue; const t = Math.max(0, Math.min(1, ((x - s[0]) * ex + (z - s[1]) * ez) / L / L)), d = Math.hypot(s[0] + ex * t - x, s[1] + ez * t - z); if (d > R) continue;
    for (const v of s[6] === 2 ? [1, -1] : [1]) { const nx = s[4] * v, nz = s[5] * v, o = s[0] * nx + s[1] * nz - x * nx - z * nz, k = Math.round(Math.atan2(nx, nz) * 30) + '|' + Math.round(o * 8), a = linien.get(k); if (!a || d < a.d) linien.set(k, { d, nx, nz, o, art: s[6] }); }
  }
  const nw = Math.ceil((w + 0.1) / U), N = Math.ceil((R + w / 2 + 0.3) / U), gut = [];
  for (const l of [...linien.values()].sort((a, b) => a.d - b.d).slice(0, 14)) {
    const { nx, nz, o } = l, ux = nz, uz = -nx, prof = new Map(), blick = rx * nx + rz * nz, q0 = l.d + (1 - blick) * 1.6 + (l.art ? 0 : 1.5);
    const profil = j => {   // Tiefe der vordersten Wand je Rasterpunkt entlang der Linie
      let P = prof.get(j); if (P) return P; prof.set(j, P = new Float32Array(2 * N + 1).fill(-9));
      for (const s of zeile(j)) { let a = (s[0] - x) * ux + (s[1] - z) * uz, b = (s[2] - x) * ux + (s[3] - z) * uz, c = (s[0] - x) * nx + (s[1] - z) * nz - o, d = (s[2] - x) * nx + (s[3] - z) * nz - o; if (Math.min(c, d) > VOR || Math.max(c, d) < -T) continue; if (a > b) [a, b, c, d] = [b, a, d, c];
        if (b - a < U) { const i = Math.round((a + b) / 2 / U), v = Math.min(VOR, Math.max(c, d)); if (Math.abs(i) <= N && v > P[i + N]) P[i + N] = v; }   // querstehende Wände fallen sonst durchs Raster
        for (let i = Math.max(-N, Math.ceil(a / U - 1e-3)), e = Math.min(N, Math.floor(b / U + 1e-3)); i <= e; i++) { const t = b - a > 1e-6 ? (i * U - a) / (b - a) : 0, v = c + (d - c) * t; if (v >= -T && v <= VOR && v > P[i + N]) P[i + N] = v; } }
      return P;
    };
    for (const hy of hoehen) {
      const j0 = Math.floor((hy - h / 2) / V - 0.2), j1 = Math.ceil((hy + h / 2) / V + 0.2), q1 = q0 + Math.abs(hy - y) * 1.2, lo = new Float32Array(2 * N + 1).fill(9), hi = new Float32Array(2 * N + 1).fill(-9);
      for (let j = j0; j <= j1; j++) { const P = profil(j); for (let i = 0; i <= 2 * N; i++) { if (P[i] < lo[i]) lo[i] = P[i]; if (P[i] > hi[i]) hi[i] = P[i]; } }
      for (let i = 0; i + nw <= 2 * N; i++) {
        const m = (i + nw / 2 - N) * U; if (Math.hypot(m, o) > R + 0.2) continue; let a = 9, b = -9; for (let k = i; k <= i + nw; k++) { if (lo[k] < a) a = lo[k]; if (hi[k] > b) b = hi[k]; if (a < -T || b - a > EBEN) break; }
        if (a >= -T && b - a <= EBEN) gut.push([q1 - l.d + Math.hypot(m, o + b), m, b + o + LUFT, hy, nx, nz]);
      }
    }
  }
  if (haus) for (const g of gut) { const [, m, o, , nx, nz] = g, X = x + nz * m + nx * (o - 0.5), Zz = z - nx * m + nz * (o - 0.5); g[0] += Math.min(3, abstand(haus, X, Zz) * 6); }   // hinter dem Schild soll das eigene Haus stehen, nicht das des Nachbarn
  gut.sort((a, b) => a[0] - b[0]);
  for (let i = 0, zu = []; i < gut.length && zu.length < 40; i++) {   // zu: Stellen, vor denen etwas steht
    const [, m, o, hy, nx, nz] = gut[i]; if (zu.some(q => Math.abs(q[0] - m) < 0.3 && Math.abs(q[1] - o) < 0.2 && q[2] === nx)) continue;
    const px = x + nz * m + nx * o, pz = z - nx * m + nz * o;
    if (belegt.some(b => Math.abs(b[1] - hy) < (b[4] + h) / 2 + 0.05 && Math.hypot(b[0] - px, b[2] - pz) < (b[3] + w) / 2 + 0.08)) continue;
    if ([0, -0.45, 0.45].every(k => frei(waende, px + nz * k * w, pz - nx * k * w, hy, nx, nz, k ? 4 : 30))) return [px, hy, pz, Math.atan2(nx, nz), w, h];
    zu.push([m, o, nx]);
  }
  return null;
}
// Zu welchem Haus gehört die Nummer? Die Adresspunkte liegen 1 m vor der Hausecke, die der Straße am nächsten ist, oft genau auf der Grenze zum Nachbarn.
// Eigentümer ist der Umriss, dessen straßennächste Ecke dieser Punkt ist; teilen sich zwei Nummern einen Punkt, entscheidet die Zählrichtung der Straße.
export function eigenesHaus(umrisse, nachbarnr, x, z, strasse) {
  const q = strasse(x, z); if (!q) return null; const L = [];
  for (const P of umrisse) {
    let nah = 9, bd = 1e9, bx = 0, bz = 0; const n = P.length;
    for (let i = 0; i < n; i += 2) { const j = (i + 2) % n, dx = P[j] - P[i], dz = P[j + 1] - P[i + 1], t = Math.max(0, Math.min(1, ((x - P[i]) * dx + (z - P[i + 1]) * dz) / (dx * dx + dz * dz || 1))); nah = Math.min(nah, Math.hypot(P[i] + dx * t - x, P[i + 1] + dz * t - z)); }
    if (nah > 1.3) continue;
    for (let i = 0; i < n; i += 2) { const s = strasse(P[i], P[i + 1]), d = s ? Math.hypot(s[0] - P[i], s[1] - P[i + 1]) : 1e9; if (d < bd) { bd = d; bx = P[i]; bz = P[i + 1]; } }
    let sx = 0, sz = 0; for (let i = 0; i < n; i += 2) { sx += P[i]; sz += P[i + 1]; } L.push({ P, ab: Math.hypot(bx - x, bz - z), nah, mx: 2 * sx / n, mz: 2 * sz / n });
  }
  if (!L.length) return null; const eigen = L.filter(l => l.ab < 1.35); if (!eigen.length) return L.sort((a, b) => a.nah - b.nah)[0].P; if (eigen.length === 1) return eigen[0].P;
  let tx = q[1] - z, tz = x - q[0]; const l = Math.hypot(tx, tz) || 1; tx /= l; tz /= l; const zahl = nr => parseInt(nr) + (/[a-z]/i.test(nr) ? 0.01 * (nr.match(/[a-z]/i)[0].toLowerCase().charCodeAt(0) - 96) : 0);
  const { nr, andere } = nachbarnr, gleich = andere.filter(a => Math.hypot(a[1] - x, a[2] - z) < 0.3).map(a => a[0]).sort((a, b) => zahl(a) - zahl(b)); let r = 0;
  for (const a of andere) { const u = (a[1] - x) * tx + (a[2] - z) * tz; if (Math.abs(u) > 1 && zahl(a[0]) % 2 < 1 === zahl(nr) % 2 < 1) r += Math.sign(u) * Math.sign(zahl(a[0]) - zahl(nr)); }
  eigen.sort((a, b) => ((a.mx - b.mx) * tx + (a.mz - b.mz) * tz) * (r < 0 ? -1 : 1)); return eigen[gleich.length > 1 ? Math.min(eigen.length - 1, Math.max(0, gleich.indexOf(nr))) : 0].P;
}
const abstand = (P, x, z) => { let d = 1e9, ins = false; const n = P.length; for (let i = 0, j = n - 2; i < n; j = i, i += 2) { const dx = P[j] - P[i], dz = P[j + 1] - P[i + 1], t = Math.max(0, Math.min(1, ((x - P[i]) * dx + (z - P[i + 1]) * dz) / (dx * dx + dz * dz || 1))); d = Math.min(d, Math.hypot(P[i] + dx * t - x, P[i + 1] + dz * t - z)); if ((P[i + 1] > z) !== (P[j + 1] > z) && x < dx * (z - P[i + 1]) / dz + P[i]) ins = !ins; } return ins ? 0 : d; };
export const NR = { w: 0.56, h: 0.42 };
// Suchstufen je Schild: erst nah und in voller Größe, dann weiter weg und kleiner
export function* nummerStufen(waende, x, z, rx, rz, belegt, haus) {
  for (const [R, s] of [[2.5, 1], [6, 1], [6, 0.7]]) yield platz(waende, { x, y: 2.5, z, w: NR.w * s, h: NR.h * s, rx, rz, R, hoehen: R < 3 ? [2.5, 2.3, 2.7] : [2.5, 2.1, 2.9, 1.7, 3.4], haus }, belegt());
}
export function* ladenStufen(waende, [x, z, r, , art, w, y0], belegt) {   // über den Schaufenstern (3,55 m), an niedrigen Häusern tiefer, über Arkaden höher
  const y = art === 'police' ? y0 : Math.max(y0, 3.55), rx = Math.sin(r), rz = Math.cos(r), H = [y, y - 0.2, y - 0.4, 2.9, 2.6, 2.3], A = [y, y + 0.7, 4.8, 5.4, 6, 2.6, 2.2, 1.9];
  for (const [R, s, hoehen] of [[3, 1, H], [3, 1, A], [7, 1, H], [7, 0.75, A], [12, 0.5, A]]) yield platz(waende, { x, y, z, w: w * s, h: 0.55 * Math.max(s, 0.6), rx, rz, R, hoehen }, belegt());
}
export const alleStufen = g => { for (const p of g) if (p) return p; return null; };

// Im Spiel: Kacheln häppchenweise vermessen und Schilder der Reihe nach setzen
export const SCHILDER = {
  X: null, w: new WeakMap(), fest: new Map(), warte: new Map(), lauf: new Map(), belegt: new Map(),
  init(X) { this.X = X; },   // tiles, MATS, W(), strasse(name, x, z), nummern(name, x, z)
  umrisse: new Map(),
  start(COLL) {   // Hausumrisse nach Feldern von 20 m
    for (const k in COLL) for (const p of COLL[k]) { if (p.length < 6) continue; let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; for (let i = 0; i < p.length; i += 2) { x0 = Math.min(x0, p[i]); x1 = Math.max(x1, p[i]); z0 = Math.min(z0, p[i + 1]); z1 = Math.max(z1, p[i + 1]); }
      for (let a = Math.floor((x0 - 2) / 20); a <= Math.floor((x1 + 2) / 20); a++) for (let b = Math.floor((z0 - 2) / 20); b <= Math.floor((z1 + 2) / 20); b++) { const s = zelle(a, b), L = this.umrisse.get(s); if (L) L.push(p); else this.umrisse.set(s, [p]); } }
  },
  nummer(name, nr, x, z) {
    return this.hole('N' + name + '|' + nr, x, z, (w, belegt) => { const X = this.X, S = (a, b) => X.strasse(name, a, b), q = S(x, z), rx = q ? q[0] - x : 0, rz = q ? q[1] - z : 0, l = Math.hypot(rx, rz) || 1;
      return nummerStufen(w, x, z, rx / l, rz / l, belegt, eigenesHaus(this.umrisse.get(zelle(Math.floor(x / 20), Math.floor(z / 20))) || [], { nr, andere: X.nummern(name, x, z) }, x, z, S)); });
  },
  laden(s) {   // Schriftzüge an den Wachen und am Gericht sind von Hand gesetzt
    return s[4] === 'police_stone' || s[4] === 'court' ? [s[0], s[6], s[1], s[2], s[5], 0.55] : this.hole('L' + s[3] + s[0] + '|' + s[1], s[0], s[1], (w, belegt) => ladenStufen(w, s, belegt)); },
  waende(x, z, r = 32) {   // vermessene Kacheln rund um den Punkt; null, solange eine fehlt
    const { tiles } = this.X, W = this.X.W(), L = []; let da = true;
    for (let i = Math.floor((x - r - W.x0) / W.tile); i <= Math.floor((x + r - W.x0) / W.tile); i++) for (let j = Math.floor((W.z0 - z - r) / W.tile); j <= Math.floor((W.z0 - z + r) / W.tile); j++) {
      const t = tiles.get(`t_${i}_${j}`); if (!t) continue; if (!t.obj) { da = false; continue; } let w = this.w.get(t.obj); if (!w) this.w.set(t.obj, w = new Waende(this.netze(t.obj))); L.push(w); if (!w.fertig) da = false;
    } return da && L.length ? L : (this.offen = L.find(w => !w.fertig) || this.offen, null);
  },
  netze(o) { const L = []; o.traverse(m => { if (!m.isMesh || m.isInstancedMesh || !m.geometry.index || m.userData.teil) return; const k = this.X.MATS.indexOf(m.material); if (k === 2 || k === 3 || k === 4 || k === 8) return; L.push({ pos: m.geometry.attributes.position.array, idx: m.geometry.index.array, art: k < 0 ? 2 : k ? 1 : 0 }); }); return L; },
  // fertiger Platz, null = keine passende Wand, undefined = kommt noch
  hole(key, x, z, suche) { if (this.fest.has(key)) return this.fest.get(key); if (!this.warte.has(key)) this.warte.set(key, [x, z, suche]); },
  nachbarn(x, z) { const L = [], a = Math.floor(x / 16), b = Math.floor(z / 16); for (let i = a - 1; i <= a + 1; i++) for (let j = b - 1; j <= b + 1; j++) L.push(...this.belegt.get(zelle(i, j)) || []); return L; },
  schritt(ms = 2) {   // jedes Bild höchstens ein paar Millisekunden; true, wenn neue Schilder hängen
    if (!this.warte.size) return false; const bis = performance.now() + ms; let neu = false;
    const W = this.X.ort(); for (const [key, [x, z]] of this.warte) if (Math.abs(x - W[0]) + Math.abs(z - W[1]) > 400) { this.warte.delete(key); this.lauf.delete(key); }
    for (const [key, [x, z, suche]] of this.warte) {
      const w = this.waende(x, z); if (!w) { if (this.offen && this.offen.weiter(bis)) this.offen = null; if (performance.now() > bis) break; continue; }
      let g = this.lauf.get(key); if (!g) this.lauf.set(key, g = suche(w, () => this.nachbarn(x, z)));
      const { value: p = null, done } = g.next(); if (!p && !done) { if (performance.now() > bis) break; continue; }
      this.warte.delete(key); this.lauf.delete(key); this.fest.set(key, p); neu = true;
      if (p) { const k = zelle(Math.floor(p[0] / 16), Math.floor(p[2] / 16)), L = this.belegt.get(k); if (L) L.push(p.slice(0, 3).concat(p[4], p[5])); else this.belegt.set(k, [p.slice(0, 3).concat(p[4], p[5])]); }
      if (performance.now() > bis) break;
    } return neu;
  },
};
export { Waende, schnitte, frei };
