const { chromium } = require('playwright');
(async()=>{const out=process.argv[2];const b=await chromium.launch();const p=await b.newPage({viewport:{width:1960,height:1500}});await p.goto('http://localhost:8765/kunibert.html');await p.waitForTimeout(400);
await p.evaluate(()=>{const d=Buch.data();document.body.innerHTML='<div id=x style="position:absolute;inset:0;background:#fff;display:grid;grid-template-columns:repeat(9,1fr);gap:4px;align-content:start;font:700 14px sans-serif"></div>';window.D=d;});
const all=await p.evaluate(()=>D.b.flatMap((b,i)=>b.pages.map((_,k)=>[i,k])));
for(let s=0;s<all.length;s+=63){await p.evaluate(l=>{document.querySelector('#x').innerHTML=l.map(([i,k])=>{const g=D.b[i].pages[k];const u='q'+i+'_'+k;return `<div style="position:relative"><svg viewBox="0 0 1080 880" style="width:100%;overflow:hidden">${g.svg().replace(/id="([^"]+)"/g,`id="${u}$1"`).replace(/url\(#/g,'url(#'+u).replace(/href="#/g,'href="#'+u)}</svg><b style="position:absolute;left:2px;top:0;background:#fff;color:red">${i}.${k}</b></div>`}).join('')},all.slice(s,s+63));await p.screenshot({path:`${out}/alle${s/63}.jpg`,quality:80,type:'jpeg'});}
await b.close()})()
