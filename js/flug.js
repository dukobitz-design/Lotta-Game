'use strict';
/* ================= Flugzeug: aussuchen, anmalen, Ziel wählen, starten, Sachen sammeln, landen ================= */
(() => {
  const stage = $('#fl-stage');
  const ZIELE = {
    strand: { name: 'Strand', art: '🏖️', sky: ['#7fd3ff', '#d8f3ff'], ground: '#ffe2a0', far: '#4cc9f0',
      props: [['🌴', 'Palme'], ['⛱️', 'Sonnenschirm'], ['🦀', 'Krabbe'], ['🐚', 'Muschel'], ['🍦', 'Eis'], ['🏰', 'Sandburg']] },
    berge: { name: 'Berge', art: '🏔️', sky: ['#9fd8ff', '#eef9ff'], ground: '#8ad46f', far: '#b9c6e0',
      props: [['🌲', 'Tanne'], ['🐐', 'Ziege'], ['🐄', 'Kuh'], ['🌼', 'Blume'], ['🏡', 'Hütte'], ['🐿️', 'Eichhörnchen']] },
    zoo: { name: 'Zoo', art: '🦒', sky: ['#a6e3ff', '#f2fbff'], ground: '#9be07a', far: '#7cc46a',
      props: [['🦒', 'Giraffe'], ['🐘', 'Elefant'], ['🦁', 'Löwe'], ['🐒', 'Affe'], ['🦓', 'Zebra'], ['🐧', 'Pinguin']] },
    schloss: { name: 'Schloss', art: '🏰', sky: ['#ffb3d9', '#fff0f8'], ground: '#c9f0b0', far: '#d9b8ff',
      props: [['🏰', 'Schloss'], ['🦄', 'Einhorn'], ['🌈', 'Regenbogen'], ['👑', 'Krone'], ['🧚', 'Fee'], ['🌸', 'Blüte']] }
  };
  const GOODIES = ['⭐', '💖', '🎈', '🍓', '🌟', '🍭'];
  const EMOJI_FONT = '"Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif';
  const GOAL = 10;

  let plane = null, ziel = null, phase = 'garage', raf = 0, last = 0, token = 0;
  const S = makeStageCanvas(stage); const { ctx } = S; S.cv.style.display = 'none';
  const engine = makeEngine(90, 'triangle');

  // Ziel-Auswahl
  const zielBox = document.createElement('div'); zielBox.className = 'v-ziel'; stage.appendChild(zielBox);
  zielBox.innerHTML = `<div class="g-q">Wohin fliegen wir?</div><div class="g-grid">${Object.entries(ZIELE).map(([k, z]) =>
    `<button class="g-card z-card" data-z="${k}"><span class="z-art">${z.art}</span><b>${z.name}</b></button>`).join('')}</div>`;
  $$('.z-card', zielBox).forEach(b => b.addEventListener('click', () => { ziel = ZIELE[b.dataset.z]; sfx.magic(); startRunway(); }));
  // Am Ziel: nochmal fliegen
  const endBox = document.createElement('div'); endBox.className = 'v-end'; stage.appendChild(endBox);
  endBox.innerHTML = `<button class="g-go" id="fl-again">${ICON.check}<b>Nochmal fliegen</b></button>`;
  $('#fl-again').addEventListener('click', () => { sfx.pop(); showZiel(); });

  const garage = makeGarage(stage, {
    kinds: PLANES, question: 'Welches Flugzeug nimmst du?', paintSay: 'Such eine Farbe aus. Dann tipp auf Los!',
    goLabel: 'Los!', cls: 'hangar', onGo: car => { plane = car; showZiel(); }
  });

  function hideAll() { garage.hide(); zielBox.classList.remove('show'); endBox.classList.remove('show'); S.cv.style.display = 'none'; stopLoop(); engine.stop(); }
  function showGarage() { token++; hideAll(); phase = 'garage'; garage.pick(); }
  function showZiel() { token++; hideAll(); phase = 'ziel'; zielBox.classList.add('show'); say('Wohin fliegen wir? Strand, Berge, Zoo oder Schloss?'); }

  /* ---------- Spielzustand ---------- */
  let px, py, ty, vx, rot, worldX, speed, items, parts, got, spawnT, ground, runwayX, hint, idleT, landed, propsPos, pointerDown = false, dragOff = 0, sayT = 0;
  const pw = () => Math.min(S.W * .24, 260);           // Flugzeugbreite
  const phh = () => pw() * .55;
  function planeImg(spin) { return svgImg(PLANES[plane.kind].svg(plane.color, plane.decal, { spin })); }

  function startRunway() {
    token++; hideAll(); phase = 'runway'; S.cv.style.display = 'block'; S.resize();
    ground = S.H * .74; px = S.W * .1; py = ground - phh() * .82; vx = 0; rot = 0; worldX = 0; items = []; parts = []; got = []; hint = 0;
    say('Zieh das Flugzeug mit dem Finger über die Startbahn!');
    engine.start(); startLoop();
  }
  function startFlight() {
    phase = 'fly'; spawnT = .6; speed = 280; ty = S.H * .4; idleT = 0;
    say('Wir fliegen! Sammle ' + ZAHLWORT[GOAL] + ' Sachen ein. Zieh das Flugzeug hoch und runter.');
  }
  function startLanding() {
    phase = 'land'; runwayX = S.W + 200; idleT = 0;
    say('Da ist schon der ' + (ziel.name === 'Berge' ? 'Flughafen in den Bergen' : ziel.name === 'Strand' ? 'Strand' : ziel.name) + '! Zieh das Flugzeug runter auf die Landebahn.');
  }
  function land() {
    phase = 'rollout'; landed = 0; sfx.snap();
    setTimeout(() => { if (phase === 'rollout') arrive(); }, 1600);
  }
  function arrive() {
    phase = 'arrived'; engine.stop(); sfx.win(); Confetti.burst(S.W / 2 + stage.getBoundingClientRect().left, S.H * .3);
    const art = ziel.name === 'Berge' ? 'in den Bergen' : ziel.name === 'Strand' ? 'am Strand' : ziel.name === 'Zoo' ? 'im Zoo' : 'am Schloss';
    say('Gelandet! Willkommen ' + art + '! ' + lobText() + ' Tipp auf die Sachen.');
    const n = ziel.props.length;
    propsPos = ziel.props.map((p, i) => ({ e: p[0], n: p[1], x: S.W * (.46 + .5 * i / (n - 1)), y: ground - 6 - (i % 2) * 26, s: 1, j: 0 }));
    setTimeout(() => { if (phase === 'arrived') endBox.classList.add('show'); }, 1200);
  }

  /* ---------- Finger ---------- */
  S.cv.addEventListener('pointerdown', e => {
    const p = S.pt(e); pointerDown = true; S.cv.setPointerCapture(e.pointerId);
    if (phase === 'runway') { dragOff = p.x - px; if (Math.abs(dragOff - pw() / 2) > pw()) dragOff = pw() / 2; }
    if (phase === 'fly' || phase === 'land') { ty = p.y - phh() / 2; idleT = 0; }
    if (phase === 'arrived') {
      for (const pr of propsPos) if (Math.hypot(p.x - pr.x, p.y - (pr.y - 40)) < 60) { pr.j = 1; say(pr.n); sfx.pop(); burst(pr.x, pr.y - 50, 10); break; }
    }
  });
  S.cv.addEventListener('pointermove', e => {
    if (!pointerDown) return; const p = S.pt(e);
    if (phase === 'runway') { const nx = clamp(p.x - dragOff, S.W * .1, S.W * .9); vx = Math.max(0, nx - px); px = Math.max(px, nx); }
    if (phase === 'fly' || phase === 'land') { ty = p.y - phh() / 2; idleT = 0; }
  });
  const up = () => { pointerDown = false; };
  S.cv.addEventListener('pointerup', up); S.cv.addEventListener('pointercancel', up);

  function burst(x, y, n, col) {
    for (let i = 0; i < n; i++) { const a = Math.random() * 6.28, s = 60 + Math.random() * 160; parts.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, l: .7 + Math.random() * .4, c: col || pick(['#ffd23f', '#ff8fc3', '#fff', '#4cc9f0']) }); }
  }

  /* ---------- Zeichnen ---------- */
  function cloud(x, y, s, a = .95) {
    ctx.fillStyle = `rgba(255,255,255,${a})`; ctx.beginPath();
    ctx.arc(x, y, 26 * s, 0, 7); ctx.arc(x + 30 * s, y - 14 * s, 32 * s, 0, 7); ctx.arc(x + 64 * s, y, 26 * s, 0, 7); ctx.rect(x, y - 2 * s, 64 * s, 28 * s); ctx.fill();
  }
  function hills(off, base, amp, col, wl) {
    ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(0, S.H);
    for (let x = 0; x <= S.W + 20; x += 20) ctx.lineTo(x, base - amp * (0.5 + 0.5 * Math.sin((x + off) / wl)) - amp * .3 * Math.sin((x + off) / (wl * .43)));
    ctx.lineTo(S.W, S.H); ctx.fill();
  }
  function sky(c1, c2) { const g = ctx.createLinearGradient(0, 0, 0, S.H); g.addColorStop(0, c1); g.addColorStop(1, c2); ctx.fillStyle = g; ctx.fillRect(0, 0, S.W, S.H); }
  function emoji(e, x, y, size) { ctx.font = `${size}px ${EMOJI_FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(e, x, y); }
  function runway(x0, w, y) {
    ctx.fillStyle = '#6d6a7c'; ctx.beginPath(); ctx.roundRect ? ctx.roundRect(x0, y, w, 34, 10) : ctx.rect(x0, y, w, 34); ctx.fill();
    ctx.fillStyle = '#fff'; for (let x = x0 + 20; x < x0 + w - 40; x += 70) ctx.fillRect(x, y + 14, 38, 6);
    ctx.fillStyle = '#ffd23f'; for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.arc(x0 + 10 + i * (w - 20) / 4, y - 4, 5, 0, 7); ctx.fill(); }
  }
  function drawPlane(spin = true) {
    const img = planeImg(spin), w = pw(), h = phh();
    ctx.save(); ctx.translate(px + w / 2, py + h / 2); ctx.rotate(rot);
    if (img.complete) ctx.drawImage(img, -w / 2, -h / 2, w, h);
    ctx.restore();
  }
  function hud() {
    const n = GOAL, s = Math.min(46, S.W / 16), x0 = S.W / 2 - n * s / 2;
    ctx.fillStyle = 'rgba(255,255,255,.75)'; ctx.beginPath(); ctx.roundRect ? ctx.roundRect(x0 - 10, 10, n * s + 20, s + 12, 20) : ctx.rect(x0 - 10, 10, n * s + 20, s + 12); ctx.fill();
    for (let i = 0; i < n; i++) {
      if (got[i]) emoji(got[i], x0 + s * i + s / 2, 16 + s / 2, s * .8);
      else { ctx.fillStyle = '#e6dcf5'; ctx.beginPath(); ctx.arc(x0 + s * i + s / 2, 16 + s / 2, s * .22, 0, 7); ctx.fill(); }
    }
  }

  function frame(t) {
    raf = requestAnimationFrame(frame); stage.dataset.phase = phase;
    const dt = Math.min(.05, (t - (last || t)) / 1000); last = t; hint += dt;
    const W = S.W, H = S.H, w = pw(), h = phh();
    if (phase === 'runway') {
      sky('#8fd8ff', '#e8f8ff'); cloud(W * .15, H * .2, 1); cloud(W * .62, H * .14, .8); cloud(W * .85, H * .3, .6);
      hills(0, ground - 40, 60, '#a8e08f', 160); ctx.fillStyle = '#8ad46f'; ctx.fillRect(0, ground - 10, W, H);
      // Tower
      ctx.fillStyle = '#fff'; ctx.fillRect(W * .02, ground - 150, 36, 150); ctx.fillStyle = '#4cc9f0'; ctx.fillRect(W * .02 - 12, ground - 180, 60, 34); ctx.fillStyle = '#ff5d8f'; ctx.fillRect(W * .02 - 16, ground - 190, 68, 12);
      runway(W * .06, W * .92, ground);
      ctx.fillStyle = '#fff'; ctx.fillRect(W * .06 + W * .92 - 30, ground + 4, 8, 26);
      // Hinweis-Pfeil
      if (px < W * .25 && !pointerDown) {
        const a = (Math.sin(hint * 5) + 1) / 2; ctx.globalAlpha = .5 + a * .5; ctx.fillStyle = '#ff5d8f';
        const ax = px + w + 30 + a * 30, ay = ground + 70;
        ctx.beginPath(); ctx.moveTo(ax, ay - 22); ctx.lineTo(ax + 50, ay); ctx.lineTo(ax, ay + 22); ctx.fill(); ctx.fillRect(ax - 70, ay - 9, 72, 18); ctx.globalAlpha = 1;
        emoji('👆', px + w / 2, py + h + 40 + a * 8, 44);
      }
      const prog = (px - W * .1) / (W * .5);
      engine.set(Math.max(0, prog) * 120);
      if (px > W * .6) { phase = 'takeoff'; vx = 420; sfx.magic(); say('Abheben!'); }
      drawPlane(prog > .05);
    } else if (phase === 'takeoff') {
      sky('#8fd8ff', '#e8f8ff'); cloud(W * .15, H * .2, 1); cloud(W * .62, H * .14, .8);
      hills(0, ground - 40, 60, '#a8e08f', 160); ctx.fillStyle = '#8ad46f'; ctx.fillRect(0, ground - 10, W, H); runway(W * .06, W * .92, ground);
      px += vx * dt; py -= 260 * dt; rot = Math.max(rot - dt * .8, -.35); engine.set(160);
      drawPlane();
      if (py < -h || px > W) { px = W * .28 - w / 2; py = H * .4; rot = 0; worldX = 0; startFlight(); }
    } else {
      // Flug / Landung / Ausrollen / Angekommen
      const z = ziel;
      if (phase === 'fly' || phase === 'land') {
        idleT += dt;
        if (phase === 'land' && idleT > 6) ty = ground;                     // hilft von selbst beim Landen
        const top = H * .14, bot = phase === 'land' ? ground - h * .8 : H * .72;
        const tgt = clamp(ty, top, bot);
        const vy = (tgt - py) * 4; py += vy * dt; rot = clamp(vy / 900, -.3, .3);
      }
      if (phase === 'rollout') { speed = Math.max(0, speed - 260 * dt); rot *= .9; py += ((ground - h * .82) - py) * Math.min(1, dt * 8); }
      if (phase === 'arrived') speed = 0;
      worldX += speed * dt;
      engine.set(phase === 'rollout' ? speed * .2 : 140 + (rot < 0 ? 40 : 0));
      sky(z.sky[0], z.sky[1]);
      for (let i = 0; i < 4; i++) { const cx = ((i * 330 - worldX * .25) % (W + 300) + W + 300) % (W + 300) - 150; cloud(cx, H * (.12 + (i % 2) * .16), .7 + (i % 3) * .2, .85); }
      // Boden kommt beim Landen näher
      const gTarget = (phase === 'fly') ? H * .95 : H * .76;
      ground += (gTarget - ground) * Math.min(1, dt * 1.5);
      hills(worldX * .3, ground - 30, 70, z.far, 190);
      ctx.fillStyle = z.ground; hills(worldX, ground + 6, 12, z.ground, 120); ctx.fillRect(0, ground + 12, W, H);
      if (phase !== 'fly') {
        const rl = Math.max(W * 2.4, 1600);
        if (phase === 'land') { speed += (170 - speed) * Math.min(1, dt); if (runwayX + rl < px + w * 2) ty = ground; }
        runwayX -= speed * dt;
        runway(runwayX, rl, ground);
        if (phase === 'land' && runwayX <= px && py > ground - h * .9) land();
      }
      if (phase === 'arrived') {
        for (const pr of propsPos) { pr.j = Math.max(0, pr.j - dt * 2); const jy = Math.sin(pr.j * Math.PI) * 40; emoji(pr.e, pr.x, pr.y - 40 - jy + Math.sin(hint * 2 + pr.x) * 3, Math.min(84, W / 9)); }
      }
      // Sachen einsammeln
      if (phase === 'fly') {
        spawnT -= dt;
        if (spawnT <= 0 && got.length + items.length < GOAL + 3) { spawnT = .75 + Math.random() * .5; items.push({ x: W + 50, y: H * (.2 + Math.random() * .5), e: pick(GOODIES), b: Math.random() * 6 }); }
        const cx = px + w * .55, cy = py + h * .5;
        for (const it of items) {
          it.x -= speed * 1.1 * dt;
          const dd = Math.hypot(it.x - cx, it.y - cy);
          if (dd < 230 && it.x > cx - 40) it.y += (cy - it.y) * Math.min(1, dt * 3.5);   // Magnet: Sachen fliegen zum Flugzeug
        }
        items = items.filter(it => {
          if (Math.hypot(it.x - cx, it.y - cy) < Math.max(80, w * .42)) {
            got.push(it.e); burst(it.x, it.y, 14); sfx.pop();
            if (got.length < GOAL) say(cap(ZAHLWORT[got.length]) + '!');
            else { sfx.win(); say('Zehn! Super gesammelt!'); setTimeout(() => { if (phase === 'fly') startLanding(); }, 1800); }
            return false;
          }
          return it.x > -60;
        });
        for (const it of items) emoji(it.e, it.x, it.y + Math.sin(hint * 3 + it.b) * 8, Math.min(64, W / 12));
        if (!pointerDown && got.length === 0 && hint % 6 < 3) emoji('👆', px + w / 2, py + h + 34 + Math.sin(hint * 6) * 10, 40);
      }
      if (phase === 'land') {
        const a = (Math.sin(hint * 5) + 1) / 2; ctx.globalAlpha = .5 + a * .5; ctx.fillStyle = '#ff5d8f';
        const ax = px + w / 2, ay = py + h + 24 + a * 14;
        ctx.beginPath(); ctx.moveTo(ax - 24, ay); ctx.lineTo(ax + 24, ay); ctx.lineTo(ax, ay + 36); ctx.fill(); ctx.globalAlpha = 1;
      }
      drawPlane(phase !== 'arrived');
      if (phase === 'fly' || phase === 'land') hud();
    }
    // Funkeln
    parts = parts.filter(p => (p.l -= dt) > 0);
    for (const p of parts) { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 200 * dt; ctx.globalAlpha = Math.min(1, p.l * 2); ctx.fillStyle = p.c; ctx.beginPath(); ctx.arc(p.x, p.y, 5, 0, 7); ctx.fill(); }
    ctx.globalAlpha = 1;
  }
  function startLoop() { if (!raf) { last = 0; raf = requestAnimationFrame(frame); } }
  function stopLoop() { cancelAnimationFrame(raf); raf = 0; }

  $('#fl-hangar').addEventListener('click', () => { sfx.pop(); showGarage(); });
  registerScreen('flug', {
    enter() { if (phase === 'garage' || !plane) showGarage(); else if (phase === 'ziel') showZiel(); else showZiel(); },
    leave() { stopLoop(); engine.stop(); }
  });
})();
