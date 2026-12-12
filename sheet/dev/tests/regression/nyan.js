/* 2026-12-12 추가 기능: 타임라인·대사 블록, 기울임, 프로필 숫자 ↑/↓, 새로 바뀐 점, 파일 자동 저장 메뉴 */
const OUT=require('../lib/harness').out();
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1440,height:900}});
const errs=[];p.on('pageerror',e=>errs.push(e.message));const F=m=>{console.log('FAIL',m)};
await p.goto('file://'+OUT+'/test.html');await p.waitForTimeout(1500);
if(!(await p.$eval('.menus .mm:last-child .mb0',e=>e.classList.contains('nwdot'))))F('news dot');
if(await p.$eval('#helpm',e=>!e.hidden))await p.click('#helpm .foot .pri');
for(const t of ['tl','talk']){await p.click('#stage [data-ci="0"] [data-act=pop][data-k=block]');await p.click(`#spop [data-act=addBlock][data-v=${t}]`);await p.waitForTimeout(250)}
await (await p.$('#stage [data-ci="0"] .blk.tl .it')).click();await p.keyboard.type('2019 · 처음');await p.keyboard.press('Enter');await p.keyboard.type('2023 · 지금');
await (await p.$('#stage [data-ci="0"] .blk.talk .it')).click();await p.keyboard.type('안녕');await p.mouse.click(5,600);await p.waitForTimeout(500);
const bl=await p.evaluate(()=>__T.S.chars[0].blocks.filter(b=>b.type==='tl'||b.type==='talk').map(b=>b.type+':'+b.items.join('|')));
if(JSON.stringify(bl)!=='["tl:2019 · 처음|2023 · 지금","talk:안녕"]')F('blocks '+JSON.stringify(bl));
const h=await p.$('#stage [data-ci="0"] .sv-ce[data-p="chars.0.stats.2.v"]');const h0=await h.innerText();await h.click();await p.keyboard.press('End');await p.keyboard.press('ArrowUp');await p.keyboard.press('Shift+ArrowDown');
const want=h0.replace(/\d+/,m=>String(+m-9));if((await h.innerText())!==want)F('nudge '+h0+' -> '+await h.innerText());await p.mouse.click(5,600);await p.waitForTimeout(600);
if(await p.evaluate(()=>__T.S.chars[0].stats[2].v)!==want)F('nudge not saved');
const tl=await p.$('#stage [data-ci="0"] .blk.tl .it');await tl.click({clickCount:3});await p.waitForTimeout(200);await p.keyboard.press('Control+i');await p.waitForTimeout(200);
if(!(await tl.innerHTML()).includes('italic'))F('italic');
await p.mouse.click(5,600);await p.click('.menus .mm:last-child .mb0');await p.click('[data-act=news]');await p.waitForTimeout(200);
if(await p.$eval('#helpm',e=>e.hidden))F('news modal');if(await p.$eval('.menus .mm:last-child .mb0',e=>e.classList.contains('nwdot')))F('dot stays');
await p.keyboard.press('Escape');await p.click('.menus .mm:first-child .mb0');if(!(await p.$eval('#afsOnB',e=>!e.hidden)))F('afs menu');
/* 다시 열어도 블록 종류·기울임이 남는지 */
await p.waitForTimeout(1500);await p.reload();await p.waitForTimeout(1500);
const k=await p.evaluate(()=>({t:__T.S.chars[0].blocks.map(b=>b.type).join(','),f:JSON.stringify(__T.S.fmt)}));if(!k.t.includes('tl')||!k.t.includes('talk')||!k.f.includes('"i":1'))F('reload '+JSON.stringify(k));
console.log('errs',errs);await b.close()})();
