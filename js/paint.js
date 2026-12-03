'use strict';
/* ================= Malfläche (für Frei malen und Ausmalen) ================= */
class PaintSurface {
  constructor(wrap, { w, h }) {
    this.wrap = wrap; this.W = w; this.H = h;
    this.box = document.createElement('div'); this.box.className = 'paper';
    wrap.appendChild(this.box);
    this.cv = document.createElement('canvas'); this.cv.className = 'layer';
    this.over = document.createElement('canvas'); this.over.className = 'layer';
    this.box.append(this.cv, this.over);
    this.ctx = this.cv.getContext('2d'); this.octx = this.over.getContext('2d');
    this.ops = []; this.cur = null; this.pid = null; this.lastPen = 0;
    this.color = '#ff5d8f'; this.sizeIdx = 1; this.tool = 'brush';
    this.paths = null; this.dashed = false; this.mask = null;
    this.onChange = null;
    new ResizeObserver(() => this.layout()).observe(wrap);
    this.bind();
  }
  get size() { return [0.007, 0.016, 0.034][this.sizeIdx] * this.W; }
  layout() {
    const r = this.wrap.getBoundingClientRect();
    if (r.width < 10 || r.height < 10) return;
    const s = Math.min((r.width - 16) / this.W, (r.height - 16) / this.H);
    const cw = Math.floor(this.W * s), ch = Math.floor(this.H * s);
    this.box.style.width = cw + 'px'; this.box.style.height = ch + 'px';
    const dpr = Math.min(devicePixelRatio || 1, 2);
    this.pxs = s * dpr;
    for (const c of [this.cv, this.over]) { c.width = Math.round(cw * dpr); c.height = Math.round(ch * dpr); }
    this.redraw(); this.drawOverlay();
  }
  pt(e) {
    const r = this.over.getBoundingClientRect();
    return [(e.clientX - r.left) / r.width * this.W, (e.clientY - r.top) / r.height * this.H];
  }
  pr(e) { return e.pointerType === 'pen' && e.pressure > 0 ? 0.35 + e.pressure * 1.3 : 1; }
  bind() {
    const cv = this.over;
    cv.addEventListener('pointerdown', e => {
      e.preventDefault();
      if (e.pointerType === 'pen') this.lastPen = Date.now();
      else if (e.pointerType === 'touch' && Date.now() - this.lastPen < 1200) return; // Handballen ignorieren
      if (this.cur) return;
      const [x, y] = this.pt(e);
      if (this.tool === 'fill') { this.fillAt(x, y); return; }
      try { cv.setPointerCapture(e.pointerId); } catch (_) {}
      this.pid = e.pointerId;
      this.cur = { t: 's', c: this.color, w: this.size, e: this.tool === 'eraser', p: [x, y, this.pr(e)] };
      this.ops.push(this.cur);
      this.drawStroke(this.cur, 0);
    });
    cv.addEventListener('pointermove', e => {
      if (!this.cur || e.pointerId !== this.pid) return;
      if (e.pointerType === 'pen') this.lastPen = Date.now();
      const evs = e.getCoalescedEvents ? e.getCoalescedEvents() : [e];
      const from = this.cur.p.length / 3;
      for (const ev of (evs.length ? evs : [e])) { const [x, y] = this.pt(ev); this.cur.p.push(x, y, this.pr(ev)); }
      this.drawStroke(this.cur, from);
    });
    const end = e => {
      if (!this.cur || e.pointerId !== this.pid) return;
      this.cur = null; this.pid = null; this.changed();
    };
    cv.addEventListener('pointerup', end); cv.addEventListener('pointercancel', end);
  }
  changed() { if (this.onChange) this.onChange(); }
  setupCtx() { this.ctx.setTransform(this.pxs, 0, 0, this.pxs, 0, 0); }
  drawStroke(op, from) {
    const c = this.ctx; this.setupCtx();
    c.globalCompositeOperation = op.e ? 'destination-out' : 'source-over';
    c.strokeStyle = c.fillStyle = op.c; c.lineCap = 'round'; c.lineJoin = 'round';
    const p = op.p, n = p.length / 3;
    if (n === 1 || from === 0) {
      c.beginPath(); c.arc(p[0], p[1], op.w * p[2] / 2, 0, Math.PI * 2); c.fill();
    }
    for (let i = Math.max(1, from); i < n; i++) {
      c.lineWidth = op.w * (p[i * 3 - 1] + p[i * 3 + 2]) / 2;
      c.beginPath(); c.moveTo(p[i * 3 - 3], p[i * 3 - 2]); c.lineTo(p[i * 3], p[i * 3 + 1]); c.stroke();
    }
    c.globalCompositeOperation = 'source-over';
  }
  redraw() {
    if (!this.pxs) return;
    const c = this.ctx;
    c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, this.cv.width, this.cv.height);
    let start = 0;
    for (let i = this.ops.length - 1; i >= 0; i--) if (this.ops[i].t === 'clear') { start = i + 1; break; }
    for (let i = start; i < this.ops.length; i++) {
      const op = this.ops[i];
      if (op.t === 's') this.drawStroke(op, 0);
      else if (op.t === 'img' && op.img && (op.img.complete !== false)) { this.setupCtx(); c.drawImage(op.img, op.x, op.y, op.w, op.h); }
    }
  }
  undo() {
    if (!this.ops.length) { sfx.soft(); return; }
    this.ops.pop(); this.redraw(); sfx.pop(); this.changed();
  }
  clear() {
    if (!this.ops.length || this.ops[this.ops.length - 1].t === 'clear') return;
    this.ops.push({ t: 'clear' }); this.redraw(); sfx.poof(); this.changed();
  }
  isEmpty() {
    for (let i = this.ops.length - 1; i >= 0; i--) { if (this.ops[i].t === 'clear') return true; return false; }
    return true;
  }
  /* Vorlage (Umrisse) */
  setTemplate(paths) {
    this.paths = paths ? paths.map(d => new Path2D(d)) : null;
    this.mask = null;
    if (paths) {
      const m = document.createElement('canvas'); m.width = this.W; m.height = this.H;
      const mc = m.getContext('2d');
      mc.lineWidth = 12; mc.lineCap = 'round'; mc.lineJoin = 'round'; mc.strokeStyle = '#000';
      for (const p of this.paths) mc.stroke(p);
      const d = mc.getImageData(0, 0, this.W, this.H).data;
      const mask = new Uint8Array(this.W * this.H);
      for (let i = 0; i < mask.length; i++) mask[i] = d[i * 4 + 3] > 60 ? 1 : 0;
      this.mask = mask;
    }
    this.drawOverlay();
  }
  drawOverlay() {
    const c = this.octx; if (!this.pxs) return;
    c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, this.over.width, this.over.height);
    if (!this.paths) return;
    c.setTransform(this.pxs, 0, 0, this.pxs, 0, 0);
    c.lineCap = 'round'; c.lineJoin = 'round';
    if (this.dashed) { c.setLineDash([0.1, 24]); c.lineWidth = 15; c.strokeStyle = '#6b5a7a'; }
    else { c.setLineDash([]); c.lineWidth = 10; c.strokeStyle = '#3d3348'; }
    for (const p of this.paths) c.stroke(p);
    c.setLineDash([]);
  }
  /* Farbeimer: füllt die Fläche zwischen den Umrisslinien */
  fillAt(x, y) {
    if (!this.mask) return;
    const W = this.W, H = this.H, mask = this.mask;
    let sx = Math.round(x), sy = Math.round(y);
    if (sx < 0 || sy < 0 || sx >= W || sy >= H) return;
    if (mask[sy * W + sx]) { // auf eine Linie getippt: nächste freie Stelle suchen
      let found = false;
      for (let r = 1; r < 14 && !found; r++) for (let a = 0; a < 16 && !found; a++) {
        const nx = Math.round(sx + Math.cos(a / 16 * Math.PI * 2) * r), ny = Math.round(sy + Math.sin(a / 16 * Math.PI * 2) * r);
        if (nx >= 0 && ny >= 0 && nx < W && ny < H && !mask[ny * W + nx]) { sx = nx; sy = ny; found = true; }
      }
      if (!found) return;
    }
    const seen = new Uint8Array(W * H);
    const stack = [sx, sy];
    let minX = sx, maxX = sx, minY = sy, maxY = sy;
    while (stack.length) {
      const py = stack.pop(), px0 = stack.pop();
      let lx = px0; while (lx > 0 && !mask[py * W + lx - 1] && !seen[py * W + lx - 1]) lx--;
      let rx = px0; while (rx < W - 1 && !mask[py * W + rx + 1] && !seen[py * W + rx + 1]) rx++;
      let upOpen = false, dnOpen = false;
      for (let i = lx; i <= rx; i++) {
        seen[py * W + i] = 1;
        if (py > 0) { const k = (py - 1) * W + i; const ok = !mask[k] && !seen[k]; if (ok && !upOpen) { stack.push(i, py - 1); upOpen = true; } else if (!ok) upOpen = false; }
        if (py < H - 1) { const k = (py + 1) * W + i; const ok = !mask[k] && !seen[k]; if (ok && !dnOpen) { stack.push(i, py + 1); dnOpen = true; } else if (!ok) dnOpen = false; }
      }
      if (lx < minX) minX = lx; if (rx > maxX) maxX = rx; if (py < minY) minY = py; if (py > maxY) maxY = py;
    }
    // etwas unter die Linien ausdehnen, damit keine weißen Ränder bleiben
    minX = Math.max(0, minX - 6); minY = Math.max(0, minY - 6); maxX = Math.min(W - 1, maxX + 6); maxY = Math.min(H - 1, maxY + 6);
    const bw = maxX - minX + 1, bh = maxY - minY + 1;
    const reg = new Uint8Array(bw * bh);
    for (let y2 = 0; y2 < bh; y2++) for (let x2 = 0; x2 < bw; x2++) reg[y2 * bw + x2] = seen[(y2 + minY) * W + x2 + minX];
    for (let pass = 0; pass < 6; pass++) {
      const add = [];
      for (let y2 = 0; y2 < bh; y2++) for (let x2 = 0; x2 < bw; x2++) {
        const k = y2 * bw + x2; if (reg[k]) continue;
        if (!mask[(y2 + minY) * W + x2 + minX]) continue;
        if ((x2 > 0 && reg[k - 1]) || (x2 < bw - 1 && reg[k + 1]) || (y2 > 0 && reg[k - bw]) || (y2 < bh - 1 && reg[k + bw])) add.push(k);
      }
      for (const k of add) reg[k] = 1;
    }
    const can = document.createElement('canvas'); can.width = bw; can.height = bh;
    const cc = can.getContext('2d'); const img = cc.createImageData(bw, bh);
    const col = hexToRgb(this.color);
    for (let i = 0; i < reg.length; i++) if (reg[i]) { img.data[i * 4] = col[0]; img.data[i * 4 + 1] = col[1]; img.data[i * 4 + 2] = col[2]; img.data[i * 4 + 3] = 255; }
    cc.putImageData(img, 0, 0);
    this.ops.push({ t: 'img', img: can, x: minX, y: minY, w: bw, h: bh });
    this.redraw(); sfx.magic(); this.changed();
  }
  /* Zum Speichern: Bild in Logik-Größe */
  flatten(withOverlay) {
    const c = document.createElement('canvas'); c.width = this.W; c.height = this.H;
    const x = c.getContext('2d');
    if (withOverlay !== 'transparent') { x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); }
    x.drawImage(this.cv, 0, 0, c.width, c.height);
    if (withOverlay === true) x.drawImage(this.over, 0, 0, c.width, c.height);
    return c;
  }
  snapshot() { return this.isEmpty() ? null : this.flatten('transparent').toDataURL('image/png'); }
  restore(url) {
    this.ops = [];
    if (!url) { this.redraw(); return; }
    const img = new Image();
    img.onload = () => this.redraw();
    img.src = url;
    this.ops.push({ t: 'img', img, x: 0, y: 0, w: this.W, h: this.H });
  }
}
function hexToRgb(h) { h = h.replace('#', ''); return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)]; }

/* ================= Werkzeugleiste ================= */
const PAINT_COLORS = ['#ff5d8f', '#e63946', '#ff8c1a', '#ffd60a', '#8ac926', '#2a9d4b', '#4cc9f0', '#1d6fe0', '#9b5de5', '#c77dff', '#8d5524', '#ffc8a2', '#222222', '#ffffff'];
function buildPaintBar(bar, surf, { fill = false } = {}) {
  bar.innerHTML = '';
  const g1 = document.createElement('div'); g1.className = 'group';
  const g2 = document.createElement('div'); g2.className = 'group';
  const g3 = document.createElement('div'); g3.className = 'group colors';
  const toolBtns = {};
  const mk = (icon, label) => { const b = document.createElement('button'); b.className = 'btn tool'; b.setAttribute('aria-label', label); b.innerHTML = ICON[icon]; return b; };
  const setTool = (t, silent) => {
    surf.tool = t;
    for (const k in toolBtns) toolBtns[k].classList.toggle('sel', k === t);
    if (!silent) { sfx.tap(); }
  };
  toolBtns.brush = mk('brush', 'Pinsel');
  if (fill) toolBtns.fill = mk('bucket', 'Farbeimer');
  toolBtns.eraser = mk('eraser', 'Radiergummi');
  for (const k in toolBtns) { toolBtns[k].addEventListener('click', () => setTool(k)); g1.appendChild(toolBtns[k]); }
  const sizeBtns = [0, 1, 2].map(i => {
    const b = document.createElement('button'); b.className = 'btn size'; b.setAttribute('aria-label', 'Stiftgröße ' + (i + 1));
    b.innerHTML = `<i style="width:${[10, 20, 34][i]}px;height:${[10, 20, 34][i]}px"></i>`;
    b.addEventListener('click', () => { surf.sizeIdx = i; sizeBtns.forEach((x, j) => x.classList.toggle('sel', j === i)); sfx.tap(); if (surf.tool === 'fill') setTool('brush', true); });
    g2.appendChild(b); return b;
  });
  sizeBtns[surf.sizeIdx].classList.add('sel');
  const sw = PAINT_COLORS.map(col => {
    const b = document.createElement('button'); b.className = 'swatch'; b.style.setProperty('--c', col);
    b.setAttribute('aria-label', 'Farbe');
    b.addEventListener('click', () => {
      surf.color = col; sw.forEach(x => x.classList.toggle('sel', x === b));
      bar.style.setProperty('--cur', col); sfx.pop();
      if (surf.tool === 'eraser') setTool(fill ? 'fill' : 'brush', true);
    });
    g3.appendChild(b); return b;
  });
  sw[PAINT_COLORS.indexOf(surf.color)].classList.add('sel');
  bar.style.setProperty('--cur', surf.color);
  bar.append(g1, g2, g3);
  setTool(fill ? 'fill' : 'brush', true);
}

/* ================= Vorlagen zum Ausmalen (selbst gezeichnet) ================= */
const T = {
  c: (cx, cy, r) => `M${cx - r} ${cy}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`,
  e: (cx, cy, rx, ry, rot = 0) => {
    const a = rot * Math.PI / 180, ux = Math.cos(a) * rx, uy = Math.sin(a) * rx;
    return `M${cx + ux} ${cy + uy}A${rx} ${ry} ${rot} 1 0 ${cx - ux} ${cy - uy}A${rx} ${ry} ${rot} 1 0 ${cx + ux} ${cy + uy}Z`;
  },
  r: (x, y, w, h) => `M${x} ${y}h${w}v${h}h${-w}Z`,
  rr: (x, y, w, h, q) => `M${x + q} ${y}h${w - 2 * q}q${q} 0 ${q} ${q}v${h - 2 * q}q0 ${q} ${-q} ${q}h${-(w - 2 * q)}q${-q} 0 ${-q} ${-q}v${-(h - 2 * q)}q0 ${-q} ${q} ${-q}Z`,
  p: (...pts) => 'M' + pts.reduce((s, v, i) => s + (i % 2 ? ',' + v : (i ? 'L' : '') + v), '') + 'Z',
  l: (x1, y1, x2, y2) => `M${x1} ${y1}L${x2} ${y2}`,
  star: (cx, cy, R, r, n = 5) => { const pts = []; for (let i = 0; i < n * 2; i++) { const a = i * Math.PI / n - Math.PI / 2, rr = i % 2 ? r : R; pts.push(Math.round(cx + Math.cos(a) * rr), Math.round(cy + Math.sin(a) * rr)); } return T.p(...pts); }
};
const TEMPLATES = [
  { name: 'Herz', say: 'Ein Herz', paths: [
    'M500 860C150 610 90 360 240 250C370 160 470 250 500 330C530 250 630 160 760 250C910 360 850 610 500 860Z',
    'M500 760C300 610 250 450 330 380C390 330 450 380 470 420', T.c(690, 360, 30), T.c(320, 560, 22)] },
  { name: 'Stern', say: 'Ein Stern', paths: [T.star(500, 530, 410, 175), T.star(500, 530, 160, 70), T.c(150, 150, 24), T.c(860, 170, 30), T.c(830, 880, 22)] },
  { name: 'Sonne', say: 'Die Sonne', paths: (() => {
    const p = [T.c(500, 500, 190), T.c(430, 455, 24), T.c(570, 455, 24), 'M405 545Q500 640 595 545', T.c(380, 530, 22), T.c(620, 530, 22)];
    for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4, b = 0.22; p.push(T.p(Math.round(500 + Math.cos(a - b) * 230), Math.round(500 + Math.sin(a - b) * 230), Math.round(500 + Math.cos(a) * 410), Math.round(500 + Math.sin(a) * 410), Math.round(500 + Math.cos(a + b) * 230), Math.round(500 + Math.sin(a + b) * 230))); }
    return p; })() },
  { name: 'Haus', say: 'Ein Haus', paths: [T.r(250, 450, 500, 400), T.p(190, 455, 500, 170, 810, 455), T.p(640, 307, 640, 205, 715, 205, 715, 376),
    T.rr(440, 650, 120, 200, 18), T.c(535, 755, 10), T.r(295, 515, 115, 110), T.l(352, 515, 352, 625), T.l(295, 570, 410, 570), T.r(590, 515, 115, 110), T.l(647, 515, 647, 625), T.l(590, 570, 705, 570),
    T.c(500, 350, 45), 'M60 850H940', 'M100 850Q120 800 150 850', 'M820 850Q850 790 880 850'] },
  { name: 'Blume', say: 'Eine Blume', paths: (() => {
    const p = []; for (let k = 0; k < 6; k++) { const a = k * Math.PI / 3; p.push(T.c(Math.round(500 + Math.cos(a) * 140), Math.round(330 + Math.sin(a) * 140), 92)); }
    p.push(T.c(500, 330, 88), T.r(485, 418, 30, 462), 'M485 700Q360 590 290 680Q380 770 485 700Z', 'M515 610Q640 510 712 595Q630 680 515 610Z', 'M200 880H800', T.c(475, 315, 14), T.c(525, 315, 14), 'M470 355Q500 380 530 355');
    return p; })() },
  { name: 'Fisch', say: 'Ein Fisch', paths: [T.e(450, 500, 280, 180), T.p(700, 500, 890, 335, 890, 665), T.c(320, 450, 34), T.c(328, 452, 12), 'M185 525Q215 548 245 530',
    'M420 330Q500 220 590 340', 'M400 400Q355 500 400 600', 'M520 590Q560 680 620 650', T.c(150, 300, 26), T.c(105, 210, 18), T.c(150, 140, 12)] },
  { name: 'Tannenbaum', say: 'Ein Tannenbaum', paths: [T.p(500, 200, 650, 390, 590, 390, 720, 590, 630, 590, 790, 800, 210, 800, 370, 590, 280, 590, 410, 390, 350, 390),
    T.star(500, 135, 78, 33), T.r(450, 800, 100, 110), T.c(455, 470, 28), T.c(565, 520, 28), T.c(395, 700, 30), T.c(610, 715, 30), T.c(500, 640, 26), 'M330 690Q500 760 660 680'] },
  { name: 'Auto', say: 'Ein Auto', paths: ['M120 620L120 500Q130 470 170 465L300 455L380 330Q395 310 420 310L640 310Q665 310 680 330L770 455L860 470Q890 478 890 510L890 620Z',
    T.p(330, 455, 405, 345, 510, 345, 510, 455), T.p(550, 455, 550, 345, 640, 345, 715, 455), T.c(280, 630, 85), T.c(720, 630, 85), T.c(280, 630, 32), T.c(720, 630, 32),
    T.e(855, 525, 22, 30), T.l(530, 470, 530, 600), T.r(560, 490, 50, 14), 'M60 715H940'] },
  { name: 'Schneemann', say: 'Ein Schneemann', paths: [T.c(500, 720, 190), T.c(500, 435, 140), T.c(500, 215, 100), T.r(420, 55, 160, 80), T.r(375, 135, 250, 28),
    T.c(465, 200, 14), T.c(535, 200, 14), T.p(500, 228, 610, 250, 500, 266), 'M460 285Q500 305 540 285', T.c(500, 400, 18), T.c(500, 470, 18), T.c(500, 690, 22),
    'M375 420L225 315', 'M255 336L215 352', 'M625 420L775 315', 'M745 336L785 352', 'M410 330Q500 370 590 330L600 360Q500 400 400 360Z'] },
  { name: 'Schmetterling', say: 'Ein Schmetterling', paths: [T.e(340, 385, 165, 125, -30), T.e(660, 385, 165, 125, 30), T.e(365, 635, 120, 95, 25), T.e(635, 635, 120, 95, -25),
    T.e(500, 510, 34, 210), 'M490 310Q450 220 395 200', 'M510 310Q550 220 605 200', T.c(395, 200, 16), T.c(605, 200, 16), T.c(320, 385, 45), T.c(680, 385, 45), T.c(360, 640, 30), T.c(640, 640, 30)] },
  { name: 'Rakete', say: 'Eine Rakete', paths: ['M500 110Q645 260 622 650L378 650Q355 260 500 110Z', T.c(500, 380, 62), T.c(500, 380, 40), T.p(385, 500, 255, 705, 380, 655), T.p(615, 500, 745, 705, 620, 655),
    T.r(420, 650, 160, 42), 'M430 692Q445 805 500 895Q555 805 570 692Z', 'M410 230H590', T.star(180, 260, 50, 22), T.star(830, 480, 40, 18), T.c(170, 700, 16), T.c(820, 180, 12)] },
  { name: 'Katze', say: 'Eine Katze', paths: [T.c(500, 560, 260), T.p(285, 420, 300, 150, 450, 305), T.p(715, 420, 700, 150, 550, 305), T.p(320, 380, 325, 220, 410, 310), T.p(680, 380, 675, 220, 590, 310),
    T.e(410, 520, 40, 55), T.e(590, 520, 40, 55), T.c(418, 530, 15), T.c(598, 530, 15), T.p(468, 618, 532, 618, 500, 652), 'M500 652Q482 705 440 688', 'M500 652Q518 705 560 688',
    'M378 640L200 610', 'M378 670L200 685', 'M622 640L800 610', 'M622 670L800 685'] },
  { name: 'Regenbogen', say: 'Ein Regenbogen', paths: ['M100 700A400 400 0 0 1 900 700', 'M170 700A330 330 0 0 1 830 700', 'M240 700A260 260 0 0 1 760 700', 'M310 700A190 190 0 0 1 690 700', 'M100 700H310', 'M690 700H900',
    'M60 760Q60 660 160 680Q190 600 280 650Q350 640 340 720Q360 790 280 790H110Q60 790 60 760Z', 'M660 760Q660 660 760 680Q790 600 880 650Q950 640 940 720Q960 790 880 790H710Q660 790 660 760Z', T.c(820, 180, 70)] },
  { name: 'Einhorn', say: 'Ein Einhorn', paths: ['M330 860L330 640Q250 600 260 500Q270 380 400 340L440 250Q500 180 560 250L640 430Q690 520 650 560Q610 600 560 560L520 520Q490 600 560 860Z',
    T.p(470, 225, 505, 60, 535, 230), 'M480 175L525 160', 'M490 120L520 110', T.p(420, 290, 400, 200, 465, 255), T.e(560, 400, 22, 28), T.c(610, 520, 10),
    'M440 255Q360 280 330 360Q300 440 330 520Q290 480 300 400Q250 430 260 520Q220 440 270 360Q300 290 400 250Z', 'M560 560Q575 580 600 575', T.star(800, 250, 55, 24), T.star(160, 200, 40, 17), T.c(780, 700, 18), T.c(170, 760, 14)] },
  { name: 'Puppe', say: 'Eine Puppe', paths: [T.c(500, 235, 110), T.c(365, 245, 48), T.c(635, 245, 48), T.p(330, 180, 300, 150, 300, 215), T.p(670, 180, 700, 150, 700, 215),
    'M392 205Q500 85 608 205Q560 165 500 178Q440 165 392 205Z', T.c(460, 235, 14), T.c(540, 235, 14), 'M462 282Q500 310 538 282', T.c(430, 272, 16), T.c(570, 272, 16),
    T.r(478, 343, 44, 30), 'M430 372L570 372L705 735Q500 790 295 735Z', 'M420 400Q500 440 580 400', T.c(500, 520, 26), 'M330 650Q500 700 670 650',
    'M440 390L330 560', 'M560 390L670 560', T.c(325, 572, 22), T.c(675, 572, 22), T.r(440, 755, 36, 105), T.r(524, 755, 36, 105), T.e(445, 875, 45, 24), T.e(555, 875, 45, 24),
    T.star(170, 170, 45, 20), T.star(840, 820, 40, 17)] },
  { name: 'Dino', say: 'Ein Dino', paths: ['M300 520Q230 380 240 250Q245 170 320 165Q400 165 395 240Q385 320 420 440Q520 400 650 440Q760 470 850 560Q930 620 960 610Q920 680 820 650L780 640Q770 700 760 820L690 820L680 700Q600 720 520 700L510 820L440 820L430 690Q330 650 300 520Z',
    T.c(320, 220, 16), 'M280 268Q310 290 345 272', T.p(455, 430, 490, 365, 525, 418), T.p(555, 418, 595, 350, 630, 428), T.p(660, 445, 705, 385, 730, 478), T.p(750, 490, 795, 440, 805, 530),
    T.c(560, 560, 32), T.c(660, 600, 26), T.c(470, 600, 22), 'M60 820H940', 'M120 820Q140 760 170 820', T.c(130, 160, 60)] },
  { name: 'Krone', say: 'Eine Krone', paths: ['M250 700L225 330L370 480L500 265L630 480L775 330L750 700Z', T.r(250, 700, 500, 95), T.c(225, 305, 28), T.c(500, 238, 30), T.c(775, 305, 28),
    T.c(500, 560, 48), 'M380 600L400 650L360 650Z', 'M620 600L640 650L600 650Z', T.c(330, 748, 22), T.c(500, 748, 22), T.c(670, 748, 22), T.star(130, 170, 50, 22), T.star(860, 160, 45, 20)] }
];

/* ================= Bildschirm: Frei malen ================= */
(() => {
  const wrap = $('#m-wrap');
  const surf = new PaintSurface(wrap, { w: 1600, h: 1100 });
  buildPaintBar($('#m-bar'), surf);
  const persist = () => { const s = surf.snapshot(); if (s) store.set('malen', s); else store.del('malen'); };
  surf.restore(store.get('malen', null));
  let saveT = null;
  surf.onChange = () => { clearTimeout(saveT); saveT = setTimeout(persist, 1500); };
  $('#m-undo').addEventListener('click', () => surf.undo());
  $('#m-clear').addEventListener('click', () => surf.clear());
  makeHold($('#m-save'), () => { sfx.magic(); saveCanvasImage(surf.flatten(false), 'Lotta-Bild'); });
  registerScreen('malen', { enter() { surf.layout(); }, leave() { clearTimeout(saveT); persist(); } });
  addEventListener('pagehide', persist);
  document.addEventListener('visibilitychange', () => { if (document.hidden && currentScreen === 'malen') persist(); });
})();

/* ================= Bildschirm: Ausmalen / Nachmalen ================= */
(() => {
  const wrap = $('#t-wrap'), picker = $('#t-picker'), grid = $('#t-grid');
  const surf = new PaintSurface(wrap, { w: 1000, h: 1000 });
  surf.color = '#ffd60a';
  buildPaintBar($('#t-bar'), surf, { fill: true });
  let tpl = null;
  surf.dashed = store.get('dashed', false);
  const key = () => 'tpl.' + tpl.name;
  const persist = () => { if (!tpl) return; const s = surf.snapshot(); if (s) store.set(key(), s); else store.del(key()); };
  let saveT = null;
  surf.onChange = () => { clearTimeout(saveT); saveT = setTimeout(persist, 1500); };

  TEMPLATES.forEach((t, i) => {
    const b = document.createElement('button'); b.className = 'thumb';
    b.style.setProperty('--hue', (i * 47 + 320) % 360);
    b.innerHTML = `<svg viewBox="0 0 1000 1000"><g fill="none" stroke="#3d3348" stroke-width="26" stroke-linecap="round" stroke-linejoin="round">${t.paths.map(d => `<path d="${d}"/>`).join('')}</g></svg>`;
    b.addEventListener('click', () => choose(t));
    grid.appendChild(b);
  });
  function choose(t) {
    if (tpl) persist();
    tpl = t; store.set('tplLast', t.name);
    surf.setTemplate(t.paths);
    surf.restore(store.get(key(), null));
    picker.classList.remove('show');
    sfx.magic(); say(t.say);
  }
  function openPicker() { picker.classList.add('show'); sfx.pop(); }
  const dotsBtn = $('#t-dots');
  const updDots = () => { dotsBtn.innerHTML = surf.dashed ? ICON.line : ICON.dots; };
  updDots();
  dotsBtn.addEventListener('click', () => { surf.dashed = !surf.dashed; store.set('dashed', surf.dashed); updDots(); surf.drawOverlay(); sfx.pop(); });
  $('#t-pick').addEventListener('click', openPicker);
  $('#t-undo').addEventListener('click', () => surf.undo());
  $('#t-clear').addEventListener('click', () => surf.clear());
  makeHold($('#t-save'), () => { sfx.magic(); saveCanvasImage(surf.flatten(true), 'Lotta-' + (tpl ? tpl.name : 'Bild')); });
  registerScreen('ausmalen', {
    enter() {
      surf.layout();
      if (!tpl) {
        const last = TEMPLATES.find(t => t.name === store.get('tplLast', ''));
        if (last) choose(last); else openPicker();
      }
    },
    leave() { clearTimeout(saveT); persist(); }
  });
  addEventListener('pagehide', persist);
})();
