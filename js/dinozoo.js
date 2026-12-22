'use strict';
/* ================= Dino-Zoo: Der Dino ist Zoowärter. Wer frisst was? ================= */
(() => {
  const TIERE = [
    { e: '🐒', n: 'der Affe', N: 'Der Affe', f: '🍌', fn: 'Bananen' },
    { e: '🐘', n: 'der Elefant', N: 'Der Elefant', f: '🥜', fn: 'Erdnüsse' },
    { e: '🦁', n: 'der Löwe', N: 'Der Löwe', f: '🍖', fn: 'Fleisch' },
    { e: '🦒', n: 'die Giraffe', N: 'Die Giraffe', f: '🌿', fn: 'Blätter' },
    { e: '🐧', n: 'der Pinguin', N: 'Der Pinguin', f: '🐟', fn: 'Fisch' },
    { e: '🦓', n: 'das Zebra', N: 'Das Zebra', f: '🌾', fn: 'Heu' },
    { e: '🐻', n: 'der Bär', N: 'Der Bär', f: '🍯', fn: 'Honig' },
    { e: '🐼', n: 'der Panda', N: 'Der Panda', f: '🎋', fn: 'Bambus' },
    { e: '🐰', n: 'der Hase', N: 'Der Hase', f: '🥕', fn: 'Karotten' }
  ];
  const ROUND = 6;
  const ENTCHEN = [['C4', 1], ['D4', 1], ['E4', 1], ['F4', 1], ['G4', 2], ['G4', 2], ['A4', 1], ['A4', 1], ['A4', 1], ['A4', 1], ['G4', 4], ['A4', 1], ['A4', 1], ['A4', 1], ['A4', 1], ['G4', 4], ['F4', 1], ['F4', 1], ['F4', 1], ['F4', 1], ['E4', 2], ['E4', 2], ['D4', 1], ['D4', 1], ['D4', 1], ['D4', 1], ['C4', 4]];
  // Zoowärter-Dino mit Mütze und Futtereimer
  const DINO = `<svg viewBox="0 0 220 240"><path d="M70 196Q-8 206-14 140Q14 176 66 158Z" fill="#7ad66b" stroke="#3f9a2c" stroke-width="6" stroke-linejoin="round"/>
<path d="M84 96 42 92 62 134zM64 128 20 132 54 164zM58 160 18 176 62 196zM84 38 44 42 72 78z" fill="#ffd23f" stroke="#e8a200" stroke-width="4" stroke-linejoin="round"/>
<ellipse cx="110" cy="160" rx="62" ry="70" fill="#7ad66b" stroke="#3f9a2c" stroke-width="6"/><ellipse cx="118" cy="172" rx="38" ry="50" fill="#e2f8d6"/>
<ellipse cx="124" cy="74" rx="58" ry="48" fill="#7ad66b" stroke="#3f9a2c" stroke-width="6"/>
<path d="M70 52c4-30 46-42 80-26 14 6 22 16 22 26z" fill="#2bb3a3" stroke="#1d7a6f" stroke-width="5" stroke-linejoin="round"/><path d="M160 50h34c4 0 4 8 0 8h-34z" fill="#1d7a6f"/><circle cx="118" cy="34" r="8" fill="#ffd23f" stroke="#e8a200" stroke-width="3"/>
<circle cx="110" cy="72" r="13" fill="#fff"/><circle cx="150" cy="72" r="13" fill="#fff"/><circle cx="114" cy="74" r="7" fill="#4a3560"/><circle cx="154" cy="74" r="7" fill="#4a3560"/><circle cx="116" cy="71" r="2.5" fill="#fff"/><circle cx="156" cy="71" r="2.5" fill="#fff"/>
<path class="dz-mouth" d="M118 98Q134 112 152 98" stroke="#4a3560" stroke-width="5" fill="none" stroke-linecap="round"/><circle cx="96" cy="92" r="8" fill="#ff8fab" opacity=".8"/><circle cx="170" cy="90" r="8" fill="#ff8fab" opacity=".8"/>
<path d="M160 150q30-10 36 10" stroke="#3f9a2c" stroke-width="14" fill="none" stroke-linecap="round"/>
<path d="M176 158h40l-6 44h-28z" fill="#ff8fc3" stroke="#4a3560" stroke-width="5" stroke-linejoin="round"/><path d="M178 158q18-26 36 0" stroke="#4a3560" stroke-width="4" fill="none"/>
<ellipse cx="86" cy="228" rx="22" ry="10" fill="#7ad66b" stroke="#3f9a2c" stroke-width="5"/><ellipse cx="140" cy="228" rx="22" ry="10" fill="#7ad66b" stroke="#3f9a2c" stroke-width="5"/></svg>`;

  const scr = $('#s-dzoo');
  scr.insertAdjacentHTML('beforeend', `<div class="dz-scene" id="dz-scene"><div class="g-bg">${BACKDROP.wiese}</div>
    <div class="dz-dino">${DINO}</div>
    <div class="dz-pen"><div class="dz-bubble">?</div><div class="dz-animal"></div><div class="dz-fence"></div></div>
    <div class="dz-party"></div>
  </div>
  <footer class="bottombar dz-foods" id="dz-foods"></footer>
  <div class="v-end dz-end"><button class="g-go" id="dz-again">${ICON.check}<b>Nochmal füttern</b></button></div>`);
  const animalEl = $('.dz-animal', scr), bubble = $('.dz-bubble', scr), foods = $('#dz-foods'), prog = $('#dz-prog'), dinoEl = $('.dz-dino', scr), pen = $('.dz-pen', scr), party = $('.dz-party', scr), endBox = $('.dz-end', scr);

  let round = [], idx = 0, busy = false, token = 0, tries = 0;
  function start() {
    token++; round = shuffle(TIERE.slice()).slice(0, ROUND); idx = 0; busy = false;
    party.innerHTML = ''; party.classList.remove('show'); endBox.classList.remove('show'); pen.style.display = ''; foods.style.display = '';
    prog.innerHTML = round.map(t => `<span class="dz-p">${t.e}</span>`).join('');
    show(true);
  }
  function show(first) {
    const t = round[idx]; tries = 0;
    animalEl.textContent = t.e; animalEl.className = 'dz-animal in';
    bubble.textContent = '?'; bubble.classList.remove('food');
    $$('.dz-p', prog).forEach((p, i) => { p.classList.toggle('now', i === idx); p.classList.toggle('done', i < idx); });
    // drei falsche und das richtige Futter
    const others = shuffle(TIERE.filter(x => x.f !== t.f)).slice(0, 3);
    const opts = shuffle([t, ...others]);
    foods.innerHTML = opts.map(o => `<button class="dz-food" data-f="${o.f}" aria-label="${o.fn}">${o.f}</button>`).join('');
    $$('.dz-food', foods).forEach(b => b.addEventListener('click', () => feed(b)));
    say((first ? 'Hilf dem Dino beim Füttern! ' : '') + cap(t.n) + ' hat Hunger! Was frisst ' + t.n + '?');
  }
  function fly(fromEl, toEl, txt, ms = 650) {
    const a = fromEl.getBoundingClientRect(), b = toEl.getBoundingClientRect();
    const f = document.createElement('div'); f.className = 'dz-fly'; f.textContent = txt; document.body.appendChild(f);
    const x0 = a.left + a.width / 2, y0 = a.top + a.height / 2, x1 = b.left + b.width * .5, y1 = b.top + b.height * .45;
    f.style.left = x0 + 'px'; f.style.top = y0 + 'px';
    const anim = f.animate([{ transform: 'translate(-50%,-50%) scale(1)' }, { transform: `translate(calc(-50% + ${(x1 - x0) / 2}px), calc(-50% + ${(y1 - y0) / 2 - 140}px)) scale(1.3)` }, { transform: `translate(calc(-50% + ${x1 - x0}px), calc(-50% + ${y1 - y0}px)) scale(.6)` }], { duration: ms, easing: 'ease-in-out' });
    anim.onfinish = () => f.remove();
    return anim.finished.catch(() => {});
  }
  async function feed(btn) {
    if (busy) return;
    const t = round[idx], my = token;
    if (btn.dataset.f !== t.f) {
      tries++;
      btn.classList.remove('nope'); void btn.offsetWidth; btn.classList.add('nope');
      animalEl.classList.remove('in', 'shake'); void animalEl.offsetWidth; animalEl.classList.add('shake'); sfx.soft();
      const o = TIERE.find(x => x.f === btn.dataset.f);
      say('Hmm, ' + o.fn + '? Nein danke! ' + (tries >= 2 ? cap(t.n) + ' mag lieber ' + t.fn + '.' : 'Probier was anderes.'));
      if (tries >= 2) { bubble.textContent = t.f; bubble.classList.add('food'); $$('.dz-food', foods).forEach(b => b.classList.toggle('glow', b.dataset.f === t.f)); }
      return;
    }
    busy = true; sfx.pop();
    dinoEl.classList.remove('throw'); void dinoEl.offsetWidth; dinoEl.classList.add('throw');
    await fly(btn, animalEl, t.f);
    if (my !== token) return;
    animalEl.classList.remove('in', 'shake'); void animalEl.offsetWidth; animalEl.classList.add('eat');
    sfx.snap(); setTimeout(() => sfx.snap(), 220); setTimeout(() => sfx.snap(), 440);
    hearts();
    say('Mmmh! ' + t.N + ' liebt ' + t.fn + '! ' + lobText());
    setTimeout(() => {
      if (my !== token) return;
      idx++;
      if (idx >= round.length) return zooParty();
      animalEl.className = 'dz-animal out'; dinoEl.classList.add('walk');
      setTimeout(() => { if (my !== token) return; dinoEl.classList.remove('walk'); busy = false; show(); }, 700);
    }, 2600);
  }
  function hearts() {
    const r = animalEl.getBoundingClientRect();
    for (let i = 0; i < 6; i++) {
      const h = document.createElement('div'); h.className = 'dz-fly heart'; h.textContent = '💖'; document.body.appendChild(h);
      h.style.left = r.left + r.width * (.3 + Math.random() * .4) + 'px'; h.style.top = r.top + r.height * .3 + 'px';
      h.animate([{ transform: 'translate(-50%,-50%) scale(.4)', opacity: 1 }, { transform: `translate(calc(-50% + ${(Math.random() - .5) * 160}px), calc(-50% - ${120 + Math.random() * 80}px)) scale(1)`, opacity: 0 }], { duration: 1200 + i * 120, easing: 'ease-out' }).onfinish = () => h.remove();
    }
  }
  function zooParty() {
    $$('.dz-p', prog).forEach(p => { p.classList.remove('now'); p.classList.add('done'); });
    pen.style.display = 'none'; foods.style.display = 'none';
    party.innerHTML = round.map((t, i) => `<span style="animation-delay:${i * .12}s">${t.e}</span>`).join('');
    party.classList.add('show'); dinoEl.classList.add('dance');
    sfx.win(); Confetti.burst(innerWidth / 2, innerHeight * .35);
    say('Alle Tiere sind satt! Zoo-Party mit dem Dino! ' + lobText());
    const my = token;
    setTimeout(() => { if (my === token && currentScreen === 'dzoo') playMelody(ENTCHEN, { bpm: 150 }); }, 2600);
    setTimeout(() => { if (my === token) endBox.classList.add('show'); }, 3000);
  }
  $('#dz-again').addEventListener('click', () => { sfx.pop(); dinoEl.classList.remove('dance'); start(); });
  // Tier antippen: es sagt, wer es ist
  animalEl.addEventListener('click', () => { const t = round[idx]; if (!t || busy) return; animalEl.classList.remove('in', 'shake', 'eat'); void animalEl.offsetWidth; animalEl.classList.add('eat'); say(cap(t.n) + ' hat Hunger!'); });
  dinoEl.addEventListener('click', () => { dinoEl.classList.remove('throw'); void dinoEl.offsetWidth; dinoEl.classList.add('throw'); sfx.magic(); say(pick(['Hallo, ich bin der Zoo-Dino!', 'Füttern macht Spaß!', 'Rooaar! Hihi.'])); });

  registerScreen('dzoo', {
    enter() { if (!round.length || idx >= round.length) start(); else { busy = false; show(); } },
    leave() { token++; busy = false; if (typeof stopMelody === 'function') stopMelody(); }
  });
})();
