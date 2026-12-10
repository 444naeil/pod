const OUT=require('../lib/harness').out(); /* 테스트용 사본을 만들고 산출물 폴더를 받음 */
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1500,height:1100}});
const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+OUT+'/test.html');await p.waitForTimeout(900);
for(const lay of ['mirror','rows','columns']){
  await p.evaluate(l=>{__T.S.layout=l;__T.S.arr=null;__T.renderAll();__T.act('arrHalf',{dataset:{k:'3'}});__T.act('arrHalf',{dataset:{k:'6'}});__T.renderAll()},lay);await p.waitForTimeout(400);
  console.log(lay,await p.evaluate(()=>({arr:JSON.stringify(__T.S.arr),hs:document.querySelectorAll('#sheet .cols2.hs').length,btn:document.querySelectorAll('.ahf.on').length})));
  await p.screenshot({path:'half_'+lay+'.png'});
}
// legacy data: two-field list should still pair colours and blocks
await p.evaluate(()=>{__T.S.arr=[['colors','R'],['blocks','R']];__T.renderAll()});
console.log('errs',errs);await b.close()})();
