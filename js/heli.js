'use strict';
/* ================= Hubschrauber: Sachen mit dem Haken abholen und an den richtigen Ort bringen ================= */
(() => {
  const stage = $('#he-stage');
  const EMOJI_FONT = '"Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif';
  const MISSIONS = [
    { e: '🐱', what: 'das Kätzchen', es: 'es', t: '🏠', where: 'nach Hause', done: 'Das Kätzchen ist zu Hause!' },
    { e: '🎁', what: 'das Geschenk', es: 'es', t: '🎄', where: 'zum Tannenbaum', done: 'Das Geschenk liegt unterm Tannenbaum!' },
    { e: '⚽', what: 'den Ball', es: 'ihn', t: '🥅', where: 'ins Tor', done: 'Tor! Super!' },
    { e: '🐣', what: 'das Küken', es: 'es', t: '🐔', where: 'zur Mama Henne', done: 'Das Küken ist bei seiner Mama!' },
    { e: '🍎', what: 'den Apfel', es: 'ihn', t: '🧺', where: 'in den Korb', done: 'Der Apfel ist im Korb!' },
    { e: '🐶', what: 'den Hund', es: 'ihn', t: '🦴', where: 'zum Knochen', done: 'Der Hund freut sich über den Knochen!' },
    { e: '🧸', what: 'den Teddy', es: 'ihn', t: '👧', where: 'zum Mädchen', done: 'Das Mädchen hat ihren Teddy wieder!' },
    { e: '🍦', what: 'das Eis', es: 'es', t: '🏖️', where: 'zum Strand', done: 'Eis am Strand, lecker!' }
  ];

  let heli = null, phase = 'garage', raf = 0, last = 0;
  const S = makeStageCanvas(stage); const { ctx } = S; S.cv.style.display = 'none';
  const engine = makeEngine(70, 'sawtooth');

  const garage = makeGarage(stage, {
    kinds: HELIS, question: 'Welchen Hubschrauber nimmst du?', paintSay: 'Such eine Farbe aus. Dann tipp auf Los!',
    goLabel: 'Los!', cls: 'hangar', onGo: c => { heli = c; startFly(); }
  });
  function hideAll() { garage.hide(); S.cv.style.display = 'none'; stopLoop(); engine.stop(); }
  function showGarage() { hideAll(); phase = 'garage'; garage.pick(); }

  /* ---------- Spiel ---------- */
  let hx, hy, tx, ty, tilt, mission, item, target, carrying, count, parts, hint, order, oi, down, rotorA, sayT;
  const hw = () => Math.min(S.W * .22, 250);
  const groundY = () => S.H * .86;
  function startFly() {
    hideAll(); phase = 'fly'; S.cv.style.display = 'block'; S.resize();
    hx = S.W * .5; hy = S.H * .3; tx = hx; ty = hy; tilt = 0; count = 0; parts = []; hint = 0; rotorA = 0; down = false;
    order = shuffle(MISSIONS.slice()); oi = 0;
    engine.start(); last = 0; startLoop();
    nextMission(true);
  }
  function nextMission(first) {
    mission = order[oi++ % order.length]; carrying = false;
    const left = Math.random() < .5, g = groundY();
    item = { x: S.W * (left ? .12 + Math.random() * .2 : .68 + Math.random() * .2), y: g - 30, vy: 0 };
    target = { x: S.W * (left ? .7 + Math.random() * .18 : .12 + Math.random() * .18), y: g - 46, pop: 0 };
    say((first ? 'Wir fliegen! Zieh den Hubschrauber mit dem Finger. ' : '') + 'Hol ' + mission.what + ' und bring ' + mission.es + ' ' + mission.where + '!');
  }
  // Finger: der Hubschrauber fliegt dorthin, wo der Finger ist (etwas darüber, damit man ihn sieht)
  S.cv.addEventListener('pointerdown', e => { if (phase !== 'fly') return; down = true; S.cv.setPointerCapture(e.pointerId); const p = S.pt(e); tx = p.x; ty = p.y - 70; });
  S.cv.addEventListener('pointermove', e => { if (!down || phase !== 'fly') return; const p = S.pt(e); tx = p.x; ty = p.y - 70; });
  ['pointerup', 'pointercancel'].forEach(ev => S.cv.addEventListener(ev, () => { down = false; }));

  function emoji(e, x, y, size) { ctx.font = `${size}px ${EMOJI_FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(e, x, y); }
  function burst(x, y, n, cols) { for (let i = 0; i < n; i++) { const a = Math.random() * 6.28, s = 60 + Math.random() * 200; parts.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 80, l: .7 + Math.random() * .5, c: pick(cols) }); } }

  function frame(t) {
    raf = requestAnimationFrame(frame); stage.dataset.phase = phase;
    const dt = Math.min(.05, (t - (last || t)) / 1000); last = t; hint += dt; rotorA += dt * 30;
    const W = S.W, H = S.H, w = hw(), h = w * .55, g = groundY();
    // Hubschrauber folgt dem Finger, weich
    const ny = clamp(ty, h * .5 + 70, g - h * .5 - 90), nx = clamp(tx, w * .5, W - w * .5);
    const vx = (nx - hx) * 3; hx += vx * dt; hy += (ny - hy) * 3 * dt; tilt += (clamp(vx / 1500, -.22, .22) - tilt) * Math.min(1, dt * 6);
    engine.set(60 + Math.min(80, Math.abs(vx) * .2));
    // Hintergrund
    const sg = ctx.createLinearGradient(0, 0, 0, H); sg.addColorStop(0, '#8fd8ff'); sg.addColorStop(1, '#eaf9ff'); ctx.fillStyle = sg; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = 'rgba(255,255,255,.95)';
    for (let i = 0; i < 4; i++) { const x = ((i * 320 + hint * 12) % (W + 300)) - 150, y = H * (.12 + (i % 2) * .14); ctx.beginPath(); ctx.arc(x, y, 24, 0, 7); ctx.arc(x + 28, y - 12, 30, 0, 7); ctx.arc(x + 58, y, 24, 0, 7); ctx.fill(); }
    ctx.fillStyle = '#b6e39c'; ctx.beginPath(); ctx.moveTo(0, g);
    for (let x = 0; x <= W + 20; x += 20) ctx.lineTo(x, g - 50 - 40 * (0.5 + 0.5 * Math.sin(x / 170)));
    ctx.lineTo(W, g); ctx.fill();
    ctx.fillStyle = '#8ad46f'; ctx.fillRect(0, g - 6, W, H - g + 6);
    ['🌳', '🌷', '🌲', '🌻', '🌳'].forEach((e, i) => emoji(e, W * (.05 + i * .225), g - 30, 50));
    // Landeplatz in der Mitte
    ctx.fillStyle = '#ffd23f'; ctx.beginPath(); ctx.ellipse(W * .5, g + 14, 60, 14, 0, 0, 7); ctx.fill(); ctx.fillStyle = '#4a3560'; ctx.font = '900 22px Fredoka, ui-rounded, system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('H', W * .5, g + 14);
    // Ziel mit leuchtendem Ring
    target.pop = Math.max(0, target.pop - dt * 2);
    const ringA = .5 + .5 * Math.sin(hint * 5);
    if (carrying) { ctx.strokeStyle = `rgba(255,93,143,${.4 + ringA * .6})`; ctx.lineWidth = 8; ctx.beginPath(); ctx.arc(target.x, target.y, 66 + ringA * 10, 0, 7); ctx.stroke(); }
    emoji(mission.t, target.x, target.y - Math.sin(target.pop * Math.PI) * 30, 84 + target.pop * 30);
    // Haken und Seil
    const hookX = hx, hookY = hy + h * .45 + 70 + Math.sin(hint * 3) * 4;
    ctx.strokeStyle = '#4a3560'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(hx, hy + h * .3); ctx.lineTo(hookX, hookY); ctx.stroke();
    ctx.strokeStyle = '#8a93a6'; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(hookX, hookY + 10, 10, -Math.PI * .1, Math.PI * 1.1); ctx.stroke();
    // Sache: liegt am Boden, hängt am Haken oder fällt ins Ziel
    if (phase === 'fly') {
      if (!carrying) {
        if (!item.drop) { const a = .5 + .5 * Math.sin(hint * 4); ctx.strokeStyle = `rgba(255,210,63,${.5 + a * .5})`; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(item.x, item.y, 44 + a * 6, 0, 7); ctx.stroke(); }
        if (Math.hypot(hookX - item.x, hookY + 20 - item.y) < 75) { carrying = true; sfx.snap(); say('Hab ' + mission.es + '! Jetzt ' + mission.where + '!'); burst(item.x, item.y, 10, ['#ffd23f', '#fff']); }
        // Hinweis: ab und zu zeigt ein Finger auf die Sache
        if (hint % 7 < 2.5 && !down) emoji('👇', item.x, item.y - 80 + Math.sin(hint * 6) * 8, 44);
      } else {
        item.x = hookX; item.y = hookY + 46;
        if (Math.hypot(item.x - target.x, item.y - target.y) < 95) {
          carrying = false; count++; target.pop = 1; sfx.win(); burst(target.x, target.y, 26, ['#ffd23f', '#ff8fc3', '#4cc9f0', '#fff']);
          const big = count % 5 === 0;
          say(mission.done + ' ' + (big ? cap(ZAHLWORT[Math.min(10, count)] || String(count)) + ' Mal geholfen! ' + lobText() : lobText()));
          if (big) Confetti.burst(innerWidth / 2, innerHeight * .35);
          phase = 'pause'; item.hide = true;
          setTimeout(() => { if (phase === 'pause') { phase = 'fly'; item.hide = false; nextMission(); } }, big ? 3600 : 2600);
        }
      }
    }
    if (!item.hide) emoji(mission.e, item.x, item.y, 62);
    // Hubschrauber
    ctx.save(); ctx.translate(hx, hy); ctx.rotate(tilt);
    const img = svgImg(HELIS[heli.kind].svg(heli.color, heli.decal, { noRotor: true }));
    if (img.complete) ctx.drawImage(img, -w / 2, -h / 2, w, h);
    const rotors = Array.isArray(HELIS[heli.kind].rotor[0]) ? HELIS[heli.kind].rotor : [HELIS[heli.kind].rotor];
    for (const [rx, ry, rl] of rotors) {
      const sx = -w / 2 + rx / 200 * w, sy = -h / 2 + ry / 110 * h, len = rl / 200 * w;
      ctx.fillStyle = 'rgba(138,147,166,.35)'; ctx.beginPath(); ctx.ellipse(sx, sy, len, 6, 0, 0, 7); ctx.fill();
      ctx.fillStyle = '#6d7488'; const k = Math.cos(rotorA); ctx.fillRect(sx - len * Math.abs(k), sy - 3, len * 2 * Math.abs(k), 6);
    }
    ctx.restore();
    // Zähler
    ctx.fillStyle = 'rgba(255,255,255,.85)'; ctx.beginPath(); ctx.roundRect ? ctx.roundRect(W - 130, 10, 118, 48, 24) : ctx.rect(W - 130, 10, 118, 48); ctx.fill();
    emoji('💖', W - 100, 34, 32); ctx.fillStyle = '#4a3560'; ctx.font = '900 30px Fredoka, ui-rounded, system-ui, sans-serif'; ctx.textAlign = 'left'; ctx.fillText(count, W - 76, 35);
    // Auftrag oben links: Sache → Ziel
    ctx.fillStyle = 'rgba(255,255,255,.85)'; ctx.beginPath(); ctx.roundRect ? ctx.roundRect(12, 10, 170, 56, 28) : ctx.rect(12, 10, 170, 56); ctx.fill();
    emoji(mission.e, 50, 38, 38); ctx.fillStyle = '#9b5de5'; emoji('➜', 97, 38, 30); emoji(mission.t, 144, 38, 38);
    // Funkeln
    parts = parts.filter(p => (p.l -= dt) > 0);
    for (const p of parts) { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 300 * dt; ctx.globalAlpha = Math.min(1, p.l * 2); ctx.fillStyle = p.c; ctx.beginPath(); ctx.arc(p.x, p.y, 5, 0, 7); ctx.fill(); }
    ctx.globalAlpha = 1;
  }
  function startLoop() { if (!raf) { last = 0; raf = requestAnimationFrame(frame); } }
  function stopLoop() { cancelAnimationFrame(raf); raf = 0; }

  $('#he-garage').addEventListener('click', () => { sfx.pop(); showGarage(); });
  registerScreen('heli', {
    enter() { if (!heli || phase === 'garage') showGarage(); else { S.cv.style.display = 'block'; if (phase === 'pause') { phase = 'fly'; item.hide = false; nextMission(); } engine.start(); startLoop(); } },
    leave() { stopLoop(); engine.stop(); }
  });
})();
