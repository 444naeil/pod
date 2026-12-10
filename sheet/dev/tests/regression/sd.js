const OUT=require('../lib/harness').out(); /* 테스트용 사본을 만들고 산출물 폴더를 받음 */
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1500,height:1100}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+OUT+'/test.html');await p.waitForTimeout(900);
await p.evaluate(()=>{const cv=document.createElement('canvas');cv.width=600;cv.height=800;const x=cv.getContext('2d');x.fillStyle='#e48';x.fillRect(0,0,600,800);const src=cv.toDataURL('image/jpeg');for(const ci of [0,1]){const id='img'+ci;__T.IM[id]={id,src,w:600,h:800,alpha:false};const c=__T.S.chars[ci];const h=c.images.findIndex(s=>s.role!=='face'&&s.role!=='det');c.images[0].img=id}__T.S.layout='mirror';__T.renderAll()});await p.waitForTimeout(400);
// a text sticker standing in for an SD, placed over B's side column
const g=await p.evaluate(()=>{const root=document.querySelector('#sheet');const z=root.getBoundingClientRect().width/root.offsetWidth;const sd=document.querySelectorAll('#sheet .cu[data-ci="1"] .imgs>.side')[0];const r=sd.getBoundingClientRect(),q=root.getBoundingClientRect();return{l:(r.left-q.left)/z,t:(r.top-q.top)/z,w:r.width/z,h:r.height/z}});
await p.evaluate(g=>{__T.S.stickers.push({id:'tsd',type:'txt',text:'SD',bg:'#ffe0ee',bd:0,fs:40,col:'',al:'c',img:'',x:Math.round(g.l+10),y:Math.round(g.t+40),w:Math.round(g.w-20),rot:0,flip:false,anc:'',ax:null,ay:null});__T.commit();__T.renderAll()},g);await p.waitForTimeout(500);
// drag it a little so it is re-anchored the normal way
const el=await p.$('#sheet .stk');const bx=await el.boundingBox();await p.mouse.move(bx.x+10,bx.y+10);await p.mouse.down();await p.mouse.move(bx.x+14,bx.y+16,{steps:3});await p.mouse.up();await p.waitForTimeout(300);
console.log('sd',await p.evaluate(()=>[__T.S.stickers.at(-1).sd,__T.S.chars[1].id]));
const heroW=()=>p.evaluate(()=>{const h=document.querySelector('#sheet .cu[data-ci="1"] .hero');return h?Math.round(h.offsetWidth):0});
const e1=await heroW();await (await p.$('#sheet')).screenshot({path:'sd_edit.png'});
await p.evaluate(()=>__T.act('view',{dataset:{v:'clean'}}));await p.waitForTimeout(600);
const c1=await heroW();await (await p.$('#sheet')).screenshot({path:'sd_clean.png'});
console.log('kept side',await p.$$eval('#sheet .side[data-keep]',e=>e.map(x=>x.closest('.cu').dataset.ci)));console.log('hero width edit',e1,'clean',c1);
console.log(errs);await b.close()})();
