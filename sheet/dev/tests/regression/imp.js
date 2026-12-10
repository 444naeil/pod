const OUT=require('../lib/harness').out(); /* 테스트용 사본을 만들고 산출물 폴더를 받음 */
const {chromium}=require('playwright');(async()=>{const mode=process.argv[2];const b=await chromium.launch();const p=await b.newPage({viewport:{width:1500,height:1000}});const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error')errs.push('C '+m.text())});
if(mode==='ai')await p.addInitScript(()=>{const R={title:'테스트 페어',kw:'#소꿉친구',note:'보는 사람을 기준으로 합니다.',credit:'',story:'오래된 친구',work:{k:'OC',o:''},
  chars:[{label:'A',name:'윤서하',en:'YOON',theme:'#5a7fa3',stats:[{k:'성별',v:'남'},{k:'키',v:'181cm'}],tags:'#무뚝뚝',must:'오른쪽 눈 밑 점',expr:'무표정',colors:[{k:'HAIR',v:'#222222',d:'흑발'}],blocks:[{type:'point',title:'POINT',items:['- 단단한 체격']},{type:'ng',title:'NG',items:['웃는 얼굴']}],images:[{img:0,role:'main',box:[30,80,330,430]},{img:0,role:'sd',box:[400,600,500,900]}]},
         {label:'B',name:'한이안',theme:'#d07a72',stats:[{k:'키',v:'172cm'}],colors:[],blocks:[],images:[{img:0,role:'full',box:[700,300,950,980]}]}],
  rels:[{a:0,b:1,text:'지켜야 하는 말썽꾼'}],pair:[{img:0,box:[380,100,640,500]}]};
  window.claude={use:async n=>{if(n!=='sample')return null;const f=async()=>({text:''});f.json=async(inp,o)=>{window.__impCall={len:inp.length,imgs:o.images.length};o.onText&&o.onText({text:'{',delta:'{'});return R};f.limits=async()=>({maxPromptBytes:262144,images:{maxCount:5}});return f}}});
await p.goto('file://'+OUT+'/test.html');await p.waitForTimeout(1500);
await p.click('.menus .mb0:text("파일(F)")');await p.click('[data-act=impOpen]');await p.waitForTimeout(500);
console.log('modal text:',(await p.$eval('#impm .box',e=>e.innerText)).replace(/\n+/g,' | ').slice(0,300));
await p.setInputFiles('#impIn',process.argv[3]||OUT+'/n12_out_1.png');await p.waitForTimeout(400);
await p.screenshot({path:'imp_modal_'+mode+'.png'});
await p.click('[data-act=impGo]');
for(let i=0;i<200;i++){await p.waitForTimeout(1500);const st=await p.evaluate(()=>({hid:document.querySelector('#impm').hidden,msg:(document.querySelector('.impmsg')||{}).textContent}));if(i%5==0)console.log(st.msg);if(st.hid||/실패|못했|없습니다|허락/.test(st.msg||''))break}
console.log('call',await p.evaluate(()=>JSON.stringify(window.__impCall||null)));
console.log('S',await p.evaluate(()=>JSON.stringify({title:__T.S.title,kw:__T.S.kw,note:__T.S.note,credit:__T.S.credit,story:__T.S.story,rels:__T.S.rels,pair:__T.S.pairImgs.length,chars:__T.S.chars.map(c=>({name:c.name,en:c.en,stats:c.stats,tags:c.tags,must:c.must,expr:c.expr,colors:c.colors.map(x=>[x.k,x.v,x.d]),blocks:c.blocks.map(b=>[b.type,b.title,b.items,b.text]),imgs:c.images.map(s=>s.role+':'+(s.img?(__T.IM[s.img].w+'x'+__T.IM[s.img].h+(__T.IM[s.img].alpha?'a':'')):'-'))}))},null,1)));
await p.click('#vClean').catch(()=>{});await p.waitForTimeout(500);await (await p.$('#sheet')).screenshot({path:'imp_'+mode+'.png'});
console.log('errs',errs);await b.close()})();
