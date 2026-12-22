'use strict';
/* ================= Bauen mit Steinen ================= */
(() => {
  const COLS = 18, ROWS = 11;
  let TOP = 0;   // zusätzliche Reihen nach oben (Hochformat): y zählt dann ins Minus, der Boden bleibt, wo er ist
  const COLORS = ['#ff5d8f', '#e63946', '#ff8c1a', '#ffd60a', '#6cc551', '#2bb3a3', '#3d8bfd', '#9b5de5', '#c9a0ff', '#ffffff', '#5a4a3a'];
  const TYPES = {
    b1: { w: 1, h: 1 }, b2: { w: 2, h: 1 }, b3: { w: 3, h: 1 }, b4: { w: 4, h: 1 }, b22: { w: 2, h: 2 },
    dach: { w: 4, h: 2 }, schraege: { w: 2, h: 2 }, kuppel: { w: 2, h: 1 }, rad: { w: 2, h: 2 }, fenster: { w: 2, h: 2 },
    tuer: { w: 2, h: 3 }, herz: { w: 2, h: 2 }, blume: { w: 2, h: 2 }, stern: { w: 2, h: 2 }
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
      case 'dach': return `<path d="M6 196L200 8L394 196Z" fill="${col}" stroke="${dk}" stroke-width="7" stroke-linejoin="round"/><path d="M80 166L200 50" stroke="${lt}" stroke-width="14" stroke-linecap="round"/>`;
      case 'schraege': return `<path d="M5 195L195 5V195Z" fill="${col}" stroke="${dk}" stroke-width="7" stroke-linejoin="round"/><path d="M60 172L172 60" stroke="${lt}" stroke-width="12" stroke-linecap="round"/>`;
      case 'kuppel': return `<path d="M4 97A96 92 0 0 1 196 97Z" fill="${col}" stroke="${dk}" ${sw}/><path d="M40 60Q60 30 100 22" fill="none" stroke="${lt}" stroke-width="10" stroke-linecap="round"/>`;
      case 'rad': return `<circle cx="100" cy="100" r="94" fill="#3a3a44" stroke="#22222a" stroke-width="8"/><circle cx="100" cy="100" r="50" fill="${col}" stroke="${dk}" stroke-width="7"/><circle cx="100" cy="100" r="15" fill="${dk}"/><path d="M60 50a60 60 0 0 1 40-14" stroke="#777" stroke-width="8" fill="none" stroke-linecap="round"/>`;
      case 'herz': return `<g transform="scale(2)"><path d="M50 92C10 62 2 38 18 22C32 10 46 18 50 30C54 18 68 10 82 22C98 38 90 62 50 92Z" fill="${col}" stroke="${dk}" ${sw} stroke-linejoin="round"/><ellipse cx="30" cy="34" rx="8" ry="5" fill="${lt}" transform="rotate(-35 30 34)"/></g>`;
      case 'blume': { let p = '<g transform="scale(2)">'; for (let k = 0; k < 5; k++) { const a = k * 72 * Math.PI / 180 - Math.PI / 2; p += `<circle cx="${50 + Math.cos(a) * 25}" cy="${50 + Math.sin(a) * 25}" r="20" fill="${col}" stroke="${dk}" stroke-width="4"/>`; } return p + `<circle cx="50" cy="50" r="15" fill="#ffd60a" stroke="#e0a800" stroke-width="4"/></g>`; }
      case 'stern': return `<g transform="scale(2)"><path d="M50 4L62 36L96 37L69 58L79 92L50 72L21 92L31 58L4 37L38 36Z" fill="${col}" stroke="${dk}" ${sw} stroke-linejoin="round"/><circle cx="42" cy="40" r="5" fill="${lt}"/></g>`;
      case 'fenster': return studs(2, col, dk, lt) + `<rect x="3" y="20" width="194" height="177" rx="10" fill="${col}" stroke="${dk}" ${sw}/><rect x="25" y="42" width="150" height="133" rx="6" fill="#bfe9ff" stroke="${dk}" stroke-width="4"/><path d="M100 42V175M25 108H175" stroke="${col}" stroke-width="10"/><path d="M40 60L70 60M40 72L55 72" stroke="#fff" stroke-width="7" stroke-linecap="round"/>`;
      case 'tuer': return studs(2, col, dk, lt) + `<rect x="3" y="20" width="194" height="277" rx="10" fill="${col}" stroke="${dk}" ${sw}/><path d="M32 295V115A68 68 0 0 1 168 115V295Z" fill="${shade(col, -0.18)}" stroke="${dk}" stroke-width="5"/><circle cx="140" cy="205" r="10" fill="#ffd60a" stroke="${dk}" stroke-width="4"/><path d="M100 60v40M80 80h40" stroke="${lt}" stroke-width="0"/>`;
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
    b.el.style.left = b.x * U + 'px'; b.el.style.top = (b.y + TOP) * U + 'px';
    b.el.style.width = d.w * U + 'px'; b.el.style.height = d.h * U + 'px';
    const key = b.type + b.c + b.r;
    if (b.el.dataset.k !== key) { b.el.innerHTML = svgFor(b); b.el.dataset.k = key; }
  }
  function save() { store.set('bricks', bricks.map(({ type, c, r, x, y }) => ({ type, c, r, x, y }))); }
  function layout() {
    const r = wrap.getBoundingClientRect();
    if (r.width < 10) return;
    const need = ROWS + bricks.reduce((m, b) => Math.max(m, -b.y), 0);
    U = Math.max(14, Math.floor(Math.min((r.width - 12) / COLS, (r.height - 12) / need)));
    TOP = Math.max(need, Math.min(22, Math.floor((r.height - 12) / U))) - ROWS;
    stage.style.width = COLS * U + 'px'; stage.style.height = (ROWS + TOP) * U + 'px';
    stage.style.setProperty('--u', U + 'px');
    bricks.forEach(render); placeCtrl();
  }
  new ResizeObserver(layout).observe(wrap);

  /* Ausgewählter Stein mit Dreh- und Wegwerf-Knopf */
  const ctrl = document.createElement('div'); ctrl.className = 'b-ctrl';
  ctrl.innerHTML = `<button class="cbtn" data-a="rot" aria-label="Drehen">${ICON.rotate}</button><button class="cbtn" data-a="del" aria-label="Wegwerfen">${ICON.bin}</button>`;
  let selected = null;
  function select(b) {
    if (selected && selected.el) selected.el.classList.remove('selected');
    selected = b;
    if (!b) { ctrl.classList.remove('show'); return; }
    b.el.classList.add('selected');
    stage.appendChild(ctrl); placeCtrl(); ctrl.classList.add('show');
  }
  function placeCtrl() {
    if (!selected) return;
    const d = dims(selected), cw = 132;
    let left = selected.x * U + d.w * U / 2 - cw / 2, top = (selected.y + TOP) * U - 74;
    if (top < 4) top = (selected.y + TOP + d.h) * U + 8;
    left = clamp(left, 4, COLS * U - cw - 4);
    ctrl.style.left = left + 'px'; ctrl.style.top = top + 'px';
  }
  ctrl.addEventListener('pointerdown', e => e.stopPropagation());
  ctrl.addEventListener('click', e => {
    const a = e.target.closest('.cbtn'); if (!a || !selected) return;
    if (a.dataset.a === 'rot') { say('Drehen'); rotate(selected); placeCtrl(); }
    else { const b = selected; select(null); removeBrick(b); sfx.poof(); save(); }
  });
  stage.addEventListener('pointerdown', e => { if (e.target === stage) select(null); });
  trash.addEventListener('click', () => {
    if (selected) { const b = selected; select(null); removeBrick(b); sfx.poof(); save(); }
    else say('Zieh einen Stein in den Mülleimer.');
  });
  function freeSpot(w, h) {
    const occ = (x, y) => bricks.some(o => { const d = dims(o); return x < o.x + d.w && x + w > o.x && y < o.y + d.h && y + h > o.y; });
    const cx = Math.floor((COLS - w) / 2);
    for (let y = ROWS - h; y >= -TOP; y--) for (let k = 0; k <= COLS; k++) {
      const x = cx + (k % 2 ? (k + 1) / 2 : -k / 2);
      if (x >= 0 && x <= COLS - w && !occ(x, y)) return { x, y };
    }
    return { x: cx, y: -TOP };
  }
  function overEl(el, ev) { const r = el.getBoundingClientRect(); return ev.clientX >= r.left && ev.clientX <= r.right && ev.clientY >= r.top && ev.clientY <= r.bottom; }
  function removeBrick(b) {
    const i = bricks.indexOf(b); if (i >= 0) bricks.splice(i, 1);
    if (b.el) { const el = b.el; el.classList.add('poof'); later(() => el.remove(), 350); }
  }
  function rotate(b) {
    b.r = ((b.r || 0) + 1) % 4;
    const d = dims(b);
    b.x = clamp(b.x, 0, COLS - d.w); b.y = clamp(b.y, -TOP, ROWS - d.h);
    render(b); sfx.click();
    b.el.classList.remove('spin'); void b.el.offsetWidth; b.el.classList.add('spin');
    save();
  }
  function drag(b, e, offX, offY, isNew) {
    const el = b.el, pid = e.pointerId;
    const i = bricks.indexOf(b); if (i >= 0) { bricks.splice(i, 1); bricks.push(b); }
    stage.appendChild(el); el.classList.add('lifted'); ctrl.classList.remove('show');
    const ghost = document.createElement('div'); ghost.className = 'ghost-brick'; stage.appendChild(ghost);
    const sx = e.clientX, sy = e.clientY; let moved = isNew, last = null, onTrash = false;
    const pos = ev => {
      const r = stage.getBoundingClientRect(), d = dims(b);
      const px = ev.clientX - r.left - offX, py = ev.clientY - r.top - offY;
      el.style.left = px + 'px'; el.style.top = py + 'px';
      const gx = clamp(Math.round(px / U), 0, COLS - d.w), gy = clamp(Math.round(py / U) - TOP, -TOP, ROWS - d.h);
      const inside = ev.clientX >= r.left && ev.clientX <= r.right && ev.clientY >= r.top && ev.clientY <= r.bottom;
      onTrash = overEl(trash, ev);
      trash.classList.toggle('hot', onTrash);
      ghost.style.display = inside && !onTrash ? 'block' : 'none';
      ghost.style.left = gx * U + 'px'; ghost.style.top = (gy + TOP) * U + 'px'; ghost.style.width = d.w * U + 'px'; ghost.style.height = d.h * U + 'px';
      return { gx, gy, inside };
    };
    const mv = ev => {
      if (ev.pointerId !== pid) return;
      if (!moved && Math.hypot(ev.clientX - sx, ev.clientY - sy) > 18) moved = true;
      if (moved) last = pos(ev);
    };
    const up = ev => {
      if (ev.pointerId !== pid) return;
      removeEventListener('pointermove', mv); removeEventListener('pointerup', up); removeEventListener('pointercancel', up);
      el.classList.remove('lifted'); ghost.remove(); trash.classList.remove('hot');
      if (!moved) { render(b); if (selected === b) { rotate(b); placeCtrl(); } else { select(b); sfx.click(); } return; }
      const p = pos(ev);
      if (onTrash || (isNew && !p.inside)) { if (selected === b) select(null); removeBrick(b); sfx.poof(); save(); return; }
      b.x = p.gx; b.y = p.gy; render(b); sfx.snap(); select(b);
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
      const unit = innerWidth >= 1300 && innerHeight >= 820 ? 25 : 22;
      btn.innerHTML = `<div class="pal-brick" style="width:${t.w * unit}px;height:${t.h * unit}px">${svgFor({ type, c: color, r: 0 })}</div>`;
      btn.addEventListener('pointerdown', e => {
        e.preventDefault();
        const pid = e.pointerId, sx = e.clientX, sy = e.clientY; let started = false;
        const mv = ev => {
          if (ev.pointerId !== pid || started) return;
          if (Math.hypot(ev.clientX - sx, ev.clientY - sy) > 22) {
            started = true; cleanup();
            const b = { type, c: color, r: 0, x: 0, y: 0 };
            bricks.push(b); render(b);
            const d = dims(b);
            drag(b, ev, d.w * U / 2, d.h * U / 2, true);
          }
        };
        const up = ev => {
          if (ev.pointerId !== pid) return; cleanup();
          if (started) return;
          // nur angetippt: Stein erscheint auf dem Spielplan
          const t = TYPES[type], spot = freeSpot(t.w, t.h);
          const b = { type, c: color, r: 0, x: spot.x, y: spot.y };
          bricks.push(b); render(b); sfx.snap(); select(b);
          b.el.classList.add('drop'); save();
        };
        const cleanup = () => { removeEventListener('pointermove', mv); removeEventListener('pointerup', up); removeEventListener('pointercancel', up); };
        addEventListener('pointermove', mv); addEventListener('pointerup', up); addEventListener('pointercancel', up);
      });
      paletteEl.appendChild(btn);
    });
  }
  function buildColors() {
    colorsEl.innerHTML = '';
    COLORS.forEach(c => {
      const s = document.createElement('button'); s.className = 'swatch small' + (c === color ? ' sel' : '') + (c === '#ffffff' ? ' white' : ''); s.style.setProperty('--c', c);
      s.setAttribute('aria-label', 'Farbe');
      s.addEventListener('click', () => { color = c; store.set('bcolor', c); buildColors(); buildPalette(); sfx.pop(); });
      colorsEl.appendChild(s);
    });
  }
  $('#b-clear').addEventListener('click', () => {
    if (!bricks.length) { sfx.soft(); return; }
    askNew('Alles wegräumen und neu bauen?', () => { select(null); [...bricks].forEach(removeBrick); save(); sfx.poof(); });
  });
  buildColors(); buildPalette();
  // Auf den leeren Plan tippen: kleines Echo, damit nie nichts passiert
  stage.addEventListener('pointerdown', e => { if (e.target === stage) { sfx.tap(); Confetti.spark(e.clientX, e.clientY, 5); } });
  registerScreen('bauen', { hint: () => bricks.length ? null : { from: paletteEl.children[2], to: stage }, enter() { layout(); }, leave() { select(null); } });
})();
