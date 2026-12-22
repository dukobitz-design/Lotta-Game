'use strict';
/* ================= Stimmen-Auswahl für Eltern: alle deutschen iPad-Stimmen anhören und wählen ================= */
(() => {
  const btn = document.createElement('button'); btn.className = 'voice-btn'; btn.setAttribute('aria-label', 'Stimme wählen');
  btn.innerHTML = '<span>🗣️</span>';
  $('#s-home').appendChild(btn);
  const box = document.createElement('div'); box.className = 'voicebox';
  box.innerHTML = `<div class="voicebox-in"><div class="vb-head"><b>Stimme wählen</b><button class="vb-close" aria-label="Schließen">✕</button></div>
    <p class="vb-info">Tippe auf eine Stimme zum Anhören. Die gewählte Stimme benutzt die App ab jetzt.</p>
    <div class="vb-list scroll-ok"></div>
    <div class="vb-rate scroll-ok"><span>Tempo</span><input type="range" min="0.7" max="1.1" step="0.05" class="vb-r"><span>Höhe</span><input type="range" min="0.8" max="1.4" step="0.05" class="vb-p"></div></div>`;
  document.body.appendChild(box);
  const list = $('.vb-list', box), r = $('.vb-r', box), p = $('.vb-p', box);
  function render() {
    const all = speechSynthesis.getVoices();
    const vs = all.filter(v => /^de/i.test(v.lang)).sort((a, b) => voiceScore(b) - voiceScore(a));
    const cur = deVoice ? deVoice.voiceURI : '';
    list.innerHTML = vs.length ? vs.map(v => `<button class="vb-row${v.voiceURI === cur ? ' sel' : ''}" data-u="${encodeURIComponent(v.voiceURI)}"><span class="vb-n">${v.name}${v === vs[0] ? ' <em>empfohlen</em>' : ''}</span><span class="vb-l">${v.lang}${/premium/i.test(v.name + v.voiceURI) ? ' · Premium' : /enhanced|erweitert/i.test(v.name + v.voiceURI) ? ' · Erweitert' : ''}</span><span class="vb-play">▶</span></button>`).join('')
      : `<p class="vb-info">Keine deutschen Stimmen gefunden (${all.length} Stimmen insgesamt).</p>`;
    $$('.vb-row', list).forEach(b => b.addEventListener('click', () => {
      const u = decodeURIComponent(b.dataset.u), v = speechSynthesis.getVoices().find(x => x.voiceURI === u);
      if (!v) return; deVoice = v; store.set('voiceURI', u);
      $$('.vb-row', list).forEach(x => x.classList.toggle('sel', x === b));
      say('Hallo Lotta! Wollen wir zusammen spielen?');
    }));
  }
  r.value = store.get('voiceRate', 0.95); p.value = store.get('voicePitch', 1.05);
  r.addEventListener('change', () => { store.set('voiceRate', +r.value); say('So schnell spreche ich jetzt.'); });
  p.addEventListener('change', () => { store.set('voicePitch', +p.value); say('So klingt meine Stimme jetzt.'); });
  btn.addEventListener('click', () => { render(); box.classList.add('show'); });
  $('.vb-close', box).addEventListener('click', () => box.classList.remove('show'));
  box.addEventListener('click', e => { if (e.target === box) box.classList.remove('show'); });
  try { speechSynthesis.addEventListener('voiceschanged', () => { if (box.classList.contains('show')) render(); }); } catch (e) {}
})();
