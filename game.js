import { SPRUECHE } from './ideen.js';   // eigene Ideen (Nutzer 30.12.)
import * as THREE from 'three';
import { KLANG, buildEngine, setEngine, motorLauf } from './motor.js';   // Motorgeräusche (Nutzer 29.12.)
import { MP } from './mp.js';               // Mehrspielermodus (Nutzer 24.12.)
import { SP } from './schiess.js';
import { TASER, taserHolster } from './taser.js';
import { westenmass } from './uniformen.js';
import { sterneSetzen } from './uniformen.js';
import { MUSEUM } from './museum.js';        // LWL-Museum an der Rothenburg (Nutzer 29.12.)
import { FASSADEN, wandfarben, wandBild, ladenBild, bueroBild } from './fassaden.js';   // Häuser nach Referenzfotos (Nutzer 29.12.)
import { LEISTUNG } from './leistung.js';   // nur Sichtbares zeichnen, Kacheln im Hintergrund entpacken (Nutzer 30.12.)
import { PARKDECK } from './parkdeck.js';      // Parkhaus am Stadtgraben mit befahrbarem Dach
import { GELAENDER } from './gelaender.js';   // Geländer, Kappen, Breite und Stützen aller Brücken (Nutzer 30.12.)
import { AUTOBAHN } from './autobahn.js';   // Schilderbrücken, Beton- und Lärmschutzwände (Nutzer 30.12.)
import { BRUECKEN } from './bruecken.js';   // Bögen, Fachwerke, Kreiselinseln nach Referenzfotos (Nutzer 29.12.)
import { THEATER } from './theater.js';   // Theater, TK Maxx, Wand Voßgasse nach Fotos (Nutzer 30.12.)
import { GERICHTE } from './gerichte.js';   // Amtsgericht, Landgericht, Staatsanwaltschaft nach Fotos (Nutzer 30.12.)
import { FEUERWACHE } from './feuerwache.js';   // Feuerwache 1 am York-Ring nach Fotos (Nutzer 30.12.)
import { NEUBAUTEN } from './neubauten.js';   // DZ HYP, Sparkasse, LVM und Am Stadtgraben 51 nach Fotos (Nutzer 30.12.)
import { OPEL } from './opel.js';   // Opel-Autohaus in Hiltrup nach Foto (Nutzer 31.12.)
import { RAUM } from './strassenraum.js';   // Laternen, Ampelausleger, Leitpfosten nach Straßenfotos (Nutzer 30.12.)
import { LUECKEN } from './luecken.js';        // Gebäude, die im amtlichen Modell fehlen
import { TANK } from './tankstellen.js';         // Tankstellen je Marke nach Vorlagen (Nutzer 30.12.)
import { LOKALE } from './lokale.js';           // Lokale und Läden nach der Bildmappe (Nutzer 30.12.)
import { HALT } from './haltestellen.js';        // Wartehallen statt grauer Boxen (Nutzer 29.12.)
import { RASEN } from './rasen.js';             // Rasen mit eigener Textur, ohne Flimmern (Nutzer 29.12.)
import { COCKPIT } from './cockpit.js';      // Fahrersicht mit Innenraum (Nutzer 29.12.)
import { KRONE } from './kronen.js';            // Büsche und Baumkronen mit mehr Detail in der Nähe (Nutzer 29.12.)
import { GROSS } from './schwerverkehr.js';     // Buslinien und Lkw (Nutzer 30.12.)
import { ANSAGE } from './ansage.js';     // Straßennamen beim Einbiegen vorlesen (Nutzer 30.12.)
import { REGLER, MITTE, teilweise } from './regler.js';     // Reiter im Menü, Regler für das Leben in der Stadt (Nutzer 30.12.)
import { TIPP } from './tipp.js';            // Tipp der Leitstelle (Nutzer 29.12.)
import { FIGUR, kopf as figKopf, muetzeHoch, koerper, mitStufe } from './figur.js';   // eigene Spielfigur (Nutzer 29.12.)
import { MENGE, VORRAT, figAus, aussehen } from './menschen.js';   // alle anderen Leute aus denselben Bauteilen (Nutzer 29.12.)
import { XP } from './xp.js';                // XP und Sterne (Nutzer 28.12.)
import { schulterklappen } from './uniformen.js';
import { ERFOLGE } from './erfolge.js'; // Errungenschaften (Nutzer 28.12.)
import { AUSRUESTER, SCHNITTE, rumpf as uniRumpf, arm as uniArm, muetze as uniMuetze, abzeichen as uniAbz, bein as uniBein, helm as uniHelm } from './uniformen.js'; // freischaltbare Uniformen (Nutzer 28.12.)
import { WAGEN, HAENDLER } from './fahrzeuge.js'; // weitere Streifenwagen und Autohändler (Nutzer 27.12.)
import { KLEIDER, trachtCode, trachtAus } from './uniformen.js';   // Kleidung der Mitspieler auf dem Motorrad (Nutzer 28.12.)
import { neigung, ZAHLWORT } from './fahrzeuge.js';   // Schräglage des Motorrads (Nutzer 28.12.)
import { WR } from './wachraum.js';         // Wachraum mit den besonderen Kollegen (Nutzer 27.12.)
import { GRUPPE, LEUTE } from './kollegen.js'; // Dienstgruppen der Special Kollegen (Nutzer 29.12.)
import { SZ } from './szenen.js';           // Zufallsszenen am Straßenrand (Nutzer 29.12.)
import { SELTEN, LISTE as SELTENE, TRANSPORT2 } from './einsaetze.js'; // seltene Einsätze und Entfernung „Zufall“ (Nutzer 29.12.)
import { PICASSO } from './picasso.js';   // Mosaik im Pflaster (Nutzer 29.12.)
import { SCHILDER } from './schilder.js';   // Schilder bündig an der Wand (Nutzer 29.12.)
import { FRIESENRING } from './friesenring.js';   // Polizeipräsidium nach Fotos (Nutzer 29.12.)
import { bauModelle, variante } from './npcautos.js';   // NPC-Autos nach echten Modellen (Nutzer 29.12.)
import { LERNPC } from './lernpc.js'; // Straßennamen lernen am PC im Wachraum (Nutzer 29.12.)
import { FAHND } from './fahndung.js';   // Fahndungen und Kontrollen (Nutzer 29.12.)
import { EREIG } from './ereignisse.js';   // Ereignisse auf Streife in der Pause (Nutzer 29.12.)
import { TUT } from './tutorial.js';   // Tutorial mit dem ersten Stern (Nutzer 30.12.)
import { DEBUG } from './debug.js';         // Debug-Modus hinter Passwort (Nutzer 27.12.)
import { START } from './startbild.js';     // 3D-Startbildschirm am Prinzipalmarkt (Nutzer 24.12.)

{
const $ = id => document.getElementById(id);
const DIFF = [[250, 1100], [800, 2500], [1800, 5500], [250, 5500]];   // 3 = Zufall: SELTEN.zufall() sucht das Ziel aus, die Spanne gilt nur als Rückfall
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
  return new Response(new Blob(parts)).json();
}

// ------------------------------------------------------------ Renderer
const canvas = $('c');
let renderer;
try { renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance', stencil: true }); }   // v9t: Stencil fuer Einschnitte
catch (e) { $('plog').textContent = 'Dein Browser stellt kein WebGL bereit. Bitte Hardwarebeschleunigung aktivieren.'; throw e; }
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.15;
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const scene = new THREE.Scene(); LEISTUNG.init(scene);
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
GFX.stufe = GFX.lite;   // gewählte Stufe, gilt wieder, wenn „Einfache Grafik“ aus ist
try { if (localStorage.getItem('sm_einfach') === '1') KRONE.einfach = GFX.lite = true; } catch (e) { }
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
MATS[1] = maskMat(wandBild(maskTex)); MATS[5] = maskMat(ladenBild(maskTex)); MATS[6] = maskMat(wandBild(maskTex, true)); MATS[12] = maskMat(bueroBild(maskTex));   // weiße Fensterrahmen in eigener Farbe (Referenzfotos)
// v9z28 (Nutzer 22.12. 19:30 Berlin, Unterfuehrung Wolbecker Str.: Brueckenunterseite fast schwarz): Untersichten von Bruecken und Tunneldecken
// bekommen nur das Bodenlicht -> eigenes Material mit etwas Eigenhelligkeit (mat 16)
MATS.push(new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true, side: THREE.DoubleSide, emissive: '#858279' }));   // mat 16
// v9z34 (Nutzer 24.12. 04:41-04:46 Berlin, Fotos der Polizeiwachen): eigene Fassaden der Wachen, Zuordnung in build.py wache_style
const FR_ = [236, 237, 234];   // weisse Fensterrahmen
// mat 17: Rasterfassade (Praesidium Friesenring, Hochhaus und Fluegel): weisse Pfosten/Riegel, Bruestung in Wandfarbe (dunkelblau), Glas. Kachel 3 m x Geschoss
const rasterTex = maskTex(128, 128, P => {
  P.W(0, 0, 128, 128, 250);
  P.O(6, 50, 122, 122, 58, 70, 86); P.O(6, 96, 122, 122, 82, 96, 114);
  P.O(0, 0, 128, 5, ...FR_); P.O(0, 46, 128, 50, ...FR_); P.O(0, 122, 128, 128, ...FR_);
  P.O(0, 0, 6, 128, ...FR_); P.O(122, 0, 128, 128, ...FR_); P.O(62, 50, 66, 122, ...FR_);
});
// mat 18: Pfeiler in Wandfarbe (Klinker/Sandstein) im Wechsel mit weissen Feldern, Fenster mit Jalousie (Wache Hammer Strasse). Kachel 4,5 m x Geschoss
const pierTex = maskTex(128, 128, P => {
  for (let y = 0; y < 128; y += 4) { P.W(0, y, 30, y + 3, 238 + P.rnd() * 17 | 0); P.W(0, y + 3, 30, y + 4, 196); }
  P.O(30, 0, 128, 128, 238, 238, 234);
  P.O(36, 46, 122, 120, 64, 74, 88);
  for (let y = 86; y < 120; y += 3) P.O(36, y, 122, y + 2, 200, 202, 200);
  P.O(78, 46, 80, 120, 212, 212, 208); P.O(30, 42, 128, 46, 212, 212, 208); P.O(30, 0, 128, 3, 212, 212, 208);
});
// mat 19: Klinker mit weiss gerahmten Fensterpaaren (Wache Moltkestrasse). Kachel 4 m x Geschoss
const brickPairTex = maskTex(128, 128, P => {
  for (let y = 0; y < 128; y += 4) { const o = (y / 4) % 2 ? 8 : 0; for (let x = -o; x < 128; x += 16) { P.W(Math.max(0, x), y, Math.min(128, x + 15), y + 3, 236 + P.rnd() * 19 | 0); P.W(Math.max(0, x + 15), y, Math.min(128, x + 16), y + 3, 200); } P.W(0, y + 3, 128, y + 4, 200); }
  const win = (x0, x1) => { P.O(x0, 40, x1, 112, ...FR_); P.O(x0 + 3, 43, x1 - 3, 109, 62, 72, 84); P.O(x0 + 3, 92, x1 - 3, 95, ...FR_); P.O((x0 + x1 >> 1) - 1, 43, (x0 + x1 >> 1) + 1, 92, ...FR_); };
  win(12, 62); win(66, 116);
  P.O(10, 37, 118, 40, 196, 194, 188);
});
// mat 20: Klinker mit weissen Lochfenstern, dazu karminrote Erker-/Fensterbaender (Praesidium Friesenring, Altbauteil). Kachel 9 m x Geschoss
const brickBayTex = maskTex(256, 128, P => {
  for (let y = 0; y < 128; y += 4) { const o = (y / 4) % 2 ? 8 : 0; for (let x = -o; x < 170; x += 16) { P.W(Math.max(0, x), y, Math.min(170, x + 15), y + 3, 236 + P.rnd() * 19 | 0); P.W(Math.max(0, x + 15), y, Math.min(170, x + 16), y + 3, 200); } P.W(0, y + 3, 170, y + 4, 200); }
  P.O(56, 42, 116, 112, ...FR_); P.O(59, 45, 113, 109, 62, 72, 84); P.O(85, 45, 87, 109, ...FR_); P.O(54, 39, 118, 42, 196, 194, 188);
  P.O(170, 0, 256, 128, 158, 26, 40);
  P.O(176, 40, 250, 122, 58, 66, 80); P.O(212, 40, 214, 122, 158, 26, 40); P.O(176, 96, 250, 98, 158, 26, 40);
});
for (const t of [rasterTex, pierTex, brickPairTex, brickBayTex]) MATS.push(maskMat(t));   // mat 17 .. 20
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
  const an = await fetch(`${DATA}tiles/${key}.txt`); if (!an.ok) throw new Error(an.status); const roh = await an.arrayBuffer();
  const [cx, cz] = tileCenter(i, j); const grp = new THREE.Group();
  for (const { pos, col, uv, idx, mat, lc: fertig, my: hoch, tauben } of await LEISTUNG.hinten.tu('kachel', { roh, cx, cz }) || await decodeTile(new TextDecoder().decode(roh), cx, cz)) {
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    let lc = fertig || wandfarben(mat, col); if (!lc) { lc = new Float32Array(col.length); for (let k = 0; k < col.length; k++) lc[k] = S2L[col[k]]; }
    geo.setAttribute('color', new THREE.BufferAttribute(lc, 3));
    if (uv) geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
    geo.setIndex(new THREE.BufferAttribute(idx, 1)); geo.computeBoundingSphere();
    const mesh = new THREE.Mesh(geo, MATS[mat] || tileMat); mesh.matrixAutoUpdate = false; grp.add(mesh);
    if (mat === 2) addTilePigeons(key, pos, idx, cx, cz, 0, null, tauben); else if (mat === 0 && grp.children.length === 1) addTilePigeons(key, pos, idx, cx, cz, 2, col, tauben);   // Plaetze fuer Tauben: Kopfsteinpflaster, Gruen (erstes Netz = Boden)
    if (mat === 8) { mesh.renderOrder = -1; mesh.castShadow = mesh.receiveShadow = false; continue; }
    let my = hoch || 0; if (hoch === undefined) for (let k = 1; k < pos.length; k += 3) if (pos[k] > my) my = pos[k];
    mesh.receiveShadow = true; mesh.castShadow = my > 0.6;   // Gebaeude, Gelaender, Hecken werfen Schatten, Boden nicht
  }
  const luft = () => new Promise(r => setTimeout(r));
  await luft(); FRIESENRING.bau(grp, key, MATS[20]);
  PICASSO.bau(grp, key);
  await luft(); MUSEUM.bau(grp, key);
  LUECKEN.bau(grp, key, MATS);
  await luft(); PARKDECK.bau(grp, key, MATS);
  await FASSADEN.bau(grp, key);
  await luft(); BRUECKEN.bau(grp, key, MATS);
  THEATER.bau(grp, key);
  GERICHTE.bau(grp, key);
  FEUERWACHE.bau(grp, key);
  NEUBAUTEN.bau(grp, key);
  OPEL.bau(grp, key);
  await luft(); HALT.bau(grp, key);
  await new Promise(r => setTimeout(r));   // eigener Rechenschritt
  GELAENDER.sparsam = GFX.lite; GELAENDER.bau(grp, key, (x, z) => LEVG.size ? surfAt(x, z, -1e3) : 0);
  AUTOBAHN.bau(grp, key, (x, z) => LEVG.size ? surfAt(x, z, -1e3) : 0);
  await luft(); TANK.bau(grp, key);
  await luft(); LOKALE.bau(grp, key, GFX.lite);
  await new Promise(r => setTimeout(r));   // eigener Rechenschritt, sonst ruckelt es am Handy beim Nachladen
  RASEN.bau(grp, key, MATS, renderer.capabilities.getMaxAnisotropy());   // zuletzt: die anderen bau() lesen die alten Netze
  await luft(); KRONE.bau(grp, MATS); await luft();   // Hecken und Gebüsch mit Laub
  if (TREE_TILES.has(key)) {
    try { const d = await treeData(key); if (!d) throw new Error('fehlt'); addTileTrees(grp, LUECKEN.baeume(key, Array.isArray(d) ? d : d.t)); if (d.w) addTileWalk(key, key === 't_10_13' ? MUSEUM.wege(d.w) : d.w); if (d.b) addTileBike(key, d.b); }
    catch (e) { console.warn('Baeume', key, e); }
  }
  await LEISTUNG.teilen(grp);   // zuletzt: große Netze in Stücke, die einzeln aus dem Bild fallen
  return grp;
}
window.__decodeTile = decodeTile;
// Baeume aus Baumkronen der Landbedeckung NRW: je Kachel [x, z, Kronenradius, Typ(0 Laub, 1 Nadel)]
const TREE = {
  trunk: new THREE.CylinderGeometry(0.16, 0.24, 1, 5).translate(0, 0.5, 0),
  leaf: KRONE.laub, needle: KRONE.nadel,   // ferne Form; in der Nähe zeichnet KRONE.schritt() die feine
  mTrunk: new THREE.MeshLambertMaterial({ color: '#5a4332' }),
  mLeaf: KRONE.mLaub, mNeedle: KRONE.mNadel,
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
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), qk = new THREE.Quaternion(), s = new THREE.Vector3(), v = new THREE.Vector3(), c = new THREE.Color();
  let nb = 0; for (let i = 0; i < n; i++) if (a[i * 5 + 4] === 2) nb++;
  let il = nb, ib = 0, inn = 0;   // Büsche zuerst, danach die Kronen: siehe kronen()
  for (let i = 0; i < n; i++) {
    const x = a[i * 5], z = a[i * 5 + 1], r = a[i * 5 + 2], H = Math.max(3, a[i * 5 + 3]), t = a[i * 5 + 4];   // Hoehe aus nDOM
    const j = ((Math.abs(x * 7.13 + z * 3.71) * 1000) | 0) % 100 / 100;   // feste Zufallsstreuung je Baum
    const kd = KRONE.dreh(x, z) / 2; qk.set(0, Math.sin(kd), 0, Math.cos(kd));
    if (t === 2) {   // Busch: Krone vom Boden an, kein Stamm
      const bh = Math.max(1.2, Math.min(H, 4.5)), br = Math.max(1.0, Math.min(r, 3.5));
      m.compose(v.set(x, 0, z), q, s.set(0.01, 0.01, 0.01)); trunk.setMatrixAt(i, m);
      m.compose(v.set(x, bh * 0.5, z), qk, s.set(br, bh * 0.55, br)); leaf.setMatrixAt(ib, m);
      leaf.setColorAt(ib++, c.setHSL(0.25 + j * 0.05, 0.38 + j * 0.12, 0.19 + j * 0.06)); continue;
    }
    const th = t === 1 ? H * 0.2 : t === 3 ? Math.max(4.5, H - r * 1.9) : Math.max(1.8, H - r * 1.9);   // Lichtraumprofil ueber der Fahrbahn 4,5 m
    const Hh = t === 3 ? Math.max(H, th + 2.5) : H;
    m.compose(v.set(x, 0, z), q, s.set(1 + r * 0.06, th + r * 0.5, 1 + r * 0.06)); trunk.setMatrixAt(i, m);
    if (t === 1) { m.compose(v.set(x, th, z), qk, s.set(r, H - th, r)); needle.setMatrixAt(inn++, m); }
    else {
      const cr = Math.max(r * 0.9, (Hh - th) / 2); m.compose(v.set(x, th + cr, z), qk, s.set(r, cr, r)); leaf.setMatrixAt(il, m);
      leaf.setColorAt(il++, c.setHSL(0.26 + j * 0.06, 0.36 + j * 0.14, 0.2 + j * 0.07));
    }
  }
  for (const im of [trunk, leaf, needle]) { im.userData.shared = true; im.computeBoundingSphere(); grp.add(im); }
  leaf.userData.krone = [nb, nl]; needle.userData.krone = [0, nn]; LEISTUNG.baeume(grp, trunk, leaf, needle, nb); if (KRONEN.aus) for (const im of [leaf, needle]) im.count = im.userData.krone[0];
  KRONE.neu();
}
// Ansicht von oben (Nutzer 29.12.): Baumkronen aus, damit sie die Straße nicht verdecken; Stämme und Büsche bleiben
const KRONEN = { aus: false, alt: [] };
function kronen(aus) {
  if (KRONEN.aus === aus) return; KRONEN.aus = aus;
  for (const t of tiles.values()) if (t.obj) for (const m of t.obj.children) if (m.userData.krone) m.count = m.userData.krone[aus ? 0 : 1];
  for (const m of KRONEN.alt) m.visible = !aus;
  KRONE.neu(); LEISTUNG.neu();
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
  const U = [], EK = new Map(), ek = (x, z) => Math.round(x * 2) * 1e6 + Math.round(z * 2);
  const gleich = (a, b) => { if (a.length !== b.length) return false; for (let i = 0; i < a.length; i++) if (a[i] !== b[i] && String(a[i]) !== String(b[i])) return false; return true; }, da = new Map();
  for (const k in L.s || {}) for (const a of L.s[k]) { const key = a[0] * 8192 + a[1] + a[3] / 64 + a[4] / 4096, l = da.get(key); if (l) { if (l.some(b => gleich(a, b))) continue; l.push(a); } else da.set(key, [a]); U.push(a); }
  for (const a of U) for (const [x, z, h] of [[a[0], a[1], a[2]], [a[3], a[4], a[5]]]) { const k = ek(x, z); let l = EK.get(k); if (!l) EK.set(k, l = []); l.push([a, h]); }
  const joint = (a, x, z, h) => (EK.get(ek(x, z)) || []).some(([b, g]) => b !== a && Math.abs(g - h) < 0.3 && (!a[10] || b[10]));
  for (const a of U) {
    // v9x2: a[11], a[12] = Boeschung rechts (sonst wie links), a[13], a[14] = keine Kappe an 1 / an 2 (gekappte Boeschung)
    const [x1, z1, h1, x2, z2, h2, eL, eR, s1, s2, dk] = a, dx = x2 - x1, dz = z2 - z1, L2 = dx * dx + dz * dz;
    if (L2 < 1e-4) continue;
    const r1 = a.length > 12 ? a[11] : s1, r2 = a.length > 12 ? a[12] : s2;
    const o = { dv: a[15] || null, x1, z1, h1, h2, dx, dz, L2, L: Math.sqrt(L2), eL, eR, s1, s2, r1, r2, dk, j1: !a[13] && joint(a, x1, z1, h1), j2: !a[14] && joint(a, x2, z2, h2) },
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
  let sh = 0, sg = 0, num = 0, den = 0, dk = -1e9, di = -1e9, dn = -1e9, du = 1e9, td = 0, tn = 1e9, t0 = 1e9, t1 = -1e9;
  for (const o of l) {
    const t = ((x - o.x1) * o.dx + (z - o.z1) * o.dz) / o.L2, al = t * o.L;
    const ue = o.dk ? 1.5 : 0.5, cap = al < -ue ? o.j1 : al > o.L + ue ? o.j2 : null; if (cap === false || cap === undefined) continue;   // v9w5: Kappe an Stossstellen
    const tc = t < 0 ? 0 : t > 1 ? 1 : t, lat = (o.dz * (x - o.x1) - o.dx * (z - o.z1)) / o.L; let hh = o.h1 + tc * (o.h2 - o.h1);
    const e = lat > 0 ? o.eL : o.eR, a = cap ? Math.hypot(al < 0 ? al : al - o.L, lat) : Math.abs(lat);
    if (o.dv) { const q = Math.max(0, Math.min(3.999, 2 + 2 * lat / Math.max(e, 0.1))), i = Math.floor(q), f = q - i, D = o.dv; hh += ((D[i] * (1 - f) + D[i + 1] * f) * (1 - tc) + (D[i + 5] * (1 - f) + D[i + 6] * f) * tc) / 100; }   /* Kontakt: Hoehe der wichtigeren Strasse */
    if (o.dk > 1) { if (a <= e + 0.02 && al >= -0.01 && al <= o.L + 0.01 && (o.dk === 2 || y < hh + 1.9)) { const w = (1.001 - a / (e + 0.02)) ** 2 * Math.min(1, (Math.min(al, o.L - al) + 0.02) / 0.8); sh += w * hh; sg += w; } continue; }   // Sohle von Trog und Unterfuehrung (Nutzer 31.12.)
    if (o.dk) { if (a <= e + 0.3 && hh <= y + 1.3) { if (hh > dk) dk = hh; const ue_ = al < 0 ? -al : al > o.L ? al - o.L : 0; if (ue_ < du) { du = ue_; dn = hh; } if (al >= 0 && al <= o.L && hh > di) di = hh; } continue; }
    const sw = lat > 0 ? o.s1 + tc * (o.s2 - o.s1) : o.r1 + tc * (o.r2 - o.r1);
    let r = a <= e ? 0 : (a - e) / Math.max(sw, 1e-3); if (a <= e && al >= 0 && al <= o.L) { td = 1; if (Math.abs(hh - y) < Math.abs(tn - y)) tn = hh; if (hh < t0) t0 = hh; if (hh > t1) t1 = hh; }
    if (cap) { const bey = al < 0 ? -al : al - o.L; if (bey > r * 2.5) r = bey / 2.5; }   // v9z28: Kappe hinter dem Segmentende schnell abschwaechen (sonst Treppe an Hangstrecken)
    if (r >= 1) continue;
    const w = ((1 - r) / (r + 0.02)) ** 2; num += w * hh * (1 - r); den += w;   // gewichtetes Mittel wie road3d.T
  }
  if (sg > 0) return sh / sg;   // Sohle: Mittel der Stuecke (bruecken07)
  const T = t1 - t0 > 1.2 ? tn : den > 0 ? num / den : 0;
  if (di < -1e8 && dk - dn < 1.5) dk = dn;
  if (di > -1e9 && dk - di < 1.2) dk = di; else if (di < -1e8 && td && Math.abs(dk - T) < 1.3) return T;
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
function nearestStreet(px, pz, maxD = 25, nur) {
  let best = null, bd = maxD; const a = Math.floor(px / SC), b = Math.floor(pz / SC);
  for (let i = a - 1; i <= a + 1; i++) for (let j = b - 1; j <= b + 1; j++) {
    const g = segGrid.get(i * 100000 + j); if (!g) continue;
    for (const s of g) { if (nur && !nur(s)) continue; const d = segDist(px, pz, s) - s[5] / 2; if (d < bd) { bd = d; best = s; } }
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
    im.frustumCulled = false; NETZE.push(im); return im;   // nicht in die Szene: LEISTUNG zeichnet daraus, was im Blickfeld liegt
  }, NETZE = [];
  const grey = new THREE.MeshLambertMaterial({ color: '#6e7277' }), dark = new THREE.MeshLambertMaterial({ color: '#25282b' });
  const L = RAUM.lampen(by.get('L') || []);
  if (L.length) {
    const pole = new THREE.CylinderGeometry(0.07, 0.1, 5, 6); pole.translate(0, 2.5, 0);
    const headG = new THREE.CylinderGeometry(0.28, 0.12, 0.3, 8); headG.translate(0, 5.1, 0);
    inst(pole, grey, L); inst(headG, new THREE.MeshLambertMaterial({ color: '#3a3d40', emissive: '#4a4228' }), L);
  }
  const B = by.get('B') || [];
  if (B.length) { const b = new THREE.CylinderGeometry(0.08, 0.08, 0.9, 8); b.translate(0, 0.45, 0); inst(b, new THREE.MeshLambertMaterial({ color: '#8a8d90' }), B); }
  const T = by.get('T') || [], TA = RAUM.ampeln(T);   // TA: dazu die Signale an den Auslegern
  RAUM.bau(T, inst, { colored, merge, surf: (x, z) => LEVG.size ? surfAt(x, z, -1e3) : 0 });
  if (T.length) {
    const pole = new THREE.CylinderGeometry(0.07, 0.07, 3.4, 6); pole.translate(0, 1.7, 0); inst(pole, grey, T);
    const hs = new THREE.BoxGeometry(0.34, 0.95, 0.25); hs.translate(0, 3.0, 0); inst(hs, dark, TA);
    const lamp = new THREE.CircleGeometry(0.1, 12);
    // v9m: jede Ampel mit eigener Phase (Kreuzung J, Phase p aus world.json), Farben je Instanz
    SIG.list = TA; SIG.state = new Int8Array(TA.length).fill(-1); SIG.m = {};
    [['red', 3.3], ['yellow', 3.0], ['green', 2.7]].forEach(([c, y]) => { const lg = lamp.clone(); lg.translate(0, y, 0.13); SIG.m[c] = inst(lg, new THREE.MeshBasicMaterial({ color: '#fff' }), TA); });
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
  LEISTUNG.kleinteile(NETZE);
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
  scene.add(trunk, crown); KRONEN.alt.push(crown); crown.visible = !KRONEN.aus;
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
// Modelle (npcautos.js): Fahrtrichtung -z, Länge entlang z. 0 bis 5 stehen zugleich für die Bauform (Kompakt, Kombi, SUV, Transporter, Limousine, Kleinwagen),
// 6 ist bei den geparkten Autos der Streifenwagen und hier leer, ab 7 weitere Modelle; variante() wählt das Modell zur Bauform.
const CARMODELS = bauModelle(GFX.lite ? 640 : 1024);
const autoModell = u => { let a = 0; for (const [form, w] of [[3, 0.07], [2, 0.20], [1, 0.20], [0, 0.23], [5, 0.14], [4, 0.16]]) { if (u < a + w) return variante(form, (u - a) / w, true); a += w; } return 4; };   // Anteile der Bauformen wie seit v9z15
const autoMesh = (geo, m, n) => { const b = new THREE.InstancedMesh(geo, m.mat, n); b.count = 0; b.visible = false; b.frustumCulled = false; b.castShadow = true; b.setColorAt(0, _weiss); scene.add(b); return b; };
const autoZahl = (b, n) => { b.count = n; b.visible = n > 0; b.instanceMatrix.needsUpdate = b.instanceColor.needsUpdate = true; }, _weiss = new THREE.Color('#fff');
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
  DENS.refA = ref(DENS.A); DENS.refT = ref(DENS.T); MITTE.init(W, DENS.GC, camera);
}
function nb9(M, k) { let s = 0; for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) s += M.get(k + a * 100000 + b) || 0; return s; }
function dichteAn(k) {   // Autos, Fussgaenger, Raeder; in der Innenstadt mehr Leute (MITTE in regler.js)
  const fa = Math.min(1, nb9(DENS.A, k) / DENS.refA), ft = Math.min(1, nb9(DENS.T, k) / DENS.refT), c = MITTE.grad(k);
  return [1.25 * Math.max(fa ** 0.8, ft ** 0.8, 0.12), 1.25 * Math.max(fa ** 0.9, 0.03, c) * MITTE.mal('fuss', c), 1.25 * Math.max(fa ** 0.7, 0.1, c) * MITTE.mal('rad', c)];
}
function updateDensity(x, z) {
  const k = Math.floor(x / DENS.GC) * 100000 + Math.floor(z / DENS.GC);
  DENS.f = dichteAn(k); MITTE.c = START.an ? 0 : MITTE.grad(k);   // Startbild bleibt, wie es ist
  { const f = REGLER.faktor('auto'); TRAFFIC.max = Math.min(Math.round(TRAFFIC.cap * f), Math.round(TRAFFIC.base * f * DENS.f[0])); }
  { const f = REGLER.faktor('fuss'); PEDS.max = Math.min(Math.round(PEDS.cap * f * MITTE.mal('fuss')), Math.round(PEDS.base * f * DENS.f[1])); }
  PEDS.max = Math.max(Math.ceil(PEDS.max * 0.6), PEDS.max - SZ.leute.length);   // Leute in Zufallsszenen zählen mit
  { const f = REGLER.faktor('rad'); BIKES.max = Math.min(Math.round(BIKES.cap * f * MITTE.mal('rad')), Math.round(BIKES.base * f * DENS.f[2])); }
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
  for (const m of CARMODELS) TRAFFIC.mesh.push(m && autoMesh(m.body, m, Math.round(23 * REGLER.STUFEN.auto[4])));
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
    if (!REGLER.nimmt(e)) continue;   // Spielstrassen kaum befahren, Wohnstrassen weniger als Hauptstrassen
    const dir = e.ow ? 1 : (Math.random() < 0.5 ? 1 : -1);
    let pk = Math.random() * 100, col = PAINT[0][0]; for (const [c, w] of PAINT) { if ((pk -= w) < 0) { col = c; break; } }
    const model = autoModell(Math.random());
    return Object.assign({ e: i, dir, s: Math.random() * e.L, v: e.v * 0.6, vf: 0.85 + Math.random() * 0.25, col: new THREE.Color(col), model, x: 0, z: 0, h: 0, lane: GROSS.spur(e, Math.random) }, GROSS.lkw(e, Math.random));
  }
  return null;
}
// ------------------------------------------------------------ Gleitende Bewegung der NPCs (Nutzer 27.12.: Bewegungen hakelig, sie springen oft ein Stueck)
// Ursache: An jeder Strassenecke wechselt die eigene Spur (rechts der Strassenmitte) sprunghaft auf die Spur der naechsten Strasse, bis zu 6 m weit,
// ebenso die Gehseite beim Umdrehen. Jetzt gilt der Mittelwert der Spur ueber ein Stueck Weg vor und hinter dem NPC (genau aufsummiert, daher ohne Stufen);
// Autos und Raeder ziehen ihr Heck hinter der Vorderachse her und fahren die Kurve so aus.
const _gl = {};
function glNeu(o) { o.x = o.z = o.y = o.dx = o.dz = o.n = 0; return o; }
function glTeil(p, b0, cum, eh, dir, a, b, off, o) {   // Spur auf dem Linienzug p (Punkte ab b0) von a bis b (in Fahrtrichtung) aufsummieren
  const n = cum.length, L = cum[n - 1];
  for (let k = 1; k < n; k++) {
    const i = dir > 0 ? k : n - k, t0 = dir > 0 ? cum[i - 1] : L - cum[i], t1 = dir > 0 ? cum[i] : L - cum[i - 1], l = t1 - t0;
    if (t1 <= a || l < 1e-6) continue; if (t0 >= b) break;
    const u = Math.max(a, t0), v = Math.min(b, t1), w = v - u, m = ((u + v) / 2 - t0) / l, f = dir > 0 ? m : 1 - m, j = b0 + 2 * i - 2;
    const x0 = p[j], z0 = p[j + 1], ex = p[j + 2] - x0, ez = p[j + 3] - z0, dx = ex * dir / l, dz = ez * dir / l;
    o.x += (x0 + ex * f - dz * off) * w; o.z += (z0 + ez * f + dx * off) * w; if (eh) o.y += (eh[i - 1] + (eh[i] - eh[i - 1]) * f) * w;
    o.dx += dx * w; o.dz += dz * w; o.n += w;
  }
}
function glFertig(o) { const n = o.n || 1; o.x /= n; o.z /= n; o.y /= n; const l = Math.hypot(o.dx, o.dz); if (l > 1e-6) { o.dx /= l; o.dz /= l; } return o; }
function glBahn(tr, i, s, w, spur, o) {   // Fahrt ueber Kanten tr.pe/tr.pr, gerade auf Nummer i bei s
  const { E } = TRAFFIC.net; let a = s - w, r = 2 * w; glNeu(o);
  while (a < 0 && i > 0) a += E[tr.pe[--i]].L; if (a < 0) { r += a; a = 0; }
  for (; r > 1e-6 && i < tr.pe.length; i++) { const e = E[tr.pe[i]]; if (a < e.L) { const b = Math.min(e.L, a + r); glTeil(e.p, 0, e.cum, e.eh, tr.pr[i], a, b, spur(e), o); r -= b - a; a = 0; } else a -= e.L; }
  return glFertig(o);
}
function glLinie(l, s, dir, w, off, o) {   // Linie, auf der jemand hin und her geht
  const L = l.len; let a = (dir > 0 ? s : 2 * L - s) - w, r = 2 * w, k = Math.floor(a / L); a -= k * L; glNeu(o);
  for (let g = 0; r > 1e-6 && g < 60; g++, k++) { const b = Math.min(L, a + r); glTeil(l, 1, l.cum, null, k % 2 ? -1 : 1, a, b, off, o); r -= b - a; a = 0; }
  return glFertig(o);
}
function glZiehen(c, o, len, vorn, dt) {   // o = Ort der Vorderachse; Richtung aus dem nachgezogenen Heck, Mitte liegt "vorn" dahinter
  const hz = Math.atan2(-o.dx, -o.dz); let h = c.gh, neu = h === undefined || Math.hypot(o.x - c.gx, o.z - c.gz) > 6;   // neu eingesetzt
  if (neu) h = hz;
  else {
    const qx = o.x - (c.gx + Math.sin(h) * len), qz = o.z - (c.gz + Math.cos(h) * len);
    let d = Math.hypot(qx, qz) > 0.05 ? angD(Math.atan2(-qx, -qz), h) : 0; const m = Math.hypot(o.x - c.gx, o.z - c.gz);
    d += angD(hz, h + d) * Math.min(1, m * 0.12);   // Wenden in der Sackgasse: nicht rueckwaerts weiterfahren
    const g = Math.min(3.2 * dt, m * 1.2); h += Math.max(-g, Math.min(g, d));
  }
  h = Math.atan2(Math.sin(h), Math.cos(h)); c.gx = o.x; c.gz = o.z; c.gh = h; o.x += Math.sin(h) * vorn; o.z += Math.cos(h) * vorn; o.dx = -Math.sin(h); o.dz = -Math.cos(h);
  return neu;
}
function glVoraus(c, weit, wahl) {   // Einzelspieler: naechste Strassen im Voraus waehlen, damit die Kurve bekannt ist
  const { E, out } = TRAFFIC.net; if (!c.pe) { c.pe = [c.e]; c.pr = [c.dir]; c.i = 0; }
  while (c.s > E[c.pe[c.i]].L) { c.s -= E[c.pe[c.i]].L; c.i++; if (c.i === c.pe.length) glWeiter(c, wahl, E, out); }
  let L = -c.s; for (let k = c.i; k < c.pe.length; k++) L += E[c.pe[k]].L; for (let g = 0; L < weit && g < 60; g++) L += glWeiter(c, wahl, E, out);
  while (c.i > 24) { c.pe.shift(); c.pr.shift(); c.i--; }
  c.e = c.pe[c.i]; c.dir = c.pr[c.i];
}
function glWeiter(c, wahl, E, out) {
  const n = c.pe.length - 1, i = c.pe[n], d = c.pr[n], e = E[i]; let nx = (out.get(d > 0 ? e.t : e.f) || []).filter(([j, dj]) => !(j === i && dj === -d) && wahl(i, j)); if (!nx.length) nx = [[i, -d]]; if (c.gr) nx = GROSS.strassen(nx, E);
  const q = c.model === undefined ? nx[Math.floor(Math.random() * nx.length)] : REGLER.weiter(nx, E); c.pe.push(q[0]); c.pr.push(q[1]); return E[q[0]].L;
}
// Tempo vor engen Kurven und beim Abbiegen; nur Grundrechenarten und Wurzel, weil der gemeinsame Verkehr des Mehrspielers damit ueberall gleich rechnet
function glPunkt(e, d) { const c = e.cum; let i = 1; while (i < c.length - 1 && c[i] < d) i++; const f = (d - c[i - 1]) / ((c[i] - c[i - 1]) || 1), p = e.p; return [p[2 * i - 2] + (p[2 * i] - p[2 * i - 2]) * f, p[2 * i - 1] + (p[2 * i + 1] - p[2 * i - 1]) * f]; }
function glEng(ax, az, bx, bz) { const n = Math.sqrt((ax * ax + az * az) * (bx * bx + bz * bz)); if (!n) return 0; const c = (ax * bx + az * bz) / n; return c > 0.82 ? 0 : c > 0.5 ? 8 : c > -0.5 ? 5.5 : 3; }
function glKnicke(e) {   // Engstellen innerhalb der Kante: [Strecke, Tempo]; dazu Richtung an Anfang und Ende
  const D = Math.min(6, e.L), a = glPunkt(e, 0), b = glPunkt(e, D), c = glPunkt(e, e.L - D), d = glPunkt(e, e.L); e.r0 = [b[0] - a[0], b[1] - a[1]]; e.r1 = [d[0] - c[0], d[1] - c[1]]; e.kn = [];
  for (let i = 1; i < e.cum.length - 1; i++) { const s = e.cum[i]; if (s < 4 || e.L - s < 4) continue; const u = glPunkt(e, Math.max(0, s - 6)), v = glPunkt(e, Math.min(e.L, s + 6)), x = e.p[2 * i], z = e.p[2 * i + 1], t = glEng(x - u[0], z - u[1], v[0] - x, v[1] - z); if (t) e.kn.push([s, t]); }
}
function glTempo(tr, i, s) {
  const { E } = TRAFFIC.net; let v2 = 1e6, d0 = -s;
  for (; i < tr.pe.length && d0 < 40; i++) {
    const e = E[tr.pe[i]], r = tr.pr[i]; if (!e.kn) glKnicke(e);
    for (const [k, t] of e.kn) { const ds = d0 + (r > 0 ? k : e.L - k); if (ds > -4 && ds < 40) v2 = Math.min(v2, t * t + 5 * Math.max(0, ds - 4)); }
    d0 += e.L; if (i + 1 >= tr.pe.length || d0 > 40) break;
    const f = E[tr.pe[i + 1]], q = tr.pr[i + 1]; if (!f.kn) glKnicke(f); const A = r > 0 ? e.r1 : [-e.r0[0], -e.r0[1]], B = q > 0 ? f.r0 : [-f.r1[0], -f.r1[1]], t = glEng(A[0], A[1], B[0], B[1]);
    if (t) v2 = Math.min(v2, t * t + 5 * Math.max(0, d0 - 4));
  }
  return Math.sqrt(v2);
}
const glSpurAuto = e => e.ow ? (e.lanes > 1 ? e.sp ?? e.cw / 2 - e.cw / e.lanes / 2 : 0) : Math.min(e.cw / 4, 2.2);
const _ep = {}; const _m0 = new THREE.Matrix4().makeScale(0, 0, 0), _m4 = new THREE.Matrix4(), _q = new THREE.Quaternion(), _v3 = new THREE.Vector3(), _one = new THREE.Vector3(1, 1, 1), _ay = new THREE.Vector3(0, 1, 0);
function updateTraffic(dt, px, pz) {
  const T = TRAFFIC; if (!T.net) return; const { E, out } = T.net;
  if (MP.on) T.cars = REGLER.sieb(MP.verkehr.liste('auto', px, pz, REGLER.grenze('auto', T.cap)), 'auto', true);   // gemeinsamer Verkehr: für alle Spieler dieselben Fahrten
  else { const weg = REGLER.ring()[2]; T.cars = T.cars.filter(c => Math.hypot(c.x - px, c.z - pz) < weg);
  overMax(T.cars, T.max, px, pz, 140); }
  const ort = q => edgePos(E[q.e], q.s, q.dir, 0, {}); let guard = 0; while (!MP.on && T.cars.length < T.max && guard++ < (T.warm ? 4 : 40)) { const c = spawnCar(px, pz, T.warm ? REGLER.ring()[0] : 25, T.warm ? REGLER.ring()[1] : Math.min(450, REGLER.ring()[1])); if (c && REGLER.platz(c, T.cars, ort) && REGLER.her(c, T.warm, px, pz, ort) && GROSS.passt(c, T.cars, px, pz, T.warm ? 250 : 20)) { if (!c.gr) FAHND.neu(c, 'w'); T.cars.push(c); } }
  if (T.cars.length >= T.max * 0.6) T.warm = true;
  if (START.an) T.cars.length = 0;   // niemand fährt durch das Startbild
  const A = T.alle = START.an ? T.cars : GROSS.alle(T.cars, dt, px, pz); GROSS.beginn(); if (!MP.on) REGLER.merken(A);   // samt Bussen
  const counts = CARMODELS.map(() => 0);   // v9z34: vorher [0, 0, 0, 0] -> Modelle 4 und 5 (Limousine, Kleinwagen) blieben unsichtbar
  // v9s: Autos am Einsatzort stehen schon bei der Anfahrt; NPCs fahren langsam links daran vorbei statt hindurch
  const OB = []; for (const B of [ACT.scene, ACT.prep]) for (const o of B.props) if (o.userData.obst) OB.push(o.position);
  SZ.hindernisse(OB);
  for (const c of A) {
    let e = E[c.e];
    // Abstand zum Vordermann auf derselben Kante / zum Streifenwagen
    let lead = 1e9;
    const li = GROSS.links(c, e), spur = c.lane ? q => glSpurAuto(q) - GROSS.links(c, q) : glSpurAuto;   // Autobahn: auch auf den linken Spuren
    for (const o of A) if (o !== c && o.e === c.e && o.dir === c.dir && o.s > c.s && GROSS.links(o, e) === li) lead = Math.min(lead, o.s - c.s - (o.gr || c.gr ? GROSS.mehr(o, c) : 0));
    lead = Math.min(lead, GROSS.luecke(c, A), MP.on ? 1e9 : REGLER.quer(c, A, dt) ? 0 : REGLER.vorn(c, E)); const vw = GROSS.voraus(c), ahead = Math.abs((c.hy || 0) - st.y) > 2.2 ? 1e9 : Math.hypot(c.x + (c.dx || 0) * vw - px, c.z + (c.dz || 0) * vw - pz);
    // v9k: frueher Platz machen (Nutzer): ab 130 m rechts ran und langsamer, ab 70 m anhalten; Reaktionszeit 0,3-1 s
    const y = mustYield(c.x, c.z, 130); if (y) { if (!(c.yt > 0)) c.yr = 0.3 + Math.random() * 0.7; c.yt = 1.2 + Math.random() * 1.5; } else if (c.yt > 0) c.yt -= dt;
    if (c.yr > 0) c.yr -= dt;
    const yl = (y || c.yt > 0) && !(c.yr > 0);
    let vt = lead < 9 || ahead < 4.5 ? 0 : lead < 20 ? e.v * c.vf * (lead - 9) / 11 : e.v * c.vf;
    if (c.gr) vt = GROSS.tempoVor(c, Math.min(vt, c.vmax), dt);
    // v9m: an roter (und spaet an gelber) Ampel vor der Haltelinie halten
    const sl = SIGL.edge.get(c.e * 2 + (c.dir > 0 ? 1 : 0));
    if (sl) for (const [sAl, J, p] of sl) { const ds = sAl - c.s - (c.gr ? GROSS.vorn(c) - 2.25 : 0); if (ds < -0.3 || ds > 45) continue; const ph = sigPhase(J, p, NOW); if (ph === 2 || (ph === 1 && ds > 6)) vt = Math.min(vt, Math.max(0, (ds - 1.5) * 0.9)); else if (ph === 3 && ds < 30) vt = Math.min(vt, 3.5); }
    if (c.bus) vt = Math.min(vt, glTempo(c, c.i, c.s)); else if (!MP.on) { glVoraus(c, 45 + c.v, (a, b) => turnOk(a, b) && !E[b].lg); vt = Math.min(vt, glTempo(c, c.i, c.s)); }   // vor Kurven langsamer
    if (yl) vt = Math.min(vt, !YLD.on ? 2 : Math.hypot(c.x - px, c.z - pz) < 70 ? (!li && e.cw / 2 - (c.gr ? 1.2 : 0.6) - glSpurAuto(e) - (c.yo || 0) > 0.3 && lead > 9 ? 2.5 : 0) : 4);   // erst an den Rand rollen, dann halten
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
    if (c.bus) { GROSS.schritt(c, dt, vt, yl ? 4 : 6); e = E[c.e]; }
    else if (MP.on) { MP.verkehr.schritt(c, dt, vt, yl ? 5 : 7); e = E[c.e]; }
    else { c.v += Math.max(-(yl ? 5 : 7) * dt, Math.min((c.gr ? 1.1 : 2.2) * dt, vt - c.v)); c.s += c.v * dt; }
    if (!MP.on && !c.bus) { glVoraus(c, 45 + c.v, (a, b) => turnOk(a, b) && !E[b].lg); e = E[c.e]; }   // v9l: Abbiegeverbote auch fuer NPCs
    const yoT = !yl ? GROSS.rand(c, e, glSpurAuto(e)) : li ? -0.9 : Math.max(0, e.cw / 2 - (c.gr ? 1.2 : 0.6) - glSpurAuto(e)), yo0 = c.yo || 0;   // an den rechten Rand
    c.yo = yo0 + Math.max(-1.0 * dt, Math.min(1.0 * dt, yoT - yo0));
    c.po = po0 + Math.max(-1.3 * dt, Math.min(1.3 * dt, poT - po0));
    if (c.gr) GROSS.ziehen(c, dt, spur, _ep); else glZiehen(c, glBahn(c.f || c, c.i, c.s + 1.3, 6 + Math.max(0, c.v - 8) * 0.8, spur, _ep), 2.6, 1.3, dt);
    const seit = c.yo + c.po, yaw = dt > 0 ? Math.max(-0.35, Math.min(0.35, Math.atan2((seit - yo0 - po0) / dt, Math.max(c.v, 1.5)))) : 0;
    c.yaw = (c.yaw || 0) + (yaw - (c.yaw || 0)) * Math.min(1, dt * 5);   // beim Ausweichen weich ein- und zuruecklenken
    c.h = c.gh - c.yaw; c.dx = _ep.dx; c.dz = _ep.dz; c.hy = _ep.y || 0; c.x = _ep.x - c.dz * seit; c.z = _ep.z + c.dx * seit;
    if (c.gr) { GROSS.zeichne(c); continue; }
    const b = T.mesh[c.model], k = counts[c.model]++;
    _q.setFromAxisAngle(_ay, c.h + (c.kh || 0)); _m4.compose(_v3.set(c.x + (c.kx || 0), 0.08 + (_ep.y || 0), c.z + (c.kz || 0)), _q, _one); FAHND.wagen(c, _m4);
    b.setMatrixAt(k, _m4); b.setColorAt(k, c.col);
  }
  T.mesh.forEach((b, i) => { if (b) autoZahl(b, counts[i]); }); GROSS.schluss();
}
// ------------------------------------------------------------ v9z32 (Nutzer 24.12. 01:28 Berlin): geparkte Autos nach Luftbild
// ms/pk.txt (scripts/parked.py): Fahrzeuge aus den DOP10-Luftbildern 2026 (Geobasis NRW, erkannt mit YOLO11-OBB), nur auf Parkflaechen
// und am Fahrbahnrand ausserhalb der Fahrstreifen; Bauform nach Laenge, Farbe = Dachfarbe im Luftbild. Modell 6 = stehender Streifenwagen.
// Angezeigt werden nur die naechsten (GFX.lite: 150 m / 260 Stueck, sonst 220 m / 480); Zusammenstoss wie bei NPC-Autos, sie rutschen weg.
const PARK = { n: 0, GC: 64, grid: new Map(), mesh: [], pol: null, polOf: new Map(), act: [], slot: new Map(), knock: new Map(), lx: 1e9, lz: 1e9, t: 0, R: 220, cap: 480, tpl: null };
const _pc = new THREE.Color(), _sc3 = new THREE.Vector3();
async function initParked() {
  let txt; try { const r = await fetch(DATA + 'pk.txt'); if (!r.ok) return; txt = await r.text(); } catch (e) { return; }
  const bin = Uint8Array.from(atob(txt.trim()), ch => ch.charCodeAt(0));
  const buf = await new Response(new Blob([bin]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
  const dv = new DataView(buf); if (dv.getUint32(0, true) !== 0x00314b50) return;   // 'PK1\0'
  const n = dv.getUint32(4, true), P = PARK;
  const xi = new Int32Array(buf.slice(8, 8 + 4 * n)), zi = new Int32Array(buf.slice(8 + 4 * n, 8 + 8 * n)), hi = new Uint16Array(buf.slice(8 + 8 * n, 8 + 10 * n));
  const mi = new Uint8Array(buf.slice(8 + 10 * n, 8 + 11 * n)), ci = new Uint8Array(buf.slice(8 + 11 * n, 8 + 14 * n));
  P.x = new Float32Array(n); P.z = new Float32Array(n); P.h = new Float32Array(n); P.m = mi.map((m, i) => variante(m, (Math.imul(i + 1, 0x9e3779b1) >>> 0) / 4294967296)); P.c = new Uint32Array(n); P.y = new Float32Array(n).fill(NaN); P.d = new Float32Array(n);
  const wsp = WACHEN.map(w => [w.R[0] + w.u[0] * w.hw * 0.45, w.R[1] + w.u[1] * w.hw * 0.45]).concat(WR.orte.map(o => [o.x, o.z]));   // und nicht im Kreis zum Wachraum
  for (let i = 0; i < n; i++) {
    const x = xi[i] / 100, z = zi[i] / 100; P.x[i] = x; P.z[i] = z; P.h[i] = hi[i] / 65536 * Math.PI * 2 - Math.PI; P.c[i] = (ci[3 * i] << 16) | (ci[3 * i + 1] << 8) | ci[3 * i + 2];
    if (wsp.some(([a, b]) => Math.abs(a - x) < 6.5 && Math.abs(b - z) < 6.5)) continue;   // nicht auf dem Startplatz an der Wache
    if (TANK.frei(x, z) || LOKALE.frei(x, z) || GROSS.frei(x, z)) continue;   // nicht auf Zapfinseln, nicht im Weg der Buslinien
    const k = Math.floor(x / P.GC) * 100000 + Math.floor(z / P.GC); let l = P.grid.get(k); if (!l) P.grid.set(k, l = []); l.push(i);
  }
  P.R = GFX.lite ? 150 : 220; P.cap = GFX.lite ? 260 : 480; P.lodR = GFX.lite ? 70 : 110; P.nahR = GFX.lite ? 26 : 42;
  {   // Fernstufe: zwei Kaesten (Rumpf in Wagenfarbe, dunkle Kabine) = 24 statt ~790 Dreiecke je Auto
    const lo = new THREE.BoxGeometry(1, 0.5, 1); lo.translate(0, 0.37, 0); const hi = new THREE.BoxGeometry(0.86, 0.38, 0.55); hi.translate(0, 0.81, 0.04);
    const col = (g, c) => { const a = new Float32Array(g.attributes.position.count * 3).fill(c); g.setAttribute('color', new THREE.BufferAttribute(a, 3)); return g.toNonIndexed ? g.toNonIndexed() : g; };
    const a = col(lo, 1), b = col(hi, 0.16), n = a.attributes.position.count + b.attributes.position.count, geo = new THREE.BufferGeometry();
    for (const k of ['position', 'normal', 'color']) { const arr = new Float32Array(n * 3); arr.set(a.attributes[k].array, 0); arr.set(b.attributes[k].array, a.attributes[k].array.length); geo.setAttribute(k, new THREE.BufferAttribute(arr, 3)); }
    P.lod = new THREE.InstancedMesh(geo, new THREE.MeshLambertMaterial({ vertexColors: true }), P.cap); P.lod.count = 0; P.lod.frustumCulled = false; scene.add(P.lod);
  }
  for (const md of CARMODELS) P.mesh.push(md && [autoMesh(md.body, md, P.cap), autoMesh(md.grob, md, P.cap)]);   // nah und mittel
  P.n = n;
}
function parkedPos(i) {   // Lage mit Stoss-Versatz; Hoehe einmal aus der Fahrflaeche
  const P = PARK, k = P.knock.get(i);
  if (Number.isNaN(P.y[i])) P.y[i] = LEVG.size ? surfAt(P.x[i], P.z[i], -1e3) : 0;
  return k ? [P.x[i] + k.kx, P.y[i], P.z[i] + k.kz, P.h[i] + k.kh] : [P.x[i], P.y[i], P.z[i], P.h[i]];
}
function parkedMatrix(i, m, s) {   // s = Platz im nahen Netz, ab 1e4 im groben
  const [x, y, z, h] = parkedPos(i), b = PARK.mesh[m][s < 1e4 ? 0 : 1]; s %= 1e4;
  _q.setFromAxisAngle(_ay, h); _m4.compose(_v3.set(x, y + 0.08, z), _q, _one);
  b.setMatrixAt(s, _m4); b.setColorAt(s, _pc.setHex(PARK.c[i]));
}
function parkedPoliceInit(cap = 14, liste = null, tpl = makeCar()) {   // eigener makeCar() einmal zu wenigen Sammelgeometrien (je Material) zusammengefasst -> ~20 statt ~60 Zeichenaufrufe je Wagen
  tpl.updateMatrixWorld(true); const groups = new Map();
  const add = (m, geo) => { if (m.transparent && m.opacity === 0) return; let g = groups.get(m); if (!g) groups.set(m, g = []); g.push(geo); };
  tpl.traverse(o => {
    if (!o.isMesh || !o.visible) return;
    const geo = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone(); geo.applyMatrix4(o.matrixWorld);
    if (!Array.isArray(o.material)) { add(o.material, geo); return; }
    for (const gr of geo.groups) {   // Mehrfach-Material (Lackseiten mit Beklebung): je Gruppe ein Teilstueck
      const sub = new THREE.BufferGeometry(), end = Math.min(gr.start + gr.count, geo.attributes.position.count);
      for (const k in geo.attributes) { const at = geo.attributes[k], sz = at.itemSize, arr = new Float32Array((end - gr.start) * sz);
        for (let v = gr.start; v < end; v++) for (let c = 0; c < sz; c++) arr[(v - gr.start) * sz + c] = at.getComponent(v, c);
        sub.setAttribute(k, new THREE.BufferAttribute(arr, sz)); }
      if (o.material[gr.materialIndex]) add(o.material[gr.materialIndex], sub);
    }
  });
  if (!liste) liste = PARK.pol = [];
  for (const [m, list] of groups) {
    let n = 0; for (const g of list) n += g.attributes.position.count;
    const names = ['position', 'normal', 'uv', 'color'].filter(a => list.some(g => g.attributes[a])), out = {};
    for (const a of names) { const sz = a === 'uv' ? 2 : 3, arr = new Float32Array(n * sz); let o = 0;
      for (const g of list) { const at = g.attributes[a], c = g.attributes.position.count;
        for (let k = 0; k < c; k++) { if (!at) { if (a === 'color') arr.fill(1, (o + k) * 3, (o + k) * 3 + 3); continue; } arr[(o + k) * sz] = at.getX(k); arr[(o + k) * sz + 1] = at.getY(k); if (sz === 3) arr[(o + k) * sz + 2] = at.getZ(k); }
        o += c; }
      out[a] = new THREE.BufferAttribute(arr, sz); }
    const geo = new THREE.BufferGeometry(); for (const a of names) geo.setAttribute(a, out[a]); if (!out.normal) geo.computeVertexNormals();
    const im = new THREE.InstancedMesh(geo, m, cap); im.count = 0; im.frustumCulled = false; im.castShadow = !m.transparent; im.renderOrder = m.transparent ? 3 : 0; scene.add(im); liste.push(im);
  }
}
function parkedPolMatrix(i, s) {
  const [x, y, z, h] = parkedPos(i); _q.setFromAxisAngle(_ay, h); _m4.compose(_v3.set(x, y + 0.08, z), _q, _one);
  for (const im of PARK.pol) im.setMatrixAt(s, _m4);
}
function parkedSelect() {
  const P = PARK, R = P.R, R2 = R * R, GC = P.GC, idx = [];
  for (let a = Math.floor((st.x - R) / GC); a <= Math.floor((st.x + R) / GC); a++) for (let b = Math.floor((st.z - R) / GC); b <= Math.floor((st.z + R) / GC); b++) {
    const l = P.grid.get(a * 100000 + b); if (!l) continue;
    for (const i of l) { if (P.m[i] !== 6 && !REGLER.parkt(i)) continue; const dx = P.x[i] - st.x, dz = P.z[i] - st.z, d2 = dx * dx + dz * dz; if (d2 < R2) { P.d[i] = d2; idx.push(i); } }
  }
  idx.sort((p, q) => P.d[p] - P.d[q]); if (idx.length > P.cap) idx.length = P.cap;
  const counts = CARMODELS.map(() => [0, 0]); P.act = idx; P.slot.clear(); P.polOf.clear(); let np = 0, nl = 0;
  for (const i of idx) {
    const m = P.m[i];
    if (m === 6) {   // Streifenwagen: zusammengefasste Vorlage (je Material ein InstancedMesh), hoechstens 14 gleichzeitig
      if (np >= 14) continue;
      if (!P.pol) parkedPoliceInit();
      P.polOf.set(i, np); parkedPolMatrix(i, np); np++; continue;
    }
    const md = CARMODELS[m]; if (!md) continue;
    if (P.d[i] > P.lodR * P.lodR) {   // Fernstufe mit Abmessungen der Bauform
      const [x, y, z, h] = parkedPos(i), dm = [md.W, md.H]; _q.setFromAxisAngle(_ay, h); _m4.compose(_v3.set(x, y + 0.08, z), _q, _sc3.set(dm[0], dm[1], md.L));
      P.lod.setMatrixAt(nl, _m4); P.lod.setColorAt(nl, _pc.setHex(P.c[i])); nl++; continue;
    }
    const f = P.d[i] > P.nahR * P.nahR ? 1 : 0, s = counts[m][f]++ + f * 1e4; P.slot.set(i, s); parkedMatrix(i, m, s);
  }
  P.lod.count = nl; P.lod.instanceMatrix.needsUpdate = true; if (P.lod.instanceColor) P.lod.instanceColor.needsUpdate = true;
  if (P.pol) for (const im of P.pol) { im.count = np; im.instanceMatrix.needsUpdate = true; }
  P.mesh.forEach((l, j) => { if (l) l.forEach((b, f) => autoZahl(b, counts[j][f])); });
}
function updateParked(dt) {
  const P = PARK; if (!P.n) return;
  P.t -= dt;
  if (P.t <= 0 || Math.abs(st.x - P.lx) + Math.abs(st.z - P.lz) > 14) { P.t = 0.7; P.lx = st.x; P.lz = st.z; parkedSelect(); }
  if (!P.knock.size) return;
  const f = Math.exp(-3.5 * dt), dirty = new Set();
  for (const [i, k] of P.knock) {
    if (Math.abs(P.x[i] - st.x) + Math.abs(P.z[i] - st.z) > 900) { P.knock.delete(i); continue; }   // weit weg: wieder an alter Stelle
    if (Math.abs(k.kvx) + Math.abs(k.kvz) + Math.abs(k.kw) < 0.01) continue;
    k.kx += k.kvx * dt; k.kz += k.kvz * dt; k.kh += k.kw * dt; k.kvx *= f; k.kvz *= f; k.kw *= f;
    const m = P.m[i];
    if (m === 6) { if (P.polOf.has(i)) { parkedPolMatrix(i, P.polOf.get(i)); for (const im of P.pol) im.instanceMatrix.needsUpdate = true; } }
    else if (P.slot.has(i)) { parkedMatrix(i, m, P.slot.get(i)); dirty.add(m); }
  }
  for (const m of dirty) { for (const b of P.mesh[m]) b.instanceMatrix.needsUpdate = true; }
}
function parkedContacts() {   // wie npcContacts: Streifenwagen schiebt, geparktes Auto rutscht mit Handbremse (schwerer, staerker gebremst)
  const P = PARK; let worst = 0; if (!P.n) return 0;
  for (const i of P.act) {
    if (Math.abs(P.x[i] - st.x) > 9 || Math.abs(P.z[i] - st.z) > 9) continue;
    const m = P.m[i]; if (m === 6 ? !P.polOf.has(i) : !CARMODELS[m]) continue;
    const [cx, cy, cz, ch] = parkedPos(i); if (Math.abs(cy - st.y) > 2.5) continue;   // Bruecke darueber oder darunter
    const bl = m === 6 ? 2.57 : CARMODELS[m].L / 2, bw = m === 6 ? 0.97 : CARMODELS[m].W / 2;
    const hit = obbHit(st.x, st.z, st.h, CAR_HL, CAR_HW, cx, cz, ch, bl, bw); if (!hit) continue;
    let k = P.knock.get(i); if (!k) { k = { kx: 0, kz: 0, kh: 0, kvx: 0, kvz: 0, kw: 0 }; P.knock.set(i, k); }
    const [nx, nz, ov] = hit, mB = m === 3 || m === 6 ? 2.4 : 1.8, sA = mB / (M_POL + mB), sB = M_POL / (M_POL + mB);
    st.x += nx * ov * sA; st.z += nz * ov * sA; k.kx -= nx * ov * sB; k.kz -= nz * ov * sB;
    const [vx, vz] = polVel(), vn = (vx - k.kvx) * nx + (vz - k.kvz) * nz;
    if (vn < 0) {
      const j = -1.2 * vn / (1 / M_POL + 1 / mB), L = bl * 2;
      setPolVel(vx + j / M_POL * nx, vz + j / M_POL * nz); k.kvx -= j / mB * nx; k.kvz -= j / mB * nz;
      const rx = st.x - cx, rz = st.z - cz, tq = (rx * -nz - rz * -nx) * j;
      k.kw = Math.max(-2, Math.min(2, k.kw + tq / (mB * (L * L + 3.4) / 12) * 0.6)); worst = Math.max(worst, -vn);
    }
  }
  return worst;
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
  const N = Math.ceil(43 * REGLER.STUFEN.fuss[4] * MITTE.mal('fuss', 1));
  MENGE.init({ scene, renderer, colored, merge, makeFigure }); VORRAT.init({ pol: neuBeamt, ziv: neuZivil, tracht: () => AUSRUESTER.tracht(), bauen: makeFigure }); const { huefte, bein, arm } = MENGE.G;   // Rumpf, Kopf, Haare und Hände zeichnet MENGE
  const mk = (g) => { const m = new THREE.InstancedMesh(g, new THREE.MeshLambertMaterial({ vertexColors: true }), N); m.count = 0; m.frustumCulled = false; m.castShadow = true; scene.add(m); return m; };
  PEDS.mesh = { hip: mk(huefte), legL: mk(bein), legR: mk(bein), armL: mk(arm), armR: mk(arm) };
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
    if (!near) continue; const w = Math.abs(l[0]) * Math.min(L, 120) * [1, 4, 8, 22][l.zone]; cand.push([w, l]); tot += w;
  } }
  if (!cand.length) return undefined;   // hier gibt es keine Wege
  let r = Math.random() * tot, l = cand[0][1]; for (const [w, q] of cand) { if ((r -= w) < 0) { l = q; break; } }
  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  let s = 0, da = false; for (let i = 0; i < 8 && !da; i++) { s = Math.random() * l.len; glLinie(l, s, 1, 1.2, 0, _gl); const d = Math.hypot(_gl.x - px, _gl.z - pz); da = d > rmin && d < rmax + 15 && (rmin < 50 || d > 145 || !MITTE.sicht(_gl.x, _gl.z)); } if (!da) return null;   // lange Linien: nicht mitten im Bild einsetzen
  return { l, s, dir: Math.random() < 0.5 ? 1 : -1, v: 1.15 + Math.random() * 0.45, off: (Math.random() - 0.5) * (l.platz ? 5 : l.zone ? 2 : 1.2),
    ph: Math.random() * 6, top: new THREE.Color(pick(TOPS)), pants: new THREE.Color(pick(PANTS)), skin: new THREE.Color(pick(SKIN)), sc: 0.9 + Math.random() * 0.2, x: 0, z: 0, h: 0, wait: 0,
    hair: new THREE.Color(pick(HAIR)), long: Math.random() < 0.38 };
}
function addTileWalk(key, lines) {
  lines = MITTE.dazu(key, lines);   // Wege über den Domplatz
  for (const l of lines) { let L = 0; const c = [0]; for (let i = 3; i < l.length; i += 2) { L += Math.hypot(l[i] - l[i - 2], l[i + 1] - l[i - 1]); c.push(L); } l.len = L; l.cum = c; l.zone = MITTE.linie(l, 1); }
  PEDS.lines.set(key, lines.filter(l => l.len > 4));
}
const _mHand = new THREE.Matrix4().makeTranslation(0, -0.29, 0), _mRad = new THREE.Matrix4().makeTranslation(0, 0.056, -0.039);
function updatePeds(dt, px, pz, t) {
  const P = PEDS; if (!P.mesh) return;
  if (MP.on) P.list = REGLER.sieb(MP.verkehr.liste('fuss', px, pz, REGLER.grenze('fuss', P.cap * MITTE.mal('fuss'))), 'fuss', true);
  else { P.list = P.list.filter(p => MITTE.bleibt(p, px, pz, 260) && P.lines.size);
  overMax(P.list, P.max, px, pz, 90); }
  let g = 0; while (!MP.on && P.list.length < P.max && g++ < (P.warm ? 3 : 40)) { const p = spawnPed(px, pz, P.warm ? MITTE.ring(150, 95) : 5, MITTE.ring(240, 195)); if (p) { FAHND.neu(p, 'p'); P.list.push(p); } else if (p === undefined) break; }
  if (P.list.length >= P.max * 0.7) P.warm = true;
  const M = P.mesh; let k = 0; const m = _m4, q = _q, v = _v3, sc = new THREE.Vector3(), e = new THREE.Euler();
  for (const p of P.list) {
    const y = mustYield(p.x, p.z, 70); if (y) p.yt = 1.5 + Math.random() * 2; else if (p.yt > 0) p.yt -= dt;   // v9k: frueher (vorher 45 m); v9z34: Befehle standen hinter dem Kommentar
    const yl = y || p.yt > 0, kn = knockStep(p, dt);
    if (MP.on) MP.verkehr.gehen(p, dt, yl || kn, kn); else { p.gv = kn ? 0 : (p.gv === undefined ? p.v : p.gv) + Math.max(-4 * dt, Math.min(2.5 * dt, (yl || p.wait > 0 ? 0 : p.v) - (p.gv === undefined ? p.v : p.gv))); if (p.wait > 0 && !yl && !kn) p.wait -= dt; p.s += p.gv * dt * p.dir; }
    if (p.s > p.l.len || p.s < 0) { p.dir *= -1; p.s = Math.max(0, Math.min(p.l.len, p.s)); if (Math.random() < 0.3) p.wait = 1 + Math.random() * 4; }
    const l = p.l, neu = p.gx === undefined, ax = p.x, az = p.z;
    if (yl && !p.ys) { glLinie(l, p.s, p.dir, 1.2, 0, _gl); p.ys = ((_gl.x - st.x) * -_gl.dz + (_gl.z - st.z) * _gl.dx) >= 0 ? 1 : -1; }   // weg vom Streifenwagen
    const yo0 = p.yo || 0, yoT = yl ? p.ys * 0.9 : 0; p.yo = yo0 + Math.max(-1.2 * dt, Math.min(1.2 * dt, yoT - yo0)); if (!yl && !p.yo) p.ys = 0;
    if (!neu) p.sa = SZ.seite(p, p.sa || 0, dt, false); glLinie(l, p.s, p.dir, 1.2, p.off + p.yo + (p.sa || 0), _gl); p.gx = _gl.x; p.x = _gl.x + (p.kx || 0); p.z = _gl.z + (p.kz || 0);   // Bogen statt Sprung an Ecken und beim Umdrehen
    const h = yl ? Math.atan2(-(st.x - p.x), -(st.z - p.z)) : Math.atan2(-_gl.dx, -_gl.dz);   // beim Ausweichen zum Wagen schauen
    if (neu) p.h = h; else if (!kn) p.h += Math.max(-5 * dt, Math.min(5 * dt, angD(h, p.h) * Math.min(1, dt * 7)));
    const weg = neu || kn ? 0 : Math.min(Math.hypot(p.x - ax, p.z - az), 3 * dt), am0 = p.am === undefined ? 1 : p.am;   // Beine nach dem wirklich zurueckgelegten Weg
    p.ph += weg * 5.2; p.am = am0 + (Math.min(1, dt > 0 ? weg / dt / 0.9 : am0) - am0) * Math.min(1, dt * 8);
    const sw = Math.sin(p.ph) * 0.45 * p.am, bob = Math.abs(Math.cos(p.ph)) * 0.03 * p.am;
    q.setFromAxisAngle(_ay, p.h); sc.set(p.sc, p.sc, p.sc);
    const py = LEVG.size ? surfAt(p.x, p.z, l[0] < 0 ? 1e3 : -1e3) : 0, ty = Math.abs(py) > 0.05 ? py + 0.07 : 0; p.gy = neu || Math.abs(ty - p.gy) > 2 ? ty : p.gy + (ty - p.gy) * Math.min(1, dt * 8); const yb = 0.13 + bob + p.gy;   // v9t; Bordsteine und Stufen ohne Hoehensprung
    m.compose(v.set(p.x, yb, p.z), q, sc); fallMat(m, p, p.x, yb, p.z, false); FAHND.mensch(p, m); if (!p.mT) { p.mT = new THREE.Matrix4(); p.mK = p.mT; p.mH = [new THREE.Matrix4(), new THREE.Matrix4()]; } p.mT.copy(m); M.hip.setMatrixAt(k, m);
    M.hip.setColorAt(k, p.pants); M.legL.setColorAt(k, p.pants); M.legR.setColorAt(k, p.pants);
    M.armL.setColorAt(k, p.top); M.armR.setColorAt(k, p.top);
    for (const [leg, s, side, y0, ax] of [[M.legL, sw, -0.09, 0.88, 0], [M.legR, -sw, 0.09, 0.88, 0], [M.armL, -sw * 0.8, -0.25, 1.44, 0.08], [M.armR, sw * 0.8, 0.25, 1.44, -0.08]]) {
      q.setFromEuler(e.set(s, p.h, ax, 'YXZ')); const hx = Math.cos(p.h) * side * p.sc, hz = -Math.sin(p.h) * side * p.sc;
      m.compose(v.set(p.x + hx, yb + y0 * p.sc, p.z + hz), q, sc); fallMat(m, p, p.x, yb, p.z, false); FAHND.glied(p, side, y0 > 1, m); leg.setMatrixAt(k, m); if (y0 > 1) p.mH[side < 0 ? 0 : 1].copy(m).multiply(_mHand);
    }
    k++;
  }
  for (const im of Object.values(M)) { im.count = k; teilweise(im); }
  MENGE.melden('fuss', P.list);
}

// ------------------------------------------------------------ Taubenschwaerme in Fussgaengerzonen (Nutzer 27.12.)
// Moegliche Plaetze (Nutzer 27.12.): ueberall, wo die Karte Kopfsteinpflaster zeichnet (Kacheln, Belag 2), dazu die Fussgaengerzonen aus OSM.
// und Gruenflaechen (Rasen, Parks). Seltener und nur ein paar Tiere: normale Strassen; Gruen und Strassen nur in bewohnten Gegenden. Nur ein Teil der Plaetze ist besetzt, die Auswahl wechselt alle
// 4 Minuten; im Mehrspieler haengt sie an der gemeinsamen Uhr und an der Lage, damit alle dieselben Schwaerme sehen.
// Kommt der Streifenwagen (oder ein anderes fahrendes Auto) zu nahe, fliegt der Schwarm die Strasse entlang auf und ueber die Daecher davon.
const PIGEONS = { grid: new Map(), tiles: new Map(), GC: 100, flocks: [], t: 0, R: 150, max: 3, per: 22, share: [0.06, 0.02, 0.03], seed: Math.floor(Math.random() * 1e6), mesh: null };   // share je Art: Pflaster/Fussgaengerzone, normale Strasse, Gruen
const PIGEONCOL = ['#bcc4cc', '#bcc4cc', '#ccd3d9', '#a9b2bb', '#a9b2bb', '#737a83', '#f4f2ed', '#b08d78'];
function pigeonRand(a, b) { let h = Math.imul(a + 1, 374761393) ^ Math.imul(b + 7, 668265263); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; }
const pigeonKey = (x, z) => Math.floor(x / PIGEONS.GC) * 100000 + Math.floor(z / PIGEONS.GC);
function pigeonSite(x, z, dx, dz, w, art) {
  const s = { x, z, dx, dz, w, art, id: Math.imul(Math.round(x * 2), 73856093) ^ Math.imul(Math.round(z * 2), 19349663), ep: -1 }, k = pigeonKey(x, z);
  let l = PIGEONS.grid.get(k); if (!l) PIGEONS.grid.set(k, l = []); l.push(s); return s;
}
function pigeonNear(x, z, R, fn) {   // erster Platz im Umkreis (grob, je Rasterzelle), fuer den fn wahr ist
  const G = PIGEONS.GC;
  for (let a = Math.floor((x - R) / G); a <= Math.floor((x + R) / G); a++) for (let b = Math.floor((z - R) / G); b <= Math.floor((z + R) / G); b++) for (const s of PIGEONS.grid.get(a * 100000 + b) || []) if (fn(s)) return s;
  return null;
}
// Kopfsteinpflaster (art 0) oder Gruen (art 2, nach der Bodenfarbe) einer geladenen Kachel: je 50-m-Feld der Punkt darauf, der einem festen Zufallspunkt am naechsten liegt
function addTilePigeons(key, pos, idx, cx, cz, art, col, fertig) {
  const F = 50, best = fertig || new Map();
  if (!fertig) for (let i = 0; i < idx.length; i += 3) {
    const a = idx[i] * 3, b = idx[i + 1] * 3, c = idx[i + 2] * 3, ax = pos[a], az = pos[a + 2], ux = pos[b] - ax, uz = pos[b + 2] - az, vx = pos[c] - ax, vz = pos[c + 2] - az;
    if (art === 2 && !(col[a + 1] > col[a] + 15 && col[a + 1] > col[a + 2] + 40)) continue;
    if (Math.abs(ux * vz - uz * vx) < 1) continue;                            // Splitter unter 0,5 m2
    const n = Math.min(40, Math.ceil(Math.max(Math.hypot(ux, uz), Math.hypot(vx, vz), Math.hypot(ux - vx, uz - vz)) / 10));
    for (let p = 0; p < n; p++) for (let q = 0; q < n - p; q++) {
      const s = (p + 1 / 3) / n, t = (q + 1 / 3) / n, x = ax + ux * s + vx * t, z = az + uz * s + vz * t, fa = Math.floor((x - cx) / F), fb = Math.floor((z - cz) / F), k = fa * 1000 + fb;
      const d = Math.hypot(x - cx - (fa + 0.2 + 0.6 * pigeonRand(fa + 50, fb + cx)) * F, z - cz - (fb + 0.2 + 0.6 * pigeonRand(fb + 50, fa + cz)) * F), o = best.get(k);
      if (!o || d < o.d) best.set(k, { d, x, z });
    }
  }
  let l = PIGEONS.tiles.get(key); if (!l) PIGEONS.tiles.set(key, l = []);
  for (const { x, z } of best.values()) {
    if (LEVG.size && surfAt(x, z, 1e3) - surfAt(x, z, -1e3) > 0.5) continue;
    const g = nearestStreet(x, z, 30), an = pigeonRand(Math.round(x), Math.round(z)) * 6.28, dx = g ? g[3] - g[1] : Math.cos(an), dz = g ? g[4] - g[2] : Math.sin(an), L = Math.hypot(dx, dz) || 1;
    l.push(pigeonSite(x, z, dx / L, dz / L, 4, art));
  }
}
const PIGEONPROP = { 'F:bench': 1.1, 'F:bike': 1.1, 'F:picnic': 1.4, 'F:shelter': 2.8, 'F:fountain': 3, 'F:statue': 1.2, 'F:recycling': 1.8, 'F:parcel_locker': 1.8, 'F:bicycle_rental': 2, 'F:litfass': 1, 'F:charging_station': 0.8, 'F:vending_machine': 0.8 };
function pigeonBloecke(geo, P, I) {   // Umriss [x0, x1, z0, z1] je 128 Dreiecke
  let U = geo.userData.bl; if (U) return U; U = geo.userData.bl = new Float32Array(Math.ceil(I.length / 384) * 4);
  for (let u = 0, i = 0; u < U.length; u += 4) { let a = 1e9, b = -1e9, c = 1e9, d = -1e9; for (const n = Math.min(I.length, i + 384); i < n; i++) { const x = P[I[i] * 3], z = P[I[i] * 3 + 2]; if (x < a) a = x; if (x > b) b = x; if (z < c) c = z; if (z > d) d = z; } U[u] = a; U[u + 1] = b; U[u + 2] = c; U[u + 3] = d; }
  return U;
}
function pigeonBoden(f, R = 6) {   // Dreiecke um den Schwarm aus der geladenen Kachel (genaue Hoehe von Fahrbahn, Gehweg, Platz; Dach darueber) und alles, was im Weg steht
  f.tri = []; f.hin = [];
  for (const p of W.props || []) if (Math.abs(p[1] - f.x) < R + 3 && Math.abs(p[2] - f.z) < R + 3) f.hin.push([p[1], p[2], PIGEONPROP[p[0]] || (p[0][0] === 'F' ? 0.6 : 0.25)]);
  const Q = R + 3; for (let a = Math.floor((f.x - Q) / PARK.GC); a <= Math.floor((f.x + Q) / PARK.GC); a++) for (let b = Math.floor((f.z - Q) / PARK.GC); b <= Math.floor((f.z + Q) / PARK.GC); b++)
    for (const i of PARK.grid.get(a * 100000 + b) || []) if (Math.abs(PARK.x[i] - f.x) < Q && Math.abs(PARK.z[i] - f.z) < Q) for (const k of [-1.5, 0, 1.5]) f.hin.push([PARK.x[i] - Math.sin(PARK.h[i]) * k, PARK.z[i] - Math.cos(PARK.h[i]) * k, 1.4]);
  const bm = (im, r) => { const M = im.instanceMatrix.array; for (let k = 0; k < im.count * 16; k += 16) { const q = r(M, k); if (q && Math.abs(M[k + 12] - f.x) < R + q && Math.abs(M[k + 14] - f.z) < R + q) f.hin.push([M[k + 12], M[k + 14], q]); } };
  for (const t of tiles.values()) if (t.obj) for (const m of t.obj.children) {
    if (m.geometry === TREE.trunk) bm(m, () => 0.6); else if (m.geometry === TREE.leaf) bm(m, (M, k) => M[k + 13] - M[k + 5] < 0.6 ? Math.hypot(M[k], M[k + 2]) * 1.05 + 0.2 : 0);   // Stamm; Busch oder tiefe Krone
    if (m.isInstancedMesh || !m.geometry || !m.geometry.index || !(m.material === MATS[0] || m.userData.rasen || m.userData.hecke || m.material === MATS[2] || m.material === MATS[3] || m.material === MATS[4])) continue;
    const bs = m.geometry.boundingSphere; if (bs && Math.hypot(bs.center.x - f.x, bs.center.z - f.z) > bs.radius + R) continue;
    const P = m.geometry.attributes.position.array, I = m.geometry.index.array, C = m.geometry.attributes.color.array;
    const U = pigeonBloecke(m.geometry, P, I);
    for (let i = 0; i < I.length; i += 3) {
      if (i % 384 === 0) { const u = i / 96; if (U[u] > f.x + R || U[u + 1] < f.x - R || U[u + 2] > f.z + R || U[u + 3] < f.z - R) { i += 381; continue; } }
      const a = I[i] * 3, b = I[i + 1] * 3, c = I[i + 2] * 3;
      if (Math.min(P[a], P[b], P[c]) > f.x + R || Math.max(P[a], P[b], P[c]) < f.x - R || Math.min(P[a + 2], P[b + 2], P[c + 2]) > f.z + R || Math.max(P[a + 2], P[b + 2], P[c + 2]) < f.z - R) continue;
      const D = (P[b + 2] - P[c + 2]) * (P[a] - P[c]) + (P[c] - P[b]) * (P[a + 2] - P[c + 2]); if (Math.abs(D) > 1e-3) f.tri.push([P[a], P[a + 1], P[a + 2], P[b], P[b + 1], P[b + 2], P[c], P[c + 1], P[c + 2], D, C[a + 2] > C[a + 1] * 1.3 && P[a + 1] < 0.6]);
    }
  }
}
function pigeonPlatz(f, x, z) {   // Bodenhoehe an der Stelle; null = kein Platz (Baum, Bank, geparktes Auto, unter einem Dach, Wasser)
  for (const [a, b, r] of f.hin) if (Math.abs(a - x) < r && Math.abs(b - z) < r && Math.hypot(a - x, b - z) < r) return null;
  const g = LEVG.size ? surfAt(x, z, -1e3) : 0; let h = -1e9, nass = false;
  for (const [ax, ay, az, bx, by, bz, cx, cy, cz, D, w] of f.tri) {
    const u = ((bz - cz) * (x - cx) + (cx - bx) * (z - cz)) / D, v = ((cz - az) * (x - cx) + (ax - cx) * (z - cz)) / D; if (u < 0 || v < 0 || u + v > 1) continue;
    const y = u * ay + v * by + (1 - u - v) * cy; if (y > g + 0.4) return null; if (y > h) { h = y; nass = w; }
  }
  return nass ? null : h > g - 1 ? h : g + 0.08;
}
function szenenInit() {   // Zugänge für szenen.js
  SZ.init({ scene, st, GFX, MP, START, colored, merge, at, taperBox, figMat, TOPS, PANTS, SKIN, HAIR, pdist, collide, obbHit, polVel, setPolVel, fallMat, welt: () => W, netz: () => TRAFFIC.net, kante: nearestEdge,
    boden: pigeonBoden, platz: pigeonPlatz, surf: (x, z) => LEVG.size ? surfAt(x, z, -1e3) : 0, deckOben: (x, z) => LEVG.size > 0 && surfAt(x, z, 1e3) - surfAt(x, z, -1e3) > 0.5, jetzt: () => NOW, sirene: () => siren, bereit: G.kachelBereit,
    knock: (p, dt) => { const k = knockStep(p, dt); if (p.dodge > 0) p.dodge -= dt; return k; }, punkt: (e, s, dir) => ({ ...edgePos(e, s, dir, 0, {}) }), tauben: (x, z, F, fn) => pigeonNear(x + F / 2, z + F / 2, F / 2, q => { fn(q); return false; }),
    belebt: (x, z) => Math.min(1, nb9(DENS.A, Math.floor(x / DENS.GC) * 100000 + Math.floor(z / DENS.GC)) / DENS.refA) ** 0.8,
    kanten: (x, z, R) => { const { E, grid, GC } = TRAFFIC.net, l = [], da = new Set(); for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) for (const i of grid.get((Math.floor(x / GC) + a) * 100000 + Math.floor(z / GC) + b) || []) { if (da.has(i)) continue; da.add(i); const e = E[i], p = e.p; for (let k = 2; k < p.length; k += 2) if (pdist(x, z, p[k - 2], p[k - 1], p[k], p[k + 1]) < R + e.cw / 2) l.push([p[k - 2], p[k - 1], p[k], p[k + 1], e.v < 3 ? 1.5 : e.cw / 2]); } return l; },
    radwege: (x, z, R) => { const l = []; for (const ls of BIKES.lines.values()) for (const q of ls) for (let k = 3; k < q.length; k += 2) if (pdist(x, z, q[k - 2], q[k - 1], q[k], q[k + 1]) < R) l.push([q[k - 2], q[k - 1], q[k], q[k + 1]]); return l; },
    gehwege: (x, z, R, fn) => { for (const [key, ls] of PEDS.lines) { const [, i, j] = key.split('_').map(Number), [cx, cz] = tileCenter(i, j); if (Math.abs(cx - x) > 560 || Math.abs(cz - z) > 560) continue;
      for (const q of ls) for (let k = 3; k < q.length; k += 2) { const dx = q[k] - q[k - 2], dz = q[k + 1] - q[k - 1], L = Math.hypot(dx, dz); if (L < 1 || q[0] < 0 || q.platz) continue; for (let s = Math.min(6, L / 2); s < L; s += 14) { const a = q[k - 2] + dx / L * s, b = q[k - 1] + dz / L * s; if (Math.abs(a - x) < R && Math.abs(b - z) < R) for (const o of [0.7, -0.7]) fn(a - dz / L * o, b + dx / L * o, dx / L, dz / L); } } } },
    tuer: (x, z) => { const w = nearestWall(x, z, 2.5); if (!w) return null; let nx = x - w[0], nz = z - w[1]; const l = Math.hypot(nx, nz); if (l < 0.3) return null; return [w[0], w[1], nx / l, nz / l]; },
    // nicht am Einsatz- oder Abholort, an den Wachen und auf dem laufenden Tatort
    erlaubt: (x, z) => !(mission && mission.S && Math.hypot(mission.S[0] - x, mission.S[1] - z) < 40) && !WACHEN.some(w => Math.hypot(w.S[0] - x, w.S[1] - z) < 45) && !WR.orte.some(o => Math.hypot(o.x - x, o.z - z) < 25) && ![ACT.scene, ACT.prep].some(b => (b.actors.length || b.props.length) && Math.hypot(b.x - x, b.z - z) < 45) });
}
function initPigeons() {
  const P = PIGEONS; P.R = GFX.lite ? 110 : 150; P.max = GFX.lite ? 2 : 3; P.per = GFX.lite ? 14 : 22;
  const lines = [], put = (l, art, abstand) => {
    for (let i = 1, rest = abstand / 2; i + 3 < l.length; i += 2) {
      const dx = l[i + 2] - l[i], dz = l[i + 3] - l[i + 1], L = Math.hypot(dx, dz); if (L < 0.5) continue;
      let s = rest; for (; s < L; s += abstand) {
        const x = l[i] + dx / L * s, z = l[i + 1] + dz / L * s;
        if (!pigeonNear(x, z, 45, o => o.art <= art && Math.hypot(o.x - x, o.z - z) < 45)) pigeonSite(x, z, dx / L, dz / L, l[0], art);
      }
      rest = s - L;
    }
  };
  for (const r of W.rules || []) if (r[0] === 'P') lines.push(r.slice(1));
  for (const s of W.streets) if (s.k === 'pedestrian') lines.push(...s.l);
  for (const l of lines) put(l, 0, 15);
  for (const s of W.streets) if (!s.x && !/^(motorway|trunk|pedestrian)/.test(s.k)) for (const l of s.l) put(l, 1, 60);
  const eye = [-1, 1].map(s => colored(at(new THREE.BoxGeometry(0.012, 0.018, 0.018), s * 0.029, 0.262, -0.142), '#e0671c'));
  const bird = [colored(at(new THREE.SphereGeometry(1, 8, 6).scale(0.062, 0.062, 0.125), 0, 0.135, 0, 0, 0.22), '#ffffff'),   // Rumpf
    colored(at(new THREE.CylinderGeometry(0.03, 0.05, 0.11, 7), 0, 0.205, -0.105, 0, -0.35), '#5f8a78'),                        // schillernder Hals
    colored(at(new THREE.SphereGeometry(0.034, 7, 6), 0, 0.26, -0.13), '#9aa2ac'), ...eye,
    colored(at(new THREE.ConeGeometry(0.011, 0.04, 5), 0, 0.253, -0.175, 0, -Math.PI / 2), '#3a3636'),
    colored(at(new THREE.BoxGeometry(0.07, 0.014, 0.13), 0, 0.105, 0.165, 0, 0.18), '#c9ccd0'), colored(at(new THREE.BoxGeometry(0.076, 0.016, 0.03), 0, 0.094, 0.225, 0, 0.18), '#4a4d52')];
  const legs = [-1, 1].map(s => colored(at(new THREE.BoxGeometry(0.012, 0.09, 0.012), s * 0.025, 0.045, -0.01), '#b5483c'));
  const folded = [-1, 1].flatMap(s => [colored(at(new THREE.SphereGeometry(1, 6, 5).scale(0.02, 0.045, 0.115), s * 0.056, 0.145, 0.03, 0, 0.18), '#e4e6e8'),
    colored(at(new THREE.BoxGeometry(0.012, 0.06, 0.016), s * 0.073, 0.143, 0.05), '#3f4247'), colored(at(new THREE.BoxGeometry(0.012, 0.05, 0.016), s * 0.068, 0.137, 0.09), '#3f4247')]);
  const wing = s => merge([colored(at(new THREE.BoxGeometry(0.17, 0.012, 0.125), s * 0.085, 0, 0), '#e4e6e8'), colored(at(new THREE.BoxGeometry(0.17, 0.013, 0.02), s * 0.085, 0, 0.045), '#3f4247'),
    colored(at(new THREE.BoxGeometry(0.15, 0.01, 0.085), s * 0.235, 0, 0.015, s * -0.22), '#8b8f95')]);   // Armschwinge mit Binde, dunklere Handschwinge
  const N = P.max * P.per, mk = g => { const m = new THREE.InstancedMesh(g, new THREE.MeshLambertMaterial({ vertexColors: true }), N); m.count = 0; m.frustumCulled = false; m.castShadow = true; scene.add(m); return m; };
  P.mesh = { sit: mk(merge([...bird, ...legs, ...folded])), fly: mk(merge(bird)), wL: mk(wing(-1)), wR: mk(wing(1)) };
}
function pigeonFlock(s, rnd) {   // normale Strasse: 3 bis 6 Tiere am Fahrbahnrand
  const klein = s.art === 1, n = klein ? 3 + Math.floor(rnd(1) * 4) : Math.round(PIGEONS.per * (0.5 + 0.5 * rnd(1)) * (s.art === 2 ? 0.7 : 1)), lat = klein ? (rnd(2) < 0.5 ? -1 : 1) * Math.max(0, s.w / 2 - 1) : (rnd(2) - 0.5) * Math.max(0, s.w - 4);
  const f = { s, x: s.x - s.dz * lat, z: s.z + s.dx * lat, r: klein ? 1.5 : 3.5, birds: [], up: false, age: 0 }; pigeonBoden(f);
  for (let i = 0; i < n; i++) {
    const a = rnd(10 + i * 5) * Math.PI * 2, r = klein ? 0.2 + 0.8 * Math.sqrt(rnd(11 + i * 5)) : 0.3 + 2.6 * Math.sqrt(rnd(11 + i * 5)), p = { x: f.x + s.dx * Math.cos(a) * r * 1.5 - s.dz * Math.sin(a) * r, z: f.z + s.dz * Math.cos(a) * r * 1.5 + s.dx * Math.sin(a) * r };
    const y = pigeonPlatz(f, p.x, p.z); if (y === null || collide(p, 0.35) || f.birds.some(b => Math.hypot(b.x - p.x, b.z - p.z) < 0.4)) continue;
    f.birds.push({ x: p.x, z: p.z, y, h: rnd(12 + i * 5) * Math.PI * 2, col: new THREE.Color(PIGEONCOL[Math.floor(rnd(13 + i * 5) * PIGEONCOL.length)]),
      sc: 1.35 + rnd(14 + i * 5) * 0.25, ph: rnd(15 + i * 5) * 6, act: 0, t: Math.random() * 3, delay: 0, vx: 0, vy: 0, vz: 0, sp: 0 });
  }
  return f;
}
function pigeonDanger(f, x, z, vx, vz, d = 7.5) {   // Abstand zum Weg der naechsten Sekunde: schnelle Autos schrecken frueher auf
  return pdist(f.x, f.z, x, z, x + vx, z + vz) < d;
}
function pigeonStart(f, x, z) {   // auffliegen, die naechsten zuerst; Richtung: entlang der Strasse, weg vom Wagen
  const s = f.s, dir = (f.x - x) * s.dx + (f.z - z) * s.dz >= 0 ? 1 : -1, d0 = Math.min(...f.birds.map(b => Math.hypot(b.x - x, b.z - z)));
  f.up = true; f.dx = s.dx * dir; f.dz = s.dz * dir; f.turn = (Math.random() - 0.5) * 0.5;
  for (const b of f.birds) {
    const a = (Math.random() - 0.5) * 0.9, c = Math.cos(a), q = Math.sin(a);
    b.delay = Math.min(0.45, (Math.hypot(b.x - x, b.z - z) - d0) * 0.06) + Math.random() * 0.12; b.tx = f.dx * c - f.dz * q; b.tz = f.dz * c + f.dx * q; b.v = 7.5 + Math.random() * 3; b.climb = 4.6 + Math.random() * 1.8;
  }
}
function pigeonReset() { for (const l of PIGEONS.grid.values()) for (const s of l) s.ep = -1; }
function updatePigeons(dt, px, pz) {
  const P = PIGEONS, M = P.mesh; if (!M) return;
  if (START.an) { P.flocks.length = 0; P.t = 0; pigeonReset(); for (const im of Object.values(M)) im.count = 0; return; }   // Startbild bleibt, wie es ist
  if ((P.t -= dt) <= 0) {
    P.t = 0.3; const ep = Math.floor(NOW / 240000), seed = MP.on ? 0 : P.seed;
    P.flocks = P.flocks.filter(f => f.birds.length && (f.up || Math.hypot(f.x - px, f.z - pz) < P.R + 25));
    for (const [k, l] of P.tiles) if (!tiles.has(k)) { P.tiles.delete(k); const w = new Set(l); for (const s of l) { const g = pigeonKey(s.x, s.z); P.grid.set(g, (P.grid.get(g) || []).filter(q => !w.has(q))); } }   // Kachel entladen
    pigeonNear(px, pz, P.R + 100, s => {
      const d = Math.hypot(s.x - px, s.z - pz); if (d > P.R) { if (d > P.R + 25) s.ep = -1; return false; }
      if (s.ep >= 0) return false; s.ep = ep;                                 // schon gewuerfelt: erst neu, wenn man weg war (nichts erscheint vor den Augen)
      if (pigeonRand(s.id, seed + ep) >= P.share[s.art] || P.flocks.length >= P.max) return false;
      if (s.art && !nb9(DENS.A, Math.floor(s.x / DENS.GC) * 100000 + Math.floor(s.z / DENS.GC))) return false;   // Landstrasse, Acker und Wald ohne Haeuser
      if (LEVG.size && surfAt(s.x, s.z, 1e3) - surfAt(s.x, s.z, -1e3) > 0.5) return false;   // nicht unter Bruecken
      const f = pigeonFlock(s, k => pigeonRand(s.id + k * 7919, seed + ep)); if (f.birds.length >= 3) P.flocks.push(f); return false;
    });
  }
  let ns = 0, nf = 0; const wm = new THREE.Vector3(), e = new THREE.Euler(), hx = -Math.sin(st.th) * st.v, hz = -Math.cos(st.th) * st.v;
  for (const f of P.flocks) {
    if (!f.up) {
      if (pigeonDanger(f, st.x, st.z, hx, hz)) pigeonStart(f, st.x, st.z);
      else for (const c of TRAFFIC.alle || TRAFFIC.cars) if (c.v > 1 && Math.abs(c.x - f.x) < 40 && Math.abs(c.z - f.z) < 40 && pigeonDanger(f, c.x, c.z, (c.dx || 0) * c.v, (c.dz || 0) * c.v, f.r + 2.5)) { pigeonStart(f, c.x, c.z); break; }
    } else f.age += dt;
    for (const b of f.birds) {
      let pitch = 0, bob = 0;
      if (!f.up || (b.delay -= dt) > 0) {   // am Boden: picken, ein paar Schritte trippeln, schauen
        if ((b.t -= dt) <= 0) { const r = Math.random(); b.act = r < 0.5 ? 1 : r < 0.75 ? 2 : 0; b.t = 0.8 + Math.random() * 2; b.th = b.h + (Math.random() - 0.5) * 2.4; if (Math.hypot(b.x - f.x, b.z - f.z) > f.r) b.th = Math.atan2(-(f.x - b.x), -(f.z - b.z)); }
        for (const q of PEDS.list) if (Math.abs(q.x - b.x) < 1.1 && Math.abs(q.z - b.z) < 1.1) { b.act = 3; b.t = 0.6; b.th = Math.atan2(-(b.x - q.x), -(b.z - q.z)); break; }   // Fussgaengern ausweichen
        if (b.act >= 2) {
          b.h += Math.atan2(Math.sin(b.th - b.h), Math.cos(b.th - b.h)) * Math.min(1, dt * 7); const v = (b.act === 3 ? 1.3 : 0.35) * dt, p = { x: b.x - Math.sin(b.h) * v, z: b.z - Math.cos(b.h) * v };
          const y = pigeonPlatz(f, p.x, p.z);   // nicht durch andere Tauben, Waende, Baeume oder Autos
          if (y === null || collide(p, 0.35) || f.birds.some(o => o !== b && Math.hypot(o.x - p.x, o.z - p.z) < 0.36 && Math.hypot(o.x - p.x, o.z - p.z) < Math.hypot(o.x - b.x, o.z - b.z))) b.act = 0; else { b.x = p.x; b.z = p.z; b.y = y; } b.ph += dt * (b.act === 3 ? 22 : 11); bob = Math.abs(Math.sin(b.ph)) * 0.012;
        } else if (b.act === 1) { b.ph += dt * 7; pitch = -0.75 * Math.max(0, Math.sin(b.ph)); }
        _q.setFromEuler(e.set(pitch, b.h, 0, 'YXZ')); _m4.compose(_v3.set(b.x, b.y + bob, b.z), _q, wm.setScalar(b.sc)); M.sit.setMatrixAt(ns, _m4); M.sit.setColorAt(ns++, b.col); continue;
      }
      // Flug: kraeftig steigen, bis ueber die Daecher nicht durch Waende, danach dreht der Schwarm gemeinsam ab
      b.sp = Math.min(1, b.sp + dt * 3.5); const high = b.y > 20, k = Math.min(1, dt * 3);
      if (high) { const c = Math.cos(f.turn * dt), q = Math.sin(f.turn * dt), x = b.tx; b.tx = x * c - b.tz * q; b.tz = b.tz * c + x * q; }
      b.vx += (b.tx * b.v - b.vx) * k; b.vz += (b.tz * b.v - b.vz) * k; b.vy += ((b.y > 32 ? 0.3 : b.climb) * b.sp - b.vy) * Math.min(1, dt * 6);
      const p = { x: b.x + b.vx * dt, z: b.z + b.vz * dt }; if (!high) collide(p, 0.45); b.x = p.x; b.z = p.z; b.y += b.vy * dt;
      const h = Math.atan2(-b.vx, -b.vz); b.h += Math.atan2(Math.sin(h - b.h), Math.cos(h - b.h)) * Math.min(1, dt * 8);
      b.ph += dt * (high ? 34 : 48); const up = Math.min(0.55, Math.atan2(b.vy, 9)), sz = b.sc * Math.max(0, Math.min(1, 14 - f.age)), fl = 0.25 + Math.sin(b.ph) * 0.95;   // am Ende in der Ferne ausblenden
      _q.setFromEuler(e.set(up, b.h, 0, 'YXZ')); _m4.compose(_v3.set(b.x, b.y, b.z), _q, wm.setScalar(sz)); M.fly.setMatrixAt(nf, _m4); M.fly.setColorAt(nf, b.col);
      for (const [im, s] of [[M.wL, -1], [M.wR, 1]]) { im.setMatrixAt(nf, _fm.copy(_m4).multiply(_fm2.makeRotationZ(s * fl).setPosition(s * 0.045, 0.165, -0.01))); im.setColorAt(nf, b.col); }
      nf++;
    }
    if (f.age > 14) f.birds.length = 0;
  }
  M.sit.count = ns; M.fly.count = M.wL.count = M.wR.count = nf;
  for (const im of Object.values(M)) if (im.count) { im.instanceMatrix.needsUpdate = true; if (im.instanceColor) im.instanceColor.needsUpdate = true; }
}

// ------------------------------------------------------------ Radverkehr (Muenster: sehr hoher Radanteil), auf Radwegen (OSM highway=cycleway) und am Fahrbahnrand, ohne Kollision
const BIKES = { list: [], max: 14, base: 14, cap: 18, lines: new Map(), mesh: null, nb: new Set() };   // v9k: 60 % von v9j; v9w5: max je nach Dichte
const FRAMECOL = ['#1d1f22', '#2a4d7a', '#7a2626', '#d9d9d6', '#3d5a3d', '#6b6b6b', '#1f5f5f', '#8a6d3b'];
function initBikes() {
  BIKES.nb = new Set(W.netnb || []);   // v9w5: Autobahn, Kraftfahrstrasse, bicycle=no/use_sidepath: keine Radfahrer
  // v9z15: Hollandrad (Muenster): tiefer Einstieg, Schutzbleche, Kettenkasten, Gepaecktraeger, Speichen; Fahrer mit Armen am Lenker und Haaren
  const N = Math.ceil(18 * REGLER.STUFEN.rad[4] * MITTE.mal('rad', 1)), wheel = new THREE.TorusGeometry(0.33, 0.026, 5, 20); wheel.rotateY(Math.PI / 2);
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
  const leg = MENGE.G.bein.clone().scale(1, 0.9, 1);
  const mk = (g, col) => { const m = new THREE.InstancedMesh(g, new THREE.MeshLambertMaterial({ vertexColors: true }), N); m.count = 0; m.frustumCulled = false; m.castShadow = true; scene.add(m); return m; };
  BIKES.mesh = { wheels: mk(wheels), frame: mk(frame), legL: mk(leg), legR: mk(leg) };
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
    if (MITTE.c > 0.3 && tries < 12 && Math.random() < 0.6 && !(e.zone ??= MITTE.linie(e.p, 0))) continue;   // Innenstadt: vor allem Prinzipalmarkt, Domplatz, Fussgaengerzonen
    const o = Object.assign(look, { e: i, s: Math.random() * e.L, dir: e.ow ? 1 : (Math.random() < 0.5 ? 1 : -1) });
    if (MITTE.c > 0.3 && rmin > 50) { const q = edgePos(e, o.s, o.dir, 0, {}), d = Math.hypot(q.x - px, q.z - pz); if (d < rmin || (d < 145 && MITTE.sicht(q.x, q.z))) continue; }   // nicht mitten im Bild
    return o;
  }
  return null;
}
function updateBikes(dt, px, pz) {
  const B = BIKES; if (!B.mesh) return;
  if (MP.on) B.list = REGLER.sieb(MP.verkehr.liste('rad', px, pz, REGLER.grenze('rad', B.cap * MITTE.mal('rad'))), 'rad', true);
  else { B.list = B.list.filter(b => MITTE.bleibt(b, px, pz, 300) && (!b.l || [...B.lines.values()].some(ls => ls.includes(b.l))));
  overMax(B.list, B.max, px, pz, 110); }
  let g = 0; while (!MP.on && B.list.length < B.max && g++ < (B.warm ? 2 : 30)) { const b = spawnBike(px, pz, B.warm ? MITTE.ring(170, 95) : 10, MITTE.ring(280, 205)); if (b) B.list.push(b); else break; }
  if (B.list.length >= B.max * 0.7) B.warm = true;
  if (START.an && START.dazu.length) B.list.length = 0;   // Radfahrer führen sonst durch die Streifenwagen-Formation
  const M = B.mesh, m = _m4, q = _q, v = _v3, e = new THREE.Euler(); let k = 0;
  for (const b of B.list) {
    const y = mustYield(b.x, b.z, 100); if (y) b.yt = 1 + Math.random() * 1.5; else if (b.yt > 0) b.yt -= dt;   // v9k: frueher (vorher 55 m); v9z34: Befehle standen hinter dem Kommentar
    const yl = y || b.yt > 0, kn = knockStep(b, dt); if (b.cv === undefined) b.cv = b.v;
    if (MP.on) b.cv = MP.verkehr.gehen(b, dt, yl || kn, kn); else { b.cv += Math.max(-3.5 * dt, Math.min(1.2 * dt, (yl ? 0 : MITTE.hinter(b, B.list) ? b.v * 0.55 : b.v) - b.cv)); if (kn) b.cv = 0; }
    b.ph += dt * b.cv * 1.6; const neu = b.gh === undefined;
    let by = 0;
    if (b.l) {
      if (!MP.on) b.s += b.cv * dt * b.dir;
      if (b.s > b.l.len || b.s < 0) { b.dir *= -1; b.s = Math.max(0, Math.min(b.l.len, b.s)); }
      const l = b.l, a = b.s + 0.5 * b.dir, um = a > l.len || a < 0;   // Vorderrad ist an der Wende schon auf dem Rueckweg
      glLinie(l, um ? (a < 0 ? -a : 2 * l.len - a) : a, um ? -b.dir : b.dir, Math.min(2.2, l.len / 2), 0.55, _ep);   // rechts fahren
      if (LEVG.size) by = surfAt(_ep.x, _ep.z, l[0] < 0 ? 1e3 : -1e3);
    } else {
      const { E } = TRAFFIC.net; if (!MP.on) { b.s += b.cv * dt; glVoraus(b, 20, (i, j) => E[j].v <= 16 && !BIKES.nb.has(j) && !E[j].lg); }
      const yo0 = b.yo || 0; b.yo = yo0 + Math.max(-0.6 * dt, Math.min(0.6 * dt, (yl ? 0.35 : 0) - yo0));
      if (!neu) b.sa = SZ.seite(b, b.sa || 0, dt, true); glBahn(b.f || b, b.i, b.s + 0.5, 6, e => (e.ow ? e.cw / 2 - 0.8 : e.cw / 2 - 0.7) + b.yo + (b.sa || 0), _ep); by = _ep.y;
    }
    glZiehen(b, _ep, 1.05, 0.5, dt); if (!kn) b.h = b.gh;
    b.gy = neu || Math.abs(by - b.gy) > 2 ? by : b.gy + (by - b.gy) * Math.min(1, dt * 10); by = b.gy;
    b.x = _ep.x + (b.kx || 0); b.z = _ep.z + (b.kz || 0);
    q.setFromAxisAngle(_ay, b.h); m.compose(v.set(b.x, 0.1 + by, b.z), q, _one); fallMat(m, b, b.x, by, b.z, true);
    M.wheels.setMatrixAt(k, m); M.frame.setMatrixAt(k, m); if (!b.mT) { b.mT = new THREE.Matrix4(); b.mK = new THREE.Matrix4(); } b.mT.copy(m); b.mK.copy(m).multiply(_mRad);
    M.frame.setColorAt(k, b.frame); M.legL.setColorAt(k, b.pants); M.legR.setColorAt(k, b.pants);
    const sw = Math.sin(b.ph) * 0.45;
    for (const [leg, s, side] of [[M.legL, sw, -0.11], [M.legR, -sw, 0.11]]) {
      q.setFromEuler(e.set(0.35 + s, b.h, 0, 'YXZ')); const hx = Math.cos(b.h) * side, hz = -Math.sin(b.h) * side;
      // Huefte ueber dem Sattel
      m.compose(v.set(b.x + hx - Math.sin(b.h) * -0.17, 0.1 + by + 1.02, b.z + hz - Math.cos(b.h) * -0.17), q, _one); fallMat(m, b, b.x, by, b.z, true); leg.setMatrixAt(k, m);
    }
    k++;
  }
  for (const im of Object.values(M)) { im.count = k; teilweise(im); }
  MENGE.melden('rad', B.list);
}

// ------------------------------------------------------------ Ladenschilder mit echten Namen (OSM) an den Fassaden
const SHOPSIGN = { pool: [], cache: new Map() };
const SIGNSTYLE = { shop: ['#262b33', '#ffffff'], restaurant: ['#4a1f1c', '#f6e7c8'], cafe: ['#3d2b1f', '#f3e3c6'], bar: ['#1d1a2e', '#f2d27a'], pub: ['#1f3324', '#f2d27a'],
  fast_food: ['#b3261e', '#ffffff'], ice_cream: ['#f3efe6', '#a3324f'], bank: ['#173f78', '#ffffff'], pharmacy: ['#ffffff', '#c8102e'], hotel: ['#14213d', '#e6c36a'],
  cinema: ['#111', '#ffd23f'], theatre: ['#2a1630', '#f0e0c0'], nightclub: ['#0c0c12', '#ff4fb0'], biergarten: ['#1f3324', '#f2d27a'],
  police: ['#1f4e9c', '#ffffff'], police_stone: ['#d6ccb4', '#7d7768'], court: ['#f2f1ec', '#1f2a36'] };   // v9z34 Wachen: blaues POLIZEI-Schild, Schriftzug am Vordach (Innenstadt); 28.12. Schild Gerichtszentrum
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
  while (SHOPSIGN.pool.length < near.length) { const m = new THREE.Mesh(signGeo, new THREE.MeshLambertMaterial({ side: THREE.FrontSide, emissive: '#ffffff', emissiveIntensity: 0.55, transparent: true, alphaTest: 0.03 })); scene.add(m); SHOPSIGN.pool.push(m); }
  SHOPSIGN.pool.forEach((m, i) => {
    const e = near[i], p = e && SCHILDER.laden(e[1]); m.visible = !!p; if (!p) return; const [x, , , name, cat] = e[1];   // p: [x, y, z, Drehung, Breite, Höhe] an der Wand
    if (m.userData.key !== name + x) { m.material.map = m.material.emissiveMap = LOKALE.tafel(e[1], p[4] / p[5], SHOPSIGN.pool) || shopTexFor(name, cat, p[4] * 0.55 / p[5]); m.material.needsUpdate = true; m.userData.key = name + x; }
    m.position.set(p[0], p[1], p[2]); m.rotation.set(0, p[3], 0); m.scale.set(p[4], p[5], 1);
  });
}

// v9o: Hausnummernschilder an der Fassade. Lage = amtliche Adresse (LoD2-Gebaeude, sonst OSM), Punkt an der Fassade zur Strasse;
// der Platz an der Wand kommt aus schilder.js. Nur die naechsten 36 im Umkreis von 55 m, Pool mit eigenen Canvas.
const HNR = { pool: [], byKey: new Map(), si: null, geo: new THREE.PlaneGeometry(0.56, 0.42) };
function hnrDraw(m, nr) {
  const c = m.userData.cv, g = c.getContext('2d');
  g.fillStyle = '#1d3f8f'; g.fillRect(0, 0, 128, 96); g.strokeStyle = '#f4f6f8'; g.lineWidth = 5; g.strokeRect(7, 7, 114, 82);
  g.fillStyle = '#f4f6f8'; let fs = 56; g.font = `bold ${fs}px sans-serif`;
  while (g.measureText(nr).width > 100 && fs > 24) { fs -= 4; g.font = `bold ${fs}px sans-serif`; }
  g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(nr, 64, 51); m.material.map.needsUpdate = true;
}
function hnrStrasse(name, x, z) {   // naechster Punkt auf der Achse der Adressstrasse
  if (!HNR.si) { HNR.si = new Map(); W.streets.forEach((s, i) => { const l = HNR.si.get(s.n); if (l) l.push(i); else HNR.si.set(s.n, [i]); }); }
  let bq = null, bd = 1e18; for (const si of HNR.si.get(name) || []) { const q = nearestOnStreet(si, x, z), d = (q[0] - x) ** 2 + (q[1] - z) ** 2; if (d < bd) { bd = d; bq = q; } } return bd >= 1 ? bq : null;
}
function hnrNachbarn(name, x, z) {
  const L = [], a = Math.floor(x / 50), b = Math.floor(z / 50); for (let i = a - 1; i <= a + 1; i++) for (let j = b - 1; j <= b + 1; j++) for (const e of addrGrid.get(i * 100000 + j) || []) if (e[0] === name && Math.abs(e[2] - x) + Math.abs(e[3] - z) < 70) L.push([e[1], e[2], e[3]]); return L;
}
SCHILDER.init({ tiles, MATS, W: () => W, ort: () => [st.x, st.z], strasse: hnrStrasse, nummern: hnrNachbarn });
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
  for (const [, e] of near) { if (want.size >= 36) break; const p = SCHILDER.nummer(e[0], e[1], e[2], e[3]); if (p) want.set(e[0] + '|' + e[1], [e[1], p]); }
  for (const [k, m] of HNR.byKey) if (!want.has(k)) { m.visible = false; m.userData.key = null; HNR.byKey.delete(k); }
  for (const [k, [nr, p]] of want) {
    if (HNR.byKey.has(k)) continue;
    let m = HNR.pool.find(q => !q.userData.key);
    if (!m) {
      const cv = document.createElement('canvas'); cv.width = 128; cv.height = 96; const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 4;
      m = new THREE.Mesh(HNR.geo, new THREE.MeshBasicMaterial({ map: tx })); m.userData.cv = cv; scene.add(m); HNR.pool.push(m);
    }
    m.userData.key = k; HNR.byKey.set(k, m); hnrDraw(m, nr); m.position.set(p[0], p[1], p[2]); m.rotation.set(0, p[3], 0); m.scale.set(p[4] / 0.56, p[5] / 0.42, 1); m.visible = true;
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
  };
  if (by.has('F:shelter')) HALT.haeuschen(by.get('F:shelter'), inst);
  for (const [k, list] of by) { if (!k.startsWith('F:') || !G[k]) continue; const im = inst(G[k], V, list); im.castShadow = true; }
}

// ------------------------------------------------------------ Kachel-Streaming
function tileCenter(i, j) { return [W.x0 + (i + 0.5) * W.tile, W.z0 - (j + 0.5) * W.tile]; }
function updateTiles(px, pz) {
  const neu = [];
  for (const [i, j] of W.tiles) {
    const key = `t_${i}_${j}`; const [cx, cz] = tileCenter(i, j); const d = Math.hypot(cx - px, cz - pz);
    const t = tiles.get(key);
    if (d < GFX.load && !t) neu.push([d, key, i, j]);
    else if (d > GFX.drop && t && t.obj) {
      LEISTUNG.weg(t.obj); scene.remove(t.obj); t.obj.traverse(o => { if (o.isInstancedMesh) o.dispose(); else if (o.isMesh) o.geometry.dispose(); }); tiles.delete(key); PEDS.lines.delete(key); BIKES.lines.delete(key);
    }
  }
  let frei = 4; for (const t of tiles.values()) if (t.loading) frei--;
  if (neu.length && frei > 0) {
    neu.sort((a, b) => a[0] - b[0]);
    for (const [, key, i, j] of neu.slice(0, frei)) {
      tiles.set(key, { loading: true });
      loadTile(key, i, j).then(obj => {
        const cur = tiles.get(key); if (!cur) return; cur.obj = obj; cur.loading = false; const [x, z] = tileCenter(i, j); LEISTUNG.dazu(obj, START.an || Math.hypot(x - camera.position.x, z - camera.position.z) < 800); updateTiles(st.x, st.z);
      }).catch(e => { console.error('Kachel', key, String(e && e.stack || e)); tileErr++; setTimeout(() => tiles.delete(key), 3000); });
    }
  }
}

// ------------------------------------------------------------ Streifenwagen
// v9z29 (Nutzer 22.12. 23:04): Front/Motorhaube des Streifenwagens aus dem vom Nutzer ueberarbeiteten Modell Vito-Frontfix-v2.glb
// (Objekt Motorhaube_Front, 878 Dreiecke). pos in 0,1 mm [Breite, Hoehe, Laenge ab Wagenmitte], nor/uv in 1/32767, idx je Bucket
// (n = [Bucket, Anzahl Indizes]); col/em = Fronttextur und Leuchtmaske. Erzeugt mit tools/vito_export/daten_aus_glb.py.
const VITO_FRONT = { n: [[0, 54], [1, 1668], [3, 696], [4, 162], [5, 54]],
  pos: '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',
  nor: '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',
  uv: 'AEBmGUd5ZhkAQGwTR3lsE3V8Zhl1fGwTZhkGFWYZSRhsEwYVbBNJGGYZhElsExZHZhkkTGwT2EmOemYZJXhmGZV7bBOzeGwTPXJmGZlxbBMeWWYZR1lsEwBAZhkAQGwTAECxDkd5sQ51fLEOsQ4GFbEOSRixDuxEsQ6uR5V7sQ6zeLEOmXGxDkdZsQ4AQLEOAED1Ckd59Qp1fPUK9QoGFfUKSRj1CnpD9Qo8RpV79QqzePUKmXH1CkdZ9QoAQPUK/0ZVDQBAChAAQFUN/0YKEABAqhb/RqoWAEAAJP9GACQAQAAo/0YAKABAADj/RgA4AEAAPP9GADwAQFVB/0ZVQQBAqlD/RqpQAED/Xf9G/10AQFVp/0ZVaQBAzHD/RoZwf05VDX9OChB/TqoWf04AJH9OACh/TgA4f04APH9OVUF/TqpQf07/XX9OVWl/Tjxw/1FVDf9RChD/UaoW/1EAJP9RACj/UQA4/1EAPP9RVUH/UapQ/1H/Xf9RVWn/URlwM1RVDTNUChAzVKoWM1QAJDNUACgzVAA4M1QAPDNUVUEzVKpQM1T/XTNUVWkzVANw/1ZVDf9WChD/VqoW/1YAJP9WACj/VgA4/1YAPP9WVUH/VqpQ/1b/Xf9WVWn/Vudvf1hVDX9YChB/WKoWf1gAJH9YACh/WAA4f1gAPH9YVUF/WKpQf1j/XX9YVWl/WNlvjF1VDYxdChCMXaoWjF0AJIxdACiMXQA4jF0APIxdVUGMXapQjF3/XYxdVWmMXaZvGWNVDRljChAZY6oWGWMAJBljACgZYwA4GWMAPBljVUEZY6pQGWP/XRljVWkZY29v/2dVDf9nChD/Z6oW/2cAJP9nACj/ZwA4/2cAPP9nVUH/Z6pQ/2f/Xf9nVWn/Zz9vTGxVDUxsChBMbKoWTGwAJExsAChMbAA4TGwAPExsVUFMbKpQTGz/XUxsVWlMbBRvzHBVDcxwChDMcKoWzHAAJMxwACjMcAA4zHAAPMxwVUHMcKpQzHD/XcxwVWnMcOduv3VVDb91ChC/daoWv3UAJL91ACi/dQA4v3UAPL91VUG/dapQv3X/Xb91VWm/dbZu2X1VDdl9ChDZfaoW2X1mbgBA1Qf1SNkHj1LgBwpX5gfaWesHcF3yB1tf9gfCZQUIzGwjCI5yVggqd6EIr3oeCdx8zwnCffUKAECABvVIgAaPUoAGCleABtpZgAZwXYAGW1+ABsJlgAbMbIAGjnKABip3gAavelQH3HywCABAgAb1SIAGj1KABgpXgAbaWYAGcF2ABltfgAbCZYAGzGyABo5ygAYqd4AGr3qABtx8GQgAQIAG9UiABo9SgAYKV4AG2lmABnBdgAZbX4AGwmWABsxsgAaOcoAGKneABq96gAbcfNkHzFz4B3J4VghtdsQGKnOABuRugAaMaYAGBWOABhVdgAZNW4AG+leABl5VgAY2UYAGT0iABgBAgAa4BmYZuAZsE4oDZhmKA2wTk2wGFZlmSRiZZgYVk2xJGJlmhEmTbBZHmWYkTJNs2ElqBGwT2gdmGXEFZhlMB2wTwg1mGWYObBPhJmYZuCZsE7gGsQ6KA7EOTnEGFU5xSRhOcexETnGuR2oEsQ5MB7EOZg6xDrgmsQ64BvUKigP1Cgp1BhUKdUkYCnV6Qwp1PEZqBPUKTAf1CmYO9Qq4JvUKADlVDQA5ChAAOaoWADkAJAA5ACgAOQA4ADkAPAA5VUEAOapQADn/XQA5VWkAOYZwgDFVDYAxChCAMaoWgDEAJIAxACiAMQA4gDEAPIAxVUGAMapQgDH/XYAxVWmAMTxwAC5VDQAuChAALqoWAC4AJAAuACgALgA4AC4APAAuVUEALqpQAC7/XQAuVWkALhlwzCtVDcwrChDMK6oWzCsAJMwrACjMKwA4zCsAPMwrVUHMK6pQzCv/XcwrVWnMKwNwAClVDQApChAAKaoWACkAJAApACgAKQA4ACkAPAApVUEAKapQACn/XQApVWkAKedvgCdVDYAnChCAJ6oWgCcAJIAnACiAJwA4gCcAPIAnVUGAJ6pQgCf/XYAnVWmAJ9lvcyJVDXMiChBzIqoWcyIAJHMiAChzIgA4cyIAPHMiVUFzIqpQcyL/XXMiVWlzIqZv5hxVDeYcChDmHKoW5hwAJOYcACjmHAA45hwAPOYcVUHmHKpQ5hz/XeYcVWnmHG9vABhVDQAYChAAGKoWABgAJAAYACgAGAA4ABgAPAAYVUEAGKpQABj/XQAYVWkAGD9vsxNVDbMTChCzE6oWsxMAJLMTACizEwA4sxMAPLMTVUGzE6pQsxP/XbMTVWmzExRvMw9VDTMPChAzD6oWMw8AJDMPACgzDwA4Mw8APDMPVUEzD6pQMw//XTMPVWkzD+duQApVDUAKChBACqoWQAoAJEAKAChACgA4QAoAPEAKVUFACqpQQAr/XUAKVWlACrZuJgJVDSYCChAmAqoWJgJmbgo32QdwLeAH9SjmByUm6wePIvIHpCD2Bz0aBQgzEyMIcQ1WCNUIoQhQBR4JIwPPCT0C9QoKN4AGcC2ABvUogAYlJoAGjyKABqQggAY9GoAGMxOABnENgAbVCIAGUAVUByMDsAgKN4AGcC2ABvUogAYlJoAGjyKABqQggAY9GoAGMxOABnENgAbVCIAGUAWABiMDGQgKN4AGcC2ABvUogAYlJoAGjyKABqQggAY9GoAGMxOABnENgAbVCIAGUAWABiMD2QczI/gHjQdWCJIJxAbVDIAGGxGABnMWgAb6HIAG6iKABrIkgAYFKIAGoSqABskugAawN4AG',
  idx: 'FwEYARkBFwEaARgBGgEbARgBGgEcARsBHAEdARsBHAEeAR0BKQEaARcBKQEqARoBKgEcARoBKgErARwBKwEeARwBKwEsAR4BMwEqASkBMwE0ASoBNAErASoBNAE1ASsBNQEsASsBNQE2ASwBMAAxADIAMAAzADEAMwA0ADEAMwA1ADQANQA2ADQANQA3ADYANwA4ADYANwA5ADgAOQA6ADgAOQA7ADoAOwA8ADoAOwA9ADwAPQA+ADwAPQA/AD4APwBAAD4APwBBAEAAQQBCAEAAQQBDAEIAQwBEAEIAQwBFAEQARQBGAEQARQBHAEYASAAzADAASABJADMASQA1ADMASQBKADUASgA3ADUASgBLADcASwA5ADcASwBMADkATAA7ADkATABNADsATQA9ADsATQBOAD0ATgA/AD0ATgBPAD8ATwBBAD8ATwBQAEEAUABDAEEAUABRAEMAUQBFAEMAUQBSAEUAUgBHAEUAUgBTAEcAVABJAEgAVABVAEkAVQBKAEkAVQBWAEoAVgBLAEoAVgBXAEsAVwBMAEsAVwBYAEwAWABNAEwAWABZAE0AWQBOAE0AWQBaAE4AWgBPAE4AWgBbAE8AWwBQAE8AWwBcAFAAXABRAFAAXABdAFEAXQBSAFEAXQBeAFIAXgBTAFIAXgBfAFMAYABVAFQAYABhAFUAYQBWAFUAYQBiAFYAYgBXAFYAYgBjAFcAYwBYAFcAYwBkAFgAZABZAFgAZABlAFkAZQBaAFkAZQBmAFoAZgBbAFoAZgBnAFsAZwBcAFsAZwBoAFwAaABdAFwAaABpAF0AaQBeAF0AaQBqAF4AagBfAF4AagBrAF8AbABhAGAAbABtAGEAbQBiAGEAbQBuAGIAbgBjAGIAbgBvAGMAbwBkAGMAbwBwAGQAcABlAGQAcABxAGUAcQBmAGUAcQByAGYAcgBnAGYAcgBzAGcAcwBoAGcAcwB0AGgAdABpAGgAdAB1AGkAdQBqAGkAdQB2AGoAdgBrAGoAdgB3AGsAeABtAGwAeAB5AG0AeQBuAG0AeQB6AG4AegBvAG4AegB7AG8AewBwAG8AewB8AHAAfABxAHAAfAB9AHEAfQByAHEAfQB+AHIAfgBzAHIAfgB/AHMAfwB0AHMAfwCAAHQAgAB1AHQAgACBAHUAgQB2AHUAgQCCAHYAggB3AHYAggCDAHcAhAB5AHgAhACFAHkAhQB6AHkAhQCGAHoAhgB7AHoAhgCHAHsAhwB8AHsAhwCIAHwAiAB9AHwAiACJAH0AiQB+AH0AiQCKAH4AigB/AH4AigCLAH8AiwCAAH8AiwCMAIAAjACBAIAAjACNAIEAjQCCAIEAjQCOAIIAjgCDAIIAjgCPAIMAkACFAIQAkACRAIUAkQCGAIUAkQCSAIYAkgCHAIYAkgCTAIcAkwCIAIcAkwCUAIgAlACJAIgAlACVAIkAlQCKAIkAlQCWAIoAlgCLAIoAlgCXAIsAlwCMAIsAlwCYAIwAmACNAIwAmACZAI0AmQCOAI0AmQCaAI4AmgCPAI4AmgCbAI8AnACRAJAAnACdAJEAnQCSAJEAnQCeAJIAngCTAJIAngCfAJMAnwCUAJMAnwCgAJQAoACVAJQAoAChAJUAoQCWAJUAoQCiAJYAogCXAJYAogCjAJcAowCYAJcAowCkAJgApACZAJgApAClAJkApQCaAJkApQCmAJoApgCbAJoApgCnAJsAqACdAJwAqACpAJ0AqQCeAJ0AqQCqAJ4AqgCfAJ4AqgCrAJ8AqwCgAJ8AqwCsAKAArAChAKAArACtAKEArQCiAKEArQCuAKIArgCjAKIArgCvAKMArwCkAKMArwCwAKQAsAClAKQAsACxAKUAsQCmAKUAsQCyAKYAsgCnAKYAsgCzAKcAtACpAKgAtAC1AKkAtQCqAKkAtQC2AKoAtgCrAKoAtgC3AKsAtwCsAKsAtwC4AKwAuACtAKwAuAC5AK0AuQCuAK0AuQC6AK4AugCvAK4AugC7AK8AuwCwAK8AuwC8ALAAvACxALAAvAC9ALEAvQCyALEAvQC+ALIAvgCzALIAvgC/ALMAwAC1ALQAwADBALUAwQC2ALUAwQDCALYAwgC3ALYAwgDDALcAwwC4ALcAwwDEALgAxAC5ALgAxADFALkAxQC6ALkAxQDGALoAxgC7ALoAxgDHALsAxwC8ALsAxwDIALwAyAC9ALwAyADJAL0AyQC+AL0AyQDKAL4AygC/AL4AygDLAL8AzADBAMAAzADNAMEAzQDCAMEAzQDOAMIAzgDDAMIAzgDEAMMAzgDFAMQAzgDGAMUAzgDHAMYAzgDIAMcAzgDJAMgAzgDKAMkAzgDLAMoAzgDPAMsAMgAxADsBMQA8ATsBMQA0ADwBNAA9ATwBNAA2AD0BNgA+AT0BNgA4AD4BOAA/AT4BOAA6AD8BOgBAAT8BOgA8AEABPABBAUABPAA+AEEBPgBCAUEBPgBAAEIBQABDAUIBQABCAEMBQgBEAUMBQgBEAEQBRABFAUQBRABGAEUBRgBGAUUBOwE8AUcBPAFIAUcBPAE9AUgBPQFJAUgBPQE+AUkBPgFKAUkBPgE/AUoBPwFLAUoBPwFAAUsBQAFMAUsBQAFBAUwBQQFNAUwBQQFCAU0BQgFOAU0BQgFDAU4BQwFPAU4BQwFEAU8BRAFQAU8BRAFFAVABRQFRAVABRQFGAVEBRgFSAVEBRwFIAVMBSAFUAVMBSAFJAVQBSQFVAVQBSQFKAVUBSgFWAVUBSgFLAVYBSwFXAVYBSwFMAVcBTAFYAVcBTAFNAVgBTQFZAVgBTQFOAVkBTgFaAVkBTgFPAVoBTwFbAVoBTwFQAVsBUAFcAVsBUAFRAVwBUQFdAVwBUQFSAV0BUgFeAV0BUwFUAV8BVAFgAV8BVAFVAWABVQFhAWABVQFWAWEBVgFiAWEBVgFXAWIBVwFjAWIBVwFYAWMBWAFkAWMBWAFZAWQBWQFlAWQBWQFaAWUBWgFmAWUBWgFbAWYBWwFnAWYBWwFcAWcBXAFoAWcBXAFdAWgBXQFpAWgBXQFeAWkBXgFqAWkBXwFgAWsBYAFsAWsBYAFhAWwBYQFtAWwBYQFiAW0BYgFuAW0BYgFjAW4BYwFvAW4BYwFkAW8BZAFwAW8BZAFlAXABZQFxAXABZQFmAXEBZgFyAXEBZgFnAXIBZwFzAXIBZwFoAXMBaAF0AXMBaAFpAXQBaQF1AXQBaQFqAXUBagF2AXUBawFsAXcBbAF4AXcBbAFtAXgBbQF5AXgBbQFuAXkBbgF6AXkBbgFvAXoBbwF7AXoBbwFwAXsBcAF8AXsBcAFxAXwBcQF9AXwBcQFyAX0BcgF+AX0BcgFzAX4BcwF/AX4BcwF0AX8BdAGAAX8BdAF1AYABdQGBAYABdQF2AYEBdgGCAYEBdwF4AYMBeAGEAYMBeAF5AYQBeQGFAYQBeQF6AYUBegGGAYUBegF7AYYBewGHAYYBewF8AYcBfAGIAYcBfAF9AYgBfQGJAYgBfQF+AYkBfgGKAYkBfgF/AYoBfwGLAYoBfwGAAYsBgAGMAYsBgAGBAYwBgQGNAYwBgQGCAY0BggGOAY0BgwGEAY8BhAGQAY8BhAGFAZABhQGRAZABhQGGAZEBhgGSAZEBhgGHAZIBhwGTAZIBhwGIAZMBiAGUAZMBiAGJAZQBiQGVAZQBiQGKAZUBigGWAZUBigGLAZYBiwGXAZYBiwGMAZcBjAGYAZcBjAGNAZgBjQGZAZgBjQGOAZkBjgGaAZkBjwGQAZsBkAGcAZsBkAGRAZwBkQGdAZwBkQGSAZ0BkgGeAZ0BkgGTAZ4BkwGfAZ4BkwGUAZ8BlAGgAZ8BlAGVAaABlQGhAaABlQGWAaEBlgGiAaEBlgGXAaIBlwGjAaIBlwGYAaMBmAGkAaMBmAGZAaQBmQGlAaQBmQGaAaUBmgGmAaUBmwGcAacBnAGoAacBnAGdAagBnQGpAagBnQGeAakBngGqAakBngGfAaoBnwGrAaoBnwGgAasBoAGsAasBoAGhAawBoQGtAawBoQGiAa0BogGuAa0BogGjAa4BowGvAa4BowGkAa8BpAGwAa8BpAGlAbABpQGxAbABpQGmAbEBpgGyAbEBpwGoAbMBqAG0AbMBqAGpAbQBqQG1AbQBqQGqAbUBqgG2AbUBqgGrAbYBqwG3AbYBqwGsAbcBrAG4AbcBrAGtAbgBrQG5AbgBrQGuAbkBrgG6AbkBrgGvAboBrwG7AboBrwGwAbsBsAG8AbsBsAGxAbwBsQG9AbwBsQGyAb0BsgG+Ab0BswG0Ab8BtAHAAb8BtAG1AcABtQHBAcABtQG2AcEBtgHCAcEBtgG3AcIBtwHDAcIBtwG4AcMBuAHEAcMBuAG5AcQBuQHFAcQBuQG6AcUBugHGAcUBugG7AcYBuwHHAcYBuwG8AccBvAHIAccBvAG9AcgBvQHJAcgBvQG+AckBvgHKAckBvwHAAcsBwAHMAcsBwAHBAcwBwQHNAcwBwQHCAc0BwgHDAc0BwwHEAc0BxAHFAc0BxQHGAc0BxgHHAc0BxwHIAc0ByAHJAc0ByQHKAc0BygHOAc0BDgAPABAADwARABAADwASABEAEgATABEAEgAUABMAFAAVABMAFAAWABUAFgAXABUAEAARAB8AEQAgAB8AEQATACAAEwAhACAAEwAVACEAFQAiACEAFQAXACIAFwAjACIAHwAgACsAIAAsACsAIAAhACwAIQAtACwAIQAiAC0AIgAuAC0AIgAjAC4AIwAvAC4A0ADRAC8A0QDSAC8A0gAuAC8A0gDTAC4A0wDUAC4A1ADVAC4A1QAtAC4A1QDWAC0A1gDXAC0A1wDYAC0A2AAsAC0A2ADZACwA2QDaACwA2gDbACwA2wArACwA2wDcACsA3ADdACsA3gDRANAA3gDfANEA3wDSANEA3wDgANIA4ADTANIA4ADhANMA4QDUANMA4QDiANQA4gDVANQA4gDjANUA4wDWANUA4wDkANYA5ADXANYA5ADlANcA5QDYANcA5QDmANgA5gDZANgA5gDnANkA5wDaANkA5wDoANoA6ADbANoA6ADpANsA6QDcANsA6QDqANwA3ADqAN0A6wDfAN4A6wDsAN8A7ADgAN8A7ADtAOAA7QDhAOAA7QDuAOEA7gDiAOEA7gDvAOIA7wDjAOIA7wDwAOMA8ADkAOMA8ADxAOQA8QDlAOQA8QDyAOUA8gDmAOUA8gDzAOYA8wDnAOYA8wD0AOcA9ADoAOcA9AD1AOgA9QDpAOgA9QD2AOkA9gDqAOkA9gD3AOoA6gD3AN0A+ADsAOsA+AD5AOwA+QDtAOwA+QD6AO0A+gDuAO0A+gD7AO4A+wDvAO4A+wD8AO8A/ADwAO8A/AD9APAA/QDxAPAA/QD+APEA/gDyAPEA/gD/APIA/wDzAPIA/wAAAfMAAAH0APMAAAEBAfQAAQH1APQAAQECAfUAAgH2APUAAgEDAfYAAwH3APYAAwEEAfcA9wAEAd0AHwEgASEBHwEiASABIgEjASABIgEkASMBJAElASMBJAEmASUBJgEWACUBJgEXABYALQEiAR8BLQEuASIBLgEkASIBLgEvASQBLwEmASQBLwEwASYBMAEXACYBMAEjABcANwEuAS0BNwE4AS4BOAEvAS4BOAE5AS8BOQEwAS8BOQE6ATABOgEjADABOgEvACMALwDPAdAALwDQAc8BLwA6AdABOgHRAdABOgHSAdEBOgHTAdIBOgE5AdMBOQHUAdMBOQHVAdQBOQHWAdUBOQE4AdYBOAHXAdYBOAHYAdcBOAHZAdgBOAE3AdkBNwHaAdkBNwHbAdoB0ADPAd4AzwHcAd4AzwHQAdwB0AHdAdwB0AHRAd0B0QHeAd0B0QHSAd4B0gHfAd4B0gHTAd8B0wHgAd8B0wHUAeAB1AHhAeAB1AHVAeEB1QHiAeEB1QHWAeIB1gHjAeIB1gHXAeMB1wHkAeMB1wHYAeQB2AHlAeQB2AHZAeUB2QHmAeUB2QHaAeYB2gHnAeYB2wHnAdoB3gDcAesA3AHoAesA3AHdAegB3QHpAegB3QHeAekB3gHqAekB3gHfAeoB3wHrAeoB3wHgAesB4AHsAesB4AHhAewB4QHtAewB4QHiAe0B4gHuAe0B4gHjAe4B4wHvAe4B4wHkAe8B5AHwAe8B5AHlAfAB5QHxAfAB5QHmAfEB5gHyAfEB5gHnAfIB5wHzAfIB2wHzAecB6wDoAfgA6AH0AfgA6AHpAfQB6QH1AfQB6QHqAfUB6gH2AfUB6gHrAfYB6wH3AfYB6wHsAfcB7AH4AfcB7AHtAfgB7QH5AfgB7QHuAfkB7gH6AfkB7gHvAfoB7wH7AfoB7wHwAfsB8AH8AfsB8AHxAfwB8QH9AfwB8QHyAf0B8gH+Af0B8gHzAf4B8wH/Af4B2wH/AfMBAAABAAIAAQADAAIAAQAEAAMABAAFAAMAAgADABgAAwAZABgAAwAFABkABQAaABkAGAAZACQAGQAlACQAGQAaACUAGgAmACUABQEkACUABQElAAYBBQEGAQcBBQEHAQgBBQEIAQkBBQEJAQoBBQEKAQsBBQELAQwBBQEMAQ0BBQENAQ4BBQEOAQ8BBQEPARABBQEQAREBBQERARIBBQESASQAAgATAQAAAgAUARMBFAEVARMBFAEWARUBGAAUAQIAGAAnARQBJwEWARQBJwEoARYBJAAnARgAJAAxAScBMQEoAScBMQEyASgBMQEkAAACAQIxAQACAgIBAgACAwICAgACBAIDAgACBQIEAgACBgIFAgACBwIGAgACCAIHAgACCQIIAgACCgIJAgACCwIKAgACDAILAgACEgEMAgACJAASAQACBgAHAAgABwAJAAgABwAKAAkACgALAAkACgAMAAsADAANAAsACAAJABsACQAcABsACQALABwACwAdABwACwANAB0ADQAeAB0AGwAcACcAHAAoACcAHAAdACgAHQApACgAHQAeACkAHgAqACkA',
  col: 'data:image/png;base64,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',
  em: 'data:image/png;base64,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AAAgAAAAAQAACAAAQAAAAAIAABAAAIAAAAAEAAAgAAAAAQAACAAAEAAAgAAAAAQAACAAAAABAAAIAABAAAAAAgAAEAAAgAAAAAQAACAAAAABAAAIAABAAAAAAgAAEAAAIAAAAAEAAAgAAEAAAAACAAAQAACAAAAABAAAIAAAAAEAAAgAAEAAAAACAAAQAACAAAAABAAAIAAAAAEAAAIAABAAAIAAAAAEAAAgAAAAAQAACAAAQAAAAAIAABAAAIAAAAAEAAAgAAAAAQAACAAAQAAAAAIAAAQAACAAAAABAAAIAABAAAAAAgAAEAAAgAAAAAQAACAAAAABAAAIAABAAAAAAgAAEAAAgAAAAAQAAAgAAEAAAAACAAAQAACAAAAABAAAIAAAAAEAAAgAAEAAAAACAAAQAACAAAAABAAAIAAAAAEAAAgAABAAAIAAAAAEAAAgAAAAAQAACAAAQAAAAAIAABAAAIAAAAAEAAAgAAAAAQAACAAAQAAAAAIAABAAACAAAAABAAAIAABAAAAAAgAAEAAAgAAAAAQAACAAAAABAAAIAABAAAAAAgAAEAAAgAAAAAQAACAAAAABAAACAAAQAACAAAAABAAAIAAAAAEAAAgAAEAAAAACAAAQAACAAAAABAAAIAAAAAEAAAgAAEAAAAACAAAEAAAgAAAAAQAACAAAQAAAAAIAABAAAIAAAAAEAAAgAAAAAQAACAAAQAAAAAIAABAAAIAAAAAEAAAIAABAAAAAAgAAEAAAgAAAAAQAACAAAAABAAAIAABAAAAAAgAAEAAAgAAAAAQAACAAAAABAAAIAAAQAACAAAAABAAAIAAAAAEAAAgAAEAAAAACAAAQAACAAAAABAAAIAAAAAEAAAgAAEAAAAACAAAQAAAgAAAAAQAACAAAQAAAAAIAABAAAIAAAAAEAAAgAAAAAQAACAAAQAAAAAIAABAAAIAAAAAEAAAgAAAAAQAAAgAAEAAAgAAAAAQAACAAAAABAAAIAABAAAAAAgAAEAAAgAAAAAQAACAAAAABAAAIAABAAAAAAgAABAAAIAAAAAEAAAgAAEAAAAACAAAQAACAAAAABAAAIAAAAAEAAAgAAEAAAAACAAAQAACAAAAABAAACAAAQAAAAAIAABAAAIAAAAAEAAAgAAAAAQAACAAAQADQbNuTP/7upRdeeOl3f/zkdtMArGMIgGrwp5u/ul/NR/b76s1/MhPAOoYAyLgnz/l4TTsfP+dJcwGsYwiADPvtGXvUFLHHGb81G8A6hgDIqB037FUTYK8bdpgPYB1DAGTR/51aE+Krb5gQYB1DAGTPb4+uCXXUi2YEWMcQAFnz3GdqduMzz5kSYB1DAGTLa0fV7NZRr5oTYB1DAGTJ1i/WdMCXPjApwDqGAMiQS2s65FKTAqxjCIDs+PUeHTtw9lhqVoB1DAGQFR8cXdNBR28zLcA6hgDIiJtrOuw/TQuwjiEAsmH75zp+4BzlsVqAdQwBkA0P1JTgAfMCrGMIgEw4o5QD5xzzAqxjCIAseGevUg6cvd4zMcA6hgDIgF/UlORXJgZYxxAAGXBlaQfOlSYGWMcQABlwRmkHzhkmBljHEAAZcHRpB87RJgZYxxAAGbBfaQfOp00MsI4hADLgE6UdOHuZGGAdQwBkwMdKO3A+ZmKAdQwBkAF7KWfAOoYAqD6fLu3A+YyJAdYxBEAG/GtpB84XTQywjiEAMuCc0g4cN9EGrGMIgCz4bmkHzn+YGGAdQwBkwK9LO3AeNzHAOoYAyIDtJd1BY7/tJgZYxxAAWXBhKQfOheYFWMcQAJlQ0mdn/2tegHUMAZANX+r4cXOcaQHWMQRARjzQ8QPnp6YFWMcQAFlxakePm1PNCrCOIQAy47mPd+y4+cRzZgVYxxAA2fGDjh04N5sUYB1DAGTJGe6eCVjHEADV573jOrBz9h1zAqxjCIBs+dNur6H50kZTAqxjCICs+dtuttCe+jczAqxjCIDs2fHtjwUfNntcus2EAOsYAiCTfnFU0HFz1K9MB7COIQCy6r1vF32i1n7ffs9sAOsYAiDDNt3wufaHzb/csMlcAOsYAiDrHrvyuE98dMus4658zEQA6xgCoDrsWPXTH918849++sIOswCsYwgAAEAAAAACAAAQAACAAAAABAAACAAAQAAAAAIAABAAAIAAAAAEAAAgAAAAAQAACAAAQAAAAAIAABAAAIAAAAAEAAAgAAAAAQAACAAAEAAAgAAAAAQAACAAAAABAAAIAABAAAAAAgAAEAAAgAAAAAQAACAAAAABAAAIAABAAAAAAgAAEAAAIACMAAAEAAAgAAAAAQAACAAAQAAAAAIAABAAAIAAAAAEAAAgAAAAAQAACAAAQAAAAAIAABAAAIAAAAAEAAAIAABAAAAAAgAAEAAAgAAAAAQAACAAAAABAAAIAABAAAAAAgAAEAAAgAAAAAQAACAAAAABAAAIAAAQAACAAAAABAAAIAAAAAEAAAgAAEAAAAACAAAQAACAAAAABAAAIAAAAAEAAAgAAEAAAAACAAAQAAAgAAAAAQAACAAAQAAAAAIAABAAAIAAAAAEAAAgAAAAAQAACAAAQAAAAAIAABAAAIAAAAAEAAAgAABAAAAAAgAAEAAAgAAAAAQAACAAAAABAAAIAABAAAAAAgAAEAAAgAAAAAQAACAAAAABAAAIAABAAACAADACABAAAIAAAAAEAAAgAAAAAQAACAAAQAAAAAIAABAAAIAAAAAEAAAgAAAAAQAACAAAQAAAAAIAABAAACAAAAABAAAIAABAAAAAAgAAEAAAgAAAAAQAACAAAAABAAAIAABAAAAAAgAAKN3/AxDCJpV6fS3kAAAAAElFTkSuQmCC' };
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
  // Radausschnitte (Nutzer 26.12. 13:55: schwarze Flaeche schneidet beim Einschlagen durch das Vorderrad): Der Radlauf war nur auf die
  // geschlossene Flanke gemalt. Jetzt wird die Karosserie dort bis RK.z nach innen ausgeschnitten, dahinter sitzt ein Radkasten.
  const RK = { ax: [1.00, 4.20], y: 0.345, r: 0.425, z: 0.55, n: 12 };   // Achsen (ab Heck), Achshoehe, Radius, Tiefe innen, Segmente des Bogens
  const rkIn = (ax, s) => [v => s * v[2] - RK.z, ...Array.from({ length: RK.n + 1 }, (_, k) => { const w = k * Math.PI / RK.n, cw = Math.cos(w), sw = Math.sin(w); return v => RK.r - (v[0] - ax) * cw - (v[1] - RK.y) * sw; })];
  const rkCuts = RK.ax.flatMap(ax => [rkIn(ax, 1), rkIn(ax, -1)]);
  const rkPts = [], rkPolys = [];   // neue Schnittpunkte und Teilflaechen; Nachbarflaechen bekommen die Punkte auch, damit keine Haarrisse bleiben
  const put = v => { np.push(v[0], v[1], v[2]); nn.push(v[3], v[4], v[5]); uv.push(v[6], v[7]); };
  const putTri = tri => {   // Ecke = [x, y, z, nx, ny, nz, u, v]; schneidet die konvexen Radausschnitte aus dem Dreieck
    let polys = [tri];
    for (const planes of rkCuts) polys = polys.flatMap(poly => {
      const out = []; let rest = poly;
      for (const f of planes) {
        const d = rest.map(f), a = [], b = [];   // a = im Ausschnitt, b = ausserhalb dieser Ebene (bleibt stehen)
        rest.forEach((p, i) => {
          const j = (i + 1) % rest.length, q = rest[j];
          if (d[i] >= 0) a.push(p); if (d[i] <= 0) b.push(p);
          if (d[i] * d[j] < 0) { const t = d[i] / (d[i] - d[j]), m = p.map((c, k) => k < 3 ? Math.round((c + t * (q[k] - c)) * 1e5) / 1e5 : c + t * (q[k] - c)); a.push(m); b.push(m); }
        });
        if (a.length < 3 || !d.some(e => e > 1e-6)) return [poly];   // beruehrt den Ausschnitt nicht: Dreieck unveraendert
        if (b.length >= 3 && d.some(e => e < -1e-6)) out.push(b);
        rest = a;
      }
      return out;
    });
    if (polys.length !== 1 || polys[0] !== tri) for (const p of polys) for (const v of p) if (!tri.includes(v)) rkPts.push(v);
    rkPolys.push(...polys);
  };
  const putPolys = () => {
    for (const poly of rkPolys) {
      const o = [];
      poly.forEach((p, i) => {
        const q = poly[(i + 1) % poly.length], e = [q[0] - p[0], q[1] - p[1], q[2] - p[2]], l2 = e[0] * e[0] + e[1] * e[1] + e[2] * e[2], on = [];
        o.push(p); if (l2 < 1e-9) return;
        for (const m of rkPts) {
          const w = [m[0] - p[0], m[1] - p[1], m[2] - p[2]], t = (w[0] * e[0] + w[1] * e[1] + w[2] * e[2]) / l2;
          if (t * t * l2 > 1e-9 && (1 - t) * (1 - t) * l2 > 1e-9 && t > 0 && t < 1 && Math.hypot(w[0] - t * e[0], w[1] - t * e[1], w[2] - t * e[2]) < 3e-5 && !on.some(x => Math.abs(x[0] - t) * Math.sqrt(l2) < 3e-5)) on.push([t, m]);
        }
        on.sort((x, y) => x[0] - y[0]).forEach(([t, m]) => o.push(p.map((c, k) => k < 3 ? m[k] : c + t * (q[k] - c))));
      });
      if (o.length === 3) { o.forEach(put); continue; }
      const c = o[0].map((_, k) => o.reduce((a, v) => a + v[k], 0) / o.length);   // Faecher um die Mitte
      o.forEach((v, i) => { put(c); put(v); put(o[(i + 1) % o.length]); });
    }
    rkPolys.length = 0;
  };
  // v9z29: ab x = 4,12 (Wasserkasten) ersetzt VITO_FRONT die Dreiecke der Querschnitte; S bestimmt dort nur noch die Seitentextur
  const XF = 4.12 - 1e-4, vf = {}, i16 = s => new Int16Array(Uint8Array.from(atob(s), ch => ch.charCodeAt(0)).buffer);
  for (const k of ['pos', 'nor', 'uv', 'idx']) vf[k] = i16(VITO_FRONT[k]);
  let fo = 0; for (const [g, n] of VITO_FRONT.n) { vf[g] = [fo, n]; fo += n; }
  const parts = buckets.map((list, g) => {
    for (const t of list) if (Math.min(P.getX(3 * t), P.getX(3 * t + 1), P.getX(3 * t + 2)) < XF) putTri([0, 1, 2].map(v => {
      const i = 3 * t + v, x = P.getX(i), y = P.getY(i), z = P.getZ(i);
      const w = g === 0 ? [x / LEN, y / HT] : g === 5 ? [1 - x / LEN, y / HT] : g === 1 ? [0.5 - z / 2, y / HT] : g === 2 ? [0.5 + z / 2, y / HT] : [0.5 - z / 2, 1 - x / LEN];
      return [x, y, z, N.getX(i), N.getY(i), N.getZ(i), ...w];
    }));
    if (vf[g]) for (let q = vf[g][0]; q < vf[g][0] + vf[g][1]; q += 3) putTri([0, 1, 2].map(v => {   // Modellachsen -> Karosserieachsen (x ab Heck, z = Breite)
      const i = vf.idx[q + v], p = vf.pos, n = vf.nor;
      return [Z0 - p[3 * i + 2] / 1e4, p[3 * i + 1] / 1e4, p[3 * i] / 1e4, -n[3 * i + 2] / 32767, n[3 * i + 1] / 32767, n[3 * i] / 32767, vf.uv[2 * i] / 32767, vf.uv[2 * i + 1] / 32767];
    }));
    return rkPolys.splice(0);
  });
  parts.forEach((list, g) => { const start = np.length / 3; rkPolys.push(...list); putPolys(); groups.push([start, np.length / 3 - start, g]); });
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
  function frontCanvas() {   // v9z29: Fronttextur aus dem Modell; bis das Bild geladen ist, schlicht blau bzw. dunkel
    return [[VITO_FRONT.col, BLUE], [VITO_FRONT.em, '#000']].map(([src, bg]) => {
      const [c, g] = cv(2048, 768), t = tex(c), im = new Image(); g.fillStyle = bg; g.fillRect(0, 0, 2048, 768);
      im.onload = () => { g.drawImage(im, 0, 0); t.needsUpdate = true; }; im.src = src; return t;
    });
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
  for (const s of [-1, 1]) box(0.10, 0.028, 0.04, s < 0 ? lA.material : lB.material, s * 0.36, 0.905, Z0 - 5.069);   // v9z29: Lage aus dem Modell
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
  {   // Radkaesten: Bogen vom Flankenrand nach innen und Rueckwand, vier Stueck in einer Geometrie
    const p = [], n = [], h = Math.PI / RK.n / 2, R = RK.r / Math.cos(h), zo = y => y < 0.305 ? 0.897 : y < 0.33 ? 0.947 : 0.967;   // zo = Flankenbreite, unten mit der Schwellerrundung
    const quad = (a, b, c, d, m) => { p.push(...a, ...b, ...c, ...a, ...c, ...d); for (let i = 0; i < 6; i++) n.push(...m); };
    for (const ax of RK.ax) for (const s of [1, -1]) {
      const b = [0.296, 0.3203, 0.37].map(y => [ax + RK.r, y]); for (let k = 0; k < RK.n; k++) b.push([ax + R * Math.cos((2 * k + 1) * h), RK.y + R * Math.sin((2 * k + 1) * h)]); b.push(...[0.37, 0.3203, 0.296].map(y => [ax - RK.r, y]));
      const at = ([x, y], z) => [s * z, y, Z0 - x];   // Karosserieachsen -> Fahrzeugachsen
      for (let k = 0; k + 1 < b.length; k++) {
        const u = b[k], v = b[k + 1], l = Math.hypot(v[0] - u[0], v[1] - u[1]), m = [0, -(u[0] - v[0]) / l, (v[1] - u[1]) / l];   // Normale zur Radmitte
        if (s < 0) quad(at(u, RK.z), at(v, RK.z), at(v, zo(v[1])), at(u, zo(u[1])), m); else quad(at(u, zo(u[1])), at(v, zo(v[1])), at(v, RK.z), at(u, RK.z), m);
      }
      for (let k = 1; k + 1 < b.length; k++) { const t = [b[0], b[k], b[k + 1]].map(q => at(q, RK.z)); if (s < 0) t.reverse(); p.push(...t.flat()); for (let i = 0; i < 3; i++) n.push(s, 0, 0); }
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3));
    car.add(new THREE.Mesh(g, tyreM));
  }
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
// Anderer Streifenwagen (Nutzer 27.12.): die Gruppe car bleibt, ihr Inhalt wird getauscht; Fahrverhalten in FAHR.
const WB = { id: 'vito', da: {} };
function setWagen(id) {
  const w = WAGEN.find(q => q.id === id) || WAGEN[0]; if (w.id === WB.id) return;
  WB.da[WB.id] = { k: [...car.children], ud: car.userData }; car.clear(); let n = WB.da[w.id];
  if (!n) { const c = w.bau(); n = WB.da[w.id] = { k: [...c.children], ud: c.userData }; }
  car.add(...n.k); car.userData = n.ud; aufsitzen(car.userData); WB.id = w.id; CAR_HL = w.hl; CAR_HW = w.hb; M_POL = FAHR[w.id].t;
  car.traverse(o => { if (o.material) for (const q of [].concat(o.material)) q.needsUpdate = true; });   // Schatten oder Grafikstufe können sich inzwischen geändert haben
}
// Fahrer und Kollege auf dem Motorrad in der Kleidung vom Ausrüster (Nutzer 28.12.); beim Fahren immer mit Helm, ohne den gekauften in schlichtem Silber
function aufsitzen(ud, t = AUSRUESTER.tracht()) {
  if (!ud.anziehen) return; const HAUT = ['#f1c9a5', '#e0ac85'], mh = t.helm === true || t.helm === 'helm';   // Einsatzhelm und Hundertschaftshelm bleiben beim Fahren weg
  ud.anziehen(i => { const f = WR.figur.call({ X: WR.X, G: { makeFigure }, mat: figMat, raum: { add() { } } }, { top: UNI.top, pants: UNI.pants, skin: HAUT[i], hair: '#4a3423', officer: true, cap: false, hs: 'short', haube: true, sitzt: true, ...t, muetze: false, helm: mh, ...(!i && ud === car.userData ? FIGUR.fahrer() : {}) });
    if (!mh) f.userData.head.add(new THREE.Mesh(merge(uniHelm({ colored, merge }, '#b9c0c7')), figMat)); return f; });
}
const st = { x: 0, z: 0, h: 0, v: 0, steer: 0, y: 0, vy: 0, pitch: 0, th: 0, drift: 0, slip: 0, dmode: false, dmArm: false }; // h: Wagenrichtung (0 = -z = Norden); y: Hoehe (v9t); th: Bewegungsrichtung (v9z15, Driften)
const angD = (a, b) => Math.atan2(Math.sin(a - b), Math.cos(a - b));
const keys = {};
addEventListener('keydown', e => { keys[e.code] = true; onKey(e); if (['Space', 'ArrowUp', 'ArrowDown'].includes(e.code)) e.preventDefault(); });
addEventListener('keyup', e => { keys[e.code] = false; if (e.code === 'KeyX') xLos(); });
addEventListener('blur', () => { clearTimeout(PAUSE.t); PAUSE.t = 0; });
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

// Tempomat (Nutzer 26.12.): Hoechsttempo zum Eintippen, 0 = aus. Nach oben begrenzt das Fahrzeug (vmax in WAGEN, Nutzer 28.12.),
// im Mehrspieler gilt fuer alle 160 (Nutzer 26.12.); die eingetippte Zahl bleibt dabei erhalten.
const TEMPO = { max: 0, tippt: false, t0: 0, grenze: 0 };
const wagenMax = () => MP.on ? 160 : WAGEN.find(w => w.id === WB.id).vmax;
const tempoMax = () => Math.min(TEMPO.max, wagenMax());
const tempoZahl = s => Math.min(200, +String(s).replace(/\D/g, '') || 0);
try { TEMPO.max = tempoZahl(localStorage.getItem('sm_tempo') || ''); } catch (e) { }
function tempoUI() { TEMPO.grenze = wagenMax(); $('tempo').value = tempoMax() || ''; $('tempof').classList.toggle('on', TEMPO.max > 0); }
function tempoStart() {
  const f = $('tempo'), l = $('tempof'); let alt = '';
  l.addEventListener('pointerdown', e => e.stopPropagation());
  // touchend statt click: geht auch als zweiter Finger bei gedruecktem Gas, und der nachgereichte Mausklick nimmt dem Feld den Fokus nicht wieder weg
  l.addEventListener('touchend', e => { if (TEMPO.tippt) return; e.preventDefault(); f.focus(); }, { passive: false });
  f.addEventListener('focus', () => { alt = f.value; TEMPO.tippt = true; TEMPO.t0 = performance.now(); l.classList.add('tippt'); f.select(); });
  f.addEventListener('blur', () => {
    if (f.value !== alt) TEMPO.max = tempoZahl(f.value); try { localStorage.setItem('sm_tempo', TEMPO.max); } catch (e) { }
    TEMPO.tippt = false; l.classList.remove('tippt'); tempoUI(); getSelection().removeAllRanges();
    if (!MP.on && !menuOpen && mission && !mission.ok && mission.t0) mission.t0 += performance.now() - TEMPO.t0;   // beim Tippen haelt das Spiel an, die Einsatzzeit auch
  });
  f.addEventListener('input', () => { const z = f.value.replace(/\D/g, ''); if (z !== f.value) f.value = z; });
  f.addEventListener('keydown', e => {
    if (e.code === 'Escape') { f.value = alt; e.preventDefault(); e.stopPropagation(); f.blur(); }
    else if (['Enter', 'NumpadEnter'].includes(e.code) || e.key === 'Enter') { e.preventDefault(); e.stopPropagation(); f.blur(); }
    else if (/^(Key[A-Z]|Space|ArrowUp|ArrowDown)$/.test(e.code) && !e.ctrlKey && !e.metaKey) { e.preventDefault(); f.blur(); }   // Fahrtaste gedrueckt: uebernehmen und weiterfahren
    else e.stopPropagation();
  });
  // Tippen auf irgendetwas anderes (auch Gas) uebernimmt; ebenso, wenn die Handy-Tastatur mit "Zurueck" zugeht (Fenster wird wieder hoeher)
  document.addEventListener('pointerdown', e => { if (TEMPO.tippt && !l.contains(e.target)) f.blur(); }, true);
  let h = innerHeight; addEventListener('resize', () => { if (TOUCH_UI && TEMPO.tippt && innerHeight > h + 60) f.blur(); h = innerHeight; });
  tempoUI();
}

// Fahrverhalten je Fahrzeug (Nutzer 29.12.: leicht anders, wie die echten Autos). Bezug ist der Vito mit den bisherigen Werten; die anderen
// weichen gedämpft in die Richtung der echten Daten ab (ADAC, auto-data, BMW: 0-100, Wendekreis, Radstand, Gewicht, Antrieb).
// zug = Schub beim Anfahren (m/s²), form = wie lange er anhält (kleiner: lässt früher nach), brems = Bremse (m/s²), roll = Ausrollen, rad = Radstand (m),
// ein = größter Lenkeinschlag (rad, ergibt mit rad den Wendekreis), ruhe = bis zu welchem Tempo (m/s) der Einschlag groß bleibt, lenk = wie schnell er anspricht,
// heck = wie schnell das Heck ausbricht, fang = wie schnell ein Drift unter Gas nachlässt, spur = Seitenführung im Drift, t = Masse (Stöße)
const FAHR = {
  vito:      { zug: 7.0,  form: 1.2,  brems: 20,   roll: 1.2, rad: 3.20, ein: 0.55,  ruhe: 8,   lenk: 2.6, heck: 2.6, fang: 0.12, spur: 2.2, t: 2.3 },   // Hinterrad, 11,8 m
  smax:      { zug: 7.3,  form: 1.2,  brems: 20.5, roll: 1.2, rad: 2.85, ein: 0.493, ruhe: 8.5, lenk: 2.8, heck: 2.1, fang: 0.25, spur: 2.6, t: 1.9 },   // Vorderrad, 12,0 m: schiebt eher über die Vorderräder
  tourneo:   { zug: 6.4,  form: 1.2,  brems: 18.5, roll: 1.2, rad: 3.10, ein: 0.543, ruhe: 7.3, lenk: 2.3, heck: 1.9, fang: 0.28, spur: 2.6, t: 2.6 },   // Vorderrad, 11,6 m, der schwerste
  motorrad:  { zug: 10.2, form: 1.2,  brems: 19,   roll: 1.3, rad: 1.49, ein: 0.415, ruhe: 5.3, lenk: 3.4, heck: 1.7, fang: 0.3,  spur: 3.0, t: 0.9 },   // enger Wendekreis; Masse mit Absicht höher als echt (0,4 t), sonst wirft es jeder Rempler zurück
  bmw:       { zug: 8.2,  form: 1.2,  brems: 22,   roll: 1.2, rad: 2.85, ein: 0.515, ruhe: 9,   lenk: 3.1, heck: 3.1, fang: 0.09, spur: 2.1, t: 1.8 },   // Hinterrad, 11,4 m
  audi:      { zug: 9.4,  form: 0.85, brems: 20.5, roll: 2.0, rad: 2.76, ein: 0.549, ruhe: 7,   lenk: 2.8, heck: 2.4, fang: 0.15, spur: 2.4, t: 2.2 },   // elektrisch: sofort Schub, lässt oben nach, bremst beim Gaswegnehmen; 10,2 m, schwer
  porsche:   { zug: 10.4, form: 1.2,  brems: 24,   roll: 1.3, rad: 2.45, ein: 0.459, ruhe: 10,  lenk: 3.6, heck: 2.9, fang: 0.10, spur: 2.5, t: 1.8 },   // Allrad mit Heckmotor, 11,2 m
  zivil:     { zug: 8.8,  form: 1.2,  brems: 22,   roll: 1.2, rad: 2.98, ein: 0.509, ruhe: 8.8, lenk: 2.9, heck: 2.9, fang: 0.09, spur: 2.1, t: 1.9 }    // BMW 5er, Hinterrad, rund 12 m
};
const fahrwerk = () => MP.on ? FAHR.vito : FAHR[WB.id] || FAHR.vito;   // Mehrspieler: gleiche Bedingungen für alle, wie beim Höchsttempo (Nutzer 26.12.)

function physics(dt) {
  const up = keys.KeyW || keys.ArrowUp, dn = keys.KeyS || keys.ArrowDown;
  const lf = keys.KeyA || keys.ArrowLeft, rt = keys.KeyD || keys.ArrowRight, hb = keys.Space;
  // v9w7 (Nutzer 18.12. 23:45): bis 160 km/h vorwaerts, rueckwaerts seit v9z12 80 km/h. Anfahren wie bisher (0-50 ca. 2,2 s), 0-100 ca. 5,5 s, 0-160 ca. 18 s
  // vW: Hoechsttempo des Fahrzeugs; schnellere ziehen bei hohem Tempo laenger durch (vZ = Tempo in m/s, bei dem der Schub auf 0 faellt)
  const F = fahrwerk(), vW = wagenMax(), vT = (tempoMax() || vW) / 3.6, vZ = 46 + Math.max(0, vW - 160) * 0.4, vor = st.v;   // Tempomat; faehrt der Wagen beim Einstellen schneller, wird er sanft langsamer
  if (up) st.v += (st.v < 0 ? F.brems : F.zug * (1 - Math.pow(Math.max(0, st.v) / vZ, F.form))) * dt;
  // v9w8 (Nutzer 23:47): staerker bremsen, 13 -> 20 m/s^2 (aus 100 km/h ca. 1,4 s / 19 m, aus 160 km/h ca. 2,2 s / 49 m)
  // v9z12 (Nutzer 20.12.): rueckwaerts bis 80 km/h (vorher 50). Zugkraft rueckwaerts faellt bis 22,2 m/s auf 0 (0-50 ca. 3,4 s, 0-80 ca. 10 s)
  if (dn) st.v -= (st.v > 0 ? F.brems : 5 * (1 - Math.min(1, Math.pow(-st.v / 23.5, 1.6)))) * dt;
  if (!up && !dn) st.v -= Math.sign(st.v) * Math.min(Math.abs(st.v), (F.roll + Math.abs(st.v) * 0.04) * dt);
  if (hb) st.v -= Math.sign(st.v) * Math.min(Math.abs(st.v), ((lf || rt) && st.v > 7 ? 0.4 : 0.8) * F.brems * dt);   // v9z15: mit Lenkung blockiert nur das Heck (Drift)
  if (up && st.v > vT) st.v = Math.min(st.v, Math.max(vT, vor - 6 * dt)); else if (dn && st.v < -vT) st.v = Math.max(st.v, Math.min(-vT, vor + 6 * dt));
  st.v = Math.max(-80 / 3.6, Math.min((MP.on ? 160 : 200) / 3.6, st.v));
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
  if (st.v > 7 && target && brakeIn) st.drift = Math.min(1, st.drift + dt * F.heck);
  else if (st.v > 5 && st.drift > 0.2 && up && into) st.drift = Math.max(0, st.drift - dt * F.fang);
  else st.drift = Math.max(0, st.drift - dt * (cs ? 0.9 : target ? 0.8 : 1.6) * (Math.abs(st.slip) > 0.3 ? 0.75 : 1));
  if (st.v <= 0.5) st.drift = 0;
  // v9f: Lenkung ruhiger (Nutzer). Vito-Radstand 3,20 m, Einschlag max. ca. 0,55 rad (Wendekreis ca. 12 m);
  // mit dem Tempo deutlich weniger Einschlag, Lenkrad dreht langsamer ein als zurueck (im Drift mehr Einschlag)
  const sT = target * F.ein / (1 + Math.abs(st.v) / F.ruhe * (1 - 0.45 * st.drift)), ds = sT - st.steer;
  st.steer += ds * Math.min(1, dt * (Math.abs(sT) > Math.abs(st.steer) ? F.lenk + 1.2 * st.drift : F.lenk + 1.4));
  let yaw = st.v * Math.tan(st.steer) / F.rad * (hb && st.drift < 0.4 ? 1.3 : 1);
  if (st.drift > 0.02) {
    if (cs) yaw = Math.sign(yaw) * Math.min(Math.abs(yaw) * 0.6, Math.max(0.35, 2.0 * Math.abs(st.slip)));   // Gegenlenken: nur bis zur Fahrtrichtung
    else yaw *= 1 + (up ? 0.4 : 0.3) * st.drift;
    const wmax = 1.5 + 1.5 * (1 - st.drift); yaw = Math.max(-wmax, Math.min(wmax, yaw));
  }
  st.h += yaw * dt;
  if (st.v < 0.5) { st.th = st.h; st.slip = 0; }
  else {
    const k = F.spur + (18 - F.spur) * Math.pow(1 - st.drift, 3); st.th += angD(st.h, st.th) * Math.min(1, k * dt);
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
      let sy = surfAt(st.x, st.z, st.y);
      if (sy > st.y + 0.9) { const s2 = surfAt(st.x, st.z, st.y - 0.4); if (s2 <= st.y + 0.9) sy = s2; }   // Deck 0,9-1,3 m ueber dem Wagen (z. B. Boeschung unter der Bruecke Osttor): darunter bleiben statt festzuklemmen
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
    if (v0 * hitC > 6) unfall();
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
  if (ud.fahrt) ud.fahrt(st, dt, yaw);   // Motorrad: Schräglage, Gabel, Lenker
}

// ------------------------------------------------------------ v9z15 (Nutzer 21.12. 22:10): Zusammenstoesse mit Autos, Radfahrern und Fussgaengern
// ohne Schaden und ohne Punktabzug. Stoss nach Impulserhaltung (Vito 2,3 t, Pkw 1,5 t, Mensch 0,08 t, Rad mit Fahrer 0,1 t);
// angestossene Autos rutschen weg, bleiben kurz stehen und fahren dann zurueck in ihre Spur; Menschen und Radfahrer fallen um und stehen wieder auf.
let CAR_HL = 2.57, CAR_HW = 0.97, M_POL = 2.3;   // halbe Länge/Breite und Masse (t), setWagen ändert sie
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
  let worst = 0, wk = 'soft'; const v0 = Math.abs(st.v);
  if (TRAFFIC.net) for (const c of TRAFFIC.alle || TRAFFIC.cars) if (Math.abs(c.x + (c.kx || 0) - st.x) < (c.gr ? 24 : 7) && Math.abs(c.z + (c.kz || 0) - st.z) < (c.gr ? 24 : 7)) if (Math.abs((c.hy || 0) - st.y) < 2.2) for (const [cx, cz, ch, bl, bw, mB] of GROSS.teile(c, CARMODELS)) {
    const hit = obbHit(st.x, st.z, st.h, CAR_HL, CAR_HW, cx, cz, ch, bl, bw); if (!hit) continue;
    const [nx, nz, ov] = hit, sA = mB / (M_POL + mB), sB = M_POL / (M_POL + mB);
    st.x += nx * ov * sA; st.z += nz * ov * sA; c.kx = (c.kx || 0) - nx * ov * sB; c.kz = (c.kz || 0) - nz * ov * sB;
    const [vx, vz] = polVel(), bvx = (c.dx || 0) * c.v + (c.kvx || 0), bvz = (c.dz || 0) * c.v + (c.kvz || 0), vn = (vx - bvx) * nx + (vz - bvz) * nz;
    if (vn < 0) {
      const j = -(1.25) * vn / (1 / M_POL + 1 / mB);
      setPolVel(vx + j / M_POL * nx, vz + j / M_POL * nz);
      c.kvx = (c.kvx || 0) - j / mB * nx; c.kvz = (c.kvz || 0) - j / mB * nz;
      const rx = st.x - cx, rz = st.z - cz, tq = (rx * -nz - rz * -nx) * j;   // Drehimpuls aus dem Hebel zur Fahrzeugmitte
      c.kw = (c.kw || 0) + Math.max(-2.5, Math.min(2.5, tq / (mB * (4 * bl * bl + 3.4) / 12) * 0.6));
      c.stun = 2 + Math.random() * 1.5; worst = Math.max(worst, -vn); wk = 'car'; if (vn < -1.5) hupen(c);
    }
  }
  for (const [list, R, m] of [[PEDS.list, 0.32, 0.08], [BIKES.list, 0.45, 0.1], [SZ.leute, 0.32, 0.08]]) for (const p of list) {
    const px = p.x, pz = p.z; if (Math.abs(px - st.x) > 16 || Math.abs(pz - st.z) > 16 || p.down || Math.abs((p.gy || 0) - st.y) > 2.2) continue;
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
    const [vx, vz] = polVel(), vb = Math.hypot(vx, vz), tief = d <= 1e-4 && vb > 2.2;   // tief: in einem Bild unter den Wagen geraten -> in Fahrtrichtung umstossen
    const nx = tief ? vx / vb : d > 1e-4 ? dx / d : (b >= 0 ? fz : -fz), nz = tief ? vz / vb : d > 1e-4 ? dz / d : (b >= 0 ? -fx : fx), vn = vx * nx + vz * nz;
    p.kx = (p.kx || 0) + nx * (R - d); p.kz = (p.kz || 0) + nz * (R - d);
    if (vn > 2.2) {   // umfallen: Schwung aus dem Stoss, faellt in Stossrichtung
      const kv = Math.min(5.5, vn * 0.7); p.kvx = nx * kv + vx * 0.1; p.kvz = nz * kv + vz * 0.1; p.down = 0.001; aua(p, list === BIKES.list); p.fdx = p.kvx / Math.hypot(p.kvx, p.kvz); p.fdz = p.kvz / Math.hypot(p.kvx, p.kvz);
      const j = m * kv; setPolVel(vx - j / M_POL * nx, vz - j / M_POL * nz); if (worst < vn) { worst = vn; if (wk !== 'car') wk = 'soft'; }
    } else if (vn > 0) { p.kvx = (p.kvx || 0) + nx * vn; p.kvz = (p.kvz || 0) + nz * vn; }
  }
  { const sw = SZ.kontakt(CAR_HL, CAR_HW); if (sw > worst) { worst = sw; wk = 'car'; } }
  { const pw = parkedContacts(); if (pw > worst) { worst = pw; wk = 'car'; } }   // v9z32: geparkte Autos
  if (worst > (wk === 'soft' ? 2.2 : 3)) { bump(worst, wk); if (MP.on) MP.unfall(v0); }   // kein Abzug, wenn man im Stand angefahren wird
  if (worst > (wk === 'soft' ? 2.2 : 3) && v0 > 2) unfall();   // verursacht: der eigene Wagen fuhr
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
  const sp2 = car.userData.spur;   // Motorrad: eine Spur
  for (let w = 0; w < 4; w++) {
    if (sp2 && w % 2) { SKID.last[w] = null; continue; }
    const fr = w >= 2, amt = fr ? front : rear, lx = sp2 ? sp2[0] : w % 2 ? 0.86 : -0.86, ax = sp2 ? sp2[fr ? 1 : 2] : fr ? 1.63 : -1.57;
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
const CAMO = { yaw: 0, el: 0, drag: null, um: 1 };   // um = -1: Wischrichtung umgekehrt (Menü, Nutzer 29.12.)
try { if (localStorage.getItem('sm_wisch') === '1') CAMO.um = -1; if (localStorage.getItem('sm_wischw') === '1') WR.um = -1; } catch (e) { }
canvas.addEventListener('pointerdown', e => {
  if (!document.body.classList.contains('playing') || mapOpen || menuOpen || (e.pointerType === 'mouse' && e.button !== 0)) return;
  if (CAMO.drag) return; CAMO.drag = { id: e.pointerId, x: e.clientX, y: e.clientY }; try { canvas.setPointerCapture(e.pointerId); } catch (x) { }
});
canvas.addEventListener('pointermove', e => {
  const d = CAMO.drag; if (!d || d.id !== e.pointerId) return;
  CAMO.yaw += CAMO.um * (e.clientX - d.x) * 0.006; CAMO.el = Math.max(-0.3, Math.min(1, CAMO.el - CAMO.um * (e.clientY - d.y) * 0.004)); d.x = e.clientX; d.y = e.clientY;
});
for (const ev of ['pointerup', 'pointercancel', 'lostpointercapture']) canvas.addEventListener(ev, e => { if (CAMO.drag && CAMO.drag.id === e.pointerId) CAMO.drag = null; });
const REV_DELAY = 2.0;    // Nutzer 20.12. 17:24: 2 s (vorher 2,5)
function updateCam(dt, snap) {
  COCKPIT.an = false; kronen(camMode === 2 && !START.an && !window.__freeCam);
  if (START.an) { START.kamera(dt); return; }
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
  if (camMode === 1 && !MP.schaut) {   // Fahrersicht mit Innenraum; beim Zuschauen im Mehrspieler ohne, dort ist es ein fremder Wagen
    COCKPIT.kamera(camera, car, WB.id, st, ha - st.h, -el * 0.7); camPos.copy(camera.position); camera.getWorldDirection(camLook).multiplyScalar(20).add(camPos); car.visible = false; return;
  }
  let p, l; const kam = car.userData.kam || 1;   // Motorrad: Kamera näher dran
  const cy = st.y, tg = Math.tan(st.pitch) * Math.cos(Math.PI * sr);   // v9t: Kamera folgt der Hoehe und Neigung
  if (camMode === 0) { p = new THREE.Vector3(st.x - fx * 9 * kam, 3.8 * kam + el * 8 + cy - tg * 9 * kam, st.z - fz * 9 * kam); l = new THREE.Vector3(st.x + fx * 6, 1.2 + cy + tg * 6, st.z + fz * 6); }
  else if (camMode === 1) { p = new THREE.Vector3(st.x + fx * 0.1, (car.userData.auge || 1.35) + cy, st.z + fz * 0.1); l = new THREE.Vector3(st.x + fx * 20, 1.2 - el * 14 + cy + tg * 20, st.z + fz * 20); }
  else {   // von oben: vorwärts steht der Wagen im unteren Viertel, damit man weiter vorausschaut (Nutzer 29.12.); rückwärts wie bisher
    const zur = (15 + 3 * sr) * kam, vor = 16 * kam + (4 - 16 * kam) * sr; p = new THREE.Vector3(st.x - fx * zur, (14 - 2 * sr) * kam + el * 12 + cy, st.z - fz * zur); l = new THREE.Vector3(st.x + fx * vor, cy, st.z + fz * vor);
  }
  if (LEVG.size && camMode !== 1) {   // Promenadentunnel (Nutzer 30.12.): Wagen unter einer niedrigen Decke -> Kamera auch darunter
    let o = 1e9; for (const [x, z] of [[st.x, st.z], [st.x - 6 * Math.sin(st.h), st.z - 6 * Math.cos(st.h)], [p.x, p.z]]) { const h = surfAt(x, z, 1e3); if ((h < 1 || h < st.y + 4.4) && h > st.y + (x === st.x && z === st.z ? 2 : 1.3) && h - surfAt(x, z, -1e3) > 2) o = Math.min(o, h - 0.95); }
    p.y = o < 1e8 ? Math.max(Math.min(p.y, o), surfAt(p.x, p.z, st.y) + 1) : Math.max(p.y, surfAt(p.x, p.z, p.y) + 1.6);
  }
  const k = snap || camMode === 1 ? 1 : 1 - Math.exp(-dt * 5);
  camPos.lerp(p, k); camLook.lerp(l, k); if (LEVG.size && camMode !== 1) { const h = surfAt(camPos.x, camPos.z, 1e3); if ((st.y < -1 && h < 1 || h < st.y + 4.4) && h > st.y + 1.3 && camPos.y < h + 0.6 && h - surfAt(camPos.x, camPos.z, -1e3) > 2) camPos.y = Math.min(camPos.y, h - 0.8); } camera.position.copy(camPos); camera.lookAt(camLook);
  car.visible = camMode !== 1;
}

// ------------------------------------------------------------ Audio
let ac = null, sirenNode = null;
function audio() { if (!ac) { try { ac = new AudioContext(); setTimeout(loadCrash, 0); setTimeout(loadAua, 0); } catch (e) { } } return ac; }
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
// Nutzer 27.12.: umgefahrene Fussgaenger und Radfahrer rufen "Aua", beim Rad dazu "Ring ring". sound/aua.txt (erst zwei Maenner-,
// dann zwei Frauenstimmen) und sound/rad.txt (drei Klingeln): je Zeile eine WAV 24 kHz mono als Base64.
const AUA = { aua: [], rad: [], loading: null, letzte: [], wort: '' };
// Nutzer 29.12.: dazu "Autsch", "Uff", "Ahh" usw.; sound/rufe.txt: je Zeile "Stimme Wort WAV". Jede Person hat eine der Stimmen und ruft daraus zufaellig, nie zweimal hintereinander dasselbe Wort.
const RUFE = { m: ['fenrir', 'puck', 'michael'], w: ['alloy', 'nova', 'heart', 'bella', 'emma'], st: {}, oft: { aua: 3, autsch: 3, uff: 3, ahh: 3, au: 2 } };
function ladeRufe(a) {
  return fetch('sound/rufe.txt').then(r => { if (!r.ok) throw new Error('rufe'); return r.text(); }).then(t => Promise.all(t.trim().split('\n').map(z => { const [s, w, d] = z.split(' ');
    return new Promise((res, rej) => a.decodeAudioData(Uint8Array.from(atob(d), c => c.charCodeAt(0)).buffer, res, rej)).then(b => { (RUFE.st[s] ||= {})[w] = b; }); }))).catch(e => console.warn('Rufe nicht geladen', e));
}
function rufWahl(p) {
  const st = { ...RUFE.st[p.ruf[0]] }, i = ['fenrir', 'puck', 'alloy', 'nova'].indexOf(p.ruf[0]); if (i >= 0 && AUA.aua[i]) st.aua = AUA.aua[i];
  let l = Object.keys(st).filter(w => w !== AUA.wort); if (!l.length) return AUA.aua[RUFE.m.includes(p.ruf[0]) ? 0 : 2];
  l = l.flatMap(w => Array(RUFE.oft[w] || 1).fill(w)); return st[AUA.wort = l[Math.floor(Math.random() * l.length)]];
}
function loadAua() {
  if (AUA.loading) return; const a = audio(); if (!a) return;
  AUA.loading = Promise.all(['aua', 'rad'].map(n => fetch(`sound/${n}.txt`).then(r => { if (!r.ok) throw new Error(n); return r.text(); })
    .then(t => Promise.all(t.trim().split('\n').map(z => new Promise((res, rej) => a.decodeAudioData(Uint8Array.from(atob(z), c => c.charCodeAt(0)).buffer, res, rej)))))
    .then(b => { AUA[n] = b; }))).then(() => ladeRufe(a)).catch(e => { console.warn('Aua-Klaenge nicht geladen', e); AUA.loading = null; });
}
function auaPlay(a, buf, t, vol, rate) { const s = a.createBufferSource(), g = a.createGain(); s.buffer = buf; s.playbackRate.value = rate; g.gain.value = vol; s.connect(g).connect(a.destination); s.start(t); }
function aua(p, rad) {   // p faellt gerade um; jede Person behaelt ihre Stimme, hoechstens drei Rufe gleichzeitig
  const a = audio(); if (!a || REVP.open) return; if (!AUA.loading) loadAua(); const t = a.currentTime;
  AUA.letzte = AUA.letzte.filter(x => t - x < 0.8); if (AUA.letzte.length >= 3) return; AUA.letzte.push(t);
  if (rad && AUA.rad.length) auaPlay(a, AUA.rad[Math.floor(Math.random() * AUA.rad.length)], t, 0.3, 0.94 + Math.random() * 0.12);
  if (!p.ruf) { const l = RUFE[aussehen(p).g ? 'w' : 'm']; p.ruf = [l[Math.floor(Math.random() * l.length)], 0.95 + Math.random() * 0.12]; }   // Stimme passend zur Figur
  const b = rufWahl(p); if (b) auaPlay(a, b, t + (rad ? 0.2 : 0.07) + Math.random() * 0.05, 0.4, p.ruf[1]);
}
// Nutzer 29.12.: manche gerammten Autos im Verkehr hupen. Jedes Auto behaelt seine Tonlage (Transporter tiefer); nach einem Stoss
// entscheidet der Zufall, danach ist dieses Auto 4 s lang still. Zwei Toene im Terzabstand wie bei ueblichen Doppelhupen.
const HUPE = { anteil: 0.6, letzte: [], arten: [[0.45], [0.16, 0.38], [0.13, 0.13, 0.5], [1.25]] };   // Laengen der Hupstoesse in s
function hupen(c) {
  const a = audio(); if (!a || REVP.open) return; const t = a.currentTime; if (t < (c.hupBis || 0)) return; c.hupBis = t + 4;
  HUPE.letzte = HUPE.letzte.filter(x => t - x < 1.5); if (Math.random() >= HUPE.anteil || HUPE.letzte.length >= 3) return; HUPE.letzte.push(t);
  c.hupTon ||= (c.gr ? 235 : c.model === 3 ? 330 : 390) * (0.94 + Math.random() * 0.14);
  const art = HUPE.arten[Math.floor(Math.random() * HUPE.arten.length)], g = a.createGain(), tp = a.createBiquadFilter(), mitte = a.createBiquadFilter();
  tp.type = 'lowpass'; tp.frequency.value = 3600; mitte.type = 'peaking'; mitte.frequency.value = 1900; mitte.Q.value = 0.9; mitte.gain.value = 7;
  let z = t + 0.3 + Math.random() * 0.45; const los = z; g.gain.setValueAtTime(0, t);   // Schrecksekunde
  for (const d of art) { g.gain.setValueAtTime(0, z); g.gain.linearRampToValueAtTime(0.055, z + 0.012); g.gain.setValueAtTime(0.055, z + d); g.gain.linearRampToValueAtTime(0, z + d + 0.03); z += d + 0.1; }
  for (const f of [c.hupTon, c.hupTon * 1.26]) { const o = a.createOscillator(); o.type = 'sawtooth'; o.frequency.value = f; o.connect(mitte); o.start(los); o.stop(z); }
  mitte.connect(tp).connect(g).connect(a.destination);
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
// ------------------------------------------------------------ Motorgeraeusch: Klang und Gangstufen je Fahrzeug in motor.js
const ENG = { node: null, rpm: 750, gear: 1, thr: 0, shiftCd: 0, vol: 0.5 };
try { ENG.vol = Math.min(2, Math.max(0, +(localStorage.getItem('sm_engvol') ?? 0.5))); } catch (e) { }
const klangProfil = () => KLANG[WB.id] || KLANG.vito;
let engBus = null;
function startEngine() {
  const a = audio(); if (!a || ENG.node) return;
  engBus = a.createGain(); engBus.connect(a.destination);
  ENG.node = buildEngine(a, engBus, klangProfil()); setEngine(ENG.node, a, ENG.node.p.idle, 0, 0, camMode === 1, ENG.vol, 0.3);
}
function motorWechsel(a) {   // anderer Wagen: alten Motor kurz ausblenden, neuen aufbauen
  const n = ENG.node, t = a.currentTime; n.out.gain.cancelScheduledValues(t); n.out.gain.setTargetAtTime(0, t, 0.04); for (const q of n.quellen) q.stop(t + 0.4);
  n.quellen[0].onended = () => n.out.disconnect(); ENG.node = buildEngine(a, engBus, klangProfil()); ENG.gear = 1; ENG.shiftCd = 0; ENG.rpm = ENG.node.p.idle;
}
function updateEngine(dt) {
  const a = ac; if (!a || !ENG.node) return; if (ENG.node.p !== klangProfil()) motorWechsel(a);
  const up = keys.KeyW || keys.ArrowUp, dn = keys.KeyS || keys.ArrowDown, v = Math.abs(st.v), rev = st.v < -0.3;
  const thrT = (up && st.v > -0.5) || (dn && st.v < 0.5 && !up) ? 1 : 0;   // Gas vorwaerts oder im Rueckwaertsgang
  ENG.thr += (thrT - ENG.thr) * Math.min(1, dt * 5);
  motorLauf(ENG, ENG.node.p, v, rev, dt);
  const load = ENG.thr * (ENG.shiftCd > 0.5 ? 0.4 : 1);   // kurze Zugkraftunterbrechung beim Schalten
  setEngine(ENG.node, a, ENG.rpm, load, v, camMode === 1, REVP.open || WR.an ? 0 : mapOpen ? ENG.vol * 0.4 : ENG.vol, REVP.open ? 0.12 : 0.04);   // v9z13: Rueckblick = Pause, Motor still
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
  // noLza: Mehrspieler und Ersatz für einen Ampelausfall, ohne seltene Einsätze
  if (DEBUG.an && SELTEN.probe && !noLza) { const c = SELTEN.liste().find(c => c.sc === SELTEN.probe); if (c) return c; }
  const L = [...CALLS.filter(c => !(noLza && c.sc === 'lza')), ...(noLza ? [] : SELTEN.liste())]; let tot = 0; for (const c of L) tot += c.w || 1;
  let r = Math.random() * tot; for (const c of L) if ((r -= c.w || 1) < 0) return c; return L[0];
}
const BOARD = ['Danke fürs Abholen!', 'Da bist du ja. Weiter geht’s!', 'Wir sind hier fertig. Fahr los!', 'Moin! Gut, dass du da bist.', ...SPRUECHE];
const CALLSIGNS = ['Peter 11/31'];   // v9s (Nutzer): Rufname des eigenen Wagens, Leitstelle ist "Peter"
let mission = null, score = 0, done = 0, callsign = CALLSIGNS[Math.floor(Math.random() * CALLSIGNS.length)];
let crew = 4, sinceWache = 0, wacheAt = 5 + Math.floor(Math.random() * 6), nextT = 0, WACHE = null;   // sinceWache und wacheAt haben keine Wirkung mehr, stehen aber im Spielstand-Code. WACHE: Polizeipraesidium Friesenring 43 (OSM amenity=police, amtliche Adresse)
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
  if (DEBUG.an || TUT.an) return;
  const r = LEARN[n] || [0, 0, 0]; r[good ? 0 : 1]++; r[2] = Date.now(); LEARN[n] = r;
  try { localStorage.setItem('sm_learn', JSON.stringify(LEARN)); } catch (e) { }
}
function pickTarget() {   // v9k: nur Adressen in den gewaehlten Stadtteilen; liegen die ausserhalb der Entfernungsstufe, darf es weiter sein
  if (diff === 3) { const t = SELTEN.zufall(); if (t) return t; }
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
function pickIn(dmin, dmax, ueberall) {
  const cands = []; let tot = 0, filt = !ueberall && distFiltered();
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
  const box = $('dlist'); box.textContent = ''; const F = distFuer, on = F ? F.on : DIST.on, DS = F ? null : distStreets();
  const info = F ? F.info : L => { const [n, k] = DS[L.i]; return k ? ` ${k} von ${n} Straßen sicher` : ` ${n} Straßen`; };
  const mk = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt) e.textContent = txt; return e; };
  const boxes = [];   // [checkbox, Liste der Blatt-Indizes]
  const cb = (label, leaves, cls, extra) => {
    const l = mk('label', cls), c = document.createElement('input'); c.type = 'checkbox';
    l.append(c, ' ' + label); if (extra) l.append(mk('small', '', extra));
    c.addEventListener('change', () => { for (const i of leaves) c.checked ? on.add(i) : on.delete(i); sync(); });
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
    for (const [c, leaves] of boxes) { const k = leaves.filter(i => on.has(i)).length; c.checked = k === leaves.length; c.indeterminate = k > 0 && k < leaves.length; }
    $('dok').disabled = !on.size; $('dwarn').style.display = on.size ? 'none' : 'block';
    if (!F && on.size) distChanged();
  }
  $('dall').onclick = () => { for (const L of DIST.l) if (L.use) on.add(L.i); sync(); };
  $('dnone').onclick = () => { on.clear(); sync(); };
  $('dspiel').onclick = () => { on.clear(); for (const i of DIST.on) on.add(i); sync(); };
  sync();
}
let distMenuOpen = false, distFuer = null;   // distFuer: { on, info, zu } vom Lern-PC, sonst gilt die Auswahl für Einsätze
function openDistMenu(open, fuer = null) {
  if (open && !DIST.l.length) { toast('Stadtteile nicht geladen'); return; }
  if (open) { distFuer = fuer; $('dmenu').classList.toggle('lern', !!fuer); $('dmh').textContent = fuer ? 'Stadtteile zum Lernen' : 'Stadtteile für Einsätze'; }
  distMenuOpen = open; $('dmenu').style.display = open ? 'flex' : 'none';
  if (open) { buildDistMenu(); $('dok').focus(); return; }
  if (distFuer) { const f = distFuer; distFuer = null; f.zu(); return; }
  if (menuOpen) { syncMenu(); $('gdist').focus(); }
  // Laeuft gerade ein Einsatz ausserhalb der Auswahl, kommt sofort ein neuer (nur im Spiel)
  if ($('start').style.display === 'none' && mission && !mission.ok && distFiltered()) {
    const dd = DIST.addrD.get(W.streets[mission.si].n), i = W.addr[W.streets[mission.si].n].indexOf(mission.adr);
    if (!dd || !DIST.on.has(dd[i])) { toast('Neuer Einsatz in deinen Stadtteilen'); newMission(); }
  }
}
// v9s: Echte Polizeiwachen mit Adresse laut OSM (amenity=police). Spielstart und Neustart an der Wache, die den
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
// Die gewaehlte Wache gilt fuer den Dienstbeginn und das Zuruecksetzen.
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
  if (!START.an && !document.body.classList.contains('playing')) { if (WACHE && WACHE !== w0) { placeAtWache(); updateTiles(st.x, st.z); updateCam(0, true); } }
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
function sayCol(text, wer = 'Kollege') {   // Kollegen: andere Stimme, kein Funkpiepen
  if (holdVoice(() => sayCol(text, wer), 1 + text.length * 0.085)) return;
  subtitle(wer, text);
  try {
    initVoices(); RADIO.id++; speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(speakable(text)); u.lang = 'de-DE'; u.rate = 1.05;
    if (VOICE.col) u.voice = VOICE.col; if (VOICE.col === VOICE.lst) u.pitch = 0.85;
    const fin = talkStart(1 + text.length * 0.085); speakDucked(u); const de = u.onend; u.onend = u.onerror = e => { de && de(e); fin(); };
    speechSynthesis.speak(u);
  } catch (e) { }
}
function placeAtWache() {
  const [dx, dz] = WACHE.d, [ux, uz] = WACHE.u, fs = (-dz * ux + dx * uz) > 0 ? 1 : -1;
  const eng = WACHE.hw < 4, sb = eng ? 0 : WACHE.hw * 0.45, vor = eng ? 6 * fs : 0; st.x = WACHE.R[0] + ux * sb + dx * vor; st.z = WACHE.R[1] + uz * sb + dz * vor; st.h = Math.atan2(-dx * fs, -dz * fs); st.v = 0;
  st.y = LEVG.size ? surfAt(st.x, st.z, -1e3) : 0; st.vy = 0;
}
// Neustart (im Menue, zur Sicherheit zweimal klicken): Punkte und Einsaetze auf null, neue Schicht an der Wache Friesenring
let restartAsk = 0;
function restartShift(confirmed) {
  if (!WACHE) return;
  if (!confirmed && performance.now() - restartAsk > 3000) { restartAsk = performance.now(); toast('Neustart an der Wache? Zum Bestätigen nochmal klicken'); return; }
  restartAsk = 0; pauseSetzen(false); clearTimeout(nextT); if (siren) setSiren(false); st.v = 0; st.steer = 0;
  if (mapOpen) { mapOpen = false; $('map').style.display = 'none'; }
  score = 0; done = 0; $('score').textContent = 0; $('done').textContent = '0 Einsätze';
  callsign = CALLSIGNS[Math.floor(Math.random() * CALLSIGNS.length)];
  toWache(true);
}
function toWache(restart) {   // Abblende, neue Schicht an der Wache, Kollegen schon an Bord
  if (WR.an || WR.wechsel) { if (!restart) { WR.pend = () => toWache(); return; } WR.schluss(true); }
  if (REVP.open && !restart) { REVP.pend = () => toWache(); return; }
  const f = $('fade'); f.style.opacity = 1;
  setTimeout(() => {
    if (START.an) return;   // inzwischen im Hauptmenue
    sceneClear(); prepClear(); clearPickup(); mission = null; chooseWache(); placeAtWache(); updateTiles(st.x, st.z); updateCam(0, true); rewarm();
    crew = plaetze(); sinceWache = 0; wacheAt = 5 + Math.floor(Math.random() * 6); updateCrew(); updateHint(true); saveGame();
    $('msg').textContent = restart ? `${callsign}: Neustart. Dienstbeginn an der ${WACHE.label}.` : `${callsign}: Zurück an der ${WACHE.label}.${LERN.an ? '' : allein() ? ' Ein neuer Kollege fährt mit.' : ' Neue Kollegen an Bord.'}`;
    setTimeout(() => { f.style.opacity = 0; toast(restart ? `Neustart an der ${WACHE.label}` : WACHE.label); schedule(2500); }, 900);
  }, 900);
}
// v9z34 (Nutzer 24.12. 06:18 Berlin, Spielstaende): nach jedem Einsatz und an der Wache automatisch speichern (localStorage sm_save, nur auf
// diesem Geraet; App-Updates ueberschreiben es nicht). Im Startbildschirm "Weiterspielen" (eigener Knopf #cont, Funktion continueGame).
const SAVE_KEY = 'sm_save';
function curSave() { return { v: 1, t: Date.now(), score, done, crew, sinceWache, wacheAt, callsign, x: +st.x.toFixed(1), z: +st.z.toFixed(1), y: +st.y.toFixed(2), h: +st.h.toFixed(3), wsel: WSEL }; }
function saveGame() { if (MP.on || DEBUG.an || LERN.an || TUT.an) return; /* der Spielstand gehört zur Kampagne */ try { localStorage.setItem(SAVE_KEY, JSON.stringify(curSave())); } catch (e) { } }
function loadSave() { try { const g = JSON.parse(localStorage.getItem(SAVE_KEY) || 'null'); return g && g.v === 1 && Number.isFinite(g.x) ? g : null; } catch (e) { return null; } }
function startPlay() {   // gemeinsamer Start fuer "Dienst beginnen", "Weiterspielen" und Mehrspieler
  pauseSetzen(false); abzugOffen = 0; START.enden(); setWagen(HAENDLER.wahl); if (ac && ac.state === 'suspended') ac.resume();
  if (TOUCH_UI && fsOK()) { let w = '1'; try { w = localStorage.getItem('sm_fs') ?? '1'; } catch (e) { } if (w !== '0') setFullscreen(true, false); }
  $('start').style.display = 'none'; document.body.classList.add('playing'); if (TOUCH_UI) try { const u = new SpeechSynthesisUtterance(' '); u.volume = 0; speechSynthesis.speak(u); } catch (e) { } audio(); loadHorn(); startEngine(); updateCrew();
}
// Nutzer 25.12.: aus dem Spielmenue zurueck zum Startbildschirm. Einzelspieler: Punkte und Ort speichern ("Weiterspielen"), der laufende
// Einsatz endet ohne Wertung. "Neuer Dienst" behaelt Punkte und Einsaetze der Kampagne (Nutzer 28.12.).
function zumHauptmenue() {
  RADIO.id++; try { speechSynthesis.cancel(); } catch (e) { }
  WR.schluss(true); TUT.kapitelZu();
  if (MP.on) { MP.verlassen(); return; }
  if (REVP.open) { REVP.pend = null; closeReview(); }
  saveGame(); TUT.ende(); pauseSetzen(false); lernModus(false); toggleDrift(false); score = 0; done = 0; crew = plaetze(); sinceWache = 0; callsign = CALLSIGNS[Math.floor(Math.random() * CALLSIGNS.length)];
  DEBUG.ende(); G.mpEnde(); $('fade').style.opacity = 0; updateCrew();
}
function continueGame() { const g = loadSave(); if (!g) { $('go').click(); return; } applySave(g, false); }
function applySave(g, live) {
  if (MP.on) return;   // live: Code im Menue waehrend der Fahrt geladen, laufenden Einsatz beenden
  if (live) { pauseSetzen(false); WR.schluss(true); clearTimeout(nextT); sceneClear(); prepClear(); clearPickup(); mission = null; }
  score = g.score | 0; done = g.done | 0; crew = Math.max(0, Math.min(plaetze(), g.crew | 0)); sinceWache = g.sinceWache | 0; wacheAt = g.wacheAt || wacheAt;
  if (g.callsign) callsign = g.callsign;
  $('score').textContent = score; $('done').textContent = `${done} ${done === 1 ? 'Einsatz' : 'Einsätze'}`;
  if (!live) startPlay();
  st.x = g.x; st.z = g.z; st.h = g.h || 0; st.v = 0; st.steer = 0; updateTiles(st.x, st.z);
  const hatY = Number.isFinite(g.y);   // v9z37: Hoehe mitspeichern; ohne sie (alter Stand, Code) lag der Wagen unter einer Bruecke statt darauf
  st.y = LEVG.size ? surfAt(st.x, st.z, hatY ? g.y + 0.5 : -1e3) : 0; st.vy = 0;
  if (LEVG.size && !hatY && surfAt(st.x, st.z, 1e3) - surfAt(st.x, st.z, -1e3) >= 0.5) resetToRoad();
  updateDensity(st.x, st.z); updateCam(0, true); rewarm(); updateCrew(); updateHint(true);
  toast(`Weiter: ${score} Punkte, ${done} Einsätze`); schedule(1800);
}
const standText = s => `${String(s.score).replace(/\B(?=(\d{3})+(?!\d))/g, '.')} Punkte, ${s.done} ${s.done === 1 ? 'Einsatz' : 'Einsätze'}`;
function startKnoepfe() {   // mit Spielstand steht „Weiterspielen“ vorn; ein neuer Dienst an der Wache behält Punkte und Einsätze
  const s = loadSave(), go = $('go'), weiter = !LERN.an && !!s; $('kstand').textContent = s ? standText(s) : 'Punkte, XP, Freischaltungen';
  go.textContent = LERN.an ? 'Losfahren' : s ? 'Neuer Dienst an der Wache' : 'Kampagne beginnen'; go.classList.toggle('zwei', weiter); $('cont').style.display = weiter ? '' : 'none';
}
function initContinue() {
  const b = $('cont'), s = loadSave(); startKnoepfe(); if (!s) return;
  b.innerHTML = 'Weiterspielen <small></small>'; b.lastChild.textContent = standText(s); b.disabled = false; b.onclick = continueGame;
}
// v9z36 (Plan Spielstaende, 24.12.): Spielstand als Code auf ein anderes Geraet mitnehmen. Menue > Spielstand: Code kopieren oder einfuegen,
// im Startbildschirm "Spielstand-Code eingeben". Code = BT1. + base64url(JSON-Liste) + . + Pruefsumme, damit Tippfehler auffallen.
function saveHash(s) { let h = 0x811c9dc5; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; } return h.toString(36).slice(-4).padStart(4, '0'); }
function b64u(s) { let t = ''; for (const c of new TextEncoder().encode(s)) t += String.fromCharCode(c); return btoa(t).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); }
function unb64u(s) { const t = atob(s.replace(/-/g, '+').replace(/_/g, '/')); return new TextDecoder().decode(Uint8Array.from(t, c => c.charCodeAt(0))); }
function saveCode(g = curSave()) {
  const J = l => JSON.stringify([...l, HAENDLER.maske()]), b = b64u(J([g.score | 0, g.done | 0, g.crew | 0, g.sinceWache | 0, g.wacheAt | 0, g.x, g.z, Math.round((g.h || 0) * 1000), g.wsel || '', g.callsign || '', WR.maske()]));
  const c = b64u(JSON.stringify([...JSON.parse(unb64u(b)), ERFOLGE.code(), XP.xp, GRUPPE.code(WR.geholt), FAHND.code(), LERNPC.code(), TUT.code()]));   // dreizehntes Feld: Errungenschaften, vierzehntes: XP, fünfzehntes: Dienstgruppe und weitere Kollegen
  const d = b64u(JSON.stringify([...JSON.parse(unb64u(c)), FIGUR.code(), XP.code(), AUSRUESTER.code(), TASER.code()]));   // eigene Figur als { fig: [...] }, unabhängig vom Platz in der Liste
  return `BT1.${d}.${saveHash(d)}`;
}
function parseCode(s) {
  const m = String(s || '').replace(/\s+/g, '').match(/^(?:BT1\.)?([A-Za-z0-9_-]+)\.([0-9a-z]{4})$/i); if (!m || saveHash(m[1]) !== m[2].toLowerCase()) return null;
  try {
    const a = JSON.parse(unb64u(m[1])); if (!Array.isArray(a) || a.length < 10) return null;
    const [score, done, crew, sinceWache, wacheAt, x, z, h, wsel, cs] = a;
    if (![score, done, crew, sinceWache, wacheAt, x, z, h].every(Number.isFinite) || done < 0 || Math.abs(x) > 3e4 || Math.abs(z) > 3e4) return null;
    return { v: 1, tz: TASER.aus(a), uf: (a.find(q => q && Number.isInteger(q.uf)) || {}).uf, tu: TUT.aus(a), fig: FIGUR.aus(a), xs: XP.aus(a), erf: a[12], xp: a[13], dgr: a[14], t: Date.now(), score, done, crew, sinceWache, wacheAt, callsign: typeof cs === 'string' ? cs.slice(0, 40) : '', x, z, h: h / 1000, wagen: a[11] | 0, wsel: typeof wsel === 'string' ? wsel.slice(0, 80) : '', fa: (a.find(q => q && Array.isArray(q.fa)) || {}).fa, lp: (a.find(q => q && Array.isArray(q.lp)) || {}).lp, koll: a[10] | 0 };
  } catch (e) { return null; }
}
function storeSave(g) { FAHND.dazu(g.fa); LERNPC.dazu(g.lp); WR.dazu(g.koll | 0, g.dgr); AUSRUESTER.dazuNeu(g.uf); try { localStorage.setItem(SAVE_KEY, JSON.stringify(g)); } catch (e) { } HAENDLER.dazu(g.wagen | 0); if (g.wsel) setWacheSel(g.wsel); XP.dazu(g.xp, g.done, g.xs); ERFOLGE.dazu(g.erf); FIGUR.dazu(g.fig); TUT.dazu(g.tu); TASER.dazu(g.tz); }
const BAD_CODE = 'Der Code ist unvollständig oder hat einen Tippfehler.';
function initImport() {   // Startbildschirm: Code eines anderen Geraets uebernehmen
  const b = $('impb'); if (!b) return;
  b.onclick = () => { const r = $('improw'), on = r.style.display === 'none'; r.style.display = on ? '' : 'none'; if (on) $('sin').focus(); };
  const go = () => {
    const g = parseCode($('sin').value), s = $('sst'); s.style.display = '';
    if (!g) { s.textContent = BAD_CODE; return; }
    storeSave(g); $('sin').value = ''; $('improw').style.display = 'none';
    s.textContent = `Spielstand übernommen: ${g.score} Punkte, ${g.done} ${g.done === 1 ? 'Einsatz' : 'Einsätze'}.` + ($('go').disabled ? ' „Weiterspielen“ erscheint, sobald die Stadt geladen ist.' : '');
    if (!$('go').disabled) initContinue();
  };
  $('sload').onclick = go;
  $('sin').onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); e.stopPropagation(); go(); } };
}
initImport();
// v9z9 (Nutzer 20.12. 17:22): Kollegen abholen, dann Einsaetze ohne Abholen dazwischen, je Einsatz steigen 2 aus. Wie viele mitfahren, haengt vom Fahrzeug ab (Nutzer 28.12.)
const CREW_PER_CALL = 2;
const plaetze = () => WAGEN[HAENDLER.nummer].plaetze, allein = () => plaetze() === 1;   // Motorrad: nur ein Kollege (Nutzer 28.12.)
let sozT = 0;
function sozius() {   // Kollege auf dem Rücksitz: nach dem Abholen erst zu sehen, wenn er am Motorrad ist
  clearTimeout(sozT); const s = car.userData.sozius; if (!s) return; const an = () => crew > 0 && !(MP.on && mission && mission.ok), zeig = () => { for (const k of s) k.visible = an(); };
  if (an() && !s[0].visible && mission && mission.kind === 'pickup' && mission.ok) sozT = setTimeout(zeig, 1800); else zeig();
}
function updateCrew() { crew = Math.min(crew, plaetze()); if (allein() || !mission || MP.on) SELTEN.an = false; $('crew').textContent = SELTEN.an ? `${crew} Kollegen, 1 Gefangener` : allein() ? (crew > 0 ? 'Kollege auf dem Rücksitz' : 'Rücksitz frei') : crew > 0 ? `${crew} Kollegen an Bord` : 'Wagen leer'; sozius(); }
function crewWechsel() {   // anderes Fahrzeug gewählt: wer schon an Bord ist, steigt um; eine laufende Abholung passt sich an
  if (crew > 0) crew = plaetze(); updateCrew(); const m = mission; if (!m || m.ok || m.kind !== 'pickup') return;
  clearPickup(); spawnPickup(m); const a = /(Einen|Zwei|Vier|Sechs) Kollegen abholen/, b = holText();
  for (const k of $('msg').childNodes) if (k.nodeType === 3) k.data = k.data.replace(a, b); if (m.spoken) m.spoken = m.spoken.replace(a, b);
}
const wieViele = () => { const z = ZAHLWORT[plaetze()]; return z[0].toUpperCase() + z.slice(1); }, holText = () => `${wieViele()} Kollegen abholen`;
function schedule(ms) { clearTimeout(nextT); if (PAUSE.an) { pauseText(); return; } if (START.an || TUT.an) return;   // im Hauptmenue keine Einsaetze, im Tutorial kommen sie aus tutorial.js
  nextT = setTimeout(newMission, ms); }
function newMission(mp) {   // mp: { tg, ruf } = gemeinsamer Einsatz im Mehrspielermodus
  if (MP.on && !(mp && mp.tg)) return;
  if (PAUSE.an) return;   // auch wenn der Aufruf noch aus Wachraum oder Rückblick kommt
  if (TUT.an && !(mp && mp.tg)) { TUT.neu(); return; }
  if (WR.an || WR.wechsel) { WR.pend = newMission; return; }   // erst nach dem Wachraum
  if (REVP.open) { REVP.pend = newMission; return; }   // erst nach "Weiter"
  clearTimeout(nextT); clearPickup(); prepClear();
  const wache = false, gef2 = SELTEN.an && !(mp && mp.tg) && crew > 0 && !allein() && !!mission && mission.ok && mission.call && mission.call.sc === 'gef1';   // Gefangener sitzt im Wagen: weiter zum Amtsgericht
  let call = mp && mp.tg ? CALLS[mp.ruf % CALLS.length] : crew > 0 ? gef2 ? TRANSPORT2 : pickCall() : null, tg = mp && mp.tg || null;
  if (call && call.ort) tg = SELTEN.fest(call.ort); if (!gef2) SELTEN.an = false;
  if (call && call.sc === 'lza') { tg = pickLZA(); if (!tg) call = pickCall(true); }
  if (!tg && EGG.test >= 0 && !(crew > 0)) tg = pickIn(120, 450);   // v9z14: Testlauf mit kurzen Wegen
  if (!tg) tg = pickTarget(); if (!tg) return;
  if (!LERN.an) hintMode = 0;
  const dist = Math.hypot(tg.S[0] - st.x, tg.S[1] - st.z);
  const route = planRoute(st.x, st.z, tg.S[0], tg.S[1]);   // v9l: Sollzeit nach kuerzestem erlaubtem Weg
  mission = { ...tg, kind: call && call.sc === 'gef1' ? 'holen' : crew > 0 ? 'deliver' : 'pickup', wache, call, t0: performance.now(), par: route ? 40 + route.len / 10.4 : 40 + dist / 8, help: hintMode > 0, onStreet: !!(call && call.ort), route, trk: [[st.x, st.z]], driven: 0, abzug: abzugOffen }; abzugOffen = 0;
  const name = W.streets[tg.si].n, head = MP.on ? 'An alle eingesetzten Kräfte: ' : `${callsign} für den ${LST_CALL}, kommen. `;
  const [dp, dv] = distPhrase(tg.adr[1], tg.adr[2]); mission.dp = dp; mission.dv = dv;
  const [ap, an] = addrPhrase(name), full = `${an} ${tg.adr[0]}`, dpT = dp ? ` ${dp}${dv ? ` (${dv})` : ''}` : '', dpS = dp ? ` ${dp}` : '';
  const msg = $('msg'); msg.innerHTML = ''; const B = t => Object.assign(document.createElement('b'), { textContent: t });
  // v9w9 (Nutzer 23:50): "Peter 11/31 für den Peter, kommen. Einsatz XY an der XYZ-Straße 123 in Münster-Stadtviertel." ohne "Kommen" am Ende
  if (!(crew > 0)) {
    spawnPickup(mission);
    msg.append(head + `${holText()}${ap}`, B(full), dpT + '.');
    mission.spoken = `${holText()}${ap}${an} ${spokenNr(tg.adr[0])}${dpS}.`;
  } else {
    showRing(mission.S); prepScene(mission);
    if (call.ort) { msg.append(head + call.vor, B(`${name} ${tg.adr[0]}`), dpT + call.nach); mission.spoken = `${call.vor}${name} ${spokenNr(tg.adr[0])}${dpS}${call.nach}`; }
    else {
    const t = call.t + (call.t.includes(',') && ap !== ', ' ? ',' : '');
    msg.append(head + `Einsatz ${t}${ap}`, B(full), dpT + '.');
    mission.spoken = `Einsatz ${t}${ap}${an} ${spokenNr(tg.adr[0])}${dpS}.`;
    }
  }
  if (MP.on) say(`An alle eingesetzten Kräfte. ${mission.spoken}`); else radioCall(mission.spoken);
  $('radio').classList.remove('live'); void $('radio').offsetWidth; $('radio').classList.add('live');
  updateCrew(); updateHint(true);
}
// Pause (Nutzer 28.12.2026): X gedrückt halten bricht den Einsatz ohne Wertung ab. Danach fährt man ohne Einsatz: Karte, Teleport und Unfälle kosten nichts
// und zählen nicht, die Wachen bleiben offen. Es kommt kein Funkspruch, bis der Spieler mit X weitermacht.
const PAUSE = { an: false, t: 0, HALTEN: 700 };
function pauseText() {
  const m = $('msg'); m.textContent = ''; m.append(Object.assign(document.createElement('b'), { textContent: 'Pause' }), `: Du fährst ohne Einsatz, nichts kostet Punkte. ${TOUCH_UI ? 'Tippe auf den Einsatz-Knopf' : 'Drücke X'} für den nächsten Einsatz. Halte unterwegs neben einem gelben Ausrufezeichen an: Wer hilft, bekommt ein paar Punkte.`); $('timer').textContent = '';
}
function pauseSetzen(an) { PAUSE.an = an; clearTimeout(PAUSE.t); document.body.classList.toggle('pause', an); $('tX').setAttribute('aria-label', an ? 'Nächster Einsatz' : LERN.an ? 'Neuer Einsatz (diesen überspringen)' : 'Neuer Einsatz (diesen überspringen), gedrückt halten: Pause'); }
function pauseBeginnen() {
  if (TUT.an && !TUT.darfPause()) { toast('Die Pause kommt gleich im Tutorial dran'); return; }
  if (PAUSE.an || MP.on || LERN.an || START.an || REVP.open) return; const lief = mission && !mission.ok;
  clearTimeout(nextT); serieRiss(); RADIO.id++; try { speechSynthesis.cancel(); } catch (e) { }
  if (lief) { clearPickup(); prepClear(); if (ACT.ring) ACT.ring.visible = false; mission = null; SELTEN.an = false; updateCrew(); hintMode = 0; }   // nach der Ankunft läuft die Szene am Einsatzort noch zu Ende
  pauseSetzen(true); pauseText(); updateHint(true); toast(lief ? 'Einsatz abgebrochen, Pause' : 'Pause');
}
function pauseEnden() { if (!PAUSE.an) return; pauseSetzen(false); toast('Weiter geht es'); $('msg').textContent = 'Warte auf Einsatz …'; newMission(); }
function xTaste() {   // Kampagne: antippen überspringt (beim Loslassen, siehe xLos), halten pausiert
  if (PAUSE.an) { pauseEnden(); return; }
  clearTimeout(PAUSE.t); PAUSE.t = setTimeout(() => { PAUSE.t = 0; if (!menuOpen && !mapOpen) pauseBeginnen(); }, PAUSE.HALTEN);
}
function xLos() { if (!PAUSE.t) return; clearTimeout(PAUSE.t); PAUSE.t = 0; if (!PAUSE.an && mission && !menuOpen && !mapOpen && !WR.an) { serieRiss(); toast('Neuer Einsatz'); newMission(); } }
function serieRiss() {   // Errungenschaft Ortskenntnisse: Karte, Hilfe, Teleport oder Überspringen auf dem Weg zum Einsatz beendet die Serie
  const m = mission; if (!m || m.ok || m.riss || m.kind !== 'deliver') return; m.riss = true; ERFOLGE.riss();
}
function viertelVon(m) { const [sp, v] = distPhrase(m.adr[1], m.adr[2]); return v && sp === 'in Münster-Mitte' ? v : sp.replace(/^(in Münster-|auf der )/, ''); }   // Name wie im Funkspruch
function checkMission() {
  if (!mission || mission.ok) return;
  const m = mission; if (hintMode > 0) { m.help = true; hilfeKosten(); }
  if (m.help || m.tele || m.mapPaid || mapOpen) serieRiss();
  const el = (performance.now() - m.t0) / 1000;
  if (MP.on && !MP.gestartet()) { $('timer').textContent = ''; return; }
  if (m.trk) { const [lx, lz] = m.trk[m.trk.length - 1], dd = Math.hypot(st.x - lx, st.z - lz); if (dd > 4) { if (dd < 60) m.driven += dd; m.trk.push([st.x, st.z]); } }
  $('dring').textContent = !LERN.an && !MP.on ? stufe(m).name : '';
  $('timer').textContent = `${Math.floor(el / 60)}:${String(Math.floor(el % 60)).padStart(2, '0')} / Soll ${Math.floor(m.par / 60)}:${String(Math.floor(m.par % 60)).padStart(2, '0')}${m.abzug ? ` · −${m.abzug}` : ''}`;
  const dS = Math.hypot(m.S[0] - st.x, m.S[1] - st.z);
  if (!m.onStreet && dS > 40 && distToStreet(m.si, st.x, st.z) < 4) { m.onStreet = true; toast(m.wache ? `${WACHE.street} – die Wache ist Hausnummer ${WACHE.nr}` : 'Richtige Straße – jetzt Hausnummer ' + m.adr[0] + ' suchen'); }
  if (m.rad && dS < 75 && !m.nah) { m.nah = true; toast(m.kind === 'holen' ? 'Der Hintereingang liegt auf der Rückseite der Wache' : 'Der Eingang liegt am Vorplatz Am Stadtgraben'); }
  if (dS > (m.rad || m.hw + 7)) return;
  if (Math.abs(st.v) > 2.8) { if (!m.slow) { m.slow = true; toast(m.kind === 'pickup' ? (allein() ? 'Anhalten zum Aufsteigen' : 'Anhalten zum Einsteigen') : allein() ? 'Anhalten zum Absteigen' : 'Anhalten zum Aussteigen'); } return; }
  m.ok = true;
  const full = m.wache ? WACHE.label : `${W.streets[m.si].n} ${m.adr[0]}`;
  if (MP.on) {   // Mehrspielermodus: Zeit, Platz und Punkte vergibt der Raum-Server
    learnNote(W.streets[m.si].n, el <= m.par * 1.25); MP.angekommen(); done++;
    if (m.trk && m.trk.length > 3) ROUTE.last = { trk: m.trk, route: m.route, goal: m.S, driven: m.driven, viol: m.viol || 0, name: full, res: 'Am Einsatzort' };
    $('msg').textContent = `Am Einsatzort ${full} eingetroffen.`; if (ACT.ring) ACT.ring.visible = false; startScene(m); sozius(); updateHint(true); return;
  }
  let pts = m.kind !== 'deliver' ? Math.max(10, Math.round(50 + (m.par - el))) : Math.max(20, zeitPunkte(m, m.par - el));
  if (!m.wache && !m.tele) learnNote(W.streets[m.si].n, !m.help && el <= m.par * 1.25);
  pts = Math.max(0, pts - (m.abzug || 0)); if (m.tele || LERN.an) pts = 0;   // v9w2: nach Teleport ohne Punkte
  score += pts; $('score').textContent = score; const xp = m.kind === 'deliver' ? XP.einsatz(m.par - el, m.tele) : 0;
  if (m.trk && m.trk.length > 3) { ROUTE.last = { trk: m.trk, route: m.route, goal: m.S, driven: m.driven, viol: m.viol || 0, name: `${W.streets[m.si].n} ${m.adr[0]}`,
    res: `${m.kind === 'pickup' ? (allein() ? 'Kollege aufgestiegen' : 'Kollegen eingestiegen') : m.kind === 'holen' ? 'Gefangener eingestiegen' : 'Am Einsatzort'}${LERN.an ? '' : ` +${pts} Punkte`}${xp ? `, +${xp} XP` : ''}${m.tele ? ' (Teleport)' : m.abzug && !LERN.an ? ` (Abzüge −${m.abzug})` : ''}` }; showReview(ROUTE.last); }
  if (m.kind === 'pickup') {
    boardPickup(); crew = plaetze();
    toast(`${allein() ? 'Kollege aufgestiegen' : `${plaetze()} Kollegen eingestiegen`} +${pts}${m.tele ? ' (Teleport)' : m.abzug && !LERN.an ? ` (Abzüge −${m.abzug})` : ''}`); $('msg').textContent = `${callsign}: ${wieViele()} Kollegen an der ${full} aufgenommen.`;
    const egg = m.egg != null ? EGGS[m.egg] : null; if (egg) WR.abgeholt(m.egg);
    setTimeout(() => egg ? sayEgg(egg) : sayCol(rnd(BOARD)), 600);
    if (EGG.test >= 0) {   // v9z14 Testlauf: gleich den naechsten abholen
      if (++EGG.test >= EGG.liste.length) { EGG.test = -1; setTimeout(() => toast('Test fertig: alle abgeholt'), 2500); } else crew = 0;
    }
    schedule(4200);
  } else if (m.kind === 'holen') {   // Gefangenentransport, erste Fahrt: Gefangener steigt ein, danach geht es zum Amtsgericht
    if (ACT.ring) ACT.ring.visible = false; sceneClear(); if (ACT.prep.m !== m) prepScene(m); const S = ACT.scene = ACT.prep; ACT.prep = newBox(); SELTEN.einsteigen(S, (ms, f) => setTimeout(() => { if (S === ACT.scene) f(); }, ms));
    const bleibt = !LERN.an && crew > 2 && crew >= plaetze(); if (bleibt) crew -= 2;   // sonst fehlt der Platz
    toast(`Gefangener eingestiegen${LERN.an ? '' : ` +${pts}`}${m.tele ? ' (Teleport)' : m.abzug && !LERN.an ? ` (Abzüge −${m.abzug})` : ''}`); $('msg').textContent = `${callsign}: Gefangener an der Wache Friesenring übernommen${bleibt ? ', zwei Kollegen bleiben auf der Wache' : ''}.`;
    setTimeout(() => sayCol('Er sitzt, angeschnallt ist er auch. Ab zum Amtsgericht.'), 600); schedule(5200);
  } else {
    SELTEN.an = false; done++; sinceWache++; $('done').textContent = `${done} ${done === 1 ? 'Einsatz' : 'Einsätze'}`; crew = LERN.an ? plaetze() : Math.max(0, crew - CREW_PER_CALL);
    toast(`Am Einsatzort!${LERN.an ? '' : ` +${pts}`}${xp ? `, +${xp} XP` : ''}${m.tele ? ' (Teleport)' : m.abzug && !LERN.an ? ` (Abzüge −${m.abzug})` : ''}`); $('msg').textContent = `${callsign}: Am Einsatzort ${full} eingetroffen, ${allein() ? 'dein Kollege übernimmt' : 'zwei Kollegen übernehmen'}${crew > 0 && !LERN.an ? `, ${crew} weiter an Bord` : ''}.`;
    if (!m.tele) ERFOLGE.einsatz(viertelVon(m), !m.riss); if (!m.tele && (m.call === TRANSPORT2 || SELTENE.includes(m.call))) ERFOLGE.mehr('selt');
    if (ACT.ring) ACT.ring.visible = false; startScene(m);
    schedule(10000);   // Rückkehr zur Wache nach 5 bis 10 Einsätzen entfernt (Nutzer 29.12.)
  }
  if (!LERN.an) hintMode = 0;   // Hilfe endet mit dem Einsatz
  updateCrew(); updateHint(true); saveGame();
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
// Eigene Figur (platz) fein, alle anderen einfacher; roh: der Wachraum baut erst noch Ellbogen und Knie an und rundet dann selbst
function makeFigure(o) { const f = VORRAT.nimm(o); if (f) { scene.add(f); return f; } o = figAus(o); return mitStufe(o.platz ? 0 : 1, () => figurBauen(o)); }
function figurBauen(o) {   // Blickrichtung -z
  const uni = SCHNITTE.includes(o.kleid), UX = { colored, merge };   // Kleidung vom Ausrüster statt der Uniform mit Weste (Nutzer 28.12.)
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
    if (!uni || !uniBein(o, s, p, UX, figMat)) add(merge(lg), p);
    const a = new THREE.Group(); a.position.set(s * 0.275, 1.46, 0); g.add(a); arms.push(a);
    const am = [boxG(0.11, 0.56, 0.12, 0, -0.28, 0, o.top), boxG(0.09, 0.09, 0.09, 0, -0.6, 0, o.skin)];
    if (o.officer) {   // weisse Paspel um den Oberarm, Strickbuendchen; links das NRW-Aermelabzeichen (Wappen auf Dunkelblau)
      am.push(boxG(0.116, 0.014, 0.126, 0, -0.19, 0, '#e8ecf0'), boxG(0.115, 0.05, 0.125, 0, -0.52, 0, mixCol(o.top, '#000', 0.2)));
    }   // das Wappen hängt uniAbz an
    if (uni) uniArm(o, s, a, UX, figMat); else { add(merge(am), a); if (o.officer && s < 0) uniAbz(a, o.top, 0.055); }
  }
  const body = [boxG(0.42, 0.6, 0.24, 0, 1.2, 0, o.top), boxG(0.1, 0.08, 0.1, 0, 1.53, 0, o.skin)];
  if (o.vest) body.push(boxG(0.45, 0.5, 0.28, 0, 1.24, 0, o.vest), boxG(0.44, 0.07, 0.26, 0, 0.93, 0, '#14181f'), boxG(0.07, 0.09, 0.05, -0.14, 1.44, -0.155, '#111'));   // v9z14: Schutzweste ueber Zivil
  // v9z17 (Nutzer 21.12. 23:22, Fotos Polizei Muenster): dunkelblaue Strickjacke, dunkle Schutzweste mit Taschen und POLIZEI, hellblauer
  // Hemdkragen, schwarzes Koppel, Funkgeraet an der Schulter; Reflektoren eingeklappt (kein Neongelb, keine hellen Streifen)
  if (o.officer && !uni) body.push(boxG(0.45, 0.48, 0.28, 0, 1.25, 0, UNI.vest), boxG(0.44, 0.07, 0.26, 0, 0.93, 0, '#111318'),
    boxG(0.17, 0.06, 0.15, 0, 1.5, 0, '#a9c3e2'), boxG(0.12, 0.13, 0.04, -0.11, 1.09, -0.155, UNI.pouch), boxG(0.12, 0.13, 0.04, 0.11, 1.09, -0.155, UNI.pouch),
    boxG(0.09, 0.08, 0.04, 0.12, 1.24, -0.152, UNI.pouch), boxG(0.06, 0.12, 0.04, -0.15, 1.39, -0.16, '#0c0d10'), boxG(0.012, 0.07, 0.012, -0.135, 1.48, -0.16, '#0c0d10'),
    boxG(0.46, 0.04, 0.05, 0, 1.47, 0.0, UNI.vest));
  if (uni) { uniRumpf(o, g, UX, figMat); taserHolster(o, g, UX, figMat, westenmass); } else add(merge(body), g);
  const head = new THREE.Group(); head.position.y = 1.63; g.add(head);
  const hp = figKopf(o, head, UX, figMat);
  if (o.muetze) { const n = head.children.length, l = uniMuetze(UX, head, o.muetze); hp.push(...muetzeHoch(l, head.children.slice(n))); } else if (o.helm) hp.push(...uniHelm(UX, undefined, o.helm, head));
  add(merge(hp), head);
  if (o.officer && !uni) schulterklappen(o, g, UX, figMat);
  if (o.officer && !uni) {   // Schriftzug POLIZEI auf der Weste: hinten gross, vorn klein auf der Brust (wie auf den Fotos)
    if (!polMat) { const c = document.createElement('canvas'); c.width = 128; c.height = 32; const x = c.getContext('2d'); x.fillStyle = UNI.vest; x.fillRect(0, 0, 128, 32); x.fillStyle = '#d9dee6'; x.font = '700 22px Arial, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('POLIZEI', 64, 17); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; polMat = new THREE.MeshLambertMaterial({ map: t }); }
    const pl = new THREE.Mesh(new THREE.PlaneGeometry(0.38, 0.095), polMat); pl.position.set(0, 1.33, 0.142); g.add(pl);
    const pf = new THREE.Mesh(new THREE.PlaneGeometry(0.17, 0.045), polMat); pf.position.set(0.06, 1.37, -0.142); pf.rotation.y = Math.PI; g.add(pf);
  }
  if (o.vest) {   // v9z14: POLIZEI auf der Weste (Zivilkraefte)
    if (!vestMat) { const c = document.createElement('canvas'); c.width = 128; c.height = 32; const x = c.getContext('2d'); x.fillStyle = o.vest; x.fillRect(0, 0, 128, 32); x.fillStyle = '#e6e9ee'; x.font = '700 22px Arial, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('POLIZEI', 64, 17); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; vestMat = new THREE.MeshLambertMaterial({ map: t }); }
    const pl = new THREE.Mesh(new THREE.PlaneGeometry(0.38, 0.1), vestMat); pl.position.set(0, 1.34, 0.142); g.add(pl);
    const pf = pl.clone(); pf.geometry = pl.geometry.clone(); pf.position.z = -0.142; pf.rotation.y = Math.PI; g.add(pf);
  }
  const pad = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.14, 0.015), new THREE.MeshLambertMaterial({ color: '#f2f2ea' })); pad.position.set(0, -0.6, -0.07); pad.visible = false; arms[0].add(pad);
  g.userData = { legs, arms, head, pad };
  if (!o.roh) koerper(g, o);   // Statur und Groesse (auch sc)
  scene.add(g); return g;
}
// v9z14: Haare und Gesicht fuer die besonderen Kollegen (Kopfmitte 0, Gesicht nach -z, Kopfradius 0,12)
let vestMat = null;
const mixCol = (a, b, k) => '#' + new THREE.Color(a).lerp(new THREE.Color(b), k).getHexString();
function makeDog() {
  const g = new THREE.Group(), c = '#8a5a2b', add = geo => { const m = new THREE.Mesh(geo, figMat); m.castShadow = true; g.add(m); };
  add(merge([boxG(0.24, 0.24, 0.62, 0, 0.46, 0, c), boxG(0.2, 0.2, 0.24, 0, 0.62, -0.38, c), boxG(0.1, 0.08, 0.12, 0, 0.58, -0.54, '#2a1c10'), boxG(0.05, 0.05, 0.28, 0, 0.6, 0.38, c)]));
  const legs = []; for (const [x, z] of [[-0.08, -0.22], [0.08, -0.22], [-0.08, 0.22], [0.08, 0.22]]) { const p = new THREE.Group(); p.position.set(x, 0.36, z); g.add(p); legs.push(p); const m = new THREE.Mesh(boxG(0.07, 0.36, 0.07, 0, -0.18, 0, c), figMat); p.add(m); }
  g.userData = { legs }; scene.add(g); return g;
}
const OFFICER = () => VORRAT.hole('pol'), CIVIL = () => VORRAT.hole('ziv');
const neuBeamt = () => {   // v9z17: ohne Muetze wie auf Nutzers Fotos; Haare kurz oder zusammengebunden, teils Bart
  const tied = Math.random() < 0.3, hair = rnd(HAIR), o = { top: UNI.top, pants: UNI.pants, skin: rnd(SKIN), officer: true, cap: false, hair, hs: tied ? 'bun' : 'short' };
  if (!tied && Math.random() < 0.4) { o.beard = Math.random() < 0.5 ? 'stubble' : 'light'; o.bc = hair; }
  return o;
};
const MEDIC = () => ({ top: '#f26b1d', pants: '#2d3442', skin: rnd(SKIN), hair: rnd(HAIR) });   // Rettungsdienst (Warnkleidung)
const neuZivil = () => ({ top: rnd(TOPS), pants: rnd(PANTS), skin: rnd(SKIN), hair: rnd(HAIR) });
function umziehen() {   // Auswahl beim Ausrüster geändert: auch wer schon auf der Straße steht, zieht sich um
  for (const a of ACT.list) if (a.o && a.o.officer) { const alt = a.g; a.o = { ...a.o, ...AUSRUESTER.tracht() }; a.g = makeFigure(a.o); a.g.visible = alt.visible; figWeg(alt); pose(a); }
}
function figWeg(g) { scene.remove(g); g.traverse(o => { if (o.geometry && (o.material === figMat || o.userData.kleid)) o.geometry.dispose(); }); }
function addActor(o, p, h, mode) { if (o.officer) o = { ...o, ...AUSRUESTER.tracht() }; const a = { o, g: o === 'dog' ? makeDog() : makeFigure(o), dog: o === 'dog', x: p[0], z: p[1], h: h || 0, mode: mode || 'idle', tgt: null, spd: 1.4, then: 'idle', faceP: null, ph: Math.random() * 6 }; ACT.list.push(a); pose(a); return a; }
function removeActor(a) { figWeg(a.g); ACT.list = ACT.list.filter(b => b !== a); }
function walkTo(a, p, spd, then, faceP, onArrive) { if (!a) return; a.tgt = p; a.spd = spd; a.then = then || 'idle'; a.faceP = faceP || null; a.onArrive = onArrive || null; }
function carSide(k) {   // Ausstiegspunkte rechts am Streifenwagen (Beifahrertuer, Schiebetuer)
  const fx = -Math.sin(st.h), fz = -Math.cos(st.h), rx = -fz, rz = fx, al = [0.6, -0.9, -1.25, -0.55, -1.6, -0.2][k] ?? -0.9;
  const ab = CAR_HW + 0.38; return [st.x + rx * ab + fx * al, st.z + rz * ab + fz * al];
}
// v9z14 (Nutzer 20.12. 20:47): Easter Egg – bei jeder 3. bis 5. Abholung (seit 21.12., vorher 4–6, davor etwa jedes 7.) steht einer von sieben besonderen Kollegen bei den vier Kollegen
// und sagt beim Einsteigen seinen Satz (eigene Stimme). sc = Groesse [Breite, Hoehe, Tiefe], hs = Haare, s = gesprochene Fassung.
// Nutzer 21:05: Blonde 70 %, die beiden anderen Kolleginnen 80 % (vorher 50/60 %).
const EGG_UNI = { top: UNI.top, pants: UNI.pants, officer: true, cap: false, sterne: 1 };   // Special Kollegen: vorerst alle ein Stern (Nutzer 28.12.)
const EGGS = LEUTE.map(p => p.uni ? { ...EGG_UNI, ...p } : p);   // Aussehen und Sätze: kollegen.js
const EGG = { p: 0.25, test: -1 };   // v9z18 (Nutzer 21.12. 23:53): bei jeder Abholung 25 % Chance (im Schnitt jede 4.), statt festem Abstand
// Vorher: Nutzer 20.12. 21:54 fester Abstand 4–6, 21.12. 11:28 3–5 (localStorage sm_eggn, entfaellt).
function eggDue() {
  try { localStorage.removeItem('sm_eggn'); } catch (e) { }
  if (TUT.an || GRUPPE.nr < 0) return false;   // noch keine Dienstgruppe freigeschaltet
  if (DEBUG.an && GRUPPE.leute().some(i => DEBUG.zu.has('k' + i))) return true;   // im Debug-Modus gesperrte Special Kollegen kommen sofort
  return Math.random() < EGG.p;
}
function eggNext() {   // Beutel je Dienstgruppe: alle kommen einmal dran, bevor sich jemand wiederholt
  const alle = GRUPPE.leute(), key = GRUPPE.nr ? `sm_egg${GRUPPE.nr}` : 'sm_egg'; if (DEBUG.an) { const z = alle.filter(i => DEBUG.zu.has('k' + i)); return rnd(z.length ? z : alle); }
  let bag = []; try { bag = JSON.parse(localStorage.getItem(key) || '[]'); } catch (e) { }
  bag = Array.isArray(bag) ? bag.filter(i => alle.includes(i)) : []; if (!bag.length) { bag = alle; for (let i = bag.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [bag[i], bag[j]] = [bag[j], bag[i]]; } }
  const i = bag.shift(); try { localStorage.setItem(key, JSON.stringify(bag)); } catch (e) { } return i;
}
function gruppenWechsel() {   // andere Dienstgruppe gewählt: Wer an einer laufenden Abholung wartet, wird ausgetauscht
  const m = mission; if (m && !m.ok && m.kind === 'pickup' && m.egg != null && EGG.test < 0) { m.egg = eggNext(); clearPickup(); spawnPickup(m); }
  WR.neuBesetzen(); ERFOLGE.malen0();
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
function sayEgg(e, name) {
  const parts = e.s || [[e.t, 1]], buf = eggRec(e);
  if (holdVoice(() => sayEgg(e, name), buf ? buf.duration + 0.4 : 1.4 + parts.reduce((a, [t, k]) => a + t.length * 0.085 / k, 0))) return;
  subtitle(name || e.n, e.t);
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
// Abholpunkt: so viele Kollegen winken, wie ins Fahrzeug passen, blauer Kreis
function spawnPickup(m) {
  const h = Math.atan2(-(m.R[0] - m.S[0]), -(m.R[1] - m.S[1]));
  if (m.egg == null && !m.eggC) { m.eggC = true; m.egg = EGG.test >= 0 ? EGG.liste[EGG.test] : eggDue() ? eggNext() : null; }
  if (m.egg != null) eggRec(EGGS[m.egg]);   // Aufnahme schon vorladen
  const pl = Array.from({ length: plaetze() }, (_, i) => i - (plaetze() - 1) / 2), ek = m.egg != null ? Math.floor(Math.random() * pl.length) : -1;
  pl.forEach((s, i) => { const a = addActor(i === ek ? EGGS[m.egg] : OFFICER(), [m.S[0] + m.d[0] * 0.7 * s, m.S[1] + m.d[1] * 0.7 * s], h, 'wave'); a.both = i % 2 === 1; ACT.pick.push(a); });
  showRing(m.S);
}
// Testlauf (nur in der Testfassung im Menue): alle sieben nacheinander, Abholorte in der Naehe
function eggTest() {
  if (GRUPPE.nr < 0) { toast('Erst eine Dienstgruppe freischalten'); return; }
  if (!W || $('start').style.display !== 'none') return;
  pauseSetzen(false); WR.schluss(true); openMenu(false); EGG.test = 0; EGG.liste = GRUPPE.leute(); crew = 0; updateCrew(); clearTimeout(nextT);
  if (mission && !mission.ok) mission = null;
  toast(`Test: ${EGG.liste.length} Special Kollegen nacheinander abholen`); nextT = setTimeout(newMission, 600);
}
function verdecktVon(x, z) {   // steht ein Haus zwischen dem Streifenwagen und dem Punkt? Schritte von 6 m gegen die Hauskanten
  const dx = x - st.x, dz = z - st.z, L = Math.hypot(dx, dz); for (let d = 12; d < L - 8; d += 6) { const u = d / L, w = nearestWall(st.x + dx * u, st.z + dz * u, 3.2); if (w && Math.abs((w[2] * dz - w[3] * dx) / (Math.hypot(w[2], w[3]) * L || 1)) > 0.25) return true; } return false;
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
function propCar(p, h, model, hazard) {   // model 0 bis 5: Bauform, das Modell dazu wird gewürfelt; ab 7 genau dieses Modell
  const M = CARMODELS[variante(model, Math.random())], g = new THREE.Group();
  let pk = Math.random() * 100, col = PAINT[0][0]; for (const [c, w] of PAINT) { if ((pk -= w) < 0) { col = c; break; } }
  g.add(new THREE.Mesh(M.body, M.farbig(col)));
  g.userData.obst = true;   // v9s: Verkehr faehrt um Unfall- und Falschparkerautos herum
  if (hazard) { const hm = new THREE.MeshBasicMaterial({ color: '#ff9a1a' }); (BUILD || ACT.scene).haz.push(hm); for (const sx of [-1, 1]) for (const sz of [-1, 1]) { const l = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.07, 0.12), hm); l.position.set(sx * M.W * 0.34, M.H > 1.6 ? 0.95 : 0.78, sz * (M.L / 2 - (sz < 0 ? 0.1 : 0.03))); g.add(l); } }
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
function propPolizei(p, h) {   // stehender Streifenwagen mit Blaulicht für „Kollegen brauchen Hilfe“, einmal gebaut
  if (!propPolizei.v) { const l = []; parkedPoliceInit(1, l); propPolizei.v = l.map(i => { scene.remove(i); return [i.geometry, i.material]; }); }
  const g = new THREE.Group(), bm = new THREE.MeshBasicMaterial({ color: '#3b6bff' }); for (const [a, b] of propPolizei.v) g.add(new THREE.Mesh(a, b)); (BUILD || ACT.scene).blue.push(bm);
  for (const x of [-0.5, 0.5]) { const l = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.1, 0.22), bm); l.position.set(x, 2.0, -0.02); g.add(l); }
  g.userData.obst = true; const o = propAdd(g, p[0], p[1], h, 0.08); o.traverse(c => { if (c.isMesh && c.material.transparent) { c.castShadow = false; c.renderOrder = 3; } }); return o;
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
      default: SELTEN.prep(m, B, G);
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
  const offs = (allein() ? [0] : [0, 1]).map(k => { const a = addActor(OFFICER(), carSide(k), st.h - Math.PI / 2, 'idle'); S.actors.push(a); return a; });   // Motorrad: nur einer, dann ist B leer und walkTo(B) tut nichts
  const [A, B] = offs, Fa = a => ({ get 0() { return a.x; }, get 1() { return a.z; } });
  const later = (ms, f) => setTimeout(() => { if (S === ACT.scene) f(); }, ms);
  switch (m.call.sc) {
    case 'unfall':
      walkTo(A, PA(R.k1, -0.75), 1.5, 'notes', Fa(R.c1));
      walkTo(B, LA(-12), 1.7, 'idle', null, b => { propTriangle(LA(-12), hLane + Math.PI); later(900, () => walkTo(b, PA(R.k2 - 1.5, -0.75), 1.6, 'notes', Fa(R.c2))); });
      break;
    case 'rangelei':
      walkTo(A, P(1.3, -0.6), 4.3, 'talk', Fa(R.c1), () => { walkTo(R.c1, P(2.3, 0.45), 1.3, 'idle', Fa(A)); if (!B) walkTo(R.c2, P(-2.4, 0.45), 1.3, 'idle', Fa(A)); });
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
      next(B || A, 0); if (B) walkTo(A, PA(3, -0.5), 1.4, 'radio', LA(20));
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
      walkTo(A, P(1.6, -0.5), 1.6, 'talk', Fa(R.c1), () => { walkTo(R.c1, P(2.7, 0.45), 1.0, 'talk', Fa(A)); if (!B) walkTo(R.c2, P(-2.8, 0.45), 1.0, 'idle', Fa(A)); });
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
    default: SELTEN.start(m, S, G, A, B, later);
  }
  if (!B && R.say) R.say = R.rtw ? 'Rettungsdienst ist schon da. Ich nehme den Unfall auf.' : 'Leitstelle, eine Person verletzt, bitte einen RTW.';   // Unfall mit Verletzten, allein vor Ort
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
  if (a.o) rx += SELTEN.pose(a, A0, A1, p);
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
  for (const B of [ACT.scene, ACT.prep]) if (B.ref.tick) B.ref.tick(dt, t);
  const on = (t % 800) < 400; for (const hm of ACT.scene.haz.concat(ACT.prep.haz)) hm.color.set(on ? '#ff9a1a' : '#3a2410');
  const bl = (t % 600) < 200 || ((t % 600) > 300 && (t % 600) < 400); for (const bm of ACT.scene.blue.concat(ACT.prep.blue)) bm.color.set(bl ? '#4a78ff' : '#0b1638');
}

// ------------------------------------------------------------ Hilfestellung (T): Lichtsaeule am Zielort und/oder Richtungspfeil
// Kampagne und Freies Lernen (Nutzer 28.12.2026): Die Kampagne speichert Punkte, XP und Freigeschaltetes; Hilfe und Unfälle kosten dort etwas, ein
// Teleport macht den Einsatz wertlos. Freies Lernen: nur Einsätze, ohne Punkte, Wachen und Abholen, immer Vito mit Pulli und Weste; gespeichert wird nur der Lernstand.
const LERN = { an: false };
const PREIS = { hilfe: { 1: ['Lichtsäule', 50], 3: ['Lichtsäule + Pfeil', 75], 5: ['Wegmarkierung', 100] }, tipp: 25, karte: 50, unfall: 25, unfallXP: 10 };   // je Einsatz einmal; ein Einsatz bringt rund 250 Punkte und 100 XP
// Dringlichkeit (Nutzer 29.12.2026): zeit = Punkte je Sekunde, unfall = Abzug je Unfall. Wer 40 % unter der Sollzeit bleibt, bekommt in jeder Stufe gleich viel
// (rund 250 Punkte); eilige Einsätze belohnen Tempo stärker und bestrafen Trödeln, bei ruhigen kommt es auf unfallfreies Fahren an.
const STUFEN = { sofort: { zeit: 4, unfall: 10, name: 'dringend' }, eilig: { zeit: 3, unfall: 15, name: 'eilig' }, normal: { zeit: 2, unfall: PREIS.unfall, name: '' }, ruhig: { zeit: 1, unfall: 50, name: 'ohne Eile' } };
const DRINGLICH = {   // nach Szene (sc) in CALLS und einsaetze.js, was fehlt ist normal
  sofort: ['kollegen', 'schlaegerei', 'flucht', 'bewusstlos', 'hgewalt', 'hilferuf', 'vup'],
  eilig: ['rangelei', 'einbruch', 'hilflos', 'torkel', 'radsturz', 'randale', 'laden', 'gestohlen', 'bombe', 'brand', 'roller2', 'baum'],
  ruhig: ['unfall', 'tuer', 'zeuge', 'parker', 'sachb', 'gef2', 'santa', 'schafe']
};
function stufe(m) {
  const c = m && m.kind === 'deliver' && m.call; if (!c) return STUFEN.normal; if (c.t === 'vermisstes Kind') return STUFEN.eilig;   // teilt sich die Szene mit dem Fahrraddiebstahl
  for (const k in DRINGLICH) if (DRINGLICH[k].includes(c.sc)) return STUFEN[k]; return STUFEN.normal;
}
const zeitPunkte = (m, rest) => Math.round(100 + rest * 2 + (stufe(m).zeit - 2) * (rest - m.par * 0.4));
function lernModus(an) {
  LERN.an = an; document.body.classList.toggle('lernen', an); HAENDLER.fest = an ? 'vito' : ''; AUSRUESTER.fest = an ? { kleid: 'pulli', weste: true, kopf: '' } : null;
  XP.an = !an; XP.malen(); if (an) sterneSetzen(1); hintLaden(); startKnoepfe();
}
const darfWeiter = () => LERN.an || DEBUG.an;   // Einsatz überspringen
let abzugOffen = 0;   // Unfälle zwischen zwei Einsätzen, zählen beim nächsten
function abziehen(n) {   // Abzüge gehen von den Punkten des laufenden Einsatzes ab, höchstens bis 0; Gesammeltes bleibt unberührt (Nutzer 28.12.2026)
  if (mission && !mission.ok) mission.abzug = (mission.abzug || 0) + n; else abzugOffen += n;
}
function hilfeKosten() {   // je Einsatz einmal; eine stärkere Hilfe kostet nur den Aufpreis
  const m = mission; if (LERN.an || MP.on || !hintMode || !m || m.ok) return; const [name, preis] = PREIS.hilfe[hintMode], n = preis - (m.hilfe || 0); if (n <= 0) return;
  m.hilfe = preis; abziehen(n); toast(`${name}: −${n} Punkte`);
}
function tippHolen() {   // Tipp per Funk (Nutzer 29.12.2026): kostet je Einsatz einmal, danach nur noch Wiederholung; zählt wie jede Hilfe nicht als „ohne Hilfe gefunden“
  const m = mission; if (MP.on) { toast('Im Mehrspielermodus ohne Hilfe'); return; }
  if (PAUSE.an || !m || m.ok) { toast('Einen Tipp gibt es im nächsten Einsatz'); return; }
  if (!m.tipp) {
    m.tipp = TIPP.satz({ strassen: W.streets, abstand: distToStreet, anrede: addrPhrase }, m.si, m.S[0], m.S[1]); m.help = true;
    if (!LERN.an) { abziehen(PREIS.tipp); toast(`Tipp: −${PREIS.tipp} Punkte`); }
    $('msg').append(` Tipp: ${m.tipp}`);
  } else { radioCollapse(false); if (!FUNKP.pin) FUNKP.t = setTimeout(() => radioCollapse(true), 10000); }
  radioExchange([['car', 'Gib mir mal einen Tipp, Peter.'], ['lst', m.tipp]]);
}
function unfall() {   // vom eigenen Wagen verursacht; mehrere Berührungen kurz nacheinander sind ein Unfall wie bei den Errungenschaften
  if (PAUSE.an) return;
  ERFOLGE.unfall(); const t = performance.now(); if (LERN.an || MP.on || START.an || t - (unfall.t ?? -1e9) < 2000) return; unfall.t = t;
  const n = stufe(mission && !mission.ok ? mission : null).unfall; abziehen(n); const x = -XP.geben(-PREIS.unfallXP); notice(`Unfall: −${n} Punkte${x > 0 ? `, −${x} XP` : ''}`);
}
let hintMode = 0;   // Bits: 1 Lichtsaeule, 2 Pfeil (Richtung zum Ziel), 4 Wegmarkierung. Stufen (Nutzer): 0, 1, 3, 5
const HINT_STEPS = [0, 1, 3, 5];
const hintKey = () => 'sm_hintl';   // nur das Freie Lernen merkt sich die Hilfe
function hintLaden() { if (!LERN.an) { hintMode = 0; return; } /* Kampagne: jeder Einsatz beginnt ohne Hilfe, damit sie nie ungewollt Punkte kostet (Nutzer 28.12.) */ try { hintMode = +localStorage.getItem(hintKey()) || 0; if (!HINT_STEPS.includes(hintMode)) hintMode = hintMode ? 3 : 0; } catch (e) { } }
hintLaden();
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
  if (MP.on) { toast('Kein Teleport im Mehrspielermodus'); return; }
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
  toast(`Teleport: ${W.streets[s[0]].n}${di >= 0 ? ', ' + DIST.l[di].n : ''}${mission && !mission.ok ? (LERN.an ? '' : ' – keine Punkte und XP für diesen Einsatz') : ''}`);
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
  if (on && MP.on && !MP.karteDarf()) return;
  const war = mapOpen; mapOpen = on; $('map').style.display = on ? 'block' : 'none';
  if (!on) return;
  mapPrep(); mapUI();
  if (!MP.on && !LERN.an && !war && mission && !mission.ok) { mission.mapPaid = true; abziehen(PREIS.karte); toast(`Karte während des Einsatzes: −${PREIS.karte} Punkte`); }   // bei jedem Öffnen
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
  if (MP.on) MP.karteMalen(g, P);
  const [ax, az] = P(st.x, st.z);   // eigener Wagen
  g.save(); g.translate(ax, az); g.rotate(-st.h); g.fillStyle = '#ffd23f'; g.strokeStyle = '#111'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(0, -11); g.lineTo(8, 9); g.lineTo(-8, 9); g.closePath(); g.fill(); g.stroke(); g.restore();
}
function setHint(m) {
  if (MP.on) { toast('Im Mehrspielermodus ohne Hilfe'); return; }
  if (PAUSE.an) { toast('Pause: Hilfe gibt es im nächsten Einsatz'); return; }
  hintMode = m; setHint.t = performance.now(); if (LERN.an) try { localStorage.setItem(hintKey(), hintMode); } catch (e) { }
  toast(HINT_NAMES[hintMode]); hilfeKosten(); updateHint(true); syncMenu();
}
function setShadows(on) { sun.castShadow = on; renderer.shadowMap.needsUpdate = true; scene.traverse(o => { if (o.material) [].concat(o.material).forEach(m => m.needsUpdate = true); }); try { localStorage.setItem('sm_shadow', on ? 1 : 0); } catch (e) { } }
function onKey(e) {
  // v9z13 (Nutzer 20.12. 19:39): Leertaste ist die Handbremse; wer damit anhaelt, hielt sie noch gedrueckt und die Tastenwiederholung
  // schloss den Rueckblick sofort wieder (Spiel lief weiter). Weiter nur mit Enter, Esc, B oder dem Knopf, nie per Tastenwiederholung.
  if (REVP.open) { if (!e.repeat && ['Enter', 'NumpadEnter', 'Escape', 'KeyB'].includes(e.code)) { e.preventDefault(); closeReview(); } return; }
  if (TUT.taste(e)) return;   // vor dem Menü: auch dort blättert Enter weiter
  if (distMenuOpen) { if (e.code === 'Escape') { e.preventDefault(); if (DIST.on.size) openDistMenu(false); } return; }
  if (menuOpen) { if (e.code === 'Escape') { e.preventDefault(); openMenu(false); } return; }
  if (W && $('start').style.display !== 'none' && START.seite === 'schicht' && !e.repeat && (e.code === 'Enter' || e.code === 'NumpadEnter') && !$('go').disabled && !$('dsel').contains(document.activeElement)) { e.preventDefault(); $($('cont').style.display === 'none' ? 'go' : 'cont').click(); return; }
  if (!W || $('start').style.display !== 'none') return;
  if (e.code === 'Escape') { e.preventDefault(); if (mapOpen) openMap(false); else openMenu(true); return; }
  if (WR.an || WR.wechsel) { WR.taste(e); return; }
  if (MP.on && MP.taste(e)) return;
  audio();
  // v9w5 (Nutzer 21:16): seltene Einstellungen (Stimme, Klang, Lautstaerken, Schatten, Stadtteile, Neustart ...) nur noch im Menue (Esc)
  if ((e.code === 'ControlLeft' || e.code === 'ControlRight') && !e.repeat) { toggleDrift(); return; }   // v9z24: Driftmodus
  if (e.code === 'KeyC') { camMode = (camMode + 1) % 3; try { localStorage.setItem('sm_cam', camMode); } catch (e) { } }
  // Kampagne: kurz nacheinander gedrückt gibt es mehr Hilfe, später schaltet T sie aus (sonst müsste man dafür durch die teureren Stufen)
  if (e.code === 'KeyT' && !e.repeat) setHint(hintMode && !LERN.an && performance.now() - (setHint.t || 0) > 2000 ? 0 : HINT_STEPS[(HINT_STEPS.indexOf(hintMode) + 1) % HINT_STEPS.length]);
  if (e.code === 'KeyG' && !e.repeat) tippHolen();
  if (e.code === 'KeyH') setSiren(!siren);
  if (e.code === 'KeyK' && !e.repeat) { if (FAHND.ziel) FAHND.starten(); else EREIG.starten(); }
  if (e.code === 'KeyF' && mission && mission.spoken) say(MP.on ? mission.spoken : `${callsign}, ${mission.spoken}`);   // Wiederholung ohne Anruf
  if (e.code === 'KeyB') { if ($('rev').style.display === 'block') closeReview(); else if (ROUTE.last) showReview(ROUTE.last); else toast('Noch kein Rückblick – erst einen Einsatz abschließen'); }
  if (e.code === 'KeyR' && !(MP.on && MP.steht())) resetToRoad();
  if (e.code === 'KeyM' && !e.repeat) openMap(!mapOpen);
  if (e.code === 'KeyX' && MP.on) { MP.aufgeben(); return; }
  if (e.code === 'KeyX' && !LERN.an) { if (!e.repeat) xTaste(); return; }
  if (e.code === 'KeyX' && mission) { serieRiss(); toast('Neuer Einsatz'); newMission(); }   // Nutzer 19.12.: neuen Funkspruch holen (wie Menue "Einsatz ueberspringen")
}
// ------------------------------------------------------------ Menue (v9w5, Nutzer 18.12. 21:16): Stadtteile, Hilfe, Funkstimme, Ton, Anzeige, Neustart
let menuOpen = false, menuT0 = 0;
function openMenu(on) {
  if (on === menuOpen) return;
  menuOpen = on; $('gmenu').style.display = on ? 'flex' : 'none';
  const hm = $('start').style.display !== 'none';   // Nutzer 26.12.: dieselben Einstellungen auch im Hauptmenue
  if (on) { document.body.classList.toggle('hm', hm); $('gmh').textContent = hm ? 'Einstellungen' : 'Menü'; $('gclose').textContent = hm ? 'Fertig' : WR.an ? 'Weiter' : 'Weiterfahren'; $('gclose').title = hm ? 'Schließen (Esc)' : 'Menü schließen (Esc)'; }
  if (on) {
    menuT0 = performance.now(); for (const k in keys) keys[k] = false; st.steer = 0;
    if (mapOpen) openMap(false);
    initVoices(); menuUI(); $('grestart').textContent = MP.on ? 'Raum verlassen' : 'Spielstand zurücksetzen'; syncMenu(); REGLER.auf(); $('gscode').value = saveCode(TUT.an && loadSave() || undefined); $('gsst').textContent = ''; $('gclose').focus();
  } else {
    if (!MP.on && mission && !mission.ok && mission.t0) mission.t0 += performance.now() - menuT0;   // Menue haelt die Einsatzzeit an
    $('grestart').classList.remove('ask'); $('grestart').textContent = MP.on ? 'Raum verlassen' : 'Spielstand zurücksetzen'; restartAsk = 0;
    $('gsload').classList.remove('ask'); $('gsload').textContent = 'Laden'; $('ghaupt').classList.remove('ask'); $('ghaupt').textContent = 'Zum Hauptmenü';
    document.activeElement && document.activeElement.blur && document.activeElement.blur(); if (hm) $('seinst').focus();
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
    if (shown || MP.imRaum || navigator.onLine === false) return;   // im Mehrspielerraum erst nach dem Verlassen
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
function spielwerte(fn) {   // Schatten/Grafik im Hauptmenue: auf die gemerkten Spielwerte anwenden, danach wieder das Licht des Startbilds
  const a = START.alt; if (!START.an || !a) { fn(); return; }
  const nah = scene.fog.near; sun.castShadow = a.schatten; scene.fog.near = a.nah; fn(); a.schatten = sun.castShadow; a.nah = scene.fog.near;
  scene.fog.near = nah; sun.castShadow = a.schatten || !GFX.lite; renderer.shadowMap.needsUpdate = true; START.material();
}
function syncMenu() {
  if (!menuOpen) return;
  offUI(); GRUPPE.zeigen();
  const n = DIST.on.size, all = DIST.l.filter(L => L.use).length;
  $('gdist').textContent = !all ? 'nicht verfügbar' : (n >= all ? `alle ${all} gewählt` : `${n} von ${all} gewählt`) + ' – ändern';
  for (const x of $('gdiff').children) x.setAttribute('aria-pressed', +x.dataset.d === diff);
  for (const x of $('ghint').children) x.setAttribute('aria-pressed', +x.dataset.h === hintMode);
  for (const x of $('gcam').children) x.setAttribute('aria-pressed', +x.dataset.c === camMode);
  for (const x of $('gcamw').children) x.setAttribute('aria-pressed', !!+x.dataset.c === !!WR.augen);
  const vs = $('gvoice'); vs.textContent = '';
  if (!VOICE.list.length) { const o = document.createElement('option'); o.textContent = 'keine deutsche Stimme im Browser'; vs.append(o); vs.disabled = true; }
  else { vs.disabled = false; for (const v of VOICE.list) { const o = document.createElement('option'); o.value = v.name; o.textContent = v.name.replace(/^Microsoft /, '') + (/natural|online|neural/i.test(v.name) ? ' (natürlich)' : ''); o.selected = v === VOICE.lst; vs.append(o); } }
  const ss = $('gsiren'); if (!ss.options.length) SIRENS.forEach((S, i) => { const o = document.createElement('option'); o.value = i; o.textContent = S.kind === 'rec' ? 'Aufnahme (Standard)' : S.name + (i ? '' : ' (Standard)'); ss.append(o); });
  ss.value = sirenVar;
  $('ghorn').value = Math.round(Math.log(hornVol) / Math.log(1.189)); $('ghornv').textContent = Math.round(hornVol * 100) + ' %';
  $('geng').value = Math.round(ENG.vol * 200); $('gengv').textContent = Math.round(ENG.vol * 200) + ' %';
  $('gwisch').checked = CAMO.um < 0; $('gwischw').checked = WR.um < 0;
  $('gstreet').checked = showStreet; $('gansage').checked = ANSAGE.an; $('gshadow').checked = START.an && START.alt ? START.alt.schatten : sun.castShadow; $('gtouch').checked = TOUCH_UI; $('gfs').checked = fsOn(); $('gfsrow').style.display = fsOK() ? '' : 'none';
  $('geinf').checked = KRONE.einfach; for (const x of $('ggfx').children) x.setAttribute('aria-pressed', (x.dataset.g === 'lite') === GFX.lite);
  for (const x of $('gres').children) x.setAttribute('aria-pressed', x.dataset.r === RES.mode);
  $('gtipp').disabled = !mission || mission.ok || PAUSE.an; $('gskip').disabled = !mission || PAUSE.an; $('gpause').textContent = PAUSE.an ? 'Pause beenden, nächster Einsatz' : 'Einsatz abbrechen, Pause (X halten)';
}
function menuUI() {
  if (menuUI.done) return; menuUI.done = true;
  $('gclose').onclick = () => openMenu(false);
  $('ghaupt').onclick = e => {   // im Raum zweimal klicken, das Rennen laeuft ohne einen weiter
    const b = e.currentTarget; if (MP.on && !b.classList.contains('ask')) { b.classList.add('ask'); b.textContent = 'Raum verlassen? Nochmal klicken'; return; }
    openMenu(false); zumHauptmenue();
  };
  $('gmenu').addEventListener('pointerdown', e => { if (e.target === $('gmenu')) openMenu(false); });
  $('gdist').onclick = () => openDistMenu(true);
  $('gerf').onclick = $('dbfort').onclick = () => ERFOLGE.oeffnen(); $('dberf').onclick = () => { openMenu(false); ERFOLGE.probe(); };
  $('gdiff').onclick = e => { const b = e.target.closest('button'); if (b) setDiff(+b.dataset.d); };
  $('ghint').onclick = e => { const b = e.target.closest('button'); if (b) setHint(+b.dataset.h); };
  $('gcam').onclick = e => { const b = e.target.closest('button'); if (!b) return; camMode = +b.dataset.c; try { localStorage.setItem('sm_cam', camMode); } catch (e) { } syncMenu(); updateCam(0, true); };
  $('gvoice').onchange = e => setVoice(e.target.value);
  $('gprobe').onclick = () => say(`${callsign} für den ${LST_CALL}, Funkprobe, kommen.`);
  $('gsiren').onchange = e => setSirenVar(+e.target.value);
  $('ghorn').oninput = e => { setHornVol(Math.pow(1.189, +e.target.value)); $('ghornv').textContent = Math.round(hornVol * 100) + ' %'; };
  $('geng').oninput = e => { setEngVol(+e.target.value / 200); $('gengv').textContent = Math.round(ENG.vol * 200) + ' %'; };
  $('gstreet').onchange = e => { showStreet = e.target.checked; try { localStorage.setItem('sm_street', showStreet ? 1 : 0); } catch (e) { } };
  $('gansage').onchange = e => ANSAGE.setz(e.target.checked);
  $('gwisch').onchange = e => { CAMO.um = e.target.checked ? -1 : 1; try { localStorage.setItem('sm_wisch', e.target.checked ? 1 : 0); } catch (e) { } };
  $('gcamw').onclick = e => { const b = e.target.closest('button'); if (!b) return; WR.blick(+b.dataset.c); syncMenu(); };
  $('gwischw').onchange = e => { WR.um = e.target.checked ? -1 : 1; try { localStorage.setItem('sm_wischw', e.target.checked ? 1 : 0); } catch (e) { } };
  $('gshadow').onchange = e => spielwerte(() => setShadows(e.target.checked));
  $('gtouch').onchange = e => setTouchUI(e.target.checked, true);
  $('gfs').onchange = e => setFullscreen(e.target.checked, true);
  $('gres').onclick = e => { const b = e.target.closest('button'); if (b) setRes(b.dataset.r); };
  $('gwache').onchange = e => setWacheSel(e.target.value);
  const einfach = an => { KRONE.einfach = an; try { localStorage.setItem('sm_einfach', an ? 1 : 0); } catch (e) { } };
  $('geinf').onchange = e => { einfach(e.target.checked); spielwerte(() => applyGfx(KRONE.einfach || GFX.stufe)); syncMenu(); };
  $('ggfx').onclick = e => { const b = e.target.closest('button'); if (!b) return; GFX.stufe = b.dataset.g === 'lite'; if (!GFX.stufe) einfach(false); spielwerte(() => applyGfx(GFX.stufe, true)); syncMenu(); };
  $('gtipp').onclick = () => { openMenu(false); tippHolen(); };
  $('gskip').onclick = () => { openMenu(false); serieRiss(); newMission(); };
  for (const c of SELTENE) $('gselten').append(Object.assign(document.createElement('option'), { value: c.sc, textContent: c.t }));
  for (const k in EREIG.ARTEN) $('gereig').append(Object.assign(document.createElement('option'), { value: k, textContent: EREIG.ARTEN[k].n }));
  $('gereig').onchange = e => { const k = e.target.value; e.target.value = ''; if (!k) return; openMenu(false); if (!PAUSE.an) pauseBeginnen(); const o = PAUSE.an && EREIG.stell(k); toast(o ? `${o.titel}: ${Math.round(Math.hypot(o.s.x - st.x, o.s.z - st.z))} m entfernt${o.wo ? ',' + o.wo.replace(/^,/, '') : ''}` : 'Geht hier gerade nicht: etwas weiterfahren'); };
  $('gselten').onchange = e => { SELTEN.probe = e.target.value; if (!SELTEN.probe || PAUSE.an) return; if (crew < 1) crew = plaetze(); if (mission && !mission.ok) mission = null; openMenu(false); newMission(); if (mission && mission.call.sc !== SELTEN.probe) toast('Geht hier gerade nicht: anderes Fahrzeug oder andere Stadtteile wählen'); };
  $('geggtest').onclick = eggTest; if (!window.SM_PUBLIC) $('eggrow').style.display = '';   // v9z14: Testlauf nur in der Testfassung
  $('grestart').onclick = e => {   // zur Sicherheit zweimal klicken
    const b = e.currentTarget;
    if (!b.classList.contains('ask')) { b.classList.add('ask'); b.textContent = 'Wirklich? Nochmal klicken'; restartAsk = performance.now(); return; }
    openMenu(false); if (MP.on) MP.verlassen(); else restartShift(true);
  };
  $('gscopy').onclick = async () => {   // v9z36: Code in die Zwischenablage, sonst markiert zum Selbstkopieren
    const i = $('gscode'); i.value = saveCode(TUT.an && loadSave() || undefined); i.focus(); i.select(); let ok = false;
    try { await navigator.clipboard.writeText(i.value); ok = true; } catch (e) { try { ok = document.execCommand('copy'); } catch (e2) { } }
    $('gsst').textContent = ok ? 'Code kopiert. Auf dem anderen Gerät im Startbildschirm unter „Spielstand-Code eingeben“ einfügen.' : 'Code ist markiert: bitte selbst kopieren (lange drücken oder Strg+C).';
  };
  $('gsload').onclick = e => {   // zweimal klicken, weil der aktuelle Stand ersetzt wird
    const b = e.currentTarget, g = parseCode($('gsin').value);
    if (!g) { $('gsst').textContent = BAD_CODE; return; }
    if (!b.classList.contains('ask')) { b.classList.add('ask'); b.textContent = `Durch ${g.score} Punkte, ${g.done} Einsätze ersetzen? Nochmal klicken`; return; }
    $('gsin').value = ''; storeSave(g); openMenu(false); applySave(g, true);
  };
  $('gsin').onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); e.stopPropagation(); $('gsload').click(); } };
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
  if (!MP.on && mission && !mission.ok && mission.t0) mission.t0 += performance.now() - REVP.t0;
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
function reglerNeu(k) {   // Regler im Menü verstellt
  if (k === 'park') { PARK.t = 0; return; } if (k === 'muell' || k === 'paket' || k === 'liefer' || k === 'szenen') { SZ.leeren(); return; } if (k === 'fuss') SZ.leeren();
  if (DENS.refA) updateDensity(st.x, st.z); if (MP.on) { MP.verkehr.leeren(); return; }
  if (k === 'auto' || k === 'lkw') TRAFFIC.cars = REGLER.sieb(TRAFFIC.cars, 'auto', false);
  const [Q, n] = k === 'fuss' ? [PEDS, 'list'] : k === 'rad' ? [BIKES, 'list'] : [TRAFFIC, 'cars'], d = o => o.fahnd ? 0 : Math.hypot(o.x - st.x, o.z - st.z); if (Q[n].length > Q.max) { Q[n].sort((a, b) => d(a) - d(b)); Q[n].length = Q.max; } else Q.warm = false;
}
ANSAGE.init({
  st, funk: () => RADIO.id, name: i => i < 0 ? '' : W.streets[i].n,
  strecken: (x, z) => { const a = Math.floor(x / SC), b = Math.floor(z / SC), l = []; for (let i = a - 1; i <= a + 1; i++) for (let j = b - 1; j <= b + 1; j++) { const q = segGrid.get(i * 100000 + j); if (q) l.push(...q); } return l; },
  ansage: n => { const w = /^A \d/.test(n) ? hwyLine(st.x, st.z) : null; return w && w.startsWith(n + ' ') ? w.split(' · ').slice(0, 2).join(', ') : n; },   // Autobahn mit Richtung
  ruhig: () => { let s = false; try { s = speechSynthesis.speaking || speechSynthesis.pending; } catch (e) { } return !s && !TALK.busy && !duckU && !REVP.open; },   // Funk, Kollegen und Tutorial reden erst zu Ende
  sprich: (text, fin) => {   // zweite Stimme ohne Funkpiepen; neuer Funk bricht die Ansage ab
    const id = RADIO.id; let u = null, zu = false; const aus = () => { if (zu) return; zu = true; if (duckU === u) { duckU = null; if (id === RADIO.id) duck(false); } fin(); };
    try { initVoices(); u = new SpeechSynthesisUtterance(speakable(text)); u.lang = 'de-DE'; u.rate = 1.05; if (VOICE.col) u.voice = VOICE.col; speakDucked(u); u.onend = u.onerror = aus; speechSynthesis.speak(u); } catch (e) { aus(); }
    return () => { if (zu) return; if (id === RADIO.id) try { speechSynthesis.cancel(); } catch (e) { } aus(); };
  }
});
REGLER.init({ GROSS, SZ, neu: reglerNeu });
function rewarm() { TRAFFIC.warm = false; PEDS.warm = false; BIKES.warm = false; if (DENS.refA) updateDensity(st.x, st.z); }
// v9z37: R setzte den Wagen auf die Mitte des naechsten Strassenstuecks und dort auf die OBERSTE Flaeche. Lag die Mitte unter einer Bruecke,
// stand man quer auf der Bruecke zwischen den Gelaendern (Kreuz Muenster-Sued, Am Rueschhaus, A 1) oder in einer Schranke fest, und R fuehrte
// immer wieder dorthin. Jetzt wie beim Teleport: naechster Strassenpunkt ohne Bruecke darueber/darunter, an dem der Wagen frei steht.
function carFits(x, z, h) {
  const y = LEVG.size ? surfAt(x, z, 1e3) : 0;
  for (const off of [1.45, 0, -1.45]) {
    const px = x - Math.sin(h) * off, pz = z - Math.cos(h) * off;
    if (LEVG.size && Math.abs(surfAt(px, pz, y + 0.9) - y) > 0.6) return false;
    if (collide({ x: px, z: pz }, 1.0) || (LEVG.size && collide3({ x: px, z: pz }, 1.0, y + 0.5))) return false;
  }
  return true;
}
function freeRoadSpot(x, z, h0, frei) {
  const cand = []; const n = Math.ceil(400 / SC), a = Math.floor(x / SC), b = Math.floor(z / SC);
  for (let i = a - n; i <= a + n; i++) for (let j = b - n; j <= b + n; j++) {
    const g = segGrid.get(i * 100000 + j); if (!g) continue;
    for (const s of g) { const d = segDist(x, z, s); if (d < 400) cand.push([d, s]); }
  }
  cand.sort((p, q) => p[0] - q[0]);
  for (const [, s] of cand.slice(0, 80)) {
    const dx = s[3] - s[1], dz = s[4] - s[2], L2 = dx * dx + dz * dz || 1, t0 = Math.max(0, Math.min(1, ((x - s[1]) * dx + (z - s[2]) * dz) / L2));
    let h = Math.atan2(-dx, -dz); if (Math.cos(h - h0) < 0) h += Math.PI;   // Fahrtrichtung beibehalten
    for (const t of [t0, 0.5, 0.25, 0.75, 0.1, 0.9]) {
      const px = s[1] + t * dx, pz = s[2] + t * dz;
      if (LEVG.size && surfAt(px, pz, 1e3) - surfAt(px, pz, -1e3) >= 0.5) continue;
      if (frei && !carFits(px, pz, h)) continue;
      return [s, px, pz, h];
    }
  }
  return null;
}
function resetToRoad() {
  const f = freeRoadSpot(st.x, st.z, st.h, true) || freeRoadSpot(st.x, st.z, st.h, false);
  if (f) { st.x = f[1]; st.z = f[2]; st.h = f[3]; }
  else { const s = nearestStreet(st.x, st.z, 400); if (!s) return; st.x = (s[1] + s[3]) / 2; st.z = (s[2] + s[4]) / 2; st.h = Math.atan2(-(s[3] - s[1]), -(s[4] - s[2])); }
  st.y = LEVG.size ? surfAt(st.x, st.z, 1e3) : 0;
  Object.assign(st, { v: 0, vy: 0, steer: 0, th: st.h, slip: 0, drift: 0, pitch: 0 });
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
  GFX.lite = lite; SZ.stufe(lite);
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
  (on ? $('tc') : $('dash')).append($('tempof'));   // Tempomat: Handy neben der Handbremse, PC unter dem Tacho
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
  $('tX').addEventListener('pointerup', () => xLos());
  for (const n of ['pointercancel', 'lostpointercapture', 'pointerleave']) $('tX').addEventListener(n, () => { clearTimeout(PAUSE.t); PAUSE.t = 0; });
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
  tempoStart();
  touchUI(); setTouchUI(on); applyGfx(GFX.lite);
}

// ------------------------------------------------------------ Start
let last = 0, signT = 0, tileT = 0, shopT = 0, hnrT = 0, NOW = 0;
window.__pick = (px, py) => { const rc = new THREE.Raycaster(); rc.setFromCamera(new THREE.Vector2(px * 2 - 1, -(py * 2 - 1)), camera); return rc.intersectObjects(scene.children, true).slice(0, 4).map(i => [+i.distance.toFixed(1), i.object.type, i.object.parent && i.object.parent.type, i.point.toArray().map(v => +v.toFixed(2)), i.object.material && i.object.material.color ? i.object.material.color.getHexString() : '', i.object.geometry && i.object.geometry.type, i.face && i.object.geometry.attributes.color ? [i.face.a, i.face.b, i.face.c].map(k => [0, 1, 2].map(c => +i.object.geometry.attributes.color.array[k * 3 + c].toFixed(3))) : null, i.face && [i.face.a, i.face.b, i.face.c].map(k => [0, 1, 2].map(c => +i.object.geometry.attributes.position.array[k * 3 + c].toFixed(2)))]); };   // Testhilfe
window.__game = { ANSAGE, LEISTUNG, LOKALE, REGLER, GROSS, GELAENDER, TUT, REVP, saveCode, get siren() { return siren; }, EREIG, pauseText, stufe, zeitPunkte, STUFEN, DRINGLICH, CALLS, KRONE, HUPE, hupen, COCKPIT, KRONEN, get camMode() { return camMode; }, FAHR, KLANG, klangProfil, motorLauf, FAHND, get score() { return score; }, SCHILDER, HNR, SHOPSIGN, FIGUR, SZ, CAMO, LERNPC, CARMODELS, propCar, TIPP, tippHolen, distToStreet, addrPhrase, SELTEN, SELTENE, pickCall, get diff() { return diff; }, setDiff, GRUPPE, LEUTE, eggNext, EGG, LERN, PREIS, PAUSE, xLos, pauseBeginnen, pauseEnden, schedule, lernModus, onKey, unfall, setHintEcht: setHint, WR, HAENDLER, AUSRUESTER, ERFOLGE, XP, parseCode, viertelVon, WAGEN, KLEIDER, setWagen, aufsitzen, get wagen() { return [WB.id, CAR_HL, CAR_HW]; }, PIGEONS, PARK, parkedSelect, st, scene, camera, surfAt, LEVG, edgeGrid, physics, setCam: m => { camMode = m; }, tiles, TRAFFIC, PEDS, BIKES, get W() { return W; }, get mission() { return mission; }, newMission, setHint: m => { hintMode = m; updateHint(true); }, snap: () => updateCam(0, true), ACT, get crew() { return crew; }, setCrew: v => { crew = v === true ? plaetze() : v === false ? 0 : v; updateCrew(); }, startScene, prepScene, updateActors, checkMission, CALLS, spawnPickup, toWache, sim: n => { for (let i = 0; i < n; i++) { updateTraffic(0.05, st.x, st.z); updatePeds(0.05, st.x, st.z, i * 50); updateBikes(0.05, st.x, st.z); } }, get WACHE() { return WACHE; }, WACHEN, chooseWache, HORN, restartShift, get score() { return score; }, setSiren, nextSiren, duck, keys, updateEngine, speakable, VOICE, ENG, YLD, mustYield, engineVolume, buildEngine, setEngine, hornVolume, get hornVol() { return hornVol; }, get sirenBusGain() { return sirenDuckNode && sirenDuckNode.gain.value; }, get sirenNode() { return sirenNode; }, get sirenVar() { return sirenVar; }, RULES, ruleAt, checkRules, sigPhase, SIGL, SIG, checkRedLight, HNR, GUIDE, updateGuide, RIB, buildRibbon, get hintMode() { return hintMode; }, updateHouseNumbers, ROUTE, planRoute, nearestEdge, showReview, trackEdge, DIST, distAt, distPhrase, notice, get bollardsOff() { return BOLLARDS_OFF; }, get gatesOff() { return GATES_OFF; }, LGATE, updateLiftGates, pickTarget, pickLZA, SIG_OFF, openDistMenu, distChanged, distFiltered, teleport, MAPV, openMap, mapDraw, DENS, updateDensity, openMenu, hwyLine, hwyArea, placeAt, HWY, get camRev() { return camRev; }, CAMO, get revHold() { return revHold; }, car, GFX, get touchUI() { return TOUCH_UI; }, RES, resTick, setRes, EGGS, EGG, eggTest, sayEgg, eggVoice, makeFigure, EGG_REC, eggRec, TALK, eggDue, renderer, updateCam, SKID, npcContacts, bump, CRASH, loadCrash, audio };  // Test-Hook (Teleport/Kamera)
function stadtBild() {   // Stadt, darüber in der Fahrersicht der Innenraum
  KRONE.schritt(scene, camera, tiles, GFX.lite); LEISTUNG.schritt(camera, KRONE.S); renderer.render(scene, camera); if (!COCKPIT.an) return;
  const ph = NOW % 600, p = ENG.node ? ENG.node.p : null;
  COCKPIT.zeichnen({ renderer, camera, scene, car, id: WB.id, st, rpm: p ? Math.max(0, Math.min(1, ENG.rpm / 7000)) : Math.min(1, 0.12 + Math.abs(st.v) / 60), kleid: AUSRUESTER.tracht().kleid + (AUSRUESTER.tracht().weste === 'training' ? '+' : ''), haut: FIGUR.fahrer().skin || SKIN[0], blau: siren && (ph < 70 || (ph > 140 && ph < 210) || (ph > 300 && ph < 370) || (ph > 440 && ph < 510)) });
}
function loop(t) {
  const rawDt = (t - last) / 1000;
  const dt = Math.min(0.05, (t - last) / 1000 || 0); last = t; NOW = MP.on ? MP.uhr() : t;
  const halt = mapOpen || distMenuOpen || menuOpen || REVP.open || WR.wechsel || TUT.halt || (TEMPO.tippt && !MP.on), paused = halt && !MP.on;   // im Mehrspielermodus läuft die Stadt weiter, nur der eigene Wagen steht
  TUT.bild(Math.min(0.25, rawDt || 0));
  if (WR.an) { WR.bild(halt && !WR.wechsel ? 0 : dt, t, halt); updateEngine(dt); squeal(0); loop.frozen = false; requestAnimationFrame(loop); return; }
  if (START.an) START.bild(dt, t); else if (!halt && !(MP.on && MP.steht())) physics(dt); else { squeal(0); if (MP.on && halt) st.v = 0; }
  if (MP.on) MP.bild(dt, t);
  if (!halt && !START.an && !(MP.on && MP.steht())) ANSAGE.bild(dt);
  if (siren && !paused && !START.an && Math.abs(st.v) > 1) ERFOLGE.blaulicht(Math.min(0.25, rawDt));
  if (TEMPO.grenze !== wagenMax() && !TEMPO.tippt) tempoUI();
  updateCarLights();
  if (TOUCH_UI) { $('tH').classList.toggle('on', !!siren); $('tT').classList.toggle('on', hintMode > 0); }
  if (t - (loop.tc || 0) > 250) { loop.tc = t; placeTopc(); }
  if (ROUTE.revT > 0 && (ROUTE.revT -= dt) <= 0) $('rev').style.display = 'none';
  updateCam(dt);
  if ((tileT -= dt) < 0) { tileT = 0.5; updateTiles(st.x, st.z); updateDensity(st.x, st.z); }
  if ((signT -= dt) < 0) { signT = 0.3; const s = nearestStreet(st.x, st.z, 12, st.x > 436 && st.x < 452 && st.z > 35 && st.z < 68.5 ? s => (W.streets[s[0]].n === 'Promenade') === st.y < -1.5 : null); let lbl = '', hw = null;
    if (showStreet) { hw = hwyArea(st.x, st.z); if (!hw && (!s || /^A \d/.test(W.streets[s[0]].n))) hw = hwyLine(st.x, st.z); }   // v9w6
    const pl = showStreet && !hw ? placeAt(st.x, st.z) : null;   // v9z22: Platz/Park
    if (hw) lbl = hw; else if (showStreet && s) { const n = W.streets[s[0]].n, a = nearestAddr(n, st.x, st.z); lbl = a ? `${n} ${a[1]}` : n;
      if (pl && !n.includes(pl) && !pl.includes(n)) lbl += (TOUCH_UI ? '\n' : ' · ') + pl; }
    else if (pl) lbl = pl;
    $('street').textContent = TOUCH_UI ? lbl.replace(' · km ', '\nkm ') : lbl; $('street').classList.toggle('hwy', !!hw); checkMission();   // v9z22 (Nutzer 07:09): Handy km in 2. Zeile; v9z31d (Nutzer 23.12. 19:51 Berlin): checkMission stand versehentlich im Kommentar -> Einsaetze schlossen nicht ab
    const di = DIST.l.length ? distAt(st.x, st.z) : -1; if (di !== DIST.cur) { DIST.cur = di; $('dnow').textContent = di >= 0 ? DIST.l[di].n : ''; } $('dnow').style.visibility = showStreet ? 'visible' : 'hidden'; }
  updateSignals(NOW);
  updateYield(dt); updateEngine(dt); if (!paused && $('start').style.display === 'none') { checkRules(dt); }
  if (!paused) { updateParked(dt); updateTraffic(dt, st.x, st.z); updatePeds(dt, st.x, st.z, t); updateBikes(dt, st.x, st.z); FAHND.bild(dt); updatePigeons(dt, st.x, st.z); EREIG.bild(dt); SZ.bild(dt, st.x, st.z); MENGE.bild(camera); VORRAT.schritt(dt); updateActors(dt, t); updateLiftGates(dt); WR.stadt(dt, t); }
  if (SCHILDER.schritt(GFX.lite ? 1.5 : 2.5)) shopT = Math.min(shopT, 0.1), hnrT = Math.min(hnrT, 0.1);
  LOKALE.schritt(st.x, st.z, scene, GFX.lite, GFX.lite ? 1.5 : 3);
  if ((shopT -= dt) < 0) { shopT = 0.4; updateShopSigns(st.x, st.z); }
  if ((hnrT -= dt) < 0) { hnrT = 0.5; updateHouseNumbers(st.x, st.z); }
  if (mission) updateHint();
  if (sky) sky.position.copy(camera.position);
  if (sun.castShadow && !START.an) { const sx = Math.round(st.x / 4) * 4, sz = Math.round(st.z / 4) * 4; sun.position.set(sx - 300, 600, sz + 200); sun.target.position.set(sx, 0, sz); sun.target.updateMatrixWorld(); }
  const ud = car.userData, ph = t % 600, on = siren && (ph < 70 || (ph > 140 && ph < 210)), on2 = siren && ph > 300 && (ph < 370 || (ph > 440 && ph < 510));
  if (!START.an) {   // im Startbild schaltet START.licht die Leuchten
    ud.lA.material.emissive.set(on ? '#3d6bff' : '#000'); ud.lB.material.emissive.set(on2 ? '#3d6bff' : '#000');
    ud.rA.material.emissive.set(on2 ? '#3d6bff' : '#000'); ud.rB.material.emissive.set(on ? '#3d6bff' : '#000');
  }
  if (sirenNode) sirenNode.lp.frequency.value = camMode === 1 ? 2600 : 6500;   // im Wagen gedaempft
  if (tileErr && !loop.warned) { loop.warned = true; toast('Kartenteile konnten nicht geladen werden'); }
  const kmh = Math.round(Math.abs(st.v) * 3.6); if (kmh !== loop.kmh) { loop.kmh = kmh; $('spd').firstChild.textContent = kmh + ' '; }
  { // v9l: belegtes Tempolimit der aktuellen Strasse (OSM maxspeed / Tempo-30-Zone); Tacho rot, wenn deutlich zu schnell (ohne Martinshorn)
    const lim = ROUTE.cur && W.nets ? W.nets[ROUTE.cur.i] : 0, el = $('lim');
    if (lim !== ROUTE.lim) { ROUTE.lim = lim; el.textContent = lim || ''; el.style.display = lim ? 'flex' : 'none'; }
    $('spd').classList.toggle('over', !!lim && !siren && kmh > lim + 5);
  }
  // v9z2: bei offener Karte/Menue steht das Spiel; das letzte Bild bleibt stehen (schont Handy-Akku, Karte reagiert flotter)
  if (FIGUR.offen ? false : paused ? !loop.frozen : START.zeichnen(t)) stadtBild();   // Startbild: erst wenn die Stadt da ist, auf dem Handy mit halber Bildrate
  if (!paused && !loop.frozen && GFX.lite && RES.mode === 'auto' && document.body.classList.contains('playing') && !document.hidden) resTick(rawDt, t);
  loop.frozen = paused;
  requestAnimationFrame(loop);
}

// ------------------------------------------------------------ Zugänge für mp.js und startbild.js
const _pk = (r, a) => a[Math.floor(r() * a.length)];
const G = {
  $, scene, camera, renderer, sun, sky, st, car, SKY, GFX, toast, makeFigure, UNI, SKIN, HAIR, keys, THREE,
  welt: () => W, hoehe: (x, z, y = -1e3) => LEVG.size ? surfAt(x, z, y) : 0, kacheln: () => updateTiles(st.x, st.z), kachelBereit: (x, z) => { for (const [i, j] of W.tiles) { const [cx, cz] = tileCenter(i, j); if (Math.abs(cx - x) <= W.tile / 2 && Math.abs(cz - z) <= W.tile / 2) { const t = tiles.get(`t_${i}_${j}`); return !!(t && t.obj); } } return true; },
  punkte: n => { $('score').textContent = n; }, kamera: () => camMode, horn_an: () => siren, hornAus: () => setSiren(false), ton: () => { audio(); loadHorn(); },
  horn: () => { if (!ac) return null; if (!HORN.buf) { loadHorn(); return null; } return { a: ac, buf: HORN.buf, bus: sirenBus(ac), start: HORN.loopStart, ende: HORN.loopEnd }; },
  polizeiInstanzen: (n, nr = 0, tr = '', soz = false) => { const l = [], c = WAGEN[nr].bau ? WAGEN[nr].bau() : undefined; if (c && c.userData.anziehen) { aufsitzen(c.userData, trachtAus(tr)); for (const s of c.userData.sozius) s.visible = soz; } parkedPoliceInit(n, l, c); return l; },
  trachtCode: () => trachtCode(AUSRUESTER.tracht(), XP.sterne),   // Kleidung für Mitspieler, sichtbar auf dem Motorrad
  wagenListe: WAGEN, wagenNr: () => HAENDLER.nummer, neigung,
  netz: () => TRAFFIC.net, keinRad: i => BIKES.nb.has(i), abbiegen: (a, b) => turnOk(a, b), haltelinien: (e, d) => SIGL.edge.get(e * 2 + (d > 0 ? 1 : 0)), ampel: (J, p, t) => sigPhase(J, p, t),
  dichte: dichteAn, mitte: k => MITTE.grad(k), zone: j => { const e = TRAFFIC.net.E[j]; return e.zone ??= MITTE.linie(e.p, 0); },
  kurve: glTempo, punkt: (e, s, dir) => ({ ...edgePos(TRAFFIC.net.E[e], s, dir, 0, {}) }), linien: art => art === 'fuss' ? PEDS.lines : BIKES.lines, kachel: tileCenter,
  strassen: GROSS.strassen, fern: GROSS.fern, autoAussehen: (r, e) => { let pk = r() * 100, col = PAINT[0][0]; for (const [c, w] of PAINT) { if ((pk -= w) < 0) { col = c; break; } } const a = { col: new THREE.Color(col), model: autoModell(r()), lane: 0 }; return e ? Object.assign(a, { lane: GROSS.spur(e, r) }, GROSS.lkw(e, r)) : a; },
  fussAussehen: r => ({ v: 1.15 + r() * 0.45, off: (r() - 0.5) * 1.2, ph: r() * 6, top: new THREE.Color(_pk(r, TOPS)), pants: new THREE.Color(_pk(r, PANTS)), skin: new THREE.Color(_pk(r, SKIN)), sc: 0.9 + r() * 0.2, x: 0, z: 0, h: 0, hair: new THREE.Color(_pk(r, HAIR)), long: r() < 0.38 }),
  radAussehen: r => ({ top: new THREE.Color(_pk(r, TOPS)), pants: new THREE.Color(_pk(r, PANTS)), skin: new THREE.Color(_pk(r, SKIN)), frame: new THREE.Color(_pk(r, FRAMECOL)), v: 4.0 + r() * 2.2, ph: r() * 6, x: 0, z: 0, h: 0, hair: new THREE.Color(_pk(r, HAIR)) }),
  sprung: () => { updateTiles(st.x, st.z); updateDensity(st.x, st.z); updateCam(0, true); if (MP.on) MP.verkehr.leeren(); else rewarm(); },
  aufloesung: p => { if (p && RES.mode !== 'auto') return; setPR(p ? Math.min(p, RES.pr) : resTarget()); }, pr: () => RES.pr,
  startSeite: s => START.zeige(s), entfernung: d => { if (d !== undefined) setDiff(d); return diff; }, stadtteile: () => openDistMenu(true),
  mpStart: rufname => { const z = { score, done, hintMode, callsign, WACHE }; clearTimeout(nextT); sceneClear(); prepClear(); clearPickup(); mission = null; hintMode = 0; score = done = 0; crew = plaetze(); sozius(); callsign = rufname; G.dienstBeginn(true); $('done').textContent = ''; $('crew').textContent = ''; $('msg').textContent = 'Warte auf den ersten Einsatz …'; updateHint(true); return z; },
  mpEnde: z => { clearTimeout(nextT); if (siren) setSiren(false); if (mapOpen) openMap(false); closeReview(); sceneClear(); prepClear(); clearPickup(); mission = null; if (z) { score = z.score; done = z.done; hintMode = z.hintMode; callsign = z.callsign; WACHE = z.WACHE; }
    $('score').textContent = score; $('done').textContent = `${done} Einsätze`; $('timer').textContent = ''; $('msg').textContent = 'Warte auf Einsatz …'; updateHint(true); document.body.classList.remove('playing'); $('start').style.display = ''; rewarm(); if (ac) ac.suspend(); setWagen('vito'); START.beginnen(); initContinue(); START.zeige('start'); },
  zielWaehlen: von => { const a = { ...st }, w = WACHEN[0]; if (von) { st.x = von[0]; st.z = von[1]; } else if (w) { st.x = w.S[0]; st.z = w.S[1]; } const t = pickTarget(); Object.assign(st, a); return t && { str: W.streets[t.si].n, nr: t.adr[0], x: t.S[0], z: t.S[1], ruf: CALLS.indexOf(pickCall(true)) }; },
  mpHin: von => {   // eigenen Wagen an den Startort stellen: nächste Straße, ohne Ort die Wache
    if (mapOpen) openMap(false); closeReview(); sceneClear(); toggleDrift(false); for (const k in keys) keys[k] = false;
    const s = von && nearestStreet(von[0], von[1], 80);
    if (s) { const dx = s[3] - s[1], dz = s[4] - s[2], L = Math.hypot(dx, dz) || 1, f = Math.max(0, Math.min(1, ((von[0] - s[1]) * dx + (von[1] - s[2]) * dz) / (L * L))); st.x = s[1] + dx * f; st.z = s[2] + dz * f; st.h = Math.atan2(-dx, -dz); st.y = LEVG.size ? surfAt(st.x, st.z, -1e3) : 0; }
    else { WACHE = WACHEN[0]; placeAtWache(); }
    Object.assign(st, { v: 0, vy: 0, steer: 0, th: st.h, slip: 0, drift: 0, pitch: 0 }); car.position.set(st.x, st.y + 0.08, st.z); car.rotation.set(0, st.h, 0); G.sprung();
  },
  mpEinsatz: (ziel, von, rest) => {
    G.mpHin(von);
    let best = null; W.streets.forEach((q, si) => { if (q.n !== ziel.str) return; for (const a of (W.addr || {})[q.n] || []) if (String(a[0]) === ziel.nr) { const t = spotFor(si, a), d = Math.hypot(t.S[0] - ziel.x, t.S[1] - ziel.z); if (!best || d < best.d) best = { d, t }; } });
    if (!best) { toast('Diese Adresse fehlt in deiner Karte. Bitte neu laden.'); return null; }
    crew = plaetze(); newMission({ tg: best.t, ruf: ziel.ruf }); if (mission) mission.t0 = performance.now() + rest; $('crew').textContent = ''; $('done').textContent = ''; return mission;
  },
  aufgegeben: () => { mission = null; prepClear(); if (ACT.ring) ACT.ring.visible = false; $('timer').textContent = ''; $('msg').textContent = 'Einsatz aufgegeben.'; updateHint(true); }
};
START.init(G);
WR.init(G, {
  EGGS, colored, merge, mixCol, sag: sayEgg, spricht: () => TALK.busy, vorladen: eggRec, ton: audio, touch: () => TOUCH_UI, strecke: nearestSeg,
  // Startplätze und dazu die Autobahnwache, an der kein Dienst beginnt
  wachen: () => { const n = 'Hammer Straße', si = W.streets.findIndex(s => s.n === n), a = ((W.addr || {})[n] || []).find(a => a[0] === '234'); return si >= 0 && a ? [...WACHEN, { ...spotFor(si, a), label: 'Wache Hammer Straße' }] : WACHEN; },
  darf: () => !START.an && !MP.on && !LERN.an && document.body.classList.contains('playing') && (!TUT.an || TUT.darfWache()),
  zielNah: (x, z) => !!mission && !mission.ok && Math.hypot(mission.S[0] - x, mission.S[1] - z) < 22,   // Einsatz direkt an der Wache geht vor
  halteZeit: () => mission && !mission.ok && mission.t0 ? [mission, performance.now() - mission.t0] : null,
  weiterZeit: z => { if (z && mission === z[0]) mission.t0 = performance.now() - z[1]; },
  spaeter: f => { clearTimeout(nextT); nextT = setTimeout(f, 1500); }, stadtBild: () => { loop.frozen = false; updateCam(0, true); }
});
GRUPPE.init({ alle: () => WR.alle(), geholt: () => WR.geholt, egg: i => EGGS[i], tracht: () => AUSRUESTER.tracht(), wechsel: gruppenWechsel });
LERNPC.init({ welt: () => W, gebiete: () => DIST, ton: audio, teile: f => openDistMenu(true, f) });
GROSS.init({ scene, MP, lite: GFX.lite, netz: () => TRAFFIC.net, bahn: glBahn, ziehen: glZiehen, netzNeu: (geo, mat, n) => autoMesh(geo, { mat }, n), zahl: autoZahl, punkt: (e, s, dir, o) => { edgePos(e, s, dir, 0, o); return [o.x, o.z]; } });
FAHND.init({
  scene, renderer, st, colored, merge, at, taperBox, SKIN, HAIR, modelle: () => CARMODELS, liste: a => a === 'w' ? TRAFFIC.cars : PEDS.list, masse: () => [CAR_HL, CAR_HW], touch: () => TOUCH_UI, ton: audio,
  aktiv: () => !START.an && !MP.on && !LERN.an && (!TUT.an || WR.an) && document.body.classList.contains('playing') && DIST.l.length > 0, verdeckt: () => REVP.open || menuOpen || mapOpen || distMenuOpen || WR.an || WR.wechsel,
  ort: () => DIST.cur >= 0 ? DIST.l[DIST.cur].n : '', zufallsOrt: () => { const l = DIST.l.filter(L => L.use); let r = Math.random() * l.reduce((a, L) => a + Math.sqrt(L.cnt), 0); for (const L of l) if ((r -= Math.sqrt(L.cnt)) < 0) return L.n; return l[0].n; },   // Stadtteile mit mehr Adressen etwas öfter
  beamter: () => addActor(OFFICER(), carSide(0), st.h, 'idle'), geh: (a, p, v, fn) => walkTo(a, p, v, 'idle', null, fn), gibt: a => ACT.list.includes(a), entfernen: removeActor, tuer: () => carSide(0), sag: sayCol, funk: t => radioExchange([['lst', `${callsign}, ${t}`]]),
  ruhig: () => { if (siren) setSiren(false); }, halteZeit: () => mission && !mission.ok && mission.t0 ? [mission, performance.now() - mission.t0] : null, weiterZeit: z => { if (z && mission === z[0]) mission.t0 = performance.now() - z[1]; },
  lohn: (n, x) => { score += n; $('score').textContent = score; const g = XP.geben(x); saveGame(); return g; }, erfolg: () => ERFOLGE.pruefe()
});
WR.haendler = HAENDLER;
WR.ausruester = AUSRUESTER;
AUSRUESTER.init({ punkte: () => TUT.an ? 0 : score, zahlen: n => { score -= n; $('score').textContent = score; saveGame(); }, wechsel: () => { umziehen(); WR.umziehen(); }, figur: raum => FIGUR.probe(raum) });
HAENDLER.init({ punkte: () => TUT.an ? 0 : score, zahlen: n => { score -= n; $('score').textContent = score; saveGame(); }, wechsel: setWagen });
{ const w = HAENDLER.X.wechsel; HAENDLER.X.wechsel = id => { w(id); crewWechsel(); }; }
XP.init({ zaehlt: () => !MP.on && !LERN.an && !START.an && !TUT.an, alt: () => (loadSave() || {}).done, feier: n => ERFOLGE.melden(null, n) });
EREIG.gezaehlt = () => ERFOLGE.mehr('helf');
TUT.laden(XP.xp > 0 || !!loadSave());
TUT.init({
  st, toast, touch: () => TOUCH_UI, mission: () => mission, siren: () => siren, hornAus: () => setSiren(false), drift: toggleDrift, hilfe: () => hintMode, bereit: () => !!W && !!WACHE && !!G.dienstBeginn,
  pause: () => PAUSE.an, pausieren: an => { if (an) { PAUSE.an || pauseBeginnen(); if (!PAUSE.an) { pauseSetzen(true); pauseText(); } } else if (PAUSE.an) { pauseSetzen(false); $('msg').textContent = 'Weiter geht es'; } },
  menue: () => menuOpen, menueAuf: openMenu, karte: () => mapOpen, karteAuf: openMap, gebiete: () => distMenuOpen, rueckblick: () => REVP.open,
  start: () => { lernModus(false); HAENDLER.fest = 'vito'; score = done = 0; $('score').textContent = 0; $('done').textContent = '0 Einsätze'; $('gsload').closest('.opt').classList.add('nichttut'); $('grestart').classList.add('nichttut'); G.dienstBeginn(true); },
  sauber: (n = plaetze()) => {   // leere Straße für das nächste Kapitel, der Wagen bleibt, wo er ist
    REVP.pend = null; if (REVP.open) closeReview(); if (menuOpen) openMenu(false); if (mapOpen) openMap(false); WR.schluss(true); pauseSetzen(false); clearTimeout(nextT); sceneClear(); prepClear(); clearPickup(); if (ACT.ring) ACT.ring.visible = false;
    mission = null; hintMode = 0; abzugOffen = 0; SELTEN.an = false; toggleDrift(false); if (siren) setSiren(false); crew = n; updateCrew(); updateHint(true); $('timer').textContent = $('dring').textContent = ''; $('msg').textContent = 'Tutorial';
  },
  einsatz: (art, von, bis) => {   // kurzer Weg in der Nähe, unabhängig von den gewählten Stadtteilen
    if (REVP.open) closeReview(); if (WR.an) WR.schluss(true); clearTimeout(nextT); crew = art === 'holen' ? 0 : Math.max(crew, CREW_PER_CALL); let best = null;
    for (let i = 0; i < 24; i++) { const t = pickIn(von * 0.5, bis, true), r = t && planRoute(st.x, st.z, t.S[0], t.S[1]); if (!r || Math.hypot(t.S[0] - st.x, t.S[1] - st.z) < 60) continue; const f = Math.max(von - r.len, r.len - bis, 0); if (!best || f < best[0]) best = [f, t]; if (!f) break; }
    const tg = best ? best[1] : pickIn(60, 2500, true) || pickIn(60, 1e9, true); if (tg) newMission({ tg, ruf: Math.max(0, CALLS.findIndex(c => c.sc === 'laden')) });
  },
  weg: frei => { if (!mission) return; if (frei) mission.hilfe = 100; hintMode = 5; updateHint(true); },
  hin: () => { const m = mission; if (!m || m.ok) return; Object.assign(st, { x: m.R[0], z: m.R[1], h: Math.atan2(-m.d[0], -m.d[1]), v: 0, vy: 0, steer: 0, slip: 0, drift: 0, pitch: 0 }); st.th = st.h; st.y = LEVG.size ? surfAt(st.x, st.z, -1e3) : 0; G.sprung(); checkMission(); if (REVP.open) closeReview(); },
  anWache: () => { WACHE = WACHEN[0]; placeAtWache(); st.th = st.h; G.sprung(); }, hinein: () => { if (WR.orte[0]) WR.rein(WR.orte[0]); },
  ruhig: () => !TALK.busy && !duckU && !REVP.open,   // Funk und Kollegen reden erst zu Ende
  sprich: (text, fin) => {
    try {
      initVoices(); const u = new SpeechSynthesisUtterance(speakable(text)); u.lang = 'de-DE'; u.rate = 1.08; if (VOICE.col) u.voice = VOICE.col; const frei = talkStart(1 + text.length * 0.085); speakDucked(u); const leise = u.onend; let zu = false;
      const aus = gut => { if (zu) return; zu = true; leise(); frei(); if (gut != null) fin(gut); }; u.onend = () => aus(true); u.onerror = () => aus(false); speechSynthesis.speak(u); return () => { if (zu) return; aus(null); try { speechSynthesis.cancel(); } catch (e) { } };
    } catch (e) { setTimeout(() => fin(false), 0); return () => { }; }
  },
  hauptmenue: zumHauptmenue, kampagne: () => START.zeige('schicht')
});
EREIG.init({
  scene, colored, merge, at, modelle: () => CARMODELS, modell: () => autoModell(Math.random()), lackfarbe: () => { let k = Math.random() * 100; for (const [c, w] of PAINT) if ((k -= w) < 0) return c; return PAINT[0][0]; }, autos: () => TRAFFIC.cars,
  welt: () => W, netz: () => TRAFFIC.net, kante: nearestEdge, punkt: (e, s, dir) => ({ ...edgePos(e, s, dir, 0, {}) }), spur: glSpurAuto, darf: turnOk, pause: () => PAUSE.an, jetzt: () => NOW, ruf: () => callsign, funk: radioExchange, anrede: addrPhrase,
  erlaubt: (x, z) => SZ.frei(x, z), bereit: G.kachelBereit, deckOben: (x, z) => LEVG.size > 0 && surfAt(x, z, 1e3) - surfAt(x, z, -1e3) > 0.5, strasse: (x, z) => { const s = nearestStreet(x, z, 14); return s ? W.streets[s[0]].n : ''; },
  sicht: (x, z) => !nearestWall(x, z, 0.1) && !verdecktVon(x, z), hund: makeDog, passant: x => sayCol(x, 'Passant'), figWeg, dreieck: (p, h) => propTriangle(p, h), kasten: (B, f) => { const alt = BUILD; BUILD = B; try { f(); } finally { BUILD = alt; } },
  imGebiet: (a, n) => { if (!distFiltered()) return true; if (n && !DIST.okStreet.has(n)) return false; const i = distAt(a[1], a[2]); return i >= 0 && DIST.on.has(i); }
});
SELTEN.init({ THREE, st, ACT, TYPES, figMat, boxG, merge, colored, at, CIVIL, OFFICER, sceneFace, addActor, removeActor, walkTo, carSide, propAdd, propCar, propCone, propPolizei, subtitle, spotFor, distToStreet, allein,
  W: () => W, laenge: si => streetLen[si], lern: learnW, weit: () => diff === 3 ? 1e9 : Math.max(DIFF[diff][1], 1500),
  imGebiet: (a, n) => { if (!distFiltered()) return true; if (n && !DIST.okStreet.has(n)) return false; const i = distAt(a[1], a[2]); return i >= 0 && DIST.on.has(i); } });
SP.laden(); ERFOLGE.init({ zaehlt: () => !MP.on && !LERN.an && !START.an && !TUT.an, viertel: () => mission && mission.kind === 'deliver' ? viertelVon(mission) : '', ruhe: () => document.body.classList.contains('playing') && !REVP.open && !menuOpen && !mapOpen && !SP.an && $('toast').style.opacity !== '1', ton: audio });
{ const w = AUSRUESTER.X.wechsel; AUSRUESTER.X.wechsel = () => { w(); aufsitzen(car.userData); }; }   // Umziehen auch auf dem Motorrad
FIGUR.init({ WR, makeFigure, mat: figMat, tracht: () => AUSRUESTER.tracht(), farben: { top: UNI.top, pants: UNI.pants }, wechsel: () => { WR.umziehen(); aufsitzen(car.userData); } });

(async () => {
  try {
    const raum = RAUM.laden(DATA); W = await fetchJSON(DATA + 'world.json', 'Straßen', 0.15, 0); await raum;
    COLL = await fetchJSON(DATA + 'coll.json', 'Gebäudegrundrisse', 0.85, 0.15);
  } catch (e) { $('plog').textContent = 'Laden fehlgeschlagen: ' + e.message; return; }
  $('plog').textContent = 'Baue Stadt auf …';
  // v9s (Nutzer): Poller ohne Kollision. Manche stehen in Wirklichkeit nicht (mehr) da, und im Einsatz darf die Polizei sie
  // herausnehmen. Sperrlinien (2-Punkt-Eintraege in coll.json), auf denen ein Poller steht, entfallen; Schranken und Tore bleiben.
  { const pg = new Map(), PC = 4; for (const p of W.props || []) if (p[0] === 'B') { const k = Math.floor(p[1] / PC) * 100000 + Math.floor(p[2] / PC); let l = pg.get(k); if (!l) pg.set(k, l = []); l.push(p); }
    let nb = 0; const um = new Set(); for (const k of pg.keys()) for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) um.add(k + a * 100000 + b);   // Felder, in deren Nähe überhaupt ein Poller steht
    for (const k in COLL) COLL[k] = COLL[k].filter(e => {
      if (e.length !== 4) return true;
      for (let t = 0; t <= 1; t += 0.5) { const x = e[0] + (e[2] - e[0]) * t, z = e[1] + (e[3] - e[1]) * t, cx = Math.floor(x / PC), cz = Math.floor(z / PC); if (!um.has(cx * 100000 + cz)) continue;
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
  FRIESENRING.start(W, COLL);
  PICASSO.start(W);
  MUSEUM.start(W, COLL);
  await Promise.all([LUECKEN.start(COLL, DATA + 'luecken.json'), FASSADEN.start(DATA + 'fassaden/'), AUTOBAHN.start(DATA + 'autobahn.json')]);
  HALT.start(W, COLL);
  await TANK.start(W, COLL, DATA + 'tankstellen.json');
  OPEL.start(W);
  await LOKALE.start(W, COLL, SCHILDER, DATA + 'lokale.json');
  SCHILDER.start(COLL);
  PARKDECK.start(COLL);
  GERICHTE.start(COLL);
  FEUERWACHE.start(COLL);
  NEUBAUTEN.start(COLL, W.props);
  for (const k in COLL) addEdges(COLL[k]); COLL = null;
  try { const r = await fetch(DATA + 'lev.json'); if (r.ok) { initLev(GELAENDER.decks(PARKDECK.decks(await r.json()))); initLev(GELAENDER.sperren((x, z) => surfAt(x, z, -1e3))); initLev(AUTOBAHN.sperren()); } } catch (e) { console.warn('lev.json', e); }   // v9t
  try { initDist(await (await fetch(DATA + 'dist.json')).json()); } catch (e) { $('dsel').style.display = 'none'; }
  try { const r = await fetch(DATA + 'hwy.json'); if (r.ok) { const d_ = await r.json(); initHwy(d_); initPlaces(d_); } } catch (e) { console.warn('hwy.json', e); }   // v9w6
  let VKD = null; try { const r = await fetch(DATA + 'verkehr.json'); if (r.ok) VKD = await r.json(); } catch (e) { console.warn('verkehr.json', e); }   // Buslinien und Straßenklassen
  initRules(); initRoutes(); initSigLines();
  TREE_TILES = new Set(W.treeTiles || []); buildStreetIndex(); buildAddrIndex(); initWache(); WR.kreise(); buildTrees(); buildProps(); initLiftGates(); initTraffic(); initPeds(); initPigeons(); szenenInit(); initBikes(); initDensity(); if (VKD) GROSS.start(VKD, W); updateDensity(st.x, st.z); initParked().catch(e => console.warn('pk.txt', e));   // v9z32: geparkte Autos (laedt im Hintergrund)
  const [b0, b1, b2, b3] = W.bounds;
  // v9t: Bodenebene mit Loch, wo die Einschnitt-Maske (mat 8) den Stencil gesetzt hat
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(b2 - b0 + 4000, b3 - b1 + 4000, 120, 120), new THREE.MeshLambertMaterial({ color: '#9a978e',
    stencilWrite: true, stencilWriteMask: 0, stencilRef: 1, stencilFunc: THREE.NotEqualStencilFunc }));
  ground.rotation.x = -Math.PI / 2; ground.position.set((b0 + b2) / 2, -0.02, (b1 + b3) / 2); scene.add(ground);
  // Start: Dienstbeginn an der Wache Friesenring (Polizeipraesidium), Kollegen schon im Wagen
  if (WACHE) { placeAtWache(); START.beginnen(); }
  else { const pm = W.streets.findIndex(s => s.n === 'Prinzipalmarkt'); if (pm >= 0) { const l = W.streets[pm].l[0]; st.x = l[1]; st.z = l[2]; st.h = Math.atan2(-(l[3] - l[1]), -(l[4] - l[2])); } else resetToRoad(); }
  updateTiles(st.x, st.z); updateCam(0, true);
  $('plog').textContent = `${W.streets.filter(s => !s.x).length} Straßen geladen. Bereit.`;
  $('go').disabled = false; $('seinst').disabled = $('sfigur').disabled = false; $('seinst').onclick = () => openMenu(true);
  $('revok').addEventListener('click', e => { e.preventDefault(); closeReview(); });
  $('menubtn').addEventListener('click', e => { e.currentTarget.blur(); if (W && $('start').style.display === 'none') openMenu(!menuOpen); });
  $('dsel').onclick = () => openDistMenu(true);
  $('swache').onchange = e => setWacheSel(e.target.value);
  $('dok').onclick = () => openDistMenu(false);
  $('go').onclick = () => {   // Kampagne: Punkte und Einsätze aus dem Spielstand gelten weiter
    const s = !LERN.an && loadSave(); dienstBeginn(); if (s) { score = s.score | 0; done = s.done | 0; } $('score').textContent = score; $('done').textContent = `${done} ${done === 1 ? 'Einsatz' : 'Einsätze'}`;
  };
  for (const b of document.querySelectorAll('#start [data-zu]')) b.addEventListener('click', () => lernModus(b.dataset.modus === 'lernen'));
  for (const id of ['gerf', 'xpf']) $(id).closest('.opt').classList.add('nurkamp'); $('gscode').closest('section').classList.add('nurkamp'); $('grestart').classList.add('nurkamp');
  $('ghint').closest('.opt').classList.add('nurspiel');
  $('gpause').onclick = () => { openMenu(false); if (PAUSE.an) pauseEnden(); else pauseBeginnen(); };
  MP.init(G);
  function dienstBeginn(mp) { startPlay();
    if (WACHE) { if (mp) WACHE = WACHEN[0]; else chooseWache(); placeAtWache(); updateTiles(st.x, st.z); updateDensity(st.x, st.z); updateCam(0, true); rewarm(); toast(mp ? `Start an der ${WACHE.label}` : `Dienstbeginn an der ${WACHE.label}`); } if (!mp) schedule(1800); }
  G.dienstBeginn = dienstBeginn;
  DEBUG.init({ start: () => dienstBeginn(), wechsel: an => { if (WR.haendler) WR.haendler.debug = an; GRUPPE.debug(); ERFOLGE.debug(an); $('eggrow').style.display = an || !window.SM_PUBLIC ? '' : 'none'; $('seltrow').style.display = $('ereigrow').style.display = an ? '' : 'none'; SELTEN.probe = $('gselten').value = ''; if (!an) EGG.test = -1; },
    wachraum: () => { openMenu(false); WR.hin(); } });
  initContinue();
  requestAnimationFrame(loop);
})();
}
