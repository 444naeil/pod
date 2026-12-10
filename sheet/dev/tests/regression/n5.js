const OUT=require('../lib/harness').out(); /* 테스트용 사본을 만들고 산출물 폴더를 받음 */
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:1440,height:900},acceptDownloads:true});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push('PE '+e.message));p.on('console',m=>m.type()==='error'&&errs.push(m.text()));
let dl=null;p.on('download',async d=>{await d.saveAs(OUT+'/n5_out.png');dl=1});
await p.goto('file://'+OUT+'/test.html');await p.waitForTimeout(800);
// alignment in sample (mirror)
const al=()=>p.evaluate(()=>[...document.querySelectorAll('#sheet .imgs')].map(g=>{const h=g.querySelector('.hero .slot'),sd=g.querySelector('.side');if(!h||!sd)return null;const a=h.getBoundingClientRect(),c=sd.getBoundingClientRect(),last=sd.lastElementChild.getBoundingClientRect();return Math.round(a.bottom-last.bottom)}));
console.log('align edit',await al());await p.click('#vClean');await p.waitForTimeout(300);console.log('align clean',await al());await p.click('#vEdit');await p.waitForTimeout(300);
await (await p.$('#sheet .imgs')).screenshot({path:'n5_align.png'});
// gender choice on sheet
await p.click('#sheet .ce[data-p="chars.0.stats.0.v"]');await p.waitForTimeout(200);
console.log('pop',await p.$$eval('#spop .sopt button',e=>e.map(x=>x.textContent).join(',')));
await p.click('#spop [data-act=statSet][data-v="논바이너리"]');await p.waitForTimeout(200);
console.log('gender',await p.evaluate(()=>__T.S.chars[0].stats[0].v));
// free entry still works
const g=await p.$('#sheet .ce[data-p="chars.0.stats.0.v"]');await g.click();await p.keyboard.press('Control+A');await p.keyboard.type('남(외형은 여)');await p.keyboard.press('Enter');await p.waitForTimeout(300);
console.log('free',await p.evaluate(()=>__T.S.chars[0].stats[0].v));
// age number -> unit
const a=await p.$('#sheet .ce[data-p="chars.0.stats.1.v"]');await a.click();await p.waitForTimeout(150);console.log('age pop',await p.$$eval('#spop .sopt button',e=>e.map(x=>x.textContent).join(',')));
await p.keyboard.press('Control+A');await p.keyboard.type('24');await p.keyboard.press('Enter');
const h=await p.$('#sheet .ce[data-p="chars.0.stats.2.v"]');await h.click();await p.keyboard.press('Control+A');await p.keyboard.type('181');await p.keyboard.press('Enter');await p.waitForTimeout(400);
console.log('stl',await p.$eval('#sheet [data-ci="0"] .stl',e=>e.innerText.replace(/\n/g,'')));
await p.click('#sheet .ce[data-p="chars.0.stats.1.v"]');await p.waitForTimeout(150);await p.click('#spop [data-act=ageU][data-v="살"]');await p.waitForTimeout(300);
console.log('stl 살',await p.$eval('#sheet [data-ci="0"] .stl',e=>e.innerText.replace(/\n/g,'')));
await p.keyboard.press('Escape');
// panel chips
await p.click('#tabs [data-act=tab][data-a="1"]');await p.click('#pbody details[data-d=list] summary');await p.waitForTimeout(200);
console.log('panel sopt',await p.$$eval('#pbody .sopt',e=>e.length));await p.click('#pbody .sopt [data-act=statSet][data-v="여성"]');console.log('B gender',await p.evaluate(()=>__T.S.chars[1].stats[0].v));
// paste into slot -> editor opens
const mk=await p.evaluate(()=>{const c=document.createElement('canvas');c.width=900;c.height=600;const x=c.getContext('2d');x.fillStyle='#89a';x.fillRect(0,0,900,600);x.fillStyle='#c33';x.beginPath();x.arc(450,300,120,0,7);x.fill();return c.toDataURL('image/png').split(',')[1]});
const sl=await p.$('#sheet .slot[data-slot="chars.0.images.0"]');const bb=await sl.boundingBox();await p.mouse.move(bb.x+bb.width/2,bb.y+bb.height/2);
await p.evaluate(b64=>{const bin=atob(b64),u=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)u[i]=bin.charCodeAt(i);const f=new File([u],'a.png',{type:'image/png'});const dt=new DataTransfer();dt.items.add(f);document.body.dispatchEvent(new ClipboardEvent('paste',{clipboardData:dt,bubbles:true,cancelable:true}))},mk);
await p.waitForTimeout(700);console.log('editor open',await p.$eval('#imgm',e=>!e.hidden));
await p.screenshot({path:'n5_ie1.png'});
const fr=await (await p.$('#imgm .iefr')).boundingBox();
await p.$eval('#ieZ',e=>{e.value=200;e.dispatchEvent(new Event('input',{bubbles:true}))});
await p.mouse.move(fr.x+fr.width/2,fr.y+fr.height/2);await p.mouse.down();await p.mouse.move(fr.x+fr.width/2+60,fr.y+fr.height/2+30,{steps:5});await p.screenshot({path:'n5_ie2.png'});await p.mouse.up();
await p.click('#imgm [data-act=ieRatio][data-v="1:1"]');await p.waitForTimeout(200);
console.log('slot',await p.evaluate(()=>{const s=__T.S.chars[0].images[0];return JSON.stringify({z:s.z,px:s.px,py:s.py,ratio:s.ratio})}));
await p.keyboard.press('Escape');await p.waitForTimeout(300);console.log('closed',await p.$eval('#imgm',e=>e.hidden));
// click (no drag) on picture reopens
const sl2=await p.$('#sheet .slot[data-slot="chars.0.images.0"]');await sl2.click();await p.waitForTimeout(300);console.log('click opens',await p.$eval('#imgm',e=>!e.hidden));
await p.click('#imgm [data-act=modalClose]');
// drag in sheet still pans without opening
const sl3=await p.$(`#sheet .slot[data-slot="chars.0.images.0"]`);const b2=await sl3.boundingBox();await p.mouse.move(b2.x+b2.width/2,b2.y+b2.height/2);await p.mouse.down();await p.mouse.move(b2.x+b2.width/2+40,b2.y+b2.height/2,{steps:4});await p.mouse.up();await p.waitForTimeout(200);console.log('drag no modal',await p.$eval('#imgm',e=>e.hidden));
await (await p.$("#sheet .imgs")).screenshot({path:"n5_slot.png"});
await p.click('#saveBtn');for(let t=0;t<40&&!dl;t++)await p.waitForTimeout(300);console.log('export',!!dl);
console.log(errs);await b.close()})();
