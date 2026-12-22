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

/* Fahrer: Lotta, Hase, Bär */
function driverSVG(kind, x, y, r) {
  if (kind === 'hase') return `<g transform="translate(${x} ${y})"><ellipse cx="-6" cy="${-r * 1.5}" rx="${r * .3}" ry="${r * .9}" fill="#fff" stroke="${VK}" stroke-width="2.5"/><ellipse cx="7" cy="${-r * 1.5}" rx="${r * .3}" ry="${r * .9}" fill="#fff" stroke="${VK}" stroke-width="2.5"/><ellipse cx="-6" cy="${-r * 1.45}" rx="${r * .13}" ry="${r * .6}" fill="#ffb3cf"/><ellipse cx="7" cy="${-r * 1.45}" rx="${r * .13}" ry="${r * .6}" fill="#ffb3cf"/><circle r="${r}" fill="#fff" stroke="${VK}" stroke-width="2.5"/><circle cx="${r * .35}" cy="${-r * .15}" r="${r * .14}" fill="${VK}"/><circle cx="${r * .75}" cy="${r * .2}" r="${r * .16}" fill="#ff8fab"/></g>`;
  if (kind === 'baer') return `<g transform="translate(${x} ${y})"><circle cx="${-r * .6}" cy="${-r * .8}" r="${r * .38}" fill="#b07a4a" stroke="${VK}" stroke-width="2.5"/><circle cx="${r * .6}" cy="${-r * .8}" r="${r * .38}" fill="#b07a4a" stroke="${VK}" stroke-width="2.5"/><circle r="${r}" fill="#c98a5a" stroke="${VK}" stroke-width="2.5"/><ellipse cx="${r * .5}" cy="${r * .3}" rx="${r * .4}" ry="${r * .3}" fill="#f0d2b0"/><circle cx="${r * .75}" cy="${r * .2}" r="${r * .12}" fill="${VK}"/><circle cx="${r * .3}" cy="${-r * .25}" r="${r * .13}" fill="${VK}"/></g>`;
  // Lotta: Gesicht mit Pferdeschwanz und rosa Schleife (Maße für Radius 10)
  return `<g transform="translate(${x} ${y}) scale(${r / 10})"><path d="M-8-4C-17-6-20 3-16 10-14 5-10 4-7 4z" fill="#8a5534" stroke="#5e3620" stroke-width="1"/><circle cx="0" cy="0" r="9.6" fill="#ffd9bd" stroke="#a85a5a" stroke-width="1.2"/><path d="M-9.8 1C-12-13 8-15 10-3 5-7.500 0-8-3-6.500-5.500-5-8-2-9.800 1z" fill="#8a5534" stroke="#5e3620" stroke-width="1"/>
<ellipse cx="1.400" cy="1" rx="1.700" ry="2.300" fill="#2a1b35"/><ellipse cx="6.600" cy="1" rx="1.500" ry="2.200" fill="#2a1b35"/><circle cx=".9" cy=".2" r=".75" fill="#fff"/><circle cx="6.100" cy=".2" r=".7" fill="#fff"/><path d="M2 5q2.500 2.300 5 0" stroke="#a83a5a" stroke-width="1.200" fill="none" stroke-linecap="round"/><circle cx="-1.500" cy="4.200" r="1.900" fill="#ff6f98" opacity=".5"/><circle cx="8" cy="4" r="1.300" fill="#ff6f98" opacity=".5"/>
<path d="M-5-10C-11-16-15-10-12-7-14-4-8-3-5-8zM-5-10C-3-17 3-15 1-11 4-8 0-5-5-8z" fill="#ff5d8f" stroke="#b8235a" stroke-width=".9" stroke-linejoin="round"/><circle cx="-5" cy="-9" r="1.900" fill="#ff9ec4"/></g>`;
}

function decalSVG(d, x, y, s) {
  if (d === 'herz') return `<path transform="translate(${x} ${y}) scale(${s / 24})" d="M0 9C-14 0-15-8-10-12-6-15-1-13 0-9 1-13 6-15 10-12 15-8 14 0 0 9z" fill="#ff5d8f" stroke="#fff" stroke-width="2.5"/>`;
  if (d === 'stern') return `<path transform="translate(${x} ${y}) scale(${s / 24})" d="M0-12l3.5 7.5 8 1-6 5.5 1.6 8L0 6l-7.1 4 1.6-8-6-5.5 8-1z" fill="#ffd23f" stroke="#fff" stroke-width="2.5" stroke-linejoin="round"/>`;
  if (d === 'blitz') return `<path transform="translate(${x} ${y}) scale(${s / 24})" d="M3-13-8 2h7l-3 11L9-3H2z" fill="#ffd23f" stroke="${VK}" stroke-width="2" stroke-linejoin="round"/>`;
  if (d === 'blume') return `<g transform="translate(${x} ${y}) scale(${s / 24})">${[0, 72, 144, 216, 288].map(a => `<circle cx="${Math.cos(a * Math.PI / 180) * 6}" cy="${Math.sin(a * Math.PI / 180) * 6}" r="5" fill="#fff" stroke="#ff8fc3" stroke-width="1.5"/>`).join('')}<circle r="4" fill="#ffd23f"/></g>`;
  return '';
}
const DECALS = ['', 'herz', 'stern', 'blume', 'blitz'];

/* ---------- Flugzeuge (Seitenansicht, Nase rechts) ---------- */
const PLANES = {
  propeller: {
    name: 'Propellerflugzeug', dec: [96, 66, 22],
    svg: (c, d, o = {}) => {
      const k = shade(c, -.28), l = shade(c, .35);
      return `<path d="M30 58 14 24h20l20 30z" fill="${k}" stroke="${VK}" stroke-width="4" stroke-linejoin="round"/>
<path d="M24 58C40 46 90 42 150 46c18 1 30 10 32 18 2 9-10 16-32 17-60 2-110-2-126-10-8-4-8-9 0-13z" fill="${c}" stroke="${VK}" stroke-width="4"/>
<path d="M40 52c30-4 70-5 108-3" stroke="${l}" stroke-width="5" fill="none" stroke-linecap="round" opacity=".7"/>
<path d="M112 48c2-14 14-20 26-18 8 1 12 8 12 16z" fill="#bfe9ff" stroke="${VK}" stroke-width="4"/>
${driverSVG('lotta', 130, 38, 9)}
<path d="M70 68h60l-24 20H62z" fill="${k}" stroke="${VK}" stroke-width="4" stroke-linejoin="round"/>
<circle cx="184" cy="64" r="7" fill="#ffd23f" stroke="${VK}" stroke-width="3.5"/>
<g class="prop">${o.spin ? `<ellipse cx="190" cy="64" rx="4" ry="26" fill="#ccd6e6" opacity=".7"/>` : `<rect x="187" y="38" width="6" height="52" rx="3" fill="#8a93a6" stroke="${VK}" stroke-width="2.5"/>`}</g>
<path d="M82 84v10M146 82v12" stroke="${VK}" stroke-width="4"/><circle cx="82" cy="98" r="7" fill="#3d3348"/><circle cx="146" cy="98" r="7" fill="#3d3348"/>${decalSVG(d, 96, 66, 22)}`;
    }
  },
  jet: {
    name: 'Großes Flugzeug', dec: [60, 62, 20],
    svg: (c, d) => {
      const k = shade(c, -.28);
      return `<path d="M34 56 14 16h22l30 38z" fill="${k}" stroke="${VK}" stroke-width="4" stroke-linejoin="round"/>
<path d="M18 60c8-10 40-14 120-14 30 0 46 8 54 16 4 4 0 10-8 12-14 4-40 6-70 6-60 0-90-2-96-8-4-4-4-8 0-12z" fill="#fff" stroke="${VK}" stroke-width="4"/>
<path d="M18 66c30 4 120 6 174 0" stroke="${c}" stroke-width="10" fill="none"/>
<path d="M170 50c10 0 18 6 20 10l-16 2z" fill="#bfe9ff" stroke="${VK}" stroke-width="3"/>
${[60, 76, 92, 108, 124, 140].map(x => `<circle cx="${x}" cy="56" r="4.5" fill="#bfe9ff" stroke="${VK}" stroke-width="2"/>`).join('')}
<path d="M84 68h48L96 98H76z" fill="${k}" stroke="${VK}" stroke-width="4" stroke-linejoin="round"/>
<rect x="92" y="78" width="30" height="13" rx="6" fill="${c}" stroke="${VK}" stroke-width="3"/>
<path d="M60 78v12M150 78v14" stroke="${VK}" stroke-width="4"/><circle cx="60" cy="94" r="6" fill="#3d3348"/><circle cx="150" cy="96" r="6" fill="#3d3348"/>${decalSVG(d, 30, 40, 18)}`;
    }
  },
  doppel: {
    name: 'Doppeldecker', dec: [70, 64, 20],
    svg: (c, d) => {
      const k = shade(c, -.28), l = shade(c, .3);
      return `<rect x="70" y="22" width="76" height="12" rx="6" fill="${l}" stroke="${VK}" stroke-width="4"/>
<path d="M84 34v32M132 34v32" stroke="${VK}" stroke-width="4"/>
<path d="M32 58 18 30h18l16 26z" fill="${k}" stroke="${VK}" stroke-width="4" stroke-linejoin="round"/>
<path d="M24 60c14-10 60-14 120-12 22 1 32 8 32 16s-12 14-32 15c-56 2-106-1-120-8-6-3-6-8 0-11z" fill="${c}" stroke="${VK}" stroke-width="4"/>
${driverSVG('lotta', 112, 44, 9)}
<rect x="66" y="66" width="84" height="12" rx="6" fill="${l}" stroke="${VK}" stroke-width="4"/>
<circle cx="180" cy="64" r="7" fill="#ffd23f" stroke="${VK}" stroke-width="3.5"/><rect x="184" y="40" width="6" height="48" rx="3" fill="#8a93a6" stroke="${VK}" stroke-width="2.5"/>
<path d="M92 78l-6 14M126 78l6 14" stroke="${VK}" stroke-width="4"/><circle cx="86" cy="96" r="7" fill="#3d3348"/><circle cx="132" cy="96" r="7" fill="#3d3348"/>${decalSVG(d, 50, 62, 18)}`;
    }
  },
  rakete: {
    name: 'Düsenjet', dec: [86, 64, 20],
    svg: (c, d) => {
      const k = shade(c, -.28);
      return `<path d="M26 58 12 28h20l22 28z" fill="${k}" stroke="${VK}" stroke-width="4" stroke-linejoin="round"/>
<path d="M14 72l-12 4 12 4z" fill="#ff9f1c"/>
<path d="M14 58h110c30 0 54 4 72 12-18 8-42 12-72 12H14z" fill="${c}" stroke="${VK}" stroke-width="4" stroke-linejoin="round"/>
<path d="M118 58c6-12 22-14 34-8 6 3 10 7 10 10z" fill="#bfe9ff" stroke="${VK}" stroke-width="4"/>
${driverSVG('lotta', 134, 50, 8)}
<path d="M58 74h58L74 104H50z" fill="${k}" stroke="${VK}" stroke-width="4" stroke-linejoin="round"/>
<path d="M70 82v10M150 82v10" stroke="${VK}" stroke-width="4"/><circle cx="70" cy="96" r="6" fill="#3d3348"/><circle cx="150" cy="96" r="6" fill="#3d3348"/>${decalSVG(d, 98, 68, 18)}`;
    }
  }
};

/* ---------- Autos (Seitenansicht, Front rechts) ---------- */
const WHEEL = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#3d3348"/><circle cx="${x}" cy="${y}" r="${r * .45}" fill="#dfe5ee"/><circle cx="${x}" cy="${y}" r="${r * .15}" fill="#8a93a6"/>`;
const CARS = {
  renn: {
    name: 'Rennauto',
    svg: (c, d, drv = 'lotta') => {
      const k = shade(c, -.28);
      return `<path d="M8 50h20v26H12z" fill="${k}" stroke="${VK}" stroke-width="4" stroke-linejoin="round"/>
<path d="M14 80c0-12 10-20 30-22l34-4c10-12 26-14 40-8l50 14c14 4 24 10 26 20v6H14z" fill="${c}" stroke="${VK}" stroke-width="4" stroke-linejoin="round"/>
${driverSVG(drv, 98, 44, 11)}
<path d="M82 56c10-6 24-8 32-4" stroke="#bfe9ff" stroke-width="6" fill="none" stroke-linecap="round"/>
<circle cx="140" cy="72" r="12" fill="#fff" stroke="${VK}" stroke-width="3"/>${decalSVG(d || 'stern', 140, 72, 18)}
${WHEEL(48, 86, 18)}${WHEEL(162, 88, 16)}`;
    }
  },
  cabrio: {
    name: 'Cabrio',
    svg: (c, d, drv = 'lotta') => {
      const k = shade(c, -.28), l = shade(c, .4);
      return `${driverSVG(drv, 92, 40, 13)}
<path d="M8 86c-2-16 6-26 22-28l44-4h70c22 0 40 10 46 26l2 10H8z" fill="${c}" stroke="${VK}" stroke-width="4" stroke-linejoin="round"/>
<path d="M120 54l14-18" stroke="#bfe9ff" stroke-width="6" stroke-linecap="round"/><path d="M120 54l14-18" stroke="${VK}" stroke-width="2" opacity=".4"/>
<path d="M30 68h150" stroke="${l}" stroke-width="5" stroke-linecap="round" opacity=".8"/>
<rect x="186" y="70" width="10" height="7" rx="3" fill="#ffd23f" stroke="${VK}" stroke-width="2"/>
${decalSVG(d, 110, 74, 20)}${WHEEL(46, 90, 16)}${WHEEL(160, 90, 16)}`;
    }
  },
  jeep: {
    name: 'Jeep',
    svg: (c, d, drv = 'lotta') => {
      const k = shade(c, -.28);
      return `<rect x="4" y="50" width="12" height="30" rx="5" fill="#3d3348"/>
<path d="M14 88V44c0-6 4-10 10-10h90l22 22h46c6 0 10 4 10 10v22z" fill="${c}" stroke="${VK}" stroke-width="4" stroke-linejoin="round"/>
<path d="M76 40h36l18 18H76z" fill="#bfe9ff" stroke="${VK}" stroke-width="3" stroke-linejoin="round"/>
<path d="M26 40h40v18H26z" fill="#bfe9ff" stroke="${VK}" stroke-width="3"/>
${driverSVG(drv, 98, 52, 9)}
<rect x="182" y="62" width="12" height="8" rx="3" fill="#ffd23f" stroke="${VK}" stroke-width="2"/>
${decalSVG(d, 50, 72, 20)}${WHEEL(48, 90, 18)}${WHEEL(156, 90, 18)}`;
    }
  },
  monster: {
    name: 'Monstertruck',
    svg: (c, d, drv = 'lotta') => {
      const k = shade(c, -.28);
      return `<path d="M36 64v10M160 64v10" stroke="#8a93a6" stroke-width="8"/>
<path d="M16 66V44c0-6 4-10 10-10h70l18-14h34l16 22h22c6 0 10 4 10 10v14z" fill="${c}" stroke="${VK}" stroke-width="4" stroke-linejoin="round"/>
<path d="M118 26h20l12 16h-32z" fill="#bfe9ff" stroke="${VK}" stroke-width="3" stroke-linejoin="round"/>
${driverSVG(drv, 128, 36, 8)}
${decalSVG(d || 'blitz', 64, 50, 22)}
<circle cx="44" cy="84" r="24" fill="#3d3348"/><circle cx="44" cy="84" r="11" fill="#dfe5ee"/><circle cx="158" cy="84" r="24" fill="#3d3348"/><circle cx="158" cy="84" r="11" fill="#dfe5ee"/>
<path d="M22 84h-4M66 84h4M44 62v-4M44 106v4M136 84h-4M180 84h4M158 62v-4M158 106v4" stroke="#3d3348" stroke-width="6"/>`;
    }
  }
};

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
    const d = Math.min(devicePixelRatio || 1, 2);
    st.W = r.width; st.H = r.height; cv.width = r.width * d; cv.height = r.height * d;
    ctx.setTransform(d, 0, 0, d, 0, 0);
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
      <button class="g-go" aria-label="${goLabel}">${ICON.check}<b>${goLabel}</b></button></div></div>`;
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
