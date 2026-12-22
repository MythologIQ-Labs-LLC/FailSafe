const fs = require('fs'), path = require('path'), os = require('os');
const base = fs.mkdtempSync(path.join(os.tmpdir(), 'b224i2-'));
const out = {};
function code(f){ try { f(); return 'ok'; } catch(e){ return e.code; } }
// 1 unlink with handle open -> rmdir
{ const d = path.join(base,'u.lock'); fs.mkdirSync(d); const m = path.join(d,'owner-1-0123456789abcdef'); fs.closeSync(fs.openSync(m,'wx'));
  const h = fs.openSync(m,'r'); out.unlink = code(()=>fs.unlinkSync(m)); out.unlinkReaddir = fs.readdirSync(d); out.unlinkRmdir = code(()=>fs.rmdirSync(d));
  fs.closeSync(h); out.unlinkRmdirAfterClose = code(()=>fs.rmdirSync(d)); }
// 2 rename-out with handle open -> rmdir
{ const d = path.join(base,'r.lock'); fs.mkdirSync(d); const n='owner-2-0123456789abcdef'; const m = path.join(d,n); fs.closeSync(fs.openSync(m,'wx'));
  const h = fs.openSync(m,'r'); const t = `${d}.${n}.gone`;
  out.renameOut = code(()=>fs.renameSync(m,t)); out.renameReaddir = fs.readdirSync(d); out.renameRmdir = code(()=>fs.rmdirSync(d));
  out.tombUnlink = code(()=>fs.unlinkSync(t)); out.parentAfterTombUnlinkWithHandle = fs.readdirSync(base).filter(x=>x.startsWith('r.lock'));
  fs.closeSync(h); out.parentAfterClose = fs.readdirSync(base).filter(x=>x.startsWith('r.lock')); out.dirGone = !fs.existsSync(d);
  out.recreate = code(()=>fs.mkdirSync(d)); fs.rmdirSync(d); }
// 3 dir mtime / birthtime behaviour
{ const d = path.join(base,'m.lock'); fs.mkdirSync(d); const fut = new Date(Math.ceil(Date.now()/1000)*1000+5); fs.utimesSync(d,fut,fut);
  const s0 = fs.lstatSync(d,{bigint:true}); const n='owner-3-0123456789abcdef'; const m=path.join(d,n);
  Atomics.wait(new Int32Array(new SharedArrayBuffer(4)),0,0,30);
  fs.closeSync(fs.openSync(m,'wx')); const s1 = fs.lstatSync(d,{bigint:true});
  Atomics.wait(new Int32Array(new SharedArrayBuffer(4)),0,0,30);
  fs.renameSync(m, `${d}.${n}.gone`); const s2 = fs.lstatSync(d,{bigint:true}); fs.unlinkSync(`${d}.${n}.gone`);
  out.mtime = { probeFutureMs: Number(s0.mtimeNs/1000000n) - Date.now(), afterCreateChanged: s1.mtimeNs!==s0.mtimeNs, afterCreateMinusNowMs: Number(s1.mtimeNs/1000000n)-Date.now(), afterRenameOutChanged: s2.mtimeNs!==s1.mtimeNs, birthStable: s0.birthtimeNs===s1.birthtimeNs && s1.birthtimeNs===s2.birthtimeNs, inoStable: s0.ino===s2.ino, birthNonZero: s0.birthtimeNs!==0n };
  fs.rmdirSync(d); fs.mkdirSync(d); const s3 = fs.lstatSync(d,{bigint:true}); out.mtime.recreatedSameIno = s3.ino===s0.ino; out.mtime.recreatedSameBirth = s3.birthtimeNs===s0.birthtimeNs; fs.rmdirSync(d); }
// 4 junction semantics
{ const tgt = path.join(base,'outside'); fs.mkdirSync(tgt); const n='owner-4-0123456789abcdef'; fs.writeFileSync(path.join(tgt,n),''); const j = path.join(base,'j.lock');
  fs.symlinkSync(tgt,j,'junction'); const st = fs.lstatSync(j); out.junction = { lstatIsDir: st.isDirectory(), lstatIsLink: st.isSymbolicLink(), readdir: fs.readdirSync(j), statIsDir: fs.statSync(j).isDirectory() };
  out.junction.renameThroughLink = code(()=>fs.renameSync(path.join(j,n), path.join(base,'jt'))); out.junction.outsideAfter = fs.readdirSync(tgt);
  out.junction.rmdirLink = code(()=>fs.rmdirSync(j)); out.junction.targetSurvives = fs.existsSync(tgt); }
// 5 timestamp lag: mtime of a new file vs Date.now() just before creation
{ const d = path.join(base,'lag'); fs.mkdirSync(d); let minLag = Infinity, maxLag = -Infinity, dirMin = Infinity;
  for (let i=0;i<3000;i++){ const t0 = Date.now(); const m = path.join(d,'f'+i); fs.closeSync(fs.openSync(m,'wx')); const mt = fs.lstatSync(m).mtimeMs; const dm = fs.lstatSync(d).mtimeMs; minLag=Math.min(minLag, mt-t0); maxLag=Math.max(maxLag, mt-t0); dirMin=Math.min(dirMin, dm-t0); fs.unlinkSync(m);} 
  out.lag = { fileMtimeMinusNowBefore_min: minLag, max: maxLag, dirMtimeMinusNowBefore_min: dirMin }; }
// 6 sequential cycles with rename-out
{ const d = path.join(base,'cyc.lock'); let ok=0; for (let i=0;i<3000;i++){ fs.mkdirSync(d); const n=`owner-6-${i.toString(16).padStart(16,'0')}`; const m=path.join(d,n); fs.closeSync(fs.openSync(m,'wx')); if (fs.readdirSync(d).length!==1) throw 1; const t=`${d}.${n}.gone`; fs.renameSync(m,t); fs.unlinkSync(t); fs.rmdirSync(d); ok++; } out.cycles = ok; }
fs.rmSync(base,{recursive:true,force:true});
console.log(JSON.stringify(out,null,1));
