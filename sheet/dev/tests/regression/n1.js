const OUT=require('../lib/harness').out(); /* 테스트용 사본을 만들고 산출물 폴더를 받음 */
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:1500,height:900}});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push('PE '+e.message));p.on('console',m=>m.type()==='error'&&errs.push(m.text()));
await p.addInitScript(()=>{setInterval(()=>{const m=document.querySelector('#imgm');if(m&&!m.hidden)document.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',bubbles:true}))},120)});await p.goto('file://'+OUT+'/test.html');await p.waitForTimeout(800);
// paste: dispatch synthetic paste with file onto hovered slot
const b64=require('fs').readFileSync(OUT+'/fig.png').toString('base64');
await p.click('#tabs [data-act=tab][data-a="0"]');
const slot=await p.$('#sheet .slot[data-slot="chars.0.images.0"]');const bb=await slot.boundingBox();await p.mouse.move(bb.x+bb.width/2,bb.y+bb.height/2);
await p.evaluate(b64=>{const bin=atob(b64),u=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)u[i]=bin.charCodeAt(i);const f=new File([u],'a.png',{type:'image/png'});const dt=new DataTransfer();dt.items.add(f);document.body.dispatchEvent(new ClipboardEvent('paste',{clipboardData:dt,bubbles:true,cancelable:true}))},b64);
await p.waitForTimeout(800);console.log('pasted',await p.evaluate(()=>!!__T.S.chars[0].images[0].img));
// palette in panel
await p.click('#pbody .th[data-k="0"]');await p.waitForTimeout(800);
console.log('pal',await p.$$eval('#pbody .ied .psw',e=>e.map(x=>x.title.split(' ').pop())));
await p.click('#pbody .ied .psw');await p.waitForTimeout(200);console.log('colors',await p.evaluate(()=>__T.S.chars[0].colors.length));
// sheet + 색 pop
await p.click('#sheet [data-k=color][data-i="0"]');await p.waitForTimeout(800);console.log('pop',await p.$$eval('#spop .psw',e=>e.length));await p.screenshot({path:'n1a.png'});
await p.keyboard.press('Escape');
// mark editor
await p.click('#pbody .ied [data-act=markOpen]');await p.waitForTimeout(300);
const im=await p.$('#markm .mkimg');const ib=await im.boundingBox();
await p.mouse.move(ib.x+ib.width*.35,ib.y+ib.height*.25);await p.mouse.down();await p.mouse.move(ib.x+ib.width*.65,ib.y+ib.height*.45,{steps:4});await p.mouse.up();
await p.keyboard.type('눈 색 오드아이');
await p.click('#markm [data-act=mkTool][data-v=arrow]');await p.click('#markm [data-act=mkColor][data-v="#3d7fe6"]');
await p.mouse.move(ib.x+ib.width*.9,ib.y+ib.height*.8);await p.mouse.down();await p.mouse.move(ib.x+ib.width*.6,ib.y+ib.height*.6,{steps:4});await p.mouse.up();await p.keyboard.type('셔츠 색 그대로');
await p.click('#markm [data-act=mkTool][data-v=pin]');await p.mouse.click(ib.x+ib.width*.2,ib.y+ib.height*.1);await p.keyboard.type('잔머리');
await p.click('#markm [data-act=mkTool][data-v=x]');await p.mouse.click(ib.x+ib.width*.8,ib.y+ib.height*.15);
await p.waitForTimeout(300);await p.screenshot({path:'n1b.png'});
console.log('marks',await p.evaluate(()=>JSON.stringify(__T.S.chars[0].images[0].marks)));
await p.click('#markm [data-act=modalClose]');await p.waitForTimeout(500);
const h=await p.$('#sheet .slot[data-slot="chars.0.images.0"]');await h.screenshot({path:'n1c.png'});
console.log(errs);await b.close()})();
