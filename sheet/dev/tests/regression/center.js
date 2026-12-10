/* 2명(마주보기) 자료에서 아래 띠(의상 등)가 넓어져도 위쪽 세 칸이 왼쪽으로 쏠리지 않고 가운데에 있는지 (2026-12-10 사용자 제보) */
const OUT=require('../lib/harness').out();const H=require('../lib/harness');const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1600,height:1000}});await p.goto(H.URL());await p.waitForTimeout(1500);
const r=await p.evaluate(()=>{while(__T.S.chars.length<2)__T.act('addChar',{dataset:{}});const S=__T.S;S.layout='auto';
  const cv=document.createElement('canvas');cv.width=300;cv.height=800;const x=cv.getContext('2d');x.fillStyle='#c9f';x.fillRect(0,0,300,800);__T.IM.zz={id:'zz',src:cv.toDataURL(),w:300,h:800,alpha:false};
  for(const q of S.chars){q.outfits=[];for(let k=0;k<(q===S.chars[1]?10:5);k++)q.outfits.push({id:'o'+k+q.id,name:'',note:'',images:[{img:'zz',role:'full'}]})}__T.renderAll();
  const sh=document.getElementById('sheet'),g=sh.querySelector('.grid'),t=sh.querySelector('.tail');if(!t)return{err:'아래 띠 없음'};
  if(t.classList.contains('inmid')){g.after(t);t.classList.remove('inmid')}
  const w=document.createElement('div');w.style.cssText='width:2600px;height:10px;flex:none';t.querySelector('.tgrp').appendChild(w);
  const s=sh.getBoundingClientRect(),K=[...g.children].map(e=>e.getBoundingClientRect());return{l:Math.round(K[0].left-s.left),r:Math.round(s.right-K[K.length-1].right)}});
console.log(r.err?'FAIL '+r.err:Math.abs(r.l-r.r)<=2?'PASS 가운데 정렬  · 왼쪽 '+r.l+' / 오른쪽 '+r.r:'FAIL 한쪽으로 쏠림 · 왼쪽 '+r.l+' / 오른쪽 '+r.r);await b.close()})();
