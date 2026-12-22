import * as THREE from 'three';

{
const $ = id => document.getElementById(id);
const DIFF = [[250, 1100], [800, 2500], [1800, 5500]];
let diff = 1;
try { const d = localStorage.getItem('sm_diff'); if (d !== null && DIFF[+d]) diff = +d; } catch (e) { }
for (const x of $('diff').children) x.setAttribute('aria-pressed', +x.dataset.d === diff);
$('diff').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  diff = +b.dataset.d; try { localStorage.setItem('sm_diff', diff); } catch (e) { }
  for (const x of $('diff').children) x.setAttribute('aria-pressed', x === b);
});

// ------------------------------------------------------------ Laden
const DATA = 'ms/';   // v9s: Kartendaten für ganz Münster in eigenem Ordner (tiles, trees, world/coll/dist.json)
async function fetchJSON(url, label, share, base) {
  const r = await fetch(url);
  const total = +r.headers.get('Content-Length') || 0;
  const rd = r.body.getReader(); const parts = []; let got = 0;
  for (;;) {
    const { done, value } = await rd.read(); if (done) break;
    parts.push(value); got += value.length;
    $('plog').textContent = `${label}: ${(got / 1e6).toFixed(1)} MB`;
    if (total) $('prog').firstChild.style.width = (base + share * got / total) * 100 + '%';
  }
  $('prog').firstChild.style.width = (base + share) * 100 + '%';
  return JSON.parse(new TextDecoder().decode(await new Blob(parts).arrayBuffer()));
}

// ------------------------------------------------------------ Renderer
const canvas = $('c');
let renderer;
try { renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance', stencil: true }); }   // v9t: Stencil fuer Einschnitte
catch (e) { $('plog').textContent = 'Dein Browser stellt kein WebGL bereit. Bitte Hardwarebeschleunigung aktivieren.'; throw e; }
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.15;
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const scene = new THREE.Scene();
const SKY = new THREE.Color('#c9d8e8');
scene.background = SKY;
scene.fog = new THREE.Fog(SKY, 320, 1500);
const camera = new THREE.PerspectiveCamera(62, 1, 0.5, 2100);
scene.add(new THREE.HemisphereLight('#dfe9f5', '#6b6656', 1.45));
const sun = new THREE.DirectionalLight('#fff1d6', 2.4); sun.position.set(-300, 600, 200); scene.add(sun, sun.target);
sun.castShadow = true; try { if (localStorage.getItem('sm_shadow') === '0') sun.castShadow = false; } catch (e) { } sun.shadow.mapSize.set(2048, 2048);
Object.assign(sun.shadow.camera, { left: -120, right: 120, top: 120, bottom: -120, near: 200, far: 1200 });
sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.06;
// Himmel: Verlauf vom dunstigen Horizont zum Blau, Sonne mit Hof
const sky = new THREE.Mesh(new THREE.SphereGeometry(1900, 32, 16), new THREE.ShaderMaterial({
  side: THREE.BackSide, depthWrite: false, fog: false,
  uniforms: { top: { value: new THREE.Color('#5a8fd8') }, hor: { value: new THREE.Color('#c9d8e8') }, sd: { value: new THREE.Vector3(-300, 600, 200).normalize() } },
  vertexShader: 'varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
  fragmentShader: 'uniform vec3 top; uniform vec3 hor; uniform vec3 sd; varying vec3 vP; void main(){ float h = clamp(vP.y, 0.0, 1.0); vec3 c = mix(hor, top, pow(h, 0.5)); float s = max(dot(normalize(vP), sd), 0.0); c += vec3(1.0, 0.93, 0.78) * (pow(s, 900.0) * 3.0 + pow(s, 14.0) * 0.22); gl_FragColor = vec4(c, 1.0); }'
}));
sky.renderOrder = -1; sky.frustumCulled = false; scene.add(sky);
const REVP = { open: false, pend: null, r: null, t0: 0, sq: [] };   // Rueckblick als ganze Seite (Handy), siehe showReview
function resize() { if (typeof fitRadio === 'function') try { fitRadio(); } catch (e) { } renderer.setSize(innerWidth, innerHeight, false); camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); loop.frozen = false; if (REVP.open && REVP.r) requestAnimationFrame(() => showReview(REVP.r)); }
addEventListener('resize', resize); resize();

// v9z2 (Nutzer 20.12.: auch fuers Handy): Grafikstufe. 'lite' = kleinere Aufloesung, Sichtweite 1,1 km, weniger Figuren, Schatten aus
const IS_TOUCH = (navigator.maxTouchPoints || 0) > 0 && matchMedia('(hover: none), (pointer: coarse)').matches;
const GFX = { lite: false, load: 1700, drop: 2300 };
try { const g = localStorage.getItem('sm_gfx'); GFX.lite = g ? g === 'lite' : IS_TOUCH; } catch (e) { GFX.lite = IS_TOUCH; }
try { if (GFX.lite && localStorage.getItem('sm_shadow') === null) sun.castShadow = false; } catch (e) { }
const tileMat = new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true, side: THREE.DoubleSide });
// Fassadentextur: eine Fensterachse (3,2 m breit, 3 m hoch), wird mit der Wandfarbe multipliziert
function facadeTex(brick) {
  const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d');
  g.fillStyle = '#fff'; g.fillRect(0, 0, 128, 128);
  if (brick) {   // Klinker: ca. 24 x 7 cm Steine, helle Fugen (Farbe kommt aus der Wandfarbe)
    let sd = 11; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
    for (let y = 0; y < 128; y += 3) for (let x = -((y / 3) % 2) * 5; x < 128; x += 10) {
      const l = 205 + rnd() * 50 | 0; g.fillStyle = `rgb(${l},${l - 10 | 0},${l - 14 | 0})`; g.fillRect(x, y, 9, 2);
    }
  } else { g.fillStyle = 'rgba(0,0,0,.06)'; for (let y = 0; y < 128; y += 8) g.fillRect(0, y, 128, 1); }
  g.fillStyle = '#d9d6cf'; g.fillRect(34, 26, 60, 72);
  g.fillStyle = '#3c4a5a'; g.fillRect(38, 30, 52, 64);
  g.fillStyle = '#5b6b7d'; g.fillRect(38, 30, 52, 18);
  g.fillStyle = '#e9e6df'; g.fillRect(62, 30, 4, 64); g.fillRect(38, 58, 52, 3);
  g.fillStyle = '#bdb8ae'; g.fillRect(30, 98, 68, 5);
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = renderer.capabilities.getMaxAnisotropy(); t.flipY = false; return t;
}
const wallMat = new THREE.MeshLambertMaterial({ vertexColors: true, map: facadeTex(), side: THREE.DoubleSide, flatShading: true });
// Ladenzone im Erdgeschoss: eine Schaufensterachse = 4 m breit, 4 m hoch (v = 0 unten)
function shopTex() {
  const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d');
  g.fillStyle = '#fff'; g.fillRect(0, 0, 128, 128);
  g.fillStyle = '#2c3640'; g.fillRect(8, 6, 112, 84);          // Schaufenster
  g.fillStyle = '#4d5e70'; g.fillRect(8, 60, 112, 30);
  g.fillStyle = '#dcd8d0'; g.fillRect(62, 6, 4, 84); g.fillRect(8, 6, 112, 3);
  g.fillStyle = '#3a3f45'; g.fillRect(4, 98, 120, 20);         // Schildband
  g.fillStyle = '#c9c4b8'; g.fillRect(14, 104, 60, 8);
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = renderer.capabilities.getMaxAnisotropy(); t.flipY = false; return t;
}
// Bodenbelaege: Textur deckt 1 m x 1 m ab, wird mit der Belagsfarbe multipliziert
function groundTex(kind) {
  const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d');
  g.fillStyle = '#6f6f6f'; g.fillRect(0, 0, 128, 128);
  let seed = kind === 'sett' ? 7 : 3; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  if (kind === 'sett') {            // Kopfsteinpflaster: ca. 12 cm Steine im Bogenversatz
    for (let y = 0; y < 8; y++) for (let x = 0; x < 9; x++) {
      const ox = (y % 2) * 8, l = 200 + rnd() * 55 | 0;
      g.fillStyle = `rgb(${l},${l - 4},${l - 12})`;
      g.beginPath(); g.roundRect(x * 16 - ox + 1.5, y * 16 + 1.5, 13, 13, 4); g.fill();
    }
  } else if (kind === 'asphalt') {  // Asphalt: feines Rauschen, 4 m
    const id = g.getImageData(0, 0, 128, 128);
    for (let k = 0; k < id.data.length; k += 4) { const l = 205 + rnd() * 50 | 0; id.data[k] = id.data[k + 1] = l; id.data[k + 2] = l + 2; id.data[k + 3] = 255; }
    g.putImageData(id, 0, 0);
  } else {                          // Betonpflaster 20 x 10 cm im Laeuferverband
    g.fillStyle = '#9a9a9a'; g.fillRect(0, 0, 128, 128);
    for (let y = 0; y < 10; y++) for (let x = 0; x < 6; x++) {
      const l = 228 + rnd() * 27 | 0; g.fillStyle = `rgb(${l},${l},${l - 3})`;
      g.fillRect(x * 25.6 - (y % 2) * 12.8 + 1, y * 12.8 + 1, 23.6, 10.8);
    }
  }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = renderer.capabilities.getMaxAnisotropy(); return t;
}
const MATS = [tileMat, wallMat,
  new THREE.MeshLambertMaterial({ vertexColors: true, map: groundTex('sett'), flatShading: true }),
  new THREE.MeshLambertMaterial({ vertexColors: true, map: groundTex('pavers'), flatShading: true }),
  new THREE.MeshLambertMaterial({ vertexColors: true, map: groundTex('asphalt'), flatShading: true }),
  new THREE.MeshLambertMaterial({ vertexColors: true, map: shopTex(), side: THREE.DoubleSide, flatShading: true }),
  new THREE.MeshLambertMaterial({ vertexColors: true, map: facadeTex(true), side: THREE.DoubleSide, flatShading: true })];
// v9s (Nutzer: Schloss originalgetreuer): Barock-Backsteinfassade (Schlaun-Bauten) mit hohen Sprossenfenstern in Sandsteingewaenden.
// Eine Fensterachse = eine Texturkachel (Breite/Geschosshoehe aus build.py). Alpha 255 = Backstein (mal Wandfarbe aus OSM),
// Alpha 128 = Sandstein/Glas in eigener Farbe (nicht mit der Wandfarbe multipliziert, siehe onBeforeCompile).
function baroqueTex() {
  const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d');
  g.fillStyle = '#fff'; g.fillRect(0, 0, 128, 128);
  let sd = 5; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
  for (let y = 0; y < 128; y += 3) for (let x = -((y / 3) % 2) * 5; x < 128; x += 10) {
    const l = 215 + rnd() * 40 | 0; g.fillStyle = `rgb(${l},${l - 8 | 0},${l - 12 | 0})`; g.fillRect(x, y, 9, 2);
  }
  const id = g.getImageData(0, 0, 128, 128), D = id.data;
  const put = (x0, y0, x1, y1, r, gg, b) => { for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) { const k = (y * 128 + x) * 4; D[k] = r; D[k + 1] = gg; D[k + 2] = b; D[k + 3] = 128; } };
  // Zeile 0 = Unterkante des Geschosses (flipY = false)
  put(31, 16, 97, 23, 212, 198, 166);      // Fensterbank
  put(36, 22, 92, 104, 214, 200, 168);     // Gewaende
  put(42, 26, 86, 98, 52, 62, 76);         // Glas
  put(42, 62, 86, 98, 70, 82, 98);         // Spiegelung oben
  for (const yy of [38, 50, 62, 74, 86]) put(42, yy, 86, yy + 2, 230, 226, 214);   // Sprossen
  put(63, 26, 65, 98, 230, 226, 214);
  put(33, 104, 95, 112, 214, 200, 168);    // Sturz
  put(58, 100, 70, 117, 222, 210, 180);    // Schlussstein
  g.putImageData(id, 0, 0);
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = renderer.capabilities.getMaxAnisotropy(); t.flipY = false; t.premultiplyAlpha = false; return t;
}
const baroqueMat = new THREE.MeshLambertMaterial({ vertexColors: true, map: baroqueTex(), side: THREE.DoubleSide, flatShading: true });
baroqueMat.onBeforeCompile = sh => {
  sh.fragmentShader = sh.fragmentShader
    .replace('#include <map_fragment>', '#ifdef USE_MAP\n vec4 sdc = texture2D( map, vMapUv ); float bMask = step( 0.75, sdc.a ); diffuseColor.rgb *= sdc.rgb;\n#else\n float bMask = 1.0;\n#endif')
    .replace('#include <color_fragment>', '#if defined( USE_COLOR_ALPHA )\n diffuseColor.rgb *= mix( vec3( 1.0 ), vColor.rgb, bMask );\n#elif defined( USE_COLOR )\n diffuseColor.rgb *= mix( vec3( 1.0 ), vColor, bMask );\n#endif');
};
MATS.push(baroqueMat);   // mat 7
// v9t: mat 8 = Maske der Einschnitte (Strasse unter Gelaendeniveau): unsichtbar, markiert im Stencil, wo die Bodenebene fehlt
MATS.push(new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false, depthTest: false, side: THREE.DoubleSide,
  stencilWrite: true, stencilRef: 1, stencilFunc: THREE.AlwaysStencilFunc, stencilZPass: THREE.ReplaceStencilOp, stencilZFail: THREE.ReplaceStencilOp, stencilFail: THREE.ReplaceStencilOp }));
// v9z20 (Nutzers Auftrag 21.12.: Fassaden aller Gebaeude): Fassade nach amtlicher Gebaeudefunktion (ALKIS) und OSM-Baustil.
// Wie mat 7: Alpha 255 = Wand (mal Wandfarbe), Alpha 128 = eigene Farbe (Glas, Gewaende, Tore). Zeile 0 = Unterkante (flipY = false).
function maskTex(w, h, paint) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d');
  const id = g.createImageData(w, h), D = id.data; D.fill(255);
  let sd = w * 7 + h; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
  const px = (x, y, r, gg, b, a) => { if (x < 0 || y < 0 || x >= w || y >= h) return; const k = (y * w + x) * 4; D[k] = r; D[k + 1] = gg; D[k + 2] = b; D[k + 3] = a; };
  const W = (x0, y0, x1, y1, l) => { for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) px(x, y, l, l, l, 255); };
  const O = (x0, y0, x1, y1, r, gg, b) => { for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) px(x, y, r, gg, b, 128); };
  const F = (test, r, gg, b, a) => { for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (test(x + 0.5, y + 0.5)) px(x, y, r, gg, b, a); };
  paint({ W, O, F, px, rnd, w, h });
  g.putImageData(id, 0, 0);
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = renderer.capabilities.getMaxAnisotropy(); t.flipY = false; t.premultiplyAlpha = false; return t;
}
const maskMat = tex => { const m = new THREE.MeshLambertMaterial({ vertexColors: true, map: tex, side: THREE.DoubleSide, flatShading: true }); m.onBeforeCompile = baroqueMat.onBeforeCompile; return m; };
// Quaderwerk (Sandstein): Lagen und versetzte Stossfugen, je Stein leicht anders hell
function ashlar(P, course, len) {
  for (let y = 0; y < P.h; y += course) {
    const off = (y / course) % 2 ? len / 2 : 0;
    for (let x = -off; x < P.w; x += len) { const l = 226 + P.rnd() * 26 | 0; P.W(Math.max(0, x | 0), y, Math.min(P.w, (x + len) | 0), y + course, l); }
    P.W(0, y, P.w, y + 1, 196);
    for (let x = -off; x < P.w; x += len) if (x >= 0) P.W(x | 0, y, (x | 0) + 1, y + course, 200);
  }
}
// mat 9: Kirche, Gotik/Romanik (Baumberger Sandstein): Strebepfeiler-Kanten, Spitzbogenfenster mit Masswerk. Kachel = 1 Joch x Traufhoehe
const churchTex = maskTex(128, 256, P => {
  ashlar(P, 8, 24);
  P.W(0, 0, 128, 14, 205); P.W(0, 14, 128, 16, 180);                       // Sockel
  P.W(0, 0, 10, 256, 246); P.W(118, 128 - 128, 128, 256, 246); P.W(10, 0, 11, 256, 170); P.W(117, 0, 118, 256, 170);   // Strebepfeiler
  const c = 64, hw = 25, ys = 184, sill = 46;
  const arch = (x, y, cc, hh, ext) => y <= ys ? Math.abs(x - cc) <= hh + ext : Math.hypot(x - (cc + hh), y - ys) <= 2 * hh + ext && Math.hypot(x - (cc - hh), y - ys) <= 2 * hh + ext;
  P.F((x, y) => y >= sill - 2 && arch(x, y, c, hw, 5), 212, 200, 168, 128);                  // Gewaende
  P.F((x, y) => y >= sill && arch(x, y, c, hw, 0), 54, 62, 76, 128);                          // Glas
  P.F((x, y) => y >= sill && arch(x, y, c, hw, 0) && ((((x + y) / 7 | 0) % 2 === 0) !== (((x - y + 256) / 7 | 0) % 2 === 0)), 62, 71, 86, 128);   // Bleiverglasung (Rauten)
  P.F((x, y) => y >= sill && y > 100 && y < 182 && arch(x, y, c, hw, 0) && (x - c + hw) / (2 * hw) < 0.5 && y > 150, 70, 80, 98, 128);
  P.O(c - 2, sill, c + 2, ys + 8, 212, 200, 168);                                            // Mittelpfosten
  for (const yy of [96, 140]) P.O(c - hw, yy, c + hw, yy + 2, 212, 200, 168);                 // Quersprossen
  for (const s of [-1, 1]) {                                                                  // zwei Teilbogen
    const cc = c + s * hw / 2, hh = hw / 2;
    P.F((x, y) => y > ys && y < ys + 26 && Math.abs(x - cc) < hh + 1 && arch(x, y, cc, hh, 0) !== arch(x, y, cc, hh, 2.2), 212, 200, 168, 128);
  }
  P.F((x, y) => Math.abs(Math.hypot(x - c, y - (ys + 30)) - 8) < 1.6, 212, 200, 168, 128);    // Okulus (Pass)
  P.O(c - hw - 7, sill - 6, c + hw + 7, sill - 1, 202, 190, 158);                             // Sohlbank
});
// mat 10: Kirche, Nachkriegszeit/unbekannt: glatte Wand, ein hohes schmales Fenster je 4 m
const churchModernTex = maskTex(128, 256, P => {
  for (let y = 0; y < 256; y += 3) for (let x = -((y / 3) % 2) * 5; x < 128; x += 10) { const l = 232 + P.rnd() * 23 | 0; P.W(Math.max(0, x), y, x + 9, y + 2, l); P.W(Math.max(0, x), y + 2, x + 10, y + 3, 224); }
  P.W(0, 0, 128, 10, 214);
  P.O(52, 34, 76, 226, 92, 96, 102);
  P.O(55, 37, 73, 223, 50, 60, 74);
  for (let y = 37; y < 223; y += 16) P.O(55, y, 73, y + 1, 80, 86, 94);
  P.O(55, 150, 73, 223, 60, 72, 90);
});
// mat 11: Halle (Gewerbe, Lager, Landwirtschaft, Sport): Trapezblech, Lichtband, Rolltor, Tuer. Kachel = 24 m x Traufhoehe
const hallTex = maskTex(256, 128, P => {
  for (let x = 0; x < 256; x++) P.W(x, 0, x + 1, 128, x % 5 < 3 ? 250 : 222);
  P.O(0, 0, 256, 7, 150, 150, 146);                                                           // Betonsockel
  P.O(0, 92, 256, 108, 120, 126, 130); P.O(0, 94, 256, 106, 196, 206, 214);                   // Lichtband
  for (let x = 0; x < 256; x += 16) P.O(x, 92, x + 2, 108, 120, 126, 130);
  P.O(28, 7, 86, 68, 90, 94, 98); P.O(31, 7, 83, 65, 178, 182, 186);                          // Rolltor
  for (let y = 9; y < 65; y += 4) P.O(31, y, 83, y + 1, 150, 154, 158);
  P.O(118, 7, 132, 32, 90, 94, 98); P.O(120, 7, 130, 30, 128, 134, 140);                      // Tuer
});
// mat 12: Buero, Schule, Verwaltung, Hochschule, Krankenhaus: Fensterbaender. Kachel = 6 m x Geschoss
const officeTex = maskTex(128, 128, P => {
  P.W(0, 0, 128, 40, 246); P.W(0, 112, 128, 128, 238);
  P.O(0, 39, 128, 42, 170, 170, 166);
  P.O(0, 42, 128, 112, 64, 78, 94); P.O(0, 86, 128, 112, 86, 102, 120);
  for (let x = 0; x < 128; x += 32) P.O(x, 42, x + 3, 112, 84, 88, 94);
  P.O(0, 109, 128, 112, 84, 88, 94);
});
// mat 13: Parkhaus/Parkdeck: Bruestung, offene Ebene, Stuetzen. Kachel = 5 m x Geschoss
const parkTex = maskTex(128, 128, P => {
  P.W(0, 0, 128, 50, 238); P.W(0, 118, 128, 128, 214);
  P.O(0, 50, 128, 118, 44, 46, 50); P.O(0, 50, 128, 56, 30, 31, 34);
  P.W(0, 50, 10, 118, 226);
});
// mat 14: Gewaechshaus: Glas mit Sprossen. Kachel = 3 m x 3 m
const glassTex = maskTex(64, 64, P => {
  P.O(0, 0, 64, 64, 188, 204, 206); P.F((x, y) => (x + y) % 64 < 14, 206, 220, 222, 128);
  P.O(0, 0, 64, 2, 226, 230, 230); P.O(0, 31, 64, 33, 226, 230, 230); P.O(0, 0, 2, 64, 226, 230, 230); P.O(31, 0, 33, 64, 226, 230, 230);
});
for (const t of [churchTex, churchModernTex, hallTex, officeTex, parkTex, glassTex]) MATS.push(maskMat(t));   // mat 9 .. 14
// mat 15 (v9z27, Nutzer 22.12. 14:00 Berlin: Wasserturm und andere markante Gebaeude naeher an die Realitaet): historische Tuerme
// (Wasserturm Auf der Geist 1903 neuromanisch, Buddenturm, Stadthausturm; OSM man_made=tower/water_tower, Naturstein): Quaderwerk,
// Lisenen, Rundbogenfries unter dem Gesims, ein schmales Rundbogenfenster je Feld statt Wohnungsfenstern. Kachel = 5 m x 12 m
const towerTex = maskTex(128, 256, P => {
  ashlar(P, 8, 24);
  P.W(0, 0, 128, 12, 206); P.W(0, 12, 128, 14, 184);                                         // Sockel
  P.W(0, 0, 9, 256, 244); P.W(119, 0, 128, 256, 244); P.W(9, 0, 10, 256, 176); P.W(118, 0, 119, 256, 176);   // Lisenen
  for (let k = 0; k < 6; k++) {                                                               // Rundbogenfries
    const cx = 10 + 18 * k + 9;
    const ov = (x, y, r) => (y < 230 ? Math.abs(x - cx) <= r : Math.hypot(x - cx, y - 230) <= r);
    P.F((x, y) => y >= 222 && y < 240 && ov(x, y, 9) && !ov(x, y, 7), 200, 186, 160, 128);
  }
  P.W(0, 240, 128, 246, 212); P.W(0, 246, 128, 248, 186);                                     // Gesimsband
  const c = 64, hw = 9, ys = 150, sill = 98;
  const ar = (x, y, e) => y <= ys ? Math.abs(x - c) <= hw + e : Math.hypot(x - c, y - ys) <= hw + e;
  P.F((x, y) => y >= sill - 3 && ar(x, y, 4), 204, 190, 162, 128);                            // Gewaende
  P.F((x, y) => y >= sill && ar(x, y, 0), 52, 58, 66, 128);                                   // Fenster (dunkel)
  P.O(c - hw - 6, sill - 6, c + hw + 6, sill - 2, 196, 182, 152);                             // Sohlbank
});
MATS.push(maskMat(towerTex));   // mat 15
// v9z28 (Nutzer 22.12. 19:30 Berlin, Unterfuehrung Wolbecker Str.: Brueckenunterseite fast schwarz): Untersichten von Bruecken und Tunneldecken
// bekommen nur das Bodenlicht -> eigenes Material mit etwas Eigenhelligkeit (mat 16)
MATS.push(new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true, side: THREE.DoubleSide, emissive: '#858279' }));   // mat 16
// Vertexfarben kommen als sRGB-Bytes; three.js rechnet linear -> umrechnen
const S2L = new Float32Array(256).map((_, i) => { const c = i / 255; return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; });

// Kachelformat: base64(gzip(binaer)), siehe scripts/build.py write_bin
// v9s: Kachelformat v4 (tools/v4/conv.py): dieselben Daten, planar und als Differenzen kodiert (Zickzack-Varints),
// dadurch nur gut 40 % so gross. Ganz Muenster passt so in die Groessengrenze des Artifacts.
function decodeV4(b, cx, cz) {
  let o = 8; const cnt = b[4] | (b[5] << 8) | (b[6] << 16) | (b[7] << 24), out = [];
  const u32 = () => { const v = (b[o] | (b[o + 1] << 8) | (b[o + 2] << 16) | (b[o + 3] << 24)) >>> 0; o += 4; return v; };
  const rv = () => { let v = 0, m = 1, x; do { x = b[o++]; v += (x & 127) * m; m *= 128; } while (x & 128); return v % 2 ? -(v + 1) / 2 : v / 2; };
  for (let n = 0; n < cnt; n++) {
    const nv = u32(), ni = u32(), mat = u32();
    const pos = new Float32Array(nv * 3), SC = [0.05, 0.01, 0.05], OF = [cx, 0, cz];
    for (let k = 0; k < 3; k++) { let a = 0; const s = SC[k], f = OF[k]; for (let i = 0; i < nv; i++) { a += rv(); pos[3 * i + k] = a * s + f; } }
    const col = new Uint8Array(nv * 3);
    for (let k = 0; k < 3; k++) { let a = 0; for (let i = 0; i < nv; i++) { a = (a + b[o++]) & 255; col[3 * i + k] = a; } }
    let uv = null;
    if (mat > 0) { uv = new Float32Array(nv * 2); for (let k = 0; k < 2; k++) { let a = 0; for (let i = 0; i < nv; i++) { a += rv(); uv[2 * i + k] = a / 32; } } }
    const idx = new Uint32Array(ni); { let a = 0; for (let i = 0; i < ni; i++) { a += rv(); idx[i] = a; } }
    out.push({ pos, col, uv, idx, mat });
  }
  return out;
}
async function decodeTile(txt, cx, cz) {
  const bin = Uint8Array.from(atob(txt), ch => ch.charCodeAt(0));
  const buf = await new Response(new Blob([bin]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
  const b8 = new Uint8Array(buf);
  if (b8[0] === 83 && b8[1] === 77 && b8[2] === 52 && b8[3] === 0) return decodeV4(b8, cx, cz);
  const out = []; const dv = new DataView(buf); let o = 4; const cnt = dv.getUint32(0, true);
  for (let m = 0; m < cnt; m++) {
    const nv = dv.getUint32(o, true), ni = dv.getUint32(o + 4, true), mat = dv.getUint32(o + 8, true), hasUV = mat > 0; o += 12;
    const q = new Int16Array(buf.slice(o, o + nv * 6)); o += nv * 6;
    const pos = new Float32Array(nv * 3);
    for (let k = 0; k < nv; k++) { pos[3 * k] = q[3 * k] * 0.05 + cx; pos[3 * k + 1] = q[3 * k + 1] * 0.01; pos[3 * k + 2] = q[3 * k + 2] * 0.05 + cz; }
    const col = new Uint8Array(buf.slice(o, o + nv * 3)); o += nv * 3; o += (4 - (nv * 3) % 4) % 4;
    let uv = null;
    if (hasUV) { const u = new Int16Array(buf.slice(o, o + nv * 4)); o += nv * 4; uv = new Float32Array(nv * 2); for (let k = 0; k < nv * 2; k++) uv[k] = u[k] / 32; }
    o += (4 - o % 4) % 4;
    const idx = new Uint32Array(buf.slice(o, o + ni * 4)); o += ni * 4;
    out.push({ pos, col, uv, idx, mat });
  }
  return out;
}
async function loadTile(key, i, j) {
  const txt = await (await fetch(`${DATA}tiles/${key}.txt`)).text();
  const [cx, cz] = tileCenter(i, j); const grp = new THREE.Group();
  for (const { pos, col, uv, idx, mat } of await decodeTile(txt, cx, cz)) {
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const lc = new Float32Array(col.length); for (let k = 0; k < col.length; k++) lc[k] = S2L[col[k]];
    geo.setAttribute('color', new THREE.BufferAttribute(lc, 3));
    if (uv) geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
    geo.setIndex(new THREE.BufferAttribute(idx, 1)); geo.computeBoundingSphere();
    const mesh = new THREE.Mesh(geo, MATS[mat] || tileMat); mesh.matrixAutoUpdate = false; grp.add(mesh);
    if (mat === 8) { mesh.renderOrder = -1; mesh.castShadow = mesh.receiveShadow = false; continue; }
    let my = 0; for (let k = 1; k < pos.length; k += 3) if (pos[k] > my) my = pos[k];
    mesh.receiveShadow = true; mesh.castShadow = my > 0.6;   // Gebaeude, Gelaender, Hecken werfen Schatten, Boden nicht
  }
  if (TREE_TILES.has(key)) {
    try { const d = await treeData(key); if (!d) throw new Error('fehlt'); addTileTrees(grp, Array.isArray(d) ? d : d.t); if (d.w) addTileWalk(key, d.w); if (d.b) addTileBike(key, d.b); }
    catch (e) { console.warn('Baeume', key, e); }
  }
  return grp;
}
window.__decodeTile = decodeTile;
// Baeume aus Baumkronen der Landbedeckung NRW: je Kachel [x, z, Kronenradius, Typ(0 Laub, 1 Nadel)]
const TREE = {
  trunk: new THREE.CylinderGeometry(0.16, 0.24, 1, 5).translate(0, 0.5, 0),
  leaf: new THREE.IcosahedronGeometry(1, 0), needle: new THREE.ConeGeometry(1, 1, 7).translate(0, 0.5, 0),
  mTrunk: new THREE.MeshLambertMaterial({ color: '#5a4332' }),
  mLeaf: new THREE.MeshLambertMaterial({ color: '#ffffff', flatShading: true }),
  mNeedle: new THREE.MeshLambertMaterial({ color: '#2f5a30', flatShading: true }),
};
let TREE_TILES = new Set(), BOLLARDS_OFF = 0, GATES_OFF = 0;
// v9s: Baeume, Gehwege und Radwege liegen je 4x4 Kacheln in einer Datei (ms/trees/g_<i/4>_<j/4>.json = {Kachel: Daten}),
// weil ein Artifact hoechstens 512 Dateien haben darf. Die letzten 8 Gruppen bleiben im Speicher.
const TREEG = new Map();
function treeData(key) {
  const m = /^t_(\d+)_(\d+)$/.exec(key); if (!m) return Promise.resolve(null);
  const gk = `g_${Math.floor(+m[1] / 4)}_${Math.floor(+m[2] / 4)}`;
  let p = TREEG.get(gk);
  if (!p) {
    p = fetch(`${DATA}trees/${gk}.json`).then(r => { if (!r.ok) throw new Error(r.status); return r.json(); });
    p.catch(() => TREEG.delete(gk));
    TREEG.set(gk, p);
    while (TREEG.size > 8) TREEG.delete(TREEG.keys().next().value);
  } else { TREEG.delete(gk); TREEG.set(gk, p); }
  return p.then(g => g[key] || null);
}
function addTileTrees(grp, a) {
  if (!a || !a.length) return;
  const n = a.length / 5; let nl = 0, nn = 0;
  for (let i = 0; i < n; i++) a[i * 5 + 4] === 1 ? nn++ : nl++;   // v9k: Typ 0 Laub, 1 Nadel, 2 Busch, 3 Strassenbaum mit Lichtraumprofil
  const trunk = new THREE.InstancedMesh(TREE.trunk, TREE.mTrunk, n);
  const leaf = new THREE.InstancedMesh(TREE.leaf, TREE.mLeaf, Math.max(nl, 1));
  const needle = new THREE.InstancedMesh(TREE.needle, TREE.mNeedle, Math.max(nn, 1));
  leaf.count = nl; needle.count = nn;
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), s = new THREE.Vector3(), v = new THREE.Vector3(), c = new THREE.Color();
  let il = 0, inn = 0;
  for (let i = 0; i < n; i++) {
    const x = a[i * 5], z = a[i * 5 + 1], r = a[i * 5 + 2], H = Math.max(3, a[i * 5 + 3]), t = a[i * 5 + 4];   // Hoehe aus nDOM
    const j = ((Math.abs(x * 7.13 + z * 3.71) * 1000) | 0) % 100 / 100;   // feste Zufallsstreuung je Baum
    if (t === 2) {   // Busch: Krone vom Boden an, kein Stamm
      const bh = Math.max(1.2, Math.min(H, 4.5)), br = Math.max(1.0, Math.min(r, 3.5));
      m.compose(v.set(x, 0, z), q, s.set(0.01, 0.01, 0.01)); trunk.setMatrixAt(i, m);
      m.compose(v.set(x, bh * 0.5, z), q, s.set(br, bh * 0.55, br)); leaf.setMatrixAt(il, m);
      leaf.setColorAt(il++, c.setHSL(0.25 + j * 0.05, 0.38 + j * 0.12, 0.19 + j * 0.06)); continue;
    }
    const th = t === 1 ? H * 0.2 : t === 3 ? Math.max(4.5, H - r * 1.9) : Math.max(1.8, H - r * 1.9);   // Lichtraumprofil ueber der Fahrbahn 4,5 m
    const Hh = t === 3 ? Math.max(H, th + 2.5) : H;
    m.compose(v.set(x, 0, z), q, s.set(1 + r * 0.06, th + r * 0.5, 1 + r * 0.06)); trunk.setMatrixAt(i, m);
    if (t === 1) { m.compose(v.set(x, th, z), q, s.set(r, H - th, r)); needle.setMatrixAt(inn++, m); }
    else {
      const cr = Math.max(r * 0.9, (Hh - th) / 2); m.compose(v.set(x, th + cr, z), q, s.set(r, cr, r)); leaf.setMatrixAt(il, m);
      leaf.setColorAt(il++, c.setHSL(0.26 + j * 0.06, 0.36 + j * 0.14, 0.2 + j * 0.07));
    }
  }
  for (const im of [trunk, leaf, needle]) { im.userData.shared = true; im.computeBoundingSphere(); grp.add(im); }
}

let W, COLL;
const tiles = new Map();
let tileErr = 0;

// ------------------------------------------------------------ Kollision (Gitter mit Wandkanten)
const CELL = 20; const edgeGrid = new Map();
function addEdges(polys) {
  for (const p of polys) {
    const n = p.length / 2;
    for (let i = 0; i < n; i++) {
      const x1 = p[2 * i], z1 = p[2 * i + 1], j = (i + 1) % n, x2 = p[2 * j], z2 = p[2 * j + 1];
      const e = [x1, z1, x2, z2];
      const cx0 = Math.floor(Math.min(x1, x2) / CELL), cx1 = Math.floor(Math.max(x1, x2) / CELL);
      const cz0 = Math.floor(Math.min(z1, z2) / CELL), cz1 = Math.floor(Math.max(z1, z2) / CELL);
      for (let a = cx0; a <= cx1; a++) for (let b = cz0; b <= cz1; b++) {
        const k = a * 100000 + b; let l = edgeGrid.get(k); if (!l) edgeGrid.set(k, l = []); l.push(e);
      }
    }
  }
}
// v9t: Strassen mit Hoehe (ms/lev.json aus scripts/road3d.py). LEV.s: Fahrflaechen-Stuecke je Kachel
// [x1, z1, h1, x2, z2, h2, Breite links, rechts, Boeschung 1, 2, Deck], LEV.c: Bruestungen/Leitplanken [x1, z1, x2, z2, y unten, y oben].
// Gelaende T: gewichtetes Mittel der Strassenkegel (Fahrbahnhoehe, ueber die Boeschung linear auf 0), wie road3d.T; Decks zaehlen nur, wenn man von
// unten nicht mehr als 1,3 m hinauf muss (sonst faehrt man darunter durch).
const LEVG = new Map(), E3G = new Map(), LC = 20;
function initLev(L) {
  // v9w5 (Nutzer 21:22, Brueckenaufgaenge holperig): Segmente, die sich an einem Endpunkt fortsetzen (gleiche Hoehe), bekommen dort
  // eine runde Kappe statt 0,5 m Ueberstand -> keine Keil-Luecke an Knicken (Deck nur mit Deck, Gelaende mit allem). Wie road3d.T.
  const seen = new Set(), U = [], EK = new Map(), ek = (x, z) => Math.round(x * 2) * 1e6 + Math.round(z * 2);
  for (const k in L.s || {}) for (const a of L.s[k]) { const key = a.join(','); if (seen.has(key)) continue; seen.add(key); U.push(a); }
  for (const a of U) for (const [x, z, h] of [[a[0], a[1], a[2]], [a[3], a[4], a[5]]]) { const k = ek(x, z); let l = EK.get(k); if (!l) EK.set(k, l = []); l.push([a, h]); }
  const joint = (a, x, z, h) => (EK.get(ek(x, z)) || []).some(([b, g]) => b !== a && Math.abs(g - h) < 0.3 && (!a[10] || b[10]));
  for (const a of U) {
    // v9x2: a[11], a[12] = Boeschung rechts (sonst wie links), a[13], a[14] = keine Kappe an 1 / an 2 (gekappte Boeschung)
    const [x1, z1, h1, x2, z2, h2, eL, eR, s1, s2, dk] = a, dx = x2 - x1, dz = z2 - z1, L2 = dx * dx + dz * dz;
    if (L2 < 1e-4) continue;
    const r1 = a.length > 12 ? a[11] : s1, r2 = a.length > 12 ? a[12] : s2;
    const o = { x1, z1, h1, h2, dx, dz, L2, L: Math.sqrt(L2), eL, eR, s1, s2, r1, r2, dk, j1: !a[13] && joint(a, x1, z1, h1), j2: !a[14] && joint(a, x2, z2, h2) },
      pad = Math.max(eL, eR) + Math.max(s1, s2, r1, r2) + 1;
    for (let a0 = Math.floor((Math.min(x1, x2) - pad) / LC); a0 <= Math.floor((Math.max(x1, x2) + pad) / LC); a0++)
      for (let b0 = Math.floor((Math.min(z1, z2) - pad) / LC); b0 <= Math.floor((Math.max(z1, z2) + pad) / LC); b0++) {
        const key = a0 * 100000 + b0; let l = LEVG.get(key); if (!l) LEVG.set(key, l = []); l.push(o);
      }
  }
  for (const k in L.c || {}) for (const e of L.c[k]) {
    const [x1, z1, x2, z2] = e;
    for (let a0 = Math.floor(Math.min(x1, x2) / CELL); a0 <= Math.floor(Math.max(x1, x2) / CELL); a0++)
      for (let b0 = Math.floor(Math.min(z1, z2) / CELL); b0 <= Math.floor(Math.max(z1, z2) / CELL); b0++) {
        const key = a0 * 100000 + b0; let l = E3G.get(key); if (!l) E3G.set(key, l = []); l.push(e);
      }
  }
}
function surfAt(x, z, y) {   // Fahrflaechenhoehe am Punkt; y = aktuelle Hoehe (fuer Decks), -1e3 = nur Gelaende, 1e3 = hoechstes Deck
  const l = LEVG.get(Math.floor(x / LC) * 100000 + Math.floor(z / LC)); if (!l) return 0;
  let num = 0, den = 0, dk = -1e9;
  for (const o of l) {
    const t = ((x - o.x1) * o.dx + (z - o.z1) * o.dz) / o.L2, al = t * o.L;
    const cap = al < -0.5 ? o.j1 : al > o.L + 0.5 ? o.j2 : null; if (cap === false || cap === undefined) continue;   // v9w5: Kappe an Stossstellen
    const tc = t < 0 ? 0 : t > 1 ? 1 : t, lat = (o.dz * (x - o.x1) - o.dx * (z - o.z1)) / o.L, hh = o.h1 + tc * (o.h2 - o.h1);
    const e = lat > 0 ? o.eL : o.eR, a = cap ? Math.hypot(al < 0 ? al : al - o.L, lat) : Math.abs(lat);
    if (o.dk) { if (a <= e + 0.3 && hh <= y + 1.3 && hh > dk) dk = hh; continue; }
    const sw = lat > 0 ? o.s1 + tc * (o.s2 - o.s1) : o.r1 + tc * (o.r2 - o.r1);
    let r = a <= e ? 0 : (a - e) / Math.max(sw, 1e-3);
    if (cap) { const bey = al < 0 ? -al : al - o.L; if (bey > r * 2.5) r = bey / 2.5; }   // v9z28: Kappe hinter dem Segmentende schnell abschwaechen (sonst Treppe an Hangstrecken)
    if (r >= 1) continue;
    const w = ((1 - r) / (r + 0.02)) ** 2; num += w * hh * (1 - r); den += w;   // gewichtetes Mittel wie road3d.T
  }
  const T = den > 0 ? num / den : 0;
  if (dk > -1e9 && T > y + 1.3) return dk;   // v9w3: im Tunnel (Gelaende darueber)
  return dk > T ? dk : T;
}
function collide3(p, r, y) {   // Bruestungen und Leitplanken nur in ihrer Hoehe
  let hit = false;
  const ca = Math.floor(p.x / CELL), cb = Math.floor(p.z / CELL);
  for (let a = ca - 1; a <= ca + 1; a++) for (let b = cb - 1; b <= cb + 1; b++) {
    const l = E3G.get(a * 100000 + b); if (!l) continue;
    for (const [x1, z1, x2, z2, y0, y1] of l) {
      if (y < y0 || y > y1) continue;
      const dx = x2 - x1, dz = z2 - z1, L = dx * dx + dz * dz || 1;
      const t = Math.max(0, Math.min(1, ((p.x - x1) * dx + (p.z - z1) * dz) / L));
      const qx = x1 + t * dx, qz = z1 + t * dz; let ox = p.x - qx, oz = p.z - qz;
      const d = Math.hypot(ox, oz);
      if (d < r) { if (d < 1e-4) { ox = -dz; oz = dx; } const s = (r - d) / (Math.hypot(ox, oz)); p.x += ox * s; p.z += oz * s; hit = true; }
    }
  }
  return hit;
}
function collide(p, r) {
  let hit = false;
  const ca = Math.floor(p.x / CELL), cb = Math.floor(p.z / CELL);
  for (let a = ca - 1; a <= ca + 1; a++) for (let b = cb - 1; b <= cb + 1; b++) {
    const l = edgeGrid.get(a * 100000 + b); if (!l) continue;
    for (const [x1, z1, x2, z2] of l) {
      const dx = x2 - x1, dz = z2 - z1, L = dx * dx + dz * dz || 1;
      const t = Math.max(0, Math.min(1, ((p.x - x1) * dx + (p.z - z1) * dz) / L));
      const qx = x1 + t * dx, qz = z1 + t * dz; let ox = p.x - qx, oz = p.z - qz;
      const d = Math.hypot(ox, oz);
      if (d < r) { if (d < 1e-4) { ox = -dz; oz = dx; } const s = (r - d) / (Math.hypot(ox, oz)); p.x += ox * s; p.z += oz * s; hit = true; }
    }
  }
  return hit;
}

// ------------------------------------------------------------ Straßenindex
const SC = 40; const segGrid = new Map(); let streetLen = [];
function buildStreetIndex() {
  W.streets.forEach((s, si) => {
    let len = 0;
    for (const l of s.l) {
      const w = l[0];
      for (let i = 1; i + 3 < l.length; i += 2) {
        const x1 = l[i], z1 = l[i + 1], x2 = l[i + 2], z2 = l[i + 3]; len += Math.hypot(x2 - x1, z2 - z1);
        const seg = [si, x1, z1, x2, z2, w];
        const a0 = Math.floor(Math.min(x1, x2) / SC), a1 = Math.floor(Math.max(x1, x2) / SC);
        const b0 = Math.floor(Math.min(z1, z2) / SC), b1 = Math.floor(Math.max(z1, z2) / SC);
        for (let a = a0; a <= a1; a++) for (let b = b0; b <= b1; b++) { const k = a * 100000 + b; let g = segGrid.get(k); if (!g) segGrid.set(k, g = []); g.push(seg); }
      }
    }
    streetLen[si] = len;
  });
}
function pdist(px, pz, x1, z1, x2, z2) {   // Abstand Punkt-Strecke
  const dx = x2 - x1, dz = z2 - z1, L = dx * dx + dz * dz || 1, t = Math.max(0, Math.min(1, ((px - x1) * dx + (pz - z1) * dz) / L));
  return Math.hypot(px - x1 - t * dx, pz - z1 - t * dz);
}
function segDist(px, pz, s) {
  const [, x1, z1, x2, z2] = s; const dx = x2 - x1, dz = z2 - z1, L = dx * dx + dz * dz || 1;
  const t = Math.max(0, Math.min(1, ((px - x1) * dx + (pz - z1) * dz) / L));
  return Math.hypot(px - x1 - t * dx, pz - z1 - t * dz);
}
function nearestStreet(px, pz, maxD = 25) {
  let best = null, bd = maxD; const a = Math.floor(px / SC), b = Math.floor(pz / SC);
  for (let i = a - 1; i <= a + 1; i++) for (let j = b - 1; j <= b + 1; j++) {
    const g = segGrid.get(i * 100000 + j); if (!g) continue;
    for (const s of g) { const d = segDist(px, pz, s) - s[5] / 2; if (d < bd) { bd = d; best = s; } }
  }
  return best;
}
// v9w6 (Nutzer 18.12. 23:24): auf der Autobahn Fahrtrichtung (A 1 Richtung Dortmund/Osnabrück, A 43 Richtung Münster/Wuppertal)
// und Kilometer anzeigen, Tank- und Rastanlagen/Rastplätze mit Namen. Daten: ms/hwy.json (scripts/hwyinfo.py) aus OSM
// highway=motorway je Fahrbahn, highway=milestone (Kilometersteine, dazwischen linear) und highway=services/rest_area.
const HWY = { c: [], a: [], g: new Map() }, HG = 100;
function initHwy(d) {
  HWY.c = d.c || [];
  HWY.a = (d.a || []).map(a => { let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9;
    for (const [x, z] of a.p) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); z0 = Math.min(z0, z); z1 = Math.max(z1, z); }
    return { n: a.n, p: a.p, bb: [x0 - 5, z0 - 5, x1 + 5, z1 + 5] }; });
  HWY.c.forEach((c, ci) => { for (let i = 0; i + 1 < c.p.length; i++) {
    const ks = new Set([0, 1].map(k => Math.floor(c.p[i + k][0] / HG) * 100000 + Math.floor(c.p[i + k][1] / HG)));
    for (const k of ks) { if (!HWY.g.has(k)) HWY.g.set(k, []); HWY.g.get(k).push(ci * 100000 + i); } } });
}
// v9z22 (Nutzer 22.12. 07:07 Berlin): Namen von Plaetzen und Parks wie bei den Rastanlagen (OSM, scripts/placenames.py -> hwy.json "p").
// Im Park/auf dem Platz ohne Strasse: Name allein; auf einer Strasse darin: Strasse + Name (die Strasse bleibt fuers Navigieren vorn).
function initPlaces(d) {
  HWY.p = (d.p || []).map(a => { let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9, ar = 0;
    for (let i = 0, j = a.p.length - 1; i < a.p.length; j = i++) { const [x, z] = a.p[i]; x0 = Math.min(x0, x); x1 = Math.max(x1, x); z0 = Math.min(z0, z); z1 = Math.max(z1, z);
      ar += (a.p[j][0] - x) * (a.p[j][1] + z); }
    return { n: a.n, k: a.k, p: a.p, ar: Math.abs(ar / 2), bb: [x0 - 3, z0 - 3, x1 + 3, z1 + 3] }; }).sort((a, b) => a.ar - b.ar);   // kleinste zuerst (Platz im Park)
}
function placeAt(px, pz) {
  for (const a of HWY.p || []) { const [x0, z0, x1, z1] = a.bb; if (px < x0 || px > x1 || pz < z0 || pz > z1) continue;
    let ins = false, dm = 1e9; const r = a.p;
    for (let i = 0, j = r.length - 1; i < r.length; j = i++) { const [xi, zi] = r[i], [xj, zj] = r[j];
      if ((zi > pz) !== (zj > pz) && px < (xj - xi) * (pz - zi) / (zj - zi) + xi) ins = !ins; dm = Math.min(dm, pdist(px, pz, xi, zi, xj, zj)); }
    if (ins || dm < 3) return a.n; }
  return null;
}
function hwyArea(px, pz) {
  for (const a of HWY.a) { const [x0, z0, x1, z1] = a.bb; if (px < x0 || px > x1 || pz < z0 || pz > z1) continue;
    let ins = false, dm = 1e9; const r = a.p;
    for (let i = 0, j = r.length - 1; i < r.length; j = i++) { const [xi, zi] = r[i], [xj, zj] = r[j];
      if ((zi > pz) !== (zj > pz) && px < (xj - xi) * (pz - zi) / (zj - zi) + xi) ins = !ins; dm = Math.min(dm, pdist(px, pz, xi, zi, xj, zj)); }
    if (ins || dm < 4) return a.n; }
  return null;
}
function hwyLine(px, pz, maxD = 12) {
  let best = null, bd = maxD; const a = Math.floor(px / HG), b = Math.floor(pz / HG);
  for (let i = a - 1; i <= a + 1; i++) for (let j = b - 1; j <= b + 1; j++) for (const id of HWY.g.get(i * 100000 + j) || []) {
    const c = HWY.c[Math.floor(id / 100000)], k = id % 100000, [x1, z1, k1] = c.p[k], [x2, z2, k2] = c.p[k + 1];
    const d = pdist(px, pz, x1, z1, x2, z2); if (d >= bd) continue;
    const dx = x2 - x1, dz = z2 - z1, u = Math.max(0, Math.min(1, ((px - x1) * dx + (pz - z1) * dz) / (dx * dx + dz * dz || 1)));
    bd = d; best = { r: c.r, d: c.d, km: k1 == null || k2 == null ? null : k1 + (k2 - k1) * u };
  }
  if (!best) return null;
  return `${best.r} · Richtung ${best.d}` + (best.km == null ? '' : ` · km ${best.km.toFixed(1).replace('.', ',')}`);
}
function distToStreet(si, px, pz) {
  let bd = 1e9; for (const l of W.streets[si].l) for (let i = 1; i + 3 < l.length; i += 2) {
    bd = Math.min(bd, segDist(px, pz, [0, l[i], l[i + 1], l[i + 2], l[i + 3]]) - l[0] / 2);
  } return bd;
}
function nearestOnStreet(si, px, pz) {        // naechster Punkt auf der Strassenachse
  let bd = 1e18, bx = px, bz = pz;
  for (const l of W.streets[si].l) for (let i = 1; i + 3 < l.length; i += 2) {
    const ax = l[i], az = l[i + 1], dx = l[i + 2] - ax, dz = l[i + 3] - az, L = dx * dx + dz * dz || 1;
    const t = Math.max(0, Math.min(1, ((px - ax) * dx + (pz - az) * dz) / L)), x = ax + t * dx, z = az + t * dz, d = (x - px) ** 2 + (z - pz) ** 2;
    if (d < bd) { bd = d; bx = x; bz = z; }
  } return [bx, bz];
}
// Hausnummern (amtliche Adressen aus dem 3D-Gebaeudemodell NRW, ergaenzt durch OSM): Raster fuer die Anzeige "Strasse Nr."
const addrGrid = new Map();
function buildAddrIndex() {
  for (const name in (W.addr || {})) for (const [nr, x, z] of W.addr[name]) {
    const k = Math.floor(x / 50) * 100000 + Math.floor(z / 50); let g = addrGrid.get(k); if (!g) addrGrid.set(k, g = []); g.push([name, nr, x, z]);
  }
}
function nearestAddr(name, px, pz, maxD = 32) {
  let best = null, bd = maxD * maxD; const a = Math.floor(px / 50), b = Math.floor(pz / 50);
  for (let i = a - 1; i <= a + 1; i++) for (let j = b - 1; j <= b + 1; j++) {
    const g = addrGrid.get(i * 100000 + j); if (!g) continue;
    for (const e of g) { if (e[0] !== name) continue; const d = (e[2] - px) ** 2 + (e[3] - pz) ** 2; if (d < bd) { bd = d; best = e; } }
  } return best;
}

// ------------------------------------------------------------ Bäume, Schilder
// ------------------------------------------------------------ Verkehrselemente (Ampeln, Schilder, Laternen ...)
function signCanvas(code) {
  // v9k: Einbahnstrasse (220) als liegendes Rechteck; Zusatzzeichen "Anlieger frei"/"Kfz frei" unter dem Schild (Codes ...A / ...K)
  if (code === '220') {
    const c = document.createElement('canvas'); c.width = 192; c.height = 64; const g = c.getContext('2d');
    g.fillStyle = '#fff'; g.fillRect(0, 0, 192, 64); g.fillStyle = '#1d5aa8'; g.fillRect(4, 4, 184, 56);
    g.fillStyle = '#fff'; g.beginPath(); [[14, 26], [132, 26], [132, 12], [180, 32], [132, 52], [132, 38], [14, 38]].forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.fill();
    g.fillStyle = '#1d5aa8'; g.font = '700 13px Arial, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('Einbahnstraße', 74, 33);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
  }
  if (code === '274.1' || code === '274.2') {   // v9l: Tempo-30-Zone (Beginn/Ende)
    const c = document.createElement('canvas'); c.width = 128; c.height = 176; const g = c.getContext('2d');
    g.fillStyle = '#fff'; g.fillRect(2, 2, 124, 172); g.strokeStyle = '#111'; g.lineWidth = 4; g.strokeRect(4, 4, 120, 168);
    g.beginPath(); g.arc(64, 70, 46, 0, 7); g.fillStyle = '#c8102e'; g.fill(); g.beginPath(); g.arc(64, 70, 36, 0, 7); g.fillStyle = '#fff'; g.fill();
    g.fillStyle = '#111'; g.font = '700 38px Arial, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('30', 64, 72);
    g.font = '700 30px Arial, sans-serif'; g.fillText('ZONE', 64, 145);
    if (code === '274.2') { g.globalAlpha = 0.75; g.fillStyle = '#fff'; g.fillRect(0, 0, 128, 176); g.globalAlpha = 1; g.strokeStyle = '#111'; g.lineWidth = 5; for (let i = -2; i < 6; i++) { g.beginPath(); g.moveTo(i * 30, 176); g.lineTo(i * 30 + 120, 0); g.stroke(); } }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
  }
  const zus = /^(244|260|250)[AK]$/.test(code) ? (code.endsWith('A') ? 'Anlieger frei' : 'Kfz frei') : code === '267R' ? 'Radverkehr frei' : null;
  if (zus) code = code.slice(0, -1);
  const c = document.createElement('canvas'); c.width = 128; c.height = zus ? 176 : 128; const g = c.getContext('2d');
  if (zus) { g.fillStyle = '#fff'; g.fillRect(6, 134, 116, 40); g.strokeStyle = '#111'; g.lineWidth = 3; g.strokeRect(7, 135, 114, 38); g.fillStyle = '#111'; g.font = `700 ${zus.length > 13 ? 14 : 17}px Arial, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(zus, 64, 155); }
  if (code === '244') {   // Fahrradstrasse
    g.fillStyle = '#fff'; g.fillRect(2, 2, 124, 124); g.fillStyle = '#1d5aa8'; g.fillRect(8, 8, 112, 112);
    g.fillStyle = '#fff'; g.beginPath(); g.arc(64, 54, 34, 0, 7); g.fill(); g.fillStyle = '#1d5aa8'; g.font = '700 34px Arial, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('🚲', 64, 56);
    g.fillStyle = '#fff'; g.font = '700 15px Arial, sans-serif'; g.fillText('Fahrradstraße', 64, 104);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
  }
  const [base, num] = code.split('-'); const T = (txt, col, size, y = 66) => { g.fillStyle = col; g.font = `700 ${size}px Arial, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, 64, y); };
  const circ = (fill, ring) => { g.beginPath(); g.arc(64, 64, 60, 0, 7); g.fillStyle = ring; g.fill(); g.beginPath(); g.arc(64, 64, ring === fill ? 60 : 47, 0, 7); g.fillStyle = fill; g.fill(); };
  const poly = (pts, fill) => { g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); g.fillStyle = fill; g.fill(); };
  if (base === '206') { const p = []; for (let i = 0; i < 8; i++) { const a = Math.PI / 8 + i * Math.PI / 4; p.push([64 + 62 * Math.cos(a), 64 + 62 * Math.sin(a)]); } poly(p, '#fff'); poly(p.map(([x, y]) => [64 + (x - 64) * .9, 64 + (y - 64) * .9]), '#c8102e'); T('STOP', '#fff', 34); }
  else if (base === '205') { poly([[4, 10], [124, 10], [64, 118]], '#c8102e'); poly([[24, 22], [104, 22], [64, 92]], '#fff'); }
  else if (base === '301' || base === '101' || base === '102') { poly([[64, 6], [124, 116], [4, 116]], '#c8102e'); poly([[64, 30], [102, 102], [26, 102]], '#fff'); T(base === '301' ? '↑' : '!', '#111', 40, 76); }
  else if (base === '306') { poly([[64, 2], [126, 64], [64, 126], [2, 64]], '#fff'); poly([[64, 22], [106, 64], [64, 106], [22, 64]], '#f4c20d'); }
  else if (base === '267') { circ('#c8102e', '#c8102e'); g.fillStyle = '#fff'; g.fillRect(22, 54, 84, 20); }
  else if (base === '274') { circ('#fff', '#c8102e'); T(num || '30', '#111', 52); }
  else if (base === '250' || base === '260') { circ('#fff', '#c8102e'); if (base === '260') T('🚗', '#111', 34); }
  else if (base === '283' || base === '286') { circ('#1d5aa8', '#c8102e'); g.strokeStyle = '#c8102e'; g.lineWidth = 12; g.beginPath(); g.moveTo(30, 30); g.lineTo(98, 98); if (base === '283') { g.moveTo(98, 30); g.lineTo(30, 98); } g.stroke(); }
  else if (base === '209' || base === '211' || base === '214') {   // v9l: vorgeschriebene Fahrtrichtung (aus OSM-Abbiegeverboten)
    circ('#1d5aa8', '#1d5aa8'); g.strokeStyle = '#fff'; g.fillStyle = '#fff'; g.lineWidth = 11; g.lineCap = 'butt';
    const arr = (x, y, a) => { g.beginPath(); g.moveTo(x + Math.cos(a) * 16, y + Math.sin(a) * 16); g.lineTo(x + Math.cos(a + 2.4) * 14, y + Math.sin(a + 2.4) * 14); g.lineTo(x + Math.cos(a - 2.4) * 14, y + Math.sin(a - 2.4) * 14); g.fill(); };
    const L = num === '10' || num === '30' && base === '214', R = num === '20' || num === '30' && base === '214', S = base === '214' ? num !== '30' : num === '30';
    if (S) { g.beginPath(); g.moveTo(64, 104); g.lineTo(64, 40); g.stroke(); arr(64, 30, -Math.PI / 2); }
    if (R) { g.beginPath(); g.moveTo(S ? 64 : 52, 104); g.lineTo(S ? 64 : 52, 70); g.quadraticCurveTo(S ? 64 : 52, 56, (S ? 64 : 52) + 18, 56); g.lineTo(88, 56); g.stroke(); arr(96, 56, 0); }
    if (L) { g.beginPath(); g.moveTo(S || R ? 64 : 76, 104); g.lineTo(S || R ? 64 : 76, 70); g.quadraticCurveTo(S || R ? 64 : 76, 56, (S || R ? 64 : 76) - 18, 56); g.lineTo(40, 56); g.stroke(); arr(32, 56, Math.PI); }
  }
  else if (base === '272') { circ('#fff', '#c8102e'); g.strokeStyle = '#111'; g.lineWidth = 9; g.beginPath(); g.moveTo(80, 98); g.lineTo(80, 56); g.arc(64, 56, 16, 0, Math.PI, true); g.lineTo(48, 84); g.stroke(); g.fillStyle = '#111'; g.beginPath(); g.moveTo(36, 80); g.lineTo(60, 80); g.lineTo(48, 98); g.fill(); g.strokeStyle = '#c8102e'; g.lineWidth = 10; g.beginPath(); g.moveTo(26, 26); g.lineTo(102, 102); g.stroke(); }
  else if (base === '220' || base === '222') { circ('#1d5aa8', '#1d5aa8'); T(base === '220' ? '→' : '↘', '#fff', 64); }
  else if (base === '237' || base === '240' || base === '241') { circ('#1d5aa8', '#1d5aa8'); T(base === '237' ? 'Rad' : 'Rad/Fuß', '#fff', base === '237' ? 34 : 24); }
  else if (base === '239') { g.fillStyle = '#1d5aa8'; g.fillRect(4, 4, 120, 120); T('Fuß', '#fff', 36); }
  else if (base === '242') { g.fillStyle = '#fff'; g.fillRect(2, 2, 124, 124); g.strokeStyle = '#111'; g.lineWidth = 4; g.strokeRect(4, 4, 120, 120); g.fillStyle = '#1d5aa8'; g.beginPath(); g.arc(64, 50, 32, 0, 7); g.fill(); T('🚶', '#fff', 34, 52); T('ZONE', '#111', 22, 104); }
  else if (base === '325') { g.fillStyle = '#1d5aa8'; g.fillRect(4, 4, 120, 120); T('Spiel-', '#fff', 26, 48); T('straße', '#fff', 26, 80); }
  else if (base === '314' || base === '357' || base === '224' || base === '310' || base === '311') { g.fillStyle = base === '310' || base === '311' ? '#f4c20d' : '#1d5aa8'; g.fillRect(4, 4, 120, 120); T(base === '314' ? 'P' : base === '350' ? '⛌' : base === '224' ? 'H' : base === '357' ? 'T' : 'Ort', base.startsWith('31') && base !== '314' ? '#111' : '#fff', 64); }
  else if (base === '215') {   // v9m: Kreisverkehr, drei weisse Pfeile gegen den Uhrzeigersinn
    circ('#1d5aa8', '#1d5aa8'); g.strokeStyle = '#fff'; g.fillStyle = '#fff'; g.lineWidth = 10;
    for (let i = 0; i < 3; i++) {
      const a0 = i * 2 * Math.PI / 3 + 0.35, a1 = a0 + 1.45;
      g.beginPath(); g.arc(64, 64, 30, -a0, -a1, true); g.stroke();
      const ex = 64 + 30 * Math.cos(-a1), ey = 64 + 30 * Math.sin(-a1), tx = Math.sin(-a1), ty = -Math.cos(-a1);
      g.beginPath(); g.moveTo(ex - tx * 14, ey - ty * 14); g.lineTo(ex + ty * 11 * -1 + tx * 2, ey - tx * 11 * -1 + ty * 2); g.lineTo(ex - ty * 11 * -1 + tx * 2, ey + tx * 11 * -1 + ty * 2); g.fill();
    }
  }
  else if (base === '350') {   // v9m: Fussgaengerueberweg: weisses Dreieck, Person auf Zebrastreifen
    g.fillStyle = '#1d5aa8'; g.fillRect(4, 4, 120, 120); poly([[64, 12], [118, 112], [10, 112]], '#fff');
    g.fillStyle = '#111'; for (let i = 0; i < 5; i++) g.fillRect(30 + i * 15, 96, 9, 8);
    g.beginPath(); g.arc(66, 44, 7, 0, 7); g.fill(); g.strokeStyle = '#111'; g.lineWidth = 6; g.lineCap = 'round';
    g.beginPath(); g.moveTo(64, 54); g.lineTo(60, 74); g.moveTo(60, 74); g.lineTo(50, 90); g.moveTo(60, 74); g.lineTo(70, 90); g.moveTo(62, 60); g.lineTo(52, 70); g.moveTo(62, 60); g.lineTo(74, 66); g.stroke();
  }
  else if (base === 'H') { circ('#f4d50d', '#1f8a3a'); T('H', '#1f8a3a', 64); }
  else { circ('#fff', '#c8102e'); T(base, '#111', 30); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
const SIG = { red: null, yellow: null, green: null };
// v9z12 (Nutzer 20.12.: Elisabethstrasse hat an beiden Enden eine Schranke, man kam nicht hinein): Schranken auf Fahrstrassen
// (world.lg: Drehpunkt A, Ende B) oeffnen sich, wenn der Streifenwagen kommt, und schliessen hinter ihm. Ohne Kollision.
const LGATE = { mesh: null, g: [], t: 0 };
function initLiftGates() {
  const L = W.lg || []; if (!L.length) return;
  const cv = document.createElement('canvas'); cv.width = 64; cv.height = 4; const cx = cv.getContext('2d');
  for (let i = 0; i < 8; i++) { cx.fillStyle = i % 2 ? '#f0f0f0' : '#c8102e'; cx.fillRect(i * 8, 0, 8, 4); }
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.magFilter = THREE.NearestFilter;
  const geo = new THREE.BoxGeometry(1, 0.11, 0.07); geo.translate(0.5, 0, 0);
  const m = new THREE.InstancedMesh(geo, new THREE.MeshLambertMaterial({ map: tex }), L.length);
  m.castShadow = true; m.frustumCulled = false;
  LGATE.g = L.map(([ax, az, bx, bz]) => ({ ax, az, bx, bz, cx: (ax + bx) / 2, cz: (az + bz) / 2, len: Math.hypot(bx - ax, bz - az), yaw: Math.atan2(-(bz - az), bx - ax),
    y: surfAt(ax, az, -1e3) + 1.01, o: 0, set: -1 }));
  LGATE.mesh = m; scene.add(m); updateLiftGates(0, true);
}
function updateLiftGates(dt, all) {
  if (!LGATE.mesh) return;
  const M = new THREE.Matrix4(), R = new THREE.Matrix4(), S = new THREE.Matrix4(), sp = Math.abs(st.v); let ch = false;
  for (let i = 0; i < LGATE.g.length; i++) {
    const g = LGATE.g[i], d = Math.hypot(g.cx - st.x, g.cz - st.z);
    if (!all && d > 120 && g.o === 0 && g.set === 0) continue;
    const want = d < 9 + sp * 1.3 ? 1 : (d > 16 + sp * 1.3 ? 0 : (g.o > 0.5 ? 1 : 0));   // oeffnet ca. 1,3 s vor der Ankunft
    const o = want ? Math.min(1, g.o + dt / 1.1) : Math.max(0, g.o - dt / 2.2);
    if (o === g.o && g.set === o && !all) continue;
    g.o = o; g.set = o; ch = true;
    const a = (1 - Math.cos(o * Math.PI)) / 2 * 1.4;   // bis ca. 80 Grad
    M.makeTranslation(g.ax, g.y, g.az); M.multiply(R.makeRotationY(g.yaw)); M.multiply(R.makeRotationZ(a)); M.multiply(S.makeScale(g.len, 1, 1));
    LGATE.mesh.setMatrixAt(i, M);
  }
  if (ch) LGATE.mesh.instanceMatrix.needsUpdate = true;
}
function buildProps() {
  const by = new Map();
  const PY = W.py || {};   // v9t: Hoehe von Masten/Schildern auf Bruecken, Daemmen, in Einschnitten
  (W.props || []).forEach((p, i) => { if (PY[i] !== undefined) p.y = PY[i]; });
  for (const p of W.props || []) { const k = p[0].startsWith('S:') ? p[0] : p[0]; let l = by.get(k); if (!l) by.set(k, l = []); l.push(p); }
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), one = new THREE.Vector3(1, 1, 1), v = new THREE.Vector3();
  const inst = (geo, mat, list, place) => {
    const im = new THREE.InstancedMesh(geo, mat, list.length);
    list.forEach((p, i) => { const [ox, oy, oz] = place || [0, 0, 0]; q.setFromEuler(e.set(0, p[3], 0)); v.set(ox, oy, oz).applyQuaternion(q); m4.compose(v.add(new THREE.Vector3(p[1], p.y || 0, p[2])), q, one); im.setMatrixAt(i, m4); });
    im.frustumCulled = false; scene.add(im); return im;
  };
  const grey = new THREE.MeshLambertMaterial({ color: '#6e7277' }), dark = new THREE.MeshLambertMaterial({ color: '#25282b' });
  const L = by.get('L') || [];
  if (L.length) {
    const pole = new THREE.CylinderGeometry(0.07, 0.1, 5, 6); pole.translate(0, 2.5, 0);
    const headG = new THREE.CylinderGeometry(0.28, 0.12, 0.3, 8); headG.translate(0, 5.1, 0);
    inst(pole, grey, L); inst(headG, new THREE.MeshLambertMaterial({ color: '#3a3d40', emissive: '#4a4228' }), L);
  }
  const B = by.get('B') || [];
  if (B.length) { const b = new THREE.CylinderGeometry(0.08, 0.08, 0.9, 8); b.translate(0, 0.45, 0); inst(b, new THREE.MeshLambertMaterial({ color: '#8a8d90' }), B); }
  const T = by.get('T') || [];
  if (T.length) {
    const pole = new THREE.CylinderGeometry(0.07, 0.07, 3.4, 6); pole.translate(0, 1.7, 0); inst(pole, grey, T);
    const hs = new THREE.BoxGeometry(0.34, 0.95, 0.25); hs.translate(0, 3.0, 0); inst(hs, dark, T);
    const lamp = new THREE.CircleGeometry(0.1, 12);
    // v9m: jede Ampel mit eigener Phase (Kreuzung J, Phase p aus world.json), Farben je Instanz
    SIG.list = T; SIG.state = new Int8Array(T.length).fill(-1); SIG.m = {};
    [['red', 3.3], ['yellow', 3.0], ['green', 2.7]].forEach(([c, y]) => { const lg = lamp.clone(); lg.translate(0, y, 0.13); SIG.m[c] = inst(lg, new THREE.MeshBasicMaterial({ color: '#fff' }), T); });
    SIG.red = true; updateSignals(performance.now(), true);
  }
  for (const [k, list] of by) {
    if (!(k.startsWith('S:') || k === 'H')) continue;
    const code = k === 'H' ? 'H' : k.slice(2);
    const pole = new THREE.CylinderGeometry(0.04, 0.04, 2.6, 6); pole.translate(0, 1.3, 0); inst(pole, grey, list);
    const sz = code === '205' ? 0.9 : 0.65, zus = /^(244|260|250)[AK]$/.test(code) || code === '267R' || code === '274.1' || code === '274.2';
    const plate = code === '220' ? new THREE.PlaneGeometry(1.0, 0.33) : new THREE.PlaneGeometry(sz, zus ? sz * 1.375 : sz);
    const py = code === '220' ? 2.2 : zus ? 2.2 : 2.35, back = plate.clone(), tex = signCanvas(code);
    plate.translate(0, py, 0.05);
    inst(plate, new THREE.MeshLambertMaterial({ map: tex, transparent: true, alphaTest: 0.5, side: code === 'H' ? THREE.DoubleSide : THREE.FrontSide }), list);
    if (code === 'H') continue;   // Haltestellenschild beidseitig
    // v9o: Rueckseite grau wie Aluminium (vorher sah man das Schild spiegelverkehrt), Umriss aus dem Alpha des Schildes
    back.rotateY(Math.PI); back.translate(0, py, 0.045);
    inst(back, new THREE.MeshLambertMaterial({ map: tex, color: '#000', emissive: '#80868c', transparent: true, alphaTest: 0.5 }), list);
  }
  buildFurniture(by, inst);
}
// v9m: Umlauf 40 s je Kreuzung (Versatz je Kreuzung): Phase 0 gruen 0-16 s, Phase 1 gruen 20-36 s, je 3 s gelb, dazwischen alles rot.
// Phase 2 (Fussgaengerampel auf der Strecke): fuer Autos 30 s gruen, 3 s gelb, 7 s rot. Rueckgabe 0 gruen, 1 gelb, 2 rot.
const SIG_OFF = new Set();   // v9s: Kreuzungen mit ausgefallener Ampel (Einsatz "Ausfall Lichtzeichenanlage"): gelb blinkend
function sigPhase(J, p, t) {
  if (SIG_OFF.size && SIG_OFF.has(J)) return 3;
  const c = ((t / 1000) + (J * 7.919) % 40) % 40;
  if (p === 2) return c < 30 ? 0 : c < 33 ? 1 : 2;
  const g0 = p === 0 ? 0 : 20; const d = (c - g0 + 40) % 40;
  return d < 16 ? 0 : d < 19 ? 1 : 2;
}
const _sc = { on: [new THREE.Color('#ff2a2a'), new THREE.Color('#ffc21a'), new THREE.Color('#2bff5a')], off: [new THREE.Color('#3a0a0a'), new THREE.Color('#3a300a'), new THREE.Color('#0a3a14')] };
function updateSignals(t, force) {
  if (!SIG.red || !SIG.list) return;
  if (!force && (SIG.t = (SIG.t || 0) + 1) % 6) return;       // etwa 10x pro Sekunde reicht
  const L = SIG.list, R = SIG.m.red, Y = SIG.m.yellow, G = SIG.m.green; let ch = false;
  for (let i = 0; i < L.length; i++) {
    const p = L[i]; let ph = p.length > 5 ? sigPhase(p[4], p[5], t) : ((t / 1000) % 30 < 14 ? 0 : (t / 1000) % 30 < 17 ? 1 : 2);
    if (ph === 3) ph = (t % 1000) < 500 ? 3 : 4;
    if (ph === SIG.state[i]) continue; SIG.state[i] = ph; ch = true;
    R.setColorAt(i, ph === 2 ? _sc.on[0] : _sc.off[0]); Y.setColorAt(i, ph === 1 || ph === 3 ? _sc.on[1] : _sc.off[1]); G.setColorAt(i, ph === 0 ? _sc.on[2] : _sc.off[2]);
  }
  if (ch) for (const m of [R, Y, G]) m.instanceColor.needsUpdate = true;
}
// Haltelinien: Rotlicht-Verstoss des Spielers und Halt der NPCs
const SIGL = { grid: new Map(), prev: new Map(), edge: new Map() };
function initSigLines() {
  (W.sigs || []).forEach((s, i) => { const k = Math.floor(s[2] / 30) * 100000 + Math.floor(s[3] / 30); let l = SIGL.grid.get(k); if (!l) SIGL.grid.set(k, l = []); l.push(i); });
  for (const [e, d, sAl, J, p] of W.esig || []) { const k = e * 2 + (d > 0 ? 1 : 0); let l = SIGL.edge.get(k); if (!l) SIGL.edge.set(k, l = []); l.push([sAl, J, p]); }
}
function checkRedLight(t) {
  if (!W.sigs || !W.sigs.length) return;
  const cx = Math.floor(st.x / 30), cz = Math.floor(st.z / 30), sg = Math.sign(st.v) || 1, hx = -Math.sin(st.h) * sg, hz = -Math.cos(st.h) * sg;
  for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) for (const i of SIGL.grid.get((cx + a) * 100000 + cz + b) || []) {
    const [J, p, x, z, fx, fz, hw] = W.sigs[i]; const s = (st.x - x) * fx + (st.z - z) * fz, lat = (st.x - x) * fz - (st.z - z) * fx;
    const pr = SIGL.prev.get(i); SIGL.prev.set(i, s);
    if (pr === undefined || !(pr < 0 && s >= 0) || Math.abs(lat) > hw + 1.0 || hx * fx + hz * fz < 0.6 || Math.abs(st.v) < 1.5) continue;
    if (!siren && sigPhase(J, p, t) === 2 && sigPhase(J, p, t - 1000) === 2 && RULES.cool <= 0) ruleHit('A');
  }
  if (SIGL.prev.size > 400) SIGL.prev.clear();
}
function buildTrees() {
  const n = W.trees.length;
  const trunk = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.18, 0.25, 3, 5), new THREE.MeshLambertMaterial({ color: '#5a4332' }), n);
  const crown = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(2.6, 0), new THREE.MeshLambertMaterial({ color: '#4f7a35', flatShading: true }), n);
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), s = new THREE.Vector3(), v = new THREE.Vector3();
  W.trees.forEach(([x, z], i) => {
    const k = 0.8 + ((i * 7919) % 100) / 200;
    m.compose(v.set(x, 1.5 * k, z), q, s.set(k, k, k)); trunk.setMatrixAt(i, m);
    m.compose(v.set(x, 4.6 * k, z), q, s.set(k, k * 1.15, k)); crown.setMatrixAt(i, m);
  });
  scene.add(trunk, crown);
}
// ------------------------------------------------------------ Hilfen: Geometrien zusammenfuegen (mit Vertexfarben)
function colored(geo, col) {
  const g = geo.index ? geo.toNonIndexed() : geo; const n = g.attributes.position.count; const c = new THREE.Color(col);
  const a = new Float32Array(n * 3); for (let i = 0; i < n; i++) { a[3 * i] = c.r; a[3 * i + 1] = c.g; a[3 * i + 2] = c.b; }
  g.setAttribute('color', new THREE.BufferAttribute(a, 3)); if (g.attributes.uv) g.deleteAttribute('uv'); return g;
}
function merge(list) {
  let n = 0; for (const g of list) n += g.attributes.position.count;
  const P = new Float32Array(n * 3), N = new Float32Array(n * 3), C = new Float32Array(n * 3); let o = 0;
  for (const g of list) { if (!g.attributes.normal) g.computeVertexNormals(); P.set(g.attributes.position.array, o * 3); N.set(g.attributes.normal.array, o * 3); C.set(g.attributes.color.array, o * 3); o += g.attributes.position.count; }
  const m = new THREE.BufferGeometry(); m.setAttribute('position', new THREE.BufferAttribute(P, 3)); m.setAttribute('normal', new THREE.BufferAttribute(N, 3)); m.setAttribute('color', new THREE.BufferAttribute(C, 3)); return m;
}
const at = (g, x, y, z, ry = 0, rx = 0, rz = 0) => { g.rotateX(rx); g.rotateZ(rz); g.rotateY(ry); g.translate(x, y, z); return g; };

// ------------------------------------------------------------ Fremdverkehr (Pkw), ohne Kollision
// Modelle: Fahrtrichtung -z, Laenge entlang z. Karosserie (eingefaerbt je Fahrzeug) + Details (Glas, Raeder, Leuchten)
// v9z15 (Nutzer 21.12.: NPC-Autos verbessern, Low-Poly): Unterbau mit Radlaeufen (lackiert), eingezogene Fahrgastzelle mit Scheiben,
// Dach und Saeulen in Wagenfarbe, Raeder mit Felgen, Stossfaenger, Kuehlergrill, Scheinwerfer, Rueckleuchten, Spiegel, Kennzeichen.
// o: L Laenge, W Breite, H Dachhoehe, hb Gurtlinie, hf Haubenvorderkante, ht Heckhoehe, rg [Heckscheibe unten, oben] (Anteil von hinten),
// ws [Windschutzscheibe oben, unten], ax [Hinterachse, Vorderachse], r Radradius, c Bodenfreiheit, ti Einzug der Zelle oben
function carModel(o) {
  const { L, W, H, hb, hf, ht, rg, ws, ax, r, c = 0.17, ti = 0.13, boxy } = o;
  const PAINTV = '#ffffff', GL = '#1b232d', Z = l => L / 2 - l * L;   // Anteil von hinten -> z (Front bei -z)
  // Unterbau: Seitenprofil mit Radlaeufen, extrudiert
  const sh = new THREE.Shape(), ar = r + 0.06, pts = [];
  pts.push([0, c + 0.1], [0, ht - 0.06], [0.02 * L, ht], [rg[0] * L, hb], [ws[1] * L, hb], [0.96 * L, hf], [L, hf - 0.1], [L, c + 0.12], [0.985 * L, c]);
  for (const a of [ax[1], ax[0]]) { const cx = a * L; pts.push([cx + ar, c]); for (let k = 0; k <= 8; k++) { const t = k / 8 * Math.PI; pts.push([cx + Math.cos(t) * ar, r + Math.sin(t) * ar]); } pts.push([cx - ar, c]); }
  pts.push([0.015 * L, c]);
  pts.forEach(([l, h], i) => i ? sh.lineTo(l, h) : sh.moveTo(l, h));
  const lower = new THREE.ExtrudeGeometry(sh, { depth: W - 0.1, bevelEnabled: true, bevelSize: 0.05, bevelThickness: 0.05, bevelSegments: 1, curveSegments: 1 });
  lower.translate(0, 0, -(W - 0.1) / 2); lower.rotateY(Math.PI / 2); lower.translate(0, 0, L / 2);
  // Fahrgastzelle: Umriss (Heckscheibe unten -> oben -> Dach -> Windschutzscheibe -> unten), nach oben eingezogen
  const gl = [[rg[0], hb], [rg[1], H], [ws[0], H], [ws[1], hb]], half = h => W / 2 - 0.03 - (ti - 0.03) * (h - hb) / (H - hb);
  const P = [], C = [], tri = (a, b, d, col) => { for (const q of [a, b, d]) P.push(...q); const cc = new THREE.Color(col); for (let k = 0; k < 3; k++) C.push(cc.r, cc.g, cc.b); };
  const V = ([l, h], s) => [s * half(h), h, Z(l)];
  for (let i = 0; i < 4; i++) {   // Band: Heckscheibe, Dach, Windschutzscheibe, Boden (unsichtbar)
    const a = gl[i], b = gl[(i + 1) % 4]; if (i === 3) continue;
    const col = i === 1 ? PAINTV : GL;
    tri(V(a, -1), V(b, -1), V(b, 1), col); tri(V(a, -1), V(b, 1), V(a, 1), col);
  }
  for (const s of [-1, 1]) {   // Seitenscheiben
    const q = gl.map(p => V(p, s)); if (s > 0) { tri(q[0], q[1], q[2], GL); tri(q[0], q[2], q[3], GL); } else { tri(q[0], q[2], q[1], GL); tri(q[0], q[3], q[2], GL); }
  }
  const cab = new THREE.BufferGeometry(); cab.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); cab.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); cab.computeVertexNormals();
  // Saeulen in Wagenfarbe (B-Saeule, bei Kombi/SUV/Kompakt breite C-Saeule)
  const pill = [];
  for (const [lf, wdt] of [[Math.max(rg[1] + 0.12, ws[1] - 1.1 / L), 0.09], ...(o.cp ? [[o.cp, o.cpw || 0.18]] : [])]) for (const s of [-1, 1]) {
    const h0 = hb + 0.01, h1 = H - 0.01, g = new THREE.BufferGeometry(), x0 = s * (half(h0) + 0.008), x1 = s * (half(h1) + 0.008), z0 = Z(lf) - wdt / 2, z1 = Z(lf) + wdt / 2;
    const pp = [x0, h0, z0, x1, h1, z0, x1, h1, z1, x0, h0, z0, x1, h1, z1, x0, h0, z1]; if (s < 0) { for (let k = 0; k < 18; k += 9) { const t = pp.slice(k + 3, k + 6); pp.splice(k + 3, 3, ...pp.slice(k + 6, k + 9)); pp.splice(k + 6, 3, ...t); } }
    g.setAttribute('position', new THREE.Float32BufferAttribute(pp, 3)); g.computeVertexNormals(); pill.push(colored(g, PAINTV));
  }
  const ctr = new THREE.Vector3(0, (hb + H) / 2, Z((rg[0] + ws[1]) / 2));
  for (const g of [cab, ...pill]) {   // Dreiecke nach aussen drehen
    const A = g.attributes.position.array, a = new THREE.Vector3(), b = new THREE.Vector3(), d = new THREE.Vector3(), n = new THREE.Vector3();
    for (let i = 0; i < A.length; i += 9) { a.fromArray(A, i); b.fromArray(A, i + 3); d.fromArray(A, i + 6); n.subVectors(b, a).cross(d.clone().sub(a));
      const m = a.clone().add(b).add(d).multiplyScalar(1 / 3).sub(ctr); if (n.dot(m) < 0) for (let k = 0; k < 3; k++) { const t = A[i + 3 + k]; A[i + 3 + k] = A[i + 6 + k]; A[i + 6 + k] = t; } }
    g.computeVertexNormals();
  }
  const body = merge([colored(lower, PAINTV), cab, ...pill]);
  // Anbauteile ohne Lack
  const det = [];
  const tyre = new THREE.CylinderGeometry(r, r, 0.21, 14); tyre.rotateZ(Math.PI / 2);
  const rim = new THREE.CylinderGeometry(r * 0.62, r * 0.62, 0.215, 10); rim.rotateZ(Math.PI / 2);
  for (const sx of [-1, 1]) for (const a of ax) { det.push(colored(at(tyre.clone(), sx * (W / 2 - 0.12), r, Z(a)), '#141518')); det.push(colored(at(rim.clone(), sx * (W / 2 - 0.115), r, Z(a)), o.rim || '#a7adb4')); }
  const bump = (l, h0, h1, d) => det.push(colored(at(new THREE.BoxGeometry(W - 0.02, h1 - h0, d), 0, (h0 + h1) / 2, Z(l)), '#2a2d31'));
  bump(1, c + 0.02, c + 0.2, 0.12); bump(0, c + 0.02, c + 0.22, 0.12);
  const fz = Z(1) - 0.035, rz = Z(0) + 0.035, hl = hf - 0.17;
  det.push(colored(at(new THREE.BoxGeometry(W * 0.36, 0.12, 0.03), 0, hl - 0.02, fz), '#15181c'));   // Grill
  for (const sx of [-1, 1]) {
    det.push(colored(at(new THREE.BoxGeometry(0.34, 0.1, 0.03), sx * (W / 2 - 0.27), hl + 0.02, fz), '#eef2f4'));   // Scheinwerfer
    det.push(colored(at(new THREE.BoxGeometry(boxy ? 0.18 : 0.3, boxy ? 0.32 : 0.12, 0.03), sx * (W / 2 - (boxy ? 0.14 : 0.24)), (boxy ? ht - 0.55 : ht - 0.14), rz), '#a3121a'));   // Rueckleuchten
    det.push(colored(at(new THREE.BoxGeometry(0.06, 0.1, 0.16), sx * (half(hb) + 0.07), hb + 0.07, Z(ws[1]) + 0.12), '#1d1f22'));   // Spiegel
  }
  det.push(colored(at(new THREE.BoxGeometry(0.52, 0.11, 0.02), 0, c + 0.28, fz - 0.06), '#f2f2f2'), colored(at(new THREE.BoxGeometry(0.52, 0.11, 0.02), 0, c + 0.32, rz + 0.06), '#f2f2f2'));
  return { body, det: merge(det), L };
}
const CARMODELS = [   // 0 Kompakt (Golf), 1 Kombi (Passat Variant), 2 SUV (Tiguan), 3 Transporter (T6), 4 Limousine, 5 Kleinwagen (Polo/Up)
  carModel({ L: 4.26, W: 1.79, H: 1.45, hb: 0.98, hf: 0.86, ht: 1.02, rg: [0.03, 0.13], ws: [0.56, 0.74], ax: [0.16, 0.79], r: 0.31, cp: 0.17, cpw: 0.26 }),
  carModel({ L: 4.77, W: 1.83, H: 1.47, hb: 0.98, hf: 0.84, ht: 1.02, rg: [0.01, 0.06], ws: [0.59, 0.74], ax: [0.18, 0.79], r: 0.32, cp: 0.12, cpw: 0.14 }),
  carModel({ L: 4.51, W: 1.86, H: 1.66, hb: 1.12, hf: 1.0, ht: 1.15, rg: [0.03, 0.12], ws: [0.58, 0.73], ax: [0.17, 0.79], r: 0.35, c: 0.22, cp: 0.16, cpw: 0.24, rim: '#7f868d' }),
  carModel({ L: 4.90, W: 1.90, H: 1.97, hb: 1.10, hf: 1.02, ht: 1.92, rg: [0.0, 0.0], ws: [0.80, 0.86], ax: [0.15, 0.78], r: 0.34, c: 0.2, ti: 0.06, boxy: true, cp: 0.35, cpw: 0.6, rim: '#5f656c' }),
  carModel({ L: 4.75, W: 1.82, H: 1.43, hb: 0.96, hf: 0.82, ht: 1.0, rg: [0.13, 0.28], ws: [0.6, 0.74], ax: [0.18, 0.8], r: 0.32 }),
  carModel({ L: 3.98, W: 1.72, H: 1.47, hb: 0.97, hf: 0.86, ht: 1.0, rg: [0.03, 0.12], ws: [0.58, 0.75], ax: [0.15, 0.8], r: 0.3, cp: 0.16, cpw: 0.2 }),
];
// Lackfarben gewichtet: grau/schwarz/weiss ueberwiegen im deutschen Bestand
const PAINT = [['#5d6166', 26], ['#1d1f22', 24], ['#e9eaec', 19], ['#22406e', 10], ['#a9adb2', 9], ['#8e1d1f', 6], ['#2e4a35', 2], ['#7a5a3a', 2], ['#c9a227', 1], ['#e8eef4', 1]];
// Sonderrechte: Blaulicht mit Einsatzhorn ordnet an, dass alle anderen sofort freie Bahn schaffen (§ 38 Abs. 1 StVO).
// Fahrzeuge fahren rechts ran und halten, Radfahrer halten am Rand, Passanten bleiben stehen und treten zurueck.
const YLD = { on: false, still: 0, fx: 0, fz: -1 };
function updateYield(dt) {
  YLD.still = siren && Math.abs(st.v) < 1.5 ? YLD.still + dt : 0;
  YLD.on = siren && YLD.still < 6;   // steht der Streifenwagen laenger, rollt der Verkehr vorsichtig weiter
  YLD.fx = -Math.sin(st.h); YLD.fz = -Math.cos(st.h);
}
function mustYield(x, z, R) {
  if (!YLD.on) return false;
  const rx = x - st.x, rz = z - st.z; if (rx * rx + rz * rz > R * R) return false;
  return rx * YLD.fx + rz * YLD.fz > -6;   // vor oder neben dem Streifenwagen
}
// ------------------------------------------------------------ v9w5 (Nutzer 21:22): NPC-Dichte nach Bebauung und Verkehr
// Bisherige Anzahl (18 Autos, 34 Fussgaenger, 14 Raeder) = 80 % der vollsten Gegenden; dort hoechstens 125 %, auf dem Land deutlich weniger.
// Masse je 150-m-Zelle, gemittelt ueber 3 x 3 Zellen um den Wagen: Adressen (Bebauung) und Verkehrsgewicht der Strassen
// (Fahrstreifen x Tempo-Klasse, z. B. Autobahn voll, Wohnstrasse 1/8). Bezug: 97-%-Wert ueber alle bewohnten/befahrenen Zellen.
const DENS = { GC: 150, A: new Map(), T: new Map(), refA: 1, refT: 1, t: 0, f: [1, 1, 1] };
function initDensity() {
  const GC = DENS.GC, key = (x, z) => Math.floor(x / GC) * 100000 + Math.floor(z / GC), add = (M, k, v) => M.set(k, (M.get(k) || 0) + v);
  for (const n in W.addr || {}) for (const a of W.addr[n]) add(DENS.A, key(a[1], a[2]), 1);
  if (TRAFFIC.net) for (const e of TRAFFIC.net.E) {
    const w = (e.lanes || 1) * (e.v >= 22 ? 1 : e.v >= 16 ? 0.6 : e.v >= 12.5 ? 0.35 : e.v >= 8 ? 0.15 : 0.05), p = e.p;
    for (let i = 2; i < p.length; i += 2) add(DENS.T, key((p[i] + p[i - 2]) / 2, (p[i + 1] + p[i - 1]) / 2), w * Math.hypot(p[i] - p[i - 2], p[i + 1] - p[i - 1]));
  }
  const ref = M => { const v = []; for (const k of M.keys()) { const s = nb9(M, k); if (s > 0) v.push(s); } v.sort((a, b) => a - b); return v.length ? v[Math.floor(v.length * 0.97)] : 1; };
  DENS.refA = ref(DENS.A); DENS.refT = ref(DENS.T);
}
function nb9(M, k) { let s = 0; for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) s += M.get(k + a * 100000 + b) || 0; return s; }
function updateDensity(x, z) {
  const k = Math.floor(x / DENS.GC) * 100000 + Math.floor(z / DENS.GC);
  const fa = Math.min(1, nb9(DENS.A, k) / DENS.refA), ft = Math.min(1, nb9(DENS.T, k) / DENS.refT);
  DENS.f = [1.25 * Math.max(fa ** 0.8, ft ** 0.8, 0.12), 1.25 * Math.max(fa ** 0.9, 0.03), 1.25 * Math.max(fa ** 0.7, 0.1)];   // Autos, Fussgaenger, Raeder
  TRAFFIC.max = Math.min(TRAFFIC.cap, Math.round(TRAFFIC.base * DENS.f[0]));
  PEDS.max = Math.min(PEDS.cap, Math.round(PEDS.base * DENS.f[1]));
  BIKES.max = Math.min(BIKES.cap, Math.round(BIKES.base * DENS.f[2]));
}
function overMax(list, max, px, pz, rmin) {   // zu viele (Gegend wird leerer): je Bild hoechstens einen entfernten aus dem Blick nehmen
  if (list.length <= max) return;
  let bi = -1, bd = rmin; list.forEach((o, i) => { const d = Math.hypot(o.x - px, o.z - pz); if (d > bd) { bd = d; bi = i; } });
  if (bi >= 0) list.splice(bi, 1);
}
const TRAFFIC = { cars: [], max: 18, base: 18, cap: 23, mesh: [], net: null };   // v9k: 60 % von v9j (Nutzer: weniger Ablenkung); v9w5: max je nach Dichte (DENS)
function initTraffic() {
  if (!W.net || !W.net.length) return;
  const EH = W.eh || {};
  const E = W.net.map((e, k) => { const p = e.slice(6); const cum = [0]; for (let i = 2; i < p.length; i += 2) cum.push(cum[cum.length - 1] + Math.hypot(p[i] - p[i - 2], p[i + 1] - p[i - 1])); return { f: e[0], t: e[1], ow: e[2], cw: e[3], v: e[4] / 3.6, lanes: e[5], p, cum, L: cum[cum.length - 1], eh: EH[k] && EH[k].length === p.length / 2 ? EH[k] : null }; });
  const out = new Map(); const add = (n, x) => { let l = out.get(n); if (!l) out.set(n, l = []); l.push(x); };
  // v9l: Kanten mit Sperren aus OSM (Poller, Schranken, Tore) sind fuer Autos gesperrt (NPCs und Routenberechnung)
  // v9z12: Schranken (dritter Wert 1) oeffnen sich fuer den Streifenwagen: Kante nur fuer NPCs gesperrt (e.lg), Route darf durch
  if (W.bars && W.bars.length) {
    const bg = new Map(), BC = 40; for (const [x, z, lg] of W.bars) { const k = Math.floor(x / BC) * 100000 + Math.floor(z / BC); let l = bg.get(k); if (!l) bg.set(k, l = []); l.push([x, z, lg]); }
    for (const e of E) { const p = e.p; for (let i = 0; i < p.length && !e.blocked; i += 2) { const cx = Math.floor(p[i] / BC), cz = Math.floor(p[i + 1] / BC);
      for (let a = -1; a <= 1 && !e.blocked; a++) for (let b = -1; b <= 1 && !e.blocked; b++) for (const [x, z, lg] of bg.get((cx + a) * 100000 + cz + b) || []) {
        for (let j = 2; j < p.length; j += 2) { if (pdist(x, z, p[j - 2], p[j - 1], p[j], p[j + 1]) < 0.6) { if (lg === 1) e.lg = true; else e.blocked = true; break; } } if (e.blocked) break; } } }
  }
  E.forEach((e, i) => { if (e.blocked) return; add(e.f, [i, 1]); if (!e.ow) add(e.t, [i, -1]); });
  const grid = new Map(); const GC = 150;
  E.forEach((e, i) => { if (e.L < 15 || e.blocked) return; for (let k = 0; k < e.p.length; k += 2) { const key = Math.floor(e.p[k] / GC) * 100000 + Math.floor(e.p[k + 1] / GC); let l = grid.get(key); if (!l) grid.set(key, l = []); if (l[l.length - 1] !== i) l.push(i); } });
  TRAFFIC.net = { E, out, grid, GC };
  for (const m of CARMODELS) {
    const b = new THREE.InstancedMesh(m.body, new THREE.MeshPhongMaterial({ color: '#fff', shininess: 60, specular: '#666', vertexColors: true }), TRAFFIC.cap);
    const d = new THREE.InstancedMesh(m.det, new THREE.MeshLambertMaterial({ vertexColors: true }), TRAFFIC.cap);
    b.count = d.count = 0; b.frustumCulled = d.frustumCulled = false; b.castShadow = true; scene.add(b, d); TRAFFIC.mesh.push([b, d]);
  }
}
function edgePos(e, s, dir, off, outp) {   // Punkt und Richtung auf Kante bei Fahrstrecke s (in Fahrtrichtung)
  const d = dir > 0 ? s : e.L - s; const c = e.cum; let i = 1; while (i < c.length - 1 && c[i] < d) i++;
  const f = (d - c[i - 1]) / ((c[i] - c[i - 1]) || 1), p = e.p;
  const x0 = p[2 * i - 2], z0 = p[2 * i - 1], x1 = p[2 * i], z1 = p[2 * i + 1];
  let dx = (x1 - x0) * dir, dz = (z1 - z0) * dir; const l = Math.hypot(dx, dz) || 1; dx /= l; dz /= l;
  outp.x = x0 + (x1 - x0) * f - dz * off; outp.z = z0 + (z1 - z0) * f + dx * off; outp.dx = dx; outp.dz = dz;
  const eh = e.eh; outp.y = eh ? eh[i - 1] + (eh[i] - eh[i - 1]) * Math.max(0, Math.min(1, f)) : 0;   // v9t: Hoehe auf Bruecken/Rampen
  return outp;
}
function spawnCar(px, pz, rmin, rmax) {
  const { E, grid, GC } = TRAFFIC.net;
  for (let tries = 0; tries < 25; tries++) {
    const a = Math.random() * Math.PI * 2, r = rmin + Math.random() * (rmax - rmin);
    const x = px + Math.cos(a) * r, z = pz + Math.sin(a) * r;
    const l = grid.get(Math.floor(x / GC) * 100000 + Math.floor(z / GC)); if (!l || !l.length) continue;
    const i = l[Math.floor(Math.random() * l.length)], e = E[i];
    if (e.lg) continue;                                                 // v9z12: hinter Schranken keine NPC-Autos
    if (e.v < 3 && Math.random() < 0.8) continue;                       // Spielstrassen kaum befahren
    if (e.v < 9 && e.lanes < 2 && Math.random() < 0.5) continue;        // Wohnstrassen weniger Verkehr als Hauptstrassen
    const dir = e.ow ? 1 : (Math.random() < 0.5 ? 1 : -1);
    let pk = Math.random() * 100, col = PAINT[0][0]; for (const [c, w] of PAINT) { if ((pk -= w) < 0) { col = c; break; } }
    const rm = Math.random(), model = rm < 0.07 ? 3 : rm < 0.27 ? 2 : rm < 0.47 ? 1 : rm < 0.70 ? 0 : rm < 0.84 ? 5 : 4;   // v9z15: sechs Bauformen
    return { e: i, dir, s: Math.random() * e.L, v: e.v * 0.6, vf: 0.85 + Math.random() * 0.25, col: new THREE.Color(col), model, x: 0, z: 0, h: 0, lane: 0 };
  }
  return null;
}
const _ep = {}; const _m0 = new THREE.Matrix4().makeScale(0, 0, 0), _m4 = new THREE.Matrix4(), _q = new THREE.Quaternion(), _v3 = new THREE.Vector3(), _one = new THREE.Vector3(1, 1, 1), _ay = new THREE.Vector3(0, 1, 0);
function updateTraffic(dt, px, pz) {
  const T = TRAFFIC; if (!T.net) return; const { E, out } = T.net;
  T.cars = T.cars.filter(c => Math.hypot(c.x - px, c.z - pz) < 520);
  overMax(T.cars, T.max, px, pz, 140);
  let guard = 0; while (T.cars.length < T.max && guard++ < (T.warm ? 4 : 40)) { const c = spawnCar(px, pz, T.warm ? 300 : 25, T.warm ? 480 : 450); if (c) T.cars.push(c); }
  if (T.cars.length >= T.max * 0.6) T.warm = true;
  const counts = [0, 0, 0, 0];
  // v9s: Autos am Einsatzort stehen schon bei der Anfahrt; NPCs fahren langsam links daran vorbei statt hindurch
  const OB = []; for (const B of [ACT.scene, ACT.prep]) for (const o of B.props) if (o.userData.obst) OB.push(o.position);
  for (const c of T.cars) {
    let e = E[c.e];
    // Abstand zum Vordermann auf derselben Kante / zum Streifenwagen
    let lead = 1e9;
    for (const o of T.cars) if (o !== c && o.e === c.e && o.dir === c.dir && o.s > c.s) lead = Math.min(lead, o.s - c.s);
    const ahead = Math.hypot(c.x + (c.dx || 0) * 7 - px, c.z + (c.dz || 0) * 7 - pz);
    // v9k: frueher Platz machen (Nutzer): ab 130 m rechts ran und langsamer, ab 70 m anhalten; Reaktionszeit 0,3-1 s
    const y = mustYield(c.x, c.z, 130); if (y) { if (!(c.yt > 0)) c.yr = 0.3 + Math.random() * 0.7; c.yt = 1.2 + Math.random() * 1.5; } else if (c.yt > 0) c.yt -= dt;
    if (c.yr > 0) c.yr -= dt;
    const yl = (y || c.yt > 0) && !(c.yr > 0);
    let vt = lead < 9 || ahead < 4.5 ? 0 : lead < 20 ? e.v * c.vf * (lead - 9) / 11 : e.v * c.vf;
    // v9m: an roter (und spaet an gelber) Ampel vor der Haltelinie halten
    const sl = SIGL.edge.get(c.e * 2 + (c.dir > 0 ? 1 : 0));
    if (sl) for (const [sAl, J, p] of sl) { const ds = sAl - c.s; if (ds < -0.3 || ds > 45) continue; const ph = sigPhase(J, p, NOW); if (ph === 2 || (ph === 1 && ds > 6)) vt = Math.min(vt, Math.max(0, (ds - 1.5) * 0.9)); else if (ph === 3 && ds < 30) vt = Math.min(vt, 3.5); }
    if (yl) vt = Math.min(vt, !YLD.on ? 2 : Math.hypot(c.x - px, c.z - pz) < 70 ? 0 : 4);
    if (c.stun > 0) { c.stun -= dt; vt = 0; }   // v9z15: nach einem Stoss kurz stehen bleiben
    if (c.kvx || c.kvz || c.kw || c.kx || c.kz || c.kh) {   // weggerutscht: ausrollen, dann langsam zurueck in die Spur
      c.kx = (c.kx || 0) + (c.kvx || 0) * dt; c.kz = (c.kz || 0) + (c.kvz || 0) * dt; c.kh = (c.kh || 0) + (c.kw || 0) * dt;
      const fr = Math.exp(-dt * 2.2); c.kvx = (c.kvx || 0) * fr; c.kvz = (c.kvz || 0) * fr; c.kw = (c.kw || 0) * Math.exp(-dt * 2.8);
      if (Math.hypot(c.kvx, c.kvz) < 0.05) c.kvx = c.kvz = 0; if (Math.abs(c.kw) < 0.01) c.kw = 0;
      if (!(c.stun > 0) && !c.kvx && !c.kvz) { const rc = Math.exp(-dt * 0.7); c.kx *= rc; c.kz *= rc; c.kh *= rc; if (Math.hypot(c.kx, c.kz) < 0.03 && Math.abs(c.kh) < 0.01) c.kx = c.kz = c.kh = 0; }
    }
    let poT = 0; const po0 = c.po || 0;
    if (OB.length && c.dx !== undefined) for (const o of OB) {
      const rx = o.x - c.x, rz = o.z - c.z, al = rx * c.dx + rz * c.dz; if (al < -6 || al > 30) continue;
      const lb = -rx * c.dz + rz * c.dx + po0;   // Abstand rechts von der eigenen Spur (ohne Ausweichen)
      if (Math.abs(lb) < 2.2) { poT = Math.min(poT, lb - 2.5); if (al < 22) vt = Math.min(vt, Math.abs(po0 - poT) > 0.8 && al < 8 ? 1.5 : 4.5); }
    }
    c.v += Math.max(-(yl ? 5 : 7) * dt, Math.min(2.2 * dt, vt - c.v));
    c.s += c.v * dt;
    while (c.s > e.L) {
      c.s -= e.L; const end = c.dir > 0 ? e.t : e.f;
      let nx = (out.get(end) || []).filter(([i, d]) => !(i === c.e && d === -c.dir) && turnOk(c.e, i) && !E[i].lg);   // v9l: Abbiegeverbote auch fuer NPCs
      if (!nx.length) nx = [[c.e, -c.dir]];
      const pick = nx[Math.floor(Math.random() * nx.length)]; c.e = pick[0]; c.dir = pick[1]; e = E[c.e];
    }
    const off = e.ow ? (e.lanes > 1 ? e.cw / 2 - e.cw / e.lanes / 2 : 0) : Math.min(e.cw / 4, 2.2);
    const yoT = yl ? Math.max(0, e.cw / 2 - 0.6 - off) : 0, yo0 = c.yo || 0;   // an den rechten Rand
    c.yo = yo0 + Math.max(-1.0 * dt, Math.min(1.0 * dt, yoT - yo0));
    c.po = po0 + Math.max(-1.3 * dt, Math.min(1.3 * dt, poT - po0));
    edgePos(e, c.s, c.dir, off + c.yo + c.po, _ep);
    const yaw = dt > 0 ? Math.max(-0.35, Math.min(0.35, Math.atan2((c.yo + c.po - yo0 - po0) / dt, Math.max(c.v, 1.5)))) : 0;
    const h = Math.atan2(-_ep.dx, -_ep.dz) - yaw; let dh = h - c.h; dh = Math.atan2(Math.sin(dh), Math.cos(dh));
    c.h += c.x === 0 ? dh : dh * Math.min(1, dt * 7); c.x = _ep.x; c.z = _ep.z; c.dx = _ep.dx; c.dz = _ep.dz;
    const [b, d] = T.mesh[c.model], k = counts[c.model]++;
    _q.setFromAxisAngle(_ay, c.h + (c.kh || 0)); _m4.compose(_v3.set(c.x + (c.kx || 0), 0.08 + (_ep.y || 0), c.z + (c.kz || 0)), _q, _one);
    b.setMatrixAt(k, _m4); d.setMatrixAt(k, _m4); b.setColorAt(k, c.col);
  }
  T.mesh.forEach(([b, d], i) => { b.count = d.count = counts[i]; b.instanceMatrix.needsUpdate = d.instanceMatrix.needsUpdate = true; if (b.instanceColor) b.instanceColor.needsUpdate = true; });
}

// ------------------------------------------------------------ Fussgaenger auf Gehwegen (Dichte nach Belebtheit), ohne Kollision
const PEDS = { list: [], max: 34, base: 34, cap: 43, lines: new Map(), mesh: null };   // v9k: 60 % von v9j; v9w5: max je nach Dichte
// v9z15 (Nutzer 21.12.: NPC-Modelle verbessern, weiter Low-Poly): Rumpf mit Schultern und Taille, Becken, Hals, Kopf mit Nase,
// Haare (kurz/lang), Arme schwingen gegenlaeufig zu den Beinen, Schuhe
function taperBox(wb, wt, h, db, dtp, y0) {   // Quader, unten wb x db, oben wt x dtp, von y0 bis y0 + h
  const g = new THREE.BoxGeometry(1, h, 1), P = g.attributes.position;
  for (let i = 0; i < P.count; i++) { const top = P.getY(i) > 0; P.setX(i, P.getX(i) * (top ? wt : wb)); P.setZ(i, P.getZ(i) * (top ? dtp : db)); P.setY(i, P.getY(i) + h / 2 + y0); }
  g.computeVertexNormals(); return g;
}
function initPeds() {
  const N = PEDS.cap;
  const torso = merge([colored(taperBox(0.33, 0.42, 0.52, 0.2, 0.23, 0.92), '#fff'), colored(at(new THREE.BoxGeometry(0.40, 0.08, 0.22), 0, 1.47, 0), '#fff')]);
  const hip = colored(taperBox(0.34, 0.32, 0.17, 0.22, 0.2, 0.80), '#fff');
  const head = merge([colored(at(new THREE.CylinderGeometry(0.055, 0.06, 0.12, 6), 0, 1.54, 0), '#fff'), colored(at(new THREE.SphereGeometry(0.115, 10, 8), 0, 1.66, 0), '#fff'),
    colored(at(new THREE.BoxGeometry(0.035, 0.05, 0.05), 0, 1.65, -0.115), '#fff')]);
  const hairS = colored(at(new THREE.SphereGeometry(0.125, 10, 6, 0, Math.PI * 2, 0, Math.PI * 0.55), 0, 1.675, 0.012), '#fff');
  const hairL = merge([hairS.clone(), colored(at(new THREE.BoxGeometry(0.25, 0.30, 0.1), 0, 1.55, 0.08), '#fff')]);
  const leg = merge([colored(at(taperBox(0.12, 0.155, 0.86, 0.13, 0.17, -0.86), 0, 0, 0), '#fff'), colored(at(new THREE.BoxGeometry(0.13, 0.08, 0.27), 0, -0.84, -0.05), '#3a3a3a')]);
  const arm = merge([colored(at(taperBox(0.085, 0.11, 0.58, 0.09, 0.12, -0.58), 0, 0, 0), '#fff'), colored(at(new THREE.BoxGeometry(0.075, 0.09, 0.08), 0, -0.62, 0), '#e8c2a0')]);
  const mk = (g) => { const m = new THREE.InstancedMesh(g, new THREE.MeshLambertMaterial({ vertexColors: true }), N); m.count = 0; m.frustumCulled = false; m.castShadow = true; scene.add(m); return m; };
  PEDS.mesh = { torso: mk(torso), hip: mk(hip), head: mk(head), hairS: mk(hairS), hairL: mk(hairL), legL: mk(leg), legR: mk(leg), armL: mk(arm), armR: mk(arm) };
}
const TOPS = ['#2b3a55', '#7a2630', '#3c5a3a', '#d8d4cb', '#1f1f22', '#b6883a', '#5b6f8a', '#8a4f7a', '#e2e2e2', '#33506e', '#a33f2c', '#6b6b6b'];
const PANTS = ['#262a33', '#3b4b66', '#1c1c1e', '#5a5146', '#6d7480', '#2f3b52'];
const SKIN = ['#f1c9a5', '#e0ac85', '#c68863', '#8d5a3b', '#f5d6bd', '#b97b56'];
function spawnPed(px, pz, rmin, rmax) {
  const cand = []; let tot = 0;
  for (const [key, lines] of PEDS.lines) {
    const [, ti, tj] = key.split('_').map(Number), [cx, cz] = tileCenter(ti, tj);
    if (Math.abs(cx - px) > rmax + 520 || Math.abs(cz - pz) > rmax + 520) continue;
    for (const l of lines) {
    const L = l.len; let near = false;
    for (let i = 1; i < l.length; i += 6) { const dd = Math.hypot(l[i] - px, l[i + 1] - pz); if (dd > rmin && dd < rmax) { near = true; break; } }
    if (!near) continue; const w = Math.abs(l[0]) * Math.min(L, 120); cand.push([w, l]); tot += w;
  } }
  if (!cand.length) return null;
  let r = Math.random() * tot, l = cand[0][1]; for (const [w, q] of cand) { if ((r -= w) < 0) { l = q; break; } }
  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  return { l, s: Math.random() * l.len, dir: Math.random() < 0.5 ? 1 : -1, v: 1.15 + Math.random() * 0.45, off: (Math.random() - 0.5) * 1.2,
    ph: Math.random() * 6, top: new THREE.Color(pick(TOPS)), pants: new THREE.Color(pick(PANTS)), skin: new THREE.Color(pick(SKIN)), sc: 0.9 + Math.random() * 0.2, x: 0, z: 0, h: 0, wait: 0,
    hair: new THREE.Color(pick(HAIR)), long: Math.random() < 0.38 };
}
function addTileWalk(key, lines) {
  for (const l of lines) { let L = 0; const c = [0]; for (let i = 3; i < l.length; i += 2) { L += Math.hypot(l[i] - l[i - 2], l[i + 1] - l[i - 1]); c.push(L); } l.len = L; l.cum = c; }
  PEDS.lines.set(key, lines.filter(l => l.len > 4));
}
function updatePeds(dt, px, pz, t) {
  const P = PEDS; if (!P.mesh) return;
  P.list = P.list.filter(p => Math.hypot(p.x - px, p.z - pz) < 260 && P.lines.size);
  overMax(P.list, P.max, px, pz, 90);
  let g = 0; while (P.list.length < P.max && g++ < (P.warm ? 3 : 40)) { const p = spawnPed(px, pz, P.warm ? 150 : 5, 240); if (p) P.list.push(p); else break; }
  if (P.list.length >= P.max * 0.7) P.warm = true;
  const M = P.mesh; let k = 0; const m = _m4, q = _q, v = _v3, sc = new THREE.Vector3(), e = new THREE.Euler();
  for (const p of P.list) {
    const y = mustYield(p.x, p.z, 70);   // v9k: frueher (vorher 45 m) if (y) p.yt = 1.5 + Math.random() * 2; else if (p.yt > 0) p.yt -= dt;
    const yl = y || p.yt > 0, kn = knockStep(p, dt);
    if (yl || kn) { } else if (p.wait > 0) p.wait -= dt; else { p.s += p.v * dt * p.dir; p.ph += dt * p.v * 5.2; }
    if (p.s > p.l.len || p.s < 0) { p.dir *= -1; p.s = Math.max(0, Math.min(p.l.len, p.s)); if (Math.random() < 0.3) p.wait = 1 + Math.random() * 4; }
    const l = p.l, c = l.cum; let i = 1; while (i < c.length - 1 && c[i] < p.s) i++;
    const f = (p.s - c[i - 1]) / ((c[i] - c[i - 1]) || 1);
    const x0 = l[2 * i - 1], z0 = l[2 * i], x1 = l[2 * i + 1], z1 = l[2 * i + 2];
    let dx = (x1 - x0) * p.dir, dz = (z1 - z0) * p.dir; const ll = Math.hypot(dx, dz) || 1; dx /= ll; dz /= ll;
    const bx = x0 + (x1 - x0) * f, bz = z0 + (z1 - z0) * f;
    if (yl && !p.ys) p.ys = ((bx - st.x) * -dz + (bz - st.z) * dx) >= 0 ? 1 : -1;   // weg vom Streifenwagen
    const yo0 = p.yo || 0, yoT = yl ? p.ys * 0.9 : 0; p.yo = yo0 + Math.max(-1.2 * dt, Math.min(1.2 * dt, yoT - yo0)); if (!yl && !p.yo) p.ys = 0;
    p.x = bx - dz * (p.off + p.yo) + (p.kx || 0); p.z = bz + dx * (p.off + p.yo) + (p.kz || 0);
    const h = yl ? Math.atan2(-(st.x - p.x), -(st.z - p.z)) : Math.atan2(-dx, -dz);   // beim Ausweichen zum Wagen schauen
    let dh = Math.atan2(Math.sin(h - p.h), Math.cos(h - p.h)); if (!kn) p.h += Math.abs(dh) > 2.5 && !yl ? dh : dh * Math.min(1, dt * 6);
    const still = p.wait > 0 || yl || kn, sw = still ? 0 : Math.sin(p.ph) * 0.45, bob = still ? 0 : Math.abs(Math.cos(p.ph)) * 0.03;
    q.setFromAxisAngle(_ay, p.h); sc.set(p.sc, p.sc, p.sc);
    const py = LEVG.size ? surfAt(p.x, p.z, l[0] < 0 ? 1e3 : -1e3) : 0, yb = 0.13 + bob + (Math.abs(py) > 0.05 ? py + 0.07 : 0);   // v9t
    m.compose(v.set(p.x, yb, p.z), q, sc); fallMat(m, p, p.x, yb, p.z, false); M.torso.setMatrixAt(k, m); M.head.setMatrixAt(k, m); M.hip.setMatrixAt(k, m);
    if (p.long) { M.hairL.setMatrixAt(k, m); M.hairS.setMatrixAt(k, _m0); } else { M.hairS.setMatrixAt(k, m); M.hairL.setMatrixAt(k, _m0); }
    M.torso.setColorAt(k, p.top); M.head.setColorAt(k, p.skin); M.hip.setColorAt(k, p.pants); M.legL.setColorAt(k, p.pants); M.legR.setColorAt(k, p.pants);
    M.hairS.setColorAt(k, p.hair); M.hairL.setColorAt(k, p.hair); M.armL.setColorAt(k, p.top); M.armR.setColorAt(k, p.top);
    for (const [leg, s, side, y0, ax] of [[M.legL, sw, -0.09, 0.88, 0], [M.legR, -sw, 0.09, 0.88, 0], [M.armL, -sw * 0.8, -0.25, 1.44, 0.08], [M.armR, sw * 0.8, 0.25, 1.44, -0.08]]) {
      q.setFromEuler(e.set(s, p.h, ax, 'YXZ')); const hx = Math.cos(p.h) * side * p.sc, hz = -Math.sin(p.h) * side * p.sc;
      m.compose(v.set(p.x + hx, yb + y0 * p.sc, p.z + hz), q, sc); fallMat(m, p, p.x, yb, p.z, false); leg.setMatrixAt(k, m);
    }
    k++;
  }
  for (const im of Object.values(M)) { im.count = k; im.instanceMatrix.needsUpdate = true; if (im.instanceColor) im.instanceColor.needsUpdate = true; }
}

// ------------------------------------------------------------ Radverkehr (Muenster: sehr hoher Radanteil), auf Radwegen (OSM highway=cycleway) und am Fahrbahnrand, ohne Kollision
const BIKES = { list: [], max: 14, base: 14, cap: 18, lines: new Map(), mesh: null, nb: new Set() };   // v9k: 60 % von v9j; v9w5: max je nach Dichte
const FRAMECOL = ['#1d1f22', '#2a4d7a', '#7a2626', '#d9d9d6', '#3d5a3d', '#6b6b6b', '#1f5f5f', '#8a6d3b'];
function initBikes() {
  BIKES.nb = new Set(W.netnb || []);   // v9w5: Autobahn, Kraftfahrstrasse, bicycle=no/use_sidepath: keine Radfahrer
  // v9z15: Hollandrad (Muenster): tiefer Einstieg, Schutzbleche, Kettenkasten, Gepaecktraeger, Speichen; Fahrer mit Armen am Lenker und Haaren
  const N = BIKES.cap, wheel = new THREE.TorusGeometry(0.33, 0.026, 5, 20); wheel.rotateY(Math.PI / 2);
  const spokes = z => [0, 1, 2, 3].map(k => colored(at(new THREE.BoxGeometry(0.008, 0.62, 0.008), 0, 0.35, z, 0, k * Math.PI / 4), '#8d9399'));
  const fender = z => { const f = new THREE.TorusGeometry(0.36, 0.03, 3, 10, Math.PI * 0.62); f.rotateZ(Math.PI * 0.19); f.rotateY(Math.PI / 2); f.translate(0, 0.35, z); return colored(f, '#1b1c1e'); };
  const wheels = merge([colored(at(wheel.clone(), 0, 0.35, -0.52), '#141414'), colored(at(wheel.clone(), 0, 0.35, 0.52), '#141414'), ...spokes(-0.52), ...spokes(0.52),
    colored(at(new THREE.CylinderGeometry(0.035, 0.035, 0.07, 8), 0, 0.35, -0.52, 0, 0, Math.PI / 2), '#9aa0a6'), colored(at(new THREE.CylinderGeometry(0.035, 0.035, 0.07, 8), 0, 0.35, 0.52, 0, 0, Math.PI / 2), '#9aa0a6'),
    fender(-0.52), fender(0.52), colored(at(new THREE.BoxGeometry(0.04, 0.12, 0.5), 0.05, 0.38, 0.27), '#1b1c1e'),   // Kettenkasten
    colored(at(new THREE.BoxGeometry(0.12, 0.05, 0.25), 0, 0.97, 0.18), '#2a2018'), colored(at(new THREE.BoxGeometry(0.56, 0.03, 0.03), 0, 1.08, -0.36), '#202020'),
    colored(at(new THREE.BoxGeometry(0.05, 0.05, 0.1), -0.27, 1.08, -0.31), '#202020'), colored(at(new THREE.BoxGeometry(0.05, 0.05, 0.1), 0.27, 1.08, -0.31), '#202020'),
    colored(at(new THREE.BoxGeometry(0.08, 0.07, 0.06), 0, 0.82, -0.5), '#e8e3c8'), colored(at(new THREE.BoxGeometry(0.07, 0.045, 0.03), 0, 0.70, 0.745), '#b0141c')]);
  const tube = (x0, y0, z0, x1, y1, z1, r = 0.045) => { const l = Math.hypot(y1 - y0, z1 - z0), g = new THREE.BoxGeometry(r, l, r); g.rotateX(Math.atan2(z1 - z0, y1 - y0)); g.translate(0, (y0 + y1) / 2, (z0 + z1) / 2); return colored(g, '#fff'); };
  const frame = merge([tube(0, 0.9, -0.40, 0, 0.62, -0.26), tube(0, 0.62, -0.26, 0, 0.42, 0.06), tube(0, 0.42, 0.06, 0, 0.93, 0.17), tube(0, 0.35, -0.52, 0, 0.92, -0.42, 0.04),
    tube(0, 0.92, -0.42, 0, 1.06, -0.36, 0.035), tube(0, 0.4, 0.05, 0, 0.35, 0.52, 0.035), tube(0, 0.86, 0.15, 0, 0.36, 0.52, 0.03),
    colored(at(new THREE.BoxGeometry(0.16, 0.025, 0.46), 0, 0.74, 0.5), '#fff'), tube(0, 0.74, 0.7, 0, 0.36, 0.56, 0.025)]);   // Gepaecktraeger
  const top = merge([colored(at(taperBox(0.32, 0.4, 0.56, 0.2, 0.22, 0), 0, 1.02, 0.13, 0, -0.28), '#fff'),
    colored(at(new THREE.BoxGeometry(0.09, 0.5, 0.1), -0.22, 1.27, -0.12, 0, 0.95), '#fff'), colored(at(new THREE.BoxGeometry(0.09, 0.5, 0.1), 0.22, 1.27, -0.12, 0, 0.95), '#fff')]);
  const head = merge([colored(at(new THREE.SphereGeometry(0.115, 10, 8), 0, 1.72, -0.04), '#fff'), colored(at(new THREE.CylinderGeometry(0.05, 0.055, 0.1, 6), 0, 1.6, 0.0), '#fff')]);
  const hair = colored(at(new THREE.SphereGeometry(0.123, 10, 6, 0, Math.PI * 2, 0, Math.PI * 0.55), 0, 1.735, -0.03), '#fff');
  const leg = merge([colored(taperBox(0.12, 0.15, 0.78, 0.13, 0.16, -0.78), '#fff'), colored(at(new THREE.BoxGeometry(0.12, 0.07, 0.24), 0, -0.78, -0.04), '#3a3a3a')]);
  const mk = (g, col) => { const m = new THREE.InstancedMesh(g, new THREE.MeshLambertMaterial({ vertexColors: true }), N); m.count = 0; m.frustumCulled = false; m.castShadow = true; scene.add(m); return m; };
  BIKES.mesh = { wheels: mk(wheels), frame: mk(frame), top: mk(top), head: mk(head), hair: mk(hair), legL: mk(leg), legR: mk(leg) };
}
function addTileBike(key, lines) {
  for (const l of lines) { let L = 0; const c = [0]; for (let i = 3; i < l.length; i += 2) { L += Math.hypot(l[i] - l[i - 2], l[i + 1] - l[i - 1]); c.push(L); } l.len = L; l.cum = c; }
  BIKES.lines.set(key, lines.filter(l => l.len > 8));
}
function spawnBike(px, pz, rmin, rmax) {
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const look = { top: new THREE.Color(pick(TOPS)), pants: new THREE.Color(pick(PANTS)), skin: new THREE.Color(pick(SKIN)), frame: new THREE.Color(pick(FRAMECOL)), v: 4.0 + Math.random() * 2.2, ph: Math.random() * 6, x: 0, z: 0, h: 0, hair: new THREE.Color(pick(HAIR)) };
  if (Math.random() < 0.55) {   // Radweg
    const cand = []; let tot = 0;
    for (const [key, lines] of BIKES.lines) {
      const [, ti, tj] = key.split('_').map(Number), [cx, cz] = tileCenter(ti, tj);
      if (Math.abs(cx - px) > rmax + 520 || Math.abs(cz - pz) > rmax + 520) continue;
      for (const l of lines) { for (let i = 1; i < l.length; i += 6) { const dd = Math.hypot(l[i] - px, l[i + 1] - pz); if (dd > rmin && dd < rmax) { const w = (2 + Math.abs(l[0])) * Math.min(l.len, 150); cand.push([w, l]); tot += w; break; } } }
    }
    if (cand.length) {
      let r = Math.random() * tot, l = cand[0][1]; for (const [w, q] of cand) { if ((r -= w) < 0) { l = q; break; } }
      return Object.assign(look, { l, s: Math.random() * l.len, dir: Math.random() < 0.5 ? 1 : -1 });
    }
  }
  if (!TRAFFIC.net) return null;   // sonst am rechten Fahrbahnrand im Strassennetz
  const { E, grid, GC } = TRAFFIC.net;
  for (let tries = 0; tries < 15; tries++) {
    const a = Math.random() * Math.PI * 2, r = rmin + Math.random() * (rmax - rmin), x = px + Math.cos(a) * r, z = pz + Math.sin(a) * r;
    const g = grid.get(Math.floor(x / GC) * 100000 + Math.floor(z / GC)); if (!g || !g.length) continue;
    const i = g[Math.floor(Math.random() * g.length)], e = E[i]; if (e.v > 16 || BIKES.nb.has(i) || e.lg) continue;   // nicht auf Schnellstrassen
    return Object.assign(look, { e: i, s: Math.random() * e.L, dir: e.ow ? 1 : (Math.random() < 0.5 ? 1 : -1) });
  }
  return null;
}
function updateBikes(dt, px, pz) {
  const B = BIKES; if (!B.mesh) return;
  B.list = B.list.filter(b => Math.hypot(b.x - px, b.z - pz) < 300 && (!b.l || [...B.lines.values()].some(ls => ls.includes(b.l))));
  overMax(B.list, B.max, px, pz, 110);
  let g = 0; while (B.list.length < B.max && g++ < (B.warm ? 2 : 30)) { const b = spawnBike(px, pz, B.warm ? 170 : 10, 280); if (b) B.list.push(b); else break; }
  if (B.list.length >= B.max * 0.7) B.warm = true;
  const M = B.mesh, m = _m4, q = _q, v = _v3, e = new THREE.Euler(); let k = 0;
  for (const b of B.list) {
    const y = mustYield(b.x, b.z, 100);   // v9k: frueher (vorher 55 m) if (y) b.yt = 1 + Math.random() * 1.5; else if (b.yt > 0) b.yt -= dt;
    const yl = y || b.yt > 0, kn = knockStep(b, dt); if (b.cv === undefined) b.cv = b.v;
    b.cv += Math.max(-3.5 * dt, Math.min(1.2 * dt, (yl ? 0 : b.v) - b.cv)); if (kn) b.cv = 0;
    b.ph += dt * b.cv * 1.6;
    let x, z, dx, dz, by = 0;
    if (b.l) {
      b.s += b.cv * dt * b.dir;
      if (b.s > b.l.len || b.s < 0) { b.dir *= -1; b.s = Math.max(0, Math.min(b.l.len, b.s)); }
      const l = b.l, c = l.cum; let i = 1; while (i < c.length - 1 && c[i] < b.s) i++;
      const f = (b.s - c[i - 1]) / ((c[i] - c[i - 1]) || 1), x0 = l[2 * i - 1], z0 = l[2 * i], x1 = l[2 * i + 1], z1 = l[2 * i + 2];
      dx = (x1 - x0) * b.dir; dz = (z1 - z0) * b.dir; const ll = Math.hypot(dx, dz) || 1; dx /= ll; dz /= ll;
      x = x0 + (x1 - x0) * f - dz * 0.55; z = z0 + (z1 - z0) * f + dx * 0.55;   // rechts fahren
      if (LEVG.size) by = surfAt(x, z, l[0] < 0 ? 1e3 : -1e3);
    } else {
      const { E, out } = TRAFFIC.net; let ed = E[b.e]; b.s += b.cv * dt;
      while (b.s > ed.L) {
        b.s -= ed.L; const end = b.dir > 0 ? ed.t : ed.f;
        let nx = (out.get(end) || []).filter(([i, d]) => !(i === b.e && d === -b.dir) && E[i].v <= 16 && !BIKES.nb.has(i) && !E[i].lg); if (!nx.length) nx = [[b.e, -b.dir]];
        const pk = nx[Math.floor(Math.random() * nx.length)]; b.e = pk[0]; b.dir = pk[1]; ed = E[b.e];
      }
      const yo0 = b.yo || 0; b.yo = yo0 + Math.max(-0.6 * dt, Math.min(0.6 * dt, (yl ? 0.35 : 0) - yo0));
      edgePos(ed, b.s, b.dir, (ed.ow ? ed.cw / 2 - 0.8 : ed.cw / 2 - 0.7) + b.yo, _ep); x = _ep.x; z = _ep.z; dx = _ep.dx; dz = _ep.dz; by = _ep.y || 0;
    }
    const h = Math.atan2(-dx, -dz); let dh = Math.atan2(Math.sin(h - b.h), Math.cos(h - b.h)); if (!kn) b.h += (b.x === 0 || Math.abs(dh) > 2.5) ? dh : dh * Math.min(1, dt * 5);
    b.x = x + (b.kx || 0); b.z = z + (b.kz || 0);
    q.setFromAxisAngle(_ay, b.h); m.compose(v.set(b.x, 0.1 + by, b.z), q, _one); fallMat(m, b, b.x, by, b.z, true);
    M.wheels.setMatrixAt(k, m); M.frame.setMatrixAt(k, m); M.top.setMatrixAt(k, m); M.head.setMatrixAt(k, m); M.hair.setMatrixAt(k, m);
    M.frame.setColorAt(k, b.frame); M.top.setColorAt(k, b.top); M.head.setColorAt(k, b.skin); M.hair.setColorAt(k, b.hair); M.legL.setColorAt(k, b.pants); M.legR.setColorAt(k, b.pants);
    const sw = Math.sin(b.ph) * 0.45;
    for (const [leg, s, side] of [[M.legL, sw, -0.11], [M.legR, -sw, 0.11]]) {
      q.setFromEuler(e.set(0.35 + s, b.h, 0, 'YXZ')); const hx = Math.cos(b.h) * side, hz = -Math.sin(b.h) * side;
      // Huefte ueber dem Sattel
      m.compose(v.set(b.x + hx - Math.sin(b.h) * -0.17, 0.1 + by + 1.02, b.z + hz - Math.cos(b.h) * -0.17), q, _one); fallMat(m, b, b.x, by, b.z, true); leg.setMatrixAt(k, m);
    }
    k++;
  }
  for (const im of Object.values(M)) { im.count = k; im.instanceMatrix.needsUpdate = true; if (im.instanceColor) im.instanceColor.needsUpdate = true; }
}

// ------------------------------------------------------------ Ladenschilder mit echten Namen (OSM) an den Fassaden
const SHOPSIGN = { pool: [], cache: new Map() };
const SIGNSTYLE = { shop: ['#262b33', '#ffffff'], restaurant: ['#4a1f1c', '#f6e7c8'], cafe: ['#3d2b1f', '#f3e3c6'], bar: ['#1d1a2e', '#f2d27a'], pub: ['#1f3324', '#f2d27a'],
  fast_food: ['#b3261e', '#ffffff'], ice_cream: ['#f3efe6', '#a3324f'], bank: ['#173f78', '#ffffff'], pharmacy: ['#ffffff', '#c8102e'], hotel: ['#14213d', '#e6c36a'],
  cinema: ['#111', '#ffd23f'], theatre: ['#2a1630', '#f0e0c0'], nightclub: ['#0c0c12', '#ff4fb0'], biergarten: ['#1f3324', '#f2d27a'] };
function shopTexFor(name, cat, w) {
  const key = name + '|' + cat; if (SHOPSIGN.cache.has(key)) return SHOPSIGN.cache.get(key);
  const c = document.createElement('canvas'); c.width = 512; c.height = Math.max(48, Math.round(512 * 0.55 / w)); const g = c.getContext('2d');
  const [bg, fg] = SIGNSTYLE[cat] || SIGNSTYLE.shop; g.fillStyle = bg; g.fillRect(0, 0, c.width, c.height);
  g.strokeStyle = 'rgba(255,255,255,.18)'; g.lineWidth = 3; g.strokeRect(3, 3, c.width - 6, c.height - 6);
  let fs = c.height * 0.62; g.font = `700 ${fs}px Barlow Condensed, Arial Narrow, sans-serif`;
  while (g.measureText(name).width > c.width - 24 && fs > 10) { fs -= 2; g.font = `700 ${fs}px Barlow Condensed, Arial Narrow, sans-serif`; }
  g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(name, c.width / 2, c.height * 0.54);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  SHOPSIGN.cache.set(key, t); if (SHOPSIGN.cache.size > 260) { const [k0, t0] = SHOPSIGN.cache.entries().next().value; if (!SHOPSIGN.pool.some(m => m.material.map === t0)) { t0.dispose(); SHOPSIGN.cache.delete(k0); } }
  return t;
}
const signGeo = new THREE.PlaneGeometry(1, 1);
function updateShopSigns(px, pz) {
  if (!W.shops) return;
  const near = [];
  for (const s of W.shops) { const d = Math.abs(s[0] - px) + Math.abs(s[1] - pz); if (d < 220) near.push([d, s]); }
  near.sort((a, b) => a[0] - b[0]); near.length = Math.min(near.length, 70);
  while (SHOPSIGN.pool.length < near.length) { const m = new THREE.Mesh(signGeo, new THREE.MeshLambertMaterial({ side: THREE.FrontSide, emissive: '#ffffff', emissiveIntensity: 0.55 })); scene.add(m); SHOPSIGN.pool.push(m); }
  SHOPSIGN.pool.forEach((m, i) => {
    const e = near[i]; m.visible = !!e; if (!e) return; const [x, z, h, name, cat, w, y] = e[1];
    if (m.userData.key !== name + x) { m.material.map = m.material.emissiveMap = shopTexFor(name, cat, w); m.material.needsUpdate = true; m.userData.key = name + x; }
    m.position.set(x, y, z); m.rotation.set(0, h, 0); m.scale.set(w, 0.55, 1);
  });
}

// v9o: Hausnummernschilder an der Fassade. Lage = amtliche Adresse (LoD2-Gebaeude, sonst OSM), Punkt an der Fassade zur Strasse;
// Schild zeigt zur naechstgelegenen Achse der Adressstrasse. Nur die naechsten 36 im Umkreis von 55 m, Pool mit eigenen Canvas.
const HNR = { pool: [], byKey: new Map(), place: new Map(), si: null, geo: new THREE.PlaneGeometry(0.56, 0.42) };
function hnrDraw(m, nr) {
  const c = m.userData.cv, g = c.getContext('2d');
  g.fillStyle = '#1d3f8f'; g.fillRect(0, 0, 128, 96); g.strokeStyle = '#f4f6f8'; g.lineWidth = 5; g.strokeRect(7, 7, 114, 82);
  g.fillStyle = '#f4f6f8'; let fs = 56; g.font = `bold ${fs}px sans-serif`;
  while (g.measureText(nr).width > 100 && fs > 24) { fs -= 4; g.font = `bold ${fs}px sans-serif`; }
  g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(nr, 64, 51); m.material.map.needsUpdate = true;
}
function hnrPlace(name, nr, x, z) {
  const key = name + '|' + nr; let p = HNR.place.get(key); if (p) return p;
  if (!HNR.si) { HNR.si = new Map(); W.streets.forEach((s, i) => { const l = HNR.si.get(s.n); if (l) l.push(i); else HNR.si.set(s.n, [i]); }); }
  let bq = null, bd = 1e18;
  for (const si of HNR.si.get(name) || []) { const q = nearestOnStreet(si, x, z), d = (q[0] - x) ** 2 + (q[1] - z) ** 2; if (d < bd) { bd = d; bq = q; } }
  p = null;
  if (bq && bd >= 1) {   // Schild flach an die naechste Gebaeudewand (Adresspunkt liegt 1 m vor der Fassade); ohne Wand in 2,5 m kein Schild
    const w = nearestWall(x, z, 2.5);
    if (w) {
      let nx = -w[3], nz = w[2]; const nl = Math.hypot(nx, nz) || 1; nx /= nl; nz /= nl;
      if (nx * (bq[0] - w[0]) + nz * (bq[1] - w[1]) < 0) { nx = -nx; nz = -nz; }
      p = [w[0] + nx * 0.06, w[1] + nz * 0.06, Math.atan2(nx, nz)];
    }
  }
  HNR.place.set(key, p); return p;
}
function nearestWall(x, z, R) {   // naechster Punkt auf einer Gebaeudekante (Kollisionsraster) im Umkreis R
  let best = null, bd = R * R; const a0 = Math.floor((x - R) / CELL), a1 = Math.floor((x + R) / CELL), b0 = Math.floor((z - R) / CELL), b1 = Math.floor((z + R) / CELL);
  for (let a = a0; a <= a1; a++) for (let b = b0; b <= b1; b++) {
    const l = edgeGrid.get(a * 100000 + b); if (!l) continue;
    for (const e of l) {
      const dx = e[2] - e[0], dz = e[3] - e[1], L = dx * dx + dz * dz || 1, t = Math.max(0, Math.min(1, ((x - e[0]) * dx + (z - e[1]) * dz) / L));
      const px = e[0] + t * dx, pz = e[1] + t * dz, d = (px - x) ** 2 + (pz - z) ** 2; if (d < bd) { bd = d; best = [px, pz, dx, dz]; }
    }
  } return best;
}
function updateHouseNumbers(px, pz) {
  if (!W.addr) return;
  const near = [], a = Math.floor(px / 50), b = Math.floor(pz / 50);
  for (let i = a - 1; i <= a + 1; i++) for (let j = b - 1; j <= b + 1; j++) {
    const g = addrGrid.get(i * 100000 + j); if (!g) continue;
    for (const e of g) { const d = (e[2] - px) ** 2 + (e[3] - pz) ** 2; if (d < 55 * 55) near.push([d, e]); }
  }
  near.sort((u, v) => u[0] - v[0]);
  const want = new Map();
  for (const [, e] of near) { if (want.size >= 36) break; const p = hnrPlace(e[0], e[1], e[2], e[3]); if (p) want.set(e[0] + '|' + e[1], [e[1], p]); }
  for (const [k, m] of HNR.byKey) if (!want.has(k)) { m.visible = false; m.userData.key = null; HNR.byKey.delete(k); }
  for (const [k, [nr, p]] of want) {
    if (HNR.byKey.has(k)) continue;
    let m = HNR.pool.find(q => !q.userData.key);
    if (!m) {
      const cv = document.createElement('canvas'); cv.width = 128; cv.height = 96; const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 4;
      m = new THREE.Mesh(HNR.geo, new THREE.MeshBasicMaterial({ map: tx })); m.userData.cv = cv; scene.add(m); HNR.pool.push(m);
    }
    m.userData.key = k; HNR.byKey.set(k, m); hnrDraw(m, nr); m.position.set(p[0], 2.5, p[1]); m.rotation.set(0, p[2], 0); m.visible = true;
  }
}

// ------------------------------------------------------------ Stadtmobiliar aus OSM
function buildFurniture(by, inst) {
  const L = c => new THREE.MeshLambertMaterial({ color: c });
  const V = new THREE.MeshLambertMaterial({ vertexColors: true });
  const G = {
    'F:bench': merge([colored(at(new THREE.BoxGeometry(1.8, 0.05, 0.42), 0, 0.45, 0), '#8a6a48'), colored(at(new THREE.BoxGeometry(1.8, 0.38, 0.05), 0, 0.68, 0.2, 0, -0.15), '#8a6a48'),
      colored(at(new THREE.BoxGeometry(0.06, 0.45, 0.4), -0.75, 0.22, 0), '#3b3f44'), colored(at(new THREE.BoxGeometry(0.06, 0.45, 0.4), 0.75, 0.22, 0), '#3b3f44')]),
    'F:waste_basket': merge([colored(at(new THREE.CylinderGeometry(0.22, 0.2, 0.7, 10), 0, 0.75, 0), '#5a6066'), colored(at(new THREE.CylinderGeometry(0.04, 0.04, 0.45, 6), 0, 0.22, 0), '#3b3f44')]),
    'F:bike': colored(at(new THREE.TorusGeometry(0.38, 0.025, 5, 12, Math.PI), 0, 0.42, 0, Math.PI / 2), '#8e959c'),
    'F:litfass': merge([colored(at(new THREE.CylinderGeometry(0.62, 0.62, 2.6, 16), 0, 1.45, 0), '#e8e2d2'), colored(at(new THREE.CylinderGeometry(0.66, 0.66, 0.15, 16), 0, 0.08, 0), '#5c6066'),
      colored(at(new THREE.CylinderGeometry(0.7, 0.66, 0.18, 16), 0, 2.84, 0), '#3e5a45'), colored(at(new THREE.SphereGeometry(0.5, 12, 6, 0, 6.3, 0, 1.4), 0, 2.9, 0), '#3e5a45')]),
    'F:post_box': merge([colored(at(new THREE.BoxGeometry(0.42, 0.6, 0.36), 0, 1.0, 0), '#f6c200'), colored(at(new THREE.BoxGeometry(0.08, 0.7, 0.08), 0, 0.35, 0), '#3b3f44')]),
    'F:fountain': merge([colored(at(new THREE.CylinderGeometry(1.6, 1.7, 0.5, 20), 0, 0.25, 0), '#a59f93'), colored(at(new THREE.CylinderGeometry(1.4, 1.4, 0.06, 20), 0, 0.46, 0), '#4f7fa6'),
      colored(at(new THREE.CylinderGeometry(0.18, 0.25, 1.3, 10), 0, 0.9, 0), '#a59f93')]),
    'F:recycling': merge([colored(at(new THREE.BoxGeometry(1.4, 1.5, 1.4), -1.5, 0.75, 0), '#e8e8e2'), colored(at(new THREE.BoxGeometry(1.4, 1.5, 1.4), 0, 0.75, 0), '#2f6a3c'), colored(at(new THREE.BoxGeometry(1.4, 1.5, 1.4), 1.5, 0.75, 0), '#6a4a2c')]),
    'F:telephone': colored(at(new THREE.BoxGeometry(0.5, 2.1, 0.4), 0, 1.05, 0), '#9aa0a6'),
    'F:vending_machine': colored(at(new THREE.BoxGeometry(0.8, 1.8, 0.6), 0, 0.9, 0), '#5d6670'),
    'F:parcel_locker': colored(at(new THREE.BoxGeometry(3.0, 1.9, 0.6), 0, 0.95, 0), '#f1c40f'),
    'F:charging_station': merge([colored(at(new THREE.BoxGeometry(0.45, 1.5, 0.3), 0, 0.75, 0), '#eef0f2'), colored(at(new THREE.BoxGeometry(0.46, 0.25, 0.31), 0, 1.25, 0), '#1f8a5a')]),
    'F:clock': merge([colored(at(new THREE.CylinderGeometry(0.06, 0.08, 3.2, 8), 0, 1.6, 0), '#2d3236'), colored(at(new THREE.CylinderGeometry(0.32, 0.32, 0.14, 16), 0, 3.3, 0, 0, Math.PI / 2), '#eeeeee')]),
    'F:statue': merge([colored(at(new THREE.BoxGeometry(1.1, 1.4, 1.1), 0, 0.7, 0), '#b7b0a2'), colored(at(new THREE.CylinderGeometry(0.22, 0.3, 1.5, 8), 0, 2.15, 0), '#6b5a3a'), colored(at(new THREE.SphereGeometry(0.18, 8, 6), 0, 3.0, 0), '#6b5a3a')]),
    'F:picnic': merge([colored(at(new THREE.BoxGeometry(1.8, 0.06, 0.8), 0, 0.75, 0), '#8a6a48'), colored(at(new THREE.BoxGeometry(1.8, 0.05, 0.3), 0, 0.45, 0.6), '#8a6a48'), colored(at(new THREE.BoxGeometry(1.8, 0.05, 0.3), 0, 0.45, -0.6), '#8a6a48')]),
    'F:board': merge([colored(at(new THREE.BoxGeometry(1.2, 0.9, 0.06), 0, 1.5, 0), '#2a4a7a'), colored(at(new THREE.BoxGeometry(0.06, 1.5, 0.06), -0.5, 0.75, 0), '#3b3f44'), colored(at(new THREE.BoxGeometry(0.06, 1.5, 0.06), 0.5, 0.75, 0), '#3b3f44')]),
    'F:poster': merge([colored(at(new THREE.BoxGeometry(1.3, 1.9, 0.16), 0, 1.25, 0), '#dfe6ee'), colored(at(new THREE.BoxGeometry(0.1, 0.3, 0.1), 0, 0.15, 0), '#3b3f44')]),
    'F:bicycle_rental': colored(at(new THREE.BoxGeometry(2.5, 1.1, 0.5), 0, 0.55, 0), '#c0392b'),
    'F:shelter': merge([colored(at(new THREE.BoxGeometry(3.6, 0.12, 1.6), 0, 2.45, 0), '#3b4248'), colored(at(new THREE.BoxGeometry(3.6, 2.2, 0.04), 0, 1.25, -0.72), '#9fb3c4'),
      colored(at(new THREE.BoxGeometry(0.05, 2.2, 1.4), -1.78, 1.25, -0.05), '#9fb3c4'), colored(at(new THREE.BoxGeometry(0.08, 2.4, 0.08), 1.78, 1.2, -0.72), '#3b4248'),
      colored(at(new THREE.BoxGeometry(0.08, 2.4, 0.08), -1.78, 1.2, 0.7), '#3b4248'), colored(at(new THREE.BoxGeometry(1.6, 0.05, 0.35), 0.6, 0.48, -0.5), '#5a6066'),
      colored(at(new THREE.BoxGeometry(1.0, 1.4, 0.06), 1.3, 1.4, -0.68), '#e3d9b0')]),
  };
  for (const [k, list] of by) { if (!k.startsWith('F:') || !G[k]) continue; const im = inst(G[k], V, list); im.castShadow = true; }
}

// ------------------------------------------------------------ Kachel-Streaming
function tileCenter(i, j) { return [W.x0 + (i + 0.5) * W.tile, W.z0 - (j + 0.5) * W.tile]; }
function updateTiles(px, pz) {
  for (const [i, j] of W.tiles) {
    const key = `t_${i}_${j}`; const [cx, cz] = tileCenter(i, j); const d = Math.hypot(cx - px, cz - pz);
    const t = tiles.get(key);
    if (d < GFX.load && !t) {
      tiles.set(key, { loading: true });
      loadTile(key, i, j).then(obj => {
        const cur = tiles.get(key); if (!cur) return; cur.obj = obj; cur.loading = false; scene.add(obj);
      }).catch(e => { console.error('Kachel', key, String(e && e.stack || e)); tileErr++; setTimeout(() => tiles.delete(key), 3000); });
    } else if (d > GFX.drop && t && t.obj) {
      scene.remove(t.obj); t.obj.traverse(o => { if (o.isInstancedMesh) o.dispose(); else if (o.isMesh) o.geometry.dispose(); }); tiles.delete(key); PEDS.lines.delete(key); BIKES.lines.delete(key);
    }
  }
}

// ------------------------------------------------------------ Streifenwagen
function makeCar() {
  // Mercedes-Benz Vito (W447, lang) als Funkstreifenwagen, blau-silberne Polizeibeklebung.
  // Masse: 5,14 m lang, 1,93 m breit, 1,91 m hoch, Radstand 3,20 m, Ueberhang vorn 0,94 m
  const car = new THREE.Group();
  const LEN = 5.14, HT = 1.95, Z0 = LEN / 2;
  const SILVER = '#c4c9cf', BLUE = '#1f4f9e', NEON = '#d4f51c', GLASS = '#17212b';
  // Querschnitte entlang der Laenge (x = Abstand vom Heck): [x, Unterkante, Oberkante, halbe Breite unten, halbe Breite oben]
  const S = [[0.00, 0.46, 1.78, 0.90, 0.78], [0.035, 0.36, 1.865, 0.95, 0.835], [0.13, 0.30, 1.90, 0.965, 0.852],
    [1.6, 0.30, 1.915, 0.965, 0.856], [3.0, 0.30, 1.912, 0.965, 0.856], [3.27, 0.30, 1.90, 0.965, 0.858], [3.40, 0.30, 1.866, 0.965, 0.862],
    [3.56, 0.30, 1.735, 0.965, 0.872], [3.74, 0.30, 1.59, 0.965, 0.884], [3.92, 0.30, 1.445, 0.965, 0.898], [4.12, 0.30, 1.29, 0.965, 0.915],
    [4.36, 0.30, 1.245, 0.965, 0.926], [4.60, 0.30, 1.18, 0.965, 0.928], [4.80, 0.30, 1.105, 0.96, 0.92], [4.84, 0.30, 1.09, 0.956, 0.913],
    [4.887, 0.30, 1.069, 0.952, 0.906], [4.925, 0.30, 1.0455, 0.947, 0.899], [4.953, 0.305, 1.019, 0.94, 0.888], [4.972, 0.308, 0.99, 0.934, 0.879],
    [5.03, 0.325, 0.862, 0.906, 0.85], [5.09, 0.355, 0.73, 0.851, 0.80], [5.14, 0.43, 0.62, 0.74, 0.70]];
  // v9z26 (Nutzer 22.12. 11:42 Berlin: Kuehlergrill nicht in der Rundung, sondern einheitlich schraeg); v9z26c (13:09: die runde Haube
  // von vorher gefiel besser, Rundung aber weiter hoch): weiche Rundung wie vorher (quadratischer Bogen zwischen Haubenlinie und Front,
  // 4,84/1,09 bis 4,972/0,99 = Oberkante des Grills), darunter gerade schraege Front (ca. 24 Grad zur Senkrechten) bis zum Stossfaenger.
  // v9z18 (Nutzer 21.12. 23:53: Haubenform noch nicht wie das Original): Haube gewoelbt (Mitte 5 cm hoeher als die Kanten zum Kotfluegel),
  // Front im Grundriss staerker gerundet, Kuehlergrill als Trapez (oben breiter), Scheinwerfer bis an den Grill und um die Ecke gezogen.
  // v9z19 (Nutzer 22.12. 00:08: Haube von links nach rechts runder, kein Kasten): Woelbung 8 cm, Querschnitt als Parabel, runde Schultern
  const crown = x => x <= 4.12 ? 0 : Math.min(0.08, (x - 4.12) * 0.45);
  // v9z16 (Nutzer 21.12. 23:01: Haube zu klein, Scheibe ragt in die Haube): Windschutzscheibe von der Dachkante (3,40) bis zur
  // Wasserkastenkante (4,12, knapp vor der Vorderachse 4,20), Haube 1 m lang wie beim W447; Tueren entsprechend: Fahrertuer 3,20-4,05,
  // Schiebetuer 1,85-3,10.
  // v9z17 (Nutzer 21.12. 23:16-23:20, Seitenfoto NRW-Vito als Massstab, an den Radachsen vermessen): Haube hoeher und kuerzer
  // (Wasserkasten 1,29 m, Haubenvorderkante 1,045 m bei 4,92, darunter steile Front mit Scheinwerfern); Fahrertuer beginnt hinter dem
  // vorderen Radlauf (3,72), B-Saeule 2,60-2,74, Schiebetuer 1,45-2,62, Spiegel bei 3,62, Lichtbalken ueber der B-Saeule.
  const BELT = 1.12;
  const section = ([x, yb, yt, hb, ht]) => {
    const cw = crown(x), ye = yt - cw, hk = cw / 0.08;   // ye = Kante zum Kotfluegel, yt = Mitte (Silhouette von der Seite)
    const belt = Math.min(BELT, ye - 0.04 - 0.05 * hk), rb = 0.07, rt = Math.min(0.13, Math.max(0.02, ye - belt - 0.01));
    const R = [[yb, 0], [yb, hb - rb], [yb + rb * 0.29, hb - rb * 0.29], [yb + rb, hb], [belt, hb],
      [ye - rt, ht], [ye - rt * 0.29, ht - rt * 0.29], [ye, ht - rt], [ye + (hk ? 0.70 : 0.75) * (yt + 0.018 - ye), (ht - rt) * (hk ? 0.55 : 0.5)], [yt + 0.018, 0]];
    const ring = R.slice();
    for (let k = R.length - 2; k >= 1; k--) ring.push([R[k][0], -R[k][1]]);
    return ring.map(([y, z]) => [x, y, z]);
  };
  const rings = S.map(section), NR = rings[0].length;
  const pos = [], idx = [];
  rings.forEach(r => r.forEach(p => pos.push(...p)));
  for (let i = 0; i + 1 < rings.length; i++) for (let k = 0; k < NR; k++) {
    const a = i * NR + k, b = i * NR + (k + 1) % NR, c = a + NR, d = b + NR;
    idx.push(a, c, b, b, c, d);
  }
  const cap = (ri, flip) => {   // Heck/Front: Faecher um den Mittelpunkt
    const r = rings[ri]; let cy = 0; r.forEach(p => cy += p[1]); cy /= NR;
    const ci = pos.length / 3; pos.push(r[0][0], cy, 0);
    for (let k = 0; k < NR; k++) { const a = ri * NR + k, b = ri * NR + (k + 1) % NR; flip ? idx.push(ci, b, a) : idx.push(ci, a, b); }
  };
  cap(0, false); cap(rings.length - 1, true);
  let geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setIndex(idx);
  // Wickelrichtung pruefen (Normale muss nach aussen zeigen)
  { const p = geo.attributes.position, A = new THREE.Vector3(), B = new THREE.Vector3(), C = new THREE.Vector3();
    const i0 = 3 * NR * 3 + 3 * 4; // Flaeche an der rechten Flanke
    A.fromBufferAttribute(p, idx[i0]); B.fromBufferAttribute(p, idx[i0 + 1]); C.fromBufferAttribute(p, idx[i0 + 2]);
    const n = B.sub(A).cross(C.sub(A));
    const mid = A.clone(); if (n.z * Math.sign(mid.z || 1) < 0) { for (let i = 0; i < idx.length; i += 3) { const t = idx[i + 1]; idx[i + 1] = idx[i + 2]; idx[i + 2] = t; } geo.setIndex(idx); }
  }
  geo.computeVertexNormals(); geo = geo.toNonIndexed();
  // Flaechen nach Blickrichtung einteilen -> je eine Textur fuer rechts, links, vorn, hinten, oben, unten
  const P = geo.attributes.position, N = geo.attributes.normal, nt = P.count / 3;
  const buckets = [[], [], [], [], [], []];   // 0 rechts, 1 vorn, 2 hinten, 3 oben, 4 unten, 5 links
  const a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3();
  for (let t = 0; t < nt; t++) {
    a.fromBufferAttribute(P, 3 * t); b.fromBufferAttribute(P, 3 * t + 1); c.fromBufferAttribute(P, 3 * t + 2);
    const n = b.clone().sub(a).cross(c.clone().sub(a)).normalize();
    const ax = Math.abs(n.x), ay = Math.abs(n.y), az = Math.abs(n.z);
    let g = ay >= ax && ay >= az ? (n.y > 0 ? 3 : 4) : ax >= az ? (n.x > 0 ? 1 : 2) : (n.z > 0 ? 0 : 5);
    buckets[g].push(t);
  }
  const np = [], nn = [], uv = []; const groups = [];
  buckets.forEach((list, g) => {
    const start = np.length / 3;
    for (const t of list) for (let v = 0; v < 3; v++) {
      const i = 3 * t + v, x = P.getX(i), y = P.getY(i), z = P.getZ(i);
      np.push(x, y, z); nn.push(N.getX(i), N.getY(i), N.getZ(i));
      if (g === 0) uv.push(x / LEN, y / HT); else if (g === 5) uv.push(1 - x / LEN, y / HT);
      else if (g === 1) uv.push(0.5 - z / 2, y / HT); else if (g === 2) uv.push(0.5 + z / 2, y / HT);
      else uv.push(0.5 - z / 2, 1 - x / LEN);
    }
    groups.push([start, np.length / 3 - start, g]);
  });
  const body = new THREE.BufferGeometry();
  body.setAttribute('position', new THREE.Float32BufferAttribute(np, 3));
  body.setAttribute('normal', new THREE.Float32BufferAttribute(nn, 3));
  body.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  groups.forEach(([s, n, g]) => body.addGroup(s, n, g));

  // ---- Beklebung als Canvas-Texturen
  const cv = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };
  const tex = c => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
  const profileTop = x => { for (let i = 0; i + 1 < S.length; i++) if (x <= S[i + 1][0]) { const f = (x - S[i][0]) / (S[i + 1][0] - S[i][0]); return S[i][2] + f * (S[i + 1][2] - S[i][2]); } return S[S.length - 1][2]; };
  const word = (g, txt, cx, cy, h, col, maxW) => { g.fillStyle = col; let fs = h; g.font = `800 ${fs}px Arial, Helvetica, sans-serif`; while (maxW && g.measureText(txt).width > maxW && fs > 8) { fs -= 2; g.font = `800 ${fs}px Arial, Helvetica, sans-serif`; } g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, cx, cy); };
  // v9z15 (Nutzer 21.12. 22:10, vier Fotos NRW-Vito): aktuelle NRW-Beklebung. Silber, unter den Fenstern ein neongelber Streifen,
  // darunter Reflex-Karostreifen, breites blaues Band (POLIZEI an der Fahrertuer, NRW-Stern an der Schiebetuer), zweiter Karostreifen,
  // eine Reihe gelb-blauer Bloecke, darunter Silber. Front: blaue Haube mit gespiegeltem Schriftzug, gelber Schwung ueber dem Kotfluegel,
  // gelbes Band am Stossfaenger. Heck: gelb-blaue Winkel unter der Scheibe, POLIZEI oben links.
  const CHK = (g, x0, x1, y0, y1, X, Y) => {   // Reflex-Karostreifen: weisse Striche auf Blau
    g.fillStyle = BLUE; g.fillRect(Math.min(X(x0), X(x1)), Y(y1), Math.abs(X(x1) - X(x0)), Y(y0) - Y(y1));
    const hy0 = y0 + (y1 - y0) * 0.2, hy1 = y1 - (y1 - y0) * 0.2; g.fillStyle = '#dfe7f3';
    for (let x = Math.min(x0, x1) + 0.02; x + 0.06 < Math.max(x0, x1); x += 0.088) g.fillRect(Math.min(X(x), X(x + 0.062)), Y(hy1), Math.abs(X(x + 0.062) - X(x)), Y(hy0) - Y(hy1));
  };
  const NRWSTAR = (g, cx, cy, r) => {   // Polizeistern NRW: achtzackiger Stern, Landeswappen in der Mitte
    g.save(); g.translate(cx, cy);
    g.beginPath(); for (let k = 0; k < 16; k++) { const a = k * Math.PI / 8 - Math.PI / 2, rr = k % 2 ? r * 0.55 : r; g.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); } g.closePath();
    g.fillStyle = '#e9edf2'; g.fill(); g.lineWidth = Math.max(1, r * 0.06); g.strokeStyle = '#9aa3ad'; g.stroke();
    g.fillStyle = '#2f7d3a'; g.fillRect(-r * 0.32, -r * 0.36, r * 0.32, r * 0.36); g.fillStyle = '#c8202a'; g.fillRect(-r * 0.32, 0, r * 0.32, r * 0.36);
    g.fillStyle = '#ffffff'; g.fillRect(0, -r * 0.36, r * 0.32, r * 0.72); g.fillStyle = '#c8202a'; g.fillRect(r * 0.04, -r * 0.2, r * 0.24, r * 0.06);
    g.restore();
  };
  function sideCanvas(frontRight) {
    const W = 2048, H = 776, [c, g] = cv(W, H);
    const X = x => (frontRight ? x / LEN : 1 - x / LEN) * W, Y = y => (1 - y / HT) * H;
    const poly = (pts, col) => { g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(X(x), Y(y)) : g.moveTo(X(x), Y(y))); g.closePath(); g.fillStyle = col; g.fill(); };
    const line = (pts, col, w) => { g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(X(x), Y(y)) : g.moveTo(X(x), Y(y))); g.strokeStyle = col; g.lineWidth = w; g.stroke(); };
    g.fillStyle = SILVER; g.fillRect(0, 0, W, H);
    const gr = g.createLinearGradient(0, Y(1.9), 0, Y(0.3)); gr.addColorStop(0, 'rgba(255,255,255,.18)'); gr.addColorStop(0.45, 'rgba(255,255,255,0)'); gr.addColorStop(1, 'rgba(0,0,0,.10)');
    g.fillStyle = gr; g.fillRect(0, 0, W, H);
    const DOOR = 3.72, yTop = x => Math.min(1.15, profileTop(x) - crown(x) - 0.015);   // Gurtlinie bzw. Haubenkante
    // blaues Band (hinten bis zur Fahrertuer 0,62 m hoch, am Kotfluegel bis zum Stossfaengerband)
    const bp = [[0, 0.62]]; for (let x = 0; x <= LEN + 0.001; x += 0.04) bp.push([x, yTop(x) - 0.075]); bp.push([LEN, 0.62]); poly(bp, BLUE);
    // neongelber Streifen unter den Fenstern, vorn als Schwung entlang der Haubenkante bis zum Scheinwerfer
    const yl = []; for (let x = 0; x <= LEN + 0.001; x += 0.04) yl.push([x, yTop(x)]); for (let x = LEN; x >= -0.001; x -= 0.04) yl.push([x, yTop(x) - (x > DOOR ? 0.075 + (x - DOOR) * 0.05 : 0.075)]);
    poly(yl, NEON);
    // v9z19c (Nutzer 22.12. 00:18: Textur an Scheinwerfern/Haubenrand verbuggt): runde Haubenschultern liegen je Dreieck mal in der Seiten-,
    // mal in der Dachtextur -> beide zeigen dort dasselbe: ueber dem gelben Streifen bis zur Haubenkante Gelb (wie der Haubenrand oben)
    { const t = []; for (let x = 4.12; x <= LEN + 0.001; x += 0.02) t.push([x, yTop(x) - 0.005]); t.push([LEN, 1.7], [4.12, 1.7]); poly(t, NEON); }
    // Karostreifen oben und unten am Band
    CHK(g, 0.02, DOOR - 0.04, 1.035, 1.072, X, Y); CHK(g, 0.02, DOOR - 0.04, 0.79, 0.826, X, Y);
    // Reihe gelb-blauer Bloecke (hinten schraeg auslaufend)
    for (let i = 0, x = DOOR - 0.05; x > 0.05; i++, x -= 0.27) { const x0 = Math.max(0.02, x - 0.27); poly([[x0, 0.54], [x, 0.54], [x - 0.14, 0.79], [Math.max(0.02, x0 - 0.14), 0.79]], i % 2 ? BLUE : NEON); }   // v9z17: hoeher und schraeg wie auf dem Foto
    poly([[0, 0.62], [0.34, 0.62], [0.16, 1.035], [0, 1.035]], NEON); poly([[0, 0.36], [0.30, 0.36], [0, 0.62]], BLUE);
    // Kotfluegel vorn: gelbes Stossfaengerband laeuft bis zum Radlauf
    poly([[DOOR + 0.05, 0.50], [LEN, 0.50], [LEN, 0.63], [DOOR + 0.05, 0.63]], NEON);
    // Schweller und Stossfaenger unten dunkel-silbern
    poly([[0, 0.28], [LEN, 0.28], [LEN, 0.37], [0, 0.37]], '#5a5f66');
    // Fenster: Fond (getoent), Schiebetuer, Fahrertuer
    const glass = (pts) => { poly(pts, GLASS); const r = g.createLinearGradient(X(pts[0][0]), Y(1.8), X(pts[2][0]), Y(1.15)); r.addColorStop(0, 'rgba(160,190,215,.20)'); r.addColorStop(0.5, 'rgba(160,190,215,0)'); r.addColorStop(1, 'rgba(160,190,215,.10)'); poly(pts, r); };
    glass([[0.20, 1.17], [2.60, 1.17], [2.60, 1.81], [0.24, 1.81]]);
    // Fahrertuerfenster: vorn entlang der A-Saeule (Scheibenkante minus Rahmen), endet vor der Haube
    const wx = [], wtop = x => Math.min(1.81, profileTop(x) - 0.10);
    for (let x = 2.74; x <= 3.98; x += 0.02) wx.push([x, wtop(x)]);
    glass([[2.74, 1.16], [3.98, 1.16], ...wx.reverse()]);
    poly([[1.42, 1.16], [1.49, 1.16], [1.49, 1.82], [1.42, 1.82]], '#111519');
    poly([[2.60, 1.10], [2.74, 1.10], [2.74, 1.84], [2.60, 1.84]], '#111519');
    const seam = 'rgba(20,24,30,.75)';
    line([[2.68, 0.36], [2.68, 1.13]], seam, 3); line([[3.72, 0.40], [3.73, 0.98], [3.80, 1.07], [3.98, 1.14]], seam, 3);
    line([[1.45, 0.36], [1.45, 1.13]], seam, 3); line([[2.62, 0.36], [2.62, 1.13]], seam, 3);
    line([[0.30, 0.93], [1.42, 0.93]], 'rgba(10,20,40,.55)', 4);                     // Schiebetuerschiene im blauen Band
    line([[0.08, 0.40], [0.08, 1.80]], seam, 3);
    // Tuergriffe schwarz, Seitenblinker
    poly([[2.22, 1.115], [2.38, 1.115], [2.38, 1.08], [2.22, 1.08]], '#15181c');     // v9z17: Griffe im gelben Streifen wie auf dem Foto
    poly([[2.84, 1.115], [3.00, 1.115], [3.00, 1.08], [2.84, 1.08]], '#15181c');
    poly([[3.79, 0.845], [3.86, 0.845], [3.86, 0.815], [3.79, 0.815]], '#e08a1e');
    { const yb = x => yTop(x) - 0.075 - (x - DOOR) * 0.05;   // gelber Schwung endet spitz am Scheinwerfer, darunter Blau
      poly([[4.50, yb(4.50)], [4.80, 0.975], [4.87, 0.865], [LEN, 0.85], [LEN, 0.64], [4.50, 0.64]], BLUE); }
    poly([[4.80, 0.975], [LEN, 1.0], [LEN, 0.85], [4.87, 0.865]], '#3a424c'); poly([[4.84, 0.97], [LEN, 0.993], [LEN, 0.975], [4.86, 0.958]], '#f2f6fa');   // v9z18: Scheinwerfer seitlich
    // Radlaeufe mit grauen Verbreiterungen
    for (const ax of [1.00, 4.20]) {
      g.beginPath(); g.ellipse(X(ax), Y(0.345), W * 0.47 / LEN, H * 0.47 / HT, 0, Math.PI, 2 * Math.PI); g.lineTo(X(ax + 0.47), Y(0.2)); g.lineTo(X(ax - 0.47), Y(0.2)); g.fillStyle = '#7c838b'; g.fill();
      g.beginPath(); g.ellipse(X(ax), Y(0.345), W * 0.43 / LEN, H * 0.43 / HT, 0, Math.PI, 2 * Math.PI); g.lineTo(X(ax + 0.43), Y(0.2)); g.lineTo(X(ax - 0.43), Y(0.2)); g.fillStyle = '#0e0f11'; g.fill();
    }
    word(g, 'POLIZEI', X(3.20), Y(0.93), H * 0.115, '#ffffff', W * 0.16);
    NRWSTAR(g, X(2.05), Y(0.93), H * 0.068);
    poly([[0, 0.95], [0.05, 0.95], [0.05, 1.55], [0, 1.55]], '#b3121a');
    return tex(c);
  }
  function frontCanvas() {
    const W = 1024, H = 1000, [c, g] = cv(W, H), [e, ge] = cv(W, H);
    const U = z => (0.5 - z / 2) * W, Y = y => (1 - y / HT) * H;
    const P = (gg, pts, col) => { gg.beginPath(); pts.forEach(([z, y], i) => i ? gg.lineTo(U(z), Y(y)) : gg.moveTo(U(z), Y(y))); gg.closePath(); gg.fillStyle = col; gg.fill(); };
    ge.fillStyle = '#000'; ge.fillRect(0, 0, W, H);
    g.fillStyle = SILVER; g.fillRect(0, 0, W, H);
    g.fillStyle = BLUE; g.fillRect(0, Y(1.16), W, Y(0.62) - Y(1.16));
    for (const s of [1, -1]) P(g, [[0.76 * s, 1.02], [0.99 * s, 1.042], [0.99 * s, 1.2], [0.78 * s, 1.2]], NEON);   // v9z19c: Haubenrand gelb ueber dem Scheinwerfer   // Schwung ueber dem Scheinwerfer
    g.fillStyle = NEON; g.fillRect(0, Y(0.635), W, Y(0.50) - Y(0.635));                                                   // gelbes Stossfaengerband
    g.fillStyle = '#a4aab1'; g.fillRect(0, Y(0.50), W, Y(0.28) - Y(0.50));                                                // Stossfaenger unten
    g.fillStyle = '#1b1e22'; g.beginPath(); g.moveTo(U(0.58), Y(0.47)); g.lineTo(U(-0.58), Y(0.47)); g.lineTo(U(-0.47), Y(0.34)); g.lineTo(U(0.47), Y(0.34)); g.closePath(); g.fill();
    g.strokeStyle = '#3a3f45'; g.lineWidth = 3; for (let z = -0.5; z <= 0.5; z += 0.05) { g.beginPath(); g.moveTo(U(z), Y(0.46)); g.lineTo(U(z + 0.025), Y(0.35)); g.stroke(); }
    // Kuehlergrill: Chromrahmen, zwei Lamellen, grosser Stern
    // v9z18: Kuehlergrill als Trapez wie beim W447 (oben 0,96 m breit, unten 0,70 m), Oberkante folgt leicht gewoelbt der Haube
    const trap = (gg, wt, wb, yt, yb, col, bow) => { gg.beginPath(); gg.moveTo(U(wt), Y(yt)); gg.quadraticCurveTo(U(0), Y(yt + bow), U(-wt), Y(yt)); gg.lineTo(U(-wb), Y(yb));
      gg.quadraticCurveTo(U(0), Y(yb - bow * 0.4), U(wb), Y(yb)); gg.closePath(); gg.fillStyle = col; gg.fill(); };
    trap(g, 0.50, 0.37, 0.99, 0.645, '#d3d8dd', 0.03); trap(g, 0.465, 0.35, 0.965, 0.668, '#121519', 0.03);
    // v9z19 (Nutzer 22.12. 00:08: Lamellen schraeg wie auf dem Foto); v9z19b (00:16): drei Lamellen, aussen hoeher, zum Stern hin abfallend
    for (const [y, w] of [[0.885, 0.446], [0.808, 0.416], [0.731, 0.386]]) for (const sx of [1, -1]) {
      const yo = y + 0.022, yi = y - 0.024, xi = 0.075 * sx, xo = w * sx;
      g.beginPath(); g.moveTo(U(xi), Y(yi + 0.017)); g.lineTo(U(xo), Y(yo + 0.017)); g.lineTo(U(xo), Y(yo - 0.006)); g.lineTo(U(xi), Y(yi - 0.006)); g.closePath(); g.fillStyle = '#4a5058'; g.fill();
      g.beginPath(); g.moveTo(U(xi), Y(yi + 0.017)); g.lineTo(U(xo), Y(yo + 0.017)); g.lineTo(U(xo), Y(yo + 0.011)); g.lineTo(U(xi), Y(yi + 0.011)); g.closePath(); g.fillStyle = '#9aa2ab'; g.fill();
    }
    { const cx = U(0), cy = Y(0.815), r = H * 0.052; g.beginPath(); g.arc(cx, cy, r, 0, 7); g.fillStyle = '#121519'; g.fill(); g.lineWidth = H * 0.009; g.strokeStyle = '#e8ecef'; g.stroke();
      g.fillStyle = '#e8ecef'; for (let k = 0; k < 3; k++) { const a = -Math.PI / 2 + k * 2 * Math.PI / 3; g.beginPath(); g.moveTo(cx + Math.cos(a) * r * 0.92, cy + Math.sin(a) * r * 0.92); g.lineTo(cx + Math.cos(a + 1.2) * r * 0.16, cy + Math.sin(a + 1.2) * r * 0.16); g.lineTo(cx + Math.cos(a - 1.2) * r * 0.16, cy + Math.sin(a - 1.2) * r * 0.16); g.fill(); } }
    for (const s of [1, -1]) {
      // v9z18: Scheinwerfer gross, innen schmal an der oberen Grillecke, aussen hoch und um die Ecke gezogen (wie auf den Fotos)
      const pts = [[0.505 * s, 0.995], [0.99 * s, 1.045], [0.99 * s, 0.855], [0.78 * s, 0.85], [0.492 * s, 0.905]];
      P(g, pts, '#3a424c'); P(ge, pts, '#4a4740');
      const drl = [[0.52 * s, 0.99], [0.98 * s, 1.035], [0.98 * s, 1.012], [0.52 * s, 0.97]]; P(g, drl, '#f2f6fa'); P(ge, drl, '#fff8e8');   // LED-Tagfahrlichtleiste oben
      P(g, [[0.53 * s, 0.958], [0.76 * s, 0.978], [0.77 * s, 0.875], [0.52 * s, 0.915]], '#b9c3cd');                  // Linse innen
      g.fillStyle = '#8b97a3'; g.beginPath(); g.arc(U(0.64 * s), Y(0.93), H * 0.024, 0, 7); g.fill(); g.beginPath(); g.arc(U(0.88 * s), Y(0.94), H * 0.028, 0, 7); g.fill();
      g.fillStyle = '#dfe3e6'; g.beginPath(); g.arc(U(0.74 * s), Y(0.41), H * 0.026, 0, 7); g.fill(); ge.fillStyle = '#7a7465'; ge.beginPath(); ge.arc(U(0.74 * s), Y(0.41), H * 0.026, 0, 7); ge.fill();
    }
    g.fillStyle = '#fafafa'; g.fillRect(U(0.26), Y(0.625), U(-0.26) - U(0.26), Y(0.515) - Y(0.625));
    g.fillStyle = '#1d3f99'; g.fillRect(U(0.26), Y(0.625), 18, Y(0.515) - Y(0.625));
    word(g, 'NRW 5-3574', U(0.02), Y(0.57), H * 0.045, '#111', U(-0.24) - U(0.22));
    return [tex(c), tex(e)];
  }
  function rearCanvas() {
    const W = 1024, H = 1000, [c, g] = cv(W, H), [e, ge] = cv(W, H);
    const U = z => (0.5 + z / 2) * W, Y = y => (1 - y / HT) * H;
    const P = (pts, col) => { g.beginPath(); pts.forEach(([z, y], i) => i ? g.lineTo(U(z), Y(y)) : g.moveTo(U(z), Y(y))); g.closePath(); g.fillStyle = col; g.fill(); };
    ge.fillStyle = '#000'; ge.fillRect(0, 0, W, H);
    g.fillStyle = SILVER; g.fillRect(0, 0, W, H);
    // gelber Rahmen oben (Dachkante) und an den Heckpfosten
    g.fillStyle = NEON; g.fillRect(0, Y(1.95), W, Y(1.80) - Y(1.95)); g.fillRect(0, Y(1.80), U(-0.76), Y(1.12) - Y(1.80)); g.fillRect(U(0.76), Y(1.80), W - U(0.76), Y(1.12) - Y(1.80));
    g.fillStyle = GLASS; g.beginPath(); g.roundRect(U(-0.75), Y(1.80), U(0.75) - U(-0.75), Y(1.16) - Y(1.80), 22); g.fill();
    // Winkel unter der Scheibe: f = Abstand unter einer Dachlinie, die zur Mitte ansteigt; abwechselnd gelb/blau
    const yA = 1.09, k = 1.55, bw = 0.42, f = (z, y) => (yA - y) - k * Math.max(0, Math.abs(z) - 0.10);
    const img = g.getImageData(0, Math.round(Y(1.10)), W, Math.round(Y(0.50) - Y(1.10))), d = img.data, y0p = Math.round(Y(1.10));
    const cY = [parseInt(NEON.slice(1, 3), 16), parseInt(NEON.slice(3, 5), 16), parseInt(NEON.slice(5, 7), 16)], cB = [parseInt(BLUE.slice(1, 3), 16), parseInt(BLUE.slice(3, 5), 16), parseInt(BLUE.slice(5, 7), 16)];
    for (let py = 0; py < img.height; py++) for (let px = 0; px < W; px++) {
      const z = px / W * 2 - 1, y = (1 - (py + y0p) / H) * HT, v = f(z, y), band = v >= 0 ? 0 : Math.ceil(-v / bw), col = band % 2 ? cB : cY, o = (py * W + px) * 4;
      d[o] = col[0]; d[o + 1] = col[1]; d[o + 2] = col[2]; d[o + 3] = 255;
    }
    g.putImageData(img, 0, y0p);
    P([[-0.79, 0.90], [-0.15, 0.90], [-0.15, 1.10], [-0.79, 1.10]], BLUE);
    word(g, 'POLIZEI', U(-0.47), Y(0.995), H * 0.072, '#ffffff', U(-0.19) - U(-0.75));   // v9z16: ganz neben der Rueckleuchte (|z| >= 0,80)
    { const cx = U(0), cy = Y(0.99), r = H * 0.032; g.beginPath(); g.arc(cx, cy, r, 0, 7); g.lineWidth = H * 0.006; g.strokeStyle = '#d7dce1'; g.stroke();
      g.fillStyle = '#d7dce1'; for (let q = 0; q < 3; q++) { const a = -Math.PI / 2 + q * 2 * Math.PI / 3; g.beginPath(); g.moveTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r); g.lineTo(cx + Math.cos(a + 1.2) * r * 0.18, cy + Math.sin(a + 1.2) * r * 0.18); g.lineTo(cx + Math.cos(a - 1.2) * r * 0.18, cy + Math.sin(a - 1.2) * r * 0.18); g.fill(); } }
    // Karostreifen unter der Scheibe
    { g.fillStyle = BLUE; g.fillRect(U(-0.76), Y(1.135), U(0.76) - U(-0.76), Y(1.10) - Y(1.135)); g.fillStyle = '#dfe7f3'; for (let z = -0.74; z < 0.70; z += 0.088) g.fillRect(U(z), Y(1.128), U(z + 0.062) - U(z), Y(1.107) - Y(1.128)); }
    // Rueckleuchten hochkant an den Ecken
    for (const s of [1, -1]) for (const gg of [g, ge]) {
      gg.fillStyle = gg === g ? '#c4131c' : '#7a0006'; gg.fillRect(Math.min(U(0.80 * s), U(0.97 * s)), Y(1.58), Math.abs(U(0.97 * s) - U(0.80 * s)), Y(0.92) - Y(1.58));
      if (gg === g) { gg.fillStyle = '#e8e8e8'; gg.fillRect(Math.min(U(0.80 * s), U(0.97 * s)), Y(1.12), Math.abs(U(0.97 * s) - U(0.80 * s)), Y(1.04) - Y(1.12)); }
    }
    g.fillStyle = '#a4aab1'; g.fillRect(0, Y(0.50), W, Y(0.28) - Y(0.50));
    for (const s of [1, -1]) { g.fillStyle = '#7a0a10'; g.fillRect(Math.min(U(0.70 * s), U(0.86 * s)), Y(0.40), Math.abs(U(0.86 * s) - U(0.70 * s)), Y(0.37) - Y(0.40)); }
    g.fillStyle = '#fafafa'; g.fillRect(U(-0.26), Y(0.71), U(0.26) - U(-0.26), Y(0.60) - Y(0.71));
    g.fillStyle = '#1d3f99'; g.fillRect(U(-0.26), Y(0.71), 18, Y(0.60) - Y(0.71));
    word(g, 'NRW 5-3574', U(0.02), Y(0.655), H * 0.05, '#111', U(0.22) - U(-0.24));
    return [tex(c), tex(e)];
  }
  function topCanvas() {
    const W = 512, H = 1280, [c, g] = cv(W, H);
    const U = z => (0.5 - z / 2) * W, V = x => (x / LEN) * H;   // Canvas oben = Heck
    g.fillStyle = SILVER; g.fillRect(0, 0, W, H);
    g.fillStyle = 'rgba(0,0,0,.06)'; for (const z of [-0.55, -0.18, 0.18, 0.55]) g.fillRect(U(z) - 2, V(0.25), 4, V(3.15) - V(0.25));   // Dachsicken
    g.fillStyle = NEON; g.fillRect(0, 0, W, V(0.05));
    // v9z16: Scheibe genau zwischen Dachkante und Wasserkasten (Geometrie 3,40-4,12), dahinter schwarzer Wasserkasten, dann Haube
    g.fillStyle = GLASS; g.fillRect(0, V(3.42), W, V(4.08) - V(3.42));
    const r = g.createLinearGradient(0, V(3.42), 0, V(4.08)); r.addColorStop(0, 'rgba(170,200,225,.25)'); r.addColorStop(1, 'rgba(170,200,225,0)'); g.fillStyle = r; g.fillRect(0, V(3.42), W, V(4.08) - V(3.42));
    g.fillStyle = '#111519'; g.fillRect(0, V(4.08), W, V(4.16) - V(4.08));
    g.fillStyle = BLUE; g.fillRect(0, V(4.16), W, H - V(4.16));
    // v9z19c: Haubenrand gelb ab |z| 0,78 (deckt die runde Schulter), vorn an den Ecken Oberseite der Scheinwerfer
    for (const s of [1, -1]) { g.beginPath(); g.moveTo(U(0.99 * s), V(4.16)); g.lineTo(U(0.80 * s), V(4.16)); g.lineTo(U(0.775 * s), V(4.90)); g.lineTo(U(0.99 * s), V(4.90)); g.closePath(); g.fillStyle = NEON; g.fill();
      g.beginPath(); g.moveTo(U(0.48 * s), V(4.93)); g.lineTo(U(0.60 * s), V(4.90)); g.lineTo(U(0.99 * s), V(4.90)); g.lineTo(U(0.99 * s), V(5.14)); g.lineTo(U(0.48 * s), V(5.14)); g.closePath(); g.fillStyle = '#3a424c'; g.fill();
      g.fillStyle = '#f2f6fa'; g.fillRect(Math.min(U(0.60 * s), U(0.98 * s)), V(4.91), Math.abs(U(0.98 * s) - U(0.60 * s)), V(4.93) - V(4.91)); }
    g.save(); g.translate(W / 2, (V(4.30) + V(4.90)) / 2); word(g, 'POLIZEI', 0, 0, W * 0.16, '#a9c1ea', W * 0.62); g.restore();   // von vorn lesbar wie auf dem Foto
    return tex(c);
  }
  const ph = (map, o = {}) => new THREE.MeshPhongMaterial({ map, shininess: 70, specular: '#555a60', ...o });
  const [fT, fE] = frontCanvas(), [rT, rE] = rearCanvas();
  const mats = [ph(sideCanvas(true)), ph(fT, { emissive: '#ffffff', emissiveMap: fE, emissiveIntensity: 0.35 }), ph(rT, { emissive: '#ffffff', emissiveMap: rE, emissiveIntensity: 0.6 }),
    ph(topCanvas()), new THREE.MeshLambertMaterial({ color: '#2a2d31' }), ph(sideCanvas(false))];
  const bodyMesh = new THREE.Mesh(body, mats);
  bodyMesh.rotation.y = Math.PI / 2; bodyMesh.position.set(0, 0, Z0); car.add(bodyMesh);
  const L = (c, o = {}) => new THREE.MeshLambertMaterial({ color: c, ...o });
  const box = (w, h, d, m, x, y, z) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, y, z); car.add(b); return b; };
  const dark = L('#1b1d20');
  // Aussenspiegel
  for (const s of [-1, 1]) {
    box(0.10, 0.05, 0.05, dark, s * 0.99, 1.17, Z0 - 3.66);
    const m = box(0.07, 0.20, 0.24, new THREE.MeshPhongMaterial({ color: '#16191d', shininess: 40 }), s * 1.07, 1.23, Z0 - 3.64);
    box(0.012, 0.17, 0.2, L('#2b3440'), s * (1.07 - 0.04), 1.23, Z0 - 3.62);
    m.rotation.y = s * 0.08;
  }
  // Scheibenwischer
  for (const z of [-0.35, 0.35]) { const w = box(0.62, 0.025, 0.03, dark, z, 1.31, Z0 - 4.09); w.rotation.z = z > 0 ? 0.05 : -0.05; }
  // Flacher Lichtbalken auf dem Dach (vorn) und Heck-Blaulichter
  const bar = new THREE.Group(); bar.position.set(0, 1.93, Z0 - 2.55); car.add(bar);
  const bx = (w, h, d, m, x, y, z) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, y, z); bar.add(b); return b; };
  bx(0.06, 0.05, 0.06, dark, -0.55, 0.0, 0); bx(0.06, 0.05, 0.06, dark, 0.55, 0.0, 0);
  bx(1.46, 0.045, 0.30, L('#22262b'), 0, 0.04, 0);
  const lensMat = () => new THREE.MeshPhongMaterial({ color: '#2b55d8', emissive: '#000', transparent: true, opacity: 0.92, shininess: 120, specular: '#9fb6ff' });
  const lA = bx(0.60, 0.075, 0.28, lensMat(), -0.43, 0.10, 0), lB = bx(0.60, 0.075, 0.28, lensMat(), 0.43, 0.10, 0);
  bx(0.24, 0.075, 0.28, L('#dfe3e8'), 0, 0.10, 0);
  for (const s of [-1, 1]) { const e = bx(0.06, 0.06, 0.25, lensMat(), s * 0.76, 0.095, 0); e.material = s < 0 ? lA.material : lB.material; }
  // v9z15: blaue Frontblitzer im Kuehlergrill (wie auf Nutzers Foto), blinken mit dem Lichtbalken
  for (const s of [-1, 1]) box(0.10, 0.028, 0.04, s < 0 ? lA.material : lB.material, s * 0.36, 0.905, Z0 - 5.019);   // v9z26c: auf der geraden Front   // v9z19: oben aussen im Grill wie auf dem Foto
  { const ant = box(0.012, 0.22, 0.012, dark, 0.25, 2.02, Z0 - 1.9); ant.rotation.x = 0.25; box(0.05, 0.03, 0.08, dark, 0.25, 1.925, Z0 - 1.92); }
  const rA = box(0.16, 0.08, 0.12, lensMat(), -0.74, 1.96, Z0 - 0.16), rB = box(0.16, 0.08, 0.12, lensMat(), 0.74, 1.96, Z0 - 0.16);
  // Raeder 225/55 R17 mit Alufelgen, Spur 1,67 m
  const rimTex = (() => { const [c, g] = cv(256, 256); g.fillStyle = '#16181b'; g.fillRect(0, 0, 256, 256);   // v9z15: Radzierblende wie auf den Fotos
    g.beginPath(); g.arc(128, 128, 126, 0, 7); g.fillStyle = '#c4c9cf'; g.fill();
    g.fillStyle = '#3a3f45'; for (let k = 0; k < 14; k++) { g.save(); g.translate(128, 128); g.rotate(k * Math.PI * 2 / 14); g.beginPath(); g.moveTo(-6, -48); g.lineTo(-9, -108); g.lineTo(9, -108); g.lineTo(6, -48); g.fill(); g.restore(); }
    g.beginPath(); g.arc(128, 128, 120, 0, 7); g.lineWidth = 5; g.strokeStyle = '#9aa1a8'; g.stroke();
    g.beginPath(); g.arc(128, 128, 40, 0, 7); g.fillStyle = '#d5dade'; g.fill(); g.beginPath(); g.arc(128, 128, 16, 0, 7); g.fillStyle = '#6d737a'; g.fill();
    return tex(c); })();
  const tyre = new THREE.CylinderGeometry(0.345, 0.345, 0.23, 24); tyre.rotateZ(Math.PI / 2);
  const rimG = new THREE.CircleGeometry(0.235, 24); const rimM = new THREE.MeshLambertMaterial({ map: rimTex });
  const tyreM = L('#141517');
  const wheels = [];
  for (const [x, l] of [[-0.86, 4.20], [0.86, 4.20], [-0.86, 1.00], [0.86, 1.00]]) {
    const w = new THREE.Group(); w.position.set(x, 0.345, Z0 - l); w.rotation.order = 'YXZ';
    w.add(new THREE.Mesh(tyre, tyreM));
    const rim = new THREE.Mesh(rimG, rimM); rim.position.x = Math.sign(x) * 0.117; rim.rotation.y = Math.sign(x) * Math.PI / 2; w.add(rim);
    car.add(w); wheels.push(w);
  }
  // weicher Schatten unter dem Fahrzeug
  const sh = (() => { const [c, g] = cv(128, 256); const r = g.createRadialGradient(64, 128, 10, 64, 128, 128); r.addColorStop(0, 'rgba(0,0,0,.55)'); r.addColorStop(0.6, 'rgba(0,0,0,.35)'); r.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = r; g.fillRect(0, 0, 128, 256); return new THREE.CanvasTexture(c); })();
  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(2.5, 5.9), new THREE.MeshBasicMaterial({ map: sh, transparent: true, depthWrite: false }));
  shadow.rotation.x = -Math.PI / 2; shadow.position.y = 0.012; car.add(shadow);
  // v9z (Nutzer 19.12. 13:22): Bremslicht. Rueckleuchten (Emissionskarte) heller, Leuchtschein dahinter, dritte Bremsleuchte oben an der Heckklappe;
  // beim Rueckwaertsfahren weisse Rueckfahrscheinwerfer
  const glowTex = (r, g0, b) => { const [c, g] = cv(64, 64); const q = g.createRadialGradient(32, 32, 2, 32, 32, 32);
    q.addColorStop(0, `rgba(${r},${g0},${b},1)`); q.addColorStop(0.35, `rgba(${r},${g0},${b},.55)`); q.addColorStop(1, `rgba(${r},${g0},${b},0)`); g.fillStyle = q; g.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c); };
  const glowM = t => new THREE.MeshBasicMaterial({ map: t, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, fog: false });
  const brakeGlow = glowM(glowTex(255, 30, 20)), revGlow = glowM(glowTex(255, 250, 235));
  for (const s of [-1, 1]) {
    const b = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 1.0), brakeGlow); b.position.set(s * 0.84, 1.26, Z0 + 0.05); b.renderOrder = 3; car.add(b);
    const r = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.3), revGlow); r.position.set(s * 0.84, 1.08, Z0 + 0.06); r.renderOrder = 3; car.add(r);
  }
  const cbl = new THREE.MeshBasicMaterial({ color: '#4a0d10' });
  const third = new THREE.Mesh(new THREE.BoxGeometry(0.40, 0.045, 0.03), cbl); third.position.set(0, 1.735, Z0 + 0.005); car.add(third);
  car.userData = { lA, lB, rA, rB, wheels, rearMat: mats[2], brakeGlow, revGlow, cbl, braking: false, reversing: false };
  return car;
}
// v9z: Brems- und Rueckfahrlicht je Bild setzen
function updateCarLights() {
  const ud = car.userData, dn = keys.KeyS || keys.ArrowDown, up = keys.KeyW || keys.ArrowUp;
  const brk = !!((dn && st.v > 0.3) || (up && st.v < -0.3) || (keys.Space && Math.abs(st.v) > 0.3));
  const rev = !!(st.v < -0.3 && !up);
  if (brk !== ud.braking) { ud.braking = brk; ud.rearMat.emissiveIntensity = brk ? 2.6 : 0.6; ud.brakeGlow.opacity = brk ? 0.85 : 0; ud.cbl.color.set(brk ? '#ff2a1e' : '#4a0d10'); }
  if (rev !== ud.reversing) { ud.reversing = rev; ud.revGlow.opacity = rev ? 0.8 : 0; }
}
const car = makeCar(); scene.add(car);
const st = { x: 0, z: 0, h: 0, v: 0, steer: 0, y: 0, vy: 0, pitch: 0, th: 0, drift: 0, slip: 0, dmode: false, dmArm: false }; // h: Wagenrichtung (0 = -z = Norden); y: Hoehe (v9t); th: Bewegungsrichtung (v9z15, Driften)
const angD = (a, b) => Math.atan2(Math.sin(a - b), Math.cos(a - b));
const keys = {};
addEventListener('keydown', e => { keys[e.code] = true; onKey(e); if (['Space', 'ArrowUp', 'ArrowDown'].includes(e.code)) e.preventDefault(); });
addEventListener('keyup', e => { keys[e.code] = false; });
let camMode = 0, showStreet = true, siren = false, mapOpen = false;
// v9z24 (Nutzer 22.12. 09:21 Berlin): Driftmodus zum Umschalten. PC: Strg antippen, Handy: Handbremse antippen. Im Driftmodus bricht das
// Heck beim Einlenken ab ca. 25 km/h aus wie mit der Handbremse, aber ohne zu bremsen; mit Gas bleibt der Drift und kostet kaum Tempo.
// Aus: erneut antippen oder anhalten (unter ca. 7 km/h, nachdem der Wagen im Modus schon schnell war).
function toggleDrift(on) {
  st.dmode = on === undefined ? !st.dmode : !!on; st.dmArm = false;
  const b = document.getElementById('thb'); if (b) b.classList.toggle('on', st.dmode);
  const d = document.getElementById('dmode'); if (d) d.style.display = st.dmode ? 'block' : 'none';
}
try { camMode = (+localStorage.getItem('sm_cam') || 0) % 3; showStreet = localStorage.getItem('sm_street') !== '0'; } catch (e) { }

function physics(dt) {
  const up = keys.KeyW || keys.ArrowUp, dn = keys.KeyS || keys.ArrowDown;
  const lf = keys.KeyA || keys.ArrowLeft, rt = keys.KeyD || keys.ArrowRight, hb = keys.Space;
  // v9w7 (Nutzer 18.12. 23:45): bis 160 km/h vorwaerts, rueckwaerts seit v9z12 80 km/h. Anfahren wie bisher (0-50 ca. 2,2 s), 0-100 ca. 5,5 s, 0-160 ca. 18 s
  if (up) st.v += (st.v < 0 ? 20 : 7.0 * (1 - Math.pow(Math.max(0, st.v) / 46, 1.2))) * dt;
  // v9w8 (Nutzer 23:47): staerker bremsen, 13 -> 20 m/s^2 (aus 100 km/h ca. 1,4 s / 19 m, aus 160 km/h ca. 2,2 s / 49 m)
  // v9z12 (Nutzer 20.12.): rueckwaerts bis 80 km/h (vorher 50). Zugkraft rueckwaerts faellt bis 22,2 m/s auf 0 (0-50 ca. 3,4 s, 0-80 ca. 10 s)
  if (dn) st.v -= (st.v > 0 ? 20 : 5 * (1 - Math.min(1, Math.pow(-st.v / 23.5, 1.6)))) * dt;
  if (!up && !dn) st.v -= Math.sign(st.v) * Math.min(Math.abs(st.v), (1.2 + Math.abs(st.v) * 0.04) * dt);
  if (hb) st.v -= Math.sign(st.v) * Math.min(Math.abs(st.v), ((lf || rt) && st.v > 7 ? 8 : 16) * dt);   // v9z15: mit Lenkung blockiert nur das Heck (Drift)
  st.v = Math.max(-80 / 3.6, Math.min(160 / 3.6, st.v));
  const target = (lf ? 1 : 0) - (rt ? 1 : 0);
  // v9z15 (Nutzer 21.12. 22:10): Driften. Voll eingeschlagen + Bremse oder Handbremse ab ca. 25 km/h -> Heck bricht aus (st.drift 0..1).
  // Mit Gas und eingeschlagener Lenkung haelt sich der Drift, ohne Lenkung faengt sich der Wagen. Der Wagen (st.h) dreht dann schneller,
  // als die Bewegungsrichtung (st.th) folgt; der Schraeglauf (st.slip) kostet etwas Tempo.
  // v9z16 (Nutzer 21.12. 23:03: uebersteuert zu schnell, Gegenlenken zu heftig, um Kurven schwer): Drift baut sich langsamer auf,
  // Drehrate im Drift begrenzt (max. ca. 1,5 rad/s), Gegenlenken dreht sanft und nur bis zur Fahrtrichtung zurueck,
  // Haftung kehrt allmaehlich zurueck. Gas + Lenken in Driftrichtung haelt einen gleichmaessigen Schraeglauf um die Kurve.
  const dm = st.dmode; if (dm && st.v > 7) st.dmArm = true;
  if (dm && st.dmArm && Math.abs(st.v) < 2) toggleDrift(false);
  const brakeIn = hb || dm || (dn && st.v > 0.5), into = target && Math.sign(target) === Math.sign(st.slip || target), cs = target && !into;
  if (st.v > 7 && target && brakeIn) st.drift = Math.min(1, st.drift + dt * 2.6);
  else if (st.v > 5 && st.drift > 0.2 && up && into) st.drift = Math.max(0, st.drift - dt * 0.12);
  else st.drift = Math.max(0, st.drift - dt * (cs ? 0.9 : target ? 0.8 : 1.6) * (Math.abs(st.slip) > 0.3 ? 0.75 : 1));
  if (st.v <= 0.5) st.drift = 0;
  // v9f: Lenkung ruhiger (Nutzer). Vito-Radstand 3,20 m, Einschlag max. ca. 0,55 rad (Wendekreis ca. 12 m);
  // mit dem Tempo deutlich weniger Einschlag, Lenkrad dreht langsamer ein als zurueck (im Drift mehr Einschlag)
  const sT = target * 0.55 / (1 + Math.abs(st.v) / 8 * (1 - 0.45 * st.drift)), ds = sT - st.steer;
  st.steer += ds * Math.min(1, dt * (Math.abs(sT) > Math.abs(st.steer) ? 2.6 + 1.2 * st.drift : 4));
  let yaw = st.v * Math.tan(st.steer) / 3.2 * (hb && st.drift < 0.4 ? 1.3 : 1);
  if (st.drift > 0.02) {
    if (cs) yaw = Math.sign(yaw) * Math.min(Math.abs(yaw) * 0.6, Math.max(0.35, 2.0 * Math.abs(st.slip)));   // Gegenlenken: nur bis zur Fahrtrichtung
    else yaw *= 1 + (up ? 0.4 : 0.3) * st.drift;
    const wmax = 1.5 + 1.5 * (1 - st.drift); yaw = Math.max(-wmax, Math.min(wmax, yaw));
  }
  st.h += yaw * dt;
  if (st.v < 0.5) { st.th = st.h; st.slip = 0; }
  else {
    const k = 2.2 + 15.8 * Math.pow(1 - st.drift, 3); st.th += angD(st.h, st.th) * Math.min(1, k * dt);
    let sl = angD(st.h, st.th); if (Math.abs(sl) > 1.1) { st.th = st.h - Math.sign(sl) * 1.1; sl = Math.sign(sl) * 1.1; } st.slip = sl;
    st.v = Math.max(0, st.v - Math.abs(Math.sin(sl)) * (dm && !dn ? (up ? 0.6 : 1.8) : 4.2) * dt * Math.min(1, st.v / 5));   // v9z24: im Driftmodus kaum Tempoverlust
  }
  const steps = Math.ceil(Math.abs(st.v) * dt / 0.4) || 1;
  let hitC = -1, hnx = 0, hnz = 0;   // v9w5: staerkster Aufprall dieses Bilds (c = Anteil der Fahrt gegen die Wand) und Wandnormale
  for (let k = 0; k < steps; k++) {
    const ox = st.x, oz = st.z;
    st.x += -Math.sin(st.th) * st.v * dt / steps; st.z += -Math.cos(st.th) * st.v * dt / steps;
    const mx = st.x, mz = st.z;
    let hit = false, block = false;
    for (const off of [1.45, 0, -1.45]) {
      const p = { x: st.x - Math.sin(st.h) * off, z: st.z - Math.cos(st.h) * off };
      if (collide(p, 1.0)) { st.x += p.x - (st.x - Math.sin(st.h) * off); st.z += p.z - (st.z - Math.cos(st.h) * off); hit = true; }
      const p3 = { x: st.x - Math.sin(st.h) * off, z: st.z - Math.cos(st.h) * off };
      if (LEVG.size && collide3(p3, 1.0, st.y + 0.5)) { st.x += p3.x - (st.x - Math.sin(st.h) * off); st.z += p3.z - (st.z - Math.cos(st.h) * off); hit = true; }
    }
    // v9t: Hoehe. Stufen ueber 0,9 m (Widerlager, Boeschungskante von unten) halten auf; sonst der Fahrflaeche folgen
    if (LEVG.size) {
      const sy = surfAt(st.x, st.z, st.y);
      if (sy > st.y + 0.9) { st.x = ox; st.z = oz; hit = true; block = true; }
      else if (sy >= st.y - 0.35 - Math.abs(st.v) * dt / steps * 0.6) { st.y = sy; st.vy = 0; }
      else { st.vy -= 9.81 * dt / steps; st.y = Math.max(sy, st.y + st.vy * dt / steps); if (st.y === sy) st.vy = 0; }
    }
    if (hit) {
      // Wandnormale aus der Verschiebung durch die Kollision; c = 1 frontal, ~0 streifend
      let c = 1, nx = 0, nz = 0;
      const px = st.x - mx, pz = st.z - mz, pl = Math.hypot(px, pz);
      if (!block && pl > 1e-5) { nx = px / pl; nz = pz / pl; const sg = Math.sign(st.v) || 1; c = Math.max(0, (Math.sin(st.th) * nx + Math.cos(st.th) * nz) * sg); }
      if (c > hitC) { hitC = c; hnx = nx; hnz = nz; }
    }
  }
  if (hitC >= 0) {
    // v9w5 (Nutzer 21:22: leichtes seitliches Anstossen an die Bande kostete das ganze Tempo): Tempoverlust nach Aufprallwinkel,
    // einmal je Bild statt je Teilschritt; streifend gleitet der Wagen an der Wand entlang
    const v0 = Math.abs(st.v);
    st.v *= 1 - 0.55 * hitC * hitC - 0.015;
    if (hitC < 0.75 && (hnx || hnz)) {   // Fahrtrichtung zur Wand hin ausrichten (Tangente in Fahrtrichtung)
      const sg = Math.sign(st.v) || 1, fx = -Math.sin(st.th) * sg, fz = -Math.cos(st.th) * sg, dn = fx * hnx + fz * hnz;
      if (dn < 0) { let tx = fx - dn * hnx, tz = fz - dn * hnz; const tl = Math.hypot(tx, tz) || 1; tx /= tl; tz /= tl;
        const ht = Math.atan2(-tx * sg, -tz * sg); let dh = Math.atan2(Math.sin(ht - st.th), Math.cos(ht - st.th)); st.h += dh * 0.6; st.th += dh * 0.6; }
    }
    if (v0 * hitC > 6) bump(v0 * hitC, 'wall');
  }
  npcContacts(dt); updateSkid(dt);
  if (LEVG.size) {   // Neigung aus Vorder- und Hinterachse (Radstand 3,2 m)
    const fx = -Math.sin(st.h), fz = -Math.cos(st.h);
    const yf = surfAt(st.x + fx * 1.6, st.z + fz * 1.6, st.y), yr = surfAt(st.x - fx * 1.6, st.z - fz * 1.6, st.y);
    const tp = Math.abs(yf - st.y) < 1.2 && Math.abs(yr - st.y) < 1.2 ? Math.atan2(yf - yr, 3.2) : 0;
    st.pitch += (tp - st.pitch) * Math.min(1, dt * 8);
  } else st.pitch = 0;
  car.rotation.order = 'YXZ'; car.position.set(st.x, st.y + 0.08, st.z); car.rotation.y = st.h; car.rotation.x = st.pitch;
  const ud = car.userData; ud.wheels[0].rotation.y = ud.wheels[1].rotation.y = st.steer;
  for (const w of ud.wheels) w.rotation.x -= st.v * dt / 0.34;
}

// ------------------------------------------------------------ v9z15 (Nutzer 21.12. 22:10): Zusammenstoesse mit Autos, Radfahrern und Fussgaengern
// ohne Schaden und ohne Punktabzug. Stoss nach Impulserhaltung (Vito 2,3 t, Pkw 1,5 t, Mensch 0,08 t, Rad mit Fahrer 0,1 t);
// angestossene Autos rutschen weg, bleiben kurz stehen und fahren dann zurueck in ihre Spur; Menschen und Radfahrer fallen um und stehen wieder auf.
const CAR_HL = 2.57, CAR_HW = 0.97, M_POL = 2.3;
function obbHit(ax, az, ah, al, aw, bx, bz, bh, bl, bw) {   // 2D-Rechtecke (Mitte, Richtung, halbe Laenge/Breite) -> [Normale von B nach A, Ueberlappung] oder null
  const A = [[-Math.sin(ah), -Math.cos(ah)], [Math.cos(ah), -Math.sin(ah)]], B = [[-Math.sin(bh), -Math.cos(bh)], [Math.cos(bh), -Math.sin(bh)]];
  const dx = ax - bx, dz = az - bz; let best = 1e9, bn = null;
  for (const [ux, uz] of [...A, ...B]) {
    const ra = al * Math.abs(A[0][0] * ux + A[0][1] * uz) + aw * Math.abs(A[1][0] * ux + A[1][1] * uz);
    const rb = bl * Math.abs(B[0][0] * ux + B[0][1] * uz) + bw * Math.abs(B[1][0] * ux + B[1][1] * uz);
    const d = dx * ux + dz * uz, ov = ra + rb - Math.abs(d); if (ov <= 0) return null;
    if (ov < best) { best = ov; bn = d >= 0 ? [ux, uz] : [-ux, -uz]; }
  }
  return [bn[0], bn[1], best];
}
function polVel() { return [-Math.sin(st.th) * st.v, -Math.cos(st.th) * st.v]; }
function setPolVel(vx, vz) {   // Geschwindigkeit nach dem Stoss zurueck in Tempo + Bewegungsrichtung
  const fx = -Math.sin(st.h), fz = -Math.cos(st.h), sp = Math.hypot(vx, vz), pr = vx * fx + vz * fz;
  if (pr >= 0 && sp > 0.3) { st.v = sp; st.th = Math.atan2(-vx, -vz); if (Math.abs(angD(st.h, st.th)) > 1.1) st.th = st.h - Math.sign(angD(st.h, st.th)) * 1.1; }
  else { st.v = pr; st.th = st.h; }
}
function npcContacts(dt) {
  let worst = 0, wk = 'soft';
  if (TRAFFIC.net) for (const c of TRAFFIC.cars) {
    const md = CARMODELS[c.model], bl = md.L / 2, bw = 0.92, cx = c.x + (c.kx || 0), cz = c.z + (c.kz || 0), ch = c.h + (c.kh || 0);
    if (Math.abs(cx - st.x) > 7 || Math.abs(cz - st.z) > 7) continue;
    const hit = obbHit(st.x, st.z, st.h, CAR_HL, CAR_HW, cx, cz, ch, bl, bw); if (!hit) continue;
    const [nx, nz, ov] = hit, mB = c.model === 3 ? 2.0 : 1.5, sA = mB / (M_POL + mB), sB = M_POL / (M_POL + mB);
    st.x += nx * ov * sA; st.z += nz * ov * sA; c.kx = (c.kx || 0) - nx * ov * sB; c.kz = (c.kz || 0) - nz * ov * sB;
    const [vx, vz] = polVel(), bvx = (c.dx || 0) * c.v + (c.kvx || 0), bvz = (c.dz || 0) * c.v + (c.kvz || 0), vn = (vx - bvx) * nx + (vz - bvz) * nz;
    if (vn < 0) {
      const j = -(1.25) * vn / (1 / M_POL + 1 / mB);
      setPolVel(vx + j / M_POL * nx, vz + j / M_POL * nz);
      c.kvx = (c.kvx || 0) - j / mB * nx; c.kvz = (c.kvz || 0) - j / mB * nz;
      const rx = st.x - cx, rz = st.z - cz, tq = (rx * -nz - rz * -nx) * j;   // Drehimpuls aus dem Hebel zur Fahrzeugmitte
      c.kw = (c.kw || 0) + Math.max(-2.5, Math.min(2.5, tq / (mB * (md.L * md.L + 3.4) / 12) * 0.6));
      c.stun = 2 + Math.random() * 1.5; worst = Math.max(worst, -vn); wk = 'car';
    }
  }
  for (const [list, R, m] of [[PEDS.list, 0.32, 0.08], [BIKES.list, 0.45, 0.1]]) for (const p of list) {
    const px = p.x, pz = p.z; if (Math.abs(px - st.x) > 16 || Math.abs(pz - st.z) > 16 || p.down) continue;
    const fx = -Math.sin(st.h), fz = -Math.cos(st.h), rx = px - st.x, rz = pz - st.z;
    if (st.v > 4 && !(p.dodge > 0)) {   // ausweichen: wer den Wagen kommen sieht, springt zur Seite (nicht jeder reagiert rechtzeitig)
      const al = rx * -Math.sin(st.th) + rz * -Math.cos(st.th), lat = rx * Math.cos(st.th) - rz * Math.sin(st.th);
      if (al > CAR_HL && al < CAR_HL + st.v * 1.1 && Math.abs(lat) < CAR_HW + 0.7) {
        p.dodge = 2.5; if (Math.random() < 0.7) { const sd = lat >= 0 ? 1 : -1, j = 3.2 + Math.random(); p.kvx = (p.kvx || 0) + Math.cos(st.th) * sd * j; p.kvz = (p.kvz || 0) - Math.sin(st.th) * sd * j; }
      }
    } else if (p.dodge > 0) p.dodge -= dt;
    if (Math.abs(rx) > 4 || Math.abs(rz) > 4) continue;
    const a = Math.max(-CAR_HL, Math.min(CAR_HL, rx * fx + rz * fz)), b = Math.max(-CAR_HW, Math.min(CAR_HW, rx * fz - rz * fx));
    const qx = st.x + fx * a + fz * b, qz = st.z + fz * a - fx * b, dx = px - qx, dz = pz - qz, d = Math.hypot(dx, dz);
    if (d >= R) continue;
    const nx = d > 1e-4 ? dx / d : (b >= 0 ? fz : -fz), nz = d > 1e-4 ? dz / d : (b >= 0 ? -fx : fx);
    const [vx, vz] = polVel(), vn = vx * nx + vz * nz;
    p.kx = (p.kx || 0) + nx * (R - d); p.kz = (p.kz || 0) + nz * (R - d);
    if (vn > 2.2) {   // umfallen: Schwung aus dem Stoss, faellt in Stossrichtung
      const kv = Math.min(5.5, vn * 0.7); p.kvx = nx * kv + vx * 0.1; p.kvz = nz * kv + vz * 0.1; p.down = 0.001; p.fdx = p.kvx / Math.hypot(p.kvx, p.kvz); p.fdz = p.kvz / Math.hypot(p.kvx, p.kvz);
      const j = m * kv; setPolVel(vx - j / M_POL * nx, vz - j / M_POL * nz); if (worst < vn) { worst = vn; if (wk !== 'car') wk = 'soft'; }
    } else if (vn > 0) { p.kvx = (p.kvx || 0) + nx * vn; p.kvz = (p.kvz || 0) + nz * vn; }
  }
  if (worst > (wk === 'soft' ? 2.2 : 3)) bump(worst, wk);
}
// Knuff-Zustand eines Fussgaengers/Radfahrers: Rutschen, Liegen (down 0..3,2 s), Aufstehen, dann zurueck auf den Weg
function knockStep(p, dt) {
  if (p.down) {
    p.down += dt;
    if (p.down > 3.4) { p.down = 0; }
  }
  if (p.kvx || p.kvz) { p.kx = (p.kx || 0) + p.kvx * dt; p.kz = (p.kz || 0) + p.kvz * dt; const sp = Math.hypot(p.kvx, p.kvz), nsp = Math.max(0, sp - (p.down ? 9 : 6) * dt); p.kvx *= sp > 0 ? nsp / sp : 0; p.kvz *= sp > 0 ? nsp / sp : 0; if (!nsp) p.kvx = p.kvz = 0; }
  if (!p.down && (p.kx || p.kz) && !(p.kvx || p.kvz)) { const d = Math.hypot(p.kx, p.kz), nd = Math.max(0, d - 0.9 * dt); p.kx *= nd / d; p.kz *= nd / d; if (!nd) p.kx = p.kz = 0; }
  return !!p.down || !!(p.kvx || p.kvz);
}
const _fm = new THREE.Matrix4(), _fm2 = new THREE.Matrix4(), _fq = new THREE.Quaternion(), _fax = new THREE.Vector3();
function fallAngle(p) {   // 0 aufrecht .. 1 liegend
  if (!p.down) return 0; const t = p.down; return t < 0.35 ? (t / 0.35) ** 1.6 : t < 2.4 ? 1 : t < 3.2 ? 1 - (t - 2.4) / 0.8 : 0;
}
function fallMat(m, p, x, y, z, side) {   // Matrix m um den Fusspunkt kippen (in Stossrichtung, Radfahrer seitlich)
  const f = fallAngle(p); if (!f) return m;
  let ax = p.fdz || 0, az = -(p.fdx || 0);
  if (side) { const fx = -Math.sin(p.h), fz = -Math.cos(p.h); ax = fx; az = fz; if ((p.fdx || 0) * fz - (p.fdz || 0) * fx < 0) { ax = -ax; az = -az; } }
  _fq.setFromAxisAngle(_fax.set(ax, 0, az).normalize(), f * 1.45);
  _fm.makeTranslation(x, y, z).multiply(_fm2.makeRotationFromQuaternion(_fq)).multiply(_fm2.makeTranslation(-x, -y, -z));
  return m.premultiply(_fm);
}
// Reifenspuren und Quietschen beim Driften und bei Vollbremsungen
const SKID = { n: 1400, i: 0, geo: null, mesh: null, last: [null, null, null, null], snd: null, bt: 0 };
function initSkid() {
  const g = new THREE.BufferGeometry(), P = new Float32Array(SKID.n * 6 * 3); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setDrawRange(0, 0);
  SKID.geo = g; SKID.mesh = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: '#0d0d0d', transparent: true, opacity: 0.62, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }));
  SKID.mesh.frustumCulled = false; SKID.mesh.renderOrder = 1; scene.add(SKID.mesh);
}
function updateSkid(dt) {
  // v9z16 (Nutzer 21.12. 23:04: Bremsspuren selten sichtbar, nie direkt beim Bremsen): Spuren lagen 3 cm hoch, die ebenen Fahrbahnen
  // aber 8 cm -> meist verdeckt. Jetzt knapp ueber der Fahrbahn; Vollbremsung zeichnet sofort an allen vier Raedern, Drift/Handbremse hinten.
  if (!SKID.geo) initSkid();
  const dn = keys.KeyS || keys.ArrowDown, brk = dn && st.v > 2.5, hbk = keys.Space && st.v > 3;
  SKID.bt = brk || hbk ? SKID.bt + dt : 0;
  const sp = Math.min(1, Math.abs(st.v) / 5), drift = Math.min(1, Math.max(0, (Math.abs(st.slip) - 0.08) * 3.5));
  const rear = Math.max(drift, brk || hbk ? 0.85 : 0) * sp, front = (brk ? 0.7 : 0) * sp * (SKID.bt < 1.2 ? 1 : 0.5);
  const fx = -Math.sin(st.h), fz = -Math.cos(st.h), P = SKID.geo.attributes.position.array;
  const yRoad = Math.abs(st.y) < 0.02 ? 0.095 : st.y + 0.045;   // ebene Welt: Fahrbahn liegt 8 cm hoch, Markierungen 9 cm
  for (let w = 0; w < 4; w++) {
    const fr = w >= 2, amt = fr ? front : rear, lx = w % 2 ? 0.86 : -0.86, ax = fr ? 1.63 : -1.57;
    const x = st.x - fz * lx + fx * ax, z = st.z + fx * lx + fz * ax, y = yRoad, L = SKID.last[w];
    if (amt > 0.05 && L && Math.hypot(x - L[0], z - L[1]) > 0.3) {
      const dx = x - L[0], dz = z - L[1], l = Math.hypot(dx, dz), hw = 0.115, ox = -dz / l * hw, oz = dx / l * hw, o = (SKID.i % SKID.n) * 18;
      const q = [L[0] - ox, L[2], L[1] - oz, L[0] + ox, L[2], L[1] + oz, x + ox, y, z + oz, L[0] - ox, L[2], L[1] - oz, x + ox, y, z + oz, x - ox, y, z - oz];
      for (let k = 0; k < 18; k++) P[o + k] = q[k];
      SKID.i++; SKID.geo.setDrawRange(0, Math.min(SKID.i, SKID.n) * 6); SKID.geo.attributes.position.needsUpdate = true; SKID.last[w] = [x, z, y];
    } else if (amt <= 0.05 || !L) SKID.last[w] = amt > 0.05 ? [x, z, y] : null;
  }
  squeal(Math.max(rear, front * 0.8));
}
function squeal(amt) {
  const a = ac; if (!a || !engBus) return;
  if (!SKID.snd) {
    const len = a.sampleRate * 2, b = a.createBuffer(1, len, a.sampleRate), d = b.getChannelData(0); for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    const src = a.createBufferSource(); src.buffer = b; src.loop = true;
    const b1 = a.createBiquadFilter(); b1.type = 'bandpass'; b1.frequency.value = 1350; b1.Q.value = 9;
    const b2 = a.createBiquadFilter(); b2.type = 'bandpass'; b2.frequency.value = 2250; b2.Q.value = 12;
    const g = a.createGain(); g.gain.value = 0; src.connect(b1).connect(g); src.connect(b2).connect(g); g.connect(engBus); src.start();
    SKID.snd = { g, b1, b2 };
  }
  const t = a.currentTime, on = REVP.open || mapOpen || menuOpen || distMenuOpen ? 0 : amt;
  SKID.snd.g.gain.setTargetAtTime(on * 0.55 * Math.min(1, ENG.vol * 6 + 0.25), t, 0.06);
  SKID.snd.b1.frequency.setTargetAtTime(1250 + 250 * amt + Math.random() * 60, t, 0.05);
}
const camPos = new THREE.Vector3(), camLook = new THREE.Vector3();
// v9z (Nutzer 19.12. 13:25): beim Rueckwaertsfahren schwenkt die Kamera um den Wagen nach hinten (wie Rueckfahrkamera);
// zurueck nach vorn erst mit Gas (W) oder sobald der Wagen vorwaerts rollt, damit sie beim Rangieren im Stand nicht hin und her springt
// v9z2 (Nutzer 20.12. 02:18): erst nach 2,5 s Rueckwaertsfahrt umschalten, kurzes Zuruecksetzen behaelt die normale Ansicht
let camRev = 0, camRevT = 0, revHold = 0;
// v9z12 (Nutzer 20.12.): Kamera mit Wischen (Touch) bzw. Ziehen (Maus) frei schwenken; beim Fahren dreht sie zurueck nach vorn/hinten
const CAMO = { yaw: 0, el: 0, drag: null };
canvas.addEventListener('pointerdown', e => {
  if (!document.body.classList.contains('playing') || mapOpen || menuOpen || (e.pointerType === 'mouse' && e.button !== 0)) return;
  if (CAMO.drag) return; CAMO.drag = { id: e.pointerId, x: e.clientX, y: e.clientY }; try { canvas.setPointerCapture(e.pointerId); } catch (x) { }
});
canvas.addEventListener('pointermove', e => {
  const d = CAMO.drag; if (!d || d.id !== e.pointerId) return;
  CAMO.yaw += (e.clientX - d.x) * 0.006; CAMO.el = Math.max(-0.3, Math.min(1, CAMO.el - (e.clientY - d.y) * 0.004)); d.x = e.clientX; d.y = e.clientY;
});
for (const ev of ['pointerup', 'pointercancel', 'lostpointercapture']) canvas.addEventListener(ev, e => { if (CAMO.drag && CAMO.drag.id === e.pointerId) CAMO.drag = null; });
const REV_DELAY = 2.0;    // Nutzer 20.12. 17:24: 2 s (vorher 2,5)
function updateCam(dt, snap) {
  if (window.__freeCam) { const [p, l] = window.__freeCam; camera.position.set(...p); camera.lookAt(...l); car.visible = true; return; }
  const upk = keys.KeyW || keys.ArrowUp;
  if (st.v < -0.5 && !upk) revHold += dt; else if (upk || st.v > -0.2) revHold = 0;
  if (revHold >= REV_DELAY) camRevT = 1; else if (upk || st.v > 0.5 || (snap && st.v >= 0)) camRevT = 0;
  camRev = snap ? camRevT : camRev + (camRevT - camRev) * Math.min(1, dt * 3.2);
  if (snap) { CAMO.yaw = CAMO.el = 0; }
  else if (!CAMO.drag && Math.abs(st.v) > 1) {   // beim Fahren zurueck in die Standardrichtung (kuerzester Weg)
    CAMO.yaw = Math.atan2(Math.sin(CAMO.yaw), Math.cos(CAMO.yaw)); const kd = Math.exp(-dt * 1.6); CAMO.yaw *= kd; CAMO.el *= kd;
    if (Math.abs(CAMO.yaw) < 1e-3) CAMO.yaw = 0; if (Math.abs(CAMO.el) < 1e-3) CAMO.el = 0;
  }
  const sr = camRev * camRev * (3 - 2 * camRev), ha = st.h - 0.5 * st.slip + Math.PI * sr + CAMO.yaw, el = CAMO.el;   // v9z15: im Drift halb in Fahrtrichtung
  const fx = -Math.sin(ha), fz = -Math.cos(ha);
  let p, l;
  const cy = st.y, tg = Math.tan(st.pitch) * Math.cos(Math.PI * sr);   // v9t: Kamera folgt der Hoehe und Neigung
  if (camMode === 0) { p = new THREE.Vector3(st.x - fx * 9, 3.8 + el * 8 + cy - tg * 9, st.z - fz * 9); l = new THREE.Vector3(st.x + fx * 6, 1.2 + cy + tg * 6, st.z + fz * 6); }
  else if (camMode === 1) { p = new THREE.Vector3(st.x + fx * 0.1, 1.35 + cy, st.z + fz * 0.1); l = new THREE.Vector3(st.x + fx * 20, 1.2 - el * 14 + cy + tg * 20, st.z + fz * 20); }
  else { p = new THREE.Vector3(st.x - fx * 18, 12 + el * 12 + cy, st.z - fz * 18); l = new THREE.Vector3(st.x + fx * 4, cy, st.z + fz * 4); }
  if (LEVG.size && camMode !== 1) p.y = Math.max(p.y, surfAt(p.x, p.z, p.y) + 1.6);
  const k = snap || camMode === 1 ? 1 : 1 - Math.exp(-dt * 5);
  camPos.lerp(p, k); camLook.lerp(l, k); camera.position.copy(camPos); camera.lookAt(camLook);
  car.visible = camMode !== 1;
}

// ------------------------------------------------------------ Audio
let ac = null, sirenNode = null;
function audio() { if (!ac) { try { ac = new AudioContext(); setTimeout(loadCrash, 0); } catch (e) { } } return ac; }
function beep(f = 1200, d = 0.12, t0 = 0) { const a = audio(); if (!a) return; const o = a.createOscillator(), g = a.createGain(); o.type = 'square'; o.frequency.value = f; g.gain.value = 0.05; o.connect(g).connect(a.destination); o.start(a.currentTime + t0); o.stop(a.currentTime + t0 + d); }
// v9z16 (Nutzer 21.12. 23:04: Kollisionssound verbessern): Aufprall aus drei Teilen statt Saegezahn: dumpfer Schlag (Sinus mit
// fallender Tonhoehe), Knautschen (gefiltertes Rauschen) und bei Blech kurzes metallisches Nachklingen; Staerke nach Aufprallgeschwindigkeit.
// kind: 'wall' (Bande, Mauer), 'car' (Blech an Blech), 'soft' (Fussgaenger, Radfahrer: nur gedaempfter Schlag)
const BUMP = { noise: null, t: 0 };
// v9z17 (Nutzer 21.12. 23:26, zwei freie Crash-Aufnahmen): sound/crash1.txt = schwerer Aufprall (Aufnahme 1 ab dem Einschlag, 1,9 s),
// crash2.txt = mittlerer Aufprall (Aufnahme 2, 1,26 s); WAV 24 kHz mono als Base64 wie horn.txt. Leichte Stoesse = nur der Anfang von
// crash2, kurz ausgeblendet. Fussgaenger/Radfahrer ('soft') und solange die Aufnahmen noch laden: die synthetischen Klaenge von v9z16.
const CRASH = { bufs: [null, null], loading: null };
function loadCrash() {
  if (CRASH.loading) return CRASH.loading; const a = audio(); if (!a) return null;
  CRASH.loading = Promise.all(['sound/crash1.txt', 'sound/crash2.txt'].map((f, i) => fetch(f).then(r => { if (!r.ok) throw new Error(f); return r.text(); }).then(t => {
    const bin = atob(t.trim()), u = new Uint8Array(bin.length); for (let k = 0; k < bin.length; k++) u[k] = bin.charCodeAt(k);
    return new Promise((res, rej) => a.decodeAudioData(u.buffer, res, rej));
  }).then(b => { CRASH.bufs[i] = b; }))).catch(e => { console.warn('Crash-Aufnahmen nicht geladen', e); });
  return CRASH.loading;
}
function crashRec(a, t, s, kind) {
  const heavy = s > 0.68, light = s < 0.38, buf = CRASH.bufs[heavy ? 0 : 1]; if (!buf) return false;
  const src = a.createBufferSource(); src.buffer = buf; src.playbackRate.value = (kind === 'wall' ? 0.9 : 1) * (0.94 + Math.random() * 0.12);
  const g = a.createGain(), vol = (0.22 + 0.5 * s) * (kind === 'wall' ? 0.9 : 1);
  g.gain.setValueAtTime(vol, t);
  if (light) { g.gain.setValueAtTime(vol, t + 0.12); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.45); }
  let node = src;
  if (kind === 'wall') { const f = a.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 2600 + 3000 * s; src.connect(f); node = f; }   // Mauer/Bande etwas dumpfer
  node.connect(g).connect(a.destination); src.start(t); src.stop(t + (light ? 0.5 : buf.duration / src.playbackRate.value + 0.05));
  return true;
}
function bump(sp = 8, kind = 'wall') {
  const a = audio(); if (!a || REVP.open) return; const t = a.currentTime; if (t - BUMP.t < 0.12) return; BUMP.t = t;
  if (kind !== 'soft') { if (!CRASH.loading) loadCrash(); if (crashRec(a, t, Math.min(1, Math.max(0.2, sp / 14)), kind)) return; }
  if (!BUMP.noise) { const n = a.sampleRate, b = a.createBuffer(1, n, n), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1; BUMP.noise = b; }
  const s = Math.min(1, Math.max(0.25, sp / 14)), out = a.createGain(); out.gain.value = kind === 'soft' ? 0.5 : 0.9; out.connect(a.destination);
  const env = (node, peak, dec, t0 = 0) => { const g = a.createGain(); g.gain.setValueAtTime(0.0001, t + t0); g.gain.exponentialRampToValueAtTime(peak, t + t0 + 0.004); g.gain.exponentialRampToValueAtTime(0.0001, t + t0 + dec); node.connect(g).connect(out); return g; };
  // 1) dumpfer Schlag
  const o = a.createOscillator(); o.type = 'sine'; o.frequency.setValueAtTime(kind === 'soft' ? 130 : 105, t); o.frequency.exponentialRampToValueAtTime(kind === 'soft' ? 60 : 42, t + 0.2);
  env(o, 0.55 * s, kind === 'soft' ? 0.18 : 0.32); o.start(t); o.stop(t + 0.4);
  // 2) Knautschen / Aufschlag: Rauschen, tief- oder bandpassgefiltert
  const n1 = a.createBufferSource(); n1.buffer = BUMP.noise; n1.playbackRate.value = 0.8 + Math.random() * 0.4;
  const f1 = a.createBiquadFilter(); f1.type = kind === 'soft' ? 'lowpass' : 'bandpass'; f1.frequency.value = kind === 'soft' ? 500 : 700 + 500 * s; f1.Q.value = 0.7;
  n1.connect(f1); env(f1, (kind === 'soft' ? 0.35 : 0.5) * s, kind === 'soft' ? 0.12 : 0.22 + 0.12 * s); n1.start(t, Math.random() * 0.5); n1.stop(t + 0.5);
  if (kind === 'soft') return;
  // 3) Blech: kurzes Nachklingen auf zwei, drei unharmonischen Frequenzen, bei starkem Stoss Splittern (Kunststoff/Glas)
  for (const fr of [1630, 2470, 3710].slice(0, kind === 'car' ? 3 : 2)) {
    const n2 = a.createBufferSource(); n2.buffer = BUMP.noise; const f2 = a.createBiquadFilter(); f2.type = 'bandpass'; f2.frequency.value = fr * (0.92 + Math.random() * 0.16); f2.Q.value = 28;
    n2.connect(f2); env(f2, (kind === 'car' ? 0.9 : 0.55) * s, 0.35 + 0.25 * s, 0.005); n2.start(t, Math.random() * 0.5); n2.stop(t + 0.7);
  }
  if (s > 0.6) for (let k = 0; k < 3 + Math.round(4 * s); k++) {
    const n3 = a.createBufferSource(); n3.buffer = BUMP.noise; const f3 = a.createBiquadFilter(); f3.type = 'highpass'; f3.frequency.value = 4500 + Math.random() * 2500;
    n3.connect(f3); env(f3, 0.12 * s, 0.03 + Math.random() * 0.04, 0.03 + Math.random() * 0.22); n3.start(t, Math.random() * 0.5); n3.stop(t + 0.4);
  }
}
// Martinshorn: drei Klangvarianten zum Vergleich (Taste J). Belegte Eckdaten: reine Quarte a' 440 Hz / d'' 587,3 Hz
// (DIN 14610 laut Wikipedia "Folgetonhorn"/"Sondersignal"), Polizei-Zyklus ca. 2,3 s, Feuerwehr/Rettung ca. 4 s
// (Howard u. a., Acoustics Australia 2011), Martin-Horn ca. 3 s (Hersteller). Elektronische Anlagen (z. B. Haensch)
// bieten Stadt-/Landsignal und "Kompressor-Sound" nach DIN 14610 ueber Druckkammerlautsprecher.
const SIRENS = [
  { name: 'Aufnahme', kind: 'rec' },   // v9d: echte Aufnahme, 409/549 Hz, Zyklus 1,515 s
  { name: 'Elektronisch, Stadtsignal', T: 1.15, kind: 'el' },
  { name: 'Kompressor (Martin-Horn)', T: 1.5, kind: 'pn' },
  { name: 'Elektronisch, Landsignal', T: 2.0, kind: 'el' },
];
let sirenVar = 0; try { sirenVar = (+localStorage.getItem('sm_siren3') || 0) % SIRENS.length; } catch (e) { }
// Aufnahme: sound/horn.txt = base64(WAV 32 kHz mono). Anschlag 0,754 s, danach nahtlose Schleife ueber 5 Zyklen (7,575 s)
const HORN = { buf: null, loading: null, loopStart: 0.754, loopEnd: 8.3288, gain: 0.226 };   // v9f: Mittelweg (Nutzer)
function loadHorn() {
  if (HORN.loading) return HORN.loading; const a = audio(); if (!a) return null;
  HORN.loading = fetch('sound/horn.txt').then(r => r.text()).then(t => {
    const bin = atob(t.trim()), u = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i);
    return new Promise((res, rej) => a.decodeAudioData(u.buffer, res, rej));
  }).then(b => { HORN.buf = b; return b; }).catch(e => { console.warn('Martinshorn-Aufnahme nicht geladen', e); HORN.loading = null; return null; });
  return HORN.loading;
}
let sirenIR = null;
function roomIR(a) {   // kurzer Strassen-Nachhall (Hauswaende), synthetisch
  if (sirenIR) return sirenIR;
  const len = Math.floor(a.sampleRate * 0.9), b = a.createBuffer(2, len, a.sampleRate);
  for (let c = 0; c < 2; c++) { const d = b.getChannelData(c); let lp = 0; for (let i = 0; i < len; i++) { const t = i / a.sampleRate; lp += 0.35 * ((Math.random() * 2 - 1) - lp); d[i] = t < 0.012 ? 0 : lp * Math.exp(-t * 6.5) * (1 + 0.6 * Math.exp(-((t - 0.045 - c * 0.01) ** 2) / 0.00002)); } }
  return sirenIR = b;
}
function sirenWave(a, kind) {
  const N = 40, re = new Float32Array(N), im = new Float32Array(N);
  for (let n = 1; n < N; n++) {
    if (kind === 'el') im[n] = n % 2 ? 1 / n : 0.06 / n;                 // Rechteck aus dem Verstaerker (ungerade Obertoene)
    else im[n] = 1 / Math.pow(n, 0.85) * (n % 2 ? 1 : 0.8);               // Membranhorn: alle Obertoene, naeselnd
  }
  return a.createPeriodicWave(re, im);
}
// Sammelschiene fuer das Horn: wird abgesenkt, solange Leitstelle oder Kollegen sprechen (Nutzer: Leitstelle lauter)
let sirenDuckNode = null, duckTimer = 0, duckU = null;
let hornVol = 1, hornVolNode = null; try { hornVol = Math.min(4, Math.max(0.25, +localStorage.getItem('sm_hornvol') || 1)); } catch (e) { }
function sirenBus(a) {
  if (!sirenDuckNode) { hornVolNode = a.createGain(); hornVolNode.gain.value = hornVol; hornVolNode.connect(a.destination); sirenDuckNode = a.createGain(); sirenDuckNode.connect(hornVolNode); }
  return sirenDuckNode;
}
function hornVolume(dir) {   // Tasten + / -: je 1,5 dB
  hornVol = Math.min(4, Math.max(0.25, hornVol * (dir > 0 ? 1.189 : 1 / 1.189))); try { localStorage.setItem('sm_hornvol', hornVol.toFixed(3)); } catch (e) { }
  const a = audio(); if (a) { sirenBus(a); hornVolNode.gain.setTargetAtTime(hornVol, a.currentTime, 0.05); }
  toast('Martinshorn-Lautstärke ' + Math.round(hornVol * 100) + ' %');
}
function duck(on, maxS) {
  const a = audio(); if (!a) return; const g = sirenBus(a).gain, t = a.currentTime; clearTimeout(duckTimer);
  if (on && maxS) duckTimer = setTimeout(() => duck(false), maxS * 1000);   // falls onend nicht kommt
  g.cancelScheduledValues(t); g.setValueAtTime(g.value, t); g.linearRampToValueAtTime(on ? 0.2 : 1, t + (on ? 0.15 : 0.6));
  if (engBus) { const e = engBus.gain; e.cancelScheduledValues(t); e.setValueAtTime(e.value, t); e.linearRampToValueAtTime(on ? 0.5 : 1, t + (on ? 0.15 : 0.6)); }
}
function speakDucked(u) {   // Horn schon zum Funkpiepen absenken, nach dem Satz wieder hoch
  u.volume = 1; duckU = u; duck(true, 3 + u.text.length * 0.09);
  u.onend = u.onerror = () => { if (duckU === u) { duckU = null; duck(false); } };
  return u;
}
function setSiren(on) {
  siren = on; const a = audio(); if (!a) return;
  if (on && !sirenNode && SIRENS[sirenVar].kind === 'rec') {
    if (!HORN.buf) {   // noch nicht geladen: nachladen und dann starten
      const p = loadHorn(); if (p) p.then(b => { if (b && siren && !sirenNode) setSiren(true); });
      return;
    }
    const src = a.createBufferSource(); src.buffer = HORN.buf; src.loop = true; src.loopStart = HORN.loopStart; src.loopEnd = HORN.loopEnd;
    const env = a.createGain(), t = a.currentTime; env.gain.setValueAtTime(0, t); env.gain.linearRampToValueAtTime(1, t + 0.02);
    const lp = a.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 6500; lp.Q.value = 0.6;
    const out = a.createGain(); out.gain.value = HORN.gain;
    src.connect(env).connect(lp).connect(out).connect(sirenBus(a)); src.start(t);
    sirenNode = { rec: true, src, env, lp };
  } else if (on && !sirenNode) {
    const V = SIRENS[sirenVar], el = V.kind === 'el';
    const env = a.createGain(); env.gain.value = 0;
    const sat = a.createWaveShaper(); const cu = new Float32Array(2048);
    for (let i = 0; i < 2048; i++) { const x = i / 1023.5 - 1; cu[i] = Math.tanh((el ? 1.3 : 2.2) * x) / Math.tanh(el ? 1.3 : 2.2); } sat.curve = cu;
    // Druckkammer-/Trichterhorn: unten beschnitten, Resonanzen im Praesenzbereich
    const hp = a.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = el ? 380 : 300; hp.Q.value = 0.7;
    const r1 = a.createBiquadFilter(); r1.type = 'peaking'; r1.frequency.value = el ? 1250 : 1500; r1.Q.value = 1.2; r1.gain.value = el ? 6 : 7;
    const r2 = a.createBiquadFilter(); r2.type = 'peaking'; r2.frequency.value = el ? 2900 : 3300; r2.Q.value = 1.5; r2.gain.value = el ? 4 : 3;
    const lp = a.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 6500; lp.Q.value = 0.6;
    const out = a.createGain(); out.gain.value = 0.046;   // v9f: Mittelweg (Nutzer)
    const conv = a.createConvolver(); conv.buffer = roomIR(a); const wet = a.createGain(); wet.gain.value = 0.22;
    env.connect(sat).connect(hp).connect(r1).connect(r2).connect(lp);
    lp.connect(out); lp.connect(conv).connect(wet).connect(out); out.connect(sirenBus(a));
    const wave = sirenWave(a, V.kind);
    // elektronisch: ein Oszillator je Ton; Kompressor: zwei leicht verstimmte Hoerner je Ton (Schwebung)
    const offs = el ? [0] : [-2.2, 2.4];
    const oscs = offs.map(off => { const o = a.createOscillator(); o.setPeriodicWave(wave); const g = a.createGain(); g.gain.value = 1 / offs.length; o.connect(g).connect(env); return { o, off }; });
    let noise = null;
    if (!el) {   // Luftrauschen des Kompressors
      const nb = a.createBuffer(1, a.sampleRate, a.sampleRate), nd = nb.getChannelData(0); for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;
      noise = a.createBufferSource(); noise.buffer = nb; noise.loop = true; const nf = a.createBiquadFilter(); nf.type = 'bandpass'; nf.frequency.value = 2500; nf.Q.value = 0.8;
      const ng = a.createGain(); ng.gain.value = 0.05; noise.connect(nf).connect(ng).connect(env);
    }
    const T = V.T; let k = 0; const t0 = a.currentTime + 0.03;
    const sched = () => {   // Tonfolge immer ~3 s im Voraus planen
      while (t0 + k * T < a.currentTime + 3) {
        const t = t0 + k * T, f = k % 2 ? 587.33 : 440, first = k === 0;
        for (const { o, off } of oscs) {
          if (el) { o.frequency.setValueAtTime(f + off, t); }
          else { o.frequency.setValueAtTime((f + off) * (first ? 0.8 : 0.975), t); o.frequency.exponentialRampToValueAtTime(f + off, t + (first ? 0.35 : 0.07)); }
        }
        if (first) { env.gain.setValueAtTime(0, t); env.gain.linearRampToValueAtTime(1, t + (el ? 0.04 : 0.25)); }
        else if (el) { env.gain.setValueAtTime(1, t - 0.012); env.gain.linearRampToValueAtTime(0.25, t); env.gain.linearRampToValueAtTime(1, t + 0.012); }
        else { env.gain.setValueAtTime(1, t - 0.03); env.gain.linearRampToValueAtTime(0.6, t); env.gain.linearRampToValueAtTime(1, t + 0.06); }
        k++;
      }
    };
    sched(); const timer = setInterval(sched, 500);
    oscs.forEach(({ o }) => o.start(t0)); if (noise) noise.start(t0);
    sirenNode = { oscs, noise, env, lp, timer, el };
  } else if (!on && sirenNode && sirenNode.rec) {
    const n = sirenNode, t = a.currentTime; sirenNode = null;
    n.env.gain.cancelScheduledValues(t); n.env.gain.setValueAtTime(n.env.gain.value, t); n.env.gain.linearRampToValueAtTime(0, t + 0.12); n.src.stop(t + 0.15);
  } else if (!on && sirenNode) {
    const n = sirenNode, t = a.currentTime; sirenNode = null; clearInterval(n.timer);
    n.env.gain.cancelScheduledValues(t); n.env.gain.setValueAtTime(n.env.gain.value, t); n.env.gain.linearRampToValueAtTime(0, t + (n.el ? 0.08 : 0.45));
    for (const { o } of n.oscs) { o.frequency.cancelScheduledValues(t); o.frequency.setValueAtTime(o.frequency.value, t); if (!n.el) o.frequency.exponentialRampToValueAtTime(o.frequency.value * 0.75, t + 0.45); o.stop(t + 0.5); }
    if (n.noise) n.noise.stop(t + 0.5);
  }
}
function nextSiren() {
  sirenVar = (sirenVar + 1) % SIRENS.length; try { localStorage.setItem('sm_siren3', sirenVar); } catch (e) { }
  if (siren) { setSiren(false); setTimeout(() => setSiren(true), 120); }
  toast('Martinshorn: ' + SIRENS[sirenVar].name);
}
// ------------------------------------------------------------ Motorgeraeusch Vito: 4-Zylinder-Diesel (OM 654/651), Automatik 9G-TRONIC
// Zuendfrequenz = Drehzahl/30 (4 Zylinder, 4-Takt). Gangstufen 9G-TRONIC laut Wikipedia "9G-Tronic";
// Achsuebersetzung und Reifenradius (225/55 R17) genaehert. Leerlauf ca. 750 1/min.
const ENG = { node: null, rpm: 750, gear: 1, thr: 0, shiftCd: 0, R: [5.503, 3.333, 2.315, 1.661, 1.211, 1.0, 0.865, 0.717, 0.601], fd: 3.27, r: 0.34, idle: 750, vol: 0.5 };
try { ENG.vol = Math.min(2, Math.max(0, +(localStorage.getItem('sm_engvol') ?? 0.5))); } catch (e) { }
// v9s (Nutzer: klang weiter wie ein Motorrad; Vorbild "Auto Motor waehrend der Fahrt", YouTube s8QNqUCiYXM).
// Aus der Vorlage gemessen (Spektrum in 1/6-Oktaven, Huellkurve): Hauptenergie als ruhiges Brummen bei 80-260 Hz, darunter
// und darueber steil abfallend (-25 dB bei 1,2 kHz, -40 dB bei 5 kHz), kaum Pulsieren im Zuendtakt. Motorrad-Klang entsteht
// durch tiefe, scharf gepulste Zuendstoesse mit vielen Obertoenen. Neu: nur gerade Motorordnungen (4-Zylinder) als einzelne,
// leicht verstimmte Sinus-Toene unter einer festen Klangfarbe (Karosserie/Auspuff), dazu gefiltertes Rauschen ohne Taktung.
const ENGK = [2, 4, 6, 8, 10, 12, 14, 16];
function engEnv(f, load) {   // Klangfarbe in dB abhaengig von der Frequenz (fest, wie Karosserie- und Auspuffresonanzen)
  const l2 = Math.log2;
  let d = f < 80 ? -9 * Math.min(1.6, l2(80 / f)) : f <= 260 ? 0 : -(13 - 4 * load) * l2(f / 260);
  d += 3 * Math.exp(-((l2(f / 105)) ** 2) / 0.08) + 3 * Math.exp(-((l2(f / 225)) ** 2) / 0.06);   // Resonanzen ~105 und ~225 Hz
  return Math.pow(10, d / 20);
}
function buildEngine(a, dest) {
  // v9s2 (Nutzer: phasenweises Rauschen, "als ob der Reifen eiert"): exakt harmonisch, ohne Verstimmung und ohne Drehzahl-Wackeln,
  // sonst wandert die Klangform alle paar Sekunden
  // Phasen nach Schroeder verteilt (Startversatz je Ordnung): gleichmaessige Huellkurve statt spitzer Zuendstoesse
  const f0 = ENG.idle / 60, t0 = a.currentTime + 0.02;
  const ord = ENGK.map((k, i) => { const o = a.createOscillator(); o.type = 'sine'; o.frequency.value = k * f0; const g = a.createGain(); g.gain.value = 0; o.connect(g);
    const ph = Math.PI * (i + 1) * i / ENGK.length, d = ((((-ph / (2 * Math.PI)) % 1) + 1) % 1) / (k * f0); o.start(t0 + d); return { k, o, g }; });
  const tone = a.createGain(); ord.forEach(q => q.g.connect(tone));
  // Rauschen aus langen Puffern (13 s und 17 s): eine kurze Schleife ist als wiederkehrendes "Wuschen" hoerbar
  const mkNoise = sec => { const b = a.createBuffer(1, Math.round(a.sampleRate * sec), a.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    const s_ = a.createBufferSource(); s_.buffer = b; s_.loop = true; return s_; };
  const noise = mkNoise(13), noise2 = mkNoise(17);
  const bq = (type, f, Q, g) => { const b = a.createBiquadFilter(); b.type = type; b.frequency.value = f; if (Q != null) b.Q.value = Q; if (g != null) b.gain.value = g; return b; };
  // Grollen: Rauschen 35-400 Hz mit denselben Resonanzen, langsam schwankend (Vorlage: Schwankungen um 3-6 Hz)
  const rHP = bq('highpass', 38, 0.7), rLP = bq('lowpass', 320, 0.6), rLP2 = bq('lowpass', 520, 0.5), rP1 = bq('peaking', 105, 1.3, 5), rP2 = bq('peaking', 225, 1.6, 4);
  const rumG = a.createGain(); rumG.gain.value = 0;
  noise.connect(rHP).connect(rLP).connect(rLP2).connect(rP1).connect(rP2).connect(rumG);
  const mid = bq('bandpass', 905, 2.5), midG = a.createGain(); midG.gain.value = 0; noise.connect(mid).connect(midG);      // Resonanz ~900 Hz der Vorlage
  const turb = bq('bandpass', 2300, 3), turbG = a.createGain(); turbG.gain.value = 0; noise.connect(turb).connect(turbG);    // Turbo, leise
  const roll = bq('lowpass', 420, 0.5), rollG = a.createGain(); rollG.gain.value = 0; noise2.connect(roll).connect(rollG);     // Reifen/Fahrbahn
  const hiss = bq('lowpass', 2400, 0.5), hissG = a.createGain(); hissG.gain.value = 0; noise2.connect(hiss).connect(hissG);   // Abrollgeraeusch hell
  const wind = bq('bandpass', 1100, 0.5), windG = a.createGain(); windG.gain.value = 0; noise2.connect(wind).connect(windG);
  const eng = a.createGain(); tone.connect(eng); rumG.connect(eng); midG.connect(eng); turbG.connect(eng);
  const cam = bq('lowpass', 3000, 0.6), hp = bq('highpass', 28, 0.7);
  const out = a.createGain(); out.gain.value = 0;
  eng.connect(cam); rollG.connect(cam); hissG.connect(cam); windG.connect(cam); cam.connect(hp).connect(out).connect(dest);
  [noise, noise2].forEach(o => o.start(a.currentTime));
  return { ord, tone, rLP, rLP2, rumG, midG, turbG, rollG, hissG, windG, eng, cam, out };
}
function setEngine(n, a, rpm, load, v, inside, vol, k) {   // k: Zeitkonstante
  const t = a.currentTime, T = (p, x) => p.setTargetAtTime(x, t, k), f1 = rpm / 60;
  for (const q of n.ord) { const f = q.k * f1; T(q.o.frequency, f); T(q.g.gain, (f > 1800 ? 0 : engEnv(f, load)) * (q.k === 2 ? 0.6 : 1) * 0.11); }
  T(n.tone.gain, 0.75 + 0.45 * load);
  T(n.rLP.frequency, 380 + rpm * 0.06 + 200 * load); T(n.rLP2.frequency, 1400 + rpm * 0.1 + 400 * load);
  T(n.rumG.gain, 0.55 + 0.5 * load + rpm / 9000);
  T(n.midG.gain, 0.05 + 0.05 * load);
  T(n.turbG.gain, 0.012 * load * Math.min(1, rpm / 2500));
  T(n.eng.gain, 0.55 + 0.35 * load + rpm / 12000);
  T(n.rollG.gain, Math.min(0.35, v * 0.018)); T(n.hissG.gain, Math.min(0.06, v * 0.0035)); T(n.windG.gain, Math.min(0.03, (v / 34) ** 2 * 0.03));
  T(n.cam.frequency, inside ? 1700 : 4200);
  T(n.out.gain, 0.3 * vol * (inside ? 1.2 : 1));
}
let engBus = null;
function startEngine() {
  const a = audio(); if (!a || ENG.node) return;
  engBus = a.createGain(); engBus.connect(a.destination);
  ENG.node = buildEngine(a, engBus); setEngine(ENG.node, a, ENG.idle, 0, 0, camMode === 1, ENG.vol, 0.3);
}
function updateEngine(dt) {
  const a = ac; if (!a || !ENG.node) return;
  const up = keys.KeyW || keys.ArrowUp, dn = keys.KeyS || keys.ArrowDown, v = Math.abs(st.v), rev = st.v < -0.3;
  const thrT = (up && st.v > -0.5) || (dn && st.v < 0.5 && !up) ? 1 : 0;   // Gas vorwaerts oder im Rueckwaertsgang
  ENG.thr += (thrT - ENG.thr) * Math.min(1, dt * 5);
  const wheel = v / (2 * Math.PI * ENG.r) * 60 * ENG.fd;
  ENG.shiftCd -= dt;
  if (rev || v < 0.5) ENG.gear = 1;
  else if (ENG.shiftCd <= 0) {
    const g = ENG.gear, now = wheel * ENG.R[g - 1];
    if (g < 9 && now > 1500 + 1250 * ENG.thr) { ENG.gear++; ENG.shiftCd = 0.7; }        // sparsam frueh, bei Vollgas spaet
    else if (g > 1 && now < (ENG.thr > 0.5 ? 1250 : 900)) { ENG.gear--; ENG.shiftCd = 0.7; }   // Rueckschalten
  }
  let target = Math.max(ENG.idle, wheel * ENG.R[ENG.gear - 1]);
  if (ENG.gear === 1 && v < 7) target = Math.max(target, ENG.idle + 1000 * ENG.thr * (1 - v / 9));   // Wandler-Schlupf beim Anfahren
  target = Math.min(4400, target);
  ENG.rpm += (target - ENG.rpm) * Math.min(1, dt * (ENG.shiftCd > 0.45 ? 14 : 6));
  const load = ENG.thr * (ENG.shiftCd > 0.5 ? 0.4 : 1);   // kurze Zugkraftunterbrechung beim Schalten
  setEngine(ENG.node, a, ENG.rpm, load, v, camMode === 1, REVP.open ? 0 : mapOpen ? ENG.vol * 0.4 : ENG.vol, REVP.open ? 0.12 : 0.04);   // v9z13: Rueckblick = Pause, Motor still
}
function engineVolume(dir) {   // Tasten , und .: Motor leiser/lauter
  ENG.vol = Math.min(2, Math.max(0, dir > 0 ? (ENG.vol || 0.06) * 1.26 : ENG.vol / 1.26)); if (ENG.vol < 0.06) ENG.vol = 0;
  try { localStorage.setItem('sm_engvol', ENG.vol.toFixed(3)); } catch (e) { }
  toast('Motor-Lautstärke ' + Math.round(ENG.vol * 200) + ' %');
}
// Stimmen: beste verfuegbare deutsche Stimme waehlen. Neuronale Stimmen ("Natural"/"Online", z. B. in Microsoft Edge)
// klingen deutlich natuerlicher als die lokalen Windows-Stimmen. Taste V wechselt die Leitstellen-Stimme.
const VOICE = { list: [], lst: null, col: null, told: false };
function rankVoice(v) { return (/natural|online|neural/i.test(v.name) ? 100 : 0) + (/google/i.test(v.name) ? 50 : 0) + (/^de-DE$/i.test(v.lang) ? 10 : 0) + (v.localService ? 0 : 5); }
function initVoices() {
  let vs = []; try { vs = speechSynthesis.getVoices().filter(v => v.lang && /^de/i.test(v.lang)); } catch (e) { return; }
  vs.sort((a, b) => rankVoice(b) - rankVoice(a)); VOICE.list = vs; if (!vs.length) return;
  let saved = null; try { saved = localStorage.getItem('sm_voice'); } catch (e) { }
  const top = rankVoice(vs[0]), good = vs.filter(v => rankVoice(v) >= top - 10);
  VOICE.lst = vs.find(v => v.name === saved) || good.find(v => /conrad|killian|florian|stefan|male/i.test(v.name)) || vs[0];
  VOICE.col = good.find(v => v !== VOICE.lst) || vs.find(v => v !== VOICE.lst) || VOICE.lst;
}
try { speechSynthesis.addEventListener('voiceschanged', initVoices); initVoices(); } catch (e) { }
function nextVoice() {
  initVoices(); if (!VOICE.list.length) { toast('Keine deutsche Stimme im Browser gefunden'); return; }
  const i = VOICE.list.indexOf(VOICE.lst); VOICE.lst = VOICE.list[(i + 1) % VOICE.list.length];
  VOICE.col = VOICE.list.find(v => v !== VOICE.lst && rankVoice(v) >= rankVoice(VOICE.lst) - 10) || VOICE.list.find(v => v !== VOICE.lst) || VOICE.lst;
  try { localStorage.setItem('sm_voice', VOICE.lst.name); } catch (e) { }
  toast('Funkstimme: ' + VOICE.lst.name); say(`${callsign} für den ${LST_CALL}, Funkprobe, kommen.`);
}
// Aussprache: Abkuerzungen ausschreiben, Funkrufnamen und Hausnummern sprechbar machen
function speakable(t) {
  return t.replace(/\bPkw\b/gi, 'Pe-Ka-We').replace(/\bLkw\b/gi, 'El-Ka-We').replace(/\bKfz\b/gi, 'Ka-Eff-Zett')
    .replace(/\bStr\.(?=\s|$)/g, 'Straße').replace(/\bNr\.\s*/g, 'Nummer ').replace(/(\d+)\/(\d+)/g, '$1 $2');
}
// v9z13 (Nutzer 20.12. 20:07): im Rueckblick (Pause) keine Stimmen; Funk und Kollegen sprechen erst nach "Weiter", der Reihe nach
function holdVoice(f, est) { if (!REVP.open) return false; REVP.sq.push([f, est]); return true; }
// v9z14c (Nutzer 20.12. 21:15): der naechste Funkspruch wartet, bis die Kollegen ihren Satz wirklich zu Ende gesprochen haben
// (Ende der Sprachausgabe statt geschaetzter Dauer; Notfall-Zeitgrenze, falls onend ausbleibt)
const TALK = { n: 0, busy: false, wait: [], fb: 0 };
function talkStart(est) {
  const n = ++TALK.n; TALK.busy = true; clearTimeout(TALK.fb); TALK.fb = setTimeout(() => talkEnd(n), (est * 2 + 4) * 1000);
  return () => talkEnd(n);
}
function talkEnd(n) {
  if (n !== TALK.n || !TALK.busy) return; TALK.busy = false; clearTimeout(TALK.fb);
  const w = TALK.wait; TALK.wait = []; w.forEach((f, i) => setTimeout(f, 500 + i * 50));
}
function afterTalk(f) { if (!TALK.busy) return false; TALK.wait.push(f); return true; }
function say(text) {
  if (holdVoice(() => say(text), 1.6 + text.length * 0.085)) return;
  if (afterTalk(() => say(text))) return;
  try {
    initVoices(); RADIO.id++; speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(speakable(text)); u.lang = 'de-DE'; u.rate = 1.0;
    if (VOICE.lst) u.voice = VOICE.lst;
    if (!VOICE.told) { VOICE.told = true; if (VOICE.lst) setTimeout(() => toast('Funkstimme: ' + VOICE.lst.name + ' (V wechselt)'), 4500); }
    speakDucked(u); beep(1400, 0.08); beep(1800, 0.08, 0.1); setTimeout(() => speechSynthesis.speak(u), 280);
  } catch (e) { }
}
// v9s (Nutzer): Funkverkehr mit Rufnamen: "Peter 11/31 für den Peter, kommen." und gleich der Auftrag. radioExchange fuer Wechselgespraeche.
// Leitstelle mit Funkpiepen und Leitstellenstimme, eigener Wagen mit der zweiten Stimme. Horn bleibt fuer den ganzen Wechsel abgesenkt.
const LST_CALL = 'Peter';
const RADIO = { id: 0 };
function radioExchange(parts) {   // parts: [['lst'|'car', text], ...]
  if (holdVoice(() => radioExchange(parts), parts.reduce((s, [, t]) => s + 1.2 + t.length * 0.085, 0))) return;
  if (afterTalk(() => radioExchange(parts))) return;
  try {
    initVoices(); const id = ++RADIO.id; speechSynthesis.cancel();
    const est = parts.reduce((s, [, t]) => s + 1.2 + t.length * 0.085, 0); duck(true, est + 4);
    if (!VOICE.told) { VOICE.told = true; if (VOICE.lst) setTimeout(() => toast('Funkstimme: ' + VOICE.lst.name + ' (V wechselt)'), 4500); }
    const step = i => {
      if (id !== RADIO.id) return;
      if (i >= parts.length) { duck(false); return; }
      const [who, t] = parts[i], u = new SpeechSynthesisUtterance(speakable(t)); u.lang = 'de-DE'; u.volume = 1;
      if (who === 'lst') { u.rate = 1.0; if (VOICE.lst) u.voice = VOICE.lst; }
      else { u.rate = 1.08; if (VOICE.col) u.voice = VOICE.col; if (VOICE.col === VOICE.lst) u.pitch = 0.85; }
      let gone = false; const go = () => { if (gone) return; gone = true; clearTimeout(fb); setTimeout(() => step(i + 1), who === 'lst' ? 350 : 450); };
      const fb = setTimeout(go, (2.5 + t.length * 0.11) * 1000 / u.rate);   // falls onend nicht kommt
      u.onend = u.onerror = go;
      if (who === 'lst') { beep(1400, 0.08); beep(1800, 0.08, 0.1); setTimeout(() => { if (id === RADIO.id) speechSynthesis.speak(u); else clearTimeout(fb); }, 280); }
      else { subtitle(callsign, t); beep(1100, 0.05); setTimeout(() => { if (id === RADIO.id) speechSynthesis.speak(u); else clearTimeout(fb); }, 160); }
    };
    step(0);
  } catch (e) { }
}
function radioCall(body) {   // Anruf der Leitstelle an den eigenen Wagen und Auftrag in einem Zug (Nutzer: ohne "11/31 hört", sonst zu lang)
  say(`${callsign} für den ${LST_CALL}, kommen. ${body}`);
}

// ------------------------------------------------------------ Einsätze: Kollegen abholen und zum nächsten Einsatz bringen (Taxi-Prinzip)
// sc = Szene am Einsatzort, a = erster Satz der Kollegen beim Aussteigen
const CALLS = [
  { t: 'Verkehrsunfall mit Sachschaden', sc: 'unfall', a: 'Okay, wie hat sich der Unfall denn zugetragen?' },
  { t: 'Körperverletzung, zwei Personen rangeln', sc: 'rangelei', a: 'Stopp, Polizei! Gehen Sie auseinander!' },
  { t: 'Ruhestörung', sc: 'tuer', a: 'Guten Abend, Polizei. Wir haben eine Beschwerde wegen Lärm bekommen.' },
  { t: 'Einbruch in Wohnung', sc: 'einbruch', a: 'Ich gehe vorne ran, du sicherst die Seite!' },
  { t: 'hilflose Person', sc: 'hilflos', a: 'Hallo, hören Sie mich? Polizei, wir helfen Ihnen.' },
  { t: 'Fahrraddiebstahl', sc: 'zeuge', a: 'Guten Tag. Sie haben den Fahrraddiebstahl gemeldet? Wo stand das Rad denn?' },
  { t: 'Streit unter Nachbarn', sc: 'streit', a: 'Guten Abend, Polizei. Was ist denn hier los?' },
  { t: 'Ladendiebstahl, Täter noch vor Ort', sc: 'laden', a: 'Polizei. Ist das die Person, die die Ware eingesteckt hat?' },
  { t: 'verdächtige Person', sc: 'kontrolle', a: 'Guten Tag, Polizei. Einmal Ihren Ausweis, bitte.' },
  { t: 'Falschparker blockiert Einfahrt', sc: 'parker', a: 'Den schreiben wir auf. Leitstelle, bitte eine Halterabfrage.' },
  { t: 'entlaufener Hund auf der Fahrbahn', sc: 'hund', a: 'Na komm her, ganz ruhig. Komm!' },
  { t: 'Sachbeschädigung an Pkw', sc: 'sachb', a: 'Guten Tag. Wann haben Sie den Schaden bemerkt?' },
  { t: 'Ölspur', sc: 'oel', a: 'Ölspur bestätigt, ich stelle Pylonen auf. Leitstelle, bitte die Feuerwehr zum Abstreuen.' },
  // v9s (Nutzer 18.12.): weitere Einsatzanlaesse; w = Haeufigkeit (Standard 1)
  { t: 'hilflose Person, torkelt auf der Fahrbahn', sc: 'torkel', a: 'Hallo! Kommen Sie bitte mal von der Straße runter, das ist gefährlich.', w: 0.8 },
  { t: 'hilflose Person, schläft auf dem Gehweg', sc: 'schlaf', a: 'Hallo, aufwachen! Polizei. Ist alles in Ordnung bei Ihnen?', w: 0.7 },
  { t: 'hilflose Person, nicht ansprechbar', sc: 'bewusstlos', a: 'Leitstelle, Person nicht ansprechbar, Atmung vorhanden. Wir brauchen einen RTW.', w: 0.6 },
  { t: 'Verkehrsunfall mit Personenschaden', sc: 'vup', a: 'Ich regle den Verkehr, du kümmerst dich um die Beteiligten.', w: 0.8 },
  { t: 'Ausfall Lichtzeichenanlage', sc: 'lza', a: 'Die Ampel ist komplett aus. Ich regle den Verkehr. Leitstelle, bitte den Störungsdienst verständigen.', w: 0.3 },
  { t: 'verbale Streitigkeit', sc: 'streit2', a: 'Guten Tag, Polizei. Jetzt beruhigen sich bitte erst mal alle.', w: 0.9 },
  { t: 'häusliche Gewalt', sc: 'hgewalt', a: 'Polizei! Öffnen Sie bitte die Tür!', w: 0.7 },
  { t: 'Hilferufe', sc: 'hilferuf', a: 'Von wo kamen die Rufe genau? Wir schauen sofort nach!', w: 0.6 },
  { t: 'Randalierer', sc: 'randale', a: 'Polizei! Hören Sie sofort damit auf!', w: 0.7 },
  { t: 'Radfahrer gestürzt, verletzt', sc: 'radsturz', a: 'Bleiben Sie ruhig sitzen. Leitstelle, bitte einen RTW, Radfahrer gestürzt.', w: 0.5 },
  { t: 'vermisstes Kind', sc: 'zeuge', a: 'Guten Tag. Wie alt ist Ihr Kind, und was hat es an?', w: 0.4 },
  { t: 'Trickbetrug an Seniorin', sc: 'zeuge', a: 'Guten Tag. Der Mann hat sich als Handwerker ausgegeben? Wie sah er aus?', w: 0.4 },
];
function pickCall(noLza) {
  const L = CALLS.filter(c => !(noLza && c.sc === 'lza')); let tot = 0; for (const c of L) tot += c.w || 1;
  let r = Math.random() * tot; for (const c of L) if ((r -= c.w || 1) < 0) return c; return L[0];
}
const BOARD = ['Danke fürs Abholen!', 'Da bist du ja. Weiter geht’s!', 'Wir sind hier fertig. Fahr los!', 'Moin! Gut, dass du da bist.'];
const CALLSIGNS = ['Peter 11/31'];   // v9s (Nutzer): Rufname des eigenen Wagens, Leitstelle ist "Peter"
let mission = null, score = 0, done = 0, callsign = CALLSIGNS[Math.floor(Math.random() * CALLSIGNS.length)];
let crew = 4, sinceWache = 0, wacheAt = 5 + Math.floor(Math.random() * 6), nextT = 0, WACHE = null;   // WACHE: Polizeipraesidium Friesenring 43 (OSM amenity=police, amtliche Adresse)
const TYPES = new Set(['residential', 'tertiary', 'secondary', 'primary', 'unclassified', 'living_street', 'pedestrian']);
const rnd = a => a[Math.floor(Math.random() * a.length)];
function nearestSeg(si, px, pz) {   // naechster Punkt, Richtung und Breite der Strasse
  let bd = 1e18, r = null;
  for (const l of W.streets[si].l) for (let i = 1; i + 3 < l.length; i += 2) {
    const ax = l[i], az = l[i + 1], dx = l[i + 2] - ax, dz = l[i + 3] - az, L = dx * dx + dz * dz || 1;
    const t = Math.max(0, Math.min(1, ((px - ax) * dx + (pz - az) * dz) / L)), x = ax + t * dx, z = az + t * dz, d = (x - px) ** 2 + (z - pz) ** 2;
    if (d < bd) { bd = d; const n = Math.sqrt(L); r = { x, z, dx: dx / n, dz: dz / n, w: l[0] }; }
  } return r;
}
// Treffpunkt zu einer Adresse: S = Gehweg vor dem Haus, R = Strassenachse, d = Strassenrichtung, u = Richtung zum Haus
function spotFor(si, adr) {
  const ns = nearestSeg(si, adr[1], adr[2]);
  let ux = adr[1] - ns.x, uz = adr[2] - ns.z; const ul = Math.hypot(ux, uz);
  if (ul < 0.5) { ux = -ns.dz; uz = ns.dx; } else { ux /= ul; uz /= ul; }
  const hw = ns.w / 2, sd = Math.max(hw + 1.2, Math.min(ul, hw + 1.8));
  return { si, adr, R: [ns.x, ns.z], d: [ns.dx, ns.dz], u: [ux, uz], hw, S: [ns.x + ux * sd, ns.z + uz * sd], A: [adr[1], adr[2]] };
}
// v9k: Lernstand je Strasse (nur im Browser gespeichert): Strassen, die nur mit Hilfe oder deutlich ueber der Sollzeit
// gefunden wurden, kommen oefter; sicher gefundene seltener
const LEARN = (() => { try { return JSON.parse(localStorage.getItem('sm_learn') || '{}'); } catch (e) { return {}; } })();
function learnW(n) { const r = LEARN[n]; if (!r) return 1; const [ok, bad] = r; return bad > ok ? Math.min(4, 1 + 1.5 * (bad - ok)) : ok >= 2 ? 0.5 : 1; }
function learnSafe(n) { const r = LEARN[n]; return !!r && r[0] >= 2 && r[0] > r[1]; }
function learnNote(n, good) {
  const r = LEARN[n] || [0, 0, 0]; r[good ? 0 : 1]++; r[2] = Date.now(); LEARN[n] = r;
  try { localStorage.setItem('sm_learn', JSON.stringify(LEARN)); } catch (e) { }
}
function pickTarget() {   // v9k: nur Adressen in den gewaehlten Stadtteilen; liegen die ausserhalb der Entfernungsstufe, darf es weiter sein
  const [dmin, dmax] = DIFF[diff];
  for (const [a, b] of [[dmin, dmax], [dmin * 0.4, 1e9], [60, 1e9]]) { const t = pickIn(a, b); if (t) return t; }
  return null;
}
// v9s: Ausfall Lichtzeichenanlage nur an echten Ampelkreuzungen (OSM traffic_signals, W.sigs); Einsatzort = naechste Hausnummer
function pickLZA() {
  if (!W.sigs || !W.sigs.length) return null;
  const [dmin, dmax] = DIFF[diff], filt = distFiltered(), J = new Map();
  for (const s of W.sigs) { if (s[1] === 2) continue; const e = J.get(s[0]) || [0, 0, 0]; e[0] += s[2]; e[1] += s[3]; e[2]++; J.set(s[0], e); }
  const cand = [];
  for (const [j, e] of J) {
    if (e[2] < 2) continue; const x = e[0] / e[2], z = e[1] / e[2], d = Math.hypot(x - st.x, z - st.z);
    if (d < dmin * 0.5 || d > Math.max(dmax, 1500)) continue;
    if (filt) { const di = distAt(x, z); if (di < 0 || !DIST.on.has(di)) continue; }
    cand.push([j, x, z]);
  }
  for (let k = 0; k < 10 && cand.length; k++) {
    const [j, x, z] = rnd(cand); let best = null;
    W.streets.forEach((s, si) => {
      if (!TYPES.has(s.k)) return; const A = (W.addr || {})[s.n]; if (!A) return;
      for (const a of A) { const d = Math.hypot(a[1] - x, a[2] - z); if (d < 60 && (!best || d < best.d) && distToStreet(si, a[1], a[2]) < 30) best = { d, si, a }; }
    });
    if (best) { const sp = spotFor(best.si, best.a); sp.lza = { J: j, c: [x, z] }; return sp; }
  }
  return null;
}
function pickIn(dmin, dmax) {
  const cands = []; let tot = 0, filt = distFiltered();
  W.streets.forEach((s, si) => {
    if (!TYPES.has(s.k) || streetLen[si] < 70 || !(W.addr || {})[s.n]) return;
    if (filt && !DIST.okStreet.has(s.n)) return;
    const l = s.l[0]; const d = Math.hypot(l[1] - st.x, l[2] - st.z);
    // Belebte Strassen (Geschaefte, Gastronomie, Schulen, Bahnhof laut OSM) haeufiger als ruhige Nebenstrassen
    if (d > dmin && d < dmax) { const w = Math.pow(1 + (s.p || 0), 0.85) * Math.min(1, streetLen[si] / 200) * learnW(s.n); cands.push([w, si]); tot += w; }
  });
  for (let k = 0; k < 15 && cands.length; k++) {
    let r = Math.random() * tot, si = cands[0][1]; for (const [w, i] of cands) { if ((r -= w) < 0) { si = i; break; } }
    const n = W.streets[si].n, dd = DIST.addrD.get(n);
    const adrs = W.addr[n].filter((a, i) => (!filt || (dd && DIST.on.has(dd[i]))) && distToStreet(si, a[1], a[2]) < 45 && Math.hypot(a[1] - st.x, a[2] - st.z) > dmin * 0.7);
    if (adrs.length) return spotFor(si, rnd(adrs));
  }
  return null;
}

// ------------------------------------------------------------ Stadtteile (v9k, Nutzer: Einsaetze nach Stadtteilen waehlen)
// Umrisse: OSM boundary=administrative der Stadt Muenster (Stadtbezirk / Stadtteil / statistischer Bezirk), siehe scripts/districts.py
const DIST = { b: [], p: [], l: [], on: new Set(), addrD: new Map(), okStreet: new Set(), cur: -2 };
function inRing(r, x, z) {
  let c = false;
  for (let i = 0, j = r.length - 2; i < r.length; j = i, i += 2) {
    const xi = r[i], zi = r[i + 1], xj = r[j], zj = r[j + 1];
    if ((zi > z) !== (zj > z) && x < (xj - xi) * (z - zi) / (zj - zi) + xi) c = !c;
  } return c;
}
function distAt(x, z) {
  for (let i = 0; i < DIST.l.length; i++) {
    const L = DIST.l[i]; if (x < L.bb[0] || x > L.bb[2] || z < L.bb[1] || z > L.bb[3]) continue;
    for (const r of L.r) if (inRing(r, x, z)) return i;
  } return -1;
}
function initDist(D) {
  if (!D || !D.l) return;
  DIST.b = D.b; DIST.p = D.p;
  DIST.l = D.l.map(L => { const bb = [1e9, 1e9, -1e9, -1e9]; for (const r of L.r) for (let i = 0; i < r.length; i += 2) { bb[0] = Math.min(bb[0], r[i]); bb[1] = Math.min(bb[1], r[i + 1]); bb[2] = Math.max(bb[2], r[i]); bb[3] = Math.max(bb[3], r[i + 1]); } return { ...L, bb, cnt: 0 }; });
  for (const name in (W.addr || {})) {
    const arr = W.addr[name].map(a => distAt(a[1], a[2])); DIST.addrD.set(name, arr);
    for (const d of arr) if (d >= 0) DIST.l[d].cnt++;
  }
  DIST.l.forEach((L, i) => { L.use = L.cnt >= 25; L.i = i; });
  // v9s: gespeichert werden Auswahl und bekannte Stadtteile; was neu dazukommt (ganz Muenster), ist erst einmal gewaehlt.
  // Aeltere Speicherstaende (nur Auswahl, Spielgebiet Innenstadt + Norden) werden nicht uebernommen.
  let saved = null; try { saved = JSON.parse(localStorage.getItem('sm_dist2') || 'null'); } catch (e) { }
  for (const L of DIST.l) if (L.use && (!saved || !saved.known || !saved.known.includes(L.n) || saved.on.includes(L.n))) DIST.on.add(L.i);
  if (!DIST.on.size) for (const L of DIST.l) if (L.use) DIST.on.add(L.i);
  distChanged(false);
}
function distFiltered() { return DIST.l.length > 0 && DIST.on.size < DIST.l.filter(L => L.use).length; }
function distChanged(save = true) {
  DIST.okStreet.clear();
  for (const [name, arr] of DIST.addrD) if (arr.some(d => DIST.on.has(d))) DIST.okStreet.add(name);
  if (save) try { localStorage.setItem('sm_dist2', JSON.stringify({ on: DIST.l.filter(L => DIST.on.has(L.i)).map(L => L.n), known: DIST.l.filter(L => L.use).map(L => L.n) })); } catch (e) { }
  const n = DIST.on.size, all = DIST.l.filter(L => L.use).length;
  $('dsel').textContent = n >= all ? `Stadtteile: alle (${all})` : `Stadtteile: ${n} von ${all} gewählt`;
}
function distLabel(L) { return L.n + (L.f < 0.9 ? ' (teilweise)' : ''); }
function distStreets() {   // je Stadtteil: Strassen mit Einsatzadressen (wie pickIn) -> [Anzahl, sicher]
  const ok = new Set(W.streets.filter((s, si) => TYPES.has(s.k) && streetLen[si] >= 70).map(s => s.n)), per = DIST.l.map(() => new Set());
  for (const [name, arr] of DIST.addrD) if (ok.has(name)) for (const d of arr) if (d >= 0) per[d].add(name);
  return per.map(S => [S.size, [...S].filter(learnSafe).length]);
}
function buildDistMenu() {
  const box = $('dlist'); box.textContent = ''; const DS = distStreets();
  const info = L => { const [n, k] = DS[L.i]; return k ? ` ${k} von ${n} Straßen sicher` : ` ${n} Straßen`; };
  const mk = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt) e.textContent = txt; return e; };
  const boxes = [];   // [checkbox, Liste der Blatt-Indizes]
  const cb = (label, leaves, cls, extra) => {
    const l = mk('label', cls), c = document.createElement('input'); c.type = 'checkbox';
    l.append(c, ' ' + label); if (extra) l.append(mk('small', '', extra));
    c.addEventListener('change', () => { for (const i of leaves) c.checked ? DIST.on.add(i) : DIST.on.delete(i); sync(); });
    boxes.push([c, leaves]); return l;
  };
  DIST.b.forEach((bn, bi) => {
    const ps = DIST.p.map((p, pi) => [p, pi]).filter(([p]) => p[1] === bi);
    const leavesB = DIST.l.filter(L => L.use && DIST.p[L.p][1] === bi).map(L => L.i);
    if (!leavesB.length) return;
    const sec = mk('section'); sec.append(cb(bn, leavesB, 'bez'));
    for (const [p, pi] of ps) {
      const kids = DIST.l.filter(L => L.use && L.p === pi); if (!kids.length) continue;
      if (kids.length === 1 && kids[0].n === p[0]) sec.append(cb(distLabel(kids[0]), [kids[0].i], 'st', info(kids[0])));
      else {
        sec.append(cb(p[0] + (p[2] < 0.9 ? ' (teilweise)' : ''), kids.map(L => L.i), 'st'));
        const g = mk('div', 'kids'); for (const L of kids) g.append(cb(distLabel(L), [L.i], 'sb', info(L))); sec.append(g);
      }
    }
    box.append(sec);
  });
  function sync() {
    for (const [c, leaves] of boxes) { const k = leaves.filter(i => DIST.on.has(i)).length; c.checked = k === leaves.length; c.indeterminate = k > 0 && k < leaves.length; }
    $('dok').disabled = !DIST.on.size; $('dwarn').style.display = DIST.on.size ? 'none' : 'block';
    if (DIST.on.size) distChanged();
  }
  $('dall').onclick = () => { for (const L of DIST.l) if (L.use) DIST.on.add(L.i); sync(); };
  $('dnone').onclick = () => { DIST.on.clear(); sync(); };
  sync();
}
let distMenuOpen = false;
function openDistMenu(open) {
  if (open && !DIST.l.length) { toast('Stadtteile nicht geladen'); return; }
  distMenuOpen = open; $('dmenu').style.display = open ? 'flex' : 'none';
  if (open) { buildDistMenu(); $('dok').focus(); return; }
  if (menuOpen) { syncMenu(); $('gdist').focus(); }
  // Laeuft gerade ein Einsatz ausserhalb der Auswahl, kommt sofort ein neuer (nur im Spiel)
  if ($('start').style.display === 'none' && mission && !mission.ok && distFiltered()) {
    const dd = DIST.addrD.get(W.streets[mission.si].n), i = W.addr[W.streets[mission.si].n].indexOf(mission.adr);
    if (!dd || !DIST.on.has(dd[i])) { toast('Neuer Einsatz in deinen Stadtteilen'); newMission(); }
  }
}
// v9s: Echte Polizeiwachen mit Adresse laut OSM (amenity=police). Spielstart und Rueckkehr nach 5-10 Einsaetzen an der Wache, die den
// gewaehlten Stadtteilen am naechsten liegt. Sind alle Stadtteile gewaehlt (oder liegt der Friesenring am naechsten), bleibt es der Friesenring.
// Nutzer (18.12.): Wachen Friesenring 43, Innenstadt (Julius-Voos-Gasse, OSM-Punkt "Polizeiwache Innenstadt" liegt an Nr. 2),
// Moltkestraße 18, Patronatsstraße 18, Autobahnwache Hammer Straße 234 (zuständig für die Autobahn, daher kein Startpunkt).
const WACHEN_SRC = [['Friesenring', '43', 'Wache Friesenring'], ['Julius-Voos-Gasse', '2', 'Wache Innenstadt'], ['Moltkestraße', '18', 'Wache Moltkestraße'], ['Patronatsstraße', '18', 'Wache Patronatsstraße']];
let WACHEN = [];
function initWache() {
  for (const [n, nr, label] of WACHEN_SRC) {
    const si = W.streets.findIndex(s => s.n === n), a = ((W.addr || {})[n] || []).find(a => a[0] === nr);
    if (si >= 0 && a) WACHEN.push(Object.assign(spotFor(si, a), { label, street: n, nr }));
  }
  WACHE = WACHEN[0] || null;
  fillWacheSel(); if (WSEL) chooseWache();
}
// v9z12 (Nutzer 20.12.): Start-Wache im Startbildschirm und im Menue waehlbar (localStorage sm_wache = Strassenname, leer = automatisch).
// Die gewaehlte Wache gilt fuer den Dienstbeginn, die Rueckkehr nach 5-10 Einsaetzen und das Zuruecksetzen.
let WSEL = ''; try { WSEL = localStorage.getItem('sm_wache') || ''; } catch (e) { }
function fillWacheSel() {
  for (const id of ['swache', 'gwache']) {
    const el = $(id); if (!el) continue; el.textContent = '';
    const o0 = document.createElement('option'); o0.value = ''; o0.textContent = 'Automatisch (nah an den Stadtteilen)'; el.append(o0);
    for (const w of WACHEN) { const o = document.createElement('option'); o.value = w.street; o.textContent = `${w.label} (${w.street} ${w.nr})`; el.append(o); }
    el.value = WACHEN.some(w => w.street === WSEL) ? WSEL : '';
  }
  $('wrow').style.display = WACHEN.length > 1 ? '' : 'none';
}
function setWacheSel(v) {
  WSEL = v || ''; try { localStorage.setItem('sm_wache', WSEL); } catch (e) { }
  for (const id of ['swache', 'gwache']) if ($(id)) $(id).value = WSEL;
  const w0 = WACHE; chooseWache();
  if (!document.body.classList.contains('playing')) { if (WACHE && WACHE !== w0) { placeAtWache(); updateTiles(st.x, st.z); updateCam(0, true); } }
}
function chooseWache() {   // feste Wahl (sm_wache), sonst: Mittelpunkt der gewaehlten Stadtteile (nach Flaeche gewichtet) -> naechste Wache
  if (!WACHEN.length) return;
  const fix = WSEL && WACHEN.find(w => w.street === WSEL); if (fix) { WACHE = fix; return; }
  if (!distFiltered()) { WACHE = WACHEN[0]; return; }
  let sx = 0, sz = 0, sw = 0;
  for (const L of DIST.l) if (DIST.on.has(L.i)) { const w = Math.max(1, (L.bb[2] - L.bb[0]) * (L.bb[3] - L.bb[1])); sx += w * (L.bb[0] + L.bb[2]) / 2; sz += w * (L.bb[1] + L.bb[3]) / 2; sw += w; }
  if (!sw) { WACHE = WACHEN[0]; return; }
  sx /= sw; sz /= sw; let best = WACHEN[0], bd = Math.hypot(best.S[0] - sx, best.S[1] - sz) - 700;   // Friesenring (Spielstart laut Nutzer) mit 700 m Vorsprung
  for (const w of WACHEN.slice(1)) { const d = Math.hypot(w.S[0] - sx, w.S[1] - sz); if (d < bd) { best = w; bd = d; } }
  WACHE = best;
}
// v9s (Nutzer): Die Leitstelle nennt den Stadtteil ("in Roxel", "in Gievenbeck", im Stadtbezirk Mitte "in Münster-Mitte"),
// im Text steht das genaue Viertel in Klammern dahinter, z. B. "Gertrudenstraße 12 in Münster-Mitte (Kreuzviertel)".
// Grundlage: amtliche Gliederung in dist.json (OSM admin_level 9 Stadtbezirk / 10 Stadtteil / 11 statistischer Bezirk).
// Wo der statistische Bezirk im Alltag anders heisst, steht der Name, den OSM (place=suburb/quarter) fuer dieselbe Gegend fuehrt.
const VIERTEL_SAY = { Josef: 'Südviertel', Hansaplatz: 'Hansaviertel', Geist: 'Geistviertel', Dom: 'Altstadt', Martini: 'Altstadt', Aegidii: 'Altstadt', 'Überwasser': 'Altstadt', Buddenturm: 'Altstadt' };
const ORT_PREP = { 'Sentruper Höhe': 'auf der' };
function distPhrase(x, z) {   // -> [gesprochen, Viertel fuer die Klammer]
  const i = distAt(x, z); if (i < 0) return ['', ''];
  const L = DIST.l[i], P = DIST.p[L.p] || [L.n, null], bz = P[1] != null ? DIST.b[P[1]] : null;
  const ort = bz === 'Münster-Mitte' ? 'Münster-Mitte' : P[0], v = VIERTEL_SAY[L.n] || L.n;
  // v9w9 (Nutzer 23:50): "... in Münster-Stadtviertel" -> in Münster-Gievenbeck, in Münster-Mitte; Ausnahmen wie "auf der Sentruper Höhe" bleiben
  const sp = ORT_PREP[ort] ? `${ORT_PREP[ort]} ${ort}` : ort.startsWith('Münster') ? `in ${ort}` : `in Münster-${ort}`;
  return [sp, v !== ort ? v : ''];
}
// v9w9 (Nutzer 23:50): Funk "Einsatz XY an der Hammer Straße 12 in Münster-Hiltrup." Artikel aus der Endung des Straßennamens
// (Straße/Gasse/Allee ... -> an der, Weg/Ring/Platz/Markt ... -> am); Namen mit Präposition (Am Kanonengraben) oder unklarer Endung
// (plattdeutsche Flurnamen) ohne Artikel: "Einsatz XY, Kämpken 5 in ...". Adjektiv vorn wird gebeugt: Alter Steinweg -> am Alten Steinweg.
const ADR_F = ['straße', 'strasse', 'gasse', 'allee', 'chaussee', 'promenade', 'brücke', 'aue', 'au', 'höhe', 'heide', 'stiege', 'zeile', 'twiete', 'breite', 'halde', 'insel', 'mühle', 'kirche', 'burg', 'stätte', 'furt', 'wiese', 'weide', 'bahn', 'gracht', 'kuhle', 'marsch', 'mark', 'flur', 'leite', 'schanze', 'siedlung', 'schleife', 'kurve', 'koppel', 'becke', 'hecke', 'linde', 'eiche', 'esche', 'birke', 'pforte', 'mauer', 'treppe', 'terrasse', 'zeche', 'hütte', 'schule', 'kaserne', 'reihe', 'wende', 'senke', 'tränke', 'lehne', 'stadt', 'brede', 'breede', 'breie', 'bree', 'brei', 'ei', 'kapelle', 'linie', 'rute', 'schaft', 'heit', 'kommende', 'fahrt', 'strecke', 'landwehr', 'gräfte', 'werse', 'erde', 'rose', 'asche', 'ward', 'kehre', 'wiek', 'aa'];
const ADR_M = ['weg', 'ring', 'damm', 'platz', 'markt', 'pfad', 'steig', 'wall', 'graben', 'kamp', 'hof', 'garten', 'berg', 'deich', 'stieg', 'busch', 'feld', 'tor', 'ufer', 'eck', 'bach', 'grund', 'hagen', 'bült', 'drubbel', 'esch', 'brink', 'kotten', 'winkel', 'bogen', 'hang', 'rain', 'park', 'anger', 'forst', 'wald', 'teich', 'see', 'hügel', 'sand', 'stein', 'born', 'brunnen', 'kai', 'gang', 'steg', 'dyk', 'diek', 'ort', 'blick', 'hain', 'loh', 'venn', 'kolk', 'mersch', 'tal', 'dorf', 'haus', 'gut', 'heim', 'holz', 'moor', 'bruch', 'land', 'werk', 'quartier', 'viertel', 'zentrum', 'horst', 'brook', 'brock', 'kämpken', 'pättken', 'hook', 'hoek', 'kanal', 'hafen', 'schuppen', 'baum', 'turm', 'wäldchen', 'campus', 'stadion', 'gymnasium', 'krug', 'dorn', 'pohl', 'stück', 'geist', 'spieker', 'meer'];
const ADR_ADJ = /^(Alt|Neu|Groß|Klein|Hoh|Lang|Breit|Kurz|Schwarz|Weiß|Rot|Grün|Krumm|Schmal|Ober|Unter|Vorder|Mittler|Nieder|Kalt|Warm|Still|Heilig|Wild|Tief|Dick|Steil|Grau|Blau|Gelb|Schön|Hell|Dunkel|Spitz|Gut|Lieb|Kühl|Trocken|Golden|Eisern)(e|er|es)$/;
const ADR_PREP = /^(Am|An|Auf|Aufm|Im|In|Zum|Zur|Beim|Bei|Hinter|Hinterm|Vor|Vorm|Unter|Unterm|Über|Überm|Neben|Zwischen|Gegenüber|Up|Op|To|Tom|Ton|Achter|Bi|Bim|Aan|Ant|Vorm|Hinterm)$/;
function addrPhrase(name) {   // -> [Verbindung, Straßenname gebeugt], z. B. [' an der ', 'Hammer Straße'] oder [', ', 'Kämpken']
  const w = name.split(' ');
  if (w.length > 1 && ADR_PREP.test(w[0])) return [', ', name];
  const last = w[w.length - 1].toLowerCase().replace(/-/g, ''); let g = null, best = 0;
  for (const f of ADR_F) if (f.length > best && last.endsWith(f)) { g = 'f'; best = f.length; }
  for (const m of ADR_M) if (m.length > best && last.endsWith(m)) { g = 'm'; best = m.length; }
  if (!g) return [', ', name];
  for (let i = 0; i < w.length - 1; i++) { const m = w[i].match(ADR_ADJ); if (!m) break; w[i] = m[1] + 'en'; }   // Neue Kurze Straße -> Neuen Kurzen Straße
  return [g === 'f' ? ' an der ' : ' am ', w.join(' ')];
}
function spokenNr(nr) { return String(nr).replace(/^(\d+)\s*([a-z])$/i, (m, n, b) => `${n} ${b.toUpperCase()}`).replace(/-/g, ' bis '); }
function missionTarget() { return mission ? mission.S : null; }
function toast(t) { const e = $('toast'); e.textContent = t; e.style.opacity = 1; clearTimeout(toast.t); toast.t = setTimeout(() => e.style.opacity = 0, 2200); }
function subtitle(who, t) { const e = $('sub'); e.textContent = `${who}: „${t}“`; e.style.opacity = 1; clearTimeout(subtitle.t); subtitle.t = setTimeout(() => e.style.opacity = 0, 4200 + t.length * 30); }
function sayCol(text) {   // Kollegen: andere Stimme, kein Funkpiepen
  if (holdVoice(() => sayCol(text), 1 + text.length * 0.085)) return;
  subtitle('Kollege', text);
  try {
    initVoices(); RADIO.id++; speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(speakable(text)); u.lang = 'de-DE'; u.rate = 1.05;
    if (VOICE.col) u.voice = VOICE.col; if (VOICE.col === VOICE.lst) u.pitch = 0.85;
    const fin = talkStart(1 + text.length * 0.085); speakDucked(u); const de = u.onend; u.onend = u.onerror = e => { de && de(e); fin(); };
    speechSynthesis.speak(u);
  } catch (e) { }
}
function placeAtWache() {
  const [dx, dz] = WACHE.d, [ux, uz] = WACHE.u, fs = (-dz * ux + dx * uz) > 0 ? 1 : -1;
  st.x = WACHE.R[0] + ux * WACHE.hw * 0.45; st.z = WACHE.R[1] + uz * WACHE.hw * 0.45; st.h = Math.atan2(-dx * fs, -dz * fs); st.v = 0;
  st.y = LEVG.size ? surfAt(st.x, st.z, -1e3) : 0; st.vy = 0;
}
// Neustart (im Menue, zur Sicherheit zweimal klicken): Punkte und Einsaetze auf null, neue Schicht an der Wache Friesenring
let restartAsk = 0;
function restartShift(confirmed) {
  if (!WACHE) return;
  if (!confirmed && performance.now() - restartAsk > 3000) { restartAsk = performance.now(); toast('Neustart an der Wache? Zum Bestätigen nochmal klicken'); return; }
  restartAsk = 0; clearTimeout(nextT); if (siren) setSiren(false); st.v = 0; st.steer = 0;
  if (mapOpen) { mapOpen = false; $('map').style.display = 'none'; }
  score = 0; done = 0; $('score').textContent = 0; $('done').textContent = '0 Einsätze';
  callsign = CALLSIGNS[Math.floor(Math.random() * CALLSIGNS.length)];
  toWache(true);
}
function toWache(restart) {   // Abblende, neue Schicht an der Wache, Kollegen schon an Bord
  if (REVP.open && !restart) { REVP.pend = () => toWache(); return; }
  const f = $('fade'); f.style.opacity = 1;
  setTimeout(() => {
    sceneClear(); prepClear(); clearPickup(); mission = null; chooseWache(); placeAtWache(); updateTiles(st.x, st.z); updateCam(0, true); rewarm();
    crew = 4; sinceWache = 0; wacheAt = 5 + Math.floor(Math.random() * 6); updateCrew(); updateHint(true);
    $('msg').textContent = restart ? `${callsign}: Neustart. Dienstbeginn an der ${WACHE.label}.` : `${callsign}: Zurück an der ${WACHE.label}. Neue Kollegen an Bord.`;
    setTimeout(() => { f.style.opacity = 0; toast(restart ? `Neustart an der ${WACHE.label}` : WACHE.label); schedule(2500); }, 900);
  }, 900);
}
// v9z9 (Nutzer 20.12. 17:22): immer 4 Kollegen abholen, dann 2 Einsaetze ohne Abholen dazwischen, je Einsatz steigen 2 aus
const CREW_FULL = 4, CREW_PER_CALL = 2;
function updateCrew() { $('crew').textContent = crew > 0 ? `${crew} Kollegen an Bord` : 'Wagen leer'; }
function schedule(ms) { clearTimeout(nextT); nextT = setTimeout(newMission, ms); }
function newMission() {
  if (REVP.open) { REVP.pend = newMission; return; }   // erst nach "Weiter"
  clearTimeout(nextT); clearPickup(); prepClear();
  const wache = false;
  let call = crew > 0 ? pickCall() : null, tg = null;
  if (call && call.sc === 'lza') { tg = pickLZA(); if (!tg) call = pickCall(true); }
  if (!tg && EGG.test >= 0 && !(crew > 0)) tg = pickIn(120, 450);   // v9z14: Testlauf mit kurzen Wegen
  if (!tg) tg = pickTarget(); if (!tg) return;
  const dist = Math.hypot(tg.S[0] - st.x, tg.S[1] - st.z);
  const route = planRoute(st.x, st.z, tg.S[0], tg.S[1]);   // v9l: Sollzeit nach kuerzestem erlaubtem Weg
  mission = { ...tg, kind: crew > 0 ? 'deliver' : 'pickup', wache, call, t0: performance.now(), par: route ? 40 + route.len / 10.4 : 40 + dist / 8, help: hintMode > 0, onStreet: false, route, trk: [[st.x, st.z]], driven: 0 };
  const name = W.streets[tg.si].n, head = `${callsign} für den ${LST_CALL}, kommen. `;
  const [dp, dv] = distPhrase(tg.adr[1], tg.adr[2]); mission.dp = dp; mission.dv = dv;
  const [ap, an] = addrPhrase(name), full = `${an} ${tg.adr[0]}`, dpT = dp ? ` ${dp}${dv ? ` (${dv})` : ''}` : '', dpS = dp ? ` ${dp}` : '';
  const msg = $('msg'); msg.innerHTML = ''; const B = t => Object.assign(document.createElement('b'), { textContent: t });
  // v9w9 (Nutzer 23:50): "Peter 11/31 für den Peter, kommen. Einsatz XY an der XYZ-Straße 123 in Münster-Stadtviertel." ohne "Kommen" am Ende
  if (!(crew > 0)) {
    spawnPickup(mission);
    msg.append(head + `Vier Kollegen abholen${ap}`, B(full), dpT + '.');
    mission.spoken = `Vier Kollegen abholen${ap}${an} ${spokenNr(tg.adr[0])}${dpS}.`;
  } else {
    showRing(mission.S); prepScene(mission);
    const t = call.t + (call.t.includes(',') && ap !== ', ' ? ',' : '');
    msg.append(head + `Einsatz ${t}${ap}`, B(full), dpT + '.');
    mission.spoken = `Einsatz ${t}${ap}${an} ${spokenNr(tg.adr[0])}${dpS}.`;
  }
  radioCall(mission.spoken);
  $('radio').classList.remove('live'); void $('radio').offsetWidth; $('radio').classList.add('live');
  updateCrew(); updateHint(true);
}
function checkMission() {
  if (!mission || mission.ok) return;
  const m = mission; if (hintMode > 0) m.help = true;
  const el = (performance.now() - m.t0) / 1000;
  if (m.trk) { const [lx, lz] = m.trk[m.trk.length - 1], dd = Math.hypot(st.x - lx, st.z - lz); if (dd > 4) { if (dd < 60) m.driven += dd; m.trk.push([st.x, st.z]); } }
  $('timer').textContent = `${Math.floor(el / 60)}:${String(Math.floor(el % 60)).padStart(2, '0')} / Soll ${Math.floor(m.par / 60)}:${String(Math.floor(m.par % 60)).padStart(2, '0')}`;
  const dS = Math.hypot(m.S[0] - st.x, m.S[1] - st.z);
  if (!m.onStreet && dS > 40 && distToStreet(m.si, st.x, st.z) < 4) { m.onStreet = true; toast(m.wache ? `${WACHE.street} – die Wache ist Hausnummer ${WACHE.nr}` : 'Richtige Straße – jetzt Hausnummer ' + m.adr[0] + ' suchen'); }
  if (dS > m.hw + 7) return;
  if (Math.abs(st.v) > 2.8) { if (!m.slow) { m.slow = true; toast(m.kind === 'pickup' ? 'Anhalten zum Einsteigen' : 'Anhalten zum Aussteigen'); } return; }
  m.ok = true;
  const full = m.wache ? WACHE.label : `${W.streets[m.si].n} ${m.adr[0]}`;
  let pts = m.kind === 'pickup' ? Math.max(10, Math.round(50 + (m.par - el))) : Math.max(20, Math.round(100 + (m.par - el) * 2));
  if (!m.wache && !m.tele) learnNote(W.streets[m.si].n, !m.help && el <= m.par * 1.25);
  if (m.help) pts = Math.ceil(pts / 2);
  if (m.tele) pts = 0;   // v9w2: nach Teleport ohne Punkte
  score += pts; $('score').textContent = score;
  if (m.trk && m.trk.length > 3) { ROUTE.last = { trk: m.trk, route: m.route, goal: m.S, driven: m.driven, viol: m.viol || 0, name: `${W.streets[m.si].n} ${m.adr[0]}`,
    res: `${m.kind === 'pickup' ? 'Kollegen eingestiegen' : 'Am Einsatzort'} +${pts} Punkte${m.tele ? ' (Teleport)' : m.help ? ' (mit Hilfe, halbe Punkte)' : ''}` }; showReview(ROUTE.last); }
  if (m.kind === 'pickup') {
    boardPickup(); crew = CREW_FULL;
    toast(`${CREW_FULL} Kollegen eingestiegen +${pts}${m.tele ? ' (Teleport)' : m.help ? ' (mit Hilfe)' : ''}`); $('msg').textContent = `${callsign}: Vier Kollegen an der ${full} aufgenommen.`;
    const egg = m.egg != null ? EGGS[m.egg] : null;
    setTimeout(() => egg ? sayEgg(egg) : sayCol(rnd(BOARD)), 600);
    if (EGG.test >= 0) {   // v9z14 Testlauf: gleich den naechsten abholen
      if (++EGG.test >= EGGS.length) { EGG.test = -1; setTimeout(() => toast('Test fertig: alle sieben abgeholt'), 2500); } else crew = 0;
    }
    schedule(4200);
  } else {
    done++; sinceWache++; $('done').textContent = `${done} Einsätze`; crew = Math.max(0, crew - CREW_PER_CALL);
    toast(`Am Einsatzort! +${pts}${m.tele ? ' (Teleport)' : m.help ? ' (mit Hilfe)' : ''}`); $('msg').textContent = `${callsign}: Am Einsatzort ${full} eingetroffen, zwei Kollegen übernehmen${crew > 0 ? `, ${crew} weiter an Bord` : ''}.`;
    if (ACT.ring) ACT.ring.visible = false; startScene(m);
    // Nach 5 bis 10 Einsaetzen geht es wieder an der Wache Friesenring los (ohne Hinfahrt), damit man den Weg von dort uebt
    if (WACHE && sinceWache >= wacheAt) { clearTimeout(nextT); nextT = setTimeout(toWache, 9000); } else schedule(10000);
  }
  updateCrew(); updateHint(true);
}

// ------------------------------------------------------------ Kollegen und Beteiligte (einfache Gliederpuppen)
// v9s (Nutzer): Beteiligte (Unfallautos, Taeter, Zeugen, Hund, Oelspur) stehen schon bei der Anfahrt am Einsatzort. Die Szene wird
// beim Funkspruch aufgebaut (ACT.prep), ausgerichtet auf eine Anfahrt im Fahrstreifen auf der Hausseite in erlaubter Richtung;
// beim Eintreffen steigen nur die Kollegen aus und gehen zu ihnen.
const newBox = () => ({ actors: [], props: [], haz: [], blue: [], x: 0, z: 0, ref: {}, m: null });
let BUILD = null;   // Szene im Aufbau (Requisiten und Beteiligte landen dort)
const ACT = { list: [], pick: [], scene: newBox(), prep: newBox(), ring: null };
const figMat = new THREE.MeshLambertMaterial({ vertexColors: true });
const HAIR = ['#2b1d14', '#4a3423', '#8a6a3c', '#c9b28a', '#1c1c1c', '#6d6d6d', '#a0522d'];
let polMat = null;
const UNI = { top: '#2a3556', pants: '#27314d', vest: '#1e2332', pouch: '#2b3143' };   // v9z17: Uniform Polizei NRW (dunkelblau)
const boxG = (w, h, d, x, y, z, col) => colored(at(new THREE.BoxGeometry(w, h, d), x, y, z), col);
function makeFigure(o) {   // Blickrichtung -z
  const g = new THREE.Group(); g.rotation.order = 'YXZ';
  const add = (geo, parent) => { const m = new THREE.Mesh(geo, figMat); m.castShadow = true; parent.add(m); return m; };
  const legs = [], arms = [];
  for (const s of [-1, 1]) {
    const p = new THREE.Group(); p.position.set(s * 0.1, 0.9, 0); g.add(p); legs.push(p);
    const lg = [boxG(0.15, 0.84, 0.16, 0, -0.42, 0, o.pants), boxG(0.15, 0.08, 0.27, 0, -0.86, -0.05, o.officer ? '#0e0f12' : '#3a3a3a')];
    if (o.officer) {   // v9z17: Uniformhose NRW mit weisser Paspel aussen, Beintasche; rechts Holster am Oberschenkel
      lg.push(boxG(0.008, 0.74, 0.014, s * 0.077, -0.44, 0, '#dfe4ea'), boxG(0.012, 0.15, 0.1, s * 0.079, -0.30, -0.005, mixCol(o.pants, '#000', 0.25)));
      if (s > 0) lg.push(boxG(0.05, 0.2, 0.085, 0.1, -0.2, 0.0, '#0b0c0e'), boxG(0.16, 0.025, 0.17, 0, -0.27, 0, '#0b0c0e'));
    }
    add(merge(lg), p);
    const a = new THREE.Group(); a.position.set(s * 0.275, 1.46, 0); g.add(a); arms.push(a);
    const am = [boxG(0.11, 0.56, 0.12, 0, -0.28, 0, o.top), boxG(0.09, 0.09, 0.09, 0, -0.6, 0, o.skin)];
    if (o.officer) {   // weisse Paspel um den Oberarm, Strickbuendchen; links das NRW-Aermelabzeichen (Wappen auf Dunkelblau)
      am.push(boxG(0.116, 0.014, 0.126, 0, -0.19, 0, '#e8ecf0'), boxG(0.115, 0.05, 0.125, 0, -0.52, 0, mixCol(o.top, '#000', 0.2)));
      if (s < 0) am.push(boxG(0.012, 0.09, 0.07, -0.058, -0.1, 0, '#1a2338'), boxG(0.014, 0.022, 0.05, -0.058, -0.075, 0, '#e9ecef'),
        boxG(0.015, 0.03, 0.024, -0.058, -0.105, -0.012, '#2f7d3a'), boxG(0.015, 0.03, 0.024, -0.058, -0.105, 0.012, '#c8202a'));
    }
    add(merge(am), a);
  }
  const body = [boxG(0.42, 0.6, 0.24, 0, 1.2, 0, o.top), boxG(0.1, 0.08, 0.1, 0, 1.53, 0, o.skin)];
  if (o.vest) body.push(boxG(0.45, 0.5, 0.28, 0, 1.24, 0, o.vest), boxG(0.44, 0.07, 0.26, 0, 0.93, 0, '#14181f'), boxG(0.07, 0.09, 0.05, -0.14, 1.44, -0.155, '#111'));   // v9z14: Schutzweste ueber Zivil
  // v9z17 (Nutzer 21.12. 23:22, Fotos Polizei Muenster): dunkelblaue Strickjacke, dunkle Schutzweste mit Taschen und POLIZEI, hellblauer
  // Hemdkragen, schwarzes Koppel, Funkgeraet an der Schulter; Reflektoren eingeklappt (kein Neongelb, keine hellen Streifen)
  if (o.officer) body.push(boxG(0.45, 0.48, 0.28, 0, 1.25, 0, UNI.vest), boxG(0.44, 0.07, 0.26, 0, 0.93, 0, '#111318'),
    boxG(0.17, 0.06, 0.15, 0, 1.5, 0, '#a9c3e2'), boxG(0.12, 0.13, 0.04, -0.11, 1.09, -0.155, UNI.pouch), boxG(0.12, 0.13, 0.04, 0.11, 1.09, -0.155, UNI.pouch),
    boxG(0.09, 0.08, 0.04, 0.12, 1.24, -0.152, UNI.pouch), boxG(0.06, 0.12, 0.04, -0.15, 1.39, -0.16, '#0c0d10'), boxG(0.012, 0.07, 0.012, -0.135, 1.48, -0.16, '#0c0d10'),
    boxG(0.46, 0.04, 0.05, 0, 1.47, 0.0, UNI.vest));
  add(merge(body), g);
  const head = new THREE.Group(); head.position.y = 1.63; g.add(head);
  const hp = [colored(new THREE.SphereGeometry(0.12, 10, 8), o.skin)];
  if (o.officer && o.cap !== false) hp.push(colored(at(new THREE.CylinderGeometry(0.135, 0.125, 0.09, 12), 0, 0.13, 0), '#1b2740'), colored(at(new THREE.CylinderGeometry(0.137, 0.137, 0.022, 12), 0, 0.095, 0), '#e9e9e9'), boxG(0.2, 0.02, 0.09, 0, 0.085, -0.12, '#0b0d12'));
  else if (o.hs) hp.push(...hairGeo(o));
  else hp.push(colored(at(new THREE.SphereGeometry(0.125, 10, 6, 0, 6.3, 0, 1.25), 0, 0.02, 0.012), o.hair));
  if (o.beard || o.glasses || o.lips) hp.push(...faceGeo(o));
  add(merge(hp), head);
  if (o.officer) {   // Schriftzug POLIZEI auf der Weste: hinten gross, vorn klein auf der Brust (wie auf den Fotos)
    if (!polMat) { const c = document.createElement('canvas'); c.width = 128; c.height = 32; const x = c.getContext('2d'); x.fillStyle = UNI.vest; x.fillRect(0, 0, 128, 32); x.fillStyle = '#d9dee6'; x.font = '700 22px Arial, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('POLIZEI', 64, 17); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; polMat = new THREE.MeshLambertMaterial({ map: t }); }
    const pl = new THREE.Mesh(new THREE.PlaneGeometry(0.38, 0.095), polMat); pl.position.set(0, 1.33, 0.142); g.add(pl);
    const pf = new THREE.Mesh(new THREE.PlaneGeometry(0.17, 0.045), polMat); pf.position.set(0.06, 1.37, -0.142); pf.rotation.y = Math.PI; g.add(pf);
  }
  if (o.vest) {   // v9z14: POLIZEI auf der Weste (Zivilkraefte)
    if (!vestMat) { const c = document.createElement('canvas'); c.width = 128; c.height = 32; const x = c.getContext('2d'); x.fillStyle = o.vest; x.fillRect(0, 0, 128, 32); x.fillStyle = '#e6e9ee'; x.font = '700 22px Arial, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('POLIZEI', 64, 17); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; vestMat = new THREE.MeshLambertMaterial({ map: t }); }
    const pl = new THREE.Mesh(new THREE.PlaneGeometry(0.38, 0.1), vestMat); pl.position.set(0, 1.34, 0.142); g.add(pl);
    const pf = pl.clone(); pf.position.z = -0.142; pf.rotation.y = Math.PI; g.add(pf);
  }
  const pad = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.14, 0.015), new THREE.MeshLambertMaterial({ color: '#f2f2ea' })); pad.position.set(0, -0.6, -0.07); pad.visible = false; arms[0].add(pad);
  g.userData = { legs, arms, head, pad };
  if (o.sc) { g.scale.set(o.sc[0], o.sc[1], o.sc[2]); head.scale.set(1, o.sc[0] / o.sc[1], 1); }   // v9z14: groesser/kleiner, Kopf bleibt rund
  scene.add(g); return g;
}
// v9z14: Haare und Gesicht fuer die besonderen Kollegen (Kopfmitte 0, Gesicht nach -z, Kopfradius 0,12)
let vestMat = null;
const mixCol = (a, b, k) => '#' + new THREE.Color(a).lerp(new THREE.Color(b), k).getHexString();
function hairGeo(o) {
  const c = o.hair, S = (r, ws, hs, p0, pl, t0, tl, x, y, z) => colored(at(new THREE.SphereGeometry(r, ws, hs, p0, pl, t0, tl), x, y, z), c);
  const g = [S(0.127, 12, 6, 0, 6.3, 0, 1.05, 0, 0.004, 0.004), S(0.127, 10, 8, 0, Math.PI, 0, 2.15, 0, 0, 0.002)];   // Oberkopf, Hinterkopf
  if (o.hs === 'bun') g.push(S(0.055, 8, 6, 0, 6.3, 0, 3.15, 0, 0.03, 0.135));   // v9z17: zusammengebunden (Dutt)
  if (o.hs === 'straight' || o.hs === 'curly') {
    const k = o.hs === 'curly' ? 1.12 : 1;
    g.push(boxG(0.235 * k, 0.34, 0.05, 0, -0.14, 0.112, c));   // offen ueber den Ruecken
    for (const sx of [-1, 1]) g.push(boxG(0.035 * k, 0.27, 0.1, sx * 0.112 * k, -0.075, 0.03, c));   // seitlich am Gesicht vorbei
    if (o.hs === 'curly') {   // leicht lockig: kleine Wellen an Rand und Spitzen
      let q = 7; const r = () => (q = (q * 9301 + 49297) % 233280) / 233280;
      for (let i = 0; i < 6; i++) g.push(S(0.036, 7, 5, 0, 6.3, 0, 3.15, -0.125 + i * 0.05, -0.3 + r() * 0.03, 0.112));   // gewellte Spitzen
      for (const sx of [-1, 1]) for (let i = 0; i < 4; i++) g.push(S(0.03, 7, 5, 0, 6.3, 0, 3.15, sx * 0.128, -0.03 - i * 0.065 - r() * 0.02, 0.035 + r() * 0.02));
    }
  }
  return g;
}
function faceGeo(o) {
  const g = [], b = o.bc || o.hair;
  if (o.beard === 'full') {   // Vollbart
    g.push(boxG(0.2, 0.09, 0.09, 0, -0.08, -0.058, b), boxG(0.09, 0.022, 0.02, 0, -0.035, -0.113, b));
    for (const sx of [-1, 1]) g.push(boxG(0.03, 0.1, 0.07, sx * 0.106, -0.02, -0.01, b));
  } else if (o.beard === 'light') {   // leichter Schnurrbart, Kinnbart, ganz leicht an den Wangen
    const f = mixCol(b, o.skin, 0.55);
    g.push(boxG(0.075, 0.014, 0.014, 0, -0.035, -0.113, b), boxG(0.055, 0.06, 0.04, 0, -0.095, -0.082, b));
    for (const sx of [-1, 1]) g.push(boxG(0.022, 0.07, 0.06, sx * 0.094, -0.05, -0.052, f));
  } else if (o.beard === 'stubble') {   // leichter Bart
    const f = mixCol(b, o.skin, 0.3);
    g.push(boxG(0.19, 0.075, 0.08, 0, -0.08, -0.055, f), boxG(0.075, 0.016, 0.016, 0, -0.035, -0.112, f));
  }
  if (o.glasses) {   // Brille
    const k = '#1a1a1a';
    for (const sx of [-1, 1]) { const x = sx * 0.046;
      g.push(boxG(0.07, 0.01, 0.01, x, 0.047, -0.121, k), boxG(0.07, 0.01, 0.01, x, 0.006, -0.12, k), boxG(0.01, 0.045, 0.01, x - 0.034, 0.026, -0.12, k), boxG(0.01, 0.045, 0.01, x + 0.034, 0.026, -0.121, k),
        boxG(0.008, 0.008, 0.11, sx * 0.116, 0.036, -0.066, k)); }
    g.push(boxG(0.024, 0.008, 0.01, 0, 0.036, -0.123, k));
  }
  if (o.lips) g.push(boxG(0.045, 0.014, 0.012, 0, -0.06, -0.105, o.lips));
  return g;
}
function makeDog() {
  const g = new THREE.Group(), c = '#8a5a2b', add = geo => { const m = new THREE.Mesh(geo, figMat); m.castShadow = true; g.add(m); };
  add(merge([boxG(0.24, 0.24, 0.62, 0, 0.46, 0, c), boxG(0.2, 0.2, 0.24, 0, 0.62, -0.38, c), boxG(0.1, 0.08, 0.12, 0, 0.58, -0.54, '#2a1c10'), boxG(0.05, 0.05, 0.28, 0, 0.6, 0.38, c)]));
  const legs = []; for (const [x, z] of [[-0.08, -0.22], [0.08, -0.22], [-0.08, 0.22], [0.08, 0.22]]) { const p = new THREE.Group(); p.position.set(x, 0.36, z); g.add(p); legs.push(p); const m = new THREE.Mesh(boxG(0.07, 0.36, 0.07, 0, -0.18, 0, c), figMat); p.add(m); }
  g.userData = { legs }; scene.add(g); return g;
}
const OFFICER = () => {   // v9z17: ohne Muetze wie auf Nutzers Fotos; Haare kurz oder zusammengebunden, teils Bart
  const tied = Math.random() < 0.3, hair = rnd(HAIR), o = { top: UNI.top, pants: UNI.pants, skin: rnd(SKIN), officer: true, cap: false, hair, hs: tied ? 'bun' : 'short' };
  if (!tied && Math.random() < 0.4) { o.beard = Math.random() < 0.5 ? 'stubble' : 'light'; o.bc = hair; }
  return o;
};
const MEDIC = () => ({ top: '#f26b1d', pants: '#2d3442', skin: rnd(SKIN), hair: rnd(HAIR) });   // Rettungsdienst (Warnkleidung)
const CIVIL = () => ({ top: rnd(TOPS), pants: rnd(PANTS), skin: rnd(SKIN), hair: rnd(HAIR) });
function addActor(o, p, h, mode) { const a = { g: o === 'dog' ? makeDog() : makeFigure(o), dog: o === 'dog', x: p[0], z: p[1], h: h || 0, mode: mode || 'idle', tgt: null, spd: 1.4, then: 'idle', faceP: null, ph: Math.random() * 6 }; ACT.list.push(a); pose(a); return a; }
function removeActor(a) { scene.remove(a.g); a.g.traverse(o => { if (o.geometry && o.material === figMat) o.geometry.dispose(); }); ACT.list = ACT.list.filter(b => b !== a); }
function walkTo(a, p, spd, then, faceP, onArrive) { a.tgt = p; a.spd = spd; a.then = then || 'idle'; a.faceP = faceP || null; a.onArrive = onArrive || null; }
function carSide(k) {   // Ausstiegspunkte rechts am Streifenwagen (Beifahrertuer, Schiebetuer)
  const fx = -Math.sin(st.h), fz = -Math.cos(st.h), rx = -fz, rz = fx, al = [0.6, -0.9, -1.25, -0.55][k] ?? -0.9;
  return [st.x + rx * 1.35 + fx * al, st.z + rz * 1.35 + fz * al];
}
// v9z14 (Nutzer 20.12. 20:47): Easter Egg – bei jeder 3. bis 5. Abholung (seit 21.12., vorher 4–6, davor etwa jedes 7.) steht einer von sieben besonderen Kollegen bei den vier Kollegen
// und sagt beim Einsteigen seinen Satz (eigene Stimme). sc = Groesse [Breite, Hoehe, Tiefe], hs = Haare, s = gesprochene Fassung.
// Nutzer 21:05: Blonde 70 %, die beiden anderen Kolleginnen 80 % (vorher 50/60 %).
const EGG_UNI = { top: UNI.top, pants: UNI.pants, officer: true, cap: false };
const EGGS = [
  { ...EGG_UNI, n: 'Kollegin', sc: [0.7, 0.7, 0.7], skin: '#f5d6bd', hair: '#e0c27a', hs: 'curly', v: { g: 'f', p: 1.45, r: 1.05 },
    t: 'Hallo, du Süßmaus. Danke fürs Abholen!' },
  { ...EGG_UNI, n: 'Kollege', sc: [1, 1.5, 1], skin: '#f1c9a5', hair: '#4e321e', hs: 'short', beard: 'full', bc: '#3f2817', v: { g: 'm', p: 0.1, r: 0.85 },
    t: 'Was geht aaaaab?', s: [['Was geht', 0.85], ['ab?', 0.42]], rec: 'sound/wasgeht.txt' },
  { top: '#7d8590', pants: '#34435f', vest: '#2a2e35', n: 'Kollegin', sc: [0.8, 0.8, 0.8], skin: '#f1c9a5', hair: '#4a2e1c', hs: 'straight', v: { g: 'f', p: 1.25, r: 1.05 },
    t: 'Schon wieder 5 kg Koks sichergestellt. Können wir das bei dir zwischenlagern?', s: [['Schon wieder fünf Kilo Koks sichergestellt. Können wir das bei dir zwischenlagern?', 1]] },
  { ...EGG_UNI, n: 'Kollege', skin: '#f5d6bd', hair: '#a5844c', hs: 'short', glasses: true, v: { g: 'm', p: 1.0, r: 1.05 },
    t: 'Zum Glück heute mal kein Gewahrsamsdienst … lass uns was erleben!' },
  { ...EGG_UNI, n: 'Kollege', skin: '#f1c9a5', hair: '#553620', hs: 'short', beard: 'light', bc: '#4a2e1a', v: { g: 'm', p: 0.92, r: 1.0 },
    t: 'Ich hoffe, der nächste Einsatz wird ein Widerstand … Auf der Autobahn erlebt man echt nichts Spannendes.' },
  { ...EGG_UNI, n: 'Kollegin', sc: [0.8, 0.8, 0.8], skin: '#f5d6bd', hair: '#121212', hs: 'straight', lips: '#b3122b', v: { g: 'f', p: 1.18, r: 1.05 },
    t: 'Gerade bei einem Häuserbrand gewesen, das Ding fackelte lichterloh!' },
  { ...EGG_UNI, n: 'Kollege', skin: '#e0ac85', hair: '#5a3a22', hs: 'short', beard: 'stubble', bc: '#5a3a22', v: { g: 'm', p: 1.05, r: 0.95 },
    t: 'Ich sollte wirklich an meiner Bachelorarbeit weiterschreiben …' },
];
const EGG = { p: 0.25, test: -1 };   // v9z18 (Nutzer 21.12. 23:53): bei jeder Abholung 25 % Chance (im Schnitt jede 4.), statt festem Abstand
// Vorher: Nutzer 20.12. 21:54 fester Abstand 4–6, 21.12. 11:28 3–5 (localStorage sm_eggn, entfaellt).
function eggDue() {
  try { localStorage.removeItem('sm_eggn'); } catch (e) { }
  return Math.random() < EGG.p;
}
function eggNext() {   // Beutel: alle sieben kommen einmal dran, bevor sich einer wiederholt
  let bag = []; try { bag = JSON.parse(localStorage.getItem('sm_egg') || '[]'); } catch (e) { }
  if (!Array.isArray(bag) || !bag.length) { bag = EGGS.map((_, i) => i); for (let i = bag.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [bag[i], bag[j]] = [bag[j], bag[i]]; } }
  const i = bag.shift(); try { localStorage.setItem('sm_egg', JSON.stringify(bag)); } catch (e) { } return i;
}
const EGG_F = /katja|hedda|amala|seraphina|louisa|tanja|elke|gisela|ingrid|klarissa|maja|sonja|petra|helena|vicki|marlene|sabine|anna\b|female|weiblich|\bdea\b|\bdeb\b|\bnfh\b|^google deutsch$/i;
const EGG_M = /conrad|killian|florian|stefan|kasper|bernd|christoph|ralf|jonas|klaus|markus|\bhans\b|\bmale\b|männlich|\bdeg\b/i;
function eggVoice(e) {   // passende Stimme (Frau/Mann) aus den deutschen Stimmen, Maenner wechseln sich ab
  initVoices(); const re = e.v.g === 'f' ? EGG_F : EGG_M, c = VOICE.list.filter(v => re.test(v.name) && !(e.v.g === 'm' && EGG_F.test(v.name)));
  if (!c.length) return VOICE.col || VOICE.lst || null;
  return c[EGGS.indexOf(e) % c.length];
}
// v9z14c (Nutzer 20.12. 21:18): Kollege „Was geht aaaaab?“ spricht mit Nutzers Sprachaufnahme (rec, WAV als Base64 wie horn.txt).
// Fehlt die Datei (oeffentliche Fassung ohne Freigabe) oder laesst sie sich nicht laden, bleibt es bei der Computerstimme.
const EGG_REC = {};
function eggRec(e) {   // laedt die Aufnahme einmal (beim Erscheinen am Abholort), gibt den AudioBuffer oder null
  if (!e || !e.rec) return null; const r = EGG_REC[e.rec] || (EGG_REC[e.rec] = { buf: null, p: null });
  if (!r.p) {
    const a = audio(); if (!a) return null;
    r.p = fetch(e.rec).then(x => { if (!x.ok) throw new Error(x.status); return x.text(); }).then(t => {
      const bin = atob(t.trim()), u = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i);
      return new Promise((res, rej) => a.decodeAudioData(u.buffer, res, rej));
    }).then(b => r.buf = b).catch(() => { r.buf = null; });
  }
  return r.buf;
}
function sayEgg(e) {
  const parts = e.s || [[e.t, 1]], buf = eggRec(e);
  if (holdVoice(() => sayEgg(e), buf ? buf.duration + 0.4 : 1.4 + parts.reduce((a, [t, k]) => a + t.length * 0.085 / k, 0))) return;
  subtitle(e.n, e.t);
  if (buf) {
    try {
      const a = audio(); try { RADIO.id++; speechSynthesis.cancel(); } catch (x) { }
      const fin = talkStart(buf.duration + 0.5); duck(true, buf.duration + 2);
      const src = a.createBufferSource(), g = a.createGain(); src.buffer = buf; g.gain.value = 1; src.connect(g).connect(a.destination);
      src.onended = () => { duck(false); fin(); }; src.start(a.currentTime + 0.05); return;
    } catch (x) { }
  }
  try {
    RADIO.id++; speechSynthesis.cancel(); const v = eggVoice(e);
    const est = 1.4 + parts.reduce((a, [t, k]) => a + t.length * 0.085 / k, 0), fin = talkStart(est);
    duck(true, 3 + parts.reduce((a, [t, k]) => a + t.length * 0.1 / k, 0));
    parts.forEach(([t, k], i) => {
      const u = new SpeechSynthesisUtterance(speakable(t)); u.lang = 'de-DE'; u.rate = e.v.r * k; u.pitch = e.v.p; u.volume = 1; if (v) u.voice = v;
      if (i === parts.length - 1) u.onend = u.onerror = () => { duck(false); fin(); };
      speechSynthesis.speak(u);
    });
  } catch (x) { }
}
// Abholpunkt: vier Kollegen winken (v9z9, vorher zwei), blauer Kreis
function spawnPickup(m) {
  const h = Math.atan2(-(m.R[0] - m.S[0]), -(m.R[1] - m.S[1]));
  if (m.egg == null && !m.eggC) { m.eggC = true; m.egg = EGG.test >= 0 ? EGG.test : eggDue() ? eggNext() : null; }
  if (m.egg != null) eggRec(EGGS[m.egg]);   // Aufnahme schon vorladen
  const ek = m.egg != null ? Math.floor(Math.random() * 4) : -1;
  [-1.5, -0.5, 0.5, 1.5].forEach((s, i) => { const a = addActor(i === ek ? EGGS[m.egg] : OFFICER(), [m.S[0] + m.d[0] * 0.7 * s, m.S[1] + m.d[1] * 0.7 * s], h, 'wave'); a.both = i % 2 === 1; ACT.pick.push(a); });
  showRing(m.S);
}
// Testlauf (nur in der Testfassung im Menue): alle sieben nacheinander, Abholorte in der Naehe
function eggTest() {
  if (!W || $('start').style.display !== 'none') return;
  openMenu(false); EGG.test = 0; crew = 0; updateCrew(); clearTimeout(nextT);
  if (mission && !mission.ok) mission = null;
  toast('Test: sieben besondere Kollegen nacheinander abholen'); nextT = setTimeout(newMission, 600);
}
function showRing(S) {   // blauer Kreis am Abhol- und am Einsatzort (Nutzer)
  if (!ACT.ring) {
    const g = new THREE.Group();
    const r = new THREE.Mesh(new THREE.RingGeometry(2.4, 2.8, 48), new THREE.MeshBasicMaterial({ color: '#3d78ff', transparent: true, opacity: 0.95, depthWrite: false }));
    const f = new THREE.Mesh(new THREE.CircleGeometry(2.4, 48), new THREE.MeshBasicMaterial({ color: '#2f6bff', transparent: true, opacity: 0.25, depthWrite: false }));
    r.rotation.x = f.rotation.x = -Math.PI / 2; g.add(r, f);
    const wall = new THREE.CylinderGeometry(2.8, 2.8, 1.6, 48, 1, true); wall.translate(0, 0.8, 0);   // leuchtender Rand, von weitem sichtbar
    g.add(new THREE.Mesh(wall, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending,
      vertexShader: 'varying float vy; void main(){ vy = uv.y; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }',
      fragmentShader: 'varying float vy; void main(){ float a = 0.55 * (1. - vy) * (1. - vy); gl_FragColor = vec4(vec3(.18,.42,1.) * a, a); }' })));
    g.children.forEach(o => o.renderOrder = 4); scene.add(g); ACT.ring = g;
  }
  ACT.ring.position.set(S[0], 0.17, S[1]); ACT.ring.visible = true;
}
function clearPickup() { ACT.pick.forEach(removeActor); ACT.pick = []; if (ACT.ring) ACT.ring.visible = false; }
function boardPickup() {
  if (ACT.ring) ACT.ring.visible = false;
  const b = ACT.pick; ACT.pick = [];
  b.forEach((a, k) => walkTo(a, carSide(k), 1.8, 'idle', null, removeActor));
  setTimeout(() => b.forEach(a => ACT.list.includes(a) && removeActor(a)), 5000);
}
function boxClear(B) { B.actors.forEach(a => ACT.list.includes(a) && removeActor(a)); B.props.forEach(p => scene.remove(p)); if (B.ref && B.ref.lzaJ != null) SIG_OFF.delete(B.ref.lzaJ); }
function sceneClear() { boxClear(ACT.scene); ACT.scene = newBox(); }
function prepClear() { boxClear(ACT.prep); ACT.prep = newBox(); }
function propAdd(o, x, z, h, y = 0) { o.position.set(x, y, z); o.rotation.y = h; o.traverse(c => { if (c.isMesh) c.castShadow = true; }); scene.add(o); (BUILD || ACT.scene).props.push(o); return o; }
function propCar(p, h, model, hazard) {
  const M = CARMODELS[model], g = new THREE.Group();
  let pk = Math.random() * 100, col = PAINT[0][0]; for (const [c, w] of PAINT) { if ((pk -= w) < 0) { col = c; break; } }
  g.add(new THREE.Mesh(M.body, new THREE.MeshPhongMaterial({ color: col, shininess: 60, specular: '#666', vertexColors: true })), new THREE.Mesh(M.det, figMat));
  g.userData.obst = true;   // v9s: Verkehr faehrt um Unfall- und Falschparkerautos herum
  if (hazard) { const hm = new THREE.MeshBasicMaterial({ color: '#ff9a1a' }); (BUILD || ACT.scene).haz.push(hm); for (const sx of [-1, 1]) for (const sz of [-1, 1]) { const l = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.08, 0.07), hm); l.position.set(sx * 0.8, 0.82, sz * (M.L / 2 + 0.03)); g.add(l); } }
  return propAdd(g, p[0], p[1], h, 0.08);
}
const coneGeo = () => merge([colored(at(new THREE.ConeGeometry(0.16, 0.5, 12), 0, 0.27, 0), '#ff5a12'), colored(at(new THREE.CylinderGeometry(0.105, 0.125, 0.08, 12), 0, 0.22, 0), '#f4f4f4'), boxG(0.36, 0.03, 0.36, 0, 0.015, 0, '#222')]);
function propCone(p) { return propAdd(new THREE.Mesh(coneGeo(), figMat), p[0], p[1], 0, 0.1); }
function propTriangle(p, h) {
  const sh = new THREE.Shape(); sh.moveTo(-0.25, 0); sh.lineTo(0.25, 0); sh.lineTo(0, 0.43); sh.closePath();
  const hole = new THREE.Path(); hole.moveTo(-0.15, 0.05); hole.lineTo(0.15, 0.05); hole.lineTo(0, 0.31); hole.closePath(); sh.holes.push(hole);
  const g = new THREE.ExtrudeGeometry(sh, { depth: 0.02, bevelEnabled: false }); g.translate(0, 0.06, 0);
  return propAdd(new THREE.Mesh(merge([colored(g, '#d0101a'), boxG(0.3, 0.06, 0.04, 0, 0.03, 0, '#222')]), figMat), p[0], p[1], h, 0.1);
}
function propOil(p, h) {
  const g = new THREE.PlaneGeometry(0.9, 28, 1, 14); const a = g.attributes.position; for (let i = 0; i < a.count; i++) a.setX(i, a.getX(i) + Math.sin(a.getY(i) * 0.45) * 0.35);
  g.rotateX(-Math.PI / 2);
  const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: '#16140f', transparent: true, opacity: 0.55, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }));
  return propAdd(m, p[0], p[1], h, 0.112);
}
// v9s: Rettungswagen (Kastenwagen weiss, rot-gelbe Streifen, Blaulicht), Fahrtrichtung -z
function propRTW(p, h) {
  const g = new THREE.Group(), W_ = '#f3f3ee';
  g.add(new THREE.Mesh(merge([
    boxG(2.05, 2.3, 4.3, 0, 1.6, 0.9, W_), boxG(1.95, 1.55, 2.2, 0, 1.15, -2.3, W_),
    boxG(1.85, 0.72, 0.08, 0, 1.55, -3.4, '#243040'), boxG(1.97, 0.5, 1.2, 0, 1.6, -2.4, '#243040'),
    boxG(2.09, 0.3, 4.32, 0, 1.3, 0.9, '#e2001a'), boxG(2.09, 0.16, 4.32, 0, 1.0, 0.9, '#f5d000'), boxG(1.99, 0.24, 2.22, 0, 0.95, -2.3, '#e2001a'),
    boxG(0.26, 0.72, 0.72, -0.92, 0.36, -2.3, '#1a1a1a'), boxG(0.26, 0.72, 0.72, 0.92, 0.36, -2.3, '#1a1a1a'),
    boxG(0.26, 0.72, 0.72, -0.92, 0.36, 1.9, '#1a1a1a'), boxG(0.26, 0.72, 0.72, 0.92, 0.36, 1.9, '#1a1a1a')]), figMat));
  const bm = new THREE.MeshBasicMaterial({ color: '#3b6bff' }); (BUILD || ACT.scene).blue.push(bm);
  for (const [x, y, z] of [[-0.6, 2.82, -1.25], [0.6, 2.82, -1.25], [-0.85, 2.82, 3.0], [0.85, 2.82, 3.0], [-0.5, 1.0, -3.42], [0.5, 1.0, -3.42]]) {
    const l = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.16, 0.22), bm); l.position.set(x, y, z); g.add(l);
  }
  g.userData.obst = true;
  return propAdd(g, p[0], p[1], h, 0.08);
}
function propBin(p, h) {   // umgeworfene Muelltonne mit verstreutem Muell
  const g = merge([boxG(0.58, 1.0, 0.7, 0, 0.29, 0, '#3b4148'), boxG(0.62, 0.08, 0.74, 0, 0.29, -0.53, '#2c3137'),
    boxG(0.3, 0.2, 0.35, 0.5, 0.1, -1.1, '#26292e'), boxG(0.2, 0.12, 0.25, -0.45, 0.06, -1.4, '#d8d2c0'), boxG(0.25, 0.15, 0.2, 0.15, 0.08, -1.7, '#2f3a26')]);
  const m = new THREE.Mesh(g, figMat); m.geometry.rotateX(0); const o = propAdd(m, p[0], p[1], h, 0.1); o.children.forEach(() => { }); return o;
}
function propBike(p, h) {   // umgestuerztes Fahrrad (liegt auf der Seite)
  const wheel = new THREE.TorusGeometry(0.33, 0.028, 6, 18); wheel.rotateY(Math.PI / 2);
  const tube = (y0, z0, y1, z1) => { const l = Math.hypot(y1 - y0, z1 - z0), g = new THREE.BoxGeometry(0.045, l, 0.045); g.rotateX(Math.atan2(z1 - z0, y1 - y0)); g.translate(0, (y0 + y1) / 2, (z0 + z1) / 2); return colored(g, '#2a6a8a'); };
  const g = merge([colored(at(wheel.clone(), 0, 0.35, -0.52), '#141414'), colored(at(wheel.clone(), 0, 0.35, 0.52), '#141414'),
    tube(0.35, 0.52, 0.9, 0.18), tube(0.4, 0.05, 0.9, 0.18), tube(0.4, 0.05, 1.04, -0.4), tube(0.35, -0.52, 1.04, -0.42), tube(0.4, 0.05, 0.35, 0.52),
    colored(at(new THREE.BoxGeometry(0.56, 0.03, 0.03), 0, 1.06, -0.42), '#2b2b2b')]);
  g.rotateZ(Math.PI / 2); g.translate(0.05, 0.03, 0);
  return propAdd(new THREE.Mesh(g, figMat), p[0], p[1], h, 0.1);
}
function propBottle(p) { return propAdd(new THREE.Mesh(colored(at(new THREE.CylinderGeometry(0.035, 0.04, 0.26, 6), 0, 0.04, 0, 0, Math.PI / 2), '#2f5a28'), figMat), p[0], p[1], Math.random() * 6, 0.1); }
// Szene am Einsatzort: Beteiligte, Requisiten, Kollegen steigen aus und handeln je nach Einsatz
const sceneFace = (p, q) => Math.atan2(-(q[0] - p[0]), -(q[1] - p[1]));
function sceneGeo(m, a0, sg) {   // Lagehilfen: a entlang der Strasse, b Richtung Haus; a0/sg: Halteposition und Fahrtrichtung des Streifenwagens
  const [Sx, Sz] = m.S, [dx, dz] = m.d, [ux, uz] = m.u, hw = m.hw;
  const P = (a, b) => [Sx + dx * a + ux * b, Sz + dz * a + uz * b];
  const Lp = (a, b = 0) => [m.R[0] + dx * a + ux * (hw * 0.45 + b), m.R[1] + dz * a + uz * (hw * 0.45 + b)];   // Fahrstreifen auf der Hausseite
  const Cp = (a) => [m.R[0] + dx * a + ux * Math.max(0, hw - 1.1), m.R[1] + dz * a + uz * Math.max(0, hw - 1.1)]; // am Fahrbahnrand geparkt
  const fs = (-dz * ux + dx * uz) > 0 ? 1 : -1, hLane = Math.atan2(-dx * fs, -dz * fs);                // Rechtsverkehr: Haus rechts
  const LA = (k, b = 0) => Lp(a0 + sg * k, b), CA = k => Cp(a0 + sg * k), PA = (k, b) => P(a0 + sg * k - (Sx - m.R[0]) * dx - (Sz - m.R[1]) * dz, b);
  return { Sx, Sz, dx, dz, ux, uz, hw, P, LA, CA, PA, fs, hLane, hHouse: Math.atan2(-ux, -uz), D: m.A };
}
function prepScene(m) {   // Beteiligte und Requisiten schon vor dem Eintreffen
  prepClear(); if (!m || !m.call) return;
  const B = ACT.prep; B.m = m; B.x = m.S[0]; B.z = m.S[1]; BUILD = B;
  try {
    const fs = (-m.d[1] * m.u[0] + m.d[0] * m.u[1]) > 0 ? 1 : -1, sg = fs, a0 = -fs * 5;   // gedachter Halt 5 m vor dem Haus
    const G = sceneGeo(m, a0, sg), R = B.ref; R.a0 = a0; R.sg = sg;
    const { P, LA, PA, CA, D, dx, dz, hLane } = G;
    const civ = (p, mode, q) => { const a = addActor(CIVIL(), p, q ? sceneFace(p, q) : G.hHouse + Math.PI, mode); B.actors.push(a); return a; };
    switch (m.call.sc) {
      case 'unfall': {
        R.k1 = 14; R.k2 = 9.4;   // vorderes / hinteres Unfallfahrzeug in Fahrtrichtung
        propCar(LA(R.k1), hLane, 0, true); propCar(LA(R.k2, 0.35), hLane + 0.32, 1, true);
        R.c1 = civ(PA(R.k1, 0.3), 'talk', LA(R.k1)); R.c2 = civ(PA(R.k2 - 1.5, 0.2), 'idle', LA(R.k2));
        break;
      }
      case 'rangelei': R.c1 = civ(P(0.38, 0.1), 'shove', P(-1, 0.1)); R.c2 = civ(P(-0.38, 0.1), 'shove', P(1, 0.1)); break;
      case 'streit': { const p1 = [D[0] + dx * 1.2, D[1] + dz * 1.2], p2 = [D[0] - dx * 1.4, D[1] - dz * 1.4]; R.c1 = civ(p1, 'talk', p2); R.c2 = civ(p2, 'talk', p1); break; }
      case 'hilflos': R.c = civ(P(1, 0.15), 'lie'); break;
      case 'zeuge': case 'kontrolle': R.c = civ(P(0.8, 0.3), m.call.sc === 'zeuge' ? 'talk' : 'idle', P(0.8, -2)); break;
      case 'laden': R.c1 = civ(P(0.55, 0.4), 'talk', P(-0.4, 0.4)); R.c2 = civ(P(-0.4, 0.4), 'idle', P(0.3, -1)); break;
      case 'parker': case 'sachb': R.cp = CA(10); propCar(R.cp, hLane, Math.random() < 0.5 ? 0 : 1, false); if (m.call.sc === 'sachb') R.c = civ(PA(12.5, 0.25), 'talk', R.cp); break;
      case 'hund': { const dog = addActor('dog', LA(11), 0, 'run'); dog.c = LA(11); dog.ang = 0; B.actors.push(dog); R.dog = dog; break; }
      case 'oel': propOil(LA(20), hLane); break;
      // v9s: neue Einsatzanlaesse
      case 'torkel': { const c = civ(LA(7, -0.3), 'stagger'); c.wander = { c: LA(7, -0.3), d: [dx, dz], r: 3.2, s: 0 }; R.c = c; break; }
      case 'schlaf': R.c = civ(P(1.2, 0.55), 'lie'); propBottle(P(2.0, 0.3)); break;
      case 'bewusstlos': R.c = civ(P(0.8, 0.15), 'lie'); R.w = civ(P(0.8, -0.75), 'kneel', P(0.8, 0.15)); break;
      case 'vup': {
        R.k1 = 14; R.k2 = 9.4; R.rtw = Math.random() < 0.5;
        propCar(LA(R.k1), hLane, 0, true); propCar(LA(R.k2, 0.35), hLane + 0.32, 1, true);
        R.inj = civ(PA(R.k1 + 2, -0.35), 'sit', LA(R.k1)); R.c1 = civ(PA(R.k2 - 1.5, 0.2), 'idle', LA(R.k2));
        if (R.rtw) {   // Rettungsdienst ist schon vor Ort
          propRTW(LA(R.k1 + 10), hLane);
          const m1 = addActor(MEDIC(), PA(R.k1 + 2.8, -0.35), 0, 'kneel'); m1.faceP = [R.inj.x, R.inj.z]; B.actors.push(m1);
          const m2 = addActor(MEDIC(), PA(R.k1 + 2, 0.55), 0, 'idle'); m2.faceP = [R.inj.x, R.inj.z]; B.actors.push(m2);
          R.say = 'Rettungsdienst ist schon da. Ich regle den Verkehr, du nimmst den Unfall auf.';
        } else R.say = 'Leitstelle, eine Person verletzt, bitte einen RTW. Ich regle den Verkehr.';
        break;
      }
      case 'lza': if (m.lza) { SIG_OFF.add(m.lza.J); R.lzaJ = m.lza.J; } break;
      case 'streit2': { const p1 = P(0.7, 0.25), p2 = P(-0.7, 0.25); R.c1 = civ(p1, 'argue', p2); R.c2 = civ(p2, 'argue', p1); break; }
      case 'hgewalt': R.c = civ(P(3.6, 0.3), 'talk', D); break;
      case 'hilferuf': R.c = civ(P(2.6, 0.35), 'point', D); break;
      case 'randale': R.cp = CA(9); propCar(R.cp, hLane, 1, false); propBin(PA(6.5, 0.3), Math.random() * 6); R.c = civ(PA(8.6, -0.55), 'rage', R.cp); break;
      case 'radsturz': R.c = civ(PA(9, -0.45), 'sit', PA(10.3, -0.7)); propBike(PA(10.3, -0.7), hLane + 0.5); break;
    }
  } finally { BUILD = null; }
}
// Szene am Einsatzort: Kollegen steigen aus und gehen zu den Beteiligten, die schon dort sind
function startScene(m) {
  sceneClear();
  if (ACT.prep.m !== m) prepScene(m);
  ACT.scene = ACT.prep; ACT.prep = newBox();
  const S = ACT.scene, R = S.ref, G = sceneGeo(m, R.a0, R.sg);
  const { P, LA, PA, D, dx, dz, ux, uz, hLane } = G;
  const offs = [0, 1].map(k => { const a = addActor(OFFICER(), carSide(k), st.h - Math.PI / 2, 'idle'); S.actors.push(a); return a; });
  const [A, B] = offs, Fa = a => ({ get 0() { return a.x; }, get 1() { return a.z; } });
  const later = (ms, f) => setTimeout(() => { if (S === ACT.scene) f(); }, ms);
  switch (m.call.sc) {
    case 'unfall':
      walkTo(A, PA(R.k1, -0.75), 1.5, 'notes', Fa(R.c1));
      walkTo(B, LA(-12), 1.7, 'idle', null, b => { propTriangle(LA(-12), hLane + Math.PI); later(900, () => walkTo(b, PA(R.k2 - 1.5, -0.75), 1.6, 'notes', Fa(R.c2))); });
      break;
    case 'rangelei':
      walkTo(A, P(1.3, -0.6), 4.3, 'talk', Fa(R.c1), () => walkTo(R.c1, P(2.3, 0.45), 1.3, 'idle', Fa(A)));
      walkTo(B, P(-1.3, -0.6), 4.0, 'talk', Fa(R.c2), () => walkTo(R.c2, P(-2.4, 0.45), 1.3, 'idle', Fa(B)));
      break;
    case 'tuer': case 'einbruch': {
      const run = m.call.sc === 'einbruch' ? 3.6 : 1.4;
      walkTo(A, D, run, 'ring', [D[0] + ux * 3, D[1] + uz * 3], a => later(2600, () => { if (!a.tgt) a.mode = 'talk'; }));
      walkTo(B, m.call.sc === 'einbruch' ? [D[0] + dx * 7, D[1] + dz * 7] : [D[0] + dx * 1.3 - ux * 0.6, D[1] + dz * 1.3 - uz * 0.6], run, 'idle', [D[0] + ux * 3, D[1] + uz * 3]);
      break;
    }
    case 'streit':
      walkTo(A, [D[0] - ux * 1.3, D[1] - uz * 1.3], 1.5, 'talk', Fa(R.c1)); walkTo(B, [D[0] - ux * 1.1 - dx * 2.3, D[1] - uz * 1.1 - dz * 2.3], 1.5, 'idle', Fa(R.c2));
      break;
    case 'hilflos': walkTo(A, P(1.0, -0.75), 3.4, 'kneel', P(1, 0.6)); walkTo(B, P(-0.8, -0.9), 1.5, 'radio', Fa(R.c)); break;
    case 'zeuge': case 'kontrolle': walkTo(A, P(0.8, -0.65), 1.5, m.call.sc === 'zeuge' ? 'notes' : 'talk', Fa(R.c)); walkTo(B, P(-1.3, -0.4), 1.5, 'idle', Fa(R.c)); break;
    case 'laden': walkTo(A, P(0.1, -0.55), 1.5, 'talk', Fa(R.c2)); walkTo(B, P(-1.35, 0.2), 1.5, 'idle', Fa(R.c2)); break;
    case 'parker': case 'sachb': {
      const cp = R.cp;
      if (m.call.sc === 'sachb') { walkTo(B, [cp[0] - ux * 1.5, cp[1] - uz * 1.5], 1.4, 'idle', cp); walkTo(A, PA(11.3, -0.35), 1.5, 'notes', Fa(R.c)); }
      else { walkTo(A, PA(10, -0.3), 1.4, 'notes', cp); walkTo(B, PA(4, -0.3), 1.3, 'radio', cp); }
      break;
    }
    case 'hund': {
      const dog = R.dog;
      walkTo(A, LA(8.6, -0.2), 1.1, 'kneel', Fa(dog), () => { dog.sit = true; dog.h = sceneFace([dog.x, dog.z], [A.x, A.z]); });
      walkTo(B, PA(6, -0.5), 1.3, 'idle', Fa(dog));
      break;
    }
    case 'oel': {
      const pts = [4.5, 7.5, 10.5].map(k => LA(k, -0.3 + k * 0.03));
      const next = (b, i) => { if (i >= pts.length) { walkTo(b, PA(9, -0.5), 1.4, 'idle', LA(20)); return; } walkTo(b, pts[i], 1.6, 'idle', null, () => { propCone(pts[i]); later(500, () => next(b, i + 1)); }); };
      next(B, 0); walkTo(A, PA(3, -0.5), 1.4, 'radio', LA(20));
      break;
    }
    // v9s: neue Einsatzanlaesse
    case 'torkel': {
      const c = R.c;
      walkTo(A, [c.x - ux * 0.9, c.z - uz * 0.9], 3.2, 'talk', Fa(c), () => { c.wander = null; walkTo(c, P(1.8, 0.35), 0.8, 'sit', P(1.8, -2)); walkTo(A, P(1.8, -0.55), 1.1, 'talk', Fa(c)); });
      walkTo(B, LA(-6, 0), 1.6, 'direct', LA(-30));
      break;
    }
    case 'schlaf': walkTo(A, P(1.2, -0.25), 1.6, 'kneel', Fa(R.c), () => later(4500, () => { R.c.mode = 'sit'; A.mode = 'talk'; })); walkTo(B, P(-0.4, -0.5), 1.4, 'idle', Fa(R.c)); break;
    case 'bewusstlos': {
      walkTo(A, P(1.4, 0.75), 3.4, 'kneel', Fa(R.c)); walkTo(B, P(-0.9, -0.8), 1.5, 'radio', Fa(R.c));
      later(9000, () => { walkTo(R.w, P(3.2, 0.4), 1.2, 'idle', Fa(R.c)); });
      later(20000, () => {   // RTW trifft ein
        propRTW(LA(16), hLane);
        const m1 = addActor(MEDIC(), LA(12, 1.0), 0, 'idle'); S.actors.push(m1); walkTo(m1, P(0.2, 0.75), 1.6, 'kneel', Fa(R.c));
        const m2 = addActor(MEDIC(), LA(13, 1.6), 0, 'idle'); S.actors.push(m2); walkTo(m2, P(0.8, -0.7), 1.5, 'idle', Fa(R.c));
        walkTo(A, P(2.4, -0.6), 1.3, 'notes', Fa(R.w));
      });
      break;
    }
    case 'vup': {
      walkTo(B, LA(-9, 0), 1.7, 'direct', LA(-40));
      later(2500, () => { for (let k = 0; k < 3; k++) propCar(LA(-17 - k * 6.4), hLane, k % 2, false); });   // Stau hinter der Unfallstelle
      if (R.rtw) walkTo(A, PA(R.k2 - 1.5, -0.75), 1.5, 'notes', Fa(R.c1));
      else {
        walkTo(A, PA(R.k1 + 2, -1.1), 3.2, 'kneel', Fa(R.inj));
        later(22000, () => {   // RTW trifft ein, Kollege nimmt danach den Unfall auf
          propRTW(LA(R.k1 + 10), hLane);
          const m1 = addActor(MEDIC(), LA(R.k1 + 7, 1.2), 0, 'idle'); S.actors.push(m1); walkTo(m1, PA(R.k1 + 2.8, -0.35), 1.6, 'kneel', Fa(R.inj));
          const m2 = addActor(MEDIC(), LA(R.k1 + 8, 1.6), 0, 'idle'); S.actors.push(m2); walkTo(m2, PA(R.k1 + 2, 0.55), 1.5, 'idle', Fa(R.inj));
          walkTo(A, PA(R.k2 - 1.5, -0.75), 1.4, 'notes', Fa(R.c1));
        });
      }
      break;
    }
    case 'lza': {
      const c = m.lza ? m.lza.c : P(0, -6);
      walkTo(A, c, 2.4, 'direct', null, a => { a.dirRot = 0; a.h = hLane; });
      walkTo(B, [(c[0] + st.x) / 2 + ux * 1.5, (c[1] + st.z) / 2 + uz * 1.5], 1.5, 'radio', c);
      break;
    }
    case 'streit2':
      walkTo(A, P(1.6, -0.5), 1.6, 'talk', Fa(R.c1), () => walkTo(R.c1, P(2.7, 0.45), 1.0, 'talk', Fa(A)));
      walkTo(B, P(-1.6, -0.5), 1.6, 'talk', Fa(R.c2), () => walkTo(R.c2, P(-2.8, 0.45), 1.0, 'idle', Fa(B)));
      break;
    case 'hgewalt': {
      const door = [D[0] + ux * 3, D[1] + uz * 3];
      walkTo(A, D, 3.6, 'ring', door, a => later(4000, () => {
        const v = addActor(CIVIL(), [D[0] - dx * 0.9, D[1] - dz * 0.9], 0, 'idle'); v.faceP = [a.x, a.z]; S.actors.push(v); a.mode = 'talk'; a.faceP = [v.x, v.z];
      }));
      walkTo(B, [D[0] + dx * 1.4 - ux * 0.7, D[1] + dz * 1.4 - uz * 0.7], 3.4, 'idle', door);
      walkTo(R.c, P(4.5, 0.6), 0.9, 'idle', D);
      break;
    }
    case 'hilferuf': {
      walkTo(A, D, 3.8, 'ring', [D[0] + ux * 3, D[1] + uz * 3]);
      walkTo(B, [D[0] + dx * 9 - ux * 0.6, D[1] + dz * 9 - uz * 0.6], 3.6, 'radio', [D[0] + dx * 15, D[1] + dz * 15]);
      later(2500, () => { R.c.mode = 'talk'; });
      break;
    }
    case 'randale':
      walkTo(A, PA(9.4, -1.0), 3.8, 'talk', Fa(R.c), () => { R.c.mode = 'idle'; R.c.faceP = [A.x, A.z]; });
      walkTo(B, PA(7.6, -1.2), 3.6, 'idle', Fa(R.c));
      break;
    case 'radsturz': walkTo(A, PA(9, -1.15), 3.0, 'kneel', Fa(R.c)); walkTo(B, PA(6.5, -0.9), 1.5, 'radio', Fa(R.c)); break;
  }
  later(400, () => sayCol(R.say || m.call.a));
}
function turnTo(a, h, k) { let d = h - a.h; d = Math.atan2(Math.sin(d), Math.cos(d)); a.h += d * Math.min(1, k); }
function pose(a) {
  const g = a.g, u = g.userData, p = a.ph;
  if (a.dog) {
    const run = !a.sit, s = run ? Math.sin(p * 14) * 0.6 : 0; u.legs.forEach((l, i) => l.rotation.x = (i % 2 ? s : -s) * (i < 2 ? 1 : -1));
    g.rotation.set(a.sit ? -0.35 : 0, a.h, 0); g.position.set(a.x, 0.13 + (run ? Math.abs(Math.cos(p * 14)) * 0.05 : -0.08), a.z); return;
  }
  const [L0, L1] = u.legs, [A0, A1] = u.arms;
  L0.rotation.set(0, 0, 0); L1.rotation.set(0, 0, 0); A0.rotation.set(0, 0, 0); A1.rotation.set(0, 0, 0); u.head.rotation.set(0, 0, 0); u.pad.visible = false;
  let y = 0.13, rx = 0, rz = 0;
  switch (a.mode) {
    case 'walk': case 'run': { const r = a.mode === 'run', f = r ? 11 : 7, k = r ? 0.75 : 0.45, s = Math.sin(p * f); L0.rotation.x = s * k; L1.rotation.x = -s * k; A0.rotation.x = -s * k * 0.8; A1.rotation.x = s * k * 0.8; y += Math.abs(Math.cos(p * f)) * (r ? 0.06 : 0.03); if (r) rx = -0.12; break; }
    case 'wave': A1.rotation.z = 2.6 + Math.sin(p * 7) * 0.35; if (a.both) A0.rotation.z = -2.6 - Math.sin(p * 7 + 1) * 0.35; break;
    case 'notes': A0.rotation.x = 1.15; A0.rotation.z = 0.35; A1.rotation.x = 1.0 + Math.sin(p * 9) * 0.06; A1.rotation.z = -0.3; u.head.rotation.x = -0.35; u.pad.visible = true; break;
    case 'talk': A1.rotation.x = 0.45 + Math.sin(p * 2.6) * 0.3; A0.rotation.x = 0.15 + Math.sin(p * 1.9 + 1) * 0.15; break;
    case 'shove': { const s = Math.sin(p * 5.5); A0.rotation.x = A1.rotation.x = 1.35 + s * 0.2; rx = -0.12 - 0.08 * s; break; }
    case 'ring': A1.rotation.x = 1.45; break;
    case 'radio': A0.rotation.x = 1.9; A0.rotation.z = 0.5; u.head.rotation.z = 0.25; break;
    case 'kneel': y -= 0.42; L0.rotation.x = 1.45; L1.rotation.x = -0.15; A0.rotation.x = 0.9; A1.rotation.x = 1.1 + Math.sin(p * 2) * 0.1; rx = -0.25; u.head.rotation.x = -0.4; break;
    case 'lie': rx = Math.PI / 2; y = 0.26; A0.rotation.z = -0.3; A1.rotation.z = 0.3; break;
    // v9s: neue Haltungen fuer die neuen Einsaetze
    case 'stagger': { const s = Math.sin(p * 5); L0.rotation.x = s * 0.4; L1.rotation.x = -s * 0.4; A0.rotation.z = -0.5 + Math.sin(p * 1.7) * 0.3; A1.rotation.z = 0.5 + Math.sin(p * 2.1) * 0.3; rz = Math.sin(p * 1.9) * 0.16; u.head.rotation.x = 0.25; break; }
    case 'sit': y = -0.38; L0.rotation.x = L1.rotation.x = 1.5; L0.rotation.z = 0.12; L1.rotation.z = -0.12; A0.rotation.x = A1.rotation.x = 0.5; rx = -0.12; u.head.rotation.x = 0.3; break;
    case 'argue': A0.rotation.x = 0.9 + Math.sin(p * 4.1) * 0.6; A1.rotation.x = 0.7 + Math.sin(p * 3.3 + 2) * 0.7; A1.rotation.z = -0.3; rx = -0.08; break;
    case 'rage': { const k = Math.max(0, Math.sin(p * 3.6)); L0.rotation.x = -k * 1.1; A0.rotation.x = 2.6 + Math.sin(p * 6) * 0.4; A1.rotation.x = 2.3 + Math.sin(p * 5 + 1) * 0.5; rx = k * 0.15; break; }
    case 'direct': A1.rotation.z = 1.5; A0.rotation.x = 1.25 + Math.sin(p * 3) * 0.45; break;   // Verkehr regeln
    case 'point': A1.rotation.x = 1.5; A1.rotation.z = -0.15; break;
    default: A0.rotation.z = 0.05; A1.rotation.z = -0.05;
  }
  g.rotation.set(rx, a.h, rz); g.position.set(a.x, y, a.z);
}
function updateActors(dt, t) {
  const S = ACT.scene; if ((S.actors.length || S.props.length) && Math.hypot(S.x - st.x, S.z - st.z) > 380) sceneClear();
  for (const a of ACT.list.slice()) {
    a.ph += dt;
    if (a.wander && !a.tgt) {   // v9s: torkelnde Person pendelt auf der Fahrbahn hin und her
      const w = a.wander; w.s += dt * 0.5; const s_ = Math.sin(w.s) * w.r, q_ = Math.sin(w.s * 2.3) * 0.6;
      const nx = w.c[0] + w.d[0] * s_ - w.d[1] * q_, nz = w.c[1] + w.d[1] * s_ + w.d[0] * q_;
      if (Math.hypot(nx - a.x, nz - a.z) > 1e-4) turnTo(a, Math.atan2(-(nx - a.x), -(nz - a.z)), dt * 4);
      a.x = nx; a.z = nz;
    }
    if (a.dirRot != null && a.mode === 'direct' && !a.tgt) { a.dirRot += dt; if (a.dirRot > 12) { a.dirRot = 0; a.h += Math.PI / 2; } }
    if (a.dog && !a.sit) { a.ang += dt * 1.5; const r = 2.6; a.x = a.c[0] + Math.cos(a.ang) * r; a.z = a.c[1] + Math.sin(a.ang) * r; a.h = Math.atan2(Math.sin(a.ang), -Math.cos(a.ang)); }
    else if (a.tgt) {
      const dx = a.tgt[0] - a.x, dz = a.tgt[1] - a.z, d = Math.hypot(dx, dz), step = a.spd * dt;
      turnTo(a, Math.atan2(-dx, -dz), dt * 9);
      if (d <= step + 0.02) { a.x = a.tgt[0]; a.z = a.tgt[1]; a.tgt = null; a.mode = a.then; const f = a.onArrive; a.onArrive = null; if (f) f(a); }
      else { a.x += dx / d * step; a.z += dz / d * step; a.mode = a.spd > 2.6 ? 'run' : 'walk'; }
    } else if (a.faceP) turnTo(a, Math.atan2(-(a.faceP[0] - a.x), -(a.faceP[1] - a.z)), dt * 5);
    if (ACT.list.includes(a)) pose(a);
  }
  if (ACT.ring && ACT.ring.visible) { const s = 1 + 0.08 * Math.sin(t / 220); ACT.ring.scale.set(s, 1, s); }
  const on = (t % 800) < 400; for (const hm of ACT.scene.haz.concat(ACT.prep.haz)) hm.color.set(on ? '#ff9a1a' : '#3a2410');
  const bl = (t % 600) < 200 || ((t % 600) > 300 && (t % 600) < 400); for (const bm of ACT.scene.blue.concat(ACT.prep.blue)) bm.color.set(bl ? '#4a78ff' : '#0b1638');
}

// ------------------------------------------------------------ Hilfestellung (T): Lichtsaeule am Zielort und/oder Richtungspfeil
let hintMode = 0;   // Bits: 1 Lichtsaeule, 2 Pfeil (Richtung zum Ziel), 4 Wegmarkierung. Stufen (Nutzer): 0, 1, 3, 5
const HINT_STEPS = [0, 1, 3, 5];
try { hintMode = +localStorage.getItem('sm_hint') || 0; if (!HINT_STEPS.includes(hintMode)) hintMode = hintMode ? 3 : 0; } catch (e) { }
const HINT_NAMES = { 0: 'Hilfe aus', 1: 'Hilfe: Lichtsäule am Zielort', 3: 'Hilfe: Lichtsäule + Pfeil', 5: 'Hilfe: Wegmarkierung (kürzester erlaubter Weg) + Lichtsäule' };
// v9s: Wegmarkierung auf der Fahrbahn entlang des kuerzesten erlaubten Wegs (derselbe wie im Rueckblick), ganz sichtbar.
// Wer davon abweicht (> 25 m), bekommt nach spaetestens 1,5 s einen neuen kuerzesten Weg ab der aktuellen Position.
const GUIDE = { mis: null, pts: null, cum: null, s: 0, t: 0, look: null, rem: 0 };
function guideSet(pts) {
  GUIDE.pts = pts && pts.length > 1 ? pts : null; GUIDE.s = 0;
  if (GUIDE.pts) { const c = [0]; for (let i = 1; i < pts.length; i++) c.push(c[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1])); GUIDE.cum = c; }
}
function guideProject(all) {   // Lage des Wagens auf dem Weg (nur ab etwas vor der letzten Lage, damit Schleifen nicht springen)
  const P = GUIDE.pts, c = GUIDE.cum; let best = null;
  for (let i = 1; i < P.length; i++) {
    if (!all) { if (c[i] < GUIDE.s - 30) continue; if (c[i - 1] > GUIDE.s + 250) break; }
    const x1 = P[i - 1][0], z1 = P[i - 1][1], dx = P[i][0] - x1, dz = P[i][1] - z1, L2 = dx * dx + dz * dz || 1;
    const t = Math.max(0, Math.min(1, ((st.x - x1) * dx + (st.z - z1) * dz) / L2)), d = Math.hypot(st.x - x1 - t * dx, st.z - z1 - t * dz);
    if (!best || d < best.d) best = { d, s: c[i - 1] + t * Math.sqrt(L2) };
  }
  return best;
}
function guideAt(s) {
  const P = GUIDE.pts, c = GUIDE.cum, n = P.length; if (s >= c[n - 1]) return P[n - 1];
  let i = 1; while (i < n - 1 && c[i] < s) i++;
  const f = (s - c[i - 1]) / Math.max(c[i] - c[i - 1], 1e-6); return [P[i - 1][0] + (P[i][0] - P[i - 1][0]) * f, P[i - 1][1] + (P[i][1] - P[i - 1][1]) * f];
}
function updateGuide(dt, tgt) {
  if (GUIDE.mis !== mission) { GUIDE.mis = mission; GUIDE.t = 0; guideSet(mission && mission.route ? mission.route.pts : null); }
  let pr = GUIDE.pts ? guideProject() : null;
  if (GUIDE.pts && (!pr || pr.d > 25)) { const p2 = guideProject(true); if (p2 && p2.d <= 25) pr = p2; }   // nach Sprung (z. B. R)
  if ((!pr || pr.d > 25) && (GUIDE.t -= dt) <= 0) {
    GUIDE.t = 1.5; const r = planRoute(st.x, st.z, tgt[0], tgt[1]);
    if (r) { guideSet(r.pts); pr = guideProject(); }
  }
  if (!GUIDE.pts || !pr || pr.d > 25) { GUIDE.look = null; GUIDE.rem = Math.hypot(tgt[0] - st.x, tgt[1] - st.z); return; }
  GUIDE.s = pr.s; const end = GUIDE.cum[GUIDE.cum.length - 1], e = GUIDE.pts[GUIDE.pts.length - 1];
  GUIDE.rem = Math.max(end - pr.s, 0) + Math.hypot(tgt[0] - e[0], tgt[1] - e[1]);
  GUIDE.look = end - pr.s < 18 ? null : guideAt(pr.s + 22);
}
const beam = new THREE.Group(); beam.visible = false; scene.add(beam);
{
  const mk = (r, op, col) => {
    const m = new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false,
      uniforms: { c: { value: new THREE.Color(col) }, o: { value: op } },
      vertexShader: 'varying float vy; varying vec3 vn; varying vec3 vv; void main(){ vy = uv.y; vec4 mv = modelViewMatrix * vec4(position,1.); vn = normalize(normalMatrix * normal); vv = normalize(-mv.xyz); gl_Position = projectionMatrix * mv; }',
      fragmentShader: 'uniform vec3 c; uniform float o; varying float vy; varying vec3 vn; varying vec3 vv; void main(){ float edge = pow(abs(dot(vn, vv)), 1.5); float a = o * edge * (1. - smoothstep(.15, 1., vy)) ; gl_FragColor = vec4(c * a, a); }'
    });
    const g = new THREE.CylinderGeometry(r, r, 1, 28, 1, true); g.translate(0, 0.5, 0); return new THREE.Mesh(g, m);
  };
  beam.add(mk(1, 0.7, '#ffc21a'), mk(0.3, 0.9, '#fff3b0'));
  const ring = new THREE.Mesh(new THREE.RingGeometry(0.75, 1, 48), new THREE.MeshBasicMaterial({ color: '#ffd84a', transparent: true, opacity: 0.85, depthWrite: false, fog: false }));
  ring.rotation.x = -Math.PI / 2; ring.position.y = 0.25; ring.name = 'ring'; beam.add(ring);
  beam.children.forEach(o => o.renderOrder = 5);
}
const arrow = new THREE.Group(); arrow.visible = false; scene.add(arrow);
{
  const sh = new THREE.Shape(); sh.moveTo(0, 1.3); sh.lineTo(0.85, 0.15); sh.lineTo(0.3, 0.15); sh.lineTo(0.3, -1.0); sh.lineTo(-0.3, -1.0); sh.lineTo(-0.3, 0.15); sh.lineTo(-0.85, 0.15); sh.closePath();
  const g = new THREE.ExtrudeGeometry(sh, { depth: 0.22, bevelEnabled: true, bevelSize: 0.05, bevelThickness: 0.05, bevelSegments: 1 });
  g.translate(0, 0, -0.11); g.rotateX(-Math.PI / 2);          // Spitze zeigt nach -z (vorwaerts)
  const m = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ color: '#ffd23f', emissive: '#7a5a00' }));
  m.castShadow = false; m.rotation.x = 0.5; m.scale.setScalar(0.85); arrow.add(m);
}
const RIB = { mesh: null, pts: null, mat: new THREE.ShaderMaterial({
  transparent: true, depthWrite: false, fog: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4,
  uniforms: { t: { value: 0 }, cut: { value: 0 } },
  vertexShader: 'attribute float sl; varying float vs; varying float vu; void main(){ vs = sl; vu = uv.y; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }',
  fragmentShader: 'uniform float t; uniform float cut; varying float vs; varying float vu; void main(){ if (vs < cut - 4.) discard; float c = abs(vu - .5) * 2.; float ch = fract((vs + c * 1.6) / 5. - t * .45); float a = .42 + .4 * step(.62, ch); float edge = smoothstep(1., .82, c); gl_FragColor = vec4(mix(vec3(.12,.85,1.), vec3(1.), step(.62, ch) * .55), a * edge); }'
}) };
function buildRibbon(pts) {
  if (RIB.mesh) { scene.remove(RIB.mesh); RIB.mesh.geometry.dispose(); RIB.mesh = null; }
  RIB.pts = pts; if (!pts || pts.length < 2) return;
  const P = [pts[0]]; for (const q of pts) { const l = P[P.length - 1]; if (Math.hypot(q[0] - l[0], q[1] - l[1]) > 0.5) P.push(q); }
  if (P.length < 2) return;
  const n = P.length, pos = new Float32Array(n * 6), uv = new Float32Array(n * 4), sl = new Float32Array(n * 2), idx = [], W2 = 0.9; let s = 0;
  for (let i = 0; i < n; i++) {
    const a = P[Math.max(i - 1, 0)], b = P[Math.min(i + 1, n - 1)]; let dx = b[0] - a[0], dz = b[1] - a[1]; const l = Math.hypot(dx, dz) || 1; dx /= l; dz /= l;
    if (i) s += Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]);
    const yy = 0.16 + (P[i][2] ? P[i][2] + 0.06 : 0);   // v9t: Band auf Bruecken/Rampen in Fahrbahnhoehe
    pos.set([P[i][0] - dz * W2, yy, P[i][1] + dx * W2, P[i][0] + dz * W2, yy, P[i][1] - dx * W2], i * 6);
    uv.set([0, 0, 0, 1], i * 4); sl.set([s, s], i * 2);
    if (i) { const k = (i - 1) * 2; idx.push(k, k + 2, k + 1, k + 1, k + 2, k + 3); }   // gegen den Uhrzeigersinn von oben
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  g.setAttribute('sl', new THREE.BufferAttribute(sl, 1)); g.setIndex(idx); g.computeBoundingSphere();
  RIB.mesh = new THREE.Mesh(g, RIB.mat); RIB.mesh.renderOrder = 4; RIB.mesh.frustumCulled = false; scene.add(RIB.mesh);
}
function updateHint(force) {
  const tgt = missionTarget(), on = !!(tgt && mission && !mission.ok);
  beam.visible = on && (hintMode & 1) > 0; arrow.visible = on && (hintMode & 2) > 0 && camMode !== 1;
  if (!(on && (hintMode & 4))) { if (RIB.mesh) buildRibbon(null); }
  $('hint').style.display = on && (hintMode & 2) ? 'flex' : 'none';
  if (!on) return;
  const dx = tgt[0] - st.x, dz = tgt[1] - st.z, d = Math.hypot(dx, dz);
  if (beam.visible) {
    // Weit entfernte Ziele: Saeule in Zielrichtung knapp vor der Sichtweite zeigen, gleich gross wirkend
    const cx = camera.position.x, cz = camera.position.z, ex = tgt[0] - cx, ez = tgt[1] - cz, de = Math.hypot(ex, ez), lim = 1700;
    const k = de > lim ? lim / de : 1, r = Math.max(2.5, de * 0.009) * k, h = 650 * k;
    beam.position.set(cx + ex * k, 0, cz + ez * k);
    beam.children[0].scale.set(r, h, r); beam.children[1].scale.set(r, h, r);
    const ring = beam.children[2]; ring.visible = k === 1; const pulse = 1 + 0.15 * Math.sin(performance.now() / 250); ring.scale.setScalar(Math.max(4, mission.adr ? 6 : 5) * pulse);
  }
  if (arrow.visible) {
    arrow.position.set(st.x, 3.0 + 0.12 * Math.sin(performance.now() / 300), st.z);
    arrow.rotation.y = Math.atan2(-dx, -dz);
  }
  if (hintMode & 2) {
    const rel = Math.atan2(-dx, -dz) - st.h;
    $('harr').style.transform = `rotate(${-rel}rad)`;
    $('hdist').textContent = d > 950 ? (d / 1000).toFixed(1).replace('.', ',') + ' km' : Math.round(d / 10) * 10 + ' m';
  }
  if (hintMode & 4) {
    const now = performance.now(), dtg = Math.min((now - (GUIDE.last || now)) / 1000, 1); GUIDE.last = now;
    updateGuide(force ? 0 : dtg, tgt);
    if (GUIDE.pts !== RIB.pts) buildRibbon(GUIDE.pts);
    RIB.mat.uniforms.t.value = now / 1000; RIB.mat.uniforms.cut.value = GUIDE.look !== undefined ? GUIDE.s : 0;
  }
}

// ------------------------------------------------------------ Karte (v9w2, Nutzer 18.12. 17:56): ganz Münster mit der Maus verschieben
// (ziehen) und zoomen (Mausrad), Doppelklick = Teleport auf die nächste Straße. Während eines Einsatzes kostet die Karte einmal 50 Punkte,
// ein Teleport macht den laufenden Einsatz punktlos.
const MAPV = { x: 0, z: 0, sc: 0.3, drag: null, raf: 0, hov: null, bb: null, ui: false };
// v9w4 (Nutzer 20:49): Autobahnen orange, Kraftfahr-/Bundesstrassen gelblich, damit A 1, B 51, B 54 auf der Karte auffallen
const MAP_COLS = ['#5a6f93', '#e0913a', '#cdb25a'];
const MAP_COL = { motorway: 1, motorway_link: 1, trunk: 2, trunk_link: 2, primary: 2, primary_link: 2 };
function mapPrep() {
  if (MAPV.bb) return;
  MAPV.bb = W.streets.map(s => s.l.map(l => { let a = 1e9, b = 1e9, c = -1e9, d = -1e9; for (let i = 1; i < l.length; i += 2) { if (l[i] < a) a = l[i]; if (l[i] > c) c = l[i]; if (l[i + 1] < b) b = l[i + 1]; if (l[i + 1] > d) d = l[i + 1]; } return [a, b, c, d]; }));
}
function mapFit(all) {
  const r = $('mc').getBoundingClientRect();
  if (all) { const [b0, b1, b2, b3] = W.bounds; MAPV.x = (b0 + b2) / 2; MAPV.z = (b1 + b3) / 2; MAPV.sc = Math.min(r.width / (b2 - b0), r.height / (b3 - b1)) * 0.95; }
  else { MAPV.x = st.x; MAPV.z = st.z; MAPV.sc = Math.min(r.width, r.height) / 3000; }
  mapDraw();
}
function mapDraw() { if (!MAPV.raf) MAPV.raf = requestAnimationFrame(() => { MAPV.raf = 0; if (mapOpen) drawMap(); }); }
function mapWorld(e) { const r = $('mc').getBoundingClientRect(); return [MAPV.x + (e.clientX - r.left - r.width / 2) / MAPV.sc, MAPV.z + (e.clientY - r.top - r.height / 2) / MAPV.sc]; }
function streetNear(x, z, R) {   // naechstes Strassenstueck im Umkreis R (m)
  let best = null, bd = R; const n = Math.ceil(R / SC), a = Math.floor(x / SC), b = Math.floor(z / SC);
  for (let i = a - n; i <= a + n; i++) for (let j = b - n; j <= b + n; j++) {
    const g = segGrid.get(i * 100000 + j); if (!g) continue;
    for (const s of g) { const d = segDist(x, z, s); if (d < bd) { bd = d; best = s; } }
  }
  return best;
}
function teleport(x, z) {
  // Ziel: naechster Strassenpunkt ohne Bruecke darueber oder darunter (sonst waere unklar, auf welcher Ebene man landet)
  const cand = []; const n = Math.ceil(400 / SC), a = Math.floor(x / SC), b = Math.floor(z / SC);
  for (let i = a - n; i <= a + n; i++) for (let j = b - n; j <= b + n; j++) {
    const g = segGrid.get(i * 100000 + j); if (!g) continue;
    for (const s of g) { const d = segDist(x, z, s); if (d < 400) cand.push([d, s]); }
  }
  cand.sort((p, q) => p[0] - q[0]);
  let hit = null;
  for (const [, s] of cand.slice(0, 60)) {
    const dx = s[3] - s[1], dz = s[4] - s[2], L2 = dx * dx + dz * dz || 1, t0 = Math.max(0, Math.min(1, ((x - s[1]) * dx + (z - s[2]) * dz) / L2));
    for (const t of [t0, 0.5, 0.25, 0.75, 0.1, 0.9]) {
      const px = s[1] + t * dx, pz = s[2] + t * dz;
      if (!LEVG.size || surfAt(px, pz, 1e3) - surfAt(px, pz, -1e3) < 0.5) { hit = [s, px, pz]; break; }
    }
    if (hit) break;
  }
  if (!hit) { toast('Dort ist keine Straße'); return; }
  const [s, px, pz] = hit;
  st.x = px; st.z = pz; st.h = Math.atan2(-(s[3] - s[1]), -(s[4] - s[2])); st.v = 0; st.vy = 0;
  st.y = LEVG.size ? surfAt(px, pz, 1e3) : 0;
  if (mission && !mission.ok) mission.tele = true;
  openMap(false); updateTiles(st.x, st.z); updateCam(0, true); rewarm(); updateHint(true);
  const di = DIST.l.length ? distAt(st.x, st.z) : -1;
  toast(`Teleport: ${W.streets[s[0]].n}${di >= 0 ? ', ' + DIST.l[di].n : ''}${mission && !mission.ok ? ' – dieser Einsatz zählt ohne Punkte' : ''}`);
}
function mapUI() {
  if (MAPV.ui) return; MAPV.ui = true;
  const c = $('mc');
  // v9z2: Finger: zwei Finger = zoomen, doppelt tippen = Teleport (Maus wie bisher)
  const PT = new Map(); let pinch = null, tap0 = null, moved = false;
  const zMin = () => { const r = c.getBoundingClientRect(), [b0, b1, b2, b3] = W.bounds; return Math.min(r.width / (b2 - b0), r.height / (b3 - b1)) * 0.5; };
  c.addEventListener('pointerdown', e => {
    if (e.button !== 0) return;
    PT.set(e.pointerId, [e.clientX, e.clientY]); c.setPointerCapture(e.pointerId);
    if (PT.size === 2) {
      const [a, b] = [...PT.values()], mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, w = mapWorld({ clientX: mx, clientY: my });
      pinch = { d: Math.hypot(a[0] - b[0], a[1] - b[1]) || 1, sc: MAPV.sc, wx: w[0], wz: w[1] }; MAPV.drag = null; moved = true; return;
    }
    moved = false; MAPV.drag = [e.clientX, e.clientY, MAPV.x, MAPV.z]; c.style.cursor = 'grabbing';
  });
  c.addEventListener('pointermove', e => {
    if (PT.has(e.pointerId)) PT.set(e.pointerId, [e.clientX, e.clientY]);
    if (pinch && PT.size >= 2) {
      const [a, b] = [...PT.values()], r = c.getBoundingClientRect(), mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2;
      MAPV.sc = Math.max(zMin(), Math.min(6, pinch.sc * Math.hypot(a[0] - b[0], a[1] - b[1]) / pinch.d));
      MAPV.x = pinch.wx - (mx - r.left - r.width / 2) / MAPV.sc; MAPV.z = pinch.wz - (my - r.top - r.height / 2) / MAPV.sc; mapDraw(); return;
    }
    if (MAPV.drag && Math.hypot(e.clientX - MAPV.drag[0], e.clientY - MAPV.drag[1]) > 10) moved = true;
    if (MAPV.drag) { const [cx, cy, x0, z0] = MAPV.drag; MAPV.x = x0 - (e.clientX - cx) / MAPV.sc; MAPV.z = z0 - (e.clientY - cy) / MAPV.sc; mapDraw(); return; }
    const [x, z] = mapWorld(e), s = streetNear(x, z, Math.max(6, 10 / MAPV.sc)), di = DIST.l.length ? distAt(x, z) : -1;
    const h = (s ? W.streets[s[0]].n : '') + (di >= 0 ? (s ? ' · ' : '') + DIST.l[di].n : '');
    if (h !== MAPV.hov) { MAPV.hov = h; $('mhov').textContent = h; }
  });
  const up = e => {
    const had = PT.delete(e.pointerId); if (PT.size < 2) pinch = null;
    if (had && e.type === 'pointerup' && e.pointerType !== 'mouse' && !moved && PT.size === 0) {   // doppelt tippen = Teleport
      const now = e.timeStamp;   // Zeit des Tippens, nicht der Verarbeitung (langsame Handys)
      if (tap0 && now - tap0[0] < 450 && Math.hypot(e.clientX - tap0[1], e.clientY - tap0[2]) < 30) { tap0 = null; MAPV.drag = null; const [x, z] = mapWorld(e); teleport(x, z); return; }
      tap0 = [now, e.clientX, e.clientY];
    }
    if (!MAPV.drag) return; MAPV.drag = null; c.style.cursor = 'grab';
  };
  c.addEventListener('pointerup', up); c.addEventListener('pointercancel', up);
  c.addEventListener('wheel', e => {
    e.preventDefault(); const r = c.getBoundingClientRect(), [wx, wz] = mapWorld(e);
    const [b0, b1, b2, b3] = W.bounds, mn = Math.min(r.width / (b2 - b0), r.height / (b3 - b1)) * 0.5;
    MAPV.sc = Math.max(mn, Math.min(6, MAPV.sc * Math.exp(-e.deltaY * 0.0015)));
    MAPV.x = wx - (e.clientX - r.left - r.width / 2) / MAPV.sc; MAPV.z = wz - (e.clientY - r.top - r.height / 2) / MAPV.sc; mapDraw();
  }, { passive: false });
  c.addEventListener('dblclick', e => { if (!mapOpen) return; const [x, z] = mapWorld(e); teleport(x, z); });
  $('mcar').onclick = () => mapFit(false); $('mall').onclick = () => mapFit(true); $('mx').onclick = () => openMap(false);
  $('mzi').onclick = () => { MAPV.sc = Math.min(6, MAPV.sc * 1.6); mapDraw(); }; $('mzo').onclick = () => { MAPV.sc = Math.max(0.005, MAPV.sc / 1.6); mapDraw(); };
  addEventListener('resize', () => { if (mapOpen) mapDraw(); });
}
function openMap(on) {
  mapOpen = on; $('map').style.display = on ? 'block' : 'none';
  if (!on) return;
  mapPrep(); mapUI();
  if (mission && !mission.ok && !mission.mapPaid) { mission.mapPaid = true; score -= 50; $('score').textContent = score; toast('Karte während des Einsatzes: −50 Punkte'); }
  mapFit(false);
}
function drawMap() {
  const c = $('mc'), r = c.getBoundingClientRect(); c.width = r.width; c.height = r.height; const g = c.getContext('2d');
  const sc = MAPV.sc, cx = r.width / 2, cz = r.height / 2;
  const x0 = MAPV.x - cx / sc, x1 = MAPV.x + cx / sc, z0 = MAPV.z - cz / sc, z1 = MAPV.z + cz / sc;
  const P = (x, z) => [cx + (x - MAPV.x) * sc, cz + (z - MAPV.z) * sc];
  DIST.l.forEach(L => {   // Stadtteilgrenzen, gewaehlte leicht hinterlegt
    if (!L.use || L.bb[2] < x0 || L.bb[0] > x1 || L.bb[3] < z0 || L.bb[1] > z1) return; const on = DIST.on.has(L.i);
    g.beginPath(); for (const r of L.r) { for (let i = 0; i < r.length; i += 2) { const [a, b] = P(r[i], r[i + 1]); i ? g.lineTo(a, b) : g.moveTo(a, b); } g.closePath(); }
    g.fillStyle = on ? 'rgba(31,79,160,.16)' : 'rgba(0,0,0,.3)'; g.fill(); g.strokeStyle = 'rgba(255,210,63,.45)'; g.lineWidth = 1.5; g.setLineDash([7, 5]); g.stroke(); g.setLineDash([]);
  });
  const paths = new Map(), tgtP = new Path2D();   // je Farbe und Linienbreite ein Pfad (schneller als ein Strich je Strasse)
  const shields = [];   // v9w4: Nummernschilder A 1, B 51 ... (OSM ref)
  W.streets.forEach((s, si) => {
    const tgt = mission && si === mission.si, col = MAP_COL[s.k] || 0, rl = s.rl ? new Map(s.rl) : null;
    s.l.forEach((l, li) => {
      const bb = MAPV.bb[si][li]; if (bb[2] < x0 || bb[0] > x1 || bb[3] < z0 || bb[1] > z1) return;
      const lw = tgt ? 4 : Math.max(col ? 1.5 : 1, Math.round(l[0] * sc * 0.8 * 2) / 2), key = col * 100 + lw;
      let p = tgt ? tgtP : paths.get(key); if (!p) paths.set(key, p = new Path2D());
      for (let i = 1; i < l.length; i += 2) { const a = cx + (l[i] - MAPV.x) * sc, b = cz + (l[i + 1] - MAPV.z) * sc; i === 1 ? p.moveTo(a, b) : p.lineTo(a, b); }
      const rf = rl && rl.get(li); if (rf && /^[AB] \d/.test(rf)) shields.push([rf, l]);
    });
  });
  g.lineCap = 'round'; g.lineJoin = 'round';
  for (const [key, p] of [...paths].sort((a, b) => a[0] - b[0])) { g.strokeStyle = MAP_COLS[Math.floor(key / 100)]; g.lineWidth = key % 100; g.stroke(p); }
  if (mission) { g.strokeStyle = '#ff4d4d'; g.lineWidth = 4; g.stroke(tgtP); }
  const put = [], step = 320; g.font = '700 12px "Barlow Condensed", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
  for (const [rf, l] of shields) {   // Schild in der Mitte jeder Linie (lange alle ~320 px), Abstand zum gleichen Schild >= 240 px
    const q = []; let S = 0; for (let i = 1; i < l.length; i += 2) { const [a, b] = P(l[i], l[i + 1]); if (q.length) S += Math.hypot(a - q[q.length - 1][0], b - q[q.length - 1][1]); q.push([a, b, S]); }
    if (S < 30) continue;
    const ts = []; if (S > step) for (let t = step / 2; t < S; t += step) ts.push(t); else ts.push(S / 2);
    for (const t of ts) {
      let k = 1; while (k < q.length - 1 && q[k][2] < t) k++;
      const [a0, b0, s0] = q[k - 1], [a1, b1, s1] = q[k], f = s1 > s0 ? (t - s0) / (s1 - s0) : 0, a = a0 + f * (a1 - a0), b = b0 + f * (b1 - b0);
      if (a < 20 || b < 12 || a > r.width - 20 || b > r.height - 12) continue;
      if (put.some(([u, v, w]) => Math.hypot(v - a, w - b) < (u === rf ? 240 : 34))) continue; put.push([rf, a, b]);
      const A = rf[0] === 'A', w = g.measureText(rf).width + 10;
      g.fillStyle = A ? '#1d5fc4' : '#f2c62e'; g.strokeStyle = A ? '#fff' : '#222'; g.lineWidth = 1.5;
      g.beginPath(); g.roundRect ? g.roundRect(a - w / 2, b - 8, w, 16, A ? 5 : 2) : g.rect(a - w / 2, b - 8, w, 16); g.fill(); g.stroke();
      g.fillStyle = A ? '#fff' : '#111'; g.fillText(rf, a, b + 0.5);
    }
  }
  g.textBaseline = 'alphabetic';
  g.font = '600 14px "Barlow Condensed", sans-serif'; g.textAlign = 'center'; g.fillStyle = 'rgba(214,226,245,.75)';
  for (const L of DIST.l) if (L.use) { const [a, b] = P((L.bb[0] + L.bb[2]) / 2, (L.bb[1] + L.bb[3]) / 2); if (a > 0 && b > 0 && a < r.width && b < r.height) g.fillText(L.n, a, b); }
  const [ax, az] = P(st.x, st.z);   // eigener Wagen
  g.save(); g.translate(ax, az); g.rotate(-st.h); g.fillStyle = '#ffd23f'; g.strokeStyle = '#111'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(0, -11); g.lineTo(8, 9); g.lineTo(-8, 9); g.closePath(); g.fill(); g.stroke(); g.restore();
}
function setHint(m) {
  hintMode = m; try { localStorage.setItem('sm_hint', hintMode); } catch (e) { }
  toast(HINT_NAMES[hintMode] + (hintMode && mission && !mission.ok ? ' (halbe Punkte)' : '')); updateHint(true); syncMenu();
}
function setShadows(on) { sun.castShadow = on; renderer.shadowMap.needsUpdate = true; scene.traverse(o => { if (o.material) [].concat(o.material).forEach(m => m.needsUpdate = true); }); try { localStorage.setItem('sm_shadow', on ? 1 : 0); } catch (e) { } }
function onKey(e) {
  // v9z13 (Nutzer 20.12. 19:39): Leertaste ist die Handbremse; wer damit anhaelt, hielt sie noch gedrueckt und die Tastenwiederholung
  // schloss den Rueckblick sofort wieder (Spiel lief weiter). Weiter nur mit Enter, Esc, B oder dem Knopf, nie per Tastenwiederholung.
  if (REVP.open) { if (!e.repeat && ['Enter', 'NumpadEnter', 'Escape', 'KeyB'].includes(e.code)) { e.preventDefault(); closeReview(); } return; }
  if (distMenuOpen) { if (e.code === 'Escape') { e.preventDefault(); if (DIST.on.size) openDistMenu(false); } return; }
  if (menuOpen) { if (e.code === 'Escape') { e.preventDefault(); openMenu(false); } return; }
  if (W && $('start').style.display !== 'none' && (e.code === 'Enter' || e.code === 'NumpadEnter') && !$('go').disabled && !$('dsel').contains(document.activeElement)) { e.preventDefault(); $('go').click(); return; }
  if (!W || $('start').style.display !== 'none') return;
  if (e.code === 'Escape') { e.preventDefault(); if (mapOpen) openMap(false); else openMenu(true); return; }
  audio();
  // v9w5 (Nutzer 21:16): seltene Einstellungen (Stimme, Klang, Lautstaerken, Schatten, Stadtteile, Neustart ...) nur noch im Menue (Esc)
  if ((e.code === 'ControlLeft' || e.code === 'ControlRight') && !e.repeat) { toggleDrift(); return; }   // v9z24: Driftmodus
  if (e.code === 'KeyC') { camMode = (camMode + 1) % 3; try { localStorage.setItem('sm_cam', camMode); } catch (e) { } }
  if (e.code === 'KeyT') setHint(HINT_STEPS[(HINT_STEPS.indexOf(hintMode) + 1) % HINT_STEPS.length]);
  if (e.code === 'KeyH') setSiren(!siren);
  if (e.code === 'KeyF' && mission && mission.spoken) say(`${callsign}, ${mission.spoken}`);   // Wiederholung ohne Anruf
  if (e.code === 'KeyB') { if ($('rev').style.display === 'block') closeReview(); else if (ROUTE.last) showReview(ROUTE.last); else toast('Noch kein Rückblick – erst einen Einsatz abschließen'); }
  if (e.code === 'KeyR') resetToRoad();
  if (e.code === 'KeyM') openMap(!mapOpen);
  if (e.code === 'KeyX' && mission) { toast('Neuer Einsatz'); newMission(); }   // Nutzer 19.12.: neuen Funkspruch holen (wie Menue "Einsatz ueberspringen")
}
// ------------------------------------------------------------ Menue (v9w5, Nutzer 18.12. 21:16): Stadtteile, Hilfe, Funkstimme, Ton, Anzeige, Neustart
let menuOpen = false, menuT0 = 0;
function openMenu(on) {
  if (on === menuOpen) return;
  menuOpen = on; $('gmenu').style.display = on ? 'flex' : 'none';
  if (on) {
    menuT0 = performance.now(); for (const k in keys) keys[k] = false; st.steer = 0;
    if (mapOpen) openMap(false);
    initVoices(); menuUI(); syncMenu(); $('gclose').focus();
  } else {
    if (mission && !mission.ok && mission.t0) mission.t0 += performance.now() - menuT0;   // Menue haelt die Einsatzzeit an
    $('grestart').classList.remove('ask'); $('grestart').textContent = 'Spielstand zurücksetzen'; restartAsk = 0;
    document.activeElement && document.activeElement.blur && document.activeElement.blur();
  }
}
function setDiff(d) { diff = d; for (const x of $('diff').children) x.setAttribute('aria-pressed', +x.dataset.d === d); try { localStorage.setItem('sm_diff', d); } catch (e) { } syncMenu(); }
function setHornVol(v) { hornVol = Math.min(4, Math.max(0.25, v)); try { localStorage.setItem('sm_hornvol', hornVol.toFixed(3)); } catch (e) { } const a = audio(); if (a) { sirenBus(a); hornVolNode.gain.setTargetAtTime(hornVol, a.currentTime, 0.05); } }
function setEngVol(v) { ENG.vol = Math.min(2, Math.max(0, v)); try { localStorage.setItem('sm_engvol', ENG.vol.toFixed(3)); } catch (e) { } }
function setVoice(name) {
  const v = VOICE.list.find(v => v.name === name); if (!v) return; VOICE.lst = v;
  VOICE.col = VOICE.list.find(x => x !== v && rankVoice(x) >= rankVoice(v) - 10) || VOICE.list.find(x => x !== v) || v;
  try { localStorage.setItem('sm_voice', v.name); } catch (e) { }
}
function setSirenVar(i) { sirenVar = i % SIRENS.length; try { localStorage.setItem('sm_siren3', sirenVar); } catch (e) { } if (siren) { setSiren(false); setTimeout(() => setSiren(true), 120); } }
// v9z10 (Nutzer 20.12. 17:56): "Fuer offline speichern" - nur auf der GitHub-Seite / in der App (Service Worker, Cache sm-v1).
// Laedt alle Dateien aus files.json (Pfad, Groesse, Kurz-Hash) in den Cache; danach laeuft das Spiel ohne Netz.
// Ist schon gespeichert und gibt es online einen neuen Stand, werden nur geaenderte Dateien nachgeladen (im Hintergrund).
const OFF = { ok: !!window.SM_PUBLIC && 'caches' in window && 'serviceWorker' in navigator, busy: false, done: 0, total: 0, err: '' };
const offGet = k => { try { return localStorage.getItem(k); } catch (e) { return null; } };
const mb = b => (b / 1048576).toFixed(b < 10485760 ? 1 : 0).replace('.', ',') + ' MB';
function offUI() {
  if (!OFF.ok) return; $('goffsec').style.display = '';
  const saved = offGet('sm_offv'), t = +offGet('sm_offt') || 0, sz = +offGet('sm_offsz') || 0, b = $('goff');
  $('goffdel').style.display = saved && !OFF.busy ? '' : 'none'; b.disabled = OFF.busy;
  b.textContent = OFF.busy ? 'Lädt …' : saved ? 'Jetzt aktualisieren' : 'Für offline speichern';
  $('goffst').textContent = OFF.busy ? `Lade ${OFF.total ? Math.floor(OFF.done / OFF.total * 100) : 0} % (${mb(OFF.done)} von ${mb(OFF.total)}). Das Spiel kann dabei weiterlaufen.`
    : OFF.err ? `Abgebrochen: ${OFF.err}. Bei Netz nochmal tippen, schon Geladenes bleibt.`
    : saved ? `Gespeichert: ganze Stadt (${mb(sz)}), Stand ${new Date(t).toLocaleString('de-DE', { day: 'numeric', month: 'numeric', hour: '2-digit', minute: '2-digit' })}. Das Spiel läuft auch ohne Internet, neue Versionen kommen online automatisch nach.`
    : 'Lädt die ganze Stadt (gut 180 MB) einmal aufs Gerät. Danach läuft das Spiel ohne Internet, Neuerungen kommen online automatisch nach. Am besten im WLAN.';
}
async function offlineSave(quiet) {
  if (!OFF.ok || OFF.busy) return; OFF.busy = true; OFF.err = ''; OFF.done = OFF.total = 0; offUI();
  try {
    const list = await (await fetch('files.json', { cache: 'no-store' })).json();
    let map = {}; try { map = JSON.parse(offGet('sm_offmap') || '{}'); } catch (e) { }
    const todo = list.files.filter(f => map[f[0]] !== f[2]);
    OFF.total = todo.reduce((s, f) => s + f[1], 0);
    try { const e = navigator.storage && await navigator.storage.estimate(); if (e && e.quota && e.quota - e.usage < OFF.total * 1.1) throw new Error('zu wenig Speicher auf dem Gerät'); } catch (e) { if (/Speicher/.test(e.message)) throw e; }
    try { if (navigator.storage && navigator.storage.persist) await navigator.storage.persist(); } catch (e) { }
    const c = await caches.open('sm-v1'); let i = 0, last = 0;
    const save = () => { try { localStorage.setItem('sm_offmap', JSON.stringify(map)); } catch (e) { } };
    const worker = async () => {
      while (i < todo.length) {
        const [p, sz, h] = todo[i++], url = new URL(p, location.href).href;
        const r = await fetch(url, { cache: 'no-cache', headers: { 'x-sm-off': '1' } });   // am Service Worker vorbei, wir speichern selbst
        if (!r.ok) throw new Error(`${p}: ${r.status}`);
        await c.put(url, r); map[p] = h; OFF.done += sz;
        if (performance.now() - last > 400) { last = performance.now(); offUI(); save(); }
      }
    };
    await Promise.all([0, 1, 2, 3].map(worker));
    const keep = new Set(list.files.map(f => f[0]));
    for (const p of Object.keys(map)) if (!keep.has(p)) { delete map[p]; c.delete(new URL(p, location.href).href).catch(() => { }); }
    save();
    try { localStorage.setItem('sm_offv', list.v); localStorage.setItem('sm_offt', Date.now()); localStorage.setItem('sm_offsz', list.files.reduce((s, f) => s + f[1], 0)); } catch (e) { }
    if (todo.length) toast(quiet ? 'Offline-Daten aktualisiert' : 'Ganze Stadt offline gespeichert');
  } catch (e) { OFF.err = navigator.onLine === false ? 'kein Internet' : (e && e.message) || 'Fehler'; if (!quiet) toast('Offline-Speichern abgebrochen'); }
  OFF.busy = false; offUI();
}
async function offlineDelete() {
  if (OFF.busy) return;
  try { const c = await caches.open('sm-v1'), map = JSON.parse(offGet('sm_offmap') || '{}'); await Promise.all(Object.keys(map).map(p => c.delete(new URL(p, location.href).href))); } catch (e) { }
  for (const k of ['sm_offv', 'sm_offt', 'sm_offsz', 'sm_offmap']) try { localStorage.removeItem(k); } catch (e) { }
  toast('Offline-Daten gelöscht'); offUI();
}
if (OFF.ok) {
  $('goff').onclick = () => offlineSave(false); $('goffdel').onclick = offlineDelete; offUI();
  // schon gespeichert: online neuen Stand pruefen und nur Geaendertes nachladen
  setTimeout(async () => {
    if (!offGet('sm_offv') || navigator.onLine === false) return;
    try { const l = await (await fetch('files.json', { cache: 'no-store' })).json(); if (l.v !== offGet('sm_offv')) offlineSave(true); } catch (e) { }
  }, 20000);
}
// v9z11 (Nutzer 20.12. 18:27: Handy zeigte neuen Stand nicht): neue Version der GitHub-Seite erkennen. Beim Start ohne laufendes Spiel
// gleich neu laden (einmal je Stand), waehrend des Spiels Knopf "Neue Version - neu laden". Pruefung nach 8 s, alle 10 min, beim Zurueckkehren.
if (window.SM_PUBLIC && window.SM_VER) {
  let shown = false;
  const check = async () => {
    if (shown || navigator.onLine === false) return;
    try {
      const l = await (await fetch('files.json', { cache: 'no-store' })).json(); if (!l.v || l.v === window.SM_VER) return;
      let again = false; try { again = sessionStorage.getItem('sm_reload') === l.v; sessionStorage.setItem('sm_reload', l.v); } catch (e) { }
      if (!document.body.classList.contains('playing') && !again) { location.reload(); return; }
      shown = true; $('upd').style.display = '';
    } catch (e) { }
  };
  setTimeout(check, 8000); setInterval(check, 600000);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) check(); });
  window.__smCheckUpdate = check;
  $('upd').onclick = () => location.reload();
}
function syncMenu() {
  if (!menuOpen) return;
  offUI();
  const n = DIST.on.size, all = DIST.l.filter(L => L.use).length;
  $('gdist').textContent = !all ? 'nicht verfügbar' : (n >= all ? `alle ${all} gewählt` : `${n} von ${all} gewählt`) + ' – ändern';
  for (const x of $('gdiff').children) x.setAttribute('aria-pressed', +x.dataset.d === diff);
  for (const x of $('ghint').children) x.setAttribute('aria-pressed', +x.dataset.h === hintMode);
  for (const x of $('gcam').children) x.setAttribute('aria-pressed', +x.dataset.c === camMode);
  const vs = $('gvoice'); vs.textContent = '';
  if (!VOICE.list.length) { const o = document.createElement('option'); o.textContent = 'keine deutsche Stimme im Browser'; vs.append(o); vs.disabled = true; }
  else { vs.disabled = false; for (const v of VOICE.list) { const o = document.createElement('option'); o.value = v.name; o.textContent = v.name.replace(/^Microsoft /, '') + (/natural|online|neural/i.test(v.name) ? ' (natürlich)' : ''); o.selected = v === VOICE.lst; vs.append(o); } }
  const ss = $('gsiren'); if (!ss.options.length) SIRENS.forEach((S, i) => { const o = document.createElement('option'); o.value = i; o.textContent = S.kind === 'rec' ? 'Aufnahme (Standard)' : S.name + (i ? '' : ' (Standard)'); ss.append(o); });
  ss.value = sirenVar;
  $('ghorn').value = Math.round(Math.log(hornVol) / Math.log(1.189)); $('ghornv').textContent = Math.round(hornVol * 100) + ' %';
  $('geng').value = Math.round(ENG.vol * 200); $('gengv').textContent = Math.round(ENG.vol * 200) + ' %';
  $('gstreet').checked = showStreet; $('gshadow').checked = sun.castShadow; $('gtouch').checked = TOUCH_UI; $('gfs').checked = fsOn(); $('gfsrow').style.display = fsOK() ? '' : 'none';
  for (const x of $('ggfx').children) x.setAttribute('aria-pressed', (x.dataset.g === 'lite') === GFX.lite);
  for (const x of $('gres').children) x.setAttribute('aria-pressed', x.dataset.r === RES.mode);
  $('gskip').disabled = !mission;
}
function menuUI() {
  if (menuUI.done) return; menuUI.done = true;
  $('gclose').onclick = () => openMenu(false);
  $('gmenu').addEventListener('pointerdown', e => { if (e.target === $('gmenu')) openMenu(false); });
  $('gdist').onclick = () => openDistMenu(true);
  $('gdiff').onclick = e => { const b = e.target.closest('button'); if (b) setDiff(+b.dataset.d); };
  $('ghint').onclick = e => { const b = e.target.closest('button'); if (b) setHint(+b.dataset.h); };
  $('gcam').onclick = e => { const b = e.target.closest('button'); if (!b) return; camMode = +b.dataset.c; try { localStorage.setItem('sm_cam', camMode); } catch (e) { } syncMenu(); updateCam(0, true); };
  $('gvoice').onchange = e => setVoice(e.target.value);
  $('gprobe').onclick = () => say(`${callsign} für den ${LST_CALL}, Funkprobe, kommen.`);
  $('gsiren').onchange = e => setSirenVar(+e.target.value);
  $('ghorn').oninput = e => { setHornVol(Math.pow(1.189, +e.target.value)); $('ghornv').textContent = Math.round(hornVol * 100) + ' %'; };
  $('geng').oninput = e => { setEngVol(+e.target.value / 200); $('gengv').textContent = Math.round(ENG.vol * 200) + ' %'; };
  $('gstreet').onchange = e => { showStreet = e.target.checked; try { localStorage.setItem('sm_street', showStreet ? 1 : 0); } catch (e) { } };
  $('gshadow').onchange = e => setShadows(e.target.checked);
  $('gtouch').onchange = e => setTouchUI(e.target.checked, true);
  $('gfs').onchange = e => setFullscreen(e.target.checked, true);
  $('gres').onclick = e => { const b = e.target.closest('button'); if (b) setRes(b.dataset.r); };
  $('gwache').onchange = e => setWacheSel(e.target.value);
  $('ggfx').onclick = e => { const b = e.target.closest('button'); if (!b) return; applyGfx(b.dataset.g === 'lite', true); syncMenu(); };
  $('gskip').onclick = () => { openMenu(false); newMission(); };
  if (!window.SM_PUBLIC) { $('eggrow').style.display = ''; $('geggtest').onclick = eggTest; }   // v9z14: Testlauf nur in der Testfassung
  $('grestart').onclick = e => {   // zur Sicherheit zweimal klicken
    const b = e.currentTarget;
    if (!b.classList.contains('ask')) { b.classList.add('ask'); b.textContent = 'Wirklich? Nochmal klicken'; restartAsk = performance.now(); return; }
    openMenu(false); restartShift(true);
  };
}
// v9k: Verkehrsregeln (Nutzer: man soll sehen, ob man in echt so fahren darf). Ohne Martinshorn kosten Verstoesse Punkte:
// Einbahnstrasse falsch herum, Fussgaengerzone, Durchfahrt verboten, eigenstaendige Fuss-/Radwege. Mit Horn gelten Sonderrechte (§ 35 StVO).
const RULES = { grid: new Map(), cur: null, t: 0, cool: 0, n: 0 };
const RULE_TXT = { A: 'Rote Ampel überfahren', O: 'Einbahnstraße in falscher Richtung', P: 'Fußgängerzone, keine Durchfahrt', N: 'Durchfahrt verboten', F: 'Das ist ein Fuß- oder Radweg', T: 'Hier darf man nicht so abbiegen' };
function initRules() {
  for (const r of W.rules || []) {
    const code = r[0], w = r[1];
    for (let i = 2; i + 3 < r.length; i += 2) {
      const sg = [code, w, r[i], r[i + 1], r[i + 2], r[i + 3]], pad = w / 2 + 1;
      const a0 = Math.floor((Math.min(sg[2], sg[4]) - pad) / 20), a1 = Math.floor((Math.max(sg[2], sg[4]) + pad) / 20);
      const b0 = Math.floor((Math.min(sg[3], sg[5]) - pad) / 20), b1 = Math.floor((Math.max(sg[3], sg[5]) + pad) / 20);
      for (let a = a0; a <= a1; a++) for (let b = b0; b <= b1; b++) { const k = a * 100000 + b; let l = RULES.grid.get(k); if (!l) RULES.grid.set(k, l = []); l.push(sg); }
    }
  }
}
function ruleAt(x, z, hx, hz) {
  const l = RULES.grid.get(Math.floor(x / 20) * 100000 + Math.floor(z / 20)); if (!l) return null;
  let found = null;
  for (const [c, w, x1, z1, x2, z2] of l) {
    const dx = x2 - x1, dz = z2 - z1, L2 = dx * dx + dz * dz || 1, t = Math.max(0, Math.min(1, ((x - x1) * dx + (z - z1) * dz) / L2));
    if (Math.hypot(x - x1 - t * dx, z - z1 - t * dz) > w / 2 + 0.2) continue;
    if (c === 'O') { const L = Math.sqrt(L2); if ((dx * hx + dz * hz) / L < -0.5) return 'O'; continue; }
    if (c === 'F') { const s = nearestStreet(x, z, 0.6); if (s && W.streets[s[0]].k !== 'pedestrian') continue; }
    if (!found || found === 'F') found = c;
  }
  return found;
}
function checkRules(dt) {
  if (RULES.cool > 0) RULES.cool -= dt;
  if (Math.abs(st.v) < 2.5 || !RULES.grid.size) { RULES.t = 0; RULES.cur = null; if (Math.abs(st.v) > 0.5) trackEdge(dt, false); return; }
  const sg = Math.sign(st.v), c = ruleAt(st.x, st.z, -Math.sin(st.h) * sg, -Math.cos(st.h) * sg);
  if (c && c === RULES.cur) RULES.t += dt; else { RULES.cur = c; RULES.t = 0; }
  if (c && RULES.t > 1.2 && RULES.cool <= 0) ruleHit(c);
  trackEdge(dt, true);
}
// v9r (Nutzer): Einsatzwagen duerfen Regeln uebergehen -> nur Hinweis, kein Punktabzug, auch mit Martinshorn
function ruleHit(c) { RULES.n++; if (mission && !mission.ok) mission.viol = (mission.viol || 0) + 1; notice(RULE_TXT[c]); RULES.cool = 8; }
// v9s (Nutzer): Hinweise zu Verkehrsregeln klein unten rechts ueber dem Tacho statt gross in der Bildmitte
function notice(t) { const e = $('note'); if (!e) { toast(`Hinweis: ${t}`); return; } e.textContent = t; e.style.opacity = 1; clearTimeout(notice.t); notice.t = setTimeout(() => e.style.opacity = 0, 3500); }

// ------------------------------------------------------------ v9l: kuerzester erlaubter Weg (Einbahnstrassen, Sperren, Abbiegeverbote) und Rueckblick
const ROUTE = { no: new Set(), only: new Map(), cur: null, t: 0, last: null, revT: 0 };
function initRoutes() {
  for (const [a, b, o] of W.turns || []) {
    if (o) { let l = ROUTE.only.get(a); if (!l) ROUTE.only.set(a, l = new Set()); l.add(b); } else ROUTE.no.add(a * 100000 + b);
  }
}
const turnOk = (a, b) => !ROUTE.no.has(a * 100000 + b) && (!ROUTE.only.has(a) || ROUTE.only.get(a).has(b));
function nearestEdge(x, z, hx, hz) {   // naechste Kante: i, s (ab f), d (Abstand), dot (Ausrichtung zur Kante f->t)
  if (!TRAFFIC.net) return null;
  const { E, grid, GC } = TRAFFIC.net; let best = null;
  const a = Math.floor(x / GC), b = Math.floor(z / GC), seen = new Set();
  for (let i = a - 1; i <= a + 1; i++) for (let j = b - 1; j <= b + 1; j++) for (const k of grid.get(i * 100000 + j) || []) {
    if (seen.has(k)) continue; seen.add(k); const e = E[k], p = e.p;
    for (let q = 2; q < p.length; q += 2) {
      const x1 = p[q - 2], z1 = p[q - 1], dx = p[q] - x1, dz = p[q + 1] - z1, L2 = dx * dx + dz * dz || 1;
      const t = Math.max(0, Math.min(1, ((x - x1) * dx + (z - z1) * dz) / L2)), d = Math.hypot(x - x1 - t * dx, z - z1 - t * dz);
      if (best && d >= best.d) continue;
      const L = Math.sqrt(L2); best = { i: k, s: e.cum[q / 2 - 1] + t * L, d, dot: hx === undefined ? 1 : (dx * hx + dz * hz) / L };
    }
  }
  return best;
}
function edgePts(e, d, a, b) {   // Punkte der Kante in Fahrtrichtung d zwischen Fahrstrecke a und b
  const out = [], c = e.cum, p = e.p, n = c.length, P = s => { const q = {}; edgePos(e, s, d, 0, q); return [q.x, q.z, q.y]; }, H = i => e.eh ? e.eh[i] : 0;
  out.push(P(a));
  if (d > 0) { for (let i = 0; i < n; i++) if (c[i] > a && c[i] < b) out.push([p[2 * i], p[2 * i + 1], H(i)]); }
  else { for (let i = n - 1; i >= 0; i--) { const s = e.L - c[i]; if (s > a && s < b) out.push([p[2 * i], p[2 * i + 1], H(i)]); } }
  out.push(P(b)); return out;
}
function planRoute(x0, z0, x1, z1) {
  if (!TRAFFIC.net) return null;
  const { E, out } = TRAFFIC.net, A = nearestEdge(x0, z0), B = nearestEdge(x1, z1);
  if (!A || !B || A.d > 80 || B.d > 80) return null;
  const dist = new Map(), prev = new Map(), H = [];
  const push = (c, k) => { H.push([c, k]); let i = H.length - 1; while (i > 0) { const p = (i - 1) >> 1; if (H[p][0] <= H[i][0]) break; [H[p], H[i]] = [H[i], H[p]]; i = p; } };
  const pop = () => { const top = H[0], l = H.pop(); if (H.length) { H[0] = l; let i = 0; for (;;) { const a = 2 * i + 1, b = a + 1; let m = i; if (a < H.length && H[a][0] < H[m][0]) m = a; if (b < H.length && H[b][0] < H[m][0]) m = b; if (m === i) break; [H[m], H[i]] = [H[i], H[m]]; i = m; } } return top; };
  const key = (i, d) => i * 2 + (d > 0 ? 1 : 0);
  const relax = (k, c, p) => { if (c < (dist.get(k) ?? Infinity)) { dist.set(k, c); prev.set(k, p); push(c, k); } };
  const eA = E[A.i], sA = A.s, sB = B.s;
  // Startkante in Fahrstrecke (d>0: ab f gemessen, d<0: ab t gemessen)
  relax(key(A.i, 1), eA.L - sA, -1); if (!eA.ow) relax(key(A.i, -1), sA, -1);
  let best = Infinity, bk = -1, bj = null;
  if (A.i === B.i) { if (sB >= sA) { best = sB - sA; bj = [A.i, 1]; } else if (!eA.ow) { best = sA - sB; bj = [A.i, -1]; } }
  let guard = 0;
  while (H.length && guard++ < 200000) {
    const [c, k] = pop(); if (c > (dist.get(k) ?? Infinity)) continue; if (c >= best) break;
    const i = k >> 1, d = k & 1 ? 1 : -1, e = E[i], n = d > 0 ? e.t : e.f;
    let nx = (out.get(n) || []).filter(([j, dj]) => !(j === i && dj === -d) && turnOk(i, j));
    if (!nx.length && !e.ow) nx = [[i, -d]];      // Sackgasse: wenden
    for (const [j, dj] of nx) {
      const ej = E[j];
      if (j === B.i) { const cc = c + (dj > 0 ? sB : ej.L - sB); if (cc < best) { best = cc; bk = k; bj = [j, dj]; } }
      relax(key(j, dj), c + ej.L, k);
    }
  }
  if (!bj) return null;
  const seq = []; for (let k = bk; k >= 0; k = prev.get(k)) seq.push([k >> 1, k & 1 ? 1 : -1]); seq.reverse();
  const pts = [], names = [], nlen = new Map(); let time = 0;
  const addPts = (i, d, a, b) => { const e = E[i]; for (const q of edgePts(e, d, a, b)) pts.push(q); const L = b - a; time += L / Math.min(e.v * 0.85, 13); const si = W.netn ? W.netn[i] : -1; if (si >= 0) { const nm = W.streets[si].n; if (names[names.length - 1] !== nm) names.push(nm); nlen.set(nm, (nlen.get(nm) || 0) + L); } };
  const dA = (i, d) => d > 0 ? sA : eA.L - sA, dB = (j, d) => d > 0 ? sB : E[j].L - sB;
  if (!seq.length) addPts(bj[0], bj[1], dA(bj[0], bj[1]), dB(bj[0], bj[1]));
  else {
    seq.forEach(([i, d], q) => addPts(i, d, q === 0 ? dA(i, d) : 0, E[i].L));
    addPts(bj[0], bj[1], 0, dB(bj[0], bj[1]));
  }
  const nm2 = names.filter((nm, q) => q === 0 || q === names.length - 1 || nlen.get(nm) >= 40).filter((nm, q, a) => q === 0 || a[q - 1] !== nm);
  return { len: best, pts, time, names: nm2 };
}
function trackEdge(dt, check) {   // auf welcher Kante faehrt der Streifenwagen? Abbiegeverbote pruefen
  if (!TRAFFIC.net || (ROUTE.t -= dt) > 0) return; ROUTE.t = 0.15;
  const { E } = TRAFFIC.net, sg = Math.sign(st.v) || 1, ne = nearestEdge(st.x, st.z, -Math.sin(st.h) * sg, -Math.cos(st.h) * sg);
  if (!ne || ne.d > E[ne.i].cw / 2 + 1.5 || Math.abs(ne.dot) < 0.6) return;
  const d = ne.dot > 0 ? 1 : -1, c = ROUTE.cur;
  if (c && c.i === ne.i) { c.d = d; return; }
  if (c) {
    const e0 = E[c.i], e1 = E[ne.i], n0 = c.d > 0 ? e0.t : e0.f, n1 = d > 0 ? e1.f : e1.t;
    if (n0 === n1) {
      const p = e1.p, nx = d > 0 ? p[0] : p[p.length - 2], nz = d > 0 ? p[1] : p[p.length - 1];
      if (Math.hypot(st.x - nx, st.z - nz) < 10) return;         // erst 10 m nach der Kreuzung entscheiden
      if (check && !turnOk(c.i, ne.i) && RULES.cool <= 0) ruleHit('T');
    }
  }
  ROUTE.cur = { i: ne.i, d };
}
// v9z5 (Nutzer 20.12. 04:00): auf dem Handy ist der Rueckblick eine ganze Seite mit "Weiter" (Spiel pausiert, naechster Funkspruch wartet); am PC Einblendung wie bisher
function pauseSound(on) {   // v9z13: im Rueckblick (Pause) Martinshorn ausblenden, danach wieder wie vorher
  const a = ac; if (!a || !hornVolNode) return; const g = hornVolNode.gain, t = a.currentTime;
  g.cancelScheduledValues(t); g.setValueAtTime(g.value, t); g.linearRampToValueAtTime(on ? 0 : hornVol, t + (on ? 0.3 : 0.6));
}
function closeReview() {
  $('rev').style.display = 'none'; ROUTE.revT = 0;
  if (!REVP.open) return; REVP.open = false; pauseSound(false);
  if (mission && !mission.ok && mission.t0) mission.t0 += performance.now() - REVP.t0;
  const q = REVP.sq; REVP.sq = []; let tq = 250;   // zurueckgehaltene Stimmen nacheinander, der naechste Funkspruch danach
  for (const [g, est] of q) { setTimeout(g, tq); tq += est * 1000 + 300; }
  const f = REVP.pend; REVP.pend = null; if (f) { clearTimeout(nextT); nextT = setTimeout(f, Math.max(1200, tq + 200)); }
}
function showReview(r) {
  if (!r) return; const box = $('rev'), full = TOUCH_UI; REVP.r = r;
  $('revh').textContent = 'Rückblick' + (r.name ? ' · ' + r.name : '');
  // v9z10 (Nutzer 20.12. 17:54): auch am PC pausiert der Rueckblick das Spiel, weiter erst mit "Weiter" (Enter/Leertaste/Esc/B)
  box.style.display = full ? 'grid' : 'block'; ROUTE.revT = 0;
  if (!REVP.open) { REVP.open = true; REVP.t0 = performance.now(); for (const k in keys) keys[k] = false; st.steer = 0; pauseSound(true); }
  const c = $('revc'), g = c.getContext('2d');
  let Wd = 420, Hd = 300, k = 1;
  if (full) { Wd = Math.max(160, c.clientWidth); Hd = Math.max(100, c.clientHeight); k = Math.min(2, devicePixelRatio || 1); }
  if (c.width !== Math.round(Wd * k) || c.height !== Math.round(Hd * k)) { c.width = Math.round(Wd * k); c.height = Math.round(Hd * k); }
  g.setTransform(k, 0, 0, k, 0, 0); g.clearRect(0, 0, Wd, Hd);
  const all = r.trk.concat(r.route ? r.route.pts : []);
  let x0 = Infinity, x1 = -Infinity, z0 = Infinity, z1 = -Infinity; for (const [x, z] of all) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); z0 = Math.min(z0, z); z1 = Math.max(z1, z); }
  const pad = 60; x0 -= pad; x1 += pad; z0 -= pad; z1 += pad;
  const sc = Math.min(Wd / (x1 - x0), Hd / (z1 - z0)), ox = (Wd - (x1 - x0) * sc) / 2, oz = (Hd - (z1 - z0) * sc) / 2, P = (x, z) => [ox + (x - x0) * sc, oz + (z - z0) * sc];
  g.strokeStyle = 'rgba(120,140,175,.45)'; g.lineWidth = 1;
  for (const st_ of W.streets) for (const l of st_.l) {
    let inb = false; for (let i = 1; i < l.length; i += 2) if (l[i] > x0 && l[i] < x1 && l[i + 1] > z0 && l[i + 1] < z1) { inb = true; break; }
    if (!inb) continue; g.lineWidth = Math.max(1, l[0] * sc * 0.7); g.beginPath(); for (let i = 1; i < l.length; i += 2) { const [a, b] = P(l[i], l[i + 1]); i === 1 ? g.moveTo(a, b) : g.lineTo(a, b); } g.stroke();
  }
  const line = (pts, col, w, dash) => { if (pts.length < 2) return; g.strokeStyle = col; g.lineWidth = w; g.setLineDash(dash || []); g.lineJoin = 'round'; g.beginPath(); pts.forEach(([x, z], i) => { const [a, b] = P(x, z); i ? g.lineTo(a, b) : g.moveTo(a, b); }); g.stroke(); g.setLineDash([]); };
  if (r.route) line(r.route.pts, '#3ddc84', 6);
  line(r.trk, '#ffd23f', 2.5, [6, 4]);
  const dot = ([x, z], col) => { const [a, b] = P(x, z); g.fillStyle = col; g.beginPath(); g.arc(a, b, 6, 0, 7); g.fill(); g.strokeStyle = '#0e1626'; g.lineWidth = 2; g.stroke(); };
  dot(r.trk[0], '#fff'); dot(r.goal, '#ff4d4d');
  const km = m => (m / 1000).toFixed(1).replace('.', ',') + ' km';
  const t = $('revt'); t.innerHTML = '';
  const row = (txt, cls) => { const d = document.createElement('div'); d.textContent = txt; if (cls) d.className = cls; t.append(d); };
  if (r.res) row(r.res, 'res');
  if (r.route) {
    const extra = r.driven / Math.max(r.route.len, 1) - 1;
    row(`Gefahren ${km(r.driven)} · kürzester erlaubter Weg ${km(r.route.len)}` + (extra > 0.08 ? ` (+${Math.round(extra * 100)} %)` : ' – sehr gut!'), 'big');
    if (r.route.names.length) row('Weg: ' + r.route.names.join(' → '));
  } else row(`Gefahren ${km(r.driven)}`, 'big');
  if (r.viol) row(`Hinweise zu Verkehrsregeln auf dieser Fahrt: ${r.viol} (ohne Punktabzug)`, 'warn');
  row('Gelb: dein Weg · Grün: kürzester erlaubter Weg' + (full ? '' : ' · B zeigt den Rückblick erneut'));
  if (full) $('revok').focus({ preventScroll: true });
}
function rewarm() { TRAFFIC.warm = false; PEDS.warm = false; BIKES.warm = false; if (DENS.refA) updateDensity(st.x, st.z); }
function resetToRoad() {
  const s = nearestStreet(st.x, st.z, 400); if (!s) return;
  st.x = (s[1] + s[3]) / 2; st.z = (s[2] + s[4]) / 2; st.h = Math.atan2(-(s[3] - s[1]), -(s[4] - s[2])); st.v = 0;
  st.y = LEVG.size ? surfAt(st.x, st.z, 1e3) : 0; st.vy = 0;
  rewarm();
}

// ------------------------------------------------------------ Handy/Touch (v9z2, Nutzer 20.12. 02:18: "fuer pc als auch fuer handy")
// v9z7 (Nutzer 20.12. 11:23: Handygrafik "sehr koernig"): Sparsam rechnete mit Pixelratio 1,25, auf Handys (Pixelratio 2,5-3,5) also mit
// einem Drittel der Aufloesung, hochskaliert. Jetzt "Schaerfe": Automatisch passt die Aufloesung an die Bildrate an (1,0 bis 2,5),
// Scharf = volle Aufloesung (max. 3), Fluessig = 1,25 wie bisher. Am PC (Grafik Voll) bleibt Automatisch bei max. 1,5.
const RES = { mode: 'auto', pr: 0, n: 0, s: 0, bad: 0, good: 0, ceil: 9, ceilT: 0 };
try { const m = localStorage.getItem('sm_res'); if (m === 'high' || m === 'low') RES.mode = m; } catch (e) { }
const DPR = () => devicePixelRatio || 1;
function resTarget() {
  if (RES.mode === 'high') return Math.min(DPR(), 3);
  if (RES.mode === 'low') return Math.min(DPR(), 1.25);
  if (!GFX.lite) return Math.min(DPR(), 1.5);
  let p = 0; try { p = +localStorage.getItem('sm_pr') || 0; } catch (e) { }
  return Math.min(DPR(), 2.5, p >= 1 ? p : 2);
}
function setPR(pr, save) {
  pr = Math.round(pr * 4) / 4; RES.pr = pr; renderer.setPixelRatio(pr); resize();
  if (save) try { localStorage.setItem('sm_pr', pr); } catch (e) { }
  const v = $('gresv'); if (v) v.textContent = `(jetzt ${String(pr).replace('.', ',')}×)`;
}
function setRes(m) { RES.mode = m; RES.ceil = 9; RES.n = RES.s = RES.bad = RES.good = 0; try { localStorage.setItem('sm_res', m); } catch (e) { } setPR(resTarget()); syncMenu(); }
function resTick(d, now) {   // nur Automatisch + Sparsam, nur waehrend gespielt und gerendert wird
  if (!(d > 0) || d > 0.5) return;   // Aussetzer (Hintergrund, grosse Kachel) nicht werten
  RES.n++; RES.s += d; if (RES.s < 2) return;
  const fps = RES.n / RES.s, pr = RES.pr, mx = Math.min(DPR(), 2.5); RES.n = RES.s = 0;
  if (RES.ceil < 9 && now - RES.ceilT > 60000) RES.ceil = 9;   // nach einer Minute wieder hoeher probieren
  if (fps < 33) { RES.good = 0; if (++RES.bad >= 2 && pr > 1) { RES.ceil = pr - 0.25; RES.ceilT = now; RES.bad = 0; setPR(Math.max(1, pr - 0.25), true); } }
  else { RES.bad = 0; if (fps > 50 && pr < Math.min(mx, RES.ceil)) { if (++RES.good >= 3) { RES.good = 0; setPR(Math.min(mx, RES.ceil, pr + 0.25), true); } } else RES.good = 0; }
  RES.fps = fps;
}
function applyGfx(lite, save) {
  GFX.lite = lite;
  setPR(resTarget());
  scene.fog.near = lite ? 220 : 320; scene.fog.far = lite ? 1000 : 1500;
  camera.far = lite ? 1250 : 2100; camera.updateProjectionMatrix(); sky.scale.setScalar(lite ? 0.62 : 1);
  GFX.load = lite ? 1150 : 1700; GFX.drop = lite ? 1600 : 2300;
  Object.assign(TRAFFIC, lite ? { base: 11, cap: 14 } : { base: 18, cap: 23 });
  Object.assign(PEDS, lite ? { base: 18, cap: 22 } : { base: 34, cap: 43 });
  Object.assign(BIKES, lite ? { base: 8, cap: 10 } : { base: 14, cap: 18 });
  const ms = lite ? 1024 : 2048;
  if (sun.shadow.mapSize.x !== ms) { sun.shadow.mapSize.set(ms, ms); if (sun.shadow.map) { sun.shadow.map.dispose(); sun.shadow.map = null; } }
  if (save) try { localStorage.setItem('sm_gfx', lite ? 'lite' : 'full'); } catch (e) { }
  try { if (W && DENS.A) updateDensity(st.x, st.z); } catch (e) { }
}
let TOUCH_UI = false;
// v9z6 (Nutzer 20.12. 04:03: auf dem Handy wie ein richtiges Spiel): Vollbild + Querformat. Auf dem Handy automatisch bei "Dienst beginnen"
// (abschaltbar im Menue, sm_fs); klappt nur, wenn Browser bzw. Claude-Rahmen es erlauben, sonst bleibt alles wie es ist.
const fsOK = () => !window.SM_APP && !!(document.fullscreenEnabled || document.webkitFullscreenEnabled);   // in der Android-App ist schon alles Vollbild
const fsOn = () => !!(document.fullscreenElement || document.webkitFullscreenElement);
function setFullscreen(on, save) {
  if (save) try { localStorage.setItem('sm_fs', on ? 1 : 0); } catch (e) { }
  const done = () => { syncMenu(); resize(); }, fail = () => { if (save) toast('Vollbild ist hier nicht möglich'); done(); };
  try {
    if (on && !fsOn()) {
      const el = document.documentElement, r = el.requestFullscreen ? el.requestFullscreen({ navigationUI: 'hide' }) : el.webkitRequestFullscreen ? el.webkitRequestFullscreen() : null;
      Promise.resolve(r).then(() => { try { const o = screen.orientation && screen.orientation.lock && screen.orientation.lock('landscape'); if (o && o.catch) o.catch(() => { }); } catch (e) { } done(); }, fail);
    } else if (!on && fsOn()) {
      try { screen.orientation && screen.orientation.unlock && screen.orientation.unlock(); } catch (e) { }
      Promise.resolve(document.exitFullscreen ? document.exitFullscreen() : document.webkitExitFullscreen && document.webkitExitFullscreen()).then(done, done);
    }
  } catch (e) { fail(); }
}
for (const ev of ['fullscreenchange', 'webkitfullscreenchange']) document.addEventListener(ev, () => { syncMenu(); resize(); });
function setTouchUI(on, save) {
  TOUCH_UI = on; document.body.classList.toggle('touch', on);
  // v9z3 (Nutzer 20.12. 03:13): auf dem Handy oben rechts Punkte, Tempo, Strassenname untereinander; oben links Funk (einklappbar) + Knoepfe
  // v9z4 (Nutzer 20.12. 03:40): Strassenname (+ Stadtteil, Pfeil-Hilfe) oben in der Mitte, rechts nur kleine Punkte + Tempo
  for (const id of ['stat', 'dash']) (on ? $('topr') : document.body).append($(id));
  // v9z10 (Nutzer 20.12. 17:54): Strasse/Hilfe/Blaulicht als Symbole rechts unter dem Tempo, Funk-Wiederholen neben dem Funkspruch
  (on ? $('topr') : $('tc')).append($('tr2'));
  // v9z9 (Nutzer 20.12. 17:22): auch am PC Strassenname (+ Stadtteil, Pfeil-Hilfe) oben in der Mitte
  $('topc').append($('street'), $('dnow'), $('hint'));
  if (on) { $('tlrow').append($('radio'), $('tF')); $('topl').append($('ta')); } else { $('c').after($('radio')); $('tc').append($('ta'), $('tF')); }
  FUNKP.pin = funkPinGet(); if (FUNKP.pin) FUNKP.col = false;
  $('radio').classList.toggle('col', FUNKP.col); $('radio').style.maxWidth = '';
  if (!on) for (const k of ['KeyA', 'KeyD', 'KeyW', 'KeyS', 'Space']) keys[k] = false;
  if (save) try { localStorage.setItem('sm_touch', on ? 1 : 0); } catch (e) { }
}
// Funkspruch ein-/ausklappbar: neuer Spruch klappt auf und nach 5 s (PC) bzw. 10 s (Handy) wieder zu.
// v9z9 (Nutzer 20.12. 17:22, PC): nach links einklappbar; per Klick aufgeklappt bleibt er dauerhaft offen (pin, je Geraeteart gespeichert), Klick klappt wieder zu
const FUNKP = { col: true, t: 0, last: '', pin: false };
const funkPinKey = () => TOUCH_UI ? 'sm_rpin_t' : 'sm_rpin';
function funkPinGet() { try { return localStorage.getItem(funkPinKey()) === '1'; } catch (e) { return false; } }
function radioCollapse(c) { FUNKP.col = c; clearTimeout(FUNKP.t); $('radio').classList.toggle('col', c); fitRadio(); placeTopc(); }
// v9z8 (Nutzer 20.12. 12:25): ausgeklappter Funk darf die Knoepfe (Blaulicht ...) nicht bis in die Lenkknoepfe schieben.
// Schrift 13 px, bei Bedarf schrittweise bis 9 px kleiner; reicht das nicht, wird der Text gekuerzt (scrollbar per Antippen aus/ein bleibt).
function fitRadio() {
  const m = $('msg'), B = document.body; $('radio').style.width = ''; m.style.fontSize = ''; m.style.display = ''; m.style.webkitLineClamp = ''; m.style.webkitBoxOrient = ''; m.style.overflow = ''; B.classList.remove('tight');
  if (!TOUCH_UI || FUNKP.col || !B.classList.contains('playing')) return;
  const ta = $('ta'), tl = $('tl'), over = () => ta.getBoundingClientRect().bottom - (tl.getBoundingClientRect().top - 6);
  if (!tl.getBoundingClientRect().height || over() <= 0) return;
  let fs = parseFloat(getComputedStyle(m).fontSize) || 13;
  while (over() > 0 && fs > 10.5) { fs -= 0.5; m.style.fontSize = fs + 'px'; }
  if (over() <= 0) return;
  B.classList.add('tight');   // Knoepfe etwas flacher
  if (over() <= 0) return;
  $('radio').style.width = 'min(46vw, 420px)';   // nur auf sehr niedrigen Fenstern: breiter (Strassenschild rueckt dann zur Seite) statt Adresse abzuschneiden
  const o = over(); if (o <= 0) return;
  const lh = fs * 1.15, n = Math.max(1, Math.floor((m.getBoundingClientRect().height - o) / lh));   // sonst ganze Zeilen kuerzen (…)
  Object.assign(m.style, { display: '-webkit-box', webkitLineClamp: String(n), webkitBoxOrient: 'vertical', overflow: 'hidden' });
}
// Strassenschild oben mittig; ist der ausgeklappte Funk breit (niedrige Bildschirme), rueckt es nach rechts statt verdeckt zu werden.
// PC (v9z9): der Funk wird hoechstens so breit, dass er das Schild nicht erreicht (mind. 280 px); nur wenn auch das nicht reicht, rueckt das Schild.
function placeTopc() {
  const c = $('topc'), rd = $('radio'), w = c.offsetWidth;
  if (!TOUCH_UI) rd.style.maxWidth = Math.max(280, Math.min(460, Math.floor(innerWidth / 2 - Math.max(w / 2, 170) - 30))) + 'px';
  if (TOUCH_UI) {   // rechte Symbolspalte unter dem Tempo; reicht der Platz bis zum Gaspedal nicht, liegen die drei Symbole nebeneinander
    const tp = $('topr'); tp.classList.remove('rrow'); const g = $('tg').getBoundingClientRect();
    if (g.height && $('tr2').getBoundingClientRect().bottom > g.top - 6) tp.classList.add('rrow');
  }
  const r = (TOUCH_UI ? $('tlrow') : rd).getBoundingClientRect(), R = $(TOUCH_UI ? 'topr' : 'stat').getBoundingClientRect().left;
  const x = Math.round(Math.min(Math.max(innerWidth / 2, r.right + (TOUCH_UI ? 8 : 14) + w / 2), Math.max(innerWidth / 2, R - 8 - w / 2)));
  c.style.left = x === Math.round(innerWidth / 2) ? '' : x + 'px';
}
function radioUI() {
  const m = $('msg');
  const upd = () => {
    const b = m.querySelector('b'), txt = m.textContent.trim();
    $('rsum').textContent = b ? (/Kollegen abholen/.test(txt) ? 'Abholen: ' : /Einsatz/.test(txt) ? 'Einsatz: ' : '') + [...m.querySelectorAll('b')].map(x => x.textContent).join(' · ') : txt.replace(/^Peter 11\/31:?\s*/, '');
    if (txt && txt !== FUNKP.last) { FUNKP.last = txt; if (document.body.classList.contains('playing')) { radioCollapse(false); if (!FUNKP.pin) FUNKP.t = setTimeout(() => radioCollapse(true), TOUCH_UI ? 10000 : 5000); } }
    else fitRadio();
  };
  new MutationObserver(upd).observe(m, { childList: true, characterData: true, subtree: true }); upd();
  $('radio').addEventListener('pointerdown', e => {   // v9z12: pointerdown statt click (geht auch mit einem zweiten Finger)
    if (e.button > 0) return; e.preventDefault();
    FUNKP.pin = FUNKP.col; radioCollapse(!FUNKP.col);   // aufklappen per Klick = dauerhaft offen, zuklappen = wieder automatisch
    try { localStorage.setItem(funkPinKey(), FUNKP.pin ? '1' : '0'); } catch (e) { }
  });
}
function touchUI() {
  radioUI();
  const hold = (el, code) => {
    const off = () => { keys[code] = false; el.classList.remove('on'); };
    el.addEventListener('pointerdown', e => { e.preventDefault(); audio(); keys[code] = true; el.classList.add('on'); try { el.setPointerCapture(e.pointerId); } catch (x) { } });
    el.addEventListener('pointerup', off); el.addEventListener('pointercancel', off); el.addEventListener('lostpointercapture', off);
    el.addEventListener('contextmenu', e => e.preventDefault());
  };
  hold($('tl'), 'KeyA'); hold($('tr'), 'KeyD'); hold($('tg'), 'KeyW'); hold($('tb'), 'KeyS');
  // v9z24 (Nutzer 22.12. 09:21): Handbremse am Handy schaltet den Driftmodus um (einmal antippen, dann Gas geben, ohne langsamer zu werden)
  $('thb').addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); audio(); toggleDrift(); });
  $('thb').addEventListener('contextmenu', e => e.preventDefault());
  // v9z12 (Nutzer 20.12.): Knoepfe auch druecken, waehrend ein anderer Finger Gas gibt oder lenkt. Mit einem zweiten Finger
  // loesen Android und iOS kein 'click' aus, deshalb schon beim Aufsetzen (pointerdown) ausloesen.
  for (const b of document.querySelectorAll('#tc [data-a]')) {
    b.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); audio(); if (b.dataset.a === 'Menu') { if (W && $('start').style.display === 'none') openMenu(!menuOpen); } else onKey({ code: b.dataset.a, preventDefault() { } }); });
    b.addEventListener('click', e => e.preventDefault());
    b.addEventListener('contextmenu', e => e.preventDefault());
  }
  // kein Seitenzoom/Scrollen durch Gesten auf der Spielflaeche
  canvas.style.touchAction = 'none';
  document.addEventListener('gesturestart', e => e.preventDefault());
}
{
  let on = IS_TOUCH; try { const t = localStorage.getItem('sm_touch'); if (t !== null) on = t === '1'; } catch (e) { }
  touchUI(); setTouchUI(on); applyGfx(GFX.lite);
}

// ------------------------------------------------------------ Start
let last = 0, signT = 0, tileT = 0, shopT = 0, hnrT = 0, NOW = 0;
window.__pick = (px, py) => { const rc = new THREE.Raycaster(); rc.setFromCamera(new THREE.Vector2(px * 2 - 1, -(py * 2 - 1)), camera); return rc.intersectObjects(scene.children, true).slice(0, 4).map(i => [+i.distance.toFixed(1), i.object.type, i.object.parent && i.object.parent.type, i.point.toArray().map(v => +v.toFixed(2)), i.object.material && i.object.material.color ? i.object.material.color.getHexString() : '', i.object.geometry && i.object.geometry.type, i.face && i.object.geometry.attributes.color ? [i.face.a, i.face.b, i.face.c].map(k => [0, 1, 2].map(c => +i.object.geometry.attributes.color.array[k * 3 + c].toFixed(3))) : null, i.face && [i.face.a, i.face.b, i.face.c].map(k => [0, 1, 2].map(c => +i.object.geometry.attributes.position.array[k * 3 + c].toFixed(2)))]); };   // Testhilfe
window.__game = { st, scene, camera, surfAt, LEVG, edgeGrid, physics, setCam: m => { camMode = m; }, tiles, TRAFFIC, PEDS, BIKES, get W() { return W; }, get mission() { return mission; }, newMission, setHint: m => { hintMode = m; updateHint(true); }, snap: () => updateCam(0, true), ACT, get crew() { return crew; }, setCrew: v => { crew = v === true ? CREW_FULL : v === false ? 0 : v; updateCrew(); }, startScene, prepScene, updateActors, checkMission, CALLS, spawnPickup, toWache, sim: n => { for (let i = 0; i < n; i++) { updateTraffic(0.05, st.x, st.z); updatePeds(0.05, st.x, st.z, i * 50); updateBikes(0.05, st.x, st.z); } }, get WACHE() { return WACHE; }, WACHEN, chooseWache, HORN, restartShift, get score() { return score; }, setSiren, nextSiren, duck, keys, updateEngine, speakable, VOICE, ENG, YLD, mustYield, engineVolume, buildEngine, setEngine, hornVolume, get hornVol() { return hornVol; }, get sirenBusGain() { return sirenDuckNode && sirenDuckNode.gain.value; }, get sirenNode() { return sirenNode; }, get sirenVar() { return sirenVar; }, RULES, ruleAt, checkRules, sigPhase, SIGL, SIG, checkRedLight, HNR, GUIDE, updateGuide, RIB, buildRibbon, get hintMode() { return hintMode; }, updateHouseNumbers, ROUTE, planRoute, nearestEdge, showReview, trackEdge, DIST, distAt, distPhrase, notice, get bollardsOff() { return BOLLARDS_OFF; }, get gatesOff() { return GATES_OFF; }, LGATE, updateLiftGates, pickTarget, pickLZA, SIG_OFF, openDistMenu, distChanged, distFiltered, teleport, MAPV, openMap, mapDraw, DENS, updateDensity, openMenu, hwyLine, hwyArea, placeAt, HWY, get camRev() { return camRev; }, CAMO, get revHold() { return revHold; }, car, GFX, get touchUI() { return TOUCH_UI; }, RES, resTick, setRes, EGGS, EGG, eggTest, sayEgg, eggVoice, makeFigure, EGG_REC, eggRec, TALK, eggDue, renderer, updateCam, SKID, npcContacts, bump, CRASH, loadCrash, audio };  // Test-Hook (Teleport/Kamera)
function loop(t) {
  const rawDt = (t - last) / 1000;
  const dt = Math.min(0.05, (t - last) / 1000 || 0); last = t; NOW = t;
  const paused = mapOpen || distMenuOpen || menuOpen || REVP.open;
  if (!paused) physics(dt); else squeal(0);
  updateCarLights();
  if (TOUCH_UI) { $('tH').classList.toggle('on', !!siren); $('tT').classList.toggle('on', hintMode > 0); }
  if (t - (loop.tc || 0) > 250) { loop.tc = t; placeTopc(); }
  if (ROUTE.revT > 0 && (ROUTE.revT -= dt) <= 0) $('rev').style.display = 'none';
  updateCam(dt);
  if ((tileT -= dt) < 0) { tileT = 0.5; updateTiles(st.x, st.z); updateDensity(st.x, st.z); }
  if ((signT -= dt) < 0) { signT = 0.3; const s = nearestStreet(st.x, st.z, 12); let lbl = '', hw = null;
    if (showStreet) { hw = hwyArea(st.x, st.z); if (!hw && (!s || /^A \d/.test(W.streets[s[0]].n))) hw = hwyLine(st.x, st.z); }   // v9w6
    const pl = showStreet && !hw ? placeAt(st.x, st.z) : null;   // v9z22: Platz/Park
    if (hw) lbl = hw; else if (showStreet && s) { const n = W.streets[s[0]].n, a = nearestAddr(n, st.x, st.z); lbl = a ? `${n} ${a[1]}` : n;
      if (pl && !n.includes(pl) && !pl.includes(n)) lbl += (TOUCH_UI ? '\n' : ' · ') + pl; }
    else if (pl) lbl = pl;
    $('street').textContent = TOUCH_UI ? lbl.replace(' · km ', '\nkm ') : lbl; $('street').classList.toggle('hwy', !!hw);   // v9z22 (Nutzer 07:09): Handy km in 2. Zeile checkMission();
    const di = DIST.l.length ? distAt(st.x, st.z) : -1; if (di !== DIST.cur) { DIST.cur = di; $('dnow').textContent = di >= 0 ? DIST.l[di].n : ''; } $('dnow').style.visibility = showStreet ? 'visible' : 'hidden'; }
  updateSignals(t);
  updateYield(dt); updateEngine(dt); if (!paused && $('start').style.display === 'none') { checkRules(dt); }
  if (!paused) { updateTraffic(dt, st.x, st.z); updatePeds(dt, st.x, st.z, t); updateBikes(dt, st.x, st.z); updateActors(dt, t); updateLiftGates(dt); }
  if ((shopT -= dt) < 0) { shopT = 0.4; updateShopSigns(st.x, st.z); }
  if ((hnrT -= dt) < 0) { hnrT = 0.5; updateHouseNumbers(st.x, st.z); }
  if (mission) updateHint();
  if (sky) sky.position.copy(camera.position);
  if (sun.castShadow) { const sx = Math.round(st.x / 4) * 4, sz = Math.round(st.z / 4) * 4; sun.position.set(sx - 300, 600, sz + 200); sun.target.position.set(sx, 0, sz); sun.target.updateMatrixWorld(); }
  const ud = car.userData, ph = t % 600, on = siren && (ph < 70 || (ph > 140 && ph < 210)), on2 = siren && ph > 300 && (ph < 370 || (ph > 440 && ph < 510));
  ud.lA.material.emissive.set(on ? '#3d6bff' : '#000'); ud.lB.material.emissive.set(on2 ? '#3d6bff' : '#000');
  ud.rA.material.emissive.set(on2 ? '#3d6bff' : '#000'); ud.rB.material.emissive.set(on ? '#3d6bff' : '#000');
  if (sirenNode) sirenNode.lp.frequency.value = camMode === 1 ? 2600 : 6500;   // im Wagen gedaempft
  if (tileErr && !loop.warned) { loop.warned = true; toast('Kartenteile konnten nicht geladen werden'); }
  const kmh = Math.round(Math.abs(st.v) * 3.6); $('spd').firstChild.textContent = kmh + ' ';
  { // v9l: belegtes Tempolimit der aktuellen Strasse (OSM maxspeed / Tempo-30-Zone); Tacho rot, wenn deutlich zu schnell (ohne Martinshorn)
    const lim = ROUTE.cur && W.nets ? W.nets[ROUTE.cur.i] : 0, el = $('lim');
    if (lim !== ROUTE.lim) { ROUTE.lim = lim; el.textContent = lim || ''; el.style.display = lim ? 'flex' : 'none'; }
    $('spd').classList.toggle('over', !!lim && !siren && kmh > lim + 5);
  }
  // v9z2: bei offener Karte/Menue steht das Spiel; das letzte Bild bleibt stehen (schont Handy-Akku, Karte reagiert flotter)
  if (!paused || !loop.frozen) renderer.render(scene, camera);
  if (!paused && !loop.frozen && GFX.lite && RES.mode === 'auto' && document.body.classList.contains('playing') && !document.hidden) resTick(rawDt, t);
  loop.frozen = paused;
  requestAnimationFrame(loop);
}

(async () => {
  try {
    W = await fetchJSON(DATA + 'world.json', 'Straßen', 0.15, 0);
    COLL = await fetchJSON(DATA + 'coll.json', 'Gebäudegrundrisse', 0.85, 0.15);
  } catch (e) { $('plog').textContent = 'Laden fehlgeschlagen: ' + e.message; return; }
  $('plog').textContent = 'Baue Stadt auf …';
  // v9s (Nutzer): Poller ohne Kollision. Manche stehen in Wirklichkeit nicht (mehr) da, und im Einsatz darf die Polizei sie
  // herausnehmen. Sperrlinien (2-Punkt-Eintraege in coll.json), auf denen ein Poller steht, entfallen; Schranken und Tore bleiben.
  { const pg = new Map(), PC = 4; for (const p of W.props || []) if (p[0] === 'B') { const k = Math.floor(p[1] / PC) * 100000 + Math.floor(p[2] / PC); let l = pg.get(k); if (!l) pg.set(k, l = []); l.push(p); }
    let nb = 0;
    for (const k in COLL) COLL[k] = COLL[k].filter(e => {
      if (e.length !== 4) return true;
      for (let t = 0; t <= 1; t += 0.5) { const x = e[0] + (e[2] - e[0]) * t, z = e[1] + (e[3] - e[1]) * t, cx = Math.floor(x / PC), cz = Math.floor(z / PC);
        for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) for (const q of pg.get((cx + a) * 100000 + cz + b) || []) if (pdist(q[1], q[2], e[0], e[1], e[2], e[3]) < 0.15) { nb++; return false; } }
      return true;
    });
    BOLLARDS_OFF = nb; }
  // v9s (Nutzer): Tore auf dem Gelaende der Polizei (OSM amenity=police, ms/police.json), z. B. die Einfahrt am Friesenring 43,
  // ohne Kollision; der Routenvorschlag darf dort durchfahren.
  try {
    const POL = await (await fetch(DATA + 'police.json')).json();
    const onPol = (x, z) => POL.some(([, , r]) => { let ins = false, dm = 1e9;
      for (let i = 0, j = r.length - 1; i < r.length; j = i++) { const [xi, zi] = r[i], [xj, zj] = r[j]; if ((zi > z) !== (zj > z) && x < (xj - xi) * (z - zi) / (zj - zi) + xi) ins = !ins; dm = Math.min(dm, pdist(x, z, xi, zi, xj, zj)); }
      return ins || dm < 3; });
    const pb = (W.bars || []).filter(b => onPol(b[0], b[1]));
    if (pb.length) {
      W.bars = W.bars.filter(b => !pb.includes(b));
      for (const k in COLL) COLL[k] = COLL[k].filter(e => e.length !== 4 || !pb.some(b => Math.hypot((e[0] + e[2]) / 2 - b[0], (e[1] + e[3]) / 2 - b[1]) < 0.5 && (GATES_OFF++, true)));
    }
  } catch (e) { }
  for (const k in COLL) addEdges(COLL[k]); COLL = null;
  try { const r = await fetch(DATA + 'lev.json'); if (r.ok) initLev(await r.json()); } catch (e) { console.warn('lev.json', e); }   // v9t
  try { initDist(await (await fetch(DATA + 'dist.json')).json()); } catch (e) { $('dsel').style.display = 'none'; }
  try { const r = await fetch(DATA + 'hwy.json'); if (r.ok) { const d_ = await r.json(); initHwy(d_); initPlaces(d_); } } catch (e) { console.warn('hwy.json', e); }   // v9w6
  initRules(); initRoutes(); initSigLines();
  TREE_TILES = new Set(W.treeTiles || []); buildStreetIndex(); buildAddrIndex(); initWache(); buildTrees(); buildProps(); initLiftGates(); initTraffic(); initPeds(); initBikes(); initDensity(); updateDensity(st.x, st.z);
  const [b0, b1, b2, b3] = W.bounds;
  // v9t: Bodenebene mit Loch, wo die Einschnitt-Maske (mat 8) den Stencil gesetzt hat
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(b2 - b0 + 4000, b3 - b1 + 4000, 120, 120), new THREE.MeshLambertMaterial({ color: '#9a978e',
    stencilWrite: true, stencilWriteMask: 0, stencilRef: 1, stencilFunc: THREE.NotEqualStencilFunc }));
  ground.rotation.x = -Math.PI / 2; ground.position.set((b0 + b2) / 2, -0.02, (b1 + b3) / 2); scene.add(ground);
  // Start: Dienstbeginn an der Wache Friesenring (Polizeipraesidium), Kollegen schon im Wagen
  if (WACHE) placeAtWache();
  else { const pm = W.streets.findIndex(s => s.n === 'Prinzipalmarkt'); if (pm >= 0) { const l = W.streets[pm].l[0]; st.x = l[1]; st.z = l[2]; st.h = Math.atan2(-(l[3] - l[1]), -(l[4] - l[2])); } else resetToRoad(); }
  updateTiles(st.x, st.z); updateCam(0, true);
  $('plog').textContent = `${W.streets.filter(s => !s.x).length} Straßen geladen. Bereit.`;
  $('go').disabled = false;
  $('revok').addEventListener('click', e => { e.preventDefault(); closeReview(); });
  $('menubtn').addEventListener('click', e => { e.currentTarget.blur(); if (W && $('start').style.display === 'none') openMenu(!menuOpen); });
  $('dsel').onclick = () => openDistMenu(true);
  $('swache').onchange = e => setWacheSel(e.target.value);
  $('dok').onclick = () => openDistMenu(false);
  $('go').onclick = () => { if (TOUCH_UI && fsOK()) { let w = '1'; try { w = localStorage.getItem('sm_fs') ?? '1'; } catch (e) { } if (w !== '0') setFullscreen(true, false); }
    $('start').style.display = 'none'; document.body.classList.add('playing'); if (TOUCH_UI) try { const u = new SpeechSynthesisUtterance(' '); u.volume = 0; speechSynthesis.speak(u); } catch (e) { } audio(); loadHorn(); startEngine(); updateCrew(); if (WACHE) { const w0 = WACHE; chooseWache(); if (WACHE !== w0) { placeAtWache(); updateTiles(st.x, st.z); updateCam(0, true); } toast(`Dienstbeginn an der ${WACHE.label}`); } schedule(1800); };
  requestAnimationFrame(loop);
})();
}
