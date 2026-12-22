import re,json,html,collections,time
B='/tmp/claude-0/-home-claude/8ced03d9-c860-5156-acf6-456d5c7d8805/scratchpad/artifact-files/'
def load(d):
    o=json.load(open(B+d+'/project/deck.json'))['order']; r={}
    for s in o:
        h=open(f'{B}{d}/project/slides/{s}.html').read()
        cls=re.search(r'<section[^>]*class="([^"]*)"',h); 
        m=re.search(r'<svg class="art"([^>]*)>(.*?)</svg>',h,re.S)
        if not m: continue
        t=h[m.end():]; paras=[(('fin' in (a or '')),re.sub(r'\s+',' ',html.unescape(re.sub('<[^>]+>','',b))).strip()) for a,b in re.findall(r'<p(?: class="([^"]*)")?>(.*?)</p>',t,re.S) if a!='pg']
        heads=re.findall(r'<h([12])[^>]*>(.*?)</h',t,re.S)
        r[s]=dict(art=re.sub(r'>\s+<','><',m.group(2).strip()),vb=re.search(r'viewBox="([^"]*)"',m.group(1)).group(1),alt=html.unescape(re.search(r'aria-label="([^"]*)"',m.group(1)).group(1)),night=bool(cls and 'night' in cls.group(1)),p=paras,h=[re.sub('<[^>]+>',' ',x[1]).strip() for x in heads])
    return o,r
A,a=load('0904e875-87de-4bb3-a70d-1c08e7fe8ede'); S,s=load('6ab09783-a03a-4b14-86fc-cf320df34fae'); W,w=load('02365fe9-c948-4e39-932c-2d8499d8f2cf')
books=[]
def add(id,title,cover,pages,src): books.append(dict(id=id,t=title,pages=[src[cover]]+[src[p] for p in pages]))
for k in ['s1','s2','s3','s4','s5','s6','s7','ep']:
    add(k,a[k+'t']['h'][-1],k+'t',[x for x in A if re.match(k+r'p\d',x)],a)
add('sk','Kunibert Kaktus und die kleinen Schildkröten','cover',[x for x in S if x!='cover'],s)
add('sw','Kunibert Kaktus und das Sandsturm-Abenteuer','cover',[x for x in W if x!='cover'],w)
# Zeichen-Bausteine: gleiche Tags und Tag-Folgen nur einmal speichern
ids={}; D=[]; seqs=[]
for b in books:
    for p in b['pages']:
        q=[]
        for t in re.findall(r'<[^>]+>|[^<]+',p['art']):
            if t not in ids: ids[t]=len(D); D.append(t)
            q.append(ids[t])
        seqs.append(q)
raw=sum(len(p['art']) for b in books for p in b['pages'])
t0=time.time()
while True:
    c=collections.Counter()
    for q in seqs:
        last=None
        for x in zip(q,q[1:]):
            if x==last: last=None; continue
            c[x]+=1; last=x
    top=[x for x,n in c.most_common(60) if n>=3]
    if not top or time.time()-t0>70: break
    used=set(); rep={}
    for x in top:
        if x[0] in used or x[1] in used: continue
        used|=set(x); rep[x]=len(D); D.append(list(x))
    for i,q in enumerate(seqs):
        o=[];j=0
        while j<len(q):
            if j+1<len(q) and (q[j],q[j+1]) in rep: o.append(rep[(q[j],q[j+1])]); j+=2
            else: o.append(q[j]); j+=1
        seqs[i]=o
# nur einmal benutzte Bausteine auflösen
i=0
for b in books:
    for p in b['pages']: p['q']=seqs[i]; i+=1
    b['pages']=[dict(q=p['q'],v=p['vb'],a=p['alt'],n=int(p['night']),x=[t for f,t in p['p'] if not f],**({'h':p['h']} if p['h'] else {}),**({'f':1} if any(f for f,_ in p['p']) else {})) for p in b['pages']]
out=json.dumps(dict(d=D,b=books),ensure_ascii=False,separators=(',',':')).replace('</','<\\/')
open('/home/claude/kuni/stories.json','w').write(out)
import gzip
print(raw,len(out),len(gzip.compress(out.encode())),len(D),round(time.time()-t0,1))
def ex(k): return D[k] if isinstance(D[k],str) else ex(D[k][0])+ex(D[k][1])
src=[]
for (o,k,pre) in ((A,a,0),(S,s,0),(W,w,0)): pass
for b in books: print(b['id'],b['t'],len(b['pages']),b['pages'][0]['x'],b['pages'][0].get('h'),b['pages'][-1].get('h'),b['pages'][-1]['x'][-1:])
import hashlib; assert ''.join(''.join(ex(k) for k in p['q']) for b in books for p in b['pages'])==''.join([a[k+'t']['art']+''.join(a[x]['art'] for x in A if re.match(k+r'p\d',x)) for k in ['s1','s2','s3','s4','s5','s6','s7','ep']]+[s[x]['art'] for x in S]+[w[x]['art'] for x in W]); print('identisch')
