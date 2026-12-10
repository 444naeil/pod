const OUT=require('../lib/harness').out(); /* 테스트용 사본을 만들고 산출물 폴더를 받음 */
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1500,height:1100}});
const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+OUT+'/test.html');await p.waitForTimeout(900);
const info=()=>p.evaluate(()=>[...document.querySelectorAll('#stage .grid>.cu.p .bodys')].map(s=>({vb:s.getAttribute('viewBox'),cls:s.getAttribute('class'),w:Math.round(s.getBoundingClientRect().width),h:Math.round(s.getBoundingClientRect().height)})));
await p.evaluate(()=>{__T.S.layout='mirror';__T.S.chars.forEach(c=>{c.body={t:'f',pts:[]}});__T.renderAll()});await p.waitForTimeout(400);
console.log('default (no marks)',JSON.stringify(await info()));
// back mark on B, never chosen -> auto shows back
await p.evaluate(()=>{__T.S.chars[1].body={t:'m',pts:[{v:'b',x:50,y:80,k:'scar',l:6}]};__T.renderAll()});await p.waitForTimeout(300);
console.log('B back mark auto',JSON.stringify(await info()));
// open editor for A and toggle back on
await p.evaluate(()=>__T.act('tab',{dataset:{a:0}}));await p.waitForTimeout(300);
await p.click('.ehcard[data-act=bodyOpen]');await p.waitForTimeout(400);
const ed=()=>p.evaluate(()=>{const s=document.querySelector('#spop .bodyed svg');return s&&s.getAttribute('viewBox')});
console.log('editor before',await ed());await p.click('#spop [data-act=bodyBack]');await p.waitForTimeout(300);console.log('editor after on',await ed(),'A.back',await p.evaluate(()=>__T.S.chars[0].body.back));
await p.locator('#spop').screenshot({path:'back_ed.png'});
await p.click('#spop [data-act=bodyBack]');await p.waitForTimeout(300);console.log('editor after off',await ed());
// sanitize roundtrip keeps back flag
console.log('roundtrip',await p.evaluate(()=>{__T.S.chars[0].body.back=true;__T.commit();__T.undo();__T.undo&&0;return JSON.stringify(__T.S.chars[0].body)}));
await p.keyboard.press('Escape');await p.evaluate(()=>__T.act('view',{dataset:{v:'clean'}}));await p.waitForTimeout(400);
await p.locator('#stage .grid').first().screenshot({path:'back_sheet.png'});
console.log('errs',errs);await b.close()})();
