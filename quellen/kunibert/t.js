const { chromium } = require('playwright');
(async()=>{const b=await chromium.launch();const V=[1194,834];const out=process.argv[2];
const p=await b.newPage({viewport:{width:V[0],height:V[1]},hasTouch:true});p.on('pageerror',e=>console.log('ERR',e.message,e.stack.split('\n')[1]));
await p.goto('http://localhost:8765/index.html');await p.waitForTimeout(900);await p.screenshot({path:out+'/lotta-home.png'});
await p.click('.t-buch',{force:true,timeout:4000});await p.waitForTimeout(2500);const f=p.frames().find(f=>/kunibert/.test(f.url()));await p.screenshot({path:out+'/lotta-regal.png'});console.log(f.url(),await f.evaluate(()=>Buch.on));
await f.evaluate(()=>{opt.rate=9;setTon(false)});
await f.click('.bk:nth-child(9)',{force:true,timeout:4000});await p.waitForTimeout(1500);
let st=()=>f.evaluate(()=>[document.querySelector('.weg').style.getPropertyValue('--i'),document.querySelectorAll('.sh').length,document.querySelector('.sh .jetzt')?.textContent.slice(0,30),$('#lNext').classList.contains('puls'),document.querySelector('.reg').offsetParent&&getComputedStyle(document.querySelector('.reg')).visibility].join(' | '));
console.log('auf',await st());
// wischen
const sw=async(x0,x1)=>{await p.mouse.move(x0,400);await p.mouse.down();await p.mouse.move((x0+x1)/2,402,{steps:3});await p.mouse.move(x1,404,{steps:3});await p.mouse.up();await p.waitForTimeout(900)};
await sw(600,200);console.log('wisch vor',await st());await sw(200,600);console.log('wisch zurück',await st());await sw(400,370);console.log('zu kurz',await st());
await p.mouse.click(350,560);await p.waitForTimeout(250);await p.screenshot({path:out+'/hopp.png'});console.log('hopp',await f.evaluate(()=>document.querySelectorAll('.hopp').length));
for(let i=0;i<10;i++){await f.click('#lNext',{force:true});await p.waitForTimeout(700)}console.log('ende',await st());
await p.waitForTimeout(12000);console.log('fertig',await st());await p.screenshot({path:out+'/ende.png'});
await f.click('#lNext',{force:true});await p.waitForTimeout(700);console.log('regal',await st(),await f.evaluate(()=>[...document.querySelectorAll('.fertig,.offen')].map(e=>e.className).join()));
await p.setViewportSize({width:834,height:1194});await p.waitForTimeout(500);await f.click('#deko',{force:true,timeout:4000});await p.waitForTimeout(100);await p.screenshot({path:out+'/dreh.png'});
await f.click('.bk:nth-child(2)',{force:true,timeout:4000});await p.waitForTimeout(800);await p.setViewportSize({width:1194,height:834});await p.waitForTimeout(500);await p.screenshot({path:out+'/dreh2.png'});
await f.click('#lHome',{force:true,timeout:4000});await p.waitForTimeout(500);await f.click('#lHome',{force:true,timeout:4000}).catch(()=>{});await p.waitForTimeout(1500);console.log('heim',await p.evaluate(()=>[currentScreen,document.querySelectorAll('iframe').length].join()));
await p.click('.t-kuni',{force:true,timeout:4000});await p.waitForTimeout(2000);const g=p.frames().find(f=>/kunibert/.test(f.url()));console.log(g.url(),await g.evaluate(()=>Buch.on));await g.click('.g.buch',{force:true,timeout:4000});await p.waitForTimeout(500);await g.click('#lHome',{force:true,timeout:4000});await p.waitForTimeout(500);console.log('zurück bei Kunibert',await g.evaluate(()=>[Buch.on,scene===home].join()));
await b.close()})()
