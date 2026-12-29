// Dienstgruppen (Nutzer 29.12.2026): Special Kollegen in Gruppen zum Sammeln. In der Kampagne wählt man eine Gruppe, beim Abholen und im Wachraum erscheinen nur deren Leute.
// Neue Person: hinten an LEUTE anfügen, mit Gruppe g. Die Reihenfolge steckt im Spielstand (sm_kollegen und Spielstand-Code), nie umordnen oder löschen.
// Ihr Platz im Wachraum folgt aus der Stelle in der eigenen Gruppe (PLATZ); ab der achten Person einer Gruppe steht jemand nur im Album.
// Freigeschaltet wird eine Gruppe mit ihrem Namen als Code: Plus oben rechts im Album, das man an der Tafel im Wachraum öffnet. Groß, klein, Leer- und Satzzeichen sind egal.
// Ohne Gruppe gibt es keine Special Kollegen. Wer aus einer Gruppe schon jemanden abgeholt hat, hat sie frei. Eine Gruppe ohne Leute lässt sich nicht freischalten.
// Die Namen stehen hier lesbar: Der Code hält Mitspieler ab, ein Schutz für Geheimes ist er nicht.
import { DEBUG } from './debug.js';
import { brustbild } from './menschen.js';
export const GRUPPEN = [{ id: 'pvd', name: 'PVD-Elite' }, { id: 'anton', name: 'Dgr. Anton' }];
export const PLATZ = ['am Wasserspender', 'auf der Schießbahn', 'in der Asservatenecke', 'schreibt eine Anzeige', 'am Boxsack', 'an der Stadtkarte', 'am Laptop'];
// aus = Aussehen im Einzelnen (Nummern der Listen in figur.js: hs Frisur, bart, brauen, st Statur, mu Muskeln), fehlt es, wird es aus hs, beard, glasses, lips abgeleitet.
// uni = Uniform (Farben setzt game.js), sc = Größe [Breite, Höhe, Tiefe], hs = Haare, t = Satz, s = gesprochene Fassung, v = Stimme, rec = Aufnahme, laptop = Überschrift auf dem Bildschirm (Platz 7).
// '\x53': build_site.py ersetzt den Vornamen sonst durch „Nutzer“, hier ist er aber ein Name im Spiel.
export const LEUTE = [
  { name: 'Malin', g: 0, aus: { hs: 18, brauen: 2 }, uni: true, n: 'Kollegin', sc: [0.7, 0.7, 0.7], skin: '#f5d6bd', hair: '#e0c27a', hs: 'curly', v: { g: 'f', p: 1.45, r: 1.05 },
    t: 'Hallo, du Süßmaus. Danke fürs Abholen!' },
  { name: 'Richard', g: 0, aus: { hs: 2, brauen: 3, mu: 60 }, uni: true, n: 'Kollege', sc: [1, 1.5, 1], skin: '#f1c9a5', hair: '#4e321e', hs: 'short', beard: 'full', bc: '#3f2817', v: { g: 'm', p: 0.1, r: 0.85 },
    t: 'Was geht aaaaab?', s: [['Was geht', 0.85], ['ab?', 0.42]], rec: 'sound/wasgeht.txt' },
  { name: 'Julia', g: 0, aus: { hs: 16, brauen: 2 }, top: '#7d8590', pants: '#34435f', vest: '#2a2e35', n: 'Kollegin', sc: [0.8, 0.8, 0.8], skin: '#f1c9a5', hair: '#4a2e1c', hs: 'straight', v: { g: 'f', p: 1.25, r: 1.05 },
    t: 'Schon wieder 5 kg Koks sichergestellt. Können wir das bei dir zwischenlagern?', s: [['Schon wieder fünf Kilo Koks sichergestellt. Können wir das bei dir zwischenlagern?', 1]] },
  { name: 'Ron', g: 0, aus: { hs: 3 }, uni: true, n: 'Kollege', skin: '#f5d6bd', hair: '#a5844c', hs: 'short', glasses: true, v: { g: 'm', p: 1.0, r: 1.05 },
    t: 'Zum Glück heute mal kein Gewahrsamsdienst … lass uns was erleben!' },
  { name: 'Maik', g: 0, aus: { hs: 21, mu: 80 }, uni: true, n: 'Kollege', skin: '#f1c9a5', hair: '#553620', hs: 'short', beard: 'light', bc: '#4a2e1a', v: { g: 'm', p: 0.92, r: 1.0 },
    t: 'Ich hoffe, der nächste Einsatz wird ein Widerstand … Auf der Autobahn erlebt man echt nichts Spannendes.' },
  { name: 'Ceyda', g: 0, aus: { hs: 16, brauen: 2 }, uni: true, n: 'Kollegin', sc: [0.8, 0.8, 0.8], skin: '#f5d6bd', hair: '#121212', hs: 'straight', lips: '#b3122b', v: { g: 'f', p: 1.18, r: 1.05 },
    t: 'Gerade bei einem Häuserbrand gewesen, das Ding fackelte lichterloh!' },
  { name: '\x53imon', g: 0, aus: { hs: 24, mu: 40 }, uni: true, n: 'Kollege', skin: '#e0ac85', hair: '#5a3a22', hs: 'short', beard: 'stubble', bc: '#5a3a22', v: { g: 'm', p: 1.05, r: 0.95 }, laptop: 'Bachelorarbeit',
    t: 'Ich sollte wirklich an meiner Bachelorarbeit weiterschreiben …' },
  // Dgr. Anton: vorerst namenlos (Nutzer 29.12.), Name, Aussehen und Satz später hier an derselben Stelle eintragen
  { name: 'Kollege 1', g: 1, uni: true, n: 'Kollege', skin: '#f1c9a5', hair: '#2e2119', hs: 'short', v: { g: 'm', p: 1.0, r: 1.0 }, t: 'Moin, danke fürs Abholen!' },
  { name: 'Kollegin 2', g: 1, uni: true, n: 'Kollegin', sc: [0.9, 0.9, 0.9], skin: '#f5d6bd', hair: '#8a5a34', hs: 'straight', v: { g: 'f', p: 1.15, r: 1.05 }, t: 'Super, dass du da bist. Weiter geht’s!' },
  { name: 'Kollege 3', g: 1, uni: true, n: 'Kollege', skin: '#e0ac85', hair: '#6b6b6b', hs: 'short', beard: 'stubble', bc: '#6b6b6b', v: { g: 'm', p: 0.9, r: 1.0 }, t: 'Auf zum nächsten Einsatz!' },
  { name: 'Kollegin 4', g: 1, uni: true, n: 'Kollegin', sc: [0.9, 0.9, 0.9], skin: '#d9a47c', hair: '#1c1512', hs: 'curly', v: { g: 'f', p: 1.1, r: 1.0 }, t: 'Da bist du ja, ich steige ein!' }
];
export const ALT = 7;   // so viele Leute passen in die alten Bits im Spielstand-Code, alle weiteren stehen im 15. Feld
const KEY = 'sm_dgruppe', FREI = 'sm_dgfrei', $ = id => document.getElementById(id), el = (n, k, t) => { const e = document.createElement(n); if (k) e.className = k; if (t !== undefined) e.textContent = t; return e; };
const FARBE = '#33486c';

export function portraet(c, e, da) {   // Brustbild auf 132 x 140, für Tafel und Album; ohne „da“ nur der Schatten
  const bb = da && brustbild({ officer: !!e.uni, cap: false, ...e, ...(e.uni && GRUPPE.X.tracht ? GRUPPE.X.tracht() : {}) }); if (bb) { c.drawImage(bb, 0, 0, 132, 140); return; }
  const m = 66; c.fillStyle = da ? (e.vest || e.top) : FARBE; c.beginPath(); c.arc(m, 118, 48, Math.PI, 0); c.fill(); if (da && e.hs !== 'short') { c.fillStyle = e.hair; c.fillRect(m - 34, 18, 68, 74); } c.fillStyle = da ? e.skin : FARBE; c.beginPath(); c.arc(m, 34, 31, 0, 7); c.fill();
  if (!da) { c.font = '700 44px "Barlow Condensed", Arial, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#8fa3c4'; c.fillText('?', m, 36); return; }
  c.fillStyle = e.hair; c.beginPath(); c.arc(m, 28, 34, Math.PI, 0); c.fill(); if (e.beard) { c.fillStyle = e.bc; c.globalAlpha = e.beard === 'full' ? 1 : 0.45; c.beginPath(); c.arc(m, 40, 27, 0.25, Math.PI - 0.25); c.fill(); c.globalAlpha = 1; }
  if (e.glasses) { c.strokeStyle = '#111'; c.lineWidth = 3; c.strokeRect(m - 24, 30, 19, 13); c.strokeRect(m + 5, 30, 19, 13); }
}

export const GRUPPE = {
  nr: -1, X: null, offen: false, codes: new Set(),   // nr = gewählte Gruppe, -1 = noch keine; codes = per Code freigeschaltet
  init(X) {   // X: { alle(), geholt(), egg(i), wechsel() } aus game.js
    this.X = X; document.head.append(el('style', '', STIL)); let l = []; try { l = JSON.parse(localStorage.getItem(FREI) || '[]'); } catch (e) { } if (Array.isArray(l)) this.codes = new Set(l.filter(q => GRUPPEN.some(g => g.id === q)));
    this.laden(); $('dgalbum').onclick = () => this.oeffnen(); this.zeigen();
  },
  sichtbar() { const da = this.X.geholt(); return GRUPPEN.map((_, g) => g).filter(g => { const l = this.leute(g); return l.length && (DEBUG.an || this.codes.has(GRUPPEN[g].id) || l.some(i => da.has(i))); }); },   // freigeschaltete Gruppen; im Debug-Modus alle
  leute(g = this.nr) { return LEUTE.flatMap((p, i) => p.g === g ? [i] : []); },   // Nummern in LEUTE
  frei(g = this.nr) { const a = this.X.alle(); return this.leute(g).filter(i => a.has(i)); },
  name(g = this.nr) { return g < 0 ? '' : GRUPPEN[g].name; },
  platz(i) { return this.leute(LEUTE[i].g).indexOf(i); },
  laden() { let w = null; try { w = localStorage.getItem(KEY); } catch (e) { } const g = GRUPPEN.findIndex(q => q.id === w), l = this.sichtbar(); this.nr = l.includes(g) ? g : l[0] ?? -1; },
  einloesen(wort) {   // liefert [geklappt, Meldung]
    const kurz = s => s.toLowerCase().replace(/[^a-z0-9äöüß]/g, ''), g = GRUPPEN.findIndex(q => kurz(q.name) === kurz(wort)); if (!kurz(wort)) return [false, 'Bitte einen Code eingeben.'];
    if (g < 0) return [false, 'Diesen Code gibt es nicht.']; if (!this.leute(g).length) return [false, `${this.name(g)} hat noch keine Special Kollegen.`];
    const neu = !this.sichtbar().includes(g); if (neu) { this.codes.add(GRUPPEN[g].id); this.sichern(); } this.waehlen(g); return [true, neu ? `${this.name(g)} ist freigeschaltet.` : `${this.name(g)} ist schon freigeschaltet und jetzt ausgewählt.`];
  },
  sichern() { try { localStorage.setItem(FREI, JSON.stringify([...this.codes])); } catch (e) { } },
  waehlen(g) {   // jederzeit; Gesammeltes bleibt in jeder Gruppe. Im Debug-Modus wird die Wahl nicht gespeichert
    if (!this.sichtbar().includes(g) || g === this.nr) return; this.nr = g; if (!DEBUG.an) try { localStorage.setItem(KEY, GRUPPEN[g].id); } catch (e) { } this.zeigen(); this.X.wechsel();
  },
  zeigen() {
    const l = this.sichtbar(); if (this.nr < 0 && l.length) this.laden(); for (const [id, k] of [['dgstart', 'dgrow'], ['dgmenu', 'dgopt']]) {
      const s = $(id); $(k).hidden = l.length < 2; if (s.dataset.l !== String(l)) { s.dataset.l = l; s.textContent = ''; for (const g of l) { const b = el('button', '', this.name(g)); b.type = 'button'; b.dataset.g = g; b.onclick = () => this.waehlen(g); s.append(b); } }
      for (const b of s.children) b.setAttribute('aria-pressed', +b.dataset.g === this.nr);
    }
    $('dgzahl').textContent = this.nr < 0 ? '(noch keine Dienstgruppe)' : `(${this.frei().length} von ${this.leute().length} gesammelt)`; if (this.offen) this.malen();
  },
  debug() { this.laden(); this.zeigen(); },
  code(geholt) { return [this.nr, [...geholt].filter(i => i >= ALT), GRUPPEN.flatMap((q, g) => this.codes.has(q.id) ? [g] : [])]; },   // 15. Feld im Spielstand-Code
  dazu(d) { if (Array.isArray(d)) { if (Array.isArray(d[2])) for (const g of d[2]) if (GRUPPEN[g]) this.codes.add(GRUPPEN[g].id); this.sichern(); this.waehlen(d[0]); } this.zeigen(); },
  // ---------------------------------------------------------- „Gotta catch them all“: vollständige Dienstgruppen
  alle: GRUPPEN.map((_, g) => g).filter(g => LEUTE.some(p => p.g === g)),   // auch noch nicht freigeschaltete
  voll() { return this.alle.filter(g => this.frei(g).length === this.leute(g).length).length; },
  sperre(n) {   // nur Debug-Modus: n Gruppen vollständig, bei 1,99 fehlt in der zweiten eine Person; die gewählte ist die letzte angefangene
    const l = this.alle.filter(g => g !== this.nr); l.splice(Math.max(0, Math.ceil(n) - 1), 0, this.nr);
    l.forEach((g, k) => { const p = this.leute(g), f = Math.floor(Math.max(0, Math.min(1, n - k)) * p.length); p.forEach((i, j) => j < f ? DEBUG.zu.delete('k' + i) : DEBUG.zu.add('k' + i)); }); this.zeigen();
  },
  // ---------------------------------------------------------- Tafel im Wachraum
  tafel(c, w, h, schrift, umbruch) {
    const l = this.sichtbar(), da = this.X.alle(); c.fillStyle = '#12233f'; c.fillRect(0, 0, w, h);
    const feld = (x, y, b, a, frei) => { c.fillStyle = frei ? '#24508f' : '#1a2c4a'; c.fillRect(x, y, b, a); c.strokeStyle = frei ? '#ffd23f' : FARBE; c.lineWidth = 3; c.strokeRect(x, y, b, a); }, bild = (i, x, y, k) => { c.save(); c.translate(x, y); c.scale(k, k); portraet(c, this.X.egg(i), da.has(i)); c.restore(); };
    schrift(c, 'Special Kollegen', 34, 42, 44, '#ffd23f', 'left'); c.fillStyle = '#ffd23f'; c.beginPath(); c.arc(w - 44, 40, 27, 0, 7); c.fill(); c.fillStyle = '#12233f'; c.fillRect(w - 60, 36, 32, 8); c.fillRect(w - 48, 24, 8, 32);   // Plus: Code eingeben
    if (!l.length) { c.strokeStyle = FARBE; c.lineWidth = 3; c.setLineDash([14, 12]); c.strokeRect(24, 84, w - 48, 292); c.setLineDash([]); schrift(c, 'Noch keine Dienstgruppe freigeschaltet', w / 2, 212, 42, '#fff'); schrift(c, 'Über das Plus gibst du den Code deiner Dienstgruppe ein.', w / 2, 262, 28, '#a9bad8'); return; }
    if (l.length < 2) {
      const L = this.leute(), q = Math.min(1, 7 / L.length), b = 140 * q; schrift(c, `${this.name()}: ${this.frei().length} von ${L.length}`, w - 90, 42, 32, '#fff', 'right');
      L.forEach((i, n) => { const x = 24 + n * b, frei = da.has(i), p = PLATZ[n] || 'im Außendienst'; feld(x, 84, b - 8, 292, frei); bild(i, x, 234 - 84 * q, q); schrift(c, frei ? LEUTE[i].name : '???', x + b / 2 - 4, 300, 30 * q, '#fff'); umbruch(c, frei ? p : 'noch nicht abgeholt', x + b / 2 - 4, 330, 118 * q, 19 * q, frei ? '#cfe0f8' : '#8fa3c4'); }); return;
    }
    const a = 316 / l.length; l.forEach((g, r) => {   // je Gruppe eine Zeile, die gewählte gelb
      const L = this.leute(g), y = 76 + r * a, k = Math.min(1, (a - 8) / 150), b = Math.min(118, 826 / L.length); schrift(c, this.name(g), 24, y + a / 2 - 18 * k, 34 * k, g === this.nr ? '#ffd23f' : '#fff', 'left'); schrift(c, `${this.frei(g).length} von ${L.length}`, 24, y + a / 2 + 18 * k, 26 * k, '#cfe0f8', 'left');
      L.forEach((i, n) => { const x = 186 + n * b, q = Math.min((b - 8) / 132, 0.8 * k), frei = da.has(i); feld(x, y, b - 8, a - 10, frei); bild(i, x + (b - 8) / 2 - 66 * q, y + 8 * k, q); schrift(c, frei ? LEUTE[i].name : '???', x + b / 2 - 4, y + a - 10 - 17 * k, Math.min(24 * k, b * 0.22), '#fff'); });
    });
  },
  // ---------------------------------------------------------- Album (Menü, F vor der Tafel im Wachraum)
  oeffnen() {
    if (this.offen) return; this.offen = true; $('toast').style.opacity = 0; this.seit = performance.now(); this.vorher = document.activeElement;
    if (!this.ui) {
      const u = this.ui = el('div'); u.id = 'amenu'; u.setAttribute('role', 'dialog'); u.setAttribute('aria-modal', 'true'); u.setAttribute('aria-label', 'Album der Special Kollegen'); const c = el('div', 'card'), k = el('div', 'akopf'); this.zuB = el('button', 'azu', 'Schließen'); this.zuB.type = 'button'; this.zuB.onclick = () => this.schliessen();
      const p = this.plus = el('button', 'aplus', '+'), F = this.form = el('form'), i = this.feld = el('input'), ok = el('button', '', 'Freischalten'); p.type = 'button'; p.setAttribute('aria-label', 'Dienstgruppe mit Code freischalten'); p.title = 'Dienstgruppe freischalten'; F.hidden = true; ok.type = 'submit'; i.type = 'text'; i.maxLength = 40; i.placeholder = 'Code der Dienstgruppe'; i.setAttribute('aria-label', 'Code der Dienstgruppe'); i.autocomplete = 'off'; i.spellcheck = false; i.setAttribute('autocapitalize', 'off'); i.enterKeyHint = 'done'; F.append(i, ok);
      const m = this.meld = el('p', 'ameld'); m.setAttribute('role', 'status'); p.onclick = () => this.eingabe(F.hidden); F.onsubmit = e => { e.preventDefault(); const [gut, text] = this.einloesen(i.value); m.textContent = text; m.classList.toggle('gut', gut); if (gut) { i.value = ''; this.eingabe(false, text); const s = this.liste.querySelector('section.an'); if (s) s.scrollIntoView({ block: 'nearest' }); } else i.focus(); }; k.append(el('h2', '', 'Special Kollegen'), p, this.zuB);
      this.liste = el('div', 'aliste'); this.liste.tabIndex = 0; c.append(k, F, m, this.liste); u.append(c); document.body.append(u);
      for (const a of ['pointerdown', 'pointermove', 'pointerup', 'wheel']) u.addEventListener(a, e => { e.stopPropagation(); if (a === 'pointerdown' && e.target === u) this.schliessen(); });
      u.addEventListener('click', e => { if (performance.now() - this.seit < 450) { e.stopPropagation(); e.preventDefault(); } }, true);   // Handy: der Fingertipp, der das Album öffnet, soll darin nichts auslösen
      this.taste = e => { if (!this.offen) return; e.stopImmediatePropagation(); const tippt = e.target === this.feld; if (e.code === 'Escape' && tippt) { e.preventDefault(); this.eingabe(false); return; } if ((e.code === 'Escape' || e.code === 'KeyF' && !tippt) && !e.repeat) { e.preventDefault(); this.schliessen(); }
        if (e.code === 'Tab') { const l = [...u.querySelectorAll('button,input,.aliste')].filter(q => q.offsetParent), i = l.indexOf(document.activeElement); e.preventDefault(); l[(i < 0 ? 0 : i + (e.shiftKey ? -1 : 1) + l.length) % l.length].focus(); } };
    }
    addEventListener('keydown', this.taste, true); this.ui.style.display = 'flex'; this.eingabe(false); this.malen(); this.liste.scrollTop = 0; (this.nr < 0 ? this.plus : this.zuB).focus({ preventScroll: true });
  },
  eingabe(an, text = '') { this.form.hidden = !an; this.plus.setAttribute('aria-expanded', an); this.meld.textContent = text; if (an) this.feld.focus(); else if (this.offen && !this.ui.contains(document.activeElement) || document.activeElement === this.feld) this.plus.focus({ preventScroll: true }); },
  schliessen() { if (!this.offen) return; this.offen = false; removeEventListener('keydown', this.taste, true); this.ui.style.display = 'none'; if (this.ui.contains(document.activeElement)) document.activeElement.blur(); const v = this.vorher; if (v && v !== document.body && v.offsetParent) v.focus(); },
  malen() {
    const L = this.liste, da = this.X.alle(), l = this.sichtbar(), fokus = L.contains(document.activeElement) && document.activeElement.dataset.g, oben = L.scrollTop; L.textContent = '';
    if (!l.length) { const d = el('div', 'aleer'), b = el('button', '', 'Code eingeben'); b.type = 'button'; b.onclick = () => this.eingabe(true); d.append(el('b', '', 'Noch keine Dienstgruppe freigeschaltet'), el('p', '', 'Gib über das Plus den Code deiner Dienstgruppe ein. Danach tauchen ihre Special Kollegen beim Abholen auf.'), b); L.append(d); return; }
    for (const g of l) {
      const s = el('section', g === this.nr ? 'an' : ''), k = el('div', 'agr'), r = el('div', 'arow'); k.append(el('h3', '', this.name(g)), el('span', '', `${this.frei(g).length} von ${this.leute(g).length}`));
      if (l.length > 1) { const b = el('button', '', g === this.nr ? 'Ausgewählt' : 'Auswählen'); b.type = 'button'; b.dataset.g = g; b.setAttribute('aria-pressed', g === this.nr); b.setAttribute('aria-label', `${this.name(g)} ${g === this.nr ? 'ausgewählt' : 'auswählen'}`); b.onclick = () => this.waehlen(g); k.append(b); }
      for (const i of this.leute(g)) { const frei = da.has(i), d = el('div', 'ap' + (frei ? ' da' : '')), c = el('canvas'); c.width = 264; c.height = 240; c.setAttribute('aria-hidden', 'true'); const x = c.getContext('2d'); x.scale(2, 2); portraet(x, this.X.egg(i), frei); d.append(c, el('b', '', frei ? LEUTE[i].name : '???'), el('small', '', frei ? `„${LEUTE[i].t}“` : 'noch nicht abgeholt')); r.append(d); }
      s.append(k, r); L.append(s);
    }
    L.scrollTop = oben; if (fokus) { const b = L.querySelector(`button[data-g="${fokus}"]`); if (b) b.focus({ preventScroll: true }); }
  }
};
const STIL = `#amenu{position:fixed;inset:0;display:none;align-items:center;justify-content:center;background:rgba(4,8,16,.72);z-index:7;touch-action:pan-y}
#amenu .card{width:min(1120px,calc(100vw - 24px - env(safe-area-inset-left) - env(safe-area-inset-right)));max-height:calc(100vh - 16px);max-height:calc(100dvh - 16px);display:flex;flex-direction:column;padding:16px 20px;margin:0}
#amenu .akopf{display:flex;align-items:center;gap:10px;margin-bottom:10px}#amenu h2{font:700 32px/1 "Barlow Condensed",sans-serif;margin:0;flex:1}#amenu .azu{padding:0 18px;background:var(--acc);color:#111;border:0}
#amenu .aliste{overflow:auto;min-height:0;touch-action:pan-y}#amenu .aliste:focus-visible{outline:2px solid var(--acc)}
#amenu section{background:#14213a;border:2px solid #2a3c5e;border-radius:8px;padding:10px 12px;margin-bottom:10px}#amenu section.an{border-color:var(--acc)}#amenu section:last-child{margin-bottom:0}
#amenu .agr{display:flex;align-items:center;gap:12px;margin-bottom:8px;min-height:40px}#amenu h3{font:700 24px/1.1 "Barlow Condensed",sans-serif;margin:0;color:#fff}#amenu .agr span{flex:1;color:#a9bad8;font-size:16px}#amenu .agr button{margin:0;min-height:40px;padding:0 16px;font-size:16px}
#amenu .arow{display:grid;grid-template-columns:repeat(auto-fill,minmax(126px,1fr));gap:8px}#amenu .ap{background:#1a2c4a;border:1px solid #33486c;border-radius:6px;padding:8px 6px;text-align:center}#amenu .ap.da{background:#24508f;border-color:#6d95da}
#amenu .ap canvas{display:block;width:88px;height:80px;margin:0 auto 4px}#amenu .ap b{display:block;font:700 19px/1.1 "Barlow Condensed",sans-serif;color:#fff}#amenu .ap small{display:block;font-size:12.5px;line-height:1.3;color:#dbe6f7;margin-top:3px}#amenu .ap:not(.da) small{color:#a9bad8}
#amenu .aplus{width:48px;padding:0;font:700 32px/1 "Barlow Condensed",sans-serif;margin:0}#amenu form{display:flex;gap:8px;margin:0 0 8px}#amenu form[hidden]{display:none}#amenu form input{flex:1;min-width:0;min-height:44px;box-sizing:border-box;background:#0d1a30;color:#fff;border:1px solid #3a5583;border-radius:6px;font-size:18px;padding:0 12px}#amenu form button{margin:0;padding:0 18px}
#amenu .ameld{margin:0 0 8px;font-size:16px;color:#ffb4a8}#amenu .ameld.gut{color:#8fe3a5}#amenu .ameld:empty{display:none}#amenu .aleer{border:2px dashed #33486c;border-radius:8px;padding:28px 18px;text-align:center}#amenu .aleer b{font:700 24px/1.2 "Barlow Condensed",sans-serif;color:#fff}#amenu .aleer p{margin:6px auto 14px;color:#a9bad8;font-size:16px;max-width:460px}#amenu .aleer button{padding:0 22px;margin:0}
#dgrow .slab{margin:0 0 6px}#dgrow[hidden],#dgopt[hidden]{display:none!important}
@media (max-height:460px){#amenu .card{padding:8px 12px}#amenu .akopf{margin-bottom:6px}#amenu h2{font-size:24px}#amenu section{padding:7px 9px}}`;
