// helper: put placeholder art into slots
module.exports=async function fill(p){
  await p.evaluate(async()=>{
    const mk=(w,h,kind,col)=>new Promise(r=>{const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');
      if(kind!=='sd'){g.fillStyle='#e9e6e1';g.fillRect(0,0,w,h)}
      g.fillStyle=col;const fig=(cx,top,H)=>{const u=H/8;g.beginPath();g.arc(cx,top+u*.55,u*.55,0,7);g.fill();g.beginPath();g.roundRect(cx-u*.95,top+u*1.15,u*1.9,u*3.1,u*.5);g.fill();g.fillRect(cx-u*.8,top+u*4.1,u*.7,u*3.8);g.fillRect(cx+u*.1,top+u*4.1,u*.7,u*3.8)};
      if(kind==='full')fig(w/2,h*.03,h*.95);
      else if(kind==='sd'){const u=h/5;g.beginPath();g.arc(w/2,u*1.3,u*1.2,0,7);g.fill();g.beginPath();g.roundRect(w/2-u*.8,u*2.4,u*1.6,u*1.6,u*.3);g.fill();g.fillRect(w/2-u*.6,u*3.9,u*.5,u);g.fillRect(w/2+u*.1,u*3.9,u*.5,u)}
      else if(kind==='face'){g.beginPath();g.arc(w/2,h*.45,w*.3,0,7);g.fill();g.fillRect(w*.15,h*.8,w*.7,h*.2)}
      else if(kind==='pair'){fig(w*.38,h*.05,h*.95);g.fillStyle='#c46a6a';fig(w*.62,h*.2,h*.8)}
      g.fillStyle='#0003';g.font=(w/10|0)+'px sans-serif';g.fillText(kind,20,w/10+10);
      c.toBlob(b=>r(new File([b],kind+'.png',{type:'image/png'})))});
    const S=__T.S;const cols=['#5d7fa8','#c47b6e'];
    for(let i=0;i<S.chars.length;i++){const c=S.chars[i];for(const role of ['main','face','full','sd']){let j=c.images.findIndex(s=>s.role===role);if(j<0){c.images.push(__T.slotObj(role));j=c.images.length-1}
      const sz=role==='full'?[600,1700]:role==='sd'?[500,700]:role==='main'?[900,1100]:[700,700];
      await __T.handleFiles([await mk(sz[0],sz[1],role==='full'?'full':role==='sd'?'sd':'face',cols[i%2])],{slot:`chars.${i}.images.${j}`});
      document.querySelectorAll('#imgm').forEach(m=>m.hidden=true)}}
    if(window.NOPAIR){S.hide=S.hide||{};S.hide.pair=true;__T.renderAll();return}
    if(!S.pairImgs.length)S.pairImgs.push(__T.slotObj('main'));
    await __T.handleFiles([await mk(1400,1300,'pair','#5d7fa8')],{slot:'pairImgs.0'});document.querySelector('#imgm').hidden=true;
    __T.renderAll()});
  await p.waitForTimeout(800)}
