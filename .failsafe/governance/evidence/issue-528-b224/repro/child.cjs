// B224 child: one RiskStore.mutate against a workspace whose lock is stale.
// Usage: node child.cjs <outDir> <workspace> <tag> <trace:0|1>
'use strict';
const fs = require('fs');
const path = require('path');
const [outDir, ws, tag, trace] = process.argv.slice(2);
const events = [];
const t = () => performance.timeOrigin + performance.now();
if (trace === '1') {
  for (const m of ['mkdirSync', 'rmdirSync', 'renameSync']) {
    const orig = fs[m];
    fs[m] = function (...a) {
      const s = t();
      try { const r = orig.apply(this, a); events.push([m, path.basename(String(a[0])), path.basename(String(a[1] ?? '')), 'ok', s]); return r; }
      catch (e) { events.push([m, path.basename(String(a[0])), path.basename(String(a[1] ?? '')), e.code, s]); throw e; }
    };
  }
}
console.log = console.info = console.warn = console.error = () => undefined;
const { RiskStore } = require(path.join(path.resolve(outDir), 'shared', 'risk-store'));
function sleepSync(ms) { Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms); }
const store = new RiskStore(ws, { staleMs: 2000 });
process.stdout.write('ready\n');
const go = path.join(ws, 'go');
while (!fs.existsSync(go)) sleepSync(1);
const startedAt = t();
let res;
try {
  store.mutate((doc) => { doc.risks.push({ id: tag }); });
  res = { tag, ok: true };
} catch (e) {
  res = { tag, ok: false, code: e && e.code ? e.code : String(e) };
}
res.startedAt = startedAt; res.endedAt = t(); res.events = events;
process.stdout.write(JSON.stringify(res) + '\n');
