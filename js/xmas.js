'use strict';
/* ================= Weihnachten: Baum schmücken ================= */
(() => {
  const host = $('#x-scene'), tray = $('#x-tray');
  const svg = svgEl('svg', { viewBox: '0 0 1000 700', preserveAspectRatio: 'xMidYMid meet', class: 'x-svg' });
  const KK = '#4a3560';
  const kugel = (c, d) => `<rect x="-7" y="-30" width="14" height="10" rx="2" fill="#d9b44a" stroke="${KK}" stroke-width="2.5"/><circle r="24" fill="${c}" stroke="${d}" stroke-width="4"/><ellipse cx="-8" cy="-8" rx="7" ry="5" fill="#fff" opacity=".6" transform="rotate(-35 -8 -8)"/><path d="M-20 4q20 10 40 0" stroke="#fff" stroke-width="3" fill="none" opacity=".5"/>`;
  const DECO = {
    rot: { n: 'Kugel', pl: 'Kugeln', svg: kugel('#ff4d6d', '#c81e3a') }, blau: { n: 'Kugel', pl: 'Kugeln', svg: kugel('#4cc9f0', '#1a8fb5') },
    gold: { n: 'Kugel', pl: 'Kugeln', svg: kugel('#ffd23f', '#c98a00') }, rosa: { n: 'Kugel', pl: 'Kugeln', svg: kugel('#ff8fc3', '#e0559a') },
    lila: { n: 'Kugel', pl: 'Kugeln', svg: kugel('#c77dff', '#8e44ad') },
    stern: { n: 'Stern', pl: 'Sterne', svg: `<path d="${T.star(0, 0, 26, 11)}" fill="#ffd23f" stroke="#e8a200" stroke-width="3.5" stroke-linejoin="round"/>` },
    stange: { n: 'Zuckerstange', pl: 'Zuckerstangen', svg: `<path d="M6 34V-14a10 10 0 0 0-20 0" fill="none" stroke="${KK}" stroke-width="13" stroke-linecap="round"/><path d="M6 34V-14a10 10 0 0 0-20 0" fill="none" stroke="#fff" stroke-width="8" stroke-linecap="round"/><path d="M6 34V-14a10 10 0 0 0-20 0" fill="none" stroke="#ff4d6d" stroke-width="8" stroke-dasharray="6 6"/>` },
    glocke: { n: 'Glocke', pl: 'Glocken', svg: `<path d="M-22 18c4-6 4-12 4-20a18 18 0 0 1 36 0c0 8 0 14 4 20z" fill="#ffd23f" stroke="#c98a00" stroke-width="3.5" stroke-linejoin="round"/><circle cy="22" r="6" fill="#c98a00"/><path d="M-6-30q6-8 12 0" fill="none" stroke="#ff4d6d" stroke-width="5"/>` },
    herz: { n: 'Herz', pl: 'Herzen', svg: `<path d="M0 22C-26 4-28-10-20-18c6-6 16-4 20 4 4-8 14-10 20-4 8 8 6 22-20 40z" fill="#ff4d6d" stroke="#c81e3a" stroke-width="3.5"/>` },
    flocke: { n: 'Schneeflocke', pl: 'Schneeflocken', svg: `<g stroke="#7cc6ff" stroke-width="5" stroke-linecap="round"><path d="M0-26V26M-22-13l44 26M-22 13l44-26"/><path d="M-6-20l6 6 6-6M-6 20l6-6 6 6" fill="none"/></g>` },
    lebkuchen: { n: 'Lebkuchenmann', pl: 'Lebkuchenmänner', svg: `<path d="M0-30a10 10 0 0 1 10 10c0 4-2 6-3 8h14a5 5 0 0 1 0 10H10l6 20a5 5 0 0 1-9 4L0 12l-7 20a5 5 0 0 1-9-4l6-20h-11a5 5 0 0 1 0-10h14c-1-2-3-4-3-8a10 10 0 0 1 10-10z" fill="#c98a4b" stroke="#7a4a1e" stroke-width="3"/><circle cx="-4" cy="-21" r="2" fill="#fff"/><circle cx="4" cy="-21" r="2" fill="#fff"/><circle cy="-2" r="2.5" fill="#ff4d6d"/><circle cy="6" r="2.5" fill="#4cc9f0"/>` },
    geschenk: { n: 'Geschenk', pl: 'Geschenke', big: true, svg: `<rect x="-38" y="-28" width="76" height="58" rx="6" fill="#ff4d6d" stroke="${KK}" stroke-width="3.5"/><rect x="-7" y="-28" width="14" height="58" fill="#ffd23f"/><rect x="-42" y="-36" width="84" height="16" rx="4" fill="#ff6b81" stroke="${KK}" stroke-width="3.5"/><path d="M0-36c-10-16-28-12-18-2zM0-36c10-16 28-12 18-2z" fill="#ffd23f" stroke="${KK}" stroke-width="3"/>` },
    geschenk2: { n: 'Geschenk', pl: 'Geschenke', big: true, svg: `<rect x="-32" y="-30" width="64" height="60" rx="6" fill="#4cc9f0" stroke="${KK}" stroke-width="3.5"/><rect x="-32" y="-6" width="64" height="12" fill="#fff"/><rect x="-6" y="-30" width="12" height="60" fill="#fff"/><path d="M0-30c-8-14-24-10-15 0zM0-30c8-14 24-10 15 0z" fill="#ff8fc3" stroke="${KK}" stroke-width="3"/>` },
    spitze: { n: 'Spitze', pl: 'Spitzen', top: true, svg: `<path d="${T.star(0, 0, 52, 22)}" fill="#ffd23f" stroke="#e8a200" stroke-width="5" stroke-linejoin="round"/><circle cx="-8" cy="-6" r="5" fill="#fff" opacity=".7"/>` }
  };
  const TRAY = ['rot', 'blau', 'gold', 'rosa', 'lila', 'stern', 'stange', 'glocke', 'herz', 'flocke', 'lebkuchen', 'geschenk', 'geschenk2', 'spitze'];
  // Szene: Himmel, Schnee, Baum
  const tiers = [[500, 75, 650, 250, 350, 250], [500, 170, 710, 410, 290, 410], [500, 300, 780, 575, 220, 575]];
  svg.innerHTML = `
    <defs><linearGradient id="xsky" gradientUnits="userSpaceOnUse" x1="0" y1="-250" x2="0" y2="620"><stop offset="0" stop-color="#2b2d6e"/><stop offset="1" stop-color="#6c5bb5"/></linearGradient>
    <linearGradient id="xtree" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#3fbf6a"/><stop offset="1" stop-color="#1f8a4c"/></linearGradient></defs>
    <rect x="-1000" y="-1000" width="3000" height="3000" fill="url(#xsky)"/><circle cx="860" cy="110" r="95" fill="#fff6c9" opacity=".12"/><circle cx="860" cy="110" r="74" fill="#fff6c9" opacity=".18"/>
    <circle cx="860" cy="110" r="55" fill="#fff6c9"/><circle cx="840" cy="100" r="55" fill="url(#xsky)" opacity="0"/>
    <g fill="#fff" opacity=".8">${Array.from({ length: 80 }, (_, i) => `<circle cx="${(i * 137) % 1900 - 450}" cy="${(i * 71) % 760 - 420}" r="${1.5 + (i % 3)}"/>`).join('')}</g>
    <path d="M-1000 560Q-500 470 0 556T1000 540T2000 560V2000H-1000z" fill="#cfdcf7"/><g transform="translate(80 560) scale(1)"><rect x="-50" y="-60" width="100" height="70" fill="#ff9eb5" stroke="#4a3560" stroke-width="4"/><path d="M-66-56 0-112 66-56z" fill="#fff" stroke="#4a3560" stroke-width="4" stroke-linejoin="round"/><rect x="-34" y="-42" width="24" height="24" rx="4" fill="#ffe066" stroke="#4a3560" stroke-width="3"/><rect x="10" y="-42" width="24" height="24" rx="4" fill="#ffe066" stroke="#4a3560" stroke-width="3"/><path d="M-12 10v-22a12 12 0 0 1 24 0v22z" fill="#9b5de5" stroke="#4a3560" stroke-width="3"/></g><g transform="translate(930 556) scale(0.85)"><rect x="-50" y="-60" width="100" height="70" fill="#9fd8ff" stroke="#4a3560" stroke-width="4"/><path d="M-66-56 0-112 66-56z" fill="#fff" stroke="#4a3560" stroke-width="4" stroke-linejoin="round"/><rect x="-34" y="-42" width="24" height="24" rx="4" fill="#ffe066" stroke="#4a3560" stroke-width="3"/><rect x="10" y="-42" width="24" height="24" rx="4" fill="#ffe066" stroke="#4a3560" stroke-width="3"/><path d="M-12 10v-22a12 12 0 0 1 24 0v22z" fill="#9b5de5" stroke="#4a3560" stroke-width="3"/></g><g transform="translate(-150 556) scale(0.8)"><rect x="-50" y="-60" width="100" height="70" fill="#ffd98a" stroke="#4a3560" stroke-width="4"/><path d="M-66-56 0-112 66-56z" fill="#fff" stroke="#4a3560" stroke-width="4" stroke-linejoin="round"/><rect x="-34" y="-42" width="24" height="24" rx="4" fill="#ffe066" stroke="#4a3560" stroke-width="3"/><rect x="10" y="-42" width="24" height="24" rx="4" fill="#ffe066" stroke="#4a3560" stroke-width="3"/><path d="M-12 10v-22a12 12 0 0 1 24 0v22z" fill="#9b5de5" stroke="#4a3560" stroke-width="3"/></g><path d="M-1000 610Q-500 570 0 600Q250 560 500 600T1000 590T2000 600V2000H-1000z" fill="#f4f9ff"/>
    <rect x="455" y="570" width="90" height="75" rx="8" fill="#8d5524" stroke="${KK}" stroke-width="4"/>
    ${tiers.slice().reverse().map(t => `<path d="M${t[0]} ${t[1]}L${t[2]} ${t[3]}Q${t[0]} ${t[3] + 30} ${t[4]} ${t[5]}Z" fill="url(#xtree)" stroke="#16683a" stroke-width="5" stroke-linejoin="round"/>`).join('')}
    <g id="x-lights">${(() => { let s = ''; const cols = ['#ff4d6d', '#ffd23f', '#4cc9f0', '#ff8fc3', '#8ac926']; let k = 0;
      [[384, 222, 606, 196], [330, 372, 652, 340], [270, 536, 716, 502]].forEach(([x1, y1, x2, y2]) => { for (let i = 0; i <= 9; i++) { const t = i / 9; const x = x1 + (x2 - x1) * t, y = y1 + (y2 - y1) * t + Math.sin(t * Math.PI) * 30; s += `<circle class="bulb" style="animation-delay:${(k % 5) * .2}s" cx="${x}" cy="${y}" r="9" fill="${cols[k++ % 5]}"/>`; } });
      return s; })()}</g>
    <g id="x-items"></g>
    <g class="x-snow">${Array.from({ length: 60 }, (_, i) => `<circle cx="${(i * 97) % 1700 - 350}" cy="-10" r="${3 + (i % 4)}" fill="#fff" style="animation-delay:${-(i * .37) % 8}s;animation-duration:${6 + (i % 5)}s"/>`).join('')}</g>`;
  host.appendChild(svg);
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
    if (DECO[kind].top) return [500, 72];
    if (DECO[kind].big) return [rand(150, 850), rand(615, 650)];
    for (let i = 0; i < 200; i++) {
      const x = rand(250, 750), y = rand(130, 540);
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
    say(n === 1 ? (['Kugel', 'Glocke', 'Zuckerstange', 'Schneeflocke'].includes(d.n) ? 'Eine ' : 'Ein ') + d.n : cap(ZAHLWORT[n] || String(n)) + ' ' + d.pl + '!');
  }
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
  registerScreen('xmas', { enter() { setTimeout(() => say('Schmück den Weihnachtsbaum!'), 400); }, leave() { stopMelody(); } });
})();
