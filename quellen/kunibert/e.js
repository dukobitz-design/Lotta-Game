
/* ---------- Szenen ---------- */
let scene = null, sceneT = 0;
const P = (fx, fy, s = 1) => () => ({ x: W * fx, y: H * fy, s });
const mk = (html, pos, o = {}) => new Actor(html, pos, o);
const small = () => !port && K1 < .8;            // Handy im Querformat
const LS = () => port ? 1 : small() ? .92 : 1;
function go(s) {
  clearAll(); unhint(); wind.stop(); fingers.clear(); scene = s; hush(); list.forEach(a => a.g.remove()); list = []; front.innerHTML = ''; back.querySelectorAll('.sc').forEach(g => g.remove());
  $('#fx').innerHTML = ''; $('#end').classList.remove('on'); document.body.classList.remove('night'); document.body.classList.toggle('nohome', s === home && !HOST); $('#menu').classList.toggle('off', s !== home); $('#title').style.opacity = s === home ? '' : 0;
  Object.assign(K, { look: null, wave: 0, lean: 0, gig: 0 }); K.hatV(true); K.owl(true); K.set('smile'); K.g.style.display = ''; hints = 0; last = ''; lastTouch = performance.now();
  scene = s; sceneT = 0; K.pos = s.k; layout(); s.enter();
}
/* Am Ende: Lob, Glitzer, Kunibert gähnt und verabschiedet sich. */
function finale(first) {
  scene.over = true; hush(); K.look = null;
  party(); say(first, { then: () => wait(700, () => { K.set('yawn'); snd.yawn(); K.wave = 0; wait(1700, () => { K.set('soft'); K.wave = 2.500; say('Das war schön. Bis bald!', { stay: true, then: () => { K.set('close'); $('#end').classList.add('on'); wait(15000, () => go(home)); } }); }); }) });
}

/* Start */
const mPx = () => { const r = $('#menu').getBoundingClientRect(); return r.height; };
const home = {
  k: () => { const b = H - (mPx() + 14) / K1 - (port ? 60 : 26), top = (port ? 168 : small() ? 58 : 92) / K1; return { x: W / 2, y: b, s: Math.min(port ? 1.180 : .95, (b - top) / 640) }; },
  enter() {
    this.over = false; const b = () => K.pos().y, z = () => port ? .92 : small() ? .8 : .95, x = (l, p) => W * (port ? p : l);
    const who = (html, pos, o, name, f) => { const a = mk(html, pos, { cy: 60, ...o }); a.tap = () => { a.hop(6); f(); say(name); }; return a; };
    who(HP, () => ({ x: x(.12, .12), y: b() + 6, s: z() }), {}, 'Ich bin Papa Hase!', snd.hop); who(HM, () => ({ x: x(.215, .27), y: b() + 22, s: z() * .94 }), {}, 'Ich bin Mama Hase!', snd.hop);
    who(HK, () => ({ x: x(.29, .17), y: b() + (port ? 46 : 34), s: z() * .62 }), {}, 'Und ich bin das Hasenkind!', snd.squeak);
    who(PEPE, () => ({ x: x(.79, .84), y: b() + (port ? 56 : 14), s: z(), f: -1 }), {}, 'Ich bin Pepe, der Strandläufer!', snd.peep); who(LIZ, () => ({ x: x(.9, .91), y: wallY() - 6, s: z() * .8, f: -1 }), { cy: 30 }, 'Ich bin die Eidechse. Ich mag die Sonne!', snd.squeak);
    who(HUM, () => ({ x: x(.735, .12), y: b() - (port ? 575 : 470) * K.pos().s, s: z() * .85, f: port ? 1 : -1 }), { fly: 1, hum: 1, cy: 0 }, 'Ich bin der Kolibri!', snd.hum);
    K.wave = 4; K.jump(3); const hi = mem.get('bluete', false) ? 'Hola! Ich bin Kunibert Kaktus. Schau, meine Blüte! Was wollen wir spielen?' : 'Hola! Ich bin Kunibert Kaktus. Was wollen wir spielen?';
    this.hi = hi; const p = home.greeted || HOST; home.greeted = home.greeted || !!HOST; if (p) wait(500, () => say(hi)); else { last = hi; }
  },
  poke() { const c = pick(['Hihi, das kitzelt!', 'Huhu, hier wohnt Lupita!', 'Hola!']); K.giggle(); if (c[2] === 'h') snd.owl(); K.wave = 1.500; say(c, { rep: false }); },
  hint() { const g = [...document.querySelectorAll('.g')], b = g[hints % 6].getBoundingClientRect(); return { at: { x: (b.left + b.width / 2) / K1, y: (b.top + b.height / 2) / K1 } }; }
};

/* 1. Der große Wind */
const sturm = {
  k: () => ({ x: W * (port ? .37 : .42), y: port ? H * .7 : H * .845, s: port ? Math.min(.98, H / 1500) : small() ? .74 : .8 }),
  lee(i) { const k = K.pos(), s = LS(), a = port ? [[.62, .012], [.745, -.012], [.68, .07], [.87, .02], [.85, .095]] : [[.60, -.01], [.69, -.03], [.645, .085], [.80, -.02], [.79, .09]]; return () => ({ x: W * a[i][0], y: K.pos().y + H * a[i][1] * (port ? 1 : 1), s: s * [.9, .85, .62, .86, .9][i], f: -1 }); },
  enter() {
    this.over = false; this.n = 0; this.pow = 1; K.set('o'); K.lean = 1; K.owl(false);
    const sc = document.createElementNS(NS, 'g'); sc.setAttribute('class', 'sc'); back.prepend(sc); this.rug = sc; this.layout();
    const add = (html, pos, o, goal, n, f, txt) => { const a = mk(html, pos, { cy: 60, turn: 1, ...o }); a.shiver = 1; const save = () => { if (a.safe) return; a.safe = true; a.held = null; f(); a.to(goal, o.fly ? 1.100 : .85, { arc: o.fly ? 120 : 90, e: ease.io, then: () => { a.shiver = 0; snd.land(); sparkle({ x: a.c.x, y: a.c.y - 50 }, 6, .8); a.o.turn = 0; if (o.done) o.done(a); this.saved(txt); } }); a.tap = null; }; a.tap = save; a.drag = p => { if (!a.safe) { a.tw = null; a.held = { x: p.x, y: p.y + 55 }; a.shiver = .5; } }; a.drop = save; return a; };
    const Y = (l, p) => port ? H * p : H * l;
    add(HP, () => ({ x: W * (port ? .15 : .1), y: Y(.80, .80), s: .95 * LS() }), {}, this.lee(0), 1, snd.hop, 'Papa Hase ist sicher.');
    add(HM, () => ({ x: W * (port ? .36 : .22), y: Y(.965, .87), s: .9 * LS() }), {}, this.lee(1), 1, snd.hop, 'Mama Hase ist sicher.');
    add(HK, () => ({ x: W * (port ? .14 : .115), y: Y(.965, .92), s: .66 * LS() }), {}, this.lee(2), 1, snd.squeak, 'Das Hasenkind ist sicher.');
    add(LIZ, () => ({ x: W * (port ? .62 : .5), y: Y(.965, .93), s: .88 * LS() }), { cy: 30 }, this.lee(4), 1, snd.squeak, 'Die Eidechse ist sicher.');
    add(PEPE, () => ({ x: W * (port ? .84 : .34), y: Y(.975, .86), s: .9 * LS() }), {}, this.lee(3), 1, snd.peep, 'Pepe ist sicher.');
    add(OWL, () => ({ x: W * (port ? .9 : .17), y: wallY() - 8, s: 1 * LS() }), { fly: 0, done: a => { a.hide(); K.owl(true); K.jump(2); snd.owl(); } }, () => ({ ...K.pt(417, 792), s: K.pos().s }), 1, snd.owl, 'Lupita ist in ihrem Loch.').o.owl = 1;
    add(HUM, () => ({ x: W * (port ? .86 : .07), y: port ? H * .33 : H * .33, s: 1 * LS() }), { fly: 1, hum: 1, cy: 0 }, () => ({ ...K.pt(585, 418), s: .82 * LS(), f: -1 }), 1, snd.hum, 'Der Kolibri ist unter dem Sombrero.');
    this.lv = Array.from({ length: calm() ? 5 : 13 }, (_, i) => { const g = el(LEAF(['#e58a2e', '#79b843', '#e5484d', '#ffc84a'][i % 4]), front); return { g, x: rnd(-200, W), y: rnd(.1, .95), v: rnd(300, 520), a: rnd(30, 70), p: rnd(0, 6), s: rnd(.8, 1.250) }; });
    snd.gust(); wait(300, () => say('Huiii, der große Wind! Den Tieren ist kalt. Tipp sie an, dann kommen sie hinter mich!', { stay: true }));
  },
  layout() { if (!this.rug) return; const a = this.lee(1)(), b = this.lee(2)(), cx = W * (port ? .755 : .71), cy = (a.y + b.y) / 2 - 6, rx = W * (port ? .235 : .175), ry = Math.max(58, (b.y - a.y) * .82); this.rug.innerHTML = `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="#e5484d" ${O}/><ellipse cx="${cx}" cy="${cy}" rx="${rx * .84}" ry="${ry * .8}" fill="none" stroke="#ffc84a" stroke-width="9"/><ellipse cx="${cx}" cy="${cy}" rx="${rx * .66}" ry="${ry * .6}" fill="#2fa58f"/><ellipse cx="${cx}" cy="${cy}" rx="${rx * .46}" ry="${ry * .38}" fill="none" stroke="#fff3df" stroke-width="7" stroke-dasharray="14 12"/>`; },
  saved(t) { this.n++; snd.step(this.n - 1); K.jump(2); if (this.n < 7) { say(t, { rep: false }); this.soft = 1 - this.n / 9; } else { this.soft = 0; K.lean = 0; wait(900, () => { K.set('smile'); say('Jetzt sind alle in Sicherheit!', { then: () => finale(pick(LOB)) }); sparkle(K.pt(417, 420), 12, 1.200); }); } },
  soft: 1,
  tick(dt, t) { const goal = this.over || this.n >= 7 ? 0 : 1 - this.n / 10; this.pow = lerp(this.pow, goal, dt * .9); wind.set(this.pow * .9); K.lean = this.pow; if (this.n > 2 && this.mood !== 1 && this.n < 7) K.set('soft');
    for (const l of this.lv) { l.x += l.v * dt * (.25 + this.pow); if (l.x > W + 60) { if (this.pow < .12) { l.g.style.display = 'none'; continue; } l.x = -60; l.y = rnd(.08, .95); } const k = K.pos(), over = clamp(1 - Math.abs(l.x - k.x - 120) / 330, 0, 1), y = l.y * H + Math.sin(t * 2 + l.p) * l.a, y2 = Math.min(y, k.y - 520 * k.s); l.g.setAttribute('transform', `translate(${l.x.toFixed(1)} ${lerp(y, y2, ease.io(Math.min(1, over * 1.700))).toFixed(1)}) rotate(${(t * 160 * (.3 + this.pow) + l.p * 60).toFixed(0)}) scale(${l.s})`); } },
  poke() { say('Ich bin stark. Der Wind kann mir nichts tun!', { rep: false }); },
  hint() { const a = list.find(a => a.tap && !a.safe); return a && { at: { x: a.c.x, y: a.c.y - (a.o.cy || 0) } }; }
};
sturm.enter = (f => function () { this.n = 0; f.call(this); })(sturm.enter);

/* 2. Kunibert gießen */
const giessen = {
  k: () => ({ x: W * (port ? .42 : .43), y: port ? H * .74 : H * .88, s: port ? Math.min(1.120, H / 1330) : small() ? .82 : .92 }),
  rest: () => ({ x: W * (port ? .78 : .77), y: port ? H * .90 : H * .93, s: port ? 1.150 : 1.100 }),
  spot() { const p = K.pt(417, 868), s = giessen.rest().s; return { x: p.x + 330 * K.pos().s * (port ? .93 : 1) + (port ? 0 : 20), y: p.y - 250 * K.pos().s, s }; },
  enter() {
    this.over = false; this.n = 0; this.extra = 0; this.tilt = 0; this.pour = 0; this.dr = []; this.idle = 0; this.ready = false; K.set('soft');
    const sc = document.createElementNS(NS, 'g'); sc.setAttribute('class', 'sc'); back.appendChild(sc); this.soil = sc; this.layout();
    this.meter = [0, 1, 2].map(i => { const a = mk(`<path d="M0-30C14-8 21 0 21 13A21 21 0 0 1-21 13C-21 0-14-8 0-30Z" fill="rgba(255,255,255,.75)" ${O4} stroke-dasharray="9 8"/><g class="full" style="display:none"><g transform="scale(1.380)">${DROP}</g></g>`, () => ({ x: W * (port ? .3 : .1) + (port ? (i - 1) * 76 : 0), y: port ? H * .885 : H * (small() ? .42 : .36) + i * 84, s: 1 }), { still: 1 }); return a; });
    const c = this.can = mk(`<g class="can">${CAN}</g>`, this.rest, { cy: 50, r: 120, still: 1 }); this.cg = c.g.querySelector('.can');
    c.down = () => { this.hold = true; };
    c.drag = p => { c.tw = null; this.busy = false; this.auto = 0; const s = this.spot(); c.held = { x: clamp(p.x, s.x - 60, W - 60), y: clamp(p.y + 70, H * .3, H * .97) }; };
    c.drop = () => { this.hold = false; c.pos = (q => () => q)({ ...c.c }); c.held = null; this.back(); };
    c.tap = () => { this.hold = false; if (this.busy) return; this.busy = true; c.to(() => this.spot(), .5, { arc: 40, then: () => { this.auto = 1; } }); };
    wait(400, () => say('Ich habe ein bisschen Durst. Gieß mich bitte mit der Kanne!', { stay: true }));
  },
  back() { wait(200, () => { if (!this.hold && !this.auto) this.can.to(this.rest, .6, { arc: 30, then: () => { this.busy = false; } }); }); },
  layout() { if (!this.soil) return; const p = K.pt(417, 868), s = K.pos().s, w = (this.n || 0) / 3, c = ['#e6bd74', '#cf9f5c', '#b98548', '#a37039'][Math.min(3, this.n || 0)]; this.soil.innerHTML = `<g transform="translate(${p.x} ${p.y}) scale(${s})"><path d="M-250 26C-230-18-160-30-92-34Q0-8 92-34C160-30 230-18 250 26 190 58-190 58-250 26Z" fill="${c}" ${O} stroke-width="6" style="transition:fill .6s"/><path d="M-180 14h26M-60 32h34M70 20h24M150 30h26M-120-8h14M110-8h18" stroke="rgba(29,58,42,.4)" stroke-width="6" stroke-linecap="round"/>${w ? `<ellipse cx="150" cy="8" rx="${34 + w * 40}" ry="${8 + w * 8}" fill="#6dbfe4" opacity=".85"/>` : ''}</g>`; },
  tick(dt) {
    const c = this.can, s = this.spot(), near = Math.hypot((c.c.x - s.x) * .7, (c.c.y - s.y) * .5) < 190; const want = (this.auto || this.hold && c.held && near) && !this.over; this.tilt = lerp(this.tilt, want ? 1 : this.hold && c.held ? .35 : 0, Math.min(1, dt * 6)); this.cg.setAttribute('transform', `rotate(${(-38 * this.tilt).toFixed(1)} 0 -50)`);
    if (want && this.tilt > .8) { this.pour -= dt; if (this.pour <= 0) { this.pour = .85; this.drop(); if (this.auto) { this.auto = 0; this.home = true; wait(650, () => { this.busy = false; if (!this.hold) this.back(); }); } } } else this.pour = Math.min(this.pour, .12);
    for (const d of this.dr) { d.v += 1300 * dt; d.y += d.v * dt; const e = K.pt(0, 850).y; if (d.y > e) { d.g.remove(); d.off = 1; this.hit(d.x, e); } else d.g.setAttribute('transform', `translate(${d.x} ${d.y}) scale(1.250)`); } this.dr = this.dr.filter(d => !d.off);
    if (this.n >= 3 && this.ready && !this.over) { this.idle += this.hold || this.dr.length || talking ? 0 : dt; if (this.idle > 4.500 || this.extra >= 4 && !talking) finale('Toll gegossen!'); }
  },
  drop() { const c = this.can.c, a = -38 * Math.PI / 180, vx = -134, vy = -28, x = c.x + (vx * Math.cos(a) - vy * Math.sin(a)) * c.s, y = c.y + (-50 + vx * Math.sin(a) + vy * Math.cos(a)) * c.s; this.dr.push({ g: el(DROP, front), x, y, v: 40 }); },
  hit(x, y) {
    sparkle({ x, y }, 3, .6); if (this.over) return; snd.drop(this.n + this.extra);
    if (this.n < 3) { const m = this.meter[this.n++]; m.g.querySelector('.full').style.display = ''; m.hop(6); this.layout(); K.jump(2.500); if (this.n < 3) { K.set('smile'); say(['Eins!', 'Zwei!'][this.n - 1], { rep: false }); } else { K.set('smile'); K.wave = 2; snd.twinkle(); say('Drei! Danke, das reicht! Ein Kaktus mag es trocken.', { then: () => { this.ready = true; this.idle = 0; } }); } }
    else { this.extra++; this.idle = 0; this.ready = true; K.giggle(); say('Hihi! Ich bin schon satt.', { rep: false }); }
  },
  poke() { say(this.n < 3 ? 'Ich trinke nur ganz wenig.' : 'Ich bin schon satt.', { rep: false }); },
  hint() { return this.n < 3 && { at: { x: this.can.c.x, y: this.can.c.y - 50 } }; }
};

/* 3. Der fliegende Sombrero */
const hut = {
  k: () => ({ x: W * (port ? .5 : .4), y: port ? H * .84 : H * .9, s: port ? Math.min(1.120, H / 1350) : small() ? .76 : .86 }),
  spots: [() => ({ x: W * (port ? .7 : .8), y: H * (port ? .28 : .46), s: 1 }), () => ({ x: W * (port ? .27 : .13), y: H * (port ? .24 : .4), s: .88 }), () => ({ x: W * (port ? .62 : .86), y: H * (port ? .28 : .33), s: .8 })],
  enter() {
    this.over = false; this.n = 0; const k = () => LS(), b = () => K.pos().y;
    mk(HK, () => ({ x: W * (port ? .13 : .1), y: b() + 20, s: .7 * k() })); mk(PEPE, () => ({ x: W * (port ? .88 : .62), y: b() + 26, s: .9 * k(), f: -1 })); if (!port) mk(HP, () => ({ x: W * .74, y: b() + 10, s: .9 * k() }));
    list.forEach(a => { a.o.cy = 60; a.tap = () => { a.hop(6); snd.squeak(); }; });
    const h = this.h = mk(`<g transform="translate(0 -40) scale(.86) translate(-417 -300)">${HAT}</g>`, () => ({ x: W / 2, y: -300 }), { r: 175, still: 1 }); h.idle = t => ({ x: Math.sin(t * .9) * 26, y: Math.sin(t * 1.700) * 14, r: Math.sin(t * 1.200) * 9 }); h.g.style.display = 'none';
    wait(300, () => say('Schau mal, mein schöner Sombrero!', { then: () => this.blow() }));
  },
  onHead: () => { const p = K.pt(417, 300), s = K.pos().s / .86; return { x: p.x, y: p.y + 40 * s, s }; },
  blow() {
    snd.gust(); this.gust = 1.400; wait(650, () => {
      const h = this.h; h.g.style.display = ''; h.c = { ...this.onHead() }; h.tap = null; K.hatV(false); K.set('o'); K.jump(3); h.to(this.spots[this.n], 1.500, { arc: 120, spin: this.n % 2 ? -360 : 360, e: ease.out }); snd.whoosh();
      wait(700, () => { h.tap = h.drop = () => this.back(); h.drag = null; });
      say(['Oh! Mein Hut fliegt weg! Tipp auf den Hut!', 'Huch, schon wieder! Fang ihn bitte!', 'So ein frecher Wind! Wo ist mein Hut?'][this.n], { stay: true });
    });
  },
  back() { const h = this.h; h.tap = h.drop = null; h.idle2 = h.idle; h.idle = null; sparkle(h.c, 8); snd.whoosh(); hush(); K.look = null; h.to(this.onHead, 1.250, { arc: 70, spin: this.n % 2 ? 360 : -360, then: () => { h.g.style.display = 'none'; h.idle = h.idle2; K.hatV(true); K.jump(6); K.set('smile'); snd.land(); sparkle(K.pt(417, 330), 10); this.n++; snd.step(this.n * 2); if (this.n < 3) say(['Danke! Da ist er wieder!', 'Juhu, du bist schnell!'][this.n - 1], { rep: false, then: () => wait(900, () => this.blow()) }); else say('Danke! Jetzt sitzt er ganz fest.', { then: () => finale(pick(LOB)) }); } }); },
  tick(dt) { this.gust = Math.max(0, (this.gust || 0) - dt); K.lean = lerp(K.lean, this.gust > 0 ? 1 : .15, dt * 4); wind.set(this.gust > 0 ? .8 : this.over ? 0 : .22); if (this.h.tap && !fingers.size) K.look = this.h.c; },
  poke() { say(K.hatOn ? 'Mein Hut ist riesig!' : 'Mein Kopf ist ganz nackig!', { rep: false }); K.giggle(); },
  hint() { return this.h.tap && { at: this.h.c }; }
};

/* 4. Sternschnuppen zählen */
const ZAHL = ['Eins!', 'Zwei!', 'Drei!', 'Vier!', 'Fünf!'], DOTS = [[252, 352], [334, 362], [417, 366], [500, 362], [582, 352]];
const nacht = {
  k: () => ({ x: W * (port ? .5 : .5), y: port ? H * .9 : H * .97, s: port ? Math.min(1, H / 1500) : small() ? .62 : .68 }),
  enter() {
    this.over = false; this.n = 0; this.live = []; this.next = 1.500; this.lane = 0; document.body.classList.add('night'); K.set('soft'); if (mem.get('bluete', false)) K.bloom(0);
    const d = document.createElementNS(NS, 'rect'); d.setAttribute('class', 'sc'); d.setAttribute('fill', '#1b2a66'); d.setAttribute('opacity', '.1'); d.setAttribute('pointer-events', 'none'); back.appendChild(d); this.dim = d; this.layout();
    mk(HK, () => ({ x: W * (port ? .15 : .2), y: K.pos().y - 10, s: .62 * LS() }), { still: 1, cy: 50 }).tap = () => snd.squeak(); mk(OWL, () => ({ x: W * (port ? .86 : .8), y: wallY() - 8, s: .85 * LS() }), { still: 1, cy: 50 }).tap = () => snd.owl(); K.owl(false);
    wait(600, () => say('Schau, Sternschnuppen! Tipp sie an, wir zählen zusammen!', { stay: true }));
  },
  layout() { if (this.dim) { this.dim.setAttribute('width', W); this.dim.setAttribute('height', H); } },
  tick(dt) {
    const max = this.n >= 4 ? 1 : 2; this.live = this.live.filter(a => !a.dead); this.next -= dt; if (this.over || this.n >= 5) return;
    if (this.live.filter(a => !a.got).length < Math.min(max, 5 - this.n) && this.next <= 0) { this.next = 3.200; this.spawn(); }
  },
  spawn() {
    const lane = this.lane++ % 3, dir = this.lane % 2 ? 1 : -1, y0 = port ? [.17, .27, .37][lane] : (small() ? [.27, .4, .33] : [.2, .36, .28])[lane], a = mk(`<g class="sh">${SHOOT}</g>`, () => ({ x: 0, y: 0 }), { r: 92, still: 1 }); let q = 0; const sp = calm() ? .075 : .105; this.live.push(a);
    a.pos = () => { const u = q; return { x: dir > 0 ? lerp(-60, W + 220, u) : lerp(W + 60, -220, u), y: H * y0 + u * H * .1, s: 1.050 }; };
    a.g.querySelector('.sh').setAttribute('transform', dir > 0 ? 'rotate(8)' : 'rotate(-8) scale(-1 1)'); hiss(1800, 3200, .9, .05, 3);
    a.idle = () => { if (!a.got) { q += sp * DT; if (q >= 1) a.kill(); } return {}; }; a.kill = () => { a.hide(); wait(0, () => { a.g.remove(); list = list.filter(x => x !== a); }); };
    a.tap = a.down = () => { if (a.got || this.n >= 5) return; a.got = true; a.tap = a.down = null; const i = this.n++; a.g.querySelector('.sh').innerHTML = `<path d="${starPath(38)}" fill="#ffd94f" ${O}/>`; a.g.querySelector('.sh').setAttribute('transform', ''); sparkle(a.c, 9); snd.step(i + 2); hush(); say(ZAHL[i], { rep: false, then: i === 4 ? () => this.wish() : undefined }); a.idle = null; a.spinning = 1; a.to(() => ({ ...K.pt(...DOTS[i]), s: K.pos().s * .62 }), .95, { arc: 60, spin: 360, then: () => { K.jump(2); note(1047 + i * 130, { d: .6, v: .1 }); } }); };
  },
  wish() { this.live.forEach(a => { if (!a.got) a.kill(); }); K.set('smile'); wait(500, () => say('Fünf Sternschnuppen! Jetzt darfst du dir etwas wünschen. Mach die Augen zu!', { rep: false, then: () => { K.set('close'); K.set('soft'); K.eyes('slee'); snd.twinkle(); wait(1600, () => snd.twinkle()); wait(3600, () => this.blossom()); } })); },
  blossom() { K.eyes('open'); K.set('o'); this.bl = 0; const b = K.pt(243, 455); sparkle(b, 14, 1.100); snd.twinkle(); const st = performance.now(), f = () => { if (scene !== this) return; const u = Math.min(1, (performance.now() - st) / 1300); K.bloom(ease.back(u)); if (u < 1) requestAnimationFrame(f); }; f(); mem.set('bluete', true); wait(900, () => { K.set('smile'); say('Oh! Schau, ich habe eine weiße Blüte bekommen!', { then: () => finale('Dein Wunsch fliegt jetzt zu den Sternen!') }); }); },
  leave() { K.bloom(mem.get('bluete', false) ? 1 : 0); },
  poke() { say('Psst, die Eule ist wach.', { rep: false }); snd.owl(); },
  hint() { const a = this.live.find(a => !a.got && a.c.x > 60 && a.c.x < W - 60); return a && { at: { x: a.c.x + (a.g ? 0 : 0), y: a.c.y } }; }
};

/* 5. Taco-Brunch */
const SPOT = { fisch: [-52, 0, 1], salsa: [44, 26, .8], guacamole: [-44, 50, .8], mais: [38, -34, .85], kohl: [-20, -48, .85], limette: [78, -2, .62] };
const taco = {
  ty: () => port ? H * .50 : H * (small() ? .60 : .62),
  k: () => ({ x: W * .5, y: port ? H * .62 : H * (small() ? .85 : .86), s: port ? Math.min(.98, (H * .62 - 190 / K1) / 640) : small() ? .67 : .78 }),
  plate: () => ({ x: W * .5, y: port ? H * .625 : H * .79, s: port ? Math.min(1.550, H * .00125) : small() ? 1.030 : 1.120 }),
  bowlAt: i => () => port ? { x: W * [.18, .5, .82][i % 3], y: H * (i < 3 ? .80 : .925), s: Math.min(1.300, H / 1000) } : { x: W * [.115, .245, .755, .885, .18, .82][i], y: H * [.71, .74, .74, .71, .905, .905][i], s: small() ? 1 : 1 },
  enter() {
    this.over = false; this.n = 0; K.set('smile');
    const sc = document.createElementNS(NS, 'g'); sc.setAttribute('class', 'sc'); back.appendChild(sc); this.tab = sc;
    const G = (html, l, p, s) => { const a = mk(html, () => ({ x: W * (port ? p : l), y: this.ty() + 26, s: s * LS() }), { cy: 60, par: back }); a.tap = () => { a.hop(6); snd.squeak(); }; return a; };
    G(HM, .15, .12, .95); G(HK, .255, .24, .7); G(PEPE, .85, .87, .95).pos = (f => () => ({ ...f(), f: -1 }))(list[2].pos); if (!port) G(HP, .755, .78, .92); back.appendChild(sc); this.layout();
    const p = this.pl = mk(`<g class="flat"><ellipse cx="0" cy="12" rx="172" ry="92" fill="rgba(29,58,42,.2)"/><ellipse rx="168" ry="90" fill="#fff" ${O}/><ellipse rx="150" ry="78" fill="none" stroke="#3f86d9" stroke-width="7" stroke-dasharray="5 15" stroke-linecap="round"/><path d="M-132-2C-130-46-70-68 2-66 78-66 130-44 132-2 134 40 74 64 0 64-76 66-134 42-132-2Z" fill="#f7d48b" ${O}/><g fill="#dfae5c" opacity=".75"><ellipse cx="-84" cy="-22" rx="15" ry="8"/><ellipse cx="62" cy="38" rx="17" ry="8"/><ellipse cx="-34" cy="44" rx="12" ry="6"/><ellipse cx="88" cy="-20" rx="10" ry="6"/><ellipse cx="8" cy="-42" rx="14" ry="6"/></g><g class="on"></g></g><g class="fold" style="display:none"></g>`, this.plate, { still: 1 }); this.on = p.g.querySelector('.on');
    Object.keys(FOOD).forEach((k, i) => {
      const f = FOOD[k], home = this.bowlAt(i), b = mk(bowl(f.a), home, { r: 84, cy: 10, still: 1 }), it = b.g.querySelector('.it'); let fly = null;
      const lift = () => { if (!fly) { fly = mk(f.a, () => { const c = home(); return { x: c.x, y: c.y - 12, s: c.s }; }, { still: 1 }); it.style.opacity = .25; } return fly; };
      const put = () => { const a = lift(); a.held = null; b.tap = b.drag = b.drop = null; const q = SPOT[k]; a.to(() => { const c = this.plate(); return { x: c.x + q[0] * c.s, y: c.y + q[1] * .72 * c.s, s: c.s * q[2] }; }, .55, { arc: 70, then: () => { a.hide(); list = list.filter(x => x !== a); a.g.remove(); it.style.display = 'none'; const g = el(f.a, this.on); g.setAttribute('transform', `translate(${q[0]} ${q[1] * .72}) scale(${q[2]} ${q[2] * .82})`); snd.splat(this.n); this.pl.hop(4); K.jump(2); sparkle({ x: a.c.x, y: a.c.y }, 5, .7); this.n++; const all = this.n === 6; say(f.t, { rep: false, then: () => { if (all && !this.fin) { this.fin = 1; this.eat(); } } }); } }); };
      b.tap = put; b.drag = p => { lift().held = { x: p.x, y: p.y - 18 / K1 }; }; b.drop = put; b.food = k;
    });
    this.fin = 0; wait(400, () => say('Wir machen Tacos! Leg alles auf die Tortilla!', { stay: true }));
  },
  layout() { if (!this.tab) return; const y = this.ty(), n = Math.ceil(W / 58); let s = `<path d="M-10 ${y}H${W + 10}V${H + 20}H-10Z" fill="#c98a4f" ${O} stroke-width="6"/><path d="M0 ${y + (H - y) * .36}H${W}M0 ${y + (H - y) * .7}H${W}" stroke="#a96e38" stroke-width="5"/><path d="M-10 ${y}H${W + 10}V${y + 18}H-10Z" fill="#e2a868" ${O}/>`; for (let i = 0; i < n; i++) s += `<path d="M${i * W / n} ${y + 16}h${W / n}l${-W / n / 2} 30Z" fill="${['#e5484d', '#ffc84a', '#2fa58f', '#ff8fb0', '#3f86d9'][i % 5]}" ${O4}/>`; this.tab.innerHTML = s; },
  eat() {
    K.set('smile'); snd.whoosh(); this.pl.hop(6); wait(260, () => { this.pl.g.querySelector('.flat').style.display = 'none'; const f = this.pl.g.querySelector('.fold'); f.style.display = ''; f.innerHTML = `<ellipse rx="168" ry="90" fill="#fff" ${O}/><ellipse rx="150" ry="78" fill="none" stroke="#3f86d9" stroke-width="7" stroke-dasharray="5 15" stroke-linecap="round"/><g class="tc"><path d="M-122 34C-124-60-60-104 6-104S132-54 130 34Z" fill="#e2b566" ${O}/><g transform="translate(-70 -58) scale(.62)">${FOOD.guacamole.a}</g><g transform="translate(-22 -90) scale(.62)">${FOOD.kohl.a}</g><g transform="translate(34 -90) scale(.66)">${FOOD.salsa.a}</g><g transform="translate(86 -54) scale(.6)">${FOOD.mais.a}</g><g transform="translate(4 -72) scale(.6)">${FOOD.fisch.a}</g><path d="M-124 40C-126-46-64-84 2-84S134-40 130 40Q0 60-124 40Z" fill="#f7d48b" ${O}/><g fill="#dfae5c" opacity=".75"><ellipse cx="-60" cy="-14" rx="17" ry="9"/><ellipse cx="50" cy="-36" rx="15" ry="8"/><ellipse cx="20" cy="14" rx="19" ry="9"/><ellipse cx="86" cy="12" rx="12" ry="7"/></g></g>`; snd.land(); sparkle({ x: this.plate().x, y: this.plate().y - 60 }, 14, 1.100); });
    wait(900, () => { snd.cheer(); K.wave = 3; K.jump(5); list.forEach((a, i) => wait(i * 70, () => a.hop(6))); say('¡Buen provecho!', { es: true, rep: false, then: () => { say('¡Buen provecho!', { es: true, pitch: 1.700, rep: false, then: () => this.bite() }); list.forEach((a, i) => wait(i * 60, () => a.hop(6))); } }); });
  },
  bite() { const c = this.pl.g.querySelector('.tc'), st = performance.now(); let b = 0; K.set('o'); const f = () => { if (scene !== this) return; const u = (performance.now() - st) / 2600, m = K.pt(417, 588), p = this.plate(), dx = (m.x - p.x) / p.s, dy = (m.y - p.y) / p.s + 20, v = ease.io(clamp(u * 2.600, 0, 1)), k = 1 - b * .3; c.setAttribute('transform', `translate(${dx * v} ${dy * v}) scale(${Math.max(.01, lerp(1, .8, v) * k)})`); const nb = clamp(Math.floor((u - .4) / .17) + 1, 0, 4); if (nb > b) { b = nb; snd.crunch(); K.jump(3); K.set(b % 2 ? 'smile' : 'o'); sparkle(m, 3, .5); if (b > 3) c.style.display = 'none'; } if (u < 1) requestAnimationFrame(f); else { K.set('laugh'); wait(300, () => finale('Mmh, das war lecker!')); } }; f(); },
  poke() { say('Mmh, ich habe Hunger!', { rep: false }); },
  hint() { const b = list.find(a => a.food && a.tap); return b && { from: b.c, to: this.plate() }; }
};

/* ---------- Bildknöpfe ---------- */
const MINI = (s, x, y, extra = '') => `<g transform="translate(${x} ${y}) scale(${s}) translate(-417 -868)">${cactus().replace(/ id="[^"]*"/g, '').replace('<g class="mouth"></g>', `<g>${MOUTH.smile.replace('class="mo"', 'fill="#7a2c38" class="ol" stroke-width="6"')}</g>`)}</g>${extra}`;
const face = (bgc, inner) => `<svg viewBox="0 0 120 120"><rect width="120" height="120" fill="${bgc}"/>${inner}</svg>`;
const GAMES = [
  ['Der große Wind', sturm, face('#bfe6f4', `<rect y="98" width="120" height="22" fill="#e79a6b"/>${MINI(.2, 46, 152)}<g transform="translate(101 112) scale(.38)">${HK}</g><g fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round"><path d="M56 24h34a9 9 0 1 0-9-9M66 40h36a8 8 0 1 1-8 8"/></g><g transform="translate(104 62) scale(.6) rotate(20)">${LEAF('#e58a2e')}</g><g transform="translate(18 16) scale(.55) rotate(-20)">${LEAF('#79b843')}</g>`)],
  ['Kunibert gießen', giessen, face('#fdeec4', `<g transform="translate(76 96) scale(.56) rotate(-26)">${CAN}</g><g transform="translate(17 70) scale(.62)">${DROP}</g><g transform="translate(30 92) scale(.5)">${DROP}</g><g transform="translate(12 102) scale(.4)">${DROP}</g>`)],
  ['Der fliegende Sombrero', hut, face('#a9dcf0', `<g fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round"><path d="M8 88h46a9 9 0 1 1-9 9M20 104h14M10 24h26"/></g><g transform="translate(62 58) rotate(-14) scale(.215) translate(-417 -310)">${HAT}</g>`)],
  ['Sternschnuppen zählen', nacht, face('#25356b', `<g fill="#fff7d8"><circle cx="20" cy="22" r="3"/><circle cx="98" cy="18" r="2.500"/><circle cx="104" cy="60" r="3"/><circle cx="16" cy="62" r="2"/></g><path d="M0 98H120V120H0Z" fill="#35659f"/><g transform="translate(74 62) rotate(24) scale(.78)">${SHOOT}</g>`)],
  ['Taco-Brunch', taco, face('#ffd9a8', `<g transform="translate(60 80) scale(.41)"><path d="M-122 34C-124-60-60-104 6-104S132-54 130 34Z" fill="#e2b566" ${O} stroke-width="8"/><g transform="translate(-78 -62) scale(.8)">${FOOD.guacamole.a}</g><g transform="translate(-14 -100) scale(.8)">${FOOD.kohl.a}</g><g transform="translate(50 -92) scale(.8)">${FOOD.salsa.a}</g><path d="M-124 40C-126-46-64-84 2-84S134-40 130 40Q0 60-124 40Z" fill="#f7d48b" class="ol" stroke-width="8"/><g fill="#dfae5c"><ellipse cx="-60" cy="-14" rx="17" ry="9"/><ellipse cx="50" cy="-36" rx="15" ry="8"/><ellipse cx="20" cy="14" rx="19" ry="9"/></g></g>`)]
];
const IC = {
  home: '<svg viewBox="0 0 48 48"><path d="M9 22v20h30V22L24 9z" fill="#ffc84a" stroke="#1d3a2a" stroke-width="3" stroke-linejoin="round"/><path d="M24 4 3 23l4 4L24 12l17 15 4-4z" fill="#e5484d" stroke="#1d3a2a" stroke-width="3" stroke-linejoin="round"/><path d="M19 42V31a5 5 0 0 1 10 0v11z" fill="#3f86d9" stroke="#1d3a2a" stroke-width="3" stroke-linejoin="round"/></svg>',
  on: '<svg viewBox="0 0 48 48" stroke="#1d3a2a" stroke-width="3.500" stroke-linejoin="round" stroke-linecap="round"><path d="M5 18h8L25 8v32L13 30H5z" fill="#5cbb63"/><path d="M32 17q5 7 0 14M38 11q10 13 0 26" fill="none"/></svg>',
  off: '<svg viewBox="0 0 48 48" stroke="#1d3a2a" stroke-width="3.500" stroke-linejoin="round" stroke-linecap="round"><path d="M5 18h8L25 8v32L13 30H5z" fill="#c9cfc8"/><path d="M33 18l11 12M44 18L33 30" stroke="#e5484d" stroke-width="5"/></svg>',
  again: '<svg viewBox="0 0 48 48"><path d="M37 14A17 17 0 1 0 41 27" fill="none" stroke="#1d3a2a" stroke-width="12" stroke-linecap="round"/><path d="M44 5L42 21 27 17Z" fill="#5cbb63" stroke="#1d3a2a" stroke-width="3.500" stroke-linejoin="round"/><path d="M37 14A17 17 0 1 0 41 27" fill="none" stroke="#5cbb63" stroke-width="6" stroke-linecap="round"/></svg>'
};
$('#bHome').innerHTML = $('#eHome').innerHTML = IC.home; $('#eAgain').innerHTML = IC.again;
/* Knöpfe lösen beim Loslassen aus, auch wenn der Finger etwas rutscht. */
function press(b, fn) {
  let id = null, busy = 0; const gap = b.id === 'bHome' || b.id === 'lHome' ? 800 : 300; const off = () => { id = null; b.classList.remove('dn'); };
  b.addEventListener('pointerdown', e => { if (e.button > 0) return; e.preventDefault(); id = e.pointerId; b.classList.add('dn'); audio(); snd.tap(); lastTouch = performance.now(); unhint(); try { b.setPointerCapture(id); } catch (_) {} });
  b.addEventListener('pointerup', e => { if (e.pointerId !== id) return; const r = b.getBoundingClientRect(); off(); if (e.clientX > r.left - 40 && e.clientX < r.right + 40 && e.clientY > r.top - 40 && e.clientY < r.bottom + 40) run(); });
  b.addEventListener('pointercancel', off); b.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); run(); } });
  const run = () => { const n = performance.now(); if (n - busy < gap) return; busy = n; fn(); };
}
GAMES.forEach(([n, s, pic]) => { const b = document.createElement('button'); b.className = 'g'; b.setAttribute('aria-label', n); b.innerHTML = pic; $('#menu').appendChild(b); press(b, () => { home.greeted = true; snd.hop(); go(s); }); });
press($('#bHome'), () => { if (scene === home) { if (HOST) { clearAll(); wind.stop(); HOST.home(); } } else { leave(); go(home); } }); press($('#eHome'), () => { leave(); go(home); }); press($('#eAgain'), () => { const s = scene; leave(); go(s); });
const leave = () => { if (scene.leave) scene.leave(); };
function tonUI() { $('#bTon').innerHTML = opt.ton ? IC.on : IC.off; $('#oTon').checked = opt.ton; }
function setTon(v) { opt.ton = v; if (HOST) HOST.sound(v); else mem.set('ton', v); if (master) master.gain.setTargetAtTime(v ? .55 : 0, ac.currentTime, .03); if (!v) { wind.stop(); if (SY) SY.cancel(); } else { audio(); snd.step(2); } tonUI(); }
press($('#bTon'), () => setTon(!opt.ton)); tonUI();

/* Elternbereich: drei Sekunden halten */
(() => { const b = $('#bRad'); let t = 0; const off = () => { clearTimeout(t); b.classList.remove('hold'); }; b.addEventListener('pointerdown', e => { e.preventDefault(); b.classList.add('hold'); try { b.setPointerCapture(e.pointerId); } catch (_) {} t = setTimeout(() => { off(); $('#oCalm').checked = calm(); $('#oRate').value = opt.rate; tonUI(); if (SY) SY.cancel(); $('#eltern').classList.add('on'); }, 3000); }); ['pointerup', 'pointercancel', 'pointerleave'].forEach(k => b.addEventListener(k, off)); })();
$('#oOk').addEventListener('click', () => { $('#eltern').classList.remove('on'); lastTouch = performance.now(); }); $('#oTon').addEventListener('change', e => setTon(e.target.checked));
$('#oCalm').addEventListener('change', e => { opt.calm = e.target.checked; mem.set('calm', opt.calm); setCalm(); }); $('#oRate').addEventListener('change', e => { opt.rate = +e.target.value; mem.set('rate', opt.rate); const u = SY && opt.ton && new VW.SpeechSynthesisUtterance('Hola! Ich bin Kunibert Kaktus.'); if (u) { SY.cancel(); u.lang = 'de-DE'; u.voice = best('de'); u.rate = opt.rate; SY.speak(u); } });

/* ---------- Größe, Drehen, Takt ---------- */
function layout() {
  const w = innerWidth || 1, h = innerHeight || 1; port = h > w; K1 = Math.min(w, h) / 700; if (!port && w / h < 1.15) K1 = w / 805; W = w / K1; H = h / K1; document.body.classList.toggle('port', port);
  for (const s of [bg, mid, stage]) s.setAttribute('viewBox', `0 0 ${W} ${H}`); world(); if (scene && scene.layout) scene.layout();
}
let rz = 0; addEventListener('resize', () => { layout(); clearTimeout(rz); rz = setTimeout(layout, 250); });
let DT = 0, lt = 0;
function frame(n) {
  requestAnimationFrame(frame); const dt = Math.min(.05, (n - lt) / 1000 || 0); lt = n; if (document.hidden || $('#eltern').classList.contains('on') || Buch.on) return; DT = dt; sceneT += dt; const t = n / 1000;
  if (scene.tick) scene.tick(dt, t); K.draw(dt, t); for (const a of list.slice()) if (!a.dead) a.draw(dt, t);
  if (n - lastTouch > (hints ? 11000 : 8000) && !talking && !scene.over && hints < 6 && !handA?.playState?.startsWith?.('run')) hint();
}
document.addEventListener('visibilitychange', () => { if (document.hidden) { if (SY) SY.cancel(); if (ac && !HOST) ac.suspend().catch(() => {}); } else { lastTouch = performance.now(); audio(); } });
// Beim allerersten Antippen darf die Stimme sprechen
addEventListener('pointerdown', e => { audio(); if (!home.greeted && scene === home) { home.greeted = true; if (!e.target.closest('button')) say(home.hi); } }, true);
['contextmenu', 'gesturestart', 'dblclick', 'selectstart'].forEach(k => document.addEventListener(k, e => e.preventDefault())); document.addEventListener('touchmove', e => { if (!e.target.closest('.ep, .roll, .reg')) e.preventDefault(); }, { passive: false });
addEventListener('keydown', e => { if (e.key === 'Escape' && !Buch.on) { if ($('#eltern').classList.contains('on')) $('#oOk').click(); else if (scene !== home) { leave(); go(home); } } });
layout(); go(home); requestAnimationFrame(frame);
