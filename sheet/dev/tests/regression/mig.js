const OUT=require('../lib/harness').out(); /* 테스트용 사본을 만들고 산출물 폴더를 받음 */
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const ctx=await b.newContext();const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+OUT+'/test.html');await p.waitForTimeout(1200);
// wipe metas & write a legacy doc
await p.evaluate(async()=>{const S=JSON.parse(JSON.stringify(__T.S));S.title='예전 자료';S.sample=false;await new Promise(r=>{const q=indexedDB.open('commission-sheet',1);q.onsuccess=()=>{const db=q.result;const t=db.transaction('kv','readwrite');const os=t.objectStore('kv');os.clear();os.put({S,IM:{},FONTS:{}},'doc-v2');t.oncomplete=r}})});
await p.goto('file://'+OUT+'/test.html');await p.waitForTimeout(1500);
console.log(await p.evaluate(()=>({t:__T.S.title,h:location.hash})),errs);await b.close()})();
