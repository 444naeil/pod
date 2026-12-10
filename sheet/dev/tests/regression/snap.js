const OUT=require('../lib/harness').out(); /* 테스트용 사본을 만들고 산출물 폴더를 받음 */
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1500,height:1100}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+OUT+'/test.html');await p.waitForTimeout(900);
await p.evaluate(()=>{__T.S.stickers.push({id:'t1',type:'txt',text:'메모',bg:'#ffe0ee',bd:0,fs:30,col:'',al:'c',img:'',x:300,y:900,w:160,rot:0,flip:false,anc:'',ax:null,ay:null});__T.commit();__T.renderAll()});await p.waitForTimeout(500);
const z=await p.evaluate(()=>{const s=document.querySelector('#sheet');return s.getBoundingClientRect().width/s.offsetWidth});
const W=await p.evaluate(()=>document.querySelector('#sheet').offsetWidth);
const el=await p.$('#sheet .stk');const bx=await el.boundingBox();
// target: sticker centre 4 sheet-px right of sheet middle
const dx=((W/2+4)-(300+80))*z;
await p.mouse.move(bx.x+8,bx.y+8);await p.mouse.down();await p.mouse.move(bx.x+8+dx/2,bx.y+8,{steps:3});await p.mouse.move(bx.x+8+dx,bx.y+8,{steps:3});
const vis=await p.$$eval('.sguide',e=>e.map(x=>[x.className,x.hidden,x.style.left,x.style.top]));
await p.screenshot({path:'snap.png'});
await p.mouse.up();await p.waitForTimeout(200);
const k=await p.evaluate(()=>{const k=__T.S.stickers.at(-1);return[k.x,k.w]});
console.log('guides during drag',vis,'after',await p.$$eval('.sguide',e=>e.length),'sticker centre',k[0]+k[1]/2,'sheet mid',W/2);
console.log(errs);await b.close()})();
