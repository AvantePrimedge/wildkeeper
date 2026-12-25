// Offline cache. Bump VERSION when files change; add new files to FILES.
// Only caches that start with this app's own prefix are ever deleted.
const PREFIX = 'wk-';
const VERSION = PREFIX + 'v1.0.0';
const VOICE = PREFIX + 'voice';   // clips are named after their text, so they never change
const ART = PREFIX + 'art-1';     // change the number when an existing picture is redrawn
const FILES = ['./', 'index.html', 'styles.css', 'manifest.webmanifest', 'packs/index.json', 'packs/beach-1.json', 'voice/manifest.json',
  'js/app.js', 'js/store.js', 'js/levels.js', 'js/clock.js', 'js/lock.js', 'js/backup.js', 'js/voice.js', 'js/ui.js', 'js/fx.js', 'js/pack.js',
  'js/home.js', 'js/patrol.js', 'js/shore.js', 'js/hatch.js', 'js/match.js', 'js/sketch.js', 'js/story.js', 'js/quest.js', 'js/picture.js', 'js/storm.js', 'js/logbook.js', 'js/parent.js',
  'fonts/barlow-400.woff2', 'fonts/barlow-600.woff2', 'fonts/barlowc-800.woff2', 'fonts/kalam-700.woff2',
  'icons/icon-180.png', 'icons/icon-192.png', 'icons/icon-512.png'];
const PICS = ['shore', 'cove', 'case-turtle', 'case-penguin', 'case-bluebottle', 'case-crab', 'case-octopus', 'case-whale', 'case-eagle'].map(n => `art/${n}.jpg`);
self.addEventListener('install', e => { e.waitUntil(Promise.all([
  caches.open(VERSION).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))),
  caches.open(ART).then(c => c.addAll(PICS).catch(() => {}))
]).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith(PREFIX) && k !== VERSION && k !== VOICE && k !== ART).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  const keep = /\/voice\/[^/]+\.mp3$/.test(e.request.url) ? VOICE : /\/art\/[^/]+\.jpg$/.test(e.request.url) ? ART : null;
  if (keep) { e.respondWith(caches.open(keep).then(c => c.match(e.request).then(hit => hit || fetch(e.request).then(r => { if (r.ok) c.put(e.request, r.clone()); return r; })))); return; }
  // Network first so updates land; the cache when offline.
  e.respondWith(fetch(e.request.url, { cache: 'no-cache' }).then(r => { if (r.ok) { const copy = r.clone(); caches.open(VERSION).then(c => c.put(e.request, copy)); } return r; })
    .catch(() => caches.match(e.request, { ignoreSearch: true }).then(r => r || caches.match('index.html'))));
});
