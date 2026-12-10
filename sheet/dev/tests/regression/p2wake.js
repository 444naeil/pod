const OUT=require('../lib/harness').out(); /* 테스트용 사본을 만들고 산출물 폴더를 받음 */
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const pages=[];const errs=[];
for(let i=0;i<2;i++){const ctx=await b.newContext({viewport:{width:1500,height:1000}});const p=await ctx.newPage();p.on('pageerror',e=>errs.push(i+':'+e.message));
 await p.goto('file://'+OUT+'/test.html');await p.waitForTimeout(900);await p.evaluate(()=>document.querySelectorAll('.modal').forEach(m=>m.hidden=true));pages.push(p)}
const [A,B]=pages;
await A.click('#coBtn');await A.click('[data-act=coCreate]');for(let t=0;t<40&&!(await A.evaluate(()=>__T.CO.code&&__T.CO.ready));t++)await A.waitForTimeout(500);
const code=await A.evaluate(()=>__T.CO.code);await A.click('[data-act=modalClose]');
await B.click('#coBtn');await B.fill('#coIn',code);await B.click('[data-act=coJoin]');for(let t=0;t<40&&!(await B.evaluate(()=>__T.CO.ready));t++)await B.waitForTimeout(500);await B.waitForTimeout(1500);
const sheet=(p,t)=>p.evaluate(t=>document.getElementById('sheet').innerText.includes(t),t);
// 1) messages lost while asleep, link itself still alive
await B.evaluate(()=>{const X=__T.CO.fb;X._on=X.hc.listeners?X.hc.listeners('data'):null;X.hc.removeAllListeners('data');window.__drop=1});
await A.evaluate(()=>{__T.setP('chars.1.name','자는동안1');__T.renderAll();__T.commit()});await A.waitForTimeout(2500);
console.log('asleep sees',await sheet(B,'자는동안1'));
await B.evaluate(()=>{const X=__T.CO.fb;(X._on||[]).forEach(f=>X.hc.on('data',f));document.dispatchEvent(new Event('visibilitychange'))});await B.waitForTimeout(2500);
console.log('1 woke (link alive) sees',await sheet(B,'자는동안1'));
// 2) link dead silently
await B.evaluate(()=>{const X=__T.CO.fb;X.hc.removeAllListeners('data');X.hc.send=()=>{}});
await A.evaluate(()=>{__T.setP('chars.1.name','자는동안2');__T.renderAll();__T.commit()});await A.waitForTimeout(2000);
const t0=Date.now();await B.evaluate(()=>document.dispatchEvent(new Event('visibilitychange')));
let ok=false;for(let t=0;t<40&&!ok;t++){await B.waitForTimeout(500);ok=await sheet(B,'자는동안2')}
console.log('2 woke (link dead) sees',ok,'after',Math.round((Date.now()-t0)/1000)+'s');
// and B edit reaches A after
await B.evaluate(()=>{__T.setP('chars.0.name','깨서고침');__T.renderAll();__T.commit()});await B.waitForTimeout(4000);console.log('A sees B',await sheet(A,'깨서고침'));
console.log('errs',errs);await b.close()})();
