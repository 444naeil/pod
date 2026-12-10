const OUT=require('../lib/harness').out(); /* 테스트용 사본을 만들고 산출물 폴더를 받음 */
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1500,height:1100}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+OUT+'/test.html');await p.waitForTimeout(900);
await p.evaluate(()=>{__T.setTab('doc');__T.renderAll()});await p.waitForTimeout(400);
await p.click('[data-act="tGm"][data-v="1"]');await p.waitForTimeout(300);
console.log('gs',await p.evaluate(()=>JSON.stringify(__T.S.tst)));
await p.click('[data-act="tGs"][data-v="add"]');await p.waitForTimeout(300);
await p.click('[data-act="tPre"][data-k="2"]');await p.waitForTimeout(1500);
console.log('after preset',await p.evaluate(()=>[__T.S.tfont,JSON.stringify(__T.S.tst)]));
console.log('title spans',await p.$$eval('#sheet .sh-title span[style]',e=>e.map(x=>x.style.color).join(' | ')));
await p.evaluate(()=>{__T.setZ(1);__T.fitZoom()});await p.waitForTimeout(800);await (await p.$('#sheet .mtt .sh-title')).screenshot({path:'tg_title.png'});
const tz=await p.$('.tdz');await tz.screenshot({path:'tg_panel.png'});
// export capture check
await p.evaluate(()=>__T.act('view',{dataset:{v:'clean'}}));await p.waitForTimeout(600);
console.log(errs);await b.close()})();
