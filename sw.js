/* Offline-Speicher: alle Dateien werden beim ersten Öffnen gespeichert. */
const CACHE = 'lotta-v14';
const FILES = ['./', 'index.html', 'style.css', 'manifest.webmanifest', 'fonts/fredoka.woff2',
  'js/common.js', 'js/paint.js', 'js/build.js', 'js/numbers.js', 'js/letters.js', 'js/race.js', 'js/xmas.js', 'js/dino.js', 'js/friseur.js', 'js/scenery.js', 'js/garage.js', 'js/flug.js', 'js/auto.js', 'js/vehicles2.js', 'js/boot.js', 'js/heli.js', 'js/dinozoo.js', 'js/kite.js', 'js/unicorn.js', 'js/voicepick.js', 'js/app.js',
  'img/apple.webp', 'img/balloon.webp', 'img/bamboo.webp', 'img/banana.webp', 'img/basket.webp', 'img/bear.webp', 'img/blossom.webp', 'img/boat-duck.webp', 'img/boat-motor.webp', 'img/boat-pirate.webp', 'img/boat-sail.webp', 'img/bone.webp', 'img/bow.webp', 'img/broccoli.webp', 'img/bush.webp', 'img/cactus.webp', 'img/cake.webp', 'img/candy.webp', 'img/car-cabrio.webp', 'img/car-jeep.webp', 'img/car-monster.webp', 'img/car-race.webp', 'img/carrot.webp', 'img/castle.webp', 'img/cat.webp', 'img/cheese.webp', 'img/chick.webp', 'img/church.webp', 'img/cloud.webp', 'img/coconut.webp', 'img/cow.webp', 'img/crab.webp', 'img/crown.webp', 'img/dino-eat.webp', 'img/dino-sleep.webp', 'img/dino-teeth.webp', 'img/dino.webp', 'img/dog.webp', 'img/dolphin.webp', 'img/duck.webp', 'img/elephant.webp', 'img/fairy.webp', 'img/fence.webp', 'img/fir.webp', 'img/fish-blue.webp', 'img/fish-orange.webp', 'img/flower.webp', 'img/football.webp', 'img/frog.webp', 'img/garage.webp', 'img/gem.webp', 'img/gift.webp', 'img/giraffe.webp', 'img/girl.webp', 'img/goal.webp', 'img/goat.webp', 'img/hafen.webp', 'img/hangar.webp', 'img/hay.webp', 'img/head-bear.webp', 'img/head-girl.webp', 'img/head-rabbit.webp', 'img/heart.webp', 'img/heli-big.webp', 'img/heli-dragonfly.webp', 'img/heli-rescue.webp', 'img/heli-small.webp', 'img/hen.webp', 'img/home.webp', 'img/honey.webp', 'img/house.webp', 'img/icecream.webp', 'img/jellyfish.webp', 'img/keeper.webp', 'img/kite.webp', 'img/kiter.webp', 'img/leaves.webp', 'img/lion.webp', 'img/lollipop.webp', 'img/maus1.webp', 'img/maus2.webp', 'img/maus3.webp', 'img/meat.webp', 'img/milk.webp', 'img/monkey.webp', 'img/mountain.webp', 'img/nacht.webp', 'img/palm.webp', 'img/panda.webp', 'img/peanuts.webp', 'img/penguin.webp', 'img/pig.webp', 'img/plane-double.webp', 'img/plane-jet.webp', 'img/plane-prop.webp', 'img/plane-rocket.webp', 'img/rabbit.webp', 'img/rainbow.webp', 'img/sailboat.webp', 'img/salon-girl.webp', 'img/salon.webp', 'img/sandcastle.webp', 'img/santa-sleigh.webp', 'img/santa.webp', 'img/sealion.webp', 'img/shark.webp', 'img/shell.webp', 'img/squirrel.webp', 'img/star.webp', 'img/strand.webp', 'img/strawberry.webp', 'img/sun.webp', 'img/swan.webp', 'img/teddy.webp', 'img/tile-bricks.webp', 'img/tile-crayons.webp', 'img/tile-letters.webp', 'img/tile-numbers.webp', 'img/tile-palette.webp', 'img/tile-salon.webp', 'img/tree.webp', 'img/turtle.webp', 'img/umbrella.webp', 'img/unicorn.webp', 'img/whale.webp', 'img/wiese.webp', 'img/wolken.webp', 'img/xtree.webp', 'img/zebra.webp', 'img/zimmer.webp',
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
