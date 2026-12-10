const OUT=require('../lib/harness').out(); /* 테스트용 사본을 만들고 산출물 폴더를 받음 */
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:1500,height:1000}});const p=await ctx.newPage();
p.on('pageerror',e=>console.log('PAGEERR',e.message));
await p.goto('file://'+OUT+'/test.html');await p.waitForTimeout(1500);
await p.evaluate(()=>{__T.act('arrHalf',{dataset:{k:'3'}});__T.S.chars[0].name='보존확인';__T.renderAll();__T.commit()});await p.waitForTimeout(2500);
console.log('arr',await p.evaluate(()=>JSON.stringify(__T.S.arr).slice(0,80)));
await p.reload();await p.waitForTimeout(2500);
console.log(await p.evaluate(()=>({box:(document.getElementById('errbox')||{}).textContent||'none',name:__T.S.chars[0].name,arr:!!__T.S.arr,st:document.getElementById('svst')?.textContent})));
await b.close()})();
