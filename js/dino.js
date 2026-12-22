'use strict';
/* ================= Dino-Alltag: essen, aufräumen, baden, Zähne putzen, schlafen ================= */
(() => {
  const host = $('#d-scene'), tray = $('#d-tray'), acts = $('#d-acts');
  const KK = '#4a3560', G = '#7ad66b', GD = '#3f9a2c';
  const svg = svgEl('svg', { viewBox: '0 0 1000 700', preserveAspectRatio: 'xMidYMid meet', class: 'd-svg' });
  host.appendChild(svg);
  // Vier gemalte Bilder: normal, Mund auf, schlafen, Zähne zeigen (gespiegelt, damit er zu den Sachen schaut)
  const pose = (n, k) => `<image class="d-pose d-${k}" href="img/${n}.webp" x="-143" y="-300" width="286" height="470"/>`;
  const DINO = `<g transform="scale(-1 1)">${pose('dino', 'normal')}${pose('dino-eat', 'eat')}${pose('dino-sleep', 'sleep')}<image class="d-pose d-teeth" href="img/dino-teeth.webp" x="-125" y="-268" width="250" height="378"/></g><g class="d-dirt"></g>
    <g class="d-plaque" style="display:none">${[[-35, -73], [-17, -68], [3, -66], [25, -68], [43, -75], [-11, -26], [8, -24], [25, -28]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="7" ry="5" fill="#d9a514" opacity=".85"/>`).join('')}</g>`;
  svg.innerHTML = `
    <image href="img/zimmer.webp" x="-350" y="-330" width="1700" height="1275"/>
    <g id="d-props"></g>
    <g id="d-dino" class="d-dino"><g class="d-inner">${DINO}</g></g>
    <g id="d-front"></g>
    <rect id="d-night" x="-1000" y="-1000" width="3000" height="3000" fill="#141a4a" opacity="0" pointer-events="none"/>
    <g id="d-zzz" opacity="0" pointer-events="none"><text x="0" y="0" font-size="60" font-weight="900" fill="#fff">Z</text><text x="40" y="-50" font-size="44" font-weight="900" fill="#fff">z</text><text x="70" y="-90" font-size="32" font-weight="900" fill="#fff">z</text></g>
    <g id="d-want" class="d-want"></g>`;
  const props = $('#d-props', svg), front = $('#d-front', svg), dino = $('#d-dino', svg), want = $('#d-want', svg);
  const night = $('#d-night', svg), zzz = $('#d-zzz', svg);
  const part = s => $(s, dino);
  let mode = 'essen', doneActs = new Set(), token = 0;

  const FOOD = {
    apfel: { n: 'Apfel', svg: '<image href="img/apple.webp" x="-44" y="-44" width="88" height="88"/>' },
    banane: { n: 'Banane', svg: '<image href="img/banana.webp" x="-44" y="-44" width="88" height="88"/>' },
    karotte: { n: 'Karotte', svg: '<image href="img/carrot.webp" x="-44" y="-44" width="88" height="88"/>' },
    brokkoli: { n: 'Brokkoli', svg: '<image href="img/broccoli.webp" x="-44" y="-44" width="88" height="88"/>' },
    kuchen: { n: 'Kuchen', svg: '<image href="img/cake.webp" x="-44" y="-44" width="88" height="88"/>' },
    erdbeere: { n: 'Erdbeere', svg: '<image href="img/strawberry.webp" x="-44" y="-44" width="88" height="88"/>' },
    milch: { n: 'Milch', svg: '<image href="img/milk.webp" x="-44" y="-44" width="88" height="88"/>' }
  };
  const TOYS = [
    { n: 'Ball', svg: '<image href="img/football.webp" x="-44" y="-44" width="88" height="88"/>' },
    { n: 'Teddy', svg: '<image href="img/teddy.webp" x="-52" y="-52" width="104" height="104"/>' },
    { n: 'Baustein', svg: '<rect x="-34" y="-18" width="68" height="40" rx="6" fill="#ff5d8f" stroke="#d6336c" stroke-width="4"/><rect x="-26" y="-30" width="18" height="14" rx="4" fill="#ff5d8f" stroke="#d6336c" stroke-width="4"/><rect x="8" y="-30" width="18" height="14" rx="4" fill="#ff5d8f" stroke="#d6336c" stroke-width="4"/>' },
    { n: 'Auto', svg: '<image href="img/car-cabrio.webp" x="-52" y="-52" width="104" height="104"/>' },
    { n: 'Puppe', svg: '<image href="img/fairy.webp" x="-52" y="-52" width="104" height="104"/>' },
    { n: 'Buch', svg: '<path d="M-36-24h32q4 0 4 4v48q0-4-4-4h-32z" fill="#6cc551" stroke="#3f9a2c" stroke-width="4" stroke-linejoin="round"/><path d="M36-24H4q-4 0-4 4v48q0-4 4-4h32z" fill="#8ad97a" stroke="#3f9a2c" stroke-width="4" stroke-linejoin="round"/>' }
  ];
  const BUBBLE = '<circle r="16" fill="#fff" opacity=".9" stroke="#bfe9ff" stroke-width="3"/><circle cx="-5" cy="-5" r="4" fill="#bfe9ff"/>';

  function setDino(x, y, s, opts = {}) {
    dino.dataset.s = s; setPos(dino, x, y);
    const p = opts.mouth === 'teeth' ? 'teeth' : opts.mouth === 'open' ? 'eat' : opts.sleep ? 'sleep' : 'normal';
    $$('.d-pose', dino).forEach(i => { i.style.display = i.classList.contains('d-' + p) ? '' : 'none'; });
    part('.d-plaque').style.display = p === 'teeth' ? '' : 'none';
  }
  function happy() { const i = $('.d-inner', dino); i.classList.remove('dance'); void i.getBBox(); i.classList.add('dance'); }
  function finish(act, text) {
    doneActs.add(act);
    $$('.d-act', acts).forEach(b => b.classList.toggle('done', doneActs.has(b.dataset.act)));
    happy(); sfx.win(); Confetti.burst(innerWidth / 2, innerHeight * .35);
    setTimeout(() => say(text + ' ' + lobText()), 300);
    setTimeout(showWant, 3200);
  }
  const ACTS = [
    { id: 'essen', say: 'Essen', icon: FOOD.apfel.svg, ask: 'Ich habe Hunger!' },
    { id: 'aufraeumen', say: 'Aufräumen', icon: TOYS[0].svg, ask: 'Hilfst du mir aufräumen?' },
    { id: 'baden', say: 'Baden', icon: '<rect x="-40" y="-6" width="80" height="34" rx="14" fill="#7cc6ff" stroke="#1a8fb5" stroke-width="4"/>' + '<g transform="translate(-12 -20)">' + BUBBLE + '</g><g transform="translate(16 -24) scale(.7)">' + BUBBLE + '</g>', ask: 'Ich bin ganz schmutzig!' },
    { id: 'zaehne', say: 'Zähne putzen', icon: '<rect x="-40" y="-8" width="62" height="16" rx="8" fill="#ff8fc3" stroke="#e0559a" stroke-width="4"/><rect x="14" y="-30" width="26" height="22" rx="5" fill="#fff" stroke="#7cc6ff" stroke-width="4"/>', ask: 'Zähne putzen, bitte!' },
    { id: 'schlafen', say: 'Schlafen', icon: '<path d="M8-36a36 36 0 1 0 28 52A28 28 0 1 1 8-36z" fill="#ffe066" stroke="#e8a200" stroke-width="4"/>', ask: 'Ich bin so müde!' }
  ];
  function showWant() {
    const open = ACTS.filter(a => !doneActs.has(a.id) && a.id !== mode);
    want.innerHTML = '';
    if (!open.length) { if (doneActs.size === ACTS.length) { say('Danke, dass du dich so toll um mich kümmerst!'); doneActs.clear(); $$('.d-act', acts).forEach(b => b.classList.remove('done')); } return; }
    const a = pick(open);
    want.innerHTML = `<g transform="translate(250 120)"><circle cx="-70" cy="70" r="10" fill="#fff" stroke="${KK}" stroke-width="3"/><circle cx="-50" cy="45" r="16" fill="#fff" stroke="${KK}" stroke-width="3"/><ellipse rx="70" ry="56" fill="#fff" stroke="${KK}" stroke-width="4"/><g transform="scale(1.1)">${a.icon}</g></g>`;
    want.onclick = () => { setMode(a.id); };
    say(a.ask);
  }
  function makeTool(svgStr, x, y, onMove, onDrop) {
    const g = svgEl('g', { class: 'd-tool' }, svgStr); front.appendChild(g); setPos(g, x, y);
    g.addEventListener('pointerdown', e => { e.preventDefault(); sfx.tap(); startSvgDrag(svg, g, e, { bounds: [30, 30, 970, 680], onMove, onDrop: () => { if (onDrop) onDrop(); setPos(g, x, y); } }); });
    return g;
  }
  function clearScene() {
    token++; props.innerHTML = ''; front.innerHTML = ''; tray.innerHTML = ''; tray.style.display = 'none';
    part('.d-dirt').innerHTML = ''; night.setAttribute('opacity', 0); zzz.setAttribute('opacity', 0); stopMelody();
    $('.d-inner', dino).classList.remove('dance'); want.innerHTML = '';
  }
  /* ---- Essen ---- */
  function sceneEssen() {
    setDino(330, 420, 1.15);
    props.innerHTML = `<rect x="430" y="470" width="520" height="30" rx="10" fill="#c98a4b" stroke="${KK}" stroke-width="5"/><rect x="460" y="500" width="22" height="120" fill="#a86d34"/><rect x="900" y="500" width="22" height="120" fill="#a86d34"/><ellipse cx="690" cy="462" rx="110" ry="16" fill="#fff" stroke="#c8d8e8" stroke-width="5"/>`;
    tray.style.display = 'flex';
    let eaten = 0; const my = token;
    Object.entries(FOOD).forEach(([k, f]) => {
      const b = document.createElement('div'); b.className = 'x-item'; b.innerHTML = `<svg viewBox="-50 -50 100 100">${f.svg}</svg>`;
      b.addEventListener('pointerdown', e => {
        e.preventDefault();
        const p = svgPt(svg, e.clientX, e.clientY);
        const g = svgEl('g', { class: 'food' }, f.svg); front.appendChild(g); g.dataset.s = 1.3; setPos(g, p.x, p.y);
        const mouth = () => { const s = 1.15; return [330 + 58 * s, 420 - 125 * s]; };
        startSvgDrag(svg, g, e, {
          moved: true,
          onMove: (x, y) => { const [mx, my2] = mouth(); const near = Math.hypot(x - mx, y - my2) < 140; setDino(330, 420, 1.15, { mouth: near ? 'open' : '' }); },
          onDrop: (x, y) => {
            const [mx, my2] = mouth();
            if (Math.hypot(x - mx, y - my2) < 140) {
              g.classList.add('eat'); setTimeout(() => g.remove(), 400);
              setDino(330, 420, 1.15, { mouth: 'open' });
              tone([200, 160, 200], { dur: .08, type: 'square', vol: .06, gap: .12 });
              setTimeout(() => { if (my === token) setDino(330, 420, 1.15); }, 700);
              eaten++; say('Mmm, ' + f.n + '! Lecker!');
              if (eaten === 5) setTimeout(() => { if (my === token) finish('essen', 'Ich bin satt! Danke!'); }, 1200);
            } else {
              setDino(330, 420, 1.15);
              g.classList.add('eat'); setTimeout(() => g.remove(), 400); sfx.soft();
              say('Bring es zu meinem Mund!');
            }
          }
        });
        sfx.pop();
      });
      tray.appendChild(b);
    });
    say('Füttere den Dino! Zieh das Essen zu seinem Mund.');
  }
  /* ---- Aufräumen ---- */
  function sceneAufraeumen() {
    setDino(170, 430, .95);
    props.innerHTML = `<g transform="translate(820 560)"><path d="M-110-90h220l-14 120h-192z" fill="#ff8fc3" stroke="${KK}" stroke-width="6" stroke-linejoin="round"/><path d="M-110-90l-30-60h220l30 60" fill="#ffb3d4" stroke="${KK}" stroke-width="6" stroke-linejoin="round" class="lid"/><circle r="18" cy="-30" fill="#ffd23f" stroke="${KK}" stroke-width="4"/><path d="M-8-30h16" stroke="${KK}" stroke-width="4"/></g>`;
    const box = [820, 500];
    const spots = shuffle([[360, 600], [480, 640], [600, 610], [300, 660], [560, 680], [420, 560]]);
    let left = TOYS.length, cnt = 0; const my = token;
    TOYS.forEach((t, i) => {
      const g = svgEl('g', { class: 'toy' }, t.svg); front.appendChild(g); g.dataset.r = rand(-30, 30); setPos(g, spots[i][0], spots[i][1]);
      g.addEventListener('pointerdown', e => {
        e.preventDefault(); sfx.tap();
        startSvgDrag(svg, g, e, {
          bounds: [30, 100, 970, 680], onTap: () => say(t.n),
          onDrop: (x, y) => {
            if (Math.abs(x - box[0]) < 150 && Math.abs(y - box[1]) < 140) {
              g.classList.add('into'); setTimeout(() => g.remove(), 450); cnt++; left--;
              sfx.snap(); say(cap(ZAHLWORT[cnt]) + '!');
              if (!left) setTimeout(() => { if (my === token) finish('aufraeumen', 'Alles aufgeräumt!'); }, 900);
            } else sfx.pop();
          }
        });
      });
    });
    say('Räum die Spielsachen in die Kiste!');
  }
  /* ---- Baden ---- */
  function sceneBaden() {
    setDino(470, 425, 1);
    const dirt = part('.d-dirt'); dirt.innerHTML = '';
    const spots = [[45, -25], [-55, 5], [5, 15], [-10, -60], [-55, -160], [70, -130], [0, -245]];
    spots.forEach(([x, y]) => dirt.appendChild(svgEl('g', { class: 'spot', 'data-x': x, 'data-y': y, 'data-o': 1 }, `<ellipse cx="${x}" cy="${y}" rx="22" ry="16" fill="#8d5524" opacity=".75"/><circle cx="${x + 18}" cy="${y - 10}" r="8" fill="#8d5524" opacity=".75"/>`)));
    props.innerHTML = `<rect x="210" y="380" width="30" height="190" rx="8" fill="#bcc8d8" stroke="${KK}" stroke-width="4"/>`;
    front.innerHTML = `<g class="tub"><path d="M200 480h540q-10 150-140 150H340q-130 0-140-150z" fill="#fff" stroke="${KK}" stroke-width="7"/><rect x="190" y="460" width="560" height="34" rx="17" fill="#e8f5ff" stroke="${KK}" stroke-width="7"/><path d="M260 630l-20 40M680 630l20 40" stroke="${KK}" stroke-width="10" stroke-linecap="round"/></g><g class="bubbles"></g>`;
    const bubbles = $('.bubbles', front);
    const my = token; let doneFlag = false;
    const check = () => {
      if (doneFlag) return;
      const dirty = $$('.spot', dirt).some(s => +s.dataset.o > 0.05);
      if (!dirty && !bubbles.children.length) { doneFlag = true; setTimeout(() => { if (my === token) finish('baden', 'Blitzsauber!'); }, 500); }
    };
    // Schwamm
    makeTool(`<rect x="-45" y="-30" width="90" height="60" rx="16" fill="#ffe066" stroke="#c98a00" stroke-width="5"/><g fill="#e8c23a"><circle cx="-20" cy="-8" r="6"/><circle cx="10" cy="8" r="7"/><circle cx="25" cy="-12" r="5"/></g>`, 110, 640, (x, y) => {
      const dx = (x - 470), dy = (y - 425);
      $$('.spot', dirt).forEach(s => {
        if (Math.hypot(dx - +s.dataset.x, dy - +s.dataset.y) < 60 && +s.dataset.o > 0) {
          s.dataset.o = Math.max(0, +s.dataset.o - .08); s.style.opacity = s.dataset.o;
          if (Math.random() < .5 && bubbles.children.length < 40) { const b = svgEl('g', {}, BUBBLE); b.dataset.s = .6 + Math.random() * .8; setPos(b, x + rand(-40, 40), y + rand(-40, 40)); bubbles.appendChild(b); tone([rand(700, 1100)], { dur: .05, vol: .04 }); }
        }
      });
    }, check);
    // Dusche
    makeTool(`<path d="M0-40v30" stroke="#bcc8d8" stroke-width="12"/><path d="M-40 0a40 26 0 0 1 80 0z" fill="#bcc8d8" stroke="${KK}" stroke-width="5"/><g fill="#4cc9f0"><circle cx="-24" cy="16" r="5"/><circle cx="0" cy="22" r="5"/><circle cx="24" cy="16" r="5"/></g>`, 890, 640, (x, y) => {
      [...bubbles.children].forEach(b => { if (Math.hypot(+b.dataset.x - x, +b.dataset.y - y) < 110) { b.remove(); } });
      if (Math.random() < .3) tone([rand(300, 500)], { dur: .04, vol: .03, type: 'triangle' });
    }, check);
    say('Rubbel den Dino mit dem Schwamm sauber, dann abduschen!');
  }
  /* ---- Zähne putzen ---- */
  function sceneZaehne() {
    setDino(470, 545, 2.2, { mouth: 'teeth' });
    const plaque = $$('.d-plaque ellipse', dino); plaque.forEach(c => { c.dataset.o = .85; c.setAttribute('opacity', .85); });
    const foam = svgEl('g'); front.appendChild(foam);
    const my = token; let doneFlag = false;
    makeTool(`<rect x="-10" y="-12" width="150" height="24" rx="12" fill="#ff8fc3" stroke="#e0559a" stroke-width="5"/><rect x="-60" y="-30" width="56" height="22" rx="6" fill="#fff" stroke="#7cc6ff" stroke-width="4"/><path d="M-56-30v-12M-44-30v-12M-32-30v-12M-20-30v-12" stroke="#7cc6ff" stroke-width="5"/>`, 840, 640, (x, y) => {
      plaque.forEach((c, i) => {
        // Zahn-Positionen in Bildkoordinaten
        const s = 2.2, cx = 470 + (+c.getAttribute('cx')) * s, cy = 545 + (+c.getAttribute('cy')) * s;
        if (Math.hypot(x - 30 - cx, y - 30 - cy) < 70 && +c.dataset.o > 0) {
          c.dataset.o = Math.max(0, +c.dataset.o - .07); c.setAttribute('opacity', c.dataset.o);
          if (foam.children.length < 25 && Math.random() < .5) { const b = svgEl('g', {}, BUBBLE); b.dataset.s = .5 + Math.random() * .5; setPos(b, cx + rand(-30, 30), cy + rand(-20, 30)); foam.appendChild(b); }
          tone([rand(500, 900)], { dur: .03, vol: .03, type: 'square' });
        }
      });
    }, () => {
      if (doneFlag) return;
      if (plaque.every(c => +c.dataset.o < .05)) {
        doneFlag = true; foam.innerHTML = '';
        setTimeout(() => { if (my === token) { setDino(470, 545, 2.2, { mouth: 'teeth' }); finish('zaehne', 'Strahlend weiße Zähne!'); } }, 300);
      }
    });
    say('Putz dem Dino die Zähne! Schrubb die gelben Flecken weg.');
  }
  /* ---- Schlafen ---- */
  const WIEGENLIED = [['E4', .5], ['E4', .5], ['G4', 2], ['E4', .5], ['E4', .5], ['G4', 2], ['E4', .5], ['G4', .5], ['C5', 1], ['B4', 1.5], ['A4', .5], ['A4', 1], ['G4', 1], ['D4', .5], ['E4', .5], ['F4', 1], ['D4', 1], ['D4', .5], ['E4', .5], ['F4', 2]];
  function sceneSchlafen() {
    setDino(480, 405, 1);
    props.innerHTML = `<rect x="200" y="440" width="600" height="150" rx="30" fill="#c77dff" stroke="${KK}" stroke-width="6"/><rect x="170" y="330" width="60" height="300" rx="20" fill="#a86d34" stroke="${KK}" stroke-width="6"/><rect x="770" y="380" width="60" height="250" rx="20" fill="#a86d34" stroke="${KK}" stroke-width="6"/><ellipse cx="480" cy="300" rx="190" ry="62" fill="#fff" stroke="${KK}" stroke-width="5"/>`;
    front.innerHTML = `<path d="M230 470q260-40 540 0v120H230z" fill="#ff8fc3" stroke="${KK}" stroke-width="6"/><g fill="#fff" opacity=".7">${[300, 420, 540, 660].map(x => `<circle cx="${x}" cy="530" r="12"/>`).join('')}</g>
      <g class="lamp" style="cursor:pointer"><rect x="880" y="420" width="16" height="190" fill="${KK}"/><path d="M840 420h96l-24-80h-48z" fill="#ffe066" stroke="${KK}" stroke-width="5" stroke-linejoin="round"/><ellipse cx="888" cy="612" rx="44" ry="12" fill="${KK}"/><circle cx="888" cy="440" r="70" fill="#fff6a0" opacity=".25" class="glow"/></g>`;
    const lamp = $('.lamp', front); let dark = false; const my = token;
    lamp.addEventListener('pointerdown', e => {
      e.preventDefault(); dark = !dark;
      night.setAttribute('opacity', dark ? .72 : 0); zzz.setAttribute('opacity', dark ? 1 : 0); setPos(zzz, 600, 250);
      $('.glow', lamp).style.display = dark ? 'none' : '';
      setDino(480, 405, 1, { sleep: dark });
      if (dark) { sfx.click(); say('Gute Nacht, kleiner Dino.'); setTimeout(() => { if (my === token && dark) playMelody(WIEGENLIED, { bpm: 80, type: 'sine', vol: .1 }); }, 1500); setTimeout(() => { if (my === token && dark) finish('schlafen', 'Psst, der Dino schläft.'); }, 9000); }
      else { stopMelody(); sfx.magic(); say('Guten Morgen!'); happy(); }
    });
    say('Der Dino ist müde. Tipp auf die Lampe!');
  }
  const SCENES = { essen: sceneEssen, aufraeumen: sceneAufraeumen, baden: sceneBaden, zaehne: sceneZaehne, schlafen: sceneSchlafen };
  function setMode(m) {
    mode = m; clearScene();
    $$('.d-act', acts).forEach(b => b.classList.toggle('sel', b.dataset.act === m));
    SCENES[m]();
  }
  ACTS.forEach(a => {
    const b = document.createElement('button'); b.className = 'btn d-act'; b.dataset.act = a.id; b.setAttribute('aria-label', a.say);
    b.innerHTML = `<svg class="ico" viewBox="-50 -50 100 100">${a.icon}</svg>`;
    b.addEventListener('click', () => { sfx.pop(); setMode(a.id); });
    acts.appendChild(b);
  });
  registerScreen('dino', { enter() { setMode(mode); }, leave() { clearScene(); } });
})();
