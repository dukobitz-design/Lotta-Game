'use strict';
/* ================= Bauen mit Steinen ================= */
(() => {
  const COLS = 18, ROWS = 11;
  const COLORS = ['#ff5d8f', '#e63946', '#ff8c1a', '#ffd60a', '#6cc551', '#2bb3a3', '#3d8bfd', '#9b5de5', '#c9a0ff', '#ffffff', '#5a4a3a'];
  const TYPES = {
    b1: { w: 1, h: 1 }, b2: { w: 2, h: 1 }, b3: { w: 3, h: 1 }, b4: { w: 4, h: 1 }, b22: { w: 2, h: 2 },
    dach: { w: 2, h: 1 }, schraege: { w: 1, h: 1 }, kuppel: { w: 2, h: 1 }, rad: { w: 1, h: 1 }, fenster: { w: 2, h: 2 },
    tuer: { w: 1, h: 2 }, herz: { w: 1, h: 1 }, blume: { w: 1, h: 1 }, stern: { w: 1, h: 1 }
  };
  const PALETTE = ['b1', 'b2', 'b3', 'b4', 'b22', 'dach', 'schraege', 'kuppel', 'fenster', 'tuer', 'rad', 'herz', 'blume', 'stern'];
  const wrap = $('#b-wrap'), stage = $('#b-stage'), trash = $('#b-trash'), paletteEl = $('#b-palette'), colorsEl = $('#b-colors');
  let U = 40;
  let color = store.get('bcolor', COLORS[0]);
  let bricks = store.get('bricks', []).filter(b => TYPES[b.type]);

  function shade(hex, f) {
    const [r, g, b] = hexToRgb(hex);
    const m = v => Math.round(f < 0 ? v * (1 + f) : v + (255 - v) * f);
    return `rgb(${m(r)},${m(g)},${m(b)})`;
  }
  const dims = b => { const t = TYPES[b.type]; return b.r % 2 ? { w: t.h, h: t.w } : { w: t.w, h: t.h }; };

  function studs(w, col, dk, lt) {
    let s = '';
    for (let i = 0; i < w; i++) s += `<rect x="${i * 100 + 24}" y="3" width="52" height="20" rx="6" fill="${col}" stroke="${dk}" stroke-width="4"/><rect x="${i * 100 + 31}" y="8" width="16" height="6" rx="3" fill="${lt}"/>`;
    return s;
  }
  function shape(type, col) {
    const t = TYPES[type], W = t.w * 100, H = t.h * 100;
    const dk = shade(col, -0.3), lt = shade(col, 0.5), sw = 'stroke-width="5"';
    switch (type) {
      case 'dach': return `<path d="M4 97L100 8L196 97Z" fill="${col}" stroke="${dk}" ${sw} stroke-linejoin="round"/><path d="M40 82L100 26" stroke="${lt}" stroke-width="9" stroke-linecap="round"/>`;
      case 'schraege': return `<path d="M3 97L97 3V97Z" fill="${col}" stroke="${dk}" ${sw} stroke-linejoin="round"/><path d="M30 86L86 30" stroke="${lt}" stroke-width="8" stroke-linecap="round"/>`;
      case 'kuppel': return `<path d="M4 97A96 92 0 0 1 196 97Z" fill="${col}" stroke="${dk}" ${sw}/><path d="M40 60Q60 30 100 22" fill="none" stroke="${lt}" stroke-width="10" stroke-linecap="round"/>`;
      case 'rad': return `<circle cx="50" cy="50" r="46" fill="#3a3a44" stroke="#22222a" stroke-width="5"/><circle cx="50" cy="50" r="24" fill="${col}" stroke="${dk}" stroke-width="4"/><circle cx="50" cy="50" r="7" fill="${dk}"/>`;
      case 'herz': return `<path d="M50 92C10 62 2 38 18 22C32 10 46 18 50 30C54 18 68 10 82 22C98 38 90 62 50 92Z" fill="${col}" stroke="${dk}" ${sw} stroke-linejoin="round"/><ellipse cx="30" cy="34" rx="8" ry="5" fill="${lt}" transform="rotate(-35 30 34)"/>`;
      case 'blume': { let p = ''; for (let k = 0; k < 5; k++) { const a = k * 72 * Math.PI / 180 - Math.PI / 2; p += `<circle cx="${50 + Math.cos(a) * 25}" cy="${50 + Math.sin(a) * 25}" r="20" fill="${col}" stroke="${dk}" stroke-width="4"/>`; } return p + `<circle cx="50" cy="50" r="15" fill="#ffd60a" stroke="#e0a800" stroke-width="4"/>`; }
      case 'stern': return `<path d="M50 4L62 36L96 37L69 58L79 92L50 72L21 92L31 58L4 37L38 36Z" fill="${col}" stroke="${dk}" ${sw} stroke-linejoin="round"/><circle cx="42" cy="40" r="5" fill="${lt}"/>`;
      case 'fenster': return studs(2, col, dk, lt) + `<rect x="3" y="20" width="194" height="177" rx="10" fill="${col}" stroke="${dk}" ${sw}/><rect x="25" y="42" width="150" height="133" rx="6" fill="#bfe9ff" stroke="${dk}" stroke-width="4"/><path d="M100 42V175M25 108H175" stroke="${col}" stroke-width="10"/><path d="M40 60L70 60M40 72L55 72" stroke="#fff" stroke-width="7" stroke-linecap="round"/>`;
      case 'tuer': return studs(1, col, dk, lt) + `<rect x="3" y="20" width="94" height="177" rx="8" fill="${col}" stroke="${dk}" ${sw}/><path d="M18 195V70A32 32 0 0 1 82 70V195Z" fill="${shade(col, -0.15)}" stroke="${dk}" stroke-width="4"/><circle cx="68" cy="135" r="6" fill="#ffd60a" stroke="${dk}" stroke-width="3"/>`;
      default: return studs(t.w, col, dk, lt) + `<rect x="3" y="20" width="${W - 6}" height="${H - 23}" rx="9" fill="${col}" stroke="${dk}" ${sw}/><rect x="12" y="29" width="${W - 24}" height="9" rx="4.5" fill="${lt}" opacity=".85"/>`;
    }
  }
  function svgFor(b) {
    const t = TYPES[b.type], W = t.w * 100, H = t.h * 100, r = (b.r || 0) % 4;
    const vw = r % 2 ? H : W, vh = r % 2 ? W : H;
    const tr = ['', `translate(${H},0) rotate(90)`, `translate(${W},${H}) rotate(180)`, `translate(0,${W}) rotate(270)`][r];
    return `<svg viewBox="-2 -2 ${vw + 4} ${vh + 4}" preserveAspectRatio="none"><g transform="${tr}">${shape(b.type, b.c)}</g></svg>`;
  }
  function render(b) {
    if (!b.el) { b.el = document.createElement('div'); b.el.className = 'brick'; bindBrick(b); stage.appendChild(b.el); }
    const d = dims(b);
    b.el.style.left = b.x * U + 'px'; b.el.style.top = b.y * U + 'px';
    b.el.style.width = d.w * U + 'px'; b.el.style.height = d.h * U + 'px';
    const key = b.type + b.c + b.r;
    if (b.el.dataset.k !== key) { b.el.innerHTML = svgFor(b); b.el.dataset.k = key; }
  }
  function save() { store.set('bricks', bricks.map(({ type, c, r, x, y }) => ({ type, c, r, x, y }))); }
  function layout() {
    const r = wrap.getBoundingClientRect();
    if (r.width < 10) return;
    U = Math.max(14, Math.floor(Math.min((r.width - 12) / COLS, (r.height - 12) / ROWS)));
    stage.style.width = COLS * U + 'px'; stage.style.height = ROWS * U + 'px';
    stage.style.setProperty('--u', U + 'px');
    bricks.forEach(render);
  }
  new ResizeObserver(layout).observe(wrap);

  function overEl(el, ev) { const r = el.getBoundingClientRect(); return ev.clientX >= r.left && ev.clientX <= r.right && ev.clientY >= r.top && ev.clientY <= r.bottom; }
  function removeBrick(b) {
    const i = bricks.indexOf(b); if (i >= 0) bricks.splice(i, 1);
    if (b.el) { const el = b.el; el.classList.add('poof'); setTimeout(() => el.remove(), 350); }
  }
  function rotate(b) {
    b.r = ((b.r || 0) + 1) % 4;
    const d = dims(b);
    b.x = clamp(b.x, 0, COLS - d.w); b.y = clamp(b.y, 0, ROWS - d.h);
    render(b); sfx.click();
    b.el.classList.remove('spin'); void b.el.offsetWidth; b.el.classList.add('spin');
    save();
  }
  function drag(b, e, offX, offY, isNew) {
    const el = b.el, pid = e.pointerId;
    const i = bricks.indexOf(b); if (i >= 0) { bricks.splice(i, 1); bricks.push(b); }
    stage.appendChild(el); el.classList.add('lifted');
    const ghost = document.createElement('div'); ghost.className = 'ghost-brick'; stage.appendChild(ghost);
    const sx = e.clientX, sy = e.clientY; let moved = isNew, last = null, onTrash = false;
    const pos = ev => {
      const r = stage.getBoundingClientRect(), d = dims(b);
      const px = ev.clientX - r.left - offX, py = ev.clientY - r.top - offY;
      el.style.left = px + 'px'; el.style.top = py + 'px';
      const gx = clamp(Math.round(px / U), 0, COLS - d.w), gy = clamp(Math.round(py / U), 0, ROWS - d.h);
      const inside = ev.clientX >= r.left && ev.clientX <= r.right && ev.clientY >= r.top && ev.clientY <= r.bottom;
      onTrash = overEl(trash, ev);
      trash.classList.toggle('hot', onTrash);
      ghost.style.display = inside && !onTrash ? 'block' : 'none';
      ghost.style.left = gx * U + 'px'; ghost.style.top = gy * U + 'px'; ghost.style.width = d.w * U + 'px'; ghost.style.height = d.h * U + 'px';
      return { gx, gy, inside };
    };
    const mv = ev => {
      if (ev.pointerId !== pid) return;
      if (!moved && Math.hypot(ev.clientX - sx, ev.clientY - sy) > 10) moved = true;
      if (moved) last = pos(ev);
    };
    const up = ev => {
      if (ev.pointerId !== pid) return;
      removeEventListener('pointermove', mv); removeEventListener('pointerup', up); removeEventListener('pointercancel', up);
      el.classList.remove('lifted'); ghost.remove(); trash.classList.remove('hot');
      if (!moved) { render(b); rotate(b); return; }
      const p = pos(ev);
      if (onTrash || (isNew && !p.inside)) { removeBrick(b); sfx.poof(); save(); return; }
      b.x = p.gx; b.y = p.gy; render(b); sfx.snap();
      el.classList.remove('drop'); void el.offsetWidth; el.classList.add('drop');
      save();
    };
    addEventListener('pointermove', mv); addEventListener('pointerup', up); addEventListener('pointercancel', up);
    if (isNew) last = pos(e);
    sfx.pop();
  }
  function bindBrick(b) {
    b.el.addEventListener('pointerdown', e => {
      e.preventDefault(); e.stopPropagation();
      const r = b.el.getBoundingClientRect();
      drag(b, e, e.clientX - r.left, e.clientY - r.top, false);
    });
  }
  function buildPalette() {
    paletteEl.innerHTML = '';
    PALETTE.forEach(type => {
      const t = TYPES[type];
      const btn = document.createElement('div'); btn.className = 'pal-item';
      const unit = 26;
      btn.innerHTML = `<div class="pal-brick" style="width:${t.w * unit}px;height:${t.h * unit}px">${svgFor({ type, c: color, r: 0 })}</div>`;
      btn.addEventListener('pointerdown', e => {
        e.preventDefault();
        const b = { type, c: color, r: 0, x: 0, y: 0 };
        bricks.push(b); render(b);
        const d = dims(b);
        drag(b, e, d.w * U / 2, d.h * U / 2, true);
      });
      paletteEl.appendChild(btn);
    });
  }
  function buildColors() {
    colorsEl.innerHTML = '';
    COLORS.forEach(c => {
      const s = document.createElement('button'); s.className = 'swatch small' + (c === color ? ' sel' : ''); s.style.setProperty('--c', c);
      s.setAttribute('aria-label', 'Farbe');
      s.addEventListener('click', () => { color = c; store.set('bcolor', c); buildColors(); buildPalette(); sfx.pop(); });
      colorsEl.appendChild(s);
    });
  }
  makeHold($('#b-clear'), () => { [...bricks].forEach(removeBrick); save(); sfx.poof(); });
  buildColors(); buildPalette();
  registerScreen('bauen', { enter() { layout(); } });
})();
