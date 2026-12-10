const OUT=require('../lib/harness').out(); /* 테스트용 사본을 만들고 산출물 폴더를 받음 */
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:2600,height:2000}});
const errs=[];p.on('pageerror',e=>errs.push('PE '+e.message));p.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
await p.goto('file://'+OUT+'/test.html');await p.waitForTimeout(1000);
const names=['윤서하','한이안','최도윤','강하람','문채원','서지후','임태오','배유진'];
const T=['지켜야 하는 말썽꾼','잔소리 많은 형','라이벌','짝사랑 상대','귀찮은 후배','믿음직한 선배','소꿉친구','원수','동업자','은인','빚진 사람','첫사랑'];
for(const [n,cnt,tag] of [[3,4,'3'],[5,8,'5'],[6,14,'6']]){
  await p.evaluate(([n,cnt,names,T])=>{const S=__T.S;while(S.chars.length<n)document.querySelector('#tabs [data-act=addChar]').click();while(S.chars.length>n)S.chars.pop();
    S.chars.forEach((c,i)=>c.name=names[i]);const pr=[];for(let a=0;a<n;a++)for(let b=0;b<n;b++)if(a!==b)pr.push([a,b]);
    S.rels=pr.sort((x,y)=>((x[0]*7+x[1]*3)%5)-((y[0]*7+y[1]*3)%5)).slice(0,cnt).map(([a,b],k)=>({a,b,text:T[k%T.length]}));__T.renderAll()},[n,cnt,names,T]);
  await p.evaluate(()=>{__T.setZ(1);__T.fitZoom()});await p.waitForTimeout(300);
  await (await p.$('#sheet .rels')).screenshot({path:'rel'+tag+'.png'});
}
await p.click('#vClean');await p.waitForTimeout(300);await (await p.$('#sheet .rels')).screenshot({path:'rel6c.png'});
console.log(errs.join('\n')||'no errors');await b.close()})();
