// Straßennamen vorlesen (Nutzer 30.12.: „dass der straßename immer einmal vorgelesen wird, wenn man auf die straße einfährt“).
// Schalter im Menü unter Gameplay, je Gerät (localStorage sm_ansage), von Haus aus aus.
// Es zählt nur eine Straße, in deren Richtung der Wagen fährt: Beim Überqueren einer Kreuzung bleibt die Querstraße stumm.
const WEG = 12, ZEIT = 0.6, RUHE = 1.2, WIEDER = 6;   // m und s auf der neuen Straße; s Stille nach dem Funk (Pausen im Wechselgespräch sind kürzer); s bis derselbe Name wieder kommt
export const sprechbar = n => n.replace(/^Anschluss\b/, 'Anschlussstelle').replace(/\bDr\.\s*/g, 'Doktor ').replace(/\s*\/\s*/g, ' und ').replace(/\s*–\s*/g, ', ');
export const ANSAGE = {
  an: false, X: null, zuletzt: '', vor: '', kand: '', weg: 0, zeit: 0, still: 0, uhr: 0, wann: new Map(), funk: -1, aus: null, nr: 0, ux: 0, px: null, pz: 0,
  init(X) { this.X = X; try { this.an = localStorage.getItem('sm_ansage') === '1'; } catch (e) { } },
  setz(an) { this.an = an; try { localStorage.setItem('sm_ansage', an ? 1 : 0); } catch (e) { } this.neu(); if (!an) this.stopp(); },
  neu() { this.zuletzt = this.kand = ''; this.weg = this.zeit = 0; this.px = null; this.wann.clear(); },
  // Straße unter dem Wagen, die in Fahrtrichtung verläuft: l = Strecken [Nr, x1, z1, x2, z2, Breite]
  strasse(l, x, z, dx, dz, alt) {   // alt: zuletzt genannte, gilt weiter, solange der Wagen noch auf ihr ist (Kreuzungsflächen, spitze Einmündungen)
    const X = this.X; let b = 2, r = -1;
    for (const s of l) {
      const ex = s[3] - s[1], ez = s[4] - s[2], L = Math.hypot(ex, ez); if (L < 0.01) continue; const c = Math.abs(ex * dx + ez * dz) / L; if (c < 0.8) continue;
      const t = Math.max(0, Math.min(1, ((x - s[1]) * ex + (z - s[2]) * ez) / (L * L))), d = Math.hypot(x - s[1] - t * ex, z - s[2] - t * ez) - s[5] / 2; if (d > 2) continue;
      const w = d + 8 * (1 - c) - (d < 0.5 && X.name(s[0]) === alt ? 6 : 0); if (w < b) { b = w; r = s[0]; }
    } return r;
  },
  bild(dt) {
    if (!this.an) return; const X = this.X, st = X.st; this.uhr += dt;
    const f = X.funk(); if (f !== this.funk) { this.funk = f; this.still = 0; } this.still = X.ruhig() ? this.still + dt : 0;
    if (this.aus && (this.ux -= dt) < 0) this.stopp();   // Ende der Sprachausgabe blieb aus
    if (this.px === null || Math.hypot(st.x - this.px, st.z - this.pz) > 40) { this.kand = ''; this.weg = this.zeit = 0; this.px = st.x; this.pz = st.z; return; }   // Start, Teleport
    const w = Math.hypot(st.x - this.px, st.z - this.pz); if (w < 1) { if (this.kand) this.zeit += dt; } else {
      const dx = (st.x - this.px) / w, dz = (st.z - this.pz) / w; this.px = st.x; this.pz = st.z; const n = X.name(this.strasse(X.strecken(st.x, st.z), st.x, st.z, dx, dz, this.zuletzt));
      if (n !== this.kand) { this.kand = n; this.weg = this.zeit = 0; } else { this.weg += w; this.zeit += dt; }
    }
    const n = this.kand; if (!n || n === this.zuletzt || this.weg < WEG || this.zeit < ZEIT || this.still < RUHE || this.uhr - (this.wann.get(n) ?? -99) < WIEDER) return;
    this.sagen(n);
  },
  sagen(n) {
    const X = this.X, vor = this.zuletzt, id = X.funk(), nr = ++this.nr, t = sprechbar(X.ansage(n)); this.zuletzt = n; this.wann.set(n, this.uhr); this.ux = 5 + t.length * 0.12;
    const aus = X.sprich(t, () => {
      if (this.nr !== nr) return; this.nr++; this.aus = null; if (X.funk() === id) { this.still = RUHE - 0.3; return; }
      if (this.zuletzt === n) { this.zuletzt = vor; this.wann.delete(n); }   // vom Funk unterbrochen: danach noch einmal
    }); if (this.nr === nr) this.aus = aus;
  },
  stopp() { const f = this.aus; this.aus = null; if (f) f(); }
};
