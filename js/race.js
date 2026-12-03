'use strict';
/* ================= Mäuserennen: würfeln, zählen, zum Käse laufen ================= */
(() => {
  const N = 24, COLS = 8, STAR = [5, 11, 17];
  const board = $('#r-board'), dieBtn = $('#r-die'), who = $('#r-who');
  const FIELD = ['#ffd1e3', '#fff2c2', '#d6f5ea', '#e3d1ff', '#cdeeff', '#ffe0cc'];
  const PLAYERS = [{ name: 'Lotta', col: '#ff8fc3', dk: '#e0559a' }, { name: 'Mimi', col: '#c9b8d8', dk: '#8f7aa3' }];
  const mouseSVG = p => `<svg viewBox="0 0 100 100"><path d="M18 66q-16 2-12 20" fill="none" stroke="${p.dk}" stroke-width="4" stroke-linecap="round"/><ellipse cx="46" cy="64" rx="30" ry="21" fill="${p.col}" stroke="#4a3560" stroke-width="3.5"/><circle cx="58" cy="40" r="13" fill="#fff" stroke="#4a3560" stroke-width="3"/><circle cx="58" cy="40" r="7" fill="${p.col}"/><circle cx="71" cy="57" r="4" fill="#4a3560"/><circle cx="72.5" cy="55.5" r="1.4" fill="#fff"/><circle cx="79" cy="65" r="5" fill="#ff5d8f"/><path d="M77 69l12 2M77 72l11 5" stroke="#4a3560" stroke-width="1.8" stroke-linecap="round"/><circle cx="34" cy="74" r="3.5" fill="#ff8fab"/>${p.name === 'Lotta' ? '<path d="M44 34l-8-8-4 10z M44 34l-8 8-4-10z" fill="#ff5d8f" stroke="#4a3560" stroke-width="2" transform="translate(4 -6)"/>' : ''}</svg>`;
  const CHEESE = `<svg viewBox="0 0 100 100"><path d="M8 70 60 22l32 24v32H8z" fill="#ffd23f" stroke="#c98a00" stroke-width="4" stroke-linejoin="round"/><path d="M8 70h84" stroke="#c98a00" stroke-width="4"/><circle cx="30" cy="80" r="6" fill="#f2b700"/><circle cx="62" cy="58" r="8" fill="#f2b700"/><circle cx="78" cy="82" r="5" fill="#f2b700"/><circle cx="50" cy="84" r="4" fill="#f2b700"/></svg>`;
  const HOUSE = `<svg viewBox="0 0 100 100"><path d="M18 50v40h64V50L50 22z" fill="#ffe0cc" stroke="#4a3560" stroke-width="4" stroke-linejoin="round"/><path d="M50 12 8 50l6 6 36-32 36 32 6-6z" fill="#ff8fc3" stroke="#4a3560" stroke-width="4" stroke-linejoin="round"/><path d="M38 90V70a12 12 0 0 1 24 0v20z" fill="#4a3560"/></svg>`;
  const STAR_SVG = `<svg viewBox="0 0 100 100"><path d="M50 8l12 26 28 3-21 19 6 28-25-14-25 14 6-28-21-19 28-3z" fill="#ffd23f" stroke="#e8a200" stroke-width="4" stroke-linejoin="round"/></svg>`;
  const DOTS = { 1: [[50, 50]], 2: [[28, 28], [72, 72]], 3: [[26, 26], [50, 50], [74, 74]], 4: [[28, 28], [72, 28], [28, 72], [72, 72]], 5: [[26, 26], [74, 26], [50, 50], [26, 74], [74, 74]], 6: [[28, 24], [72, 24], [28, 50], [72, 50], [28, 76], [72, 76]] };
  const dieSVG = n => `<svg viewBox="0 0 100 100"><rect x="5" y="5" width="90" height="90" rx="22" fill="#fff" stroke="#4a3560" stroke-width="5"/>${DOTS[n].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="9" fill="${n % 2 ? '#ff5d8f' : '#9b5de5'}"/>`).join('')}</svg>`;

  let pos = [0, 0], turn = 0, busy = false, token = 0, done = [false, false];
  const fields = [], mice = [];

  function build() {
    board.innerHTML = '<svg class="r-path"><polyline/></svg>';
    fields.length = 0; mice.length = 0;
    for (let i = 0; i < N; i++) {
      const f = document.createElement('div'); f.className = 'field';
      f.style.setProperty('--fc', FIELD[i % FIELD.length]);
      if (i === 0) f.innerHTML = HOUSE, f.classList.add('start');
      else if (i === N - 1) f.innerHTML = CHEESE, f.classList.add('goal');
      else if (STAR.includes(i)) f.innerHTML = STAR_SVG, f.classList.add('star');
      board.appendChild(f); fields.push(f);
    }
    PLAYERS.forEach((p, k) => { const m = document.createElement('div'); m.className = 'mouse m' + k; m.innerHTML = mouseSVG(p); board.appendChild(m); mice.push(m); });
    who.innerHTML = PLAYERS.map((p, k) => `<div class="who w${k}"><span>${mouseSVG(p)}</span><b>${p.name}</b></div>`).join('');
    layout();
  }
  function cellXY(i) { const r = Math.floor(i / COLS), c = r % 2 === 0 ? i % COLS : COLS - 1 - (i % COLS); return [c, r]; }
  let cs = 80, ox = 0, oy = 0;
  function layout() {
    const r = board.getBoundingClientRect(); if (r.width < 10) return;
    const rows = Math.ceil(N / COLS);
    cs = Math.min(r.width / COLS, r.height / rows);
    ox = (r.width - cs * COLS) / 2; oy = (r.height - cs * rows) / 2;
    const pts = [];
    fields.forEach((f, i) => {
      const [c, rr] = cellXY(i);
      const x = ox + c * cs, y = oy + rr * cs;
      f.style.left = x + cs * .08 + 'px'; f.style.top = y + cs * .08 + 'px'; f.style.width = f.style.height = cs * .84 + 'px';
      pts.push(`${x + cs / 2},${y + cs / 2}`);
    });
    const pl = $('.r-path polyline', board); pl.setAttribute('points', pts.join(' '));
    $('.r-path', board).setAttribute('width', r.width); $('.r-path', board).setAttribute('height', r.height);
    placeMice(true);
  }
  function placeMice(instant) {
    mice.forEach((m, k) => {
      const [c, rr] = cellXY(pos[k]);
      const same = pos[0] === pos[1];
      const sz = cs * (same ? .62 : .8);
      const x = ox + c * cs + (cs - sz) / 2 + (same ? (k ? cs * .2 : -cs * .2) : 0), y = oy + rr * cs + (cs - sz) / 2 - cs * .05;
      if (instant) m.style.transition = 'none'; else m.style.transition = '';
      m.style.width = m.style.height = sz + 'px';
      m.style.transform = `translate(${x}px,${y}px)` + (cellXY(pos[k])[1] % 2 ? ' scaleX(-1)' : '');
    });
  }
  new ResizeObserver(layout).observe(board);
  function showTurn() {
    $$('.who', who).forEach((w, k) => w.classList.toggle('on', k === turn));
    dieBtn.classList.toggle('mine', turn === 0 && !busy);
  }
  const wait = ms => new Promise(r => setTimeout(r, ms));
  async function roll(p) {
    const my = token; busy = true; showTurn();
    dieBtn.classList.add('rolling');
    for (let i = 0; i < 9; i++) { dieBtn.innerHTML = dieSVG(rand(1, 6)); sfx.click(); await wait(70 + i * 12); }
    const n = rand(1, 6);
    dieBtn.innerHTML = dieSVG(n); dieBtn.classList.remove('rolling');
    if (my !== token) return;
    say(cap(ZAHLWORT[n]) + '!'); await wait(1100);
    for (let i = 1; i <= n && pos[p] < N - 1; i++) {
      if (my !== token) return;
      pos[p]++; placeMice(); sfx.pop(); say(cap(ZAHLWORT[i]));
      mice[p].classList.remove('hop'); void mice[p].offsetWidth; mice[p].classList.add('hop');
      await wait(720);
    }
    if (my !== token) return;
    if (pos[p] === N - 1) { arrive(p); return; }
    if (STAR.includes(pos[p])) {
      sfx.magic(); say('Ein Stern! Nochmal würfeln!'); await wait(1800);
      if (my !== token) return;
    } else if (!done[1 - p]) turn = 1 - p;
    next();
  }
  function next() {
    busy = false; showTurn();
    if (turn === 1) { setTimeout(() => { if (currentScreen === 'maus' && turn === 1 && !busy) roll(1); }, 900); }
    else { say('Lotta, du bist dran! Tipp auf den Würfel.'); }
  }
  function arrive(p) {
    done[p] = true;
    Confetti.burst(innerWidth / 2, innerHeight * .4); sfx.win();
    if (p === 0) {
      say(done[1] ? 'Geschafft! Lotta ist auch beim Käse! ' + lobText() : 'Juhu! Lotta ist zuerst beim Käse! ' + lobText());
      busy = true; showTurn();
      setTimeout(() => say('Tipp auf das neue Blatt für ein neues Rennen.', { queue: true }), 2500);
    } else {
      say('Mimi ist beim Käse! Lotta, lauf weiter!');
      turn = 0; setTimeout(next, 2600);
    }
  }
  dieBtn.addEventListener('click', () => {
    if (busy) return;
    if (turn !== 0) { say('Mimi ist dran.'); return; }
    if (done[0]) return;
    roll(0);
  });
  function newGame() { token++; pos = [0, 0]; turn = 0; busy = false; done = [false, false]; dieBtn.innerHTML = dieSVG(rand(1, 6)); build(); showTurn(); }
  $('#r-new').addEventListener('click', () => {
    if (pos[0] === 0 && pos[1] === 0) { sfx.soft(); return; }
    if (done[0]) { newGame(); sfx.magic(); say('Neues Rennen!'); return; }
    askNew('Neues Rennen starten?', () => { newGame(); say('Neues Rennen! Tipp auf den Würfel.'); });
  });
  newGame();
  registerScreen('maus', {
    enter() { layout(); if (turn === 1 && !busy) { next(); return; } setTimeout(() => { if (!busy && turn === 0 && !done[0]) say('Mäuserennen! Würfle und hilf Lotta zum Käse!'); }, 400); },
    leave() { if (busy) { token++; busy = false; } }
  });
})();
