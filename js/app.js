'use strict';
/* ================= Start ================= */
const ART = {
  malen: `<svg viewBox="0 0 200 160"><path d="M100 18c50 0 88 28 88 62 0 22-18 30-36 26-14-3-24 6-20 20 4 16-10 26-34 26-52 0-86-30-86-68S50 18 100 18z" fill="#fff4e0" stroke="#e0a96d" stroke-width="5"/><circle cx="60" cy="58" r="14" fill="#ff5d8f"/><circle cx="100" cy="44" r="14" fill="#ffd23f"/><circle cx="140" cy="58" r="14" fill="#4cc9f0"/><circle cx="50" cy="98" r="14" fill="#9b5de5"/><circle cx="84" cy="120" r="12" fill="#6cc551"/><path d="M196 8 120 104" stroke="#a0663a" stroke-width="10" stroke-linecap="round"/><path d="M128 94c-12-2-24 4-26 18-1 8-6 12-12 16 18 4 40-2 44-22z" fill="#ff5d8f" stroke="#d6336c" stroke-width="4"/></svg>`,
  ausmalen: `<svg viewBox="0 0 200 160"><rect x="20" y="10" width="140" height="140" rx="14" fill="#fff" stroke="#d9c7f0" stroke-width="5"/><path d="M90 128C50 100 38 76 52 60c12-12 30-6 38 8 8-14 26-20 38-8 14 16 2 40-38 68z" fill="#ff8fc3" stroke="#3d3348" stroke-width="5" stroke-linejoin="round"/><path d="M90 128C50 100 38 76 52 60" fill="none" stroke="#fff" stroke-width="0"/><path d="M128 60c14 16 2 40-38 68" fill="none" stroke="#fff" stroke-width="8" stroke-dasharray="1 14" stroke-linecap="round"/><path d="M186 30 146 110" stroke="#ffd23f" stroke-width="16" stroke-linecap="round"/><path d="M186 30 146 110" stroke="#f2b700" stroke-width="16" stroke-linecap="butt" stroke-dasharray="6 70"/><path d="M146 110l-6 18 14-10z" fill="#3d3348"/></svg>`,
  bauen: `<svg viewBox="0 0 200 160"><g stroke-width="4" stroke-linejoin="round"><rect x="30" y="112" width="140" height="36" rx="6" fill="#3d8bfd" stroke="#1d5fc4"/><rect x="40" y="102" width="22" height="12" rx="3" fill="#3d8bfd" stroke="#1d5fc4"/><rect x="88" y="102" width="22" height="12" rx="3" fill="#3d8bfd" stroke="#1d5fc4"/><rect x="136" y="102" width="22" height="12" rx="3" fill="#3d8bfd" stroke="#1d5fc4"/><rect x="50" y="72" width="100" height="36" rx="6" fill="#ff5d8f" stroke="#d6336c"/><rect x="60" y="62" width="22" height="12" rx="3" fill="#ff5d8f" stroke="#d6336c"/><rect x="118" y="62" width="22" height="12" rx="3" fill="#ff5d8f" stroke="#d6336c"/><path d="M50 72l50-50 50 50z" fill="#ffd23f" stroke="#e8a200"/><rect x="86" y="80" width="28" height="28" rx="4" fill="#bfe9ff" stroke="#d6336c"/></g><path d="M168 30l4 10 10 4-10 4-4 10-4-10-10-4 10-4z" fill="#fff"/></svg>`,
  zahlen: `<svg viewBox="0 0 200 160"><g font-family="ui-rounded,system-ui,sans-serif" font-weight="900" font-size="78" stroke-width="6" paint-order="stroke" stroke-linejoin="round"><text x="14" y="110" fill="#ff5d8f" stroke="#fff" transform="rotate(-10 40 90)">1</text><text x="70" y="96" fill="#ffd23f" stroke="#fff">2</text><text x="128" y="114" fill="#4cc9f0" stroke="#fff" transform="rotate(10 150 90)">3</text></g><g fill="#fff"><circle cx="40" cy="138" r="7"/><circle cx="92" cy="138" r="7"/><circle cx="108" cy="138" r="7"/><circle cx="146" cy="138" r="7"/><circle cx="162" cy="138" r="7"/><circle cx="178" cy="138" r="7"/></g></svg>`
};
ART.abc = `<svg viewBox="0 0 200 160"><g font-family="ui-rounded,system-ui,sans-serif" font-weight="900" font-size="74" stroke="#fff" stroke-width="7" paint-order="stroke" stroke-linejoin="round"><text x="18" y="100" fill="#ff5d8f" transform="rotate(-8 40 80)">A</text><text x="80" y="88" fill="#9b5de5">b</text><text x="132" y="106" fill="#2bb3a3" transform="rotate(8 150 80)">C</text></g><rect x="30" y="118" width="140" height="28" rx="10" fill="#fff" opacity=".9"/><g fill="#ffd23f" stroke="#e8a200" stroke-width="2"><rect x="40" y="124" width="22" height="16" rx="4"/><rect x="68" y="124" width="22" height="16" rx="4"/><rect x="96" y="124" width="22" height="16" rx="4"/><rect x="124" y="124" width="36" height="16" rx="4"/></g></svg>`;
ART.maus = `<svg viewBox="0 0 200 160"><path d="M10 130 Q60 100 100 128 T190 120" fill="none" stroke="#fff" stroke-width="14" stroke-linecap="round" stroke-dasharray="1 22" opacity=".9"/><g transform="translate(18 40) scale(.95)"><path d="M18 66q-16 2-12 20" fill="none" stroke="#e0559a" stroke-width="4" stroke-linecap="round"/><ellipse cx="46" cy="64" rx="30" ry="21" fill="#ff8fc3" stroke="#4a3560" stroke-width="3.5"/><circle cx="58" cy="40" r="13" fill="#fff" stroke="#4a3560" stroke-width="3"/><circle cx="58" cy="40" r="7" fill="#ff8fc3"/><circle cx="71" cy="57" r="4" fill="#4a3560"/><circle cx="79" cy="65" r="5" fill="#ff5d8f"/></g><g transform="translate(118 30) scale(.8)"><path d="M8 70 60 22l32 24v32H8z" fill="#ffd23f" stroke="#c98a00" stroke-width="5" stroke-linejoin="round"/><circle cx="30" cy="80" r="6" fill="#f2b700"/><circle cx="62" cy="58" r="8" fill="#f2b700"/></g><g transform="translate(120 104)"><rect width="44" height="44" rx="10" fill="#fff" stroke="#4a3560" stroke-width="3"/><circle cx="12" cy="12" r="5" fill="#9b5de5"/><circle cx="32" cy="32" r="5" fill="#9b5de5"/><circle cx="22" cy="22" r="5" fill="#9b5de5"/></g></svg>`;
$$('[data-art]').forEach(el => { el.innerHTML = ART[el.dataset.art]; });
injectIcons();

// Navigation
document.addEventListener('click', e => {
  const b = e.target.closest('[data-go]');
  if (!b) return;
  if (b.dataset.say) say(b.dataset.say);
  sfx.pop();
  const go = b.dataset.go;
  if (b.classList.contains('tile')) { b.classList.add('pressed'); setTimeout(() => { b.classList.remove('pressed'); showScreen(go); }, 160); }
  else showScreen(go);
});

// Knöpfe sagen, was sie tun
document.addEventListener('click', e => {
  const b = e.target.closest('[data-say]');
  if (b && !b.dataset.go) say(b.dataset.say);
});
// Titel hüpft und sagt hallo
$('#title').addEventListener('click', () => { say('Hallo Lotta!'); sfx.magic(); Confetti.burst(innerWidth / 2, innerHeight * .2, 50); });

// Ton an/aus
const st = $('#sound-toggle');
const updSound = () => { st.innerHTML = soundOn ? ICON.speaker : ICON.mute; st.classList.toggle('off', !soundOn); };
updSound();
st.addEventListener('click', () => { soundOn = !soundOn; store.set('sound', soundOn); updSound(); if (soundOn) say('Ton an'); else if ('speechSynthesis' in window) speechSynthesis.cancel(); });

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
}
