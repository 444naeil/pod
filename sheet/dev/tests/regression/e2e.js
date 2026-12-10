const OUT=require('../lib/harness').out(); /* 테스트용 사본을 만들고 산출물 폴더를 받음 */
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:1440,height:900},acceptDownloads:true});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push('PE '+e.message));p.on('console',m=>m.type()==='error'&&errs.push(m.text()));
const dls=[];p.on('download',async d=>{const f=OUT+'/e2e_'+dls.length+'_'+Math.random().toString(36).slice(2,5);dls.push(f);await d.saveAs(f)});
const url='file://'+OUT+'/test.html';await p.addInitScript(()=>{setInterval(()=>{const m=document.querySelector('#imgm');if(m&&!m.hidden)document.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',bubbles:true}))},120)});await p.goto(url);await p.waitForTimeout(800);
const mk=(w,h,col,alpha)=>p.evaluate(([w,h,col,alpha])=>{const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');if(!alpha){x.fillStyle='#fff';x.fillRect(0,0,w,h)}x.fillStyle=col;x.beginPath();x.arc(w/2,h*.35,w*.3,0,7);x.fill();x.fillStyle='#f3dccb';x.beginPath();x.arc(w/2,h*.38,w*.22,0,7);x.fill();x.fillStyle=col;x.fillRect(w*.3,h*.6,w*.4,h*.38);return c.toDataURL('image/png').split(',')[1]},[w,h,col,alpha]);
const paste=b64=>p.evaluate(b64=>{const bin=atob(b64),u=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)u[i]=bin.charCodeAt(i);const f=new File([u],'a.png',{type:'image/png'});const dt=new DataTransfer();dt.items.add(f);document.body.dispatchEvent(new ClipboardEvent('paste',{clipboardData:dt,bubbles:true,cancelable:true}))},b64);
const hover=async sel=>{const e=await p.$(sel);await e.scrollIntoViewIfNeeded();const bb=await e.boundingBox();await p.mouse.move(bb.x+bb.width/2,bb.y+bb.height/2)};
const st=()=>p.evaluate(()=>JSON.stringify({t:__T.S.title,n:__T.S.chars.map(c=>c.name),o:__T.S.chars[1].outfits.length,m:__T.S.chars[0].images[0].marks.length,st:__T.S.stickers.length,style:__T.S.style}));
await p.click('.cmdbar [data-act=newOpen]');await p.click('#newm [data-act=newN][data-d="1"]');await p.click('#newm [data-act=quick]');await p.waitForTimeout(400);
const cols=['#3a3f6b','#7a3b3b','#2f5a40'];
for(let i=0;i<3;i++){await hover(`#sheet .slot[data-slot="chars.${i}.images.0"]`);await paste(await mk(500,700,cols[i],false));await p.waitForTimeout(500)}
console.log('imgs',await p.evaluate(()=>__T.S.chars.map(c=>c.images.filter(s=>s.img).length)));
for(let i=0;i<3;i++){const ce=await p.$(`#sheet .ce[data-p="chars.${i}.name"]`);await ce.click();await p.keyboard.type(['류겐','카에리','은성'][i]);await p.keyboard.press('Enter')}
await p.click('#sheet .ce[data-p="title"]');await p.keyboard.type('최종 테스트');await p.keyboard.press('Enter');
await p.click('#sheet [data-k=color][data-i="0"]');await p.waitForTimeout(700);const ps=await p.$$('#spop .psw');console.log('pal',ps.length);if(ps[0])await ps[0].click();await p.keyboard.press('Escape');
await p.click('#sheet [data-act=addOutfit][data-i="1"]');await p.waitForTimeout(300);await hover('#sheet .slot[data-slot="chars.1.outfits.0.images.0"]');await paste(await mk(300,700,'#555',false));await p.waitForTimeout(500);
await p.click('#tabs [data-act=tab][data-a="0"]');await p.click('#pbody .th[data-k="0"]');await p.click('#pbody .ied [data-act=markOpen]');await p.waitForTimeout(300);
const ib=await (await p.$('#markm .mkimg')).boundingBox();await p.mouse.move(ib.x+ib.width*.3,ib.y+ib.height*.2);await p.mouse.down();await p.mouse.move(ib.x+ib.width*.7,ib.y+ib.height*.5,{steps:3});await p.mouse.up();await p.keyboard.type('얼굴 이 느낌');await p.click('#markm [data-act=modalClose]');
await p.click('#tabs [data-act=tab][data-a="doc"]');await p.mouse.move(5,5);await paste(await mk(240,300,'#2f5a40',true));await p.waitForTimeout(600);
await p.click('#pbody .vt[data-v=dark]');await p.waitForTimeout(300);
await p.screenshot({path:'e2e_edit.png'});
const A=await st();console.log('state',A);
await p.keyboard.press('Control+KeyS');await p.waitForTimeout(2500);
await p.reload();await p.waitForTimeout(1500);
console.log('reload same',A===await st(),await p.evaluate(()=>Object.keys(__T.IM).length));
await p.click('.cmdbar [data-act=newOpen]');await p.click('#newm [data-act=quick]');await p.waitForTimeout(300);
await p.setInputFiles('#jsonIn',dls[0]);await p.waitForTimeout(1500);
console.log('json same',A===await st());console.log('svst',await p.$eval('#svst',e=>e.textContent));
await p.click('#vClean');await p.waitForTimeout(400);await p.screenshot({path:'e2e_clean.png'});
for(const lay of ['auto','mirror','rows']){await p.evaluate(l=>{__T.S.layout=l;__T.S.ex.range='all';__T.renderAll()},lay);const n0=dls.length;await p.click('#saveBtn');for(let t=0;t<40&&dls.length===n0;t++)await p.waitForTimeout(300);await p.waitForTimeout(800);console.log('export',lay,dls.length>n0,dls[dls.length-1])}
console.log(errs);await b.close()})();
