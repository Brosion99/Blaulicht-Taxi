// Musik im Hauptmenü (Nutzer 25.12.2026): läuft auf dem Startbildschirm und in der Lobby, blendet beim Losfahren aus.
// „Life on Earth“ von M4-Beats (youtube.com/@m4beats), 0:36 bis 1:27 und 1:48 bis 2:30. Frei nutzbar, solange M4-Beats genannt wird:
// Die Credits im Startbildschirm, im Pausenmenü und in der README müssen stehen bleiben.
// Eigener AudioContext: der des Spiels ist im Hauptmenü angehalten. Browser erlauben Ton erst nach dem ersten Tippen oder Klicken,
// deshalb zeigt der Knopf an, ob gerade wirklich etwas zu hören ist.
const DATEI = 'sound/menue.mp3', LAUT = 1.1, NORMAL = 50, VON = 0.15, BIS = 93.05408;   // Schleife mit Vor- und Nachlauf aus musik/schleife.py
const merke = (k, v) => { try { localStorage.setItem(k, v); } catch (e) { } };
export const MUSIK = {
  vol: NORMAL, soll: false, will: true, ac: null, daten: null, gain: null, quelle: null, lauf: 0,
  init() {
    try { this.will = localStorage.getItem('sm_musik') !== '0'; const v = parseInt(localStorage.getItem('sm_musikvol'), 10); if (v >= 0 && v <= 100) this.vol = v; } catch (e) { }
    const k = this.knopf = document.getElementById('smusik');
    this.regler = ['smvol', 'gmus'].map(id => document.getElementById(id)).filter(Boolean);   // oben rechts und in den Einstellungen (Nutzer 26.12.)
    for (const r of this.regler) r.addEventListener('input', () => this.laut(+r.value));
    k.addEventListener('click', () => { this.will = !this.hoerbar(); if (this.will && !this.vol) this.laut(NORMAL); merke('sm_musik', this.will ? 1 : 0); k.blur(); this.regeln(); });
    const wecken = e => { if (!this.soll || !this.will || k.contains(e.target)) return; if (this.ac && this.ac.state !== 'running') this.ac.resume().catch(() => { }); };
    for (const n of ['pointerup', 'touchend', 'click', 'keydown']) addEventListener(n, wecken, true);
    document.addEventListener('visibilitychange', () => { if (!this.ac) return; if (document.hidden) this.ac.suspend(); else if (this.quelle) this.ac.resume().catch(() => { }); });
    this.zeigen();
  },
  laut(v) {   // Regler: 0 = aus, darüber gleich an
    this.vol = v; this.will = v > 0; merke('sm_musikvol', v); merke('sm_musik', this.will ? 1 : 0);
    if (this.gain) { const t = this.ac.currentTime; this.gain.gain.cancelScheduledValues(t); this.gain.gain.setTargetAtTime(LAUT * v / 100, t, 0.04); }
    this.regeln();
  },
  hoerbar() { return !!(this.soll && this.will && this.ac && this.ac.state === 'running'); },
  zeigen() { const an = this.hoerbar(); this.knopf.setAttribute('aria-pressed', an); this.knopf.title = an ? 'Musik ausschalten' : 'Musik einschalten';
    for (const r of this.regler) r.value = this.vol; const o = document.getElementById('gmusv'); if (o) o.textContent = this.will && this.vol ? this.vol + ' %' : 'aus'; },
  start() { this.soll = true; this.regeln(); },
  stop() { this.soll = false; this.regeln(); },
  regeln() { if (this.soll && this.will) this.spielen(); else this.ausblenden(); this.zeigen(); },
  async spielen() {
    if (!this.ac) { try { this.ac = new AudioContext(); } catch (e) { return; } this.ac.onstatechange = () => this.zeigen(); }
    const a = this.ac; if (a.state !== 'running') a.resume().catch(() => { });
    if (this.quelle) return;
    const n = ++this.lauf;
    try {
      if (!this.daten) { const r = await fetch(DATEI); if (!r.ok) throw new Error(r.status); this.daten = await r.arrayBuffer(); }
      const b = await a.decodeAudioData(this.daten.slice(0)); if (n !== this.lauf) return;   // inzwischen losgefahren oder ausgeschaltet
      const q = a.createBufferSource(), g = a.createGain(); q.buffer = b; q.loop = true; q.loopStart = VON; q.loopEnd = BIS; q.connect(g).connect(a.destination);
      g.gain.setValueAtTime(0.0001, a.currentTime); g.gain.linearRampToValueAtTime(LAUT * this.vol / 100, a.currentTime + 1.2); q.start(0, VON); this.quelle = q; this.gain = g;
    } catch (e) { console.warn('Menümusik nicht geladen', e); }
  },
  ausblenden() {
    this.lauf++; const q = this.quelle, g = this.gain, a = this.ac; if (!q) return; this.quelle = this.gain = null;
    if (a.state !== 'running') { q.stop(); return; }
    const t = a.currentTime; g.gain.cancelScheduledValues(t); g.gain.setTargetAtTime(0, t, 0.25); q.stop(t + 1.5);
    q.onended = () => { q.disconnect(); g.disconnect(); if (!this.quelle) a.suspend(); };
  }
};
