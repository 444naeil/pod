const OUT=require('../lib/harness').out(); /* 테스트용 사본을 만들고 산출물 폴더를 받음 */
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1500,height:1100}});
const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+OUT+'/test.html');await p.waitForTimeout(900);
await p.evaluate(()=>{const mk=(id,w,h,c,a)=>{const cv=document.createElement('canvas');cv.width=w;cv.height=h;const g=cv.getContext('2d');g.fillStyle=c;g.fillRect(0,0,w,h);__T.IM[id]={id,src:cv.toDataURL(),w,h,alpha:!!a}};
  mk('m1',900,1000,'#c9c6b0');mk('s1',300,500,'#6a6a7a',1);const S=__T.S;S.layout='mirror';
  S.chars[0].images=[__T.slotObj('main','m1'),__T.slotObj('sd','s1')];S.chars[1].body={t:'m',pts:[{v:'f',x:61,y:160,k:'loss',l:6}]};__T.renderAll()});
await p.waitForTimeout(600);
const z=await p.evaluate(()=>{const sh=document.querySelector('#stage .sh');return sh.getBoundingClientRect().width/sh.offsetWidth});
const dragOn=async(sel,dx,name)=>{const el=p.locator(sel).first();await el.scrollIntoViewIfNeeded();await p.waitForTimeout(200);const bb=await el.boundingBox();await p.mouse.move(bb.x+bb.width/2,bb.y+bb.height/2);await p.mouse.move(bb.x+bb.width/2+2,bb.y+bb.height/2+2);await p.waitForTimeout(150);
  const h=await p.locator('#rzh').boundingBox();if(!h||await p.locator('#rzh').isHidden()){console.log('FAIL no handle',name);return}
  const w0=bb.width/z;await p.mouse.move(h.x+11,h.y+11);await p.mouse.down();await p.mouse.move(h.x+11+dx,h.y+11,{steps:6});await p.mouse.up();await p.waitForTimeout(400);
  const w1=await p.evaluate(s=>{const e=document.querySelector(s);return e.getBoundingClientRect().width},sel)/z;console.log(name,'width',Math.round(w0),'->',Math.round(w1),(w1>w0+dx/z*0.8)?'PASS':'FAIL')};
await dragOn('#stage .cu.p .imgs .slot.has',80,'main');
await dragOn('#stage .slot.has.fig',40,'sd');
await dragOn('#stage .bbw>svg',60,'body');await dragOn('#stage .hcmp>svg',40,'height');
console.log('rz',await p.evaluate(()=>JSON.stringify(__T.S.rz)));
await p.evaluate(()=>__T.act('view',{dataset:{v:'clean'}}));await p.waitForTimeout(500);
console.log('clean keeps size',await p.evaluate(()=>{const e=document.querySelector('#stage .bbw>svg');return e.style.width}));
await p.evaluate(()=>__T.act('view',{dataset:{v:'edit'}}));await p.waitForTimeout(500);
// reset by double click on body handle
{await p.locator('#stage .bbw>svg').scrollIntoViewIfNeeded();await p.waitForTimeout(200);const bb=await p.locator('#stage .bbw>svg').boundingBox();await p.mouse.move(bb.x+bb.width/2,bb.y+bb.height/2);await p.mouse.move(bb.x+bb.width/2+1,bb.y+bb.height/2);await p.waitForTimeout(150);const h=await p.locator('#rzh').boundingBox();await p.mouse.dblclick(h.x+11,h.y+11);await p.waitForTimeout(400)}
console.log('after reset',await p.evaluate(()=>JSON.stringify(__T.S.rz)));
await p.evaluate(()=>{__T.undo()});await p.waitForTimeout(300);console.log('undo restores',await p.evaluate(()=>JSON.stringify(__T.S.rz)));
await p.evaluate(()=>__T.renderAll());await p.waitForTimeout(500);await p.evaluate(()=>document.querySelector('#stage .sh').scrollIntoView());await p.screenshot({path:'rz.png'});console.log('errs',errs);await b.close()})();
