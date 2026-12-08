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
    { s: 'Apfel', p: 'Äpfel', g: 'm', svg: '<path d="M50 30C35 18 12 24 12 52c0 26 20 42 38 36 18 6 38-10 38-36 0-28-23-34-38-22z" fill="#ff4d5e" stroke="#c81e3a" stroke-width="4"/><path d="M50 30c0-10 3-17 9-22" stroke="#7a4a1e" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M56 18c8-9 20-8 24-4-7 8-17 9-24 4z" fill="#5cc251"/><ellipse cx="30" cy="46" rx="6" ry="10" fill="#fff" opacity=".55"/>' },
    { s: 'Stern', p: 'Sterne', g: 'm', svg: '<path d="M50 6l12 27 29 3-22 20 7 29-26-15-26 15 7-29L9 36l29-3z" fill="#ffd23f" stroke="#e8a200" stroke-width="4" stroke-linejoin="round"/><circle cx="42" cy="46" r="4" fill="#5a3a00"/><circle cx="58" cy="46" r="4" fill="#5a3a00"/><path d="M42 58q8 7 16 0" stroke="#5a3a00" stroke-width="3" fill="none" stroke-linecap="round"/>' },
    { s: 'Fisch', p: 'Fische', g: 'm', svg: '<path d="M8 50c14-24 50-30 66 0-16 30-52 24-66 0z" fill="#ff9f43" stroke="#d96b00" stroke-width="4"/><path d="M72 50l20-16v32z" fill="#ffbe76" stroke="#d96b00" stroke-width="4" stroke-linejoin="round"/><circle cx="28" cy="46" r="6" fill="#fff"/><circle cx="29" cy="46" r="3" fill="#333"/><path d="M42 36q8 14 0 28" stroke="#d96b00" stroke-width="3" fill="none"/>' },
    { s: 'Ball', p: 'Bälle', g: 'm', svg: '<circle cx="50" cy="50" r="40" fill="#4cc9f0" stroke="#1a8fb5" stroke-width="4"/><path d="M12 42q38 16 76 0M14 64q36-14 72 0" stroke="#fff" stroke-width="8" fill="none"/><circle cx="36" cy="30" r="7" fill="#fff" opacity=".6"/>' },
    { s: 'Blume', p: 'Blumen', g: 'f', svg: '<g fill="#ff8fc3" stroke="#e0559a" stroke-width="3"><circle cx="50" cy="24" r="17"/><circle cx="75" cy="42" r="17"/><circle cx="66" cy="72" r="17"/><circle cx="34" cy="72" r="17"/><circle cx="25" cy="42" r="17"/></g><circle cx="50" cy="50" r="14" fill="#ffd23f" stroke="#e8a200" stroke-width="3"/>' },
    { s: 'Marienkäfer', p: 'Marienkäfer', g: 'm', svg: '<circle cx="50" cy="24" r="13" fill="#333"/><ellipse cx="50" cy="56" rx="36" ry="34" fill="#ff3b3b" stroke="#a80000" stroke-width="4"/><path d="M50 22v68" stroke="#333" stroke-width="4"/><g fill="#333"><circle cx="34" cy="46" r="7"/><circle cx="66" cy="46" r="7"/><circle cx="30" cy="70" r="6"/><circle cx="70" cy="70" r="6"/></g><circle cx="45" cy="20" r="3" fill="#fff"/><circle cx="55" cy="20" r="3" fill="#fff"/>' },
    { s: 'Herz', p: 'Herzen', g: 'n', svg: '<path d="M50 88C12 62 4 38 20 22c14-12 26-4 30 8 4-12 16-20 30-8 16 16 8 40-30 66z" fill="#ff5d8f" stroke="#d6336c" stroke-width="4" stroke-linejoin="round"/><ellipse cx="32" cy="36" rx="7" ry="4" fill="#fff" opacity=".6" transform="rotate(-35 32 36)"/>' }
  ];
  const numTile = n => { const t = document.createElement('div'); t.className = 'ntile'; t.style.setProperty('--nc', NUMCOL[n]); t.dataset.n = n; t.innerHTML = `<span>${n}</span>`; return t; };
  const nennen = n => cap(ZAHLWORT[n]);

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
      if (!moved) { back(); if (tap) tap(); return; }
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
  function win(next, text) {
    const my = token;
    stars++; store.set('stars', stars); starsEl.textContent = stars;
    const se = $('.z-stars'); se.classList.remove('bump'); void se.offsetWidth; se.classList.add('bump');
    Confetti.burst(innerWidth / 2, innerHeight * 0.4);
    sfx.win();
    setTimeout(() => say((text ? text + ' ' : '') + lobText()), 350);
    setTimeout(() => { if (my === token && currentScreen === 'zahlen') next(); }, 2800);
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
    setTimeout(() => say('Wo passen die Zahlen hin?'), 300);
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
      const my = token;
      items.forEach(o => { o.classList.remove('counted'); $('b', o).textContent = ''; });
      count = 0;
      items.forEach((o, i) => setTimeout(() => {
        if (my !== token) return;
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
    setTimeout(() => say(`Wie viele ${obj.p} sind das? Tipp sie an und zähle!`), 300);
  }

  /* ---- Spiel 3: Zahlen-Zug ---- */
  const WAGCOL = ['#ff8fc3', '#ffd23f', '#7fd6a4', '#7cc6ff', '#c9a0ff', '#ffb38a'];
  function gameZug() {
    const len = 5, hard = level() === 10;
    const s = hard ? rand(1, 6) : 1;
    const missing = pickDistinct(hard ? 3 : 2, s, s + len - 1);
    play.innerHTML = '<div class="train-track"><div class="train"></div></div><div class="tray"></div>';
    const train = $('.train', play), tray = $('.tray', play);
    train.innerHTML = `<div class="loco"><svg viewBox="0 0 160 130"><rect x="10" y="40" width="100" height="62" rx="12" fill="#9b5de5" stroke="#6a32b8" stroke-width="5"/><rect x="62" y="10" width="56" height="60" rx="10" fill="#c9a0ff" stroke="#6a32b8" stroke-width="5"/><rect x="74" y="22" width="32" height="26" rx="6" fill="#e8f7ff" stroke="#6a32b8" stroke-width="4"/><rect x="18" y="18" width="22" height="26" rx="4" fill="#ff8fc3" stroke="#6a32b8" stroke-width="4"/><path d="M110 66h30v36h-30z" fill="#ff8fc3" stroke="#6a32b8" stroke-width="5" stroke-linejoin="round"/><circle cx="35" cy="106" r="18" fill="#444" stroke="#222" stroke-width="4"/><circle cx="35" cy="106" r="6" fill="#ffd23f"/><circle cx="92" cy="106" r="18" fill="#444" stroke="#222" stroke-width="4"/><circle cx="92" cy="106" r="6" fill="#ffd23f"/><circle cx="130" cy="110" r="12" fill="#444" stroke="#222" stroke-width="4"/></svg><div class="smoke"><i></i><i></i><i></i></div></div>`;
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
              setTimeout(() => { train.classList.add('go'); sfx.toot(); }, 600);
              win(gameZug, 'Tschu tschu!');
            }
            return true;
          }
          sfx.soft(); say('Das ist die ' + nennen(n) + '. Zähl mal mit!');
          return false;
        }
      });
    });
    setTimeout(() => say('Welche Zahlen fehlen im Zug?'), 300);
  }

  const GAMES = { formen: gameFormen, zaehlen: gameZaehlen, zug: gameZug };
  function start(m) {
    mode = m; store.set('zmode', m); token++;
    $$('.z-modes .mode').forEach(b => b.classList.toggle('sel', b.dataset.mode === m));
    GAMES[m]();
  }
  $$('.z-modes .mode').forEach(b => b.addEventListener('click', () => { sfx.pop(); start(b.dataset.mode); }));
  registerScreen('zahlen', { enter() { start(mode); }, leave() { token++; } });
})();
