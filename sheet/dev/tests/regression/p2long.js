const OUT=require('../lib/harness').out(); /* 테스트용 사본을 만들고 산출물 폴더를 받음 */
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const pages=[];const errs=[];
for(let i=0;i<2;i++){const ctx=await b.newContext({viewport:{width:1500,height:1000}});const p=await ctx.newPage();p.on('pageerror',e=>errs.push(i+':'+e.message));p.on('console',m=>{if(m.type()==='error')errs.push(i+' console:'+m.text().slice(0,150))});
 await p.goto('file://'+OUT+'/test.html');await p.waitForTimeout(900);pages.push(p)}
const [A,B]=pages;
await A.evaluate(()=>{const c=document.createElement('canvas');c.width=400;c.height=400;const x=c.getContext('2d');for(let i=0;i<4000;i++){x.fillStyle='#'+(Math.random()*0xffffff|0).toString(16).padStart(6,'0');x.fillRect(Math.random()*400,Math.random()*400,8,8)}__T.IM['imgT1']={id:'imgT1',src:c.toDataURL('image/png'),w:400,h:400,alpha:true};__T.S.chars[0].images[0].img='imgT1';__T.commit()});
console.log('btn',await A.isVisible('#coBtn'));
await A.click('#coBtn');await A.click('[data-act=coCreate]');
for(let t=0;t<40&&!(await A.evaluate(()=>__T.CO.code&&__T.CO.ready));t++)await A.waitForTimeout(500);
const code=await A.evaluate(()=>__T.CO.code);console.log('code',code,await A.evaluate(()=>__T.CO.err));
await A.click('[data-act=modalClose]');
await B.click('#coBtn');await B.fill('#coIn',code);await B.click('[data-act=coJoin]');
for(let t=0;t<40&&!(await B.evaluate(()=>__T.CO.ready));t++)await B.waitForTimeout(500);
await B.waitForTimeout(3000);
console.log('B ready',await B.evaluate(()=>[__T.CO.ready,__T.CO.err,__T.CO.peers]),'A peers',await A.textContent('#coBtn'));
console.log('B img',await B.evaluate(()=>__T.IM.imgT1&&__T.IM.imgT1.src.length));
await A.evaluate(()=>{__T.setP('chars.0.name','에이');__T.commit()});await B.evaluate(()=>{__T.setP('chars.1.name','비이');__T.commit()});await A.waitForTimeout(3000);
console.log('A',await A.evaluate(()=>__T.S.chars.map(c=>c.name)),'B',await B.evaluate(()=>__T.S.chars.map(c=>c.name)));
// host leaves: B should take over
await A.close();await B.waitForTimeout(1000);await B.evaluate(()=>{__T.setP("chars.1.name","비혼자");__T.commit()});await B.waitForTimeout(16000);console.log('after A gone',await B.evaluate(()=>[__T.CO.err,__T.CO.fb.host,__T.CO.fb.live]));

// A comes back (new page same context storage)
const A2=await A.context().newPage();A2.on('pageerror',e=>errs.push('A2:'+e.message));await A2.goto('file://'+OUT+'/test.html');
await A2.evaluate(()=>{});await A2.waitForTimeout(50000);
console.log('A2',await A2.evaluate(()=>[__T.CO.code,__T.CO.err,__T.CO.fb&&__T.CO.fb.host,__T.S.chars.map(c=>c.name)]),'B',await B.evaluate(()=>__T.S.chars.map(c=>c.name)));
console.log('errs',errs.slice(0,8));await b.close()})();
