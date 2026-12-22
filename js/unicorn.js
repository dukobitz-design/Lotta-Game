'use strict';
/* ================= Einhorn: über Regenbögen rutschen, Regenbogen mit dem Weihnachtsmann malen, Regenbogen-Zuckerl machen ================= */
(() => {
  const stage = $('#un-stage');
  const EMOJI_FONT = '"Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif';
  const RAINBOW = [
    { c: '#ff4d6d', n: 'Rot' }, { c: '#ff9f1c', n: 'Orange' }, { c: '#ffd23f', n: 'Gelb' },
    { c: '#6cc551', n: 'Grün' }, { c: '#4cc9f0', n: 'Blau' }, { c: '#9b5de5', n: 'Lila' }
  ];
  // Das Einhorn (schaut nach rechts)
  const UNI = `<image href="img/unicorn.webp" width="210" height="180"/>`;
  const uniSVG = `<svg viewBox="0 0 210 180">${UNI}</svg>`;
  const uniImg = () => spr('unicorn');

  const menu = document.createElement('div'); menu.className = 'un-menu'; stage.appendChild(menu);
  const endBox = document.createElement('div'); endBox.className = 'v-end'; stage.appendChild(endBox);
  const ARTS = {
    slide: `<svg viewBox="0 0 200 140">${crop('wolken', 380, 330, 400)}${[0, 1, 2, 3, 4, 5].map(i => `<path d="M14 ${40 + i * 7}Q100 ${-10 + i * 7} 186 ${110 + i * 4}" stroke="${RAINBOW[i].c}" stroke-width="8" fill="none"/>`).join('')}${fig('cloud', -18, 32, 76, 43)}${fig('cloud', 146, 96, 76, 43)}<g transform="translate(70 4) scale(.36)">${UNI}</g></svg>`,
    paint: `<svg viewBox="0 0 200 140">${crop('wiese', 380, 330, 400)}${[0, 1, 2, 3, 4, 5].map(i => `<path d="M${40 + i * 10} 130A${70 - i * 10} ${70 - i * 10} 0 0 1 ${180 - i * 10} 130" stroke="${i < 3 ? RAINBOW[i].c : '#e4e0ea'}" stroke-width="9" fill="none" ${i < 3 ? '' : 'stroke-dasharray="6 5"'}/>`).join('')}${fig('santa', -4, 68, 70, 72)}${fig('tile-palette', 86, 96, 44, 40)}</svg>`,
    candy: `<svg viewBox="0 0 200 140">${crop('salon', 380, 200, 400)}${fig('lollipop', 40, 8, 110, 128)}<g transform="translate(140 74) scale(.28)">${UNI}</g></svg>`
  };
  function showMenu() {
    mode = 'menu'; stopLoop(); endBox.classList.remove('show'); hideAll(); menu.style.display = '';
    stage.dataset.phase = 'menu';
    menu.innerHTML = `<div class="g-bg">${BACKDROP.wolken}</div><div class="un-head">${uniSVG}<div class="k-q">Was macht das Einhorn heute?</div></div>
      <div class="un-cards">
        <button class="un-card" data-m="slide">${ARTS.slide}<b>Rutschen</b></button>
        <button class="un-card" data-m="paint">${ARTS.paint}<b>Regenbogen malen</b></button>
        <button class="un-card" data-m="candy">${ARTS.candy}<b>Zuckerl machen</b></button>
      </div>`;
    $$('.un-card', menu).forEach(b => b.addEventListener('click', () => { if (mode !== 'menu') return; sfx.pop(); ({ slide: startSlide, paint: startPaint, candy: startCandy })[b.dataset.m](); }));
    say('Was macht das Einhorn heute? Rutschen, Regenbogen malen, oder Zuckerl machen?');
  }
  function hideAll() { menu.style.display = 'none'; S.cv.style.display = 'none'; paintBox.style.display = 'none'; candyBar.style.display = 'none'; }
  function showEnd(label, again) {
    endBox.innerHTML = `<button class="g-go" id="un-again">${ICON.again}<b>${label}</b></button><button class="g-go alt" id="un-back">${uniSVG}<b>Etwas anderes</b></button>`;
    endBox.classList.add('show');
    $('#un-again').addEventListener('click', once(() => { sfx.pop(); endBox.classList.remove('show'); again(); }));
    $('#un-back').addEventListener('click', once(() => { sfx.pop(); showMenu(); }));
  }

  /* ---------- gemeinsame Zeichenfläche ---------- */
  const S = makeStageCanvas(stage); const { ctx } = S; S.cv.style.display = 'none';
  let mode = 'menu', raf = 0, last = 0, T = 0, parts = [];
  const emoji = (e, x, y, size, flip) => drawPic(ctx, e, x, y, size, flip);
  function cloud(x, y, s) { drawSpr(ctx, 'cloud', x, y + 62 * s, 190 * s); }
  function burst(x, y, n, cols) { for (let i = 0; i < n; i++) { const a = Math.random() * 6.28, sp = 60 + Math.random() * 200; parts.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 80, l: .7 + Math.random() * .5, c: pick(cols) }); } }
  function drawParts(dt) {
    parts = parts.filter(p => (p.l -= dt) > 0);
    for (const p of parts) { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 260 * dt; ctx.globalAlpha = Math.min(1, p.l * 2); ctx.fillStyle = p.c; ctx.beginPath(); ctx.arc(p.x, p.y, 5, 0, 7); ctx.fill(); }
    ctx.globalAlpha = 1;
  }
  function drawUni(x, y, w, rot = 0, flip = false) {   // x,y = Mitte unten (Hufe)
    const img = uniImg(); if (!img.complete) return;
    w *= .84; const h = w * img.naturalHeight / img.naturalWidth;
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); if (flip) ctx.scale(-1, 1); ctx.drawImage(img, -w * .48, -h, w, h); ctx.restore();
  }
  function frame(t) {
    raf = requestAnimationFrame(frame);
    const dt = Math.min(.05, (t - (last || t)) / 1000); last = t; T += dt;
    stage.dataset.phase = mode + ':' + (mode === 'slide' ? sl.phase : mode === 'candy' ? cd.phase : '');
    if (mode === 'slide') slideFrame(dt); else if (mode === 'candy') candyFrame(dt);
    drawParts(dt);
  }
  function startLoop() { if (!raf) { last = 0; raf = requestAnimationFrame(frame); } }
  function stopLoop() { cancelAnimationFrame(raf); raf = 0; }

  /* ================= 1) Über Regenbögen rutschen ================= */
  const SLIDES = 5;
  const sl = { phase: 'draw', path: [], drawing: false, prog: 0, count: 0, stars: [], fade: 0, a: null, b: null, got: 0, hintT: 0 };
  function startSlide() {
    mode = 'slide'; hideAll(); S.cv.style.display = 'block'; S.resize();
    sl.count = 0; sl.got = 0; parts = []; newSlide(true); startLoop();
  }
  S.onScale = (kx, ky) => {
    parts = []; if (!sl.a) return;
    for (const p of [sl.a, sl.b, ...sl.stars, ...sl.path]) { p.x *= kx; p.y *= ky; }
    if (sl.len && sl.path.length > 1 && sl.phase === 'slide') { const f = sl.prog / Math.max(1, sl.len[sl.len.length - 1]); sl.len = [0]; for (let i = 1; i < sl.path.length; i++) sl.len.push(sl.len[i - 1] + dist(sl.path[i], sl.path[i - 1])); sl.prog = f * sl.len[sl.len.length - 1]; }
  };
  function newSlide(first) {
    const W = S.W, H = S.H, lastOne = sl.count === SLIDES - 1;
    sl.a = { x: W * .14, y: H * .3 };
    sl.b = { x: W * (.7 + Math.random() * .16), y: H * (.62 + Math.random() * .16), castle: lastOne };
    sl.path = []; sl.drawing = false; sl.prog = 0; sl.phase = 'draw'; sl.fade = 0; sl.hintT = 0;
    // Sterne und Zuckerl zwischen den Wolken (etwas neben der geraden Linie)
    sl.stars = [];
    for (let i = 1; i <= 3; i++) {
      const f = i / 4, side = (i % 2 ? -1 : 1) * H * (.06 + Math.random() * .08);
      sl.stars.push({ x: sl.a.x + (sl.b.x - sl.a.x) * f, y: sl.a.y + (sl.b.y - sl.a.y) * f + side - H * .05, e: pick(['⭐', '🍬', '💎', '🍭']), got: false });
    }
    if (first) say('Mal einen Regenbogen! Vom Einhorn bis zur anderen Wolke. Dann rutscht das Einhorn hinunter!');
    else if (lastOne) say('Jetzt noch bis zum Regenbogen-Schloss!');
    else say(pick(['Und noch eine Rutsche!', 'Mal den nächsten Regenbogen!', 'Wohin rutscht das Einhorn jetzt?']));
  }
  const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
  const finger = oneFinger(S.cv, { down: e => {
    if (mode === 'slide') {
      const p = S.pt(e); if (sl.phase !== 'draw') { tapSky(p); return false; }
      if (dist(p, { x: sl.a.x, y: sl.a.y - 50 }) > Math.max(130, S.W * .12)) { sl.hintT = 2; sfx.soft(); say('Fang beim Einhorn an!'); return false; }
      sl.drawing = true; sl.fade = 0; sl.path = [{ x: sl.a.x + 30, y: sl.a.y }, p];
    } else if (mode === 'candy') candyDown(e);
  }, move: e => {
    if (mode === 'slide') {
      if (!sl.drawing) return; const p = S.pt(e), lp = sl.path[sl.path.length - 1];
      if (dist(p, lp) > 7) { sl.path.push({ x: lp.x + (p.x - lp.x) * .8, y: lp.y + (p.y - lp.y) * .8 }); if (sl.path.length % 5 === 0) tone([PENTA[Math.min(PENTA.length - 1, Math.floor(sl.path.length / 5))]], { dur: .08, vol: .05 }); }
    } else if (mode === 'candy') candyMove(e);
  }, up: e => upH(e) });
  // Himmel antippen: Funkeln und ein Glöckchen
  const PENTA = [262, 294, 330, 392, 440, 523, 587, 659, 784, 880, 1047, 1175, 1319, 1568, 1760];
  function tapSky(p) { burst(p.x, p.y, 10, ['#fff', '#ffd23f', '#ff8fc3']); tone([pick(PENTA)], { dur: .12, vol: .08 }); }
  const upH = e => {
    if (mode === 'candy') { candyUp(e); return; }
    if (mode !== 'slide' || !sl.drawing) return; sl.drawing = false;
    const end = sl.path[sl.path.length - 1];
    if (sl.path.length > 4 && dist(end, { x: sl.b.x, y: sl.b.y - 20 }) < Math.max(120, S.W * .1)) {
      sl.path.push({ x: sl.b.x, y: sl.b.y - 14 });
      // Weglänge vorberechnen
      sl.len = [0]; for (let i = 1; i < sl.path.length; i++) sl.len.push(sl.len[i - 1] + dist(sl.path[i], sl.path[i - 1]));
      sl.phase = 'slide'; sl.prog = 0; sfx.magic(); whoosh({ from: 1600, to: 400, dur: 1.1, vol: .08 }); say(pick(['Huiiii!', 'Juhuuu!', 'Wiiiie!']));
    } else { sl.fade = 1; sfx.soft(); say('Mal den Regenbogen ganz bis zur Wolke!'); }
  };
  function rainbowPath(pts, w, alpha = 1) {
    if (pts.length < 2) return;
    ctx.save(); ctx.globalAlpha = alpha; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    RAINBOW.forEach((r, i) => {
      ctx.strokeStyle = r.c; ctx.lineWidth = w * (1 - i / 6);
      ctx.beginPath(); ctx.moveTo(pts[0].x, pts[0].y); for (let j = 1; j < pts.length - 1; j++) ctx.quadraticCurveTo(pts[j].x, pts[j].y, (pts[j].x + pts[j + 1].x) / 2, (pts[j].y + pts[j + 1].y) / 2); ctx.lineTo(pts[pts.length - 1].x, pts[pts.length - 1].y); ctx.stroke();
    });
    ctx.restore();
  }
  function pointAt(s) {
    const L = sl.len; let i = 1; while (i < L.length - 1 && L[i] < s) i++;
    const a = sl.path[i - 1], b = sl.path[i], f = Math.min(1, Math.max(0, (s - L[i - 1]) / Math.max(1, L[i] - L[i - 1])));
    return { x: a.x + (b.x - a.x) * f, y: a.y + (b.y - a.y) * f, ang: Math.atan2(b.y - a.y, b.x - a.x) };
  }
  function slideFrame(dt) {
    const W = S.W, H = S.H, uw = Math.min(W * .13, 150);
    ctx.fillStyle = '#d9b8f3'; ctx.fillRect(0, 0, W, H); drawScene(ctx, 'wolken', W, H, 900, H);
    // kleine Hintergrundwolken und Funkeln
    for (let i = 0; i < 5; i++) cloud(((i * 260 + T * 12) % (W + 300)) - 150, H * (.12 + (i % 3) * .1), .5);
    ctx.fillStyle = 'rgba(255,255,255,.9)'; for (let i = 0; i < 14; i++) { const tw = Math.abs(Math.sin(T * 2 + i)); ctx.globalAlpha = tw; ctx.beginPath(); ctx.arc((i * 137) % W, (i * 89) % (H * .9), 2 + tw * 2, 0, 7); ctx.fill(); } ctx.globalAlpha = 1;
    // Wolken
    cloud(sl.a.x, sl.a.y + 18, 1.3);
    if (sl.b.castle) { cloud(sl.b.x, sl.b.y + 26, 1.4); drawSpr(ctx, 'castle', sl.b.x + 74, sl.b.y + 6, 170); cloud(sl.b.x + 70, sl.b.y + 34, .9); }
    else cloud(sl.b.x, sl.b.y + 18, 1.3);
    if (sl.phase === 'draw' && !sl.drawing) { ctx.strokeStyle = 'rgba(255,143,195,' + (.5 + .4 * Math.sin(T * 5)) + ')'; ctx.lineWidth = 6; ctx.setLineDash([10, 10]); ctx.beginPath(); ctx.arc(sl.b.x, sl.b.y - 10, 70, 0, 7); ctx.stroke(); ctx.setLineDash([]); }
    // Sterne
    sl.stars.forEach((s, i) => { if (!s.got) emoji(s.e, s.x, s.y + Math.sin(T * 3 + i) * 6, 44); });
    // Regenbogen
    if (sl.fade > 0) { sl.fade -= dt * 1.2; rainbowPath(sl.path, 46, Math.max(0, sl.fade)); if (sl.fade <= 0) sl.path = []; }
    else rainbowPath(sl.path, 46);
    // Einhorn
    if (sl.phase === 'draw') {
      drawUni(sl.a.x, sl.a.y + Math.sin(T * 3) * 2, uw);
      if (!sl.drawing && sl.path.length === 0) { const f = (T * .5) % 1; emoji('👆', sl.a.x + 40 + (sl.b.x - sl.a.x - 40) * f, sl.a.y + 30 + (sl.b.y - sl.a.y - 30) * f + Math.sin(f * Math.PI) * -60, 50); }
      if (sl.hintT > 0) { sl.hintT -= dt; ctx.strokeStyle = '#ffd23f'; ctx.lineWidth = 8; ctx.beginPath(); ctx.arc(sl.a.x, sl.a.y - 50, 90 + Math.sin(T * 10) * 6, 0, 7); ctx.stroke(); }
    } else if (sl.phase === 'slide') {
      const total = sl.len[sl.len.length - 1];
      const pt = pointAt(sl.prog), down = Math.sin(pt.ang);
      sl.prog += (280 + Math.max(0, down) * 380) * dt;
      drawUni(pt.x, pt.y - 6, uw, clamp(pt.ang, -.7, .7), Math.cos(pt.ang) < -.2);
      if (Math.random() < .5) parts.push({ x: pt.x - 20, y: pt.y - 10, vx: -40 + Math.random() * 30, vy: -30 - Math.random() * 40, l: .6, c: pick(RAINBOW).c });
      sl.stars.forEach(s => { if (!s.got && dist(s, { x: pt.x, y: pt.y - uw * .35 }) < uw * .6) { s.got = true; sl.got++; sfx.magic(); burst(s.x, s.y, 14, ['#ffd23f', '#fff', '#ff8fc3']); } });
      if (sl.prog >= total) {
        sl.phase = 'land'; sl.landT = 0; sl.count++; sfx.win();
        if (sl.count >= SLIDES) { Confetti.burst(innerWidth / 2, innerHeight * .4); say('Das Einhorn ist im Regenbogen-Schloss! Du hast ' + (sl.got > 10 ? 'ganz viele' : sl.got === 0 ? 'keine' : sl.got === 1 ? 'eine' : ZAHLWORT[sl.got] || sl.got) + (sl.got === 1 ? ' Sache' : ' Sachen') + ' eingesammelt. ' + lobText()); playMelody([['C5', 1], ['E5', 1], ['G5', 1], ['C6', 2], ['G5', 1], ['C6', 3]], { bpm: 170 }); later(() => { if (mode === 'slide') showEnd('Nochmal rutschen', startSlide); }, 2600); }
        else later(() => { if (mode === 'slide' && sl.phase === 'land') { sl.phase = 'jump'; sl.jT = 0; } }, 900);
      }
    } else if (sl.phase === 'land') {
      drawUni(sl.b.x, sl.b.y - 14 - Math.abs(Math.sin(T * 6)) * 14, uw);
    } else if (sl.phase === 'jump') {   // Einhorn hüpft zurück auf die obere Wolke
      sl.jT += dt / .9; const f = Math.min(1, sl.jT);
      drawUni(sl.b.x + (sl.a.x - sl.b.x) * f, sl.b.y + (sl.a.y - sl.b.y) * f - Math.sin(f * Math.PI) * H * .25, uw, 0, true);
      if (f >= 1) newSlide(false);
    }
    // Zähler oben
    const s = 46, x0 = W / 2 - SLIDES * s / 2;
    ctx.fillStyle = 'rgba(255,255,255,.85)'; ctx.beginPath(); ctx.roundRect ? ctx.roundRect(x0 - 12, 10, SLIDES * s + 24, s + 10, 22) : ctx.rect(x0 - 12, 10, SLIDES * s + 24, s + 10); ctx.fill();
    for (let i = 0; i < SLIDES; i++) { if (i < sl.count) emoji('🌈', x0 + i * s + s / 2, 15 + s / 2, 34); else { ctx.fillStyle = '#f3dcec'; ctx.beginPath(); ctx.arc(x0 + i * s + s / 2, 15 + s / 2, 11, 0, 7); ctx.fill(); } }
  }

  /* ================= 2) Regenbogen malen mit dem Weihnachtsmann ================= */
  const MIX = { 'Rot+Gelb': 'Orange', 'Gelb+Blau': 'Grün', 'Rot+Blau': 'Lila' };
  const RECIPE = { Orange: ['Rot', 'Gelb'], 'Grün': ['Gelb', 'Blau'], Lila: ['Rot', 'Blau'] };
  const col = n => RAINBOW.find(r => r.n === n).c;
  const SEG = 30, CX = 200, CY = 222, R0 = 186, BW = 27;
  const arcD = (r, a0, a1) => { const p = a => [CX + Math.cos(a) * r, CY + Math.sin(a) * r]; const [x0, y0] = p(a0), [x1, y1] = p(a1); return `M${x0.toFixed(1)} ${y0.toFixed(1)}A${r} ${r} 0 0 1 ${x1.toFixed(1)} ${y1.toFixed(1)}`; };
  const paintBox = document.createElement('div'); paintBox.className = 'un-paint'; paintBox.style.display = 'none'; stage.appendChild(paintBox);
  paintBox.innerHTML = `<div class="g-bg">${BACKDROP.wiese}</div>
    <div class="un-santa"><div class="un-santa-e">${picHTML('🎅')}</div><div class="un-bubble"></div></div>
    <svg class="un-rb" viewBox="0 0 400 236">
      <g class="un-base">${RAINBOW.map((r, i) => `<path d="${arcD(R0 - i * BW, Math.PI, 2 * Math.PI)}" stroke="#ece6f3" stroke-width="${BW - 3}" fill="none" stroke-linecap="round"/><path d="${arcD(R0 - i * BW, Math.PI, 2 * Math.PI)}" stroke="#d4c9e2" stroke-width="2" stroke-dasharray="6 8" fill="none"/>`).join('')}</g>
      <g class="un-segs"></g><g class="un-glow"></g>
      <g transform="translate(150 150) scale(.42)" class="un-runi">${UNI}</g>
    </svg>
    <div class="un-tools">
      <div class="un-pots">${['Rot', 'Gelb', 'Blau'].map(n => `<button class="un-pot" data-n="${n}" style="--c:${col(n)}"><i><img src="img/pot-${n.toLowerCase()}.webp" alt=""></i><b>${n}</b></button>`).join('')}</div>
      <div class="un-bowl"><img src="img/bowl.webp" alt=""><i></i><b>Mischen</b></div>
      <div class="un-brush"><i></i><span>🖌️</span></div>
    </div>
    <div class="un-sleigh"><img src="img/santa-sleigh.webp" alt=""></div>`;
  const segG = $('.un-segs', paintBox), glowG = $('.un-glow', paintBox), rbSvg = $('.un-rb', paintBox), bubble = $('.un-bubble', paintBox), bowl = $('.un-bowl', paintBox), brushEl = $('.un-brush', paintBox), sleigh = $('.un-sleigh', paintBox);
  const pt = { arc: 0, painted: null, brush: null, bowl: [], wrong: 0, nagT: 0, busy: false };
  function santa(t, speak = true) { bubble.textContent = t; bubble.classList.remove('pop'); void bubble.offsetWidth; bubble.classList.add('pop'); if (speak) say(t); }
  // Weihnachtsmann und Einhorn antippen: sie freuen sich
  $('.un-santa-e', paintBox).addEventListener('click', e => { const t = e.currentTarget; t.classList.remove('hopp'); void t.offsetWidth; t.classList.add('hopp'); tone([196, 175, 165], { dur: .2, type: 'triangle', gap: .22, vol: .2 }); say(pick(['Ho ho ho!', 'Ho ho ho! Das kitzelt!', 'Ho ho ho! Du malst toll!'])); });
  function startPaint() {
    mode = 'paint'; stopLoop(); hideAll(); paintBox.style.display = ''; stage.dataset.phase = 'paint';
    pt.arc = 0; segG.innerHTML = ''; bubble.textContent = 'Ho ho ho!'; sleigh.classList.remove('fly'); paintBox.classList.remove('done');
    say('Ho ho ho! Mein Schlitten braucht einen Regenbogen. Hilfst du mir beim Malen?');
    later(() => { if (mode === 'paint') nextArc(); }, 300);
  }
  function setBrush(n) { pt.brush = n; brushEl.style.setProperty('--c', n ? col(n) : '#fff'); brushEl.classList.toggle('full', !!n); }
  function setBowl(list) { pt.bowl = list; const i = $('i', bowl); i.style.background = list.length === 0 ? '#fff' : list.length === 1 ? col(list[0]) : `linear-gradient(90deg, ${col(list[0])} 50%, ${col(list[1])} 50%)`; }
  function nextArc() {
    if (pt.arc >= 6) return finishPaint();
    pt.painted = new Array(SEG).fill(false); pt.wrong = 0; setBrush(null); setBowl([]);
    $$('.un-pot', paintBox).forEach(b => b.classList.remove('glow'));
    const need = RAINBOW[pt.arc].n, r = R0 - pt.arc * BW;
    glowG.innerHTML = `<path d="${arcD(r, Math.PI, 2 * Math.PI)}" stroke="${RAINBOW[pt.arc].c}" stroke-width="${BW - 3}" fill="none" stroke-linecap="round" class="un-target"/>`;
    bowl.classList.toggle('show', !!RECIPE[need]);
    const delay = pt.arc === 0 ? 5200 : 200;
    const arc = pt.arc;
    later(() => {
      if (mode !== 'paint' || pt.arc !== arc || pt.brush || pt.bowl.length) return;
      if (RECIPE[need]) santa(`Jetzt brauchen wir ${need}. ${need} gibt es nicht im Topf. Mische zwei Farben in der Schüssel!`);
      else santa(`Jetzt brauchen wir ${need}. Tipp auf den Farbtopf ${need}!`);
    }, delay);
  }
  $$('.un-pot', paintBox).forEach(b => b.addEventListener('click', () => {
    if (pt.busy || pt.arc >= 6) return;
    const n = b.dataset.n, need = RAINBOW[pt.arc].n; sfx.pop(); b.classList.remove('dip'); void b.offsetWidth; b.classList.add('dip');
    if (!RECIPE[need]) {
      if (n === need) { setBrush(n); santa(`${n}! Jetzt reib mit dem Finger über den leuchtenden Streifen.`); }
      else { sfx.soft(); santa(`Das ist ${n}. Wir brauchen ${need}!`); }
      return;
    }
    // Mischen
    if (pt.bowl.length >= 2) setBowl([]);
    setBowl([...pt.bowl, n]);
    if (pt.bowl.length === 2) {
      const [a, c] = pt.bowl, key = [a, c].sort((x, y) => ['Rot', 'Gelb', 'Blau'].indexOf(x) - ['Rot', 'Gelb', 'Blau'].indexOf(y)).join('+'), res = a === c ? a : MIX[key];
      pt.busy = true; bowl.classList.add('stir');
      later(() => {
        bowl.classList.remove('stir'); pt.busy = false; $('i', bowl).style.background = col(res);
        if (res === need) { setBrush(res); sfx.magic(); santa(`${a} und ${c} gibt ${res}! Toll gemischt! Jetzt reib über den Streifen.`); }
        else {
          pt.wrong++; sfx.soft(); santa(`Oh, das ist ${res} geworden. Für ${need} brauchen wir ${RECIPE[need][0]} und ${RECIPE[need][1]}.`);
          if (pt.wrong >= 1) $$('.un-pot', paintBox).forEach(x => x.classList.toggle('glow', RECIPE[need].includes(x.dataset.n)));
          later(() => setBowl([]), 1500);
        }
      }, 900);
    }
  }));
  function svgPt(e) { const r = rbSvg.getBoundingClientRect(); return { x: (e.clientX - r.left) / r.width * 400, y: (e.clientY - r.top) / r.height * 236 }; }
  const smear = makeRub({ freq: 1500, vol: .1, wob: .3 });
  oneFinger(rbSvg, { down: e => { if (mode !== 'paint') return false; paintAt(e); }, move: paintAt, up: () => smear.stop() });
  function paintAt(e) {
    if (pt.arc >= 6 || pt.busy) return;
    const p = svgPt(e), dx = p.x - CX, dy = p.y - CY, d = Math.hypot(dx, dy), r = R0 - pt.arc * BW;
    if (dy > 8 || Math.abs(d - r) > BW * .9) return;
    if (!pt.brush) { const now = performance.now(); if (now - pt.nagT > 3500) { pt.nagT = now; santa(RECIPE[RAINBOW[pt.arc].n] ? 'Erst die Farbe in der Schüssel mischen!' : 'Erst die Farbe aus dem Topf holen!'); } return; }
    let a = Math.atan2(dy, dx); if (a < 0) a += 2 * Math.PI; if (a < Math.PI) a = dx < 0 ? Math.PI : 2 * Math.PI;
    const s = Math.min(SEG - 1, Math.floor((a - Math.PI) / Math.PI * SEG));
    let added = false;
    for (const k of [s - 1, s, s + 1]) if (k >= 0 && k < SEG && !pt.painted[k]) { pt.painted[k] = true; added = true; segG.insertAdjacentHTML('beforeend', `<path d="${arcD(r, Math.PI + k / SEG * Math.PI - .01, Math.PI + (k + 1) / SEG * Math.PI + .01)}" stroke="${col(pt.brush)}" stroke-width="${BW - 2}" fill="none"/>`); }
    if (added) { smear.on(1); tone([PENTA[Math.floor(s / SEG * PENTA.length)]], { dur: .07, vol: .05 }); }
    if (pt.painted.filter(Boolean).length >= SEG - 2) {
      const n = pt.brush; segG.insertAdjacentHTML('beforeend', `<path d="${arcD(r, Math.PI, 2 * Math.PI)}" stroke="${col(n)}" stroke-width="${BW - 2}" fill="none" stroke-linecap="round"/>`);
      glowG.innerHTML = ''; sfx.win(); setBrush(null); pt.arc++;
      if (pt.arc < 6) santa(pick(['Wunderschön!', 'Super gemalt!', 'Prima!']) + ' ' + n + ' ist fertig.');
      pt.busy = true; later(() => { pt.busy = false; if (mode === 'paint') nextArc(); }, 1600);
    }
  }
  function finishPaint() {
    paintBox.classList.add('done'); bowl.classList.remove('show'); Confetti.burst(innerWidth / 2, innerHeight * .35);
    santa('Ho ho ho! Der Regenbogen ist fertig! Jetzt fliegen das Einhorn und ich mit dem Schlitten darüber. Danke, Lotta!');
    playMelody([['G4', 1], ['E5', 1], ['D5', 1], ['C5', 1], ['G4', 3], ['G4', .5], ['G4', .5], ['G4', 1], ['E5', 1], ['D5', 1], ['C5', 1], ['A4', 4]], { bpm: 170 });
    // Schlitten fliegt über den Regenbogen und landet dann groß in der Mitte
    let t0 = null; sleigh.classList.add('fly'); let trail = 0;
    const step = ts => {
      if (mode !== 'paint') return; if (t0 === null) t0 = ts;
      const r = rbSvg.getBoundingClientRect(), host = paintBox.getBoundingClientRect(), sw = sleigh.offsetWidth, sh = sleigh.offsetHeight;
      const f = Math.min(1, (ts - t0) / 4200), g = clamp((ts - t0 - 4200) / 1300, 0, 1), e = g * g * (3 - 2 * g), a = Math.PI * .96 + f * Math.PI * 1.02, rr = R0 + 20;
      const ax = clamp(r.left - host.left + (CX + Math.cos(a) * rr) / 400 * r.width, sw * .5, host.width - sw * .5), ay = Math.max(sh * .62, r.top - host.top + (CY + Math.sin(a) * rr) / 236 * r.height - sh * .2);
      const bx = r.left - host.left + r.width / 2, by = host.width > host.height ? host.height * .47 : r.top - host.top + r.height * .62, x = ax + (bx - ax) * e, y = ay + (by - ay) * e - Math.sin(e * Math.PI) * 40;
      const rot = clamp((a - 1.5 * Math.PI) * 26, -26, 26) * (1 - e) + (g >= 1 ? Math.sin(ts / 500) * 2 : 0);
      sleigh.style.transform = `translate(${x}px, ${y}px) translate(-50%, -50%) rotate(${rot}deg) scale(${1 + e * .5})`;
      if (f < 1 && ts - trail > 90) { trail = ts; Confetti.spark(host.left + x - sw * .4, host.top + y + sh * .3, 3); }
      if (g >= 1 && !endShown) { endShown = true; sfx.snap(); later(() => { if (mode === 'paint') showEnd('Nochmal malen', startPaint); }, 500); }
      if (paintBox.style.display !== 'none' && currentScreen === 'uni' && sleigh.classList.contains('fly')) requestAnimationFrame(step);
    };
    let endShown = false;
    requestAnimationFrame(step);
  }

  /* ================= 3) Regenbogen-Zuckerl machen ================= */
  const candyBar = document.createElement('div'); candyBar.className = 'un-cbar'; candyBar.style.display = 'none'; stage.appendChild(candyBar);
  candyBar.innerHTML = RAINBOW.map((r, i) => `<button class="swatch" style="--c:${r.c}" data-i="${i}" aria-label="${r.n}"></button>`).join('');
  const cd = { phase: 'wind', rings: [], acc: 0, cur: 0, lastA: null, down: false, fly: 0, jar: 0, eatT: 0 };
  $$('.swatch', candyBar).forEach(b => b.addEventListener('click', () => { cd.cur = +b.dataset.i; markSw(); sfx.pop(); say(RAINBOW[cd.cur].n); }));
  const markSw = () => $$('.swatch', candyBar).forEach((b, i) => b.classList.toggle('sel', i === cd.cur));
  function startCandy() {
    mode = 'candy'; hideAll(); S.cv.style.display = 'block'; candyBar.style.display = ''; S.resize(); parts = [];
    cd.phase = 'wind'; cd.rings = []; cd.acc = 0; cd.cur = 0; cd.lastA = null; cd.fly = 0; cd.jar = store.get('uniCandy', 0); markSw(); startLoop();
    say('Wir machen ein Regenbogen-Zuckerl! Mal mit dem Finger Kreise. Bei jeder Runde kommt eine Farbe dazu.');
  }
  const cGeo = () => ({ x: S.W * .46, y: S.H * .44, R: Math.min(S.W, S.H) * .27 });
  function candyDown(e) {
    const p = S.pt(e), g = cGeo();
    if (cd.phase === 'done') { if (dist(p, g) < g.R * 1.2) { cd.phase = 'fly'; cd.fly = 0; sfx.magic(); } return; }
    if (cd.phase !== 'wind') return;
    cd.down = true; cd.lastA = Math.atan2(p.y - g.y, p.x - g.x);
  }
  const swirl = makeRub({ freq: 900, vol: .13, wob: .2 });
  function candyMove(e) {
    if (!cd.down || cd.phase !== 'wind') return;
    const p = S.pt(e), g = cGeo(); if (dist(p, g) < 12) return;
    const a = Math.atan2(p.y - g.y, p.x - g.x); let da = a - cd.lastA; if (da > Math.PI) da -= 2 * Math.PI; if (da < -Math.PI) da += 2 * Math.PI; cd.lastA = a;
    cd.acc += Math.min(.6, Math.abs(da));
    swirl.on(Math.min(1, Math.abs(da) * 6), .8 + cd.rings.length * .12);
    if (cd.acc >= 2 * Math.PI) {
      cd.acc = 0; cd.rings.push(cd.cur); sfx.snap(); burst(g.x, g.y, 10, [RAINBOW[cd.cur].c, '#fff']);
      if (cd.rings.length >= 6) { cd.phase = 'done'; cd.down = false; sfx.win(); say('Fertig! Ist das schön! Tipp auf das Zuckerl, dann bekommt es das Einhorn.'); }
      else { say(RAINBOW[cd.cur].n); cd.cur = (cd.cur + 1) % 6; markSw(); }
    }
  }
  function candyUp() { cd.down = false; }
  function drawLolli(x, y, R, rings, partial, cur, rot) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
    ctx.fillStyle = '#f4e3c6'; ctx.strokeStyle = '#c9a77a'; ctx.lineWidth = 3; ctx.beginPath(); ctx.roundRect ? ctx.roundRect(-R * .07, R * .6, R * .14, R * 1.5, 8) : ctx.rect(-R * .07, R * .6, R * .14, R * 1.5); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#fff'; ctx.strokeStyle = '#e6d6ef'; ctx.lineWidth = 6; ctx.setLineDash(rings.length < 6 ? [14, 12] : []); ctx.beginPath(); ctx.arc(0, 0, R, 0, 7); ctx.fill(); ctx.stroke(); ctx.setLineDash([]);
    const rw = R / 6;
    rings.forEach((ci, i) => { ctx.strokeStyle = RAINBOW[ci].c; ctx.lineWidth = rw + 1; ctx.beginPath(); ctx.arc(0, 0, rw * (i + .5), 0, 7); ctx.stroke(); });
    if (partial > 0 && rings.length < 6) { ctx.strokeStyle = RAINBOW[cur].c; ctx.lineWidth = rw + 1; ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(0, 0, rw * (rings.length + .5), -Math.PI / 2, -Math.PI / 2 + partial); ctx.stroke(); ctx.lineCap = 'butt'; }
    // weißer Wirbel
    ctx.strokeStyle = 'rgba(255,255,255,.6)'; ctx.lineWidth = Math.max(3, R * .04); ctx.beginPath();
    for (let a = 0; a < Math.PI * 2 * 3; a += .15) { const rr = (a / (Math.PI * 6)) * R * (rings.length / 6); const px = Math.cos(a + T * .5) * rr, py = Math.sin(a + T * .5) * rr; a === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py); }
    ctx.stroke();
    if (rings.length >= 6) { ctx.fillStyle = 'rgba(255,255,255,.55)'; ctx.beginPath(); ctx.ellipse(-R * .4, -R * .45, R * .18, R * .1, -.6, 0, 7); ctx.fill(); }
    ctx.restore();
  }
  function candyFrame(dt) {
    const W = S.W, H = S.H, g = cGeo();
    const bg = ctx.createLinearGradient(0, 0, 0, H); bg.addColorStop(0, '#fff0f7'); bg.addColorStop(1, '#ffe2f0'); ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H); drawScene(ctx, 'wolken', W, H, 900, H);
    ctx.fillStyle = 'rgba(255,255,255,.22)'; for (let i = 0; i < 18; i++) { ctx.beginPath(); ctx.arc((i * 173) % W, (i * 97) % H, 10 + (i % 4) * 6, 0, 7); ctx.fill(); }
    // Einhorn rechts und Glas mit Zuckerl links
    cd.show = clamp((cd.show || 0) + (cd.phase === 'eaten' ? dt / .8 : -dt * 9), 0, 1); const E = cd.show * cd.show * (3 - 2 * cd.show), mix = (a, b) => a + (b - a) * E;
    const uw = mix(Math.min(W * .22, 260), Math.min(W * .52, H * .5)), ux = mix(W * .84, W * .62), uy = mix(H * .9, H * .7) - (E > .9 ? Math.abs(Math.sin(T * 5)) * 16 : 0);
    const chew = cd.eatT > 0 ? Math.sin(T * 18) * .05 : 0; if (cd.eatT > 0) cd.eatT -= dt;
    drawUni(ux, uy, uw, chew, true);
    ctx.save(); const jk = mix(1, Math.min(2, W / 420)), jw = mix(W * .1, Math.max(W * .2, 90 * Math.min(2, W / 420))), jh = mix(H * .78, H * .66); ctx.translate(jw, jh); ctx.scale(jk, jk); const jx = 0, jy = 0;
    const rr = (x, y, w, h, r) => { ctx.beginPath(); ctx.roundRect ? ctx.roundRect(x, y, w, h, r) : ctx.rect(x, y, w, h); };
    ctx.fillStyle = 'rgba(80,60,120,.16)'; ctx.beginPath(); ctx.ellipse(jx, jy + 44, 78, 12, 0, 0, 7); ctx.fill();
    const gl = ctx.createLinearGradient(jx - 72, 0, jx + 72, 0); gl.addColorStop(0, 'rgba(255,255,255,.85)'); gl.addColorStop(.25, 'rgba(214,240,255,.5)'); gl.addColorStop(.8, 'rgba(190,228,250,.55)'); gl.addColorStop(1, 'rgba(255,255,255,.8)');
    ctx.fillStyle = gl; rr(jx - 72, jy - 116, 144, 160, 34); ctx.fill();
    for (let i = 0; i < Math.min(cd.jar, 12); i++) { ctx.save(); ctx.translate(jx - 40 + (i % 3) * 40 + (Math.floor(i / 3) % 2 ? 6 : -4), jy + 14 - Math.floor(i / 3) * 33); ctx.rotate(((i * 47) % 60 - 30) * Math.PI / 180); emoji(['🍭', '🍬'][i % 2], 0, 0, 44); ctx.restore(); }
    ctx.strokeStyle = 'rgba(255,255,255,.95)'; ctx.lineWidth = 5; rr(jx - 72, jy - 116, 144, 160, 34); ctx.stroke(); ctx.lineWidth = 8; ctx.lineCap = 'round'; ctx.strokeStyle = 'rgba(255,255,255,.8)'; ctx.beginPath(); ctx.moveTo(jx - 54, jy - 78); ctx.lineTo(jx - 54, jy - 6); ctx.stroke();
    const lid = ctx.createLinearGradient(0, jy - 146, 0, jy - 112); lid.addColorStop(0, '#ffb3d6'); lid.addColorStop(1, '#f0609f'); ctx.fillStyle = lid; rr(jx - 66, jy - 144, 132, 34, 14); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(jx, jy - 162, 25, 0, 7); ctx.fill(); ctx.fillStyle = '#4a3560'; ctx.font = '700 30px Fredoka, ui-rounded, system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(cd.jar, jx, jy - 160); ctx.textBaseline = 'alphabetic'; ctx.restore();
    if (cd.phase === 'wind' || cd.phase === 'done') {
      drawLolli(g.x, g.y, g.R, cd.rings, cd.acc, cd.cur, cd.phase === 'done' ? Math.sin(T * 3) * .06 : 0);
      if (cd.phase === 'wind' && !cd.down && cd.rings.length < 2) { const a = T * 3; emoji('👆', g.x + Math.cos(a) * g.R * .6, g.y + Math.sin(a) * g.R * .6 + 20, 54); }
      if (cd.phase === 'done') { emoji('🎀', g.x, g.y + g.R * .7, 56); const f = (T * 1.5) % 1; ctx.strokeStyle = `rgba(255,210,63,${1 - f})`; ctx.lineWidth = 8; ctx.beginPath(); ctx.arc(g.x, g.y, g.R * (1 + f * .2), 0, 7); ctx.stroke(); }
    } else if (cd.phase === 'fly') {
      cd.fly += dt / 1.1; const f = Math.min(1, cd.fly), tx = ux + uw * .25, ty = uy - uw * .55;
      drawLolli(g.x + (tx - g.x) * f, g.y + (ty - g.y) * f - Math.sin(f * Math.PI) * H * .15, g.R * (1 - f * .75), cd.rings, 0, 0, f * 3);
      if (f >= 1) {
        cd.phase = 'eaten'; cd.eatT = 1.4; candyBar.style.display = 'none'; cd.jar++; store.set('uniCandy', cd.jar); burst(tx, ty, 24, RAINBOW.map(r => r.c));
        say(pick(['Mmmh, lecker! Danke!', 'Mmmmh! Das Einhorn liebt Regenbogen-Zuckerl!', 'Schmatz! Das schmeckt nach Regenbogen!']));
        later(() => { if (mode === 'candy') showEnd('Noch ein Zuckerl', startCandy); }, 1800);
      }
    }
  }

  $('#un-menu').addEventListener('click', () => { sfx.pop(); showMenu(); });
  stage._u = () => ({ mode, sl, cd, pt });   // für automatische Tests
  registerScreen('uni', {
    hint() {
      if (mode !== 'paint' || pt.busy || pt.arc >= 6 || endBox.classList.contains('show')) return null;
      const n = RAINBOW[pt.arc].n, pot = x => $(`.un-pot[data-n="${x}"]`, paintBox);
      if (!pt.brush) return RECIPE[n] ? pot(RECIPE[n][pt.bowl.length === 1 && pt.bowl[0] === RECIPE[n][0] ? 1 : 0]) : pot(n);
      const r = rbSvg.getBoundingClientRect(), rr = R0 - pt.arc * BW, at = a => [r.left + (CX + Math.cos(a) * rr) / 400 * r.width, r.top + (CY + Math.sin(a) * rr) / 236 * r.height];
      return { from: at(Math.PI * 1.25), to: at(Math.PI * 1.6) };
    },
    enter() { if (mode === 'slide' || mode === 'candy') { S.cv.style.display = 'block'; startLoop(); } else if (mode !== 'paint') showMenu(); },
    leave() { stopLoop(); stopMelody(); finger.drop(); if (mode === 'paint' && pt.arc >= 6) mode = 'menu'; sl.drawing = false; cd.down = false; }
  });
})();
