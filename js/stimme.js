'use strict';
/* ================= Aufgenommene Stimme =================
   Verhält sich wie speechSynthesis (speak, cancel, getVoices). Gibt es zu einem Satz eine Aufnahme, wird sie
   abgespielt, sonst spricht die iPad-Stimme. Welche Aufnahme wo liegt, steht in stimme/liste.json:
   { "dateien": ["lob-1.mp3", …], "saetze": { "Super!": [Datei, Anfang, Dauer], … } } */
const Stimme = (() => {
  const SY = 'speechSynthesis' in window ? window.speechSynthesis : null, LAGER = 'lotta-stimme-1', MERKEN = 6;
  let gespeichert = 0, liste = null, reihe = [], jetzt = null, lauf = 0;
  const puffer = new Map();   // zuletzt benutzte Dateien, fertig entpackt
  const an = () => !!liste && store.get('stimme', 'aufnahme') === 'aufnahme';
  const hat = t => an() && Object.prototype.hasOwnProperty.call(liste.saetze, t);
  const bereit = fetch('stimme/liste.json').then(r => r.ok ? r.json() : null).then(l => { if (l && l.saetze && l.dateien.length) { liste = l; setTimeout(vorrat, 4000); } }).catch(() => {});
  // Alle Aufnahmen nach und nach auf dem iPad speichern, damit sie auch ohne Internet da sind
  async function vorrat() {
    if (!('caches' in window)) return;
    try {
      const c = await caches.open(LAGER);
      let n = 0;
      for (const f of liste.dateien) { const u = 'stimme/' + f; if (!await c.match(u)) await c.add(u); gespeichert = Math.max(gespeichert, ++n); dispatchEvent(new Event('stimme-gespeichert')); }
    } catch (e) { setTimeout(vorrat, 60000); }
  }
  async function laden(i) {
    if (puffer.has(i)) { const p = puffer.get(i); puffer.delete(i); puffer.set(i, p); return p; }
    const p = (async () => {
      const u = 'stimme/' + liste.dateien[i], alt = 'caches' in window ? await caches.match(u).catch(() => null) : null, r = alt || await fetch(u);
      if (!r.ok) throw new Error(u);
      const d = await r.arrayBuffer();
      return new Promise((ja, nein) => audio().decodeAudioData(d, ja, nein));
    })();
    puffer.set(i, p); p.catch(() => puffer.delete(i));
    while (puffer.size > MERKEN) puffer.delete(puffer.keys().next().value);
    return p;
  }
  const ruf = (u, n) => { try { if (u['on' + n]) u['on' + n]({ type: n, utterance: u }); } catch (e) {} };
  function weiter() {
    if (jetzt || !reihe.length) return;
    const u = jetzt = reihe.shift(), my = lauf;
    const ende = n => { if (my !== lauf || jetzt !== u) return; jetzt = null; if (n) ruf(u, n); weiter(); };
    if (u.nurIpad || !hat(u.text)) { ipad(u, ende); return; }
    const [i, von, dauer] = liste.saetze[u.text];
    laden(i).then(b => {
      if (my !== lauf || jetzt !== u) return;
      const a = audio(), q = a.createBufferSource(), g = a.createGain(), t = a.currentTime + .01;
      q.buffer = b; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(1, t + .008);
      q.connect(g); g.connect(a.destination); q.onended = () => ende('end'); u.quelle = q; u.regler = g; q.start(t, von, dauer);
    }).catch(() => { if (my === lauf && jetzt === u) ipad(u, ende); });
  }
  // iOS meldet das Ende manchmal nicht: dann geht es nach einer großzügigen Wartezeit trotzdem weiter.
  function ipad(u, ende) {
    if (!SY) { ende('error'); return; }
    const e = u.onend, f = u.onerror; u.onend = u.onerror = null;
    const uhr = setTimeout(() => { u.onend = e; ende('end'); }, 3000 + u.text.length * 170);
    u.addEventListener('end', () => { clearTimeout(uhr); u.onend = e; ende('end'); }, { once: true });
    u.addEventListener('error', () => { clearTimeout(uhr); u.onerror = f; ende('error'); }, { once: true });
    SY.speak(u);
  }
  return {
    hat, bereit, da: () => !!liste, an,
    stand: () => ({ fertig: gespeichert, alle: liste ? liste.dateien.length : 0 }),
    getVoices: () => SY ? SY.getVoices() : [],
    // Alle Sätze einer Ansage kommen aus einer Hand: Fehlt eine Aufnahme, spricht das iPad die ganze Ansage.
    gemeinsam(us) { if (!us.every(u => hat(u.text))) us.forEach(u => { u.nurIpad = true; }); return us; },
    speak(u) { reihe.push(u); weiter(); },
    cancel() {
      lauf++; reihe = []; const u = jetzt; jetzt = null;
      if (u && u.quelle) try { const t = audio().currentTime; u.quelle.onended = null; u.regler.gain.cancelScheduledValues(t); u.regler.gain.setTargetAtTime(0, t, .012); u.quelle.stop(t + .06); } catch (e) {}
      if (SY) SY.cancel();
    }
  };
})();
