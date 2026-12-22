const { chromium } = require('playwright');
const V={iL:[1194,834],iP:[834,1194],pL:[844,390],pP:[390,844]};
(async()=>{const [,,out,v,s,ton]=process.argv;const b=await chromium.launch();const p=await b.newPage({viewport:{width:V[v][0],height:V[v][1]}});p.on('pageerror',e=>console.log(v,s,'ERR',e.message,e.stack.split('\n')[1]));
await p.goto('http://localhost:8765/kunibert.html');await p.waitForTimeout(200);await p.evaluate(([s,t])=>{if(!t)setTon(false);home.greeted=true;go({sturm,giessen,hut,nacht,taco}[s])},[s,ton]);
const t0=Date.now();let n=0,k=0;while(Date.now()-t0<75000){await p.waitForTimeout(700);const h=await p.evaluate(()=>{if($('#end').classList.contains('on'))return 'end';const h=scene.hint&&scene.hint();if(!h)return null;const a=px(h.at||h.from);return {a,b:h.to&&px(h.to)}});
if(h==='end')break;if(k%4==0&&k<48)await p.screenshot({path:`${out}/${v}-${s}-${String(k).padStart(2,'0')}.png`});k++;if(!h)continue;n++;
if(h.b&&n%2){await p.mouse.move(h.a.x,h.a.y);await p.mouse.down();await p.mouse.move(h.b.x,h.b.y,{steps:4});await p.mouse.up();}else await p.mouse.click(h.a.x,h.a.y);}
await p.waitForTimeout(500);await p.screenshot({path:`${out}/${v}-${s}-zz.png`});console.log(v,s,'taps',n,((Date.now()-t0)/1000).toFixed(0)+'s',await p.evaluate(()=>[$('#end').classList.contains('on'),list.length,$('#fx').children.length,timers.size].join()));await b.close()})()
