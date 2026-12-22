'use strict';
/* ================= Stimmen-Auswahl für Eltern: alle deutschen iPad-Stimmen anhören und wählen ================= */
(() => {
  const btn = document.createElement('button'); btn.className = 'voice-btn'; btn.setAttribute('aria-label', 'Stimme wählen');
  btn.innerHTML = '<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"><circle cx="17" cy="16" r="8" fill="currentColor"/><path d="M4 41c0-9 5-14 13-14s13 5 13 14z" fill="currentColor"/><path d="M33 11q5 5 0 11M39 6q9 10 0 21"/></svg>';
  $('#s-home').appendChild(btn);
  const box = document.createElement('div'); box.className = 'voicebox';
  box.innerHTML = `<div class="voicebox-in"><div class="vb-head"><b>Stimme wählen</b><button class="vb-close" aria-label="Schließen">${ICON.no}</button></div>
    <p class="vb-info">Tippe auf eine Stimme zum Anhören. Die gewählte Stimme benutzt die App ab jetzt.</p>
    <div class="vb-list scroll-ok"></div>
    <div class="vb-rate scroll-ok"><span>Tempo</span><input type="range" min="0.7" max="1.1" step="0.05" class="vb-r"><span>Höhe</span><input type="range" min="0.8" max="1.4" step="0.05" class="vb-p"></div></div>`;
  document.body.appendChild(box);
  const list = $('.vb-list', box), r = $('.vb-r', box), p = $('.vb-p', box);
  // Zeigt den Großen, ob schon alle Aufnahmen auf dem iPad liegen
  function stand() {
    const s = Stimme.stand(), l = $('[data-auf] .vb-l', list); if (l) l.textContent = s.fertig >= s.alle ? 'auch ohne Internet bereit ✓' : `wird gespeichert: ${s.fertig} von ${s.alle}, bitte offen lassen`;
    // Tempo und Höhe gibt es nur für die iPad-Stimmen
    $('.vb-rate', box).style.display = Stimme.an() ? 'none' : '';
  }
  addEventListener('stimme-gespeichert', stand);
  function render() {
    const all = speechSynthesis.getVoices();
    const vs = all.filter(v => /^de/i.test(v.lang)).sort((a, b) => voiceScore(b) - voiceScore(a));
    const cur = deVoice ? deVoice.voiceURI : '';
    const auf = Stimme.da() ? `<button class="vb-row${Stimme.an() ? ' sel' : ''}" data-auf="1"><span class="vb-n">Vorlesestimme <em>empfohlen</em></span><span class="vb-l"></span><span class="vb-play"><svg viewBox="0 0 24 24" width="22" height="22"><path d="M6 4l14 8-14 8z" fill="currentColor"/></svg></span></button>` : '';
    list.innerHTML = auf + (vs.length ? vs.map(v => `<button class="vb-row${v.voiceURI === cur && !Stimme.an() ? ' sel' : ''}" data-u="${encodeURIComponent(v.voiceURI)}"><span class="vb-n">${v.name}${v === vs[0] && !auf ? ' <em>empfohlen</em>' : ''}</span><span class="vb-l">${v.lang}${/premium/i.test(v.name + v.voiceURI) ? ' · Premium' : /enhanced|erweitert/i.test(v.name + v.voiceURI) ? ' · Erweitert' : ''}</span><span class="vb-play"><svg viewBox="0 0 24 24" width="22" height="22"><path d="M6 4l14 8-14 8z" fill="currentColor"/></svg></span></button>`).join('')
      : `<p class="vb-info">Keine deutschen Stimmen gefunden (${all.length} Stimmen insgesamt).</p>`);
    $$('.vb-row', list).forEach(b => b.addEventListener('click', () => {
      if (b.dataset.auf) { store.set('stimme', 'aufnahme'); stand(); $$('.vb-row', list).forEach(x => x.classList.toggle('sel', x === b)); say('Hallo Lotta! Wollen wir zusammen spielen?'); return; }
      const u = decodeURIComponent(b.dataset.u), v = speechSynthesis.getVoices().find(x => x.voiceURI === u);
      if (!v) return; deVoice = v; store.set('voiceURI', u); store.set('stimme', 'ipad'); stand();
      $$('.vb-row', list).forEach(x => x.classList.toggle('sel', x === b));
      say('Hallo Lotta! Wollen wir zusammen spielen?');
    }));
    stand();
  }
  r.value = store.get('voiceRate', 0.95); p.value = store.get('voicePitch', 1.05);
  r.addEventListener('change', () => { store.set('voiceRate', +r.value); say('So schnell spreche ich jetzt.'); });
  p.addEventListener('change', () => { store.set('voicePitch', +p.value); say('So klingt meine Stimme jetzt.'); });
  // Nur für Große: zwei Sekunden gedrückt halten
  makeHold(btn, () => { render(); box.classList.add('show'); }, 2000);
  btn.addEventListener('click', () => { if (!box.classList.contains('show')) say('Das ist für Mama und Papa.'); });
  $('.vb-close', box).addEventListener('click', () => box.classList.remove('show'));
  box.addEventListener('click', e => { if (e.target === box) box.classList.remove('show'); });
  try { speechSynthesis.addEventListener('voiceschanged', () => { if (box.classList.contains('show')) render(); }); } catch (e) {}
})();
