/* ---------- Vorlese-Ecke: Kuniberts Bücher ---------- */
const Buch = (() => {
  let DATA = null, on = false, direct = false, book = null, pg = 0, my = 0, sheet = null, reading = false, tms = new Set(), lock = null, uts = [], turning = 0;
  const root = $('#buch'), CR = {};
  const later = (ms, f) => { const id = setTimeout(() => { tms.delete(id); f(); }, ms); tms.add(id); return id; };
  const data = () => { if (!DATA) { DATA = JSON.parse($('#stories').textContent); const D = DATA.d, ex = i => typeof D[i] === 'string' ? D[i] : (CR[i] || (CR[i] = D[i].map(ex).join(''))); DATA.b.forEach(b => b.pages.forEach(p => { p.svg = () => p.q.map(ex).join(''); })); } return DATA; };
  let uid = 0;
  /* Farbverläufe bekommen auf jeder Seite eigene Namen, damit sich zwei Seiten nie stören. */
  const art = (p, how = 'slice', vb) => { const u = 'b' + (++uid) + '_', [, , w, h] = p.v.split(' '); return `<svg class="art" viewBox="${vb || (h === '730' ? '0 0 1080 880' : `0 0 ${w} ${h}`)}" preserveAspectRatio="xMidYMax ${how}" role="img" aria-label="${p.a.replace(/"/g, '')}">${p.svg().replace(/id="([^"]+)"/g, `id="${u}$1"`).replace(/url\(#/g, 'url(#' + u).replace(/href="#/g, 'href="#' + u)}</svg>`; };
  /* Nur für die Stimme: Wörter so geschrieben, dass eine deutsche Stimme sie richtig liest. */
  const LAUT = [[/Qué padre/g, 'Ke padre'], [/Qué bonito/g, 'Ke bonito'], [/Hola/g, 'Ola'], [/Señor/g, 'Senjor'], [/Gracias/g, 'Grasias'], [/Sofía/g, 'Sofia'], [/Buenas noches/g, 'Buenas notsches'], [/Buenos días/g, 'Buenos Dias'], [/tortuguitas/g, 'Tortugitas'], [/Buen viaje/g, 'Buen Wiache'], [/Baja California/g, 'Bacha Kalifornia'], [/La Ventana/g, 'La Wentahna'], [/Kitesurfen/g, 'Keitsörfen'], [/Kitesurfer/g, 'Keitsörfer'], [/Kitesurf/g, 'Keitsörf'], [/Lieblingskiter/g, 'Lieblingskeiter'], [/Kitelehrerin/g, 'Keitlehrerin'], [/Kite/g, 'Keit'], [/Kiten/g, 'Keiten'], [/Surfer/g, 'Sörfer'], [/Mister Doug/g, 'Mister Dagg'], [/Maple/g, 'Mäipel'], [/Good morning/g, 'Gudd Moorning'], [/Oh no/g, 'Oh nou'], [/buddy/g, 'Baddi'], [/Come on, kids/g, 'Kamm on, Kidds'], [/No wind today/g, 'Nou Wind tudäi'], [/Merry Christmas/g, 'Merri Krissmes'], [/Feliz Navidad/g, 'Felis Nawidad'], [/Navidad/g, 'Nawidad'], [/Nochebuenas/g, 'Notsche-buenas'], [/Es la posada/g, 'Es la Possada'], [/Posada/g, 'Possada'], [/Pasen, pasen/g, 'Passen, passen'], [/Piñata/g, 'Pinjata'], [/Dale/g, 'Dahle'], [/dale/g, 'dahle'], [/Ponche/g, 'Pontsche'], [/Papel picado/g, 'Papell pikado'], [/Sorpresa/g, 'Sorpressa'], [/Feliz cumpleaños/g, 'Felis Kumpleanjos'], [/Eso, Noah/g, 'Esso, Noah'], [/Pancho/g, 'Pantscho'], [/HUUUUU|huuu/g, 'Huuh'], [/Fffffft/g, 'Fuuh'], [/Mmmh/g, 'Mjam'], [/Hmm, hmm|Hmm/g, 'So so'], [/Pssst/g, 'Psst'], [/KUNIBERT, UNSER EHRENGAST/g, 'Kunibert, unser Ehrengast'], [/Fin\./g, 'Fien.'], [/Muy bien/g, 'Mui bjen'], [/Adiós, ballenas/g, 'Adjos, bajenas'], [/ballenas/g, 'bajenas'], [/Ratoncito Pérez/g, 'Ratonsito Peres'], [/Ratoncito/g, 'Ratonsito'], [/las rayas voladoras/g, 'las rajas woladoras'], [/Tacos for all/g, 'Takos for oll'], [/A humpback whale/g, 'Ä hampbäck uäil'], [/Come back/g, 'Kamm bäck'], [/Good afternoon/g, 'Gudd afternuun'], [/How are you/g, 'Hau ar ju'], [/Very good, thank you/g, 'Werri gudd, ßänk ju'], [/And you/g, 'Änd ju'], [/Good night/g, 'Gudd neit'], [/Promise\./g, 'Promiss.'], [/Friends\./g, 'Frends.'], [/Sun“/g, 'Sann“'], [/Sea\./g, 'Sieh.'], [/Owl|owl/g, 'Aul'], [/Bienvenido/g, 'Bjenwenido'], [/Vamos/g, 'Wamos'], [/viento/g, 'wjento'], [/Chuy/g, 'Tschui'], [/Chubasco/g, 'Tschubasko'], [/Chiquito/g, 'Tschikito'], [/Lucía/g, 'Lusia'], [/Doña/g, 'Donja'], [/gracias/g, 'grasias'], [/Wingfoiler/g, 'Wingfeuler'], [/Wingfoil/g, 'Wingfeul'], [/Valentina/g, 'Walentina'], [/Paletero/g, 'Palletero'], [/[„“¡¿]/g, '']];
  const laut = t => { for (const [a, b] of LAUT) t = t.replace(a, b); return t; };
  /* Kleine Geräusche, passend zum Satz */
  const TONE = [[/Platsch|ins Wasser|Welle\. Wusch|Wusch/, () => { hiss(700, 2400, .2, .13, .7); hiss(2000, 500, .5, .1, .7, .12); }], [/Huhu/, () => snd.owl()], [/Klopf, klopf|klopfte es/, () => [0, .22, .44].forEach(a => note(180, { at: a, d: .09, to: 120, v: .22 }))], [/^Klick/, () => note(900, { d: .04, v: .12 })], [/Brumm, brumm/, () => note(70, { d: 1.6, v: .12, type: 'triangle', a: .3 })], [/Böe|Wind (bläst|blies|heulte|so stark)|HUU|Fffff|wirbelte/, () => hiss(260, 900, 1.8, .15, .8)], [/Pieks|Plopp|Bumm|geplumpst|landete auf dem Po/, () => note(420, { d: .14, to: 180, v: .16 })], [/lachte|kicherte|lachen|Hihi/, () => snd.giggle()], [/plitsch|Es regnete/, () => [0, 1, 2, 3, 4].forEach(i => note(1100 + (i * 377) % 500, { at: i * .16, d: .08, to: 1700, v: .07 }))], [/Kolibri/, () => snd.hum()], [/gähnte|gähnt/, () => snd.yawn()], [/Sterne|Mondlicht|Laternen an|Blüte leuchtete|Glitzer/, () => [1047, 1319, 1568].forEach((f, i) => note(f, { at: i * .14, d: 1, v: .045 }))], [/Hurra|jubelten|Sorpresa|klatschten(?! zurück)|Juhu/, () => snd.cheer()]];
  const saetze = t => t.replace(/([.!?…]“?)\s+(?=[„A-ZÄÖÜ¡¿])/g, '$1\u0001').split('\u0001');
  const SI = {
    next: '<svg viewBox="0 0 48 48"><path d="M8 17h16V7l19 17-19 17V31H8z" fill="#ffc84a" stroke="#1d3a2a" stroke-width="3.500" stroke-linejoin="round"/></svg>',
    play: '<svg viewBox="0 0 48 48"><path d="M14 7l27 17-27 17z" fill="#5cbb63" stroke="#1d3a2a" stroke-width="3.500" stroke-linejoin="round"/></svg>',
    pause: '<svg viewBox="0 0 48 48" fill="#5cbb63" stroke="#1d3a2a" stroke-width="3.500" stroke-linejoin="round"><rect x="9" y="8" width="11" height="32" rx="4"/><rect x="28" y="8" width="11" height="32" rx="4"/></svg>',
    shelf: '<svg viewBox="0 0 48 48" stroke="#1d3a2a" stroke-width="3" stroke-linejoin="round"><rect x="6" y="9" width="9" height="28" rx="2" fill="#e5484d"/><rect x="15" y="13" width="9" height="24" rx="2" fill="#3f86d9"/><path d="M25 15l8-3 9 23-8 3z" fill="#5cbb63"/><path d="M2 38h44v5H2z" fill="#c98a4f"/></svg>'
  };
  root.innerHTML = `<div class="reg"><div class="regt"><span></span><i class="pkt"></i></div><div class="bks"></div><button class="rb" id="rPrev" aria-label="Vorige Bücher">${SI.next}</button><button class="rb" id="rNext" aria-label="Mehr Bücher">${SI.next}</button></div><div class="les"><div class="blatt"></div><div class="lst"><button class="rb" id="lPrev" aria-label="Zurückblättern">${SI.next}</button><button class="rb" id="lPlay" aria-label="Vorlesen oder Pause"></button><button class="rb" id="lNext" aria-label="Weiterblättern">${SI.next}</button></div><div class="weg"><i></i><svg viewBox="-34 -66 68 72">${OWL.replace(/ id="[^"]*"/g, '')}</svg></div></div><button class="rb" id="lHome"></button>`;
  const blatt = root.querySelector('.blatt'), weg = root.querySelector('.weg'), bks = root.querySelector('.bks');
  root.querySelector('.regt span').textContent = 'Kuniberts Bücher';

  function quiet() { my++; reading = false; uts = []; tms.forEach(clearTimeout); tms.clear(); if (SY) SY.cancel(); playUI(); root.querySelectorAll('.puls').forEach(e => e.classList.remove('puls')); }
  const playUI = () => { $('#lPlay').innerHTML = reading ? SI.pause : SI.play; };
  /* Spricht eine Liste von Sätzen nacheinander. each(i) markiert den Satz, then() kommt danach. */
  function speak(list, each, then) {
    quiet(); const me = my; reading = true; playUI(); lastTouch = performance.now(); let i = 0;
    const next = () => {
      if (me !== my) return; if (i >= list.length) { reading = false; playUI(); then && then(); return; }
      const n = i++, t = list[n]; let done = false; const fin = gap => { if (done || me !== my) return; done = true; later(gap, next); };
      each && each(n); const est = 700 + t.length * 76 / opt.rate;
      if (opt.ton) { const k = TONE.find(x => x[0].test(t)); if (k) k[1](); }
      if (!opt.ton || !SY) { later(est, () => fin(150)); return; }
      try {
        const u = new VW.SpeechSynthesisUtterance(laut(t)), v = HOST && HOST.voice && HOST.voice() || best('de'); u.lang = v ? v.lang : 'de-DE'; if (v) u.voice = v; u.rate = opt.rate * .96; u.pitch = 1.04;
        u.onend = () => fin(/[.!?…]“?$/.test(t) ? 170 : 60); u.onerror = () => { if (me === my) later(est * .7, () => fin(0)); }; uts = [u]; SY.speak(u); later(est * 2.2 + 2500, () => fin(0));
      } catch (e) { later(est, () => fin(0)); }
    };
    later(60, next);
  }

  /* ---------- Regal ---------- */
  const FARBE = ['#e5484d', '#3f86d9', '#2fa58f', '#ffc84a', '#ff8fb0', '#8a5fc7', '#ff9f43', '#34498a', '#5cbb63', '#e07a4f'];
  const COV = [[4, '90 90 540 620'], [20, '330 330 440 510'], [5, '420 540 260 330'], [5, '230 270 520 600'], [0, '320 220 440 540'], [0, '280 110 600 760'], [0, '170 130 760 750'], [0, '300 90 580 780'], [8, '260 470 420 400'], [0, '290 230 560 620'],
    /* s8 bis s17 */ [0, '250 360 380 460'], [0, '350 130 440 680'], [0, '295 180 500 625'], [0, '435 120 470 725'], [0, '265 30 545 840'], [0, '290 115 500 625'], [0, '285 0 570 880'], [0, '290 130 480 740'], [0, '440 290 380 585'], [0, '340 210 430 660'],
    /* s18 bis s27 */ [0, '265 0 570 880'], [0, '330 180 430 660'], [0, '340 440 330 412'], [0, '430 410 350 437'], [0, '315 0 600 880'], [0, '310 350 330 508'], [0, '290 170 500 625'], [0, '370 330 340 525'], [0, '325 320 435 544'], [0, '310 0 600 880']];
  /* Zehn Bücher passen auf ein Regal. Mit den Pfeilen oder durch Wischen geht es zum nächsten. */
  const FACH = 10; let fach = -1, wisch = null, gewischt = false;
  const faecher = () => Math.ceil(data().b.length / FACH);
  function fuellen(n, dir) {
    const d = data(); fach = n; mem.set('regal', n); bks.innerHTML = '';
    d.b.slice(n * FACH, n * FACH + FACH).forEach((b, k) => {
      const i = n * FACH + k, c = COV[i] || [0, '0 110 1080 730'], e = document.createElement('button'); e.className = 'bk'; e.dataset.b = i; e.style.setProperty('--f', FARBE[i % FARBE.length]); e.setAttribute('aria-label', b.t);
      e.innerHTML = `<span class="ein"><span class="bild">${art(b.pages[c[0]], 'slice', c[1])}</span><span class="mark"></span></span><span class="bt"></span>`; e.querySelector('.bt').textContent = b.t.replace('Kunibert Kaktus und', 'Kunibert und').replace('die kleinen Schildkröten', b.id === 'sk' ? 'die Schildkröten (kurz)' : 'die kleinen Schildkröten'); bks.appendChild(e);
      press(e, () => { if (gewischt) return; snd.hop(); open(b); });
    });
    deko(); root.querySelector('.pkt').innerHTML = d.b.length > FACH ? Array.from({ length: faecher() }, (_, i) => `<b class="${i === n ? 'da' : ''}"></b>`).join('') : '';
    $('#rPrev').classList.toggle('aus', n === 0); $('#rNext').classList.toggle('aus', n === faecher() - 1);
    if (dir && !calm()) bks.animate([{ transform: `translateX(${dir * innerWidth * .5}px)`, opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 320, easing: 'cubic-bezier(.2,.7,.3,1)' });
  }
  function fachWeiter(d) { const n = fach + d; if (n < 0 || n >= faecher()) return; quiet(); hiss(1500, 4200, .28, .09, .6); fuellen(n, d); marken(); }
  const marken = () => bks.querySelectorAll('[data-b]').forEach(e => { const b = data().b[e.dataset.b]; e.classList.toggle('offen', mem.get('buch.' + b.id, 0) > 0); e.classList.toggle('fertig', mem.get('fertig.' + b.id, false)); });
  bks.addEventListener('pointerdown', e => { gewischt = false; wisch = { id: e.pointerId, x: e.clientX, y: e.clientY }; }, true);
  bks.addEventListener('pointerup', e => { if (!wisch || e.pointerId !== wisch.id) return; const dx = e.clientX - wisch.x, dy = e.clientY - wisch.y; wisch = null; if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.5) { gewischt = true; setTimeout(() => fachWeiter(dx < 0 ? 1 : -1), 0); } }, true);
  bks.addEventListener('pointercancel', () => { wisch = null; }, true);
  function deko() { const e = document.createElement('button'); e.id = 'deko'; e.className = 'bk'; e.setAttribute('aria-label', 'Lupita'); e.innerHTML = `<svg viewBox="-150 -118 300 120" preserveAspectRatio="xMidYMax meet"><g transform="translate(-62 0)"><g class="dk"><g transform="scale(1.050)">${OWL.replace(/ id="[^"]*"/g, '')}</g></g></g><g transform="translate(66 0)" class="ol" stroke-width="5"><path d="M-17-44V-86a17 17 0 0 1 34 0V-44Z" fill="#5cbb63"/><path d="M17-62h12a7 7 0 0 0 7-7V-80" fill="none" stroke="#1d3a2a" stroke-width="17"/><path d="M17-62h12a7 7 0 0 0 7-7V-80" fill="none" stroke="#5cbb63" stroke-width="8"/><circle cx="0" cy="-104" r="9" fill="#ff8fb0"/><path d="M-34-46H34L27 0H-27Z" fill="#e07a4f"/><path d="M-39-52H39V-36H-39Z" fill="#ffc84a"/></g></svg><span class="bt"></span>`; bks.appendChild(e); press(e, () => { snd.owl(); const g = e.querySelector('.dk'); g.classList.remove('hopp'); void g.getBoundingClientRect(); g.classList.add('hopp'); }); }
  function regal(first) {
    quiet(); book = null; root.classList.remove('lesen', 'nacht'); blatt.innerHTML = ''; sheet = null;
    if (fach < 0) fuellen(Math.min(mem.get('regal', 0), faecher() - 1)); marken();
    $('#lHome').innerHTML = IC.home; $('#lHome').setAttribute('aria-label', 'Zum Start');
    if (first !== false) later(350, () => speak(['Welches Buch wollen wir lesen?']));
  }

  /* ---------- Lesen ---------- */
  function open(b) { book = b; root.classList.add('lesen'); $('#lHome').innerHTML = SI.shelf; $('#lHome').setAttribute('aria-label', 'Zum Bücherregal'); weg.style.setProperty('--n', b.pages.length); sheet = null; blatt.innerHTML = ''; show(Math.min(mem.get('buch.' + b.id, 0), b.pages.length - 1), 0); }
  function mkSheet(p, i) {
    const s = document.createElement('div'); s.className = 'sh' + (p.n ? ' nacht' : '') + (p.h ? ' titel' : '');
    s.innerHTML = `<div class="rahmen">${art(p)}</div><div class="tx"><div class="ti"></div></div>`; const ti = s.querySelector('.ti'); s.sz = [];
    const span = (par, t) => { const e = document.createElement('span'); e.textContent = t; par.appendChild(e); par.appendChild(document.createTextNode(' ')); s.sz.push(t); };
    if (p.h) { const u = i ? null : p.x[0]; if (u) { const q = document.createElement('p'); q.className = 'klein'; q.textContent = u; ti.appendChild(q); } const h = document.createElement('h2'); span(h, p.h.join(' ')); ti.appendChild(h); if (i) p.x.forEach(t => { const q = document.createElement('p'); saetze(t).forEach(x => span(q, x)); ti.appendChild(q); }); }
    else p.x.forEach(t => { const q = document.createElement('p'); saetze(t).forEach(x => span(q, x)); ti.appendChild(q); });
    { const l = p.x[p.x.length - 1]; if (/^Fin\./.test(l)) ti.lastChild.className = 'fin'; }
    s.sp = [...ti.querySelectorAll('span')]; s.sp.forEach((e, k) => { e.dataset.k = k; }); return s;
  }
  /* Schrift so groß wie möglich, ohne dass etwas aus der Seite läuft. */
  function fit(s) { const tx = s.querySelector('.tx'), ti = s.firstElementChild.nextElementSibling.firstElementChild; let a = 15, b = Math.min(38, 20 + Math.max(innerWidth, innerHeight) / 60); for (let i = 0; i < 7; i++) { const m = (a + b) / 2; ti.style.fontSize = m + 'px'; if (ti.offsetHeight <= tx.clientHeight - 4) a = m; else b = m; } ti.style.fontSize = Math.max(innerHeight < 500 || innerWidth < 500 ? 18 : 19, Math.floor(a * 2) / 2) + 'px'; tx.classList.toggle('roll', ti.offsetHeight > tx.clientHeight); }
  function show(i, dir) {
    const p = book.pages[i], old = sheet; pg = i; quiet(); turning = performance.now(); mem.set('buch.' + book.id, i);
    sheet = mkSheet(p, i); dir < 0 || !old ? blatt.appendChild(sheet) : blatt.insertBefore(sheet, old); root.classList.toggle('nacht', !!p.n); fit(sheet);
    if (old) { const c = calm(), W1 = innerWidth, o = { duration: c ? 260 : 460, easing: 'cubic-bezier(.45,.05,.3,1)', fill: 'both' }, x0 = old.dx || 0; hiss(1500, 4200, .28, .09, .6);
      const an = c ? old.animate([{ opacity: 1 }, { opacity: 0 }], o) : dir > 0 ? old.animate([{ transform: `translateX(${x0}px)` }, { transform: `translateX(${-W1 * 1.06}px) rotate(-3deg)` }], o) : sheet.animate([{ transform: `translateX(${-W1 * 1.06}px) rotate(-3deg)` }, { transform: 'none' }], o);
      if (c) blatt.appendChild(old); const weg1 = () => { old.remove(); an.cancel && an.cancel(); }; an.onfinish = weg1; setTimeout(weg1, 700); }
    weg.style.setProperty('--i', i); $('#lPrev').classList.toggle('aus', i === 0); $('#lNext').innerHTML = i === book.pages.length - 1 ? SI.shelf : SI.next;
    later(old ? 620 : 420, lies);
  }
  function lies(from = 0) {
    const s = sheet, last = pg === book.pages.length - 1; if (!s) return;
    speak(s.sz.slice(from), n => { s.sp.forEach((e, k) => e.classList.toggle('jetzt', k === n + from)); const e = s.sp[n + from], tx = s.querySelector('.tx'); if (tx.classList.contains('roll')) tx.scrollTo({ top: Math.max(0, e.offsetTop - tx.clientHeight * .3), behavior: 'smooth' }); }, () => {
      s.sp.forEach(e => e.classList.remove('jetzt'));
      if (last) { mem.set('fertig.' + book.id, true); mem.set('buch.' + book.id, 0); sterne(); $('#lNext').classList.add('puls'); }
      else if (opt.blatt && opt.ton) later(1100, () => turn(1)); else $('#lNext').classList.add('puls');
    });
  }
  function turn(d) { if (!book || performance.now() - turning < 320) return; if (d > 0 && pg === book.pages.length - 1) { mem.set('buch.' + book.id, 0); regal(); return; } if (d < 0 && !pg) { back0(); return; } show(pg + d, d); }
  const back0 = () => { if (sheet) { sheet.animate([{ transform: `translateX(${sheet.dx || 0}px)` }, { transform: 'none' }], { duration: 220, easing: 'ease-out' }); sheet.style.transform = ''; sheet.dx = 0; } };
  function sterne() { snd.twinkle(); if (calm()) return; for (let i = 0; i < 16; i++) { const e = document.createElement('i'); e.className = 'st'; e.innerHTML = '<svg viewBox="-12 -12 24 24"><path d="M0-11 3.200-3.400 11-3 5 2.500 7 10.500 0 6-7 10.500-5 2.500-11-3-3.200-3.400Z" fill="#ffd34d" stroke="#1d3a2a" stroke-width="1.500" stroke-linejoin="round"/></svg>'; e.style.cssText = `left:${rnd(6, 90)}%;top:${rnd(6, 62)}%`; root.appendChild(e); const a = e.animate([{ transform: 'scale(0) rotate(-60deg)', opacity: 0 }, { transform: `scale(${rnd(.7, 1.3)}) rotate(0deg)`, opacity: 1, offset: .3 }, { transform: 'translateY(34px) scale(.3) rotate(50deg)', opacity: 0 }], { duration: rnd(1500, 2600), delay: i * 90, easing: 'ease-in-out', fill: 'both' }); a.onfinish = () => e.remove(); } }

  /* Finger auf der Seite: wischen blättert, antippen lässt Figuren hüpfen, ein Satz wird vorgelesen. */
  let f = null;
  blatt.addEventListener('pointerdown', e => { if (f || !sheet) return; audio(); f = { id: e.pointerId, x: e.clientX, y: e.clientY, t: performance.now(), el: e.target, m: 0 }; });
  addEventListener('pointermove', e => { if (!f || e.pointerId !== f.id || !sheet) return; const dx = e.clientX - f.x, dy = e.clientY - f.y; if (!f.m && Math.hypot(dx, dy) > 12) f.m = Math.abs(dx) > Math.abs(dy) ? 1 : 2; if (f.m === 1) { const k = dx > 0 ? .22 : 1; sheet.dx = dx * k; sheet.style.transform = `translateX(${dx * k}px)`; } });
  const up = e => { if (!f || e.pointerId !== f.id) return; const g = f, dx = e.clientX - g.x; f = null; if (!sheet) return;
    if (g.m === 1) { const v = Math.abs(dx) / (performance.now() - g.t); if (e.type === 'pointerup' && (Math.abs(dx) > innerWidth * .16 || (v > .45 && Math.abs(dx) > 34))) { if (dx < 0 || pg) { if (dx > 0) back0(); turn(dx < 0 ? 1 : -1); return; } } back0(); return; }
    if (g.m || e.type !== 'pointerup') return; const s = g.el.closest && g.el.closest('.tx span'); if (s) { snd.tap(); lies(+s.dataset.k); return; } if (g.el.closest && g.el.closest('.art')) huepf(g.el, g.x, g.y); };
  addEventListener('pointerup', up); addEventListener('pointercancel', up);
  function huepf(t, x, y) {
    const svg = t.closest('.art'); let g = t; while (g.parentNode !== svg && g.parentNode) g = g.parentNode; const ring = document.createElement('i'); ring.className = 'ring'; ring.style.cssText = `left:${x}px;top:${y}px`; root.appendChild(ring); setTimeout(() => ring.remove(), 600);
    if (g.tagName !== 'g' || g.dataset.h) { note(pick(PENTA), { d: .5, v: .09 }); return; }
    const bb = g.getBoundingClientRect(), fr = svg.getBoundingClientRect(); if (bb.width > fr.width * .75) { note(pick(PENTA), { d: .5, v: .09 }); return; }
    const w = document.createElementNS(NS, 'g'); w.setAttribute('class', 'hopp'); w.dataset.h = 1; svg.insertBefore(w, g); w.appendChild(g); note(392, { d: .16, to: 700, v: .13 }); setTimeout(() => { if (w.parentNode) { w.parentNode.insertBefore(g, w); w.remove(); } }, 760);
  }
  press($('#lNext'), () => turn(1)); press($('#lPrev'), () => turn(-1)); press($('#lPlay'), () => { if (reading) { quiet(); sheet && (sheet.halt = sheet.sp.findIndex(e => e.classList.contains('jetzt'))); } else { if (!opt.ton) setTon(true); lies(Math.max(0, sheet.halt || 0)); sheet.halt = 0; } });
  press($('#rNext'), () => fachWeiter(1)); press($('#rPrev'), () => fachWeiter(-1));
  press($('#lHome'), () => { if (book) regal(); else zu(); });
  async function wach(v) { try { if (v && !lock && navigator.wakeLock) { lock = await navigator.wakeLock.request('screen'); lock.addEventListener('release', () => { lock = null; }); if (!on) { lock && lock.release(); } } else if (!v && lock) { lock.release(); } } catch (e) {} }
  function auf(d) { direct = !!d; clearAll(); wind.stop(); hush(); unhint(); on = true; root.classList.add('on'); document.body.classList.add('liest'); wach(1); regal(); }
  function zu() { quiet(); on = false; wach(0); if (direct && HOST) { HOST.home(); return; } root.classList.remove('on'); document.body.classList.remove('liest'); go(home); }
  addEventListener('resize', () => { if (sheet) fit(sheet); setTimeout(() => sheet && fit(sheet), 260); });
  document.addEventListener('visibilitychange', () => { if (!on) return; if (document.hidden) { if (reading && sheet) sheet.halt = sheet.sp.findIndex(e => e.classList.contains('jetzt')); quiet(); } else wach(1); });
  addEventListener('keydown', e => { if (!on) return; if (e.key === 'ArrowRight') book ? turn(1) : fachWeiter(1); else if (e.key === 'ArrowLeft') book ? turn(-1) : fachWeiter(-1); else if (e.key === 'Escape') $('#lHome').dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter' })); });
  return { auf, zu, get on() { return on; }, open: i => open(data().b[i]), show: i => show(i, 1), data };
})();
{ const b = document.createElement('button'); b.className = 'g buch'; b.setAttribute('aria-label', 'Kuniberts Bücher'); b.innerHTML = face('#ffd1dc', `<g class="ol" stroke-width="5"><path d="M60 40C46 28 26 27 10 32V96C26 91 46 92 60 103 74 92 94 91 110 96V32C94 27 74 28 60 40Z" fill="#e5484d"/><path d="M60 38C48 27 32 25 17 29V89C32 86 48 88 60 98 72 88 88 86 103 89V29C88 25 72 27 60 38Z" fill="#fffaf0"/><path d="M60 38V98" fill="none"/></g>${MINI(.075, 39, 88)}<g fill="none" stroke="#9aa79c" stroke-width="4.500" stroke-linecap="round"><path d="M71 48q11-6 22-5M71 60q11-6 22-5M71 72q11-6 22-5"/></g><path d="M80 8l3 6 7 .5-5 4.500 2 7-7-4-7 4 2-7-5-4.500 7-.5z" fill="#ffc84a" class="ol" stroke-width="3.500"/>`); $('#menu').appendChild(b); press(b, () => { home.greeted = true; snd.hop(); Buch.auf(); }); }
$('#oBlatt').checked = opt.blatt; $('#oBlatt').addEventListener('change', e => { opt.blatt = e.target.checked; mem.set('blatt', opt.blatt); });
layout(); if (location.hash === '#buch') Buch.auf(true);
