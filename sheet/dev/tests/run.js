/* 전체 테스트 실행기
   node run.js            모두 실행 (함께 편집 실연결 테스트는 인터넷 필요)
   node run.js --offline  인터넷이 필요한 테스트(p2*, scenario-coedit) 빼고 실행
   node run.js n1 rel     이름에 n1 또는 rel 이 들어간 테스트만
   각 테스트의 출력에서 FAIL·에러·타임아웃 같은 줄이 나오거나 종료 코드가 0이 아니면 실패로 본다. */
const {spawnSync}=require('child_process');const fs=require('fs'),path=require('path');
const args=process.argv.slice(2),offline=args.includes('--offline'),only=args.filter(a=>!a.startsWith('--'));
const NET=/^(p2|scenario-coedit)/;
const BAD=/pageerror|TypeError|ReferenceError|Error:|Timeout|FAIL |CRASH|화면 일부/;
const files=[...['render-pure.js','scenario-coedit.js'].map(f=>path.join(__dirname,f)),
  ...fs.readdirSync(path.join(__dirname,'regression')).filter(f=>f.endsWith('.js')).sort().map(f=>path.join(__dirname,'regression',f))]
  .filter(f=>{const n=path.basename(f,'.js');return(!offline||!NET.test(n))&&(!only.length||only.some(o=>n.includes(o)))});
require('./lib/harness').build();
const res=[];const t0=Date.now();
for(const f of files){const n=path.relative(__dirname,f);process.stdout.write(n.padEnd(34));const t=Date.now();
  const r=spawnSync(process.execPath,[f],{cwd:path.dirname(f),encoding:'utf8',timeout:600000,env:process.env});
  const out=(r.stdout||'')+(r.stderr||'');const bad=out.split('\n').filter(l=>BAD.test(l));const ok=r.status===0&&!bad.length;
  res.push({n,ok,bad,out});console.log((ok?'통과':'실패')+'  '+((Date.now()-t)/1000).toFixed(0)+'초'+(ok?'':'\n    '+(bad.slice(0,4).join('\n    ')||('종료 코드 '+r.status+(r.signal?' '+r.signal:'')))))}
const fail=res.filter(r=>!r.ok);
console.log(`\n${res.length-fail.length}/${res.length} 통과 · ${((Date.now()-t0)/60000).toFixed(1)}분`);
if(fail.length){fs.writeFileSync(path.join(require('./lib/harness').OUT,'last-fail.log'),fail.map(r=>'### '+r.n+'\n'+r.out).join('\n\n'));console.log('실패한 테스트의 전체 출력: tests/.out/last-fail.log')}
process.exit(fail.length?1:0);
