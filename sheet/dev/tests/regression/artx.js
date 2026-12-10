const OUT=require('../lib/harness').out(); /* 테스트용 사본을 만들고 산출물 폴더를 받음 */
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const ctx=await b.newContext({acceptDownloads:true,viewport:{width:1500,height:1100}});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
let got=null;p.on('download',async d=>{const f=OUT+'/artx_dl.png';await d.saveAs(f);got=f});
await p.goto('file://'+OUT+'/test.html');await p.waitForTimeout(900);
await p.evaluate(()=>{__T.S.layout='mirror';__T.S.tfont='Jua';__T.S.tst=Object.assign({},__T.S.tst,{art:'jelly',rot:-4});__T.S.ex.range='all';__T.S.ex.scale=1;__T.renderAll()});await p.waitForTimeout(1500);
await p.click('.exw [data-act=exOpen]');await p.waitForTimeout(200);await p.click('#expop [data-act=saveImg]');
for(let i=0;i<40&&!got;i++)await p.waitForTimeout(500);await p.waitForTimeout(500);
console.log('download',got,errs);await b.close()})();
