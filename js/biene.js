'use strict';
/* ================= Biene und Stachelschwein: Welt bunt machen, Blumenlied nachspielen, Stachelschwein schmücken und feiern =================
   Melodie und Verse sind eigene. Eltern können fürs Fest eine eigene Lied-Datei wählen: Sie bleibt nur auf diesem Gerät. */
(() => {
  const stage = $('#bi-stage');
  const COL = ['#ff5d8f', '#ff9f1c', '#ffd23f', '#4cc9f0', '#9b5de5'], TON = ['C5', 'D5', 'E5', 'G5', 'A5'];
  // Eigener kleiner Walzer
  const WALZER = [['C5', 1], ['E5', 1], ['G5', 1], ['A5', 2], ['G5', 1], ['F5', 1], ['D5', 1], ['F5', 1], ['E5', 3], ['D5', 1], ['F5', 1], ['A5', 1], ['G5', 2], ['E5', 1], ['D5', 1], ['G4', 1], ['B4', 1], ['C5', 3]];
  const VERS = 'Die Sonne lacht, der Himmel auch! Ein Blümchen kitzelt mich am Bauch! Komm, tanz mit mir im grünen Gras! Zusammen macht das Leben Spaß!';
  ['bee', 'porcupine', 'porcupine-happy', 'songflower', 'ladybug'].forEach(spr);

  const menu = document.createElement('div'); menu.className = 'un-menu bi-menu'; stage.appendChild(menu);
  const S = makeStageCanvas(stage); const { ctx } = S; S.cv.style.display = 'none';
  const endBox = document.createElement('div'); endBox.className = 'v-end bi-end'; stage.appendChild(endBox);
  const festBtn = document.createElement('button'); festBtn.className = 'g-go bi-fest'; festBtn.innerHTML = `${ICON.go}<b>Fest feiern</b>`; stage.appendChild(festBtn);
  const summ = makeEngine(165, 'triangle');

  let mode = 'menu', raf = 0, last = 0, T = 0, parts = [], run = 0;
  const bee = { x: 0, y: 0, tx: 0, ty: 0, tilt: 0, flip: false };
  const dist = (x1, y1, x2, y2) => Math.hypot(x1 - x2, y1 - y2);
  // Nach einer Pause weiter, aber nur, wenn noch dasselbe Spiel läuft
  const dann = (fn, ms) => { const my = run; later(() => { if (my === run && currentScreen === 'biene') fn(); }, ms); };

  /* ---------- Auswahl ---------- */
  const bild = (n, inner) => `<svg viewBox="0 0 200 140">${crop('wiese', ...n)}${inner}</svg>`;
  const blume = (c, x, y, s) => `<g transform="translate(${x} ${y})">${lateImage(() => tinted('songflower', c), s, s)}</g>`;
  const ARTS = {
    welt: () => bild([380, 330, 400], `<path d="M100 0h100v140H100q22-34 0-70t0-70z" fill="#c9cbd3" opacity=".88"/>${blume(COL[0], 14, 82, 48)}${blume(COL[2], 62, 98, 38)}${fig('bee', 58, 16, 92, 80)}`),
    lied: () => bild([380, 330, 400], COL.map((c, i) => `<path d="M${28 + i * 36} ${70 + (i % 2) * 14}V140" stroke="#4f9e3a" stroke-width="6"/>` + blume(c, 7 + i * 36, 48 + (i % 2) * 14, 42)).join('') + fig('bee', 74, -2, 56, 48)),
    fest: () => bild([380, 330, 400], `${fig('porcupine-happy', 36, 4, 128, 132)}${blume(COL[0], 44, 20, 30)}${blume(COL[3], 86, 2, 28)}${blume(COL[2], 134, 28, 30)}`)
  };
  function stopAll() { run++; stopLoop(); stopMelody(); Lied.stop(); summ.stop(); endBox.classList.remove('show'); festBtn.classList.remove('show'); parts = []; }
  function showMenu() {
    stopAll(); mode = 'menu'; stage.dataset.phase = 'menu'; S.cv.style.display = 'none'; menu.style.display = '';
    menu.innerHTML = `<div class="g-bg">${BACKDROP.wiese}</div><div class="un-head">${PIC('bee')}<div class="k-q">Was machen wir zusammen?</div></div>
      <div class="un-cards">
        <button class="un-card" data-m="welt">${ARTS.welt()}<b>Welt bunt machen</b></button>
        <button class="un-card" data-m="lied">${ARTS.lied()}<b>Blumenlied</b></button>
        <button class="un-card" data-m="fest">${ARTS.fest()}<b>Großes Fest</b></button>
      </div>`;
    $$('.un-card', menu).forEach(b => b.addEventListener('click', () => { if (mode !== 'menu') return; sfx.pop(); START[b.dataset.m](); }));
    say('Was machen wir zusammen? Die Welt bunt machen, das Blumenlied spielen, oder ein großes Fest feiern?');
  }
  function begin(m) { stopAll(); mode = m; menu.style.display = 'none'; S.cv.style.display = 'block'; S.resize(); startLoop(); }
  function showEnd(label, again, next, go) {
    endBox.innerHTML = `<button class="g-go" data-e="a">${ICON.again}<b>${label}</b></button><button class="g-go alt" data-e="n">${PIC('bee')}<b>${next}</b></button>`;
    endBox.classList.add('show');
    $$('.g-go', endBox).forEach(b => b.addEventListener('click', once(() => { sfx.pop(); endBox.classList.remove('show'); (b.dataset.e === 'a' ? again : go)(); })));
  }

  /* ---------- Zeichnen ---------- */
  const graus = new Map();
  // Graue Fassung eines Bildes, einmal gemalt und gemerkt
  function grau(key, im) {
    if (graus.has(key)) return graus.get(key); if (!im || im.complete === false || !(im.naturalWidth || im.width)) return null;
    const c = document.createElement('canvas'), x = c.getContext('2d'); c.width = im.naturalWidth || im.width; c.height = im.naturalHeight || im.height;
    x.drawImage(im, 0, 0); x.globalCompositeOperation = 'saturation'; x.fillStyle = '#888'; x.fillRect(0, 0, c.width, c.height);
    x.globalCompositeOperation = 'source-over'; x.fillStyle = 'rgba(226,228,238,.3)'; x.fillRect(0, 0, c.width, c.height);
    x.globalCompositeOperation = 'destination-in'; x.drawImage(im, 0, 0); graus.set(key, c); return c;
  }
  const mitte = (im, x, y, w, rot = 0, sx = 1, sy = 1) => { if (!im || im.complete === false) return; const iw = im.naturalWidth || im.width, ih = im.naturalHeight || im.height; if (!iw) return; const h = w * ih / iw; ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(sx, sy); ctx.drawImage(im, -w / 2, -h / 2, w, h); ctx.restore(); };
  function drawBee(w) {
    const f = Math.sin(T * 42) * .025;
    ctx.fillStyle = 'rgba(50,40,90,.12)'; ctx.beginPath(); ctx.ellipse(bee.x, bee.y + w * .62, w * .28, w * .05, 0, 0, 7); ctx.fill();
    mitte(spr('bee'), bee.x, bee.y + Math.sin(T * 5) * 5, w, bee.tilt * (bee.flip ? -1 : 1), (bee.flip ? -1 : 1) * (1 + f), 1 - f);
  }
  const beeW = () => clamp(Math.min(S.W, S.H) * .2, 84, 170);
  function moveBee(dt, k = 5) {
    const vx = (bee.tx - bee.x) * k; bee.x += vx * Math.min(dt, .1); bee.y += (bee.ty - bee.y) * k * Math.min(dt, .1);
    if (Math.abs(vx) > 60) bee.flip = vx < 0; bee.tilt += (clamp(Math.abs(vx) / 1600, 0, .3) - bee.tilt) * Math.min(1, dt * 8); return Math.abs(vx);
  }
  const burst = (x, y, n, cols = ['#ffd23f', '#fff', '#ff8fc3']) => { for (let i = 0; i < n; i++) { const a = Math.random() * 6.28, sp = 50 + Math.random() * 190; parts.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 70, l: .6 + Math.random() * .6, c: pick(cols), r: 3 + Math.random() * 3 }); } };
  function drawParts(dt) {
    parts = parts.filter(p => (p.l -= dt) > 0);
    for (const p of parts) { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 220 * dt; ctx.globalAlpha = Math.min(1, p.l * 2); ctx.fillStyle = p.c; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill(); }
    ctx.globalAlpha = 1;
  }
  // Zähler oben in der Mitte
  function zaehler(n, von, malen) {
    const s = Math.min(46, S.W * .9 / von), x0 = S.W / 2 - von * s / 2;
    ctx.fillStyle = 'rgba(255,255,255,.88)'; ctx.beginPath(); ctx.roundRect ? ctx.roundRect(x0 - 12, 10, von * s + 24, s + 10, 24) : ctx.rect(x0 - 12, 10, von * s + 24, s + 10); ctx.fill();
    for (let i = 0; i < von; i++) { const x = x0 + i * s + s / 2, y = 15 + s / 2; if (i < n) malen(i, x, y, s * .8); else { ctx.fillStyle = '#e4dcef'; ctx.beginPath(); ctx.arc(x, y, s * .22, 0, 7); ctx.fill(); } }
  }
  // Stachelschwein: x = Mitte, y = Füße. deko = angesteckte Sachen
  function drawPork(x, y, h, { froh = false, grauA = 0, rot = 0, sy = 1, deko = null } = {}) {
    const n = froh ? 'porcupine-happy' : 'porcupine', im = spr(n); if (!im.complete || !im.naturalWidth) return;
    const w = h * im.naturalWidth / im.naturalHeight;
    ctx.fillStyle = 'rgba(40,60,30,.2)'; ctx.beginPath(); ctx.ellipse(x, y - h * .01, w * .36, h * .045, 0, 0, 7); ctx.fill();
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(2 - sy, sy); ctx.drawImage(im, -w / 2, -h, w, h);
    if (grauA > 0) { const g = grau(n, im); if (g) { ctx.globalAlpha = grauA; ctx.drawImage(g, -w / 2, -h, w, h); ctx.globalAlpha = 1; } }
    if (deko) deko.forEach(d => { const p = Math.min(1, (T - d.t) * 4), k = 1 + Math.sin(p * Math.PI) * .35; mitte(bildVon(d.n), d.x * h, d.y * h, d.s * h * k, d.r); });
    ctx.restore();
  }
  function frame(t) {
    raf = requestAnimationFrame(frame);
    const dt = Math.min(.05, (t - (last || t)) / 1000); last = t; T += dt;
    ctx.fillStyle = '#bfe6ff'; ctx.fillRect(0, 0, S.W, S.H); drawScene(ctx, 'wiese', S.W, S.H, 900, S.H);
    ({ welt: weltFrame, lied: liedFrame, fest: festFrame })[mode](dt);
    drawParts(dt);
  }
  function startLoop() { if (!raf) { last = 0; raf = requestAnimationFrame(frame); } }
  function stopLoop() { cancelAnimationFrame(raf); raf = 0; }
  S.onScale = (kx, ky) => { parts = []; bee.x *= kx; bee.tx *= kx; bee.y *= ky; bee.ty *= ky; if (mode === 'welt') { we.layer = null; } };

  /* ================= 1) Welt bunt machen ================= */
  // Sonne und Marienkäfer schlafen zwischen den Blumen. Orte in Anteilen der Fläche.
  const ORTE = [
    { k: 'sun', x: .5, y: .17, s: 1.5 }, { x: .2, y: .66 }, { x: .39, y: .71 }, { x: .93, y: .66 }, { x: .09, y: .8 }, { x: .3, y: .88 }, { x: .94, y: .84 }, { x: .54, y: .64 }, { k: 'ladybug', x: .5, y: .88, s: .8 }
  ];
  const we = { phase: 'flug', dinge: [], spur: [], layer: null, weg: 0, wach: 0, blumen: 0, froh: 0, idle: 0 };
  const porkOrt = () => ({ x: S.W * .72, y: S.H * .95, h: Math.min(S.H * .38, S.W * .4) });
  const dingW = d => clamp(Math.min(S.W, S.H) * .125, 58, 120) * (d.s || 1);
  function startWelt() {
    begin('welt'); let b = 0;
    we.phase = 'flug'; we.dinge = ORTE.map(o => ({ ...o, an: 0, wach: false, c: o.k ? null : COL[b++ % 5] })); we.spur = []; we.layer = null; we.weg = 0; we.wach = 0; we.blumen = 0; we.froh = 0; we.idle = 0;
    bee.x = bee.tx = S.W * .3; bee.y = bee.ty = S.H * .32; bee.flip = false; bee.tilt = 0;
    say('Oh, die Welt ist ja ganz grau! Zieh die Biene mit dem Finger. Wo sie fliegt, wird alles bunt!');
  }
  const pinselR = () => Math.min(S.W, S.H) * .16;
  function wische(x, y, r) {
    const g = we.lctx.createRadialGradient(x, y, r * .35, x, y, r); g.addColorStop(0, 'rgba(0,0,0,1)'); g.addColorStop(1, 'rgba(0,0,0,0)');
    we.lctx.fillStyle = g; we.lctx.beginPath(); we.lctx.arc(x, y, r, 0, 7); we.lctx.fill();
  }
  // Graue Decke über der bunten Wiese. Nach dem Drehen des iPads wird sie neu gemalt und die Spur wiederholt.
  function decke() {
    const im = spr('wiese'), g = grau('wiese', im); if (!g) return false;
    const c = document.createElement('canvas'), d = S.cv.width / S.W; c.width = S.cv.width; c.height = S.cv.height;
    const x = c.getContext('2d'), k = Math.max(S.W / 1200, S.H / 900); x.setTransform(d, 0, 0, d, 0, 0);
    x.drawImage(g, S.W / 2 - 600 * k, S.H - 900 * k, 1200 * k, 900 * k); x.globalCompositeOperation = 'destination-out';
    we.layer = c; we.lctx = x; we.spur.forEach(([a, b, r]) => wische(a * S.W, b * S.H, r * pinselR())); return true;
  }
  function spur(x, y, r = 1) {
    const l = we.spur[we.spur.length - 1]; if (r === 1 && l && dist(l[0] * S.W, l[1] * S.H, x, y) < pinselR() * .22) return;
    we.spur.push([x / S.W, y / S.H, r]); if (we.layer) wische(x, y, r * pinselR());
  }
  function wecke(d) {
    d.wach = true; we.wach++; const x = d.x * S.W, y = d.y * S.H; spur(x, y, 1.7); burst(x, y, 18, [d.c || '#ffd23f', '#fff', '#ffd23f']); buzz(12);
    // Jedes Ding singt die nächsten zwei Töne vom Walzer
    const i = (we.wach - 1) * 2; tone([NOTE[WALZER[i][0]], NOTE[WALZER[i + 1][0]]], { dur: .2, type: 'triangle', gap: .2, vol: .18 });
    if (d.k === 'sun') say('Die Sonne lacht wieder!'); else if (d.k) say('Hallo, kleiner Marienkäfer!'); else say(cap(ZAHLWORT[++we.blumen]) + '!');
    if (we.wach === we.dinge.length) { we.phase = 'schwein'; dann(() => { if (we.phase === 'schwein') say('Jetzt ist nur noch das Stachelschwein grau. Flieg schnell hin!'); }, 1300); }
  }
  function weltFrame(dt) {
    const { W, H } = S, w = beeW(), P = porkOrt(); stage.dataset.phase = 'welt:' + we.phase; we.idle += dt;
    if (we.layer || decke()) { ctx.globalAlpha = 1 - we.weg; if (we.weg < 1) ctx.drawImage(we.layer, 0, 0, W, H); ctx.globalAlpha = 1; }
    if (we.phase === 'fertig') { we.weg = Math.min(1, we.weg + dt * .9); we.froh = Math.min(1, we.froh + dt * 2); }
    const v = moveBee(dt); summ.set(clamp(v * .12, 0, 90));
    if (we.phase !== 'fertig') spur(bee.x, bee.y);
    if (v > 120 && Math.random() < .5) parts.push({ x: bee.x - (bee.flip ? -1 : 1) * w * .3, y: bee.y + w * .2, vx: 0, vy: -20, l: .8, c: pick(COL), r: 4 });
    we.dinge.forEach((d, i) => {
      const x = d.x * W, y = d.y * H, im = d.k ? spr(d.k) : tinted('songflower', d.c), g = grau(d.k || 'songflower', spr(d.k || 'songflower')), s = dingW(d);
      if (!d.wach && we.phase === 'flug' && dist(bee.x, bee.y, x, y) < s * .5 + w * .42) wecke(d);
      if (!d.k) {   // Stiel und Blätter, grau oder grün
        const l = s * .62 * (d.wach ? .8 + .3 * d.an : .8), f = d.wach ? '#4a9c3c' : '#9a9ca3'; ctx.strokeStyle = ctx.fillStyle = f; ctx.lineCap = 'round'; ctx.lineWidth = s * .08;
        ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + s * .06, y + l * .6, x, y + l); ctx.stroke();
        for (const q of [-1, 1]) { ctx.beginPath(); ctx.ellipse(x + q * s * .14, y + l * .82, s * .15, s * .06, q * -.5, 0, 7); ctx.fill(); }
      }
      if (d.wach) { d.an = Math.min(1, d.an + dt * 2.2); const p = d.an, sp = 1 + Math.sin(p * Math.PI * 2.5) * .25 * (1 - p); mitte(im, x, y, s * (.62 + .38 * Math.min(1, p * 2)) * sp, Math.sin(T * 2 + i) * .1); }
      else mitte(g, x, y, s * .62 * (1 + Math.sin(T * 2 + i) * .03));
    });
    const tanz = we.phase === 'fertig';
    drawPork(P.x, P.y - (tanz ? Math.abs(Math.sin(T * 5)) * 16 : 0), P.h, { froh: tanz, grauA: 1 - we.froh, rot: tanz ? Math.sin(T * 5) * .05 : 0 });
    if (we.phase === 'schwein') {
      ctx.strokeStyle = `rgba(255,210,63,${.55 + .4 * Math.sin(T * 5)})`; ctx.lineWidth = 8; ctx.beginPath(); ctx.arc(P.x, P.y - P.h * .5, P.h * .58, 0, 7); ctx.stroke();
      if (dist(bee.x, bee.y, P.x, P.y - P.h * .55) < P.h * .45) {
        we.phase = 'fertig'; bee.tx = P.x - P.h * .55; bee.ty = P.y - P.h * .95; summ.stop(); finger.drop(); sfx.win(); burst(P.x, P.y - P.h * .5, 40, COL); Confetti.burst(innerWidth / 2, innerHeight * .4);
        say('Hurra, die ganze Welt ist bunt! Danke, liebe Biene!'); dann(() => playMelody(WALZER, { bpm: 170 }), 700);
        dann(() => showEnd('Nochmal', startWelt, 'Blumenlied', startLied), 4200);
      }
    }
    drawBee(w);
    if (we.phase === 'flug' && we.idle > 1.5 && !we.wach) { const f = (T * .45) % 1; drawPic(ctx, '👆', bee.x + (W * .2 - bee.x) * f, bee.y + w * .5 + (H * .66 - bee.y) * f, 54); }
    zaehler(we.wach, we.dinge.length, (i, x, y, s) => mitte(tinted('songflower', COL[i % 5]), x, y, s));
  }

  /* ================= 2) Blumenlied: zuhören und nachspielen ================= */
  const RUNDEN = 4;
  const li = { phase: 'zeigen', folge: [], pos: 0, runde: 0, falsch: 0, hops: [0, 0, 0, 0, 0], zeig: 0, porkT: 0 };
  const liedOrt = i => {
    const hoch = S.H > S.W, s = hoch ? Math.min(S.W * .185, S.H * .16) : Math.min(S.W * .13, S.H * .27);
    return { s, x: hoch ? S.W * (.12 + i * .19) : S.W * (.36 + i * .138), y: S.H * (hoch ? .42 : .47) + (i % 2 ? s * .3 : 0), fuss: S.H * (hoch ? .66 : .9) };
  };
  const liedPork = () => S.H > S.W ? { x: S.W * .5, y: S.H * .97, h: S.H * .27 } : { x: S.W * .15, y: S.H * .95, h: Math.min(S.H * .5, S.W * .27) };
  function ton(i) { li.hops[i] = 1; tone([NOTE[TON[i]]], { dur: .3, type: 'triangle', vol: .22 }); const o = liedOrt(i); burst(o.x, o.y, 9, [COL[i], '#fff']); }
  function startLied() {
    begin('lied'); li.runde = 0; li.falsch = 0; li.folge = [rand(0, 4)]; li.hops.fill(0); li.porkT = 0; li.phase = 'warten';
    const o = liedOrt(2); bee.x = bee.tx = o.x; bee.y = bee.ty = o.y - o.s * 1.2;
    say('Die Blumen können singen! Hör gut zu, was die Biene spielt.'); neueRunde(4200);
  }
  function neueRunde(ms) { let n; do n = rand(0, 4); while (n === li.folge[li.folge.length - 1]); li.folge.push(n); li.falsch = 0; vorspielen(ms); }
  function vorspielen(ms = 900) {
    li.phase = 'warten'; const z = ++li.zeig;
    dann(() => {
      if (z !== li.zeig || mode !== 'lied') return; li.phase = 'zeigen'; let i = 0;
      const next = () => {
        if (z !== li.zeig || mode !== 'lied') return;
        if (i >= li.folge.length) { li.phase = 'spielen'; li.pos = 0; say('Jetzt du!'); return; }
        const n = li.folge[i++], o = liedOrt(n); bee.tx = o.x; bee.ty = o.y - o.s * .75; dann(() => { if (z === li.zeig) ton(n); }, 430); dann(next, 950);
      };
      next();
    }, ms);
  }
  function tippBlume(p) {
    let i = -1, best = 1e9; for (let k = 0; k < 5; k++) { const o = liedOrt(k), d = Math.min(dist(p.x, p.y, o.x, o.y), p.y > o.y ? Math.abs(p.x - o.x) + 20 : 1e9); if (d < o.s * .72 && d < best && p.y < o.fuss + 20) { best = d; i = k; } }
    if (i < 0) { const P = liedPork(); if (dist(p.x, p.y, P.x, P.y - P.h * .5) < P.h * .5) { li.porkT = 1; sfx.pop(); say('Hihi, das kitzelt!'); } return; }
    if (li.phase === 'warten' || li.phase === 'zeigen') { li.hops[i] = 1; sfx.touch(); return; }   // erst zuhören
    ton(i); buzz(8); const o = liedOrt(i); bee.tx = o.x; bee.ty = o.y - o.s * .95;
    if (li.phase !== 'spielen') return;   // am Ende: frei spielen
    if (i === li.folge[li.pos]) {
      li.pos++; if (li.pos < li.folge.length) return;
      li.runde++; li.porkT = 1.6; li.phase = 'warten'; dann(() => sfx.win(), 380);
      if (li.runde < RUNDEN) { dann(() => say(lobText() + ' ' + pick(['Jetzt kommt noch ein Ton dazu.', 'Das Lied wird länger!'])), 500); neueRunde(3600); return; }
      dann(() => {
        li.phase = 'frei'; li.porkT = 1e9; Confetti.burst(innerWidth / 2, innerHeight * .35);
        say('Du kannst das ganze Blumenlied! Jetzt darfst du spielen, was du magst.'); showEnd('Nochmal', startLied, 'Großes Fest', startFest);
      }, 700);
    } else {
      li.falsch++; li.phase = 'warten'; dann(() => { sfx.soft(); say(li.falsch > 1 ? 'Fast! Tipp auf die Blume, die leuchtet.' : 'Fast! Hör noch einmal genau hin.'); }, 350); vorspielen(3000);
    }
  }
  function liedFrame(dt) {
    stage.dataset.phase = 'lied:' + li.phase; moveBee(dt, 7); if (li.porkT > 0) li.porkT -= dt;
    const P = liedPork(), froh = li.porkT > 0;
    drawPork(P.x, P.y - (froh ? Math.abs(Math.sin(T * 6)) * 14 : 0), P.h, { froh, rot: Math.sin(T * (froh ? 6 : 1.6)) * (froh ? .06 : .02) });
    for (let i = 0; i < 5; i++) {
      const o = liedOrt(i), h = li.hops[i] = Math.max(0, li.hops[i] - dt * 1.8), wieg = Math.sin(T * 1.7 + i * 1.3) * o.s * .05, y = o.y - Math.sin(h * Math.PI) * o.s * .22;
      ctx.lineCap = 'round'; ctx.strokeStyle = '#3f8f35'; ctx.lineWidth = o.s * .12; ctx.beginPath(); ctx.moveTo(o.x, o.fuss); ctx.quadraticCurveTo(o.x - wieg * 2, (o.fuss + y) / 2, o.x + wieg, y); ctx.stroke();
      ctx.strokeStyle = 'rgba(190,240,140,.6)'; ctx.lineWidth = o.s * .035; ctx.beginPath(); ctx.moveTo(o.x - o.s * .025, o.fuss); ctx.quadraticCurveTo(o.x - wieg * 2 - o.s * .025, (o.fuss + y) / 2, o.x + wieg - o.s * .025, y); ctx.stroke();
      ctx.fillStyle = '#5cb548'; for (const q of [-1, 1]) { ctx.save(); ctx.translate(o.x - wieg, y + (o.fuss - y) * (q > 0 ? .62 : .76)); ctx.rotate(q * -.55); ctx.beginPath(); ctx.ellipse(q * o.s * .2, 0, o.s * .22, o.s * .09, 0, 0, 7); ctx.fill(); ctx.restore(); }
      const hilf = li.phase === 'spielen' && li.falsch > 1 && li.folge[li.pos] === i;
      if (hilf || h > .3) { const g = ctx.createRadialGradient(o.x, y, o.s * .3, o.x, y, o.s * .85), a = hilf ? .75 + .25 * Math.sin(T * 7) : h; g.addColorStop(0, `rgba(255,248,190,${a})`); g.addColorStop(1, 'rgba(255,248,190,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(o.x, y, o.s * .85, 0, 7); ctx.fill(); }
      mitte(tinted('songflower', COL[i]), o.x + wieg, y, o.s * (1 + h * .22), Math.sin(T * 1.7 + i) * .06 + Math.sin(h * 9) * .12);
    }
    drawBee(beeW() * .8);
    zaehler(li.runde, RUNDEN, (i, x, y, s) => drawPic(ctx, '💖', x, y, s));
  }

  /* ================= 3) Stachelschwein schmücken und feiern ================= */
  const SACHEN = ['b0', 'apple', 'b2', 'strawberry', 'b3', 'bow', 'b4', 'heart', 'star', 'leaves'], GENUG = 5, VOLL = 16;
  function bildVon(n) { return /^b\d$/.test(n) ? tinted('songflower', COL[+n[1]]) : spr(n); }
  const fe = { phase: 'schmuck', deko: [], hand: null, zurueck: [], t0: 0, gesagt: false };
  const festPork = () => { const hoch = S.H > S.W, t = regal(); return { x: S.W * .5, y: t.y0 - (hoch ? S.H * .06 : 6), h: Math.min((t.y0) * .84, S.W * .78) }; };
  function regal() { const n = SACHEN.length, r = S.W < 620 ? 2 : 1, c = Math.ceil(n / r), s = Math.min((S.W - 40) / c, 104, S.H * .17), h = s * r + 14; return { s, c, r, y0: S.H - h - 12, x0: S.W / 2 - s * c / 2, h }; }
  const platz = i => { const t = regal(); return { x: t.x0 + (i % t.c + .5) * t.s, y: t.y0 + 7 + (Math.floor(i / t.c) + .5) * t.s, s: t.s * .74 }; };
  // Liegt der Punkt auf den Stacheln oder dem Körper? Fächer = Halbkreis um die Bildmitte
  const trifft = (p, P) => { const u = (p.x - P.x) / P.h, v = (p.y - P.y) / P.h; return Math.hypot(u / .52, (v + .52) / .56) < 1; };
  const imGesicht = (u, v) => GESICHT.some(([x, y, r]) => Math.hypot(u - x, v - y) < r);
  const GESICHT = [[-.19, -.68, .17]];
  function startFest() {
    begin('fest'); fe.phase = 'schmuck'; fe.deko = []; fe.hand = null; fe.zurueck = []; fe.gesagt = false; const P = festPork(); bee.x = bee.tx = P.x - P.h * .75; bee.y = bee.ty = P.y - P.h * .85;
    say('Das Stachelschwein macht sich schön fürs Fest! Steck ihm bunte Sachen auf die Stacheln.');
  }
  function stecke(n, u, v) {
    if (fe.deko.length >= VOLL) fe.deko.shift();
    if (imGesicht(u, v)) { const [gx, gy, r] = GESICHT[0], a = Math.atan2(v - gy, u - gx) || -1.5; u = gx + Math.cos(a) * (r + .03); v = gy + Math.sin(a) * (r + .03); }   // Augen und Mund bleiben frei
    fe.deko.push({ n, x: u, y: v, s: .15, r: (Math.random() - .5) * .6, t: T }); const P = festPork(), l = fe.deko.length;
    sfx.snap(); tone([NOTE[TON[l % 5]]], { dur: .2, type: 'triangle', vol: .14 }); burst(P.x + u * P.h, P.y + v * P.h, 12);
    if (l === 1) say('Pieks! Das hält gut.'); else if (l === 3) say('Oh, wie hübsch!'); else if (l === GENUG) { festBtn.classList.add('show'); say('So schön! Tipp auf den Knopf, dann feiern wir. Du kannst auch noch mehr anstecken.'); } else if (l === 9) say('So ein schickes Stachelschwein!');
  }
  function festDown(p) {
    if (fe.phase !== 'schmuck') { burst(p.x, p.y, 12, COL); tone([NOTE[pick(TON)]], { dur: .2, type: 'triangle', vol: .12 }); return; }
    const P = festPork();
    for (let i = 0; i < SACHEN.length; i++) { const o = platz(i); if (Math.abs(p.x - o.x) < o.s * .7 && Math.abs(p.y - o.y) < o.s * .7) { fe.hand = { n: SACHEN[i], x: p.x, y: p.y, i, x0: p.x, y0: p.y, zug: false }; sfx.touch(); buzz(6); return; } }
    // Schon Angestecktes wieder in die Hand nehmen
    for (let i = fe.deko.length - 1; i >= 0; i--) { const d = fe.deko[i]; if (dist(p.x, p.y, P.x + d.x * P.h, P.y + d.y * P.h) < Math.max(34, d.s * P.h * .55)) { fe.deko.splice(i, 1); fe.hand = { n: d.n, x: p.x, y: p.y, i: SACHEN.indexOf(d.n), x0: p.x, y0: p.y, zug: true }; sfx.pop(); return; } }
    if (trifft(p, P)) { sfx.pop(); say('Hihi, das kitzelt!'); burst(p.x, p.y, 6); }
  }
  function festMove(p) { const h = fe.hand; if (!h) return; h.x = p.x; h.y = p.y; if (dist(p.x, p.y, h.x0, h.y0) > 16) h.zug = true; }
  function festUp() {
    const h = fe.hand; if (!h) return; fe.hand = null; const P = festPork();
    if (fe.phase !== 'schmuck') return;
    if (!h.zug) { fe.zurueck.push({ n: h.n, x: h.x, y: h.y, f: 0, u: .08 + Math.random() * .24, v: -.88 + Math.random() * .6 }); return; }   // nur angetippt: fliegt von selbst hin
    if (trifft(h, P)) stecke(h.n, (h.x - P.x) / P.h, (h.y - P.y) / P.h); else { sfx.soft(); fe.zurueck.push({ n: h.n, x: h.x, y: h.y, f: 0, i: h.i }); }
  }
  festBtn.addEventListener('click', once(() => {
    if (mode !== 'fest' || fe.phase !== 'schmuck') return; festBtn.classList.remove('show'); fe.phase = 'fest'; fe.hand = null; fe.t0 = T; sfx.win(); Confetti.burst(innerWidth / 2, innerHeight * .35);
    const ende = () => showEnd('Nochmal schmücken', startFest, 'Etwas anderes', showMenu);
    say('Jetzt tanzen wir alle zusammen!');
    dann(async () => {
      if (await Lied.play()) { dann(ende, 9000); return; }
      playMelody(WALZER, { bpm: 150, vol: .14 }); dann(() => say(VERS), 10200); dann(() => playMelody([...WALZER, ...WALZER], { bpm: 160, vol: .12 }), 23500); dann(ende, 21500);
    }, 2200);
  }));
  function festFrame(dt) {
    stage.dataset.phase = 'fest:' + fe.phase; const P = festPork(), tanz = fe.phase === 'fest';
    if (tanz) {
      // Biene fliegt Kreise, Blumen wiegen sich, alle paar Augenblicke steigen Herzen auf
      const a = (T - fe.t0) * 1.5; bee.tx = P.x + Math.cos(a) * Math.min(P.h * .78, S.W * .4); bee.ty = P.y - P.h * .62 + Math.sin(a * 2) * P.h * .22;
      for (let i = 0; i < 6; i++) { const x = S.W * (i < 3 ? .06 + i * .085 : .77 + (i - 3) * .085), s = Math.min(S.W, S.H) * .11, y = S.H * .8 + (i % 2) * s * .5 - Math.abs(Math.sin(T * 4.6 + i)) * s * .35; mitte(tinted('songflower', COL[i % 5]), x, y, s, Math.sin(T * 4.6 + i) * .3); }
      if (Math.random() < dt * 5) parts.push({ x: Math.random() * S.W, y: S.H * .9, vx: (Math.random() - .5) * 60, vy: -330 - Math.random() * 160, l: 2, c: pick(COL), r: 6 });
    }
    moveBee(dt, tanz ? 6 : 3);
    const hinten = tanz && Math.cos((T - fe.t0) * .75) < 0; if (hinten) drawBee(beeW());
    const takt = T * 4.6;
    drawPork(P.x + (tanz ? Math.sin(takt / 2) * P.h * .06 : 0), P.y + (tanz ? S.H * .06 - Math.abs(Math.sin(takt)) * P.h * .06 : 0), P.h, { froh: tanz || (fe.deko.length > 0 && T - fe.deko[fe.deko.length - 1].t < 1.1), rot: tanz ? Math.sin(takt / 2) * .1 : Math.sin(T * 1.6) * .012, sy: tanz ? 1 - Math.abs(Math.cos(takt)) * .04 : 1, deko: fe.deko });
    if (!hinten) drawBee(beeW());
    if (tanz) return;
    const t = regal(); ctx.fillStyle = 'rgba(255,255,255,.9)'; ctx.beginPath(); ctx.roundRect ? ctx.roundRect(t.x0 - 12, t.y0, t.s * t.c + 24, t.h, 30) : ctx.rect(t.x0 - 12, t.y0, t.s * t.c + 24, t.h); ctx.fill();
    SACHEN.forEach((n, i) => { const o = platz(i), im = bildVon(n); if (!im) return; const iw = im.naturalWidth || im.width, ih = im.naturalHeight || im.height; mitte(im, o.x, o.y, o.s * Math.min(1, iw / ih), Math.sin(T * 1.8 + i) * .05); });
    fe.zurueck = fe.zurueck.filter(z => {
      z.f += dt * 2.6; const f = Math.min(1, z.f), o = z.i === undefined ? { x: P.x + z.u * P.h, y: P.y + z.v * P.h } : platz(z.i);
      mitte(bildVon(z.n), z.x + (o.x - z.x) * f, z.y + (o.y - z.y) * f - Math.sin(f * Math.PI) * 60, P.h * .15); if (f >= 1 && z.i === undefined) stecke(z.n, z.u, z.v); return f < 1;
    });
    if (fe.hand) mitte(bildVon(fe.hand.n), fe.hand.x, fe.hand.y - 18, P.h * .18, Math.sin(T * 8) * .08);
    if (!fe.deko.length && !fe.hand && T % 5 > 2) { const f = (T % 5 - 2) / 3, o = platz(4); drawPic(ctx, '👆', o.x + (P.x + P.h * .25 - o.x) * f, o.y + 20 + (P.y - P.h * .75 - o.y) * f, 54); }
  }

  /* ---------- Finger ---------- */
  const lenke = e => { const p = S.pt(e), w = beeW(); bee.tx = clamp(p.x, w * .3, S.W - w * .3); bee.ty = clamp(p.y - w * .3, w * .3, S.H - w * .3); we.idle = 0; };
  const finger = oneFinger(S.cv, {
    down: e => { const p = S.pt(e); if (mode === 'welt') { if (we.phase === 'fertig') { burst(p.x, p.y, 10, COL); tone([NOTE[pick(TON)]], { dur: .2, vol: .1 }); return false; } summ.start(); lenke(e); } else if (mode === 'lied') { tippBlume(p); return false; } else if (mode === 'fest') festDown(p); },
    move: e => { if (mode === 'welt' && we.phase !== 'fertig') lenke(e); else if (mode === 'fest') festMove(S.pt(e)); },
    up: () => { summ.stop(); if (mode === 'fest') festUp(); }
  });

  /* ---------- Eigenes Lied (nur für Eltern): bleibt auf diesem Gerät ---------- */
  const Lied = (() => {
    const KEY = 'bieneLied'; let quelle = null, nr = 0;
    const stop = () => { nr++; if (quelle) { const q = quelle; quelle = null; try { q.g.gain.setTargetAtTime(0, actx.currentTime, .08); q.stop(actx.currentTime + .4); } catch (e) {} } };
    const lesen = d => new Promise((ja, nein) => { const a = audio(); if (!a) { nein(new Error('kein Ton')); return; } const p = a.decodeAudioData(d, ja, nein); if (p && p.catch) p.catch(() => {}); });
    return {
      stop, async info() { const v = await Pics.get(KEY); return v && v.a ? v.n : ''; },
      async set(f) { const a = await f.arrayBuffer(); await lesen(a.slice(0)); await Pics.set(KEY, { a, n: f.name }); if (!await this.info()) throw new Error('voll'); },
      del: () => Pics.set(KEY, null),
      // true = Lied läuft. Sonst spielt das Fest den eigenen Walzer.
      async play() {
        if (!soundOn) return false; stop(); const my = nr;
        try {
          const v = await Pics.get(KEY); if (!v || !v.a) return false; const b = await lesen(v.a.slice(0)); if (my !== nr) return true;
          const a = audio(), q = a.createBufferSource(), g = a.createGain(); q.buffer = b; g.gain.value = .75; q.connect(g); g.connect(a.destination); q.g = g; q.onended = () => { if (quelle === q) quelle = null; }; q.start(); quelle = q; return true;
        } catch (e) { return false; }
      },
      get an() { return !!quelle; }
    };
  })();
  const box = document.createElement('div'); box.className = 'voicebox bi-box';
  box.innerHTML = `<div class="voicebox-in"><div class="vb-head"><b>Euer Lied fürs Fest</b><button class="vb-close" aria-label="Schließen">${ICON.no}</button></div>
    <p class="vb-info">Wähle eine eigene Audiodatei (MP3, M4A oder WAV), zum Beispiel ein gekauftes Lied aus der Dateien-App. Sie wird nur auf diesem iPad gespeichert und läuft auch ohne Internet. Lieder aus Apple Music oder Spotify lassen sich nicht auswählen.</p>
    <p class="bi-name"></p>
    <div class="bi-row"><label class="bi-wahl">Datei auswählen<input type="file" accept="audio/*,.mp3,.m4a,.aac,.wav"></label><button class="bi-hoer">Anhören</button><button class="bi-weg">Entfernen</button></div></div>`;
  document.body.appendChild(box);
  const nameEl = $('.bi-name', box), inp = $('input', box);
  const zeige = async (t) => { const n = await Lied.info(); nameEl.textContent = t || (n ? 'Gespeichert: ' + n : 'Noch kein Lied gewählt. Das Fest spielt eine eigene Melodie.'); box.classList.toggle('hat', !!n); };
  inp.addEventListener('change', async () => {
    const f = inp.files[0]; inp.value = ''; if (!f) return; Lied.stop(); nameEl.textContent = 'Wird gespeichert …';
    try { await Lied.set(f); zeige(); } catch (e) { zeige(e && e.message === 'voll' ? 'Das Lied konnte nicht gespeichert werden. Vielleicht ist der Speicher voll.' : 'Diese Datei lässt sich nicht abspielen. Bitte MP3, M4A oder WAV nehmen.'); }
  });
  $('.bi-hoer', box).addEventListener('click', async () => { if (Lied.an) { Lied.stop(); return; } if (!await Lied.play()) zeige(soundOn ? 'Das Lied lässt sich nicht abspielen.' : 'Der Ton ist auf der Startseite ausgeschaltet.'); });
  $('.bi-weg', box).addEventListener('click', async () => { Lied.stop(); await Lied.del(); zeige(); });
  $('.vb-close', box).addEventListener('click', () => { Lied.stop(); box.classList.remove('show'); });
  makeHold($('#bi-lied'), () => { stopMelody(); zeige(); box.classList.add('show'); }, 1500);

  const START = { welt: startWelt, lied: startLied, fest: startFest };
  $('#bi-menu').addEventListener('click', () => { sfx.pop(); showMenu(); });
  stage._b = () => ({ mode, S, bee, we, li, fe, liedOrt, platz, festPork, porkOrt, Lied });   // für automatische Tests
  registerScreen('biene', {
    hint() {
      if (mode === 'menu' || endBox.classList.contains('show')) return null;
      const r = S.cv.getBoundingClientRect(), at = (x, y) => [r.left + x, r.top + y];
      if (mode === 'welt' && we.phase !== 'fertig') { const d = we.dinge.find(d => !d.wach), P = porkOrt(); return { from: at(bee.x, bee.y), to: d ? at(d.x * S.W, d.y * S.H) : at(P.x, P.y - P.h * .5) }; }
      if (mode === 'lied' && li.phase === 'spielen') { const o = liedOrt(li.folge[li.pos]); return { at: at(o.x, o.y) }; }
      if (mode === 'fest' && fe.phase === 'schmuck') { if (festBtn.classList.contains('show')) return festBtn; const o = platz(0), P = festPork(); return { from: at(o.x, o.y), to: at(P.x + P.h * .3, P.y - P.h * .7) }; }
      return null;
    },
    enter() { showMenu(); },
    leave() { stopAll(); finger.drop(); fe.hand = null; box.classList.remove('show'); mode = 'menu'; }
  });
})();
