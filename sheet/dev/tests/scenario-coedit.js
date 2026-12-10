/* 시나리오: 세 사람이 함께 커미션 자료 하나를 처음부터 끝까지 만든다.
   A 의뢰인(PC)  : 빈 자료를 만들고 함께 편집 방을 연다
   B 친구(PC)    : 자기 자료를 열어 둔 상태에서 초대 링크로 들어온다
   C 작가(휴대폰): 초대 코드로 들어온다
   실제 연결(PeerJS)을 쓰므로 인터넷이 필요하다.   실행: node scenario-coedit.js  */
const {chromium,devices}=require('playwright');const fs=require('fs'),path=require('path');
const H=require('./lib/harness');
const R=[];const ok=(n,c,info='')=>{R.push([n,!!c]);console.log((c?'PASS ':'FAIL ')+n+(info?'  · '+info:''))};
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
async function until(fn,ms=20000){const t=Date.now();while(Date.now()-t<ms){try{if(await fn())return true}catch(e){}await sleep(400)}return false}

(async()=>{const url=H.build();const b=await chromium.launch();const errs=[];
const mk=async(name,opt)=>{const ctx=await b.newContext({acceptDownloads:true,...opt});const p=await ctx.newPage();H.watch(p,name,errs);p._ctx=ctx;H.visibleClicks(p);return p};
let PP;const A=await mk('A',{viewport:{width:1500,height:950}}),B=await mk('B',{viewport:{width:1400,height:900}}),C=await mk('C',{...devices['iPhone 13']});
PP=[A,B,C];const S=p=>p.evaluate(()=>__T.S);
/* 비교용: 저장 설정(ex)은 각자 것이라 빼고, 키 순서와 상관없이 */
const norm=p=>p.evaluate(()=>{const s=JSON.parse(JSON.stringify(__T.S));delete s.ex;const canon=v=>Array.isArray(v)?v.map(canon):v&&typeof v==='object'?Object.keys(v).sort().reduce((o,k)=>(o[k]=canon(v[k]),o),{}):v;return JSON.stringify(canon(s))});
const sheetHas=(p,t)=>p.evaluate(t=>document.getElementById('sheet').innerText.includes(t),t);
const panelTab=async(p,i)=>{await p.click(`#tabs [data-act=tab][data-a="${i}"]`);await sleep(250)};
const type=async(p,sel,v)=>{const e=p.locator(sel).first();await e.click();await e.fill(v);await e.press('Tab')};
const docTitles=p=>p.evaluate(async()=>{const all=await new Promise(r=>{const q=indexedDB.open('commission-sheet');q.onsuccess=()=>{const g=q.result.transaction('kv').objectStore('kv').getAll();g.onsuccess=()=>r(g.result)}});return all.filter(v=>v&&v.id&&'t'in v&&'u'in v&&!v.s).map(v=>v.t)});

// 0) B는 자기 자료를 만들어 둔 상태
await B.goto(url);await sleep(1200);await H.closeModals(B);await panelTab(B,'doc');await type(B,'#pbody input[data-p=title]','B의 개인 자료');await sleep(1500);

// 1) A: 빈 자료로 새로 만들기 → 제목·배경
await A.goto(url);await sleep(1200);await H.closeModals(A);
await A.click('[data-act=newOpen]');await A.click('#newm [data-act=quick]');await sleep(800);
await panelTab(A,'doc');await type(A,'#pbody input[data-p=title]','윤서하 × 한이안 커미션');await A.click('#pbody [data-act=set][data-p=style][data-v=soft]');
ok('1 새 자료 시작(2명, 제목)',(await S(A)).chars.length===2&&(await S(A)).title==='윤서하 × 한이안 커미션');

// 2) A: 함께 편집 방 만들기
await A.click('[data-act=coOpen]');await A.click('[data-act=coCreate]');
ok('2 방 만들기',await until(()=>A.evaluate(()=>__T.CO.code&&__T.CO.ready)));const code=await A.evaluate(()=>__T.CO.code);await A.click('#com [data-act=modalClose]');

// 3) B: 초대 링크로 참여
await B.goto(H.URL('?join='+code));await sleep(1500);
ok('3a 초대 링크로 열면 참여 창에 코드가 채워짐',await B.evaluate(c=>!document.getElementById('com').hidden&&document.getElementById('coIn').value===c,code));
await B.click('#com [data-act=coJoin]');ok('3b B 참여·내용 받음',await until(async()=>(await S(B)).title==='윤서하 × 한이안 커미션'));await B.click('#com [data-act=modalClose]').catch(()=>{});
await sleep(1500);const bt=await docTitles(B);ok('3c B가 원래 열어 둔 자료가 내 자료에 남아 있음',bt.includes('B의 개인 자료'),JSON.stringify(bt));

// 4) C(휴대폰): 코드로 참여
await C.goto(url);await sleep(1500);await H.closeModals(C);
const coBtnC=await C.$('[data-act=coOpen]:visible');ok('4a 휴대폰에서 함께 편집 버튼이 보임',!!coBtnC);if(coBtnC)await coBtnC.click();else await C.evaluate(()=>__T.act('coOpen',{dataset:{}}));
await C.fill('#coIn',code);await C.click('#com [data-act=coJoin]');ok('4b C 참여',await until(async()=>(await S(C)).title==='윤서하 × 한이안 커미션'));await C.click('#com [data-act=modalClose]').catch(()=>{});
ok('4c 3명 표시',await until(()=>A.evaluate(()=>/3명/.test(document.getElementById('coBtn').textContent+document.getElementById('coBtn').title))),await A.evaluate(()=>document.getElementById('coBtn').textContent));

const openList=async p=>{const d=p.locator('#pbody details[data-d=list]');if(await d.count()&&!(await d.evaluate(e=>e.open)))await p.click('#pbody details[data-d=list] > summary')};
/* 자료 위 글자를 직접 클릭해 고치기 */
const typeCE=async(p,dp,v)=>{const e=p.locator(`#sheet .ce[data-p="${dp}"]`).first();await e.click();await p.keyboard.press('Control+A');await p.keyboard.type(v);const act=await p.evaluate(()=>{const a=document.activeElement;return a.dataset.p+' text='+JSON.stringify(a.innerText)+' inStage='+document.getElementById('stage').contains(a)+' ce='+a.contentEditable+' view='+document.body.className});await p.evaluate(()=>document.activeElement&&document.activeElement.blur());const got=await p.evaluate(dp=>dp.split('.').reduce((o,k)=>o&&o[k],__T.S),dp);if(got!==v)console.log('  (자료 위 입력 실패) '+dp+' 입력 중 포커스='+act+' 값='+JSON.stringify(got))};
const statIdx=(p,i,k)=>p.evaluate(([i,k])=>__T.S.chars[i].stats.findIndex(s=>s.k===k),[i,k]);
// 5) 세 사람이 동시에 각자 다른 인물을 채움
await Promise.all([
  (async()=>{await panelTab(A,0);await type(A,'#pbody input[data-p="chars.0.name"]','윤서하');await openList(A);await type(A,`#pbody input[data-p="chars.0.stats.${await statIdx(A,0,'키')}.v"]`,'168');await type(A,'#pbody input[data-p="chars.0.tags"]','#차분함 #책벌레')})(),
  (async()=>{await panelTab(B,1);await typeCE(B,'chars.1.name','한이안');await typeCE(B,`chars.1.stats.${await statIdx(B,1,'키')}.v`,'181');await typeCE(B,'chars.1.tags','#다정 #장난꾸러기')})(),
  (async()=>{await C.click('#tabs [data-act=addChar]',{timeout:5000}).catch(async()=>{console.log('  (참고) 휴대폰에서 + 추가 버튼을 못 눌러 직접 실행');await C.evaluate(()=>__T.act('addChar',{dataset:{}}))});await sleep(400);await type(C,'#pbody input[data-p="chars.2.name"]','도윤')})()]);
const who=async()=>(await Promise.all([A,B,C].map(async(p,i)=>'ABC'[i]+':'+(await p.evaluate(()=>__T.S.chars.map(c=>c.name||'∅').join('/')+' tags1='+(__T.S.chars[1]||{}).tags))))).join('  ');
/* 세 화면이 어디서 다른지 (실패 메시지용) */
const diffAll=async()=>{const[a,b2,c]=(await Promise.all(PP.map(norm))).map(x=>JSON.parse(x));const d=[];const walk=(x,y,z,p)=>{const j=[x,y,z].map(v=>JSON.stringify(v));if(j[0]===j[1]&&j[1]===j[2])return;
  if([x,y,z].every(v=>v&&typeof v==='object')){for(const k of new Set([...Object.keys(x),...Object.keys(y),...Object.keys(z)]))walk(x[k],y[k],z[k],p+'.'+k)}else d.push(p+' A='+String(j[0]).slice(0,30)+' B='+String(j[1]).slice(0,30)+' C='+String(j[2]).slice(0,30))};walk(a,b2,c,'S');return d.slice(0,4).join(' | ')};
const conv=async(ms=20000)=>{const t0=Date.now();const r=await until(async()=>{const[a,b2,c]=await Promise.all(PP.map(norm));return a===b2&&b2===c},ms);if(r)console.log('    (맞춰지기까지 '+((Date.now()-t0)/1000).toFixed(1)+'초)');return r};
ok('5 동시에 다른 인물 편집 → 세 화면 같아짐',await conv(60000),await diffAll());
const s5=await S(A);ok('5b 내용 확인',s5.chars.length===3&&s5.chars.map(c=>c.name).join()==='윤서하,한이안,도윤'&&s5.chars[1].tags.includes('장난꾸러기'),s5.chars.map(c=>c.name+'/'+((c.stats.find(x=>x.k==='키')||{}).v)).join(' '));

// 6) 그림 올리기 (A: 서하 메인, B: 이안 메인, C: 도윤 SD)
const fa=await H.makePng(A,'sc_a.png',{hue:210,label:'서하'}),fb=await H.makePng(B,'sc_b.png',{hue:10,label:'이안'}),fc=await H.makePng(C,'sc_c.png',{hue:120,label:'도윤',w:400,h:500,alpha:true});
const up=async(p,i,f)=>{await panelTab(p,i);const [fc2]=await Promise.all([p.waitForEvent('filechooser'),p.click(`#pbody [data-act=imgSel][data-p="chars.${i}.images"], #pbody [data-act=upload][data-p="chars.${i}.images"]`)]);await fc2.setFiles(f);await sleep(1500);await H.closeModals(p)};
await Promise.all([up(A,0,fa),up(B,1,fb),up(C,2,fc)]);
const imgsOk=p=>p.evaluate(()=>{const ids=__T.S.chars.flatMap(c=>c.images.map(s=>s.img).filter(Boolean));return ids.length>=3&&ids.every(id=>__T.IM[id]&&/^data:image\/|^blob:/.test(__T.IM[id].src)&&__T.IM[id].src.length>1000)});
ok('6 세 사람이 올린 그림이 모두에게 보임',await until(async()=>(await imgsOk(A))&&(await imgsOk(B))&&(await imgsOk(C)),40000));
ok('6b 자료판에 그림 표시',await A.evaluate(()=>document.querySelectorAll('#sheet .slot[style*="background-image"]').length>=3));

// 7) 관계 화살표(B), 라인업·배치(C)
await panelTab(B,'doc');await B.click('#pbody [data-act=addRel]');await sleep(300);const rk=(await S(B)).rels.length-1;await type(B,`#pbody input[data-p="rels.${rk}.text"]`,'소꿉친구');
await C.evaluate(()=>{__T.setP('layout','columns');__T.S.lineup=true;__T.renderAll();__T.commit()});
{const c7=await conv(),sa=await S(A);ok('7 관계·배치 동기화',c7&&sa.layout==='columns'&&sa.lineup&&(await sheetHas(A,'소꿉친구')),'맞춰짐='+c7+' 배치='+sa.layout+' 라인업='+sa.lineup+' 관계='+JSON.stringify(sa.rels.map(r=>r.text))+(c7?'':' '+await diffAll()))}

// 8) 같은 칸(서사)을 A와 B가 거의 동시에 고침 → 어느 쪽이든 셋이 같은 값으로 맞아야 함
await panelTab(A,'doc');
await Promise.all([type(A,'#pbody textarea[data-p=story]','A가 쓴 서사'),type(B,'#pbody textarea[data-p=story]','B가 쓴 서사')]);
ok('8 같은 칸 동시 수정 → 한 값으로 수렴',await conv(),(await S(A)).story+' / '+(await S(B)).story+' / '+(await S(C)).story);

// 8b) 같은 인물의 다른 칸을 A와 B가 동시에 고침 → 둘 다 남아야 함
await Promise.all([A.evaluate(()=>{__T.setP('chars.0.must','안경 필수');__T.renderAll();__T.commit()}),B.evaluate(()=>{__T.setP('chars.0.expr','무표정 위주');__T.renderAll();__T.commit()})]);
{const c=await conv(),x=(await S(C)).chars[0];ok('8b 같은 인물 다른 칸 동시 수정 → 둘 다 남음',c&&x.must==='안경 필수'&&x.expr==='무표정 위주',x.must+' / '+x.expr)}
// 9) C가 고친 뒤 되돌리기(Ctrl+Z) → 모두에게 되돌려짐
await C.evaluate(()=>{__T.setP('chars.2.name','도윤(오타)');__T.renderAll();__T.commit()});await until(async()=>(await S(A)).chars[2].name==='도윤(오타)');
await C.evaluate(()=>__T.undo());ok('9 되돌리기도 모두에게 반영',await until(async()=>(await S(A)).chars[2].name==='도윤'&&(await S(B)).chars[2].name==='도윤'));

// 10) 방을 만든 A가 탭을 닫았다가 다시 열기 → 남은 사람끼리 계속, A는 자동 재참여
await A.close();await sleep(1500);await B.evaluate(()=>{__T.setP('chars.1.name','한이안');__T.S.kw='#소꿉친구 #현대AU';__T.renderAll();__T.commit()});
ok('10a 만든 사람이 나가도 B↔C 계속',await until(async()=>(await S(C)).kw==='#소꿉친구 #현대AU',30000));
const A2=await A._ctx.newPage();H.watch(A2,'A2',errs);H.visibleClicks(A2);PP=[A2,B,C];await A2.goto(url);
ok('10b A가 다시 열면 자동으로 다시 들어오고 최신 내용',await until(async()=>(await A2.evaluate(()=>__T.CO.ready&&__T.S.kw))==='#소꿉친구 #현대AU',40000));
ok('10c 그 뒤 A 수정도 전달',await (async()=>{await A2.evaluate(()=>{__T.S.credit='의뢰인 A · 2026';__T.renderAll();__T.commit()});return until(async()=>(await S(C)).credit==='의뢰인 A · 2026'&&(await S(B)).credit==='의뢰인 A · 2026',30000)})());

// 11) 휴대폰 화면이 꺼졌다 켜짐(연결이 조용히 끊김) → 돌아오면 따라잡음
await C.evaluate(()=>{const X=__T.CO.fb;if(X.hc){X.hc.removeAllListeners('data');X.hc.send=()=>{}}});
await B.evaluate(()=>{__T.S.note='화면 꺼진 동안 바뀐 메모';__T.renderAll();__T.commit()});await sleep(2000);
await C.evaluate(()=>document.dispatchEvent(new Event('visibilitychange')));
ok('11 휴대폰 복귀 후 따라잡음',await until(async()=>(await S(C)).note==='화면 꺼진 동안 바뀐 메모',30000));
ok('11b 최종 세 화면 동일',await conv(30000),await diffAll());

// 12) 마무리: 텍스트 복사·이미지 저장·파일 저장, 새로고침 후에도 유지
const txt=await A2.evaluate(()=>{__T.act('txt',{dataset:{}});const v=document.getElementById('txa').value;document.getElementById('txm').hidden=true;return v});
ok('12a 텍스트 복사',/윤서하/.test(txt)&&/한이안/.test(txt)&&/도윤/.test(txt)&&/168/.test(txt));
const [dl]=await Promise.all([A2.waitForEvent('download',{timeout:90000}),A2.evaluate(()=>__T.act('saveImg',{dataset:{}}))]);const png=path.join(H.OUT,'scenario_final.png');await dl.saveAs(png);
const head=fs.readFileSync(png).subarray(0,24);ok('12b 이미지 저장',head.toString('ascii',1,4)==='PNG'&&head.readUInt32BE(16)>2000,'가로 '+head.readUInt32BE(16)+'px');
const [dj]=await Promise.all([A2.waitForEvent('download'),A2.click('[data-act=saveJSON]')]);const jp=path.join(H.OUT,'scenario.json');await dj.saveAs(jp);const J=JSON.parse(fs.readFileSync(jp,'utf8'));
ok('12c 파일 저장(그림 포함)',J.S&&J.S.chars.length===3&&Object.keys(J.IM||{}).length>=3);
await A2.reload();ok('12d 새로고침 후에도 내용·방 유지',await until(async()=>(await A2.evaluate(()=>__T.CO.ready&&__T.S.chars.length===3&&__T.S.credit))==='의뢰인 A · 2026',40000));
await A2.evaluate(()=>{__T.setZ(.5);__T.renderAll()});await A2.screenshot({path:path.join(H.OUT,'scenario_A.png')});await C.screenshot({path:path.join(H.OUT,'scenario_C_phone.png')});
// 14) 인물 추가 후 삭제 → 모두에게 반영
await B.evaluate(()=>{__T.act('addChar',{dataset:{}})});ok('14a 인물 추가 전달',await until(async()=>(await S(C)).chars.length===4&&(await S(A2)).chars.length===4));
await C.evaluate(()=>{__T.setTab(3);const b={dataset:{i:3},classList:document.createElement('b').classList,textContent:''};__T.act('delChar',b);__T.act('delChar',b)});ok('14b 인물 삭제 전달',await until(async()=>(await S(A2)).chars.length===3&&(await S(B)).chars.length===3)&&await conv());
ok('13 콘솔 에러 0개',!errs.length,errs.slice(0,5).join(' | '));
console.log(`\nSUMMARY ${R.filter(r=>r[1]).length}/${R.length}`);await b.close();process.exit(R.every(r=>r[1])?0:1)})().catch(e=>{console.log('CRASH',e.stack);process.exit(2)});
