const OUT=require('../lib/harness').out(); /* 테스트용 사본을 만들고 산출물 폴더를 받음 */
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:1440,height:900},acceptDownloads:true});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push('PE '+e.message));
let dl=0;p.on('download',async d=>{await d.saveAs(OUT+'/n11_out.png');dl=1});
await p.goto('file://'+OUT+'/test.html');await p.waitForTimeout(800);await p.evaluate(()=>{if(document.body.classList.contains('rpoff'))document.querySelector('#rpTog').click()});await p.waitForTimeout(300);/* 자료 구성 패널은 좁은 화면에서 접힌 채 시작 */
await p.screenshot({path:'n11_hdr.png',clip:{x:0,y:0,width:400,height:36}});
// pair toggle
await p.click('#tabs [data-act=tab][data-a="doc"]').catch(()=>{});await p.waitForTimeout(300);
const pt=await p.$('[data-act=pairTog]');console.log('pair row',!!pt);
await pt.click();await p.waitForTimeout(300);console.log('pairImgs',await p.evaluate(()=>__T.S.pairImgs.length),'slot',await p.$$eval('#sheet .slot[data-slot^="pairImgs"]',e=>e.length));
await p.click('[data-act=pairTog]');await p.waitForTimeout(300);console.log('hidden slot',await p.$$eval('#sheet .slot[data-slot^="pairImgs"]',e=>e.length));
await p.click('[data-act=pairTog]');await p.waitForTimeout(300);
// full body: enable role
const on=await p.evaluate(()=>__T.S.chars[0].images.some(s=>s.role==='full'));console.log('full exists',on);
if(!on){await p.click('[data-act=roleTog][data-v="full"]');await p.waitForTimeout(300)}
const fs=await p.$$eval('#sheet .figs.fullb .slot',e=>e.map(x=>Math.round(x.getBoundingClientRect().height)));console.log('full slots h(px at zoom)',fs);
const sdh=await p.$$eval('#sheet .figw .figs:not(.fullb) .slot',e=>e.map(x=>Math.round(x.getBoundingClientRect().height)));console.log('sd h',sdh);
await (await p.$('#sheet')).screenshot({path:'n11_sheet.png'});
console.log(errs);await b.close()})();
