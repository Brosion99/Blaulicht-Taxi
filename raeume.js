// Räume im Wachraum (Nutzer 29.12.2026): Glaswände teilen den großen Raum in eine offene Halle und vier Räume. Jeder Raum ist zur Halle hin ganz verglast und hat einen offenen Durchgang, damit man alles auf einen Blick sieht.
//   Besprechung (Stadtkarte, Dienstgruppen) | Halle mit Schreibtischen, | Asservate
//   Aufenthalt (Teeküche, Sofa, Laptop)     | Errungenschaften          | Training
//   ------------------ Eingangsbereich mit Fahndungen, Tresen, Spinden, Türen zu Umkleide und Schießanlage ------------------
import * as THREE from 'three';
const PI = Math.PI, D = 0.06, U = 1, G = 2.45;   // halbe Wandstärke, Brüstung, Oberkante Glas
export const WX = -5.15, OX = 4.4, NW = -2.6, NO = -1.8, SZ = 3.9;   // Westwand der Halle, Ostwand der Halle, Trennwände Nord/Süd je Seite, Kante zum Eingangsbereich
const FARBE = { b: '#24508f', a: '#2f6a4a', s: '#8a5a1e', t: '#a33b32' };
export const RAEUME = {
  zone(x, z) { return z > SZ ? 0 : x < WX ? (z < NW ? 3 : 4) : x > OX ? (z < NO ? 5 : 6) : 0; },   // 0 = Halle und Eingangsbereich; Umkleide und Schießanlage zählt UMKLEIDE.zone
  bauen(W, B, { Z, bild, schild, stuhl, colored, merge }) {
    const S = W.raum, glas = [], fest = W.fest;
    // Trennwand entlang x (quer = z fest) oder z (quer = x fest); tueren: [von, bis]; f0/f1: Farbe der Kante auf der Seite − / +
    const zug = (laengs, quer, von, bis, tueren, f) => {
      const Q = (a, b, y0, y1, col, d = D) => { const l = b - a, m = (a + b) / 2; laengs === 'x' ? B(l, y1 - y0, d * 2, m, y0, quer, col) : B(d * 2, y1 - y0, l, quer, y0, m, col); }, F = (a, b, y0, y1) => fest.push(laengs === 'x' ? [a, b, quer - D, quer + D, y0, y1] : [quer - D, quer + D, a, b, y0, y1]);
      Q(von, bis, G + 0.12, 3.3, '#e9e7e0'); Q(von, bis, G, G + 0.12, f, D + 0.012); F(von, bis, G, 3.3); let a = von;
      for (const [t0, t1] of [...tueren, [bis, bis]]) {
        if (t0 - a > 0.05) {
          Q(a, t0, 0, 0.94, '#aebccb'); Q(a, t0, 0.94, U, f, D + 0.012); F(a, t0, 0, G); const n = Math.max(1, Math.round((t0 - a) / 1.5)); for (let i = 0; i <= n; i++) { const p = Math.min(t0 - 0.025, Math.max(a + 0.025, a + (t0 - a) * i / n)); Q(p - 0.025, p + 0.025, U, G, '#4a5560', D - 0.015); }
          const g = new THREE.PlaneGeometry(t0 - a, G - U); if (laengs === 'z') g.rotateY(PI / 2); g.translate(laengs === 'x' ? (a + t0) / 2 : quer, (U + G) / 2, laengs === 'x' ? quer : (a + t0) / 2); glas.push(g);
        }
        if (t1 > t0) for (const p of [t0, t1]) Q(p - 0.035, p + 0.035, 0, G, '#4a5560', D + 0.02);
        a = t1;
      }
    };
    zug('z', WX, -7, NW - D, [[-6.0, -4.3]], FARBE.b); zug('z', WX, NW - D, SZ + D, [[0, 1.7]], FARBE.a); zug('x', NW, -10, WX - D - 0.012, [], FARBE.b); zug('x', SZ, -10, WX - D - 0.012, [], FARBE.a);
    zug('z', OX, -7, NO - D, [[-4.7, -3.0]], FARBE.s); zug('z', OX, NO - D, SZ + D, [[0, 1.7]], FARBE.t); zug('x', NO, OX + D + 0.012, 10, [], FARBE.s); zug('x', SZ, OX + D + 0.012, 10, [], FARBE.t);
    const n = glas.map(g => g.toNonIndexed()), m = new THREE.Mesh(merge(n.map(g => colored(g, '#9fc6e6'))), new THREE.MeshBasicMaterial({ color: '#9fc6e6', transparent: true, opacity: 0.11, side: THREE.DoubleSide, depthWrite: false })); S.add(m);
    // Schilder über den Durchgängen, von der Halle aus zu lesen
    for (const [t, x, z, f] of [['Besprechung', WX, -5.15, 'b'], ['Aufenthalt', WX, 0.85, 'a'], ['Asservate', OX, -3.85, 's'], ['Training', OX, 0.85, 't']]) { const s = x < 0 ? 1 : -1; bild(schild(t, FARBE[f], '#fff'), 1.7, 0.42, x + s * (D + 0.012), 2.93, z, s * PI / 2); }
    // Böden
    const boden = (x0, x1, z0, z1, map) => { const p = new THREE.Mesh(new THREE.PlaneGeometry(x1 - x0, z1 - z0), new THREE.MeshLambertMaterial({ map: map(x1 - x0, z1 - z0) })); p.rotation.x = -PI / 2; p.position.set((x0 + x1) / 2, 0.008, (z0 + z1) / 2); p.receiveShadow = true; S.add(p); };
    const w0 = WX - D, o0 = OX + D; boden(-10, w0, -7, NW - D, stoff('#5d7088', '#53657c')); boden(-10, w0, NW + D, SZ - D, dielen); boden(o0, 10, -7, NO - D, stoff('#8f9498', '#878c90')); boden(o0, 10, NO + D, SZ - D, stoff('#4a4f57', '#5b6470'));
    // Besprechung: Tisch mit Unterlagen, vier Stühle
    B(1.8, 0.05, 0.8, -7.1, 0.7, -3.65, '#dcc9a3'); for (const x of [-7.8, -6.4]) B(0.06, 0.7, 0.6, x, 0, -3.65, '#8e959c'); fest.push([-8, -6.2, -4.05, -3.25, 0, 0.75]);
    for (const [x, z, h] of [[-7.55, -4.4, PI], [-6.65, -4.4, PI], [-5.85, -3.65, PI / 2]]) { stuhl(x, z, h); fest.push([x - 0.24, x + 0.24, z - 0.24, z + 0.24, 0, 1]); }
    for (const [x, z, r] of [[-7.5, -3.85, 0.1], [-6.7, -3.8, -0.15], [-6.55, -3.5, 1.4]]) B(0.21, 0.012, 0.29, x, 0.75, z, '#fbfaf4', { ry: r }); B(0.3, 0.03, 0.22, -7.1, 0.75, -3.5, '#24508f', { ry: 0.2 }); Z(0.042, 0.036, 0.1, -7.25, 0.75, -3.9, '#f4f4f0'); Z(0.042, 0.036, 0.1, -6.35, 0.75, -3.75, '#1f4fa0');
    bild(schild('Dienstgruppen', FARBE.b, '#fff'), 1.5, 0.37, -9.985, 2.93, -4.8, PI / 2);
    // Aufenthalt: Hängeschränke, Spüle, Kühlschrank und Getränkeautomat neben der Teeküche, Teppich
    const k = NW + D; B(1.9, 0.6, 0.32, -7.5, 1.62, k + 0.17, '#e8e6df'); for (const x of [-7.98, -7.5, -7.02]) B(0.012, 0.56, 0.006, x, 1.64, k + 0.331, '#a9a79f'); B(0.42, 0.012, 0.3, -7.15, 0.926, k + 0.31, '#b9c0c6'); B(0.03, 0.22, 0.03, -7.15, 0.93, k + 0.1, '#9aa0a6'); B(0.03, 0.03, 0.16, -7.15, 1.13, k + 0.17, '#9aa0a6');
    B(0.62, 1.72, 0.6, -6.2, 0, k + 0.32, '#f0f1f0', { hart: 1 }); B(0.6, 0.012, 0.006, -6.2, 1.12, k + 0.623, '#9a9e9f'); for (const y of [0.75, 1.2]) B(0.025, 0.26, 0.03, -6.43, y, k + 0.635, '#8b9198');
    B(0.6, 1.85, 0.6, -5.54, 0, k + 0.32, '#b3261e', { hart: 1 }); B(0.4, 1.05, 0.01, -5.62, 0.62, k + 0.625, '#141a22'); for (let r = 0; r < 4; r++) { B(0.38, 0.015, 0.012, -5.62, 0.68 + r * 0.25, k + 0.632, '#8b9198'); for (let i = 0; i < 4; i++) B(0.055, 0.14, 0.012, -5.755 + i * 0.09, 0.7 + r * 0.25, k + 0.633, ['#ffd23f', '#3d78ff', '#43b56a', '#f1f2f0', '#f0762b'][(i * 2 + r * 3) % 5]); } B(0.09, 0.3, 0.01, -5.33, 1.05, k + 0.625, '#d5dade'); B(0.36, 0.14, 0.01, -5.62, 0.3, k + 0.625, '#2a2f36');
    B(1.5, 0.006, 2.1, -8.25, 0.008, 2.5, '#8c3f35'); B(1.3, 0.008, 1.9, -8.25, 0.008, 2.5, '#b5705a');
    // Asservate: Panzerschrank und Stahlschrank an der Ostwand, Kisten
    B(0.7, 1.15, 0.8, 9.64, 0, -5.9, '#3f4a57', { hart: 1 }); B(0.012, 1.02, 0.68, 9.285, 0.06, -5.9, '#526072'); { const g = new THREE.CylinderGeometry(0.09, 0.09, 0.03, 20); g.rotateZ(PI / 2); g.translate(9.265, 0.72, -5.95); W.teile.push(colored(g, '#c9ced3')); } B(0.03, 0.16, 0.03, 9.262, 0.4, -5.72, '#c9ced3');
    for (const z of [-4.5, -3.55]) { B(0.48, 1.95, 0.92, 9.75, 0, z, '#8b9fb6', { hart: 1 }); B(0.006, 1.85, 0.012, 9.507, 0.05, z, '#4d5a68'); for (const s of [-1, 1]) B(0.02, 0.14, 0.025, 9.502, 0.95, z + s * 0.07, '#33404d'); } B(0.006, 0.12, 0.3, 9.507, 1.5, -4.75, '#ffd23f'); B(0.006, 0.12, 0.3, 9.507, 1.5, -3.8, '#ffd23f');
    for (const [x, y, z, c, r] of [[5.0, 0, -2.3, '#b98d5a', 0.1], [5.55, 0, -2.25, '#a87f50', -0.08], [5.05, 0.36, -2.28, '#c79c69', -0.1]]) B(0.46, 0.36, 0.42, x, y, z, c, { ry: r }); fest.push([4.72, 5.83, -2.55, -1.99, 0, 0.72]);
    // Training: Hantelbank, Kurzhanteln, Sprossenwand
    const t = NO + D; B(1.7, 0.05, 0.34, 6.2, 0.62, t + 0.24, '#5a636d'); B(1.7, 0.05, 0.34, 6.2, 0.26, t + 0.24, '#5a636d'); for (const x of [5.37, 7.03]) B(0.05, 0.72, 0.36, x, 0, t + 0.24, '#33383f'); fest.push([5.34, 7.06, t, t + 0.44, 0, 0.8]);
    const hantel = (x, y, z, r, l) => { for (const [rr, ll, dz, c] of [[0.016, l - 0.01, 0, '#c9ced3'], [r, 0.07, -l / 2 + 0.035, '#15171b'], [r, 0.07, l / 2 - 0.035, '#15171b']]) { const g = new THREE.CylinderGeometry(rr, rr, ll, 12); g.rotateX(PI / 2); g.translate(x, y, z + dz); W.teile.push(colored(g, c)); } }; for (let i = 0; i < 7; i++) { hantel(5.55 + i * 0.215, 0.67 + 0.05 + i * 0.004, t + 0.24, 0.05 + i * 0.004, 0.26); if (i < 6) hantel(5.6 + i * 0.24, 0.31 + 0.078, t + 0.24, 0.078, 0.28); }
    B(0.3, 0.09, 1.2, 8.7, 0.42, 0.1, '#1b1b1d'); for (const z of [-0.35, 0.55]) { B(0.36, 0.05, 0.05, 8.7, 0, z, '#777d84'); B(0.06, 0.38, 0.05, 8.7, 0.04, z, '#777d84'); } for (const s of [-1, 1]) B(0.05, 0.95, 0.05, 8.7 + s * 0.42, 0, -0.55, '#777d84'); B(0.89, 0.04, 0.04, 8.7, 0.72, -0.55, '#777d84'); fest.push([8.26, 9.14, -0.6, 0.72, 0, 1]);
    { const g = new THREE.CylinderGeometry(0.014, 0.014, 1.5, 8); g.rotateZ(PI / 2); g.translate(8.7, 0.975, -0.55); W.teile.push(colored(g, '#c9ced3')); for (const s of [-1, 1]) for (const [r, d, c] of [[0.17, 0.56, '#15171b'], [0.13, 0.62, '#b3261e']]) { const q = new THREE.CylinderGeometry(r, r, 0.05, 18); q.rotateZ(PI / 2); q.translate(8.7 + s * d, 0.975, -0.55); W.teile.push(colored(q, c)); } }
    // Halle: Pflanzen an den Ecken, farbige Leitstreifen am Boden zu den vier Durchgängen
    for (const [x, z] of [[-4.65, 3.4], [3.95, 3.4], [3.95, -6.55]]) { Z(0.2, 0.15, 0.4, x, 0, z, '#8a5a3c'); fest.push([x - 0.22, x + 0.22, z - 0.22, z + 0.22, 0, 1.2]); for (let i = 0; i < 9; i++) B(0.09, 0.85, 0.02, x + Math.sin(i * 2.4) * 0.16, 0.38, z + Math.cos(i * 2.4) * 0.16, i % 2 ? '#3f7d43' : '#4f9350', { ry: i * 2.4, rx: 0.32 }); }
    B(0.42, 0.06, 1.7, 4.0, 0.42, -1.35, '#24508f'); for (const z of [-2.05, -0.65]) B(0.36, 0.42, 0.05, 4.0, 0, z, '#777d84'); fest.push([3.79, 4.21, -2.2, -0.5, 0, 0.5]);   // Wartebank
    { const e = textur(g => { g.clearRect(0, 0, 256, 256); const k = (r, c) => { g.fillStyle = c; g.beginPath(); g.arc(128, 128, r, 0, 7); g.fill(); }; k(127, '#1f4fa0'); k(119, '#e8ecf0'); k(115, '#24508f'); g.fillStyle = '#ffd23f'; g.font = '700 52px "Barlow Condensed", Arial, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('POLIZEI', 128, 112); g.fillStyle = '#fff'; g.font = '700 34px "Barlow Condensed", Arial, sans-serif'; g.fillText('MÜNSTER', 128, 156); }, 1, 1), r = new THREE.Mesh(new THREE.CircleGeometry(1.25, 48), new THREE.MeshLambertMaterial({ map: e })); r.rotation.x = -PI / 2; r.position.set(0.6, 0.01, 1.2); r.receiveShadow = true; S.add(r); }   // Emblem auf dem Boden
    for (const [x, z0, z1, f] of [[WX + 0.35, -6.0, -4.3, 'b'], [WX + 0.35, 0, 1.7, 'a'], [OX - 0.35, -4.7, -3.0, 's'], [OX - 0.35, 0, 1.7, 't']]) B(0.16, 0.008, z1 - z0, x, 0, (z0 + z1) / 2, FARBE[f]);
  }
};
function textur(f, u, v) { const c = document.createElement('canvas'); c.width = c.height = 256; f(c.getContext('2d')); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4; t.repeat.set(u, v); return t; }
const stoff = (a, b) => (w, d) => textur(g => { g.fillStyle = a; g.fillRect(0, 0, 256, 256); g.fillStyle = b; for (let i = 0; i < 1400; i++) g.fillRect((i * 97.3) % 256, (i * 57.7 + i * i * 0.13) % 256, 3, 3); }, w / 2, d / 2);
const dielen = (w, d) => textur(g => { ['#b08d63', '#a98459', '#b79569', '#a37f55'].forEach((q, i) => { g.fillStyle = q; g.fillRect(i * 64, 0, 64, 256); g.fillStyle = 'rgba(70,45,20,.4)'; g.fillRect(i * 64, 0, 2, 256); g.fillRect(i * 64, (i * 97) % 256, 64, 2); }); }, w / 0.8, d / 1.4);
