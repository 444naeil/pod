const OUT=require('../lib/harness').out(); /* 테스트용 사본을 만들고 산출물 폴더를 받음 */
// self-check: one test per checklist item, real browser
const {chromium,devices}=require('playwright');
const R=[];const ok=(n,c,info='')=>{R.push([n,!!c,info]);console.log((c?'PASS':'FAIL')+' '+n+(info?'  · '+info:''))};
(async()=>{const b=await chromium.launch();const errs=[];const U='file://'+OUT+'/test.html';
const ctx=await b.newContext({viewport:{width:1400,height:900},acceptDownloads:true});
const op=async(h='')=>{const p=await ctx.newPage();p.on('pageerror',e=>errs.push(e.message));await p.goto(U+h);await p.waitForTimeout(1500);await p.evaluate(()=>{document.querySelectorAll('.modal').forEach(m=>m.hidden=true)});return p};
const W=(p,ms=300)=>p.waitForTimeout(ms);
const docsOpen=async(p,t='docs')=>{await p.evaluate(t=>__T.act('docs',{dataset:{v:t}}),t);await W(p,900)};
const cards=p=>p.$$eval('.slg .sl:not(.new)',L=>L.map(e=>({t:e.querySelector('.sn')?e.querySelector('.sn').textContent:'',cur:e.classList.contains('cur'),pin:!!e.querySelector('.pin.on'),th:!!e.querySelector('.st img'),memo:(e.querySelector('.mm2')||{}).textContent||''})));
const addImg=(p,i,k,hue)=>p.evaluate(async([i,k,hue])=>{const c=document.createElement('canvas');c.width=300;c.height=420;const x=c.getContext('2d');x.fillStyle=`hsl(${hue},55%,55%)`;x.fillRect(0,0,300,420);x.fillStyle='#ffd23f';x.fillRect(80,80,140,140);x.fillStyle='#223344';x.fillRect(0,320,300,100);const bl=await new Promise(r=>c.toBlob(r,'image/png'));await __T.handleFiles([new File([bl],'a.png',{type:'image/png'})],{slot:`chars.${i}.images.${k}`})},[i,k,hue]);
const setTitle=async(p,t)=>{await p.evaluate(t=>{__T.S.title=t;__T.renderAll();__T.commit()},t);await W(p,1300)};

// --- docs A (p1) and B (p2)
const p1=await op();await setTitle(p1,'자료A');await addImg(p1,0,0,0);await W(p1,1500);await p1.evaluate(()=>document.querySelectorAll('.modal').forEach(m=>m.hidden=true));await setTitle(p1,'자료A');
const p2=await op('#new');await setTitle(p2,'자료B');
// 1
await docsOpen(p1);let C=await cards(p1);ok('1 카드 목록·현재 표시',C.length>=2&&C.some(c=>c.t==='자료A'&&c.cur)&&C.some(c=>c.t==='자료B'&&!c.cur),JSON.stringify(C.map(c=>c.t+(c.cur?'*':''))));
// 3 thumbnail
ok('3 썸네일 생성',C.find(c=>c.t==='자료A').th);
const th0=await p1.evaluate(async()=>{const ks=await new Promise(r=>{const q=indexedDB.open('commission-sheet');q.onsuccess=()=>{const t=q.result.transaction('kv').objectStore('kv').getAll();t.onsuccess=()=>r(t.result)}});return ks.filter(v=>v&&v.t==='자료A').map(v=>v.th).join('')});
await p1.evaluate(()=>document.getElementById('newm').hidden=true);await setTitle(p1,'자료A2');await W(p1,800);
const th1=await p1.evaluate(async()=>{const ks=await new Promise(r=>{const q=indexedDB.open('commission-sheet');q.onsuccess=()=>{const t=q.result.transaction('kv').objectStore('kv').getAll();t.onsuccess=()=>r(t.result)}});return ks.filter(v=>v&&v.t==='자료A2').map(v=>v.th).join('')});
ok('3b 제목 바꾸면 썸네일 갱신',th0&&th1&&th0!==th1);
// 2 pin persists across own saves + reload
await docsOpen(p1);await p1.click('.sl.cur .pin',{force:true});await W(p1,600);await p1.evaluate(()=>document.getElementById('newm').hidden=true);await setTitle(p1,'자료A');
await p1.reload();await W(p1,1600);await p1.evaluate(()=>document.querySelectorAll('.modal').forEach(m=>m.hidden=true));await setTitle(p1,'자료A');await docsOpen(p1);C=await cards(p1);
ok('2 고정 유지(저장·새로고침 후)',C[0]&&C[0].t==='자료A'&&C[0].pin,JSON.stringify(C.map(c=>c.t+(c.pin?'★':''))));
// 7 pin + memo on doc open in other tab, then that tab saves
await p1.click('.slg .sl:not(.new):has-text("자료B") .pin',{force:true});await W(p1,500);
await p1.click('.slg .sl:not(.new):has-text("자료B") [data-act=docEdit]');await W(p1,300);
const dis=await p1.$eval('.de .de-t',e=>e.disabled);await p1.fill('.de .de-m','B메모');await p1.click('[data-act=docEditSave]');await W(p1,800);
await setTitle(p2,'자료B');await W(p2,800);await docsOpen(p1);C=await cards(p1);const cb=C.find(c=>c.t==='자료B');
ok('7 다른 탭 자료의 고정·메모 유지',dis&&cb&&cb.pin&&cb.memo==='B메모',JSON.stringify(cb));
// 6 edit closed doc title+memo
await p2.close();await W(p1,400);await docsOpen(p1);
await p1.click('.slg .sl:not(.new):has-text("자료B") [data-act=docEdit]');await W(p1,300);await p1.fill('.de .de-t','자료B2');await p1.fill('.de .de-m','바뀐메모');await p1.press('.de .de-t','Enter');await W(p1,900);
C=await cards(p1);const idB=await p1.$eval('.slg .sl:not(.new):has-text("자료B2") [data-act=docDup]',e=>e.dataset.v).catch(()=>null);
const p3=await op('#d='+idB);const tB=await p3.evaluate(()=>__T.S.title);ok('6 닫힌 자료 제목·메모 수정 반영',C.some(c=>c.t==='자료B2'&&c.memo==='바뀐메모')&&tB==='자료B2','열어 본 제목='+tB);await p3.close();
// 4 duplicate
await docsOpen(p1);const n0=(await cards(p1)).length;await p1.click('.slg .sl:not(.new):has-text("자료B2") [data-act=docDup]');await W(p1,900);C=await cards(p1);
ok('4 복제',C.length===n0+1&&C.some(c=>c.t==='자료B2 (복사본)'));
// 5 delete copy -> doc/meta/ver/vim gone
const idC=await p1.$eval('.slg .sl:not(.new):has-text("(복사본)") [data-act=docDup]',e=>e.dataset.v);
await p1.evaluate(()=>{window.confirm=()=>true});await p1.click('.slg .sl:not(.new):has-text("(복사본)") [data-act=docDel]');await W(p1,900);
const left=await p1.evaluate(async id=>{const ks=await new Promise(r=>{const q=indexedDB.open('commission-sheet');q.onsuccess=()=>{const t=q.result.transaction('kv').objectStore('kv').getAllKeys();t.onsuccess=()=>r(t.result)}});return ks.filter(k=>String(k).endsWith(':'+id))},idC);
ok('5 삭제 시 관련 기록 모두 삭제',left.length===0,JSON.stringify(left));
await p1.evaluate(()=>document.getElementById('newm').hidden=true);
// 8 library save twice -> one entry, updated
await p1.evaluate(()=>{__T.setTab(0);__T.renderAll()});await W(p1,300);await p1.click('#ptitle .pth');await W(p1,700);
await p1.evaluate(()=>{__T.S.chars[0].name='윤서하v2';__T.renderAll();__T.commit()});await p1.click('#ptitle .pth');await W(p1,700);
await docsOpen(p1,'chr');const chs=await p1.$$eval('.chg .sl .sn',L=>L.map(e=>e.textContent.trim()));ok('8 보관함 넣기·업데이트(중복 없음)',chs.filter(x=>x.startsWith('윤서하')).length===1&&chs.includes('윤서하v2'),JSON.stringify(chs));
// 9 put into other doc
const p4=await op('#new');const k0=await p4.evaluate(()=>__T.S.chars.length);await docsOpen(p4,'chr');await p4.click('.chg .sl:has-text("윤서하v2") button.pri');await W(p4,1200);
const put=await p4.evaluate(()=>{const c=__T.S.chars.at(-1);return{n:__T.S.chars.length,name:c.name,img:c.images.filter(s=>s.img&&__T.IM[s.img]).length,shown:!!document.querySelector('#sheet .slot[style*="background-image"]')}});
await p4.keyboard.press('Control+z');await W(p4,500);const und=await p4.evaluate(()=>__T.S.chars.length);
ok('9 다른 자료에 넣기(그림 포함)·Ctrl+Z',put.n===k0+1&&put.name==='윤서하v2'&&put.img>=1&&put.shown&&und===k0,JSON.stringify(put)+' undo→'+und);
// 10 new doc from picks
await docsOpen(p4,'chr');await p4.click('.chg .sl:has-text("윤서하v2") .ck');await W(p4,300);
const [np]=await Promise.all([ctx.waitForEvent('page'),p4.click('[data-act=chrNew]')]);np.on('pageerror',e=>errs.push(e.message));await W(np,1800);
const nd=await np.evaluate(()=>({n:__T.S.chars.length,t:__T.S.title}));ok('10 고른 인물로 새 자료',nd.n===1&&nd.t==='윤서하v2',JSON.stringify(nd));await np.close();await p4.close();
// 11 versions: simulate 25 min gap, auto snapshot, restore, undo, copy
await p1.evaluate(()=>document.querySelectorAll('.modal').forEach(m=>m.hidden=true));
const vc=async()=>p1.evaluate(async()=>{const r=await new Promise(r=>{const q=indexedDB.open('commission-sheet');q.onsuccess=()=>{const t=q.result.transaction('kv').objectStore('kv');const g=t.getAllKeys();g.onsuccess=()=>r(g.result)}});const did=location.hash.slice(3);const v=await new Promise(r=>{const q=indexedDB.open('commission-sheet');q.onsuccess=()=>{const g=q.result.transaction('kv').objectStore('kv').get('ver:'+did);g.onsuccess=()=>r(g.result||[])}});return v.map(x=>JSON.parse(x.s).title)});
const v0=await vc();await setTitle(p1,'기록전');await W(p1,500);const v1=await vc();
await p1.evaluate(()=>{Date._n=Date.now;Date.now=()=>Date._n()+25*60*1000});await setTitle(p1,'기록후');await W(p1,800);const v2=await vc();await p1.evaluate(()=>{Date.now=Date._n});
ok('11a 20분 지나면 자동 기록',v2.length===v1.length+1&&v2[0]==='기록후',JSON.stringify({v0,v1,v2}));
await docsOpen(p1,'ver');const idx=await p1.$$eval('.dlib .dr',L=>L.findIndex(e=>e.textContent.includes('기록전')||e.textContent.includes('자료A')));
await p1.click(`.dlib .dr >> nth=${Math.max(0,idx)} >> button.pri`);await W(p1,900);const rt=await p1.evaluate(()=>__T.S.title);
await p1.keyboard.press('Control+z');await W(p1,500);const ut=await p1.evaluate(()=>__T.S.title);
ok('11b 되돌리기·Ctrl+Z',rt!=='기록후'&&ut==='기록후','되돌림='+rt+' 취소='+ut);
await docsOpen(p1,'ver');const [cp]=await Promise.all([ctx.waitForEvent('page'),p1.click('.dlib .dr >> nth=0 >> button:has-text("사본으로")')]);cp.on('pageerror',e=>errs.push(e.message));await W(cp,1800);
const ct=await cp.evaluate(()=>__T.S.title);ok('11c 사본으로 열기',/기록후|기록전|자료A/.test(ct),ct);await cp.close();
// 12 deleted image restored from version
await p1.evaluate(()=>document.querySelectorAll('.modal').forEach(m=>m.hidden=true));
const img0=await p1.evaluate(()=>__T.S.chars[0].images[0].img);await p1.evaluate(()=>verSnap0=1);
await p1.evaluate(()=>__T.act('docs',{dataset:{v:'ver'}}));await W(p1,600);await p1.click('#newm .foot button[data-act=verNow]');await W(p1,700);
await p1.evaluate(()=>{const s=__T.S.chars[0].images[0];s.img='';delete __T.IM[Object.keys(__T.IM)[0]];__T.renderAll();__T.commit()});await W(p1,1300);
await p1.reload();await W(p1,1600);await p1.evaluate(()=>document.querySelectorAll('.modal').forEach(m=>m.hidden=true));
const gone=await p1.evaluate(()=>!__T.S.chars[0].images[0].img);
await docsOpen(p1,'ver');await p1.click('.dlib .dr >> nth=0 >> button.pri');await W(p1,900);
const back=await p1.evaluate(id=>{const s=__T.S.chars[0].images[0];return s.img===id&&!!__T.IM[id]},img0);ok('12 지운 그림 기록에서 복구',gone&&back,'gone='+gone+' back='+back);
// 14 palette all
await p1.evaluate(()=>{const c=__T.S.chars[0];c.colors.push({k:'',v:'#cccccc',v2:'',mode:'solid',dir:135});__T.setTab(0);__T.renderAll()});await W(p1,1200);
const pb=await p1.evaluate(()=>{const e=document.querySelector('#pbody .psall');if(e){const d=e.closest('details');if(d)d.open=true}return e?e.dataset.v.split(','):[]});
const nb=await p1.evaluate(()=>__T.S.chars[0].colors.length);if(pb.length){await p1.click('#pbody .psall');await W(p1,500)}
const na=await p1.evaluate(()=>__T.S.chars[0].colors.map(o=>o.v.toLowerCase()));
ok('14 그림 색 전부 넣기(빈 칸부터)',pb.length>1&&!na.includes('#cccccc')&&pb.every(h=>na.includes(h)),`색 ${pb.length}개, ${nb}→${na.length}칸`);
// 15 ear/hand separate + legacy + text copy
await p1.evaluate(()=>{__T.S.hide={hand:true};__T.renderAll()});await W(p1,400);
const eh=await p1.evaluate(()=>({ear:document.querySelectorAll('#sheet [data-accp=ear]').length,hand:document.querySelectorAll('#sheet [data-accp=hand]').length}));
const txt=await p1.evaluate(()=>{__T.act('txt',{dataset:{}});const v=document.getElementById('txa').value;document.getElementById('txm').hidden=true;return v});
const leg=await p1.evaluate(()=>{const S=JSON.parse(JSON.stringify(__T.S));S.hide={eh:true};return window.__san?window.__san(S).hide:null});
ok('15 귀/손 따로·텍스트 복사 반영',eh.ear>0&&eh.hand===0&&!/손:/.test(txt),JSON.stringify(eh)+' 텍스트에 손='+/손:/.test(txt));
await p1.evaluate(()=>{__T.S.hide={};__T.renderAll()});
// 16 hcmp overlap n=2..12
let bad=[];for(const n of [2,4,6,8,12]){await p1.evaluate(n=>{const S=__T.S;while(S.chars.length<n)__T.act('addChar',{dataset:{}});while(S.chars.length>n)S.chars.pop();S.chars.forEach((c,i)=>{c.name=c.name||('인물이름'+i);const h=c.stats.find(s=>s.k==='키');if(h)h.v=(150+i*3)+'cm';else c.stats.push({k:'키',v:(150+i*3)+'cm'})});S.layout='auto';__T.renderAll()},n);await W(p1,500);
  const o=await p1.evaluate(()=>{const T=[...document.querySelectorAll('#sheet .hcmp svg text')].map(t=>t.getBoundingClientRect());const sv=document.querySelector('#sheet .hcmp svg');const R=sv?sv.getBoundingClientRect():null;let c=0,out=0;for(let i=0;i<T.length;i++){if(R&&(T[i].left<R.left-1||T[i].right>R.right+1))out++;for(let j=i+1;j<T.length;j++){const a=T[i],b=T[j];if(Math.min(a.right,b.right)-Math.max(a.left,b.left)>1&&Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top)>1)c++}}return{c,out,has:!!sv}});if(!o.has||o.c||o.out)bad.push(n+':'+JSON.stringify(o))}
ok('16 키 비교 글자 겹침 없음(2~12명)',!bad.length,bad.join(' '));
// 17 lineup one row for 12 (columns)
await p1.evaluate(()=>{__T.S.layout='columns';__T.S.lineup=true;__T.renderAll()});for(let i=0;i<12;i++){const k=await p1.evaluate(i=>__T.S.chars[i].images.findIndex(s=>s.role==='sd'),i);if(k>=0)await addImg(p1,i,k,i*30)}
await W(p1,1500);await p1.evaluate(()=>document.querySelectorAll('.modal').forEach(m=>m.hidden=true));await p1.evaluate(()=>__T.renderAll());await W(p1,600);
const lu=await p1.evaluate(()=>{const f=[...document.querySelectorAll('#sheet .lineup>figure')];return{n:f.length,rows:new Set(f.map(e=>Math.round(e.getBoundingClientRect().bottom/5))).size}});
ok('17 12명 라인업 한 줄',lu.n===12&&lu.rows===1,JSON.stringify(lu));
// 18 cap
for(let i=0;i<3;i++)await p1.evaluate(()=>__T.act('addChar',{dataset:{}}));const cap=await p1.evaluate(()=>__T.S.chars.length);
await p1.evaluate(()=>{__T.S.chars.splice(1);__T.setTab(0);__T.renderAll()});await W(p1,300);const db=await p1.$('[data-act=delChar]:visible');if(db){await db.click();await db.click().catch(()=>{})}await W(p1,300);
ok('18 인물 12명 상한·1명 하한',cap===12&&(await p1.evaluate(()=>__T.S.chars.length))===1,'상한='+cap);
// 13 backup -> fresh browser
await p1.evaluate(()=>__T.act('docs',{dataset:{v:'bk'}}));await W(p1,500);const [dl]=await Promise.all([p1.waitForEvent('download'),p1.click('button[data-act=bkOut]')]);const fp=OUT+'/sc_bk.json';await dl.saveAs(fp);
const J=require(fp);const kinds=[...new Set(Object.keys(J.items).map(k=>k.split(':')[0]))];
const c2=await b.newContext({viewport:{width:1400,height:900}});const q=await c2.newPage();q.on('pageerror',e=>errs.push(e.message));await q.goto(U);await W(q,1500);await q.evaluate(()=>document.querySelectorAll('.modal').forEach(m=>m.hidden=true));
await q.evaluate(()=>__T.act('docs',{dataset:{v:'bk'}}));await W(q,400);const [fc]=await Promise.all([q.waitForEvent('filechooser'),q.click('#newm button[data-act=loadJSON]')]);await fc.setFiles(fp);await W(q,2500);
const rc=(await cards(q)).map(c=>c.t);await q.evaluate(()=>__T.act('docsTab',{dataset:{v:'chr'}}));await W(q,600);const rch=await q.$$eval('.chg .sl',L=>L.length);
await q.evaluate(()=>__T.act('docsTab',{dataset:{v:'docs'}}));await W(q,400);const before=(await cards(q)).length;const [fc2]=await Promise.all([q.waitForEvent('filechooser'),q.evaluate(()=>document.getElementById('jsonIn').click())]);await fc2.setFiles(fp);await W(q,2000);const after=(await cards(q)).length;
ok('13 전체 백업→복원(재복원은 중복 없음)',kinds.includes('doc')&&kinds.includes('chr')&&rc.includes('자료B2')&&rch>=1&&after===before,`종류=${kinds} 복원=${JSON.stringify(rc)} 인물=${rch} 재복원 ${before}→${after}`);
// 19 mobile
const m=await b.newContext({...devices['iPhone 13']});const mp=await m.newPage();mp.on('pageerror',e=>errs.push(e.message));await mp.goto(U);await W(mp,1600);await mp.evaluate(()=>document.querySelectorAll('.modal').forEach(m=>m.hidden=true));
const clip=await mp.evaluate(()=>[...document.querySelectorAll('.cmdbar button')].filter(e=>e.offsetParent).filter(e=>{const r=e.getBoundingClientRect();return r.right>innerWidth+1||r.left<-1}).map(e=>e.dataset.act||e.textContent.trim()));
await mp.evaluate(()=>__T.act('docs',{dataset:{}}));await W(mp,800);const mb=await mp.evaluate(()=>{const r=document.querySelector('#newm .box').getBoundingClientRect();return r.left>=0&&r.right<=innerWidth+1});
ok('19 휴대폰 툴바·내 자료 창',!clip.length&&mb,'잘린 버튼='+JSON.stringify(clip));
// 20
ok('20 콘솔 에러 0개',!errs.length,JSON.stringify(errs.slice(0,3)));
console.log('\nSUMMARY '+R.filter(r=>r[1]).length+'/'+R.length);await b.close()})().catch(e=>{console.log('CRASH',e.message);process.exit(1)});
