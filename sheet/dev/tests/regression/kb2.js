const OUT=require('../lib/harness').out(); /* 테스트용 사본을 만들고 산출물 폴더를 받음 */
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1500,height:1000}});
const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+OUT+'/test.html');await p.waitForTimeout(900);
const ok=(n,v)=>console.log((v?'PASS ':'FAIL ')+n);
// picture in A's main slot
await p.evaluate(()=>{const c=document.createElement('canvas');c.width=600;c.height=900;const g=c.getContext('2d');g.fillStyle='#8ac';g.fillRect(0,0,600,900);__T.IM.q={id:'q',src:c.toDataURL(),w:600,h:900,alpha:false};__T.S.chars[0].images[0].img='q';__T.renderAll()});await p.waitForTimeout(400);
const pth=await p.evaluate(()=>document.querySelector('#sheet .slot.has').dataset.slot);
const sl=()=>p.evaluate(pa=>{const s=pa.split('.').reduce((o,k)=>o[k],__T.S);return {fit:s.fit,lock:!!s.lock,px:s.px,z:s.z}},pth);
const bb=await (await p.$('#sheet .slot.has')).boundingBox();await p.mouse.move(bb.x+bb.width/2,bb.y+bb.height/2);await p.waitForTimeout(100);
await p.keyboard.press('f');await p.waitForTimeout(200);ok('F toggles fit',(await sl()).fit==='contain');
await p.keyboard.press('l');await p.waitForTimeout(200);ok('L locks',(await sl()).lock);
await p.mouse.move(bb.x+bb.width/2+1,bb.y+bb.height/2);await p.keyboard.press('e');await p.waitForTimeout(300);ok('E opens editor',await p.evaluate(()=>!document.querySelector('#imgm').hidden));
await p.keyboard.press('f');await p.waitForTimeout(200);ok('editor F -> cover',(await sl()).fit==='cover');
await p.keyboard.press('ArrowLeft');await p.waitForTimeout(100);ok('editor arrow pans',(await sl()).px!==50);
await p.keyboard.press('=');await p.waitForTimeout(200);ok('editor + zooms',(await sl()).z>1);
await p.keyboard.press('0');await p.waitForTimeout(200);{const v=await sl();ok('editor 0 resets',v.z===1&&v.px===50)}
await p.keyboard.press('Escape');await p.waitForTimeout(300);
// stickers: text and box
const n0=await p.evaluate(()=>(__T.S.stickers||[]).length);
await p.mouse.move(5,500);await p.keyboard.press('Shift+T');await p.waitForTimeout(300);await p.keyboard.press('Escape');
await p.keyboard.press('b');await p.waitForTimeout(300);
const st=await p.evaluate(()=>(__T.S.stickers||[]).map(k=>k.type));ok('Shift+T and B add text/box',st.length===n0+2);console.log(st);
// select last sticker, rotate/flip/order
await p.evaluate(()=>{const a=__T.S.stickers;__T.act('stkPick',{dataset:{k:a.length-1}})});await p.waitForTimeout(200);
await p.keyboard.press('.');await p.keyboard.press('Shift+.');await p.waitForTimeout(600);
const rot=await p.evaluate(()=>__T.S.stickers[__T.S.stickers.length-1].rot);ok('rotate keys',rot===20);
await p.keyboard.press('h');await p.waitForTimeout(200);ok('H flips',await p.evaluate(()=>__T.S.stickers[__T.S.stickers.length-1].flip));
const id=await p.evaluate(()=>__T.S.stickers[__T.S.stickers.length-1].id);await p.keyboard.press('Control+BracketLeft');await p.waitForTimeout(200);
ok('Ctrl+[ moves back',await p.evaluate(id=>__T.S.stickers.findIndex(k=>k.id===id)===__T.S.stickers.length-2,id));
await p.keyboard.press('Escape');
await p.keyboard.press('Shift+Digit0');await p.waitForTimeout(300);ok('Shift+0 = 100%',(await p.textContent('#zv')).trim()==='100%');
await p.keyboard.press('Control+e');await p.waitForTimeout(200);ok('Ctrl+E export popover',await p.evaluate(()=>!document.querySelector('#expop').hidden));
await p.keyboard.press('Escape');await p.keyboard.press('?');await p.waitForTimeout(300);await p.locator('#helpm .box').screenshot({path:'keys.png'});
console.log('errs',errs);await b.close()})();
