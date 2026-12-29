// Debug-Modus (Nutzer 27.12.2026): dritte Spielart im Startbild hinter einem Passwort, zum Ausprobieren neuer Inhalte ohne lange Spielzeit.
// Alles Freispielbare ist offen, gespeichert wird nichts: Spielstand, Lernstand und abgeholte Kollegen bleiben, wie sie sind.
// Neues Freispielbares fragt DEBUG.an ab. Hier steht nur ein Hash; die Sperre hält Mitspieler ab, ein Schutz für Geheimes ist sie nicht.
const SALZ = '291172d8a9be358419c6b2094e181b4b', HASH = '0ea372ef4c585bb60a8b259b2455a1e42995e3380639f9f4c46f131136f74da3', RUNDEN = 600000, $ = id => document.getElementById(id);
export const DEBUG = {
  an: false, offen: false, zu: new Set(),   // zu: Wagen, Kleidung und Special Kollegen ('k0' bis 'k6'), die in erfolge.js zum Testen wieder gesperrt wurden
  async pruefe(wort) {
    const b = Uint8Array.from(SALZ.match(/../g), h => parseInt(h, 16)), k = await crypto.subtle.importKey('raw', new TextEncoder().encode(wort.trim()), 'PBKDF2', false, ['deriveBits']);
    const r = new Uint8Array(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: b, iterations: RUNDEN }, k, 256)); return Array.from(r, x => x.toString(16).padStart(2, '0')).join('') === HASH;
  },
  init(X) {   // X: { start, wechsel(an), wachraum }
    this.X = X; const f = $('dbwort'), m = $('dbmeld'), b = $('dbstart'); let laeuft = false;
    // einmal richtig eingegeben, bleibt das Gerät entsperrt (Nutzer 29.12.); gemerkt wird nur der ohnehin öffentliche Hash, ein neues Passwort sperrt also wieder
    const auf = () => { $('dbfeld').hidden = true; const k = document.querySelector('#start [data-zu=debug] small'); if (k) k.textContent = 'entsperrt'; };
    try { this.offen = localStorage.getItem('sm_debug') === HASH; } catch (e) { } if (this.offen) auf();
    const los = async () => {
      if (laeuft) return; if (this.offen) { this.beginnen(); return; } laeuft = true; b.disabled = true; m.textContent = 'Wird geprüft …';
      try { this.offen = await this.pruefe(f.value); m.textContent = this.offen ? '' : 'Das Passwort stimmt nicht.'; } catch (e) { m.textContent = 'Das Passwort lässt sich hier nicht prüfen. Bitte über https öffnen.'; }
      laeuft = false; b.disabled = false; f.value = ''; if (this.offen) { auf(); try { localStorage.setItem('sm_debug', HASH); } catch (e) { } if (!document.querySelector('[data-s=debug]').hidden) this.beginnen(); } else f.focus();
    };
    b.onclick = los; f.addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Enter') { e.preventDefault(); los(); } }); f.addEventListener('keyup', e => e.stopPropagation());
    $('dbraum').onclick = () => X.wachraum();
  },
  setzen(an) { if (this.an === an) return; this.an = an; this.zu.clear(); document.body.classList.toggle('debug', an); $('dbmenu').style.display = an ? '' : 'none'; $('gscode').closest('section').style.display = an ? 'none' : ''; this.X.wechsel(an); },
  beginnen() { this.setzen(true); this.X.start(); },
  ende() { this.setzen(false); }
};
