// Judge iter-2 probe: real baseline ShadowGenomeManager.initialize() in two processes on a brand-new dir.
'use strict';
const path=require('path'),fs=require('fs'),os=require('os'),cp=require('child_process');
const EXT=process.argv[2];
const {ShadowGenomeManager}=require(path.join(EXT,'out/qorelogic/shadow/ShadowGenomeManager.js'));
if(process.argv[3]==='child'){
  const dir=process.argv[4];
  console.log=()=>{};console.error=()=>{};
  const m=new ShadowGenomeManager({getFailSafeDir:()=>dir,getConfig:()=>({})},{});
  m.initialize().then(()=>{process.stdout.write(JSON.stringify(m.getAvailability()));process.exit(0);});
  return;
}
(async()=>{
  const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'j502race-'));const tally={};
  for(let i=0;i<Number(process.argv[3]||20);i++){
    const d=path.join(tmp,'r'+i);
    const run=()=>new Promise(r=>{const k=cp.spawn(process.execPath,[__filename,EXT,'child',d]);let s='';k.stdout.on('data',x=>s+=x);k.on('close',()=>r(s))});
    const out=await Promise.all([run(),run()]);
    for(const o of out){let a;try{a=JSON.parse(o);}catch{a={available:'crash'}};const k=a.available===true?'available':(a.reason+':'+String(a.message).slice(0,40));tally[k]=(tally[k]||0)+1;}
  }
  console.log(JSON.stringify(tally));
})();
