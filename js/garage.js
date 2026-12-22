'use strict';
/* ================= Fahrzeuge: Flugzeuge und Autos, Garage/Hangar zum Aussuchen und Anmalen ================= */

function shade(hex, f) {
  const n = parseInt(hex.slice(1), 16);
  let r = n >> 16, g = (n >> 8) & 255, b = n & 255;
  const m = v => Math.round(f < 0 ? v * (1 + f) : v + (255 - v) * f);
  r = m(r); g = m(g); b = m(b);
  return '#' + ((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1);
}
const VK = '#4a3560';
const VCOLORS = ['#ff5d8f', '#ff4d5e', '#ff9f1c', '#ffd23f', '#6cc551', '#2bb3a3', '#4cc9f0', '#3d8bfd', '#9b5de5', '#c77dff', '#ffffff', '#5c5470'];

/* Fahrzeuge sind gemalte Bilder in Pink. Hier werden sie umgefärbt, bekommen Fahrer, Aufkleber, Propeller und Rotor.
   Alle Maße sind Anteile von Bildbreite und Bildhöhe: head = [Mitte, Unterkante, Größe], clip = Fenster (dann sitzt der Fahrer dahinter), dec = Aufkleber, prop/rotor = [x, y, Länge] */
const VEH = {
  'plane-prop': { a: 1.821, head: [.585, .53, .3], dec: [.33, .47, .11], prop: [.985, .45, .16] },
  'plane-double': { a: 1.879, head: [.48, .5, .24], dec: [.29, .46, .1], prop: [.985, .44, .17] },
  'plane-jet': { a: 2.077, dec: [.095, .17, .085] },
  'plane-rocket': { a: 2.063, head: [.685, .5, .2], clip: [[.605, .22], [.66, .2], [.73, .22], [.79, .31], [.83, .43], [.82, .455], [.7, .43], [.62, .405], [.605, .3]], dec: [.35, .43, .09] },
  'car-race': { a: 2.588, head: [.465, .6, .26], dec: [.29, .38, .1] },
  'car-cabrio': { a: 2.226, head: [.45, .52, .27], dec: [.49, .62, .13] },
  'car-jeep': { a: 1.903, head: [.44, .45, .2], dec: [.45, .56, .11] },
  'car-monster': { a: 1.401, head: [.54, .29, .17], clip: [[.46, .125], [.575, .115], [.63, .215], [.6, .26], [.455, .26]], dec: [.52, .4, .1] },
  'boat-duck': { a: 1.891, head: [.56, .74, .27], dec: [.4, .83, .13] },
  'boat-motor': { a: 3.333, head: [.4, .51, .2], dec: [.42, .66, .11] },
  'boat-pirate': { a: 1.513, head: [.775, .84, .19], clip: [[.5, .3], [1, .3], [1, .7], [.86, .73], [.79, .72], [.74, .755], [.5, .77]], front: true, dec: [.415, .53, .11] },
  'boat-sail': { a: 1.263, head: [.27, .86, .22], clip: [[0, .3], [1, .3], [1, .78], [0, .775]], front: true, dec: [.5, .4, .14] },
  'heli-small': { a: 1.96, head: [.86, .7, .22], clip: [[.775, .23], [.86, .27], [.93, .38], [.975, .57], [.83, .64], [.79, .55]], dec: [.52, .56, .1], rotor: [[.66, .02, .4]] },
  'heli-dragonfly': { a: 2.1, head: [.885, .76, .2], clip: [[.805, .26], [.87, .28], [.95, .42], [.985, .6], [.96, .68], [.87, .7], [.845, .6]], dec: [.595, .7, .09], rotor: [[.71, .02, .38]] },
  'heli-rescue': { a: 2.092, head: [.865, .72, .18], clip: [[.79, .37], [.86, .36], [.955, .61], [.83, .645], [.8, .5]], dec: [.52, .76, .1], rotor: [[.65, .06, .4]] },
  'heli-big': { a: 2.107, head: [.888, .78, .15], clip: [[.855, .46], [.895, .46], [.945, .62], [.91, .66], [.91, .72], [.86, .7], [.845, .57]], dec: [.44, .76, .09], rotor: [[.13, .02, .25], [.835, .16, .25]] }
};
const HEADS = { lotta: 'head-girl', hase: 'head-rabbit', baer: 'head-bear' };
const DECIMG = { herz: 'heart', stern: 'star', blume: 'blossom' };
const BLITZ = 'M3-13-8 2h7l-3 11L9-3H2z';
const isIn = i => i.complete && i.naturalWidth;
[...Object.keys(VEH), ...Object.values(HEADS), ...Object.values(DECIMG), 'kite'].forEach(spr);

// Nur die zuletzt gebrauchten Bilder behalten, damit das iPad genug Speicher hat
const lru = (max, m = new Map()) => ({ get(k) { const v = m.get(k); if (v) { m.delete(k); m.set(k, v); } return v; }, set(k, v) { m.set(k, v); if (m.size > max) m.delete(m.keys().next().value); return v; } });

// Pink durch eine andere Farbe ersetzen, Licht und Schatten bleiben
const _tint = lru(10);
function tinted(n, hex) {
  const key = n + hex, old = _tint.get(key); if (old) return old;
  const im = spr(n); if (!isIn(im)) return null;
  const c = document.createElement('canvas'); c.width = im.naturalWidth; c.height = im.naturalHeight;
  const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(im, 0, 0);
  try {
    const d = x.getImageData(0, 0, c.width, c.height), p = d.data, v = parseInt(hex.slice(1), 16), C = [v >> 16, (v >> 8) & 255, v & 255];
    for (let i = 0; i < p.length; i += 4) {
      if (!p[i + 3]) continue; const r = p[i], g = p[i + 1], b = p[i + 2], df = r - g;
      if (df < 14 || b <= g) continue; const q = (b - g) / df; if (q < .12 || q > .85) continue;
      const m = Math.min(1, (df / r - .06) / .22); if (m <= 0) continue;
      const L = Math.min(1.04, r / 246), t = Math.max(0, Math.min(1, (g / r * 255 - 52) / 203));
      for (let k = 0; k < 3; k++) p[i + k] = p[i + k] * (1 - m) + Math.min(255, L * (C[k] + t * (255 - C[k]))) * m;
    }
    x.putImageData(d, 0, 0);
  } catch (e) {}
  return _tint.set(key, c);
}
// Lage im Feld 200 × 110: [links, oben, Breite, Höhe]
function vehBox(n) {
  const s = VEH[n], over = Math.max(0, s.head ? s.head[2] * s.a - s.head[1] : 0, s.prop ? s.prop[2] * s.a - s.prop[1] : 0), w = Math.min(s.prop ? 186 : 190, 102 / (1 + over) * s.a), h = w / s.a;
  return [(200 - w) / 2 - (s.prop ? 2 : 0), 107 - h, w, h];
}
function rotorBlade(x, cx, cy, len, up) {
  const g = up ? x.createLinearGradient(cx - 3, 0, cx + 3, 0) : x.createLinearGradient(0, cy - 2.4, 0, cy + 2.4);
  g.addColorStop(0, '#dfe5ee'); g.addColorStop(1, '#8a93a6'); x.fillStyle = g; x.beginPath();
  if (up) x.ellipse(cx, cy, 2.8, len, 0, 0, 7); else x.ellipse(cx, cy, len, 2.4, 0, 0, 7); x.fill();
}
const _veh = lru(26);
function vehImg(n, color, decal, o = {}) {
  const key = [n, color, decal, o.drv, o.spin ? 1 : 0, o.noRotor ? 1 : 0].join(), old = _veh.get(key); if (old) return old;
  const s = VEH[n], hd = spr(HEADS[o.drv || 'lotta']), di = DECIMG[decal] && spr(DECIMG[decal]);
  if (!isIn(spr(n)) || !isIn(hd) || (di && !isIn(di))) return { complete: false };
  const img = tinted(n, color), c = document.createElement('canvas'); c.width = 800; c.height = 440;
  const x = c.getContext('2d'); x.scale(4, 4); x.imageSmoothingQuality = 'high';
  const [bx, by, w, h] = vehBox(n), body = () => x.drawImage(img, bx, by, w, h);
  const head = () => { const [cx, bot, sz] = s.head, hh = sz * w, hw = hh * hd.naturalWidth / hd.naturalHeight; x.drawImage(hd, bx + cx * w - hw / 2, by + bot * h - hh, hw, hh); };
  if (s.head && !s.clip) head();
  body();
  if (s.head && s.clip) {
    x.save(); x.beginPath(); s.clip.forEach(([px, py], i) => x[i ? 'lineTo' : 'moveTo'](bx + px * w, by + py * h)); x.closePath(); x.clip();
    head(); if (!s.front) { x.globalAlpha = .22; body(); } x.restore();
  }
  if (decal) {
    const [dx, dy, ds] = s.dec, z = ds * w * 1.25; x.save(); x.translate(bx + dx * w, by + dy * h);
    if (di) { const k = z / Math.max(di.naturalWidth, di.naturalHeight), a = di.naturalWidth * k, b = di.naturalHeight * k; x.shadowColor = '#fff'; x.shadowBlur = 6; x.drawImage(di, -a / 2, -b / 2, a, b); x.drawImage(di, -a / 2, -b / 2, a, b); x.shadowBlur = 0; x.drawImage(di, -a / 2, -b / 2, a, b); }
    else { const p = new Path2D(BLITZ); x.scale(z / 26, z / 26); x.lineJoin = 'round'; x.strokeStyle = '#fff'; x.lineWidth = 5; x.stroke(p); x.fillStyle = '#ffd23f'; x.fill(p); }
    x.restore();
  }
  if (s.prop) {
    const cx = bx + s.prop[0] * w, cy = by + s.prop[1] * h, l = s.prop[2] * w;
    if (o.spin) { x.fillStyle = 'rgba(215,226,240,.62)'; x.beginPath(); x.ellipse(cx, cy, 4.5, l, 0, 0, 7); x.fill(); } else rotorBlade(x, cx, cy, l, true);
  }
  if (s.rotor && !o.noRotor) s.rotor.forEach(r => rotorBlade(x, bx + r[0] * w, by + r[1] * h, r[2] * w));
  c.complete = true; return _veh.set(key, c);
}
// Für HTML: <image>, das sein Bild bekommt, sobald alles geladen ist
let _late = [], _lid = 0;
const asUrl = c => c._u || (c._u = c.toDataURL());
function lateImage(make, w, h) {
  const c = make(); if (c && c.complete !== false) return `<image href="${asUrl(c)}" width="${w}" height="${h}"/>`;
  const id = 'lt' + (++_lid); _late.push([id, make]);
  if (_late.length === 1) { const t = setInterval(() => { _late = _late.filter(([i, m]) => { const c = m(); if (!c || c.complete === false) return true; $$(`[data-late="${i}"]`).forEach(e => e.setAttribute('href', asUrl(c))); return false; }); if (!_late.length) clearInterval(t); }, 120); }
  return `<image data-late="${id}" width="${w}" height="${h}"/>`;
}
const veh = (name, n, more = {}) => ({
  name, ...more,
  img: (c, d, o) => vehImg(n, c, d, typeof o === 'string' ? { drv: o } : o),
  svg: (c, d, o) => lateImage(() => vehImg(n, c, d, typeof o === 'string' ? { drv: o } : o), 200, 110),
  rotor: (VEH[n].rotor || []).map(r => { const [bx, by, w, h] = vehBox(n); return [bx + r[0] * w, by + r[1] * h, r[2] * w]; })
});
function decalSVG(d, x, y, s) {
  if (DECIMG[d]) return `<image href="img/${DECIMG[d]}.webp" x="${x - s / 2}" y="${y - s / 2}" width="${s}" height="${s}"/>`;
  if (d === 'blitz') return `<path transform="translate(${x} ${y}) scale(${s / 24})" d="${BLITZ}" fill="#ffd23f" stroke="${VK}" stroke-width="2" stroke-linejoin="round"/>`;
  return '';
}
// Auswahlbilder in Ruhe vorbereiten, damit Garage und Hangar sofort da sind
setTimeout(() => { const l = [PLANES, CARS, BOATS, HELIS].flatMap(g => Object.values(g).map((v, i) => () => v.svg(VCOLORS[[0, 6, 4, 8][i % 4]], ''))); const t = setInterval(() => l.length ? l.shift()() : clearInterval(t), 160); }, 1500);
const DECALS = ['', 'herz', 'stern', 'blume', 'blitz'];

const PLANES = { propeller: veh('Propellerflugzeug', 'plane-prop'), jet: veh('Großes Flugzeug', 'plane-jet'), doppel: veh('Doppeldecker', 'plane-double'), rakete: veh('Düsenjet', 'plane-rocket') };
const CARS = { renn: veh('Rennauto', 'car-race'), cabrio: veh('Cabrio', 'car-cabrio'), jeep: veh('Jeep', 'car-jeep'), monster: veh('Monstertruck', 'car-monster') };

/* SVG-String → Bild (für Canvas), mit Zwischenspeicher */
const _imgCache = new Map();
function svgImg(inner, vb = '0 0 200 110') {
  const key = vb + inner;
  if (_imgCache.has(key)) return _imgCache.get(key);
  const img = new Image();
  img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}" width="400" height="${Math.round(400 * vb.split(' ')[3] / vb.split(' ')[2])}">${Gloss.str(inner)}</svg>`);
  _imgCache.set(key, img);
  return img;
}

/* Motorgeräusch: leises Brummen, Tonhöhe folgt dem Tempo */
function makeEngine(base = 70, type = 'sawtooth') {
  let o = null, g = null, f = null;
  return {
    start() {
      if (!soundOn || o) return; const a = audio(); if (!a) return;
      o = a.createOscillator(); g = a.createGain(); f = a.createBiquadFilter();
      o.type = type; o.frequency.value = base; f.type = 'lowpass'; f.frequency.value = 500;
      g.gain.value = 0.0001; g.gain.exponentialRampToValueAtTime(0.035, a.currentTime + .3);
      o.connect(f); f.connect(g); g.connect(a.destination); o.start();
    },
    set(v) { if (o) o.frequency.setTargetAtTime(base + v, actx.currentTime, .1); },
    stop() { if (!o) return; try { g.gain.setTargetAtTime(0.0001, actx.currentTime, .08); const oo = o; setTimeout(() => { try { oo.stop(); } catch (e) {} }, 400); } catch (e) {} o = null; }
  };
}

/* Canvas, das sich an seinen Platz anpasst */
function makeStageCanvas(host) {
  const cv = document.createElement('canvas'); cv.className = 'v-canvas'; host.appendChild(cv);
  const ctx = cv.getContext('2d');
  const st = { cv, ctx, W: 100, H: 100 };
  st.resize = () => {
    const r = host.getBoundingClientRect(); if (r.width < 10) return;
    const d = Math.min(devicePixelRatio || 1, 2), kx = r.width / st.W, ky = r.height / st.H, turned = st.ready && (Math.abs(kx - 1) > .01 || Math.abs(ky - 1) > .01);
    st.W = r.width; st.H = r.height; cv.width = r.width * d; cv.height = r.height * d;
    ctx.setTransform(d, 0, 0, d, 0, 0);
    // iPad gedreht: alles, was in Bildpunkten gemerkt ist, zieht mit um
    if (turned && st.onScale) st.onScale(kx, ky);
    st.ready = true;
  };
  new ResizeObserver(st.resize).observe(host);
  st.pt = e => { const r = cv.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
  return st;
}

/* Hangar / Garage: Fahrzeug aussuchen → anmalen → los */
function makeGarage(host, { kinds, question, paintSay, goLabel, onGo, cls }) {
  const wrap = document.createElement('div'); wrap.className = 'g-wrap ' + (cls || ''); host.appendChild(wrap);
  wrap.innerHTML = `<div class="g-bg">${BACKDROP[cls] || ''}</div><div class="g-in"></div>`;
  const box = $('.g-in', wrap);
  let kind = null, color = VCOLORS[0], decal = '';
  const prevSVG = () => `<svg viewBox="0 0 200 110">${kinds[kind].svg(color, decal)}</svg>`;
  function showPick() {
    box.innerHTML = `<div class="g-q">${question}</div><div class="g-grid">${Object.entries(kinds).map(([k, v], i) =>
      `<button class="g-card" data-k="${k}" style="animation-delay:${i * .07}s"><svg viewBox="0 0 200 110">${v.svg(VCOLORS[[0, 6, 4, 8][i % 4]], '')}</svg><b>${v.name}</b></button>`).join('')}</div>`;
    $$('.g-card', wrap).forEach(b => b.addEventListener('click', () => { kind = b.dataset.k; color = VCOLORS[[0, 6, 4, 8][Object.keys(kinds).indexOf(kind) % 4]]; decal = ''; sfx.magic(); showPaint(kinds[kind].name + '! '); }));
  }
  function showPaint(pre = '') {
    box.innerHTML = `<div class="g-paint"><div class="g-prev">${prevSVG()}</div>
      <div class="g-side"><div class="g-sw">${VCOLORS.map(c => `<button class="swatch${c === color ? ' sel' : ''}" style="--c:${c}" data-c="${c}" aria-label="Farbe"></button>`).join('')}</div>
      <div class="g-dec">${DECALS.map(d => `<button class="g-decb${d === decal ? ' sel' : ''}" data-d="${d}" aria-label="Aufkleber"><svg viewBox="-16 -16 32 32">${d ? decalSVG(d, 0, 0, 26) : `<path d="M-9-9 9 9M9-9-9 9" stroke="#c8b8e8" stroke-width="4" stroke-linecap="round"/>`}</svg></button>`).join('')}</div>
      <button class="g-go" aria-label="${goLabel}">${ICON.go}<b>${goLabel}</b></button></div></div>`;
    const prev = $('.g-prev', wrap);
    const upd = () => { prev.innerHTML = prevSVG(); prev.classList.remove('boing'); void prev.offsetWidth; prev.classList.add('boing'); };
    $$('.swatch', wrap).forEach(b => b.addEventListener('click', () => { color = b.dataset.c; $$('.swatch', wrap).forEach(x => x.classList.toggle('sel', x === b)); sfx.pop(); upd(); }));
    $$('.g-decb', wrap).forEach(b => b.addEventListener('click', () => { decal = b.dataset.d; $$('.g-decb', wrap).forEach(x => x.classList.toggle('sel', x === b)); sfx.snap(); upd(); }));
    $('.g-go', wrap).addEventListener('click', () => { sfx.win(); onGo({ kind, color, decal }); });
    say(pre + paintSay);
  }
  return {
    pick() { wrap.style.display = ''; showPick(); say(question); },
    paint() { wrap.style.display = ''; showPaint(); },
    hide() { wrap.style.display = 'none'; },
    get car() { return { kind, color, decal }; }
  };
}
