// Plan iteration 4 probe (#528 B224, V11): what a tombstone can hold, a taken tombstone name, and the
// fallback rmdir against an old build's held (empty) lock. Single process; each step is the exact fs call
// the plan specifies, in the order the interleaving produces. NOT product code.
// Usage: node tombstone.cjs [rounds]
'use strict';
const fs = require('fs'); const os = require('os'); const path = require('path');
const rounds = Number(process.argv[2] || 50);
const code = (f) => { try { f(); return 'ok'; } catch (e) { return e.code || String(e); } };
const ATT = 3;
function fresh() {
  const base = fs.mkdtempSync(path.join(os.tmpdir(), 'b224t-')); const lock = path.join(base, 'risks.json.lock');
  fs.mkdirSync(lock); const marker = 'owner-1234-0123456789abcdef'; fs.closeSync(fs.openSync(path.join(lock, marker), 'wx'));
  return { base, lock, marker, tomb: `${lock}.${marker}` };
}
// LD7 step 3 cleanup: exact marker name, then rmdir, each retried on EPERM/EACCES/EBUSY (+ ENOTEMPTY for rmdir)
function cleanup(c) {
  const rec = { unlink: [], rmdir: [] };
  for (let i = 0; i < ATT; i++) { const r = code(() => fs.unlinkSync(path.join(c.tomb, c.marker))); rec.unlink.push(r); if (r === 'ok' || r === 'ENOENT') break; }
  for (let i = 0; i < ATT; i++) { const r = code(() => fs.rmdirSync(c.tomb)); rec.rmdir.push(r); if (r === 'ok' || r === 'ENOENT') break; }
  return rec;
}
const out = {};
const tally = (key, v) => { out[key] = out[key] || {}; const k = JSON.stringify(v); out[key][k] = (out[key][k] || 0) + 1; };
for (let k = 0; k < rounds; k++) {
  // f1: holder A listed alone and holds; claimer B creates its marker (LD4 step 3) in A's directory;
  // A renames to its tombstone before B lists (LD4 step 4); B's listing and discard by the lock path follow.
  { const c = fresh(); const other = 'owner-5678-fedcba9876543210';
    const r = { bCreate: code(() => fs.closeSync(fs.openSync(path.join(c.lock, other), 'wx'))) };
    r.aRename = code(() => fs.renameSync(c.lock, c.tomb));
    r.bList = code(() => fs.readdirSync(c.lock)); r.bDiscard = code(() => fs.unlinkSync(path.join(c.lock, other)));
    Object.assign(r, cleanup(c));
    r.lockPathFree = !fs.existsSync(c.lock); r.tombAfter = fs.existsSync(c.tomb) ? fs.readdirSync(c.tomb) : 'absent';
    r.tombFileSizes = Array.isArray(r.tombAfter) ? r.tombAfter.map((n) => fs.statSync(path.join(c.tomb, n)).size) : [];
    tally('f1 claimer marker lands in the held directory, holder renames before the claimer lists', r);
    fs.rmSync(c.base, { recursive: true, force: true }); }
  // f2: a claimer killed between its marker create and its discard, in a directory another process holds
  { const c = fresh(); const other = 'owner-5679-fedcba9876543211';
    fs.closeSync(fs.openSync(path.join(c.lock, other), 'wx'));
    const r = { aRename: code(() => fs.renameSync(c.lock, c.tomb)), ...cleanup(c) };
    r.lockPathFree = !fs.existsSync(c.lock); r.tombAfter = fs.existsSync(c.tomb) ? fs.readdirSync(c.tomb) : 'absent';
    tally('f2 killed claimer marker in the held directory', r);
    fs.rmSync(c.base, { recursive: true, force: true }); }
}
// e: tombstone name already taken (outside actor; the name embeds this claim's random marker)
for (const kind of ['empty dir', 'non-empty dir', 'file']) {
  const c = fresh();
  if (kind === 'file') fs.writeFileSync(c.tomb, 'outside'); else { fs.mkdirSync(c.tomb); if (kind === 'non-empty dir') fs.writeFileSync(path.join(c.tomb, 'x'), 'x'); }
  const r = { rename: code(() => fs.renameSync(c.lock, c.tomb)) };
  r.markerAtLockPath = fs.existsSync(path.join(c.lock, c.marker));
  r.tombIsDir = fs.existsSync(c.tomb) && fs.lstatSync(c.tomb).isDirectory();
  r.tombEntries = r.tombIsDir ? fs.readdirSync(c.tomb) : null;
  r.outsideFileContentSurvives = kind === 'file' ? (fs.existsSync(c.tomb) && !r.tombIsDir && fs.readFileSync(c.tomb, 'utf8') === 'outside') : null;
  out[`e tombstone name taken by ${kind}`] = r;
  fs.rmSync(c.base, { recursive: true, force: true });
}
// LD11 (d): the fallback's single rmdir against an old build's held lock (an empty directory).
// Fixed build F has unlinked its marker (LD7 step 2); a third party removes the now-empty directory;
// an old build makes and holds its own (empty, as pre-fix builds hold); F's single rmdir follows.
{ const c = fresh();
  const r = { fUnlink: code(() => fs.unlinkSync(path.join(c.lock, c.marker))) };
  r.thirdPartyRmdir = code(() => fs.rmdirSync(c.lock)); r.oldBuildMkdir = code(() => fs.mkdirSync(c.lock));
  r.fSingleRmdir = code(() => fs.rmdirSync(c.lock)); r.oldBuildLockSurvives = fs.existsSync(c.lock);
  out['LD11 (d) fallback rmdir meets an old build held lock'] = r;
  fs.rmSync(c.base, { recursive: true, force: true }); }
console.log(JSON.stringify({ node: process.version, platform: `${process.platform}-${process.arch}`, rounds, out }, null, 1));
