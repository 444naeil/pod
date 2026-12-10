const OUT=require('../lib/harness').out(); /* 테스트용 사본을 만들고 산출물 폴더를 받음 */
const {chromium,devices}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:2000,height:1400}});
const errs=[];const hk=pg=>{pg.on('pageerror',e=>errs.push('PE '+e.message));pg.on('console',m=>{if(m.type()==='error')errs.push(m.text())})};hk(p);
await p.goto('file://'+OUT+'/test.html');await p.waitForTimeout(1000);
await p.click('.cmdbar [data-act=newOpen]');await p.click('#newm [data-act=quick]');await p.waitForTimeout(300);
await p.evaluate(()=>{__T.S.chars[0].name='테스트';__T.renderAll()});
await p.click('#vClean');await p.evaluate(()=>{__T.setZ(.6);__T.fitZoom()});await p.waitForTimeout(400);
await (await p.$('#sheet')).screenshot({path:'w_clean.png'});
const m=await b.newPage({...devices['iPhone 13']});hk(m);await m.goto('file://'+OUT+'/test.html');await m.waitForTimeout(1000);
await m.click('#tabs [data-a="0"]');await m.click('#pbody [data-act=accOpen][data-k=hand]');await m.waitForTimeout(300);await m.screenshot({path:'w_m_hand.png'});
console.log(errs.join('\n')||'no errors');await b.close()})();
