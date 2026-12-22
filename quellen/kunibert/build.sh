cd /home/claude/kuni
cat b.js c.js d.js e.js f.js > all.js && node --check all.js || exit 1
python3 - <<'P'
import base64,re
f=base64.b64encode(open('/home/claude/lotta/fonts/fredoka.woff2','rb').read()).decode()
h=open('a.html').read().replace('/*FONT*/',"@font-face{font-family:Fredoka;src:url(data:font/woff2;base64,"+f+") format('woff2');font-weight:300 700}")
h=h.replace('/*STORIES*/',open('stories.json').read())
out=h+open('all.js').read()+'</script>\n</body>\n</html>\n'
open('/home/claude/lotta/kunibert.html','w').write(out); print(len(out))
P
