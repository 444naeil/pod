const OUT=require('../lib/harness').out(); /* 테스트용 사본을 만들고 산출물 폴더를 받음 */
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1500,height:1000}});
const errs=[];p.on('pageerror',e=>errs.push('PE '+e.message));p.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
await p.goto('file://'+OUT+'/test.html');await p.waitForTimeout(1000);
console.log('over marks',await p.$$eval('#sheet .over',e=>e.map(x=>x.className)));
await p.click('.cu[data-ci="1"] [data-accp=hand]');await p.waitForTimeout(200);
await p.click('#spop [data-act=accTog][data-v=rg]');await p.waitForTimeout(150);
await p.click('#spop [data-act=accSide][data-v=L]');await p.click('#spop [data-act=accSet][data-f=glove][data-v=half]');await p.waitForTimeout(150);
await p.click('#spop [data-act=accSet][data-f=nail][data-v="#e5484d"]');await p.waitForTimeout(150);
console.log(await p.evaluate(()=>JSON.stringify(__T.S.chars[1].acc)));
await p.screenshot({path:'pop1.png'});
await p.evaluate(()=>document.querySelector('#spop').scrollTop=600);await p.screenshot({path:'pop2.png'});
await p.mouse.click(1400,950);
await p.click('.cu[data-ci="0"] [data-accp=ear]');await p.waitForTimeout(200);await p.screenshot({path:'pop3.png'});
console.log(errs.join('\n')||'no errors');await b.close()})();
