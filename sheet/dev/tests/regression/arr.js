const OUT=require('../lib/harness').out(); /* 테스트용 사본을 만들고 산출물 폴더를 받음 */
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1500,height:1100}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+OUT+'/test.html');await p.waitForTimeout(900);
await p.evaluate(()=>{document.addEventListener('toggle',()=>{},true)});await p.addStyleTag({content:'.arrd>*{display:revert}'});await p.evaluate(()=>{const o=new MutationObserver(()=>document.querySelectorAll('details.arrd:not([open])').forEach(d=>d.open=true));o.observe(document.body,{subtree:true,childList:true});document.querySelectorAll('details.arrd').forEach(d=>d.open=true)});
console.log(await p.evaluate(()=>({n:__T.S.chars.length,lay:__T.S.layout,arr:__T.S.arr})));
await p.evaluate(()=>{__T.setTab('doc');__T.S.layout='rows';__T.renderAll()});await p.waitForTimeout(300);
console.log('rows in panel',await p.$$eval('.aro',e=>e.length));
for(const name of ['디테일 컷','색상표']){const rows=await p.$$('.aro');for(const r of rows){const t=await r.$eval('.an',e=>e.textContent);if(t===name){await (await r.$('button[data-v="side"]')).click();await p.waitForTimeout(250);break}}}
console.log(await p.evaluate(()=>JSON.stringify(__T.S.arr)));
console.log('side has det/ctab',await p.$$eval('#sheet .side .det, #sheet .side .ctab',e=>e.length));
await (await p.$('#sheet .cu')).screenshot({path:'arr_rows.png'});
await p.evaluate(()=>{__T.S.layout='mirror';__T.renderAll()});await p.waitForTimeout(500);
await (await p.$('#sheet')).screenshot({path:'arr_mirror.png'});
await p.evaluate(()=>{__T.S.layout='columns';__T.renderAll()});await p.waitForTimeout(500);
await (await p.$('#sheet')).screenshot({path:'arr_cols.png'});
await p.click('[data-act="arrReset"]');await p.waitForTimeout(200);console.log('reset',await p.evaluate(()=>__T.S.arr));
await p.evaluate(()=>__T.undo());await p.waitForTimeout(200);console.log('undo restores',await p.evaluate(()=>!!__T.S.arr));
console.log(errs);await b.close()})();
