const OUT=require('../lib/harness').out(); /* 테스트용 사본을 만들고 산출물 폴더를 받음 */
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:1440,height:900}});const errs=[];
const p=await ctx.newPage();p.on('pageerror',e=>errs.push(e.message));await p.goto('file://'+OUT+'/test.html');await p.waitForTimeout(1500);
for(const lay of ['auto','rows']){
await p.evaluate(L=>{const S=__T.S;S.layout=L;S.rels[0].text='어디서 맞고 다니지나 마셔,';S.rels[1].text='봐주는 거야, 너니까!';__T.renderAll();__T.commit()},lay);await p.waitForTimeout(800);
const r=await p.evaluate(()=>[...document.querySelectorAll('#sheet .arr .pl')].map(e=>({sh:e.scrollHeight,ch:e.clientHeight,t:e.textContent})));console.log(lay,JSON.stringify(r));
const el=await p.$('#sheet .rels');if(el){await el.scrollIntoViewIfNeeded();await el.screenshot({path:`rlw_${lay}.png`})}}
// long 3-line text
await p.evaluate(()=>{const S=__T.S;S.layout='auto';S.rels[0].text='어디서 맞고 다니지나 마셔, 정말로 걱정되니까 그러는 거야 알지';__T.renderAll();__T.commit()});await p.waitForTimeout(800);
console.log('long',JSON.stringify(await p.evaluate(()=>[...document.querySelectorAll('#sheet .arr .pl')].map(e=>({sh:e.scrollHeight,ch:e.clientHeight})))));
const el=await p.$('#sheet .rels');await el.screenshot({path:'rlw_long.png'});
// card memo
await p.waitForTimeout(1200);await p.evaluate(()=>__T.act('docs',{dataset:{}}));await p.waitForTimeout(800);
await p.click('.sl:not(.new) [data-act=docEdit]');await p.waitForTimeout(400);await p.fill('.de-t','새 이름');await p.fill('.de-m','3월 20일 마감\n○○님 의뢰');await p.click('[data-act=docEditSave]');await p.waitForTimeout(1200);
console.log('title',await p.evaluate(()=>__T.S.title),await p.textContent('.sl:not(.new) .mm2'));await p.screenshot({path:'rlw_card.png'});
await p.reload();await p.waitForTimeout(1500);await p.evaluate(()=>__T.act('docs',{dataset:{}}));await p.waitForTimeout(800);console.log('after reload',await p.textContent('.sl:not(.new) .mm2'));
console.log(errs);await b.close()})();
