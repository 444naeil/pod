const OUT=require('../lib/harness').out(); /* 테스트용 사본을 만들고 산출물 폴더를 받음 */
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1500,height:1100}});
const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+OUT+'/test.html');await p.waitForTimeout(900);
await p.evaluate(()=>{const mk=(id,w,h,c)=>{const cv=document.createElement('canvas');cv.width=w;cv.height=h;const g=cv.getContext('2d');g.fillStyle=c;g.fillRect(0,0,w,h);__T.IM[id]={id,src:cv.toDataURL(),w,h,alpha:false}};
  mk('m1',600,1200,'#99a');mk('m2',600,1200,'#c9a');mk('a1',400,380,'#668');mk('a2',400,520,'#557');mk('b1',400,330,'#a46');mk('b2',400,600,'#835');
  const S=__T.S;S.layout='mirror';const set=(c,arr)=>{c.images=arr.map(([r,i])=>Object.assign(__T.slotObj(r,i),{ratio:'orig'}))};
  set(S.chars[0],[['main','m1'],['face','a1'],['face','a2']]);set(S.chars[1],[['main','m2'],['face','b1'],['face','b2']]);__T.renderAll()});
await p.waitForTimeout(700);
console.log(await p.evaluate(()=>{const U=[...document.querySelectorAll('#sheet .grid>.cu.p')];return U.map(u=>{const sd=u.querySelector('.imgs>.side');if(!sd)return null;const t0=sd.getBoundingClientRect().top;return [...sd.children].flatMap(e=>e.matches('.thumbs')?[...e.children]:[e]).map(e=>[e.className||e.tagName,Math.round(e.getBoundingClientRect().top-t0)])})}));
const g=p.locator('#sheet .grid').first();await g.screenshot({path:'side.png'});
console.log('errs',errs);await b.close()})();
