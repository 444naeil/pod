/* 화면을 그리는 것만으로 자료 데이터가 바뀌면 안 된다.
   (바뀌면 함께 편집에서 '내가 고친 것'으로 잘못 보여 상대의 수정을 덮어쓴다)
   예제 자료 · 빈 자료 · 12명 · 모든 배치 · 편집/결과 화면에서 확인.   실행: node render-pure.js */
const {chromium}=require('playwright');const H=require('./lib/harness');
(async()=>{const url=H.build();const b=await chromium.launch();const p=await b.newPage({viewport:{width:1500,height:950}});const errs=[];H.watch(p,'p',errs);
await p.goto(url);await p.waitForTimeout(1200);await H.closeModals(p);let bad=[];
/* 함께 편집에서 받은 자료처럼: 선택 항목을 뺀 데이터를 sanitize 로 채워 넣은 뒤 그려 본다 */
const check=async lbl=>{const r=await p.evaluate(async()=>{const T=JSON.parse(JSON.stringify(__T.S));T.chars.forEach(c=>{for(const k of Object.keys(c))if(!['id','label','name','theme','images','stats','colors','blocks'].includes(k))delete c[k]});
  __T.setS(sanitize(T));const before=JSON.stringify(__T.S);
  for(const v of ['edit','clean']){__T.act('view',{dataset:{v}});await new Promise(r=>setTimeout(r,120))}for(const t of ['doc',0,__T.S.chars.length-1]){__T.setTab(t);__T.renderAll();await new Promise(r=>setTimeout(r,80))}
  const after=JSON.stringify(__T.S);if(before===after)return'';const x=JSON.parse(before),y=JSON.parse(after);const d=[];
  const walk=(u,v,path)=>{if(JSON.stringify(u)===JSON.stringify(v))return;if(u&&v&&typeof u==='object'&&typeof v==='object'){for(const k of new Set([...Object.keys(u),...Object.keys(v)]))walk(u[k],v[k],path+'.'+k)}else d.push(path+': '+String(JSON.stringify(u)).slice(0,40)+' → '+String(JSON.stringify(v)).slice(0,40))};walk(x,y,'S');return d.slice(0,4).join(' | ')});
  if(r)bad.push(lbl+' :: '+r)};
const setup=(n,layout,blank)=>p.evaluate(([n,layout,blank])=>{if(blank){__T.act('newOpen',{dataset:{}});__T.act('quick',{dataset:{}})}const S=__T.S;while(S.chars.length<n)__T.act('addChar',{dataset:{}});while(S.chars.length>n)S.chars.pop();S.layout=layout;S.lineup=n>2;__T.renderAll();__T.commit()},[n,layout,blank]);
for(const blank of [false,true])for(const n of [1,2,5,12])for(const layout of ['auto','mirror','columns','rows']){await setup(n,layout,blank);await check((blank?'빈 자료':'예제')+` ${n}명 ${layout}`)}
console.log(bad.length?'FAIL 그리기만 했는데 데이터가 바뀜\n'+bad.join('\n'):'PASS 그리기는 데이터를 바꾸지 않음');if(errs.length)console.log('FAIL 콘솔 에러',errs.slice(0,3));
await b.close();process.exit(bad.length||errs.length?1:0)})();
