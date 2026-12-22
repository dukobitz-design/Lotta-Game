/* Offline-Speicher: alle Dateien werden beim ersten Öffnen gespeichert. */
const CACHE = 'lotta-v13';
const FILES = ['./', 'index.html', 'style.css', 'manifest.webmanifest', 'fonts/fredoka.woff2',
  'js/common.js', 'js/paint.js', 'js/build.js', 'js/numbers.js', 'js/letters.js', 'js/race.js', 'js/xmas.js', 'js/dino.js', 'js/friseur.js', 'js/scenery.js', 'js/garage.js', 'js/flug.js', 'js/auto.js', 'js/vehicles2.js', 'js/boot.js', 'js/heli.js', 'js/dinozoo.js', 'js/kite.js', 'js/unicorn.js', 'js/voicepick.js', 'js/app.js',
  'img/bush.webp', 'img/castle.webp', 'img/cloud.webp', 'img/dinobody.webp', 'img/dinofull.webp', 'img/dinohead.webp', 'img/garage.webp', 'img/hafen.webp', 'img/hangar.webp', 'img/home.webp', 'img/keeper.webp', 'img/kiter.webp', 'img/maus1.webp', 'img/maus2.webp', 'img/maus3.webp', 'img/nacht.webp', 'img/palm.webp', 'img/salon.webp', 'img/strand.webp', 'img/sun.webp', 'img/tree.webp', 'img/tree2.webp', 'img/unicorn.webp', 'img/wiese.webp', 'img/wolken.webp', 'img/xtree.webp', 'img/zimmer.webp',
  'icons/icon-180.png', 'icons/icon-192.png', 'icons/icon-512.png'];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  // Erst Internet (damit Updates sofort da sind), ohne Internet aus dem Speicher.
  e.respondWith(
    fetch(e.request).then(res => {
      if (res && res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); }
      return res;
    }).catch(() => caches.match(e.request, { ignoreSearch: true }).then(hit => hit || caches.match('index.html')))
  );
});
