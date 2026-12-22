'use strict';
/* ================= Boote: Boot aussuchen, anmalen, Tiere einsammeln und zur Insel bringen ================= */
(() => {
  const stage = $('#bo-stage');
  const EMOJI_FONT = '"Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif';
  const ANIMALS = [['🦆', 'Die Ente'], ['🐸', 'Der Frosch'], ['🐧', 'Der Pinguin'], ['🐢', 'Die Schildkröte'], ['🐶', 'Der Hund'], ['🐱', 'Die Katze'], ['🐰', 'Der Hase'], ['🐷', 'Das Schwein']];
  const GOAL = 5;

  let boat = null, phase = 'garage', raf = 0, last = 0;
  const S = makeStageCanvas(stage); const { ctx } = S; S.cv.style.display = 'none';
  const engine = makeEngine(48, 'triangle');

  const garage = makeGarage(stage, {
    kinds: BOATS, question: 'Welches Boot nimmst du?', paintSay: 'Such eine Farbe aus. Dann tipp auf Los!',
    goLabel: 'Los!', cls: 'hafen', onGo: b => { boat = b; startTrip(); }
  });
  // Hupe
  const horn = document.createElement('button'); horn.className = 'c-pedal b-horn'; horn.setAttribute('aria-label', 'Hupen');
  horn.innerHTML = `<svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="44" fill="#ffd23f" stroke="#e8a200" stroke-width="6"/><path d="M26 42h14l22-14v44L40 58H26z" fill="#fff" stroke="#4a3560" stroke-width="4" stroke-linejoin="round"/><path d="M70 38q8 12 0 24M78 30q14 20 0 40" stroke="#4a3560" stroke-width="4" fill="none" stroke-linecap="round"/></svg>`;
  stage.appendChild(horn);
  horn.addEventListener('click', () => { tone([196, 196], { dur: .45, type: 'sawtooth', vol: .09, gap: .55 }); hornT = 1.2; });
  const endBox = document.createElement('div'); endBox.className = 'v-end'; stage.appendChild(endBox);
  endBox.innerHTML = `<button class="g-go" id="bo-again">${ICON.check}<b>Nochmal fahren</b></button>`;
  $('#bo-again').addEventListener('click', () => { sfx.pop(); startTrip(); });

  function hideAll() { garage.hide(); endBox.classList.remove('show'); horn.classList.remove('show'); S.cv.style.display = 'none'; stopLoop(); engine.stop(); }
  function showGarage() { hideAll(); phase = 'garage'; garage.pick(); }

  /* ---------- Fahrt ---------- */
  let lane, ly, d, speed, items, parts, aboard, hint, hornT, island, jumpers, fish, nextSpawn;
  const laneY = i => { const top = S.H * .5, bot = S.H * .9; return top + (bot - top) * (i + .5) / 3; };
  const bw = () => Math.min(S.W * .24, 280);
  function startTrip() {
    hideAll(); phase = 'sail'; S.cv.style.display = 'block'; S.resize(); horn.classList.add('show');
    lane = 1; ly = 1; d = 0; speed = 200; items = []; parts = []; aboard = []; hint = 0; hornT = 0; island = null; jumpers = []; fish = []; nextSpawn = 300;
    say('Leinen los! Tipp aufs Wasser, dann fährt das Boot dorthin. Hol die Tiere und bring sie zur Insel!');
    engine.start(); last = 0; startLoop();
  }
  S.cv.addEventListener('pointerdown', e => {
    if (phase !== 'sail') return; const p = S.pt(e); if (p.y < S.H * .42) return;
    let best = 0, bd = 1e9; for (let i = 0; i < 3; i++) { const dd = Math.abs(laneY(i) - p.y); if (dd < bd) { bd = dd; best = i; } }
    if (best !== lane) { lane = best; sfx.click(); }
  });
  let down = false;
  S.cv.addEventListener('pointerdown', () => { down = true; });
  ['pointerup', 'pointercancel'].forEach(ev => S.cv.addEventListener(ev, () => { down = false; }));
  S.cv.addEventListener('pointermove', e => {
    if (phase !== 'sail' || !down) return;
    const p = S.pt(e); if (p.y < S.H * .42) return;
    let best = 0, bd = 1e9; for (let i = 0; i < 3; i++) { const dd = Math.abs(laneY(i) - p.y); if (dd < bd) { bd = dd; best = i; } } lane = best;
  });

  function emoji(e, x, y, size) { ctx.font = `${size}px ${EMOJI_FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(e, x, y); }
  function burst(x, y, n, cols) { for (let i = 0; i < n; i++) { const a = Math.random() * 6.28, s = 60 + Math.random() * 160; parts.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 80, l: .6 + Math.random() * .4, c: pick(cols) }); } }
  function wave(y, amp, wl, off, col) {
    { const g = ctx.createLinearGradient(0, y - amp, 0, y + S.H * .3); g.addColorStop(0, col[0] === '#' ? shade(col, .35) : col); g.addColorStop(.12, col); g.addColorStop(1, col[0] === '#' ? shade(col, -.22) : col); ctx.fillStyle = g; } ctx.beginPath(); ctx.moveTo(0, S.H);
    for (let x = 0; x <= S.W + 20; x += 16) ctx.lineTo(x, y + Math.sin((x + off) / wl) * amp);
    ctx.lineTo(S.W, S.H); ctx.fill(); ctx.strokeStyle = 'rgba(255,255,255,.55)'; ctx.lineWidth = 3; ctx.beginPath(); for (let x = 0; x <= S.W + 20; x += 16) ctx.lineTo(x, y + 2 + Math.sin((x + off) / wl) * amp); ctx.stroke(); ctx.lineCap = 'round'; ctx.lineWidth = 2; for (let i = 0; i < 9; i++) { const u = S.W + 80, q = ((i * 137 + y * 3 - off) % u + u) % u - 40, v = y + 14 + (i * 29) % 46; ctx.beginPath(); ctx.moveTo(q, v); ctx.quadraticCurveTo(q + 14, v - 5, q + 28, v); ctx.stroke(); }
  }

  function frame(t) {
    raf = requestAnimationFrame(frame); stage.dataset.phase = phase;
    const dt = Math.min(.05, (t - (last || t)) / 1000); last = t; hint += dt; hornT = Math.max(0, hornT - dt);
    const W = S.W, H = S.H, w = bw(), h = w * .55, bx = W * .22;
    if (phase === 'sail' || phase === 'arrive') { d += speed * dt; }
    engine.set(speed * .2);
    ly += (lane - ly) * Math.min(1, dt * 5);
    // Himmel, Sonne, Wolken
    const g = ctx.createLinearGradient(0, 0, 0, H * .45); g.addColorStop(0, '#7fd3ff'); g.addColorStop(1, '#dff6ff'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H * .5);
    drawSpr(ctx, 'sun', W * .85, H * .14 + Math.min(150, H * .21), Math.min(300, H * .42));
    ctx.fillStyle = 'rgba(255,255,255,.95)';
    for (let i = 0; i < 4; i++) { const x = ((i * 300 - d * .15) % (W + 300) + W + 300) % (W + 300) - 150, y = H * (.1 + (i % 2) * .12); drawSpr(ctx, 'cloud', x + 29, y + 44, 180); }
    // Insel am Ende
    if (island) {
      const ix = island.x - d;
      { const s = ctx.createLinearGradient(0, H * .4, 0, H * .52); s.addColorStop(0, '#fff0c4'); s.addColorStop(1, '#eec079'); ctx.fillStyle = s; } ctx.beginPath(); ctx.ellipse(ix + W * .35, H * .52, W * .42, H * .12, 0, Math.PI, 0); ctx.fill();
      { const s = ctx.createLinearGradient(0, H * .39, 0, H * .47); s.addColorStop(0, '#b9e885'); s.addColorStop(1, '#5fb75a'); ctx.fillStyle = s; } ctx.beginPath(); ctx.ellipse(ix + W * .42, H * .47, W * .26, H * .08, 0, Math.PI, 0); ctx.fill();
      drawSpr(ctx, 'palm', ix + W * .2, H * .43, 150); drawSpr(ctx, 'palm', ix + W * .52, H * .42, 190); drawSpr(ctx, 'bush', ix + W * .37, H * .43, 100);
      for (const j of jumpers) { j.t += dt; const k = clamp(j.t / .9, 0, 1); const x = j.x0 + (j.x1 - j.x0) * k, y = j.y0 + (j.y1 - j.y0) * k - Math.sin(k * Math.PI) * 120; emoji(j.e, x, y + (k >= 1 ? Math.sin(hint * 6 + j.x1) * 6 : 0), 54); }
    }
    // Meer in Schichten
    wave(H * .48, 6, 60, d * .3, '#4cc9f0');
    wave(H * .55, 8, 70, d * .6 + 40, '#3db7e6');
    // Fische springen
    if (phase === 'sail' && Math.random() < dt * .35) fish.push({ x: W * (.5 + Math.random() * .5), t: 0, e: pick(['🐟', '🐠', '🐬']) });
    fish = fish.filter(f => (f.t += dt) < 1.2);
    for (const f of fish) { const k = f.t / 1.2; emoji(f.e, f.x - k * 120, laneY(0) - 20 - Math.sin(k * Math.PI) * 90, 44); }
    // Tiere im Wasser
    if (phase === 'sail' && aboard.length + items.length < GOAL + 2 && d > nextSpawn) {
      nextSpawn = d + 380 + Math.random() * 200;
      const a = pick(ANIMALS.filter(a => !aboard.some(b => b[0] === a[0]) && !items.some(i => i.e === a[0])));
      if (a) items.push({ x: d + W + 80, lane: rand(0, 2), e: a[0], n: a[1] });
    }
    const drawItems = l => {
      for (const it of items) {
        if (it.lane !== l) continue;
        const x = it.x - d, y = laneY(it.lane) + Math.sin(hint * 3 + it.x) * 4;
        ctx.fillStyle = '#ff5d8f'; ctx.strokeStyle = '#fff'; ctx.lineWidth = 8; ctx.beginPath(); ctx.ellipse(x, y + 22, 34, 12, 0, 0, 7); ctx.stroke();
        ctx.strokeStyle = '#ff5d8f'; ctx.lineWidth = 8; ctx.setLineDash([14, 14]); ctx.beginPath(); ctx.ellipse(x, y + 22, 34, 12, 0, 0, 7); ctx.stroke(); ctx.setLineDash([]);
        emoji(it.e, x, y, 54);
        if (hornT > 0) emoji('👋', x + 34, y - 30, 28);
      }
    };
    // Einsteigen
    if (phase === 'sail') {
      items = items.filter(it => {
        const x = it.x - d;
        if (Math.abs(x - (bx + w * .55)) < w * .45 && Math.abs(ly - it.lane) < .45) {
          aboard.push([it.e, it.n]); sfx.splash(); sfx.snap(); burst(x, laneY(it.lane), 14, ['#fff', '#bfe9ff', '#ffd23f']);
          if (aboard.length < GOAL) say(it.n + ' steigt ein! ' + cap(ZAHLWORT[aboard.length]) + '!');
          else { say(it.n + ' steigt ein! ' + cap(ZAHLWORT[GOAL]) + '! Alle sind an Bord. Jetzt fahren wir zur Insel!'); sfx.win(); island = { x: d + W * 1.1 }; phase = 'arrive'; speed = 260; }
          return false;
        }
        return x > -80;
      });
    }
    if (phase === 'arrive' && island && island.x - d < W * .35 && speed < 5 && !jumpers.length) {
      phase = 'party'; engine.stop(); horn.classList.remove('show');
      const ix = island.x - d;
      jumpers = aboard.map((a, i) => ({ e: a[0], t: -i * .35, x0: bx + w * .5, y0: laneY(ly) - h * .3, x1: ix + W * (.14 + i * .1), y1: H * .44 }));
      setTimeout(() => { sfx.win(); Confetti.burst(innerWidth / 2, innerHeight * .35); say('Alle sind auf der Insel! Danke, Kapitänin Lotta! ' + lobText()); }, 400 + aboard.length * 350);
      setTimeout(() => { if (phase === 'party') endBox.classList.add('show'); }, 2500 + aboard.length * 350);
    }
    if (phase === 'arrive' && island && island.x - d < W * .35) speed = Math.max(0, speed - 200 * dt);
    // Boot und Tiere je nach Spur von hinten nach vorne zeichnen
    for (let l = 0; l < 3; l++) {
      drawItems(l);
      if (Math.round(ly) === l) {
        const y = laneY(ly), bob = Math.sin(hint * 3) * 4, tilt = Math.sin(hint * 2.2) * .04;
        ctx.save(); ctx.translate(bx + w / 2, y - h * .35 + bob); ctx.rotate(tilt);
        // Passagiere an Deck
        if (phase !== 'party') aboard.forEach((a, i) => emoji(a[0], -w * .32 + i * w * .13, -h * .02 - (i % 2) * 6, Math.min(40, w * .16)));
        const img = svgImg(BOATS[boat.kind].svg(boat.color, boat.decal));
        if (img.complete) ctx.drawImage(img, -w / 2, -h / 2, w, h);
        ctx.restore();
        // Bugwelle
        if (speed > 20) { ctx.fillStyle = 'rgba(255,255,255,.85)'; for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.arc(bx + w * .9 - i * 16, y + h * .1 + Math.sin(hint * 8 + i) * 3, 8 - i * 2, 0, 7); ctx.fill(); } }
        if (phase === 'sail' && aboard.length === 0 && hint < 8) emoji('👆', bx + w / 2, laneY(lane === 2 ? 0 : 2) + Math.sin(hint * 6) * 10, 46);
      }
      // Welle über jeder Spur für Tiefe
      wave(laneY(l) + 26, 5, 50, d * (0.8 + l * .15) + l * 90, ['rgba(61,183,230,.75)', 'rgba(43,160,214,.8)', 'rgba(30,140,200,.85)'][l]);
    }
    // Zähler: Plätze im Boot
    const s = 50, x0 = W / 2 - GOAL * s / 2;
    ctx.fillStyle = 'rgba(255,255,255,.8)'; ctx.beginPath(); ctx.roundRect ? ctx.roundRect(x0 - 12, 10, GOAL * s + 24, s + 12, 22) : ctx.rect(x0 - 12, 10, GOAL * s + 24, s + 12); ctx.fill();
    for (let i = 0; i < GOAL; i++) { if (aboard[i]) emoji(aboard[i][0], x0 + i * s + s / 2, 16 + s / 2, 40); else { ctx.fillStyle = '#cfeaf7'; ctx.beginPath(); ctx.arc(x0 + i * s + s / 2, 16 + s / 2, 12, 0, 7); ctx.fill(); } }
    // Funkeln
    parts = parts.filter(p => (p.l -= dt) > 0);
    for (const p of parts) { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 300 * dt; ctx.globalAlpha = Math.min(1, p.l * 2); ctx.fillStyle = p.c; ctx.beginPath(); ctx.arc(p.x, p.y, 5, 0, 7); ctx.fill(); }
    ctx.globalAlpha = 1;
  }
  function startLoop() { if (!raf) { last = 0; raf = requestAnimationFrame(frame); } }
  function stopLoop() { cancelAnimationFrame(raf); raf = 0; }

  $('#bo-garage').addEventListener('click', () => { sfx.pop(); showGarage(); });
  registerScreen('boot', {
    enter() { if (!boat || phase === 'garage') showGarage(); else startTrip(); },
    leave() { stopLoop(); engine.stop(); }
  });
})();
