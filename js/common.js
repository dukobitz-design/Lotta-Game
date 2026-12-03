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

/* ---------- Ton ---------- */
let soundOn = store.get('sound', true);
let actx = null;
function audio() {
  if (!actx) { try { actx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { actx = null; } }
  if (actx && actx.state === 'suspended') actx.resume();
  return actx;
}
document.addEventListener('pointerdown', () => audio(), { passive: true });

function tone(notes, { dur = 0.14, type = 'sine', vol = 0.16, gap = 0.09, slide = 0 } = {}) {
  if (!soundOn) return;
  const a = audio(); if (!a) return;
  let t = a.currentTime + 0.01;
  for (const f of notes) {
    const o = a.createOscillator(), g = a.createGain();
    o.type = type; o.frequency.setValueAtTime(f, t);
    if (slide) o.frequency.exponentialRampToValueAtTime(f * slide, t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(a.destination);
    o.start(t); o.stop(t + dur + 0.03);
    t += gap;
  }
}
const sfx = {
  tap: () => tone([990], { dur: .05, vol: .06 }),
  pop: () => tone([620], { dur: .09, type: 'triangle', slide: 1.6 }),
  snap: () => tone([523, 784], { dur: .11, type: 'triangle', gap: .07 }),
  click: () => tone([300, 450], { dur: .06, type: 'square', vol: .05, gap: .04 }),
  poof: () => tone([500], { dur: .25, type: 'sine', slide: .3, vol: .12 }),
  soft: () => tone([392, 330], { dur: .16, type: 'sine', vol: .1, gap: .13 }),
  win: () => tone([523, 659, 784, 1047, 1319], { dur: .22, type: 'triangle', gap: .1 }),
  toot: () => tone([392, 392], { dur: .3, type: 'sawtooth', vol: .06, gap: .38 }),
  magic: () => tone([1047, 1319, 1568, 2093], { dur: .12, type: 'sine', vol: .07, gap: .05 })
};

/* ---------- Sprache ---------- */
let deVoice = null;
function pickVoice() {
  if (!('speechSynthesis' in window)) return;
  const vs = speechSynthesis.getVoices();
  deVoice = vs.find(v => /^de/i.test(v.lang) && /Anna|Petra|Helena|Marlene|Vicki/i.test(v.name))
    || vs.find(v => /^de/i.test(v.lang)) || null;
}
if ('speechSynthesis' in window) { pickVoice(); speechSynthesis.onvoiceschanged = pickVoice; }
function say(text, { queue = false } = {}) {
  if (!soundOn || !('speechSynthesis' in window)) return;
  try {
    if (!queue) speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = 'de-DE'; if (deVoice) u.voice = deVoice;
    u.rate = 0.92; u.pitch = 1.15;
    speechSynthesis.speak(u);
  } catch (e) {}
}
const ZAHLWORT = ['null', 'eins', 'zwei', 'drei', 'vier', 'fünf', 'sechs', 'sieben', 'acht', 'neun', 'zehn'];
const LOB = ['Super!', 'Toll gemacht!', 'Prima!', 'Klasse!', 'Juhu!', 'Wunderbar!', 'Spitze!', 'Das hast du toll gemacht!'];
const lobText = () => pick(LOB);

/* ---------- Konfetti ---------- */
const Confetti = (() => {
  const c = document.getElementById('confetti');
  const ctx = c.getContext('2d');
  let parts = [], raf = null;
  function resize() { const d = Math.min(devicePixelRatio || 1, 2); c.width = innerWidth * d; c.height = innerHeight * d; }
  addEventListener('resize', resize); resize();
  const COLS = ['#ff5d8f', '#ffca3a', '#8ac926', '#4cc9f0', '#9b5de5', '#ff8fab', '#f15bb5', '#00bbf9'];
  function burst(x = innerWidth / 2, y = innerHeight / 3, n = 90) {
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2, s = 4 + Math.random() * 10;
      parts.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 7, r: 7 + Math.random() * 9, c: COLS[i % COLS.length],
        rot: Math.random() * 6, vr: (Math.random() - .5) * .4, life: 100 + Math.random() * 50, k: Math.random() < .45 ? 'star' : Math.random() < .5 ? 'heart' : 'rect' });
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
      p.vy += .32; p.vx *= .99; p.x += p.vx; p.y += p.vy; p.rot += p.vr;
      ctx.save(); ctx.translate(p.x * d, p.y * d); ctx.rotate(p.rot); ctx.fillStyle = p.c;
      const r = p.r * d;
      if (p.k === 'star') star(r); else if (p.k === 'heart') heart(r * .8); else ctx.fillRect(-r / 2, -r / 4, r, r / 2);
      ctx.restore();
    }
    raf = parts.length ? requestAnimationFrame(step) : (ctx.clearRect(0, 0, c.width, c.height), null);
  }
  return { burst };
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

/* ---------- Icons ---------- */
const S = (inner, vb = '0 0 24 24') => `<svg class="ico" viewBox="${vb}" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">${inner}</svg>`;
const ICON = {
  home: S('<path d="M3 11.5 12 4l9 7.5"/><path d="M5.5 10v10h4.5v-6h4v6h4.5V10"/>'),
  undo: S('<path d="M9 14 4 9l5-5"/><path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11"/>'),
  trash: S('<path d="M3.5 6.5h17"/><path d="M9 6.5V4h6v2.5"/><path d="M6 6.5 7 21h10l1-14.5"/><path d="M10 11v6M14 11v6"/>'),
  save: S('<rect x="3" y="4" width="18" height="15" rx="3"/><circle cx="9" cy="9.5" r="2"/><path d="m21 15-5-5-10 9"/>'),
  grid: S('<rect x="3.5" y="3.5" width="7" height="7" rx="1.5"/><rect x="13.5" y="3.5" width="7" height="7" rx="1.5"/><rect x="3.5" y="13.5" width="7" height="7" rx="1.5"/><rect x="13.5" y="13.5" width="7" height="7" rx="1.5"/>'),
  dots: S('<circle cx="5" cy="19" r="1.4" fill="currentColor"/><circle cx="9.7" cy="14.3" r="1.4" fill="currentColor"/><circle cx="14.3" cy="9.7" r="1.4" fill="currentColor"/><circle cx="19" cy="5" r="1.4" fill="currentColor"/>'),
  line: S('<path d="M5 19 19 5"/>'),
  brush: S('<path d="M19.5 3.5 21 5l-8.5 9.5-3-3z" fill="currentColor"/><path d="M9.3 12.2c-2.8-.3-4.6 1.6-4.8 4.3-.1 1.6-.8 2.7-2 3.6 3.4.8 8.2.3 8.6-4.7"/>'),
  eraser: S('<path d="M8.5 20.5 3.8 15.8a2 2 0 0 1 0-2.8L13 3.8a2 2 0 0 1 2.8 0l4.4 4.4a2 2 0 0 1 0 2.8L10.7 20.5"/><path d="M7 10.5l6.5 6.5"/><path d="M8.5 20.5h12"/>'),
  bucket: S('<path d="M18.5 11 11 3.5 3.5 11 11 18.5z"/><path d="M3.5 11h15"/><path d="M20.5 14.5s2 2.6 2 4a2 2 0 0 1-4 0c0-1.4 2-4 2-4z" fill="currentColor"/>'),
  newpage: S('<path d="M6 3h8l4 4v14H6z"/><path d="M14 3v4h4"/><path d="M12 11v6M9 14h6"/>'),
  check: S('<path d="m4.5 12.5 5 5 10-11"/>'),
  speaker: S('<path d="M4 9.5h4l5-4.5v14l-5-4.5H4z" fill="currentColor"/><path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12"/>'),
  mute: S('<path d="M4 9.5h4l5-4.5v14l-5-4.5H4z" fill="currentColor"/><path d="m17 9.5 5 5M22 9.5l-5 5"/>'),
  star: `<svg class="ico" viewBox="0 0 24 24"><path d="M12 2.5l2.9 6.2 6.6.7-5 4.5 1.5 6.6L12 17.2l-6 3.3 1.5-6.6-5-4.5 6.6-.7z" fill="#ffc93c" stroke="#e8a200" stroke-width="1.5" stroke-linejoin="round"/></svg>`,
  m_formen: `<svg class="ico" viewBox="0 0 24 24"><path d="M12 21s-8.5-5.2-8.5-11A4.6 4.6 0 0 1 12 7.4 4.6 4.6 0 0 1 20.5 10c0 5.8-8.5 11-8.5 11z" fill="#ff8fc3" stroke="#e0559a" stroke-width="1.5"/><text x="12" y="16" text-anchor="middle" font-size="9.5" font-weight="900" fill="#fff" font-family="system-ui">3</text></svg>`,
  m_zaehlen: `<svg class="ico" viewBox="0 0 24 24"><circle cx="6.5" cy="8" r="3.4" fill="#ff5d6c"/><circle cx="17.5" cy="8" r="3.4" fill="#ffc93c"/><circle cx="12" cy="16.5" r="3.4" fill="#4cc9f0"/></svg>`,
  m_zug: `<svg class="ico" viewBox="0 0 24 24"><rect x="2" y="8" width="8" height="8" rx="1.5" fill="#9b5de5"/><rect x="11" y="10" width="5.5" height="6" rx="1.2" fill="#ff8fc3"/><rect x="17.5" y="10" width="5" height="6" rx="1.2" fill="#4cc9f0"/><rect x="4" y="5" width="3" height="3" fill="#9b5de5"/><circle cx="4.5" cy="18" r="1.8" fill="#444"/><circle cx="8" cy="18" r="1.8" fill="#444"/><circle cx="13.7" cy="18" r="1.5" fill="#444"/><circle cx="20" cy="18" r="1.5" fill="#444"/></svg>`
};
function injectIcons(root = document) {
  $$('[data-icon]', root).forEach(el => {
    if (el.dataset.iconDone) return;
    el.insertAdjacentHTML('afterbegin', ICON[el.dataset.icon] || '');
    el.dataset.iconDone = '1';
  });
}

/* ---------- Bildschirme ---------- */
const screens = {};
let currentScreen = 'home';
function registerScreen(name, obj) { screens[name] = obj; }
function showScreen(name) {
  if (name === currentScreen) return;
  const prev = screens[currentScreen];
  if (prev && prev.leave) prev.leave();
  $$('.screen').forEach(s => s.classList.toggle('active', s.id === 's-' + name));
  currentScreen = name;
  const nx = screens[name];
  if (nx && nx.enter) nx.enter();
}
