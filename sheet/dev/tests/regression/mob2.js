const OUT=require('../lib/harness').out(); /* 테스트용 사본을 만들고 산출물 폴더를 받음 */
const {chromium,devices}=require('playwright');(async()=>{const b=await chromium.launch();const ctx=await b.newContext({...devices['iPhone 13'],deviceScaleFactor:1});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push('PE '+e.message));p.on('console',m=>m.type()==='error'&&errs.push(m.text()));
await p.goto('file://'+OUT+'/test.html');await p.waitForTimeout(900);
await p.screenshot({path:'m1.png'});
const b64=await p.evaluate(()=>{const c=document.createElement('canvas');c.width=400;c.height=500;const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,400,500);x.fillStyle='#345';x.beginPath();x.arc(200,180,120,0,7);x.fill();return c.toDataURL('image/png').split(',')[1]});
await p.evaluate(b64=>{/* use handleFiles path via paste on char tab */},b64);
await p.click('#tabs [data-act=tab][data-a="0"]');await p.waitForTimeout(300);
await p.evaluate(b64=>{const bin=atob(b64),u=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)u[i]=bin.charCodeAt(i);const f=new File([u],'a.png',{type:'image/png'});const dt=new DataTransfer();dt.items.add(f);document.body.dispatchEvent(new ClipboardEvent('paste',{clipboardData:dt,bubbles:true,cancelable:true}))},b64);
await p.waitForTimeout(700);await p.screenshot({path:'m2.png'});
await p.click('#pbody .th[data-k="0"]');await p.waitForTimeout(500);
const mo=await p.$('#pbody .ied [data-act=markOpen]');if(mo){await mo.click();await p.waitForTimeout(300);await p.screenshot({path:'m3.png'});await p.click('#markm [data-act=modalClose]')}else console.log('no markOpen');
await p.click('.mtab [data-v=view]');await p.waitForTimeout(500);await p.screenshot({path:'m4.png'});
console.log(errs);await b.close()})();
