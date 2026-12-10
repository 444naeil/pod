const OUT=require('../lib/harness').out(); /* 테스트용 사본을 만들고 산출물 폴더를 받음 */
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1600,height:1100}});
const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+OUT+'/test.html');await p.waitForTimeout(1500);
const t=p.locator('#stage [data-p="chars.0.tags"]');await t.click();await p.keyboard.press('End');await p.keyboard.type(' #새태그');await p.mouse.click(900,1050);await p.waitForTimeout(400);
console.log('saved',await p.evaluate(()=>__T.S.chars[0].tags),'spans',await p.evaluate(()=>document.querySelectorAll('#stage [data-p="chars.0.tags"] .tg1').length),errs);await b.close()})();
