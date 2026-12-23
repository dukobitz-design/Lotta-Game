"""Hängt neue Geschichten aus dem Kunibert-Buch (Folien-Dateien) hinten an stories.json an.

Aufruf: python3 stories_dazu.py ORDNER s8 s9 …   (im ORDNER liegen s8t.html, s8p01.html, …)
Texte und Zeichnungen bleiben unverändert. Danach build.sh aufrufen und in f.js je Buch ein Titelbild in COV eintragen.
"""
import collections, glob, html, json, os, re, sys, time

HIER = os.path.dirname(os.path.abspath(__file__))
ZIEL = os.path.join(HIER, 'stories.json')
alt = json.load(open(ZIEL, encoding='utf-8'))
A = alt['d']


def ganz(k):
    return A[k] if isinstance(A[k], str) else ganz(A[k][0]) + ganz(A[k][1])


def text(s):
    return re.sub(r'\s+', ' ', html.unescape(re.sub('<[^>]+>', '', s))).strip()


def seite(f):
    h = open(f, encoding='utf-8').read()
    kl = re.search(r'<section[^>]*class="([^"]*)"', h)
    m = re.search(r'<svg class="art"([^>]*)>(.*?)</svg>', h, re.S)
    t = h[m.end():]
    assert not re.search(r'<(script|foreignObject|image|a)\b|\son\w+=|url\((?!#)', m[2]), f
    p = dict(art=re.sub(r'>\s+<', '><', m[2].strip()), v=re.search(r'viewBox="([^"]*)"', m[1])[1],
             a=html.unescape(re.search(r'aria-label="([^"]*)"', m[1])[1]), n=int(bool(kl and 'night' in kl[1].split())),
             x=[text(b) for a, b in re.findall(r'<p(?: class="([^"]*)")?>(.*?)</p>', t, re.S) if a != 'pg'])
    kopf = [text(b) for b in re.findall(r'<h[12][^>]*>(.*?)</h', t, re.S)]
    if kopf: p['h'] = kopf
    return p


buecher = [dict(id=b['id'], t=b['t'], pages=[dict({k: v for k, v in p.items() if k != 'q'}, art=''.join(map(ganz, p['q']))) for p in b['pages']]) for b in alt['b']]
da = {b['id'] for b in buecher}
for k in sys.argv[2:]:
    if k in da: print(k, 'ist schon da'); continue
    t = seite(os.path.join(sys.argv[1], k + 't.html'))
    buecher.append(dict(id=k, t=t['h'][-1], pages=[t] + [seite(f) for f in sorted(glob.glob(os.path.join(sys.argv[1], k + 'p*.html')))]))

# Zeichen-Bausteine: gleiche Tags und Tag-Folgen nur einmal speichern (wie in stories.py)
ids, D, folgen, t0 = {}, [], [], time.time()
for b in buecher:
    for p in b['pages']:
        q = []
        for t in re.findall(r'<[^>]+>|[^<]+', p['art']):
            if t not in ids: ids[t] = len(D); D.append(t)
            q.append(ids[t])
        folgen.append(q)
while time.time() - t0 < 100:
    c = collections.Counter()
    for q in folgen:
        letzt = None
        for x in zip(q, q[1:]):
            if x == letzt: letzt = None; continue
            c[x] += 1; letzt = x
    benutzt, neu = set(), {}
    for x, n in c.most_common(200):
        if n < 3 or x[0] in benutzt or x[1] in benutzt: continue
        benutzt |= set(x); neu[x] = len(D); D.append(list(x))
    if not neu: break
    for i, q in enumerate(folgen):
        o, j = [], 0
        while j < len(q):
            if j + 1 < len(q) and (q[j], q[j + 1]) in neu: o.append(neu[(q[j], q[j + 1])]); j += 2
            else: o.append(q[j]); j += 1
        folgen[i] = o
A = D
i = 0
for b in buecher:
    for n, p in enumerate(b['pages']):
        assert ''.join(map(ganz, folgen[i])) == p.pop('art')
        b['pages'][n] = dict(q=folgen[i], **p); i += 1
aus = json.dumps(dict(d=D, b=buecher), ensure_ascii=False, separators=(',', ':')).replace('</', '<\\/')
open(ZIEL, 'w', encoding='utf-8').write(aus)
print(len(buecher), 'Bücher,', len(aus), 'Zeichen,', round(time.time() - t0, 1), 's')
for b in buecher: print(b['id'], b['t'], len(b['pages']))
