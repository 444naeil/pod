const OUT=require('../lib/harness').out(); /* 테스트용 사본을 만들고 산출물 폴더를 받음 */
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:1440,height:900},acceptDownloads:true});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push('PE '+e.message));p.on('console',m=>m.type()==='error'&&errs.push(m.text()));
let dl=0;p.on('download',async d=>{dl++;await d.saveAs(OUT+'/n12_out_'+dl+(d.suggestedFilename().endsWith('.json')?'.json':'.png'))});
await p.goto('file://'+OUT+'/test.html');await p.waitForTimeout(800);
// ---- height compare
console.log('hcmp',await p.$$eval('#sheet .hcmp',e=>e.length),await p.$eval('#sheet .hcmp .hch',e=>e.textContent).catch(()=>'-'));
// ---- partial styling: select part of the must text
const must=await p.$('#sheet .ce[data-p="chars.0.must"]');await must.scrollIntoViewIfNeeded();
await p.evaluate(()=>{const el=document.querySelector('#sheet .ce[data-p="chars.0.must"]');el.focus();const t=el.firstChild;const r=document.createRange();r.setStart(t,0);r.setEnd(t,6);const s=getSelection();s.removeAllRanges();s.addRange(r)});
await p.waitForTimeout(250);console.log('bar',await p.$eval('#fmtbar',e=>!e.hidden));
await p.click('#fmtbar [data-f=w]');await p.click('#fmtbar [data-f=c][data-c="#e5484d"]');await p.click('#fmtbar [data-f="z+"]');await p.waitForTimeout(200);
console.log('fmt',await p.evaluate(()=>JSON.stringify(__T.S.fmt)));
// typing before the styled part shifts the range
await p.evaluate(()=>{const el=document.querySelector('#sheet .ce[data-p="chars.0.must"]');const s=getSelection();const r=document.createRange();r.setStart(el,0);r.collapse(true);s.removeAllRanges();s.addRange(r)});
await p.keyboard.type('★ ');await p.waitForTimeout(200);
console.log('after type',await p.evaluate(()=>JSON.stringify(__T.S.fmt)),await p.evaluate(()=>__T.S.chars[0].must.slice(0,12)));
await p.mouse.click(5,450);await p.waitForTimeout(300);
console.log('spans',await p.$$eval('#sheet .ce[data-p="chars.0.must"] .fx',e=>e.map(x=>x.textContent+'|'+x.getAttribute('style'))));
// ---- work type
const wb=await p.$('#sheet [data-act=pop][data-k=work]');console.log('work btn',!!wb);await wb.click();await p.waitForTimeout(200);
await p.click('#spop [data-act=workK][data-v="2차"]');await p.waitForTimeout(200);
console.log('work',await p.evaluate(()=>JSON.stringify(__T.S.work)),await p.$$eval('#spop [data-p="work.o"]',e=>e.length));
await p.click('#spop .pclose');await p.waitForTimeout(200);
await p.evaluate(()=>{__T.S.ex.range='all'});await p.click('#saveBtn');await p.waitForTimeout(800);const exp=await p.$('#expop:not([hidden]) [data-act=saveImg]');if(exp){await exp.click();await p.waitForTimeout(600)}
console.log('blocked',dl===0,await p.$eval('#spop',e=>!e.hidden));
await p.fill('#spop [data-p="work.o"]','원작이름');await p.keyboard.press('Tab');await p.waitForTimeout(300);await p.click('#spop .pclose').catch(()=>{});
console.log('chip',await p.$eval('#sheet .sh-work',e=>e.innerText.replace(/\n/g,' ')));
// ---- radius
await p.click('#tabs [data-act=tab][data-a="doc"]').catch(()=>{});await p.waitForTimeout(200);
const more=await p.$('#pbody details[data-d=more] summary');if(more){await more.click();await p.waitForTimeout(200)}
await p.$eval('#pbody [data-rad]',e=>{e.value=4;e.dispatchEvent(new Event('input',{bubbles:true}))});await p.waitForTimeout(300);
console.log('rad',await p.evaluate(()=>__T.S.rad),await p.$eval('#sheet .slot',e=>getComputedStyle(e).borderTopLeftRadius));
// ---- text / box stickers
await p.click('.cmdbar [data-act=stkText]');await p.waitForTimeout(300);await p.keyboard.type('여기 꼭 봐 주세요');await p.waitForTimeout(300);
await p.click('.cmdbar [data-act=stkBox]');await p.waitForTimeout(300);await p.keyboard.type('메모 칸');await p.waitForTimeout(300);
await p.click('#sheet .stk.on [data-act=stkBg]');await p.click('#sheet .stk.on [data-act=stkFs][data-d="2"]');await p.waitForTimeout(200);
console.log('stk',await p.evaluate(()=>JSON.stringify(__T.S.stickers.map(k=>[k.type,k.text,k.bg,k.bd,k.fs]))));
// drag the box
const bx=await (await p.$('#sheet .stk.on')).boundingBox();const before=await p.evaluate(()=>[__T.S.stickers.at(-1).x,__T.S.stickers.at(-1).y]);
await p.mouse.move(bx.x+4,bx.y+4);await p.mouse.down();await p.mouse.move(bx.x+64,bx.y+34,{steps:5});await p.mouse.up();await p.waitForTimeout(200);
console.log('moved',before,await p.evaluate(()=>[__T.S.stickers.at(-1).x,__T.S.stickers.at(-1).y]));
await p.keyboard.press('Escape');await p.mouse.click(5,450);await p.waitForTimeout(200);
// ---- eyedropper on sheet chips
console.log('pick btns',await p.$$eval('#sheet .crw [data-act=pick]',e=>e.length));
// ---- clean view and export
await p.click('#vClean');await p.waitForTimeout(400);console.log('clean: stk',await p.$$eval('#sheet .stk.txt',e=>e.length),'fx',await p.$$eval('#sheet .fx',e=>e.length),'work',await p.$$eval('#sheet .sh-work',e=>e.length));
console.log('anc',await p.evaluate(()=>JSON.stringify(__T.S.stickers.map(k=>[k.anc,k.ax,k.ay,k.x,k.y]))));console.log('stkpos',await p.evaluate(()=>{const q=document.querySelector('#sheet').getBoundingClientRect();return [...document.querySelectorAll('#sheet .stk.txt')].map(e=>{const r=e.getBoundingClientRect();return [Math.round(r.left-q.left),Math.round(r.top-q.top),Math.round(r.width),Math.round(r.height),getComputedStyle(e).display,getComputedStyle(e).visibility]}).concat([[q.width,q.height]])}));await (await p.$('#sheet')).screenshot({path:'n12_clean.png'});await p.click('#vEdit');
await p.click('#saveBtn');await p.waitForTimeout(600);const exp2=await p.$('#expop:not([hidden]) [data-act=saveImg]');if(exp2)await exp2.click();for(let t=0;t<40&&!dl;t++)await p.waitForTimeout(300);await p.waitForTimeout(800);console.log('exported',dl);
// save/load JSON roundtrip keeps fmt, work, rad, txt stickers
const before2=await p.evaluate(()=>JSON.stringify([__T.S.fmt,__T.S.work,__T.S.rad,__T.S.stickers.map(k=>k.text)]));
await p.reload();await p.waitForTimeout(1200);const after2=await p.evaluate(()=>JSON.stringify([__T.S.fmt,__T.S.work,__T.S.rad,__T.S.stickers.map(k=>k.text)]));console.log('reload same',before2===after2);
console.log('errs',errs);await b.close()})();
