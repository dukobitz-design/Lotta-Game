'use strict';
/* ================= Weihnachten: Baum schmücken ================= */
(() => {
  const host = $('#x-scene'), tray = $('#x-tray');
  const svg = svgEl('svg', { viewBox: '0 0 1000 700', preserveAspectRatio: 'xMidYMid meet', class: 'x-svg' });
  const KK = '#4a3560';
  const DECO = {
    rot: { n: 'Kugel', pl: 'Kugeln', svg: `<image href="img/kugel-rot.webp" x="-31" y="-37" width="62" height="74"/>` }, blau: { n: 'Kugel', pl: 'Kugeln', svg: `<image href="img/kugel-blau.webp" x="-31" y="-37" width="62" height="74"/>` },
    gold: { n: 'Kugel', pl: 'Kugeln', svg: `<image href="img/kugel-gold.webp" x="-31" y="-37" width="62" height="74"/>` }, rosa: { n: 'Kugel', pl: 'Kugeln', svg: `<image href="img/kugel-rosa.webp" x="-31" y="-37" width="62" height="74"/>` },
    lila: { n: 'Kugel', pl: 'Kugeln', svg: `<image href="img/kugel-lila.webp" x="-31" y="-37" width="62" height="74"/>` },
    stern: { n: 'Stern', pl: 'Sterne', svg: `<image href="img/star.webp" x="-29" y="-29" width="58" height="58"/>` },
    stange: { n: 'Zuckerstange', pl: 'Zuckerstangen', svg: `<image href="img/candycane.webp" x="-31" y="-41" width="62" height="82"/>` },
    glocke: { n: 'Glocke', pl: 'Glocken', svg: `<image href="img/bell.webp" x="-33" y="-38" width="66" height="76"/>` },
    herz: { n: 'Herz', pl: 'Herzen', svg: `<image href="img/heart.webp" x="-29" y="-29" width="58" height="58"/>` },
    flocke: { n: 'Schneeflocke', pl: 'Schneeflocken', svg: `<image href="img/snowflake.webp" x="-31" y="-33" width="62" height="66"/>` },
    lebkuchen: { n: 'Lebkuchenmann', pl: 'Lebkuchenmänner', svg: `<image href="img/gingerbread.webp" x="-36" y="-41" width="72" height="82"/>` },
    geschenk: { n: 'Geschenk', pl: 'Geschenke', big: true, svg: `<image href="img/gift.webp" x="-46" y="-46" width="92" height="92"/>` },
    geschenk2: { n: 'Geschenk', pl: 'Geschenke', big: true, svg: `<image href="img/giftblue.webp" x="-46" y="-49" width="92" height="98"/>` },
    spitze: { n: 'Spitze', pl: 'Spitzen', top: true, svg: `<image href="img/star.webp" x="-56" y="-56" width="112" height="112"/>` }
  };
  const TRAY = ['rot', 'blau', 'gold', 'rosa', 'lila', 'stern', 'stange', 'glocke', 'herz', 'flocke', 'lebkuchen', 'geschenk', 'geschenk2', 'spitze'];
  // Szene: Himmel, Schnee, Baum
  const tiers = [[500, 40, 735, 545, 265, 545]];
  svg.innerHTML = `
    <defs><linearGradient id="xup" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#261f63"/><stop offset=".5" stop-color="#2a2468"/><stop offset="1" stop-color="#362c66"/></linearGradient><linearGradient id="xsky" gradientUnits="userSpaceOnUse" x1="0" y1="-250" x2="0" y2="620"><stop offset="0" stop-color="#2b2d6e"/><stop offset="1" stop-color="#6c5bb5"/></linearGradient>
    <linearGradient id="xtree" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#3fbf6a"/><stop offset="1" stop-color="#1f8a4c"/></linearGradient></defs>
    <rect x="-520" y="-1700" width="2040" height="1152" fill="url(#xup)"/>${Array.from({ length: 46 }, (_, i) => `<circle cx="${(i * 211) % 2000 - 500}" cy="${-560 - (i * 137) % 900}" r="${2 + i % 3}" fill="#fff" opacity="${.4 + (i % 4) * .15}"/>`).join('')}<image href="img/nacht.webp" x="-520" y="-551" width="2040" height="1530"/><image href="img/nacht.webp" x="-520" y="-551" width="2040" height="1530" transform="translate(0 1956) scale(1 -1)"/><image class="x-tree" href="img/xtree.webp" x="250" y="26" width="500" height="636"/>
    <g id="x-lights">${(() => { let s = ''; const cols = ['#ff4d6d', '#ffd23f', '#4cc9f0', '#ff8fc3', '#8ac926']; let k = 0;
      [[412, 214, 588, 196], [350, 344, 648, 322], [292, 482, 706, 458]].forEach(([x1, y1, x2, y2]) => { for (let i = 0; i <= 9; i++) { const t = i / 9; const x = x1 + (x2 - x1) * t, y = y1 + (y2 - y1) * t + Math.sin(t * Math.PI) * 30; s += `<circle class="bulb" style="animation-delay:${(k % 5) * .2}s" cx="${x}" cy="${y}" r="9" fill="${cols[k++ % 5]}"/>`; } });
      return s; })()}</g>
    <g id="x-items"></g>
    <g class="x-snow">${Array.from({ length: 60 }, (_, i) => `<circle cx="${(i * 97) % 1700 - 350}" cy="-10" r="${3 + (i % 4)}" fill="#fff" style="animation-delay:${-(i * .37) % 8}s;animation-duration:${6 + (i % 5)}s"/>`).join('')}</g>`;
  host.appendChild(svg); fitScene(svg);
  const items = svg.querySelector('#x-items');
  let lights = false;
  let saved = store.get('xmas', []);

  function inTree(x, y) {
    for (const t of tiers) {
      if (y < t[1] || y > t[3]) continue;
      const f = (y - t[1]) / (t[3] - t[1]), hw = (t[2] - t[0]) * f;
      if (Math.abs(x - t[0]) < hw) return true;
    }
    return false;
  }
  function randomSpot(kind) {
    if (DECO[kind].top) return [500, 52];
    if (DECO[kind].big) return [rand(150, 850), rand(615, 650)];
    for (let i = 0; i < 200; i++) {
      const x = rand(280, 720), y = rand(140, 520);
      if (inTree(x, y) && ![...items.children].some(g => Math.hypot(+g.dataset.x - x, +g.dataset.y - y) < 50)) return [x, y];
    }
    return [rand(380, 620), rand(250, 500)];
  }
  function add(kind, x, y, quiet) {
    const g = svgEl('g', { class: 'deco' }, DECO[kind].svg); g.dataset.k = kind;
    if (DECO[kind].top) [...items.children].filter(o => o.dataset.k === 'spitze').forEach(o => o.remove());
    items.appendChild(g); setPos(g, x, y);
    g.addEventListener('pointerdown', e => {
      e.preventDefault();
      startSvgDrag(svg, g, e, { bounds: [20, 20, 980, 680], onDrop: () => { sfx.snap(); save(); }, onTap: () => { g.classList.remove('wob'); void g.getBBox(); g.classList.add('wob'); sfx.tap(); say(DECO[kind].n); } });
    });
    if (!quiet) { g.classList.add('pop'); }
    return g;
  }
  function save() { store.set('xmas', [...items.children].map(g => [g.dataset.k, Math.round(+g.dataset.x), Math.round(+g.dataset.y)])); }
  function countSay(kind) {
    const d = DECO[kind];
    const n = [...items.children].filter(g => DECO[g.dataset.k].n === d.n).length;
    if (d.top) { say('Die Spitze! Wunderschön!'); Confetti.burst(innerWidth / 2, innerHeight * .2, 60); sfx.win(); return; }
    say(n === 1 ? (['Kugel', 'Glocke', 'Zuckerstange', 'Schneeflocke'].includes(d.n) ? 'Eine ' : 'Ein ') + d.n : (n > 8 ? 'Ganz viele' : cap(ZAHLWORT[n])) + ' ' + d.pl + '!');
  }
  // Baum antippen: er raschelt und Schnee rieselt
  svg.addEventListener('pointerdown', e => {
    if (e.target.closest('.deco')) return; const p = svgPt(svg, e.clientX, e.clientY);
    if (inTree(p.x, p.y)) { const t = $('.x-tree', svg); t.classList.remove('wob'); void t.getBBox(); t.classList.add('wob'); whoosh({ from: 900, to: 2600, dur: .25, vol: .1 }); } else sfx.tap();
    for (let i = 0; i < 6; i++) { const f = svgEl('circle', { r: 4 + Math.random() * 5, fill: '#fff', class: 'f-fall' }); f.setAttribute('cx', p.x + rand(-40, 40)); f.setAttribute('cy', p.y + rand(-20, 20)); svg.appendChild(f); setTimeout(() => f.remove(), 900); }
  });
  TRAY.forEach(kind => {
    const b = document.createElement('div'); b.className = 'x-item';
    b.innerHTML = `<svg viewBox="-60 -60 120 120">${DECO[kind].svg}</svg>`;
    b.addEventListener('pointerdown', e => {
      e.preventDefault();
      const pid = e.pointerId, sx = e.clientX, sy = e.clientY; let started = false;
      const mv = ev => {
        if (ev.pointerId !== pid || started) return;
        if (Math.hypot(ev.clientX - sx, ev.clientY - sy) > 22) {
          started = true; cleanup();
          const p = svgPt(svg, ev.clientX, ev.clientY);
          const g = add(kind, p.x, p.y, true); sfx.pop();
          startSvgDrag(svg, g, ev, { moved: true, bounds: [20, 20, 980, 680], onDrop: () => { sfx.snap(); save(); countSay(kind); } });
        }
      };
      const up = ev => {
        if (ev.pointerId !== pid) return; cleanup(); if (started) return;
        const [x, y] = randomSpot(kind); add(kind, x, y); sfx.magic(); save(); countSay(kind);
      };
      const cleanup = () => { removeEventListener('pointermove', mv); removeEventListener('pointerup', up); removeEventListener('pointercancel', up); };
      addEventListener('pointermove', mv); addEventListener('pointerup', up); addEventListener('pointercancel', up);
    });
    tray.appendChild(b);
  });
  const TANNENBAUM = [['D4', 1], ['G4', .75], ['G4', .25], ['G4', 1.5], ['A4', 1], ['B4', .75], ['B4', .25], ['B4', 1.5], ['B4', 1], ['A4', 1], ['B4', 1], ['C5', 1.5], ['F#4', 1], ['A4', 1], ['G4', 2]];
  $('#x-lights-btn').addEventListener('click', () => {
    lights = !lights; svg.classList.toggle('lit', lights);
    if (lights) { say('Lichter an!'); playMelody(TANNENBAUM, { bpm: 110 }); Confetti.burst(innerWidth / 2, innerHeight * .3, 40); }
    else { stopMelody(); say('Lichter aus.'); sfx.soft(); }
  });
  $('#x-new').addEventListener('click', () => {
    if (!items.children.length) { sfx.soft(); return; }
    askNew('Baum abschmücken und neu anfangen?', () => { items.innerHTML = ''; save(); sfx.poof(); });
  });
  saved.forEach(([k, x, y]) => { if (DECO[k]) add(k, x, y, true); });
  registerScreen('xmas', { hint: () => items.children.length ? null : { from: tray.children[0], to: host }, enter() { later(() => say('Schmück den Weihnachtsbaum!'), 400); }, leave() { stopMelody(); } });
})();
