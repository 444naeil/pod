const OUT=require('../lib/harness').out(); /* 테스트용 사본을 만들고 산출물 폴더를 받음 */
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1500,height:1100}});
const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+OUT+'/test.html');await p.waitForTimeout(900);
await p.evaluate(()=>{const mk=(id,w,h,c)=>{const cv=document.createElement('canvas');cv.width=w;cv.height=h;const g=cv.getContext('2d');g.fillStyle=c;g.fillRect(0,0,w,h);__T.IM[id]={id,src:cv.toDataURL(),w,h,alpha:false}};
 mk('d1',500,400,'#ddd');mk('o1',300,520,'#8a8470');const S=__T.S;S.chars[1].images.push(__T.slotObj('detail','d1'));S.chars[1].outfits=[{name:'x',note:'',colors:[],images:[__T.slotObj('full','o1')]}];
 S.arr=null;__T.act('arrHalf',{dataset:{k:'0'}});__T.act('arrHalf',{dataset:{k:'0'}});S.arr.find(a=>a[0]==='outs')[1]='R';__T.renderAll()});await p.waitForTimeout(700);
const h=()=>p.evaluate(()=>document.querySelector('#stage .sh').offsetHeight+' auto='+document.querySelectorAll('#stage .cols2.auto,#stage .mfill').length);
console.log('on',await h());await p.evaluate(()=>__T.act('balT',{dataset:{}}));await p.waitForTimeout(500);console.log('off',await h(),__T=0);
console.log('btn',await p.evaluate(()=>{const b=document.querySelector('[data-act=balT]');return b?b.textContent:'none'}),errs);await b.close()})();
