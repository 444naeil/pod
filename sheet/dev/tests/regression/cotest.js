const OUT=require('../lib/harness').out(); /* 테스트용 사본을 만들고 산출물 폴더를 받음 */
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const store={};const pages=[];const errs=[];
const list=p=>Object.keys(store).filter(k=>k.startsWith(p+'/')&&k.slice(p.length+1).indexOf('/')<0).sort().map(k=>({id:k.slice(p.length+1),j:store[k]}));
async function bcast(path){const coll=path.split('/').slice(0,-1).join('/');const L=JSON.stringify(list(coll));for(const pg of pages)await pg.evaluate(([c,l])=>window.__refresh&&__refresh(c,JSON.parse(l)),[coll,L]).catch(()=>{})}
const init=()=>{window.__L={};let lid=0;const D=x=>({id:x.id,exists:true,data:()=>JSON.parse(x.j),metadata:{fromCache:false,hasPendingWrites:false}});
 const mk=(docs,ch)=>({docs,size:docs.length,empty:!docs.length,docChanges:()=>ch,metadata:{fromCache:false,hasPendingWrites:false}});
 window.__refresh=(p,l)=>{for(const id in __L){const L=__L[id];if(L.p!==p)continue;const ch=[];const docs=l.map(D);l.forEach((x,i)=>{if(L.seen[x.id]!==x.j){ch.push({type:L.seen[x.id]?'modified':'added',doc:docs[i]});L.seen[x.id]=x.j}});L.next(mk(docs,ch))}};
 const DBM={doc:p=>({set:async d=>{await __dbSet(p,JSON.stringify(d))},delete:async()=>{await __dbDel(p)}}),
  collection:p=>({limit:()=>({get:async()=>{const l=JSON.parse(await __dbList(p));return mk(l.map(D),[])}}),onSnapshot:(next,err)=>{const id=++lid;__L[id]={p,next,seen:{}};__dbList(p).then(l=>__refresh(p,JSON.parse(l)));return()=>{delete __L[id]}}})};
 window.claude={use:async n=>n==='db'?DBM:n==='assets'?{upload:async bl=>({id:'as'+Math.random().toString(36).slice(2,8)})}:null}};
for(let i=0;i<2;i++){const ctx=await b.newContext({viewport:{width:1500,height:1000}});const p=await ctx.newPage();
 await p.exposeFunction('__dbSet',async(path,j)=>{store[path]=j;setTimeout(()=>bcast(path),30)});
 await p.exposeFunction('__dbDel',async path=>{delete store[path];setTimeout(()=>bcast(path),30)});
 await p.exposeFunction('__dbList',async c=>JSON.stringify(list(c)));
 await p.addInitScript(init);p.on('pageerror',e=>errs.push(i+':'+e.message));
 await p.goto('file://'+OUT+'/test.html');await p.waitForTimeout(900);pages.push(p)}
const [A,B]=pages;
console.log('btn visible',await A.isVisible('#coBtn'));
await A.click('#coBtn');await A.click('[data-act=coCreate]');await A.waitForTimeout(800);
const code=await A.evaluate(()=>__T.CO.code);console.log('code',code,Object.keys(store).length,'docs');
await B.evaluate(()=>{__T.setP('chars.0.name','B옛이름');__T.commit()});
await B.click('#coBtn');await B.fill('#coIn',code);await B.click('[data-act=coJoin]');await B.waitForTimeout(800);
console.log('B joined names',await B.evaluate(()=>__T.S.chars.map(c=>c.name)),'A',await A.evaluate(()=>__T.S.chars.map(c=>c.name)));
console.log('B imgs',await B.evaluate(()=>Object.values(__T.IM).filter(m=>m.src.startsWith('/_blob/')).length));
await A.evaluate(()=>{__T.setP('chars.0.name','에이');__T.commit()});
await B.evaluate(()=>{__T.setP('chars.1.name','비이');__T.commit()});
await A.waitForTimeout(2500);
console.log('after A',await A.evaluate(()=>__T.S.chars.map(c=>c.name)),'B',await B.evaluate(()=>__T.S.chars.map(c=>c.name)));
await B.evaluate(()=>__T.undo());await A.waitForTimeout(2500);
console.log('after B undo A',await A.evaluate(()=>__T.S.chars.map(c=>c.name)),'B',await B.evaluate(()=>__T.S.chars.map(c=>c.name)));
await A.evaluate(()=>{__T.setP('title','같이 만든 자료');__T.commit()});await A.waitForTimeout(2500);
console.log('title B',await B.evaluate(()=>__T.S.title));
await A.evaluate(()=>{const c=document.createElement('canvas');c.width=40;c.height=40;c.getContext('2d').fillRect(0,0,20,20);__T.IM['imgT1']={id:'imgT1',src:c.toDataURL('image/png'),w:40,h:40,alpha:true};__T.S.chars[0].images[0].img='imgT1';__T.commit()});await A.waitForTimeout(2500);
console.log('B img',await B.evaluate(()=>JSON.stringify(__T.IM['imgT1'])), await B.evaluate(()=>__T.S.chars[0].images[0].img));
await B.evaluate(()=>{document.querySelector('#com').hidden=false;__T.act('coOpen',{dataset:{}})});await B.waitForTimeout(200);await (await B.$('#com .box')).screenshot({path:'co_m.png'});
console.log('errs',errs);await b.close()})();
