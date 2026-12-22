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
  const DINO = PIC('keeper');

  const scr = $('#s-dzoo');
  scr.insertAdjacentHTML('beforeend', `<div class="dz-scene" id="dz-scene"><div class="g-bg">${BACKDROP.wiese}</div>
    <div class="dz-dino">${DINO}</div>
    <div class="dz-pen"><div class="dz-bubble">?</div><div class="dz-animal"></div><div class="dz-fence"></div></div>
    <div class="dz-party"></div>
  </div>
  <footer class="bottombar dz-foods" id="dz-foods"></footer>
  <div class="v-end dz-end"><button class="g-go" id="dz-again">${ICON.again}<b>Nochmal füttern</b></button></div>`);
  const animalEl = $('.dz-animal', scr), bubble = $('.dz-bubble', scr), foods = $('#dz-foods'), prog = $('#dz-prog'), dinoEl = $('.dz-dino', scr), pen = $('.dz-pen', scr), party = $('.dz-party', scr), endBox = $('.dz-end', scr);

  let round = [], idx = 0, busy = false, token = 0, tries = 0;
  function start() {
    token++; round = shuffle(TIERE.slice()).slice(0, ROUND); idx = 0; busy = false;
    party.innerHTML = ''; party.classList.remove('show'); endBox.classList.remove('show'); pen.style.display = ''; foods.style.display = '';
    prog.innerHTML = round.map(t => `<span class="dz-p">${picHTML(t.e)}</span>`).join('');
    show(true);
  }
  function show(first) {
    const t = round[idx]; tries = 0;
    animalEl.innerHTML = picHTML(t.e); animalEl.className = 'dz-animal in';
    bubble.textContent = '?'; bubble.classList.remove('food');
    $$('.dz-p', prog).forEach((p, i) => { p.classList.toggle('now', i === idx); p.classList.toggle('done', i < idx); });
    // drei falsche und das richtige Futter
    const others = shuffle(TIERE.filter(x => x.f !== t.f)).slice(0, 3);
    const opts = shuffle([t, ...others]);
    foods.innerHTML = opts.map(o => `<button class="dz-food" data-f="${o.f}" aria-label="${o.fn}">${picHTML(o.f)}</button>`).join('');
    $$('.dz-food', foods).forEach(b => b.addEventListener('click', () => feed(b)));
    say((first ? 'Hilf dem Dino beim Füttern! ' : '') + cap(t.n) + ' hat Hunger! Was frisst ' + t.n + '?');
  }
  function fly(fromEl, toEl, txt, ms = 650) {
    const a = fromEl.getBoundingClientRect(), b = toEl.getBoundingClientRect();
    const f = document.createElement('div'); f.className = 'dz-fly'; f.innerHTML = picHTML(txt); document.body.appendChild(f);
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
      if (tries >= 2) { bubble.innerHTML = picHTML(t.f); bubble.classList.add('food'); $$('.dz-food', foods).forEach(b => b.classList.toggle('glow', b.dataset.f === t.f)); }
      return;
    }
    busy = true; sfx.pop();
    dinoEl.classList.remove('throw'); void dinoEl.offsetWidth; dinoEl.classList.add('throw');
    await fly(btn, animalEl, t.f);
    if (my !== token) return;
    animalEl.classList.remove('in', 'shake'); void animalEl.offsetWidth; animalEl.classList.add('eat');
    sfx.snap(); later(() => sfx.snap(), 220); later(() => sfx.snap(), 440);
    hearts();
    say('Mmmh! ' + t.N + ' liebt ' + t.fn + '! ' + lobText());
    later(() => {
      if (my !== token) return;
      idx++;
      if (idx >= round.length) return zooParty();
      animalEl.className = 'dz-animal out'; dinoEl.classList.add('walk');
      later(() => { if (my !== token) return; dinoEl.classList.remove('walk'); busy = false; show(); }, 700);
    }, 2600);
  }
  function hearts() {
    const r = animalEl.getBoundingClientRect();
    for (let i = 0; i < 6; i++) {
      const h = document.createElement('div'); h.className = 'dz-fly heart'; h.innerHTML = picHTML('💖'); document.body.appendChild(h);
      h.style.left = r.left + r.width * (.3 + Math.random() * .4) + 'px'; h.style.top = r.top + r.height * .3 + 'px';
      h.animate([{ transform: 'translate(-50%,-50%) scale(.4)', opacity: 1 }, { transform: `translate(calc(-50% + ${(Math.random() - .5) * 160}px), calc(-50% - ${120 + Math.random() * 80}px)) scale(1)`, opacity: 0 }], { duration: 1200 + i * 120, easing: 'ease-out' }).onfinish = () => h.remove();
    }
  }
  function zooParty() {
    $$('.dz-p', prog).forEach(p => { p.classList.remove('now'); p.classList.add('done'); });
    pen.style.display = 'none'; foods.style.display = 'none';
    party.innerHTML = round.map((t, i) => `<span style="animation-delay:${i * .12}s">${picHTML(t.e)}</span>`).join('');
    party.classList.add('show'); dinoEl.classList.add('dance');
    sfx.win(); Confetti.burst(innerWidth / 2, innerHeight * .35);
    say('Alle Tiere sind satt! Zoo-Party mit dem Dino! ' + lobText());
    const my = token;
    later(() => { if (my === token && currentScreen === 'dzoo') playMelody(ENTCHEN, { bpm: 150 }); }, 2600);
    later(() => { if (my === token) endBox.classList.add('show'); }, 3000);
  }
  $('#dz-again').addEventListener('click', once(() => { sfx.pop(); dinoEl.classList.remove('dance'); start(); }));
  // Wiese antippen: kleines Echo
  $('.g-bg', scr).style.pointerEvents = 'auto'; $('.g-bg', scr).addEventListener('pointerdown', e => { sfx.tap(); Confetti.spark(e.clientX, e.clientY, 5); });
  // Tier antippen: es sagt, wer es ist
  animalEl.addEventListener('click', () => { const t = round[idx]; if (!t || busy) return; animalEl.classList.remove('in', 'shake', 'eat'); void animalEl.offsetWidth; animalEl.classList.add('eat'); say(cap(t.n) + ' hat Hunger!'); });
  dinoEl.addEventListener('click', () => { dinoEl.classList.remove('throw'); void dinoEl.offsetWidth; dinoEl.classList.add('throw'); sfx.magic(); say(pick(['Hallo, ich bin der Zoo-Dino!', 'Füttern macht Spaß!', 'Rooaar! Hihi.'])); });

  registerScreen('dzoo', {
    hint: () => (endBox.classList.contains('show') && $('.g-go', endBox)) || (busy ? null : $('.dz-food.glow', foods) || animalEl),
    enter() { if (!round.length || idx >= round.length) start(); else { busy = false; show(); } },
    leave() { token++; busy = false; if (typeof stopMelody === 'function') stopMelody(); }
  });
})();
