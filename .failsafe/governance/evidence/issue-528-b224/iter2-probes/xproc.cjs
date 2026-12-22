const fs=require('fs'),path=require('path'),os=require('os'),cp=require('child_process');
function sleep(ms){Atomics.wait(new Int32Array(new SharedArrayBuffer(4)),0,0,ms);}
function code(f){try{f();return 'ok'}catch(e){return e.code}}
const res={};
for (const share of ['ReadWrite, Delete','ReadWrite']) {
 for (const op of ['unlink','renameOut']) {
  const base=fs.mkdtempSync(path.join(os.tmpdir(),'b224x-')); const d=path.join(base,'x.lock'); fs.mkdirSync(d);
  const n='owner-1-0123456789abcdef'; const f=path.join(d,n); fs.writeFileSync(f,'',{flag:'wx'});
  const ready=path.join(base,'ready');
  const ps=cp.spawn('powershell',['-NoProfile','-Command',`$h=[System.IO.File]::Open('${f}','Open','Read','${share}'); New-Item -ItemType File '${ready}' | Out-Null; Start-Sleep -Milliseconds 2500; $h.Close()`],{stdio:'ignore'});
  const t0=Date.now(); while(!fs.existsSync(ready)&&Date.now()-t0<15000) sleep(20);
  const r={};
  if(op==='unlink'){ r.op=code(()=>fs.unlinkSync(f)); } else { r.op=code(()=>fs.renameSync(f,`${d}.${n}.gone`)); r.tombUnlink=code(()=>fs.unlinkSync(`${d}.${n}.gone`)); }
  r.list=fs.readdirSync(d); r.rmdir=code(()=>fs.rmdirSync(d));
  r.parent=fs.readdirSync(base).filter(x=>x!=='ready');
  res[`${share}|${op}`]=r;
  const t1=Date.now(); while(ps.exitCode===null&&Date.now()-t1<15000) sleep(50);
  try{ps.kill()}catch{}
  fs.rmSync(base,{recursive:true,force:true});
 }
}
console.log(JSON.stringify(res,null,1));
