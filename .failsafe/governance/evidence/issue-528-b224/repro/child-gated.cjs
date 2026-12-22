// B224 deterministic child: production RiskStore, with fs-level gates that force one
// specific interleaving of two simultaneous stale-lock recoveries. No product code changes.
// Usage: node child-gated.cjs <outDir> <workspace> <role A|B> <variant identity|window>
'use strict';
const fs = require('fs');
const path = require('path');
const [outDir, ws, role, variant] = process.argv.slice(2);
const other = role === 'A' ? 'B' : 'A';
const sig = (n) => path.join(ws, `${n}.sig`);
const raw = { writeFileSync: fs.writeFileSync, existsSync: fs.existsSync, mkdirSync: fs.mkdirSync, rmdirSync: fs.rmdirSync, lstatSync: fs.lstatSync, renameSync: fs.renameSync };
function sleepSync(ms) { Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms); }
function signal(n) { raw.writeFileSync(sig(n), ''); }
function waitFor(n, ms = 1500) { const d = Date.now() + ms; while (!raw.existsSync(sig(n))) { if (Date.now() > d) { gateTimeouts.push(n); return false; } sleepSync(1); } return true; }
const gateTimeouts = [];
const isLock = (p) => String(p).endsWith('risks.json.lock');
let rmdirSeen = false; let identitySeen = false; let mkSeen = false; let renameSeen = false;
fs.rmdirSync = function (p, ...r) {
  if (isLock(p) && !rmdirSeen) {
    rmdirSeen = true;
    // Both recoverers have judged the old lock stale before either removes anything.
    if (role === 'A') waitFor('B-at-rmdir'); else { signal('B-at-rmdir'); waitFor('A-mk'); }
  }
  return raw.rmdirSync.call(this, p, ...r);
};
fs.mkdirSync = function (p, ...r) {
  const out = raw.mkdirSync.call(this, p, ...r);
  if (isLock(p) && !mkSeen) { mkSeen = true; signal(`${role}-mk`); }
  return out;
};
fs.lstatSync = function (p, o, ...r) {
  if (variant === 'identity' && role === 'A' && isLock(p) && o && o.bigint && !identitySeen) {
    identitySeen = true;
    waitFor('B-mk'); // A records its lock identity only after B replaced A's directory.
  }
  return raw.lstatSync.call(this, p, o, ...r);
};
fs.renameSync = function (from, to, ...r) {
  if (String(to).endsWith('risks.json') && !renameSeen) {
    renameSeen = true;
    // Both writers have passed assertHeld and the byte compare before either renames.
    signal(`${role}-at-rename`); waitFor(`${other}-at-rename`);
  }
  return raw.renameSync.call(this, from, to, ...r);
};
console.log = console.info = console.warn = console.error = () => undefined;
const { RiskStore } = require(path.join(path.resolve(outDir), 'shared', 'risk-store'));
const store = new RiskStore(ws);
process.stdout.write('ready\n');
while (!raw.existsSync(path.join(ws, 'go'))) sleepSync(1);
let res;
try { store.mutate((doc) => { doc.risks.push({ id: `${role}` }); }); res = { tag: role, ok: true }; }
catch (e) { res = { tag: role, ok: false, code: e && e.code ? e.code : String(e) }; }
res.gateTimeouts = gateTimeouts;
process.stdout.write(JSON.stringify(res) + '\n');
