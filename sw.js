// Blaulicht-Taxi: Offline-Speicher. Immer zuerst aus dem Netz (Updates kommen sofort an),
// ohne Netz aus dem Speicher: Spiel und alle schon besuchten Kartenteile laufen dann auch offline.
// "Für offline speichern" im Menü legt die ganze Stadt in denselben Speicher (Abrufe mit Kopfzeile x-sm-off gehen hier vorbei).
// Netzabrufe mit cache: 'no-cache': GitHub Pages erlaubt sonst 10 Minuten alte Kopien im Browser-Zwischenspeicher.
const C = 'sm-v1';
const CORE = ['./', 'index.html', 'game.js', 'mp.js', 'startbild.js', 'musik.js', 'debug.js', 'wachraum.js', 'schiess.js', 'fahrzeuge.js', 'motor.js', 'regler.js', 'ansage.js', 'schwerverkehr.js', 'uniformen.js', 'taser.js', 'erfolge.js', 'xp.js', 'tutorial.js', 'tipp.js', 'museum.js', 'cockpit.js', 'luecken.js', 'bruecken.js', 'autobahn.js', 'theater.js', 'gerichte.js', 'feuerwache.js', 'neubauten.js', 'opel.js', 'strassenraum.js', 'leistung.js', 'gelaender.js', 'parkdeck.js', 'rasen.js', 'kronen.js', 'fassaden.js', 'haltestellen.js', 'lokale.js', 'tankstellen.js', 'szenen.js', 'kollegen.js', 'fahndung.js', 'ereignisse.js', 'ideen.js', 'figur.js', 'menschen.js', 'lernpc.js', 'lernkarte.js', 'npcautos.js', 'friesenring.js', 'schilder.js', 'picasso.js', 'einsaetze.js', 'app-bridge.js', 'lib/three.module.js', 'fonts/fonts.css', 'manifest.webmanifest', 'icons/icon-192.png', 'icons/icon-512.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(C).then(c => c.addAll(CORE.map(u => new Request(u, { cache: 'no-cache' })))).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== C).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const r = e.request; if (r.method !== 'GET' || new URL(r.url).origin !== location.origin || r.headers.get('x-sm-off')) return;
  const ver = new URL(r.url).searchParams.has('v');   // Programmdatei mit Stand in der Adresse
  const net = (r.mode === 'navigate' ? fetch(r.url, { cache: 'no-cache', credentials: 'same-origin' }) : fetch(r, { cache: 'no-cache' })).then(res => {
    if (res.ok && res.type === 'basic') { const cp = res.clone(); caches.open(C).then(c => c.put(r, cp).then(() => ver && raeumen(c, r.url))).catch(() => { }); }
    return res;
  });
  // schlechtes Netz: nach 8 s lieber die gespeicherte Fassung nehmen, falls es eine gibt
  e.respondWith(Promise.race([net, new Promise((_, no) => setTimeout(() => no(new Error('langsam')), 8000))])
    .catch(() => caches.match(r, ver ? {} : { ignoreSearch: true }).then(m => m || net.catch(() => !ver ? Response.error() :
      // nur ganz ohne Netz eine andere Fassung nehmen (zuerst die aus "Für offline speichern"), nie bloß weil das Netz langsam ist: sonst passen die Dateien nicht zusammen
      caches.match(r.url.split('?')[0]).then(o => o || caches.match(r, { ignoreSearch: true })).then(o => o || Response.error())))));
});
async function raeumen(c, url) {   // von jeder Programmdatei nur die zwei neuesten Stände behalten
  const p = url.split('?')[0], l = (await c.keys()).filter(k => k.url.startsWith(p + '?v=')); for (const k of l.slice(0, -2)) await c.delete(k);
}
