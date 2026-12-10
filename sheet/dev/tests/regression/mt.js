const OUT=require('../lib/harness').out(); /* 테스트용 사본을 만들고 산출물 폴더를 받음 */
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:1400,height:950}});
const errs=[];const U='file://'+OUT+'/test.html';
const op=async(h='')=>{const p=await ctx.newPage();p.on('pageerror',e=>errs.push(e.message));await p.goto(U+h);await p.waitForTimeout(1500);return p};
const st=p=>p.evaluate(()=>({hash:location.hash,title:__T.S.title,n:__T.S.chars.length}));
const p1=await op();await p1.evaluate(()=>{__T.S.title='첫번째 자료';__T.renderAll();__T.commit()});await p1.waitForTimeout(1500);console.log('p1',await st(p1));
const p2=await op('#new');console.log('p2 new',await st(p2),'modal open',await p2.evaluate(()=>!document.getElementById('newm').hidden));
await p2.evaluate(()=>{document.getElementById('newm').hidden=true;__T.S.title='두번째 자료';__T.renderAll();__T.commit()});await p2.waitForTimeout(1500);console.log('p2',await st(p2));
console.log('p1 still',await st(p1));
// open third tab without hash -> should not take p1/p2's docs (both open) -> new
const p3=await op();console.log('p3',await st(p3));await p3.close();
// duplicate p1's hash -> copy
const h1=(await st(p1)).hash;const p4=await op(h1);console.log('p4 dup',await st(p4),'toast?');await p4.waitForTimeout(800);
// list in p1
await p1.evaluate(()=>__T.act('docs',{dataset:{}}));await p1.waitForTimeout(800);console.log('list',await p1.evaluate(()=>[...document.querySelectorAll('.docl .dr')].map(r=>r.innerText.replace(/\n/g,' | ')).join('\n')));
await p1.screenshot({path:'docs.png'});
// clash: force p4 to same id as p1 and save
await p4.evaluate(h=>{history.replaceState(null,'',h)},h1);
// reload p1 after closing p4? test clash by making p2 save with p1's id is not reachable; simulate broadcast
await p1.evaluate(()=>{document.getElementById('newm').hidden=true});
const id1=h1.split('=')[1];await p2.evaluate(id=>{const bc=new BroadcastChannel('cs-docs');bc.postMessage({k:'saved',id,from:'zzz'})},id1);await p1.waitForTimeout(500);
console.log('clash shown',await p1.evaluate(()=>!!document.getElementById('clash')));
// reload p1 in fresh state: persistence
await p4.close();await p1.reload();await p1.waitForTimeout(1800);console.log('p1 reload',await st(p1));
console.log('errs',errs);await b.close()})();
