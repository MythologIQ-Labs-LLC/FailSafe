// Iteration 3 probe of the fs primitives under U16 (a)/(b), the V8 claim gap and the
// T21 (e)(ii) release guard. Each case stages the swap by hand between the steps the plan
// names, then performs the plan's next fs call. Junctions on Windows, symlinks elsewhere.
// Usage: node swap.cjs
'use strict';
const fs = require('fs'); const os = require('os'); const path = require('path');
const code = (f) => { try { const v = f(); return v === undefined ? 'ok' : v; } catch (e) { return e.code || 'UNKNOWN'; } };
const link = (target, at) => fs.symlinkSync(target, at, process.platform === 'win32' ? 'junction' : 'dir');
const old = new Date(Date.now() - 60000);
const STALE = 'owner-1-0123456789abcdef'; const FRESH = 'owner-2-fedcba9876543210';
const isRealDir = (p) => { try { const s = fs.lstatSync(p); return s.isDirectory() && !s.isSymbolicLink(); } catch { return false; } };
function ws() { const base = fs.mkdtempSync(path.join(os.tmpdir(), 'b224s3-')); const d = path.join(base, 'risks.json.lock'); const out = path.join(base, 'outside'); fs.mkdirSync(out); return { base, d, out }; }
const res = {};
{ // U16 (a): listed one stale marker, then the directory is replaced by a claimed one
  const w = ws(); fs.mkdirSync(w.d); fs.writeFileSync(path.join(w.d, STALE), ''); fs.utimesSync(path.join(w.d, STALE), old, old); fs.utimesSync(w.d, old, old);
  const listed = fs.readdirSync(w.d);
  fs.rmSync(w.d, { recursive: true }); fs.mkdirSync(w.d); fs.closeSync(fs.openSync(path.join(w.d, FRESH), 'wx'));
  const r = { listed, step3Lstat: code(() => { fs.lstatSync(path.join(w.d, STALE)); }), recheckRealDir: isRealDir(w.d) };
  r.unlinkStale = code(() => fs.unlinkSync(path.join(w.d, STALE)));
  r.rmdir = code(() => fs.rmdirSync(w.d));
  r.replacementAfter = fs.readdirSync(w.d);
  res['U16 (a) replaced by a claimed directory'] = r; fs.rmSync(w.base, { recursive: true, force: true });
}
{ // U16 (b): listed one stale marker, then the directory is replaced by a link to a folder holding a stale file of that name
  const w = ws(); fs.mkdirSync(w.d); fs.writeFileSync(path.join(w.d, STALE), ''); fs.utimesSync(path.join(w.d, STALE), old, old); fs.utimesSync(w.d, old, old);
  const listed = fs.readdirSync(w.d);
  fs.rmSync(w.d, { recursive: true }); fs.writeFileSync(path.join(w.out, STALE), 'outside'); fs.utimesSync(path.join(w.out, STALE), old, old); link(w.out, w.d);
  const r = { listed, step3StaleThroughLink: code(() => fs.lstatSync(path.join(w.d, STALE)).mtimeMs < Date.now() - 5000), recheckRealDir: isRealDir(w.d) };
  r.outsideAfterRefusal = fs.readdirSync(w.out);
  r.withoutRecheck_unlink = code(() => fs.unlinkSync(path.join(w.d, STALE))); // what M11 would do
  r.outsideAfterM11 = fs.readdirSync(w.out);
  fs.unlinkSync(w.d); res['U16 (b) replaced by a link'] = r; fs.rmSync(w.base, { recursive: true, force: true });
}
{ // V8: a link swapped in between the claim's pre-write check and its wx create
  const w = ws(); fs.mkdirSync(w.d);
  const r = { step2RealDir: isRealDir(w.d) };
  fs.rmdirSync(w.d); link(w.out, w.d);
  const M = 'owner-3-00000000000000ab';
  r.step3Create = code(() => fs.closeSync(fs.openSync(path.join(w.d, M), 'wx')));
  r.outsideAfterCreate = fs.readdirSync(w.out);
  r.step4List = fs.readdirSync(w.d);
  r.step5RealDir = isRealDir(w.d);
  r.discard = code(() => fs.unlinkSync(path.join(w.d, M)));
  r.outsideAfterDiscard = fs.readdirSync(w.out);
  fs.unlinkSync(w.d); res['V8 claim through a link swapped in after step 2'] = r; fs.rmSync(w.base, { recursive: true, force: true });
}
{ // T21 (e)(ii) as re-targeted: the first rename attempt is replaced by "remove and re-create, EPERM"
  const w = ws(); let found = 0; const n = 200;
  for (let k = 0; k < n; k++) {
    fs.mkdirSync(w.d); const M = `owner-4-${k.toString(16).padStart(16, '0')}`; fs.closeSync(fs.openSync(path.join(w.d, M), 'wx'));
    fs.rmSync(w.d, { recursive: true }); fs.mkdirSync(w.d);
    if (isRealDir(w.d) && code(() => { fs.lstatSync(path.join(w.d, M)); }) === 'ok') found++;
    fs.rmdirSync(w.d);
  }
  res['T21 (e)(ii) guard after replacement: marker found'] = `${found}/${n}`; fs.rmSync(w.base, { recursive: true, force: true });
}
console.log(JSON.stringify({ node: process.version, platform: `${process.platform}-${process.arch}`, res }, null, 1));
