const OUT=require('../lib/harness').out(); /* 테스트용 사본을 만들고 산출물 폴더를 받음 */
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const ctx=await b.newContext({acceptDownloads:true,viewport:{width:1500,height:1100}});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
let got=[];p.on('download',async d=>{const f=OUT+'/exs_'+got.length+'_'+d.suggestedFilename();got.push(f);await d.saveAs(f)});
await p.goto('file://'+OUT+'/test.html');await p.waitForTimeout(900);
for(const [range,fmt,scale] of [['pair','png',1],['one','webp',1.5],['all','webp',1]]){const n=got.length;
await p.evaluate(([r,f,s])=>{__T.S.layout='mirror';__T.S.ex.range=r;__T.S.ex.fmt=f;__T.S.ex.scale=s;__T.renderAll()},[range,fmt,scale]);await p.waitForTimeout(800);
await p.click('.exw [data-act=exOpen]');await p.waitForTimeout(200);console.log(range,await p.textContent('#exSize'));await p.click('#expop [data-act=saveImg]');
for(let i=0;i<40&&got.length===n;i++)await p.waitForTimeout(500);await p.waitForTimeout(800);await p.keyboard.press('Escape')}
console.log(got,errs);await b.close()})();
