const OUT=require('../lib/harness').out(); /* 테스트용 사본을 만들고 산출물 폴더를 받음 */
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:1440,height:900}});const errs=[];
const p=await ctx.newPage();p.on('pageerror',e=>errs.push(e.message));await p.goto('file://'+OUT+'/test.html');await p.waitForTimeout(1500);await p.evaluate(()=>{if(document.body.classList.contains('rpoff'))document.querySelector('#rpTog').click()});await p.waitForTimeout(300);/* 자료 구성 패널은 좁은 화면에서 접힌 채 시작 */
const cnt=()=>p.evaluate(()=>({ear:document.querySelectorAll('#sheet [data-accp=ear]').length,hand:document.querySelectorAll('#sheet [data-accp=hand]').length,one:document.querySelectorAll('#sheet .eh.one').length}));
console.log('start',await cnt());
await p.click('#layers [data-act=hideTog][data-v=hand]');await p.waitForTimeout(600);console.log('hand off',await cnt(),await p.evaluate(()=>__T.S.hide));
const el=await p.$('#sheet .eh');await el.screenshot({path:'ehs.png'});
await p.click('#layers [data-act=hideTog][data-v=ear]');await p.waitForTimeout(600);console.log('both off',await cnt());
// legacy eh flag
await p.evaluate(()=>{localStorage.clear()});const q=await ctx.newPage();
console.log(errs);await b.close()})();
