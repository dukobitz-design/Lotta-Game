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
  endBox.innerHTML = `<button class="g-go" id="bo-again">${ICON.again}<b>Nochmal fahren</b></button>`;
  $('#bo-again').addEventListener('click', once(() => { sfx.pop(); startTrip(); }));

  function hideAll() { garage.hide(); endBox.classList.remove('show'); horn.classList.remove('show'); S.cv.style.display = 'none'; stopLoop(); engine.stop(); }
  function showGarage() { hideAll(); phase = 'garage'; garage.pick(); }

  /* ---------- Fahrt ---------- */
  let lane, ly, d, speed, items, parts, aboard, hint, hornT, island, jumpers, fish, nextSpawn;
  const laneY = i => { const top = S.H * .5, bot = S.H * .9; return top + (bot - top) * (i + .5) / 3; };
  S.onScale = (kx, ky) => {
    if (!items) return; parts = []; for (const k in tiles) delete tiles[k];
    for (const it of items) it.x = d + (it.x - d) * kx; if (island) island.x = d + (island.x - d) * kx;
    for (const j of jumpers) { j.x0 *= kx; j.x1 *= kx; j.y0 *= ky; j.y1 = S.H * .44; } for (const f of fish) f.x *= kx;
  };
  const bw = () => Math.min(S.W * .24, 280);
  function startTrip() {
    hideAll(); phase = 'sail'; S.cv.style.display = 'block'; S.resize(); horn.classList.add('show');
    lane = 1; ly = 1; d = 0; speed = 200; items = []; parts = []; aboard = []; hint = 0; hornT = 0; island = null; jumpers = []; fish = []; nextSpawn = 300;
    say('Leinen los! Tipp aufs Wasser, dann fährt das Boot dorthin. Hol die Tiere und bring sie zur Insel!');
    engine.start(); last = 0; startLoop();
  }
  const steer = e => {
    if (phase !== 'sail' && phase !== 'party') return false; const p = S.pt(e); if (p.y < S.H * .42) return;
    if (phase === 'party') { burst(p.x, p.y, 10, ['#fff', '#bfe9ff']); sfx.splash(); return false; }
    let best = 0, bd = 1e9; for (let i = 0; i < 3; i++) { const dd = Math.abs(laneY(i) - p.y); if (dd < bd) { bd = dd; best = i; } }
    if (best !== lane) { lane = best; whoosh({ from: 500, to: 1500, dur: .3, vol: .1, q: .7 }); buzz(6); }
  };
  oneFinger(S.cv, { down: e => { if (steer(e) === false) return false; const p = S.pt(e); if (p.y > S.H * .42) burst(p.x, p.y, 5, ['#fff', '#bfe9ff']); }, move: steer });

  const emoji = (e, x, y, size, flip) => drawPic(ctx, e, x, y, size, flip);
  function burst(x, y, n, cols) { for (let i = 0; i < n; i++) { const a = Math.random() * 6.28, s = 60 + Math.random() * 160; parts.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 80, l: .6 + Math.random() * .4, c: pick(cols) }); } }
  // Weiche Wellen mit Schaumkrone: jede Schicht wird einmal gemalt und dann nur noch verschoben
  const tiles = {};
  function waveTile(key, amp, top, body, deep, alpha) {
    const hgt = Math.ceil(S.H * .3) + 40, id = key + '|' + hgt; if (tiles[key] && tiles[key].id === id) return tiles[key];
    const T = 720, q = Math.min(2, window.devicePixelRatio || 1), cv = document.createElement('canvas'); cv.width = T * q; cv.height = hgt * q;
    const c = cv.getContext('2d'); c.scale(q, q); const k = Math.PI * 2 / T, y0 = 24;
    const crest = x => { const u = x * k; return y0 + Math.sin(u * 2 + key) * amp * .7 + Math.sin(u * 5 + key * 2) * amp * .35 + Math.sin(u * 3) * amp * .3; };
    const path = (o, close) => { c.beginPath(); for (let x = -40; x <= T + 40; x += 6) { if (x === -40) c.moveTo(x, crest(x) + o); else c.lineTo(x, crest(x) + o); } if (close) { c.lineTo(T + 40, hgt); c.lineTo(-40, hgt); c.closePath(); } };
    let r = key * 97 + 13; const rnd = () => (r = (r * 16807) % 2147483647) / 2147483647;
    c.globalAlpha = alpha; const g = c.createLinearGradient(0, y0 - amp, 0, hgt); g.addColorStop(0, top); g.addColorStop(.28, body); g.addColorStop(1, deep); c.fillStyle = g; path(0, true); c.fill(); c.globalAlpha = 1;
    c.save(); path(0, true); c.clip();
    // Licht unter der Krone, dann dunklere Mulde
    for (const [o, w, col] of [[30, 26, 'rgba(0,60,130,.10)'], [12, 18, 'rgba(255,255,255,.16)'], [6, 12, 'rgba(255,255,255,.22)']]) { c.strokeStyle = col; c.lineWidth = w; path(o); c.stroke(); }
    // Lichtflecken im Wasser
    for (let i = 0; i < 13; i++) {
      const x = rnd() * T, y = y0 + 34 + rnd() * (hgt * .55), w = 16 + rnd() * 34, a = .1 + rnd() * .16;
      for (const dx of [-T, 0, T]) { c.fillStyle = `rgba(255,255,255,${a})`; c.beginPath(); c.moveTo(x + dx - w, y); c.quadraticCurveTo(x + dx, y - w * .26, x + dx + w, y); c.quadraticCurveTo(x + dx, y - w * .06, x + dx - w, y); c.fill(); }
    }
    c.restore();
    // Schaum: unregelmäßige, runde Tupfen entlang der Krone
    c.lineCap = 'round'; c.strokeStyle = 'rgba(255,255,255,.92)'; c.lineWidth = 4.5; path(1); c.stroke();
    for (let i = 0; i < 46; i++) { const x = rnd() * T, z = 2 + rnd() * 4.5; for (const dx of [-T, 0, T]) { c.fillStyle = 'rgba(255,255,255,.9)'; c.beginPath(); c.ellipse(x + dx, crest(x) + 2 + rnd() * 3, z * 1.7, z, 0, 0, 7); c.fill(); } }
    for (let i = 0; i < 16; i++) { const x = rnd() * T, z = 1.5 + rnd() * 2.5, y = crest(x) + 12 + rnd() * 12; for (const dx of [-T, 0, T]) { c.fillStyle = 'rgba(255,255,255,.55)'; c.beginPath(); c.arc(x + dx, y, z, 0, 7); c.fill(); } }
    return tiles[key] = { id, cv, T, hgt, y0 };
  }
  const SEA = [[1, 6, '#c9f6ff', '#5fd6f3', '#2fb4e4', 1], [2, 8, '#a5edfb', '#41c0ea', '#2299d6', 1], [3, 7, '#8be3f8', '#33b1e4', '#1c8bcb', .86], [4, 8, '#74d6f4', '#279fd9', '#167abb', .9], [5, 8, '#5fc8ee', '#1d8dcb', '#1069a8', .94]];
  function wave(i, y, off) {
    const o = waveTile(...SEA[i]); let x = -(((off % o.T) + o.T) % o.T); const lift = Math.sin(hint * 1.3 + i * 1.7) * 2.5;
    for (; x < S.W; x += o.T) ctx.drawImage(o.cv, x, y - o.y0 + lift, o.T, o.hgt);
    if (y + o.hgt - o.y0 < S.H) { ctx.fillStyle = SEA[i][4]; ctx.fillRect(0, y - o.y0 + lift + o.hgt - 1, S.W, S.H); }
  }
  // Schwimmreifen mit Rundung: hinten zuerst, vorne nach dem Tier
  function ring(x, y, r, front) {
    const a0 = front ? 0 : Math.PI, seg = Math.PI / 4;
    ctx.lineCap = 'butt';
    for (let i = 0; i < 4; i++) { ctx.strokeStyle = i % 2 ? '#fff' : '#ff5d8f'; ctx.lineWidth = r * .42; ctx.beginPath(); ctx.ellipse(x, y, r, r * .36, 0, a0 + i * seg, a0 + (i + 1) * seg + .02); ctx.stroke(); }
    ctx.lineCap = 'round'; ctx.strokeStyle = front ? 'rgba(120,0,60,.18)' : 'rgba(120,0,60,.25)'; ctx.lineWidth = r * .12; ctx.beginPath(); ctx.ellipse(x, y + r * .13, r, r * .36, 0, a0 + .1, a0 + Math.PI - .1); ctx.stroke();
    if (front) { ctx.strokeStyle = 'rgba(255,255,255,.7)'; ctx.lineWidth = r * .08; ctx.beginPath(); ctx.ellipse(x, y - r * .1, r, r * .36, 0, .5, 1.5); ctx.stroke(); }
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
    ctx.fillStyle = 'rgba(255,255,255,.95)';
    for (let i = 0; i < 4; i++) { const x = ((i * 300 - d * .15) % (W + 300) + W + 300) % (W + 300) - 150, y = H * (.1 + (i % 2) * .12); drawSpr(ctx, 'cloud', x + 29, y + 44, 180); }
    { const z = Math.min(170, H * .25); drawSpr(ctx, 'sun', W * .88, H * .05 + z, z); }
    // Ferne Inseln im Dunst
    ctx.save(); ctx.globalAlpha = .5;
    for (let i = 0; i < 2; i++) { const z = Math.min(W * .3, 260) * (i ? .7 : 1), x = ((i * 620 + 260 - d * .06) % (W + 700) + W + 700) % (W + 700) - 200; const m = ctx.createLinearGradient(0, H * .48 - z * .34, 0, H * .49); m.addColorStop(0, '#8fd3b0'); m.addColorStop(1, '#cfeee6'); ctx.fillStyle = m; ctx.beginPath(); ctx.moveTo(x - z * .6, H * .49); ctx.bezierCurveTo(x - z * .35, H * .49 - z * .12, x - z * .25, H * .49 - z * .36, x - z * .05, H * .49 - z * .32); ctx.bezierCurveTo(x + z * .1, H * .49 - z * .3, x + z * .2, H * .49 - z * .18, x + z * .32, H * .49 - z * .17); ctx.bezierCurveTo(x + z * .45, H * .49 - z * .15, x + z * .5, H * .49, x + z * .65, H * .49); ctx.fill(); }
    ctx.restore();
    // Insel am Ende
    if (island) {
      const ix = island.x - d;
      { const s = ctx.createLinearGradient(0, H * .4, 0, H * .52); s.addColorStop(0, '#fff0c4'); s.addColorStop(1, '#eec079'); ctx.fillStyle = s; } ctx.beginPath(); ctx.ellipse(ix + W * .35, H * .52, W * .42, H * .12, 0, Math.PI, 0); ctx.fill();
      { const s = ctx.createLinearGradient(0, H * .39, 0, H * .47); s.addColorStop(0, '#b9e885'); s.addColorStop(1, '#5fb75a'); ctx.fillStyle = s; } ctx.beginPath(); ctx.ellipse(ix + W * .42, H * .47, W * .26, H * .08, 0, Math.PI, 0); ctx.fill();
      drawSpr(ctx, 'palm', ix + W * .2, H * .43, 150); drawSpr(ctx, 'palm', ix + W * .52, H * .42, 190); drawSpr(ctx, 'bush', ix + W * .37, H * .43, 100);
      for (const j of jumpers) { j.t += dt; const k = clamp(j.t / .9, 0, 1); const x = j.x0 + (j.x1 - j.x0) * k, y = j.y0 + (j.y1 - j.y0) * k - Math.sin(k * Math.PI) * 120; emoji(j.e, x, y + (k >= 1 ? Math.sin(hint * 6 + j.x1) * 6 : 0), 54); }
    }
    // Meer in Schichten
    wave(0, H * .48, d * .3);
    wave(1, H * .55, d * .55 + 40);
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
        ring(x, y + 18, 38, false); emoji(it.e, x, y - 4, 58); ring(x, y + 18, 38, true);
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
      later(() => { sfx.win(); Confetti.burst(innerWidth / 2, innerHeight * .35); say('Alle sind auf der Insel! Danke, Kapitänin Lotta! ' + lobText()); }, 400 + aboard.length * 350);
      later(() => { if (phase === 'party') endBox.classList.add('show'); }, 2500 + aboard.length * 350);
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
        const img = BOATS[boat.kind].img(boat.color, boat.decal);
        if (img.complete) ctx.drawImage(img, -w / 2, -h / 2, w, h);
        ctx.restore();
        // Bugwelle
        if (speed > 20) for (let i = 0; i < 9; i++) { const u = (hint * 1.4 + i / 9) % 1, a = (1 - u) * .85; ctx.fillStyle = `rgba(255,255,255,${a})`; const back = i % 2; ctx.beginPath(); ctx.ellipse(back ? bx + w * .1 - u * w * .5 : bx + w * .95 + Math.sin(i * 9) * 8 - u * w * .25, y + h * .1 - Math.sin(u * Math.PI) * (back ? 6 : 16) + (i % 3) * 3, 5 + u * 10, 4 + u * 6, 0, 0, 7); ctx.fill(); }
        if (phase === 'sail' && aboard.length === 0 && hint < 8) emoji('👆', bx + w / 2, laneY(lane === 2 ? 0 : 2) + Math.sin(hint * 6) * 10, 46);
      }
      // Welle über jeder Spur für Tiefe
      wave(2 + l, laneY(l) + 26, d * (.8 + l * .15) + l * 90);
    }
    // Zähler: Plätze im Boot
    const s = Math.min(50, W / 9), x0 = W / 2 - GOAL * s / 2;
    ctx.fillStyle = 'rgba(255,255,255,.8)'; ctx.beginPath(); ctx.roundRect ? ctx.roundRect(x0 - 12, 10, GOAL * s + 24, s + 12, 22) : ctx.rect(x0 - 12, 10, GOAL * s + 24, s + 12); ctx.fill();
    for (let i = 0; i < GOAL; i++) { if (aboard[i]) emoji(aboard[i][0], x0 + i * s + s / 2, 16 + s / 2, s * .8); else { ctx.fillStyle = '#cfeaf7'; ctx.beginPath(); ctx.arc(x0 + i * s + s / 2, 16 + s / 2, 12, 0, 7); ctx.fill(); } }
    // Funkeln
    parts = parts.filter(p => (p.l -= dt) > 0);
    for (const p of parts) { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 300 * dt; ctx.globalAlpha = Math.min(1, p.l * 2); ctx.fillStyle = p.c; ctx.beginPath(); ctx.arc(p.x, p.y, 5, 0, 7); ctx.fill(); }
    ctx.globalAlpha = 1;
  }
  function startLoop() { if (!raf) { last = 0; raf = requestAnimationFrame(frame); } }
  function stopLoop() { cancelAnimationFrame(raf); raf = 0; }

  $('#bo-garage').addEventListener('click', () => { sfx.pop(); showGarage(); });
  registerScreen('boot', {
    enter() { if (!boat || phase === 'garage') showGarage(); else { S.resize(); if (phase !== 'party') engine.start(); startLoop(); } },
    leave() { stopLoop(); engine.stop(); }
  });
})();
