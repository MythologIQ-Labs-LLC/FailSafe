// V7 probe: how often does each release shape fail its first attempt on this host, idle and
// while other processes poll the lock directory the way waiters do (stat / lstat in a loop)?
//   rename: renameSync(lockDir, tomb) with the marker inside, then unlink tomb/marker, rmdir tomb
//   unlink: unlinkSync(lockDir/marker), then rmdirSync(lockDir)
// Each cycle: mkdir, create the marker with wx (closed at once), release immediately.
// Usage: node release-contention.cjs <cycles> <pollers>
'use strict';
const fs = require('fs'); const os = require('os'); const path = require('path'); const cp = require('child_process');
const sleep = (ms) => Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms);
const code = (f) => { try { f(); return 'ok'; } catch (e) { return e.code || 'UNKNOWN'; } };
const alive = (pid) => { try { process.kill(pid, 0); return true; } catch { return false; } };
const cycles = Number(process.argv[2] || 300); const pollers = Number(process.argv[3] || 0);
const base = fs.mkdtempSync(path.join(os.tmpdir(), 'b224c3-'));
const d = path.join(base, 'risks.json.lock'); const stop = path.join(base, 'stop');
const kids = [];
for (let i = 0; i < pollers; i++) {
  kids.push(cp.spawn(process.execPath, ['-e', `const fs=require('fs');const s=()=>Atomics.wait(new Int32Array(new SharedArrayBuffer(4)),0,0,1);while(!fs.existsSync(${JSON.stringify(stop)})){try{fs.statSync(${JSON.stringify(d)})}catch{}try{fs.lstatSync(${JSON.stringify(d)})}catch{}s()}`], { stdio: 'ignore' }));
}
sleep(pollers ? 500 : 0);
const tally = () => ({ cycles: 0, firstAttemptFailed: {}, failedAfter3: 0, leftovers: 0 });
const out = { rename: tally(), unlink: tally() };
const note = (t, c) => { t.firstAttemptFailed[c] = (t.firstAttemptFailed[c] || 0) + 1; };
function attempt3(t, f) { let c = f(); if (c !== 'ok') { note(t, c); for (let k = 2; k <= 3 && c !== 'ok'; k++) { sleep(20); c = f(); } } if (c !== 'ok') t.failedAfter3++; return c; }
for (let k = 0; k < cycles; k++) {
  for (const shape of ['rename', 'unlink']) {
    const t = out[shape]; t.cycles++;
    const m = `owner-${process.pid}-${k.toString(16).padStart(16, '0')}`;
    fs.mkdirSync(d); fs.closeSync(fs.openSync(path.join(d, m), 'wx'));
    if (shape === 'rename') {
      const tomb = `${d}.${m}`;
      if (attempt3(t, () => code(() => fs.renameSync(d, tomb))) === 'ok') { attempt3(t, () => code(() => fs.unlinkSync(path.join(tomb, m)))); attempt3(t, () => code(() => fs.rmdirSync(tomb))); }
    } else {
      if (attempt3(t, () => code(() => fs.unlinkSync(path.join(d, m)))) === 'ok') attempt3(t, () => code(() => fs.rmdirSync(d)));
    }
    if (fs.readdirSync(base).some((n) => n.startsWith('risks.json.lock'))) { t.leftovers++; fs.rmSync(d, { recursive: true, force: true }); for (const n of fs.readdirSync(base)) if (n.startsWith('risks.json.lock.')) fs.rmSync(path.join(base, n), { recursive: true, force: true }); }
  }
}
fs.writeFileSync(stop, '');
const t0 = Date.now(); while (kids.some((c) => alive(c.pid)) && Date.now() - t0 < 10000) sleep(50);
for (const c of kids) if (alive(c.pid)) c.kill();
fs.rmSync(base, { recursive: true, force: true });
console.log(JSON.stringify({ node: process.version, platform: `${process.platform}-${process.arch}`, cycles, pollers, out }));
