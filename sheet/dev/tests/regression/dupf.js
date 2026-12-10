const OUT=require('../lib/harness').out(); /* 테스트용 사본을 만들고 산출물 폴더를 받음 */
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1500,height:1100}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+OUT+'/test.html');await p.waitForTimeout(900);
await p.evaluate(()=>{const mk=(id,w,h,c)=>{const cv=document.createElement('canvas');cv.width=w;cv.height=h;const g=cv.getContext('2d');g.fillStyle=c;g.fillRect(0,0,w,h);__T.IM[id]={id,src:cv.toDataURL(),w,h,alpha:false}};mk('f1',300,700,'#888');
 const S=__T.S;S.layout='mirror';S.pairImgs=[];S.chars.forEach(c=>{c.images=[__T.slotObj('full','f1')]});S.lineup=true;__T.renderAll();__T.act('view',{dataset:{v:'clean'}})});await p.waitForTimeout(600);
console.log('stage fulls',await p.evaluate(()=>document.querySelectorAll('#stage .stf .slot').length),'lineup',await p.evaluate(()=>document.querySelectorAll('#stage .lineup .slot').length),errs);await b.close()})();
