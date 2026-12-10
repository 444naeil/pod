const OUT=require('../lib/harness').out(); /* 테스트용 사본을 만들고 산출물 폴더를 받음 */
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1500,height:1100}});
const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+OUT+'/test.html');await p.waitForTimeout(900);
await p.evaluate(()=>{const C=__T.S.chars[1].colors;const E=C.filter(o=>/EYE/.test(o.k));E[0].eye='heart';E[0].hl='tb';if(E[1]){E[1].eye='v';E[1].mode='splitv';E[1].v2='#d9c46a'}__T.setTab(1);__T.renderAll()});await p.waitForTimeout(500);
console.log(await p.evaluate(()=>({icons:document.querySelectorAll('#sheet .eyei').length,panel:document.querySelectorAll('.eyer').length})));
const t=p.locator('.ctab:has(.eyei)').locator('visible=true').first();if(await t.count())await t.screenshot({path:'eye_sheet.png'});
const pr=p.locator('.crow:has(.eyer)').locator('visible=true').first();if(await pr.count())await pr.screenshot({path:'eye_panel.png'});else console.log('panel row not visible');
// sanitize roundtrip
console.log(await p.evaluate(()=>JSON.stringify(__T.S.chars[1].colors.filter(o=>o.eye).map(o=>[o.k,o.eye,o.hl,o.mode]))));
console.log('errs',errs);await b.close()})();
