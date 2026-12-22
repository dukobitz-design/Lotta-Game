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
