'use strict';
/* ================= Autorennen: Auto aussuchen, anmalen, gegen Hase und Bär fahren ================= */
(() => {
  const stage = $('#au-stage');
  const EMOJI_FONT = '"Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif';
  const LEN = 9000;                      // Länge der Rennstrecke
  const RIVALS = [{ drv: 'hase', name: 'Hase', color: '#4cc9f0', kind: 'cabrio' }, { drv: 'baer', name: 'Bär', color: '#6cc551', kind: 'jeep' }];

  let paused = '', car = null, phase = 'garage', raf = 0, last = 0, t0 = 0;
  const S = makeStageCanvas(stage); const { ctx } = S; S.cv.style.display = 'none';
  const engine = makeEngine(55, 'sawtooth');

  const garage = makeGarage(stage, {
    kinds: CARS, question: 'Welches Auto nimmst du?', paintSay: 'Such eine Farbe aus. Dann tipp auf Los!',
    goLabel: 'Los!', cls: 'garage', onGo: c => { car = c; startRace(); }
  });

  // Gaspedal
  const pedal = document.createElement('button'); pedal.className = 'c-pedal'; pedal.setAttribute('aria-label', 'Gas geben');
  pedal.innerHTML = `<svg viewBox="0 0 100 120"><rect x="14" y="8" width="72" height="104" rx="22" fill="#6cc551" stroke="#3f9a2c" stroke-width="6"/><path d="M28 34h44M28 54h44M28 74h44M28 94h44" stroke="#3f9a2c" stroke-width="6" stroke-linecap="round"/></svg><b>Gas!</b>`;
  stage.appendChild(pedal);
  let gas = false;
  // Der Fuß bleibt auf dem Gas, auch wenn der Finger vom Pedal rutscht
  const gasUp = () => { gas = false; pedal.classList.remove('down'); };
  oneFinger(pedal, { down: e => { e.preventDefault(); gas = true; pedal.classList.add('down'); if (phase === 'race') { whoosh({ from: 180, to: 700, dur: .35, vol: .12 }); buzz(12); } }, up: gasUp });

  // Siegerehrung
  const endBox = document.createElement('div'); endBox.className = 'v-end c-end'; stage.appendChild(endBox);

  function hideAll() { garage.hide(); endBox.classList.remove('show'); pedal.classList.remove('show'); S.cv.style.display = 'none'; stopLoop(); engine.stop(); }
  function showGarage() { hideAll(); phase = 'garage'; garage.pick(); }

  /* ---------- Rennen ---------- */
  let racers, items, parts, stars, splash, countdown, hint, finished, nextSay;
  const laneY = i => { const top = S.H * .42, bot = S.H * .93; return top + (bot - top) * (i + .5) / 3; };
  const carW = () => Math.min(S.W * .2, (S.H * .51 / 3) * 1.9);
  function startRace() {
    hideAll(); phase = 'count'; S.cv.style.display = 'block'; S.resize(); pedal.classList.add('show');
    racers = [{ me: true, name: 'Lotta', d: 0, v: 0, lane: 1, ly: 1, ...car, drv: 'lotta', boost: 0 },
      ...RIVALS.map((r, i) => ({ ...r, decal: '', d: 0, v: 0, lane: i === 0 ? 0 : 2, ly: i === 0 ? 0 : 2, phase: Math.random() * 6 }))];
    items = []; parts = []; stars = 0; countdown = 3.999; hint = 0; finished = 0; nextSay = 0;
    for (let d = 700; d < LEN - 400; d += 260 + Math.random() * 220) items.push({ d, lane: rand(0, 2), k: Math.random() < .72 ? 'star' : 'puddle', hit: false });
    say('Drei'); last = 0; startLoop(); engine.start();
  }
  // Spur wechseln: auf die Straße tippen oder das Auto hoch/runter ziehen
  function laneAt(y) { let best = 0, bd = 1e9; for (let i = 0; i < 3; i++) { const dd = Math.abs(laneY(i) - y); if (dd < bd) { bd = dd; best = i; } } return best; }
  const steer = e => {
    if (phase !== 'race' && phase !== 'count') return false;
    const p = S.pt(e); if (p.y > S.H * .3) { const l = laneAt(p.y); if (l !== racers[0].lane) { racers[0].lane = l; whoosh({ from: 500, to: 1300, dur: .16, vol: .07 }); buzz(6); } }
  };
  oneFinger(S.cv, { down: steer, move: steer });

  function burst(x, y, n, cols) { for (let i = 0; i < n; i++) { const a = Math.random() * 6.28, s = 60 + Math.random() * 180; parts.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 60, l: .6 + Math.random() * .4, c: pick(cols) }); } }
  const emoji = (e, x, y, size, flip) => drawPic(ctx, e, x, y, size, flip);
  function starShape(x, y, r, col) {
    ctx.fillStyle = col; ctx.strokeStyle = '#e8a200'; ctx.lineWidth = 3; ctx.beginPath();
    for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 - Math.PI / 2, rr = i % 2 ? r * .45 : r; ctx.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); }
    ctx.closePath(); ctx.fill(); ctx.stroke();
  }

  function frame(t) {
    raf = requestAnimationFrame(frame);
    const dt = Math.min(.05, (t - (last || t)) / 1000); last = t; hint += dt;
    const W = S.W, H = S.H, me = racers[0], cw = carW(), ch = cw * .55;
    const camX = me.d - W * .28;                      // Kamera folgt Lotta
    // Countdown
    if (phase === 'count') {
      const before = Math.ceil(countdown); countdown -= dt; const now = Math.ceil(countdown);
      if (now !== before) { if (now > 0) { say(cap(ZAHLWORT[now])); sfx.click(); } else { phase = 'race'; say('Los!'); sfx.win(); } }
    }
    // Tempo
    if (phase === 'race' || phase === 'done') {
      const prog = me.d / LEN;
      me.boost = Math.max(0, me.boost - dt);
      const want = phase === 'done' ? 0 : me.boost > 0 ? 620 : gas ? 420 : 250;
      me.v += (want - me.v) * Math.min(1, dt * (want < me.v ? 1.2 : 2));
      racers.slice(1).forEach((r, i) => {
        let want = 285 + Math.sin(hint * .7 + r.phase) * 50;
        const gap = r.d - me.d;
        if (gap > 260) want = Math.min(want, 210);           // nicht zu weit weg fahren
        if (gap < -420) want = 380;                         // aufholen, damit es spannend bleibt
        if (prog > .72 && gap > -60) want = Math.min(want, me.v * .82);   // am Ende gewinnt Lotta
        if (r.d >= LEN) want = 0;
        r.v += (want - r.v) * Math.min(1, dt * 1.5); r.d = Math.min(LEN + 500, r.d + r.v * dt);
        if (Math.random() < dt * .15) r.lane = clamp(r.lane + pick([-1, 1]), 0, 2);
      });
      me.d += me.v * dt;
      engine.set(me.v * .35);
      if (phase === 'race' && hint > nextSay && !gas && me.boost <= 0 && me.d < LEN * .5) { nextSay = hint + 14; say('Drück auf das grüne Gaspedal!'); }
      if (phase === 'race' && me.d >= LEN) finish();
    }
    for (const r of racers) r.ly += (r.lane - r.ly) * Math.min(1, dt * 7);

    /* Hintergrund */
    const g = ctx.createLinearGradient(0, 0, 0, H * .3); g.addColorStop(0, '#8fd8ff'); g.addColorStop(1, '#e8f8ff'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H * .36);
    // Hügel und Bäume (Parallax)
    for (let i = 0; i < 4; i++) drawSpr(ctx, 'cloud', ((i * 340 - camX * .06) % (W + 300) + W + 300) % (W + 300) - 150, H * (.13 + (i % 2) * .08), Math.min(170, H * .24));
    const hg = ctx.createLinearGradient(0, H * .2, 0, H * .38); hg.addColorStop(0, '#d2efab'); hg.addColorStop(1, '#8ccf7c'); ctx.fillStyle = hg; ctx.beginPath(); ctx.moveTo(0, H * .39);
    for (let x = 0; x <= W + 20; x += 20) ctx.lineTo(x, H * .3 - 30 * (0.5 + 0.5 * Math.sin((x + camX * .2) / 140)));
    ctx.lineTo(W, H * .39); ctx.fill();
    const gg = ctx.createLinearGradient(0, H * .31, 0, H * .4); gg.addColorStop(0, '#a9e07a'); gg.addColorStop(1, '#5fb75a'); ctx.fillStyle = gg; ctx.fillRect(0, H * .32, W, H * .07);
    for (let i = -1; i < W / 160 + 2; i++) {
      const x = i * 160 - ((camX * .5) % 160); const k = Math.floor((camX * .5) / 160) + i, o = ((k % 6) + 6) % 6, z = Math.min(56, H * .08);
      if (o === 0 || o === 4) drawSpr(ctx, 'tree', x, H * .355, z * 1.9); else if (o === 1) drawSpr(ctx, 'fir', x, H * .355, z * 1.6); else if (o === 5) drawSpr(ctx, 'bush', x, H * .355, z * 1.6);
      else emoji(o === 2 ? '🌷' : '🏡', x, H * .32, z);
    }
    // Straße
    const top = H * .39, bot = H * .97;
    { const g = ctx.createLinearGradient(0, top, 0, bot); g.addColorStop(0, '#7d788f'); g.addColorStop(.5, '#6a667c'); g.addColorStop(1, '#565268'); ctx.fillStyle = g; } ctx.fillRect(0, top, W, bot - top);
    ctx.fillStyle = '#fff'; ctx.fillRect(0, top, W, 8); ctx.fillRect(0, bot - 8, W, 8);
    ctx.fillStyle = '#ff5d8f'; for (let x = -((camX) % 80); x < W; x += 80) { ctx.fillRect(x, top - 10, 40, 10); ctx.fillRect(x + 40, bot, 40, 10); }
    ctx.fillStyle = 'rgba(255,255,255,.8)';
    for (let l = 1; l < 3; l++) { const y = (laneY(l - 1) + laneY(l)) / 2; for (let x = -((camX) % 120); x < W; x += 120) ctx.fillRect(x, y - 3, 60, 6); }
    // Start- und Ziellinie
    for (const [d, lab] of [[0, ''], [LEN, '🏁']]) {
      const x = d - camX; if (x < -60 || x > W + 60) continue;
      const s = (bot - top) / 10;
      for (let r = 0; r < 10; r++) for (let c = 0; c < 2; c++) { ctx.fillStyle = (r + c) % 2 ? '#fff' : '#3d3348'; ctx.fillRect(x + c * s, top + r * s, s, s); }
      if (lab) emoji(lab, x + s, top - 40, 60);
    }
    // Sterne und Pfützen
    for (const it of items) {
      const x = it.d - camX; if (x < -80 || x > W + 80) continue;
      const y = laneY(it.lane);
      if (it.k === 'star' && !it.hit) starShape(x, y + Math.sin(hint * 4 + it.d) * 5, Math.min(30, H * .045), '#ffd23f');
      if (it.k === 'puddle') { ctx.fillStyle = it.hit ? 'rgba(76,201,240,.35)' : '#4cc9f0'; ctx.beginPath(); ctx.ellipse(x, y + ch * .3, cw * .38, ch * .16, 0, 0, 7); ctx.fill(); }
      // Einsammeln
      if (!it.hit && phase === 'race' && Math.abs(it.d - (me.d + cw * .5)) < cw * .45 && Math.abs(me.ly - it.lane) < .5) {
        it.hit = true;
        if (it.k === 'star') { stars++; me.boost = 1.3; sfx.magic(); burst(x, y, 16, ['#ffd23f', '#fff', '#ff8fc3']); if (stars <= 10) say(cap(ZAHLWORT[stars]) + (stars === 1 ? ' Stern!' : ' Sterne!')); }
        else { sfx.splash(); burst(x, y + ch * .3, 18, ['#4cc9f0', '#bfe9ff', '#fff']); say('Platsch!'); }
      }
    }
    // Autos (hintere Spur zuerst)
    [...racers].sort((a, b) => a.ly - b.ly).forEach(r => {
      const x = r.d - camX, y = laneY(r.ly);
      if (x < -cw * 1.2 || x > W + cw) return;
      const img = CARS[r.kind].img(r.color, r.decal, r.drv);
      const bob = (r.v > 10 ? Math.sin(hint * 18 + r.d * .01) * 1.5 : 0);
      ctx.fillStyle = 'rgba(0,0,0,.18)'; ctx.beginPath(); ctx.ellipse(x + cw * .5, y + ch * .42, cw * .45, ch * .1, 0, 0, 7); ctx.fill();
      if (img.complete) ctx.drawImage(img, x, y - ch * .5 + bob, cw, ch);
      if (r.me && r.boost > 0) for (let i = 0; i < 3; i++) emoji('💨', x - 20 - i * 26, y + ch * .2, 30 - i * 6);
      if (r.me && phase !== 'done') { ctx.fillStyle = '#ff5d8f'; ctx.beginPath(); const ax = x + cw * .5, ay = y - ch * .62 + Math.sin(hint * 5) * 4; ctx.moveTo(ax - 12, ay - 14); ctx.lineTo(ax + 12, ay - 14); ctx.lineTo(ax, ay); ctx.fill(); }
    });
    // Funkeln
    parts = parts.filter(p => (p.l -= dt) > 0);
    for (const p of parts) { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 300 * dt; ctx.globalAlpha = Math.min(1, p.l * 2); ctx.fillStyle = p.c; ctx.beginPath(); ctx.arc(p.x, p.y, 5, 0, 7); ctx.fill(); }
    ctx.globalAlpha = 1;
    // Fortschritt oben
    const hs = Math.min(1, W / 700), bx = W * .12, bw = W - bx - 160 * hs - 70, by = 26;
    ctx.fillStyle = 'rgba(255,255,255,.8)'; ctx.beginPath(); ctx.roundRect ? ctx.roundRect(bx - 20, by - 18, bw + 80, 36, 18) : ctx.rect(bx - 20, by - 18, bw + 80, 36); ctx.fill();
    ctx.fillStyle = '#e6dcf5'; ctx.fillRect(bx, by - 3, bw, 6);
    emoji('🏁', bx + bw + 26, by, 28);
    racers.slice().reverse().forEach(r => { ctx.fillStyle = r.me ? car.color : r.color; ctx.strokeStyle = '#4a3560'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(bx + bw * Math.min(1, r.d / LEN), by, r.me ? 12 : 9, 0, 7); ctx.fill(); ctx.stroke(); });
    // Sterne-Zähler
    ctx.fillStyle = 'rgba(255,255,255,.8)'; ctx.beginPath(); ctx.roundRect ? ctx.roundRect(W - 120, 8, 108, 40, 20) : ctx.rect(W - 120, 8, 108, 40); ctx.fill();
    starShape(W - 94, 28, 14, '#ffd23f'); ctx.fillStyle = '#4a3560'; ctx.font = '900 28px Fredoka, ui-rounded, system-ui, sans-serif'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillText(stars, W - 70, 29);
    // Ampel
    if (phase === 'count' || (phase === 'race' && countdown > -1)) {
      if (phase === 'race') countdown -= dt;
      const n = Math.ceil(countdown), r = Math.min(40, H * .06), ax = W / 2 - r * 1.4, ay = H * .1;
      ctx.fillStyle = '#3d3348'; ctx.beginPath(); ctx.roundRect ? ctx.roundRect(ax, ay, r * 2.8, r * 7.4, r) : ctx.rect(ax, ay, r * 2.8, r * 7.4); ctx.fill();
      [['#ff4d5e', n === 3 || n === 2], ['#ffd23f', n === 2 || n === 1], ['#6cc551', n <= 0]].forEach(([c, on], i) => {
        ctx.fillStyle = on ? c : '#5c5470'; ctx.beginPath(); ctx.arc(W / 2, ay + r * 1.3 + i * r * 2.4, r, 0, 7); ctx.fill();
      });
    }
    // Hinweis aufs Gaspedal
    if (phase === 'race' && !gas && me.d < 1500) emoji('👉', W - 190 + Math.sin(hint * 6) * 10, H - 90, 48);
  }

  function finish() {
    phase = 'done'; pedal.classList.remove('show'); gas = false;
    sfx.win(); Confetti.burst(innerWidth / 2, innerHeight * .35);
    say('Lotta ist im Ziel! Erster Platz! ' + lobText());
    later(() => {
      if (phase !== 'done') return;
      stopLoop(); engine.stop();
      const order = [racers[0], ...racers.slice(1).sort((a, b) => b.d - a.d)];
      const pod = (r, place, hgt) => `<div class="c-pod p${place}"><svg viewBox="0 0 200 110">${CARS[r.kind].svg(r.color, r.decal, r.drv)}</svg><div class="c-medal">${picHTML(['🥇', '🥈', '🥉'][place - 1])}</div><div class="c-block" style="height:${hgt}px"><b>${place}</b><span>${r.name}</span></div></div>`;
      endBox.innerHTML = `<div class="c-win"><div class="g-q">${picHTML('🏆')} Lotta gewinnt!</div>
        <div class="c-podium">${pod(order[1], 2, 90)}${pod(order[0], 1, 130)}${pod(order[2], 3, 60)}</div>
        <div class="c-stars">${picHTML('⭐')} ${stars} Sterne gesammelt</div>
        <div class="c-btns"><button class="g-go" id="au-again">${ICON.check}<b>Nochmal fahren</b></button><button class="g-go alt" id="au-new">${ICON.newpage}<b>Anderes Auto</b></button></div></div>`;
      endBox.classList.add('show');
      $('#au-again').addEventListener('click', once(() => { sfx.pop(); startRace(); }));
      $('#au-new').addEventListener('click', () => { sfx.pop(); showGarage(); });
      say('Du hast ' + (stars === 1 ? 'einen Stern' : (ZAHLWORT[stars] || stars) + ' Sterne') + ' gesammelt! Alle bekommen eine Medaille.', { queue: true });
    }, 2600);
  }
  function startLoop() { if (!raf) { last = 0; raf = requestAnimationFrame(frame); } }
  function stopLoop() { cancelAnimationFrame(raf); raf = 0; }

  $('#au-garage').addEventListener('click', () => { sfx.pop(); showGarage(); });
  registerScreen('auto', {
    hint: () => phase === 'race' && !gas ? pedal : null,
    enter() { if (!car || phase === 'garage') showGarage(); else if (phase === 'done') { if (!endBox.classList.contains('show')) startRace(); } else if (paused) { phase = paused; paused = ''; S.resize(); pedal.classList.add('show'); engine.start(); startLoop(); if (phase === 'race') say('Weiter geht es!'); } else startRace(); },
    leave() { stopLoop(); engine.stop(); gasUp(); if (phase === 'race' || phase === 'count') { paused = phase; phase = 'paused'; } }
  });
})();
