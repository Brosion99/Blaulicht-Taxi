// Blaulicht-Taxi: Anbindung an die Android-App. Nur aktiv, wenn die Seite in der App laeuft (window.AndroidTTS).
// Das Android-WebView hat keine Sprachausgabe (speechSynthesis); dieser Ersatz leitet die Funkstimme an die
// Android-Sprachausgabe weiter. Dazu: Zurueck-Taste = Esc, beim Wechsel in den Hintergrund Ton aus und Menue auf.
(function () {
  const T = window.AndroidTTS; if (!T) return;
  window.SM_APP = 1;
  const pend = {}; let n = 0, voices = null;
  const fire = (o, type) => { const ev = new Event(type); try { if (typeof o['on' + type] === 'function') o['on' + type](ev); } catch (e) { } o.dispatchEvent(ev); };
  class Utterance extends EventTarget {
    constructor(text) { super(); this.text = text == null ? '' : String(text); this.lang = ''; this.voice = null; this.rate = 1; this.pitch = 1; this.volume = 1; this.onstart = this.onend = this.onerror = null; }
  }
  class Synth extends EventTarget {
    constructor() { super(); this.onvoiceschanged = null; }
    get speaking() { return Object.keys(pend).length > 0; }
    get pending() { return Object.keys(pend).length > 1; }
    get paused() { return false; }
    getVoices() {
      if (!voices) { try { voices = T.ready() ? JSON.parse(T.voices()).map(v => ({ name: v.name, lang: v.lang, localService: !!v.local, default: false, voiceURI: v.name })) : null; } catch (e) { voices = []; } }
      return voices || [];
    }
    speak(u) {
      const id = 'u' + (++n); pend[id] = u;
      try { T.speak(id, String(u.text), u.lang || 'de-DE', u.voice ? u.voice.name : '', +u.rate || 1, +u.pitch || 1, u.volume == null ? 1 : +u.volume); }
      catch (e) { setTimeout(() => window.__ttsEv(id, 'error'), 0); }
    }
    cancel() { const ids = Object.keys(pend); try { T.stop(); } catch (e) { } setTimeout(() => ids.forEach(id => window.__ttsEv(id, 'end')), 0); }
    pause() { } resume() { }
  }
  const S = new Synth();
  window.__ttsEv = (id, type) => { const u = pend[id]; if (!u) return; if (type !== 'start') delete pend[id]; fire(u, type); };
  window.__ttsReady = () => { voices = null; fire(S, 'voiceschanged'); };
  try { Object.defineProperty(window, 'speechSynthesis', { value: S, configurable: true }); } catch (e) { window.speechSynthesis = S; }
  window.SpeechSynthesisUtterance = Utterance;

  // Ton im Hintergrund anhalten: alle AudioContexts merken
  const ctxs = [], AC = window.AudioContext || window.webkitAudioContext;
  if (AC) { const P = class extends AC { constructor(...a) { super(...a); ctxs.push(this); } }; window.AudioContext = P; window.webkitAudioContext = P; }
  const key = code => { for (const t of ['keydown', 'keyup']) dispatchEvent(new KeyboardEvent(t, { code, key: code, bubbles: true })); };
  const shown = id => { const e = document.getElementById(id); return !!e && getComputedStyle(e).display !== 'none'; };
  const playing = () => document.body.classList.contains('playing') && !shown('start');
  window.__appBack = () => { if (!playing() && !shown('dmenu')) return 'exit'; key('Escape'); return 'ok'; };
  window.__appPause = () => {
    ctxs.forEach(c => { try { c.suspend(); } catch (e) { } });
    if (playing() && !shown('gmenu') && !shown('dmenu') && !shown('map') && !shown('rev')) key('Escape');   // Menue auf = Spiel pausiert
  };
  window.__appResume = () => { ctxs.forEach(c => { try { c.resume(); } catch (e) { } }); if (window.__smCheckUpdate) window.__smCheckUpdate(); };
})();
