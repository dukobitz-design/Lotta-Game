"""Zerlegt die Aufnahmen in Sätze und baut stimme/*.mp3 und stimme/liste.json.

Aufruf: python3 schneiden.py ORDNER   (darin liegt je Paket <id>.mp3, Namen aus pakete.json)
Pausen in der Aufnahme sind mögliche Schnittstellen. Gewählt wird die Aufteilung, bei der jede Satzlänge
am besten zur Zahl der Buchstaben passt und die Schnitte in den längsten Pausen liegen.
Verdächtige Pakete werden gemeldet und nicht eingebaut: Dort spricht weiter die iPad-Stimme.
"""
import array, json, math, os, subprocess, sys

HIER = os.path.dirname(os.path.abspath(__file__))
ZIEL = os.path.join(HIER, '..', '..', 'stimme')
SR, FENSTER = 24000, 240          # 10 ms
# Von Hand gesetzte Schnitte (Paket: {Satznummer: (Anfang, Ende) in 10 ms}), wo die Pausen täuschen
HAND = {'s10-3': {0: (9, 185), 1: (324, 338), 2: (537, 628), 3: (795, 1320)},
        's8-7': {3: (1196, 1523), 4: (1588, 1831)}, 's9-1': {3: (1439, 1708), 4: (1743, 1935)}}
LUFT = .12                        # Stille zwischen zwei Sätzen in der fertigen Datei


def lesen(f):
    roh = subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-ac', '1', '-ar', str(SR), '-f', 's16le', '-'], capture_output=True, check=True).stdout
    a = array.array('h'); a.frombytes(roh[:len(roh) // 2 * 2]); return a


def pegel(a):
    return [math.sqrt(sum(x * x for x in a[i:i + FENSTER]) / FENSTER) for i in range(0, len(a) - FENSTER, FENSTER)]


def stuecke(p, still, kurz=9):
    """Sprechstücke (Anfang, Ende in 10-ms-Schritten), getrennt durch Pausen ab kurz*10 ms."""
    r, an, leer = [], None, 0
    for i, v in enumerate(p + [0] * (kurz + 1)):
        if v > still:
            if an is None: an = i
            leer = 0
        elif an is not None:
            leer += 1
            if leer >= kurz: r.append((an, i - leer + 1)); an, leer = None, 0
    return [x for x in r if x[1] - x[0] >= 4]


def aufteilen(st, texte):
    """Verteilt die Sprechstücke auf die Sätze. Liefert Grenzen und die größte Abweichung."""
    n, m = len(texte), len(st)
    if m < n: return None
    gew = [len(t) + 5 + 16 * t.count('…') for t in texte]   # „eins … zwei“ wird mit langen Pausen gesprochen
    dauer = sum(b - a for a, b in st); soll = [g * dauer / sum(gew) for g in gew]
    luecke = [st[i + 1][0] - st[i][1] for i in range(m - 1)]
    inf = float('inf'); k = [[inf] * (m + 1) for _ in range(n + 1)]; vor = [[0] * (m + 1) for _ in range(n + 1)]; k[0][0] = 0
    for i in range(1, n + 1):
        for j in range(i, m - (n - i) + 1):
            for h in range(max(i - 1, j - 14), j):
                if k[i - 1][h] == inf: continue
                ist = st[j - 1][1] - st[h][0]
                c = k[i - 1][h] + math.log(ist / soll[i - 1]) ** 2 * 4 + sum(min(luecke[x], 80) / 40 for x in range(h, j - 1)) + (max(0, 40 - luecke[h - 1]) / 10 if h else 0)
                if c < k[i][j]: k[i][j], vor[i][j] = c, h
    if k[n][m] == inf: return None
    g, j = [], m
    for i in range(n, 0, -1): h = vor[i][j]; g.append((st[h][0], st[j - 1][1])); j = h
    g.reverse()
    return g, max(abs(math.log((b - a) / s)) for (a, b), s in zip(g, soll))


def klar(st, texte):
    """Heben sich genau so viele lange Pausen ab, wie es Satzgrenzen gibt? Dann sind das sicher die Schnitte."""
    n, m = len(texte), len(st)
    if m < n: return None
    if m == n: return st
    luecke = sorted((st[i + 1][0] - st[i][1] for i in range(m - 1)), reverse=True)
    if luecke[n - 2] < 1.4 * luecke[n - 1]: return None
    g, an = [], st[0][0]
    for i in range(m - 1):
        if st[i + 1][0] - st[i][1] >= luecke[n - 2]: g.append((an, st[i][1])); an = st[i + 1][0]
    return g + [(an, st[-1][1])]


def main(quelle):
    pakete = json.load(open(os.path.join(HIER, 'pakete.json'), encoding='utf-8')); os.makedirs(ZIEL, exist_ok=True)
    dateien, saetze, fehlt, schlecht = [], {}, [], []
    for p in pakete:
        f = os.path.join(quelle, p['id'] + '.mp3')
        if not os.path.exists(f): fehlt.append(p['id']); continue
        a = lesen(f); pg = pegel(a); laut = sorted(pg)[int(len(pg) * .9)]
        st, texte = stuecke(pg, laut * .04), [s['t'] for s in p['saetze']]
        r = aufteilen(st, texte) if len(texte) > 1 else ([(st[0][0], st[-1][1])], 0); k = klar(st, texte) if len(texte) > 1 else None
        if k and k == (r and r[0]) or k and r and r[1] > 1.1: r = (k, 0)   # beide Wege gleich, oder klare Pausen bei kurzen Wörtern
        if not r or r[1] > 1.1: schlecht.append((p['id'], 'zu wenige Pausen' if not r else 'Länge passt nicht (%.2f)' % r[1])); continue
        r = ([HAND.get(p['id'], {}).get(n, g) for n, g in enumerate(r[0])], r[1])
        aus, i, stille = array.array('h', [0] * int(SR * .05)), len(dateien), array.array('h', [0] * int(SR * LUFT))
        spitze = max(1, max(abs(x) for x in a)); v = min(3.0, 3200 / max(1, laut), 30000 / spitze)
        for (von, bis), s in zip(r[0], p['saetze']):
            x = max(0, von * FENSTER - int(SR * .04)); y = min(len(a), bis * FENSTER + int(SR * .09))
            for k in s['k']: saetze[k] = [i, round(len(aus) / SR, 3), round((y - x) / SR, 3)]
            aus.extend(int(z * v) for z in a[x:y]); aus.extend(stille)
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 's16le', '-ar', str(SR), '-ac', '1', '-i', '-', '-c:a', 'libmp3lame', '-b:a', '48k', os.path.join(ZIEL, p['id'] + '.mp3')], input=aus.tobytes(), check=True)
        dateien.append(p['id'] + '.mp3')
    json.dump(dict(dateien=dateien, saetze=saetze), open(os.path.join(ZIEL, 'liste.json'), 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
    print(len(dateien), 'Pakete eingebaut,', len(saetze), 'Sätze;', len(fehlt), 'fehlen;', 'verdächtig:', schlecht or 'keine')


main(sys.argv[1])
