// Blaulicht-Taxi, Raum-Server für den Mehrspielermodus (Cloudflare Worker + Durable Object, kostenloser Tarif).
// Ein Durable Object je Raumcode. Es hält nur Namen, Farben, Punkte und die letzte Position im Arbeitsspeicher und speichert nichts dauerhaft.
// Nachrichten sind JSON {t: ...}; nur Positionen laufen als kurzer Text "p<x>,<z>,<y>,<h>,<v>,<flags>,<uhr>" (häufig, daher klein).
import { DurableObject } from 'cloudflare:workers';

const MAX = 8;
const FARBEN = 8;
const PLATZ_PUNKTE = [100, 80, 65, 50, 40, 30, 20, 10];
const ABZUG_KARTE = 10, ABZUG_UNFALL = 5;
const COUNTDOWN = 6000;        // vom Funkspruch bis zum Losfahren
const UNSICHTBAR = 20000;      // so lange nach dem Losfahren sieht man die anderen nicht
const NACH_ERSTEM = 180000;    // Rest der Zeit, sobald der Erste da ist
const RUNDE_MAX = 20 * 60000;  // falls niemand ankommt
const PAUSE = 12000;           // Ergebnis zeigen, dann nächster Einsatz
const WIEDERKOMMEN = 25000;    // so lange bleibt ein Platz nach einem Verbindungsabbruch frei
const STILLE = 20000;          // Funkloch: Das Spiel meldet sich alle 4 s; wer so lange schweigt, gilt als getrennt (Cloudflare merkt es sonst erst spät)
const LEERLAUF = 30 * 60000;   // Raum ohne jede Bewegung wird geschlossen
const MODI = ['rennen'];   // Spielmodi, die der Gastgeber in der Lobby wählt; bisher nur das klassische Rennen
const CODE = /^[A-Z]{4}$/;

const sauber = s => String(s ?? '').replace(/[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u2028-\u202e\u2066-\u2069<>&"]/g, '').trim().slice(0, 16);
const zahl = (v, g) => typeof v === 'number' && Number.isFinite(v) && Math.abs(v) <= g;

export class Raum extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    this.spieler = new Map();   // id -> { id, sid, name, farbe, punkte, ver, ws, pos, ... }
    this.modus = MODI[0];
    this.phase = 'leer';        // leer | lobby | waehlen | fahrt | pause
    this.runde = null; this.nr = 0; this.host = 0; this.von = null;
    this.timer = null; this.waehler = 0; this.seed = 0; this.aktiv = 0;
  }

  async fetch(req) {
    const [client, server] = Object.values(new WebSocketPair());
    server.accept();
    const c = { ws: server, id: 0, n: 0, t: Date.now() };
    const frist = setTimeout(() => { if (!c.id) this.zu(server, 4000, 'Keine Anmeldung'); }, 10000);
    server.addEventListener('message', e => {
      try { { const p = this.spieler.get(c.id); if (p && p.ws === server) p.gehoert = Date.now(); } this.nachricht(c, e.data); } catch (err) { console.error('Nachricht', err && err.stack || err); }
      if (c.id) clearTimeout(frist);
    });
    const weg = () => { clearTimeout(frist); this.getrennt(c); this.zu(server, 1000, ''); };
    server.addEventListener('close', weg); server.addEventListener('error', weg);
    return new Response(null, { status: 101, webSocket: client });
  }

  zu(ws, code, grund) { try { ws.close(code, grund); } catch { } }
  an(ws, o) { try { ws.send(typeof o === 'string' ? o : JSON.stringify(o)); } catch { } }
  alle(o, ausser) { const s = typeof o === 'string' ? o : JSON.stringify(o); for (const p of this.spieler.values()) if (p.ws && p.id !== ausser) this.an(p.ws, s); }
  da() { return [...this.spieler.values()].filter(p => p.ws); }
  fahrer() { return [...this.spieler.values()].filter(p => p.dabei && p.ws); }   // nimmt am laufenden Einsatz teil und ist verbunden

  nachricht(c, d) {
    const jetzt = Date.now();
    // Bremse: im Schnitt höchstens 30 Nachrichten je Sekunde und Verbindung
    c.n = Math.max(0, c.n - (jetzt - c.t) * 0.03) + 1; c.t = jetzt; if (c.n > 90) return this.zu(c.ws, 4008, 'Zu viele Nachrichten');
    if (typeof d !== 'string' || d.length > 16000) return;
    if (d[0] === 'p') return this.position(c, d, jetzt);
    if (d.length > 1200 && !d.startsWith('{"t":"bild"')) return;
    let m; try { m = JSON.parse(d); } catch { return; }
    if (!m || typeof m !== 'object') return;
    if (m.t === 'zeit') return this.an(c.ws, { t: 'zeit', c: m.c, s: jetzt });
    if (m.t === 'hallo') return this.hallo(c, m);
    const p = this.spieler.get(c.id); if (!p || p.ws !== c.ws) return;
    this.aktiv = jetzt;
    const r = this.runde;
    switch (m.t) {
      case 'farbe': {
        const f = m.f | 0; if (f < 0 || f >= FARBEN || [...this.spieler.values()].some(q => q !== p && q.farbe === f)) return this.an(p.ws, { t: 'meldung', text: 'Diese Farbe ist schon vergeben' });
        p.farbe = f; return this.stand();
      }
      case 'modus': if (p.id === this.host && this.phase === 'lobby' && MODI.includes(m.m)) { this.modus = m.m; this.stand(); } return;
      case 'bild': {   // freiwilliges Profilbild (64 x 64, auf dem Gerät verkleinert): nur an die Mitspieler im Raum, wird nicht gespeichert
        if (jetzt - (p.bildT || 0) < 1500) return; p.bildT = jetzt;
        p.bild = typeof m.b === 'string' && /^data:image\/(jpeg|webp|png);base64,[A-Za-z0-9+/]+=*$/.test(m.b) ? m.b : '';
        return this.alle({ t: 'bild', id: p.id, b: p.bild });
      }
      case 'start': if (p.id === this.host && this.phase === 'lobby') this.waehlen(); return;
      case 'einsatz': if (this.phase === 'waehlen' && p.id === this.waehler && m.nr === this.nr) this.einsatz(m.ziel); return;
      case 'da': if (this.phase === 'fahrt' && p.dabei && !p.fertig && jetzt >= r.start) this.angekommen(p, jetzt); return;
      case 'aufgeben': if (this.phase === 'fahrt' && p.dabei && !p.fertig) { p.fertig = { auf: true }; this.pruefen(); this.stand(); } return;
      case 'karte': return this.karte(p);
      case 'unfall':
        if (this.phase !== 'fahrt' || !p.dabei || p.fertig || jetzt < r.start || jetzt - (p.unfallT || 0) < 2500) return;
        p.unfallT = jetzt; p.unfaelle++; p.abzug += ABZUG_UNFALL; p.punkte -= ABZUG_UNFALL; this.an(p.ws, { t: 'abzug', p: ABZUG_UNFALL, grund: 'unfall' }); return this.stand();
      case 'tschuess': this.entfernen(p.id); return this.zu(c.ws, 1000, 'Tschüss');
    }
  }

  hallo(c, m) {
    if (c.id) return;
    const sid = String(m.sid || '').slice(0, 40); if (sid.length < 8) return this.zu(c.ws, 4000, 'Ungültige Anmeldung');
    const alt = [...this.spieler.values()].find(p => p.sid === sid);
    if (!alt) {
      if (m.neu && this.phase !== 'leer') return this.zu(c.ws, 4001, 'Code schon vergeben');
      if (!m.neu && this.phase === 'leer') return this.zu(c.ws, 4004, 'Raum nicht gefunden');
      if (this.spieler.size >= MAX) return this.zu(c.ws, 4009, 'Raum voll');
    }
    let p = alt;
    if (p) { clearTimeout(p.wegT); const w = p.ws; p.ws = c.ws; if (w && w !== c.ws) this.zu(w, 4010, 'Auf einem anderen Gerät geöffnet'); }
    else {
      if (this.phase === 'leer') { this.phase = 'lobby'; this.seed = crypto.getRandomValues(new Uint32Array(1))[0]; }
      let id = 1; while (this.spieler.has(id)) id++;
      const belegt = new Set([...this.spieler.values()].map(q => q.farbe)); let f = Number.isInteger(m.farbe) && m.farbe >= 0 && m.farbe < FARBEN && !belegt.has(m.farbe) ? m.farbe : 0; while (belegt.has(f)) f = (f + 1) % FARBEN;
      p = { id, sid, farbe: f, punkte: 0, abzug: 0, unfaelle: 0, dabei: false, fertig: null, karte: false, ws: c.ws, pos: null };
      this.spieler.set(id, p);
    }
    p.name = this.name(sauber(m.name) || `Streife ${p.id}`, p.id); p.ver = String(m.ver || '').slice(0, 20);
    c.id = p.id; p.gehoert = this.aktiv = Date.now(); if (!this.host || !this.spieler.get(this.host)?.ws) this.host = p.id;
    this.wache();
    this.an(c.ws, { t: 'willkommen', id: p.id, seed: this.seed, s: Date.now() });
    for (const q of this.spieler.values()) if (q.bild) this.an(c.ws, { t: 'bild', id: q.id, b: q.bild });
    this.stand();
    if (this.phase === 'waehlen' && !this.spieler.get(this.waehler)?.ws) this.waehlen(true);
  }
  name(n, id) { const da = new Set([...this.spieler.values()].filter(q => q.id !== id).map(q => (q.name || '').toLowerCase())); let k = n, i = 2; while (da.has(k.toLowerCase())) k = `${n.slice(0, 13)} ${i++}`; return k; }

  getrennt(c) {
    const p = this.spieler.get(c.id); if (!p || p.ws !== c.ws) return;
    p.ws = null; p.pos = null; clearTimeout(p.wegT); p.wegT = setTimeout(() => this.entfernen(p.id), WIEDERKOMMEN);
    if (this.host === p.id) this.host = this.da()[0]?.id || p.id;
    if (this.phase === 'waehlen' && this.waehler === p.id && this.da().length) this.waehlen(true);
    this.pruefen(); this.stand();
  }
  entfernen(id) {
    const p = this.spieler.get(id); if (!p) return; clearTimeout(p.wegT); p.ws = null; this.spieler.delete(id);
    if (!this.spieler.size) return this.leeren();
    if (this.host === id) this.host = (this.da()[0] || [...this.spieler.values()][0]).id;
    if (this.phase === 'waehlen' && this.waehler === id && this.da().length) this.waehlen(true);
    this.pruefen(); this.stand();
  }
  leeren() { clearTimeout(this.timer); clearInterval(this.wacheT); this.wacheT = null; for (const p of this.spieler.values()) { clearTimeout(p.wegT); if (p.ws) this.zu(p.ws, 4002, 'Raum geschlossen'); } this.spieler.clear(); this.phase = 'leer'; this.modus = MODI[0]; this.runde = null; this.nr = 0; this.host = 0; this.von = null; }
  wache() { if (!this.wacheT) this.wacheT = setInterval(() => {
    const jetzt = Date.now(); if (jetzt - this.aktiv > LEERLAUF) return this.leeren();
    for (const p of this.da()) if (jetzt - p.gehoert > STILLE) { const ws = p.ws; this.getrennt({ id: p.id, ws }); this.zu(ws, 4011, 'Keine Antwort'); }
  }, 5000); }

  // ---- Einsatz: Der Leiter (oder wer noch da ist) sucht die Adresse aus, weil nur das Spiel die Stadt kennt; für alle gilt dieselbe
  waehlen(nochmal) {
    clearTimeout(this.timer); if (!nochmal) this.nr++;
    this.phase = 'waehlen'; const L = this.da(); if (!L.length) return;
    const i = L.findIndex(p => p.id === (nochmal ? this.waehler : this.host)); const w = nochmal ? L[(i + 1) % L.length] : L[Math.max(0, i)];
    this.waehler = w.id; this.stand(); this.an(w.ws, { t: 'waehle', nr: this.nr, von: this.von });
    this.timer = setTimeout(() => this.waehlen(true), 8000);
  }
  einsatz(z) {
    if (!z || typeof z !== 'object' || typeof z.str !== 'string' || !zahl(z.x, 1e5) || !zahl(z.z, 1e5)) return;
    const ziel = { str: z.str.slice(0, 80), nr: String(z.nr ?? '').slice(0, 12), x: z.x, z: z.z, ruf: (z.ruf | 0) & 255 };
    clearTimeout(this.timer); const jetzt = Date.now(), start = jetzt + COUNTDOWN;
    this.runde = { nr: this.nr, ziel, von: this.von, start, sicht: start + UNSICHTBAR, ende: start + RUNDE_MAX, erster: 0, frei: false, fertig: 0 };
    for (const p of this.spieler.values()) Object.assign(p, { dabei: !!p.ws, fertig: null, karte: false, abzug: 0, unfaelle: 0, plus: 0 });
    this.phase = 'fahrt'; this.uhr(); this.stand();
  }
  uhr() { clearTimeout(this.timer); this.timer = setTimeout(() => this.beenden(), Math.max(0, this.runde.ende - Date.now())); }
  angekommen(p, jetzt) {
    const r = this.runde; if (!p.pos || Math.hypot(p.pos[0] - r.ziel.x, p.pos[1] - r.ziel.z) > 80) return;
    const platz = r.fertig++; p.fertig = { platz: platz + 1, ms: jetzt - r.start }; p.plus = PLATZ_PUNKTE[platz] || 10; p.punkte += p.plus;
    if (!r.erster) { r.erster = jetzt; r.ende = Math.min(r.ende, jetzt + NACH_ERSTEM); this.uhr(); }
    this.alle({ t: 'da', id: p.id, platz: platz + 1, ms: p.fertig.ms }); this.pruefen(); this.stand();
  }
  karte(p) {
    const r = this.runde; if (this.phase !== 'fahrt' || !p.dabei || p.fertig || p.karte) return;
    p.karte = true;
    if (r.erster && !r.frei) { this.abziehen(p); }          // Erster ist da: Karte offen, kostet den, der sie öffnet
    this.pruefen(); this.stand();
  }
  abziehen(p) { p.abzug += ABZUG_KARTE; p.punkte -= ABZUG_KARTE; if (p.ws) this.an(p.ws, { t: 'abzug', p: ABZUG_KARTE, grund: 'karte' }); }
  pruefen() {
    if (this.phase !== 'fahrt') return; const r = this.runde, F = this.fahrer();
    if (!r.erster && !r.frei) {   // niemand kennt den Weg: alle Fahrenden haben die Karte angefragt
      const offen = F.filter(p => !p.fertig);
      if (offen.length && offen.every(p => p.karte)) { r.frei = true; offen.forEach(p => this.abziehen(p)); this.alle({ t: 'kartefrei' }); }
    }
    if (F.length && F.every(p => p.fertig)) this.beenden();
  }
  beenden() {
    if (this.phase !== 'fahrt') return; clearTimeout(this.timer);
    this.phase = 'pause'; this.von = [this.runde.ziel.x, this.runde.ziel.z]; this.runde.weiter = Date.now() + PAUSE; this.stand();
    this.timer = setTimeout(() => this.waehlen(), PAUSE);
  }

  position(c, d, jetzt) {
    const p = this.spieler.get(c.id); if (!p || p.ws !== c.ws || d.length > 80) return;
    const v = d.slice(1).split(',').map(Number); if (v.length !== 7 || !v.every(Number.isFinite)) return;
    if (!p.pos || Math.abs(p.pos[0] - v[0]) + Math.abs(p.pos[1] - v[1]) > 0.5) this.aktiv = jetzt;
    p.pos = v;
    if (this.phase === 'fahrt' && jetzt < this.runde.sicht) return;   // Startphase: niemand erfährt, wohin die anderen fahren
    this.alle(`p${p.id},${v.join(',')}`, p.id);
  }

  stand() {
    const r = this.runde;
    this.alle({ t: 'raum', s: Date.now(), phase: this.phase, modus: this.modus, nr: this.nr, host: this.host, runde: r && this.phase !== 'waehlen' ? { nr: r.nr, ziel: r.ziel, von: r.von, start: r.start, sicht: r.sicht, ende: r.ende, erster: r.erster, frei: r.frei, weiter: r.weiter || 0 } : null,
      spieler: [...this.spieler.values()].map(p => ({ id: p.id, name: p.name, farbe: p.farbe, punkte: p.punkte, ver: p.ver, da: !!p.ws, dabei: p.dabei, fertig: p.fertig, karte: p.karte, abzug: p.abzug, unfaelle: p.unfaelle, plus: p.plus || 0 })) });
  }
}

export default {
  async fetch(req, env) {
    const pfad = new URL(req.url).pathname;
    if (pfad === '/') return Response.json({ ok: true, dienst: 'blaulicht-taxi mehrspieler' }, { headers: { 'Access-Control-Allow-Origin': '*' } });
    const m = pfad.match(/^\/raum\/([^/]+)$/); if (!m || !CODE.test(m[1])) return new Response('Nicht gefunden', { status: 404 });
    if (req.headers.get('Upgrade') !== 'websocket') return new Response('WebSocket erwartet', { status: 426 });
    const erlaubt = (env.HERKUNFT || 'https://brosion99.github.io').split(' ');   // nur die Spielseite, schützt das Gratis-Kontingent
    if (!erlaubt.includes(req.headers.get('Origin') || '')) return new Response('Nicht erlaubt', { status: 403 });
    return env.RAUM.get(env.RAUM.idFromName(m[1])).fetch(req);
  }
};
