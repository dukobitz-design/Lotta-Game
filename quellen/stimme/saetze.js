// Sammelt alles, was im Spiel gesprochen wird, Satz für Satz, und schreibt saetze.json.
// k = so übergibt das Spiel den Satz an die Stimme, t = so wird er aufgenommen, g = Gruppe.
const fs = require('fs'), path = require('path'), R = path.join(__dirname, '../..');
const lies = f => fs.readFileSync(path.join(R, f), 'utf8');
const common = lies('js/common.js'), cap = s => s[0].toUpperCase() + s.slice(1);
const block = (src, a, b) => src.slice(src.indexOf(a), src.indexOf(b, src.indexOf(a)));
const { sprechText, Z, LOB } = new Function(block(common, 'const AUSSPRACHE', '// Jeder Satz wird') + block(common, 'const ZAHLWORT', 'let letztesLob') + 'return{sprechText,Z:ZAHLWORT,LOB}')();
const N = Z.map(cap), out = new Map();
const teile = t => (sprechText(t).match(/[^.!?]+[.!?]*/g) || []).map(x => x.trim()).filter(x => /[\wäöüß]/i.test(x));
const sag = (g, ...ts) => ts.flat(9).forEach(t => teile(t).forEach(k => { if (!out.has(k)) out.set(k, { k, t: k, g }); }));
// Alle Texte einer Eigenschaft (z. B. say: '…') aus einer Datei
const prop = (f, p) => [...lies(f).matchAll(new RegExp(`\\b${p}: '((?:[^'\\\\]|\\\\.)*)'`, 'g'))].map(m => m[1]);
// Alle festen Texte, die direkt in say(…), pick([…]) usw. stehen: ganze Sätze mit Satzzeichen
const fest = f => [...lies(f).matchAll(/'((?:[^'\\\n]|\\.)*)'/g)].map(m => m[1]).filter(s => /^[A-ZÄÖÜ]/.test(s) && /[.!?]\s*$/.test(s) && !/[<>{}=;#_/]/.test(s));
const SPIELE = ['app', 'auto', 'boot', 'build', 'common', 'dino', 'dinozoo', 'flug', 'friseur', 'garage', 'heli', 'kite', 'letters', 'numbers', 'paint', 'race', 'unicorn', 'voicepick', 'xmas'].map(x => `js/${x}.js`);

sag('lob', LOB); sag('zahl', N, N.map(x => x + '!'));
sag('knopf', [...lies('index.html').matchAll(/data-say="([^"]+)"/g)].map(m => m[1]).filter(t => t !== 'Biene und Stachelschwein'), 'Ton an', 'Drehen');
for (const f of SPIELE) { sag('spiel', fest(f)); sag('spiel', prop(f, 'say')); }
sag('auto', N.slice(1).map((n, i) => i ? n + ' Sterne!' : 'Ein Stern!'), 'Lotta ist im Ziel! Erster Platz!', Z.slice(1).map((n, i) => `Du hast ${i ? n + ' Sterne' : 'einen Stern'} gesammelt!`), 'Du hast ganz viele Sterne gesammelt!', 'Alle bekommen eine Medaille.');
sag('boot', [...lies('js/boot.js').matchAll(/\['[^']+', '((?:Die|Der|Das) [^']+)'\]/g)].map(m => m[1] + ' steigt ein!'), 'Alle sind an Bord. Jetzt fahren wir zur Insel!');
for (const q of ['auto', 'boot', 'flug', 'heli']) sag(q, prop(`js/${q}.js`, 'question'), prop(`js/${q}.js`, 'paintSay'));
sag('dino', ['Apfel', 'Banane', 'Karotte', 'Brokkoli', 'Kuchen', 'Erdbeere', 'Milch'].map(x => `Mmm, ${x}! Lecker!`), ['Ball', 'Teddy', 'Baustein', 'Auto', 'Puppe', 'Buch'], prop('js/dino.js', 'ask'));
const zoo = [...lies('js/dinozoo.js').matchAll(/n: '([^']+)', N: '([^']+)', f: '[^']+', fn: '([^']+)'/g)];
sag('zoo', 'Hilf dem Dino beim Füttern!', zoo.map(([, n, NN, fn]) => [`${cap(n)} hat Hunger!`, `Was frisst ${n}?`, `Hmm, ${fn}?`, `${cap(n)} mag lieber ${fn}.`, `${NN} liebt ${fn}!`]), 'Nein danke!', 'Probier was anderes.', 'Mmmh!', 'Alle Tiere sind satt! Zoo-Party mit dem Dino!');
sag('flug', 'Wir fliegen! Sammle zehn Sachen ein. Zieh das Flugzeug hoch und runter.', ['der Strand', 'der Flughafen in den Bergen', 'der Zoo', 'das Schloss'].map(x => `Da ist schon ${x}!`), ['am Strand', 'in den Bergen', 'im Zoo', 'am Schloss'].map(x => `Willkommen ${x}!`), [...lies('js/flug.js').matchAll(/\['[^']+', '([A-ZÄÖÜ][a-zäöüß]+)'\]/g)].map(m => m[1]), 'Zieh das Flugzeug runter auf die Landebahn.', 'Gelandet!', 'Tipp auf die Sachen.');
sag('heli', 'Wir fliegen! Zieh den Hubschrauber mit dem Finger.', [...lies('js/heli.js').matchAll(/what: '([^']+)', es: '([^']+)',.*?where: '([^']+)', done: '([^']+)'/g)].map(([, w, es, wo, d]) => [`Hol ${w} und bring ${es} ${wo}!`, `Hab ${es}!`, `Jetzt ${wo}!`, d]), ['Fünf Mal geholfen!', 'Zehn Mal geholfen!']);
sag('kite', ['ganz wenig Wind', 'ein bisschen Wind', 'viel Wind', 'ganz viel Wind'].map(w => `Schau mal, heute ist ${w}!`), 'Viel Wind, kleiner Kite. Wenig Wind, großer Kite. Welchen nimmst du?', [7, 9, 12, 15].map(s => `${s} Meter, genau richtig!`), 'Jetzt such dir eine Farbe aus.', prop('js/kite.js', 'msg'), 'Delfinbaby gerettet!');
const abc = lies('js/letters.js'), NAME = new Function(block(abc, 'const NAME', '\n') + ';return NAME')();
sag('abc', Object.values(NAME), Object.values(NAME).map(n => n + '.'), Object.values(NAME).map(n => 'Such das ' + n), [...(abc + lies('js/paint.js')).matchAll(/\bw: '([^']+)'/g)].map(m => cap(m[1].toLowerCase())).flatMap(w => [w, w + '.', w + '!']), 'Schreib es nach!', 'Große Buchstaben', 'Kleine Buchstaben');
sag('zahlen', N.map(n => `Das ist die ${n}.`), 'Wo passt sie hin?', 'Zähl mal mit!');
for (const [, s, p, g] of lies('js/numbers.js').matchAll(/s: '([^']+)', p: '([^']+)', g: '(.)'/g)) sag('zahlen', `Wie viele ${p} sind das?`, `${g === 'f' ? 'Eine' : 'Ein'} ${s}!`, N.slice(2).map(n => `${n} ${p}!`));
sag('zahlen', 'Tipp sie an und zähle!');
sag('malen', prop('js/paint.js', 'n').map(n => n + '!'), 'Tipp aufs Bild.', 'Punkte zum Nachfahren', 'Linien zum Ausmalen');
sag('maus', 'Tipp auf den Würfel.', ['Lotta', 'Mama', 'Papa'].flatMap(n => [`${n}, du bist dran!`, `${n}, lauf weiter!`]), 'Mama ist beim Käse!', 'Papa ist beim Käse!', 'Lotta und Mama!', 'Lotta und Papa!', 'Lotta fängt an.');
const F = ['Rot', 'Orange', 'Gelb', 'Grün', 'Blau', 'Lila'], T = ['Rot', 'Gelb', 'Blau'], MIX = { Orange: ['Rot', 'Gelb'], 'Grün': ['Gelb', 'Blau'], Lila: ['Rot', 'Blau'] };
sag('einhorn', 'Das Einhorn ist im Regenbogen-Schloss!', F, F.map(f => [`Jetzt brauchen wir ${f}.`, `${f} ist fertig.`]), Object.keys(MIX).map(f => [`${f} gibt es nicht im Topf.`, `Für ${f} brauchen wir ${MIX[f].join(' und ')}.`]), 'Mische zwei Farben in der Schüssel!', 'Jetzt reib mit dem Finger über den leuchtenden Streifen.', 'Toll gemischt!', 'Jetzt reib über den Streifen.',
  T.map(f => [`Tipp auf den Farbtopf ${f}!`, `${f}!`, `Das ist ${f}.`, `Wir brauchen ${f}!`]), F.map(f => `Oh, das ist ${f} geworden.`), Object.entries(MIX).map(([r, [a, b]]) => [`${a} und ${b} gibt ${r}!`, `${b} und ${a} gibt ${r}!`]), ['keine', ...Z.slice(2, 11), 'ganz viele'].map(n => `Du hast ${n} Sachen eingesammelt.`), 'Du hast eine Sache eingesammelt.');
for (const [, n, pl] of lies('js/xmas.js').matchAll(/\{ n: '([^']+)', pl: '([^']+)'(?!, top)/g)) sag('xmas', (['Kugel', 'Glocke', 'Zuckerstange', 'Schneeflocke'].includes(n) ? 'Eine ' : 'Ein ') + n, n, [...N.slice(2, 9), 'Ganz viele'].map(x => `${x} ${pl}!`));

/* Kunibert: Spiele */
const kuni = new Map(), ku = lies('quellen/kunibert/e.js') + '\n' + lies('quellen/kunibert/d.js');
const kn = (g, k, t) => { if (!out.has(k) && !kuni.has(k)) kuni.set(k, { k, t, g }); };
[...ku.matchAll(/'((?:[^'\\\n]|\\.)*)'/g)].map(m => m[1]).filter(s => /^[A-ZÄÖÜ]/.test(s) && /[.!?]$/.test(s) && !/[<>{}=;#_/]/.test(s)).concat('Der große Wind', 'Kunibert gießen', 'Der fliegende Sombrero', 'Sternschnuppen zählen', 'Taco-Brunch')
  .forEach(s => (s.match(/[^.!?]+[.!?]*/g) || []).map(x => x.trim()).filter(Boolean).forEach(x => kn('kuni', x.replace('La Ventana', 'La Wentahna'), x)));
[...lies('quellen/kunibert/c.js').matchAll(/'(D[a-z]+ [A-Z][a-z]+ ist [a-zäöüß]+\.)'/g)].forEach(m => kn('kuni', m[1], m[1]));
kn('kuni', '¡Buen provecho!', '¡Buen provecho!');
/* Kunibert: Bücher, Satz für Satz wie in f.js */
const fj = lies('quellen/kunibert/f.js'), { laut, saetze } = new Function(block(fj, 'const LAUT', '/* Kleine Geräusche') + block(fj, 'const saetze', 'const SI') + 'return{laut,saetze}')();
const buch = JSON.parse(lies('quellen/kunibert/stories.json')).b;
kn('buch', laut('Welches Buch wollen wir lesen?'), 'Welches Buch wollen wir lesen?');
for (const b of buch) b.pages.forEach((p, i) => { const s = []; if (p.h) { s.push(p.h.join(' ')); if (i) p.x.forEach(t => s.push(...saetze(t))); } else p.x.forEach(t => s.push(...saetze(t))); s.forEach(x => kn(b.id, laut(x), x)); });

/* Neues immer hier ans Ende und mit eigener Gruppe: So bleiben die vorhandenen Pakete gleich und passen zu ihren Aufnahmen. */
const neu = new Map(), dazu = (g, ...ts) => ts.flat(9).forEach(t => teile(t).forEach(k => { if (!out.has(k) && !kuni.has(k) && !neu.has(k)) neu.set(k, { k, t: k, g }); }));
dazu('garage', ['garage', 'vehicles2'].flatMap(f => [...lies(`js/${f}.js`).matchAll(/veh\('([^']+)'/g)].map(m => m[1])).map(n => n + '!'));
dazu('xmas-spitze', 'Spitze');
dazu('biene', 'Biene und Stachelschwein', fest('js/biene.js').filter(t => !/^(Noch kein Lied|Das Lied (konnte|lässt)|Diese Datei|Der Ton ist)/.test(t)));
const alle = [...out.values(), ...kuni.values(), ...neu.values()];
// Hier würde die Schreibweise der iPad-Stimme in der Aufnahme falsch klingen.
const ANDERS = { 'Wie!': 'Wiiie!' }; alle.forEach(x => { x.t = ANDERS[x.t] || x.t; });
if (require.main === module) {
  fs.writeFileSync(path.join(__dirname, 'saetze.json'), '[\n' + alle.map(x => JSON.stringify(x)).join(',\n') + '\n]\n');
  const s = {}; alle.forEach(x => { const a = s[x.g] = s[x.g] || [0, 0]; a[0]++; a[1] += x.t.length; }); console.table(s);
  console.log(alle.length, 'Sätze', alle.reduce((a, x) => a + x.t.length, 0), 'Zeichen');
}
module.exports = { alle, teile };
