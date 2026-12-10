const OUT=require('../lib/harness').out(); /* 테스트용 사본을 만들고 산출물 폴더를 받음 */
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const pages=[];const errs=[];
for(let i=0;i<2;i++){const ctx=await b.newContext({viewport:{width:1500,height:1000}});const p=await ctx.newPage();p.on('pageerror',e=>errs.push(i+':'+e.message));
 await p.goto('file://'+OUT+'/test.html');await p.waitForTimeout(900);await p.evaluate(()=>document.querySelectorAll('.modal').forEach(m=>m.hidden=true));pages.push(p)}
const [A,B]=pages;
await A.click('#coBtn');await A.click('[data-act=coCreate]');for(let t=0;t<40&&!(await A.evaluate(()=>__T.CO.code&&__T.CO.ready));t++)await A.waitForTimeout(500);
const code=await A.evaluate(()=>__T.CO.code);await A.click('[data-act=modalClose]');
await B.click('#coBtn');await B.fill('#coIn',code);await B.click('[data-act=coJoin]');for(let t=0;t<40&&!(await B.evaluate(()=>__T.CO.ready));t++)await B.waitForTimeout(500);await B.waitForTimeout(2000);await B.click('[data-act=modalClose]').catch(()=>{});
// B: click into first text input in the panel and leave the cursor there
await B.evaluate(()=>{__T.setTab(0);__T.renderAll()});await B.waitForTimeout(300);
const inp=await B.$('#pbody input[type=text], #pbody input:not([type]), #pbody textarea');await inp.click();
const sheetTxt=p=>p.evaluate(()=>document.getElementById('sheet').innerText);
await A.evaluate(()=>{__T.setP('chars.1.name','상대가바꾼이름');__T.renderAll();__T.commit()});await A.waitForTimeout(4000);
console.log('B data',await B.evaluate(()=>__T.S.chars[1].name),'B sheet shows',(await sheetTxt(B)).includes('상대가바꾼이름'));
await A.evaluate(()=>{__T.setP('chars.0.name','같은탭변경');__T.renderAll();__T.commit()});await A.waitForTimeout(4000);
console.log('same tab: B data',await B.evaluate(()=>__T.S.chars[0].name),'sheet',(await sheetTxt(B)).includes('같은탭변경'),'panel',await B.evaluate(()=>[...document.querySelectorAll('#pbody input')].some(e=>e.value==='같은탭변경')));
console.log('focused',await B.evaluate(()=>document.activeElement.dataset.p));
await inp.type('내가치는중');await A.evaluate(()=>{__T.setP('chars.0.name','또바꿈');__T.S.chars[0].label='Z';__T.renderAll();__T.commit()});await A.waitForTimeout(3500);
console.log('my box kept',await inp.evaluate(e=>e.value));await B.click('#sheet');await B.waitForTimeout(1500);console.log('after leaving box: panel rebuilt',await B.evaluate(()=>!!document.querySelector('#pbody input')));
console.log('errs',errs);await b.close()})();
