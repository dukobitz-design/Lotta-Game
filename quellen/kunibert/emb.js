const { chromium } = require('playwright');(async()=>{const b=await chromium.launch();const c=await b.newContext({viewport:{width:1194,height:834},hasTouch:true});const p=await c.newPage();p.on('pageerror',e=>console.log('ERR',e.message));await p.goto('http://localhost:8765/');await p.waitForTimeout(700);
await p.click('.t-kuni',{force:true});await p.waitForTimeout(2200);const f=p.frames().find(f=>/kunibert/.test(f.url()));
await f.click('.g:nth-child(1)',{force:true});await p.waitForTimeout(1500);
await p.setViewportSize({width:834,height:1194});await p.waitForTimeout(700);await p.screenshot({path:'bu/e1.png'});
await f.click('#bTon',{force:true});await p.waitForTimeout(200);console.log('Ton aus auch bei Lotta:',await p.evaluate(()=>soundOn));await f.click('#bTon',{force:true});
await f.click('#bHome',{force:true});await p.waitForTimeout(800);
const r=await (await f.$('#bRad')).boundingBox();await p.mouse.move(r.x+30,r.y+30);await p.mouse.down();await p.waitForTimeout(3200);await p.mouse.up();await p.waitForTimeout(300);await p.screenshot({path:'bu/e2.png'});console.log('eltern',await f.evaluate(()=>$('#eltern').className));await f.click('#oOk');
await p.setViewportSize({width:390,height:844});await p.waitForTimeout(400);await p.mouse.move(360,34);await p.mouse.down();await p.waitForTimeout(3200);await p.mouse.up();await p.waitForTimeout(300);await p.screenshot({path:'bu/e3.png'});await f.click('#oOk');
await f.click('#bHome',{force:true}).catch(()=>{});await p.waitForTimeout(1800);console.log(await p.evaluate(()=>[currentScreen,document.querySelectorAll('iframe').length].join()));await b.close()})()
