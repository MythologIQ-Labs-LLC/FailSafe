// Runs child-gated.cjs pairs. Usage: node harness-gated.cjs <outDir> <rounds> <variant>
'use strict';
const fs = require('fs'); const os = require('os'); const path = require('path');
const { spawn } = require('child_process');
const [outDir, roundsArg, variant] = process.argv.slice(2);
function start(ws, role) {
  const p = spawn(process.execPath, [path.join(__dirname, 'child-gated.cjs'), outDir, ws, role, variant], { stdio: ['ignore', 'pipe', 'pipe'] });
  let out = '', err = ''; let rr; const ready = new Promise((r) => { rr = r; });
  p.stdout.on('data', (d) => { out += d; if (out.includes('ready\n')) rr(); });
  p.stderr.on('data', (d) => { err += d; });
  const done = new Promise((r) => p.on('exit', (c) => { const l = out.split('\n').filter((x) => x.startsWith('{')).pop(); r(l ? JSON.parse(l) : { tag: role, ok: false, code: `EXIT_${c}`, err: err.slice(0, 300) }); }));
  return { ready, done };
}
(async () => {
  const t = { variant, node: process.version, platform: `${process.platform}-${process.arch}`, rounds: 0, attempts: 0, acknowledged: 0, refused: {}, ackMissing: 0, roundsWithGateTimeout: 0 };
  for (let k = 0; k < Number(roundsArg); k++) {
    const ws = fs.mkdtempSync(path.join(os.tmpdir(), 'b224g-'));
    const dir = path.join(ws, '.failsafe', 'risks'); fs.mkdirSync(dir, { recursive: true });
    const risks = path.join(dir, 'risks.json'); fs.writeFileSync(risks, JSON.stringify({ risks: [] }, null, 2));
    fs.mkdirSync(`${risks}.lock`); const old = new Date(Date.now() - 60000); fs.utimesSync(`${risks}.lock`, old, old);
    const a = start(ws, 'A'), b = start(ws, 'B');
    await Promise.all([a.ready, b.ready]); fs.writeFileSync(path.join(ws, 'go'), '');
    const rs = await Promise.all([a.done, b.done]);
    const onDisk = JSON.parse(fs.readFileSync(risks, 'utf8')).risks.map((r) => r.id);
    t.rounds++;
    let gto = false;
    for (const r of rs) { t.attempts++; if (r.ok) { t.acknowledged++; if (!onDisk.includes(r.tag)) t.ackMissing++; } else t.refused[r.code] = (t.refused[r.code] || 0) + 1; if (r.gateTimeouts && r.gateTimeouts.length) gto = true; }
    if (gto) t.roundsWithGateTimeout++;
    if (k === 0) console.log('round0', JSON.stringify(rs), JSON.stringify(onDisk));
    fs.rmSync(ws, { recursive: true, force: true });
  }
  console.log(JSON.stringify(t));
})();
