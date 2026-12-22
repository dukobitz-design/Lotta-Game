'use strict';
/* ================= Friseursalon: waschen, schneiden, föhnen, färben, schminken ================= */
(() => {
  const host = $('#f-scene'), toolsEl = $('#f-tools'), colorsEl = $('#f-colors');
  const KK = '#4a3560';
  const svg = svgEl('svg', { viewBox: '0 0 1000 700', preserveAspectRatio: 'xMidYMid meet', class: 'f-svg' });
  host.appendChild(svg);
  const SKINS = ['#ffe0c7', '#f5c9a3', '#e0a87e', '#b97a52', '#8a5636'];
  const HAIRS = ['#ffd84d', '#8d5524', '#3b2a20', '#e8743b', '#222222', '#c9a26b'];
  const COLORS = ['#ff5d8f', '#e63946', '#ff8c1a', '#ffd23f', '#6cc551', '#2bb3a3', '#4cc9f0', '#3d8bfd', '#9b5de5', '#c77dff', '#8d5524', '#222222'];
  const CX = 500, CY = 300, R = 125;
  svg.innerHTML = `
    <defs><linearGradient id="fwall" gradientUnits="userSpaceOnUse" x1="0" y1="-100" x2="1000" y2="800"><stop offset="0" stop-color="#ffe3f1"/><stop offset="1" stop-color="#e3d1ff"/></linearGradient>
      <radialGradient id="fmirror" cx=".4" cy=".35" r=".8"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#d6ecff"/></radialGradient></defs>
    <rect x="-1000" y="-1000" width="3000" height="3000" fill="url(#fwall)"/>
    <g opacity=".6">${Array.from({ length: 40 }, (_, i) => `<path d="${T.star(-650 + (i % 10) * 250 + (Math.floor(i / 10) % 2) * 125, -220 + Math.floor(i / 10) * 260, 13, 6)}" fill="#fff"/>`).join('')}</g>
    <ellipse cx="${CX}" cy="330" rx="330" ry="300" fill="url(#fmirror)" stroke="#ffd23f" stroke-width="18"/>
    <ellipse cx="${CX}" cy="330" rx="330" ry="300" fill="none" stroke="#e8a200" stroke-width="4"/>
    <g>${Array.from({ length: 14 }, (_, i) => { const a = Math.PI * (1.02 + i * .96 / 13); return `<circle class="f-bulb" style="animation-delay:${(i % 3) * .4}s" cx="${CX + Math.cos(a) * 352}" cy="${330 + Math.sin(a) * 322}" r="13" fill="#fff6c9" stroke="#ffb703" stroke-width="3"/>`; }).join('')}</g>
    <g id="f-hairback"></g>
    <path d="M${CX - 175} 1500V700q0-170 175-170t175 170V1500z" fill="#4cc9f0" stroke="${KK}" stroke-width="5"/>
    <path d="M${CX - 175} 1500V700q0-170 175-170t175 170V1500" fill="none" stroke="#fff" stroke-width="6" stroke-dasharray="2 24" opacity=".8"/>
    <rect id="f-neck" x="${CX - 32}" y="${CY + 105}" width="64" height="80" rx="20" stroke="${KK}" stroke-width="4"/>
    <ellipse id="f-face" cx="${CX}" cy="${CY}" rx="${R - 5}" ry="${R + 10}" stroke="${KK}" stroke-width="5"/>
    <ellipse id="f-earl" cx="${CX - R + 2}" cy="${CY + 10}" rx="20" ry="28" stroke="${KK}" stroke-width="4"/>
    <ellipse id="f-earr" cx="${CX + R - 2}" cy="${CY + 10}" rx="20" ry="28" stroke="${KK}" stroke-width="4"/>
    <g id="f-shadow" opacity="0"><ellipse cx="${CX - 42}" cy="${CY - 6}" rx="30" ry="18"/><ellipse cx="${CX + 42}" cy="${CY - 6}" rx="30" ry="18"/></g>
    <g><ellipse cx="${CX - 42}" cy="${CY + 8}" rx="20" ry="24" fill="#fff" stroke="${KK}" stroke-width="3"/><ellipse cx="${CX + 42}" cy="${CY + 8}" rx="20" ry="24" fill="#fff" stroke="${KK}" stroke-width="3"/>
      <circle id="f-iris1" cx="${CX - 40}" cy="${CY + 12}" r="12" fill="#4a90d9"/><circle id="f-iris2" cx="${CX + 44}" cy="${CY + 12}" r="12" fill="#4a90d9"/>
      <circle cx="${CX - 40}" cy="${CY + 12}" r="6" fill="${KK}"/><circle cx="${CX + 44}" cy="${CY + 12}" r="6" fill="${KK}"/><circle cx="${CX - 36}" cy="${CY + 6}" r="3.5" fill="#fff"/><circle cx="${CX + 48}" cy="${CY + 6}" r="3.5" fill="#fff"/>
      <path d="M${CX - 66} ${CY - 14}q10-14 26-12M${CX + 66} ${CY - 14}q-10-14-26-12" stroke="${KK}" stroke-width="4" fill="none" stroke-linecap="round"/>
      <path d="M${CX - 62} ${CY - 34}q22-12 40-4M${CX + 62} ${CY - 34}q-22-12-40-4" stroke="${KK}" stroke-width="6" fill="none" stroke-linecap="round" class="brows"/></g>
    <path d="M${CX} ${CY + 30}q-8 22 6 26" stroke="${KK}" stroke-width="4" fill="none" stroke-linecap="round"/>
    <g id="f-blush" opacity=".15"><circle cx="${CX - 72}" cy="${CY + 50}" r="22" fill="#ff5d8f"/><circle cx="${CX + 72}" cy="${CY + 50}" r="22" fill="#ff5d8f"/></g>
    <path id="f-lips" d="M${CX - 32} ${CY + 80}q16-14 32-4 16-10 32 4-14 26-32 26t-32-26z" fill="#e98a96" stroke="${KK}" stroke-width="4" stroke-linejoin="round"/>
    <path d="M${CX - 28} ${CY + 82}q28 10 56 0" stroke="${KK}" stroke-width="3" fill="none"/>
    <g id="f-hairfront"></g>
    <g pointer-events="none"><rect x="-1000" y="676" width="3000" height="1500" fill="#ffb3cf"/><rect x="-1000" y="664" width="3000" height="26" rx="8" fill="#fff" stroke="#f08bb5" stroke-width="4"/></g>
    <g id="f-foam"></g>
    <g id="f-acc"></g>
    <g id="f-fx"></g>
    <g id="f-cursor" pointer-events="none" opacity="0"></g>`;
  const back = $('#f-hairback', svg), frontH = $('#f-hairfront', svg), foam = $('#f-foam', svg), acc = $('#f-acc', svg), fx = $('#f-fx', svg), cursor = $('#f-cursor', svg);
  // Strähnen: links und rechts vom Gesicht
  let strands = [], cap = { col: HAIRS[0] }, curl = 0, skin = SKINS[0];
  function newClient() {
    skin = pick(SKINS); const hc = pick(HAIRS); curl = Math.random() < .3 ? .6 : 0;
    strands = [];
    const angs = [192, 204, 216, 228, 240, 252, 264, 276, 288, 300, 312, 324, 336, 348];
    angs.forEach((a, i) => {
      const r = a * Math.PI / 180, ax = CX + Math.cos(r) * (R - 10), ay = CY + Math.sin(r) * (R - 4);
      strands.push({ ax, ay, side: ax < CX ? -1 : 1, mid: Math.abs(ax - CX) < 60, L: rand(260, 360), col: hc, i });
    });
    cap.col = hc;
    $('#f-face', svg).setAttribute('fill', skin); $('#f-neck', svg).setAttribute('fill', skin);
    $('#f-earl', svg).setAttribute('fill', skin); $('#f-earr', svg).setAttribute('fill', skin);
    $('#f-lips', svg).setAttribute('fill', '#e98a96'); $('#f-blush', svg).setAttribute('opacity', .15); $('#f-shadow', svg).setAttribute('opacity', 0);
    const ic = pick(['#4a90d9', '#5cae5c', '#8d5524', '#6b4fa0']); $('#f-iris1', svg).setAttribute('fill', ic); $('#f-iris2', svg).setAttribute('fill', ic);
    foam.innerHTML = ''; acc.innerHTML = ''; fx.innerHTML = '';
    drawHair();
  }
  function strandPath(s) {
    // Mittlere Strähnen werden zum Pony und sind kurz
    if (s.mid) { const L = Math.min(s.L, 70); return `M${s.ax} ${s.ay}Q${s.ax + (s.ax - CX) * .3} ${s.ay + L * .6} ${s.ax + (s.ax - CX) * .2} ${s.ay + L}`; }
    const ox = s.side * (Math.abs(s.ax - CX) < 100 ? 70 : 40);
    const ex = s.ax + ox + s.side * 18, ey = s.ay + s.L;
    if (curl > .05) {
      let d = `M${s.ax} ${s.ay}`; const n = Math.max(2, Math.round(s.L / 55));
      for (let k = 1; k <= n; k++) {
        const t = k / n, x = s.ax + ox * Math.min(1, t * 2) + s.side * 18 * t, y = s.ay + s.L * t;
        d += ` Q${x + (k % 2 ? 1 : -1) * 40 * curl} ${y - s.L / n / 2} ${x} ${y}`;
      }
      return d;
    }
    return `M${s.ax} ${s.ay}C${s.ax + ox} ${s.ay + 40} ${s.ax + ox} ${s.ay + s.L * .5} ${ex} ${ey}`;
  }
  function strandAt(s, y) { // ungefähre x-Position einer Strähne bei Höhe y
    const t = clamp((y - s.ay) / Math.max(1, s.L), 0, 1);
    const ox = s.mid ? 0 : s.side * (Math.abs(s.ax - CX) < 100 ? 70 : 40);
    return s.ax + ox * Math.min(1, t * 2) + (s.mid ? 0 : s.side * 18 * t);
  }
  function drawHair() {
    const sw = 46;
    back.innerHTML = strands.filter(s => !s.mid).map(s => `<path d="${strandPath(s)}" stroke="${s.col}" stroke-width="${sw}" fill="none" stroke-linecap="round"/><path d="${strandPath(s)}" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round" opacity=".18" transform="translate(-8 0)"/>`).join('');
    frontH.innerHTML = `<path d="M${CX - R - 12} ${CY + 12}A${R + 12} ${R + 20} 0 0 1 ${CX + R + 12} ${CY + 12}Q${CX + R - 20} ${CY - 70} ${CX} ${CY - 92}Q${CX - R + 20} ${CY - 70} ${CX - R - 12} ${CY + 12}z" fill="${cap.col}" stroke="${shadeC(cap.col)}" stroke-width="4"/>`
      + strands.filter(s => s.mid).map(s => `<path d="${strandPath(s)}" stroke="${s.col}" stroke-width="40" fill="none" stroke-linecap="round"/>`).join('')
      + `<path d="M${CX - 70} ${CY - 100}q40-20 90-10" stroke="#fff" stroke-width="8" fill="none" opacity=".3" stroke-linecap="round"/>`;
  }
  function shadeC(hex) { const [r, g, b] = hexToRgb(hex); return `rgb(${r * .7 | 0},${g * .7 | 0},${b * .7 | 0})`; }

  /* ---- Werkzeuge ---- */
  const BUB = '<circle r="16" fill="#fff" opacity=".92" stroke="#cfe6fb" stroke-width="3"/><circle cx="-5" cy="-5" r="4" fill="#cfe6fb"/>';
  const TOOLS = {
    shampoo: { say: 'Haare waschen', svg: '<rect x="-22" y="-30" width="44" height="64" rx="12" fill="#ff8fc3" stroke="#4a3560" stroke-width="4"/><rect x="-10" y="-44" width="20" height="16" rx="4" fill="#fff" stroke="#4a3560" stroke-width="4"/><circle cx="0" cy="0" r="10" fill="#fff"/><g transform="translate(26 -40) scale(.6)">' + BUB + '</g>' },
    dusche: { say: 'Ausspülen', svg: '<path d="M10-40v26" stroke="#bcc8d8" stroke-width="10"/><path d="M-30-14a40 24 0 0 1 80 0z" fill="#bcc8d8" stroke="#4a3560" stroke-width="4"/><g fill="#4cc9f0"><circle cx="-14" cy="6" r="5"/><circle cx="10" cy="12" r="5"/><circle cx="34" cy="6" r="5"/><circle cx="-2" cy="26" r="4"/><circle cx="22" cy="28" r="4"/></g>' },
    schere: { say: 'Schneiden', svg: '<g stroke="#4a3560" stroke-width="4"><path d="M-6-4 34-36" stroke="#bcc8d8" stroke-width="10" stroke-linecap="round"/><path d="M-6 4 34 36" stroke="#bcc8d8" stroke-width="10" stroke-linecap="round"/><circle cx="-24" cy="-14" r="14" fill="#ff5d8f"/><circle cx="-24" cy="14" r="14" fill="#ff5d8f"/></g><circle cx="-24" cy="-14" r="6" fill="#fff"/><circle cx="-24" cy="14" r="6" fill="#fff"/>' },
    foehn: { say: 'Föhnen', svg: '<rect x="-36" y="-26" width="64" height="40" rx="20" fill="#c77dff" stroke="#4a3560" stroke-width="4"/><rect x="24" y="-18" width="18" height="24" rx="4" fill="#9b5de5" stroke="#4a3560" stroke-width="4"/><rect x="-24" y="8" width="20" height="38" rx="8" fill="#9b5de5" stroke="#4a3560" stroke-width="4"/><path d="M48-14h14M48-4h18M48 6h14" stroke="#4cc9f0" stroke-width="4" stroke-linecap="round"/>' },
    trank: { say: 'Zaubertrank: Haare wachsen', svg: '<path d="M-10-36h20v18l18 36a12 12 0 0 1-11 18h-34a12 12 0 0 1-11-18l18-36z" fill="#b8f2e6" stroke="#4a3560" stroke-width="4" stroke-linejoin="round"/><path d="M-22 10h44l6 12a12 12 0 0 1-11 14h-34a12 12 0 0 1-11-14z" fill="#9b5de5"/><rect x="-13" y="-44" width="26" height="10" rx="3" fill="#c98a4b" stroke="#4a3560" stroke-width="3"/><path d="M14-30l4-8 4 8 8 4-8 4-4 8-4-8-8-4z" fill="#ffd23f"/>' },
    farbe: { say: 'Haare färben', color: true, svg: '<rect x="-8" y="-4" width="16" height="46" rx="6" fill="#c98a4b" stroke="#4a3560" stroke-width="4"/><rect x="-14" y="-22" width="28" height="20" rx="4" fill="#bcc8d8" stroke="#4a3560" stroke-width="4"/><path d="M-14-22h28l-4-20h-20z" style="fill:var(--fc)" stroke="#4a3560" stroke-width="4" stroke-linejoin="round"/>' },
    lippen: { say: 'Lippenstift', color: true, svg: '<rect x="-16" y="0" width="32" height="40" rx="6" fill="#ffd23f" stroke="#4a3560" stroke-width="4"/><rect x="-12" y="-18" width="24" height="20" rx="3" fill="#fff" stroke="#4a3560" stroke-width="4"/><path d="M-10-18v-14l20-10v24z" style="fill:var(--fc)" stroke="#4a3560" stroke-width="4" stroke-linejoin="round"/>' },
    rouge: { say: 'Rouge', svg: '<rect x="-6" y="0" width="12" height="44" rx="5" fill="#c98a4b" stroke="#4a3560" stroke-width="4"/><ellipse cy="-14" rx="22" ry="22" fill="#ffb3cf" stroke="#4a3560" stroke-width="4"/><circle cx="-6" cy="-18" r="5" fill="#ff8fab"/><circle cx="8" cy="-10" r="5" fill="#ff8fab"/>' },
    lid: { say: 'Lidschatten', color: true, svg: '<rect x="-34" y="-22" width="68" height="44" rx="10" fill="#fff" stroke="#4a3560" stroke-width="4"/><circle cx="-14" cy="0" r="12" style="fill:var(--fc)"/><circle cx="14" cy="0" r="12" fill="#c77dff"/>' },
    schmuck: { say: 'Schmuck', svg: '<path d="M0 0c-14-22-40-18-34 0 6 16 34 0 34 0zM0 0c14-22 40-18 34 0-6 16-34 0-34 0z" fill="#ff5d8f" stroke="#4a3560" stroke-width="4"/><circle r="8" fill="#ffd23f" stroke="#4a3560" stroke-width="3"/>' },
    neu: { say: 'Neue Kundin', svg: '<circle r="34" fill="#ffe0c7" stroke="#4a3560" stroke-width="4"/><path d="M-34 0a34 34 0 0 1 68 0q-10-24-34-24t-34 24z" fill="#8d5524"/><circle cx="-12" cy="2" r="4" fill="#4a3560"/><circle cx="12" cy="2" r="4" fill="#4a3560"/><path d="M-10 14q10 8 20 0" stroke="#4a3560" stroke-width="3" fill="none"/><path d="M30-30l4-8 4 8 8 4-8 4-4 8-4-8-8-4z" fill="#ffd23f"/>' }
  };
  const ACCS = [
    `<path d="M0 0c-20-26-56-20-48 0 8 20 48 0 48 0zM0 0c20-26 56-20 48 0-8 20-48 0-48 0z" fill="#ff5d8f" stroke="${KK}" stroke-width="4"/><circle r="11" fill="#ffd23f" stroke="${KK}" stroke-width="3"/>`,
    `<path d="M-50 20L-56-30L-26 0L0-42L26 0L56-30L50 20Z" fill="#ffd23f" stroke="#e8a200" stroke-width="5" stroke-linejoin="round"/><circle cy="2" r="8" fill="#ff5d8f"/><circle cx="-30" cy="8" r="5" fill="#4cc9f0"/><circle cx="30" cy="8" r="5" fill="#6cc551"/>`,
    `<path d="${T.star(0, 0, 30, 13)}" fill="#ffd23f" stroke="#e8a200" stroke-width="4" stroke-linejoin="round"/>`,
    `<path d="M0 26C-30 6-32-10-22-20c8-8 18-4 22 4 4-8 14-12 22-4 10 10 8 26-22 46z" fill="#ff4d6d" stroke="#c81e3a" stroke-width="4"/>`,
    `<g>${[0, 60, 120, 180, 240, 300].map(a => `<circle cx="${Math.cos(a * Math.PI / 180) * 18}" cy="${Math.sin(a * Math.PI / 180) * 18}" r="14" fill="#c77dff" stroke="${KK}" stroke-width="3"/>`).join('')}<circle r="12" fill="#ffd23f" stroke="${KK}" stroke-width="3"/></g>`
  ];
  let tool = 'shampoo', color = COLORS[0], accIdx = 0;
  function setTool(t, still) {
    tool = t;
    $$('.f-tool', toolsEl).forEach(b => b.classList.toggle('sel', b.dataset.t === t));
    colorsEl.classList.toggle('show', !!TOOLS[t].color);
    cursor.innerHTML = `<g transform="scale(1.4)">${TOOLS[t].svg}</g>`;
    if (!still) say(TOOLS[t].say);
  }
  Object.entries(TOOLS).forEach(([k, t]) => {
    const b = document.createElement('button'); b.className = 'btn f-tool'; b.dataset.t = k; b.setAttribute('aria-label', t.say);
    b.innerHTML = `<svg class="ico" viewBox="-50 -50 100 100">${t.svg}</svg>`;
    b.addEventListener('click', () => {
      sfx.pop();
      if (k === 'trank') { grow(); return; }
      if (k === 'neu') { newClient(); say('Hallo, ich bin eine neue Kundin!'); sfx.magic(); return; }
      if (k === 'schmuck') { addAcc(); return; }
      setTool(k);
    });
    toolsEl.appendChild(b);
  });
  COLORS.forEach(c => {
    const b = document.createElement('button'); b.className = 'swatch small'; b.style.setProperty('--c', c);
    b.addEventListener('click', () => { color = c; svg.style.setProperty('--fc', c); host.style.setProperty('--fc', c); toolsEl.style.setProperty('--fc', c); $$('.swatch', colorsEl).forEach(x => x.classList.toggle('sel', x === b)); sfx.pop(); });
    colorsEl.appendChild(b);
  });
  colorsEl.firstChild.classList.add('sel'); svg.style.setProperty('--fc', color); toolsEl.style.setProperty('--fc', color);

  function grow() {
    sfx.magic(); say('Zauberei! Die Haare wachsen!');
    const start = strands.map(s => s.L), target = strands.map(() => rand(300, 380)), t0 = performance.now();
    const step = now => {
      const t = Math.min(1, (now - t0) / 1200);
      strands.forEach((s, i) => s.L = start[i] + (target[i] - start[i]) * (1 - Math.pow(1 - t, 3)));
      drawHair(); if (t < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
    for (let i = 0; i < 12; i++) sparkle(CX + rand(-200, 200), CY + rand(-140, 260));
  }
  function sparkle(x, y) {
    const g = svgEl('g', { class: 'f-spark' }, `<path d="${T.star(0, 0, 16, 6, 4)}" fill="#ffd23f"/>`); fx.appendChild(g); setPos(g, x, y);
    setTimeout(() => g.remove(), 900);
  }
  function addAcc() {
    const g = svgEl('g', { class: 'f-accitem' }, ACCS[accIdx++ % ACCS.length]); acc.appendChild(g);
    setPos(g, CX + rand(-90, 90), CY - 120 + rand(-20, 20)); sfx.magic(); say('Schön!');
    g.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); startSvgDrag(svg, g, e, { bounds: [40, 40, 960, 660], onDrop: () => sfx.snap(), onTap: () => { g.remove(); sfx.poof(); } }); });
  }
  /* ---- Mit dem Werkzeug über den Kopf reiben ---- */
  let active = null, lastSnip = 0, lastSay = 0;
  function apply(x, y) {
    const hx = x - 20, hy = y - 20; // Spitze des Werkzeugs
    if (tool === 'shampoo') {
      if (onHair(hx, hy) && foam.children.length < 60 && Math.random() < .55) { const b = svgEl('g', {}, BUB); b.dataset.s = .6 + Math.random(); setPos(b, hx + rand(-30, 30), hy + rand(-30, 30)); foam.appendChild(b); tone([rand(800, 1200)], { dur: .04, vol: .035 }); }
    } else if (tool === 'dusche') {
      [...foam.children].forEach(b => { if (Math.hypot(+b.dataset.x - x, +b.dataset.y - (y + 40)) < 100) b.remove(); });
      if (Math.random() < .5) { const d = svgEl('g', { class: 'f-drop' }, '<path d="M0-10q8 12 0 18-8-6 0-18z" fill="#4cc9f0"/>'); fx.appendChild(d); setPos(d, x + rand(-30, 30), y + 30); setTimeout(() => d.remove(), 600); }
      if (!foam.children.length && Date.now() - lastSay > 4000 && active && active.hadFoam) { lastSay = Date.now(); say('Sauber und frisch!'); active.hadFoam = false; }
    } else if (tool === 'schere') {
      strands.forEach(s => {
        if (s.mid) { if (Math.abs(hx - s.ax) < 30 && hy > s.ay + 20 && hy < s.ay + Math.min(70, s.L)) { s.L = Math.max(24, hy - s.ay); snip(hx, hy, s.col); } return; }
        if (hy > s.ay + 60 && hy < s.ay + s.L - 15 && Math.abs(strandAt(s, hy) - hx) < 34) { s.L = hy - s.ay; snip(hx, hy, s.col); }
      });
    } else if (tool === 'foehn') {
      if (onHair(hx + 40, hy)) { curl = Math.min(1, curl + .02); drawHair(); }
      if (Math.random() < .3) { const w = svgEl('g', { class: 'f-wind' }, '<path d="M0 0q20-10 40 0t40 0" stroke="#7cc6ff" stroke-width="5" fill="none" stroke-linecap="round"/>'); fx.appendChild(w); setPos(w, x + 50, y + rand(-20, 20)); setTimeout(() => w.remove(), 500); tone([rand(150, 220)], { dur: .05, vol: .02, type: 'sawtooth' }); }
      [...foam.children].forEach(b => { if (Math.hypot(+b.dataset.x - x - 60, +b.dataset.y - y) < 80) b.remove(); });
    } else if (tool === 'farbe') {
      let hit = false;
      strands.forEach(s => {
        const near = s.mid ? (Math.abs(hx - s.ax) < 30 && hy > s.ay - 10 && hy < s.ay + Math.min(70, s.L) + 10) : (hy > s.ay - 10 && hy < s.ay + s.L + 15 && Math.abs(strandAt(s, hy) - hx) < 34);
        if (near && s.col !== color) { s.col = color; hit = true; }
      });
      if (Math.hypot(hx - CX, hy - (CY - 60)) < R + 10 && hy < CY - 10 && cap.col !== color) { cap.col = color; hit = true; }
      if (hit) { drawHair(); sfx.magic(); }
    } else if (tool === 'lippen') {
      if (Math.hypot(hx - CX, hy - (CY + 86)) < 45) { $('#f-lips', svg).setAttribute('fill', color); if (Date.now() - lastSay > 2500) { lastSay = Date.now(); say('Schöne Lippen!'); sfx.magic(); } }
    } else if (tool === 'rouge') {
      if (Math.hypot(Math.abs(hx - CX) - 72, hy - (CY + 50)) < 40) { const b = $('#f-blush', svg); b.setAttribute('opacity', Math.min(.75, +b.getAttribute('opacity') + .03)); }
    } else if (tool === 'lid') {
      if (Math.hypot(Math.abs(hx - CX) - 42, hy - (CY - 6)) < 36) { const sh = $('#f-shadow', svg); sh.setAttribute('fill', color); sh.setAttribute('opacity', Math.min(.8, +sh.getAttribute('opacity') + .05)); }
    }
  }
  function snip(x, y, col) {
    const now = Date.now(); drawHair();
    if (now - lastSnip > 120) { lastSnip = now; tone([1400, 1700], { dur: .03, type: 'square', vol: .05, gap: .04 }); }
    const g = svgEl('g', { class: 'f-fall' }, `<path d="M0 0q10 20 0 40" stroke="${col}" stroke-width="14" fill="none" stroke-linecap="round"/>`); fx.appendChild(g); setPos(g, x, y);
    setTimeout(() => g.remove(), 900);
  }
  function onHair(x, y) {
    if (Math.hypot(x - CX, y - (CY - 40)) < R + 30 && y < CY + 20) return true;
    return strands.some(s => y > s.ay - 10 && y < s.ay + s.L + 20 && Math.abs(strandAt(s, y) - x) < 40);
  }
  svg.addEventListener('pointerdown', e => {
    if (e.target.closest('.f-accitem')) return;
    e.preventDefault(); if (active) return;
    active = { pid: e.pointerId, hadFoam: foam.children.length > 0 };
    try { svg.setPointerCapture(e.pointerId); } catch (_) {}
    const p = svgPt(svg, e.clientX, e.clientY - 50);
    cursor.setAttribute('opacity', 1); setPos(cursor, p.x, p.y); apply(p.x, p.y);
  });
  svg.addEventListener('pointermove', e => {
    if (!active || e.pointerId !== active.pid) return;
    if (tool !== 'dusche' && foam.children.length) active.hadFoam = true;
    const p = svgPt(svg, e.clientX, e.clientY - 50);
    setPos(cursor, p.x, p.y); apply(p.x, p.y);
  });
  const end = e => { if (!active || e.pointerId !== active.pid) return; active = null; cursor.setAttribute('opacity', 0); };
  svg.addEventListener('pointerup', end); svg.addEventListener('pointercancel', end);

  newClient(); setTool('shampoo', true);
  registerScreen('friseur', { enter() { setTimeout(() => say('Hallo im Friseursalon! Womit fangen wir an?'), 400); } });
})();
