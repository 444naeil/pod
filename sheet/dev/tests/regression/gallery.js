/* 시작 양식 갤러리: 미리보기가 지금 자료를 바꾸지 않는지, 양식마다 인원·칸·숨김이 맞게 시작되는지, 첫 방문엔 갤러리가 뜨는지 */
const OUT=require('../lib/harness').out();
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const errs=[];const F=m=>console.log('FAIL',m);
const p=await b.newPage({viewport:{width:1440,height:900}});p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+OUT+'/test.html');await p.waitForTimeout(1200);
const before=await p.evaluate(()=>JSON.stringify(__T.S));
await p.click('.cmdbar [data-act=newOpen]');await p.waitForTimeout(800);
const cards=await p.$$eval('#newm .galp',e=>e.map(x=>[x.dataset.v,x.querySelector('.sh')?1:0,Math.round(x.querySelector('.galin').getBoundingClientRect().width)]));
if(cards.length!==6||cards.some(c=>!c[1]||c[2]<40))F('previews '+JSON.stringify(cards));
await p.click('#newm [data-act=newSty][data-v=dark]');await p.waitForTimeout(500);
if(await p.evaluate(()=>JSON.stringify(__T.S))!==before)F('preview changed the open sheet');
const vis=await p.$eval('#newm [data-act=quick]',e=>{const r=e.getBoundingClientRect();return r.bottom<=innerHeight&&r.top>=0});if(!vis)F('start button off screen');
await p.keyboard.press('Escape');if(await p.evaluate(()=>JSON.stringify(__T.S))!==before)F('cancel changed sheet');
const want={pair:[2,'main,sd',''],pairs:[2,'face','body,ear,expr,hand,hcmp,story'],pairf:[2,'main,face,full',''],solo:[1,'main,face,full,detail',''],solos:[1,'main','body,ear,expr,hand'],group:[3,'face,sd','body,ear,hand']};
for(const id in want){await p.click('.cmdbar [data-act=newOpen]');await p.waitForTimeout(300);await p.click(`#newm [data-act=newSt][data-v=${id}]`);if(id==='solo')await p.click('#newm [data-act=newSty][data-v=dark]');await p.waitForTimeout(200);await p.click('#newm [data-act=quick]');await p.waitForTimeout(500);
  const g=await p.evaluate(()=>{const S=__T.S;return[S.chars.length,S.chars[0].images.map(s=>s.role).join(','),Object.keys(S.hide||{}).filter(k=>S.hide[k]).sort().join(','),S.style,S.lineup]});
  const w=want[id];if(g[0]!==w[0]||g[1]!==w[1]||g[2]!==w[2])F(id+' '+JSON.stringify(g));if(id==='group'&&!g[4])F('group lineup');if(id==='solo'&&g[3]!=='dark')F('style pick')}
/* 인원 조절 */
await p.click('.cmdbar [data-act=newOpen]');await p.click('#newm [data-act=newSt][data-v=solo]');await p.click('#newm [data-act=newN][data-d="1"]');await p.click('#newm [data-act=quick]');await p.waitForTimeout(400);
if(await p.evaluate(()=>__T.S.chars.length)!==2)F('stepper');
/* 첫 방문 (테스트 사본은 늘 '본 적 있음'이라 직접 부름) */
const q=await b.newPage({viewport:{width:390,height:844}});q.on('pageerror',e=>errs.push(e.message));await q.goto('file://'+OUT+'/test.html');await q.waitForTimeout(1200);
await q.evaluate(()=>__T.act('newOpen',{dataset:{v:'first'}}));await q.waitForTimeout(600);
const t=await q.$eval('#newm .plh b',e=>e.textContent);if(!t.includes('어떤'))F('first title '+t);
if(!(await q.$eval('#newm [data-act=quick]',e=>e.getBoundingClientRect().bottom<=innerHeight)))F('mobile start button off screen');
console.log('errs',errs);await b.close()})();
