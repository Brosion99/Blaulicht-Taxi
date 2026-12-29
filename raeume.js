// Räume im Wachraum (Nutzer 29.12.2026): Glaswände teilen den großen Raum in eine offene Halle und vier Räume. Jeder Raum ist zur Halle hin ganz verglast und hat einen offenen Durchgang, damit man alles auf einen Blick sieht.
//   Besprechung (Stadtkarte, Dienstgruppen) | Aufenthalt mit Teeküche und Errungenschaften | Asservate
//   Schreibraum (PCs, Lern-PC)              | Halle                                        | Training
//   ------------------ Eingangsbereich mit Autohändler, Fahndungen, Ausgang, Türen zu Umkleide und Schießanlage ------------------
import * as THREE from 'three';
const PI = Math.PI, D = 0.06, U = 1, G = 2.45;   // halbe Wandstärke, Brüstung, Oberkante Glas
export const WX = -5.15, OX = 4.4, NW = -2.6, NO = -1.8, SZ = 3.9, QZ = NO;   // Westwand der Halle, Ostwand der Halle, Trennwände Nord/Süd je Seite, Kante zum Eingangsbereich, Querwand der Halle
const FARBE = { b: '#24508f', a: '#2f6a4a', s: '#8a5a1e', t: '#a33b32', p: '#2b6f86' };
export const RAEUME = {
  zone(x, z) { return z > SZ ? 0 : x < WX ? (z < NW ? 3 : 4) : x > OX ? (z < NO ? 5 : 6) : z < QZ ? 7 : 0; },   // 0 = Halle und Eingangsbereich; Umkleide und Schießanlage zählt UMKLEIDE.zone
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
    zug('z', WX, -7, NW - D, [[-6.0, -4.3]], FARBE.b); zug('z', WX, NW - D, SZ + D, [[0, 1.7]], FARBE.p); zug('x', NW, -10, WX - D - 0.012, [], FARBE.b); zug('x', SZ, -10, WX - D - 0.012, [], FARBE.p);
    zug('z', OX, -7, NO - D, [[-4.7, -3.0]], FARBE.s); zug('z', OX, NO - D, SZ + D, [[0, 1.7]], FARBE.t); zug('x', NO, OX + D + 0.012, 10, [], FARBE.s); zug('x', SZ, OX + D + 0.012, 10, [], FARBE.t);
    zug('x', QZ, WX + D + 0.012, OX - D - 0.012, [[-0.8, 1.2]], FARBE.a);
    const n = glas.map(g => g.toNonIndexed()), m = new THREE.Mesh(merge(n.map(g => colored(g, '#9fc6e6'))), new THREE.MeshBasicMaterial({ color: '#9fc6e6', transparent: true, opacity: 0.11, side: THREE.DoubleSide, depthWrite: false })); S.add(m);
    // Schilder über den Durchgängen, von der Halle aus zu lesen
    for (const [t, x, z, f] of [['Besprechung', WX, -5.15, 'b'], ['Schreibraum', WX, 0.85, 'p'], ['Asservate', OX, -3.85, 's'], ['Training', OX, 0.85, 't']]) { const s = x < 0 ? 1 : -1; bild(schild(t, FARBE[f], '#fff'), 1.7, 0.42, x + s * (D + 0.012), 2.93, z, s * PI / 2); } bild(schild('Aufenthalt', FARBE.a, '#fff'), 1.7, 0.42, 0.2, 2.93, QZ + D + 0.012, 0);
    // Böden
    const boden = (x0, x1, z0, z1, map) => { const p = new THREE.Mesh(new THREE.PlaneGeometry(x1 - x0, z1 - z0), new THREE.MeshLambertMaterial({ map: map(x1 - x0, z1 - z0) })); p.rotation.x = -PI / 2; p.position.set((x0 + x1) / 2, 0.008, (z0 + z1) / 2); p.receiveShadow = true; S.add(p); };
    const w0 = WX - D, o0 = OX + D; boden(-10, w0, -7, NW - D, stoff('#5d7088', '#53657c')); boden(-10, w0, NW + D, SZ - D, stoff('#7d8a8f', '#738085')); boden(WX + D, OX - D, -7, QZ - D, dielen); boden(o0, 10, -7, NO - D, stoff('#8f9498', '#878c90')); boden(o0, 10, NO + D, SZ - D, stoff('#4a4f57', '#5b6470'));
    // Besprechung: Tisch mit Unterlagen, vier Stühle
    B(1.8, 0.05, 0.8, -7.1, 0.7, -3.65, '#dcc9a3'); for (const x of [-7.8, -6.4]) B(0.06, 0.7, 0.6, x, 0, -3.65, '#8e959c'); fest.push([-8, -6.2, -4.05, -3.25, 0, 0.75]);
    for (const [x, z, h] of [[-7.55, -4.4, PI], [-6.65, -4.4, PI], [-5.85, -3.65, PI / 2]]) { stuhl(x, z, h); fest.push([x - 0.24, x + 0.24, z - 0.24, z + 0.24, 0, 1]); }
    for (const [x, z, r] of [[-7.5, -3.85, 0.1], [-6.7, -3.8, -0.15], [-6.55, -3.5, 1.4]]) B(0.21, 0.012, 0.29, x, 0.75, z, '#fbfaf4', { ry: r }); B(0.3, 0.03, 0.22, -7.1, 0.75, -3.5, '#24508f', { ry: 0.2 }); Z(0.042, 0.036, 0.1, -7.25, 0.75, -3.9, '#f4f4f0'); Z(0.042, 0.036, 0.1, -6.35, 0.75, -3.75, '#1f4fa0');
    bild(schild('Dienstgruppen', FARBE.b, '#fff'), 1.5, 0.37, -9.985, 2.93, -4.8, PI / 2);
    // Aufenthalt: Teeküche links neben den Errungenschaften, Kühlschrank und Getränkeautomat rechts, Sofa mit Teppich an der Glaswand
    const k = -7, kx = -3.98; B(1.9, 0.88, 0.6, kx, 0, k + 0.31, '#e8e6df', { hart: 1 }); B(1.95, 0.05, 0.64, kx, 0.88, k + 0.33, '#5f646a'); B(0.34, 0.4, 0.36, kx - 0.7, 0.93, k + 0.24, '#1d2025'); B(0.14, 0.1, 0.05, kx - 0.7, 1.0, k + 0.44, '#b9372f'); for (let i = 0; i < 4; i++) Z(0.042, 0.036, 0.09, kx - 0.4 + i * 0.13, 0.93, k + 0.42, ['#fff', '#1f4fa0', '#ffd23f', '#dfe4ea'][i]);
    B(1.9, 0.6, 0.32, kx, 1.62, k + 0.17, '#e8e6df'); for (const x of [-0.48, 0, 0.48]) B(0.012, 0.56, 0.006, kx + x, 1.64, k + 0.331, '#a9a79f'); B(0.42, 0.012, 0.3, kx + 0.45, 0.926, k + 0.31, '#b9c0c6'); B(0.03, 0.22, 0.03, kx + 0.45, 0.93, k + 0.1, '#9aa0a6'); B(0.03, 0.03, 0.16, kx + 0.45, 1.13, k + 0.17, '#9aa0a6');
    B(0.62, 1.72, 0.6, 3.76, 0, k + 0.32, '#f0f1f0', { hart: 1 }); B(0.6, 0.012, 0.006, 3.76, 1.12, k + 0.623, '#9a9e9f'); for (const y of [0.75, 1.2]) B(0.025, 0.26, 0.03, 3.53, y, k + 0.635, '#8b9198');
    { const A = (w, h, d, u, y, v, c, o) => B(d, h, w, OX - D - v, y, -5.5 + u, c, o); A(0.6, 1.85, 0.6, 0, 0, 0.32, '#b3261e', { hart: 1 }); A(0.4, 1.05, 0.01, -0.08, 0.62, 0.625, '#141a22'); for (let r = 0; r < 4; r++) { A(0.38, 0.015, 0.012, -0.08, 0.68 + r * 0.25, 0.632, '#8b9198'); for (let i = 0; i < 4; i++) A(0.055, 0.14, 0.012, -0.215 + i * 0.09, 0.7 + r * 0.25, 0.633, ['#ffd23f', '#3d78ff', '#43b56a', '#f1f2f0', '#f0762b'][(i * 2 + r * 3) % 5]); } A(0.09, 0.3, 0.01, 0.21, 1.05, 0.625, '#d5dade'); A(0.36, 0.14, 0.01, -0.08, 0.3, 0.625, '#2a2f36'); }
    { const x = 2.85, z = QZ - D - 0.45; B(2.0, 0.42, 0.85, x, 0, z, '#33475f', { hart: 1 }); B(2.0, 0.45, 0.24, x, 0.42, z + 0.31, '#2b3d53'); for (const q of [-1.1, 1.1]) B(0.2, 0.6, 0.89, x + q, 0, z, '#2b3d53', { hart: 1 }); B(2.1, 0.006, 1.2, x, 0.008, z - 1.15, '#8c3f35'); B(1.9, 0.008, 1.0, x, 0.009, z - 1.15, '#b5705a'); }
    // Schreibraum: dritter Schreibtisch unter dem Fenster, Aktenregal, Sideboard mit Drucker
    B(0.8, 0.05, 1.7, -9.5, 0.7, 0.7, '#dcc9a3'); for (const q of [-0.8, 0.8]) B(0.7, 0.7, 0.05, -9.5, 0, 0.7 + q, '#8e959c'); fest.push([-9.95, -9.1, -0.15, 1.55, 0, 0.75]); B(0.04, 0.36, 0.55, -9.72, 0.87, 0.7, '#15181d'); B(0.05, 0.14, 0.06, -9.74, 0.75, 0.7, '#22262c'); B(0.18, 0.02, 0.24, -9.74, 0.75, 0.7, '#22262c'); B(0.006, 0.31, 0.5, -9.697, 0.895, 0.7, '#24508f'); B(0.16, 0.02, 0.46, -9.34, 0.75, 0.7, '#2a2f36'); B(0.11, 0.03, 0.07, -9.34, 0.75, 0.36, '#2a2f36'); B(0.3, 0.06, 0.22, -9.45, 0.75, 1.25, '#e9e4d6'); stuhl(-8.85, 0.7, PI / 2); fest.push([-9.09, -8.61, 0.46, 0.94, 0, 1]);
    for (let i = 0; i < 5; i++) B(0.36, 0.03, 1.5, -9.81, 0.06 + i * 0.44, 2.95, '#b4966a'); for (const z of [2.185, 3.715]) B(0.38, 1.9, 0.03, -9.81, 0, z, '#a3855a'); B(0.02, 1.9, 1.5, -9.985, 0, 2.95, '#a3855a'); fest.push([-10, -9.6, 2.17, 3.73, 0, 1.9]); for (let r = 0; r < 4; r++) for (let i = 0; i < 15; i++) if ((r * 7 + i * 5) % 11 !== 4) B(0.28, 0.31, 0.078, -9.8, 0.09 + r * 0.44, 2.27 + i * 0.097, ['#1f4fa0', '#1f4fa0', '#b3261e', '#2f6a4a', '#33383f', '#c79a3a'][(i >> 1) + r * 2 - 6 * Math.floor(((i >> 1) + r * 2) / 6)]);
    B(1.6, 0.8, 0.42, -7.6, 0, SZ - D - 0.24, '#e8e6df', { hart: 1 }); for (const x of [-0.27, 0.27]) B(0.01, 0.72, 0.006, -7.6 + x, 0.04, SZ - D - 0.453, '#a9a79f'); B(0.5, 0.3, 0.38, -7.95, 0.8, SZ - D - 0.24, '#cfd4d8'); B(0.4, 0.02, 0.2, -7.95, 0.9, SZ - D - 0.5, '#fbfaf4'); B(0.5, 0.05, 0.38, -7.95, 1.1, SZ - D - 0.24, '#33383f'); for (let i = 0; i < 3; i++) B(0.22, 0.05, 0.3, -7.1, 0.8 + i * 0.05, SZ - D - 0.23, ['#fbfaf4', '#ffd23f', '#a9c6e8'][i]);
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
    for (const [x, z] of [[-4.65, 3.4], [3.95, 3.4], [-4.7, -2.25]]) { Z(0.2, 0.15, 0.4, x, 0, z, '#8a5a3c'); fest.push([x - 0.22, x + 0.22, z - 0.22, z + 0.22, 0, 1.2]); for (let i = 0; i < 9; i++) B(0.09, 0.85, 0.02, x + Math.sin(i * 2.4) * 0.16, 0.38, z + Math.cos(i * 2.4) * 0.16, i % 2 ? '#3f7d43' : '#4f9350', { ry: i * 2.4, rx: 0.32 }); }
    B(1.7, 0.06, 0.42, 2.9, 0.42, QZ + 0.32, '#24508f'); for (const x of [2.2, 3.6]) B(0.05, 0.42, 0.36, x, 0, QZ + 0.32, '#777d84'); fest.push([2.05, 3.75, QZ, QZ + 0.53, 0, 0.5]);   // Wartebank
    { const c = document.createElement('canvas'); c.width = 1536; c.height = 1084; logo(c.getContext('2d'), c.width, c.height); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; const r = new THREE.Mesh(new THREE.PlaneGeometry(3.3, 3.3 * 1084 / 1536), new THREE.MeshLambertMaterial({ map: t, transparent: true, depthWrite: false })); r.name = 'logo'; r.rotation.x = -PI / 2; r.position.set(0.6, 0.01, 1.2); r.receiveShadow = true; S.add(r); }   // Logo auf dem Boden: Stern und blauer Kreis (Nutzer 29.12.)
    for (const [x, z0, z1, f] of [[WX + 0.35, -6.0, -4.3, 'b'], [WX + 0.35, 0, 1.7, 'p'], [OX - 0.35, -4.7, -3.0, 's'], [OX - 0.35, 0, 1.7, 't']]) B(0.16, z0 < QZ ? 0.016 : 0.008, z1 - z0, x, 0, (z0 + z1) / 2, FARBE[f]); B(2, 0.008, 0.16, 0.2, 0, QZ + 0.35, FARBE.a);
  }
};
// Logo der Polizei Münster ohne Schrift, nach der kleinen Vorlage als Linien nachgezeichnet, damit es am Boden scharf bleibt. Maße in Einheiten der Vorlage (1476 x 1042).
export function logo(g, w, h) {
  g.clearRect(0, 0, w, h); g.fillStyle = 'rgba(205,205,200,0.008)'; g.fillRect(0, 0, w, h); g.save(); g.scale(w / 1476, h / 1042); g.translate(-2, -79); g.lineCap = g.lineJoin = 'round';
  const F = (d, c) => { g.fillStyle = c; g.fill(new Path2D(d)); }, ROT = '#dc2a1b', GRUEN = '#00a658';
  g.fillStyle = '#006bad'; g.beginPath(); g.arc(1060, 600, 402, 0, 7); g.fill();
  g.save(); g.clip(); g.fillStyle = '#fff'; [[592, 855], [527, 793], [462, 855], [462, 793], [462, 855], [527, 793], [592, 855]].forEach(([a, b], i) => g.fillRect(1147 + i * 38.7, a, 24, b - a)); g.restore();
  // Stern: zwölf lange Strahlen, dazwischen je zwei mittlere und ein kurzer; die langen liegen oben
  g.lineWidth = 9; g.strokeStyle = '#23282d'; g.fillStyle = '#fff';
  for (const [ab, r, b] of [[2, 366, 19], [1, 420, 21], [3, 420, 21], [0, 508, 33]]) for (let i = 0; i < 12; i++) { g.save(); g.translate(527, 600); g.rotate((i * 4 + ab) * Math.PI / 24); g.beginPath(); g.moveTo(-b * 0.55, -150); g.lineTo(-b, -r + b * 2.1); g.quadraticCurveTo(-b * 0.8, -r + b * 0.8, 0, -r); g.quadraticCurveTo(b * 0.8, -r + b * 0.8, b, -r + b * 2.1); g.lineTo(b * 0.55, -150); g.closePath(); g.fill(); g.stroke(); g.restore(); }
  // Landeswappen: Rhein, Westfalenross, Lippische Rose
  const schild = 'M334 424H722V640C722 760 640 838 528 838S334 760 334 640Z'; F(schild, '#fff'); g.stroke(new Path2D(schild));
  F('M350 438H495C480 462 474 484 465 506C452 542 420 556 393 582C370 604 362 632 356 662C351 645 350 640 350 625Z', GRUEN); F('M523 515V676C520 725 485 768 437 797C412 780 392 760 375 735C398 710 402 690 412 664C424 632 446 622 466 604C495 578 505 548 523 515Z', GRUEN);
  F('M533 438H712V632C708 705 676 760 625 797C570 765 536 725 533 664Z', ROT);
  g.fillStyle = ROT; for (let i = 0; i < 5; i++) { const a = i * Math.PI * 0.4 - Math.PI / 2; g.beginPath(); g.arc(529 + Math.cos(a) * 21, 781 + Math.sin(a) * 21, 17, 0, 7); g.fill(); } g.fillStyle = GRUEN; for (let i = 0; i < 5; i++) { const a = i * Math.PI * 0.4 - Math.PI * 0.3; g.beginPath(); g.arc(529 + Math.cos(a) * 36, 781 + Math.sin(a) * 36, 5, 0, 7); g.fill(); } g.fillStyle = '#fff'; g.beginPath(); g.arc(529, 781, 15, 0, 7); g.fill(); g.fillStyle = GRUEN; g.beginPath(); g.arc(529, 781, 10, 0, 7); g.fill();
  g.translate(504, 392); g.scale(0.2333, 0.2333); g.fillStyle = g.strokeStyle = '#fff';
  const weich = (p, zu) => { const n = p.length, m = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; g.beginPath(); if (zu) { g.moveTo(...m(p[n - 1], p[0])); for (let i = 0; i < n; i++) g.quadraticCurveTo(...p[i], ...m(p[i], p[(i + 1) % n])); g.closePath(); } else { g.moveTo(...p[0]); for (let i = 1; i < n - 1; i++) g.quadraticCurveTo(...p[i], ...(i < n - 2 ? m(p[i], p[i + 1]) : p[n - 1])); } };
  weich([[285, 440], [400, 360], [500, 295], [570, 250], [580, 300], [680, 320], [730, 380], [715, 430], [775, 505], [690, 560], [690, 600], [600, 670], [585, 750], [640, 840], [730, 900], [800, 1000], [770, 1090], [725, 1150], [735, 1270], [630, 1200], [595, 1090], [590, 1000], [480, 920], [370, 870], [510, 830], [500, 790], [300, 770], [410, 630], [500, 540], [600, 430], [500, 445], [400, 500], [330, 480]], true); g.fill();
  for (const [b, p] of [[46, [[410, 670], [330, 600], [255, 540], [215, 600], [203, 705]]], [44, [[390, 740], [260, 770], [255, 880], [335, 955]]], [66, [[570, 940], [455, 1040], [525, 1100], [505, 1215]]], [42, [[505, 1225], [420, 1250], [325, 1292]]], [46, [[700, 1190], [770, 1290], [680, 1320], [715, 1450], [620, 1478]]], [74, [[765, 830], [745, 740], [815, 660]]], [44, [[765, 830], [790, 880], [828, 935]]], [30, [[715, 905], [745, 880], [765, 830]]]]) { weich(p); g.lineWidth = b; g.stroke(); }
  g.restore();
}
function textur(f, u, v) { const c = document.createElement('canvas'); c.width = c.height = 256; f(c.getContext('2d')); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4; t.repeat.set(u, v); return t; }
const stoff = (a, b) => (w, d) => textur(g => { g.fillStyle = a; g.fillRect(0, 0, 256, 256); g.fillStyle = b; for (let i = 0; i < 1400; i++) g.fillRect((i * 97.3) % 256, (i * 57.7 + i * i * 0.13) % 256, 3, 3); }, w / 2, d / 2);
const dielen = (w, d) => textur(g => { ['#b08d63', '#a98459', '#b79569', '#a37f55'].forEach((q, i) => { g.fillStyle = q; g.fillRect(i * 64, 0, 64, 256); g.fillStyle = 'rgba(70,45,20,.4)'; g.fillRect(i * 64, 0, 2, 256); g.fillRect(i * 64, (i * 97) % 256, 64, 2); }); }, w / 0.8, d / 1.4);
