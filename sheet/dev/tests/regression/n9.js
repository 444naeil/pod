const OUT=require('../lib/harness').out(); /* 테스트용 사본을 만들고 산출물 폴더를 받음 */
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:1440,height:900},acceptDownloads:true,deviceScaleFactor:1});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push('PE '+e.message));p.on('console',m=>m.type()==='error'&&errs.push(m.text()));
let dl=0;p.on('download',async d=>{await d.saveAs(OUT+'/n9_out_'+(++dl)+'.png')});
await p.goto('file://'+OUT+'/test.html');await p.waitForTimeout(800);
// seed marks directly, like a saved file would hold
await p.evaluate(()=>{const c=__T.S.chars[0];c.body={t:'m',build:'근육형',bust:'',pts:[
 {v:'f',x:43,y:12,k:'scar',l:6,r:70,z:1,n:'왼쪽 눈썹을 가르는 흉터'},
 {v:'f',x:76,y:112,k:'loss',l:6,r:0,z:1,n:'왼손 약지 첫마디부터 없음'},
 {v:'f',x:62,y:60,k:'burn',l:12,r:20,z:0,n:'오른쪽 옆구리 화상'},
 {v:'b',x:38,y:45,k:'tat',l:14,r:0,z:1,n:'등 날개뼈 장미 문신'},
 {v:'f',x:58,y:20,k:'mole',l:5,r:0,z:0,n:'입가 점'}]};__T.renderAll()});
await p.waitForTimeout(500);
console.log('big',await p.$$eval('#sheet .bodyb',e=>e.length),'small A',await p.$$eval('#sheet [data-ci="0"] .bodyc',e=>e.length),'clips',await p.$$eval('#sheet .bodyb clipPath',e=>e.length));
await p.evaluate(()=>__T.setZ&&__T.setZ(1));await p.waitForTimeout(300);const bb=await p.$('#sheet [data-ci="0"] .bodyb');await bb.scrollIntoViewIfNeeded();await bb.screenshot({path:'n9_block.png'});
await p.click('#vClean');await p.waitForTimeout(300);
await (await p.$('#sheet [data-ci="0"]')).screenshot({path:'n9_clean.png'});
console.log('clean big',await p.$$eval('#sheet .bodyb',e=>e.length),'clean small',await p.$$eval('#sheet .bodyc',e=>e.length));
await p.click('#vEdit');await p.waitForTimeout(200);
// open editor by clicking block, add a loss pin and toggle zoom
await (await p.$('#sheet [data-ci="0"] .bodyb')).click();await p.waitForTimeout(300);
await p.click('#spop [data-act=bodyK][data-v="loss"]');
const sv=await (await p.$('#spop .bodyed svg')).boundingBox();await p.mouse.click(sv.x+sv.width*40/210,sv.y+sv.height*170/226);await p.waitForTimeout(200);
console.log('new',await p.evaluate(()=>JSON.stringify(__T.S.chars[0].body.pts.at(-1))));
await p.click('#spop [data-act=bodyZ]');await p.waitForTimeout(150);console.log('z',await p.evaluate(()=>__T.S.chars[0].body.pts.at(-1).z));
await p.screenshot({path:'n9_pop.png'});
await p.click('#spop .pclose');
// layouts
for(const lay of ['auto','mirror','rows']){const ok=await p.evaluate(l=>{if(!__T.S)return 0;__T.S.layout=l;__T.renderAll();return 1},lay);await p.waitForTimeout(300);console.log(lay,await p.$$eval('#sheet .bodyb',e=>e.length),await p.$$eval('#sheet [data-accp=body]',e=>e.length))}
// export
await p.evaluate(()=>{__T.S.layout='auto';__T.renderAll()});
await p.evaluate(()=>{__T.S.ex.range='all';__T.renderAll()});await p.click('#saveBtn');for(let t=0;t<40&&!dl;t++)await p.waitForTimeout(300);await p.waitForTimeout(1000);console.log('exported',dl);
console.log('errs',errs);await b.close()})();
