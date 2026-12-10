const OUT=require('../lib/harness').out(); /* 테스트용 사본을 만들고 산출물 폴더를 받음 */
const {chromium}=require('playwright');const fs=require('fs');(async()=>{const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:1500,height:900},acceptDownloads:true});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push('PE '+e.message));p.on('console',m=>m.type()==='error'&&errs.push(m.text()));
const dls=[];p.on('download',async d=>{const f=OUT+'/dl_'+(dls.length+Math.random()).toString(36).slice(0,6)+'.png';dls.push(0);await d.saveAs(f);dls[dls.indexOf(0)]=f});
await p.addInitScript(()=>{setInterval(()=>{const m=document.querySelector('#imgm');if(m&&!m.hidden)document.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',bubbles:true}))},120)});await p.goto('file://'+OUT+'/test.html');await p.waitForTimeout(800);
const b64=fs.readFileSync(OUT+'/fig.png').toString('base64');
const paste=()=>p.evaluate(b64=>{const bin=atob(b64),u=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)u[i]=bin.charCodeAt(i);const f=new File([u],'a.png',{type:'image/png'});const dt=new DataTransfer();dt.items.add(f);document.body.dispatchEvent(new ClipboardEvent('paste',{clipboardData:dt,bubbles:true,cancelable:true}))},b64);
// paste on doc tab with 2 chars and no hover -> toast only
await p.mouse.move(5,5);await paste();await p.waitForTimeout(300);console.log('toast',await p.$eval('#toast',e=>e.textContent));
// outfits via sheet
await p.click('#sheet [data-act=addOutfit][data-i="1"]');await p.waitForTimeout(300);
console.log('outfits',await p.evaluate(()=>JSON.stringify(__T.S.chars[1].outfits.map(o=>[o.name,o.images.length]))));
const os=await p.$('#sheet .slot[data-slot="chars.1.outfits.0.images.0"]');await os.scrollIntoViewIfNeeded();const ob=await os.boundingBox();await p.mouse.move(ob.x+ob.width/2,ob.y+ob.height/2);await paste();await p.waitForTimeout(800);
console.log('outfit img',await p.evaluate(()=>!!__T.S.chars[1].outfits[0].images[0].img));
// sheet outfit color + 
await p.click('#sheet [data-act=addOColor]');await p.waitForTimeout(200);
// panel for char 1
await p.click('#tabs [data-act=tab][data-a="1"]');await p.waitForTimeout(900);
console.log('outfit pal',await p.$$eval('#pbody .ocard .psw',e=>e.length));
await p.click('#pbody .ocard .psw');await p.waitForTimeout(200);console.log('ocolors',await p.evaluate(()=>JSON.stringify(__T.S.chars[1].outfits[0].colors.map(c=>c.v))));
await p.fill('#pbody .ocard input[data-p$=".note"]','단추는 금색');await p.keyboard.press('Tab');
await p.click('#tabs [data-act=tab][data-a="doc"]');await p.waitForTimeout(300);await p.screenshot({path:'n2a.png'});
await p.click('#vClean');await p.waitForTimeout(400);await p.screenshot({path:'n2b.png'});await p.click('#vEdit');
// columns layout check
await p.evaluate(()=>{__T.S.layout='columns';__T.renderAll()});await p.waitForTimeout(300);await p.screenshot({path:'n2c.png'});
await p.evaluate(()=>{__T.S.layout='rows';__T.renderAll()});await p.waitForTimeout(300);await p.screenshot({path:'n2d.png'});
await p.evaluate(()=>{__T.S.layout='auto';__T.renderAll()});
// template
await p.click('.mm:nth-child(1) [data-menu]');await p.click('[data-act=tplSave]');await p.waitForTimeout(200);await p.fill('#tplName','테스트 양식');await p.click('[data-act=tplDo]');await p.waitForTimeout(300);
await p.click('.cmdbar [data-act=newOpen]');await p.waitForTimeout(200);await p.click('#newm .tpl:not(.on)');await p.waitForTimeout(100);await p.click('#newm [data-act=newN][data-d="1"]');await p.screenshot({path:'n2e.png'});
await p.click('#newm [data-act=quick]');await p.waitForTimeout(400);
console.log('fromTpl',await p.evaluate(()=>JSON.stringify({n:__T.S.chars.length,st:__T.S.style,c1:__T.S.chars[1].outfits.map(o=>[o.name,o.images.length,o.colors.length]),c2:__T.S.chars[2].outfits.length,stats:__T.S.chars[0].stats.map(s=>s.k+':'+s.v),img:__T.S.chars[0].images.map(s=>s.role+':'+!!s.img),blocks:__T.S.chars[0].blocks.map(b=>b.title+b.items.length)})));
await p.keyboard.press('Control+KeyZ');await p.waitForTimeout(300);console.log('undo title',await p.evaluate(()=>__T.S.title));
// export split 3 + transparent
await p.evaluate(()=>{__T.S.ex.range='split';__T.S.ex.parts=3;__T.S.ex.bg='clear'});
await p.click('.exw [data-act=exOpen]');await p.waitForTimeout(200);await p.screenshot({path:'n2f.png'});
await p.click('#expop [data-act=saveImg]');await p.waitForTimeout(9000);
console.log('dls',dls.map(f=>f.split('/').pop()));
console.log(errs);await b.close()})();
