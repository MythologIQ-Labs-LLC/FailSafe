// B224 qualification harness (#528 plan iteration 4, Phase 3; evidence tooling, not product code).
// Same usage and rounds as ../repro/harness.cjs, and it runs the committed ../repro/child.cjs: two
// Node processes recover the same stale RiskStore lock at once, each makes one acknowledged-or-
// refused update, then risks.json is read from disk. Before a round's workspace is deleted, the
// risks folder is listed and every entry other than risks.json is recorded: whether the lock path
// still exists, and for each tombstone (risks.json.lock.owner-*) its entries with their sizes and
// whether each name matches MARKER_PATTERN. A tombstone is "foreign" when it holds anything other
// than empty MARKER_PATTERN files.
// Usage: node harness-qual.cjs <outDir> <rounds> [trace:0|1] [resultFile]
'use strict';
const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawn } = require('child_process');
const [outDir, roundsArg, trace = '0', resultFile] = process.argv.slice(2);
const rounds = Number(roundsArg);
const CHILD = path.join(__dirname, '..', 'repro', 'child.cjs');
const MARKER_PATTERN = /^owner-\d+-[0-9a-f]{16}$/;
const TOMBSTONE = /^risks\.json\.lock\.(owner-\d+-[0-9a-f]{16})$/;

function startChild(ws, tag) {
  const proc = spawn(process.execPath, [CHILD, outDir, ws, tag, trace], { stdio: ['ignore', 'pipe', 'pipe'] });
  let out = '';
  let err = '';
  let readyResolve;
  const ready = new Promise((r) => { readyResolve = r; });
  proc.stdout.on('data', (d) => { out += d; if (out.includes('ready\n')) readyResolve(); });
  proc.stderr.on('data', (d) => { err += d; });
  const done = new Promise((r) => proc.on('exit', (code) => {
    readyResolve();
    const line = out.split('\n').filter((l) => l.startsWith('{')).pop();
    r(line ? JSON.parse(line) : { tag, ok: false, code: `CHILD_EXIT_${code}`, stderr: err.slice(0, 400) });
  }));
  return { ready, done };
}

/** Every entry of the risks folder other than risks.json, recorded before the workspace goes. */
function leftoversOf(riskDir) {
  const found = { lockPath: false, tombstones: [], other: [] };
  for (const name of fs.readdirSync(riskDir)) {
    if (name === 'risks.json') continue;
    if (name === 'risks.json.lock') { found.lockPath = true; continue; }
    const own = TOMBSTONE.exec(name);
    if (!own) { found.other.push(name); continue; }
    const dir = path.join(riskDir, name);
    const entries = fs.readdirSync(dir).map((entry) => {
      const st = fs.lstatSync(path.join(dir, entry));
      return { name: entry, size: st.size, file: st.isFile(), marker: MARKER_PATTERN.test(entry), own: entry === own[1] };
    });
    const foreign = entries.some((e) => !e.file || e.size !== 0 || !e.marker);
    found.tombstones.push({ name, entries, foreign, ownMarker: entries.some((e) => e.own), stranded: entries.some((e) => !e.own) });
  }
  return found;
}

async function round(k) {
  const ws = fs.mkdtempSync(path.join(os.tmpdir(), 'b224q-'));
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
  const leftovers = leftoversOf(riskDir);
  fs.rmSync(ws, { recursive: true, force: true });
  return { k, results: results.map(({ events, ...r }) => r), onDisk, missing, leftovers };
}

(async () => {
  const tally = { rounds: 0, attempts: 0, acknowledged: 0, refused: {}, ackMissing: 0, roundsWithLoss: [] };
  const leftovers = { lockPath: 0, tombstones: 0, tombstonesForeign: 0, otherEntries: 0, roundsWithTombstone: 0,
    tombstoneOwnOnly: 0, tombstoneStrandedOnly: 0, tombstoneBoth: 0, tombstoneEmpty: 0 };
  const detail = [];
  for (let k = 0; k < rounds; k++) {
    const r = await round(k);
    tally.rounds++;
    for (const x of r.results) {
      tally.attempts++;
      if (x.ok) tally.acknowledged++;
      else tally.refused[x.code] = (tally.refused[x.code] || 0) + 1;
    }
    tally.ackMissing += r.missing.length;
    if (r.missing.length) tally.roundsWithLoss.push(k);
    const l = r.leftovers;
    if (l.lockPath) leftovers.lockPath++;
    leftovers.otherEntries += l.other.length;
    if (l.tombstones.length) leftovers.roundsWithTombstone++;
    for (const t of l.tombstones) {
      leftovers.tombstones++;
      if (t.foreign) leftovers.tombstonesForeign++;
      if (t.ownMarker && t.stranded) leftovers.tombstoneBoth++;
      else if (t.ownMarker) leftovers.tombstoneOwnOnly++;
      else if (t.stranded) leftovers.tombstoneStrandedOnly++;
      else leftovers.tombstoneEmpty++;
    }
    if (r.missing.length || l.lockPath || l.other.length || l.tombstones.length) detail.push(r);
  }
  const summary = { node: process.version, platform: `${process.platform}-${process.arch}`, outDir, ...tally, leftovers };
  console.log(JSON.stringify(summary));
  if (resultFile) fs.writeFileSync(resultFile, JSON.stringify({ summary, detail }, null, 1));
})();
