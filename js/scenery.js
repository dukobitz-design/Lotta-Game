'use strict';
/* ================= Gemalte Bilder (img/): Hintergründe, Figuren und plastische Farben für alle gezeichneten Teile ================= */
const PIC = n => `<img src="img/${n}.webp" alt="" draggable="false">`;
const BACKDROP = Object.fromEntries(['hangar', 'garage', 'hafen', 'strand', 'wiese', 'wolken'].map(n => [n, PIC(n)]));
BACKDROP.auto = BACKDROP.garage;

// Ausschnitt eines Bildes (5:4) und einzelne Figur innerhalb einer SVG-Zeichnung
const crop = (n, x, y, w) => `<svg x="0" y="0" width="200" height="160" viewBox="${x} ${y} ${w} ${w * .8}"><image href="img/${n}.webp" width="1200" height="900"/></svg>`;
const fig = (n, x, y, w, h) => `<image href="img/${n}.webp" x="${x}" y="${y}" width="${w}" height="${h}"/>`;

/* Bilder für die Zeichenflächen */
const _spr = {};
function spr(n) { if (!_spr[n]) { _spr[n] = new Image(); _spr[n].src = `img/${n}.webp`; } return _spr[n]; }
// x = Mitte, y = Unterkante, w = Breite
function drawSpr(ctx, n, x, y, w, a = 1) { const i = spr(n); if (!i.complete || !i.naturalWidth) return; const h = w * i.naturalHeight / i.naturalWidth; ctx.globalAlpha = a; ctx.drawImage(i, x - w / 2, y - h, w, h); ctx.globalAlpha = 1; }
// Ganzes Bild so legen, dass die Bildzeile „row“ (0 bis 900) auf der Höhe y liegt und die Fläche gefüllt ist
function drawScene(ctx, n, W, H, row, y) { const i = spr(n); if (!i.complete || !i.naturalWidth) return; const k = Math.max(W / 1200, y / row, row < 900 ? (H - y) / (900 - row) : 0); ctx.drawImage(i, W / 2 - 600 * k, y - row * k, 1200 * k, 900 * k); }
['cloud', 'tree', 'palm', 'bush', 'castle', 'sun', 'unicorn', 'kiter', 'wiese', 'wolken'].forEach(spr);


/* Gemalte Bilder statt Emojis. „flip“ = Figur soll nach rechts schauen */
const PICS = { '🐒': 'monkey', '🐘': 'elephant', '🦁': 'lion', '🦒': 'giraffe', '🐧': 'penguin', '🦓': 'zebra', '🐻': 'bear', '🐼': 'panda', '🐰': 'rabbit', '🦆': 'duck', '🐸': 'frog', '🐢': 'turtle', '🐶': 'dog', '🐱': 'cat', '🐷': 'pig', '🐣': 'chick', '🐔': 'hen', '🐄': 'cow', '🐐': 'goat', '🐿': 'squirrel', '🦀': 'crab', '🪼': 'jellyfish', '🐬': 'dolphin', '🐋': 'whale', '🦭': 'sealion', '🦢': 'swan', '🐟': 'fish-blue', '🐠': 'fish-orange', '🦈': 'shark', '🍎': 'apple', '🍌': 'banana', '🥕': 'carrot', '🍓': 'strawberry', '🥜': 'peanuts', '🍖': 'meat', '🌿': 'leaves', '🌾': 'hay', '🍯': 'honey', '🎋': 'bamboo', '🥥': 'coconut', '🍦': 'icecream', '🍭': 'lollipop', '🍬': 'candy', '🏠': 'house', '🏡': 'house', '🎁': 'gift', '🥅': 'goal', '⚽': 'football', '🧺': 'basket', '🦴': 'bone', '🧸': 'teddy', '👧': 'girl', '🏖': 'umbrella', '⛱': 'umbrella', '🐚': 'shell', '🏔': 'mountain', '🌲': 'fir', '🌼': 'flower', '🌷': 'flower', '🌸': 'blossom', '🏰': 'castle', '🏯': 'sandcastle', '🌈': 'rainbow', '👑': 'crown', '🧚': 'fairy', '⭐': 'star', '🌟': 'star', '💖': 'heart', '🎈': 'balloon', '💎': 'gem', '🎀': 'bow', '🌵': 'cactus', '⛪': 'church', '⛵': 'sailboat', '🌴': 'palm', '🎄': 'xtree', '🦄': 'unicorn', '🎅': 'santa' };
const LOOKS_RIGHT = new Set(['dolphin', 'whale', 'sealion', 'swan', 'fish-blue', 'fish-orange']);
const picName = e => PICS[String(e).replace(/\uFE0F/g, '')];
const picHTML = e => picName(e) ? `<img class="emo" src="img/${picName(e)}.webp" alt="${e}" draggable="false">` : e;
function drawPic(ctx, e, x, y, size, flip) {
  const n = picName(e), i = n && spr(n);
  ctx.save(); ctx.translate(x, y);
  if (n) {
    if (i.complete && i.naturalWidth) {
      const k = size * 1.18 / Math.max(i.naturalWidth, i.naturalHeight), w = i.naturalWidth * k, h = i.naturalHeight * k;
      if (LOOKS_RIGHT.has(n) && !flip) ctx.scale(-1, 1);
      ctx.imageSmoothingQuality = 'high'; ctx.drawImage(i, -w / 2, -h / 2, w, h);
    }
  } else {
    if (flip) ctx.scale(-1, 1);
    ctx.font = `${size}px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(e, 0, 0);
  }
  ctx.restore();
}
// Alle Bilder in Ruhe vorladen, damit im Spiel nichts fehlt
addEventListener('load', () => setTimeout(() => new Set(Object.values(PICS)).forEach(spr), 1200));

/* Flache Farben bekommen Licht und Schatten, dunkle Umrisse werden weich eingefärbt */
const Gloss = (() => {
  const INK = '#4a3560', made = new Set();
  const full = h => h.length === 4 ? '#' + [...h.slice(1)].map(c => c + c).join('') : h.toLowerCase();
  const mixc = (h, t, f) => { const a = parseInt(h.slice(1), 16), b = parseInt(t.slice(1), 16), m = s => Math.round(((a >> s) & 255) * (1 - f) + ((b >> s) & 255) * f); return '#' + ((1 << 24) + (m(16) << 16) + (m(8) << 8) + m(0)).toString(16).slice(1); };
  const deep = (h, f) => { const n = parseInt(h.slice(1), 16), r = n >> 16, g = (n >> 8) & 255, b = n & 255, l = (r + g + b) / 3, k = v => Math.max(0, Math.min(255, Math.round((l + (v - l) * 1.12) * f))); return '#' + ((1 << 24) + (k(r) << 16) + (k(g) << 8) + k(b)).toString(16).slice(1); };
  const dark = h => { const n = parseInt(h.slice(1), 16); return (n >> 16) + ((n >> 8) & 255) + (n & 255) < 260; };
  const white = h => { const n = parseInt(h.slice(1), 16); return Math.min(n >> 16, (n >> 8) & 255, n & 255) > 236; };
  const id = h => 'gl' + h.slice(1);
  const def = h => { const w = white(h); return `<radialGradient id="${id(h)}" cx=".34" cy=".2" r=".95"><stop offset="0" stop-color="${mixc(h, '#ffffff', w ? .6 : dark(h) ? .28 : .5)}"/><stop offset=".45" stop-color="${h}"/><stop offset="1" stop-color="${w ? '#d3c9ec' : deep(h, .74)}"/></radialGradient>`; };
  const ink = h => white(h) ? '#8d7cb8' : dark(h) ? INK : deep(h, .5);
  const box = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); box.setAttribute('style', 'position:absolute;width:0;height:0;pointer-events:none'); box.innerHTML = '<defs></defs>'; document.body.prepend(box);
  const need = h => { if (!made.has(h)) { made.add(h); box.firstChild.insertAdjacentHTML('beforeend', def(h)); } return `url(#${id(h)})`; };
  const ok = v => v && /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(v);
  function el(e) {
    const v = e.getAttribute('fill'); if (!ok(v)) return; const h = full(v);
    e.setAttribute('fill', need(h)); if ((e.getAttribute('stroke') || '').toLowerCase() === INK) e.setAttribute('stroke', ink(h));
  }
  const SKIP = '.ico, .btn svg:not(.keep), [data-flat], #s-malen, #s-ausmalen, .r-die';
  const walk = n => { if (n.nodeType !== 1) return; if (n.closest(SKIP)) return; if (n.namespaceURI.endsWith('svg')) el(n); n.querySelectorAll('svg [fill], svg[fill]').forEach(e => { if (!e.closest(SKIP)) el(e); }); if (n.namespaceURI.endsWith('svg')) n.querySelectorAll('[fill]').forEach(e => { if (!e.closest(SKIP)) el(e); }); };
  walk(document.body);
  new MutationObserver(l => l.forEach(m => m.type === 'attributes' ? walk1(m.target) : m.addedNodes.forEach(walk))).observe(document.body, { subtree: true, childList: true, attributes: true, attributeFilter: ['fill'] });
  function walk1(e) { if (e.namespaceURI.endsWith('svg') && !e.closest(SKIP)) el(e); }
  // für Bilder, die als Text gebaut werden (Zeichenfläche)
  function str(s) {
    const used = new Set();
    s = s.replace(/<(path|rect|circle|ellipse|g)\b[^>]*>/g, t => { const m = t.match(/\sfill="(#[0-9a-fA-F]{3,6})"/); if (!m || !ok(m[1])) return t; const h = full(m[1]); used.add(h); return t.replace(m[0], ` fill="url(#${id(h)})"`).replace(/stroke="#4a3560"/i, `stroke="${ink(h)}"`); });
    return '<defs>' + [...used].map(def).join('') + '</defs>' + s;
  }
  return { str };
})();

/* Startseite */
$('#home-bg').innerHTML = PIC('home') + `<svg viewBox="0 0 1200 900" preserveAspectRatio="xMidYMax slice"><g class="bg-fly"><g transform="translate(0 700)"><path d="M0 0C-20-26-44-20-38-2-34 12-12 10 0 0zM0 0C20-26 44-20 38-2 34 12 12 10 0 0z" fill="#ff8fc3" stroke="#d65a9a" stroke-width="2"/><path d="M0-12v24" stroke="#4a3560" stroke-width="5" stroke-linecap="round"/></g></g></svg>`;
