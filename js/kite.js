'use strict';
/* ================= Kitesurfen: Wind anschauen, Kite-Größe wählen, ausweichen, springen, Delfinbabys retten ================= */
(() => {
  const stage = $('#ki-stage');
  const EMOJI_FONT = '"Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif';
  // Windstärken und die passende Kite-Größe
  const WINDS = [
    { k: 0, name: 'ganz wenig Wind', kn: 11, size: 15, speed: 170 },
    { k: 1, name: 'ein bisschen Wind', kn: 16, size: 12, speed: 210 },
    { k: 2, name: 'viel Wind', kn: 22, size: 9, speed: 250 },
    { k: 3, name: 'ganz viel Wind', kn: 30, size: 7, speed: 290 }
  ];
  const SIZES = [7, 9, 12, 15];
  const KCOLORS = ['#ff5d8f', '#ffd23f', '#4cc9f0', '#9b5de5', '#6cc551', '#ff9f1c'];
  const GOAL = 5;
  // Kite-Spots: jeder mit eigener Landschaft
  const SPOTS = [
    { id: 'chame', name: 'Punta Chame', land: 'Panama', flag: '🇵🇦', sky: ['#4fc3f7', '#e0f7ff'], sea: '#22c3c8', sand: '#ffe2a0', hill: '#4caf50', obs: ['turtle', 'pelican', 'ray', 'wing', 'turtle', 'shark'], jump: 'shark', bg: '🐋', deco: ['🌴', '🌴', '🥥'], say: 'Punta Chame in Panama. Da gibt es Palmen, Pelikane, Meeresschildkröten und manchmal sogar Wale.' },
    { id: 'ventana', name: 'La Ventana', land: 'Mexiko', flag: '🇲🇽', sky: ['#6ec6f5', '#fff0d2'], sea: '#1d9bd6', sand: '#f2cf96', hill: '#c98a5a', obs: ['mobula', 'mobula', 'sealion', 'turtle', 'wing', 'shark'], jump: 'shark', bg: '🐋', deco: ['🌵', '🌵', '🏜️'], say: 'La Ventana in Mexiko. Da gibt es Kakteen, Seelöwen und Rochen, die aus dem Wasser springen.' },
    { id: 'grado', name: 'Grado', land: 'Italien', flag: '🇮🇹', sky: ['#8fd3ff', '#f0f9ff'], sea: '#3aa7d9', sand: '#fbe7b5', hill: '#9fc7a0', obs: ['jelly', 'jelly', 'swan', 'turtle', 'wing', 'boat', 'net'], jump: 'net', bg: '🐬', deco: ['⛱️', '⛵', '⛪'], say: 'Grado in Italien. Da gibt es Eis, Schwäne, Delfine und Quallen.' }
  ];
  let spot = SPOTS[0];
  const spotSVG = sp => {
    const hills = { chame: `<path d="M0 70Q30 40 60 62T120 56T160 66V80H0z" fill="#4caf50"/><text x="30" y="70" font-size="30">🌴</text><text x="120" y="72" font-size="26">🌴</text>`, ventana: `<path d="M0 72L30 30L52 52L80 18L112 58L132 40L160 70V80H0z" fill="#c98a5a" stroke="#9a5f36" stroke-width="2"/><text x="22" y="78" font-size="24">🌵</text><text x="120" y="78" font-size="22">🌵</text>`, grado: `<path d="M0 74Q40 64 80 70T160 68V80H0z" fill="#9fc7a0"/><rect x="104" y="28" width="12" height="44" fill="#e8d2b0" stroke="#9a7650" stroke-width="2"/><path d="M102 30L110 14L118 30z" fill="#c0563b"/><text x="20" y="76" font-size="26">⛱️</text>` }[sp.id];
    return `<svg viewBox="0 0 160 110"><rect width="160" height="80" fill="${sp.sky[0]}"/><circle cx="134" cy="18" r="10" fill="#ffd23f"/>${hills}<rect y="80" width="160" height="30" fill="${sp.sea}"/><path d="M0 84q10-4 20 0t20 0 20 0 20 0 20 0 20 0 20 0 20 0" stroke="#fff" stroke-width="3" fill="none" opacity=".7"/></svg>`;
  };

  const sayK = t => say(t);   // Aussprache von „Kite“ steht zentral in common.js
  let wind = null, kiteSize = 0, kiteCol = KCOLORS[0], phase = 'setup', raf = 0, last = 0, tries = 0;
  const S = makeStageCanvas(stage); const { ctx } = S; S.cv.style.display = 'none';

  /* ---------- Start: Wind anschauen und Kite aussuchen ---------- */
  const kbg = document.createElement('div'); kbg.className = 'g-bg k-bg'; kbg.innerHTML = BACKDROP.strand; stage.insertBefore(kbg, stage.firstChild);
  const setup = document.createElement('div'); setup.className = 'k-setup'; stage.appendChild(setup);
  const kiteSVG = (c, s = 1) => `<svg viewBox="0 0 120 70"><path d="M8 50C14 16 40 4 60 4s46 12 52 46c-10-8-20-12-26-12-8 0-14 4-26 4s-18-4-26-4c-6 0-16 4-26 12z" fill="${c}" stroke="#4a3560" stroke-width="4" stroke-linejoin="round"/><path d="M34 10c4 10 6 20 6 30M60 4v38M86 10c-4 10-6 20-6 30" stroke="#fff" stroke-width="3" opacity=".7" fill="none"/></svg>`;
  function windScene(w) {
    const dur = [2.4, 1.4, .8, .45][w.k], bend = [3, 9, 16, 24][w.k], lines = [2, 4, 7, 11][w.k];
    return `<div class="k-wind" style="--wd:${dur}s;--bend:${bend}deg;--sky:${spot.sky[0]};--sky2:${spot.sky[1]};--sea:${spot.sea}">
      <div class="k-spotname">${spot.flag} ${spot.name}</div>
      <div class="k-sun"></div>
      ${Array.from({ length: lines }, (_, i) => `<i class="k-line" style="top:${10 + (i * 37) % 70}%;animation-delay:${-(i * .37) % dur}s"></i>`).join('')}
      ${spot.id === 'chame' ? `<div class="k-palm"><svg viewBox="0 0 120 200"><path d="M60 200c4-60 0-110-6-150" stroke="#a0663a" stroke-width="14" fill="none" stroke-linecap="round"/><g class="k-fronds"><path d="M54 50c-30-10-46 4-52 20 16-14 34-14 52-20zM54 50c20-24 44-24 60-10-22-4-40 0-60 10zM54 50c-6-26 8-44 26-48-14 14-20 30-26 48zM54 50c-26-24-48-18-54-4 18-8 36-6 54 4zM54 50c30 0 46 16 50 36-14-18-30-28-50-36z" fill="#6cc551" stroke="#3f9a2c" stroke-width="3" stroke-linejoin="round"/></g></svg></div>` : `<div class="k-deco">${spot.id === 'ventana' ? '🌵' : '⛱️'}</div>`}
      <div class="k-flagpole"><div class="k-flag"></div></div>
      <div class="k-knots">${w.kn} Knoten</div>
      <div class="k-sea"></div>
    </div>`;
  }
  function showSpots() {
    phase = 'spot'; stopLoop(); S.cv.style.display = 'none'; setup.style.display = ''; endBox.classList.remove('show'); jumpBtn.classList.remove('show');
    setup.innerHTML = `<div class="k-q">Wo möchtest du kiten?</div>
      <div class="k-spots">${SPOTS.map(sp => `<button class="k-spot" data-id="${sp.id}">${spotSVG(sp)}<b><span>${sp.flag}</span> ${sp.name}</b><small>${sp.land}</small></button>`).join('')}</div>`;
    $$('.k-spot', setup).forEach(b => b.addEventListener('click', () => {
      spot = SPOTS.find(x => x.id === b.dataset.id); store.set('kiteSpot', spot.id); b.classList.add('ok'); sfx.pop();
      sayK(spot.say); setTimeout(showSetup, 1400);
    }));
    sayK('Wo möchtest du heute kiten? In Panama, in Mexiko oder in Italien?');
  }
  function showSetup() {
    phase = 'setup'; stopLoop(); S.cv.style.display = 'none'; setup.style.display = ''; endBox.classList.remove('show'); jumpBtn.classList.remove('show');
    wind = pick(WINDS); tries = 0; kiteSize = 0;
    setup.innerHTML = `${windScene(wind)}
      <div class="k-q">Wie stark weht der Wind? Welcher Kite passt?</div>
      <div class="k-sizes">${SIZES.map(s => `<button class="k-size" data-s="${s}"><span style="--ks:${.5 + SIZES.indexOf(s) * .17}">${kiteSVG(kiteCol)}</span><b>${s} m</b></button>`).join('')}</div>`;
    $$('.k-size', setup).forEach(b => b.addEventListener('click', () => chooseSize(+b.dataset.s, b)));
    sayK('Schau mal, heute ist ' + wind.name + '! Viel Wind, kleiner Kite. Wenig Wind, großer Kite. Welchen nimmst du?');
  }
  function chooseSize(s, b) {
    if (s === wind.size) {
      kiteSize = s; sfx.win(); b.classList.add('ok');
      sayK(s + ' Meter, genau richtig! Jetzt such dir eine Farbe aus.');
      setTimeout(showColors, 900);
      return;
    }
    tries++; sfx.soft(); b.classList.remove('nope'); void b.offsetWidth; b.classList.add('nope');
    sayK(s > wind.size ? 'Huiii, der ist zu groß! Der zieht dich weg. Nimm einen kleineren Kite.' : 'Hmm, der ist zu klein. Bei so wenig Wind fliegt er nicht. Nimm einen größeren Kite.');
    if (tries >= 2) $$('.k-size', setup).forEach(x => x.classList.toggle('glow', +x.dataset.s === wind.size));
  }
  function showColors() {
    setup.innerHTML = `<div class="k-q">Welche Farbe hat dein Kite?</div>
      <div class="k-prev">${kiteSVG(kiteCol)}<b>${kiteSize} m</b></div>
      <div class="k-cols">${KCOLORS.map(c => `<button class="swatch${c === kiteCol ? ' sel' : ''}" style="--c:${c}" data-c="${c}" aria-label="Farbe"></button>`).join('')}</div>
      <button class="g-go" id="ki-go">${ICON.check}<b>Los!</b></button>`;
    $$('.k-cols .swatch', setup).forEach(b => b.addEventListener('click', () => { kiteCol = b.dataset.c; $$('.k-cols .swatch', setup).forEach(x => x.classList.toggle('sel', x === b)); $('.k-prev', setup).innerHTML = kiteSVG(kiteCol) + `<b>${kiteSize} m</b>`; sfx.pop(); }));
    $('#ki-go').addEventListener('click', () => { sfx.win(); startRide(); });
  }

  // Sprung-Knopf und Ende
  const jumpBtn = document.createElement('button'); jumpBtn.className = 'c-pedal k-jump'; jumpBtn.setAttribute('aria-label', 'Springen');
  jumpBtn.innerHTML = `<svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="44" fill="#4cc9f0" stroke="#1d8fc4" stroke-width="6"/><path d="M50 22 74 52H60v24H40V52H26z" fill="#fff" stroke="#1d5f8a" stroke-width="4" stroke-linejoin="round"/></svg><b>Hopp!</b>`;
  stage.appendChild(jumpBtn);
  jumpBtn.addEventListener('pointerdown', e => { e.preventDefault(); doJump(); });
  const endBox = document.createElement('div'); endBox.className = 'v-end'; stage.appendChild(endBox);
  endBox.innerHTML = `<button class="g-go" id="ki-again">${ICON.check}<b>Nochmal kiten</b></button>`;
  $('#ki-again').addEventListener('click', () => { sfx.pop(); showSpots(); });

  /* ---------- Fahren ---------- */
  let tgt = 1, jumpDur = 1.15, jumpPow = 1, loopT = 0, jumpHints = 0, hist = [], turn = 0, lastAng = null, loopStart = 0;
  let lane, ly, d, speed, items, parts, saved, hint, jumpT, bumpT, nextSpawn, followers, sayT, beach;
  const laneY = i => { const top = S.H * .55, bot = S.H * .92; return top + (bot - top) * (i + .5) / 3; };
  const kw = () => Math.min(S.W * .13, 140);   // Größe der Kiterin
  function startRide() {
    setup.style.display = 'none'; S.cv.style.display = 'block'; S.resize(); 
    phase = 'ride'; lane = 1; ly = 1; tgt = 1; loopT = 0; jumpHints = 0; d = 0; speed = wind.speed; items = []; parts = []; saved = 0; hint = 0; jumpT = 0; bumpT = 0; nextSpawn = 400; followers = []; sayT = 0; beach = null;
    sayK('Los geht es! Fahr mit dem Finger hoch und runter. Wisch schnell nach oben, dann springst du! Rette die Delfinbabys!');
    last = 0; startLoop();
  }
  let down = false;
  function laneAt(y) { let best = 0, bd = 1e9; for (let i = 0; i < 3; i++) { const dd = Math.abs(laneY(i) - y); if (dd < bd) { bd = dd; best = i; } } return best; }
  // stufenlose Spur aus der Fingerhöhe
  const laneF = y => { const top = S.H * .55, bot = S.H * .92; return clamp((y - top) / (bot - top) * 3 - .5, 0, 2); };
  S.cv.addEventListener('pointerdown', e => {
    if (phase !== 'ride') return; down = true; S.cv.setPointerCapture?.(e.pointerId);
    const p = S.pt(e), now = performance.now(); hist = [{ x: p.x, y: p.y, t: now, g: tgt }]; turn = 0; lastAng = null; loopStart = now;
    if (p.y > S.H * .5) tgt = laneF(p.y);
  });
  S.cv.addEventListener('pointermove', e => {
    if (!down || phase !== 'ride') return;
    const p = S.pt(e), now = performance.now(), prev = hist[hist.length - 1];
    hist.push({ x: p.x, y: p.y, t: now, g: tgt }); while (hist.length > 2 && now - hist[0].t > 160) hist.shift();
    // schnell nach oben gewischt? Dann springen (je schneller, desto höher)
    const h0 = hist[0], dy = p.y - h0.y, dtm = Math.max(1, now - h0.t), v = -dy / dtm;
    if (dy < -55 && v > .75 && jumpT <= 0) { tgt = h0.g; doJump(clamp(.5 + (v - .75) * .55, .5, 1.3)); hist = [{ x: p.x, y: p.y, t: now, g: tgt }]; return; }
    // Kreis malen = Kiteloop
    const mx = p.x - prev.x, my = p.y - prev.y;
    if (mx * mx + my * my > 36) {
      const a = Math.atan2(my, mx);
      if (lastAng !== null) { let da = a - lastAng; if (da > Math.PI) da -= 2 * Math.PI; if (da < -Math.PI) da += 2 * Math.PI; turn += da; }
      lastAng = a;
      if (now - loopStart > 1800) { turn = 0; loopStart = now; }
      if (Math.abs(turn) > 5.6 && jumpT <= 0) { turn = 0; doJump(1.35, true); return; }
    }
    if (p.y > S.H * .5) tgt = laneF(p.y);
  });
  ['pointerup', 'pointercancel'].forEach(ev => S.cv.addEventListener(ev, () => { down = false; }));
  function doJump(pow = 1, loop = false) {
    if (phase !== 'ride' || jumpT > 0) return;
    jumpPow = pow; jumpDur = loop ? 1.7 : .8 + pow * .4; jumpT = jumpDur; loopT = loop ? jumpDur : 0;
    tone(loop ? [523, 659, 784, 1047, 1319] : [392, 523, 659], { dur: .12, type: 'triangle', gap: .06 });
    if (loop) { sayK('Kiteloop! Wahnsinn!'); burst(S.W * .26, laneY(ly) - 60, 30, ['#ffd23f', '#ff8fc3', '#4cc9f0', '#fff']); }
    else if (pow > 1.1) sayK(pick(['Hui, ganz hoch!', 'Riesensprung!']));
  }

  // Hindernisse: hop = springt hoch (im Sprung kommst du drüber), jump = musst drüberspringen
  const OBS = {
    turtle: { hop: true, msg: 'Hoppla, eine Meeresschildkröte! Fahr außen herum.' },
    mobula: { hop: true, msg: 'Huch, ein springender Mobula-Rochen! Weich ihm aus.' },
    ray: { msg: 'Vorsicht, ein Stachelrochen! Weich ihm aus.' },
    pelican: { msg: 'Ein Pelikan taucht nach Fischen! Weich ihm aus.' },
    sealion: { msg: 'Ein Seelöwe! Der will spielen. Fahr außen herum.' },
    jelly: { msg: 'Vorsicht, eine Qualle! Weich ihr aus.' },
    swan: { msg: 'Ein Schwan! Fahr vorsichtig vorbei.' },
    boat: { msg: 'Ein Fischerboot! Weich ihm aus.' },
    wing: { msg: 'Hoppla, ein Wingfoiler! Weich ihm aus.' },
    shark: { jump: true, msg: 'Ein Hai! Wisch schnell nach oben!', over: ['Drüber gesprungen!', 'Super Sprung!', 'Hui, über den Hai!'] },
    net: { jump: true, msg: 'Ein Fischernetz! Wisch schnell nach oben!', over: ['Drüber gesprungen!', 'Super Sprung!', 'Hui, über das Netz!'] }
  };
  function spawn() {
    const W = S.W, k = Math.random() < .3 ? 'baby' : pick(spot.obs);
    const it = { k, x: d + W + 100, lane: rand(0, 2), t: Math.random() * 6, hit: false };
    if (k === 'wing') it.vx = -60;          // Wingfoiler fahren uns entgegen
    if (k === 'shark') it.vx = 40;
    if (k === 'boat' || k === 'swan') it.vx = -25;
    items.push(it);
  }
  function emoji(e, x, y, size, flip) {
    ctx.save(); ctx.translate(x, y); if (flip) ctx.scale(-1, 1);
    ctx.font = `${size}px ${EMOJI_FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(e, 0, 0); ctx.restore();
  }
  function burst(x, y, n, cols) { for (let i = 0; i < n; i++) { const a = Math.random() * 6.28, s = 60 + Math.random() * 180; parts.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 90, l: .6 + Math.random() * .4, c: pick(cols) }); } }
  function wave(y, amp, wl, off, col) { ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(0, S.H); for (let x = 0; x <= S.W + 20; x += 16) ctx.lineTo(x, y + Math.sin((x + off) / wl) * amp); ctx.lineTo(S.W, S.H); ctx.fill(); }
  function drawRay(x, y, s) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s * .55);
    ctx.fillStyle = '#5f5c86'; ctx.strokeStyle = '#3d3348'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(-40, 0); ctx.quadraticCurveTo(-10, -34, 20, -40); ctx.quadraticCurveTo(18, 0, 20, 40); ctx.quadraticCurveTo(-10, 34, -40, 0); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(20, 0); ctx.lineTo(70, 0); ctx.stroke();
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(-18, -10, 5, 0, 7); ctx.arc(-18, 10, 5, 0, 7); ctx.fill();
    ctx.fillStyle = '#3d3348'; ctx.beginPath(); ctx.arc(-19, -10, 2.5, 0, 7); ctx.arc(-19, 10, 2.5, 0, 7); ctx.fill();
    ctx.restore();
  }
  function drawWingfoiler(x, y, s, t) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    ctx.strokeStyle = '#3d3348'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(0, 18); ctx.lineTo(0, 44); ctx.moveTo(-14, 44); ctx.lineTo(14, 44); ctx.stroke();       // Foil unter Wasser
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.roundRect ? ctx.roundRect(-30, 12, 60, 10, 5) : ctx.rect(-30, 12, 60, 10); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#ffe0c7'; ctx.beginPath(); ctx.arc(0, -36, 9, 0, 7); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = '#2bb3a3'; ctx.lineWidth = 9; ctx.beginPath(); ctx.moveTo(0, -26); ctx.lineTo(0, 0); ctx.stroke();
    ctx.strokeStyle = '#3d3348'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-8, 12); ctx.moveTo(0, 0); ctx.lineTo(8, 12); ctx.stroke();
    ctx.fillStyle = '#ff9f1c'; ctx.beginPath(); ctx.moveTo(-6, -70); ctx.quadraticCurveTo(-60, -50, -46, -10); ctx.quadraticCurveTo(-20, -30, -6, -70); ctx.fill(); ctx.stroke();   // Wing
    ctx.beginPath(); ctx.moveTo(0, -20); ctx.lineTo(-30, -36); ctx.stroke();
    ctx.restore();
  }
  function drawPelican(x, y, dive) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(-dive * .6);
    ctx.fillStyle = '#b9a58c'; ctx.strokeStyle = '#4a3560'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.ellipse(0, 0, 26, 14, 0, 0, 7); ctx.fill(); ctx.stroke();            // Körper
    ctx.beginPath(); ctx.moveTo(-4, -4); ctx.quadraticCurveTo(-34, -30 + dive * 20, -6, -22 + dive * 30); ctx.lineTo(10, -6); ctx.fill(); ctx.stroke();   // Flügel
    ctx.fillStyle = '#fff6e0'; ctx.beginPath(); ctx.arc(24, -12, 10, 0, 7); ctx.fill(); ctx.stroke();   // Kopf
    ctx.fillStyle = '#ffb703'; ctx.beginPath(); ctx.moveTo(30, -14); ctx.lineTo(62, -6); ctx.quadraticCurveTo(44, 6, 30, -6); ctx.fill(); ctx.stroke();   // Schnabel mit Beutel
    ctx.fillStyle = '#4a3560'; ctx.beginPath(); ctx.arc(26, -15, 2.5, 0, 7); ctx.fill();
    ctx.restore();
  }
  function drawBoat(x, y, t) {
    ctx.save(); ctx.translate(x, y + Math.sin(t * 2) * 3);
    ctx.fillStyle = '#e63946'; ctx.strokeStyle = '#4a3560'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(-46, -10); ctx.lineTo(46, -10); ctx.lineTo(34, 10); ctx.lineTo(-34, 10); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#fff'; ctx.fillRect(-14, -34, 30, 24); ctx.strokeRect(-14, -34, 30, 24);
    ctx.fillStyle = '#4cc9f0'; ctx.fillRect(-8, -28, 8, 8); ctx.fillRect(4, -28, 8, 8);
    ctx.beginPath(); ctx.moveTo(-34, -10); ctx.lineTo(-34, -52); ctx.lineTo(-10, -34); ctx.stroke();
    ctx.restore();
  }
  function drawNet(x, y) {
    ctx.save(); ctx.translate(x, y);
    ctx.strokeStyle = '#6b5b4a'; ctx.lineWidth = 2;
    for (let i = -40; i <= 40; i += 10) { ctx.beginPath(); ctx.moveTo(i, -8); ctx.lineTo(i + 6, 10); ctx.stroke(); }
    ctx.beginPath(); ctx.moveTo(-44, -6); ctx.lineTo(44, -6); ctx.moveTo(-44, 4); ctx.lineTo(44, 4); ctx.stroke();
    for (const bx of [-44, -15, 15, 44]) { ctx.fillStyle = '#ff7b00'; ctx.strokeStyle = '#4a3560'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(bx, -10, 9, 0, 7); ctx.fill(); ctx.stroke(); }
    ctx.restore();
  }
  // Lotta auf dem Brett: lehnt sich zurück und hält die Stange vor sich
  const BAR = [30, -30];
  function drawKiter(x, y, s, wob) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(wob); ctx.scale(s, s); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.save(); ctx.translate(2, 27); ctx.rotate(-.1);
    ctx.fillStyle = '#ffd23f'; ctx.strokeStyle = '#4a3560'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(-46, -8); ctx.quadraticCurveTo(-40, 6, -28, 6); ctx.lineTo(28, 6); ctx.quadraticCurveTo(42, 6, 48, -8); ctx.quadraticCurveTo(38, -4, 28, -4); ctx.lineTo(-28, -4); ctx.quadraticCurveTo(-38, -4, -46, -8); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#ff5d8f'; ctx.fillRect(-6, -3, 12, 8); ctx.restore();
    const limb = (pts, w, c) => { for (const [lw, col] of [[w + 5, '#4a3560'], [w, c]]) { ctx.lineWidth = lw; ctx.strokeStyle = col; ctx.beginPath(); pts.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.stroke(); } };
    limb([[-10, 0], [-14, 12], [-20, 22]], 8, '#ffd0ae'); limb([[-6, 0], [12, 8], [18, 20]], 8, '#ffd0ae');   // Beine, leicht gebeugt
    limb([[-16, -24], [8, -26], BAR], 6, '#ffd0ae');
    ctx.fillStyle = '#ff5d8f'; ctx.strokeStyle = '#4a3560'; ctx.lineWidth = 3.5; ctx.beginPath(); ctx.moveTo(-26, -32); ctx.quadraticCurveTo(-16, -40, -6, -32); ctx.lineTo(3, 2); ctx.quadraticCurveTo(-8, 9, -19, 4); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.lineWidth = 5; ctx.strokeStyle = '#ffd23f'; ctx.beginPath(); ctx.moveTo(-19, -5); ctx.lineTo(0, -8); ctx.stroke();   // Gurt
    limb([[-12, -24], [12, -20], [BAR[0] + 3, BAR[1] + 8]], 6, '#ffd0ae');
    ctx.strokeStyle = '#3d3348'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(BAR[0] - 5, BAR[1] - 10); ctx.lineTo(BAR[0] + 7, BAR[1] + 14); ctx.stroke();
    const face = svgImg(driverSVG('lotta', 20, 20, 16), '0 0 40 40');
    if (face.complete && face.naturalWidth) ctx.drawImage(face, -46, -78, 52, 52);
    ctx.restore();
  }
  function barPos(x, y, s, wob) { const c = Math.cos(wob), n = Math.sin(wob); return [x + (BAR[0] * c - BAR[1] * n) * s, y + (BAR[0] * n + BAR[1] * c) * s]; }
  function drawKite(x, y, s, r = 0) {
    const img = svgImg(kiteSVG(kiteCol).replace(/^<svg viewBox="0 0 120 70">|<\/svg>$/g, ''), '0 0 120 70');
    if (!img.complete) return;
    ctx.save(); ctx.translate(x, y); ctx.rotate(r); ctx.drawImage(img, -60 * s, -35 * s, 120 * s, 70 * s); ctx.restore();
  }

  function drawLand(W, H) {
    const hz = H * .53, off = (d * .06) % (W * 1.2);
    ctx.fillStyle = spot.hill; ctx.strokeStyle = shade(spot.hill, -.3); ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(0, hz);
    for (let x = 0; x <= W + 20; x += 20) {
      const u = (x + off) / W * 6.283;
      const h = spot.id === 'ventana' ? Math.abs(Math.sin(u * 1.3)) * H * .16 + Math.abs(Math.sin(u * 3.1)) * H * .05 : spot.id === 'grado' ? H * .025 + Math.sin(u * 2) * H * .01 : H * .06 + Math.sin(u * 1.7) * H * .04;
      ctx.lineTo(x, hz - h);
    }
    ctx.lineTo(W, hz); ctx.closePath(); ctx.fill(); ctx.stroke();
    for (let i = 0; i < 4; i++) {
      const x = ((i * W * .3 - off * 1.5) % (W * 1.2) + W * 1.2) % (W * 1.2) - W * .1;
      if (spot.id === 'grado' && i === 1) {   // Glockenturm von Grado
        ctx.fillStyle = '#e8d2b0'; ctx.strokeStyle = '#9a7650'; ctx.fillRect(x - 9, hz - H * .15, 18, H * .13); ctx.strokeRect(x - 9, hz - H * .15, 18, H * .13);
        ctx.fillStyle = '#c0563b'; ctx.beginPath(); ctx.moveTo(x - 12, hz - H * .15); ctx.lineTo(x, hz - H * .2); ctx.lineTo(x + 12, hz - H * .15); ctx.fill();
      } else emoji(spot.deco[i % 2], x, hz - H * .045, Math.min(54, H * .07));
    }
  }
  function frame(t) {
    raf = requestAnimationFrame(frame); stage.dataset.phase = phase;
    const dt = Math.min(.05, (t - (last || t)) / 1000); last = t; hint += dt;
    const W = S.W, H = S.H, k = kw(), sc = k / 90, kx = W * .26;
    if (phase === 'ride' || phase === 'beach') d += speed * dt;
    if (phase === 'beach') speed = Math.max(0, speed - 70 * dt);
    jumpT = Math.max(0, jumpT - dt); bumpT = Math.max(0, bumpT - dt);
    if (phase === 'ride') lane = Math.round(tgt);
    ly += ((phase === 'ride' ? tgt : lane) - ly) * Math.min(1, dt * 7);
    // Himmel und Sonne
    const g = ctx.createLinearGradient(0, 0, 0, H * .5); g.addColorStop(0, spot.sky[0]); g.addColorStop(1, spot.sky[1]); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H * .55);
    ctx.fillStyle = '#ffd23f'; ctx.beginPath(); ctx.arc(W * .88, H * .12, Math.min(46, H * .065), 0, 7); ctx.fill();
    // Landschaft des Spots am Horizont
    drawLand(W, H);
    // Windlinien
    ctx.strokeStyle = 'rgba(255,255,255,.8)'; ctx.lineWidth = 3; ctx.lineCap = 'round';
    for (let i = 0; i < 3 + wind.k * 2; i++) { const x = W - ((hint * (200 + wind.k * 120) + i * 211) % (W + 200)), y = H * (.08 + (i * .137) % .4); ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 50 + wind.k * 14, y); ctx.stroke(); }
    // Strand am Ende
    if (beach) {
      const bx = beach.x - d;
      ctx.fillStyle = spot.sand; ctx.beginPath(); ctx.ellipse(bx + W * .5, H * .58, W * .6, H * .12, 0, Math.PI, 0); ctx.fill();
      emoji(spot.deco[0], bx + W * .25, H * .43, 90); emoji('⛱️', bx + W * .5, H * .48, 70); emoji(spot.deco[1], bx + W * .75, H * .41, 100);
    }
    { const bx = W - ((d * .25 + 300) % (W + 400)) + 200, hz = H * .535, up = Math.max(0, Math.sin(hint * .9));
      if (up > .05) { emoji(spot.bg, bx, hz - up * 26, 46, true); if (spot.bg === '🐋' && up > .6) { ctx.fillStyle = 'rgba(255,255,255,.85)'; for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.arc(bx - 8 + Math.sin(i * 1.7) * 10, hz - 50 - i * 9 - up * 20, 6 - i * .7, 0, 7); ctx.fill(); } } } }
    wave(H * .53, 5, 60, d * .3, spot.sea);
    // Mama-Delfin am Ende
    if (phase === 'beach') { const j = Math.abs(Math.sin(hint * 2.4)); emoji('🐬', W * .62, laneY(0) - 20 - j * 90, 90, true); }
    // Spawnen
    if (phase === 'ride' && d > nextSpawn) { nextSpawn = d + 300 + Math.random() * 220 - wind.k * 20; spawn(); }
    const y0 = laneY(ly), jumpH = jumpT > 0 ? Math.sin((1 - jumpT / jumpDur) * Math.PI) * H * .2 * jumpPow : 0;
    const ky = y0 - 10 * sc - jumpH;
    // Zusammenstöße
    if (phase === 'ride') {
      for (const it of items) {
        if (it.hit) continue;
        it.x += (it.vx || 0) * dt; it.t += dt;
        const x = it.x - d; if (Math.abs(x - kx) > k * .55 || Math.abs(ly - it.lane) > .45) {
          if (it.k === spot.jump && !it.passed && x < kx - k * .4 && Math.abs(ly - it.lane) < .45) { it.passed = true; }
          continue;
        }
        const air = jumpH > (OBS[it.k] && OBS[it.k].jump ? H * .1 : H * .06);
        if (it.k === 'baby') {
          it.hit = true; saved++; followers.push({ t: 0 }); sfx.win(); burst(x, laneY(it.lane), 18, ['#ffd23f', '#ff8fc3', '#fff']);
          if (saved < GOAL) sayK('Delfinbaby gerettet! ' + cap(ZAHLWORT[saved]) + '!');
          else { sayK('Fünf Delfinbabys gerettet! Wir bringen sie zu ihrer Mama!'); phase = 'beach'; beach = { x: d + W * .9 }; jumpBtn.classList.remove('show'); }
        } else if (OBS[it.k].jump && air) {
          if (it.hinted) jumpHints++;
          it.hit = true; it.over = true; sfx.magic(); burst(x, laneY(it.lane) - 40, 12, ['#fff', '#bfe9ff']); sayK(pick(OBS[it.k].over));
        } else if (OBS[it.k].hop && air) {
          it.hit = true; it.over = true; sfx.magic();
        } else if (!air && bumpT <= 0) {
          it.hit = true; bumpT = 1.4; sfx.splash(); burst(kx, y0, 20, ['#4cc9f0', '#bfe9ff', '#fff']);
          sayK(OBS[it.k].jump ? (spot.jump === 'net' ? 'Ein Fischernetz! Wisch schnell nach oben, dann springst du drüber!' : 'Ein Hai! Wisch schnell nach oben, dann springst du drüber!') : OBS[it.k].msg);
        }
      }
      items = items.filter(it => it.x - d > -150 && !(it.hit && !it.over));
    }
    if (phase === 'beach' && speed < 5 && !beach.done) {
      beach.done = true; sfx.win(); Confetti.burst(innerWidth / 2, innerHeight * .35);
      sayK('Die Delfinbabys sind bei ihrer Mama! Danke, Lotta! ' + lobText());
      setTimeout(() => { if (phase === 'beach') endBox.classList.add('show'); }, 2200);
    }
    // Dinge im Wasser und die Kiterin, Spur für Spur von hinten nach vorne
    for (let l = 0; l < 3; l++) {
      wave(laneY(l) + 24, 4, 50, d * (0.8 + l * .15) + l * 90, ['rgba(61,183,230,.7)', 'rgba(43,160,214,.75)', 'rgba(30,140,200,.8)'][l]);
      for (const it of items) {
        if (it.lane !== l || (it.hit && !it.over)) continue;
        const x = it.x - d, y = laneY(l);
        if (it.k === 'turtle') { const j = Math.max(0, Math.sin(it.t * 2.2)); emoji('🐢', x, y - 6 - j * 70, 52); }
        else if (it.k === 'ray') drawRay(x, y + 6 + Math.sin(it.t * 3) * 4, 1);
        else if (it.k === 'shark') {   // Hai schaut aus dem Wasser
          const j = Math.sin(it.t * 2) * 4; emoji('🦈', x, y - 14 + j, 86);
          ctx.fillStyle = 'rgba(61,183,230,.85)'; ctx.beginPath(); ctx.ellipse(x, y + 26, 58, 15, 0, 0, 7); ctx.fill();
          ctx.strokeStyle = 'rgba(255,255,255,.9)'; ctx.lineWidth = 4; ctx.beginPath(); ctx.ellipse(x, y + 16, 50, 9, 0, .2, 2.9); ctx.stroke();
        }
        else if (it.k === 'baby') { const j = Math.abs(Math.sin(it.t * 3)); emoji('🐬', x, y - 8 - j * 24, 40, true); ctx.fillStyle = '#ff5d8f'; emoji('❓', x, y - 52 - j * 24, 24); }
        else if (it.k === 'wing') drawWingfoiler(x, y - 14, .9, it.t);
        else if (it.k === 'mobula') { const j = Math.max(0, Math.sin(it.t * 2.6)); ctx.save(); ctx.translate(x, y - j * 90); ctx.rotate(Math.cos(it.t * 2.6) * .5); drawRay(0, 0, .8); ctx.restore(); if (j > .2) { ctx.fillStyle = 'rgba(255,255,255,.8)'; ctx.beginPath(); ctx.arc(x - 20, y + 4, 6, 0, 7); ctx.arc(x + 20, y + 4, 5, 0, 7); ctx.fill(); } }
        else if (it.k === 'pelican') { const j = Math.abs(Math.sin(it.t * 1.6)); drawPelican(x, y - 20 - j * 60, j); }
        else if (it.k === 'sealion') { const j = Math.abs(Math.sin(it.t * 2)); emoji('🦭', x, y - 10 - j * 14, 54, true); }
        else if (it.k === 'jelly') { const j = Math.sin(it.t * 2.4); emoji('🪼', x, y - 6 + j * 8, 46); }
        else if (it.k === 'swan') emoji('🦢', x, y - 16 + Math.sin(it.t * 2) * 3, 52);
        else if (it.k === 'boat') drawBoat(x, y, it.t);
        else if (it.k === 'net') drawNet(x, y);
      }
      if (Math.round(ly) === l) {
        // gerettete Babys schwimmen hinterher
        followers.forEach((f, i) => { f.t += dt; const j = Math.abs(Math.sin(hint * 3 + i)); emoji('🐬', kx - k * .7 - i * 38, y0 - 4 - j * 20, 30, true); });
        // Kite und Leinen
        const la = loopT > 0 && jumpT > 0 ? (1 - jumpT / jumpDur) * Math.PI * 2 : 0, kiteX = kx + k * .95 * Math.cos(la) + Math.sin(hint * 1.3) * 18 + (la ? -k * .55 + k * .55 : 0), kiteY = Math.max(H * .1, ky - H * .3 + Math.cos(hint * 1.1) * 12 + Math.sin(la) * H * .12), ks = sc * (.7 + SIZES.indexOf(kiteSize) * .12);
        const wob = bumpT > 0 ? Math.sin(bumpT * 20) * .15 : loopT > 0 && jumpT > 0 ? -(1 - jumpT / jumpDur) * Math.PI * 2 : (jumpT > 0 ? -.15 : Math.sin(hint * 2.2) * .03);
        const kr = .22 + Math.sin(hint * 1.3) * .06 + la, [bx, by] = barPos(kx, ky, sc, wob);
        ctx.strokeStyle = 'rgba(74,53,96,.75)'; ctx.lineWidth = 2; ctx.beginPath();
        for (const [tx, ty] of [[-50, 14], [50, 14], [0, 2]]) { ctx.moveTo(bx, by); ctx.lineTo(kiteX + (tx * Math.cos(kr) - ty * Math.sin(kr)) * ks, kiteY + (tx * Math.sin(kr) + ty * Math.cos(kr)) * ks); }
        ctx.stroke();
        drawKite(kiteX, kiteY, ks, kr);
        if (jumpT <= 0 && speed > 20) { ctx.fillStyle = 'rgba(255,255,255,.9)'; for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.arc(kx - 40 * sc - i * 14, y0 + 26 * sc + Math.sin(hint * 9 + i) * 3, 7 - i, 0, 7); ctx.fill(); } }
        drawKiter(kx, ky, sc, wob);
        if (phase === 'ride' && hint < 7 && !down) { const f = (hint * .6) % 1; emoji('👆', kx + k * 1.4, laneY(0) + (laneY(2) - laneY(0)) * (f < .5 ? f * 2 : 2 - f * 2), 48); }
        const jt = phase === 'ride' && jumpT <= 0 && jumpHints < 4 && items.find(it => it.k === spot.jump && !it.hit && Math.abs(it.lane - ly) < .5 && it.x - d - kx > 60 && it.x - d - kx < 360);
        if (jt) { const f = (hint * 1.6) % 1; ctx.globalAlpha = 1 - f * .6; emoji('👆', kx + k * 1.1, y0 + 30 - f * 120, 52); emoji('⬆️', kx + k * 1.1, y0 - 120, 40); ctx.globalAlpha = 1; jt.hinted = true; }
      }
    }
    // Zähler: gerettete Delfinbabys
    const s = 48, x0 = W / 2 - GOAL * s / 2;
    ctx.fillStyle = 'rgba(255,255,255,.85)'; ctx.beginPath(); ctx.roundRect ? ctx.roundRect(x0 - 12, 10, GOAL * s + 24, s + 12, 22) : ctx.rect(x0 - 12, 10, GOAL * s + 24, s + 12); ctx.fill();
    for (let i = 0; i < GOAL; i++) { if (i < saved) emoji('🐬', x0 + i * s + s / 2, 16 + s / 2, 36, true); else { ctx.fillStyle = '#cfeaf7'; ctx.beginPath(); ctx.arc(x0 + i * s + s / 2, 16 + s / 2, 12, 0, 7); ctx.fill(); } }
    // Wind und Kite oben links
    ctx.font = '700 22px Fredoka, ui-rounded, system-ui, sans-serif'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
    const ht = '💨 ' + wind.kn + '   🪁 ' + kiteSize + ' m', hw = ctx.measureText(ht).width;
    ctx.fillStyle = 'rgba(255,255,255,.85)'; ctx.beginPath(); ctx.roundRect ? ctx.roundRect(12, 10, hw + 36, 48, 24) : ctx.rect(12, 10, hw + 36, 48); ctx.fill();
    ctx.fillStyle = '#4a3560'; ctx.fillText(ht, 30, 35);
    // Funkeln
    parts = parts.filter(p => (p.l -= dt) > 0);
    for (const p of parts) { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 300 * dt; ctx.globalAlpha = Math.min(1, p.l * 2); ctx.fillStyle = p.c; ctx.beginPath(); ctx.arc(p.x, p.y, 5, 0, 7); ctx.fill(); }
    ctx.globalAlpha = 1;
  }
  stage._k = () => ({ items, d, lane, W: S.W, H: S.H, phase, jumpT });   // für automatische Tests
  function startLoop() { if (!raf) { last = 0; raf = requestAnimationFrame(frame); } }
  function stopLoop() { cancelAnimationFrame(raf); raf = 0; }

  $('#ki-new').addEventListener('click', () => { sfx.pop(); showSpots(); });
  registerScreen('kite', {
    enter() { if (phase === 'ride' || phase === 'beach') { S.cv.style.display = 'block'; startLoop(); } else showSpots(); },
    leave() { stopLoop(); }
  });
})();
