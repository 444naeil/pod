const OUT=require('../lib/harness').out(); /* 테스트용 사본을 만들고 산출물 폴더를 받음 */
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:1400,height:950},acceptDownloads:true});
const errs=[];const U='file://'+OUT+'/test.html';
const op=async(h='')=>{const p=await ctx.newPage();p.on('pageerror',e=>errs.push(e.message));await p.goto(U+h);await p.waitForTimeout(1500);return p};
const p1=await op();
// put an image into char 0
await p1.evaluate(async()=>{const c=document.createElement('canvas');c.width=300;c.height=400;const x=c.getContext('2d');x.fillStyle='#c33';x.fillRect(0,0,300,400);x.fillStyle='#36c';x.fillRect(60,60,180,280);x.fillStyle='#fd3';x.fillRect(100,100,80,80);
  const bl=await new Promise(r=>c.toBlob(r,'image/png'));__T.handleFiles([new File([bl],'a.png',{type:'image/png'})],{path:'chars.0.images',k:0})});
await p1.waitForTimeout(1500);await p1.evaluate(()=>{__T.S.title='슬롯 테스트';__T.renderAll();__T.commit()});await p1.waitForTimeout(2500);
await p1.evaluate(()=>__T.act('docs',{dataset:{}}));await p1.waitForTimeout(1200);
console.log('cards',await p1.evaluate(()=>[...document.querySelectorAll('.slg .sl')].map(r=>r.innerText.replace(/\n/g,' | ')+' img:'+!!r.querySelector('.st img'))));
await p1.screenshot({path:'sl_docs.png'});
// char library
await p1.evaluate(()=>__T.act('docsTab',{dataset:{v:'chr'}}));await p1.waitForTimeout(500);
await p1.click('.chs button >> nth=0');await p1.waitForTimeout(1200);
console.log('chr cards',await p1.evaluate(()=>[...document.querySelectorAll('.chg .sl')].map(r=>r.innerText.replace(/\n/g,' | ')+' img:'+!!r.querySelector('.st img'))));
await p1.screenshot({path:'sl_chr.png'});
// versions
await p1.evaluate(()=>__T.act('docsTab',{dataset:{v:'ver'}}));await p1.waitForTimeout(500);await p1.click('#newm .foot button:has-text("지금 모습")');await p1.waitForTimeout(800);
await p1.evaluate(()=>{__T.S.title='바뀐 제목';__T.renderAll();__T.commit()});await p1.waitForTimeout(1500);
await p1.evaluate(()=>__T.act('docs',{dataset:{v:'ver'}}));await p1.waitForTimeout(800);
console.log('vers',await p1.evaluate(()=>[...document.querySelectorAll('.dlib .dr')].map(r=>r.innerText.replace(/\n/g,' | '))));
await p1.screenshot({path:'sl_ver.png'});
const nv=await p1.evaluate(()=>document.querySelectorAll('.dlib .dr').length);
await p1.click(`.dlib .dr >> nth=${nv-1} >> button.pri`);await p1.waitForTimeout(1000);
console.log('after restore title',await p1.evaluate(()=>__T.S.title));
await p1.keyboard.press('Control+z');await p1.waitForTimeout(500);console.log('after undo',await p1.evaluate(()=>__T.S.title));
// palette all
await p1.evaluate(()=>{__T.setTab(0);__T.renderAll()});await p1.waitForTimeout(1500);
const before=await p1.evaluate(()=>__T.S.chars[0].colors.length);await p1.evaluate(()=>{const e=document.querySelector('#pbody .psall');if(e){const dd=e.closest('details');if(dd)dd.open=true}});await p1.waitForTimeout(300);const has=await p1.$('#pbody .psall:visible');console.log('psall',!!has);
if(has){await has.scrollIntoViewIfNeeded();await has.click();await p1.waitForTimeout(500);console.log('colors',before,'->',await p1.evaluate(()=>__T.S.chars[0].colors.map(c=>c.v).join(' ')))}
await p1.screenshot({path:'sl_panel.png'});
// new tab, put char from library
const p2=await op('#new');await p2.evaluate(()=>document.getElementById('newm').hidden=true);const n0=await p2.evaluate(()=>__T.S.chars.length);
await p2.evaluate(()=>__T.act('chrLib',{dataset:{}}));await p2.waitForTimeout(800);await p2.click('.chg .sl >> nth=0 >> button.pri');await p2.waitForTimeout(1500);
console.log('put',n0,'->',await p2.evaluate(()=>{const c=__T.S.chars.at(-1);return [__T.S.chars.length,c.name,c.label,c.images.filter(s=>s.img&&__T.IM[s.img]).length]}));
await p2.screenshot({path:'sl_put.png'});
// backup out
await p2.evaluate(()=>__T.act('docs',{dataset:{v:'bk'}}));await p2.waitForTimeout(600);await p2.screenshot({path:'sl_bk.png'});
const [dl]=await Promise.all([p2.waitForEvent('download'),p2.click('button[data-act=bkOut]')]);const fp=OUT+'/bk.json';await dl.saveAs(fp);
const J=require(fp);console.log('backup keys',Object.keys(J.items).map(k=>k.split(':')[0]).join(','));
// restore in fresh context
const ctx2=await b.newContext({viewport:{width:1400,height:950}});const q=await ctx2.newPage();q.on('pageerror',e=>errs.push(e.message));await q.goto(U);await q.waitForTimeout(1500);
await q.evaluate(()=>__T.act('docs',{dataset:{v:'bk'}}));await q.waitForTimeout(500);
const [fc]=await Promise.all([q.waitForEvent('filechooser'),q.click('#newm button[data-act=loadJSON]')]);await fc.setFiles(fp);await q.waitForTimeout(2500);
console.log('restored cards',await q.evaluate(()=>[...document.querySelectorAll('.slg .sl')].map(r=>r.innerText.split('\n')[0])));
await q.evaluate(()=>__T.act('docsTab',{dataset:{v:'chr'}}));await q.waitForTimeout(600);console.log('restored chr',await q.evaluate(()=>document.querySelectorAll('.chg .sl').length));
console.log('errs',errs);await b.close()})();
