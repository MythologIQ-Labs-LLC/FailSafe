// V7 probe: can a held lock directory be released by renaming it, marker inside, to a
// per-claim tombstone name, and then removing the tombstone? Windows handle cases.
// Every child is started here and waited for (or killed) before the next case.
// Usage: node dirrename.cjs
'use strict';
const fs = require('fs'); const os = require('os'); const path = require('path'); const cp = require('child_process');
const sleep = (ms) => Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms);
const code = (f) => { try { f(); return 'ok'; } catch (e) { return e.code || String(e); } };
const M = 'owner-1-0123456789abcdef';
function setup() {
  const base = fs.mkdtempSync(path.join(os.tmpdir(), 'b224r3-'));
  const d = path.join(base, 'risks.json.lock'); fs.mkdirSync(d);
  fs.closeSync(fs.openSync(path.join(d, M), 'wx'));
  return { base, d, t: `${d}.${M}`, ready: path.join(base, 'ready') };
}
function waitReady(f, child) { const t0 = Date.now(); while (!fs.existsSync(f) && Date.now() - t0 < 15000 && alive(child.pid)) sleep(20); return fs.existsSync(f); }
// child.exitCode needs the event loop, which this synchronous probe blocks; probe the pid instead.
const alive = (pid) => { try { process.kill(pid, 0); return true; } catch { return false; } };
function finish(child) { const t0 = Date.now(); while (alive(child.pid) && Date.now() - t0 < 15000) sleep(50); if (alive(child.pid)) { child.kill(); sleep(200); return 'killed'; } return 'exited'; }
function release(s, r) {
  r.rename = code(() => fs.renameSync(s.d, s.t));
  r.lockPathAfter = fs.existsSync(s.d) ? 'present' : 'absent';
  if (r.rename === 'ok') {
    r.tombUnlink = code(() => fs.unlinkSync(path.join(s.t, M)));
    r.tombRmdir = code(() => fs.rmdirSync(s.t));
  } else if (s.fallback) {
    // Plan iteration 3 LD7 fallback: unlink the marker by exact name, then one rmdir.
    r.fallbackUnlink = code(() => fs.unlinkSync(path.join(s.d, M)));
    if (r.fallbackUnlink === 'ok') r.fallbackRmdir = code(() => fs.rmdirSync(s.d));
    r.lockPathAfterFallback = fs.existsSync(s.d) ? 'present' : 'absent';
  }
  return r;
}
const res = {};
{ const s = setup(); res['a no handle'] = release(s, {}); fs.rmSync(s.base, { recursive: true, force: true }); }
{ const s = setup(); const fd = fs.openSync(path.join(s.d, M), 'r'); const r = release(s, {}); fs.closeSync(fd); res['b same-process handle on marker (r)'] = r; fs.rmSync(s.base, { recursive: true, force: true }); }
{ const s = setup(); s.fallback = true; const fd = fs.openSync(path.join(s.d, M), 'r'); const r = release(s, {}); fs.closeSync(fd); res['b2 same as b, then the fallback (handle still open)'] = r; fs.rmSync(s.base, { recursive: true, force: true }); }
for (const share of ['ReadWrite, Delete', 'ReadWrite']) {
  const s = setup(); s.fallback = true; const f = path.join(s.d, M);
  const ps = cp.spawn('powershell', ['-NoProfile', '-Command', `$h=[System.IO.File]::Open('${f}','Open','Read','${share}'); New-Item -ItemType File '${s.ready}' | Out-Null; Start-Sleep -Milliseconds 2500; $h.Close()`], { stdio: 'ignore' });
  const r = { childReady: waitReady(s.ready, ps) }; release(s, r);
  r.childExit = finish(ps);
  if (fs.existsSync(s.d)) { s.fallback = false; r.afterChildExit = {}; release(s, r.afterChildExit); }
  res[`c other process holds marker, FileShare ${share}`] = r; fs.rmSync(s.base, { recursive: true, force: true });
}
{
  const s = setup();
  const w = cp.spawn(process.execPath, ['-e', `const fs=require('fs');const w=fs.watch(${JSON.stringify(s.d)},()=>{});fs.writeFileSync(${JSON.stringify(s.ready)},'');setTimeout(()=>{try{w.close()}catch{};process.exit(0)},2500);w.on('error',()=>{})`], { stdio: 'ignore' });
  const r = { childReady: waitReady(s.ready, w) }; release(s, r); r.childExit = finish(w);
  res['d other process fs.watch on the lock directory'] = r; fs.rmSync(s.base, { recursive: true, force: true });
}
{
  const s = setup();
  const ps = cp.spawn('powershell', ['-NoProfile', '-Command', `[System.IO.Directory]::SetCurrentDirectory('${s.d}'); New-Item -ItemType File '${s.ready}' | Out-Null; Start-Sleep -Milliseconds 2500`], { stdio: 'ignore' });
  const r = { childReady: waitReady(s.ready, ps) }; release(s, r); r.childExit = finish(ps);
  if (r.rename !== 'ok') { r.afterChildExit = {}; release(s, r.afterChildExit); }
  res['e other process has the lock directory as its working directory'] = r; fs.rmSync(s.base, { recursive: true, force: true });
}
{
  // A tombstone name already present (not produced by this protocol; an outside actor).
  const s = setup(); fs.mkdirSync(s.t); fs.writeFileSync(path.join(s.t, 'x'), '');
  res['f tombstone name taken by a non-empty directory'] = { rename: code(() => fs.renameSync(s.d, s.t)), markerStillAtLockPath: fs.existsSync(path.join(s.d, M)) };
  fs.rmSync(s.base, { recursive: true, force: true });
}
console.log(JSON.stringify({ node: process.version, platform: `${process.platform}-${process.arch}`, res }, null, 1));
