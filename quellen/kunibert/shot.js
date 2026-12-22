const { chromium } = require('playwright');
const V={iL:[1194,834],iP:[834,1194],pL:[844,390],pP:[390,844],D:[1440,900]};
(async()=>{const [,,out,views,scenes,ms]=process.argv;const b=await chromium.launch();
await Promise.all(views.split(',').map(async v=>{const p=await b.newPage({viewport:{width:V[v][0],height:V[v][1]}});p.on('pageerror',e=>console.log(v,'ERR',e.message,e.stack.split('\n')[1]));p.on('console',m=>{if(m.type()=='error')console.log(v,m.text())});
for(const s of scenes.split(',')){await p.goto('http://localhost:8765/kunibert.html');await p.waitForTimeout(300);if(s!='home')await p.evaluate(s=>{home.greeted=true;go({sturm,giessen,hut,nacht,taco}[s])},s);await p.waitForTimeout(+ms||2600);await p.screenshot({path:`${out}/${v}-${s}.png`});}}));await b.close()})()
