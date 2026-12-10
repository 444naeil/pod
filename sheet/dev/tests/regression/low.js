const OUT=require('../lib/harness').out(); /* 테스트용 사본을 만들고 산출물 폴더를 받음 */
const {chromium}=require('playwright');const fill=require('./fill.js');(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1500,height:1000}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+OUT+'/test.html');await p.waitForTimeout(800);await fill(p);
await p.evaluate(async()=>{const c=document.createElement('canvas');c.width=300;c.height=380;const g=c.getContext('2d');g.fillStyle='#8a8';g.fillRect(0,0,300,380);const f=await new Promise(r=>c.toBlob(b=>r(new File([b],'s.png',{type:'image/png'}))));const S=__T.S;await __T.handleFiles([f],{slot:'chars.0.images.0'});document.querySelector('#imgm').hidden=true;__T.renderAll()});
await p.waitForTimeout(500);
console.log(await p.$$eval('#sheet .slot.low',e=>e.map(x=>x.dataset.slot+' | '+x.title)));
console.log('maxIM',await p.evaluate(()=>Math.max(...Object.values(__T.IM).map(m=>Math.max(m.w,m.h)))));
await p.click('#vClean');await p.waitForTimeout(300);console.log('clean low badges visible',await p.$$eval('#sheet .slot.low',e=>e.length));
console.log(errs);await b.close()})();
