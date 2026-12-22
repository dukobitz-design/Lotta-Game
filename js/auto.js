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
  const hoch = () => S.H > S.W, roadT = () => S.H * (hoch() ? .47 : .39), roadB = () => S.H * (hoch() ? .88 : .93);
  const laneY = i => { const top = roadT() + S.H * .02, bot = roadB() - S.H * .005; return top + (bot - top) * (i + .5) / 3; };
  const carW = () => hoch() ? Math.min(S.W * .36, (S.H * .4 / 3) * 1.8) : Math.min(S.W * .2, (S.H * .52 / 3) * 1.9);
  // Asphalt mit feiner Körnung und Reifenspuren: einmal malen, dann nur verschieben
  let asphalt = null;
  function road(h) {
    h = Math.ceil(h); if (asphalt && asphalt.height === h) return asphalt;
    const c = document.createElement('canvas'); c.width = 720; c.height = h; const x = c.getContext('2d'), g = x.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, '#5f5a75'); g.addColorStop(.08, '#817c96'); g.addColorStop(.55, '#726d87'); g.addColorStop(1, '#5b566f'); x.fillStyle = g; x.fillRect(0, 0, 720, h);
    let q = 7; const rn = () => (q = (q * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < 1500; i++) { x.fillStyle = rn() < .5 ? 'rgba(255,255,255,.07)' : 'rgba(30,20,60,.09)'; const z = 1 + rn() * 2.4; x.beginPath(); x.arc(rn() * 720, rn() * h, z, 0, 7); x.fill(); }
    for (let l = 0; l < 3; l++) for (const o of [.36, .62]) { x.fillStyle = 'rgba(40,30,70,.10)'; x.fillRect(0, h * (l + o) / 3, 720, h * .035); }
    return asphalt = c;
  }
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
    const camX = me.d - W * (hoch() ? .14 : .28);                      // Kamera folgt Lotta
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
    const g = ctx.createLinearGradient(0, 0, 0, roadT()); g.addColorStop(0, '#7fd0ff'); g.addColorStop(1, '#eaf9ff'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, roadT() + 4); const top = roadT(), bot = roadB(), hy = f => top - H * (.39 - f);
    // Hügel und Bäume (Parallax)
    for (let i = 0; i < 4; i++) drawSpr(ctx, 'cloud', ((i * 340 - camX * .06) % (W + 300) + W + 300) % (W + 300) - 150, H * (.13 + (i % 2) * .08), Math.min(170, H * .24));
    drawSpr(ctx, 'sun', W * .86, hy(.2), Math.min(120, H * .15));
    for (const [par, wl, amp, c0, c1, yy] of [[.1, 210, 46, '#cfeccf', '#a9dcae', .32], [.2, 140, 30, '#d2efab', '#8ccf7c', .34]]) {
      const hg = ctx.createLinearGradient(0, hy(yy) - amp * 1.6, 0, hy(yy) + 30); hg.addColorStop(0, c0); hg.addColorStop(1, c1); ctx.fillStyle = hg; ctx.beginPath(); ctx.moveTo(0, top);
      for (let x = 0; x <= W + 20; x += 20) ctx.lineTo(x, hy(yy) - 22 - amp * (.5 + .5 * Math.sin((x + camX * par) / wl)) - amp * .2 * Math.sin((x + camX * par) / wl * 2.3));
      ctx.lineTo(W, top); ctx.fill();
    }
    const gg = ctx.createLinearGradient(0, hy(.31), 0, top); gg.addColorStop(0, '#b4e684'); gg.addColorStop(1, '#5fb75a'); ctx.fillStyle = gg; ctx.fillRect(0, hy(.32), W, H * .07);
    for (let i = -1; i < W / 160 + 2; i++) {
      const x = i * 160 - ((camX * .5) % 160); const k = Math.floor((camX * .5) / 160) + i, o = ((k % 6) + 6) % 6, z = Math.min(hoch() ? 74 : 60, H * .085);
      if (o === 0 || o === 4) drawSpr(ctx, 'tree', x, hy(.36), z * 1.9); else if (o === 1) drawSpr(ctx, 'fir', x, hy(.36), z * 1.6); else if (o === 5) drawSpr(ctx, 'bush', x, hy(.36), z * 1.6);
      else emoji(o === 2 ? '🌷' : '🏡', x, hy(.33), z);
    }
    // Tribünen mit jubelnden Tieren
    for (let i = 0; i < 6; i++) { const x = 900 + i * 1600 - camX * .8, sz = Math.min(W * .4, H * .3), y = hy(.375); if (x > -sz && x < W + sz) drawSpr(ctx, 'grandstand', x, y + Math.abs(Math.sin(hint * 5 + i)) * -4, sz); }
    // Straße
    { const t = road(bot - top), o = ((camX % 720) + 720) % 720; for (let x = -o; x < W; x += 720) ctx.drawImage(t, x, top, 721, bot - top); }
    // Randsteine, unten Wiese mit Blumen
    { const g = ctx.createLinearGradient(0, bot, 0, H); g.addColorStop(0, '#8fd46c'); g.addColorStop(1, '#57ad50'); ctx.fillStyle = g; ctx.fillRect(0, bot, W, H - bot); }
    for (const y of [top - 7, bot - 7]) for (let x = -(((camX) % 88) + 88) % 88, k = Math.floor(camX / 88) * 2; x < W; x += 44, k++) { ctx.fillStyle = (k & 1) ? '#ff5d8f' : '#fff'; ctx.beginPath(); ctx.roundRect ? ctx.roundRect(x + 1, y, 42, 15, 6) : ctx.rect(x + 1, y, 42, 15); ctx.fill(); ctx.fillStyle = 'rgba(60,20,80,.16)'; ctx.fillRect(x + 4, y + 11, 36, 4); ctx.fillStyle = 'rgba(255,255,255,.5)'; ctx.fillRect(x + 6, y + 2, 32, 3); }
    ctx.fillStyle = 'rgba(255,255,255,.8)';
    for (let l = 1; l < 3; l++) { const y = (laneY(l - 1) + laneY(l)) / 2; for (let x = -((camX) % 120); x < W; x += 120) { ctx.beginPath(); ctx.roundRect ? ctx.roundRect(x, y - 4, 62, 8, 4) : ctx.rect(x, y - 4, 62, 8); ctx.fill(); } }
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
      if (it.k === 'star' && !it.hit) { ctx.fillStyle = 'rgba(30,20,60,.22)'; ctx.beginPath(); ctx.ellipse(x, y + ch * .34, ch * .26, ch * .07, 0, 0, 7); ctx.fill(); emoji('⭐', x, y - 6 + Math.sin(hint * 4 + it.d) * 6, Math.max(54, ch * .62)); }
      if (it.k === 'puddle') { const py = y + ch * .3, pw = cw * .4, g = ctx.createLinearGradient(0, py - ch * .16, 0, py + ch * .16); g.addColorStop(0, '#8fe4fb'); g.addColorStop(1, '#2fa9dd'); ctx.globalAlpha = it.hit ? .4 : 1; ctx.fillStyle = 'rgba(30,20,60,.25)'; ctx.beginPath(); ctx.ellipse(x, py + 3, pw, ch * .17, 0, 0, 7); ctx.fill(); ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(x, py, pw * .8, ch * .16, 0, 0, 7); ctx.ellipse(x - pw * .55, py + ch * .03, pw * .42, ch * .1, 0, 0, 7); ctx.ellipse(x + pw * .6, py - ch * .02, pw * .38, ch * .09, 0, 0, 7); ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,.75)'; ctx.beginPath(); ctx.ellipse(x - pw * .3, py - ch * .06, pw * .22, ch * .025, -.1, 0, 7); ctx.fill(); ctx.globalAlpha = 1; }
      // Einsammeln
      if (!it.hit && phase === 'race' && Math.abs(it.d - (me.d + cw * .5)) < cw * .45 && Math.abs(me.ly - it.lane) < .5) {
        it.hit = true;
        if (it.k === 'star') { stars++; me.boost = 1.3; sfx.magic(); burst(x, y, 16, ['#ffd23f', '#fff', '#ff8fc3']); if (stars <= 10) say(stars === 1 ? 'Ein Stern!' : cap(ZAHLWORT[stars]) + ' Sterne!'); }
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
    // Blumen im Vordergrund
    for (let i = -1; i < W / 210 + 2; i++) { const v = camX * 1.15, x = i * 210 - (((v % 210) + 210) % 210), k = Math.floor(v / 210) + i; emoji(['🌷', '🌸', '🌼'][((k % 3) + 3) % 3], x, H - (H - bot) * .42, Math.max(46, (H - bot) * .8)); }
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
    emoji('⭐', W - 94, 28, 34); ctx.fillStyle = '#4a3560'; ctx.font = '900 28px Fredoka, ui-rounded, system-ui, sans-serif'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillText(stars, W - 70, 29);
    // Ampel
    if (phase === 'count' || (phase === 'race' && countdown > -1)) {
      if (phase === 'race') countdown -= dt;
      const n = Math.ceil(countdown), r = Math.min(40, H * .06), ax = W / 2 - r * 1.4, ay = H * (hoch() ? .12 : .1);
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
        <div class="c-stars">${Array.from({ length: Math.min(12, stars) }, (_, i) => `<i style="animation-delay:${.6 + i * .12}s">${picHTML('⭐')}</i>`).join('')}<b>${stars}</b></div>
        <div class="c-btns"><button class="g-go" id="au-again">${ICON.again}<b>Nochmal fahren</b></button><button class="g-go alt" id="au-new">${ICON.sw_auto}<b>Anderes Auto</b></button></div></div>`;
      endBox.classList.add('show');
      $('#au-again').addEventListener('click', once(() => { sfx.pop(); startRace(); }));
      $('#au-new').addEventListener('click', () => { sfx.pop(); showGarage(); });
      say('Du hast ' + (stars === 1 ? 'einen Stern' : (ZAHLWORT[stars] || 'ganz viele') + ' Sterne') + ' gesammelt! Alle bekommen eine Medaille.', { queue: true });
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
