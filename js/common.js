'use strict';
/* ---------- Helfer ---------- */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const rand = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const pick = arr => arr[Math.floor(Math.random() * arr.length)];
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
function shuffle(a) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
function pickDistinct(k, lo, hi) { const all = []; for (let i = lo; i <= hi; i++) all.push(i); return shuffle(all).slice(0, k); }
const cap = s => s.charAt(0).toUpperCase() + s.slice(1);

const store = {
  get(k, d) { try { const v = localStorage.getItem('lotta.' + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem('lotta.' + k, JSON.stringify(v)); return true; } catch (e) { return false; } },
  del(k) { try { localStorage.removeItem('lotta.' + k); } catch (e) {} }
};

/* ---------- Zeitgeber, die beim Verlassen des Spiels verstummen ----------
   Alles, was mit later() geplant ist, läuft zwar noch zu Ende (damit kein Spiel hängen bleibt),
   darf aber nach dem Wechsel des Bildschirms nichts mehr sagen, klingen oder Konfetti werfen. */
let screenGen = 0, ctxGen = null;
const stale = () => ctxGen !== null && ctxGen !== screenGen;
function later(fn, ms) {
  const g = ctxGen === null ? screenGen : ctxGen;
  return setTimeout(() => { const before = ctxGen; ctxGen = g; try { fn(); } finally { ctxGen = before; } }, ms);
}
const calmMotion = matchMedia('(prefers-reduced-motion: reduce)');
const buzz = ms => { try { if (navigator.vibrate && navigator.userActivation?.hasBeenActive !== false) navigator.vibrate(ms); } catch (e) {} };

/* ---------- Ton ---------- */
let soundOn = store.get('sound', true);
// iPad: Töne auch bei stummgeschaltetem Gerät, genau wie die Stimme (Ton aus = Lautsprecher-Knopf auf der Startseite)
try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) {}
let actx = null;
function audio() {
  if (!actx) { try { actx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { actx = null; } }
  if (actx && actx.state !== 'running' && actx.state !== 'closed' && !document.hidden) actx.resume().catch(() => {});
  return actx;
}
document.addEventListener('pointerdown', () => audio(), { passive: true });
document.addEventListener('pointerup', () => audio(), { passive: true });
// iPad weggelegt oder andere App: sofort still. Zurück: weiter.
document.addEventListener('visibilitychange', () => {
  if (document.hidden) { if ('speechSynthesis' in window) speechSynthesis.cancel(); if (actx && actx.state === 'running') actx.suspend().catch(() => {}); }
  else if (actx) audio();
});

// Alle Töne laufen durch eine gemeinsame Kette: weicher Hall und Begrenzer, damit nichts schrill klingt.
let bus = null, noiseBuf = null;
function soundBus(a) {
  if (bus && bus.a === a) return bus.in;
  const inp = a.createGain(), lim = a.createDynamicsCompressor(), wet = a.createGain();
  lim.threshold.value = -14; lim.ratio.value = 6;
  wet.gain.value = .22;
  inp.connect(lim); lim.connect(a.destination);
  try {
    const len = Math.floor(a.sampleRate * .9), ir = a.createBuffer(2, len, a.sampleRate);
    for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3.2); }
    const rev = a.createConvolver(), lp = a.createBiquadFilter(); rev.buffer = ir; lp.type = 'lowpass'; lp.frequency.value = 3200;
    inp.connect(lp); lp.connect(rev); rev.connect(wet); wet.connect(lim);
  } catch (e) {}
  bus = { a, in: inp }; return inp;
}
// Ein Ton wie auf einem kleinen Xylophon: Grundton plus schnell verklingende Obertöne.
function pling(a, f, t, dur, type, vol, slide, out) {
  const soft = type === 'sine' || type === 'triangle', ring = soft && !slide && dur >= .09 ? dur * 2.6 : dur;
  const g = a.createGain(), nodes = [];
  g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + .008); g.gain.exponentialRampToValueAtTime(.0001, t + ring);
  let dst = g;
  if (!soft) { const lp = a.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 1500; lp.connect(g); dst = lp; }
  g.connect(out);
  const osc = (freq, amp, d, ty) => {
    const o = a.createOscillator(), h = a.createGain(); o.type = ty; o.frequency.setValueAtTime(freq, t);
    if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, freq * slide), t + dur);
    h.gain.setValueAtTime(amp, t); h.gain.exponentialRampToValueAtTime(.0001, t + d);
    o.connect(h); h.connect(dst); o.start(t); o.stop(t + d + .03); nodes.push(o);
  };
  osc(f, 1, ring, soft ? 'sine' : type);
  if (soft) { osc(f * 2, .16, ring * .6, 'sine'); if (f < 1400) osc(f * 4, .12, Math.min(.07, ring), 'sine'); }
  return nodes;
}
function tone(notes, { dur = 0.14, type = 'sine', vol = 0.16, gap = 0.09, slide = 0 } = {}) {
  if (!soundOn || stale()) return;
  const a = audio(); if (!a) return;
  const out = soundBus(a); let t = a.currentTime + .005;
  for (const f of notes) { pling(a, f, t, dur, type, vol, slide, out); t += gap; }
}
function noise(a) { if (!noiseBuf) { noiseBuf = a.createBuffer(1, a.sampleRate * 2, a.sampleRate); const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; } return noiseBuf; }
/* Dauergeräusch, das dem Finger folgt: Stift auf Papier, Pinsel, Wasser, Föhn, Bürste.
   on(stärke 0–1) bei jeder Bewegung aufrufen, es verklingt von selbst. */
function makeRub({ freq = 1800, q = .8, vol = .05, type = 'bandpass', wob = 0, hold = .09 } = {}) {
  let n = null, f = null, g = null, t = 0;
  const stop = () => { if (!n) return; const o = n; n = null; clearTimeout(t); try { g.gain.cancelScheduledValues(actx.currentTime); g.gain.setTargetAtTime(.0001, actx.currentTime, .05); } catch (e) {} setTimeout(() => { try { o.stop(); } catch (e) {} }, 400); };
  return {
    on(k = 1, tint = 1) {
      if (!soundOn || stale()) return; const a = audio(); if (!a) return;
      if (!n) { n = a.createBufferSource(); f = a.createBiquadFilter(); g = a.createGain(); n.buffer = noise(a); n.loop = true; f.type = type; f.Q.value = q; f.frequency.value = freq; g.gain.value = .0001; n.connect(f); f.connect(g); g.connect(soundBus(a)); n.start(0, Math.random()); }
      const now = a.currentTime;
      f.frequency.setTargetAtTime(freq * tint * (1 + (Math.random() - .5) * wob), now, .04);
      g.gain.cancelScheduledValues(now); g.gain.setTargetAtTime(Math.max(.0001, vol * clamp(k, 0, 1)), now, .03); g.gain.setTargetAtTime(.0001, now + hold, .06);
      clearTimeout(t); t = setTimeout(stop, 1500);
    }, stop
  };
}
// Rauschen für Wasser und Wind: gleitet von einer Tonhöhe zur anderen
function whoosh({ from = 400, to = 1800, dur = .3, vol = .12, q = 1.2 } = {}) {
  if (!soundOn || stale()) return;
  const a = audio(); if (!a) return;
  noise(a);
  const n = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain(), t = a.currentTime + .005;
  n.buffer = noiseBuf; n.loop = true; f.type = 'bandpass'; f.Q.value = q;
  f.frequency.setValueAtTime(from, t); f.frequency.exponentialRampToValueAtTime(to, t + dur);
  g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + dur * .25); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
  n.connect(f); f.connect(g); g.connect(soundBus(a)); n.start(t, Math.random() * .5); n.stop(t + dur + .05);
}
// Jedes Spiel hat seinen eigenen kleinen Jubelklang: Töne, Klangart, Abstand, Lautstärke
const JINGLE = {
  home: [[523, 659, 784, 1047, 1319], 'triangle', .09, .15],
  zahlen: [[523, 587, 659, 698, 784, 1047], 'triangle', .08, .15],
  abc: [[659, 784, 659, 1047, 1319], 'triangle', .1, .15],
  maus: [[784, 988, 1175, 988, 1175, 1568], 'triangle', .075, .13],
  xmas: [[1319, 1319, 1319, 1568, 1047, 1175, 1319], 'sine', .13, .13],
  dino: [[392, 523, 659, 523, 784], 'triangle', .11, .17],
  dzoo: [[392, 494, 587, 784, 587, 784], 'triangle', .1, .16],
  friseur: [[880, 1109, 1319, 1760], 'sine', .08, .13],
  flug: [[392, 523, 659, 784, 1047], 'triangle', .11, .16],
  auto: [[392, 392, 392, 523, 659, 784], 'square', .1, .06],
  boot: [[440, 554, 659, 554, 880], 'triangle', .13, .16],
  heli: [[523, 698, 880, 1047], 'triangle', .1, .16],
  kite: [[587, 740, 880, 1175, 880, 1175], 'triangle', .09, .14],
  uni: [[1047, 1175, 1319, 1568, 1760, 2093], 'sine', .08, .12],
  biene: [[523, 659, 784, 880, 784, 1047], 'triangle', .12, .15]
};
// ... und sein eigenes Konfetti
const KONFETTI = {
  zahlen: ['#1', '#2', '#3', '#4', '#5'], abc: ['#A', '#B', '#C', '#L', '#O', '#T'], maus: ['cheese', 'cheese', 'flower'],
  xmas: ['snowflake', 'snowflake', 'star', 'bell'], dino: ['heart', 'strawberry', 'blossom'], dzoo: ['banana', 'carrot', 'peanuts', 'heart'],
  friseur: ['bow', 'heart', 'blossom'], flug: ['star', 'cloud', 'balloon'], auto: ['star', 'trophy', 'star'], boot: ['shell', 'fish-orange', 'fish-blue'],
  heli: ['gift', 'balloon', 'heart'], kite: ['dolphin', 'shell', 'star'], uni: ['lollipop', 'rainbow', 'star', 'candy'], biene: ['blossom', 'flower', 'heart', 'ladybug']
};
const sfx = {
  touch: () => tone([1320], { dur: .035, vol: .035 }),
  tap: () => tone([990], { dur: .05, vol: .06 }),
  pop: () => tone([420], { dur: .11, type: 'triangle', slide: 2.1, vol: .2 }),
  snap: () => { tone([523, 784], { dur: .11, type: 'triangle', gap: .07 }); buzz(10); },
  click: () => tone([660, 880], { dur: .05, vol: .08, gap: .04 }),
  poof: () => { whoosh({ from: 1400, to: 300, dur: .35, vol: .2 }); tone([420], { dur: .25, slide: .4, vol: .1 }); },
  splash: () => { whoosh({ from: 700, to: 2600, dur: .16, vol: .22, q: .7 }); later(() => whoosh({ from: 2200, to: 500, dur: .4, vol: .16, q: .7 }), 90); },
  swish: () => whoosh({ from: 350, to: 2200, dur: .32, vol: .1 }),
  soft: () => tone([392, 330], { dur: .16, type: 'sine', vol: .12, gap: .13 }),
  win: () => { const w = JINGLE[currentScreen] || JINGLE.home; tone(w[0], { dur: .2, type: w[1], gap: w[2], vol: w[3] }); buzz([12, 40, 18]); later(() => tone([1568, 2093, 2637], { dur: .1, vol: .04, gap: .06 }), 460); },
  toot: () => tone([392, 392], { dur: .3, type: 'sawtooth', vol: .08, gap: .38 }),
  magic: () => tone([1047, 1319, 1568, 2093], { dur: .12, type: 'sine', vol: .08, gap: .05 })
};

/* ---------- Sprache ---------- */
// Sucht die angenehmste deutsche Stimme. Safari zeigt nur die eingebauten Stimmen:
// Anna, Helena, Martin klingen am menschlichsten, die „Eloquence“-Stimmen (Eddy, Flo, Reed …) blechern.
let deVoice = null;
function voiceScore(v) {
  const n = (v.name + ' ' + v.voiceURI).toLowerCase();
  let s = 0;
  if (/^de[-_]de/i.test(v.lang)) s += 30; else if (/^de/i.test(v.lang)) s += 15; else return -1;
  if (/premium/.test(n)) s += 60;
  if (/enhanced|erweitert|verbessert/.test(n)) s += 45;
  if (/siri/.test(n)) s += 50;
  if (/neural|natural|online/.test(n)) s += 40;
  if (/anna|helena|petra|marlene|katja|vicki|viktor|markus|yannick|martin/.test(n)) s += 12;
  if (/anna|helena/.test(n)) s += 3;
  if (/super-?compact/.test(n)) s -= 6;
  if (/eloquence|grandma|grandpa|\b(rocko|reed|eddy|flo|sandy|shelley)\b|oma|opa|whisper|bad news|bells|bubbles|jester|organ|superstar|trinoids|zarvox|boing|albert|cellos|wobble/.test(n)) s -= 60;
  if (/google/.test(n)) s += 8;
  return s;
}
function pickVoice() {
  if (!('speechSynthesis' in window)) return;
  const all = speechSynthesis.getVoices();
  const chosen = store.get('voiceURI', '');
  const mine = chosen && all.find(v => v.voiceURI === chosen);
  if (mine) { deVoice = mine; return; }
  const vs = all.filter(v => /^de/i.test(v.lang));
  vs.sort((a, b) => voiceScore(b) - voiceScore(a));
  deVoice = vs[0] || null;
}
if ('speechSynthesis' in window) {
  pickVoice();
  try { speechSynthesis.addEventListener('voiceschanged', pickVoice); } catch (e) { speechSynthesis.onvoiceschanged = pickVoice; }
  setTimeout(pickVoice, 500); setTimeout(pickVoice, 2000);
}
// Wörter, die deutsche Stimmen falsch lesen, werden nur für die Stimme anders geschrieben.
const AUSSPRACHE = [
  [/Kitesurfen/g, 'Keitsörfen'], [/Kiteloop/g, 'Keitluup'], [/kiten/g, 'keiten'], [/Kite/g, 'Keit'],
  [/Wingfoiler/g, 'Wing-Feuler'], [/Chame/g, 'Tschahme'], [/La Ventana/g, 'La Wentahna'],
  [/(^|[^a-zäöüß])(?:M{2,}h?|Mh)(?![a-zäöüß])/gi, '$1Njam'], [/(^|[^a-zäöüß])Hm+(?![a-zäöüß])/gi, '$1Oh'], [/Roo?a+r/gi, 'Roar'],
  [/([a-zäöü])\1{2,}/gi, '$1']
];
function sprechText(t) {
  t = String(t); for (const [a, b] of AUSSPRACHE) t = t.replace(a, b);
  return t.replace(/!+/g, '!').replace(/\s+/g, ' ').trim();
}
// Jeder Satz wird einzeln gesprochen: So entstehen Atempausen, und Fragen, Freude und
// Erklärungen klingen leicht unterschiedlich statt alles in einem Ton.
let sayTimer = 0, sayUtts = [], lastSaid = '', labelUntil = 0;
function say(text, { queue = false, label = false } = {}) {
  if (!soundOn || stale() || !('speechSynthesis' in window) || !text) return;
  try {
    if (!deVoice) pickVoice();
    const now = performance.now();
    // Der Name des Spiels („Einhorn“) darf ausreden, bevor die Begrüßung kommt.
    if (!label && now < labelUntil) queue = true;
    labelUntil = label ? now + 1100 : 0;
    if (!label && String(text).length > 14) lastSaid = text;
    const rate = store.get('voiceRate', .95), pitch = store.get('voicePitch', 1.05);
    const utts = (sprechText(text).match(/[^.!?]+[.!?]*/g) || []).map(x => x.trim()).filter(x => /[\wäöüß]/i.test(x)).map(x => {
      const u = new SpeechSynthesisUtterance(x);
      u.lang = deVoice ? deVoice.lang : 'de-DE'; if (deVoice) u.voice = deVoice;
      const frage = /\?$/.test(x), freude = /!$/.test(x) && x.length < 28;
      u.pitch = clamp(pitch + (frage ? .05 : freude ? .1 : 0), .5, 2);
      u.rate = clamp(rate * (x.length > 45 ? .96 : freude ? 1.03 : 1), .5, 1.5);
      return u;
    });
    const go = () => { sayTimer = 0; utts.forEach(u => speechSynthesis.speak(u)); };
    if (queue && !sayTimer) { sayUtts = sayUtts.concat(utts).slice(-20); go(); return; }
    if (queue) { const first = sayUtts; clearTimeout(sayTimer); sayUtts = first.concat(utts); sayTimer = setTimeout(() => { sayTimer = 0; sayUtts.forEach(u => speechSynthesis.speak(u)); }, 40); return; }
    // Neues verdrängt Altes, auch wenn das Alte noch in der kurzen Wartezeit steckt.
    clearTimeout(sayTimer); speechSynthesis.cancel(); sayUtts = utts;
    // iOS verschluckt manchmal das erste Wort direkt nach cancel()
    sayTimer = setTimeout(go, 40);
  } catch (e) {}
}
// Auf die Frage tippen: noch einmal vorlesen
document.addEventListener('click', e => { if (e.target.closest('.k-q, .g-q, .un-bubble') && lastSaid) { sfx.tap(); say(lastSaid); } });
const ZAHLWORT = ['null', 'eins', 'zwei', 'drei', 'vier', 'fünf', 'sechs', 'sieben', 'acht', 'neun', 'zehn'];
const LOB = ['Super!', 'Toll gemacht!', 'Prima!', 'Klasse!', 'Juhu!', 'Wunderbar!', 'Spitze!', 'Das hast du toll gemacht!', 'Du kannst das richtig gut!'];
let letztesLob = '';
const lobText = () => { let l; do l = pick(LOB); while (l === letztesLob); return (letztesLob = l); };

/* ---------- Konfetti ---------- */
const Confetti = (() => {
  const c = document.getElementById('confetti');
  const ctx = c.getContext('2d');
  let parts = [], raf = null;
  function resize() { const d = Math.min(devicePixelRatio || 1, 2); c.width = innerWidth * d; c.height = innerHeight * d; }
  addEventListener('resize', resize); resize();
  const COLS = ['#ff5d8f', '#ffca3a', '#8ac926', '#4cc9f0', '#9b5de5', '#ff8fab', '#f15bb5', '#00bbf9'];
  function burst(x = innerWidth / 2, y = innerHeight / 3, n = 90) {
    if (stale()) return; if (calmMotion.matches) n = Math.min(n, 16); const eigen = KONFETTI[currentScreen];
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2, s = 4 + Math.random() * 10;
      parts.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 7, r: 7 + Math.random() * 9, c: COLS[i % COLS.length],
        rot: Math.random() * 6, vr: (Math.random() - .5) * .4, life: 100 + Math.random() * 50, k: Math.random() < .45 ? 'star' : Math.random() < .5 ? 'heart' : 'rect' });
      if (eigen && i % 3 === 0) { const p = parts[parts.length - 1], w = pick(eigen); if (w[0] === '#') p.txt = w.slice(1); else p.im = spr(w); p.r = 20 + Math.random() * 12; p.vr *= .35; p.rot = (Math.random() - .5) * .8; }
    }
    if (!raf) raf = requestAnimationFrame(step);
  }
  function spark(x, y, n = 7) {
    if (calmMotion.matches || stale() || parts.length > 160) return;
    for (let i = 0; i < n; i++) {
      const a = i / n * Math.PI * 2 + Math.random() * .5, s = 2.5 + Math.random() * 2.5;
      parts.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 1, r: 4 + Math.random() * 4, c: COLS[rand(0, COLS.length - 1)], rot: Math.random() * 6, vr: .1, life: 22 + Math.random() * 10, k: 'star', g: .06 });
    }
    if (!raf) raf = requestAnimationFrame(step);
  }
  function star(r) { ctx.beginPath(); for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 - Math.PI / 2, rr = i % 2 ? r * .45 : r; ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); } ctx.closePath(); ctx.fill(); }
  function heart(r) { ctx.beginPath(); ctx.moveTo(0, r * .9); ctx.bezierCurveTo(-r * 1.4, 0, -r * .7, -r * 1.1, 0, -r * .35); ctx.bezierCurveTo(r * .7, -r * 1.1, r * 1.4, 0, 0, r * .9); ctx.fill(); }
  function step() {
    const d = c.width / innerWidth;
    ctx.clearRect(0, 0, c.width, c.height);
    parts = parts.filter(p => p.life-- > 0 && p.y < innerHeight + 50);
    for (const p of parts) {
      p.vy += p.g || .32; p.vx *= .99; p.x += p.vx; p.y += p.vy; p.rot += p.vr;
      ctx.save(); ctx.translate(p.x * d, p.y * d); ctx.rotate(p.rot); ctx.fillStyle = p.c;
      const r = p.r * d * Math.min(1, p.life / 14);
      if (p.txt) { ctx.font = `700 ${r * 1.7}px Fredoka, "Arial Rounded MT Bold", sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineWidth = r * .22; ctx.lineJoin = 'round'; ctx.strokeStyle = '#fff'; ctx.strokeText(p.txt, 0, 0); ctx.fillText(p.txt, 0, 0); }
      else if (p.im) { const im = p.im; if (im.complete && im.naturalWidth) { const f = 2 * r / Math.max(im.naturalWidth, im.naturalHeight); ctx.drawImage(im, -im.naturalWidth * f / 2, -im.naturalHeight * f / 2, im.naturalWidth * f, im.naturalHeight * f); } }
      else if (p.k === 'star') star(r); else if (p.k === 'heart') heart(r * .8); else ctx.fillRect(-r / 2, -r / 4, r, r / 2);
      ctx.restore();
    }
    raf = parts.length ? requestAnimationFrame(step) : (ctx.clearRect(0, 0, c.width, c.height), null);
  }
  return { burst, spark };
})();

/* ---------- Gedrückt-halten-Knopf (Elternschutz) ---------- */
function makeHold(btn, cb, ms = 900) {
  let t = null;
  const ring = document.createElement('span'); ring.className = 'holdbar'; btn.appendChild(ring);
  const stop = () => {
    if (t) { clearTimeout(t); t = null; btn.classList.add('wiggle'); setTimeout(() => btn.classList.remove('wiggle'), 400); }
    ring.style.transition = 'none'; ring.style.transform = 'scaleX(0)'; btn.classList.remove('holding');
  };
  btn.addEventListener('pointerdown', e => {
    e.preventDefault(); btn.classList.add('holding');
    ring.style.transition = `transform ${ms}ms linear`; ring.style.transform = 'scaleX(1)';
    t = setTimeout(() => { t = null; stop(); cb(); }, ms);
  });
  ['pointerup', 'pointerleave', 'pointercancel'].forEach(ev => btn.addEventListener(ev, stop));
}

/* ---------- Bild speichern ---------- */
function saveCanvasImage(canvas, name) {
  canvas.toBlob(async blob => {
    if (!blob) return;
    const file = new File([blob], name + '.png', { type: 'image/png' });
    try {
      if (navigator.canShare && navigator.canShare({ files: [file] })) { await navigator.share({ files: [file] }); return; }
    } catch (e) { if (e && e.name === 'AbortError') return; }
    const url = canvas.toDataURL('image/png');
    $('#savebox-img').src = url;
    $('#savebox').classList.add('show');
  }, 'image/png');
}

/* ---------- Icons (bunt, für Kinder) ---------- */
const S = (inner, vb = '0 0 24 24') => `<svg class="ico" viewBox="${vb}" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">${inner}</svg>`;
const C = inner => `<svg class="ico" viewBox="0 0 48 48" stroke-linecap="round" stroke-linejoin="round">${inner}</svg>`;
const INK = 'stroke="#4a3560" stroke-width="2.2"';
const HEART48 = 'M24 42C8 31 3 22 7 14c3.5-6 11.5-6 17 2 5.5-8 13.5-8 17-2 4 8-1 17-17 28z';
const ICON = {
  home: C(`<path d="M8 22v20h32V22L24 9z" fill="#ffd23f" ${INK}/><path d="M24 5 3 23l3.2 3.4L24 11.5l17.8 14.9L45 23z" fill="#ff5d8f" ${INK}/><rect x="19" y="29" width="10" height="13" rx="2.5" fill="#9b5de5" ${INK}/><rect x="31" y="26" width="6" height="6" rx="1.5" fill="#bfe9ff" ${INK}/>`),
  undo: C(`<path d="M21 6 5 19l16 13v-8c10 0 16 4 20 14 2-14-5-23-20-24z" fill="#ff9f1c" ${INK}/><path d="M24 18c5 1 8 3 10 6" stroke="#fff" stroke-width="2.5" fill="none" opacity=".7"/>`),
  // „Anderes Auto“, „anderes Boot“ …: das Ding selbst mit einem Tausch-Pfeil
  ...Object.fromEntries(Object.entries({ sw_auto: 'car-cabrio', sw_flug: 'plane-prop', sw_boot: 'boat-sail', sw_heli: 'heli-small', sw_kite: 'umbrella', sw_uni: 'rainbow', sw_biene: 'bee', sw_maus: 'cheese', sw_xmas: 'fir' }).map(([k, n]) => [k, C(`<image href="img/${n}.webp" x="1" y="0" width="46" height="37"/><circle cx="35" cy="35" r="12.5" fill="#6cc551" stroke="#fff" stroke-width="2.5"/><path d="M41 35a6 6 0 1 1-2-4.5" fill="none" stroke="#fff" stroke-width="3.2" stroke-linecap="round"/><path d="M41.6 27v5.4h-5.4z" fill="#fff" stroke="#fff" stroke-width="1.4" stroke-linejoin="round"/>`)])),
  newpage: C(`<path d="M10 4h20l8 8v32H10z" fill="#fff" ${INK}/><path d="M30 4v8h8" fill="#e3d1ff" ${INK}/><path d="M24 17l2.8 6.2 6.2 2.8-6.2 2.8L24 35l-2.8-6.2-6.2-2.8 6.2-2.8z" fill="#ffd23f" stroke="#e8a200" stroke-width="1.6"/><circle cx="16" cy="37" r="2.2" fill="#ff5d8f"/><circle cx="33" cy="38" r="1.8" fill="#4cc9f0"/><circle cx="15" cy="14" r="1.6" fill="#2bb3a3"/>`),
  save: C(`<rect x="4" y="14" width="40" height="28" rx="7" fill="#4cc9f0" ${INK}/><path d="M16 14l3-6h10l3 6" fill="#4cc9f0" ${INK}/><circle cx="24" cy="28" r="9" fill="#fff" ${INK}/><circle cx="24" cy="28" r="4.5" fill="#9b5de5"/><circle cx="22" cy="26" r="1.5" fill="#fff"/><circle cx="37" cy="20" r="2.2" fill="#ffd23f"/>`),
  grid: C(`<rect x="4" y="4" width="18" height="18" rx="4" fill="#ffb3cf" ${INK}/><rect x="26" y="4" width="18" height="18" rx="4" fill="#ffe08a" ${INK}/><rect x="4" y="26" width="18" height="18" rx="4" fill="#b8f2e6" ${INK}/><rect x="26" y="26" width="18" height="18" rx="4" fill="#e3d1ff" ${INK}/><path d="M13 18c-5-3-6-6-4-8 1.5-1.5 3.5-.5 4 1 .5-1.5 2.5-2.5 4-1 2 2 1 5-4 8z" fill="#ff5d8f"/><path d="M35 7.5l1.8 3.8 4 .5-3 2.8.8 4-3.6-2-3.6 2 .8-4-3-2.8 4-.5z" fill="#f2b700"/><circle cx="13" cy="35" r="5" fill="#2bb3a3"/><path d="M30 40l5-9 5 9z" fill="#9b5de5"/>`),
  dots: C(`<path d="${HEART48}" fill="none" stroke="#9b5de5" stroke-width="4" stroke-dasharray=".1 6.5"/>`),
  line: C(`<path d="${HEART48}" fill="#ffe3f1" stroke="#4a3560" stroke-width="3"/>`),
  pencil: C(`<g transform="rotate(40 24 24)"><rect x="19" y="1" width="10" height="31" rx="2" style="fill:var(--cur)" ${INK}/><rect x="19" y="7" width="10" height="4" fill="#fff" opacity=".55"/><path d="M19 32h10l-5 12z" fill="#ffe0b8" ${INK}/><path d="M22.3 40h3.4L24 44z" style="fill:var(--cur)"/></g>`),
  brush: C(`<path d="M40 3l5 5-17 20-7-7z" fill="#c98a4b" ${INK}/><path d="M33 9l4 4" stroke="#fff" stroke-width="2" opacity=".6"/><path d="M21 21l7 7c-1 9-9 13-21 15 3.5-4.5 2.5-10 4.5-14.5 2-5 5.5-7.5 9.5-7.5z" style="fill:var(--cur)" ${INK}/>`),
  bucket: C(`<path d="M5 15h24l-3 27H8z" fill="#e4e9f2" ${INK}/><path d="M7 15c4 4 16 4 20 0 7 1 12 8 12 19 0 3.5-4.5 3.5-4.5 0 0-6-2-10-6.5-12" style="fill:var(--cur)" ${INK}/><ellipse cx="37" cy="43" rx="8" ry="3" style="fill:var(--cur)"/><path d="M5 15c0-4 24-4 24 0" fill="none" ${INK}/>`),
  eraser: C(`<g transform="rotate(-35 24 25)"><rect x="7" y="16" width="34" height="18" rx="4" fill="#ff8fab" ${INK}/><rect x="7" y="16" width="13" height="18" rx="4" fill="#4cc9f0" ${INK}/></g><path d="M6 44h24" stroke="#c0a8d8" stroke-width="3" stroke-dasharray=".1 6"/>`),
  sticker: C(`<path d="M24 3l6.2 12.6 13.8 2-10 9.8 2.4 13.8L24 34.6l-12.4 6.6 2.4-13.8-10-9.8 13.8-2z" fill="#ffd23f" stroke="#e8a200" stroke-width="2.2"/><circle cx="19.5" cy="21" r="2" fill="#5a3a00"/><circle cx="28.5" cy="21" r="2" fill="#5a3a00"/><path d="M19.5 26.5q4.5 4 9 0" stroke="#5a3a00" stroke-width="2" fill="none"/><circle cx="16" cy="25" r="2" fill="#ff8fab" opacity=".7"/><circle cx="32" cy="25" r="2" fill="#ff8fab" opacity=".7"/>`),
  rotate: C(`<path d="M38 20A15 15 0 1 0 39 30" fill="none" stroke="#2bb3a3" stroke-width="6"/><path d="M44 10 41 24 28 19z" fill="#2bb3a3" stroke="#1a857a" stroke-width="2"/>`),
  bin: C(`<path d="M9 14h30l-3 28H12z" fill="#7cc6ff" ${INK}/><rect x="6" y="9" width="36" height="6" rx="3" fill="#3d8bfd" ${INK}/><path d="M19 9V6h10v3" fill="none" ${INK}/><path d="M18 21v15M24 21v15M30 21v15" stroke="#fff" stroke-width="3"/>`),
  yes: C(`<circle cx="24" cy="24" r="21" fill="#6cc551" stroke="#3f9a2c" stroke-width="3"/><path d="m13 25 8 8 15-17" fill="none" stroke="#fff" stroke-width="6"/>`),
  no: C(`<circle cx="24" cy="24" r="21" fill="#ff6b6b" stroke="#d63c3c" stroke-width="3"/><path d="m15 15 18 18M33 15 15 33" stroke="#fff" stroke-width="6"/>`),
  again: C(`<circle cx="24" cy="24" r="21" fill="#fff"/><path d="M34.500 17.500A12 12 0 1 0 36 26" fill="none" stroke="#3f9a2c" stroke-width="5.500" stroke-linecap="round"/><path d="M38 9.500 37 21 26.500 17.500Z" fill="#3f9a2c" stroke="#3f9a2c" stroke-width="2" stroke-linejoin="round"/>`),
  go: C(`<circle cx="24" cy="24" r="21" fill="#fff"/><path d="M18 13.500v21L36 24z" fill="#3f9a2c" stroke="#3f9a2c" stroke-width="3" stroke-linejoin="round"/>`),
  check: C(`<circle cx="24" cy="24" r="21" fill="#6cc551" stroke="#3f9a2c" stroke-width="3"/><path d="m13 25 8 8 15-17" fill="none" stroke="#fff" stroke-width="6"/>`),
  backspace: C(`<path d="M17 9h25a3 3 0 0 1 3 3v24a3 3 0 0 1-3 3H17L3 24z" fill="#ff9f1c" ${INK}/><path d="m22 17 14 14M36 17 22 31" stroke="#fff" stroke-width="5"/>`),
  mouth: C(`<path d="M6 12h36a3 3 0 0 1 3 3v19a3 3 0 0 1-3 3H22l-10 8v-8H6a3 3 0 0 1-3-3V15a3 3 0 0 1 3-3z" fill="#4cc9f0" ${INK}/><circle cx="14" cy="24.5" r="3" fill="#fff"/><circle cx="24" cy="24.5" r="3" fill="#fff"/><circle cx="34" cy="24.5" r="3" fill="#fff"/>`),
  dice: C(`<rect x="5" y="5" width="38" height="38" rx="9" fill="#fff" ${INK}/><circle cx="15" cy="15" r="3.5" fill="#ff5d8f"/><circle cx="24" cy="24" r="3.5" fill="#ff5d8f"/><circle cx="33" cy="33" r="3.5" fill="#ff5d8f"/>`),
  speaker: S('<path d="M4 9.5h4l5-4.5v14l-5-4.5H4z" fill="currentColor"/><path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12"/>'),
  mute: S('<path d="M4 9.5h4l5-4.5v14l-5-4.5H4z" fill="currentColor"/><path d="m17 9.5 5 5M22 9.5l-5 5"/>'),
  star: `<svg class="ico" viewBox="0 0 24 24"><path d="M12 2.5l2.9 6.2 6.6.7-5 4.5 1.5 6.6L12 17.2l-6 3.3 1.5-6.6-5-4.5 6.6-.7z" fill="#ffc93c" stroke="#e8a200" stroke-width="1.5" stroke-linejoin="round"/></svg>`,
  m_formen: `<svg class="ico" viewBox="0 0 24 24"><path d="M12 21s-8.5-5.2-8.5-11A4.6 4.6 0 0 1 12 7.4 4.6 4.6 0 0 1 20.5 10c0 5.8-8.5 11-8.5 11z" fill="#ff8fc3" stroke="#e0559a" stroke-width="1.5"/><text x="12" y="16" text-anchor="middle" font-size="9.5" font-weight="900" fill="#fff" font-family="system-ui">3</text></svg>`,
  m_zaehlen: `<svg class="ico" viewBox="0 0 24 24"><circle cx="6.5" cy="8" r="3.4" fill="#ff5d6c"/><circle cx="17.5" cy="8" r="3.4" fill="#ffc93c"/><circle cx="12" cy="16.5" r="3.4" fill="#4cc9f0"/></svg>`,
  m_zug: `<svg class="ico" viewBox="0 0 24 24"><rect x="2" y="8" width="8" height="8" rx="1.5" fill="#9b5de5"/><rect x="11" y="10" width="5.5" height="6" rx="1.2" fill="#ff8fc3"/><rect x="17.5" y="10" width="5" height="6" rx="1.2" fill="#4cc9f0"/><rect x="4" y="5" width="3" height="3" fill="#9b5de5"/><circle cx="4.5" cy="18" r="1.8" fill="#444"/><circle cx="8" cy="18" r="1.8" fill="#444"/><circle cx="13.7" cy="18" r="1.5" fill="#444"/><circle cx="20" cy="18" r="1.5" fill="#444"/></svg>`
};
ICON.trash = ICON.bin;
ICON.note = C(`<path d="M18 35V11l21-5v24" fill="none" stroke="#9b5de5" stroke-width="5"/><ellipse cx="13" cy="36" rx="7" ry="5.500" fill="#ff5d8f" ${INK}/><ellipse cx="34" cy="31" rx="7" ry="5.500" fill="#ff5d8f" ${INK}/>`);
ICON.lights = C(`<path d="M24 4a13 13 0 0 0-7 24v5h14v-5A13 13 0 0 0 24 4z" fill="#ffe066" ${INK}/><rect x="17" y="33" width="14" height="8" rx="2" fill="#bcc8d8" ${INK}/><path d="M6 10l4 3M42 10l-4 3M3 22h5M45 22h-5" stroke="#ffb703" stroke-width="3"/><path d="M20 20q4 4 8 0" fill="none" stroke="#e8a200" stroke-width="2"/>`);

/* ---------- Große Ja/Nein-Frage (z. B. „Alles weg?“) ---------- */
function askNew(text, onYes) {
  const box = $('#ask');
  box.classList.add('show'); sfx.pop(); say(text || 'Alles weg und neu anfangen?');
  const close = () => { box.classList.remove('show'); $('#ask-yes').onclick = null; $('#ask-no').onclick = null; };
  $('#ask-yes').onclick = () => { close(); onYes(); };
  $('#ask-no').onclick = () => { close(); sfx.soft(); say('Gut, wir machen weiter.'); };
}
function cameraFlash() {
  const f = $('#flash'); f.classList.remove('go'); void f.offsetWidth; f.classList.add('go');
  tone([1800, 900], { dur: .06, type: 'square', vol: .05, gap: .05 });
}

function injectIcons(root = document) {
  $$('[data-icon]', root).forEach(el => {
    if (el.dataset.iconDone) return;
    el.insertAdjacentHTML('afterbegin', ICON[el.dataset.icon] || '');
    el.dataset.iconDone = '1';
  });
}

/* ---------- Bildschirme ---------- */
const screens = {};
let currentScreen = 'home', screenAt = 0;
function registerScreen(name, obj) { screens[name] = obj; }
function showScreen(name) {
  if (name === currentScreen) return;
  const prev = screens[currentScreen];
  if (prev && prev.leave) prev.leave();
  screenGen++; screenAt = performance.now();
  stopMelody();
  // Was das alte Spiel gerade noch sagen wollte, hört auf. Nur der Name des Ziels darf ausreden.
  if ('speechSynthesis' in window && performance.now() > labelUntil) { clearTimeout(sayTimer); sayTimer = 0; speechSynthesis.cancel(); }
  $$('.dz-fly').forEach(e => e.remove()); $('#ask').classList.remove('show'); $('#savebox').classList.remove('show');
  $$('.screen').forEach(s => s.classList.toggle('active', s.id === 's-' + name));
  currentScreen = name;
  const nx = screens[name];
  if (nx && nx.enter) nx.enter();
  Hint.reset();
}

// Übergang: Ein bunter Kreis wächst aus der Kachel und gibt dann das Spiel frei. Zurück genauso, aus dem Haus-Knopf.
let irisBusy = false;
function irisTo(name, el, col) {
  if (irisBusy || name === currentScreen) return;
  if (calmMotion.matches) { showScreen(name); return; }
  irisBusy = true;
  const r = el.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2;
  const far = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
  const d = document.createElement('div'); d.className = 'iris';
  const pic = $('.tile-art', el);
  d.style.cssText = `left:${x}px;top:${y}px;--k:${far / 50 + .2};background:${col || getComputedStyle(el).getPropertyValue('--b') || '#ff8fb5'}`;
  document.body.appendChild(d); sfx.swish();
  // Die Figur aus der Kachel fliegt kurz in die Mitte: so weiß man, wohin die Reise geht.
  let fly = null;
  if (pic) { fly = pic.cloneNode(true); fly.className = 'iris-pic'; const k = Math.min(innerWidth, innerHeight) * .46 / r.width; fly.style.cssText = `left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.width * .8}px;--fx:${innerWidth / 2 - x}px;--fy:${innerHeight / 2 - (r.top + r.width * .4)}px;--fk:${k}`; document.body.appendChild(fly); }
  setTimeout(() => {
    showScreen(name); d.classList.add('out'); if (fly) fly.classList.add('out'); irisBusy = false;
    setTimeout(() => { d.remove(); if (fly) fly.remove(); }, 320);
  }, pic ? 520 : 300);
}

/* ---------- SVG-Szenen: Dinge mit dem Finger verschieben ---------- */
function svgPt(svg, x, y) { const p = svg.createSVGPoint(); p.x = x; p.y = y; return p.matrixTransform(svg.getScreenCTM().inverse()); }
function setPos(g, x, y) {
  g.dataset.x = x; g.dataset.y = y;
  g.setAttribute('transform', `translate(${x} ${y}) rotate(${+g.dataset.r || 0}) scale(${+g.dataset.s || 1})`);
}
function startSvgDrag(svg, g, e, o = {}) {
  const pid = e.pointerId, p0 = svgPt(svg, e.clientX, e.clientY);
  const dx = p0.x - (+g.dataset.x || 0), dy = p0.y - (+g.dataset.y || 0);
  let moved = !!o.moved;
  if (!o.keepOrder) g.parentNode.appendChild(g);
  g.classList.add('lifted'); if (o.onStart) o.onStart();
  const mv = ev => {
    if (ev.pointerId !== pid) return;
    const p = svgPt(svg, ev.clientX, ev.clientY);
    if (!moved && Math.hypot(p.x - p0.x, p.y - p0.y) > 18) moved = true;
    if (!moved) return;
    let nx = p.x - dx, ny = p.y - dy;
    if (o.bounds) { nx = clamp(nx, o.bounds[0], o.bounds[2]); ny = clamp(ny, o.bounds[1], o.bounds[3]); }
    setPos(g, nx, ny);
    if (o.onMove) o.onMove(nx, ny, p);
  };
  const up = ev => {
    if (ev.pointerId !== pid) return;
    removeEventListener('pointermove', mv); removeEventListener('pointerup', up); removeEventListener('pointercancel', up);
    g.classList.remove('lifted');
    if (!moved) { if (o.onTap) o.onTap(); return; }
    if (o.onDrop) o.onDrop(+g.dataset.x, +g.dataset.y);
  };
  addEventListener('pointermove', mv); addEventListener('pointerup', up); addEventListener('pointercancel', up);
}
// Hochformat: die Szene steht unten bei den Werkzeugen, darüber ist mehr Himmel oder Wand
function fitScene(svg) { const f = () => svg.setAttribute('preserveAspectRatio', innerHeight > innerWidth ? 'xMidYMax meet' : 'xMidYMid meet'); f(); addEventListener('resize', f); }
const svgEl = (tag, attrs = {}, html = '') => { const el = document.createElementNS('http://www.w3.org/2000/svg', tag); for (const k in attrs) el.setAttribute(k, attrs[k]); if (html) el.innerHTML = html; return el; };

/* ---------- kleine Melodien (traditionelle, gemeinfreie Lieder) ---------- */
const NOTE = { C4: 261.6, D4: 293.7, E4: 329.6, F4: 349.2, 'F#4': 370, G4: 392, A4: 440, B4: 493.9, C5: 523.3, D5: 587.3, E5: 659.3, F5: 698.5, G5: 784, A5: 880, B5: 987.8, C6: 1046.5 };
let melodyStop = null, melodyEnd = 0;
function playMelody(seq, { bpm = 100, type = 'triangle', vol = .12 } = {}) {
  if (stale()) return; stopMelody(); if (!soundOn) return;
  const a = audio(); if (!a) return;
  let t = a.currentTime + .05; const beat = 60 / bpm; const nodes = [];
  for (const [n, d] of seq) {
    if (n) {
      nodes.push(...pling(a, NOTE[n], t, Math.max(.2, d * beat * .6), type, vol, 0, soundBus(a)));
    }
    t += d * beat;
  }
  melodyEnd = t;
  melodyStop = () => nodes.forEach(o => { try { o.stop(); } catch (e) {} });
}
function stopMelody() { if (melodyStop) { melodyStop(); melodyStop = null; melodyEnd = 0; } }

/* ---------- Schnelles, verzeihendes Antippen ----------
   Kinderfinger wackeln beim Tippen, Safari wertet das dann oft nicht als Klick.
   Knöpfe lösen hier beim Loslassen aus, auch wenn der Finger etwas verrutscht,
   und zeigen schon beim Berühren, dass sie gedrückt sind. */
(() => {
  const SEL = 'button, .tile, [data-go], [data-say], #title, .k-q, .g-q, .tapme';
  const downs = new Map();   // jeder Finger für sich: ein aufgelegter Handballen blockiert nichts mehr
  let mute = null, muteUntil = 0;
  const release = id => { const c = downs.get(id); if (!c) return null; downs.delete(id); if (![...downs.values()].some(o => o.el === c.el)) c.el.classList.remove('pressed'); return c; };
  document.addEventListener('pointerdown', e => {
    if (e.button > 0) return;
    const el = e.target.closest(SEL);
    release(e.pointerId);
    if (!el || el.disabled) return;
    downs.set(e.pointerId, { el, x: e.clientX, y: e.clientY });
    el.classList.add('pressed'); sfx.touch(); buzz(6); Confetti.spark(e.clientX, e.clientY);
  }, true);
  document.addEventListener('pointerup', e => {
    const c = release(e.pointerId); if (!c) return;
    const { el, x, y } = c;
    if (Math.hypot(e.clientX - x, e.clientY - y) > 44 || !el.isConnected) return;
    // Der letzte Finger des Spielwechsels soll im neuen Spiel nichts auslösen
    if (performance.now() - screenAt < 250 && !el.closest('.screen.active')) return;
    const r = el.getBoundingClientRect(), pad = 30;
    if (e.clientX < r.left - pad || e.clientX > r.right + pad || e.clientY < r.top - pad || e.clientY > r.bottom + pad) return;
    mute = el; muteUntil = performance.now() + 700;
    el.click();
  }, true);
  document.addEventListener('pointercancel', e => release(e.pointerId), true);
  // Den echten, späteren Klick des Browsers ignorieren, damit nichts doppelt passiert.
  document.addEventListener('click', e => {
    if (e.isTrusted && mute && performance.now() < muteUntil && (mute === e.target || mute.contains(e.target) || e.target.contains(mute))) {
      e.stopImmediatePropagation(); e.preventDefault(); mute = null;
    }
  }, true);
  // Computer: Knöpfe mit Tastatur bedienen
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && currentScreen !== 'home') { const h = $('.screen.active .btn.home'); if (h) h.click(); } });
})();

/* ---------- Ein Finger pro Zeichenfläche: der zweite Finger oder Handballen lenkt nicht mit ---------- */
function oneFinger(el, { down, move, up }) {
  let id = null;
  const end = e => { if (e.pointerId !== id) return; id = null; if (up) up(e); };
  el.addEventListener('pointerdown', e => {
    if (id !== null && e.pointerType !== 'mouse') return;
    if (e.button > 0) return;
    id = e.pointerId; try { el.setPointerCapture(id); } catch (_) {}
    if (down(e) === false) id = null;
  });
  el.addEventListener('pointermove', e => { if (e.pointerId === id && move) move(e); });
  el.addEventListener('pointerup', end); el.addEventListener('pointercancel', end); el.addEventListener('lostpointercapture', end);
  return { get active() { return id !== null; }, drop() { id = null; } };
}
// Schutz gegen Doppeltippen: nach dem ersten Mal wirkt die Funktion eine Weile nicht
const once = (fn, ms = 900) => { let t = -1e9; return (...a) => { const n = performance.now(); if (n - t < ms) return; t = n; fn(...a); }; };

/* ---------- Hilfehand: Wer eine Weile nichts tut, bekommt gezeigt, was geht ---------- */
const Hint = (() => {
  const h = document.createElement('div'); h.className = 'hint'; h.innerHTML = '<svg data-flat viewBox="0 0 92 92"><path d="M23 12c0-9 14-9 14 0v26l2-1c2-7 12-6 13 1 3-5 12-3 12 3 4-4 11-1 11 5v18c0 14-9 24-24 24-12 0-18-5-23-13L13 54c-5-8 5-14 10-8z" fill="#fff" stroke="#4a3560" stroke-width="5" stroke-linejoin="round"/><path d="M39 41v12M52 41v12M64 45v9" stroke="#4a3560" stroke-width="4" stroke-linecap="round"/><path d="M30 76q10 10 24 9 14-1 20-10" fill="none" stroke="#ff8fb5" stroke-width="6" stroke-linecap="round"/></svg>'; document.body.appendChild(h);
  let t = 0, wait = 7000, anim = null, shown = 0;
  const pos = v => { if (!v) return null; if (Array.isArray(v)) return v; if (!v.isConnected) return null; const r = v.getBoundingClientRect(); return r.width ? [r.left + r.width / 2, r.top + r.height / 2] : null; };
  const hide = () => { if (anim) { anim.cancel(); anim = null; } h.classList.remove('show'); };
  // Ohne eigenen Hinweis: das Nächste zeigen, was man hier antippen kann
  const guess = () => {
    const root = $('#s-' + currentScreen); if (!root) return null;
    for (const q of ['.v-end.show .g-go', '.g-go', '.r-die.mine', '.r-pick.show .r-pick-b', '.k-size.glow', '.k-size', '.k-spot', '.un-card', '.g-card', '.tile']) { const l = $$(q, root).filter(e => e.offsetParent && e.getBoundingClientRect().width > 20); if (l.length) return l[shown % l.length]; }
    return null;
  };
  function show() {
    const s = screens[currentScreen]; let q = !document.hidden && currentScreen !== 'kuni' && !$('.ask.show, .savebox.show, .voicebox.show') && ((s && s.hint && s.hint()) || guess());
    if (q) {
      const a = pos(q.at || q.from || q), b = pos(q.to);
      if (a) {
        const p = (c, sc) => `translate(${c[0]}px, ${c[1]}px) scale(${sc})`;
        h.classList.add('show'); shown++;
        const kf = b ? [{ transform: p(a, 1.15), opacity: 0 }, { transform: p(a, 1.15), opacity: 1, offset: .12 }, { transform: p(a, .92), offset: .22 }, { transform: p(b, .92), offset: .72, easing: 'ease-out' }, { transform: p(b, 1.15), opacity: 1, offset: .85 }, { transform: p(b, 1.15), opacity: 0 }]
          : [{ transform: p(a, 1.2), opacity: 0 }, { transform: p(a, 1.2), opacity: 1, offset: .15 }, { transform: p(a, .9), offset: .35 }, { transform: p(a, 1.15), offset: .52 }, { transform: p(a, .9), offset: .68 }, { transform: p(a, 1.15), opacity: 1, offset: .85 }, { transform: p(a, 1.15), opacity: 0 }];
        anim = h.animate(kf, { duration: b ? 2400 : 2000, easing: 'ease-in-out' });
        anim.onfinish = () => { anim = null; h.classList.remove('show'); };
      }
    }
    plan(9000);
  }
  function plan(ms) { clearTimeout(t); t = setTimeout(show, ms); }
  document.addEventListener('pointerdown', () => { hide(); plan(wait); }, true);
  plan(wait);
  return { reset() { hide(); plan(5500); }, now: show, get count() { return shown; } };
})();
