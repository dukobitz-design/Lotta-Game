'use strict';
/* ================= Mäuserennen: würfeln, zählen, zum Käse laufen ================= */
(() => {
  const N = 24, STAR = [5, 11, 17];
  const board = $('#r-board'), dieBtn = $('#r-die'), who = $('#r-who');
  const FIELD = ['#ffd1e3', '#fff2c2', '#d6f5ea', '#e3d1ff', '#cdeeff', '#ffe0cc'];
  const PARTNERS = {
    Mama: { name: 'Mama', col: '#c9a7f5', dk: '#8a5fcf' },
    Papa: { name: 'Papa', col: '#8ec9f5', dk: '#3d8bd0' }
  };
  const PLAYERS = [{ name: 'Lotta', col: '#ff8fc3', dk: '#e0559a' }, PARTNERS[store.get('mausPartner', 'Mama')] || PARTNERS.Mama];
  const mouseSVG = p => `<svg viewBox="0 0 104 104"><image href="img/${{ Lotta: 'maus1', Mama: 'maus2', Papa: 'maus3' }[p.name]}.webp" width="104" height="104"/></svg>`;
  const CHEESE = `<svg viewBox="0 0 100 100">${fig('cheese', 0, 0, 100, 100)}</svg>`;
  const HOUSE = `<svg viewBox="0 0 100 100">${fig('house', 0, 0, 100, 100)}</svg>`;
  const STAR_SVG = `<svg viewBox="0 0 100 100">${fig('star', 0, 0, 100, 100)}</svg>`;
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
      else f.innerHTML = `<svg class="deko" viewBox="0 0 100 100">${fig(['blossom', 'strawberry', 'ladybug', 'shell', 'carrot', 'flower', 'apple', 'candy'][i % 8], 0, 0, 100, 100)}</svg>`;
      board.appendChild(f); fields.push(f);
    }
    PLAYERS.forEach((p, k) => { const m = document.createElement('div'); m.className = 'mouse m' + k; m.innerHTML = mouseSVG(p); board.appendChild(m); mice.push(m); });
    who.innerHTML = PLAYERS.map((p, k) => `<div class="who w${k}"><span>${mouseSVG(p)}</span><b>${p.name}</b></div>`).join('');
    layout();
  }
  function cellXY(i) { const r = Math.floor(i / COLS), c = r % 2 === 0 ? i % COLS : COLS - 1 - (i % COLS); return [c, r]; }
  let COLS = 8, cs = 80, ox = 0, oy = 0;
  function layout() {
    const r = board.getBoundingClientRect(); if (r.width < 10) return;
    // Quer 8 Felder pro Reihe, hoch 4 oder 6: immer so, dass die Felder möglichst groß sind
    const size = c => Math.min(r.width / c, r.height / Math.ceil(N / c));
    COLS = [8, 6, 4].reduce((a, b) => size(b) > size(a) + 1 ? b : a);
    const rows = Math.ceil(N / COLS); cs = Math.min(size(COLS), 170);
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
      const goal = pos[k] === N - 1, x = ox + c * cs + (cs - sz) / 2 + (goal ? (k ? .36 : -.36) * cs : same ? (k ? cs * .27 : -cs * .27) : 0), y = oy + rr * cs + (cs - sz) / 2 - cs * .05 + (goal ? cs * .2 : same ? (k ? -cs * .1 : cs * .12) : 0);
      if (instant) m.style.transition = 'none'; else m.style.transition = '';
      m.style.width = m.style.height = sz + 'px';
      m.style.transform = `translate(${x}px,${y}px)` + (cellXY(pos[k])[1] % 2 ? ' scaleX(-1)' : '');
    });
  }
  new ResizeObserver(layout).observe(board);
  function showTurn() {
    $$('.who', who).forEach((w, k) => w.classList.toggle('on', k === turn));
    dieBtn.classList.toggle('mine', !busy && !done[turn]);
    dieBtn.style.setProperty('--dc', PLAYERS[turn].dk);
  }
  const wait = ms => new Promise(r => later(r, ms));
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
    say(PLAYERS[turn].name + ', du bist dran! Tipp auf den Würfel.');
  }
  function arrive(p) {
    done[p] = true;
    Confetti.burst(innerWidth / 2, innerHeight * .4); sfx.win();
    const other = 1 - p, nm = PLAYERS[p].name, on = PLAYERS[other].name;
    if (done[other]) {
      say('Geschafft! Jetzt sind alle beim Käse! ' + lobText());
      busy = true; showTurn();
      $('#s-maus').classList.add('over');
      later(() => say('Tipp auf Nochmal für ein neues Rennen.', { queue: true }), 2500);
    } else {
      say((p === 0 ? 'Juhu! Lotta ist zuerst beim Käse! ' + lobText() : nm + ' ist beim Käse!') + ' ' + on + ', lauf weiter!');
      turn = other; busy = true; showTurn(); { const my = token; later(() => { if (my === token) next(); }, 3200); }
    }
  }
  dieBtn.addEventListener('click', () => {
    if (busy || done[turn]) return;
    roll(turn);
  });
  // Wer spielt mit? Mama oder Papa lenkt die zweite Maus.
  const pickBox = document.createElement('div'); pickBox.className = 'r-pick';
  pickBox.innerHTML = '<div class="g-bg">' + BACKDROP.wiese + '</div><div class="r-pick-in"><div class="r-pick-q">Wer spielt mit?</div><div class="r-pick-row">' +
    Object.values(PARTNERS).map(p => `<button class="r-pick-b" data-p="${p.name}" style="--pc:${p.col};--pd:${p.dk}"><span>${mouseSVG(p)}</span><b>${p.name}</b></button>`).join('') + '</div></div>';
  $('#s-maus').appendChild(pickBox);
  $$('.r-pick-b', pickBox).forEach(b => b.addEventListener('click', () => {
    PLAYERS[1] = PARTNERS[b.dataset.p]; store.set('mausPartner', b.dataset.p);
    pickBox.classList.remove('show'); sfx.magic(); newGame();
    say('Lotta und ' + b.dataset.p + '! Lotta fängt an. Tipp auf den Würfel.');
  }));
  function askPartner() { token++; busy = false; pickBox.classList.add('show'); later(() => say('Wer spielt mit? Mama oder Papa?'), 300); }
  function newGame() { token++; $('#s-maus').classList.remove('over'); pos = [0, 0]; turn = 0; busy = false; done = [false, false]; dieBtn.innerHTML = dieSVG(rand(1, 6)); build(); showTurn(); }
  $('#r-new').addEventListener('click', () => {
    if ((pos[0] === 0 && pos[1] === 0) || (done[0] && done[1])) { askPartner(); return; }
    askNew('Neues Rennen starten?', () => askPartner());
  });
  $('#r-again').addEventListener('click', once(() => { sfx.pop(); askPartner(); }));
  // Felder antippen: sie hüpfen und klingen, von unten nach oben wie eine Tonleiter
  const SCALE = [262, 294, 330, 392, 440, 523, 587, 659, 784, 880, 1047, 1175];
  board.addEventListener('pointerdown', e => {
    const f = e.target.closest('.field'); if (!f) return; const i = fields.indexOf(f);
    tone([SCALE[Math.floor(i / 2)]], { dur: .14, vol: .13 }); f.classList.remove('boing'); void f.offsetWidth; f.classList.add('boing');
  });
  newGame();
  registerScreen('maus', {
    enter() {
      layout();
      if (pos[0] === 0 && pos[1] === 0) { askPartner(); return; }
      later(() => { if (!busy && !done[turn]) say(PLAYERS[turn].name + ', du bist dran! Tipp auf den Würfel.'); }, 400);
    },
    leave() { if (busy) { token++; busy = false; } }
  });
})();
