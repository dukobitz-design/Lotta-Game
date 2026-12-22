'use strict';
/* ================= Zahlen 1–10 ================= */
(() => {
  const play = $('#z-play'), starsEl = $('#z-stars');
  const NUMCOL = ['', '#ff4d6d', '#ff8c1a', '#f2b700', '#43b04a', '#14b3c7', '#3d7bfd', '#9b5de5', '#e0559a', '#a0663a', '#ff2e93'];
  let stars = store.get('stars', 0);
  let mode = store.get('zmode', 'formen');
  let token = 0;
  starsEl.textContent = stars;
  const level = () => (stars < 6 ? 5 : 10);

  const OBJS = [
    { s: 'Apfel', p: 'Äpfel', g: 'm', svg: '<image href="img/apple.webp" x="4" y="4" width="92" height="92"/>' },
    { s: 'Stern', p: 'Sterne', g: 'm', svg: '<image href="img/star.webp" x="4" y="4" width="92" height="92"/>' },
    { s: 'Fisch', p: 'Fische', g: 'm', svg: '<image href="img/fish-orange.webp" x="4" y="4" width="92" height="92"/>' },
    { s: 'Ball', p: 'Bälle', g: 'm', svg: '<image href="img/football.webp" x="4" y="4" width="92" height="92"/>' },
    { s: 'Blume', p: 'Blumen', g: 'f', svg: '<image href="img/blossom.webp" x="4" y="4" width="92" height="92"/>' },
    { s: 'Marienkäfer', p: 'Marienkäfer', g: 'm', svg: '<image href="img/ladybug.webp" x="4" y="4" width="92" height="92"/>' },
    { s: 'Herz', p: 'Herzen', g: 'n', svg: '<image href="img/heart.webp" x="4" y="4" width="92" height="92"/>' }
  ];
  const numTile = n => { const t = document.createElement('div'); t.className = 'ntile'; t.style.setProperty('--nc', NUMCOL[n]); t.dataset.n = n; t.innerHTML = `<span>${n}</span>`; return t; };
  const nennen = n => cap(ZAHLWORT[n]);

  // Statt ziehen geht auch: Zahl antippen, dann das Feld antippen
  let picked = null;
  const unpick = () => { if (picked) picked.el.classList.remove('picked'); picked = null; };
  play.addEventListener('pointerdown', e => {
    const slot = e.target.closest('.slot');
    if (slot && picked && picked.el.isConnected && !slot.classList.contains('done')) { const p = picked; unpick(); if (!p.drop(slot)) { p.el.classList.remove('wiggle'); void p.el.offsetWidth; p.el.classList.add('wiggle'); } }
    else if (slot && !slot.classList.contains('done')) { slot.classList.remove('hot'); void slot.offsetWidth; slot.classList.add('hot'); setTimeout(() => slot.classList.remove('hot'), 260); sfx.click(); if (slot.dataset.n && $('.f-holes', play)) say(nennen(+slot.dataset.n)); }
  });
  const slotFor = () => { const t = $('.tray .ntile', play); if (!t) return null; const s = $(`.slot[data-n="${t.dataset.n}"]:not(.done)`, play); return s ? { from: t, to: s } : t; };

  /* Ziehen von Zahl-Plättchen */
  function dragTile(el, { targets, drop, tap }) {
    let pid = null, sx = 0, sy = 0, moved = false, hot = null;
    el.addEventListener('pointerdown', e => {
      if (pid !== null || el.classList.contains('placed')) return;
      e.preventDefault(); pid = e.pointerId;
      try { el.setPointerCapture(pid); } catch (_) {}
      sx = e.clientX; sy = e.clientY; moved = false;
      el.style.transition = 'none'; el.classList.add('dragging'); sfx.tap();
    });
    const find = (x, y) => {
      let best = null, bd = 1e9;
      for (const t of targets()) {
        const r = t.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2;
        const d = Math.hypot(x - cx, y - cy);
        if (d < Math.max(r.width, r.height) * 0.8 && d < bd) { bd = d; best = t; }
      }
      return best;
    };
    el.addEventListener('pointermove', e => {
      if (e.pointerId !== pid) return;
      const dx = e.clientX - sx, dy = e.clientY - sy;
      if (Math.hypot(dx, dy) > 16) moved = true;
      el.style.transform = `translate(${dx}px,${dy}px) scale(1.12) rotate(${clamp(dx / 30, -8, 8)}deg)`;
      const t = find(e.clientX, e.clientY);
      if (t !== hot) { if (hot) hot.classList.remove('hot'); hot = t; if (hot) hot.classList.add('hot'); }
    });
    const end = e => {
      if (e.pointerId !== pid) return;
      pid = null; el.classList.remove('dragging');
      if (hot) hot.classList.remove('hot');
      const t = find(e.clientX, e.clientY); hot = null;
      if (!moved) { back(); const was = picked && picked.el === el; unpick(); if (!was) { picked = { el, drop }; el.classList.add('picked'); } if (tap) tap(); return; }
      unpick();
      if (t && drop(t)) return;
      back();
    };
    el.addEventListener('pointerup', end); el.addEventListener('pointercancel', end);
    function back() { el.style.transition = 'transform .4s cubic-bezier(.3,1.6,.5,1)'; el.style.transform = ''; }
  }
  function place(tile, slot) {
    tile.style.transition = 'none'; tile.style.transform = '';
    slot.appendChild(tile); tile.classList.add('placed', 'pop');
  }
  let countRun = 0;   // laufendes Mitzählen, wird bei der richtigen Antwort beendet
  function win(next, text) {
    countRun++;
    const my = token;
    stars++; store.set('stars', stars); starsEl.textContent = stars;
    const se = $('.z-stars'); se.classList.remove('bump'); void se.offsetWidth; se.classList.add('bump');
    Confetti.burst(innerWidth / 2, innerHeight * 0.4);
    sfx.win();
    later(() => say((text ? text + ' ' : '') + lobText()), 350);
    later(() => { if (my === token && currentScreen === 'zahlen') next(); }, 2800);
  }

  /* ---- Spiel 1: Zahlen in die passende Form ---- */
  const PADS = ['pad-circle', 'pad-heart', 'pad-star', 'pad-cloud', 'pad-flower'];
  function gameFormen() {
    const max = level(), k = max === 5 ? 3 : 4;
    const nums = pickDistinct(k, 1, max);
    play.innerHTML = '<div class="f-holes"></div><div class="tray"></div>';
    const holes = $('.f-holes', play), tray = $('.tray', play);
    const pads = shuffle(PADS);
    nums.forEach((n, i) => {
      const h = document.createElement('div'); h.className = 'hole ' + pads[i % pads.length];
      h.style.setProperty('--nc', NUMCOL[n]);
      h.innerHTML = `<div class="padbg"></div><div class="slot" data-n="${n}"><span class="ghost">${n}</span></div><div class="dots">${'<i></i>'.repeat(n)}</div>`;
      holes.appendChild(h);
    });
    shuffle(nums).forEach(n => {
      const t = numTile(n); tray.appendChild(t);
      dragTile(t, {
        targets: () => $$('.slot:not(.done)', holes),
        tap: () => say(nennen(n)),
        drop: slot => {
          if (+slot.dataset.n === n) {
            place(t, slot); slot.classList.add('done'); sfx.snap(); say(nennen(n));
            if (!$('.slot:not(.done)', holes)) win(gameFormen);
            return true;
          }
          sfx.soft(); say('Das ist die ' + nennen(n) + '. Wo passt sie hin?');
          return false;
        }
      });
    });
    later(() => say('Wo passen die Zahlen hin?'), 300);
  }

  /* ---- Spiel 2: Zählen ---- */
  function gameZaehlen() {
    const max = level();
    const n = rand(1, max), obj = pick(OBJS);
    const opts = new Set([n]);
    while (opts.size < 3) { const d = rand(-2, 2); const v = n + (d === 0 ? 3 : d); if (v >= 1 && v <= max) opts.add(v); else opts.add(rand(1, max)); }
    play.innerHTML = '<div class="c-wrap"><div class="c-tray"></div><div class="c-side"><div class="c-box"><div class="slot"><span class="ghost">?</span></div></div></div></div><div class="tray"></div>';
    const ctray = $('.c-tray', play), slot = $('.slot', play), tray = $('.tray', play);
    ctray.classList.toggle('many', n > 5);
    let count = 0; const items = [];
    for (let i = 0; i < n; i++) {
      const o = document.createElement('div'); o.className = 'cobj';
      o.style.animationDelay = (i * 0.07) + 's';
      o.innerHTML = `<svg viewBox="0 0 100 100">${obj.svg}</svg><b></b>`;
      o.addEventListener('pointerdown', e => {
        e.preventDefault();
        if (o.classList.contains('counted')) { say(nennen(+o.dataset.c)); return; }
        count++; o.dataset.c = count; o.classList.add('counted'); $('b', o).textContent = count;
        sfx.pop(); say(nennen(count));
      });
      ctray.appendChild(o); items.push(o);
    }
    function countTogether() {
      const my = token, run = ++countRun;
      items.forEach(o => { o.classList.remove('counted'); $('b', o).textContent = ''; });
      count = 0;
      items.forEach((o, i) => later(() => {
        if (my !== token || run !== countRun) return;
        count = i + 1; o.dataset.c = count; o.classList.add('counted'); $('b', o).textContent = count; sfx.pop(); say(nennen(count));
      }, 700 + i * 850));
    }
    [...opts].sort(() => Math.random() - .5).forEach(v => {
      const t = numTile(v); tray.appendChild(t);
      dragTile(t, {
        targets: () => slot.classList.contains('done') ? [] : [slot],
        tap: () => say(nennen(v)),
        drop: () => {
          if (v === n) {
            place(t, slot); slot.classList.add('done'); sfx.snap();
            const art = n === 1 ? (obj.g === 'f' ? 'Eine' : 'Ein') : nennen(n);
            win(gameZaehlen, `${art} ${n === 1 ? obj.s : obj.p}!`);
            return true;
          }
          sfx.soft(); say('Komm, wir zählen zusammen!'); countTogether();
          return false;
        }
      });
    });
    later(() => say(`Wie viele ${obj.p} sind das? Tipp sie an und zähle!`), 300);
  }

  /* ---- Spiel 3: Zahlen-Zug ---- */
  const WAGCOL = ['#ff8fc3', '#ffd23f', '#7fd6a4', '#7cc6ff', '#c9a0ff', '#ffb38a'];
  function gameZug() {
    const len = 5, hard = level() === 10;
    const s = hard ? rand(1, 6) : 1;
    const missing = pickDistinct(hard ? 3 : 2, s, s + len - 1);
    play.innerHTML = '<div class="train-track"><div class="train"></div></div><div class="tray"></div>';
    const train = $('.train', play), tray = $('.tray', play);
    train.innerHTML = `<div class="loco"><img src="img/locomotive.webp" alt="" draggable="false"><div class="smoke"><i></i><i></i><i></i></div></div>`;
    for (let n = s; n < s + len; n++) {
      const w = document.createElement('div'); w.className = 'wagon'; w.style.setProperty('--wc', WAGCOL[(n - 1) % WAGCOL.length]);
      if (missing.includes(n)) w.innerHTML = `<div class="slot" data-n="${n}"><span class="ghost">?</span></div>`;
      else { const t = numTile(n); t.classList.add('placed', 'fixed'); w.innerHTML = '<div class="slot done"></div>'; $('.slot', w).appendChild(t); }
      w.insertAdjacentHTML('beforeend', '<i class="wh l"></i><i class="wh r"></i>');
      train.appendChild(w);
    }
    $$('.ntile.fixed', train).forEach(t => t.addEventListener('pointerdown', () => say(nennen(+t.dataset.n))));
    shuffle(missing).forEach(n => {
      const t = numTile(n); tray.appendChild(t);
      dragTile(t, {
        targets: () => $$('.slot:not(.done)', train),
        tap: () => say(nennen(n)),
        drop: slot => {
          if (+slot.dataset.n === n) {
            place(t, slot); slot.classList.add('done'); sfx.snap(); say(nennen(n));
            if (!$('.slot:not(.done)', train)) {
              later(() => { train.classList.add('go'); sfx.toot(); }, 600);
              win(gameZug, 'Tschu tschu!');
            }
            return true;
          }
          sfx.soft(); say('Das ist die ' + nennen(n) + '. Zähl mal mit!');
          return false;
        }
      });
    });
    later(() => say('Welche Zahlen fehlen im Zug?'), 300);
  }

  const GAMES = { formen: gameFormen, zaehlen: gameZaehlen, zug: gameZug };
  function start(m) {
    mode = m; store.set('zmode', m); token++;
    $$('.z-modes .mode').forEach(b => b.classList.toggle('sel', b.dataset.mode === m));
    GAMES[m]();
  }
  $$('.z-modes .mode').forEach(b => b.addEventListener('click', () => { sfx.pop(); start(b.dataset.mode); }));
  registerScreen('zahlen', { enter() { start(mode); }, leave() { token++; unpick(); }, hint() { if (mode === 'zaehlen') return $('.cobj:not(.counted)', play) || $('.tray .ntile', play); return slotFor(); } });
})();
