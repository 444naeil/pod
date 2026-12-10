const OUT=require('../lib/harness').out(); /* 테스트용 사본을 만들고 산출물 폴더를 받음 */
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1500,height:1000}});
const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+OUT+'/test.html');await p.waitForTimeout(1500);
const ces=p.locator('#stage .ce');const n=await ces.count();
for(let i=0;i<Math.min(n,12);i+=3){const c=ces.nth(i);await c.scrollIntoViewIfNeeded();await c.click();await p.keyboard.type('가');
  // click a different ce, then a panel button, then undo shortcut
  await ces.nth(i+1).click().catch(()=>{});await p.keyboard.type('나');await p.click('#vClean');await p.waitForTimeout(150);await p.click('#vEdit');await p.waitForTimeout(150)}
await p.locator('#stage .ce').first().click();await p.keyboard.type('x');await p.keyboard.press('Control+z');await p.waitForTimeout(300);
console.log('box',await p.evaluate(()=>(document.getElementById('errbox')||{}).textContent||'none'),'errs',errs);await b.close()})();
