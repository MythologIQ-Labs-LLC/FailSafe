// B224 harness: two Node processes recover the same stale RiskStore lock at once,
// each makes one acknowledged-or-refused update, then risks.json is read from disk.
// Usage: node harness.cjs <outDir> <rounds> [trace:0|1] [resultFile]
'use strict';
const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawn } = require('child_process');
const [outDir, roundsArg, trace = '0', resultFile] = process.argv.slice(2);
const rounds = Number(roundsArg);
const CHILD = path.join(__dirname, 'child.cjs');

function startChild(ws, tag) {
  const proc = spawn(process.execPath, [CHILD, outDir, ws, tag, trace], { stdio: ['ignore', 'pipe', 'pipe'] });
  let out = '';
  let err = '';
  let readyResolve;
  const ready = new Promise((r) => { readyResolve = r; });
  proc.stdout.on('data', (d) => { out += d; if (out.includes('ready\n')) readyResolve(); });
  proc.stderr.on('data', (d) => { err += d; });
  const done = new Promise((r) => proc.on('exit', (code) => {
    const line = out.split('\n').filter((l) => l.startsWith('{')).pop();
    r(line ? JSON.parse(line) : { tag, ok: false, code: `CHILD_EXIT_${code}`, stderr: err.slice(0, 400) });
  }));
  return { ready, done };
}

async function round(k) {
  const ws = fs.mkdtempSync(path.join(os.tmpdir(), 'b224-'));
  const riskDir = path.join(ws, '.failsafe', 'risks');
  fs.mkdirSync(riskDir, { recursive: true });
  const risks = path.join(riskDir, 'risks.json');
  fs.writeFileSync(risks, JSON.stringify({ risks: [] }, null, 2));
  // A crashed holder's lock: the directory exists and is 60 s old.
  const lockDir = `${risks}.lock`;
  fs.mkdirSync(lockDir);
  const old = new Date(Date.now() - 60000);
  fs.utimesSync(lockDir, old, old);
  const a = startChild(ws, `A-${k}`);
  const b = startChild(ws, `B-${k}`);
  await Promise.all([a.ready, b.ready]);
  fs.writeFileSync(path.join(ws, 'go'), '');
  const results = await Promise.all([a.done, b.done]);
  const onDisk = JSON.parse(fs.readFileSync(risks, 'utf8')).risks.map((r) => r.id);
  const missing = results.filter((r) => r.ok && !onDisk.includes(r.tag)).map((r) => r.tag);
  fs.rmSync(ws, { recursive: true, force: true });
  if (trace === "1") { const ev = results.flatMap((r) => (r.events || []).map((e) => [r.tag[0], ...e])).sort((x, y) => x[5] - y[5]); const lockRm = ev.filter((e) => e[1] === "rmdirSync" && e[2].endsWith(".lock") && e[4] === "ok").map((e) => e[0]); const lockMk = ev.filter((e) => e[1] === "mkdirSync" && e[2].endsWith(".lock") && e[4] === "ok").map((e) => e[0]); global.__cls = global.__cls || {}; const key = `rm:${lockRm.join("")} mk:${lockMk.join("")} starts:${Math.round(Math.abs(results[0].startedAt - results[1].startedAt))}ms`; const sk = key.replace(/ starts.*/, ""); global.__cls[sk] = (global.__cls[sk] || 0) + 1; if (k < 3 || lockRm.length > 1) fs.appendFileSync("trace.log", key + " " + JSON.stringify(ev.map((e) => [e[0], e[1], e[2], e[4], (e[5] % 100000).toFixed(2)])) + "\n"); }
  return { k, results, onDisk, missing };
}

(async () => {
  const tally = { rounds: 0, attempts: 0, acknowledged: 0, refused: {}, ackMissing: 0, roundsWithLoss: [] };
  const lossDetail = [];
  for (let k = 0; k < rounds; k++) {
    const r = await round(k);
    tally.rounds++;
    for (const x of r.results) {
      tally.attempts++;
      if (x.ok) tally.acknowledged++;
      else tally.refused[x.code] = (tally.refused[x.code] || 0) + 1;
    }
    tally.ackMissing += r.missing.length;
    if (r.missing.length) { tally.roundsWithLoss.push(k); lossDetail.push(r); }
  }
  const summary = { node: process.version, platform: `${process.platform}-${process.arch}`, outDir, ...tally };
  console.log(JSON.stringify(summary)); if (global.__cls) console.log(JSON.stringify(global.__cls));
  if (resultFile) fs.writeFileSync(resultFile, JSON.stringify({ summary, lossDetail }, null, 1));
})();
