// Gebäude, die im amtlichen Gebäudemodell fehlen (Abgleich OSM-Umrisse, gezeichnete Dächer und Luftbild 2026 der Stadt Münster, 29.12.).
// Umrisse, Traufhöhen und Dächer stehen in ms/luecken.json (erzeugt von patches/luecken/daten.py); Höhen und Fassaden sind geschätzt.
// Koordinaten in Metern (x Ost, z Süd). Je Gebäude: u Ringe (erster außen), h Traufe, b Fassade, f Flachdach, w/d Farben, t Dach-, g Giebeldreiecke, e Höhe des Ladengeschosses.
// Einträge mit i ab 200 (patches/luecken/bauzustand.py) überbauen Häuser, die das Modell im Bauzustand oder nur als schmale Scheibe zeigt.
import * as THREE from 'three';
const LADEN = [5, 4], ART = { l: [1, 3.2, 3], b: [12, 6, 3.6], h: [11, 24, 0], g: [0, 1, 1] }, ATTIKA = 0.35;   // Material, Breite und Höhe einer Bildkachel (0 = Traufhöhe)
const innen = (P, x, z) => { let c = false; for (let i = 0, j = P.length - 2; i < P.length; j = i, i += 2) { const a = P[i], b = P[i + 1], d = P[j], e = P[j + 1]; if ((b > z) !== (e > z) && x < (d - a) * (z - b) / (e - b) + a) c = !c; } return c; };
const _c = new THREE.Color(); let D = {};
class Netz {
  constructor() { this.p = []; this.c = []; this.t = []; }
  punkt(x, y, z, u = 0, v = 0) { this.p.push(x, y, z); this.c.push(_c.r, _c.g, _c.b); this.t.push(u, v); }
  wand(a, b, c, d, y0, y1, f, u = 0, v = 0) { _c.set(f); for (const [s, t] of [[0, 0], [1, 0], [1, 1], [0, 0], [1, 1], [0, 1]]) this.punkt(s ? c : a, t ? y1 : y0, s ? d : b, s * u, t * v); }
  dreiecke(T, f) { _c.set(f); for (let i = 0; i < T.length; i += 3) this.punkt(T[i], T[i + 1], T[i + 2]); }
  mesh(mat) { const g = new THREE.BufferGeometry(); for (const [n, a, k] of [['position', this.p, 3], ['color', this.c, 3], ['uv', this.t, 2]]) g.setAttribute(n, new THREE.Float32BufferAttribute(a, k)); g.computeVertexNormals(); g.computeBoundingSphere();
    const m = new THREE.Mesh(g, mat); m.matrixAutoUpdate = false; m.castShadow = m.receiveShadow = true; m.userData.luecke = true; return m; }
}
export const LUECKEN = {
  // vor addEdges: Umrisse laden und als Hindernisse eintragen; ohne die Datei läuft das Spiel wie bisher
  async start(COLL, url) {
    try { const r = await fetch(url); if (!r.ok) throw new Error(r.status); D = await r.json(); } catch (e) { console.warn('luecken.json', e); D = {}; }
    for (const k in D) for (const q of D[k]) (COLL[k] || (COLL[k] = [])).push(...q.u);
  },
  bau(grp, key, MATS) {
    if (!D[key]) return; const M = new Map(), netz = m => M.get(m) || (M.set(m, new Netz()), M.get(m));
    for (const q of D[key]) { const [mat, br, ho] = ART[q.b];
      for (const r of q.u) for (let i = 0; i < r.length; i += 2) { const j = (i + 2) % r.length, a = r[i], b = r[i + 1], c = r[j], d = r[j + 1], l = Math.hypot(c - a, d - b), m = l < br * 0.55 ? 0 : mat;
        const e = q.e || 0;
        if (e) { const lb = l < LADEN[1] * 0.55; netz(lb ? 0 : LADEN[0]).wand(a, b, c, d, 0, e, q.w, Math.max(1, Math.round(l / LADEN[1])), 1); }
        netz(m).wand(a, b, c, d, e, q.h, q.w, Math.max(1, Math.round(l / br)), ho ? Math.max(1, Math.round((q.h - e) / ho)) : 1);
        if (q.f) netz(0).wand(a, b, c, d, q.h, q.h + ATTIKA, '#8b8c8a'); }
      netz(0).dreiecke(q.t, q.d); if (q.g.length) netz(0).dreiecke(q.g, q.w); }
    for (const [m, n] of M) grp.add(n.mesh(MATS[m]));
  },
  // Bäume [x, z, Krone, Höhe, Art …], deren Stamm in einem dieser Gebäude stünde, weglassen
  baeume(key, t) {
    if (!D[key]) return t; const aus = []; for (let i = 0; i < t.length; i += 5) if (!D[key].some(q => innen(q.u[0], t[i], t[i + 1]))) aus.push(...t.slice(i, i + 5)); return aus;
  },
};
