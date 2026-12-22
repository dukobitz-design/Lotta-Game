'use strict';
/* ================= Dino-Alltag: essen, aufräumen, baden, Zähne putzen, schlafen ================= */
(() => {
  const host = $('#d-scene'), tray = $('#d-tray'), acts = $('#d-acts');
  const KK = '#4a3560', G = '#7ad66b', GD = '#3f9a2c';
  const svg = svgEl('svg', { viewBox: '0 0 1000 700', preserveAspectRatio: 'xMidYMid meet', class: 'd-svg' });
  host.appendChild(svg);
  const DINO = `
    <path d="M-60 50Q-190 80-215 -20Q-160 35-75 5Z" fill="${G}" stroke="${GD}" stroke-width="5" stroke-linejoin="round"/>
    <g fill="#ffd23f" stroke="#e8a200" stroke-width="4" stroke-linejoin="round">${(() => { // Zacken wachsen aus dem Rücken und dem Hinterkopf
      const out = []; const z = (cx, cy, rx, ry, deg, h) => { const a = deg * Math.PI / 180, px = cx + Math.cos(a) * rx, py = cy + Math.sin(a) * ry, r = Math.atan2(Math.sin(a) / ry, Math.cos(a) / rx) * 180 / Math.PI; out.push(`<path transform="translate(${px} ${py}) rotate(${r})" d="M-12-20 ${h}-3Q${h + 5} 0 ${h} 3L-12 20z"/>`); };
      [172, 192, 212].forEach(d => z(0, 0, 98, 112, d, 30)); [178, 203, 228, 253].forEach(d => z(22, -150, 88, 72, d, 28)); return out.join(''); })()}</g>
    <ellipse cx="-45" cy="120" rx="36" ry="24" fill="${G}" stroke="${GD}" stroke-width="5"/><ellipse cx="50" cy="120" rx="36" ry="24" fill="${G}" stroke="${GD}" stroke-width="5"/><g fill="#fff6dc" stroke="${GD}" stroke-width="3">${[-66, -46, -26, 30, 50, 70].map(x => `<ellipse cx="${x}" cy="134" rx="7" ry="8"/>`).join('')}</g>
    <ellipse rx="98" ry="112" fill="${G}" stroke="${GD}" stroke-width="5"/>
    <ellipse cx="12" cy="22" rx="60" ry="80" fill="#e2f8d6"/>
    <path d="M-30 0h80M-36 30h92M-30 60h80" stroke="#c4ebb3" stroke-width="5" stroke-linecap="round"/>
    <ellipse cx="-88" cy="10" rx="18" ry="36" fill="${G}" stroke="${GD}" stroke-width="5" transform="rotate(25 -88 10)"/>
    <ellipse cx="98" cy="0" rx="18" ry="36" fill="${G}" stroke="${GD}" stroke-width="5" transform="rotate(-30 98 0)"/>
    <g class="d-dirt"></g>
    <ellipse cx="22" cy="-150" rx="88" ry="72" fill="${G}" stroke="${GD}" stroke-width="5"/>
    <g class="d-eyes-open"><circle cx="-10" cy="-168" r="19" fill="#fff" stroke="${KK}" stroke-width="3"/><circle cx="54" cy="-168" r="19" fill="#fff" stroke="${KK}" stroke-width="3"/><circle cx="-5" cy="-165" r="9" fill="${KK}"/><circle cx="59" cy="-165" r="9" fill="${KK}"/><circle cx="-2" cy="-169" r="3" fill="#fff"/><circle cx="62" cy="-169" r="3" fill="#fff"/></g>
    <g class="d-eyes-closed" style="display:none"><path d="M-26-165q16 12 32 0M38-165q16 12 32 0" stroke="${KK}" stroke-width="5" fill="none" stroke-linecap="round"/></g>
    <circle cx="-38" cy="-128" r="13" fill="#ff8fab" opacity=".7"/><circle cx="84" cy="-128" r="13" fill="#ff8fab" opacity=".7"/>
    <path class="d-mouth-closed" d="M0-118Q22-98 46-118" stroke="${KK}" stroke-width="5" fill="none" stroke-linecap="round"/>
    <g class="d-mouth-open" style="display:none"><ellipse cx="23" cy="-110" rx="34" ry="24" fill="#a3263f" stroke="${KK}" stroke-width="4"/><ellipse cx="23" cy="-98" rx="18" ry="9" fill="#ff8fab"/></g>
    <g class="d-teeth" style="display:none"><ellipse cx="23" cy="-105" rx="58" ry="36" fill="#a3263f" stroke="${KK}" stroke-width="5"/><ellipse cx="23" cy="-88" rx="30" ry="12" fill="#ff8fab"/>
      <g fill="#fff" stroke="#ccc" stroke-width="2">${[-25, -5, 15, 35, 55, 72].map((x, i) => `<rect x="${x - 2 - (i === 5 ? 6 : 0)}" y="-140" width="18" height="20" rx="5"/>`).join('')}</g>
      <g class="d-plaque">${[-20, 0, 22, 42, 62].map(x => `<circle cx="${x + 5}" cy="-130" r="8" fill="#c9a227" opacity=".85"/>`).join('')}</g></g>`;
  svg.innerHTML = `
    <defs><linearGradient id="dwall" gradientUnits="userSpaceOnUse" x1="0" y1="-200" x2="0" y2="560"><stop offset="0" stop-color="#fff1d6"/><stop offset="1" stop-color="#ffdcb8"/></linearGradient><pattern id="ddots" width="130" height="130" patternUnits="userSpaceOnUse"><path d="M40 60C24 48 26 36 34 34q4 0 6 5 2-5 6-5c8 2 10 14-6 26z" fill="#ffb3cf"/><circle cx="105" cy="105" r="7" fill="#ffd98a"/></pattern></defs>
    <rect x="-1000" y="-1000" width="3000" height="2000" fill="url(#dwall)"/>
    <rect x="-1000" y="-1000" width="3000" height="1560" fill="url(#ddots)" opacity=".45"/>
    <g stroke="#4a3560" stroke-width="5"><rect x="560" y="80" width="90" height="110" rx="10" fill="#fff"/><path d="M605 168c-34-24-36-46-22-52 10-4 18 2 22 10 4-8 12-14 22-10 14 6 12 28-22 52z" fill="#ff8fc3" stroke-width="4"/></g>
    <rect x="690" y="70" width="200" height="170" rx="16" fill="#bfe9ff" stroke="${KK}" stroke-width="6"/><circle cx="850" cy="110" r="18" fill="#ffd23f"/><path d="M693 214q50-34 98-10t96-8v28q0 13-13 13H706q-13 0-13-13z" fill="#8ad46f"/><path d="M790 70v170M690 155h200" stroke="${KK}" stroke-width="6"/><path d="M668 58h244" stroke="#a8672f" stroke-width="10" stroke-linecap="round"/><g fill="#ff8fc3" stroke="#e0559a" stroke-width="4"><path d="M676 60q64 70 6 190h-26q26-90-6-190zM904 60q-64 70-6 190h26q-26-90 6-190z"/></g>
    <rect x="-1000" y="545" width="3000" height="1500" fill="#e8c39e"/><path d="M-1000 600h3000M-1000 670h3000M-1000 760h3000M-1000 870h3000" stroke="#d9ae84" stroke-width="4"/><rect x="-1000" y="532" width="3000" height="18" fill="#fff8ec" stroke="#c99a6b" stroke-width="4"/><ellipse cx="420" cy="650" rx="360" ry="52" fill="#c9a7f5"/><ellipse cx="420" cy="650" rx="310" ry="40" fill="none" stroke="#fff" stroke-width="5" stroke-dasharray="2 20" stroke-linecap="round"/>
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
    apfel: { n: 'Apfel', svg: '<path d="M0-22C-15-34-38-28-38 0c0 26 20 42 38 36 18 6 38-10 38-36 0-28-23-34-38-22z" fill="#ff4d5e" stroke="#c81e3a" stroke-width="4"/><path d="M0-22c0-10 3-17 9-22" stroke="#7a4a1e" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M6-34c8-9 20-8 24-4-7 8-17 9-24 4z" fill="#5cc251"/>' },
    banane: { n: 'Banane', svg: '<path d="M-36-20c4 40 44 56 74 30-30 10-58-2-66-34z" fill="#ffe066" stroke="#c98a00" stroke-width="4" stroke-linejoin="round"/><path d="M-38-22l-4-8" stroke="#7a4a1e" stroke-width="6" stroke-linecap="round"/>' },
    karotte: { n: 'Karotte', svg: '<path d="M-10-26 34 34-26-14z" fill="#ff8c1a" stroke="#d96b00" stroke-width="4" stroke-linejoin="round"/><path d="M-18-20l-14-18M-14-24l-4-20M-22-16l-20-6" stroke="#5cc251" stroke-width="6" stroke-linecap="round"/>' },
    brokkoli: { n: 'Brokkoli', svg: '<path d="M-8 6h16l4 32H-12z" fill="#a8e08f" stroke="#3f9a2c" stroke-width="4"/><circle cx="-18" cy="-8" r="16" fill="#43b04a" stroke="#2a7a30" stroke-width="3"/><circle cx="16" cy="-8" r="16" fill="#43b04a" stroke="#2a7a30" stroke-width="3"/><circle cy="-24" r="18" fill="#4fc057" stroke="#2a7a30" stroke-width="3"/>' },
    kuchen: { n: 'Kuchen', svg: '<path d="M-38 30V-6L30-30v60z" fill="#ffd6a5" stroke="#c98a4b" stroke-width="4" stroke-linejoin="round"/><path d="M-38-6L30-30l8 10v50h-8" fill="#f4b67a" stroke="#c98a4b" stroke-width="4" stroke-linejoin="round"/><path d="M-38 8 30-16" stroke="#ff8fc3" stroke-width="7"/><circle cx="2" cy="-30" r="9" fill="#ff3b3b"/>' },
    erdbeere: { n: 'Erdbeere', svg: '<path d="M0 36C-26 22-34-2-26-16c6-10 20-10 26-4 6-6 20-6 26 4 8 14 0 38-26 52z" fill="#ff4d6d" stroke="#c81e3a" stroke-width="4"/><path d="M-20-18l10-14 10 10 10-10 10 14-20-4z" fill="#6cc551" stroke="#3f9a2c" stroke-width="3"/>' },
    milch: { n: 'Milch', svg: '<path d="M-20-30h40l-4 64h-32z" fill="#fff" stroke="#7cc6ff" stroke-width="4" stroke-linejoin="round"/><path d="M-18-8h36l-3 42h-30z" fill="#f2f8ff"/><path d="M-20-30h40" stroke="#7cc6ff" stroke-width="6"/>' }
  };
  const TOYS = [
    { n: 'Ball', svg: '<circle r="34" fill="#4cc9f0" stroke="#1a8fb5" stroke-width="4"/><path d="M-32-8q32 16 64 0M-30 14q30-12 60 0" stroke="#fff" stroke-width="7" fill="none"/>' },
    { n: 'Teddy', svg: '<circle cx="-22" cy="-34" r="13" fill="#c98a4b" stroke="#7a4a1e" stroke-width="3"/><circle cx="22" cy="-34" r="13" fill="#c98a4b" stroke="#7a4a1e" stroke-width="3"/><ellipse cy="18" rx="28" ry="26" fill="#c98a4b" stroke="#7a4a1e" stroke-width="3"/><circle cy="-18" r="27" fill="#d9a066" stroke="#7a4a1e" stroke-width="3"/><circle cx="-9" cy="-22" r="4" fill="#4a3560"/><circle cx="9" cy="-22" r="4" fill="#4a3560"/><ellipse cy="-10" rx="9" ry="6" fill="#f4d3b0"/><circle cy="-12" r="3" fill="#4a3560"/>' },
    { n: 'Baustein', svg: '<rect x="-34" y="-18" width="68" height="40" rx="6" fill="#ff5d8f" stroke="#d6336c" stroke-width="4"/><rect x="-26" y="-30" width="18" height="14" rx="4" fill="#ff5d8f" stroke="#d6336c" stroke-width="4"/><rect x="8" y="-30" width="18" height="14" rx="4" fill="#ff5d8f" stroke="#d6336c" stroke-width="4"/>' },
    { n: 'Auto', svg: '<path d="M-40 14v-16q2-8 12-10l14-18h28l14 18q14 2 14 12v14z" fill="#ffd23f" stroke="#c98a00" stroke-width="4" stroke-linejoin="round"/><circle cx="-22" cy="16" r="11" fill="#444" stroke="#222" stroke-width="3"/><circle cx="24" cy="16" r="11" fill="#444" stroke="#222" stroke-width="3"/><path d="M-10-26h12v14h-20zM8-26h8l10 14H8z" fill="#bfe9ff"/>' },
    { n: 'Puppe', svg: '<circle cy="-20" r="18" fill="#ffd8b8" stroke="#4a3560" stroke-width="3"/><path d="M-20-24q0-24 20-24t20 24q-6-12-20-12t-20 12z" fill="#ffd23f" stroke="#4a3560" stroke-width="3"/><path d="M-16 0h32l10 36h-52z" fill="#c77dff" stroke="#4a3560" stroke-width="3" stroke-linejoin="round"/><circle cx="-6" cy="-20" r="3" fill="#4a3560"/><circle cx="6" cy="-20" r="3" fill="#4a3560"/>' },
    { n: 'Buch', svg: '<path d="M-36-24h32q4 0 4 4v48q0-4-4-4h-32z" fill="#6cc551" stroke="#3f9a2c" stroke-width="4" stroke-linejoin="round"/><path d="M36-24H4q-4 0-4 4v48q0-4 4-4h32z" fill="#8ad97a" stroke="#3f9a2c" stroke-width="4" stroke-linejoin="round"/>' }
  ];
  const BUBBLE = '<circle r="16" fill="#fff" opacity=".9" stroke="#bfe9ff" stroke-width="3"/><circle cx="-5" cy="-5" r="4" fill="#bfe9ff"/>';

  function setDino(x, y, s, opts = {}) {
    dino.dataset.s = s; setPos(dino, x, y);
    part('.d-mouth-closed').style.display = opts.mouth === 'teeth' || opts.mouth === 'open' ? 'none' : '';
    part('.d-mouth-open').style.display = opts.mouth === 'open' ? '' : 'none';
    part('.d-teeth').style.display = opts.mouth === 'teeth' ? '' : 'none';
    part('.d-eyes-open').style.display = opts.sleep ? 'none' : '';
    part('.d-eyes-closed').style.display = opts.sleep ? '' : 'none';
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
        const mouth = () => { const s = 1.15; return [330 + 23 * s, 420 - 110 * s]; };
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
    setDino(470, 470, 1);
    const dirt = part('.d-dirt'); dirt.innerHTML = '';
    const spots = [[-50, -20], [40, 40], [-20, 70], [70, -30], [10, -170], [-40, -140], [60, -190]];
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
      const dx = (x - 470), dy = (y - 470);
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
    setDino(470, 720, 2.3, { mouth: 'teeth' });
    const plaque = $$('.d-plaque circle', dino); plaque.forEach(c => { c.dataset.o = .85; c.setAttribute('opacity', .85); });
    const foam = svgEl('g'); front.appendChild(foam);
    const my = token; let doneFlag = false;
    makeTool(`<rect x="-10" y="-12" width="150" height="24" rx="12" fill="#ff8fc3" stroke="#e0559a" stroke-width="5"/><rect x="-60" y="-30" width="56" height="22" rx="6" fill="#fff" stroke="#7cc6ff" stroke-width="4"/><path d="M-56-30v-12M-44-30v-12M-32-30v-12M-20-30v-12" stroke="#7cc6ff" stroke-width="5"/>`, 840, 640, (x, y) => {
      plaque.forEach((c, i) => {
        // Zahn-Positionen in Bildkoordinaten
        const s = 2.3, cx = 470 + (+c.getAttribute('cx')) * s, cy = 720 + (+c.getAttribute('cy')) * s;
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
        setTimeout(() => { if (my === token) { setDino(470, 720, 2.3, { mouth: 'teeth' }); finish('zaehne', 'Strahlend weiße Zähne!'); } }, 300);
      }
    });
    say('Putz dem Dino die Zähne! Schrubb die gelben Flecken weg.');
  }
  /* ---- Schlafen ---- */
  const WIEGENLIED = [['E4', .5], ['E4', .5], ['G4', 2], ['E4', .5], ['E4', .5], ['G4', 2], ['E4', .5], ['G4', .5], ['C5', 1], ['B4', 1.5], ['A4', .5], ['A4', 1], ['G4', 1], ['D4', .5], ['E4', .5], ['F4', 1], ['D4', 1], ['D4', .5], ['E4', .5], ['F4', 2]];
  function sceneSchlafen() {
    setDino(480, 450, 1);
    props.innerHTML = `<rect x="200" y="440" width="600" height="150" rx="30" fill="#c77dff" stroke="${KK}" stroke-width="6"/><rect x="170" y="330" width="60" height="300" rx="20" fill="#a86d34" stroke="${KK}" stroke-width="6"/><rect x="770" y="380" width="60" height="250" rx="20" fill="#a86d34" stroke="${KK}" stroke-width="6"/><ellipse cx="420" cy="300" rx="90" ry="40" fill="#fff" stroke="${KK}" stroke-width="5"/>`;
    front.innerHTML = `<path d="M230 470q260-40 540 0v120H230z" fill="#ff8fc3" stroke="${KK}" stroke-width="6"/><g fill="#fff" opacity=".7">${[300, 420, 540, 660].map(x => `<circle cx="${x}" cy="530" r="12"/>`).join('')}</g>
      <g class="lamp" style="cursor:pointer"><rect x="880" y="420" width="16" height="190" fill="${KK}"/><path d="M840 420h96l-24-80h-48z" fill="#ffe066" stroke="${KK}" stroke-width="5" stroke-linejoin="round"/><ellipse cx="888" cy="612" rx="44" ry="12" fill="${KK}"/><circle cx="888" cy="440" r="70" fill="#fff6a0" opacity=".25" class="glow"/></g>`;
    const lamp = $('.lamp', front); let dark = false; const my = token;
    lamp.addEventListener('pointerdown', e => {
      e.preventDefault(); dark = !dark;
      night.setAttribute('opacity', dark ? .72 : 0); zzz.setAttribute('opacity', dark ? 1 : 0); setPos(zzz, 600, 250);
      $('.glow', lamp).style.display = dark ? 'none' : '';
      setDino(480, 450, 1, { sleep: dark });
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
