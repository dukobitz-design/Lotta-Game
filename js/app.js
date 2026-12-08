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
ART.xmas = `<svg viewBox="0 0 200 160"><path d="M100 14 140 62h-14l26 34h-16l28 40H36l28-40H48l26-34H60z" fill="#2fae5c" stroke="#16683a" stroke-width="4" stroke-linejoin="round"/><rect x="90" y="136" width="20" height="16" fill="#8d5524"/><path d="M100 2l4 9 10 1-7 6 2 10-9-5-9 5 2-10-7-6 10-1z" fill="#ffd23f" stroke="#e8a200" stroke-width="2"/><g stroke="#fff" stroke-width="1.5"><circle cx="90" cy="54" r="6" fill="#ff4d6d"/><circle cx="114" cy="80" r="6" fill="#4cc9f0"/><circle cx="80" cy="100" r="6" fill="#ffd23f"/><circle cx="124" cy="118" r="6" fill="#ff8fc3"/><circle cx="96" cy="124" r="6" fill="#c77dff"/></g><rect x="140" y="122" width="36" height="30" rx="4" fill="#ff4d6d" stroke="#fff" stroke-width="3"/><rect x="154" y="122" width="8" height="30" fill="#ffd23f"/><rect x="22" y="128" width="30" height="24" rx="4" fill="#4cc9f0" stroke="#fff" stroke-width="3"/></svg>`;
ART.dino = `<svg viewBox="0 0 200 160"><g transform="translate(96 98) scale(.42)"><path d="M-60 50Q-190 80-215 -20Q-160 35-75 5Z" fill="#7ad66b" stroke="#3f9a2c" stroke-width="7"/><ellipse rx="98" ry="112" fill="#7ad66b" stroke="#3f9a2c" stroke-width="7"/><ellipse cx="12" cy="22" rx="60" ry="80" fill="#e2f8d6"/><ellipse cx="22" cy="-150" rx="88" ry="72" fill="#7ad66b" stroke="#3f9a2c" stroke-width="7"/><circle cx="-10" cy="-168" r="19" fill="#fff"/><circle cx="54" cy="-168" r="19" fill="#fff"/><circle cx="-5" cy="-165" r="10" fill="#4a3560"/><circle cx="59" cy="-165" r="10" fill="#4a3560"/><path d="M0-118Q22-95 46-118" stroke="#4a3560" stroke-width="7" fill="none" stroke-linecap="round"/><circle cx="-38" cy="-128" r="13" fill="#ff8fab"/><circle cx="84" cy="-128" r="13" fill="#ff8fab"/></g><g transform="translate(160 110)"><path d="M0-22C-15-34-38-28-38 0c0 26 20 42 38 36 18 6 38-10 38-36 0-28-23-34-38-22z" fill="#ff4d5e" stroke="#c81e3a" stroke-width="4" transform="scale(.55)"/></g></svg>`;
ART.friseur = `<svg viewBox="0 0 200 160"><path d="M62 70c-14 30-12 60-4 80h84c8-20 10-50-4-80z" fill="#c77dff"/><ellipse cx="100" cy="76" rx="38" ry="42" fill="#ffe0c7" stroke="#4a3560" stroke-width="3"/><path d="M60 76a40 44 0 0 1 80 0q-8-30-40-34t-40 34z" fill="#c77dff" stroke="#4a3560" stroke-width="3"/><circle cx="87" cy="80" r="4" fill="#4a3560"/><circle cx="113" cy="80" r="4" fill="#4a3560"/><path d="M90 98q10 7 20 0" stroke="#e0559a" stroke-width="4" fill="none" stroke-linecap="round"/><circle cx="78" cy="94" r="6" fill="#ff8fab" opacity=".7"/><circle cx="122" cy="94" r="6" fill="#ff8fab" opacity=".7"/><g transform="translate(150 46) rotate(30)"><path d="M-3-2 17-18M-3 2 17 18" stroke="#bcc8d8" stroke-width="5" stroke-linecap="round"/><circle cx="-12" cy="-7" r="7" fill="#ff5d8f"/><circle cx="-12" cy="7" r="7" fill="#ff5d8f"/></g><path d="M100 34c-8-12-24-10-20 0 4 8 20 0 20 0zM100 34c8-12 24-10 20 0-4 8-20 0-20 0z" fill="#ffd23f" stroke="#4a3560" stroke-width="2"/><g fill="#fff" stroke="#cfe6fb" stroke-width="2"><circle cx="40" cy="40" r="8"/><circle cx="28" cy="58" r="5"/></g></svg>`;
ART.flug = `<svg viewBox="0 0 200 160"><g fill="#fff"><circle cx="40" cy="40" r="16"/><circle cx="60" cy="32" r="20"/><circle cx="80" cy="40" r="14"/><circle cx="150" cy="124" r="12"/><circle cx="168" cy="116" r="16"/><circle cx="184" cy="126" r="11"/></g><g transform="translate(14 40) rotate(-12 90 50) scale(.9)">${PLANES.propeller.svg('#ff5d8f', 'herz')}</g></svg>`;
ART.auto = `<svg viewBox="0 0 200 160"><rect x="0" y="112" width="200" height="40" rx="8" fill="#5c5a6e"/><path d="M10 132h30M70 132h30M130 132h30" stroke="#fff" stroke-width="5" stroke-linecap="round"/><g transform="translate(16 30) scale(.84)">${CARS.renn.svg('#ffd23f', 'stern')}</g><path d="M178 30v40" stroke="#4a3560" stroke-width="4"/><path d="M178 30h18v14h-18z" fill="#fff" stroke="#4a3560" stroke-width="2"/><path d="M178 30h6v7h-6zM190 30h6v7h-6zM184 37h6v7h-6z" fill="#4a3560"/></svg>`;
ART.boot = `<svg viewBox="0 0 200 160"><circle cx="168" cy="30" r="16" fill="#ffd23f"/><g transform="translate(20 34) scale(.82)">${BOATS.segel.svg('#ff5d8f', 'herz')}</g><path d="M0 120q25-14 50 0t50 0 50 0 50 0v40H0z" fill="#fff" opacity=".85"/><path d="M0 132q25-14 50 0t50 0 50 0 50 0v28H0z" fill="#4cc9f0"/></svg>`;
ART.heli = `<svg viewBox="0 0 200 160"><g fill="#fff"><circle cx="30" cy="130" r="12"/><circle cx="48" cy="122" r="16"/><circle cx="66" cy="132" r="11"/></g><g transform="translate(10 18) rotate(-6 100 55) scale(.9)">${HELIS.klein.svg('#ffd23f', 'stern')}</g><path d="M106 108v22" stroke="#4a3560" stroke-width="3"/><text x="106" y="146" font-size="26" text-anchor="middle">🎁</text></svg>`;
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
