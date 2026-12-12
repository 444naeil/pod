/* 오른쪽 자료 구성 패널: 1700px 미만은 접힌 채 시작(자료판이 더 크게), 켜고 끄기·기억 / 다크 배경 제목 테두리 색 */
const OUT=require('../lib/harness').out();
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const errs=[];const F=m=>console.log('FAIL',m);
const zv=p=>p.$eval('#zv',e=>parseInt(e.textContent));const shown=p=>p.$eval('#rpane',e=>getComputedStyle(e).display!=='none');
const p=await b.newPage({viewport:{width:1440,height:900}});p.on('pageerror',e=>errs.push(e.message));await p.goto('file://'+OUT+'/test.html');await p.waitForTimeout(1500);
if(await shown(p))F('1440 should start folded');const z0=await zv(p);
await p.click('#rpTog');await p.waitForTimeout(500);if(!(await shown(p)))F('toggle on');const z1=await zv(p);if(!(z0>z1+5))F(`zoom folded ${z0} vs open ${z1}`);
await p.click('#layers [data-act=hideTog][data-v=ear]');await p.waitForTimeout(300);if(!(await p.evaluate(()=>__T.S.hide.ear)))F('layers usable');
await p.reload();await p.waitForTimeout(1500);if(!(await shown(p)))F('remembered open');
await p.click('#rpTog');await p.waitForTimeout(300);await p.reload();await p.waitForTimeout(1500);if(await shown(p))F('remembered closed');
const q=await b.newPage({viewport:{width:1920,height:1000}});await q.goto('file://'+OUT+'/test.html');await q.evaluate(()=>localStorage.removeItem('cs-rp'));await q.reload();await q.waitForTimeout(1500);if(!(await shown(q)))F('1920 should start open');
const m=await b.newPage({viewport:{width:390,height:844}});await m.goto('file://'+OUT+'/test.html');await m.waitForTimeout(1200);if(await m.$eval('#rpTog',e=>getComputedStyle(e).display!=='none'))F('phone toggle hidden');
/* 다크 배경: 제목 테두리가 흰색이 아니어야 */
await p.evaluate(()=>{__T.S.style='dark';__T.S.title='서하와 이안';__T.renderAll()});await p.waitForTimeout(400);
const sh=await p.$eval('#sheet .sh-title',e=>getComputedStyle(e).textShadow);if(/255, 255, 255/.test(sh))F('dark title still white ring');
console.log('errs',errs);await b.close()})();
