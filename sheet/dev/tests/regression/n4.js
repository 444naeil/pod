const OUT=require('../lib/harness').out(); /* 테스트용 사본을 만들고 산출물 폴더를 받음 */
const {chromium}=require('playwright');const fs=require('fs');(async()=>{const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:1500,height:900},acceptDownloads:true});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push('PE '+e.message));p.on('console',m=>m.type()==='error'&&errs.push(m.text()));
let dl=null;p.on('download',async d=>{await d.saveAs(OUT+'/stk_out.png');dl=1});
await p.goto('file://'+OUT+'/test.html');await p.waitForTimeout(800);
// make SD-ish transparent png
const b64=await p.evaluate(()=>{const c=document.createElement('canvas');c.width=300;c.height=400;const x=c.getContext('2d');x.fillStyle='#3b322d';x.beginPath();x.arc(150,130,110,0,7);x.fill();x.fillStyle='#f6e2d2';x.beginPath();x.arc(150,150,85,0,7);x.fill();x.fillStyle='#5a78aa';x.fillRect(95,240,110,140);return c.toDataURL('image/png').split(',')[1]});
await p.mouse.move(5,5);
await p.evaluate(b64=>{const bin=atob(b64),u=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)u[i]=bin.charCodeAt(i);const f=new File([u],'sd.png',{type:'image/png'});const dt=new DataTransfer();dt.items.add(f);document.body.dispatchEvent(new ClipboardEvent('paste',{clipboardData:dt,bubbles:true,cancelable:true}))},b64);
await p.waitForTimeout(800);console.log('stickers',await p.evaluate(()=>JSON.stringify(__T.S.stickers)));
await p.screenshot({path:'s1.png'});
// drag move
const st=await p.$('#sheet .stk.on img');let bb=await (await p.$('#sheet .stk.on')).boundingBox();
await p.mouse.move(bb.x+bb.width/2,bb.y+bb.height/2);await p.mouse.down();await p.mouse.move(bb.x+bb.width/2+200,bb.y+bb.height/2+150,{steps:6});await p.mouse.up();await p.waitForTimeout(200);
// rotate
let r=await (await p.$('#sheet .stk.on .sh-r')).boundingBox();bb=await (await p.$('#sheet .stk.on')).boundingBox();
await p.mouse.move(r.x+r.width/2,r.y+r.height/2);await p.mouse.down();await p.mouse.move(bb.x+bb.width+60,bb.y+bb.height/2-40,{steps:6});await p.mouse.up();await p.waitForTimeout(200);
// size
r=await (await p.$('#sheet .stk.on .sh-s')).boundingBox();await p.mouse.move(r.x+r.width/2,r.y+r.height/2);await p.mouse.down();await p.mouse.move(r.x+60,r.y+60,{steps:6});await p.mouse.up();await p.waitForTimeout(200);
await p.keyboard.press('Shift+ArrowLeft');await p.waitForTimeout(600);
console.log('after',await p.evaluate(()=>JSON.stringify(__T.S.stickers)));
await p.click('#sheet .stk.on [data-act=stkFlip]');await p.waitForTimeout(200);
await p.screenshot({path:'s2.png'});
// click elsewhere deselects
const gap=await p.evaluate(()=>{const r=document.querySelector('#sheet').getBoundingClientRect(),v=document.querySelector('#scroller').getBoundingClientRect();return[Math.max(v.left+4,r.left-10),Math.min(v.bottom-30,r.top+r.height/2)]});/* 자료판 옆 빈 곳 (배율에 따라 위치가 바뀌므로 계산) */await p.mouse.click(gap[0],gap[1]);await p.evaluate(()=>document.activeElement&&document.activeElement.blur());await p.waitForTimeout(200);console.log('at',await p.evaluate(()=>{const e=document.elementFromPoint(700,850);return e.outerHTML.slice(0,120)+' | pop '+!document.querySelector('#spop').hidden}));console.log('sel after click',await p.$$eval('#sheet .stk.on',e=>e.length));
// T key adds via file chooser
await p.evaluate(()=>{document.addEventListener('keydown',e=>console.log('KD',e.code,e.target.tagName,e.defaultPrevented),true);document.addEventListener('keydown',e=>console.log('KD-after',e.code,e.defaultPrevented));document.getElementById('fileIn').addEventListener('click',()=>console.log('FILEIN click'))});p.on('console',m=>{if(/KD|FILEIN/.test(m.text()))console.log(m.text())});console.log('state',await p.evaluate(()=>({spop:document.querySelector('#spop').hidden,expop:document.querySelector('#expop').hidden,mods:[...document.querySelectorAll('.modal,[id$=m]')].filter(m=>!m.hidden&&m.offsetParent).map(m=>m.id)})));
/* 헤드리스 크롬은 파일 선택 창 이벤트를 가끔 놓쳐서 세 번까지 눌러 봄 (옛 버전도 절반쯤 실패하던 테스트 쪽 문제) */
let fc=null;for(let i=0;i<3&&!fc;i++)[fc]=await Promise.all([p.waitForEvent('filechooser',{timeout:4000}).catch(()=>null),p.keyboard.press('KeyT')]);if(!fc)throw new Error('T 키로 파일 선택 창이 안 열림');console.log('filechooser ok');
// export
await p.evaluate(()=>{__T.S.ex.range='all'});await p.click('#saveBtn');await p.waitForTimeout(8000);console.log('dl',dl);
console.log(errs);await b.close()})();
