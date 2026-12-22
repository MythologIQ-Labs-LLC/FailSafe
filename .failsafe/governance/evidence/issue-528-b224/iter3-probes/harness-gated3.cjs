// Runs child-gated3.cjs pairs and evaluates the plan iteration 3 Phase 1 assertions per round,
// in order, recording the first that fails. Usage: node harness-gated3.cjs <outDir> <rounds> <cell>
'use strict';
const fs = require('fs'); const os = require('os'); const path = require('path');
const { spawn } = require('child_process');
const [outDir, roundsArg, cell] = process.argv.slice(2);
function start(ws, role) {
  const p = spawn(process.execPath, [path.join(__dirname, 'child-gated3.cjs'), outDir, ws, role, cell], { stdio: ['ignore', 'pipe', 'pipe'] });
  let out = '', err = ''; let rr; const ready = new Promise((r) => { rr = r; });
  p.stdout.on('data', (d) => { out += d; if (out.includes('ready\n')) rr(); });
  p.stderr.on('data', (d) => { err += d; });
  const done = new Promise((r) => p.on('exit', (c) => { const l = out.split('\n').filter((x) => x.startsWith('{')).pop(); r(l ? JSON.parse(l) : { tag: role, ok: false, code: `EXIT_${c}`, err: err.slice(0, 300) }); }));
  return { ready, done };
}
function firstFailing(rs, onDisk) {
  if (!rs.every((r) => !r.ok || onDisk.includes(r.tag))) return 1;
  if (!rs.some((r) => r.ok)) return 2;
  if (!rs.every((r) => r.reachedRemoval && r.g1Signal)) return 3;
  const [a, b] = rs;
  if (cell === 'empty-fresh' ? !(b.freshRemoved && a.readyWaited) : !b.removalRefused) return 4;
  return 0;
}
(async () => {
  const t = { cell, node: process.version, platform: `${process.platform}-${process.arch}`, rounds: 0, firstFailing: {}, refused: {}, ackMissing: 0, roundsWithGateTimeout: 0, flags: {} };
  for (let k = 0; k < Number(roundsArg); k++) {
    const ws = fs.mkdtempSync(path.join(os.tmpdir(), 'b224g3-'));
    const dir = path.join(ws, '.failsafe', 'risks'); fs.mkdirSync(dir, { recursive: true });
    const risks = path.join(dir, 'risks.json'); fs.writeFileSync(risks, JSON.stringify({ risks: [] }, null, 2));
    const lock = `${risks}.lock`; fs.mkdirSync(lock);
    const old = new Date(Date.now() - 60000);
    if (cell === 'marked') { const m = path.join(lock, 'owner-4242-00112233445566aa'); fs.writeFileSync(m, ''); fs.utimesSync(m, old, old); }
    fs.utimesSync(lock, old, old);
    const a = start(ws, 'A'), b = start(ws, 'B');
    await Promise.all([a.ready, b.ready]); fs.writeFileSync(path.join(ws, 'go'), '');
    const rs = await Promise.all([a.done, b.done]);
    const onDisk = JSON.parse(fs.readFileSync(risks, 'utf8')).risks.map((r) => r.id);
    t.rounds++;
    const f = firstFailing(rs, onDisk); t.firstFailing[f] = (t.firstFailing[f] || 0) + 1;
    for (const r of rs) { if (r.ok && !onDisk.includes(r.tag)) t.ackMissing++; if (!r.ok) t.refused[r.code] = (t.refused[r.code] || 0) + 1; }
    if (rs.some((r) => r.gateTimeouts && r.gateTimeouts.length)) t.roundsWithGateTimeout++;
    const key = `A.readyWaited=${rs[0].readyWaited} B.freshRemoved=${rs[1].freshRemoved} B.removalRefused=${rs[1].removalRefused} timeouts=${[...rs[0].gateTimeouts, ...rs[1].gateTimeouts].join('+') || 'none'}`;
    t.flags[key] = (t.flags[key] || 0) + 1;
    if (k === 0) console.log('round0', JSON.stringify(rs), JSON.stringify(onDisk));
    fs.rmSync(ws, { recursive: true, force: true });
  }
  console.log(JSON.stringify(t));
})();
