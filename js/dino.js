'use strict';
/* ================= Dino-Alltag: essen, aufräumen, baden, Zähne putzen, schlafen ================= */
(() => {
  const host = $('#d-scene'), tray = $('#d-tray'), acts = $('#d-acts');
  const KK = '#4a3560', G = '#7ad66b', GD = '#3f9a2c';
  const svg = svgEl('svg', { viewBox: '0 0 1000 700', preserveAspectRatio: 'xMidYMid meet', class: 'd-svg' });
  host.appendChild(svg); fitScene(svg);
  // Vier gemalte Bilder: normal, Mund auf, schlafen, Zähne zeigen (gespiegelt, damit er zu den Sachen schaut)
  const pose = (n, k) => `<image class="d-pose d-${k}" href="img/${n}.webp" x="-143" y="-300" width="286" height="470"/>`;
  const DINO = `<g transform="scale(-1 1)">${pose('dino', 'normal')}${pose('dino-eat', 'eat')}${pose('dino-sleep', 'sleep')}<image class="d-pose d-teeth" href="img/dino-teeth.webp" x="-125" y="-268" width="250" height="378"/></g><g class="d-dirt"></g>
    <g class="d-plaque" style="display:none">${[[-35, -73], [-17, -68], [3, -66], [25, -68], [43, -75], [-11, -26], [8, -24], [25, -28]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="7" ry="5" fill="#d9a514" opacity=".85"/>`).join('')}</g>`;
  svg.innerHTML = `
    <image href="img/zimmer.webp" x="-350" y="-330" width="1700" height="1275"/><image href="img/zimmer.webp" x="-350" y="-330" width="1700" height="1275" transform="translate(0 1888) scale(1 -1)"/><image href="img/zimmer-oben.webp" x="-350" y="-1603" width="1700" height="1275"/><image href="img/zimmer-oben.webp" x="-350" y="-1603" width="1700" height="1275" transform="translate(0 -3204) scale(1 -1)"/><path d="M-350-560Q-60-440 230-560T810-560 1350-560" fill="none" stroke="#fff" stroke-width="6"/>${[-250,-130,-10,110,300,420,540,660,850,970,1090,1210].map((x, i) => `<path d="M${x - 40} ${-535 + (i % 4 % 3 ? 22 : 0)}h80l-40 78z" fill="${['#ff8fc3', '#ffd23f', '#7fd1f5', '#a6e07f'][i % 4]}" stroke="#fff" stroke-width="5" stroke-linejoin="round"/>`).join('')}<g transform="translate(300 -150) rotate(-3)"><path d="M-60-92L0-150 60-92" fill="none" stroke="#b9764a" stroke-width="5"/><rect x="-105" y="-95" width="210" height="190" rx="22" fill="#fff" stroke="#d9a066" stroke-width="14"/><rect x="-84" y="-74" width="168" height="148" rx="10" fill="#d9f1ff"/><image href="img/rainbow.webp" x="-68" y="-66" width="136" height="132"/></g><g transform="translate(620 -230) rotate(3)"><path d="M-60-92L0-150 60-92" fill="none" stroke="#b9764a" stroke-width="5"/><rect x="-105" y="-95" width="210" height="190" rx="22" fill="#fff" stroke="#d9a066" stroke-width="14"/><rect x="-84" y="-74" width="168" height="148" rx="10" fill="#ffe3f0"/><image href="img/heart.webp" x="-68" y="-66" width="136" height="132"/></g>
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
    { n: 'Baustein', svg: '<image href="img/brick.webp" x="-46" y="-40" width="92" height="80"/>' },
    { n: 'Auto', svg: '<image href="img/car-cabrio.webp" x="-52" y="-52" width="104" height="104"/>' },
    { n: 'Puppe', svg: '<image href="img/fairy.webp" x="-52" y="-52" width="104" height="104"/>' },
    { n: 'Buch', svg: '<image href="img/book.webp" x="-48" y="-52" width="96" height="104"/>' }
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
    later(() => say(text + ' ' + lobText()), 300);
    const my = token; later(() => { if (my === token) showWant(); }, 3200);
  }
  const ACTS = [
    { id: 'essen', say: 'Essen', icon: FOOD.apfel.svg, ask: 'Ich habe Hunger!' },
    { id: 'aufraeumen', say: 'Aufräumen', icon: TOYS[0].svg, ask: 'Hilfst du mir aufräumen?' },
    { id: 'baden', say: 'Baden', icon: '<image href="img/bathtub.webp" x="-48" y="-14" width="96" height="44"/>' + '<g transform="translate(-12 -20)">' + BUBBLE + '</g><g transform="translate(16 -24) scale(.7)">' + BUBBLE + '</g>', ask: 'Ich bin ganz schmutzig!' },
    { id: 'zaehne', say: 'Zähne putzen', icon: '<image href="img/toothbrush.webp" x="-48" y="-22" width="96" height="40"/>', ask: 'Zähne putzen, bitte!' },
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
    token++; dino.style.visibility = ''; props.innerHTML = ''; front.innerHTML = ''; tray.innerHTML = ''; tray.classList.toggle('flach', mode === 'zaehne');
    part('.d-dirt').innerHTML = ''; night.setAttribute('opacity', 0); zzz.setAttribute('opacity', 0); stopMelody();
    $('.d-inner', dino).classList.remove('dance'); want.innerHTML = '';
  }
  /* ---- Essen ---- */
  function sceneEssen() {
    setDino(330, 420, 1.15);
    props.innerHTML = `<image href="img/table.webp" x="410" y="420" width="560" height="230"/><image href="img/plate.webp" x="580" y="428" width="220" height="60"/>`;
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
              g.classList.add('eat'); later(() => g.remove(), 400);
              setDino(330, 420, 1.15, { mouth: 'open' });
              [0, 170, 340].forEach(d => later(() => whoosh({ from: 1800, to: 700, dur: .09, vol: .2, q: 1.5 }), d)); buzz(12);
              later(() => { if (my === token) setDino(330, 420, 1.15); }, 700);
              eaten++; say('Mmm, ' + f.n + '! Lecker!');
              if (eaten === 5) later(() => { if (my === token) finish('essen', 'Ich bin satt! Danke!'); }, 1200);
            } else {
              setDino(330, 420, 1.15);
              g.classList.add('eat'); later(() => g.remove(), 400); sfx.soft();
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
    props.innerHTML = `<g class="d-box"><image href="img/toybox.webp" x="660" y="350" width="320" height="320"/></g>`;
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
              g.classList.add('into'); later(() => g.remove(), 450); cnt++; left--;
              sfx.snap(); say(cap(ZAHLWORT[cnt]) + '!');
              if (!left) later(() => { if (my === token) finish('aufraeumen', 'Alles aufgeräumt!'); }, 900);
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
    
    front.innerHTML = `<g class="tub"><image href="img/bathtub.webp" x="150" y="410" width="640" height="272"/></g><g class="bubbles"></g>`;
    const bubbles = $('.bubbles', front);
    const my = token; let doneFlag = false;
    const check = () => {
      if (doneFlag) return;
      const dirty = $$('.spot', dirt).some(s => +s.dataset.o > 0.05);
      if (!dirty && !bubbles.children.length) { doneFlag = true; later(() => { if (my === token) finish('baden', 'Blitzsauber!'); }, 500); }
    };
    // Schwamm
    const washed = () => check();
    makeTool(`<image href="img/sponge.webp" x="-65" y="-60" width="130" height="120"/>`, 110, 640, (x, y) => {
      const dx = (x - 470), dy = (y - 425);
      $$('.spot', dirt).forEach(s => {
        if (Math.hypot(dx - +s.dataset.x, dy - +s.dataset.y) < 60 && +s.dataset.o > 0) {
          s.dataset.o = Math.max(0, +s.dataset.o - .08); s.style.opacity = s.dataset.o;
          if (Math.random() < .5 && bubbles.children.length < 40) { const b = svgEl('g', {}, BUBBLE); b.dataset.s = .6 + Math.random() * .8; setPos(b, x + rand(-40, 40), y + rand(-40, 40)); bubbles.appendChild(b); }
          scrub.on(1);
        }
      });
    }, check);
    // Dusche
    makeTool(`<g class="d-water" fill="#5cc8f5">${[-30, -10, 10, 30].map((x, i) => `<path d="M${x} 46q7 12 0 18-7-6 0-18z" style="animation-delay:${i * .12}s"/>`).join('')}</g><image href="img/showerhead.webp" x="-70" y="-90" width="140" height="140"/>`, 890, 640, (x, y) => {
      [...bubbles.children].forEach(b => { if (Math.hypot(+b.dataset.x - x, +b.dataset.y - y) < 110) { b.remove(); } });
      water.on(1); washed();
    }, check);
    say('Rubbel den Dino mit dem Schwamm sauber, dann abduschen!');
  }
  /* ---- Zähne putzen ---- */
  function sceneZaehne() {
    setDino(470, 545, 2.2, { mouth: 'teeth' });
    const plaque = $$('.d-plaque ellipse', dino); plaque.forEach(c => { c.dataset.o = .85; c.setAttribute('opacity', .85); });
    const foam = svgEl('g'); front.appendChild(foam);
    const my = token; let doneFlag = false;
    makeTool(`<image href="img/toothbrush.webp" x="-85" y="-62" width="250" height="90"/>`, 800, 590, (x, y) => {
      plaque.forEach((c, i) => {
        // Zahn-Positionen in Bildkoordinaten
        const s = 2.2, cx = 470 + (+c.getAttribute('cx')) * s, cy = 545 + (+c.getAttribute('cy')) * s;
        if (Math.hypot(x - 30 - cx, y - 30 - cy) < 70 && +c.dataset.o > 0) {
          c.dataset.o = Math.max(0, +c.dataset.o - .07); c.setAttribute('opacity', c.dataset.o);
          if (foam.children.length < 25 && Math.random() < .5) { const b = svgEl('g', {}, BUBBLE); b.dataset.s = .5 + Math.random() * .5; setPos(b, cx + rand(-30, 30), cy + rand(-20, 30)); foam.appendChild(b); }
          brushS.on(1);
        }
      });
      fin();
    }, () => fin());
    function fin() {
      if (doneFlag) return;
      if (plaque.every(c => +c.dataset.o < .05)) {
        doneFlag = true; foam.innerHTML = '';
        later(() => { if (my === token) { setDino(470, 545, 2.2, { mouth: 'teeth' }); finish('zaehne', 'Strahlend weiße Zähne!'); } }, 300);
      }
    }
    say('Putz dem Dino die Zähne! Schrubb die gelben Flecken weg.');
  }
  /* ---- Schlafen ---- */
  const WIEGENLIED = [['E4', .5], ['E4', .5], ['G4', 2], ['E4', .5], ['E4', .5], ['G4', 2], ['E4', .5], ['G4', .5], ['C5', 1], ['B4', 1.5], ['A4', .5], ['A4', 1], ['G4', 1], ['D4', .5], ['E4', .5], ['F4', 1], ['D4', 1], ['D4', .5], ['E4', .5], ['F4', 2]];
  function sceneSchlafen() {
    setDino(480, 405, 1);
    props.innerHTML = `<image href="img/bed.webp" x="90" y="250" width="800" height="420"/>`;
    props.insertAdjacentHTML('beforeend', '<image class="nap" href="img/dinobed.webp" x="90" y="233" width="800" height="398" style="display:none"/>'); front.innerHTML = `<image href="img/blanket.webp" x="250" y="430" width="500" height="190"/><g class="lamp" style="cursor:pointer"><circle cx="905" cy="400" r="120" fill="#fff6a0" opacity=".3" class="glow"/><image href="img/lamp.webp" x="820" y="320" width="170" height="300"/></g>`;
    const lamp = $('.lamp', front); let dark = false, night1 = 0, slept = false; const my = token;
    lamp.addEventListener('pointerdown', e => {
      e.preventDefault(); dark = !dark; const run = ++night1;
      night.setAttribute('opacity', dark ? .5 : 0); zzz.setAttribute('opacity', dark ? 1 : 0); setPos(zzz, 430, 190);
      $('.glow', lamp).style.display = dark ? 'none' : '';
      setDino(480, 405, 1, { sleep: dark });
      // Im Dunkeln liegt der Dino zugedeckt im Bett
      dino.style.visibility = dark ? 'hidden' : ''; $('.nap', props).style.display = dark ? '' : 'none'; [props.firstElementChild, front.firstElementChild].forEach(e => { e.style.display = dark ? 'none' : ''; });
      if (dark) { sfx.click(); say('Gute Nacht, kleiner Dino.'); later(() => { if (my === token && dark && run === night1) playMelody(WIEGENLIED, { bpm: 80, type: 'sine', vol: .1 }); }, 1500); later(() => { if (my === token && dark && run === night1 && !slept) { slept = true; finish('schlafen', 'Psst, der Dino schläft.'); } }, 9000); }
      else { stopMelody(); sfx.magic(); say('Guten Morgen!'); happy(); }
    });
    say('Der Dino ist müde. Tipp auf die Lampe!');
  }
  const SCENES = { essen: sceneEssen, aufraeumen: sceneAufraeumen, baden: sceneBaden, zaehne: sceneZaehne, schlafen: sceneSchlafen };
  const scrub = makeRub({ freq: 2400, vol: .1, wob: .4 }), water = makeRub({ freq: 1500, q: .4, vol: .13, wob: .3, hold: .16 }), brushS = makeRub({ freq: 3400, vol: .08, wob: .5 });
  // Dino streicheln: er kichert und wackelt
  dino.addEventListener('pointerdown', () => { if (mode === 'schlafen' || mode === 'baden' || mode === 'zaehne') return; happy(); sfx.magic(); say(pick(['Hihi, das kitzelt!', 'Hihihi!', 'Ich hab dich lieb!'])); });
  // Zimmer antippen: kleines Echo
  svg.addEventListener('pointerdown', e => { if (e.target.closest('.d-tool, .toy, .d-want, #d-dino, .lamp')) return; sfx.tap(); Confetti.spark(e.clientX, e.clientY, 5); });
  const cp = (x, y) => { const p = new DOMPoint(x, y).matrixTransform(svg.getScreenCTM()); return [p.x, p.y]; };
  function hint() {
    if (!front) return null; const tools = $$('.d-tool', front);
    if (mode === 'essen') return { from: tray.children[0], to: cp(397, 280) };
    if (mode === 'aufraeumen') { const t = $('.toy:not(.into)', front); return t && { from: t, to: cp(820, 480) }; }
    if (mode === 'baden') { const dirty = $$('.spot', dino).find(s => +s.dataset.o > .05); return dirty ? { from: tools[0], to: cp(470 + +dirty.dataset.x, 425 + +dirty.dataset.y) } : { from: tools[1], to: cp(470, 300) }; }
    if (mode === 'zaehne') return { from: tools[0], to: cp(470, 400) };
    return $('.lamp', front);
  }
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
  registerScreen('dino', { hint, enter() { setMode(mode); }, leave() { clearScene(); } });
})();
