const OUT=require('../lib/harness').out(); /* 테스트용 사본을 만들고 산출물 폴더를 받음 */
const {chromium}=require('playwright');const fill=require('./fill.js');(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1500,height:1500}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+OUT+'/test.html');await p.waitForTimeout(800);
const n=+process.argv[2];await p.evaluate(n=>{const S=__T.S;if(n===1)S.chars.splice(1);else while(S.chars.length<n){const c=JSON.parse(JSON.stringify(S.chars[0]));c.id='x'+S.chars.length;c.label='C';c.name='세번째';c.theme='#6a9c78';c.images=[];S.chars.push(c)}__T.renderAll()},n);
await fill(p);await p.click('#vClean');await p.waitForTimeout(500);
const sz=await p.evaluate(()=>{const sh=document.querySelector('#sheet');const z=sh.getBoundingClientRect().width/sh.offsetWidth;return {W:sh.offsetWidth,H:sh.offsetHeight,slots:[...sh.querySelectorAll('.slot.has')].map(e=>{const r=e.getBoundingClientRect();return (e.dataset.slot||'').replace(/chars\.|images\./g,'')+':'+Math.round(r.width/z)+'x'+Math.round(r.height/z)})}});console.log(JSON.stringify(sz));
await (await p.$('#sheet')).screenshot({path:'look_n'+n+'.png'});console.log('errs',errs);await b.close()})();
