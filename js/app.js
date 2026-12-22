'use strict';
/* ================= Start ================= */
const ART = {
};
// Kacheln: Ausschnitt aus einem gemalten Bild, davor die Figur
const tile = inner => `<svg viewBox="0 0 200 160" preserveAspectRatio="xMidYMid slice">${inner}</svg>`;
ART.maus = tile(crop('wiese', 500, 520, 330) + '' + fig('cheese', 116, 72, 78, 78) + fig('maus1', 6, 38, 112, 112));
ART.xmas = tile(crop('nacht', 470, 360, 420) + fig('xtree', 30, 6, 140, 150) + [[92, 46, '#ff4d6d'], [110, 62, '#ffd23f'], [84, 74, '#4cc9f0'], [104, 88, '#ff8fc3'], [126, 96, '#ff4d6d'], [70, 104, '#ffd23f'], [94, 116, '#9b5de5'], [132, 118, '#4cc9f0']].map(([x, y, c]) => `<circle cx="${x}" cy="${y}" r="6" fill="${c}"/>`).join('') + `${fig('star', 84, -4, 32, 32)}`);
ART.dino = tile(crop('zimmer', 300, 430, 420) + fig('dino-eat', 40, 4, 120, 157));
ART.friseur = tile(crop('salon', 400, 200, 400) + fig('tile-salon', 28, 6, 144, 148));
ART.flug = tile(crop('wiese', 380, 160, 480) + `<g transform="translate(6 34) rotate(-12 100 55) scale(.94)">${PLANES.propeller.svg('#ff5d8f', 'herz')}</g>`);
ART.auto = tile(crop('wiese', 420, 380, 400) + '<rect y="112" width="200" height="48" fill="#6a667c"/><path d="M0 114h200" stroke="#fff" stroke-width="4"/><path d="M8 146h30M68 146h30M128 146h30M188 146h30" stroke="#fff" stroke-width="5" stroke-linecap="round"/><ellipse cx="100" cy="138" rx="86" ry="9" fill="#2a2440" opacity=".35"/>' + `<g transform="translate(8 44) scale(.92)">${CARS.renn.svg('#ffd23f', 'stern')}</g>`);
ART.boot = tile(crop('hafen', 60, 380, 420) + `<g transform="translate(12 20) scale(.92)">${BOATS.segel.svg('#ff5d8f', 'herz')}</g><path d="M0 116q25-12 50 0t50 0 50 0 50 0v44H0z" fill="#4cb8e6" opacity=".85"/><path d="M0 116q25-12 50 0t50 0 50 0 50 0M-20 138q25-10 50 0t50 0 50 0 50 0 50 0" stroke="#fff" stroke-width="3" fill="none" opacity=".8"/>`);
ART.heli = tile(crop('wiese', 380, 200, 460) + `<g transform="translate(2 14) rotate(-5 100 55) scale(.98)">${HELIS.klein.svg('#ffd23f', 'stern')}</g><path d="M104 108v18" stroke="#6a5a80" stroke-width="3"/>${fig('gift', 82, 118, 44, 42)}`);
ART.dzoo = tile(crop('wiese', 860, 400, 340) + '' + fig('giraffe', 124, 10, 72, 126) + '<g stroke="#8d5a34" stroke-width="2"><rect x="108" y="102" width="96" height="8" rx="3" fill="#c98a52"/><rect x="108" y="124" width="96" height="8" rx="3" fill="#c98a52"/>' + [114, 138, 162, 186].map(x => `<rect x="${x}" y="90" width="9" height="56" rx="4" fill="#d9a066"/>`).join('') + '</g>' + '<g transform="translate(128 0) scale(-1 1)">' + fig('keeper', 0, 6, 120, 150) + '</g>');
ART.kite = tile(crop('strand', 380, 330, 440) + '<path d="M96 34 104 98M150 26 104 98M186 44 106 100" stroke="#5a5470" stroke-width="1"/><g transform="translate(82 -6) rotate(14 60 35) scale(.94)">' + lateImage(() => tinted('kite', '#ff5d8f'), 120, 70) + '</g><path d="M14 140q6 12 22 12h70q16 0 22-12-12 6-22 6H36q-12 0-22-6z" fill="#ffd23f" stroke="#fff" stroke-width="2"/>' + fig('kiter', 14, 44, 108, 113));
ART.uni = tile(crop('wolken', 330, 330, 440) + fig('unicorn', 20, 6, 160, 151));
ART.biene = tile(crop('wiese', 420, 380, 400) + fig('porcupine', 54, 8, 146, 150) + fig('bee', 0, 6, 92, 82));
ART.zahlen = tile(crop('wiese', 380, 170, 300) + fig('tile-numbers', 12, 12, 176, 140)); ART.abc = tile(crop('wolken', 420, 380, 420) + fig('tile-letters', 12, 12, 176, 136));
ART.bauen = tile(crop('zimmer', 300, 430, 420) + fig('tile-bricks', 26, 4, 148, 150)); ART.malen = tile(crop('wolken', 420, 260, 360) + fig('tile-palette', 18, 6, 164, 148)); ART.ausmalen = tile(crop('salon', 420, 260, 360) + fig('tile-crayons', 26, 4, 148, 150));
ART.kuni = tile(crop('strand', 420, 360, 420) + '<image href="img/kunibert.svg" x="26" y="4" width="148" height="154"/>');
ART.buch = tile(crop('nacht', 470, 300, 420) + '<g stroke="#5a3a1e" stroke-width="3.5" stroke-linejoin="round"><path d="M100 50C76 34 42 32 10 42V146C42 138 76 142 100 156 124 142 158 138 190 146V42C158 32 124 34 100 50Z" fill="#e5484d"/><path d="M100 46C78 32 48 30 20 38V136C48 130 78 134 100 147 122 134 152 130 180 136V38C152 30 122 32 100 46Z" fill="#fffaf0"/><path d="M100 46V147" fill="none" stroke-width="2.5"/></g><image href="img/kunibert.svg" x="24" y="38" width="72" height="92"/><path d="M114 60q26-11 52-7M114 78q26-11 52-7M114 96q26-11 52-7M114 114q26-11 34-9" fill="none" stroke="#cdbfa6" stroke-width="5" stroke-linecap="round"/>' + fig('star', 142, 0, 40, 40));
$$('[data-art]').forEach(el => { el.innerHTML = ART[el.dataset.art]; });
injectIcons();

// Navigation
let kuniTeil = '';
document.addEventListener('click', e => {
  const b = e.target.closest('[data-go]');
  if (!b) return;
  if (b.dataset.say) say(b.dataset.say, { label: true });
  sfx.pop();
  const go = b.dataset.go; kuniTeil = b.dataset.teil || '';
  irisTo(go, b, go === 'home' ? '#ffb3cf' : '');
});

// Startseite: So viele Spalten, dass alle Kacheln und der Titel immer ganz zu sehen sind
function fitHome() {
  const home = $('#s-home'), box = $('.tiles', home), n = box.children.length, cs = getComputedStyle(home);
  const W = innerWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight), H = innerHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom);
  const title = clamp(Math.min(W * .24, H * .19), 46, 200), gap = clamp(Math.min(W, H) * .02, 7, 22), room = H - title * 1.12 - gap * 2 - 10;
  let best = 0, cols = 4;
  for (let c = 3; c <= 9; c++) {
    const rows = Math.ceil(n / c), t = Math.min((W * .965 - gap * (c - 1)) / c, ((room - gap * (rows - 1)) / rows - 10) / .985);
    if (t > best) { best = t; cols = c; }
  }
  best = Math.min(best, 236);
  home.style.setProperty('--tile', best + 'px'); home.style.setProperty('--gap', gap + 'px'); home.style.setProperty('--title', title + 'px');
  box.style.width = Math.ceil(best * cols + gap * (cols - 1) + 2) + 'px';
}
fitHome(); addEventListener('resize', fitHome); addEventListener('orientationchange', () => setTimeout(fitHome, 250));

// Kunibert Kaktus: das Spiel liegt in einer eigenen Datei und bekommt Ton und Stimme von hier
const setSound = v => { soundOn = v; store.set('sound', v); updSound(); if (!v) { stopMelody(); clearTimeout(sayTimer); sayTimer = 0; Stimme.cancel(); } };
window.LottaHost = { sound(v) { if (v !== undefined) setSound(v); return soundOn; }, audio, stimme: Stimme, voice: () => deVoice, home() { irisTo('home', $('#s-kuni'), '#ffb3cf'); } };
registerScreen('kuni', {
  enter() { const f = document.createElement('iframe'); f.src = 'kunibert.html' + kuniTeil; f.title = 'Kunibert Kaktus'; f.allow = 'autoplay'; $('#s-kuni').appendChild(f); },
  leave() { $$('#s-kuni iframe').forEach(f => f.remove()); }
});

// Knöpfe sagen, was sie tun
document.addEventListener('click', e => {
  const b = e.target.closest('[data-say]');
  if (b && !b.dataset.go) say(b.dataset.say);
});
// Titel hüpft und sagt hallo
$('#title').addEventListener('click', () => { say(pick(['Hallo Lotta! Schön, dass du da bist!', 'Hallo Lotta! Was wollen wir spielen?', 'Hallo Lotta! Such dir ein Spiel aus!'])); sfx.magic(); Confetti.burst(innerWidth / 2, innerHeight * .2, 50); });

// Ton an/aus
const st = $('#sound-toggle');
const updSound = () => { st.innerHTML = soundOn ? ICON.speaker : ICON.mute; st.classList.toggle('off', !soundOn); };
updSound();
st.addEventListener('click', () => { setSound(!soundOn); if (soundOn) { sfx.pop(); say('Ton an'); } });

// Speichern-Fenster
$('#savebox-close').addEventListener('click', () => $('#savebox').classList.remove('show'));

// iPad: kein Zoomen, kein Scrollen, kein Lupen-Menü
['gesturestart', 'gesturechange', 'gestureend'].forEach(ev => document.addEventListener(ev, e => e.preventDefault()));
document.addEventListener('dblclick', e => e.preventDefault());
document.addEventListener('touchmove', e => { if (e.touches.length > 1 || !e.target.closest('.scroll-ok')) e.preventDefault(); }, { passive: false });
document.addEventListener('contextmenu', e => { if (!e.target.closest('#savebox')) e.preventDefault(); });

// Offline
if ('serviceWorker' in navigator && location.protocol !== 'file:') {
  addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
  // Neue Version fertig geladen: still übernehmen, aber nie mitten im Spiel
  let fresh = false; const had = !!navigator.serviceWorker.controller;
  const swap = () => { if (fresh && currentScreen === 'home') location.reload(); };
  navigator.serviceWorker.addEventListener('controllerchange', () => { if (had) { fresh = true; swap(); } });
  document.addEventListener('visibilitychange', swap);
  if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
}
