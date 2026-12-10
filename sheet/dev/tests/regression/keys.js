const OUT=require('../lib/harness').out(); /* 테스트용 사본을 만들고 산출물 폴더를 받음 */
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1500,height:900}});const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>m.type()==='error'&&errs.push(m.text()));
await p.goto('file://'+OUT+'/test.html');await p.waitForTimeout(800);
const st=()=>p.evaluate(()=>({n:__T.S.chars.length,tab:document.querySelector('#ptitle').textContent,z:document.querySelector('#zv').textContent,zen:document.body.classList.contains('zen'),clean:!!document.querySelector('#vClean.on')}));
await p.click('#scroller',{position:{x:10,y:10}});
const log=async l=>console.log(l,JSON.stringify(await st()));
await log('start');
await p.keyboard.press('2');await log('2');
await p.keyboard.press(']');await log(']');
await p.keyboard.press('0');await log('0');
await p.keyboard.press('KeyN');await log('N');
await p.keyboard.press('Control+KeyZ');await log('undo');
await p.keyboard.press('Control+KeyY');await log('redo');
await p.keyboard.press('1');await p.keyboard.press('Control+KeyD');await log('ctrlD');
await p.keyboard.press('Alt+ArrowDown');await log('altdown');
await p.keyboard.press('KeyR');await log('R');await p.keyboard.press('KeyR');
await p.keyboard.press('Tab');await log('tab');await p.screenshot({path:'zen.png'});await p.keyboard.press('Tab');
await p.keyboard.press('Control+Equal');await log('ctrl+');
await p.mouse.move(700,400);await p.keyboard.down('Control');await p.mouse.wheel(0,-300);await p.keyboard.up('Control');await p.waitForTimeout(200);await log('wheel');
const s0=await p.evaluate(()=>[scroller.scrollLeft,scroller.scrollTop]);
await p.keyboard.down('Space');await p.mouse.move(700,400);await p.mouse.down();await p.mouse.move(600,300,{steps:5});await p.mouse.up();await p.keyboard.up('Space');
console.log('pan',s0,await p.evaluate(()=>[scroller.scrollLeft,scroller.scrollTop]));
// typing into a .ce: N should type, not add
await p.keyboard.press('Control+Digit0');
const ce=await p.$('#sheet .ce');await ce.click();await p.keyboard.type('n1');await log('typed');
await p.keyboard.press('Control+KeyZ');await log('ce-undo');
await p.keyboard.press('Escape');await p.keyboard.press('Shift+Slash');await p.waitForTimeout(200);await p.screenshot({path:'keys.png'});
console.log('modal',await p.evaluate(()=>!document.querySelector('#helpm').hidden));
console.log('errs',errs);await b.close()})();
