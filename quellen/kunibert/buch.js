const { chromium } = require('playwright');
const V={iL:[1194,834],iP:[834,1194],iS:[1024,768],pL:[844,390],pP:[390,844],D:[1440,900]};
(async()=>{const [,,out,views,list]=process.argv;const b=await chromium.launch();
await Promise.all(views.split(',').map(async v=>{const p=await b.newPage({viewport:{width:V[v][0],height:V[v][1]}});p.on('pageerror',e=>console.log(v,'ERR',e.message,e.stack.split('\n')[1]));p.on('console',m=>{if(m.type()=='error')console.log(v,m.text())});
await p.goto('http://localhost:8765/kunibert.html');await p.waitForTimeout(500);
for(const s of list.split(',')){ if(s=='home'){await p.waitForTimeout(1500);} else if(s=='regal') {await p.evaluate(()=>{home.greeted=true;Buch.auf()});await p.waitForTimeout(900);} else {const [i,k]=s.split('.');await p.evaluate(([i,k])=>{if(!Buch.on)Buch.auf();mem.set('buch.'+Buch.data().b[i].id,+k);Buch.open(+i)},[i,k]);await p.waitForTimeout(1300);
 const o=await p.evaluate(()=>{const t=document.querySelector('.tx');return [t.querySelector('.ti').style.fontSize,t.classList.contains('roll')].join()});console.log(v,s,o);}
await p.screenshot({path:`${out}/${v}-${s}.png`});}}));await b.close()})()
