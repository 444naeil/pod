const OUT=require('../lib/harness').out(); /* 테스트용 사본을 만들고 산출물 폴더를 받음 */
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:2600,height:3600}});
const errs=[];p.on('pageerror',e=>errs.push('PE '+e.message));p.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
await p.route('**/cdnjs.cloudflare.com/**',r=>r.fulfill({path:OUT+'/vend/package/dist/html2canvas.min.js',contentType:'application/javascript'}));
await p.goto('file://'+OUT+'/test.html');await p.waitForTimeout(1200);
const shot=async(n)=>{await p.evaluate(()=>{__T.setZ(1);__T.fitZoom()});await p.waitForTimeout(300);await (await p.$('#sheet')).screenshot({path:n})};
await p.click('#vClean');await p.waitForTimeout(300);await shot('v1.png');
// fake images (test only)
await p.evaluate(()=>{const {S,IM,renderAll,slotObj}=__T;const mk=(w,h,c1,c2,alpha)=>{const cv=document.createElement('canvas');cv.width=w;cv.height=h;const g=cv.getContext('2d');if(!alpha){const gr=g.createLinearGradient(0,0,w,h);gr.addColorStop(0,c1);gr.addColorStop(1,c2);g.fillStyle=gr;g.fillRect(0,0,w,h)}g.fillStyle=alpha?c1:'rgba(255,255,255,.35)';g.beginPath();g.arc(w/2,h*.36,w*.22,0,7);g.fill();g.fillRect(w*.25,h*.55,w*.5,h*.45);const id='t'+Math.random();IM[id]={src:cv.toDataURL(),w,h,alpha:!!alpha};return id};
S.chars.forEach((c,i)=>{const col=i?['#e8c9c0','#b77d72']:['#b9c7d6','#4f6a86'];c.images.forEach(s=>{s.img=s.role==='sd'?mk(240,420,col[1],0,1):s.role==='main'?mk(800,1000,...col):mk(600,600,...col)});c.images.push(slotObj('face',mk(600,600,...col)))});
S.pairImgs=[slotObj('main',mk(800,1000,'#d9d2e6','#8f84a8'))];renderAll()});
await p.waitForTimeout(500);await shot('v2.png');
await p.click('#vEdit');await p.waitForTimeout(300);await shot('v3.png');
// 4 people columns
await p.evaluate(()=>{const {S,renderAll}=__T;S.chars.push(JSON.parse(JSON.stringify(S.chars[0])),JSON.parse(JSON.stringify(S.chars[1])));S.chars[2].label='C';S.chars[3].label='D';renderAll()});
await p.click('#vClean');await p.waitForTimeout(400);await shot('v4.png');
await p.evaluate(()=>{const {S,renderAll}=__T;S.chars.length=1;S.rels=[];renderAll()});await p.waitForTimeout(400);await shot('v5.png');
console.log(errs.join('\n')||'no errors');await b.close()})();
