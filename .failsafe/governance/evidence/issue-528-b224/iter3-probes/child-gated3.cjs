// Iteration 3 staging probe child: the Phase 1 gates (G0-G6) as specified in plan iteration 3,
// applied to whatever compiled build <outDir> holds. On this host it runs the unmodified
// baseline build only (no fix exists yet). No product code changes.
// Usage: node child-gated3.cjs <outDir> <workspace> <role A|B> <cell empty-fresh|empty-held|marked>
'use strict';
const fs = require('fs');
const path = require('path');
const [outDir, ws, role, cell] = process.argv.slice(2);
const other = role === 'A' ? 'B' : 'A';
const TIMEOUT_MS = 1000;
const risks = path.resolve(ws, '.failsafe', 'risks', 'risks.json');
const lockDir = `${risks}.lock`;
const queueDir = `${risks}.queue`;
const sig = (n) => path.join(ws, `${n}.sig`);
const raw = {};
for (const k of ['writeFileSync', 'existsSync', 'mkdirSync', 'rmdirSync', 'unlinkSync', 'lstatSync', 'openSync', 'readdirSync', 'renameSync']) raw[k] = fs[k];
const sleepSync = (ms) => Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms);
const gateTimeouts = [];
const signal = (n) => raw.writeFileSync(sig(n), '');
function waitFor(n) { const d = Date.now() + TIMEOUT_MS; while (!raw.existsSync(sig(n))) { if (Date.now() > d) { gateTimeouts.push(n); return false; } sleepSync(1); } return true; }
const isLock = (p) => path.resolve(String(p)) === lockDir;
const inLock = (p) => path.resolve(String(p)).startsWith(lockDir + path.sep);
const st = { reachedRemoval: false, g1Signal: null, freshRemoved: false, removalRefused: false, readyWaited: false };
let g1Seen = false, mkSeen = false, readySeen = false, renameSeen = false, g5Seen = false, listedSeen = false, afterG1Rmdir = false;
function g1() {
  if (g1Seen) return; g1Seen = true; st.reachedRemoval = true;
  if (role === 'A') st.g1Signal = waitFor('B-at-remove');
  else { signal('B-at-remove'); st.g1Signal = waitFor(cell === 'empty-fresh' ? 'A-ready' : 'A-at-rename'); }
}
function ready(p) { // G3: A's first lstat/open of the lock path or inside it, after A-mk (empty-fresh)
  if (role !== 'A' || cell !== 'empty-fresh' || !mkSeen || readySeen || !(isLock(p) || inLock(p))) return;
  readySeen = true; signal('A-ready'); st.readyWaited = waitFor('B-mk');
}
fs.lstatSync = function (p, ...r) {
  if (path.resolve(String(p)) === queueDir) throw Object.assign(new Error('EACCES (G0)'), { code: 'EACCES' });
  ready(p);
  return raw.lstatSync.call(this, p, ...r);
};
fs.openSync = function (p, flags, ...r) {
  ready(p);
  if (role === 'B' && cell === 'empty-fresh' && inLock(p) && flags === 'wx' && !g5Seen) { g5Seen = true; waitFor('A-listed'); }
  return raw.openSync.call(this, p, flags, ...r);
};
fs.readdirSync = function (p, ...r) {
  const out = raw.readdirSync.call(this, p, ...r);
  if (role === 'A' && cell === 'empty-fresh' && readySeen && isLock(p) && !listedSeen) { listedSeen = true; signal('A-listed'); }
  return out;
};
fs.unlinkSync = function (p, ...r) { if (inLock(p)) g1(); return raw.unlinkSync.call(this, p, ...r); };
fs.rmdirSync = function (p, ...r) {
  if (!isLock(p)) return raw.rmdirSync.call(this, p, ...r);
  g1();
  if (role !== 'B' || afterG1Rmdir) return raw.rmdirSync.call(this, p, ...r);
  afterG1Rmdir = true; // B's first rmdir of the lock path at or after its G1 gate (V9)
  try { const out = raw.rmdirSync.call(this, p, ...r); st.freshRemoved = true; return out; }
  catch (e) { if (e.code === 'ENOTEMPTY') st.removalRefused = true; throw e; }
};
fs.mkdirSync = function (p, ...r) {
  const out = raw.mkdirSync.call(this, p, ...r);
  if (isLock(p) && !mkSeen) { mkSeen = true; signal(`${role}-mk`); }
  return out;
};
fs.renameSync = function (from, to, ...r) {
  if (path.resolve(String(to)) === risks && !renameSeen) { renameSeen = true; signal(`${role}-at-rename`); waitFor(`${other}-at-rename`); }
  return raw.renameSync.call(this, from, to, ...r);
};
console.log = console.info = console.warn = console.error = () => undefined;
const { RiskStore } = require(path.join(path.resolve(outDir), 'shared', 'risk-store'));
const store = new RiskStore(ws);
process.stdout.write('ready\n');
while (!raw.existsSync(path.join(ws, 'go'))) sleepSync(1);
let res;
try { store.mutate((doc) => { doc.risks.push({ id: role }); }); res = { tag: role, ok: true }; }
catch (e) { res = { tag: role, ok: false, code: e && e.code ? e.code : String(e) }; }
process.stdout.write(JSON.stringify({ ...res, ...st, gateTimeouts }) + '\n');
