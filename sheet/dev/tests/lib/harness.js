/* 테스트 공용 도구
   - build(): ../../index.html 에 테스트용 훅(window.__T)을 넣은 사본을 .out/test.html 로 만든다
   - OUT: 테스트 산출물(스크린샷·다운로드)을 두는 폴더 (git에 안 올라감)
   앱 코드의 마지막 `start();\n}\n</script>` 부분이 바뀌면 HOOK_AT 을 같이 고쳐야 한다. */
const fs=require('fs'),path=require('path');
const SRC=process.env.CS_SRC||path.resolve(__dirname,'../../../index.html');
const OUT=path.resolve(__dirname,'../.out');
const HOOK_AT='start();\n}\n</script>';
const HOOK='window.__T={get S(){return S},get IM(){return IM},get CO(){return CO},renderAll,slotObj,fitZoom,handleFiles,act,faceSVG,FE,FB,FM,FX,FPRE,bodySVG,earSVG,handSVG,newAcc,HST,EST,CO,setP,commit,undo,setTab:t=>{tab=t},setS:v=>{S=v},setZ:z=>{zoom=z}};';
function build(){fs.mkdirSync(OUT,{recursive:true});let s=fs.readFileSync(SRC,'utf8');
  if(!s.includes(HOOK_AT))throw new Error('harness: 훅 위치('+JSON.stringify(HOOK_AT)+')를 index.html 에서 찾지 못함');
  s=s.replace('<head>','<head><script>localStorage.setItem("cs-seen","1")</script>').replace(HOOK_AT,HOOK+HOOK_AT);
  fs.writeFileSync(path.join(OUT,'test.html'),s);
  for(const f of fs.readdirSync(path.join(__dirname,'../fixtures')))fs.copyFileSync(path.join(__dirname,'../fixtures',f),path.join(OUT,f));
  return URL()}
const URL=(q='')=>'file://'+path.join(OUT,'test.html')+q;
/* 브라우저 안에서 그린 그림을 PNG 파일로 저장 (업로드 테스트용) */
async function makePng(page,file,{w=600,h=840,hue=200,label='',alpha=false}={}){
  const b64=await page.evaluate(({w,h,hue,label,alpha})=>{const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');
    if(!alpha){x.fillStyle=`hsl(${hue},40%,92%)`;x.fillRect(0,0,w,h)}x.fillStyle=`hsl(${hue},55%,50%)`;x.beginPath();x.arc(w/2,h*.3,w*.2,0,7);x.fill();x.beginPath();x.ellipse(w/2,h*.8,w*.3,h*.25,0,0,7);x.fill();
    x.fillStyle='#222';x.font=`bold ${Math.round(w/10)}px sans-serif`;x.textAlign='center';x.fillText(label,w/2,h*.55);return c.toDataURL('image/png').split(',')[1]},{w,h,hue,label,alpha});
  const fp=path.join(OUT,file);fs.writeFileSync(fp,Buffer.from(b64,'base64'));return fp}
/* 화면에 떠 있는 안내 창 닫기 */
const closeModals=p=>p.evaluate(()=>document.querySelectorAll('.modal').forEach(m=>m.hidden=true));
/* 콘솔 에러 모으기 (외부 글꼴 차단 같은 네트워크 잡음은 뺌) */
function watch(page,name,errs){page.on('pageerror',e=>errs.push(name+': '+e.message));
  page.on('console',m=>{if(m.type()==='error'&&!/fonts\.googleapis|Failed to load resource|ERR_|net::/.test(m.text()))errs.push(name+' console: '+m.text().slice(0,200))})}
/* 같은 버튼이 메뉴 안에도 숨어 있으므로, 클릭은 보이는 것만 */
function visibleClicks(p){const c=p.click.bind(p);p.click=(sel,o)=>p.locator(sel+' >> visible=true').first().click(o)}
module.exports={visibleClicks,build,URL,OUT,makePng,closeModals,watch,out:()=>{build();return OUT}};
