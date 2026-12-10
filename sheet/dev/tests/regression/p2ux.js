const OUT=require('../lib/harness').out(); /* 테스트용 사본을 만들고 산출물 폴더를 받음 */
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const errs=[];const mk=async(i,q='')=>{const ctx=await b.newContext({viewport:{width:1500,height:1000}});const p=await ctx.newPage();p.on('pageerror',e=>errs.push(i+':'+e.message));await p.goto('file://'+OUT+'/test.html'+q);await p.waitForTimeout(900);return p};
const A=await mk('A');
await A.click('#coBtn');await A.click('[data-act=coCreate]');for(let t=0;t<40&&!(await A.evaluate(()=>__T.CO.ready));t++)await A.waitForTimeout(500);
const code=await A.evaluate(()=>__T.CO.code);await A.screenshot({path:'ux_a_modal.png',clip:await (await A.$('#com .box')).boundingBox()});
await A.click('[data-act=modalClose]');
const B=await mk('B','?join='+code);
console.log('B modal open',await B.isVisible('#com'),'prefill',await B.inputValue('#coIn'),'url',B.url().includes('join'));
await B.click('[data-act=coJoin]');for(let t=0;t<40&&!(await B.evaluate(()=>__T.CO.ready));t++)await B.waitForTimeout(500);
await B.evaluate(()=>__T.act('tab',{dataset:{a:'1'}}));await B.waitForTimeout(2500);
console.log('A sees',await A.evaluate(()=>JSON.stringify(__T.CO.who)),'dot on tab1',await A.evaluate(()=>!!document.querySelector('#tabs .tb[data-a="1"] .pdot')));
console.log('B sees',await B.evaluate(()=>JSON.stringify(__T.CO.who)));
await B.screenshot({path:'ux_b_modal.png',clip:await (await B.$('#com .box')).boundingBox()});await B.click('[data-act=modalClose]');
// typing protection: B focuses its char name in the sheet, A edits other char
await B.evaluate(()=>{const e=document.querySelector('#stage [data-p="chars.1.name"]');e.focus();document.getSelection().collapse(e,1)});
await A.evaluate(()=>{__T.setP('chars.0.name','에이에이');__T.commit()});await B.waitForTimeout(2500);
console.log('B still focused',await B.evaluate(()=>document.activeElement&&document.activeElement.dataset.p),'B S name0',await B.evaluate(()=>__T.S.chars[0].name),'B dom name0',await B.evaluate(()=>document.querySelector('#stage [data-p="chars.0.name"]').textContent));
await B.evaluate(()=>document.activeElement.blur());await B.waitForTimeout(500);console.log('after blur dom',await B.evaluate(()=>document.querySelector('#stage [data-p="chars.0.name"]').textContent));
await (await A.$('#coBtn')).screenshot({path:'ux_btn.png'});await (await A.$('#tabs')).screenshot({path:'ux_tabs.png'});
console.log('errs',errs);await b.close()})();
