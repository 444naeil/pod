const OUT=require('../lib/harness').out(); /* 테스트용 사본을 만들고 산출물 폴더를 받음 */
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1500,height:1100}});
const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+OUT+'/test.html');await p.waitForTimeout(900);
await p.evaluate(()=>{const mk=(id,w,h,c,a)=>{const cv=document.createElement('canvas');cv.width=w;cv.height=h;const g=cv.getContext('2d');g.fillStyle=c;g.fillRect(0,0,w,h);__T.IM[id]={id,src:cv.toDataURL(),w,h,alpha:!!a}};
 mk('pp',1100,800,'#bbb');mk('s1',300,560,'#555',1);mk('o1',300,520,'#8a8470');const S=__T.S;S.layout='mirror';
 S.chars.forEach((c,i)=>{c.images=[__T.slotObj('sd','s1')];c.outfits=[{name:'a',note:'',colors:[],images:[__T.slotObj('full','o1'),__T.slotObj('full','o1')]}]});S.pairImgs=[__T.slotObj('main','pp')];S.lineup=true;__T.renderAll()});
await p.waitForTimeout(600);
const z=await p.evaluate(()=>{const sh=document.querySelector('#stage .sh');return sh.getBoundingClientRect().width/sh.offsetWidth});
const sizes=sel=>p.evaluate(s=>[...document.querySelectorAll(s)].map(e=>Math.round(e.offsetWidth)+'x'+Math.round(e.offsetHeight)).join(' '),sel);
const drag=async(sel,dx)=>{const el=p.locator(sel).first();await el.scrollIntoViewIfNeeded();await p.waitForTimeout(200);const bb=await el.boundingBox();await p.mouse.move(bb.x+bb.width/2,bb.y+bb.height/2);await p.mouse.move(bb.x+bb.width/2+2,bb.y+bb.height/2);await p.waitForTimeout(150);const h=await p.locator('#rzh').boundingBox();
 await p.mouse.move(h.x+11,h.y+11);await p.mouse.down();await p.mouse.move(h.x+11+dx,h.y+11,{steps:6});console.log('  label',await p.evaluate(()=>document.getElementById('rzh').dataset.w));await p.mouse.up();await p.waitForTimeout(500)};
console.log('lineup before',await sizes('#stage .lineup .slot'));await drag('#stage .lineup .slot',40);console.log('lineup after',await sizes('#stage .lineup .slot'));
console.log('outfit before',await sizes('#stage .oimgs .slot'));await drag('#stage .oimgs .slot',-20);console.log('outfit after',await sizes('#stage .oimgs .slot'));
console.log('rz',await p.evaluate(()=>JSON.stringify(__T.S.rz)));
await p.evaluate(()=>{__T.S.lineup=false;__T.renderAll()});await p.waitForTimeout(500);console.log('stage sds before',await sizes('#stage .sts .slot'));await drag('#stage .sts .slot',30);console.log('stage sds after',await sizes('#stage .sts .slot'));
await p.evaluate(()=>{__T.S.lineup=true;__T.act('view',{dataset:{v:'clean'}})});await p.waitForTimeout(500);console.log('clean lineup',await sizes('#stage .lineup .slot'));
await p.locator('#stage .sh').screenshot({path:'grz.png'});console.log(errs);await b.close()})();
