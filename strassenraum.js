// Straßenraum nach Straßenfotos (Nutzer 30.12.: „Bitte verfeiere details und straßenverlauf“): Peitschenlaternen an größeren Straßen,
// Ampelmasten mit Ausleger über der Fahrbahn und Leitpfosten an Landstraßen. Lagen aus ms/raum.json (patches/strassenraum/raum.py);
// fehlt die Datei, bleiben die einfachen Laternen und Ampeln. Grünstreifen und Markierungen liegen in den Kacheln.
import * as THREE from 'three';
const HOCH = 2.5;   // so viel höher als am Mast hängt das Signal am Ausleger (Unterkante gut 5 m über der Fahrbahn)
const key = (x, z) => Math.round(x * 10) + '|' + Math.round(z * 10);
export const RAUM = {
  D: null, arm: new Map(),
  async laden(DATA) { try { const r = await fetch(DATA + 'raum.json'); if (r.ok) this.D = await r.json(); } catch (e) { this.D = null; } if (this.D) for (const [x, z, l] of this.D.a) this.arm.set(key(x, z), l); },
  // Lampen aus world.json ohne die, die zu Peitschenlaternen werden
  lampen(L) { if (!this.D) return L; const S = new Set(this.D.um.map(([x, z]) => key(x, z))), hoehe = this.hoehe = new Map(); return L.filter(p => { const k = key(p[1], p[2]); if (!S.has(k)) return true; hoehe.set(k, p.y || 0); return false; }); },
  // zweites Signal am Ausleger: gleiche Kreuzung und Phase, nur versetzt
  ampeln(T) {
    const N = [...T];
    for (const p of T) { const l = this.arm.get(key(p[1], p[2])); if (!l || p.length < 6) continue; const q = [p[0], p[1] - Math.cos(p[3]) * l, p[2] + Math.sin(p[3]) * l, p[3], p[4], p[5]]; q.y = (p.y || 0) + HOCH; N.push(q); }
    return N;
  },
  bau(T, inst, { colored, merge, surf }) {
    if (!this.D) return; const mat = new THREE.MeshLambertMaterial({ vertexColors: true }), GRAU = '#868b90', D = this.D;
    const rohr = (a, b, r0, r1, n = 5, f = GRAU) => { const u = new THREE.Vector3(...a), w = new THREE.Vector3(...b), d = w.clone().sub(u), g = new THREE.CylinderGeometry(r1, r0, d.length(), n, 1, true); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize())); g.translate((u.x + w.x) / 2, (u.y + w.y) / 2, (u.z + w.z) / 2); return colored(g, f); };
    const kasten = (w, h, t, x, y, z, f) => { const g = new THREE.BoxGeometry(w, h, t); g.translate(x, y, z); return colored(g, f); };
    // Peitschenlaterne: 8 m Mast, kurzer Ausleger und flacher Leuchtenkopf zur Straße (+x)
    const lampe = merge([rohr([0, 0, 0], [0, 7.4, 0], 0.095, 0.055), rohr([0, 7.4, 0], [0.45, 8, 0], 0.055, 0.045), rohr([0.45, 8, 0], [1.3, 8.15, 0], 0.045, 0.04), kasten(0.75, 0.11, 0.26, 1.6, 8.17, 0, '#5b6065'), kasten(0.6, 0.04, 0.2, 1.62, 8.1, 0, '#efe9d2')]);
    const eben = l => l.filter(([x, z]) => Math.abs(surf(x, z)) < 0.3);   // nicht unter oder auf Brücken und Rampen
    const LM = [...D.um, ...eben(D.neu)].map(([x, z, h]) => { const p = ['L', x, z, h]; p.y = this.hoehe?.get(key(x, z)) || 0; return p; }); if (LM.length) inst(lampe, mat, LM);
    // Ampelausleger je Länge (ganze Meter) ein gemeinsames Netz
    const A = new Map(); for (const p of T) { const l = this.arm.get(key(p[1], p[2])); if (!l || p.length < 6) continue; let q = A.get(l); if (!q) A.set(l, q = []); q.push(p); }
    for (const [l, P] of A) inst(merge([rohr([0, 3.3, 0], [0, 5.3, 0], 0.085, 0.075), rohr([0, 5.3, 0], [-0.3, 5.9, 0], 0.075, 0.065), rohr([-0.3, 5.9, 0], [-1, 6.15, 0], 0.065, 0.06), rohr([-1, 6.15, 0], [-l - 0.15, 6.2, 0], 0.06, 0.045), rohr([-l, 6.2, 0], [-l, 5.9, 0], 0.035, 0.035, 4)]), mat, P);
    // Leitpfosten: weiß mit schrägem schwarzen Band und Rückstrahler
    const pf = kasten(0.12, 1, 0.09, 0, 0.5, 0, '#f2f2ee'), band = kasten(0.126, 0.2, 0.096, 0, 0.78, 0, '#17181a'); { const P = band.attributes.position; for (let i = 0; i < P.count; i++) P.setY(i, P.getY(i) + (P.getX(i) > 0 ? -0.03 : 0.03)); }
    const post = merge([pf, band, kasten(0.045, 0.14, 0.1, 0, 0.78, 0, '#f0a030')]);
    if (D.p.length) inst(post, mat, eben(D.p).map(([x, z, h]) => { const p = ['P', x, z, h]; p.y = surf(x, z); return p; }));
  },
};
