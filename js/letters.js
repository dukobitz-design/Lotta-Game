'use strict';
/* ================= Buchstaben: schreiben & abschreiben ================= */
(() => {
  const ABC = 'ABCDEFGHIJKLMNOPQRSTUVWXYZÄÖÜ'.split('');
  const LCOL = ['#ff4d6d', '#ff8c1a', '#e9b200', '#43b04a', '#14b3c7', '#3d7bfd', '#9b5de5', '#e0559a'];
  const colOf = ch => LCOL[(ch.toUpperCase().charCodeAt(0) * 7) % LCOL.length];
  // Lautnamen, damit die Stimme den Buchstaben deutlich sagt
  const NAME = { A: 'A', B: 'Be', C: 'Ze', D: 'De', E: 'E', F: 'Eff', G: 'Ge', H: 'Ha', I: 'I', J: 'Jott', K: 'Ka', L: 'Ell', M: 'Emm', N: 'Enn', O: 'O', P: 'Pe', Q: 'Ku', R: 'Err', S: 'Ess', T: 'Te', U: 'U', V: 'Vau', W: 'We', X: 'Ix', Y: 'Ypsilon', Z: 'Zett', 'Ä': 'Ä', 'Ö': 'Ö', 'Ü': 'Ü' };
  const face = (bg) => `<svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="42" fill="${bg}" stroke="#4a3560" stroke-width="4"/><circle cx="37" cy="44" r="5" fill="#4a3560"/><circle cx="63" cy="44" r="5" fill="#4a3560"/><path d="M34 60q16 14 32 0" stroke="#4a3560" stroke-width="5" fill="none" stroke-linecap="round"/><circle cx="28" cy="58" r="6" fill="#ff8fab" opacity=".7"/><circle cx="72" cy="58" r="6" fill="#ff8fab" opacity=".7"/></svg>`;
  const WORDS = [
    { w: 'LOTTA', art: face('#ffd1e3') }, { w: 'MAMA', art: face('#ffe08a') }, { w: 'PAPA', art: face('#bfe9ff') },
    { w: 'OMA', art: face('#d6f5ea') }, { w: 'OPA', art: face('#e3d1ff') },
    ...STICKERS.filter(s => s.w.length <= 7).map(s => ({ w: s.w, art: stickerSVG(s) }))
  ];
  let upper = store.get('abcUpper', true);
  let text = [];
  let target = null;
  const keysEl = $('#a-keys'), textEl = $('#a-text'), ghostEl = $('#a-ghost'), wordsEl = $('#a-words'), caseBtn = $('#a-case');
  const fmt = ch => upper ? ch.toUpperCase() : ch.toLowerCase();

  function buildKeys() {
    keysEl.innerHTML = '';
    ABC.forEach(ch => {
      const k = document.createElement('button'); k.className = 'key'; k.dataset.ch = ch;
      k.style.setProperty('--kc', colOf(ch)); k.textContent = fmt(ch);
      k.addEventListener('click', () => press(ch, k));
      keysEl.appendChild(k);
    });
    caseBtn.innerHTML = `<span class="case-a">${upper ? 'A' : 'a'}</span><span class="case-b">${upper ? 'a' : 'A'}</span>`;
    render();
  }
  function buildWords() {
    wordsEl.innerHTML = '';
    WORDS.forEach(o => {
      const b = document.createElement('button'); b.className = 'wcard'; b.innerHTML = o.art + `<b>${fmt(o.w)}</b>`;
      b.addEventListener('click', () => {
        target = o.w; text = []; sfx.magic(); say(cap(o.w.toLowerCase()) + '. Schreib es nach!');
        $$('.wcard', wordsEl).forEach(x => x.classList.toggle('sel', x === b));
        render();
      });
      wordsEl.appendChild(b);
    });
  }
  function nextChar() { return target && text.length < target.length ? target[text.length] : null; }
  function press(ch, keyEl) {
    const need = nextChar();
    if (target && need && ch !== need) {
      sfx.soft(); keyEl.classList.remove('wiggle'); void keyEl.offsetWidth; keyEl.classList.add('wiggle');
      say('Such das ' + NAME[need]);
      return;
    }
    if (text.length >= 14) { sfx.soft(); return; }
    text.push(ch); sfx.pop(); say(NAME[ch] || ch);
    keyEl.classList.remove('hop'); void keyEl.offsetWidth; keyEl.classList.add('hop');
    render(true);
    if (target && text.length === target.length) {
      later(() => { say(cap(target.toLowerCase()) + '! ' + lobText()); Confetti.burst(innerWidth / 2, innerHeight * .35); sfx.win(); }, 500);
    }
  }
  function render(popLast) {
    textEl.innerHTML = text.map((c, i) => `<span style="--lc:${colOf(c)}" class="${popLast && i === text.length - 1 ? 'pop' : ''}">${fmt(c)}</span>`).join('') + '<i class="caret"></i>';
    ghostEl.innerHTML = target ? target.split('').map((c, i) => `<span class="${i < text.length ? 'done' : i === text.length ? 'next' : ''}">${fmt(c)}</span>`).join('') : '';
    ghostEl.style.display = target ? 'flex' : 'none';
    const need = nextChar();
    $$('.key', keysEl).forEach(k => k.classList.toggle('glow', k.dataset.ch === need));
    $$('.wcard b', wordsEl).forEach((b, i) => { b.textContent = fmt(WORDS[i].w); });
  }
  caseBtn.addEventListener('click', () => { upper = !upper; store.set('abcUpper', upper); sfx.magic(); say(upper ? 'Große Buchstaben' : 'Kleine Buchstaben'); buildKeys(); });
  $('#a-back').addEventListener('click', () => { if (!text.length) { sfx.soft(); return; } text.pop(); sfx.poof(); render(); });
  $('#a-read').addEventListener('click', () => {
    if (!text.length) { say('Schreib zuerst etwas!'); return; }
    const w = text.join('');
    $$('span', textEl).forEach((s, i) => later(() => { s.classList.remove('pop'); void s.offsetWidth; s.classList.add('pop'); }, i * 120));
    const wort = cap(w.toLowerCase());
    // Frei getippte Wörter gibt es nicht als Aufnahme: Dann buchstabiert die Vorlesestimme, statt dass das iPad spricht.
    say(w.length === 1 ? NAME[w] : Stimme.an() && !Stimme.hat(wort) ? text.map(c => NAME[c] + '.').join(' ') : wort);
  });
  $('#a-new').addEventListener('click', () => {
    if (!text.length && !target) { sfx.soft(); return; }
    text = []; target = null; $$('.wcard', wordsEl).forEach(x => x.classList.remove('sel')); sfx.poof(); say('Neu!'); render();
  });
  buildWords(); buildKeys();
  textEl.addEventListener('pointerdown', () => { if (text.length) $('#a-read').click(); });
  registerScreen('abc', { hint: () => $('.key.glow', keysEl) || (text.length ? null : $('.wcard', wordsEl)), enter() { later(() => say('Tipp auf die Buchstaben und schreib!'), 400); } });
})();
