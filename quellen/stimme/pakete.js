// Fasst die Sätze zu Aufnahme-Paketen zusammen (höchstens MAX Zeichen, nie zwei Gruppen in einem Paket)
// und schreibt pakete.json. Ein Paket = eine Aufnahme; schneiden.py zerlegt sie wieder in Sätze.
const fs = require('fs'), path = require('path'), { alle } = require('./saetze.js');
const MAX = +process.argv[2] || 480, pakete = [];
let p = null;
// Kurze Wörter ohne Satzzeichen bekommen für die Aufnahme einen Punkt, damit danach eine Pause entsteht.
const sprich = t => /[.!?…]["“]?$/.test(t) ? t : t + '.';
// „Drei“ und „Drei!“ teilen sich eine Aufnahme (k = alle Schreibweisen, die sie benutzen).
const schon = new Map(), kern = t => t.replace(/[.!]$/, '');
for (const s of alle) {
  if (schon.has(kern(s.t))) { schon.get(kern(s.t)).k.push(s.k); continue; }
  const t = sprich(s.t);
  if (!p || p.g !== s.g || p.text.length + t.length + 2 > MAX) { p = { id: s.g + '-' + (pakete.filter(x => x.g === s.g).length + 1), g: s.g, text: '', saetze: [] }; pakete.push(p); }
  p.text += (p.text ? '\n\n' : '') + t; const e = { k: [s.k], t }; p.saetze.push(e); schon.set(kern(s.t), e);
}
fs.writeFileSync(path.join(__dirname, 'pakete.json'), JSON.stringify(pakete, null, 1) + '\n');
const zeichen = pakete.reduce((a, x) => a + x.text.length, 0);
// 303 Zeichen kosteten am 22.12.2026 laut Schätzung 1,05 Credits, abgerechnet in Schritten von 0,15
console.log(pakete.length, 'Pakete,', zeichen, 'Zeichen, geschätzt', pakete.reduce((a, x) => a + Math.ceil(x.text.length / 43.3) * .15, 0).toFixed(1), 'Credits');
