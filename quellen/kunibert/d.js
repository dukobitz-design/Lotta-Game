
/* ---------- Figuren ---------- */
class Actor {
  constructor(html, pos, o = {}) {
    this.g = el(html, o.par || acts); this.pos = pos; this.o = o; this.r = o.r || 78; this.ph = rnd(0, 6); this.sq = 0; this.sv = 0; this.rot = 0; this.op = 1; this.k = 1;
    this.wf = this.g.querySelector('.wF'); this.wb = this.g.querySelector('.wB'); this.ears = this.g.querySelector('.ea'); this.l1 = this.g.querySelector('.l1'); this.l2 = this.g.querySelector('.l2'); this.ey = this.g.querySelectorAll('.ey'); this.tail = this.g.querySelector('.tail');
    this.shiver = 0; this.air = 0; this.bl = rnd(1, 4); this.c = { ...pos() }; list.push(this); this.draw(0, 0);
  }
  /* Bewegt sich in dur Sekunden zu einem Ziel, das auch beim Drehen des Geräts stimmt. */
  to(goal, dur = .7, { arc = 0, e = ease.io, then, spin = 0 } = {}) { if (calm()) spin = 0; this.tw = { a: { ...this.c }, goal, t: 0, dur, arc, e, then, spin }; this.pos = goal; return this; }
  hop(v = 4) { this.sv = v * (calm() ? .4 : 1); }
  draw(dt, t) {
    const w = this.tw;
    if (this.held) { this.c.x = lerp(this.c.x, this.held.x, Math.min(1, dt * 22)); this.c.y = lerp(this.c.y, this.held.y, Math.min(1, dt * 22)); this.rot = lerp(this.rot, 0, .2); }
    else if (w) { w.t += dt / w.dur; const u = Math.min(1, w.t), q = w.goal(), k = w.e(u); this.c = { x: lerp(w.a.x, q.x, k), y: lerp(w.a.y, q.y, k) - Math.sin(Math.PI * u) * w.arc, s: lerp(w.a.s || 1, q.s || 1, k), f: w.keepF ? w.a.f : q.x < w.a.x - 30 && this.o.turn ? -1 : 1 }; this.rot = w.spin * k; if (u >= 1) { this.tw = null; this.rot = 0; this.c = { ...q }; this.sv = -2.200; if (w.then) w.then(); } }
    else { const q = this.pos(); this.c = { ...q }; }
    this.sv += (-this.sq * 190 - this.sv * 11) * dt; this.sq = clamp(this.sq + this.sv * dt, -.4, .4);
    const m = calm() ? .35 : 1, c = this.c, mv = !!w || !!this.held; let dx = 0, dy = 0, r = this.rot;
    if (this.shiver) { dx = Math.sin(t * 34 + this.ph) * 2.600 * this.shiver * m; r += Math.sin(t * 3 + this.ph) * 3 * this.shiver * m; }
    if (this.o.fly) { dy = Math.sin(t * 2.400 + this.ph) * 9 * m; } else if (!mv) { dy = 0; }
    if (this.idle) { const i = this.idle(t); dx += i.x || 0; dy += i.y || 0; r += i.r || 0; }
    const br = Math.sin(t * 2.100 + this.ph) * .014 * m;
    this.g.setAttribute('transform', `translate(${(c.x + dx).toFixed(1)} ${(c.y + dy).toFixed(1)}) rotate(${r.toFixed(1)}) scale(${((c.f || 1) * (c.s || 1) * this.k * (1 + this.sq - br)).toFixed(3)} ${((c.s || 1) * this.k * (1 - this.sq + br)).toFixed(3)})`);
    if (this.wf) { const hum = this.o.hum, fl = hum ? Math.sin(t * (calm() ? 14 : 46)) * 34 : (mv || this.flap) ? Math.sin(t * 22) * 46 - 30 : Math.sin(t * 1.500 + this.ph) * 3, p = hum ? '4 -8' : '28 -56', p2 = hum ? '0 -8' : '-28 -56'; this.wf.setAttribute('transform', `rotate(${fl.toFixed(1)} ${p})`); this.wb.setAttribute('transform', `rotate(${(-fl).toFixed(1)} ${p2})`); }
    if (this.ears) this.ears.setAttribute('transform', `rotate(${(Math.sin(t * (this.shiver ? 9 : 1.300) + this.ph) * (this.shiver ? 7 : 2.500) * m + this.shiver * 16).toFixed(1)} 0 -104)`);
    if (this.tail) this.tail.setAttribute('transform', `rotate(${(Math.sin(t * (mv ? 16 : 1.800) + this.ph) * (mv ? 14 : 6) * m).toFixed(1)} -44 -18)`);
    if (this.l1) { const a = mv ? Math.sin(t * 26) * 34 : 0; this.l1.setAttribute('transform', `rotate(${a.toFixed(1)} -6 -46)`); this.l2.setAttribute('transform', `rotate(${(-a).toFixed(1)} 10 -46)`); }
    this.bl -= dt; const sh = this.bl < 0; if (this.bl < -.13) this.bl = rnd(2, 6); if (sh !== this.sh) { this.sh = sh; this.ey.forEach(e => { e.style.display = sh ? 'none' : ''; }); }
  }
  hide() { this.g.style.display = 'none'; this.dead = true; }
}
let list = [];
defs();
function defs() { const d = document.createElementNS(NS, 'defs'); d.innerHTML = '<clipPath id="cl"><path d="M381 640H453V740A36 41 0 0 1 381 740Z"/></clipPath><clipPath id="cm"><path d="M377 559Q417 567 457 559C456 598 440 620 417 620 394 620 378 598 377 559Z"/></clipPath>'; stage.prepend(d); }

/* Kunibert selbst. Zeichnung in eigenen Koordinaten, Fuß bei (417, 868). */
const K = {
  mood: '', look: null, sq: 0, sv: 0, wave: 0, lean: 0, hatOn: true, bl: 3, t: 0, sleepy: false,
  build() { this.g = el(cactus(), back); const q = s => this.g.querySelector(s); Object.assign(this, { all: q('.Kall'), bd: q('.body'), aL: q('.aL'), aR: q('.aR'), hat: q('.hat'), mouth: q('.mouth'), pu: q('.pu'), open: q('.open'), shut: q('.shut'), slee: q('.slee'), brow: q('.brow'), blu: q('.blu'), owlIn: q('.owlIn'), shade: q('.shade') }); this.blu.innerHTML = BLOSSOM; this.owlIn.innerHTML = `<g transform="translate(417 800)">${OWL}</g>`; this.bloom(mem.get('bluete', false) ? 1 : 0); this.set('smile'); this.owl(true); },
  pos: () => ({ x: W / 2, y: H * .8, s: .8 }),
  at() { return this.pos(); },
  pt(x, y) { const p = this.pos(); return { x: p.x + (x - 417) * p.s, y: p.y + (y - 868) * p.s }; },
  bloom(k) { this.bk = k; this.blu.setAttribute('transform', `translate(243 452) scale(${k.toFixed(3)}) rotate(${(k * 60 - 60).toFixed(1)})`); this.blu.style.display = k ? '' : 'none'; },
  owl(v) { this.owlOn = v; this.owlIn.style.display = v ? '' : 'none'; },
  hatV(v) { this.hatOn = v; this.hat.style.display = this.shade.style.display = v ? '' : 'none'; },
  set(m) { if (m === this.mood) return; this.mood = m; const mo = m === 'laugh' || m === 'close' ? 'smile' : m; this.mouth.innerHTML = (MOUTH[mo] || MOUTH.smile).replace('class="mo"', 'fill="#7a2c38" class="ol" stroke-width="5"').replace('class="ln"', 'fill="none" class="ol" stroke-width="7"') + (mo === 'smile' ? '<ellipse cx="417" cy="618" rx="25" ry="16" fill="#ff7a90" clip-path="url(#cm)"/>' : '');
    this.eyes(m === 'laugh' ? 'shut' : m === 'yawn' || m === 'close' ? 'slee' : 'open'); this.brow.setAttribute('transform', m === 'o' ? 'translate(0 -14)' : ''); },
  eyes(e) { this.ee = e; this.bs = false; for (const k of ['open', 'shut', 'slee']) this[k].style.display = k === e ? '' : 'none'; },
  jump(v = 3) { this.sv = v * (calm() ? .4 : 1); },
  giggle(ms = 1300) { this.set('laugh'); this.jump(4); this.gig = 1; snd.giggle(); wait(ms, () => { this.gig = 0; if (this.mood === 'laugh') this.set('smile'); }); },
  draw(dt, t) {
    const p = this.pos(), m = calm() ? .35 : 1; this.sv += (-this.sq * 170 - this.sv * 9) * dt; this.sq = clamp(this.sq + this.sv * dt, -.2, .2);
    const br = Math.sin(t * 1.700) * .008 * m, sway = Math.sin(t * .9) * .7 * m + this.lean * (2.500 + Math.sin(t * 5) * 1.200 * m) + (this.gig ? Math.sin(t * 30) * 1.600 * m : 0);
    this.g.setAttribute('transform', `translate(${p.x.toFixed(1)} ${p.y.toFixed(1)}) rotate(${sway.toFixed(2)}) scale(${(p.s * (1 + this.sq - br)).toFixed(4)} ${(p.s * (1 - this.sq + br)).toFixed(4)}) translate(-417 -868)`);
    const wv = this.wave > 0 ? Math.sin(t * 9) * 13 - 9 : Math.sin(t * 1.300) * 2; if (this.wave > 0) this.wave -= dt;
    this.aR.setAttribute('transform', `rotate(${(wv * m).toFixed(1)} 500 540)`); this.aL.setAttribute('transform', `rotate(${(Math.sin(t * 1.100 + 1) * 1.800 * m - this.lean * 3).toFixed(1)} 335 620)`);
    if (this.hatOn) this.hat.setAttribute('transform', `translate(0 ${(-this.sq * 90 + Math.max(0, this.sv) * -1.500).toFixed(1)}) rotate(${(Math.sin(t * 1.200) * .8 * m + this.lean * Math.sin(t * 11) * 2 * m).toFixed(1)} 417 370)`);
    let lx = Math.sin(t * .5) * 5, ly = 0; if (this.look) { const c = this.pt(417, 500), a = this.look.x - c.x, b = this.look.y - c.y, d = Math.hypot(a, b) || 1, q = Math.min(1, d / 120); lx = a / d * 13 * q - 3; ly = b / d * 16 * q - 4; }
    this.px = lerp(this.px || 0, lx, Math.min(1, dt * 9)); this.py = lerp(this.py || 0, ly, Math.min(1, dt * 9)); this.pu.setAttribute('transform', `translate(${this.px.toFixed(1)} ${this.py.toFixed(1)})`);
    this.bl -= dt; if (this.ee === 'open') { const b = this.bl < 0; if (this.bl < -.14) this.bl = rnd(2.500, 5.500); if (b !== this.bs) { this.bs = b; this.open.style.display = b ? 'none' : ''; this.slee.style.display = b ? '' : 'none'; } }
    const mk = talking && (this.mood === 'smile' || this.mood === 'soft' || this.mood === 'o') ? .62 + Math.abs(Math.sin(t * 11)) * .42 : 1; this.mk = lerp(this.mk || 1, mk, .5); this.mouth.setAttribute('transform', `translate(0 ${(562 * (1 - this.mk)).toFixed(1)}) scale(1 ${this.mk.toFixed(3)})`);
  }
};
K.build();

/* ---------- Glitzer: kleine Sterne über allem ---------- */
const px = p => ({ x: p.x * K1, y: p.y * K1 });
function sparkle(p, n = 10, big = 1) {
  if (calm()) n = Math.ceil(n / 3); const q = px(p), cols = ['#ffd94f', '#fff', '#ff8fb0', '#7fd6f0', '#ffb35c'];
  for (let i = 0; i < n; i++) {
    const s = document.createElementNS(NS, 'svg'), r = rnd(16, 34) * big, a = i / n * 6.283 + rnd(-.3, .3), d = rnd(60, 170) * big * (calm() ? .4 : 1);
    s.setAttribute('viewBox', '-26 -26 52 52'); s.setAttribute('width', r); s.setAttribute('height', r); s.innerHTML = `<path d="${starPath(21, .44)}" fill="${cols[i % 5]}" stroke="#1d3a2a" stroke-width="4" stroke-linejoin="round"/>`; $('#fx').appendChild(s);
    const x = q.x - r / 2, y = q.y - r / 2, X = x + Math.cos(a) * d, Y = y + Math.sin(a) * d, A = s.animate([{ transform: `translate(${x}px,${y}px) scale(.2)`, opacity: 1 }, { transform: `translate(${X}px,${Y}px) scale(1.100) rotate(${rnd(-90, 90)}deg)`, opacity: 1, offset: .55 }, { transform: `translate(${X}px,${Y + 70 * big}px) scale(.3) rotate(${rnd(-160, 160)}deg)`, opacity: 0 }], { duration: rnd(900, 1500), easing: 'cubic-bezier(.2,.7,.4,1)' });
    A.onfinish = () => s.remove();
  }
}
const party = () => { snd.joy(); K.jump(5); [[.5, .35], [.22, .45], [.78, .45]].forEach((p, i) => wait(i * 220, () => sparkle({ x: W * p[0], y: H * p[1] }, 14, 1.300))); list.forEach((a, i) => { if (!a.o.still) wait(i * 90, () => a.hop(5)); }); };
const LOB = ['Super gemacht!', 'Toll!', 'Das hast du fein gemacht!', 'Prima!', 'Juhu, geschafft!'];

/* ---------- Finger: jeder Finger nimmt die nächste Figur, auch wenn er knapp daneben liegt ---------- */
const fingers = new Map(); let lastTouch = performance.now(), hints = 0;
const at = e => ({ x: e.clientX / K1, y: e.clientY / K1 });
stage.addEventListener('pointerdown', e => {
  if (e.button > 0) return; lastTouch = performance.now(); unhint(); const p = at(e); let b = null, bd = 1e9;
  for (const a of list) if (a.tap && !a.dead) { const d = Math.hypot(p.x - a.c.x, p.y - (a.c.y - (a.o.cy || 0) * (a.c.s || 1))) - Math.max(a.r * (a.c.s || 1), 42 / K1); if (d < 24 && d < bd) { bd = d; b = a; } }
  try { stage.setPointerCapture(e.pointerId); } catch (_) {}
  fingers.set(e.pointerId, { a: b, p, p0: p, moved: false }); K.look = p;
  if (b) { snd.tap(); b.hop(3); if (b.down) b.down(p); }
  else if (scene.down && scene.down(p) !== undefined) return;
  else { sparkle(p, 3, .7); note(pick(PENTA) / 2, { d: .4, v: .08 }); const c = K.pt(417, 600), s = K.pos().s; if (Math.abs(p.x - c.x) < 100 * s && Math.abs(p.y - c.y) < 270 * s && !talking && scene.poke) scene.poke(); }
});
stage.addEventListener('pointermove', e => { const f = fingers.get(e.pointerId); if (!f) return; f.p = at(e); K.look = f.p; if (!f.moved && Math.hypot(f.p.x - f.p0.x, f.p.y - f.p0.y) > 16) f.moved = true; if (f.moved && f.a && f.a.drag && !f.a.dead) f.a.drag(f.p); if (scene.move) scene.move(f.p, f); });
const lift = e => { const f = fingers.get(e.pointerId); if (!f) return; fingers.delete(e.pointerId); lastTouch = performance.now(); wait(1500, () => { if (!fingers.size) K.look = null; }); if (f.a && !f.a.dead) { if (f.moved && f.a.drag) f.a.drop(f.p); else if (f.a.tap) f.a.tap(f.p); } if (scene.up) scene.up(f); };
stage.addEventListener('pointerup', lift); stage.addEventListener('pointercancel', lift);

/* Hilfehand */
let handA = null;
function unhint() { if (handA) { handA.cancel(); handA = null; } }
function hint() {
  const h = scene.hint && scene.hint(); lastTouch = performance.now(); if (!h) return; hints++; if (hints % 2 === 1 && last && !talking) say(last, { stay: true });
  const a = px(h.at || h.from || h), b = h.to && px(h.to), T = (p, s) => `translate(${p.x}px,${p.y}px) scale(${s})`;
  handA = $('#hand').animate(b ? [{ transform: T(a, 1.200), opacity: 0 }, { transform: T(a, .95), opacity: 1, offset: .2 }, { transform: T(b, .95), opacity: 1, offset: .8 }, { transform: T(b, 1.200), opacity: 0 }] : [{ transform: T(a, 1.250), opacity: 0 }, { transform: T(a, 1.200), opacity: 1, offset: .2 }, { transform: T(a, .9), opacity: 1, offset: .4 }, { transform: T(a, 1.150), opacity: 1, offset: .58 }, { transform: T(a, .9), opacity: 1, offset: .75 }, { transform: T(a, 1.200), opacity: 0 }], { duration: 2400, easing: 'ease-in-out' });
}
