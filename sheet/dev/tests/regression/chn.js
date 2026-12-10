const OUT=require('../lib/harness').out(); /* 테스트용 사본을 만들고 산출물 폴더를 받음 */
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:1400,height:950}});const errs=[];
const p=await ctx.newPage();p.on('pageerror',e=>errs.push(e.message));await p.goto('file://'+OUT+'/test.html');await p.waitForTimeout(1500);
await p.evaluate(()=>__T.act('chrLib',{dataset:{}}));await p.waitForTimeout(500);
await p.click('.chs button >> nth=0');await p.waitForTimeout(500);await p.click('.chs button >> nth=1');await p.waitForTimeout(800);
await p.click('.chg .sl >> nth=1 >> .ck');await p.waitForTimeout(400);await p.click('.chg .sl >> nth=0 >> .ck');await p.waitForTimeout(400);
await p.screenshot({path:'chn.png'});
const [np]=await Promise.all([ctx.waitForEvent('page'),p.click('[data-act=chrNew]')]);np.on('pageerror',e=>errs.push(e.message));await np.waitForTimeout(2000);
console.log(await np.evaluate(()=>[__T.S.title,__T.S.chars.map(c=>c.label+c.name+c.theme).join(',')]));
console.log(errs);await b.close()})();
