const OUT=require('../lib/harness').out(); /* 테스트용 사본을 만들고 산출물 폴더를 받음 */
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1500,height:1300}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+OUT+'/test.html');await p.waitForTimeout(900);
await p.evaluate(()=>__T.act('tdTab',{dataset:{v:'fx'}}));await p.waitForTimeout(200);
await p.evaluate(()=>{__T.setTab('doc');__T.S.layout='mirror';__T.renderAll()});await p.waitForTimeout(400);
const fonts={sticker:'Jua',jelly:'Jua',glitch:'Black Han Sans',dots:'Do Hyeon',neon:'Nanum Pen Script',chrome:'Black Han Sans',arch:'Black Han Sans'};
for(const st of Object.keys(fonts)){await p.evaluate(([st,f])=>{__T.S.tfont=f;__T.act('tArt',{dataset:{v:st}})},[st,fonts[st]]);
  await p.evaluate(()=>{__T.setZ(1);__T.fitZoom()});await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(1200);await p.evaluate(()=>__T.fitZoom());await p.waitForTimeout(200);
  const el=await p.$('#sheet .artw');if(el)await el.screenshot({path:'ly_'+st+'.png'});else console.log('missing',st)}
// tweak a slider via the panel and check state
const r=await p.$('input[data-ly="s2.w"]');await r.evaluate(e=>{e.value=15;e.dispatchEvent(new Event('input',{bubbles:true}))});await p.waitForTimeout(400);
console.log('s2.w',await p.evaluate(()=>__T.S.tst.ly.s2.w),'art',await p.evaluate(()=>__T.S.tst.art));
await p.click('[data-act="lySet"][data-k="warp"][data-v="wave"]');await p.waitForTimeout(800);
const el=await p.$('#sheet .artw');await el.screenshot({path:'ly_wave.png'});
await (await p.$('.lys')).screenshot({path:'ly_panel.png'});
console.log(errs);await b.close()})();
