const OUT=require('../lib/harness').out(); /* 테스트용 사본을 만들고 산출물 폴더를 받음 */
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1500,height:1100}});
const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+OUT+'/test.html');await p.waitForTimeout(900);
await p.evaluate(()=>{const mk=(id,w,h,c,a)=>{const cv=document.createElement('canvas');cv.width=w;cv.height=h;const g=cv.getContext('2d');if(a){g.fillStyle=c;g.beginPath();g.ellipse(w/2,h/2,w/2.2,h/2.1,0,0,7);g.fill()}else{g.fillStyle=c;g.fillRect(0,0,w,h)}__T.IM[id]={id,src:cv.toDataURL(),w,h,alpha:!!a}};
 mk('m1',900,1000,'#c9c6b0');mk('pp',1100,800,'#bbb');mk('s1',300,560,'#555',1);mk('s2',300,560,'#8a7',1);const S=__T.S;S.layout='mirror';
 S.chars.forEach((c,i)=>{c.images=[__T.slotObj('main','m1'),__T.slotObj('sd',i?'s2':'s1')]});S.pairImgs=[__T.slotObj('main','pp')];__T.renderAll()});
await p.waitForTimeout(600);await p.evaluate(()=>__T.act('view',{dataset:{v:'clean'}}));await p.waitForTimeout(500);
await p.locator('#stage .sh').screenshot({path:'sdl_off.png'});
await p.evaluate(()=>{__T.S.lineup=true;__T.renderAll()});await p.waitForTimeout(600);
console.log('lineup',await p.evaluate(()=>__T.S.lineup),'overlay sts',await p.evaluate(()=>document.querySelectorAll('#stage .sts').length),'lineup figs',await p.evaluate(()=>document.querySelectorAll('#stage .mid .lineup figure').length),'sd elsewhere',await p.evaluate(()=>document.querySelectorAll('#stage .cu [data-slot$="images.1"]').length));
await p.locator('#stage .sh').screenshot({path:'sdl_on.png'});console.log(errs);await b.close()})();
