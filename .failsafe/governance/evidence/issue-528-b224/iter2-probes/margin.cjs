// Baseline vs iteration-2 margin probe. argv[2] = path to proper-lockfile.
const fs=require('fs'),path=require('path'),os=require('os');
const lockfile=require(process.argv[2]);
const base=fs.mkdtempSync(path.join(os.tmpdir(),'b224m-')); const file=path.join(base,'risks.json'); const d=file+'.lock';
const n=Number(process.argv[3]||300); const lead=[]; const lag=[];
for(let i=0;i<n;i++){ Atomics.wait(new Int32Array(new SharedArrayBuffer(4)),0,0,Math.floor(Math.random()*1000));
  lockfile.lockSync(file,{realpath:false,stale:5000,fs:{...fs,rmdirSync:()=>undefined}});
  const acquiredWall=Date.now();                              // baseline: acquiredAt right after lockSync
  lead.push(fs.lstatSync(d).mtimeMs-acquiredWall);           // baseline extra margin = dir mtime lead over acquiredAt
  lockfile.unlockSync(file,{realpath:false,fs:{...fs,rmdirSync:()=>undefined}});
  const origin=Date.now();                                    // iteration 2: budget origin read before the marker create
  const m=path.join(d,'owner-1-'+i.toString(16).padStart(16,'0')); fs.closeSync(fs.openSync(m,'wx'));
  lag.push(fs.lstatSync(m).mtimeMs-origin);                   // iteration 2: marker mtime minus origin (negative = margin loss)
  fs.unlinkSync(m); fs.rmdirSync(d);
}
const st=a=>({min:+Math.min(...a).toFixed(3),max:+Math.max(...a).toFixed(3),mean:+(a.reduce((x,y)=>x+y,0)/a.length).toFixed(3)});
console.log(JSON.stringify({node:process.version,n,baselineDirMtimeLeadOverAcquiredAtMs:st(lead),iter2MarkerMtimeMinusOriginMs:st(lag)}));
fs.rmSync(base,{recursive:true,force:true});
