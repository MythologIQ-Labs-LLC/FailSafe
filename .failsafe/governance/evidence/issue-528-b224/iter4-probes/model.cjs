// Plan iteration 4 mutation model (#528 B224). NOT product code.
// LD4 (claim), LD5 (reap), LD6 (ownership) and LD7 (release, iteration 4 single guard site) are transcribed
// from the plan text onto the real file system, together with the in-process tests the plan names
// (U2, U3, U5, U8, U9, U13, U14, U15, U16, T21 (e)). Each test runs against the correct transcription
// and against every mutant; the run exits 0 only when the correct build passes every test and EVERY test
// named for a mutant fails against that mutant.
// M1 (Phase 1 multiprocess), M5 (proper-lockfile getLocks) and M7 (acquire budget origin) are walked in
// the plan text, not modelled here.
// Rules followed by the tests, as the plan requires: every swap made inside a patched fs function uses
// functions captured before any patch (R below), never fs.rmSync.
// Usage: node model.cjs   (prints JSON)
'use strict';
const fs = require('fs'); const os = require('os'); const path = require('path');
const R = { rename: fs.renameSync, unlink: fs.unlinkSync, rmdir: fs.rmdirSync, mkdir: fs.mkdirSync, symlink: fs.symlinkSync,
  readdir: fs.readdirSync, lstat: fs.lstatSync, write: fs.writeFileSync, utimes: fs.utimesSync, open: fs.openSync, close: fs.closeSync };
const ATT = 3; const PATTERN = /^owner-\d+-[0-9a-f]{16}$/; const TRANSIENT = new Set(['EPERM', 'EACCES', 'EBUSY']);
const code = (e) => (e && e.code) || 'UNKNOWN';
const err = (c) => Object.assign(new Error(c), { code: c });
let M = {}; // active mutant flags
let seq = 0;

// ---- LD4 / LD6 ----
function isRealDir(p) { try { const s = fs.lstatSync(p); return s.isDirectory() && !s.isSymbolicLink(); } catch { return false; } }
function isOwned(c) {
  try { if (!M.M16 && !isRealDir(c.lockDir)) return false; if (M.M4) return isRealDir(c.lockDir); return fs.lstatSync(path.join(c.lockDir, c.marker)).isFile(); }
  catch { return false; }
}
function retryTransient(op, extra = []) {
  for (let i = 1; i <= ATT; i++) {
    try { op(); return true; } catch (e) { if (code(e) === 'ENOENT') return true; if (!(TRANSIENT.has(code(e)) || extra.includes(code(e))) || i === ATT) return false; }
  }
  return false;
}
function discardMarker(lockDir, marker) { return retryTransient(() => fs.unlinkSync(path.join(lockDir, marker))); }
function claimOwnership(lockDir, now) {
  const origin = now();
  if (!M.M14 && !isRealDir(lockDir)) return null;
  const marker = `owner-${process.pid}-${(seq++).toString(16).padStart(16, '0')}`;
  try { fs.closeSync(fs.openSync(path.join(lockDir, marker), 'wx')); } catch { return null; }
  let names; try { names = fs.readdirSync(lockDir); } catch { names = null; }
  const sole = names !== null && (M.M2 ? names.includes(marker) : names.length === 1 && names[0] === marker);
  if (!sole || (!M.M15 && !isRealDir(lockDir))) { discardMarker(lockDir, marker); return null; }
  return { lockDir, marker, origin };
}
const tombstonePath = (c) => `${c.lockDir}.${c.marker}`;

// ---- LD7 (iteration 4): one guard site before every rename attempt and before the fallback ----
function releaseOwnership(c, budgetLeft) {
  const guard = () => budgetLeft() && isOwned(c);
  for (let i = 1; i <= ATT + 1; i++) {
    const guarded = M.M6 ? i === 1 : M.M13 ? i <= ATT : true;
    if (guarded && !guard()) return M.M12 ? fallbackRemove(c) : 'guard-failed';
    if (i > ATT) return fallbackRemove(c);
    try { fs.renameSync(c.lockDir, tombstonePath(c)); return removeTombstone(c); }
    catch (e) { if (code(e) === 'ENOENT') return 'rename-enoent'; if (!TRANSIENT.has(code(e))) return `rename-${code(e)}`; }
  }
  return 'unreachable';
}
function fallbackRemove(c) {
  if (!discardMarker(c.lockDir, c.marker)) return 'fallback-unlink-failed';
  const n = M.M9 ? ATT : 1;
  for (let i = 1; i <= n; i++) { try { fs.rmdirSync(c.lockDir); return 'fallback-removed'; } catch (e) { if (code(e) === 'ENOENT') return 'fallback-removed'; } }
  return 'fallback-rmdir-failed';
}
function removeTombstone(c) {
  const t = tombstonePath(c);
  const a = retryTransient(() => fs.unlinkSync(path.join(t, c.marker)));
  const b = a && retryTransient(() => fs.rmdirSync(t), ['ENOTEMPTY']);
  return b ? 'renamed-clean' : 'renamed-tombstone-left';
}

// ---- LD5 ----
function reapStale(lockDir, staleMs) {
  const old = (ms) => ms < Date.now() - staleMs;
  const call = (f) => { if (M.M10) return { v: f() }; try { return { v: f() }; } catch (e) { return { e: code(e) }; } };
  const recheck = () => { if (isRealDir(lockDir)) return null; try { R.lstat(lockDir); return 'ENOTDIR'; } catch { return 'ELOCKED'; } };
  const s1 = call(() => (M.M8 ? fs.statSync : fs.lstatSync)(lockDir));
  if (s1.e) return s1.e === 'ENOENT' ? 'ELOCKED' : s1.e;
  if (!s1.v.isDirectory() || s1.v.isSymbolicLink()) return 'ENOTDIR';
  if (!old(s1.v.mtimeMs)) return 'ELOCKED';
  const s2 = call(() => fs.readdirSync(lockDir));
  if (s2.e) return s2.e === 'ENOENT' ? 'ELOCKED' : s2.e;
  const names = s2.v; if (names.some((n) => !PATTERN.test(n))) return 'ENOTEMPTY';
  for (const n of names) {
    const s3 = call(() => fs.lstatSync(path.join(lockDir, n)));
    if (s3.e === 'ENOENT') continue; if (s3.e) return s3.e;
    if (!s3.v.isFile()) return 'ENOTEMPTY'; if (!M.M3 && !old(s3.v.mtimeMs)) return 'ELOCKED';
  }
  for (const n of names) {
    if (!M.M11) { const r = recheck(); if (r) return r; }
    const s4 = call(() => fs.unlinkSync(path.join(lockDir, n)));
    if (s4.e && s4.e !== 'ENOENT') return s4.e;
  }
  if (!M.M17) { const r = recheck(); if (r) return r; }
  const s5 = call(() => fs.rmdirSync(lockDir));
  if (!s5.e || ['ENOENT', 'ENOTEMPTY'].includes(s5.e)) return 'ELOCKED';
  return s5.e;
}

// ---- test scaffolding ----
let base; const patches = [];
function patch(name, impl) { const orig = fs[name]; fs[name] = impl; patches.push(() => { fs[name] = orig; }); }
function setup() { base = fs.mkdtempSync(path.join(os.tmpdir(), 'b224m-')); return path.join(base, 'risks.json.lock'); }
function teardown() { while (patches.length) patches.pop()(); fs.rmSync(base, { recursive: true, force: true }); }
const past = () => new Date(Date.now() - 60000);
const back = (p) => R.utimes(p, past(), past());
const claimFresh = (lockDir) => { R.mkdir(lockDir); const c = claimOwnership(lockDir, () => 0); if (!c) throw new Error('setup claim failed'); return c; };
const lockPathRename = (lockDir, f) => patch('renameSync', (p, q) => (String(p) === lockDir ? f(p, q) : R.rename(p, q)));
const exists = (p) => { try { R.lstat(p); return true; } catch { return false; } };
function check(cond, what) { if (!cond) throw new Error(what); }

const TESTS = {
  'U2'() { const d = setup(); R.mkdir(d); R.write(path.join(d, 'owner-9-00000000000000ff'), '');
    const c = claimOwnership(d, () => 0); check(c === null, 'claim must be null'); check(JSON.stringify(R.readdir(d)) === '["owner-9-00000000000000ff"]', 'only the foreign marker remains'); },
  'U3 (i) missing'() { const d = setup(); check(claimOwnership(d, () => 0) === null && !exists(d), 'null and nothing created'); },
  'U3 (i) link'() { const d = setup(); const out = path.join(base, 'out'); R.mkdir(out); back(out); const m0 = R.lstat(out).mtimeMs; R.symlink(out, d, 'junction');
    check(claimOwnership(d, () => 0) === null, 'null'); check(R.readdir(out).length === 0, 'outside empty');
    check(R.lstat(out).mtimeMs === m0, 'nothing was written through the link (outside mtime unchanged)'); },
  'U3 (ii)'() { const d = setup(); const out = path.join(base, 'out'); R.mkdir(out); R.mkdir(d); let n = 0;
    patch('lstatSync', (p, o) => { const r = R.lstat(p, o); if (String(p) === d && ++n === 1) { R.rmdir(d); R.symlink(out, d, 'junction'); } return r; });
    check(claimOwnership(d, () => 0) === null, 'null'); check(R.readdir(out).length === 0, 'outside empty'); },
  'U5'() { const d = setup(); R.mkdir(d); const m = path.join(d, 'owner-1-00000000000000aa'); R.write(m, ''); back(d);
    check(reapStale(d, 5000) === 'ELOCKED' && exists(m), 'fresh marker: nothing removed'); },
  'U8 marker unlinked'() { const d = setup(); const c = claimFresh(d); check(isOwned(c), 'owned after claim');
    R.unlink(path.join(d, c.marker)); check(!isOwned(c), 'not owned after marker unlinked'); },
  'U8 replaced'() { const d = setup(); const c = claimFresh(d); fs.rmSync(d, { recursive: true }); R.mkdir(d); check(!isOwned(c), 'not owned after replacement'); },
  'U8 link'() { const d = setup(); const c = claimFresh(d); const out = path.join(base, 'out'); R.mkdir(out); R.write(path.join(out, c.marker), '');
    R.unlink(path.join(d, c.marker)); R.rmdir(d); R.symlink(out, d, 'junction'); check(!isOwned(c), 'not owned through a link holding the marker'); },
  'U9 owned'() { const d = setup(); const c = claimFresh(d); const before = JSON.stringify(R.readdir(base).filter((x) => x !== 'risks.json.lock'));
    releaseOwnership(c, () => true); check(!exists(d) && !exists(tombstonePath(c)), 'lock and tombstone gone');
    check(JSON.stringify(R.readdir(base)) === before, 'parent as before'); },
  'U9 foreign'() { u9('foreign'); },
  'U9 budget'() { u9('budget'); },
  'U13 (i)'() { const d = setup(); const c = claimFresh(d); let n = 0; lockPathRename(d, (p, q) => { if (++n === 1) throw err('EBUSY'); return R.rename(p, q); });
    releaseOwnership(c, () => true); check(!exists(d) && !exists(tombstonePath(c)), 'lock and tombstone gone'); },
  'U13 (ii)'() { const d = setup(); const c = claimFresh(d); lockPathRename(d, () => { throw err('EPERM'); }); releaseOwnership(c, () => true); check(!exists(d), 'lock gone'); },
  'U13 (iii)'() { const d = setup(); const c = claimFresh(d); let rm = 0; lockPathRename(d, () => { throw err('EPERM'); });
    patch('rmdirSync', (p) => { if (String(p) === d) { rm++; throw err('EPERM'); } return R.rmdir(p); });
    releaseOwnership(c, () => true); check(rm === 1, `rmdir of the lock path called exactly once (got ${rm})`); check(exists(d) && R.readdir(d).length === 0, 'empty dir left'); },
  'U13 (iv)'() { const d = setup(); const c = claimFresh(d); lockPathRename(d, () => { throw err('EPERM'); });
    patch('unlinkSync', (p) => { if (String(p) === path.join(d, c.marker)) throw err('EBUSY'); return R.unlink(p); });
    releaseOwnership(c, () => true); check(exists(path.join(d, c.marker)), 'marker and dir left'); },
  'U13 (v)'() { const d = setup(); const c = claimFresh(d); const tm = path.join(tombstonePath(c), c.marker);
    patch('unlinkSync', (p) => { if (String(p) === tm) throw err('EBUSY'); return R.unlink(p); });
    releaseOwnership(c, () => true); check(!exists(d) && exists(tm), 'lock free, tombstone left with its marker'); },
  'U13 (vi)'() { const d = setup(); const c = claimFresh(d); let k = 0; let spent = false; let rm = 0;
    lockPathRename(d, () => { if (++k === ATT) spent = true; throw err('EPERM'); });
    patch('rmdirSync', (p) => { if (String(p) === d) rm++; return R.rmdir(p); });
    releaseOwnership(c, () => !spent);
    check(k === ATT, `${ATT} rename attempts (got ${k})`); check(exists(path.join(d, c.marker)), 'marker and dir left'); check(rm === 0, 'no rmdir of the lock path'); },
  'U14 (i)'() { const d = setup(); const out = path.join(base, 'out'); R.mkdir(out); const f = path.join(out, 'owner-1-0123456789abcdef'); R.write(f, ''); back(f); back(out);
    R.symlink(out, d, 'junction'); let listed = 0; patch('readdirSync', (p, o) => { if (String(p) === d) listed++; return R.readdir(p, o); });
    const r = reapStale(d, 5000); check(r === 'ENOTDIR', `ENOTDIR (got ${r})`); check(exists(f) && exists(d), 'outside file and link intact'); check(listed === 0, 'nothing behind the link listed'); },
  'U14 (ii)'() { const d = setup(); const out = path.join(base, 'out'); R.mkdir(out); R.symlink(out, d, 'junction');
    const r = reapStale(d, 5000); check(r === 'ENOTDIR', `fresh target: ENOTDIR (got ${r})`); },
  'U15'() {
    const expect = { ENOENT: 'ELOCKED', EPERM: 'EPERM', EACCES: 'EACCES', EBUSY: 'EBUSY', EIO: 'EIO' };
    for (const fn of ['lstatSync', 'readdirSync', 'unlinkSync', 'rmdirSync']) for (const c of Object.keys(expect)) {
      const d = setup(); R.mkdir(d); const m = path.join(d, 'owner-1-00000000000000aa'); R.write(m, ''); back(m); back(d);
      let fired = false; const real = R[{ lstatSync: 'lstat', readdirSync: 'readdir', unlinkSync: 'unlink', rmdirSync: 'rmdir' }[fn]];
      patch(fn, (p, o) => { if (!fired && (String(p) === d || path.dirname(String(p)) === d)) { fired = true; throw err(c); } return real(p, o); });
      let r; try { r = reapStale(d, 5000); } catch (e) { r = `THROWN ${code(e)}`; }
      teardown(); check(r === expect[c], `${fn} ${c}: want ${expect[c]}, got ${r}`);
    } setup(); },
  'U16 (a)'() { u16('a'); },
  'U16 (b)'() { u16('b'); },
  'U16 (c)'() { const d = setup(); R.mkdir(d); const stale = 'owner-1-00000000000000aa'; R.write(path.join(d, stale), ''); back(path.join(d, stale)); back(d);
    const out = path.join(base, 'out'); R.mkdir(out);
    patch('unlinkSync', (p) => { const r = R.unlink(p); if (String(p) === path.join(d, stale)) { R.rmdir(d); R.symlink(out, d, 'junction'); } return r; });
    const r = reapStale(d, 5000); check(r === 'ENOTDIR' && exists(d) && R.lstat(d).isSymbolicLink(), `ENOTDIR and link intact (got ${r}, link ${exists(d)})`); },
  'T21 (e)(i)'() { const d = setup(); const c = claimFresh(d); let failed = false;
    lockPathRename(d, (p, q) => { if (!failed) { failed = true; throw err('EPERM'); } return R.rename(p, q); });
    releaseOwnership(c, () => true); check(!exists(d), 'lock gone'); },
  'T21 (e)(ii)'() { const d = setup(); const c = claimFresh(d); let calls = 0; let ino = 0n;
    lockPathRename(d, (p, q) => { calls++; if (calls === 1) { for (const x of R.readdir(p)) R.unlink(path.join(String(p), x)); R.rmdir(p); R.mkdir(p); ino = R.lstat(p, { bigint: true }).ino; throw err('EPERM'); } return R.rename(p, q); });
    releaseOwnership(c, () => true); check(calls === 1, `assert.equal(calls, 1) (got ${calls})`); check(exists(d) && R.lstat(d, { bigint: true }).ino === ino, 'replacement survives with its ino'); },
  'T21 (e)(iii)'() { const d = setup(); const c = claimFresh(d); let calls = 0; let late = false;
    lockPathRename(d, () => { calls++; late = true; throw err('EPERM'); });
    releaseOwnership(c, () => (late ? 4500 : 0) < 4000); check(calls === 1, `assert.equal(calls, 1) (got ${calls})`); check(exists(d), 'assert.ok(fs.existsSync(lockDir()))'); },
};
function u9(kind) { const d = setup(); const c = claimFresh(d); let renames = 0;
  if (kind === 'foreign') { R.unlink(path.join(d, c.marker)); R.write(path.join(d, 'owner-2-00000000000000bb'), ''); }
  lockPathRename(d, (p, q) => { renames++; return R.rename(p, q); });
  releaseOwnership(c, () => kind !== 'budget');
  check(renames === 0, 'renameSync of the lock path never called'); check(exists(d), 'directory left');
  check(exists(path.join(d, kind === 'foreign' ? 'owner-2-00000000000000bb' : c.marker)), 'marker left'); }
function u16(kind) { const d = setup(); R.mkdir(d); const stale = 'owner-1-00000000000000aa'; R.write(path.join(d, stale), ''); back(path.join(d, stale)); back(d);
  const out = path.join(base, 'out'); R.mkdir(out); let n = 0;
  if (kind === 'b') { R.write(path.join(out, stale), ''); back(path.join(out, stale)); }
  patch('readdirSync', (p, o) => { const r = R.readdir(p, o); if (String(p) === d && ++n === 1) {
    R.unlink(path.join(d, stale)); R.rmdir(d);
    if (kind === 'a') { R.mkdir(d); R.write(path.join(d, 'owner-2-fedcba9876543210'), ''); } else R.symlink(out, d, 'junction'); } return r; });
  const r = reapStale(d, 5000);
  if (kind === 'a') check(r === 'ELOCKED' && exists(path.join(d, 'owner-2-fedcba9876543210')), `ELOCKED and replacement intact (got ${r})`);
  else check(r === 'ENOTDIR' && exists(path.join(out, stale)) && R.lstat(d).isSymbolicLink(), `ENOTDIR, outside file and link intact (got ${r}, outside ${exists(path.join(out, stale))})`); }

const MUTANTS = {
  M2: 'claimOwnership accepts when a second marker is present',
  M3: 'reapStale ignores marker age',
  M4: 'isOwned skips the marker check',
  M6: 'release runs the guard only before the first rename attempt',
  M8: 'reapStale step 1 uses statSync in place of lstatSync (re-checks unchanged)',
  M9: 'the fallback retries rmdirSync of the lock path',
  M10: 'reapStale lets fs errors escape',
  M11: 'reapStale skips the step 4 real-directory re-check (step 5 kept)',
  M12: 'a failed guard leads into the fallback instead of ending the release',
  M13: 'the guard is not run before the fallback (attempt guards kept)',
  M14: 'claimOwnership skips the step 2 real-directory check (step 5 kept)',
  M15: 'claimOwnership skips the step 5 real-directory re-check (step 2 kept)',
  M16: 'isOwned skips the real-directory check (marker check kept)',
  M17: 'reapStale skips the step 5 real-directory re-check (step 4 kept)',
};
const NAMED = { M2: ['U2'], M3: ['U5'], M4: ['U8 marker unlinked', 'T21 (e)(ii)'], M6: ['T21 (e)(ii)', 'T21 (e)(iii)'],
  M8: ['U14 (i)', 'U14 (ii)'], M9: ['U13 (iii)'], M10: ['U15'], M11: ['U16 (b)'], M12: ['T21 (e)(iii)', 'U9 budget'],
  M13: ['U13 (vi)'], M14: ['U3 (i) link'], M15: ['U3 (ii)'], M16: ['U8 link'], M17: ['U16 (c)'] };

function run(name) { try { TESTS[name](); return 'pass'; } catch (e) { return `FAIL: ${e.message}`; } finally { teardown(); } }
const out = { node: process.version, platform: `${process.platform}-${process.arch}`, correct: {}, mutants: {} };
M = {}; for (const t of Object.keys(TESTS)) out.correct[t] = run(t);
let ok = Object.values(out.correct).every((v) => v === 'pass');
for (const [m, desc] of Object.entries(MUTANTS)) {
  M = { [m]: true }; const res = {}; for (const t of Object.keys(TESTS)) res[t] = run(t);
  const killedBy = Object.keys(res).filter((t) => res[t] !== 'pass');
  const namedKill = NAMED[m].filter((t) => killedBy.includes(t));
  out.mutants[m] = { desc, named: NAMED[m], killedBy, namedFailures: Object.fromEntries(namedKill.map((t) => [t, res[t]])), everyNamedFails: namedKill.length === NAMED[m].length };
  if (namedKill.length !== NAMED[m].length) ok = false;
}
M = {};
console.log(JSON.stringify(out, null, 1));
process.exitCode = ok ? 0 : 1;
