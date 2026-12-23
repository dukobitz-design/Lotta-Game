'use strict';
/* Kunibert Kaktus. Eine Datei, keine Verbindung nach außen. */
const $ = s => document.querySelector(s), NS = 'http://www.w3.org/2000/svg';
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, t) => a + (b - a) * t, rnd = (a, b) => a + Math.random() * (b - a), pick = a => a[Math.random() * a.length | 0];
const ease = { io: t => t * t * (3 - 2 * t), out: t => 1 - (1 - t) ** 3, back: t => 1 + 2.2 * (t - 1) ** 3 + 1.2 * (t - 1) ** 2 };
// Läuft das Spiel in Lottas Spielwelt, teilen sich beide Ton, Stimme und den Weg nach Hause.
const HOST = (() => { try { return parent !== window && parent.LottaHost || null; } catch (e) { return null; } })();
const mem = {
  get(k, d) { try { const v = localStorage.getItem('kunibert.' + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem('kunibert.' + k, JSON.stringify(v)); } catch (e) {} }
};
const opt = { ton: HOST ? HOST.sound() : mem.get('ton', true), calm: mem.get('calm', false), rate: mem.get('rate', .92), blatt: mem.get('blatt', false) };
const mq = matchMedia('(prefers-reduced-motion: reduce)');
const calm = () => opt.calm || mq.matches;
const setCalm = () => document.body.classList.toggle('calm', calm());
mq.addEventListener && mq.addEventListener('change', setCalm); setCalm();

/* ---------- Töne ---------- */
let ac = null, master = null, nbuf = null;
function audio() {
  if (!ac) { try { ac = HOST ? HOST.audio() : new (window.AudioContext || window.webkitAudioContext)(); } catch (e) {} if (!ac) return null;
    master = ac.createGain(); master.gain.value = opt.ton ? .55 : 0; const c = ac.createDynamicsCompressor(); c.threshold.value = -18; c.ratio.value = 5; master.connect(c); c.connect(ac.destination);
    nbuf = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate); const d = nbuf.getChannelData(0); let l = 0; for (let i = 0; i < d.length; i++) { l = l * .6 + (Math.random() * 2 - 1) * .4; d[i] = l * 1.7; } }
  if (ac.state !== 'running' && ac.state !== 'closed' && !document.hidden) ac.resume().catch(() => {});
  return ac;
}
function note(f, { at = 0, d = .5, v = .2, to = 0, type = 'sine', a = .008 } = {}) {
  if (!opt.ton) return; const c = audio(); if (!c) return; const t = c.currentTime + at + .005;
  for (const [m, k, dd] of type === 'sine' ? [[1, 1, 1], [3, .13, .35], [6, .04, .15]] : [[1, .5, 1]]) {
    const o = c.createOscillator(), g = c.createGain(); o.type = type; o.frequency.setValueAtTime(f * m, t); if (to) o.frequency.exponentialRampToValueAtTime(to * m, t + d);
    g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(v * k, t + a); g.gain.exponentialRampToValueAtTime(.0001, t + d * dd + a);
    o.connect(g); g.connect(master); o.start(t); o.stop(t + d * dd + a + .05);
  }
}
function hiss(from, to, d, v, q = 1, at = 0) {
  if (!opt.ton) return; const c = audio(); if (!c) return; const t = c.currentTime + at, n = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
  n.buffer = nbuf; n.loop = true; f.type = 'bandpass'; f.Q.value = q; f.frequency.setValueAtTime(from, t); f.frequency.exponentialRampToValueAtTime(to, t + d);
  g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(v, t + d * .35); g.gain.exponentialRampToValueAtTime(.0001, t + d); n.connect(f); f.connect(g); g.connect(master); n.start(t, Math.random()); n.stop(t + d + .05);
}
const PENTA = [523, 587, 659, 784, 880, 1047, 1175, 1319];
const snd = {
  tap: () => note(784, { d: .12, v: .1 }), hop: () => note(330, { d: .2, to: 620, v: .16 }), land: () => { note(196, { d: .16, to: 130, v: .2 }); hiss(500, 200, .12, .08); },
  step: i => note(PENTA[i % 8], { d: .7, v: .2 }),
  joy: () => { [523, 659, 784, 1047, 1319].forEach((f, i) => note(f, { at: i * .11, d: .8, v: .17 })); [1568, 2093].forEach((f, i) => note(f, { at: .62 + i * .09, d: .7, v: .06 })); },
  drop: i => { note(900 + i * 130, { d: .13, to: 1700 + i * 160, v: .16 }); }, whoosh: () => hiss(300, 1500, .8, .22, .9),
  gust: () => { hiss(220, 900, 1.6, .3, .7); }, giggle: () => [0, 1, 2, 3].forEach(i => note(520 + (i % 2) * 90, { at: i * .1, d: .1, to: 700, v: .12 })),
  yawn: () => { note(280, { d: 1.5, to: 150, v: .12, a: .5 }); hiss(500, 260, 1.5, .1, .8); }, owl: () => { note(392, { d: .22, to: 350, v: .16, a: .05 }); note(392, { at: .3, d: .4, to: 330, v: .16, a: .05 }); },
  hum: () => hiss(900, 1400, .5, .07, 6), peep: () => { note(1568, { d: .09, to: 2093, v: .08 }); note(1568, { at: .14, d: .12, to: 2349, v: .08 }); }, squeak: () => note(880, { d: .12, to: 1318, v: .09 }),
  splat: i => { note(260 + i * 25, { d: .14, to: 150, v: .2 }); hiss(900, 300, .14, .12); }, crunch: () => { hiss(2400, 900, .1, .2, 1.2); hiss(1700, 700, .12, .18, 1.2, .1); },
  twinkle: () => [1047, 1319, 1568, 2093].forEach((f, i) => note(f, { at: i * .07, d: .6, v: .08 })), cheer: () => { [659, 784, 988].forEach(f => note(f, { d: .5, to: f * 1.25, v: .08, a: .08 })); snd.joy(); }
};
// Wind als Dauergeräusch, Stärke 0 bis 1
const wind = (() => { let n = null, f, g; return { set(k) {
  if (!k && !n) return; const c = opt.ton && audio(); if (!c) return;
  if (!n) { n = c.createBufferSource(); f = c.createBiquadFilter(); g = c.createGain(); n.buffer = nbuf; n.loop = true; f.type = 'bandpass'; f.Q.value = 1.4; f.frequency.value = 380; g.gain.value = 0; n.connect(f); f.connect(g); g.connect(master); n.start(); }
  g.gain.setTargetAtTime(k * .32, c.currentTime, .5); f.frequency.setTargetAtTime(280 + k * 420 + Math.sin(performance.now() / 900) * 130 * k, c.currentTime, .4);
}, stop() { if (!n) return; const o = n; n = null; try { g.gain.setTargetAtTime(0, ac.currentTime, .3); o.stop(ac.currentTime + 2); } catch (e) {} } }; })();

/* ---------- Stimme ---------- */
const VW = HOST ? parent : window, SY = HOST && HOST.stimme || VW.speechSynthesis || null;
const voices = l => SY ? SY.getVoices().filter(v => v.lang.toLowerCase().startsWith(l)) : [];
const score = v => { const n = (v.name + v.voiceURI).toLowerCase(); return (/premium/.test(n) ? 60 : 0) + (/enhanced|erweitert|mejorada/.test(n) ? 45 : 0) + (/siri|natural|neural/.test(n) ? 40 : 0) + (/anna|helena|petra|katja|paulina|google/.test(n) ? 12 : 0) + (/de[-_]de|es[-_]mx/i.test(v.lang) ? 10 : 0) - (/eloquence|grandma|grandpa|rocko|reed|eddy|flo|sandy|shelley/.test(n) ? 80 : 0); };
const best = l => voices(l).sort((a, b) => score(b) - score(a))[0] || null;
if (SY) { SY.getVoices(); }
let tok = 0, keep = [], talking = false, last = '', timers = new Set();
// Zeitgeber, die beim Wechsel des Spiels alle verschwinden
function wait(ms, fn) { const id = setTimeout(() => { timers.delete(id); fn(); }, ms); timers.add(id); return id; }
function clearAll() { timers.forEach(clearTimeout); timers.clear(); tok++; talking = false; keep = []; if (SY) SY.cancel(); }
const bub = $('#bub');
function hush() { tok++; pend = null; talking = false; if (SY) SY.cancel(); bub.classList.remove('on'); $('#title').style.opacity = scene === home ? '' : 0; }
/* Spricht und zeigt den Text. then läuft danach, auch wenn der Ton aus ist oder die Stimme fehlt. */
// Was nach einem Satz passieren soll (pend), geht nicht verloren, wenn dazwischen etwas anderes gesagt wird.
let pend = null, cur = null;
function say(text, { then, es = false, pitch = 1.12, stay = false, rep = true } = {}) {
  then = pend = then || pend; cur = { text, es, pitch };
  const me = ++tok; if (rep) last = text; bub.firstChild.textContent = text; bub.classList.add('on'); $('#title').style.opacity = 0;
  let done = false;
  const fin = () => { if (done || me !== tok) return; done = true; talking = false; if (!stay) wait(700, () => { if (me === tok) { bub.classList.remove('on'); if (scene === home) $('#title').style.opacity = ''; } }); if (then) { if (pend === then) pend = null; then(); } };
  const est = 900 + text.length * 78 / opt.rate; talking = true;
  if (!opt.ton || !SY) { wait(est, fin); return; }
  try {
    SY.cancel(); keep = [];
    const parts = (es ? [text] : text.match(/[^.!?]+[.!?]*/g) || [text]).map(s => s.trim()).filter(Boolean);
    parts.forEach((p, i) => { const u = new VW.SpeechSynthesisUtterance(p.replace('La Ventana', 'La Wentahna')); const l = es ? 'es' : 'de', v = !es && HOST && HOST.voice && HOST.voice() || best(l); u.lang = v ? v.lang : es ? 'es-MX' : 'de-DE'; if (v) u.voice = v; u.rate = opt.rate; u.pitch = pitch; if (i === parts.length - 1) { u.onend = () => { if (me === tok) wait(120, fin); }; u.onerror = () => { if (me === tok) wait(est * .6, fin); }; } keep.push(u); });
    if (SY.gemeinsam) SY.gemeinsam(keep);
    wait(50, () => { if (me === tok) keep.forEach(u => SY.speak(u)); });
    wait(est * 1.9 + 1500, fin);   // Sicherheitsnetz, falls die Stimme nie „fertig“ meldet
  } catch (e) { wait(est, fin); }
}
bub.addEventListener('pointerup', () => { if (pend && cur) { snd.tap(); say(cur.text, { es: cur.es, pitch: cur.pitch, rep: false }); } else if (last) { snd.tap(); say(last, { stay: true }); } });

/* ---------- Bühne ---------- */
let W = 1000, H = 700, port = false, K1 = 1;
const stage = $('#stage'), bg = $('#bg'), mid = $('#mid');
const el = (html, par = stage) => { const g = document.createElementNS(NS, 'g'); g.innerHTML = html; par.appendChild(g); return g; };
stage.innerHTML = '<g id="back"></g><g id="acts"></g><g id="front"></g>';
const back = $('#back'), acts = $('#acts'), front = $('#front');
const hor = () => port ? H * .36 : H * .40, wallY = () => port ? H * .555 : H * .60;      // Horizont, Mauerkrone
const floorY = () => wallY() + 74;

/* ---------- Zeichnungen: dicke dunkle Umrisse, flache warme Farben ---------- */
const O = 'class="ol" stroke-width="5"', O4 = 'class="ol" stroke-width="4"', LN = 'fill="none" class="ol" stroke-width="4"';
const eye = (x, y, r = 8) => `<g class="ey"><circle cx="${x}" cy="${y}" r="${r}" fill="#1d2b26"/><circle cx="${x + r * .32}" cy="${y - r * .36}" r="${r * .36}" fill="#fff"/></g>`;
const HAT = `<path d="M176 320C186 337 200 336 215 330 290 312 544 312 619 330 634 336 648 337 658 320 661 341 652 349 640 354 560 388 274 388 194 354 182 349 173 341 176 320Z" fill="#dd9a2b" ${O} stroke-width="6"/>
<path d="M198 337C290 309 544 309 636 337 560 361 274 361 198 337Z" fill="#f5c64f" ${O4}/><ellipse cx="417" cy="335" rx="158" ry="15" fill="none" stroke="#dd9a2b" stroke-width="4"/>
<path d="M188 344C274 385 560 385 646 344" fill="none" stroke="#e5484d" stroke-width="8" stroke-linecap="round"/>${[[252, 362], [334, 372], [417, 375], [500, 372], [582, 362]].map(p => `<circle cx="${p[0]}" cy="${p[1]}" r="5" fill="#fff"/>`).join('')}
<path d="M354 349C357 290 384 240 417 233 450 240 477 290 480 349 440 361 394 361 354 349Z" fill="#f5c64f" ${O} stroke-width="6"/><path d="M377 300Q386 265 405 252" fill="none" stroke="#ffe49a" stroke-width="8" stroke-linecap="round"/>
<path d="M360 323Q417 337 474 323L480 349Q417 363 354 349Z" fill="#e5484d" ${O}/><path d="M364 341l10-9 10 11 10-10 10 11 13-10 13 10 10-11 10 10 10-11 10 9" fill="none" stroke="#fff" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"/>`;
const spike = (x, y, r) => `<path d="M0 0H17M8 0L18-9M8 0l10 9" transform="translate(${x} ${y}) rotate(${r})" ${LN}/>`;
const BLOSSOM = `<g>${[0, 72, 144, 216, 288].map(r => `<ellipse cx="0" cy="-23" rx="13.500" ry="18" fill="#fff" ${O4} transform="rotate(${r})"/>`).join('')}<circle r="11" fill="#ffc84a" ${O4}/></g>`;
const MOUTH = {
  smile: '<path class="mo" d="M377 559Q417 567 457 559C456 598 440 620 417 620 394 620 378 598 377 559Z"/>', o: '<ellipse class="mo" cx="417" cy="588" rx="17" ry="22"/>',
  soft: '<path class="ln" d="M386 571Q417 600 448 571"/>', sad: '<path class="ln" d="M390 594Q417 570 444 594"/>', yawn: '<ellipse class="mo" cx="417" cy="592" rx="27" ry="36"/>'
};
const cactus = () => `<g class="Kall"><ellipse cx="417" cy="868" rx="250" ry="34" fill="rgba(29,58,42,.16)"/>
<g class="body"><g class="aL">${spike(203, 610, 180)}${spike(203, 532, 180)}<path d="M332 660H258Q200 660 200 604V500a43.500 43.500 0 0 1 87 0V581H332" fill="#5cbb63" ${O} stroke-width="6"/><path d="M222 498v88" stroke="#92d696" stroke-width="12" stroke-linecap="round"/><path d="M243 490v130" stroke="#46994f" stroke-width="6" stroke-linecap="round"/><g class="blu"></g></g>
<g class="aR">${spike(633, 500, 0)}${spike(633, 548, 0)}${spike(592, 447, -90)}<path d="M505 577H586Q636 577 636 530V490a43.500 43.500 0 0 0-87 0V498H505" fill="#5cbb63" ${O} stroke-width="6"/><path d="M571 484v48" stroke="#92d696" stroke-width="12" stroke-linecap="round"/><path d="M592 478v64" stroke="#46994f" stroke-width="6" stroke-linecap="round"/></g>
<path d="M327 440C327 368 366 337 418 337 470 337 510 368 510 440V790C510 846 478 872 418 872 358 872 327 846 327 790Z" fill="#5cbb63"/><path d="M327 581V440C327 368 366 337 418 337 470 337 510 368 510 440V498M510 577V790C510 846 478 872 418 872 358 872 327 846 327 790V660" fill="none" ${O} stroke-width="6"/>
${spike(330, 709, 180)}${spike(330, 787, 180)}${spike(507, 688, 0)}${spike(507, 776, 0)}
<path d="M354 662v168M480 662v168" stroke="#46994f" stroke-width="6" stroke-linecap="round"/><path d="M349 404Q360 372 388 360" stroke="#92d696" stroke-width="12" stroke-linecap="round" fill="none"/><path d="M417 337v-15M417 336l-12-11M417 336l12-11" ${LN}/>
<g class="hole"><ellipse cx="417" cy="736" rx="46" ry="51" fill="#7c5333" ${O}/><ellipse cx="417" cy="740" rx="36" ry="41" fill="#3a2418"/><g class="owlIn" clip-path="url(#cl)"></g></g>
<g class="face"><g class="brow"><path d="M350 452Q372 437 400 447" ${LN} style="stroke-width:7"/><path d="M434 447Q462 437 484 452" ${LN} style="stroke-width:7"/></g>
<g class="open"><ellipse cx="377" cy="500" rx="32" ry="38" fill="#fff" ${O}/><ellipse cx="457" cy="500" rx="32" ry="38" fill="#fff" ${O}/><g class="pu"><circle cx="380" cy="505" r="18" fill="#1d2b26"/><circle cx="387" cy="497" r="6.500" fill="#fff"/><circle cx="374" cy="513" r="3.500" fill="#fff"/><circle cx="460" cy="505" r="18" fill="#1d2b26"/><circle cx="467" cy="497" r="6.500" fill="#fff"/><circle cx="454" cy="513" r="3.500" fill="#fff"/></g></g>
<g class="shut" style="display:none"><path d="M350 504Q377 480 404 504M430 504Q457 480 484 504" ${LN} style="stroke-width:7"/></g><g class="slee" style="display:none"><path d="M350 498Q377 522 404 498M430 498Q457 522 484 498" ${LN} style="stroke-width:7"/></g>
<ellipse cx="353" cy="565" rx="19" ry="11" fill="#ff8f9f"/><ellipse cx="481" cy="565" rx="19" ry="11" fill="#ff8f9f"/><g class="mouth"></g></g>
<ellipse class="shade" cx="417" cy="388" rx="80" ry="15" fill="#46994f"/></g><g class="hat">${HAT}</g></g>`;

const OWL = `<g class="wB"><path d="M-30-62Q-62-52-54-14-36-20-26-34Z" fill="#8d5a3b" ${O4}/></g><path d="M-36-40C-40-84-36-96-34-108L-14-97H14L34-108C36-96 40-84 36-40 34-10 18 0 0 0S-34-10-36-40Z" fill="#b57a50" ${O}/><path d="M-22-34Q0-58 22-34 20-6 0-5-20-6-22-34Z" fill="#ffe7c2"/><path d="M-10-30l5 5 5-5 5 5 5-5M-6-17l6 5 6-5" fill="none" stroke="#b57a50" stroke-width="3.500" stroke-linecap="round"/>
<circle cx="-15" cy="-72" r="17" fill="#fff" ${O4}/><circle cx="15" cy="-72" r="17" fill="#fff" ${O4}/>${eye(-12, -71, 9)}${eye(12, -71, 9)}<path d="M-6-60L0-49 6-60Z" fill="#ffb03a" ${O4} stroke-width="3"/><g class="wF"><path d="M30-62Q62-52 54-14 36-20 26-34Z" fill="#9c6643" ${O4}/></g><path d="M-14 0v7M-7 0v7M7 0v7M14 0v7" ${LN}/>`;
const HUM = `<g class="wB"><path d="M-6-8Q-46-62-20-66 6-58 8-12Z" fill="#bfeee2" ${O4}/></g><path d="M-28 6L-62 26-40 28-52 40-14 22Z" fill="#1f9d8a" ${O4}/><path d="M-34 8Q-16-22 10-22 24-44 44-36 58-28 48-10 34 26-4 26-24 24-34 8Z" fill="#35c4a4" ${O}/><path d="M50-14Q38-2 24-6 20 18 0 25 40 26 50-14Z" fill="#ff5f8a"/><path d="M53-25L104-20 53-15Z" fill="#41505a" ${O4} stroke-width="3"/>${eye(38, -23, 6.500)}<g class="wF"><path d="M0-6Q-20-64 8-64 30-52 20-8Z" fill="#dcfaf2" ${O4}/></g>`;
const LIZ = `<g class="tail"><path d="M-40-30C-84-14-104-44-134-26-116 2-86 6-40-4Z" fill="#ff9a4a" ${O}/></g><path d="M-34-12l-12 13M22-12l12 13M-16-10l-3 13M8-10l-2 13" ${LN} style="stroke-width:9"/><path d="M-50-20C-46-46-10-48 18-42 26-66 64-70 80-50 92-34 76-22 52-22 38-6-44 2-50-20Z" fill="#ffab5c" ${O}/><path d="M-32-32l9-7 9 7M-4-34l9-7 9 7" fill="none" stroke="#e5484d" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>${eye(56, -48, 8)}<path d="M62-32Q72-30 80-38" ${LN} style="stroke-width:3.500"/><circle cx="50" cy="-34" r="5" fill="#ff7f6b"/>`;
const PEPE = `<g class="lg"><path class="l1" d="M-6-46V-2h12" ${LN} style="stroke:#e58a2e;stroke-width:6"/><path class="l2" d="M10-46V-2h12" ${LN} style="stroke:#e58a2e;stroke-width:6"/></g><path d="M-58-72C-34-100 0-100 14-104 20-134 58-132 60-104 60-72 36-38 0-38-28-38-42-54-58-72Z" fill="#fff6e4" ${O}/><path d="M-58-72C-34-100 0-100 14-104 24-84 8-58-20-58-40-58-46-62-58-72Z" fill="#b98a5e" ${O4}/><path d="M-30-76q8 8 16 2M-10-84q8 8 16 0" fill="none" stroke="#8d623c" stroke-width="4" stroke-linecap="round"/><path d="M58-112L106-98 58-98Z" fill="#41505a" ${O4} stroke-width="3"/>${eye(42, -110, 7)}<circle cx="38" cy="-94" r="5" fill="#ffb0a0"/>`;
const hare = (c, c2, extra = '') => `<g class="ea"><path d="M-18-104C-40-150-34-182-22-182-8-182-6-140-4-106Z" fill="${c}" ${O}/><path d="M-19-118Q-28-150-22-168" fill="none" stroke="#ffb3b8" stroke-width="7" stroke-linecap="round"/><path d="M8-106C6-150 16-184 28-182 42-178 32-134 22-104Z" fill="${c}" ${O}/><path d="M19-118Q22-150 27-168" fill="none" stroke="#ffb3b8" stroke-width="7" stroke-linecap="round"/></g><circle cx="-36" cy="-18" r="13" fill="#fff" ${O4}/><path d="M-32-40C-36-66-20-70 0-70S36-66 32-40C36-8 26 0 0 0S-36-8-32-40Z" fill="${c}" ${O}/><ellipse cx="2" cy="-27" rx="18" ry="20" fill="${c2}"/><ellipse cx="-15" cy="0" rx="17" ry="9" fill="${c}" ${O4}/><ellipse cx="18" cy="0" rx="17" ry="9" fill="${c}" ${O4}/><path d="M-40-88C-40-116-18-120 0-120S42-116 42-88C42-64 22-58 0-58S-40-64-40-88Z" fill="${c}" ${O}/>${eye(-15, -91, 8)}${eye(18, -91, 8)}<path d="M-4-82h11l-5.500 6Z" fill="#ff7f8e" ${O4} stroke-width="3"/><path d="M1.500-76q-5 9-11 4M1.500-76q5 9 11 4" ${LN} style="stroke-width:3.500"/><circle cx="-27" cy="-78" r="6" fill="#ffa7a7" opacity=".8"/><circle cx="31" cy="-78" r="6" fill="#ffa7a7" opacity=".8"/>${extra}`;
const HP = hare('#b98f6d', '#e8cfae', `<path d="M-26-60Q0-46 28-60L30-52Q2-38-28-52Z" fill="#3f86d9" ${O4}/><path d="M4-46l12 14-18 2Z" fill="#3f86d9" ${O4}/>`);
const HM = hare('#f1dcc0', '#fff', `<g transform="translate(-30 -118) scale(.62)">${[0, 72, 144, 216, 288].map(r => `<ellipse cy="-14" rx="10" ry="13" fill="#ff7fa8" ${O4} transform="rotate(${r})"/>`).join('')}<circle r="8" fill="#ffc84a" ${O4}/></g>`);
const HK = hare('#d7c3ea', '#fff');
const LEAF = c => `<path d="M-18 4C-14-14 8-18 20-8 12 12-8 16-18 4Z" fill="${c}" class="ol" stroke-width="3.500"/><path d="M-18 4L10-4" class="ol" stroke-width="3" fill="none"/>`;
const CAN = `<path d="M46-88C96-100 104-26 50-24" fill="none" class="ol" stroke-width="22"/><path d="M46-88C96-100 104-26 50-24" fill="none" stroke="#ff8a3d" stroke-width="11" stroke-linecap="round"/><path d="M-44-42L-112-92-122-80-46-14Z" fill="#ff8a3d" ${O}/><path d="M-104-112L-140-78-128-64-90-98Z" fill="#ffb35c" ${O}/><path d="M-50-100H50L58 0Q0 12-58 0Z" fill="#ff9d4d" ${O}/><ellipse cx="0" cy="-100" rx="50" ry="13" fill="#4a7f97" ${O}/><path d="M-38-88L-42-16" stroke="#ffd19a" stroke-width="10" stroke-linecap="round"/><g transform="translate(6 -50) scale(.8)">${BLOSSOM}</g>`;
const DROP = `<path d="M0-22C10-6 15 0 15 9A15 15 0 0 1-15 9C-15 0-10-6 0-22Z" fill="#5fc3ee" ${O4}/><path d="M-6 8q0 7 6 8" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"/>`;
const starPath = (r, q = .47) => { let d = ''; for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 - Math.PI / 2, k = i % 2 ? r * q : r; d += (i ? 'L' : 'M') + (Math.cos(a) * k).toFixed(1) + ' ' + (Math.sin(a) * k).toFixed(1); } return d + 'Z'; };
const SHOOT = `<path d="M-6-20L-190-66-60-10-170 10-6 18Z" fill="#ffe27a" opacity=".6"/><path d="M-6-10L-130-36-8 10Z" fill="#fff7d0" opacity=".85"/><path d="${starPath(38)}" fill="#ffd94f" ${O} stroke-width="5"/>${eye(-9, -2, 5)}${eye(11, -2, 5)}<path d="M-5 9Q1 15 8 9" ${LN} style="stroke-width:3"/>`;

/* Essen: im Schälchen und auf der Tortilla */
const FOOD = {
  fisch: { n: 'Fisch', t: 'Der Fisch ist braun.', a: '<g transform="scale(1.25)"><path d="M26 0L48-17 45 0 48 17Z" fill="#c98442" class="ol" stroke-width="4"/><path d="M-40 0C-24-26 14-24 30 0 14 24-24 26-40 0Z" fill="#dc9a53" class="ol" stroke-width="4"/><path d="M-8-12q7 12 0 24M6-12q7 12 0 24" fill="none" stroke="#a9682c" stroke-width="4" stroke-linecap="round"/><circle cx="-24" cy="-4" r="4" fill="#1d2b26"/></g>' },
  salsa: { n: 'Salsa', t: 'Die Salsa ist rot.', a: `<path d="M-50 4C-52-20-26-28-10-22 8-34 44-24 50-4 54 18 26 26 8 20-14 30-48 26-50 4Z" fill="#e5484d" ${O4}/><g fill="#ff8b80"><rect x="-30" y="-10" width="13" height="11" rx="3"/><rect x="4" y="-14" width="13" height="11" rx="3"/><rect x="22" y="0" width="12" height="10" rx="3"/><rect x="-10" y="5" width="12" height="10" rx="3"/></g><g fill="#5cbb63"><circle cx="-34" cy="8" r="4"/><circle cx="-6" cy="-10" r="4"/><circle cx="28" cy="-12" r="4"/></g>` },
  guacamole: { n: 'Guacamole', t: 'Die Guacamole ist grün.', a: `<path d="M-48 6C-54-14-32-28-14-22 0-34 26-28 32-18 52-16 54 8 40 16 20 28-6 22-18 24-36 26-46 20-48 6Z" fill="#79b843" ${O4}/><path d="M-30-4q12-12 24-4t24-6M-20 12q14-8 28-2t22-4" fill="none" stroke="#b7dc79" stroke-width="6" stroke-linecap="round"/>` },
  mais: { n: 'Mais', t: 'Der Mais ist gelb.', a: [[-36, 4], [-20, -12], [-16, 10], [0, -4], [4, 16], [18, -14], [22, 6], [38, -2], [-2, -20], [38, 14], [-32, -14]].map(p => `<path d="M-9 6Q-10-9 0-10T9 6Q0 12-9 6Z" transform="translate(${p}) rotate(${p[0] * 3})" fill="#ffd042" class="ol" stroke-width="3.500"/>`).join('') },
  kohl: { n: 'Rotkohl', t: 'Der Rotkohl ist lila.', a: '<g fill="none" stroke-linecap="round"><path d="M-44 8Q-20-30 2 4T44-6M-40-12Q-14 14 8-12T40 14M-28 18Q0-8 30-18" stroke="#1d3a2a" stroke-width="17"/><path d="M-44 8Q-20-30 2 4T44-6M-40-12Q-14 14 8-12T40 14M-28 18Q0-8 30-18" stroke="#a45bc4" stroke-width="9"/><path d="M-30-8Q-14 6 0-2M10 0Q24 0 34 6" stroke="#dcb0ec" stroke-width="4"/></g>' },
  limette: { n: 'Limette', t: 'Die Limette ist hellgrün.', a: `<circle r="33" fill="#7cc142" ${O4}/><circle r="25" fill="#e9f8b8"/>${[0, 60, 120, 180, 240, 300].map(r => `<path d="M0-4L-8.500-19Q0-24 8.500-19Z" fill="#b9e35e" transform="rotate(${r})"/>`).join('')}` }
};
const bowl = a => `<ellipse cx="0" cy="38" rx="62" ry="12" fill="rgba(29,58,42,.2)"/><path d="M-66 0Q-62 46 0 46T66 0Z" fill="#fff3df" ${O}/><path d="M-60 16Q0 36 60 16" fill="none" stroke="#3f86d9" stroke-width="7" stroke-dasharray="4 13" stroke-linecap="round"/><ellipse cx="0" cy="0" rx="66" ry="21" fill="#dfe7e4" ${O}/><g class="it" transform="translate(0 -12)">${a}</g>`;

/* Die Welt: Himmel, Isla Cerralvo, Bucht mit Kites, Strand, Terrasse */
const kiteP = (c, c2, x, y, s, d) => `<g transform="translate(${x} ${y}) scale(${s})"><g class="kite" style="animation-delay:${d}s"><path d="M-54 0L-3 158M54 0L3 158" class="ol" stroke-width="2"/><path d="M-60 6Q0-44 60 6 0-14-60 6Z" fill="${c}" ${O4}/><path d="M-22-14Q0-20 22-14L16-6Q0-10-16-6Z" fill="${c2}"/><circle cy="150" r="7" fill="#1d3a2a"/><path d="M0 154v18M-9 160H9" ${LN} style="stroke-width:4"/><ellipse cy="176" rx="19" ry="5.500" fill="#1d3a2a"/></g></g>`;
function world() {
  const h = hor(), w = wallY(), f = floorY(), cx = port ? W * .8 : W * .83, cy = port ? H * .25 : 150, bh = w - h, sy = w - bh * .22;
  const V = (d, f, x = '') => `<path class="v ol" d="${d}" style="fill:var(--${f})" stroke-width="5" ${x}/>`, P = (d, f) => `<path class="v" d="${d}" style="fill:var(--${f})"/>`;
  let s = `<rect class="v" width="${W}" height="${h + 4}" style="fill:var(--sky)"/>` + P(`M0 ${h}V${h - 90}Q${W * .3} ${h - 150} ${W * .6} ${h - 96}T${W} ${h - 120}V${h}Z`, 'sky2');
  s += `<g id="nightstars">${Array.from({ length: port ? 34 : 40 }, (_, i) => { const hs = k => { const v = Math.sin(i * k + 3.7) * 43758.5; return v - Math.floor(v); }, x = hs(12.9898) * W, y = 14 + hs(78.233) * (h - 60); return i % 4 ? `<circle cx="${x}" cy="${y}" r="${2 + i % 3}" fill="#fff7d8"/>` : `<path d="${starPath(9, .35)}" transform="translate(${x} ${y})" fill="#fff7d8"/>`; }).join('')}</g>`;
  s += `<circle class="v ol" cx="${cx}" cy="${cy}" r="48" style="fill:var(--sun)" stroke-width="5"/>`;
  s += P(`M${W * .42} ${h + 2}Q${W * .55} ${h - 40} ${W * .7} ${h - 30}T${W * .98} ${h + 2}Z`, 'isl') + P(`M${W * .04} ${h + 2}Q${W * .14} ${h - 24} ${W * .3} ${h + 2}Z`, 'isl2');
  s += `<rect class="v" y="${h}" width="${W}" height="${bh + 40}" style="fill:var(--sea)"/><path d="M0 ${h}H${W}" class="ol" stroke-width="4"/>` + P(`M0 ${h + bh * .5}Q${W * .25} ${h + bh * .42} ${W * .5} ${h + bh * .52}T${W} ${h + bh * .48}V${w}H0Z`, 'sea2');
  s += V(`M-10 ${sy + 20}Q${W * .22} ${sy - 26} ${W * .5} ${sy + 8}T${W + 10} ${sy - 6}V${w + 10}H-10Z`, 'sand') + [.12, .34, .58, .77, .92].map((k, i) => `<g transform="translate(${W * k} ${w - 6}) scale(${.8 + i % 2 * .3})"><path class="v ol" d="M0 0C-10-26-22-30-34-30-24-42-8-36 0-22 2-42 14-52 26-46 20-40 10-26 8 0Z" style="fill:var(--leaf)" stroke-width="4"/></g>`).join('');
  s += `<rect class="v" x="-10" y="${f - 4}" width="${W + 20}" height="${H - f + 20}" style="fill:var(--tile)"/>`;
  let ln = '', y = f, k = 0; const rows = [];
  for (let st = 26; y < H + 60; st *= 1.32) { rows.push([y, st]); y += st; }
  for (const [yy, st] of rows) { k++; ln += `M0 ${yy}H${W}`; for (let i = -9; i < 10; i++) { if ((i + k) % 2) { const a = p => W / 2 + (i * 2 + p) * 64 * (.55 + (p2 => (p2 - f) / 420)(yy)), b = p => W / 2 + (i * 2 + p) * 64 * (.55 + (yy + st - f) / 420); s += `<path class="v" d="M${a(0)} ${yy}H${a(2)}L${b(2)} ${yy + st}H${b(0)}Z" style="fill:var(--tile2)" opacity=".55"/>`; } } }
  s += `<path class="v" d="${ln}" style="stroke:var(--line)" stroke-width="3" fill="none" opacity=".7"/><rect y="${f - 4}" width="${W}" height="16" fill="rgba(29,58,42,.16)"/>`;
  s += `<rect class="v ol" x="-10" y="${w}" width="${W + 20}" height="72" style="fill:var(--wall)" stroke-width="5"/>`;
  const n = Math.ceil(W / 62), t = W / n;
  for (let i = 0; i < n; i++) s += `<g transform="translate(${(i + .5) * t} ${w + 45})" opacity=".92"><path d="M0-17L17 0 0 17-17 0Z" fill="${['#3f86d9', '#e5484d', '#2fa58f', '#ffc84a'][i % 4]}"/><circle r="6" fill="#fff"/></g>`;
  s += `<rect class="v ol" x="-10" y="${w - 8}" width="${W + 20}" height="25" rx="8" style="fill:var(--cap)" stroke-width="5"/>`;
  bg.innerHTML = s;
  const ks = port ? .62 : .72;
  mid.innerHTML = `<g class="cloud">${[[.2, port ? .16 : .2, 1], [.6, port ? .2 : .11, .8]].map(c => `<path class="v" transform="translate(${W * c[0]} ${H * c[1]}) scale(${c[2]})" d="M-70 20a24 24 0 0 1 6-46 36 36 0 0 1 66-14 30 30 0 0 1 48 20 21 21 0 0 1 8 40Z" style="fill:var(--cloud)" opacity=".85"/>`).join('')}</g>` +
    kiteP('#ff6f4d', '#ffd24a', W * .1, h - 74, ks, -1) + kiteP('#2fb89a', '#fff', W * .27, h - 40, ks * .72, -4) + kiteP('#ff7fb0', '#fff', W * .72, h - 58, ks * .8, -2.500) + kiteP('#8b6fe0', '#ffd24a', W * .92, h - 20, ks, -5.500) +
    `<g class="wave" fill="none" stroke-linecap="round">${[.08, .22, .4, .52, .66, .84, .95].map((k, i) => `<path class="v" d="M${W * k} ${h + bh * (.22 + i % 3 * .14)}q12-9 24 0" style="stroke:var(--foam)" stroke-width="4"/>`).join('')}</g>`;
}

/* ---------- Figuren ---------- */
class Actor {
  constructor(html, pos, o = {}) {
    this.g = el(html, o.par || acts); this.pos = pos; this.o = o; this.r = o.r || 78; this.ph = rnd(0, 6); this.sq = 0; this.sv = 0; this.rot = 0; this.op = 1; this.k = 1;
    this.wf = this.g.querySelector('.wF'); this.wb = this.g.querySelector('.wB'); this.ears = this.g.querySelector('.ea'); this.l1 = this.g.querySelector('.l1'); this.l2 = this.g.querySelector('.l2'); this.ey = this.g.querySelectorAll('.ey'); this.tail = this.g.querySelector('.tail');
    this.shiver = 0; this.air = 0; this.bl = rnd(1, 4); this.c = { ...pos() }; list.push(this); this.draw(0, 0);
  }
  /* Bewegt sich in dur Sekunden zu einem Ziel, das auch beim Drehen des Geräts stimmt. */
  to(goal, dur = .7, { arc = 0, e = ease.io, then, spin = 0 } = {}) { if (calm()) spin = 0; this.tw = { a: { ...this.c }, goal, t: 0, dur, arc, e, then, spin }; this.pos = goal; return this; }
  hop(v = 4) { this.sv = v * (calm() ? .4 : 1); }
  draw(dt, t) {
    const w = this.tw;
    if (this.held) { this.c.x = lerp(this.c.x, this.held.x, Math.min(1, dt * 22)); this.c.y = lerp(this.c.y, this.held.y, Math.min(1, dt * 22)); this.rot = lerp(this.rot, 0, .2); }
    else if (w) { w.t += dt / w.dur; const u = Math.min(1, w.t), q = w.goal(), k = w.e(u); this.c = { x: lerp(w.a.x, q.x, k), y: lerp(w.a.y, q.y, k) - Math.sin(Math.PI * u) * w.arc, s: lerp(w.a.s || 1, q.s || 1, k), f: w.keepF ? w.a.f : q.x < w.a.x - 30 && this.o.turn ? -1 : 1 }; this.rot = w.spin * k; if (u >= 1) { this.tw = null; this.rot = 0; this.c = { ...q }; this.sv = -2.200; if (w.then) w.then(); } }
    else { const q = this.pos(); this.c = { ...q }; }
    this.sv += (-this.sq * 190 - this.sv * 11) * dt; this.sq = clamp(this.sq + this.sv * dt, -.4, .4);
    const m = calm() ? .35 : 1, c = this.c, mv = !!w || !!this.held; let dx = 0, dy = 0, r = this.rot;
    if (this.shiver) { dx = Math.sin(t * 34 + this.ph) * 2.600 * this.shiver * m; r += Math.sin(t * 3 + this.ph) * 3 * this.shiver * m; }
    if (this.o.fly) { dy = Math.sin(t * 2.400 + this.ph) * 9 * m; } else if (!mv) { dy = 0; }
    if (this.idle) { const i = this.idle(t); dx += i.x || 0; dy += i.y || 0; r += i.r || 0; }
    const br = Math.sin(t * 2.100 + this.ph) * .014 * m;
    this.g.setAttribute('transform', `translate(${(c.x + dx).toFixed(1)} ${(c.y + dy).toFixed(1)}) rotate(${r.toFixed(1)}) scale(${((c.f || 1) * (c.s || 1) * this.k * (1 + this.sq - br)).toFixed(3)} ${((c.s || 1) * this.k * (1 - this.sq + br)).toFixed(3)})`);
    if (this.wf) { const hum = this.o.hum, fl = hum ? Math.sin(t * (calm() ? 14 : 46)) * 34 : (mv || this.flap) ? Math.sin(t * 22) * 46 - 30 : Math.sin(t * 1.500 + this.ph) * 3, p = hum ? '4 -8' : '28 -56', p2 = hum ? '0 -8' : '-28 -56'; this.wf.setAttribute('transform', `rotate(${fl.toFixed(1)} ${p})`); this.wb.setAttribute('transform', `rotate(${(-fl).toFixed(1)} ${p2})`); }
    if (this.ears) this.ears.setAttribute('transform', `rotate(${(Math.sin(t * (this.shiver ? 9 : 1.300) + this.ph) * (this.shiver ? 7 : 2.500) * m + this.shiver * 16).toFixed(1)} 0 -104)`);
    if (this.tail) this.tail.setAttribute('transform', `rotate(${(Math.sin(t * (mv ? 16 : 1.800) + this.ph) * (mv ? 14 : 6) * m).toFixed(1)} -44 -18)`);
    if (this.l1) { const a = mv ? Math.sin(t * 26) * 34 : 0; this.l1.setAttribute('transform', `rotate(${a.toFixed(1)} -6 -46)`); this.l2.setAttribute('transform', `rotate(${(-a).toFixed(1)} 10 -46)`); }
    this.bl -= dt; const sh = this.bl < 0; if (this.bl < -.13) this.bl = rnd(2, 6); if (sh !== this.sh) { this.sh = sh; this.ey.forEach(e => { e.style.display = sh ? 'none' : ''; }); }
  }
  hide() { this.g.style.display = 'none'; this.dead = true; }
}
let list = [];
defs();
function defs() { const d = document.createElementNS(NS, 'defs'); d.innerHTML = '<clipPath id="cl"><path d="M381 640H453V740A36 41 0 0 1 381 740Z"/></clipPath><clipPath id="cm"><path d="M377 559Q417 567 457 559C456 598 440 620 417 620 394 620 378 598 377 559Z"/></clipPath>'; stage.prepend(d); }

/* Kunibert selbst. Zeichnung in eigenen Koordinaten, Fuß bei (417, 868). */
const K = {
  mood: '', look: null, sq: 0, sv: 0, wave: 0, lean: 0, hatOn: true, bl: 3, t: 0, sleepy: false,
  build() { this.g = el(cactus(), back); const q = s => this.g.querySelector(s); Object.assign(this, { all: q('.Kall'), bd: q('.body'), aL: q('.aL'), aR: q('.aR'), hat: q('.hat'), mouth: q('.mouth'), pu: q('.pu'), open: q('.open'), shut: q('.shut'), slee: q('.slee'), brow: q('.brow'), blu: q('.blu'), owlIn: q('.owlIn'), shade: q('.shade') }); this.blu.innerHTML = BLOSSOM; this.owlIn.innerHTML = `<g transform="translate(417 800)">${OWL}</g>`; this.bloom(mem.get('bluete', false) ? 1 : 0); this.set('smile'); this.owl(true); },
  pos: () => ({ x: W / 2, y: H * .8, s: .8 }),
  at() { return this.pos(); },
  pt(x, y) { const p = this.pos(); return { x: p.x + (x - 417) * p.s, y: p.y + (y - 868) * p.s }; },
  bloom(k) { this.bk = k; this.blu.setAttribute('transform', `translate(243 452) scale(${k.toFixed(3)}) rotate(${(k * 60 - 60).toFixed(1)})`); this.blu.style.display = k ? '' : 'none'; },
  owl(v) { this.owlOn = v; this.owlIn.style.display = v ? '' : 'none'; },
  hatV(v) { this.hatOn = v; this.hat.style.display = this.shade.style.display = v ? '' : 'none'; },
  set(m) { if (m === this.mood) return; this.mood = m; const mo = m === 'laugh' || m === 'close' ? 'smile' : m; this.mouth.innerHTML = (MOUTH[mo] || MOUTH.smile).replace('class="mo"', 'fill="#7a2c38" class="ol" stroke-width="5"').replace('class="ln"', 'fill="none" class="ol" stroke-width="7"') + (mo === 'smile' ? '<ellipse cx="417" cy="618" rx="25" ry="16" fill="#ff7a90" clip-path="url(#cm)"/>' : '');
    this.eyes(m === 'laugh' ? 'shut' : m === 'yawn' || m === 'close' ? 'slee' : 'open'); this.brow.setAttribute('transform', m === 'o' ? 'translate(0 -14)' : ''); },
  eyes(e) { this.ee = e; this.bs = false; for (const k of ['open', 'shut', 'slee']) this[k].style.display = k === e ? '' : 'none'; },
  jump(v = 3) { this.sv = v * (calm() ? .4 : 1); },
  giggle(ms = 1300) { this.set('laugh'); this.jump(4); this.gig = 1; snd.giggle(); wait(ms, () => { this.gig = 0; if (this.mood === 'laugh') this.set('smile'); }); },
  draw(dt, t) {
    const p = this.pos(), m = calm() ? .35 : 1; this.sv += (-this.sq * 170 - this.sv * 9) * dt; this.sq = clamp(this.sq + this.sv * dt, -.2, .2);
    const br = Math.sin(t * 1.700) * .008 * m, sway = Math.sin(t * .9) * .7 * m + this.lean * (2.500 + Math.sin(t * 5) * 1.200 * m) + (this.gig ? Math.sin(t * 30) * 1.600 * m : 0);
    this.g.setAttribute('transform', `translate(${p.x.toFixed(1)} ${p.y.toFixed(1)}) rotate(${sway.toFixed(2)}) scale(${(p.s * (1 + this.sq - br)).toFixed(4)} ${(p.s * (1 - this.sq + br)).toFixed(4)}) translate(-417 -868)`);
    const wv = this.wave > 0 ? Math.sin(t * 9) * 13 - 9 : Math.sin(t * 1.300) * 2; if (this.wave > 0) this.wave -= dt;
    this.aR.setAttribute('transform', `rotate(${(wv * m).toFixed(1)} 500 540)`); this.aL.setAttribute('transform', `rotate(${(Math.sin(t * 1.100 + 1) * 1.800 * m - this.lean * 3).toFixed(1)} 335 620)`);
    if (this.hatOn) this.hat.setAttribute('transform', `translate(0 ${(-this.sq * 90 + Math.max(0, this.sv) * -1.500).toFixed(1)}) rotate(${(Math.sin(t * 1.200) * .8 * m + this.lean * Math.sin(t * 11) * 2 * m).toFixed(1)} 417 370)`);
    let lx = Math.sin(t * .5) * 5, ly = 0; if (this.look) { const c = this.pt(417, 500), a = this.look.x - c.x, b = this.look.y - c.y, d = Math.hypot(a, b) || 1, q = Math.min(1, d / 120); lx = a / d * 13 * q - 3; ly = b / d * 16 * q - 4; }
    this.px = lerp(this.px || 0, lx, Math.min(1, dt * 9)); this.py = lerp(this.py || 0, ly, Math.min(1, dt * 9)); this.pu.setAttribute('transform', `translate(${this.px.toFixed(1)} ${this.py.toFixed(1)})`);
    this.bl -= dt; if (this.ee === 'open') { const b = this.bl < 0; if (this.bl < -.14) this.bl = rnd(2.500, 5.500); if (b !== this.bs) { this.bs = b; this.open.style.display = b ? 'none' : ''; this.slee.style.display = b ? '' : 'none'; } }
    const mk = talking && (this.mood === 'smile' || this.mood === 'soft' || this.mood === 'o') ? .62 + Math.abs(Math.sin(t * 11)) * .42 : 1; this.mk = lerp(this.mk || 1, mk, .5); this.mouth.setAttribute('transform', `translate(0 ${(562 * (1 - this.mk)).toFixed(1)}) scale(1 ${this.mk.toFixed(3)})`);
  }
};
K.build();

/* ---------- Glitzer: kleine Sterne über allem ---------- */
const px = p => ({ x: p.x * K1, y: p.y * K1 });
function sparkle(p, n = 10, big = 1) {
  if (calm()) n = Math.ceil(n / 3); const q = px(p), cols = ['#ffd94f', '#fff', '#ff8fb0', '#7fd6f0', '#ffb35c'];
  for (let i = 0; i < n; i++) {
    const s = document.createElementNS(NS, 'svg'), r = rnd(16, 34) * big, a = i / n * 6.283 + rnd(-.3, .3), d = rnd(60, 170) * big * (calm() ? .4 : 1);
    s.setAttribute('viewBox', '-26 -26 52 52'); s.setAttribute('width', r); s.setAttribute('height', r); s.innerHTML = `<path d="${starPath(21, .44)}" fill="${cols[i % 5]}" stroke="#1d3a2a" stroke-width="4" stroke-linejoin="round"/>`; $('#fx').appendChild(s);
    const x = q.x - r / 2, y = q.y - r / 2, X = x + Math.cos(a) * d, Y = y + Math.sin(a) * d, A = s.animate([{ transform: `translate(${x}px,${y}px) scale(.2)`, opacity: 1 }, { transform: `translate(${X}px,${Y}px) scale(1.100) rotate(${rnd(-90, 90)}deg)`, opacity: 1, offset: .55 }, { transform: `translate(${X}px,${Y + 70 * big}px) scale(.3) rotate(${rnd(-160, 160)}deg)`, opacity: 0 }], { duration: rnd(900, 1500), easing: 'cubic-bezier(.2,.7,.4,1)' });
    A.onfinish = () => s.remove();
  }
}
const party = () => { snd.joy(); K.jump(5); [[.5, .35], [.22, .45], [.78, .45]].forEach((p, i) => wait(i * 220, () => sparkle({ x: W * p[0], y: H * p[1] }, 14, 1.300))); list.forEach((a, i) => { if (!a.o.still) wait(i * 90, () => a.hop(5)); }); };
const LOB = ['Super gemacht!', 'Toll!', 'Das hast du fein gemacht!', 'Prima!', 'Juhu, geschafft!'];

/* ---------- Finger: jeder Finger nimmt die nächste Figur, auch wenn er knapp daneben liegt ---------- */
const fingers = new Map(); let lastTouch = performance.now(), hints = 0;
const at = e => ({ x: e.clientX / K1, y: e.clientY / K1 });
stage.addEventListener('pointerdown', e => {
  if (e.button > 0) return; lastTouch = performance.now(); unhint(); const p = at(e); let b = null, bd = 1e9;
  for (const a of list) if (a.tap && !a.dead) { const d = Math.hypot(p.x - a.c.x, p.y - (a.c.y - (a.o.cy || 0) * (a.c.s || 1))) - Math.max(a.r * (a.c.s || 1), 42 / K1); if (d < 24 && d < bd) { bd = d; b = a; } }
  try { stage.setPointerCapture(e.pointerId); } catch (_) {}
  fingers.set(e.pointerId, { a: b, p, p0: p, moved: false }); K.look = p;
  if (b) { snd.tap(); b.hop(3); if (b.down) b.down(p); }
  else if (scene.down && scene.down(p) !== undefined) return;
  else { sparkle(p, 3, .7); note(pick(PENTA) / 2, { d: .4, v: .08 }); const c = K.pt(417, 600), s = K.pos().s; if (Math.abs(p.x - c.x) < 100 * s && Math.abs(p.y - c.y) < 270 * s && !talking && scene.poke) scene.poke(); }
});
stage.addEventListener('pointermove', e => { const f = fingers.get(e.pointerId); if (!f) return; f.p = at(e); K.look = f.p; if (!f.moved && Math.hypot(f.p.x - f.p0.x, f.p.y - f.p0.y) > 16) f.moved = true; if (f.moved && f.a && f.a.drag && !f.a.dead) f.a.drag(f.p); if (scene.move) scene.move(f.p, f); });
const lift = e => { const f = fingers.get(e.pointerId); if (!f) return; fingers.delete(e.pointerId); lastTouch = performance.now(); wait(1500, () => { if (!fingers.size) K.look = null; }); if (f.a && !f.a.dead) { if (f.moved && f.a.drag) f.a.drop(f.p); else if (f.a.tap) f.a.tap(f.p); } if (scene.up) scene.up(f); };
stage.addEventListener('pointerup', lift); stage.addEventListener('pointercancel', lift);

/* Hilfehand */
let handA = null;
function unhint() { if (handA) { handA.cancel(); handA = null; } }
function hint() {
  const h = scene.hint && scene.hint(); lastTouch = performance.now(); if (!h) return; hints++; if (hints % 2 === 1 && last && !talking) say(last, { stay: true });
  const a = px(h.at || h.from || h), b = h.to && px(h.to), T = (p, s) => `translate(${p.x}px,${p.y}px) scale(${s})`;
  handA = $('#hand').animate(b ? [{ transform: T(a, 1.200), opacity: 0 }, { transform: T(a, .95), opacity: 1, offset: .2 }, { transform: T(b, .95), opacity: 1, offset: .8 }, { transform: T(b, 1.200), opacity: 0 }] : [{ transform: T(a, 1.250), opacity: 0 }, { transform: T(a, 1.200), opacity: 1, offset: .2 }, { transform: T(a, .9), opacity: 1, offset: .4 }, { transform: T(a, 1.150), opacity: 1, offset: .58 }, { transform: T(a, .9), opacity: 1, offset: .75 }, { transform: T(a, 1.200), opacity: 0 }], { duration: 2400, easing: 'ease-in-out' });
}

/* ---------- Szenen ---------- */
let scene = null, sceneT = 0;
const P = (fx, fy, s = 1) => () => ({ x: W * fx, y: H * fy, s });
const mk = (html, pos, o = {}) => new Actor(html, pos, o);
const small = () => !port && K1 < .8;            // Handy im Querformat
const LS = () => port ? 1 : small() ? .92 : 1;
function go(s) {
  clearAll(); unhint(); wind.stop(); fingers.clear(); scene = s; hush(); list.forEach(a => a.g.remove()); list = []; front.innerHTML = ''; back.querySelectorAll('.sc').forEach(g => g.remove());
  $('#fx').innerHTML = ''; $('#end').classList.remove('on'); document.body.classList.remove('night'); document.body.classList.toggle('nohome', s === home && !HOST); $('#menu').classList.toggle('off', s !== home); $('#title').style.opacity = s === home ? '' : 0;
  Object.assign(K, { look: null, wave: 0, lean: 0, gig: 0 }); K.hatV(true); K.owl(true); K.set('smile'); K.g.style.display = ''; hints = 0; last = ''; lastTouch = performance.now();
  scene = s; sceneT = 0; K.pos = s.k; layout(); s.enter();
}
/* Am Ende: Lob, Glitzer, Kunibert gähnt und verabschiedet sich. */
function finale(first) {
  scene.over = true; hush(); K.look = null;
  party(); say(first, { then: () => wait(700, () => { K.set('yawn'); snd.yawn(); K.wave = 0; wait(1700, () => { K.set('soft'); K.wave = 2.500; say('Das war schön. Bis bald!', { stay: true, then: () => { K.set('close'); $('#end').classList.add('on'); wait(15000, () => go(home)); } }); }); }) });
}

/* Start */
const mPx = () => { const r = $('#menu').getBoundingClientRect(); return r.height; };
const home = {
  k: () => { const b = H - (mPx() + 14) / K1 - (port ? 60 : 26), top = (port ? 168 : small() ? 58 : 92) / K1; return { x: W / 2, y: b, s: Math.min(port ? 1.180 : .95, (b - top) / 640) }; },
  enter() {
    this.over = false; const b = () => K.pos().y, z = () => port ? .92 : small() ? .8 : .95, x = (l, p) => W * (port ? p : l);
    const who = (html, pos, o, name, f) => { const a = mk(html, pos, { cy: 60, ...o }); a.tap = () => { a.hop(6); f(); say(name); }; return a; };
    who(HP, () => ({ x: x(.12, .12), y: b() + 6, s: z() }), {}, 'Ich bin Papa Hase!', snd.hop); who(HM, () => ({ x: x(.215, .27), y: b() + 22, s: z() * .94 }), {}, 'Ich bin Mama Hase!', snd.hop);
    who(HK, () => ({ x: x(.29, .17), y: b() + (port ? 46 : 34), s: z() * .62 }), {}, 'Und ich bin das Hasenkind!', snd.squeak);
    who(PEPE, () => ({ x: x(.79, .84), y: b() + (port ? 56 : 14), s: z(), f: -1 }), {}, 'Ich bin Pepe, der Strandläufer!', snd.peep); who(LIZ, () => ({ x: x(.9, .91), y: wallY() - 6, s: z() * .8, f: -1 }), { cy: 30 }, 'Ich bin die Eidechse. Ich mag die Sonne!', snd.squeak);
    who(HUM, () => ({ x: x(.735, .12), y: b() - (port ? 575 : 470) * K.pos().s, s: z() * .85, f: port ? 1 : -1 }), { fly: 1, hum: 1, cy: 0 }, 'Ich bin der Kolibri!', snd.hum);
    K.wave = 4; K.jump(3); const hi = mem.get('bluete', false) ? 'Hola! Ich bin Kunibert Kaktus. Schau, meine Blüte! Was wollen wir spielen?' : 'Hola! Ich bin Kunibert Kaktus. Was wollen wir spielen?';
    this.hi = hi; const p = home.greeted || HOST; home.greeted = home.greeted || !!HOST; if (p) wait(500, () => say(hi)); else { last = hi; }
  },
  poke() { const c = pick(['Hihi, das kitzelt!', 'Huhu, hier wohnt Lupita!', 'Hola!']); K.giggle(); if (c[2] === 'h') snd.owl(); K.wave = 1.500; say(c, { rep: false }); },
  hint() { const g = [...document.querySelectorAll('.g')], b = g[hints % 6].getBoundingClientRect(); return { at: { x: (b.left + b.width / 2) / K1, y: (b.top + b.height / 2) / K1 } }; }
};

/* 1. Der große Wind */
const sturm = {
  k: () => ({ x: W * (port ? .37 : .42), y: port ? H * .7 : H * .845, s: port ? Math.min(.98, H / 1500) : small() ? .74 : .8 }),
  lee(i) { const k = K.pos(), s = LS(), a = port ? [[.62, .012], [.745, -.012], [.68, .07], [.87, .02], [.85, .095]] : [[.60, -.01], [.69, -.03], [.645, .085], [.80, -.02], [.79, .09]]; return () => ({ x: W * a[i][0], y: K.pos().y + H * a[i][1] * (port ? 1 : 1), s: s * [.9, .85, .62, .86, .9][i], f: -1 }); },
  enter() {
    this.over = false; this.n = 0; this.pow = 1; K.set('o'); K.lean = 1; K.owl(false);
    const sc = document.createElementNS(NS, 'g'); sc.setAttribute('class', 'sc'); back.prepend(sc); this.rug = sc; this.layout();
    const add = (html, pos, o, goal, n, f, txt) => { const a = mk(html, pos, { cy: 60, turn: 1, ...o }); a.shiver = 1; const save = () => { if (a.safe) return; a.safe = true; a.held = null; f(); a.to(goal, o.fly ? 1.100 : .85, { arc: o.fly ? 120 : 90, e: ease.io, then: () => { a.shiver = 0; snd.land(); sparkle({ x: a.c.x, y: a.c.y - 50 }, 6, .8); a.o.turn = 0; if (o.done) o.done(a); this.saved(txt); } }); a.tap = null; }; a.tap = save; a.drag = p => { if (!a.safe) { a.tw = null; a.held = { x: p.x, y: p.y + 55 }; a.shiver = .5; } }; a.drop = save; return a; };
    const Y = (l, p) => port ? H * p : H * l;
    add(HP, () => ({ x: W * (port ? .15 : .1), y: Y(.80, .80), s: .95 * LS() }), {}, this.lee(0), 1, snd.hop, 'Papa Hase ist sicher.');
    add(HM, () => ({ x: W * (port ? .36 : .22), y: Y(.965, .87), s: .9 * LS() }), {}, this.lee(1), 1, snd.hop, 'Mama Hase ist sicher.');
    add(HK, () => ({ x: W * (port ? .14 : .115), y: Y(.965, .92), s: .66 * LS() }), {}, this.lee(2), 1, snd.squeak, 'Das Hasenkind ist sicher.');
    add(LIZ, () => ({ x: W * (port ? .62 : .5), y: Y(.965, .93), s: .88 * LS() }), { cy: 30 }, this.lee(4), 1, snd.squeak, 'Die Eidechse ist sicher.');
    add(PEPE, () => ({ x: W * (port ? .84 : .34), y: Y(.975, .86), s: .9 * LS() }), {}, this.lee(3), 1, snd.peep, 'Pepe ist sicher.');
    add(OWL, () => ({ x: W * (port ? .9 : .17), y: wallY() - 8, s: 1 * LS() }), { fly: 0, done: a => { a.hide(); K.owl(true); K.jump(2); snd.owl(); } }, () => ({ ...K.pt(417, 792), s: K.pos().s }), 1, snd.owl, 'Lupita ist in ihrem Loch.').o.owl = 1;
    add(HUM, () => ({ x: W * (port ? .86 : .07), y: port ? H * .33 : H * .33, s: 1 * LS() }), { fly: 1, hum: 1, cy: 0 }, () => ({ ...K.pt(585, 418), s: .82 * LS(), f: -1 }), 1, snd.hum, 'Der Kolibri ist unter dem Sombrero.');
    this.lv = Array.from({ length: calm() ? 5 : 13 }, (_, i) => { const g = el(LEAF(['#e58a2e', '#79b843', '#e5484d', '#ffc84a'][i % 4]), front); return { g, x: rnd(-200, W), y: rnd(.1, .95), v: rnd(300, 520), a: rnd(30, 70), p: rnd(0, 6), s: rnd(.8, 1.250) }; });
    snd.gust(); wait(300, () => say('Huiii, der große Wind! Den Tieren ist kalt. Tipp sie an, dann kommen sie hinter mich!', { stay: true }));
  },
  layout() { if (!this.rug) return; const a = this.lee(1)(), b = this.lee(2)(), cx = W * (port ? .755 : .71), cy = (a.y + b.y) / 2 - 6, rx = W * (port ? .235 : .175), ry = Math.max(58, (b.y - a.y) * .82); this.rug.innerHTML = `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="#e5484d" ${O}/><ellipse cx="${cx}" cy="${cy}" rx="${rx * .84}" ry="${ry * .8}" fill="none" stroke="#ffc84a" stroke-width="9"/><ellipse cx="${cx}" cy="${cy}" rx="${rx * .66}" ry="${ry * .6}" fill="#2fa58f"/><ellipse cx="${cx}" cy="${cy}" rx="${rx * .46}" ry="${ry * .38}" fill="none" stroke="#fff3df" stroke-width="7" stroke-dasharray="14 12"/>`; },
  saved(t) { this.n++; snd.step(this.n - 1); K.jump(2); if (this.n < 7) { say(t, { rep: false }); this.soft = 1 - this.n / 9; } else { this.soft = 0; K.lean = 0; wait(900, () => { K.set('smile'); say('Jetzt sind alle in Sicherheit!', { then: () => finale(pick(LOB)) }); sparkle(K.pt(417, 420), 12, 1.200); }); } },
  soft: 1,
  tick(dt, t) { const goal = this.over || this.n >= 7 ? 0 : 1 - this.n / 10; this.pow = lerp(this.pow, goal, dt * .9); wind.set(this.pow * .9); K.lean = this.pow; if (this.n > 2 && this.mood !== 1 && this.n < 7) K.set('soft');
    for (const l of this.lv) { l.x += l.v * dt * (.25 + this.pow); if (l.x > W + 60) { if (this.pow < .12) { l.g.style.display = 'none'; continue; } l.x = -60; l.y = rnd(.08, .95); } const k = K.pos(), over = clamp(1 - Math.abs(l.x - k.x - 120) / 330, 0, 1), y = l.y * H + Math.sin(t * 2 + l.p) * l.a, y2 = Math.min(y, k.y - 520 * k.s); l.g.setAttribute('transform', `translate(${l.x.toFixed(1)} ${lerp(y, y2, ease.io(Math.min(1, over * 1.700))).toFixed(1)}) rotate(${(t * 160 * (.3 + this.pow) + l.p * 60).toFixed(0)}) scale(${l.s})`); } },
  poke() { say('Ich bin stark. Der Wind kann mir nichts tun!', { rep: false }); },
  hint() { const a = list.find(a => a.tap && !a.safe); return a && { at: { x: a.c.x, y: a.c.y - (a.o.cy || 0) } }; }
};
sturm.enter = (f => function () { this.n = 0; f.call(this); })(sturm.enter);

/* 2. Kunibert gießen */
const giessen = {
  k: () => ({ x: W * (port ? .42 : .43), y: port ? H * .74 : H * .88, s: port ? Math.min(1.120, H / 1330) : small() ? .82 : .92 }),
  rest: () => ({ x: W * (port ? .78 : .77), y: port ? H * .90 : H * .93, s: port ? 1.150 : 1.100 }),
  spot() { const p = K.pt(417, 868), s = giessen.rest().s; return { x: p.x + 330 * K.pos().s * (port ? .93 : 1) + (port ? 0 : 20), y: p.y - 250 * K.pos().s, s }; },
  enter() {
    this.over = false; this.n = 0; this.extra = 0; this.tilt = 0; this.pour = 0; this.dr = []; this.idle = 0; this.ready = false; K.set('soft');
    const sc = document.createElementNS(NS, 'g'); sc.setAttribute('class', 'sc'); back.appendChild(sc); this.soil = sc; this.layout();
    this.meter = [0, 1, 2].map(i => { const a = mk(`<path d="M0-30C14-8 21 0 21 13A21 21 0 0 1-21 13C-21 0-14-8 0-30Z" fill="rgba(255,255,255,.75)" ${O4} stroke-dasharray="9 8"/><g class="full" style="display:none"><g transform="scale(1.380)">${DROP}</g></g>`, () => ({ x: W * (port ? .3 : .1) + (port ? (i - 1) * 76 : 0), y: port ? H * .885 : H * (small() ? .42 : .36) + i * 84, s: 1 }), { still: 1 }); return a; });
    const c = this.can = mk(`<g class="can">${CAN}</g>`, this.rest, { cy: 50, r: 120, still: 1 }); this.cg = c.g.querySelector('.can');
    c.down = () => { this.hold = true; };
    c.drag = p => { c.tw = null; this.busy = false; this.auto = 0; const s = this.spot(); c.held = { x: clamp(p.x, s.x - 60, W - 60), y: clamp(p.y + 70, H * .3, H * .97) }; };
    c.drop = () => { this.hold = false; c.pos = (q => () => q)({ ...c.c }); c.held = null; this.back(); };
    c.tap = () => { this.hold = false; if (this.busy) return; this.busy = true; c.to(() => this.spot(), .5, { arc: 40, then: () => { this.auto = 1; } }); };
    wait(400, () => say('Ich habe ein bisschen Durst. Gieß mich bitte mit der Kanne!', { stay: true }));
  },
  back() { wait(200, () => { if (!this.hold && !this.auto) this.can.to(this.rest, .6, { arc: 30, then: () => { this.busy = false; } }); }); },
  layout() { if (!this.soil) return; const p = K.pt(417, 868), s = K.pos().s, w = (this.n || 0) / 3, c = ['#e6bd74', '#cf9f5c', '#b98548', '#a37039'][Math.min(3, this.n || 0)]; this.soil.innerHTML = `<g transform="translate(${p.x} ${p.y}) scale(${s})"><path d="M-250 26C-230-18-160-30-92-34Q0-8 92-34C160-30 230-18 250 26 190 58-190 58-250 26Z" fill="${c}" ${O} stroke-width="6" style="transition:fill .6s"/><path d="M-180 14h26M-60 32h34M70 20h24M150 30h26M-120-8h14M110-8h18" stroke="rgba(29,58,42,.4)" stroke-width="6" stroke-linecap="round"/>${w ? `<ellipse cx="150" cy="8" rx="${34 + w * 40}" ry="${8 + w * 8}" fill="#6dbfe4" opacity=".85"/>` : ''}</g>`; },
  tick(dt) {
    const c = this.can, s = this.spot(), near = Math.hypot((c.c.x - s.x) * .7, (c.c.y - s.y) * .5) < 190; const want = (this.auto || this.hold && c.held && near) && !this.over; this.tilt = lerp(this.tilt, want ? 1 : this.hold && c.held ? .35 : 0, Math.min(1, dt * 6)); this.cg.setAttribute('transform', `rotate(${(-38 * this.tilt).toFixed(1)} 0 -50)`);
    if (want && this.tilt > .8) { this.pour -= dt; if (this.pour <= 0) { this.pour = .85; this.drop(); if (this.auto) { this.auto = 0; this.home = true; wait(650, () => { this.busy = false; if (!this.hold) this.back(); }); } } } else this.pour = Math.min(this.pour, .12);
    for (const d of this.dr) { d.v += 1300 * dt; d.y += d.v * dt; const e = K.pt(0, 850).y; if (d.y > e) { d.g.remove(); d.off = 1; this.hit(d.x, e); } else d.g.setAttribute('transform', `translate(${d.x} ${d.y}) scale(1.250)`); } this.dr = this.dr.filter(d => !d.off);
    if (this.n >= 3 && this.ready && !this.over) { this.idle += this.hold || this.dr.length || talking ? 0 : dt; if (this.idle > 4.500 || this.extra >= 4 && !talking) finale('Toll gegossen!'); }
  },
  drop() { const c = this.can.c, a = -38 * Math.PI / 180, vx = -134, vy = -28, x = c.x + (vx * Math.cos(a) - vy * Math.sin(a)) * c.s, y = c.y + (-50 + vx * Math.sin(a) + vy * Math.cos(a)) * c.s; this.dr.push({ g: el(DROP, front), x, y, v: 40 }); },
  hit(x, y) {
    sparkle({ x, y }, 3, .6); if (this.over) return; snd.drop(this.n + this.extra);
    if (this.n < 3) { const m = this.meter[this.n++]; m.g.querySelector('.full').style.display = ''; m.hop(6); this.layout(); K.jump(2.500); if (this.n < 3) { K.set('smile'); say(['Eins!', 'Zwei!'][this.n - 1], { rep: false }); } else { K.set('smile'); K.wave = 2; snd.twinkle(); say('Drei! Danke, das reicht! Ein Kaktus mag es trocken.', { then: () => { this.ready = true; this.idle = 0; } }); } }
    else { this.extra++; this.idle = 0; this.ready = true; K.giggle(); say('Hihi! Ich bin schon satt.', { rep: false }); }
  },
  poke() { say(this.n < 3 ? 'Ich trinke nur ganz wenig.' : 'Ich bin schon satt.', { rep: false }); },
  hint() { return this.n < 3 && { at: { x: this.can.c.x, y: this.can.c.y - 50 } }; }
};

/* 3. Der fliegende Sombrero */
const hut = {
  k: () => ({ x: W * (port ? .5 : .4), y: port ? H * .84 : H * .9, s: port ? Math.min(1.120, H / 1350) : small() ? .76 : .86 }),
  spots: [() => ({ x: W * (port ? .7 : .8), y: H * (port ? .28 : .46), s: 1 }), () => ({ x: W * (port ? .27 : .13), y: H * (port ? .24 : .4), s: .88 }), () => ({ x: W * (port ? .62 : .86), y: H * (port ? .28 : .33), s: .8 })],
  enter() {
    this.over = false; this.n = 0; const k = () => LS(), b = () => K.pos().y;
    mk(HK, () => ({ x: W * (port ? .13 : .1), y: b() + 20, s: .7 * k() })); mk(PEPE, () => ({ x: W * (port ? .88 : .62), y: b() + 26, s: .9 * k(), f: -1 })); if (!port) mk(HP, () => ({ x: W * .74, y: b() + 10, s: .9 * k() }));
    list.forEach(a => { a.o.cy = 60; a.tap = () => { a.hop(6); snd.squeak(); }; });
    const h = this.h = mk(`<g transform="translate(0 -40) scale(.86) translate(-417 -300)">${HAT}</g>`, () => ({ x: W / 2, y: -300 }), { r: 175, still: 1 }); h.idle = t => ({ x: Math.sin(t * .9) * 26, y: Math.sin(t * 1.700) * 14, r: Math.sin(t * 1.200) * 9 }); h.g.style.display = 'none';
    wait(300, () => say('Schau mal, mein schöner Sombrero!', { then: () => this.blow() }));
  },
  onHead: () => { const p = K.pt(417, 300), s = K.pos().s / .86; return { x: p.x, y: p.y + 40 * s, s }; },
  blow() {
    snd.gust(); this.gust = 1.400; wait(650, () => {
      const h = this.h; h.g.style.display = ''; h.c = { ...this.onHead() }; h.tap = null; K.hatV(false); K.set('o'); K.jump(3); h.to(this.spots[this.n], 1.500, { arc: 120, spin: this.n % 2 ? -360 : 360, e: ease.out }); snd.whoosh();
      wait(700, () => { h.tap = h.drop = () => this.back(); h.drag = null; });
      say(['Oh! Mein Hut fliegt weg! Tipp auf den Hut!', 'Huch, schon wieder! Fang ihn bitte!', 'So ein frecher Wind! Wo ist mein Hut?'][this.n], { stay: true });
    });
  },
  back() { const h = this.h; h.tap = h.drop = null; h.idle2 = h.idle; h.idle = null; sparkle(h.c, 8); snd.whoosh(); hush(); K.look = null; h.to(this.onHead, 1.250, { arc: 70, spin: this.n % 2 ? 360 : -360, then: () => { h.g.style.display = 'none'; h.idle = h.idle2; K.hatV(true); K.jump(6); K.set('smile'); snd.land(); sparkle(K.pt(417, 330), 10); this.n++; snd.step(this.n * 2); if (this.n < 3) say(['Danke! Da ist er wieder!', 'Juhu, du bist schnell!'][this.n - 1], { rep: false, then: () => wait(900, () => this.blow()) }); else say('Danke! Jetzt sitzt er ganz fest.', { then: () => finale(pick(LOB)) }); } }); },
  tick(dt) { this.gust = Math.max(0, (this.gust || 0) - dt); K.lean = lerp(K.lean, this.gust > 0 ? 1 : .15, dt * 4); wind.set(this.gust > 0 ? .8 : this.over ? 0 : .22); if (this.h.tap && !fingers.size) K.look = this.h.c; },
  poke() { say(K.hatOn ? 'Mein Hut ist riesig!' : 'Mein Kopf ist ganz nackig!', { rep: false }); K.giggle(); },
  hint() { return this.h.tap && { at: this.h.c }; }
};

/* 4. Sternschnuppen zählen */
const ZAHL = ['Eins!', 'Zwei!', 'Drei!', 'Vier!', 'Fünf!'], DOTS = [[252, 352], [334, 362], [417, 366], [500, 362], [582, 352]];
const nacht = {
  k: () => ({ x: W * (port ? .5 : .5), y: port ? H * .9 : H * .97, s: port ? Math.min(1, H / 1500) : small() ? .62 : .68 }),
  enter() {
    this.over = false; this.n = 0; this.live = []; this.next = 1.500; this.lane = 0; document.body.classList.add('night'); K.set('soft'); if (mem.get('bluete', false)) K.bloom(0);
    const d = document.createElementNS(NS, 'rect'); d.setAttribute('class', 'sc'); d.setAttribute('fill', '#1b2a66'); d.setAttribute('opacity', '.1'); d.setAttribute('pointer-events', 'none'); back.appendChild(d); this.dim = d; this.layout();
    mk(HK, () => ({ x: W * (port ? .15 : .2), y: K.pos().y - 10, s: .62 * LS() }), { still: 1, cy: 50 }).tap = () => snd.squeak(); mk(OWL, () => ({ x: W * (port ? .86 : .8), y: wallY() - 8, s: .85 * LS() }), { still: 1, cy: 50 }).tap = () => snd.owl(); K.owl(false);
    wait(600, () => say('Schau, Sternschnuppen! Tipp sie an, wir zählen zusammen!', { stay: true }));
  },
  layout() { if (this.dim) { this.dim.setAttribute('width', W); this.dim.setAttribute('height', H); } },
  tick(dt) {
    const max = this.n >= 4 ? 1 : 2; this.live = this.live.filter(a => !a.dead); this.next -= dt; if (this.over || this.n >= 5) return;
    if (this.live.filter(a => !a.got).length < Math.min(max, 5 - this.n) && this.next <= 0) { this.next = 3.200; this.spawn(); }
  },
  spawn() {
    const lane = this.lane++ % 3, dir = this.lane % 2 ? 1 : -1, y0 = port ? [.17, .27, .37][lane] : (small() ? [.27, .4, .33] : [.2, .36, .28])[lane], a = mk(`<g class="sh">${SHOOT}</g>`, () => ({ x: 0, y: 0 }), { r: 92, still: 1 }); let q = 0; const sp = calm() ? .075 : .105; this.live.push(a);
    a.pos = () => { const u = q; return { x: dir > 0 ? lerp(-60, W + 220, u) : lerp(W + 60, -220, u), y: H * y0 + u * H * .1, s: 1.050 }; };
    a.g.querySelector('.sh').setAttribute('transform', dir > 0 ? 'rotate(8)' : 'rotate(-8) scale(-1 1)'); hiss(1800, 3200, .9, .05, 3);
    a.idle = () => { if (!a.got) { q += sp * DT; if (q >= 1) a.kill(); } return {}; }; a.kill = () => { a.hide(); wait(0, () => { a.g.remove(); list = list.filter(x => x !== a); }); };
    a.tap = a.down = () => { if (a.got || this.n >= 5) return; a.got = true; a.tap = a.down = null; const i = this.n++; a.g.querySelector('.sh').innerHTML = `<path d="${starPath(38)}" fill="#ffd94f" ${O}/>`; a.g.querySelector('.sh').setAttribute('transform', ''); sparkle(a.c, 9); snd.step(i + 2); hush(); say(ZAHL[i], { rep: false, then: i === 4 ? () => this.wish() : undefined }); a.idle = null; a.spinning = 1; a.to(() => ({ ...K.pt(...DOTS[i]), s: K.pos().s * .62 }), .95, { arc: 60, spin: 360, then: () => { K.jump(2); note(1047 + i * 130, { d: .6, v: .1 }); } }); };
  },
  wish() { this.live.forEach(a => { if (!a.got) a.kill(); }); K.set('smile'); wait(500, () => say('Fünf Sternschnuppen! Jetzt darfst du dir etwas wünschen. Mach die Augen zu!', { rep: false, then: () => { K.set('close'); K.set('soft'); K.eyes('slee'); snd.twinkle(); wait(1600, () => snd.twinkle()); wait(3600, () => this.blossom()); } })); },
  blossom() { K.eyes('open'); K.set('o'); this.bl = 0; const b = K.pt(243, 455); sparkle(b, 14, 1.100); snd.twinkle(); const st = performance.now(), f = () => { if (scene !== this) return; const u = Math.min(1, (performance.now() - st) / 1300); K.bloom(ease.back(u)); if (u < 1) requestAnimationFrame(f); }; f(); mem.set('bluete', true); wait(900, () => { K.set('smile'); say('Oh! Schau, ich habe eine weiße Blüte bekommen!', { then: () => finale('Dein Wunsch fliegt jetzt zu den Sternen!') }); }); },
  leave() { K.bloom(mem.get('bluete', false) ? 1 : 0); },
  poke() { say('Psst, die Eule ist wach.', { rep: false }); snd.owl(); },
  hint() { const a = this.live.find(a => !a.got && a.c.x > 60 && a.c.x < W - 60); return a && { at: { x: a.c.x + (a.g ? 0 : 0), y: a.c.y } }; }
};

/* 5. Taco-Brunch */
const SPOT = { fisch: [-52, 0, 1], salsa: [44, 26, .8], guacamole: [-44, 50, .8], mais: [38, -34, .85], kohl: [-20, -48, .85], limette: [78, -2, .62] };
const taco = {
  ty: () => port ? H * .50 : H * (small() ? .60 : .62),
  k: () => ({ x: W * .5, y: port ? H * .62 : H * (small() ? .85 : .86), s: port ? Math.min(.98, (H * .62 - 190 / K1) / 640) : small() ? .67 : .78 }),
  plate: () => ({ x: W * .5, y: port ? H * .625 : H * .79, s: port ? Math.min(1.550, H * .00125) : small() ? 1.030 : 1.120 }),
  bowlAt: i => () => port ? { x: W * [.18, .5, .82][i % 3], y: H * (i < 3 ? .80 : .925), s: Math.min(1.300, H / 1000) } : { x: W * [.115, .245, .755, .885, .18, .82][i], y: H * [.71, .74, .74, .71, .905, .905][i], s: small() ? 1 : 1 },
  enter() {
    this.over = false; this.n = 0; K.set('smile');
    const sc = document.createElementNS(NS, 'g'); sc.setAttribute('class', 'sc'); back.appendChild(sc); this.tab = sc;
    const G = (html, l, p, s) => { const a = mk(html, () => ({ x: W * (port ? p : l), y: this.ty() + 26, s: s * LS() }), { cy: 60, par: back }); a.tap = () => { a.hop(6); snd.squeak(); }; return a; };
    G(HM, .15, .12, .95); G(HK, .255, .24, .7); G(PEPE, .85, .87, .95).pos = (f => () => ({ ...f(), f: -1 }))(list[2].pos); if (!port) G(HP, .755, .78, .92); back.appendChild(sc); this.layout();
    const p = this.pl = mk(`<g class="flat"><ellipse cx="0" cy="12" rx="172" ry="92" fill="rgba(29,58,42,.2)"/><ellipse rx="168" ry="90" fill="#fff" ${O}/><ellipse rx="150" ry="78" fill="none" stroke="#3f86d9" stroke-width="7" stroke-dasharray="5 15" stroke-linecap="round"/><path d="M-132-2C-130-46-70-68 2-66 78-66 130-44 132-2 134 40 74 64 0 64-76 66-134 42-132-2Z" fill="#f7d48b" ${O}/><g fill="#dfae5c" opacity=".75"><ellipse cx="-84" cy="-22" rx="15" ry="8"/><ellipse cx="62" cy="38" rx="17" ry="8"/><ellipse cx="-34" cy="44" rx="12" ry="6"/><ellipse cx="88" cy="-20" rx="10" ry="6"/><ellipse cx="8" cy="-42" rx="14" ry="6"/></g><g class="on"></g></g><g class="fold" style="display:none"></g>`, this.plate, { still: 1 }); this.on = p.g.querySelector('.on');
    Object.keys(FOOD).forEach((k, i) => {
      const f = FOOD[k], home = this.bowlAt(i), b = mk(bowl(f.a), home, { r: 84, cy: 10, still: 1 }), it = b.g.querySelector('.it'); let fly = null;
      const lift = () => { if (!fly) { fly = mk(f.a, () => { const c = home(); return { x: c.x, y: c.y - 12, s: c.s }; }, { still: 1 }); it.style.opacity = .25; } return fly; };
      const put = () => { const a = lift(); a.held = null; b.tap = b.drag = b.drop = null; const q = SPOT[k]; a.to(() => { const c = this.plate(); return { x: c.x + q[0] * c.s, y: c.y + q[1] * .72 * c.s, s: c.s * q[2] }; }, .55, { arc: 70, then: () => { a.hide(); list = list.filter(x => x !== a); a.g.remove(); it.style.display = 'none'; const g = el(f.a, this.on); g.setAttribute('transform', `translate(${q[0]} ${q[1] * .72}) scale(${q[2]} ${q[2] * .82})`); snd.splat(this.n); this.pl.hop(4); K.jump(2); sparkle({ x: a.c.x, y: a.c.y }, 5, .7); this.n++; const all = this.n === 6; say(f.t, { rep: false, then: () => { if (all && !this.fin) { this.fin = 1; this.eat(); } } }); } }); };
      b.tap = put; b.drag = p => { lift().held = { x: p.x, y: p.y - 18 / K1 }; }; b.drop = put; b.food = k;
    });
    this.fin = 0; wait(400, () => say('Wir machen Tacos! Leg alles auf die Tortilla!', { stay: true }));
  },
  layout() { if (!this.tab) return; const y = this.ty(), n = Math.ceil(W / 58); let s = `<path d="M-10 ${y}H${W + 10}V${H + 20}H-10Z" fill="#c98a4f" ${O} stroke-width="6"/><path d="M0 ${y + (H - y) * .36}H${W}M0 ${y + (H - y) * .7}H${W}" stroke="#a96e38" stroke-width="5"/><path d="M-10 ${y}H${W + 10}V${y + 18}H-10Z" fill="#e2a868" ${O}/>`; for (let i = 0; i < n; i++) s += `<path d="M${i * W / n} ${y + 16}h${W / n}l${-W / n / 2} 30Z" fill="${['#e5484d', '#ffc84a', '#2fa58f', '#ff8fb0', '#3f86d9'][i % 5]}" ${O4}/>`; this.tab.innerHTML = s; },
  eat() {
    K.set('smile'); snd.whoosh(); this.pl.hop(6); wait(260, () => { this.pl.g.querySelector('.flat').style.display = 'none'; const f = this.pl.g.querySelector('.fold'); f.style.display = ''; f.innerHTML = `<ellipse rx="168" ry="90" fill="#fff" ${O}/><ellipse rx="150" ry="78" fill="none" stroke="#3f86d9" stroke-width="7" stroke-dasharray="5 15" stroke-linecap="round"/><g class="tc"><path d="M-122 34C-124-60-60-104 6-104S132-54 130 34Z" fill="#e2b566" ${O}/><g transform="translate(-70 -58) scale(.62)">${FOOD.guacamole.a}</g><g transform="translate(-22 -90) scale(.62)">${FOOD.kohl.a}</g><g transform="translate(34 -90) scale(.66)">${FOOD.salsa.a}</g><g transform="translate(86 -54) scale(.6)">${FOOD.mais.a}</g><g transform="translate(4 -72) scale(.6)">${FOOD.fisch.a}</g><path d="M-124 40C-126-46-64-84 2-84S134-40 130 40Q0 60-124 40Z" fill="#f7d48b" ${O}/><g fill="#dfae5c" opacity=".75"><ellipse cx="-60" cy="-14" rx="17" ry="9"/><ellipse cx="50" cy="-36" rx="15" ry="8"/><ellipse cx="20" cy="14" rx="19" ry="9"/><ellipse cx="86" cy="12" rx="12" ry="7"/></g></g>`; snd.land(); sparkle({ x: this.plate().x, y: this.plate().y - 60 }, 14, 1.100); });
    wait(900, () => { snd.cheer(); K.wave = 3; K.jump(5); list.forEach((a, i) => wait(i * 70, () => a.hop(6))); say('¡Buen provecho!', { es: true, rep: false, then: () => { say('¡Buen provecho!', { es: true, pitch: 1.700, rep: false, then: () => this.bite() }); list.forEach((a, i) => wait(i * 60, () => a.hop(6))); } }); });
  },
  bite() { const c = this.pl.g.querySelector('.tc'), st = performance.now(); let b = 0; K.set('o'); const f = () => { if (scene !== this) return; const u = (performance.now() - st) / 2600, m = K.pt(417, 588), p = this.plate(), dx = (m.x - p.x) / p.s, dy = (m.y - p.y) / p.s + 20, v = ease.io(clamp(u * 2.600, 0, 1)), k = 1 - b * .3; c.setAttribute('transform', `translate(${dx * v} ${dy * v}) scale(${Math.max(.01, lerp(1, .8, v) * k)})`); const nb = clamp(Math.floor((u - .4) / .17) + 1, 0, 4); if (nb > b) { b = nb; snd.crunch(); K.jump(3); K.set(b % 2 ? 'smile' : 'o'); sparkle(m, 3, .5); if (b > 3) c.style.display = 'none'; } if (u < 1) requestAnimationFrame(f); else { K.set('laugh'); wait(300, () => finale('Mmh, das war lecker!')); } }; f(); },
  poke() { say('Mmh, ich habe Hunger!', { rep: false }); },
  hint() { const b = list.find(a => a.food && a.tap); return b && { from: b.c, to: this.plate() }; }
};

/* ---------- Bildknöpfe ---------- */
const MINI = (s, x, y, extra = '') => `<g transform="translate(${x} ${y}) scale(${s}) translate(-417 -868)">${cactus().replace(/ id="[^"]*"/g, '').replace('<g class="mouth"></g>', `<g>${MOUTH.smile.replace('class="mo"', 'fill="#7a2c38" class="ol" stroke-width="6"')}</g>`)}</g>${extra}`;
const face = (bgc, inner) => `<svg viewBox="0 0 120 120"><rect width="120" height="120" fill="${bgc}"/>${inner}</svg>`;
const GAMES = [
  ['Der große Wind', sturm, face('#bfe6f4', `<rect y="98" width="120" height="22" fill="#e79a6b"/>${MINI(.2, 46, 152)}<g transform="translate(101 112) scale(.38)">${HK}</g><g fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round"><path d="M56 24h34a9 9 0 1 0-9-9M66 40h36a8 8 0 1 1-8 8"/></g><g transform="translate(104 62) scale(.6) rotate(20)">${LEAF('#e58a2e')}</g><g transform="translate(18 16) scale(.55) rotate(-20)">${LEAF('#79b843')}</g>`)],
  ['Kunibert gießen', giessen, face('#fdeec4', `<g transform="translate(76 96) scale(.56) rotate(-26)">${CAN}</g><g transform="translate(17 70) scale(.62)">${DROP}</g><g transform="translate(30 92) scale(.5)">${DROP}</g><g transform="translate(12 102) scale(.4)">${DROP}</g>`)],
  ['Der fliegende Sombrero', hut, face('#a9dcf0', `<g fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round"><path d="M8 88h46a9 9 0 1 1-9 9M20 104h14M10 24h26"/></g><g transform="translate(62 58) rotate(-14) scale(.215) translate(-417 -310)">${HAT}</g>`)],
  ['Sternschnuppen zählen', nacht, face('#25356b', `<g fill="#fff7d8"><circle cx="20" cy="22" r="3"/><circle cx="98" cy="18" r="2.500"/><circle cx="104" cy="60" r="3"/><circle cx="16" cy="62" r="2"/></g><path d="M0 98H120V120H0Z" fill="#35659f"/><g transform="translate(74 62) rotate(24) scale(.78)">${SHOOT}</g>`)],
  ['Taco-Brunch', taco, face('#ffd9a8', `<g transform="translate(60 80) scale(.41)"><path d="M-122 34C-124-60-60-104 6-104S132-54 130 34Z" fill="#e2b566" ${O} stroke-width="8"/><g transform="translate(-78 -62) scale(.8)">${FOOD.guacamole.a}</g><g transform="translate(-14 -100) scale(.8)">${FOOD.kohl.a}</g><g transform="translate(50 -92) scale(.8)">${FOOD.salsa.a}</g><path d="M-124 40C-126-46-64-84 2-84S134-40 130 40Q0 60-124 40Z" fill="#f7d48b" class="ol" stroke-width="8"/><g fill="#dfae5c"><ellipse cx="-60" cy="-14" rx="17" ry="9"/><ellipse cx="50" cy="-36" rx="15" ry="8"/><ellipse cx="20" cy="14" rx="19" ry="9"/></g></g>`)]
];
const IC = {
  home: '<svg viewBox="0 0 48 48"><path d="M9 22v20h30V22L24 9z" fill="#ffc84a" stroke="#1d3a2a" stroke-width="3" stroke-linejoin="round"/><path d="M24 4 3 23l4 4L24 12l17 15 4-4z" fill="#e5484d" stroke="#1d3a2a" stroke-width="3" stroke-linejoin="round"/><path d="M19 42V31a5 5 0 0 1 10 0v11z" fill="#3f86d9" stroke="#1d3a2a" stroke-width="3" stroke-linejoin="round"/></svg>',
  on: '<svg viewBox="0 0 48 48" stroke="#1d3a2a" stroke-width="3.500" stroke-linejoin="round" stroke-linecap="round"><path d="M5 18h8L25 8v32L13 30H5z" fill="#5cbb63"/><path d="M32 17q5 7 0 14M38 11q10 13 0 26" fill="none"/></svg>',
  off: '<svg viewBox="0 0 48 48" stroke="#1d3a2a" stroke-width="3.500" stroke-linejoin="round" stroke-linecap="round"><path d="M5 18h8L25 8v32L13 30H5z" fill="#c9cfc8"/><path d="M33 18l11 12M44 18L33 30" stroke="#e5484d" stroke-width="5"/></svg>',
  again: '<svg viewBox="0 0 48 48"><path d="M37 14A17 17 0 1 0 41 27" fill="none" stroke="#1d3a2a" stroke-width="12" stroke-linecap="round"/><path d="M44 5L42 21 27 17Z" fill="#5cbb63" stroke="#1d3a2a" stroke-width="3.500" stroke-linejoin="round"/><path d="M37 14A17 17 0 1 0 41 27" fill="none" stroke="#5cbb63" stroke-width="6" stroke-linecap="round"/></svg>'
};
$('#bHome').innerHTML = $('#eHome').innerHTML = IC.home; $('#eAgain').innerHTML = IC.again;
/* Knöpfe lösen beim Loslassen aus, auch wenn der Finger etwas rutscht. */
function press(b, fn) {
  let id = null, busy = 0; const gap = b.id === 'bHome' || b.id === 'lHome' ? 800 : 300; const off = () => { id = null; b.classList.remove('dn'); };
  b.addEventListener('pointerdown', e => { if (e.button > 0) return; e.preventDefault(); id = e.pointerId; b.classList.add('dn'); audio(); snd.tap(); lastTouch = performance.now(); unhint(); try { b.setPointerCapture(id); } catch (_) {} });
  b.addEventListener('pointerup', e => { if (e.pointerId !== id) return; const r = b.getBoundingClientRect(); off(); if (e.clientX > r.left - 40 && e.clientX < r.right + 40 && e.clientY > r.top - 40 && e.clientY < r.bottom + 40) run(); });
  b.addEventListener('pointercancel', off); b.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); run(); } });
  const run = () => { const n = performance.now(); if (n - busy < gap) return; busy = n; fn(); };
}
GAMES.forEach(([n, s, pic]) => { const b = document.createElement('button'); b.className = 'g'; b.setAttribute('aria-label', n); b.innerHTML = pic; $('#menu').appendChild(b); press(b, () => { home.greeted = true; snd.hop(); go(s); }); });
press($('#bHome'), () => { if (scene === home) { if (HOST) { clearAll(); wind.stop(); HOST.home(); } } else { leave(); go(home); } }); press($('#eHome'), () => { leave(); go(home); }); press($('#eAgain'), () => { const s = scene; leave(); go(s); });
const leave = () => { if (scene.leave) scene.leave(); };
function tonUI() { $('#bTon').innerHTML = opt.ton ? IC.on : IC.off; $('#oTon').checked = opt.ton; }
function setTon(v) { opt.ton = v; if (HOST) HOST.sound(v); else mem.set('ton', v); if (master) master.gain.setTargetAtTime(v ? .55 : 0, ac.currentTime, .03); if (!v) { wind.stop(); if (SY) SY.cancel(); } else { audio(); snd.step(2); } tonUI(); }
press($('#bTon'), () => setTon(!opt.ton)); tonUI();

/* Elternbereich: drei Sekunden halten */
(() => { const b = $('#bRad'); let t = 0; const off = () => { clearTimeout(t); b.classList.remove('hold'); }; b.addEventListener('pointerdown', e => { e.preventDefault(); b.classList.add('hold'); try { b.setPointerCapture(e.pointerId); } catch (_) {} t = setTimeout(() => { off(); $('#oCalm').checked = calm(); $('#oRate').value = opt.rate; tonUI(); if (SY) SY.cancel(); $('#eltern').classList.add('on'); }, 3000); }); ['pointerup', 'pointercancel', 'pointerleave'].forEach(k => b.addEventListener(k, off)); })();
$('#oOk').addEventListener('click', () => { $('#eltern').classList.remove('on'); lastTouch = performance.now(); }); $('#oTon').addEventListener('change', e => setTon(e.target.checked));
$('#oCalm').addEventListener('change', e => { opt.calm = e.target.checked; mem.set('calm', opt.calm); setCalm(); }); $('#oRate').addEventListener('change', e => { opt.rate = +e.target.value; mem.set('rate', opt.rate); const u = SY && opt.ton && new VW.SpeechSynthesisUtterance('Hola! Ich bin Kunibert Kaktus.'); if (u) { SY.cancel(); u.lang = 'de-DE'; u.voice = best('de'); u.rate = opt.rate; SY.speak(u); } });

/* ---------- Größe, Drehen, Takt ---------- */
function layout() {
  const w = innerWidth || 1, h = innerHeight || 1; port = h > w; K1 = Math.min(w, h) / 700; if (!port && w / h < 1.15) K1 = w / 805; W = w / K1; H = h / K1; document.body.classList.toggle('port', port);
  for (const s of [bg, mid, stage]) s.setAttribute('viewBox', `0 0 ${W} ${H}`); world(); if (scene && scene.layout) scene.layout();
}
let rz = 0; addEventListener('resize', () => { layout(); clearTimeout(rz); rz = setTimeout(layout, 250); });
let DT = 0, lt = 0;
function frame(n) {
  requestAnimationFrame(frame); const dt = Math.min(.05, (n - lt) / 1000 || 0); lt = n; if (document.hidden || $('#eltern').classList.contains('on') || Buch.on) return; DT = dt; sceneT += dt; const t = n / 1000;
  if (scene.tick) scene.tick(dt, t); K.draw(dt, t); for (const a of list.slice()) if (!a.dead) a.draw(dt, t);
  if (n - lastTouch > (hints ? 11000 : 8000) && !talking && !scene.over && hints < 6 && !handA?.playState?.startsWith?.('run')) hint();
}
document.addEventListener('visibilitychange', () => { if (document.hidden) { if (SY) SY.cancel(); if (ac && !HOST) ac.suspend().catch(() => {}); } else { lastTouch = performance.now(); audio(); } });
// Beim allerersten Antippen darf die Stimme sprechen
addEventListener('pointerdown', e => { audio(); if (!home.greeted && scene === home) { home.greeted = true; if (!e.target.closest('button')) say(home.hi); } }, true);
['contextmenu', 'gesturestart', 'dblclick', 'selectstart'].forEach(k => document.addEventListener(k, e => e.preventDefault())); document.addEventListener('touchmove', e => { if (!e.target.closest('.ep, .roll, .reg')) e.preventDefault(); }, { passive: false });
addEventListener('keydown', e => { if (e.key === 'Escape' && !Buch.on) { if ($('#eltern').classList.contains('on')) $('#oOk').click(); else if (scene !== home) { leave(); go(home); } } });
layout(); go(home); requestAnimationFrame(frame);
/* ---------- Vorlese-Ecke: Kuniberts Bücher ---------- */
const Buch = (() => {
  let DATA = null, on = false, direct = false, book = null, pg = 0, my = 0, sheet = null, reading = false, tms = new Set(), lock = null, uts = [], turning = 0;
  const root = $('#buch'), CR = {};
  const later = (ms, f) => { const id = setTimeout(() => { tms.delete(id); f(); }, ms); tms.add(id); return id; };
  const data = () => { if (!DATA) { DATA = JSON.parse($('#stories').textContent); const D = DATA.d, ex = i => typeof D[i] === 'string' ? D[i] : (CR[i] || (CR[i] = D[i].map(ex).join(''))); DATA.b.forEach(b => b.pages.forEach(p => { p.svg = () => p.q.map(ex).join(''); })); } return DATA; };
  let uid = 0;
  /* Farbverläufe bekommen auf jeder Seite eigene Namen, damit sich zwei Seiten nie stören. */
  const art = (p, how = 'slice', vb) => { const u = 'b' + (++uid) + '_', [, , w, h] = p.v.split(' '); return `<svg class="art" viewBox="${vb || (h === '730' ? '0 0 1080 880' : `0 0 ${w} ${h}`)}" preserveAspectRatio="xMidYMax ${how}" role="img" aria-label="${p.a.replace(/"/g, '')}">${p.svg().replace(/id="([^"]+)"/g, `id="${u}$1"`).replace(/url\(#/g, 'url(#' + u).replace(/href="#/g, 'href="#' + u)}</svg>`; };
  /* Nur für die Stimme: Wörter so geschrieben, dass eine deutsche Stimme sie richtig liest. */
  const LAUT = [[/Qué padre/g, 'Ke padre'], [/Qué bonito/g, 'Ke bonito'], [/Hola/g, 'Ola'], [/Señor/g, 'Senjor'], [/Gracias/g, 'Grasias'], [/Sofía/g, 'Sofia'], [/Buenas noches/g, 'Buenas notsches'], [/Buenos días/g, 'Buenos Dias'], [/tortuguitas/g, 'Tortugitas'], [/Buen viaje/g, 'Buen Wiache'], [/Baja California/g, 'Bacha Kalifornia'], [/La Ventana/g, 'La Wentahna'], [/Kitesurfen/g, 'Keitsörfen'], [/Kitesurfer/g, 'Keitsörfer'], [/Kitesurf/g, 'Keitsörf'], [/Lieblingskiter/g, 'Lieblingskeiter'], [/Kitelehrerin/g, 'Keitlehrerin'], [/Kite/g, 'Keit'], [/Kiten/g, 'Keiten'], [/Surfer/g, 'Sörfer'], [/Mister Doug/g, 'Mister Dagg'], [/Maple/g, 'Mäipel'], [/Good morning/g, 'Gudd Moorning'], [/Oh no/g, 'Oh nou'], [/buddy/g, 'Baddi'], [/Come on, kids/g, 'Kamm on, Kidds'], [/No wind today/g, 'Nou Wind tudäi'], [/Merry Christmas/g, 'Merri Krissmes'], [/Feliz Navidad/g, 'Felis Nawidad'], [/Navidad/g, 'Nawidad'], [/Nochebuenas/g, 'Notsche-buenas'], [/Es la posada/g, 'Es la Possada'], [/Posada/g, 'Possada'], [/Pasen, pasen/g, 'Passen, passen'], [/Piñata/g, 'Pinjata'], [/Dale/g, 'Dahle'], [/dale/g, 'dahle'], [/Ponche/g, 'Pontsche'], [/Papel picado/g, 'Papell pikado'], [/Sorpresa/g, 'Sorpressa'], [/Feliz cumpleaños/g, 'Felis Kumpleanjos'], [/Eso, Noah/g, 'Esso, Noah'], [/Pancho/g, 'Pantscho'], [/HUUUUU|huuu/g, 'Huuh'], [/Fffffft/g, 'Fuuh'], [/Mmmh/g, 'Mjam'], [/Hmm, hmm|Hmm/g, 'So so'], [/Pssst/g, 'Psst'], [/KUNIBERT, UNSER EHRENGAST/g, 'Kunibert, unser Ehrengast'], [/Fin\./g, 'Fien.'], [/Muy bien/g, 'Mui bjen'], [/Adiós, ballenas/g, 'Adjos, bajenas'], [/ballenas/g, 'bajenas'], [/Ratoncito Pérez/g, 'Ratonsito Peres'], [/Ratoncito/g, 'Ratonsito'], [/las rayas voladoras/g, 'las rajas woladoras'], [/Tacos for all/g, 'Takos for oll'], [/A humpback whale/g, 'Ä hampbäck uäil'], [/Come back/g, 'Kamm bäck'], [/Good afternoon/g, 'Gudd afternuun'], [/How are you/g, 'Hau ar ju'], [/Very good, thank you/g, 'Werri gudd, ßänk ju'], [/And you/g, 'Änd ju'], [/Good night/g, 'Gudd neit'], [/Promise\./g, 'Promiss.'], [/Friends\./g, 'Frends.'], [/Sun“/g, 'Sann“'], [/Sea\./g, 'Sieh.'], [/Owl|owl/g, 'Aul'], [/Bienvenido/g, 'Bjenwenido'], [/Vamos/g, 'Wamos'], [/viento/g, 'wjento'], [/Chuy/g, 'Tschui'], [/Chubasco/g, 'Tschubasko'], [/Chiquito/g, 'Tschikito'], [/Lucía/g, 'Lusia'], [/Doña/g, 'Donja'], [/gracias/g, 'grasias'], [/Wingfoiler/g, 'Wingfeuler'], [/Wingfoil/g, 'Wingfeul'], [/Valentina/g, 'Walentina'], [/Paletero/g, 'Palletero'], [/[„“¡¿]/g, '']];
  const laut = t => { for (const [a, b] of LAUT) t = t.replace(a, b); return t; };
  /* Kleine Geräusche, passend zum Satz */
  const TONE = [[/Platsch|ins Wasser|Welle\. Wusch|Wusch/, () => { hiss(700, 2400, .2, .13, .7); hiss(2000, 500, .5, .1, .7, .12); }], [/Huhu/, () => snd.owl()], [/Klopf, klopf|klopfte es/, () => [0, .22, .44].forEach(a => note(180, { at: a, d: .09, to: 120, v: .22 }))], [/^Klick/, () => note(900, { d: .04, v: .12 })], [/Brumm, brumm/, () => note(70, { d: 1.6, v: .12, type: 'triangle', a: .3 })], [/Böe|Wind (bläst|blies|heulte|so stark)|HUU|Fffff|wirbelte/, () => hiss(260, 900, 1.8, .15, .8)], [/Pieks|Plopp|Bumm|geplumpst|landete auf dem Po/, () => note(420, { d: .14, to: 180, v: .16 })], [/lachte|kicherte|lachen|Hihi/, () => snd.giggle()], [/plitsch|Es regnete/, () => [0, 1, 2, 3, 4].forEach(i => note(1100 + (i * 377) % 500, { at: i * .16, d: .08, to: 1700, v: .07 }))], [/Kolibri/, () => snd.hum()], [/gähnte|gähnt/, () => snd.yawn()], [/Sterne|Mondlicht|Laternen an|Blüte leuchtete|Glitzer/, () => [1047, 1319, 1568].forEach((f, i) => note(f, { at: i * .14, d: 1, v: .045 }))], [/Hurra|jubelten|Sorpresa|klatschten(?! zurück)|Juhu/, () => snd.cheer()]];
  const saetze = t => t.replace(/([.!?…]“?)\s+(?=[„A-ZÄÖÜ¡¿])/g, '$1\u0001').split('\u0001');
  const SI = {
    next: '<svg viewBox="0 0 48 48"><path d="M8 17h16V7l19 17-19 17V31H8z" fill="#ffc84a" stroke="#1d3a2a" stroke-width="3.500" stroke-linejoin="round"/></svg>',
    play: '<svg viewBox="0 0 48 48"><path d="M14 7l27 17-27 17z" fill="#5cbb63" stroke="#1d3a2a" stroke-width="3.500" stroke-linejoin="round"/></svg>',
    pause: '<svg viewBox="0 0 48 48" fill="#5cbb63" stroke="#1d3a2a" stroke-width="3.500" stroke-linejoin="round"><rect x="9" y="8" width="11" height="32" rx="4"/><rect x="28" y="8" width="11" height="32" rx="4"/></svg>',
    shelf: '<svg viewBox="0 0 48 48" stroke="#1d3a2a" stroke-width="3" stroke-linejoin="round"><rect x="6" y="9" width="9" height="28" rx="2" fill="#e5484d"/><rect x="15" y="13" width="9" height="24" rx="2" fill="#3f86d9"/><path d="M25 15l8-3 9 23-8 3z" fill="#5cbb63"/><path d="M2 38h44v5H2z" fill="#c98a4f"/></svg>'
  };
  root.innerHTML = `<div class="reg"><div class="regt"><span></span><i class="pkt"></i></div><div class="bks"></div><button class="rb" id="rPrev" aria-label="Vorige Bücher">${SI.next}</button><button class="rb" id="rNext" aria-label="Mehr Bücher">${SI.next}</button></div><div class="les"><div class="blatt"></div><div class="lst"><button class="rb" id="lPrev" aria-label="Zurückblättern">${SI.next}</button><button class="rb" id="lPlay" aria-label="Vorlesen oder Pause"></button><button class="rb" id="lNext" aria-label="Weiterblättern">${SI.next}</button></div><div class="weg"><i></i><svg viewBox="-34 -66 68 72">${OWL.replace(/ id="[^"]*"/g, '')}</svg></div></div><button class="rb" id="lHome"></button>`;
  const blatt = root.querySelector('.blatt'), weg = root.querySelector('.weg'), bks = root.querySelector('.bks');
  root.querySelector('.regt span').textContent = 'Kuniberts Bücher';

  function quiet() { my++; reading = false; uts = []; tms.forEach(clearTimeout); tms.clear(); if (SY) SY.cancel(); playUI(); root.querySelectorAll('.puls').forEach(e => e.classList.remove('puls')); }
  const playUI = () => { $('#lPlay').innerHTML = reading ? SI.pause : SI.play; };
  /* Spricht eine Liste von Sätzen nacheinander. each(i) markiert den Satz, then() kommt danach. */
  function speak(list, each, then) {
    quiet(); const me = my; reading = true; playUI(); lastTouch = performance.now(); let i = 0;
    const next = () => {
      if (me !== my) return; if (i >= list.length) { reading = false; playUI(); then && then(); return; }
      const n = i++, t = list[n]; let done = false; const fin = gap => { if (done || me !== my) return; done = true; later(gap, next); };
      each && each(n); const est = 700 + t.length * 76 / opt.rate;
      if (opt.ton) { const k = TONE.find(x => x[0].test(t)); if (k) k[1](); }
      if (!opt.ton || !SY) { later(est, () => fin(150)); return; }
      try {
        const u = new VW.SpeechSynthesisUtterance(laut(t)), v = HOST && HOST.voice && HOST.voice() || best('de'); u.lang = v ? v.lang : 'de-DE'; if (v) u.voice = v; u.rate = opt.rate * .96; u.pitch = 1.04;
        u.onend = () => fin(/[.!?…]“?$/.test(t) ? 170 : 60); u.onerror = () => { if (me === my) later(est * .7, () => fin(0)); }; uts = [u]; SY.speak(u); later(est * 2.2 + 2500, () => fin(0));
      } catch (e) { later(est, () => fin(0)); }
    };
    later(60, next);
  }

  /* ---------- Regal ---------- */
  const FARBE = ['#e5484d', '#3f86d9', '#2fa58f', '#ffc84a', '#ff8fb0', '#8a5fc7', '#ff9f43', '#34498a', '#5cbb63', '#e07a4f'];
  const COV = [[4, '90 90 540 620'], [20, '330 330 440 510'], [5, '420 540 260 330'], [5, '230 270 520 600'], [0, '320 220 440 540'], [0, '280 110 600 760'], [0, '170 130 760 750'], [0, '300 90 580 780'], [8, '260 470 420 400'], [0, '290 230 560 620'],
    /* s8 bis s17 */ [0, '250 360 380 460'], [0, '350 130 440 680'], [0, '295 180 500 625'], [0, '435 120 470 725'], [0, '265 30 545 840'], [0, '290 115 500 625'], [0, '285 0 570 880'], [0, '290 130 480 740'], [0, '440 290 380 585'], [0, '340 210 430 660'],
    /* s18 bis s27 */ [0, '265 0 570 880'], [0, '330 180 430 660'], [0, '340 440 330 412'], [0, '430 410 350 437'], [0, '315 0 600 880'], [0, '310 350 330 508'], [0, '290 170 500 625'], [0, '370 330 340 525'], [0, '325 320 435 544'], [0, '310 0 600 880']];
  /* Zehn Bücher passen auf ein Regal. Mit den Pfeilen oder durch Wischen geht es zum nächsten. */
  const FACH = 10; let fach = -1, wisch = null, gewischt = false;
  const faecher = () => Math.ceil(data().b.length / FACH);
  function fuellen(n, dir) {
    const d = data(); fach = n; mem.set('regal', n); bks.innerHTML = '';
    d.b.slice(n * FACH, n * FACH + FACH).forEach((b, k) => {
      const i = n * FACH + k, c = COV[i] || [0, '0 110 1080 730'], e = document.createElement('button'); e.className = 'bk'; e.dataset.b = i; e.style.setProperty('--f', FARBE[i % FARBE.length]); e.setAttribute('aria-label', b.t);
      e.innerHTML = `<span class="ein"><span class="bild">${art(b.pages[c[0]], 'slice', c[1])}</span><span class="mark"></span></span><span class="bt"></span>`; e.querySelector('.bt').textContent = b.t.replace('Kunibert Kaktus und', 'Kunibert und').replace('die kleinen Schildkröten', b.id === 'sk' ? 'die Schildkröten (kurz)' : 'die kleinen Schildkröten'); bks.appendChild(e);
      press(e, () => { if (gewischt) return; snd.hop(); open(b); });
    });
    deko(); root.querySelector('.pkt').innerHTML = d.b.length > FACH ? Array.from({ length: faecher() }, (_, i) => `<b class="${i === n ? 'da' : ''}"></b>`).join('') : '';
    $('#rPrev').classList.toggle('aus', n === 0); $('#rNext').classList.toggle('aus', n === faecher() - 1);
    if (dir && !calm()) bks.animate([{ transform: `translateX(${dir * innerWidth * .5}px)`, opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 320, easing: 'cubic-bezier(.2,.7,.3,1)' });
  }
  function fachWeiter(d) { const n = fach + d; if (n < 0 || n >= faecher()) return; quiet(); hiss(1500, 4200, .28, .09, .6); fuellen(n, d); marken(); }
  const marken = () => bks.querySelectorAll('[data-b]').forEach(e => { const b = data().b[e.dataset.b]; e.classList.toggle('offen', mem.get('buch.' + b.id, 0) > 0); e.classList.toggle('fertig', mem.get('fertig.' + b.id, false)); });
  bks.addEventListener('pointerdown', e => { gewischt = false; wisch = { id: e.pointerId, x: e.clientX, y: e.clientY }; }, true);
  bks.addEventListener('pointerup', e => { if (!wisch || e.pointerId !== wisch.id) return; const dx = e.clientX - wisch.x, dy = e.clientY - wisch.y; wisch = null; if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.5) { gewischt = true; setTimeout(() => fachWeiter(dx < 0 ? 1 : -1), 0); } }, true);
  bks.addEventListener('pointercancel', () => { wisch = null; }, true);
  function deko() { const e = document.createElement('button'); e.id = 'deko'; e.className = 'bk'; e.setAttribute('aria-label', 'Lupita'); e.innerHTML = `<svg viewBox="-150 -118 300 120" preserveAspectRatio="xMidYMax meet"><g transform="translate(-62 0)"><g class="dk"><g transform="scale(1.050)">${OWL.replace(/ id="[^"]*"/g, '')}</g></g></g><g transform="translate(66 0)" class="ol" stroke-width="5"><path d="M-17-44V-86a17 17 0 0 1 34 0V-44Z" fill="#5cbb63"/><path d="M17-62h12a7 7 0 0 0 7-7V-80" fill="none" stroke="#1d3a2a" stroke-width="17"/><path d="M17-62h12a7 7 0 0 0 7-7V-80" fill="none" stroke="#5cbb63" stroke-width="8"/><circle cx="0" cy="-104" r="9" fill="#ff8fb0"/><path d="M-34-46H34L27 0H-27Z" fill="#e07a4f"/><path d="M-39-52H39V-36H-39Z" fill="#ffc84a"/></g></svg><span class="bt"></span>`; bks.appendChild(e); press(e, () => { snd.owl(); const g = e.querySelector('.dk'); g.classList.remove('hopp'); void g.getBoundingClientRect(); g.classList.add('hopp'); }); }
  function regal(first) {
    quiet(); book = null; root.classList.remove('lesen', 'nacht'); blatt.innerHTML = ''; sheet = null;
    if (fach < 0) fuellen(Math.min(mem.get('regal', 0), faecher() - 1)); marken();
    $('#lHome').innerHTML = IC.home; $('#lHome').setAttribute('aria-label', 'Zum Start');
    if (first !== false) later(350, () => speak(['Welches Buch wollen wir lesen?']));
  }

  /* ---------- Lesen ---------- */
  function open(b) { book = b; root.classList.add('lesen'); $('#lHome').innerHTML = SI.shelf; $('#lHome').setAttribute('aria-label', 'Zum Bücherregal'); weg.style.setProperty('--n', b.pages.length); sheet = null; blatt.innerHTML = ''; show(Math.min(mem.get('buch.' + b.id, 0), b.pages.length - 1), 0); }
  function mkSheet(p, i) {
    const s = document.createElement('div'); s.className = 'sh' + (p.n ? ' nacht' : '') + (p.h ? ' titel' : '');
    s.innerHTML = `<div class="rahmen">${art(p)}</div><div class="tx"><div class="ti"></div></div>`; const ti = s.querySelector('.ti'); s.sz = [];
    const span = (par, t) => { const e = document.createElement('span'); e.textContent = t; par.appendChild(e); par.appendChild(document.createTextNode(' ')); s.sz.push(t); };
    if (p.h) { const u = i ? null : p.x[0]; if (u) { const q = document.createElement('p'); q.className = 'klein'; q.textContent = u; ti.appendChild(q); } const h = document.createElement('h2'); span(h, p.h.join(' ')); ti.appendChild(h); if (i) p.x.forEach(t => { const q = document.createElement('p'); saetze(t).forEach(x => span(q, x)); ti.appendChild(q); }); }
    else p.x.forEach(t => { const q = document.createElement('p'); saetze(t).forEach(x => span(q, x)); ti.appendChild(q); });
    { const l = p.x[p.x.length - 1]; if (/^Fin\./.test(l)) ti.lastChild.className = 'fin'; }
    s.sp = [...ti.querySelectorAll('span')]; s.sp.forEach((e, k) => { e.dataset.k = k; }); return s;
  }
  /* Schrift so groß wie möglich, ohne dass etwas aus der Seite läuft. */
  function fit(s) { const tx = s.querySelector('.tx'), ti = s.firstElementChild.nextElementSibling.firstElementChild; let a = 15, b = Math.min(38, 20 + Math.max(innerWidth, innerHeight) / 60); for (let i = 0; i < 7; i++) { const m = (a + b) / 2; ti.style.fontSize = m + 'px'; if (ti.offsetHeight <= tx.clientHeight - 4) a = m; else b = m; } ti.style.fontSize = Math.max(innerHeight < 500 || innerWidth < 500 ? 18 : 19, Math.floor(a * 2) / 2) + 'px'; tx.classList.toggle('roll', ti.offsetHeight > tx.clientHeight); }
  function show(i, dir) {
    const p = book.pages[i], old = sheet; pg = i; quiet(); turning = performance.now(); mem.set('buch.' + book.id, i);
    sheet = mkSheet(p, i); dir < 0 || !old ? blatt.appendChild(sheet) : blatt.insertBefore(sheet, old); root.classList.toggle('nacht', !!p.n); fit(sheet);
    if (old) { const c = calm(), W1 = innerWidth, o = { duration: c ? 260 : 460, easing: 'cubic-bezier(.45,.05,.3,1)', fill: 'both' }, x0 = old.dx || 0; hiss(1500, 4200, .28, .09, .6);
      const an = c ? old.animate([{ opacity: 1 }, { opacity: 0 }], o) : dir > 0 ? old.animate([{ transform: `translateX(${x0}px)` }, { transform: `translateX(${-W1 * 1.06}px) rotate(-3deg)` }], o) : sheet.animate([{ transform: `translateX(${-W1 * 1.06}px) rotate(-3deg)` }, { transform: 'none' }], o);
      if (c) blatt.appendChild(old); const weg1 = () => { old.remove(); an.cancel && an.cancel(); }; an.onfinish = weg1; setTimeout(weg1, 700); }
    weg.style.setProperty('--i', i); $('#lPrev').classList.toggle('aus', i === 0); $('#lNext').innerHTML = i === book.pages.length - 1 ? SI.shelf : SI.next;
    later(old ? 620 : 420, lies);
  }
  function lies(from = 0) {
    const s = sheet, last = pg === book.pages.length - 1; if (!s) return;
    speak(s.sz.slice(from), n => { s.sp.forEach((e, k) => e.classList.toggle('jetzt', k === n + from)); const e = s.sp[n + from], tx = s.querySelector('.tx'); if (tx.classList.contains('roll')) tx.scrollTo({ top: Math.max(0, e.offsetTop - tx.clientHeight * .3), behavior: 'smooth' }); }, () => {
      s.sp.forEach(e => e.classList.remove('jetzt'));
      if (last) { mem.set('fertig.' + book.id, true); mem.set('buch.' + book.id, 0); sterne(); $('#lNext').classList.add('puls'); }
      else if (opt.blatt && opt.ton) later(1100, () => turn(1)); else $('#lNext').classList.add('puls');
    });
  }
  function turn(d) { if (!book || performance.now() - turning < 320) return; if (d > 0 && pg === book.pages.length - 1) { mem.set('buch.' + book.id, 0); regal(); return; } if (d < 0 && !pg) { back0(); return; } show(pg + d, d); }
  const back0 = () => { if (sheet) { sheet.animate([{ transform: `translateX(${sheet.dx || 0}px)` }, { transform: 'none' }], { duration: 220, easing: 'ease-out' }); sheet.style.transform = ''; sheet.dx = 0; } };
  function sterne() { snd.twinkle(); if (calm()) return; for (let i = 0; i < 16; i++) { const e = document.createElement('i'); e.className = 'st'; e.innerHTML = '<svg viewBox="-12 -12 24 24"><path d="M0-11 3.200-3.400 11-3 5 2.500 7 10.500 0 6-7 10.500-5 2.500-11-3-3.200-3.400Z" fill="#ffd34d" stroke="#1d3a2a" stroke-width="1.500" stroke-linejoin="round"/></svg>'; e.style.cssText = `left:${rnd(6, 90)}%;top:${rnd(6, 62)}%`; root.appendChild(e); const a = e.animate([{ transform: 'scale(0) rotate(-60deg)', opacity: 0 }, { transform: `scale(${rnd(.7, 1.3)}) rotate(0deg)`, opacity: 1, offset: .3 }, { transform: 'translateY(34px) scale(.3) rotate(50deg)', opacity: 0 }], { duration: rnd(1500, 2600), delay: i * 90, easing: 'ease-in-out', fill: 'both' }); a.onfinish = () => e.remove(); } }

  /* Finger auf der Seite: wischen blättert, antippen lässt Figuren hüpfen, ein Satz wird vorgelesen. */
  let f = null;
  blatt.addEventListener('pointerdown', e => { if (f || !sheet) return; audio(); f = { id: e.pointerId, x: e.clientX, y: e.clientY, t: performance.now(), el: e.target, m: 0 }; });
  addEventListener('pointermove', e => { if (!f || e.pointerId !== f.id || !sheet) return; const dx = e.clientX - f.x, dy = e.clientY - f.y; if (!f.m && Math.hypot(dx, dy) > 12) f.m = Math.abs(dx) > Math.abs(dy) ? 1 : 2; if (f.m === 1) { const k = dx > 0 ? .22 : 1; sheet.dx = dx * k; sheet.style.transform = `translateX(${dx * k}px)`; } });
  const up = e => { if (!f || e.pointerId !== f.id) return; const g = f, dx = e.clientX - g.x; f = null; if (!sheet) return;
    if (g.m === 1) { const v = Math.abs(dx) / (performance.now() - g.t); if (e.type === 'pointerup' && (Math.abs(dx) > innerWidth * .16 || (v > .45 && Math.abs(dx) > 34))) { if (dx < 0 || pg) { if (dx > 0) back0(); turn(dx < 0 ? 1 : -1); return; } } back0(); return; }
    if (g.m || e.type !== 'pointerup') return; const s = g.el.closest && g.el.closest('.tx span'); if (s) { snd.tap(); lies(+s.dataset.k); return; } if (g.el.closest && g.el.closest('.art')) huepf(g.el, g.x, g.y); };
  addEventListener('pointerup', up); addEventListener('pointercancel', up);
  function huepf(t, x, y) {
    const svg = t.closest('.art'); let g = t; while (g.parentNode !== svg && g.parentNode) g = g.parentNode; const ring = document.createElement('i'); ring.className = 'ring'; ring.style.cssText = `left:${x}px;top:${y}px`; root.appendChild(ring); setTimeout(() => ring.remove(), 600);
    if (g.tagName !== 'g' || g.dataset.h) { note(pick(PENTA), { d: .5, v: .09 }); return; }
    const bb = g.getBoundingClientRect(), fr = svg.getBoundingClientRect(); if (bb.width > fr.width * .75) { note(pick(PENTA), { d: .5, v: .09 }); return; }
    const w = document.createElementNS(NS, 'g'); w.setAttribute('class', 'hopp'); w.dataset.h = 1; svg.insertBefore(w, g); w.appendChild(g); note(392, { d: .16, to: 700, v: .13 }); setTimeout(() => { if (w.parentNode) { w.parentNode.insertBefore(g, w); w.remove(); } }, 760);
  }
  press($('#lNext'), () => turn(1)); press($('#lPrev'), () => turn(-1)); press($('#lPlay'), () => { if (reading) { quiet(); sheet && (sheet.halt = sheet.sp.findIndex(e => e.classList.contains('jetzt'))); } else { if (!opt.ton) setTon(true); lies(Math.max(0, sheet.halt || 0)); sheet.halt = 0; } });
  press($('#rNext'), () => fachWeiter(1)); press($('#rPrev'), () => fachWeiter(-1));
  press($('#lHome'), () => { if (book) regal(); else zu(); });
  async function wach(v) { try { if (v && !lock && navigator.wakeLock) { lock = await navigator.wakeLock.request('screen'); lock.addEventListener('release', () => { lock = null; }); if (!on) { lock && lock.release(); } } else if (!v && lock) { lock.release(); } } catch (e) {} }
  function auf(d) { direct = !!d; clearAll(); wind.stop(); hush(); unhint(); on = true; root.classList.add('on'); document.body.classList.add('liest'); wach(1); regal(); }
  function zu() { quiet(); on = false; wach(0); if (direct && HOST) { HOST.home(); return; } root.classList.remove('on'); document.body.classList.remove('liest'); go(home); }
  addEventListener('resize', () => { if (sheet) fit(sheet); setTimeout(() => sheet && fit(sheet), 260); });
  document.addEventListener('visibilitychange', () => { if (!on) return; if (document.hidden) { if (reading && sheet) sheet.halt = sheet.sp.findIndex(e => e.classList.contains('jetzt')); quiet(); } else wach(1); });
  addEventListener('keydown', e => { if (!on) return; if (e.key === 'ArrowRight') book ? turn(1) : fachWeiter(1); else if (e.key === 'ArrowLeft') book ? turn(-1) : fachWeiter(-1); else if (e.key === 'Escape') $('#lHome').dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter' })); });
  return { auf, zu, get on() { return on; }, open: i => open(data().b[i]), show: i => show(i, 1), data };
})();
{ const b = document.createElement('button'); b.className = 'g buch'; b.setAttribute('aria-label', 'Kuniberts Bücher'); b.innerHTML = face('#ffd1dc', `<g class="ol" stroke-width="5"><path d="M60 40C46 28 26 27 10 32V96C26 91 46 92 60 103 74 92 94 91 110 96V32C94 27 74 28 60 40Z" fill="#e5484d"/><path d="M60 38C48 27 32 25 17 29V89C32 86 48 88 60 98 72 88 88 86 103 89V29C88 25 72 27 60 38Z" fill="#fffaf0"/><path d="M60 38V98" fill="none"/></g>${MINI(.075, 39, 88)}<g fill="none" stroke="#9aa79c" stroke-width="4.500" stroke-linecap="round"><path d="M71 48q11-6 22-5M71 60q11-6 22-5M71 72q11-6 22-5"/></g><path d="M80 8l3 6 7 .5-5 4.500 2 7-7-4-7 4 2-7-5-4.500 7-.5z" fill="#ffc84a" class="ol" stroke-width="3.500"/>`); $('#menu').appendChild(b); press(b, () => { home.greeted = true; snd.hop(); Buch.auf(); }); }
$('#oBlatt').checked = opt.blatt; $('#oBlatt').addEventListener('change', e => { opt.blatt = e.target.checked; mem.set('blatt', opt.blatt); });
layout(); if (location.hash === '#buch') Buch.auf(true);
