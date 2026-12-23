# Baut kunibert.html aus den Einzelteilen in diesem Ordner. Aufruf: bash quellen/kunibert/build.sh
cd "$(dirname "$0")" || exit 1
cat b.js c.js d.js e.js f.js > all.js && node --check all.js || exit 1
python3 - <<'P'
import base64
f=base64.b64encode(open('../../fonts/fredoka.woff2','rb').read()).decode()
h=open('a.html').read().replace('/*FONT*/',"@font-face{font-family:Fredoka;src:url(data:font/woff2;base64,"+f+") format('woff2');font-weight:300 700}")
h=h.replace('/*STORIES*/',open('stories.json').read())
out=h+open('all.js').read()+'</script>\n</body>\n</html>\n'
open('../../kunibert.html','w').write(out); print(len(out))
P
