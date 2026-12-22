'use strict';
/* ================= Friseursalon: waschen, schneiden, föhnen, färben, schminken ================= */
(() => {
  const host = $('#f-scene'), toolsEl = $('#f-tools'), colorsEl = $('#f-colors');
  const KK = '#4a3560';
  const svg = svgEl('svg', { viewBox: '0 0 1000 700', preserveAspectRatio: 'xMidYMid meet', class: 'f-svg' });
  host.appendChild(svg); fitScene(svg);
  const SKINS = ['#ffe0c7', '#f5c9a3', '#e0a87e', '#b97a52', '#8a5636'];
  const HAIRS = ['#ffd84d', '#8d5524', '#3b2a20', '#e8743b', '#222222', '#c9a26b'];
  const COLORS = ['#ff5d8f', '#e63946', '#ff8c1a', '#ffd23f', '#6cc551', '#2bb3a3', '#4cc9f0', '#3d8bfd', '#9b5de5', '#c77dff', '#8d5524', '#222222'];
  const CX = 500, CY = 366, R = 138, HY = 330, BANG = 100;   // CY = Augenhöhe minus 10, HY = Mitte des Oberkopfs
  // Hautfarbe der gemalten Kundin ändern
  const skinned = {};
  function tintSkin(hex, n = 'salon-girl') {
    const key = hex + n; if (skinned[key]) return skinned[key]; const im = spr(n); if (!im.complete || !im.naturalWidth) return null;
    const c = document.createElement('canvas'); c.width = im.naturalWidth; c.height = im.naturalHeight; const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(im, 0, 0);
    if (hex !== SKINS[0]) try {
      const d = x.getImageData(0, 0, c.width, c.height), p = d.data, t = hexToRgb(hex), f = [t[0] / 255, t[1] / 224, t[2] / 199];
      for (let i = 0; i < p.length; i += 4) { if (!p[i + 3]) continue; const m = Math.max(0, Math.min(1, ((p[i] - p[i + 2]) / (p[i] || 1) - .05) / .1)); if (m) for (let k = 0; k < 3; k++) p[i + k] *= 1 - m + m * f[k]; }
      x.putImageData(d, 0, 0);
    } catch (e) {}
    return skinned[key] = c;
  }
  svg.innerHTML = `
    <defs><linearGradient id="fwall" gradientUnits="userSpaceOnUse" x1="0" y1="-100" x2="1000" y2="800"><stop offset="0" stop-color="#ffe3f1"/><stop offset="1" stop-color="#e3d1ff"/></linearGradient>
      <radialGradient id="fmirror" cx=".4" cy=".35" r=".8"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#d6ecff"/></radialGradient><radialGradient id="fblush"><stop offset="0" stop-color="#ff6f9f"/><stop offset="1" stop-color="#ff6f9f" stop-opacity="0"/></radialGradient></defs>
    <image href="img/salon.webp" x="-350" y="-330" width="1700" height="1275"/><image href="img/salon-oben.webp" x="-350" y="-1604" width="1700" height="1275"/><g><rect x="-350" y="-372" width="1700" height="46" fill="#fff4f8"/><rect x="-350" y="-372" width="1700" height="10" fill="#f3b9cd"/><rect x="-350" y="-334" width="1700" height="8" fill="#e79ab6"/></g>${[180, 500, 820].map((x, i) => `<g transform="translate(${x} ${i === 1 ? -560 : -640})"><path d="M0-900V0" stroke="#d9a066" stroke-width="7"/><ellipse cy="110" rx="92" ry="74" fill="#fff6c9" opacity=".4"/><path d="M-78 74Q-70 0 0 0T78 74z" fill="${i === 1 ? '#ffd23f' : '#ff8fc3'}" stroke="#fff" stroke-width="8" stroke-linejoin="round"/><circle cy="86" r="26" fill="#fffbe0"/></g>`).join('')}
    <ellipse cx="${CX}" cy="330" rx="330" ry="300" fill="url(#fmirror)" stroke="#ffd23f" stroke-width="18"/>
    <ellipse cx="${CX}" cy="330" rx="330" ry="300" fill="none" stroke="#e8a200" stroke-width="4"/>
    <g>${Array.from({ length: 14 }, (_, i) => { const a = Math.PI * (1.02 + i * .96 / 13); return `<circle class="f-bulb" style="animation-delay:${(i % 3) * .4}s" cx="${CX + Math.cos(a) * 352}" cy="${330 + Math.sin(a) * 322}" r="13" fill="#fff6c9" stroke="#ffb703" stroke-width="3"/>`; }).join('')}</g>
    <g id="f-hairback"></g>
    <g id="f-bust" transform="translate(246 164)"></g>
    <g id="f-shadow" opacity="0" style="mix-blend-mode:multiply">${[-66, 73].map(dx => `<path d="M${CX + dx - 43} ${CY + 4}q6-34 43-34t43 34q-13-23-43-23t-43 23z"/>`).join('')}</g>
    <g id="f-blush" opacity="0" style="mix-blend-mode:multiply" data-flat="1"><circle cx="${CX - 94}" cy="${CY + 68}" r="36" fill="url(#fblush)"/><circle cx="${CX + 94}" cy="${CY + 68}" r="36" fill="url(#fblush)"/></g>
    <path id="f-lips" d="M${CX - 38} ${CY + 94}q20 2 27 0 7-2 10 1 4-3 11-1 8 2 26 0-10 23-36 23t-38-23z" opacity="0" style="mix-blend-mode:multiply" stroke-linejoin="round" data-flat="1"/>
    <g id="f-hairfront"></g>
    <g pointer-events="none"><rect x="-1000" y="676" width="3000" height="1500" fill="#ffb3cf"/><rect x="-1000" y="664" width="3000" height="26" rx="8" fill="#fff" stroke="#f08bb5" stroke-width="4"/></g>
    <g id="f-foam"></g>
    <g id="f-acc"></g>
    <g id="f-fx"></g>
    <g id="f-cursor" pointer-events="none" opacity="0"></g>`;
  const back = $('#f-hairback', svg), frontH = $('#f-hairfront', svg), foam = $('#f-foam', svg), acc = $('#f-acc', svg), fx = $('#f-fx', svg), cursor = $('#f-cursor', svg);
  // Strähnen: links und rechts vom Gesicht
  let strands = [], cap = { col: HAIRS[0] }, curl = 0, skin = SKINS[0];
  // Gesicht: n = ruhig, c = Augen zu (Schaum, Wasser, Wind, Lidschatten), h = strahlt
  let face = 'n', faceT = 0;
  function mood(m, ms = 0) {
    const b = $('#f-bust', svg), on = $('.fm-' + m, b) ? m : 'n'; clearTimeout(faceT); face = on;
    $$('.fm', b).forEach(g => { g.style.display = g.classList.contains('fm-' + on) ? '' : 'none'; });
    $('#f-lips', svg).style.display = on === 'h' ? 'none' : '';
    if (ms) faceT = setTimeout(() => mood('n'), ms);
  }
  setInterval(() => { if (currentScreen === 'friseur' && face === 'n' && !calmMotion.matches && !document.hidden) mood('c', 130); }, 3900);
  function newClient() {
    skin = pick(SKINS); const hc = pick(HAIRS); curl = Math.random() < .3 ? .6 : 0;
    strands = [];
    const angs = [192, 204, 216, 228, 240, 252, 264, 276, 288, 300, 312, 324, 336, 348];
    angs.forEach((a, i) => {
      const r = a * Math.PI / 180, ax = CX + Math.cos(r) * (R - 10), ay = HY + Math.sin(r) * (R + 10);
      strands.push({ ax, ay, side: ax < CX ? -1 : 1, mid: Math.abs(ax - CX) < 66, L: rand(220, 300), col: hc, i });
    });
    cap.col = hc;
    const bust = $('#f-bust', svg), sk = skin; bust.innerHTML = `<g class="fm fm-n">${lateImage(() => tintSkin(sk), 500, 500)}</g>`;
    setTimeout(() => { if (sk === skin && !$('.fm-c', bust)) { bust.insertAdjacentHTML('beforeend', `<g class="fm fm-c" style="display:none">${lateImage(() => tintSkin(sk, 'salon-closed'), 500, 500)}</g>`); setTimeout(() => { if (sk === skin && !$('.fm-h', bust)) bust.insertAdjacentHTML('beforeend', `<g class="fm fm-h" style="display:none">${lateImage(() => tintSkin(sk, 'salon-happy'), 500, 500)}</g>`); }, 250); } }, 500);
    mood('n');
    $('#f-lips', svg).setAttribute('opacity', 0); $('#f-blush', svg).setAttribute('opacity', 0); $('#f-shadow', svg).setAttribute('opacity', 0);
    foam.innerHTML = ''; acc.innerHTML = ''; fx.innerHTML = '';
    drawHair();
  }
  function strandAt(s, y) { // ungefähre x-Position einer Strähne bei Höhe y
    const t = clamp((y - s.ay) / Math.max(1, s.L), 0, 1);
    const ox = s.mid ? 0 : s.side * (Math.abs(s.ax - CX) < 100 ? 70 : 40);
    return s.ax + ox * Math.min(1, t * 2) + (s.mid ? 0 : s.side * 18 * t);
  }
  // Eine Strähne ist ein Band mit vielen feinen Haaren: oben breit, unten schmal
  const mixC = (hex, k) => { const [r, g, b] = hexToRgb(hex), f = v => (k < 0 ? v * (1 + k) : v + (255 - v) * k) | 0; return `rgb(${f(r)},${f(g)},${f(b)})`; };
  const smooth = p => { let d = `M${p[0][0].toFixed(1)} ${p[0][1].toFixed(1)}`; for (let i = 1; i < p.length - 1; i++) d += `Q${p[i][0].toFixed(1)} ${p[i][1].toFixed(1)} ${((p[i][0] + p[i + 1][0]) / 2).toFixed(1)} ${((p[i][1] + p[i + 1][1]) / 2).toFixed(1)}`; const e = p[p.length - 1]; return d + `L${e[0].toFixed(1)} ${e[1].toFixed(1)}`; };
  function lock(s, w0, fine) {
    const L = s.mid ? Math.min(s.L, BANG) : s.L, n = s.mid ? 5 : Math.max(5, Math.round(L / 26)), ox = s.side * (Math.abs(s.ax - CX) < 100 ? 70 : 40), mid = [];
    if (s.mid) for (let k = 0; k <= n; k++) { const t = k / n, d = s.ax - CX, x0 = CX + 14 + d * .16, y0 = HY - 176, x1 = CX + d * 1.32 - 10 * Math.min(1, L / 60), y1 = s.ay + L + Math.abs(d) * .06 + (s.i * 5 % 3 - 1) * 5, qx = CX + d * 1.28, qy = HY - 168; mid.push([(1 - t) ** 2 * x0 + 2 * t * (1 - t) * qx + t * t * x1, (1 - t) ** 2 * y0 + 2 * t * (1 - t) * qy + t * t * y1]); }
    else for (let k = 0; k <= n; k++) { const t = k / n, wave = (Math.sin(t * L / 34 + s.i) * 17 * curl + Math.sin(t * L / 62 + s.i * .55) * 9 * (1 - curl)) * Math.min(1, t * 3); mid.push([s.ax + ox * (1 - (1 - t) ** 2) + (s.side * 30 + (s.i % 4 - 1.5) * 20) * t * t + wave, s.ay + (L + (s.i * 7 % 5 - 2) * 7 * Math.min(1, L / 160)) * t]); }
    const wd = t => w0 * (s.mid ? .22 + .78 * Math.sin(Math.min(1, t * 1.25) * Math.PI / 2) - .74 * t ** 4 : .74 + .26 * Math.sin(Math.min(1, t * 1.7) * Math.PI / 2) - .84 * t ** 5) / 2;
    const at = (k, u) => { const a = mid[Math.max(0, k - 1)], b = mid[Math.min(n, k + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, w = wd(k / n) * u; return [mid[k][0] + (b[1] - a[1]) / l * w, mid[k][1] - (b[0] - a[0]) / l * w]; };
    const le = [], ri = []; for (let k = 0; k <= n; k++) { le.push(at(k, -1)); ri.unshift(at(k, 1)); }
    const e = mid[n], shape = smooth(le) + `Q${(e[0] + s.side * 2).toFixed(1)} ${(e[1] + wd(1) * 1.1).toFixed(1)} ${ri[0][0].toFixed(1)} ${ri[0][1].toFixed(1)}` + smooth(ri).slice(1).replace(/^[\d.-]+ [\d.-]+/, '') + 'Z';
    let h = `<path d="${shape}" fill="${s.col}"/><path d="${shape}" fill="url(#f-${s.mid ? 'm' : 'l'}sh)"/>`;
    for (let i = 0; i < fine; i++) { const u = -.86 + 1.72 * i / (fine - 1), dark = (i + s.i) % 2, p = mid.map((_, k) => at(k, u)); if ((i * 7 + s.i) % 3 === 0) p.pop(); h += `<path d="${smooth(p)}" fill="none" stroke="${mixC(s.col, dark ? -.32 : .36)}" stroke-width="${dark ? 2 : 2.6}" opacity="${dark ? .34 : .34}" stroke-linecap="round"/>`; }
    return `<g data-flat="1">${h}</g>`;
  }
  const CAPD = `M${CX - R - 17} ${HY + 44}C${CX - R - 34} ${HY - 90} ${CX - 104} ${HY - 184} ${CX} ${HY - 184}S${CX + R + 34} ${HY - 90} ${CX + R + 17} ${HY + 44}Q${CX + R - 14} ${HY - 52} ${CX} ${HY - 92}Q${CX - R + 14} ${HY - 52} ${CX - R - 17} ${HY + 44}Z`;
  function capHair() {
    const c = cap.col, px = CX + 14, py = HY - 178; let h = '';
    for (let i = 0; i <= 40; i++) { const u = i / 20 - 1, ex = CX + u * (R + 14), ey = HY + 40 - 128 * Math.sqrt(1 - Math.min(1, u * u)) + 8, qx = CX + u * 186, qy = HY - 180 + 66 * u * u, dk = i % 2; h += `<path d="M${px + u * 10} ${py + Math.abs(u) * 3}Q${qx.toFixed(1)} ${qy.toFixed(1)} ${ex.toFixed(1)} ${ey.toFixed(1)}" stroke="${mixC(c, dk ? -.3 : .3)}" stroke-width="${1.8 + (i * 5 % 4) * .7}" opacity="${dk ? .36 : .34}"/>`; }
    return `<g data-flat="1"><path d="${CAPD}" fill="${c}"/><path d="${CAPD}" fill="url(#f-csh)"/><g clip-path="url(#f-ccl)" fill="none" stroke-linecap="round">${h}<path d="M${px} ${py - 4}Q${px - 3} ${py + 24} ${px + 3} ${py + 52}" stroke="${mixC(c, -.5)}" stroke-width="4" opacity=".55"/></g></g>`;
  }
  const HDEF = `<defs><linearGradient id="f-lsh" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2a1030" stop-opacity=".42"/><stop offset=".3" stop-color="#2a1030" stop-opacity=".06"/><stop offset=".55" stop-color="#fff" stop-opacity=".14"/><stop offset="1" stop-color="#2a1030" stop-opacity=".22"/></linearGradient><linearGradient id="f-msh" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2a1030" stop-opacity=".2"/><stop offset=".35" stop-color="#fff" stop-opacity=".2"/><stop offset=".6" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#2a1030" stop-opacity=".26"/></linearGradient><radialGradient id="f-csh" cx=".45" cy=".3" r=".8"><stop offset="0" stop-color="#fff" stop-opacity=".2"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#2a1030" stop-opacity=".34"/></radialGradient><clipPath id="f-ccl"><path d="${CAPD}"/></clipPath></defs>`;
  function drawHair() {
    const side = strands.filter(s => !s.mid).sort((a, b) => Math.abs(a.ax - CX) - Math.abs(b.ax - CX));
    back.innerHTML = HDEF + side.map(s => lock(s, 96, 12)).join('');
    const m = strands.filter(s => s.mid).sort((a, b) => Math.abs(b.ax - CX) - Math.abs(a.ax - CX));
    frontH.innerHTML = capHair() + m.map(s => lock(s, 66, 8)).join('')
      + `<g data-flat="1" clip-path="url(#f-ccl)" fill="none" stroke="#fff" pointer-events="none"><path d="M${CX - 112} ${HY - 82}Q${CX - 74} ${HY - 142} ${CX - 4} ${HY - 138}T${CX + 96} ${HY - 96}" stroke-width="20" stroke-dasharray="5 2 9 2 3 3 12 2 6 4 4 2" opacity=".13"/><path d="M${CX - 84} ${HY - 104}Q${CX - 54} ${HY - 140} ${CX} ${HY - 138}" stroke-width="10" stroke-dasharray="4 2 9 3 3 2" opacity=".2"/></g>`;
  }

  /* ---- Werkzeuge ---- */
  const BUB = '<circle r="16" fill="#fff" opacity=".92" stroke="#cfe6fb" stroke-width="3"/><circle cx="-5" cy="-5" r="4" fill="#cfe6fb"/>';
  const TOOLS = {
    shampoo: { say: 'Haare waschen', svg: '<image href="img/shampoo.webp" x="-26" y="-48" width="52" height="96"/>' },
    dusche: { say: 'Ausspülen', svg: '<image href="img/showerhead.webp" x="-46" y="-46" width="92" height="92"/>' },
    schere: { say: 'Schneiden', svg: '<image href="img/scissors.webp" x="-48" y="-34" width="96" height="68"/>' },
    foehn: { say: 'Föhnen', svg: '<image href="img/hairdryer.webp" x="-48" y="-46" width="96" height="92"/>' },
    trank: { say: 'Zaubertrank: Haare wachsen', svg: '<image href="img/potion.webp" x="-38" y="-48" width="76" height="96"/>' },
    farbe: { say: 'Haare färben', color: true, svg: '<image href="img/dyebrush.webp" x="-20" y="-48" width="40" height="96"/><path d="M-15.5-47.5h31v18h-31z" style="fill:var(--fc);mix-blend-mode:multiply"/>' },
    lippen: { say: 'Lippenstift', color: true, svg: '<image href="img/lipstick.webp" x="-15" y="-48" width="30" height="96"/><path d="M-7-18v-15q1-9 14-15 2 6 1 30z" style="fill:var(--fc);mix-blend-mode:multiply"/>' },
    rouge: { say: 'Rouge', svg: '<image href="img/powderbrush.webp" x="-24" y="-48" width="48" height="96"/>' },
    lid: { say: 'Lidschatten', color: true, svg: '<image href="img/eyeshadow.webp" x="-34" y="-48" width="68" height="96"/>' },
    schmuck: { say: 'Schmuck', svg: '<image href="img/bow.webp" x="-46" y="-46" width="92" height="92"/>' },
    neu: { say: 'Neue Kundin', svg: '<circle r="34" fill="#ffe0c7" stroke="#4a3560" stroke-width="4"/><path d="M-34 0a34 34 0 0 1 68 0q-10-24-34-24t-34 24z" fill="#8d5524"/><circle cx="-12" cy="2" r="4" fill="#4a3560"/><circle cx="12" cy="2" r="4" fill="#4a3560"/><path d="M-10 14q10 8 20 0" stroke="#4a3560" stroke-width="3" fill="none"/><path d="M30-30l4-8 4 8 8 4-8 4-4 8-4-8-8-4z" fill="#ffd23f"/>' }
  };
  const ACCS = [
    ...['bow', 'crown', 'star', 'heart', 'blossom'].map(n => `<image href="img/${n}.webp" x="-55" y="-55" width="110" height="110"/>`)
  ];
  let tool = 'shampoo', color = COLORS[0], accIdx = 0;
  function setTool(t, still) {
    tool = t;
    $$('.f-tool', toolsEl).forEach(b => b.classList.toggle('sel', b.dataset.t === t));
    colorsEl.classList.toggle('show', !!TOOLS[t].color);
    cursor.innerHTML = `<g transform="scale(1.4)">${TOOLS[t].svg}</g>`;
    if (!still) say(TOOLS[t].say);
  }
  let dirty = false;   // schon etwas frisiert? Dann vor „Neu“ einmal fragen
  svg.addEventListener('pointerdown', () => { dirty = true; });
  Object.entries(TOOLS).forEach(([k, t]) => {
    const b = document.createElement('button'); b.className = 'btn f-tool'; b.dataset.t = k; b.setAttribute('aria-label', t.say);
    b.innerHTML = `<svg class="ico" viewBox="-50 -50 100 100">${t.svg}</svg>`;
    b.addEventListener('click', () => {
      sfx.pop();
      if (k === 'trank') { grow(); return; }
      if (k === 'neu') { const neu = () => { newClient(); dirty = false; say('Hallo, ich bin eine neue Kundin!'); sfx.magic(); }; if (dirty) askNew('Eine neue Kundin?', neu); else neu(); return; }
      if (k === 'schmuck') { dirty = true; addAcc(); return; }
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
    sfx.magic(); say('Zauberei! Die Haare wachsen!'); mood('h', 2600);
    const start = strands.map(s => s.L), target = strands.map(() => rand(270, 330)), t0 = performance.now();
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
    later(() => g.remove(), 900);
  }
  function addAcc() {
    const g = svgEl('g', { class: 'f-accitem' }, ACCS[accIdx++ % ACCS.length]); acc.appendChild(g);
    const [dx, dy] = [[-104, -118], [0, -196], [112, -112], [-158, -14], [160, -10]][(accIdx - 1) % 5];   // jedes Schmuckstück hat seinen eigenen Platz
    setPos(g, CX + dx, HY + dy); sfx.magic(); say('Schön!'); mood('h', 2200);
    g.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); startSvgDrag(svg, g, e, { bounds: [40, 40, 960, 660], onDrop: () => sfx.snap(), onTap: () => { g.remove(); sfx.poof(); } }); });
  }
  /* ---- Mit dem Werkzeug über den Kopf reiben ---- */
  let active = null, lastSnip = 0, lastSay = 0, fp = [0, 0];
  const R_FOAM = makeRub({ freq: 2600, vol: .09, wob: .5 }), R_WATER = makeRub({ freq: 1500, q: .4, vol: .14, wob: .3, hold: .18 }), R_AIR = makeRub({ freq: 620, q: .5, vol: .2, wob: .1, hold: .2 }), R_BRUSH = makeRub({ freq: 1700, vol: .08, wob: .3 });
  function apply(x, y) {
    if (/shampoo|dusche|foehn|lid/.test(tool) && face !== 'h') mood('c', 700);
    const hx = x - 20, hy = y - 20; // Spitze des Werkzeugs
    if (tool === 'shampoo') {
      if (onHair(hx, hy)) R_FOAM.on(1);
      if (onHair(hx, hy) && foam.children.length < 60 && Math.hypot(hx - fp[0], hy - fp[1]) > 14) { fp = [hx, hy]; const b = svgEl('g', {}, BUB); b.dataset.s = .6 + Math.random(); setPos(b, hx + rand(-30, 30), hy + rand(-30, 30)); foam.appendChild(b); }
    } else if (tool === 'dusche') {
      R_WATER.on(1);
      [...foam.children].forEach(b => { if (Math.hypot(+b.dataset.x - x, +b.dataset.y - (y + 40)) < 100) b.remove(); });
      if (Math.random() < .5) { const d = svgEl('g', { class: 'f-drop' }, '<path d="M0-10q8 12 0 18-8-6 0-18z" fill="#4cc9f0"/>'); fx.appendChild(d); setPos(d, x + rand(-30, 30), y + 30); later(() => d.remove(), 600); }
      if (!foam.children.length && Date.now() - lastSay > 4000 && active && active.hadFoam) { lastSay = Date.now(); say('Sauber und frisch!'); mood('h', 2200); active.hadFoam = false; }
    } else if (tool === 'schere') {
      strands.forEach(s => {
        if (s.mid) { if (Math.abs(hx - s.ax) < 30 && hy > s.ay + 20 && hy < s.ay + Math.min(BANG, s.L)) { s.L = Math.max(24, hy - s.ay); snip(hx, hy, s.col); } return; }
        if (hy > s.ay + 60 && hy < s.ay + s.L - 15 && Math.abs(strandAt(s, hy) - hx) < 34) { s.L = hy - s.ay; snip(hx, hy, s.col); }
      });
    } else if (tool === 'foehn') {
      R_AIR.on(1);
      if (onHair(hx + 40, hy)) { curl = Math.min(1, curl + .02); drawHair(); }
      if (Math.random() < .3) { const w = svgEl('g', { class: 'f-wind' }, '<path d="M0 0q20-10 40 0t40 0" stroke="#7cc6ff" stroke-width="5" fill="none" stroke-linecap="round"/>'); fx.appendChild(w); setPos(w, x + 50, y + rand(-20, 20)); later(() => w.remove(), 500); }
      [...foam.children].forEach(b => { if (Math.hypot(+b.dataset.x - x - 60, +b.dataset.y - y) < 80) b.remove(); });
    } else if (tool === 'farbe') {
      let hit = false;
      strands.forEach(s => {
        const near = s.mid ? (Math.abs(hx - s.ax) < 30 && hy > s.ay - 10 && hy < s.ay + Math.min(BANG, s.L) + 10) : (hy > s.ay - 10 && hy < s.ay + s.L + 15 && Math.abs(strandAt(s, hy) - hx) < 34);
        if (near && s.col !== color) { s.col = color; hit = true; }
      });
      if (Math.hypot(hx - CX, hy - (CY - 60)) < R + 10 && hy < CY - 10 && cap.col !== color) { cap.col = color; hit = true; }
      R_BRUSH.on(hit ? 1 : .35); if (hit) { drawHair(); sparkle(hx, hy); if (Date.now() - lastSay > 700) { lastSay = Date.now(); tone([rand(6, 11) * 110], { dur: .09, vol: .08 }); } }
    } else if (tool === 'lippen') {
      if (Math.hypot(hx - CX, hy - (CY + 101)) < 48) { $('#f-lips', svg).setAttribute('fill', color); $('#f-lips', svg).setAttribute('opacity', .7); if (Date.now() - lastSay > 2500) { lastSay = Date.now(); say('Schöne Lippen!'); later(() => { if (!active) mood('h', 1500); }, 1200); sfx.magic(); } }
    } else if (tool === 'rouge') {
      if (Math.hypot(Math.abs(hx - CX) - 94, hy - (CY + 66)) < 44) { const b = $('#f-blush', svg); b.setAttribute('opacity', Math.min(.75, +b.getAttribute('opacity') + .03)); R_BRUSH.on(.8, 1.4); }
    } else if (tool === 'lid') {
      if (Math.hypot(Math.abs(hx - CX) - 69, hy - (CY - 10)) < 48) { const sh = $('#f-shadow', svg); sh.setAttribute('fill', color); sh.setAttribute('opacity', Math.min(.6, +sh.getAttribute('opacity') + .05)); R_BRUSH.on(.6, 1.6); }
    }
  }
  function snip(x, y, col) {
    const now = Date.now(); drawHair();
    if (now - lastSnip > 120) { lastSnip = now; tone([1400, 1700], { dur: .03, type: 'square', vol: .05, gap: .04 }); }
    const g = svgEl('g', { class: 'f-fall' }, `<path d="M0 0q10 20 0 40" stroke="${col}" stroke-width="14" fill="none" stroke-linecap="round"/>`); fx.appendChild(g); setPos(g, x, y);
    later(() => g.remove(), 900);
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
  const end = e => { if (!active || e.pointerId !== active.pid) return; active = null; cursor.setAttribute('opacity', 0); [R_FOAM, R_WATER, R_AIR, R_BRUSH].forEach(r => r.stop()); };
  svg.addEventListener('pointerup', end); svg.addEventListener('pointercancel', end); svg.addEventListener('lostpointercapture', end);
  // Föhn und Dusche laufen weiter, solange der Finger liegt
  setInterval(() => { if (active && currentScreen === 'friseur' && (tool === 'dusche' || tool === 'foehn')) apply(+cursor.dataset.x, +cursor.dataset.y); }, 90);
  const cp = (x, y) => { const p = new DOMPoint(x, y).matrixTransform(svg.getScreenCTM()); return [p.x, p.y]; };
  const hint = () => tool === 'lippen' ? cp(CX, CY + 100) : tool === 'rouge' ? cp(CX + 94, CY + 68) : tool === 'lid' ? cp(CX + 69, CY) : { from: cp(CX - 130, HY - 60), to: cp(CX + 130, HY - 60) };

  newClient(); setTool('shampoo', true);
  registerScreen('friseur', { hint, enter() { later(() => say('Hallo im Friseursalon! Womit fangen wir an?'), 400); } });
})();
