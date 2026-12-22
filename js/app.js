'use strict';
/* ================= Start ================= */
const ART = {
  malen: `<svg viewBox="0 0 200 160"><path d="M100 18c50 0 88 28 88 62 0 22-18 30-36 26-14-3-24 6-20 20 4 16-10 26-34 26-52 0-86-30-86-68S50 18 100 18z" fill="#fff4e0" stroke="#e0a96d" stroke-width="5"/><circle cx="60" cy="58" r="14" fill="#ff5d8f"/><circle cx="100" cy="44" r="14" fill="#ffd23f"/><circle cx="140" cy="58" r="14" fill="#4cc9f0"/><circle cx="50" cy="98" r="14" fill="#9b5de5"/><circle cx="84" cy="120" r="12" fill="#6cc551"/><path d="M196 8 120 104" stroke="#a0663a" stroke-width="10" stroke-linecap="round"/><path d="M128 94c-12-2-24 4-26 18-1 8-6 12-12 16 18 4 40-2 44-22z" fill="#ff5d8f" stroke="#d6336c" stroke-width="4"/></svg>`,
  ausmalen: `<svg viewBox="0 0 200 160"><rect x="20" y="10" width="140" height="140" rx="14" fill="#fff" stroke="#d9c7f0" stroke-width="5"/><path d="M90 128C50 100 38 76 52 60c12-12 30-6 38 8 8-14 26-20 38-8 14 16 2 40-38 68z" fill="#ff8fc3" stroke="#3d3348" stroke-width="5" stroke-linejoin="round"/><path d="M90 128C50 100 38 76 52 60" fill="none" stroke="#fff" stroke-width="0"/><path d="M128 60c14 16 2 40-38 68" fill="none" stroke="#fff" stroke-width="8" stroke-dasharray="1 14" stroke-linecap="round"/><path d="M186 30 146 110" stroke="#ffd23f" stroke-width="16" stroke-linecap="round"/><path d="M186 30 146 110" stroke="#f2b700" stroke-width="16" stroke-linecap="butt" stroke-dasharray="6 70"/><path d="M146 110l-6 18 14-10z" fill="#3d3348"/></svg>`,
  bauen: `<svg viewBox="0 0 200 160"><g stroke-width="4" stroke-linejoin="round"><rect x="30" y="112" width="140" height="36" rx="6" fill="#3d8bfd" stroke="#1d5fc4"/><rect x="40" y="102" width="22" height="12" rx="3" fill="#3d8bfd" stroke="#1d5fc4"/><rect x="88" y="102" width="22" height="12" rx="3" fill="#3d8bfd" stroke="#1d5fc4"/><rect x="136" y="102" width="22" height="12" rx="3" fill="#3d8bfd" stroke="#1d5fc4"/><rect x="50" y="72" width="100" height="36" rx="6" fill="#ff5d8f" stroke="#d6336c"/><rect x="60" y="62" width="22" height="12" rx="3" fill="#ff5d8f" stroke="#d6336c"/><rect x="118" y="62" width="22" height="12" rx="3" fill="#ff5d8f" stroke="#d6336c"/><path d="M50 72l50-50 50 50z" fill="#ffd23f" stroke="#e8a200"/><rect x="86" y="80" width="28" height="28" rx="4" fill="#bfe9ff" stroke="#d6336c"/></g><path d="M168 30l4 10 10 4-10 4-4 10-4-10-10-4 10-4z" fill="#fff"/></svg>`,
  zahlen: `<svg viewBox="0 0 200 160"><g font-family="Fredoka,ui-rounded,system-ui,sans-serif" font-weight="900" font-size="78" stroke-width="6" paint-order="stroke" stroke-linejoin="round"><text x="14" y="110" fill="#ff5d8f" stroke="#fff" transform="rotate(-10 40 90)">1</text><text x="70" y="96" fill="#ffd23f" stroke="#fff">2</text><text x="128" y="114" fill="#4cc9f0" stroke="#fff" transform="rotate(10 150 90)">3</text></g><g fill="#fff"><circle cx="40" cy="138" r="7"/><circle cx="92" cy="138" r="7"/><circle cx="108" cy="138" r="7"/><circle cx="146" cy="138" r="7"/><circle cx="162" cy="138" r="7"/><circle cx="178" cy="138" r="7"/></g></svg>`
};
ART.abc = `<svg viewBox="0 0 200 160"><g font-family="Fredoka,ui-rounded,system-ui,sans-serif" font-weight="900" font-size="74" stroke="#fff" stroke-width="7" paint-order="stroke" stroke-linejoin="round"><text x="18" y="100" fill="#ff5d8f" transform="rotate(-8 40 80)">A</text><text x="80" y="88" fill="#9b5de5">b</text><text x="132" y="106" fill="#2bb3a3" transform="rotate(8 150 80)">C</text></g><rect x="30" y="118" width="140" height="28" rx="10" fill="#fff" opacity=".9"/><g fill="#ffd23f" stroke="#e8a200" stroke-width="2"><rect x="40" y="124" width="22" height="16" rx="4"/><rect x="68" y="124" width="22" height="16" rx="4"/><rect x="96" y="124" width="22" height="16" rx="4"/><rect x="124" y="124" width="36" height="16" rx="4"/></g></svg>`;
// Kacheln: Ausschnitt aus einem gemalten Bild, davor die Figur
const tile = inner => `<svg viewBox="0 0 200 160" preserveAspectRatio="xMidYMid slice">${inner}</svg>`;
ART.maus = tile(crop('wiese', 500, 520, 330) + '<path d="M106 128 158 84l34 24v32h-86z" fill="#ffd23f" stroke="#c98a00" stroke-width="3" stroke-linejoin="round"/><circle cx="128" cy="130" r="5" fill="#f2b700"/><circle cx="158" cy="112" r="8" fill="#f2b700"/><circle cx="176" cy="130" r="5" fill="#f2b700"/>' + fig('maus1', 6, 38, 112, 112));
ART.xmas = tile(crop('nacht', 470, 360, 420) + fig('xtree', 34, 14, 134, 134) + [[90, 62, '#ff4d6d'], [110, 76, '#ffd23f'], [82, 92, '#4cc9f0'], [106, 102, '#ff8fc3'], [128, 112, '#ff4d6d'], [68, 124, '#ffd23f'], [96, 128, '#9b5de5'], [138, 130, '#4cc9f0']].map(([x, y, c]) => `<circle cx="${x}" cy="${y}" r="6" fill="${c}"/>`).join('') + `<path d="${T.star(101, 20, 15, 6.5)}" fill="#ffd23f" stroke="#e8a200" stroke-width="1.5" stroke-linejoin="round"/>`);
ART.dino = tile(crop('zimmer', 300, 430, 420) + fig('dinofull', 6, 4, 168, 157));
ART.friseur = tile(crop('salon', 400, 200, 400) + '<path d="M56 74c-14 34-12 64-8 90h104c4-26 6-56-8-90z" fill="#a86a3c"/><path d="M58 164q4-36 42-36t42 36z" fill="#ff7fb6"/><rect x="90" y="108" width="20" height="26" rx="8" fill="#f8c9a4"/><ellipse cx="100" cy="80" rx="37" ry="40" fill="#ffd9bd" stroke="#b06a5a" stroke-width="2"/><path d="M60 82a40 46 0 0 1 80 0q-10-32-38-36-6 20-42 36z" fill="#a86a3c" stroke="#7a4522" stroke-width="2"/><g data-flat="1"><ellipse cx="86" cy="84" rx="6.5" ry="8" fill="#fff" stroke="#3b2a55" stroke-width="1.5"/><ellipse cx="114" cy="84" rx="6.5" ry="8" fill="#fff" stroke="#3b2a55" stroke-width="1.5"/><circle cx="87" cy="85" r="5" fill="#4b7a3a"/><circle cx="115" cy="85" r="5" fill="#4b7a3a"/><circle cx="87" cy="85" r="2.8" fill="#1d1233"/><circle cx="115" cy="85" r="2.8" fill="#1d1233"/><circle cx="85" cy="82" r="1.9" fill="#fff"/><circle cx="113" cy="82" r="1.9" fill="#fff"/><circle cx="76" cy="98" r="7" fill="#ff6f98" opacity=".4"/><circle cx="124" cy="98" r="7" fill="#ff6f98" opacity=".4"/><path d="M90 102q10 9 20 0" stroke="#b0334f" stroke-width="3" fill="none" stroke-linecap="round"/></g><path d="M124 44c-18-20-34-8-28 4 4 12 22 6 28-4zM124 44c8-24 28-20 26-6 4 14-16 16-26 6z" fill="#ff5d8f" stroke="#c22f63" stroke-width="2"/><circle cx="124" cy="43" r="6" fill="#ffd23f"/><g transform="translate(166 60) rotate(18)"><path d="M0 0 14-44M0 0-14-44" stroke="#b9c4d8" stroke-width="7" stroke-linecap="round"/><circle cx="-7" cy="12" r="9" fill="none" stroke="#9b5de5" stroke-width="6"/><circle cx="9" cy="12" r="9" fill="none" stroke="#9b5de5" stroke-width="6"/></g>');
ART.flug = tile(crop('wiese', 380, 160, 480) + `<g transform="translate(6 34) rotate(-12 100 55) scale(.94)">${PLANES.propeller.svg('#ff5d8f', 'herz')}</g>`);
ART.auto = tile(crop('wiese', 420, 380, 400) + '<rect y="112" width="200" height="48" fill="#6a667c"/><path d="M0 114h200" stroke="#fff" stroke-width="4"/><path d="M8 146h30M68 146h30M128 146h30M188 146h30" stroke="#fff" stroke-width="5" stroke-linecap="round"/><ellipse cx="100" cy="138" rx="86" ry="9" fill="#2a2440" opacity=".35"/>' + `<g transform="translate(8 44) scale(.92)">${CARS.renn.svg('#ffd23f', 'stern')}</g>`);
ART.boot = tile(crop('hafen', 60, 380, 420) + `<g transform="translate(12 20) scale(.92)">${BOATS.segel.svg('#ff5d8f', 'herz')}</g><path d="M0 116q25-12 50 0t50 0 50 0 50 0v44H0z" fill="#4cb8e6" opacity=".85"/><path d="M0 116q25-12 50 0t50 0 50 0 50 0M-20 138q25-10 50 0t50 0 50 0 50 0 50 0" stroke="#fff" stroke-width="3" fill="none" opacity=".8"/>`);
ART.heli = tile(crop('wiese', 380, 200, 460) + `<g transform="translate(2 14) rotate(-5 100 55) scale(.98)">${HELIS.klein.svg('#ffd23f', 'stern')}</g><path d="M104 108v18" stroke="#6a5a80" stroke-width="3"/><rect x="86" y="126" width="36" height="28" rx="4" fill="#ff4d6d" stroke="#b01e3f" stroke-width="2"/><path d="M104 126v28M86 139h36" stroke="#ffd23f" stroke-width="6"/><path d="M104 126c-8-12-20-8-14 0zM104 126c8-12 20-8 14 0z" fill="#ffd23f" stroke="#c98a00" stroke-width="1.5"/>`);
ART.dzoo = tile(crop('wiese', 860, 400, 340) + '<text x="160" y="100" font-size="62" text-anchor="middle">🦒</text><g stroke="#8d5a34" stroke-width="2"><rect x="108" y="102" width="96" height="8" rx="3" fill="#c98a52"/><rect x="108" y="124" width="96" height="8" rx="3" fill="#c98a52"/>' + [114, 138, 162, 186].map(x => `<rect x="${x}" y="90" width="9" height="56" rx="4" fill="#d9a066"/>`).join('') + '</g>' + fig('keeper', -6, 6, 144, 150));
ART.kite = tile(crop('strand', 380, 330, 440) + '<path d="M96 34 104 98M150 26 104 98M186 44 106 100" stroke="#5a5470" stroke-width="1"/><g transform="translate(82 -6) rotate(14 60 35) scale(.94)"><path d="M8 50C14 16 40 4 60 4s46 12 52 46c-10-8-20-12-26-12-8 0-14 4-26 4s-18-4-26-4c-6 0-16 4-26 12z" fill="#ff5d8f" stroke="#c22f63" stroke-width="2.5" stroke-linejoin="round"/><path d="M34 38C36 20 44 8 52 5M86 38C84 20 76 8 68 5" stroke="#fff" stroke-width="3" fill="none" opacity=".8"/></g>' + fig('kiter', 14, 44, 108, 113));
ART.uni = tile(crop('wolken', 330, 330, 440) + fig('unicorn', 8, 6, 176, 151));
ART.zahlen = tile(crop('wiese', 380, 170, 300) + ART.zahlen); ART.abc = tile(crop('wolken', 420, 380, 420) + ART.abc);
ART.bauen = tile(crop('zimmer', 300, 430, 420) + ART.bauen); ART.malen = tile(crop('salon', 420, 260, 360) + ART.malen); ART.ausmalen = tile(crop('salon', 420, 260, 360) + ART.ausmalen);
$$('[data-art]').forEach(el => { el.innerHTML = ART[el.dataset.art]; });
injectIcons();

// Navigation
document.addEventListener('click', e => {
  const b = e.target.closest('[data-go]');
  if (!b) return;
  if (b.dataset.say) say(b.dataset.say, { label: true });
  sfx.pop();
  const go = b.dataset.go;
  if (b.classList.contains('tile')) irisTo(go, b);
  else showScreen(go);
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
