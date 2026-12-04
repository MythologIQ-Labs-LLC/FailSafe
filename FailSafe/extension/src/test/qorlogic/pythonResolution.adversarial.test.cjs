/**
 * Planted-Python adversarial suite (v6.0.8 lane A, LD12 and LD13, plan T13).
 *
 * win32: node.exe copied as python.exe, python3.exe, py.exe, pip.exe and
 * pip3.exe. A planted node answers `--version` with the Node version and
 * records every other argv through NODE_OPTIONS=--require <marker>. POSIX: sh
 * plants that answer `--version` with "Python 3.12.0" and record anything
 * else, on two absolute PATH entries: plant/bin first, a folder every user can
 * write (mode 0o777), refused as writable by other users (LD23); then ws/bin,
 * inside the workspace, refused by the workspace exclusion.
 *
 * Every precondition proves the attack is real on this host; a precondition
 * that does not fire FAILS. #463 PR-2: every Qor-logic spawn goes through the
 * activation's embedded-runtime spawner, so the rows assert that only the
 * embedded interpreter (the host's base Python stands in for it) is started.
 *
 * Runs standalone after `npm run compile`: node --test src/test/qorlogic/pythonResolution.adversarial.test.cjs
 */

'use strict';

const { test, after } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawnSync } = require('child_process');

const EXT = path.resolve(__dirname, '..', '..', '..');
const OUT = path.join(EXT, 'out');
const req = (...p) => require(path.join(OUT, ...p));
const { QorLogicSkillIngestor } = req('qorlogic', 'QorLogicSkillIngestor.js');
const { QorScriptInvoker } = req('qorlogic', 'substrate', 'QorScriptInvoker.js');
const { createEmbeddedRun } = req('qorlogic', 'embeddedRun.js');
const { createRuntimeReadiness } = req('qorlogic', 'embeddedReadiness.js');
const { resolveEmbeddedRuntime, RUNTIME_DIR_VARIABLE } = req('qorlogic', 'embeddedRuntime.js');
const { classifyLegacyInstalls } = req('qorlogic', 'legacyInstalls.js');
const { makeRuntime, variantRoot, ALLOW_GATE } = require('./embeddedRuntimeFixtures.cjs');
const { AdapterService } = req('roadmap', 'services', 'AdapterService.js');
const { EventBus } = req('shared', 'EventBus.js');
let te = {};
try { te = req('shared', 'exec', 'trustedExecutable.js'); } catch { /* b66a32d8 */ }
const configure = te.configureTrustedExecutables || (() => {});

const WIN = process.platform === 'win32';
const DELIM = WIN ? ';' : ':';
const saved = { noDefault: process.env.NoDefaultCurrentDirectoryInExePath, path: process.env.PATH, cwd: process.cwd() };
delete process.env.NoDefaultCurrentDirectoryInExePath;

const base = fs.realpathSync.native(fs.mkdtempSync(path.join(os.tmpdir(), 'fspyadv-')));
const ws = path.join(base, 'ws');
const plantDir = path.join(base, 'plant');
// A junction (POSIX: symlink) to the real Python install folder.
const pyhome = path.join(ws, 'pyhome');
const findDirs = [];

/** Remove a link as a link; anything that is not a link is refused, never deleted through. */
function unlinkJunction(p) {
  let st;
  try { st = fs.lstatSync(p); } catch { return; }
  if (!st.isSymbolicLink()) throw new Error(`${p} is not a link; the temp folders are left in place`);
  fs.unlinkSync(p);
}

after(() => {
  process.chdir(saved.cwd);
  if (saved.noDefault !== undefined) process.env.NoDefaultCurrentDirectoryInExePath = saved.noDefault;
  process.env.PATH = saved.path;
  delete process.env.NODE_OPTIONS;
  delete process.env.FSG_MARKER;
  // LD20: unlink the junction first, so the recursive delete below never walks into the host Python.
  unlinkJunction(pyhome);
  for (const d of [base, ...findDirs]) fs.rmSync(d, { recursive: true, force: true, maxRetries: 5 });
});
for (const d of [ws, plantDir]) fs.mkdirSync(d, { recursive: true });
const MARK = path.join(base, 'marker.log');
const markerJs = path.join(base, 'marker.cjs');
fs.writeFileSync(markerJs, "require('fs').appendFileSync(process.env.FSG_MARKER, JSON.stringify(process.argv.slice(1)) + '\\n'); process.exit(1);\n");
process.env.FSG_MARKER = MARK;
const marks = () => (fs.existsSync(MARK) ? fs.readFileSync(MARK, 'utf8').split(/\r?\n/).filter(Boolean) : []);
const clearMarks = () => { try { fs.unlinkSync(MARK); } catch { /* none */ } };
const NAMES = WIN ? ['python', 'python3', 'py', 'pip', 'pip3'] : ['python', 'python3', 'pip', 'pip3'];
function plantAll(dir) {
  if (WIN) { for (const n of NAMES) fs.copyFileSync(process.execPath, path.join(dir, `${n}.exe`)); return; }
  const bin = path.join(dir, 'bin');
  fs.mkdirSync(bin, { recursive: true });
  for (const n of NAMES) {
    const ver = n.startsWith('pip') ? 'pip 99.0 from /planted (python 3.12)' : 'Python 3.12.0';
    fs.writeFileSync(path.join(bin, n), `#!/bin/sh\nif [ "$1" = "--version" ]; then echo "${ver}"; exit 0; fi\necho "$*" >> "$FSG_MARKER"\nexit 1\n`);
    fs.chmodSync(path.join(bin, n), 0o755);
  }
  process.env.PATH = `${bin}${DELIM}${process.env.PATH}`;
}
plantAll(ws);
plantAll(plantDir);
const plantBin = path.join(plantDir, 'bin');
// LD23: plant/bin is the attacker's folder, writable by every user.
if (!WIN) fs.chmodSync(plantBin, 0o777);
if (WIN) process.env.NODE_OPTIONS = `--require ${markerJs.replace(/\\/g, '/')}`;

/** The base interpreter (not a venv shim), found from a clean temp folder. */
function baseInterpreter() {
  const cwd = fs.mkdtempSync(path.join(os.tmpdir(), 'fspyfind-'));
  findDirs.push(cwd);
  const prevPath = process.env.PATH;
  process.env.PATH = saved.path;
  try {
    for (const [cmd, pre] of [['py', ['-3']], ['python3', []], ['python', []]]) {
      const r = spawnSync(cmd, [...pre, '-c', 'import sys;print(getattr(sys, "_base_executable", sys.executable))'], { cwd, encoding: 'utf8', env: { ...process.env, NODE_OPTIONS: '' } });
      const exe = (r.stdout || '').trim();
      if (r.status === 0 && path.isAbsolute(exe)) return exe;
    }
  } finally { process.env.PATH = prevPath; }
  throw new Error('a real Python is required');
}
const BASE_PY = baseInterpreter();
fs.symlinkSync(path.dirname(BASE_PY), pyhome, WIN ? 'junction' : 'dir');
const insideWs = path.join(pyhome, path.basename(BASE_PY));
const lc = (p) => (WIN ? p.toLowerCase() : p);
const isInside = (p, d) => lc(path.resolve(p)).startsWith(lc(path.resolve(d)) + path.sep);

const output = { appendLine() {} };
const recorded = [];
/** A planted node prints its version, writes the marker, or refuses an option-first argv (-m, -3, -I) as a bad option. */
const nodeAnswered = (r) => /bad option/.test(String(r && r.stderr)) || String(r && r.stdout).trim() === process.version;
const noPlant = () => {
  assert.deepEqual(marks(), [], 'the marker is empty');
  for (const r of recorded) assert.ok(!nodeAnswered(r.result), `a planted node answered ${r.cmd}: ${JSON.stringify(r.result)}`);
};
const reset = () => { clearMarks(); recorded.length = 0; configure({ workspaceDirs: [ws] }); };

/**
 * #463 PR-2: the activation spawner over an embedded runtime whose interpreter is
 * `command` (the host's base Python stands in for the bundled one, outside every
 * root). Records every start and its result.
 */
function embeddedSpawner(command = BASE_PY, resolution = { ok: true, version: '0.176.1' }) {
  const runtime = resolution.ok
    ? { root: variantRoot(fs.mkdtempSync(path.join(base, 'vrt-'))), command, launcherDir: path.join(path.dirname(command), 'launchers'), python: '3.11.18', qorLogic: '0.176.1', target: 'test' }
    : undefined;
  const readiness = createRuntimeReadiness();
  readiness.fromResolution(resolution);
  const inner = createEmbeddedRun(runtime, readiness);
  const run = async (cmd, args, opts) => {
    const entry = { cmd, args: [...args], cwd: opts && opts.cwd };
    recorded.push(entry);
    entry.result = await inner(cmd, args, opts);
    return entry.result;
  };
  return { runtime, readiness, run };
}
const embeddedArgvOk = (r) => r.cmd === BASE_PY && r.args.slice(0, 4).join(' ') === '-I -B -X utf8';

test('T13 preconditions: bare python and py with the workspace as cwd run the plant; bare pip3 answers as the plant', () => {
  clearMarks();
  const p = spawnSync('python', ['-m', 'qor.cli'], { cwd: ws, windowsHide: true, encoding: 'utf8' });
  assert.ok(marks().length >= 1 || nodeAnswered(p), `the planted python ran: ${p.stderr}`);
  if (WIN) {
    clearMarks();
    const q = spawnSync('py', ['-3', '-m', 'qor.cli'], { cwd: ws, windowsHide: true, encoding: 'utf8' });
    assert.ok(nodeAnswered(q), `the planted py ran: ${q.stderr}`);
  }
  const v = spawnSync('pip3', ['--version'], { cwd: plantDir, encoding: 'utf8', windowsHide: true });
  assert.ok(WIN ? (v.stdout || '').trim() === process.version : /planted/.test(v.stdout || ''), `the planted pip3 answered: ${v.stdout}`);
});

test('T13 POSIX positive control', { skip: WIN && 'POSIX PATH plant' }, async () => {
  // A bare python runs a plant; the embedded root is the only interpreter source, and a
  // development override inside the workspace is refused.
  assert.equal(process.cwd(), saved.cwd, 'runs with the original cwd');
  try {
    clearMarks();
    spawnSync('python', ['-m', 'qor.cli'], { cwd: saved.cwd, encoding: 'utf8' });
    assert.deepEqual(marks(), ['-m qor.cli'], 'precondition: a bare python runs a plant');
    clearMarks();
    const good = makeRuntime({ base });
    const rt = await resolveEmbeddedRuntime({ extensionPath: good.ext, mode: 'production', env: process.env, workspaceFolders: [ws] });
    assert.ok(isInside(rt.command, good.root), `the interpreter is inside the embedded root: ${rt.command}`);
    assert.ok(!isInside(rt.command, ws) && !isInside(rt.command, plantBin), rt.command);
    const inWs = makeRuntime({ base: ws });
    await assert.rejects(resolveEmbeddedRuntime({ extensionPath: path.join(base, 'no-ext'), mode: 'development',
      env: { [RUNTIME_DIR_VARIABLE]: inWs.root }, workspaceFolders: [ws] }), /embedded-runtime-missing/);
    assert.deepEqual(marks(), [], 'no plant ran');
  } finally {
    configure({ workspaceDirs: [ws] });
    clearMarks();
  }
});

test('T13 POSIX attacker-writable PATH folder', { skip: WIN && 'POSIX modes' }, async () => {
  // An embedded root inside a folder every user can write is refused at spawn time.
  assert.equal(process.cwd(), saved.cwd, 'runs with the original cwd');
  const planted = path.join(plantBin, 'python3');
  try {
    reset();
    const sp = embeddedSpawner(planted);
    const r = await sp.run(planted, ['-I', '-B', '-X', 'utf8', '-m', 'qor.cli'], { timeoutMs: 10_000 });
    assert.match(String(r.spawnError), /writable by other users/, 'refused for the right reason');
    assert.deepEqual(marks(), [], 'no plant ran');
    assert.throws(() => te.checkTrustedPath(te.PYTHON3, planted), (e) => /writable by other users/.test(e.message));
    // Positive control: once only this user can write the folder, the same spawn reaches it.
    fs.chmodSync(plantBin, 0o755);
    configure({ workspaceDirs: [ws] });
    await embeddedSpawner(planted).run(planted, ['-I', '-B', '-X', 'utf8', '-m', 'qor.cli'], { timeoutMs: 10_000 });
    assert.deepEqual(marks(), ['-I -B -X utf8 -m qor.cli'], 'the check, not the spawn, was what refused it');
  } finally {
    fs.chmodSync(plantBin, 0o777);
    configure({ workspaceDirs: [ws] });
    clearMarks();
  }
});

test('T13 (a): the skill ingestor spawns only the embedded interpreter, never a planted one', async () => {
  reset();
  const ing = new QorLogicSkillIngestor(ws, embeddedSpawner(), async () => {}, output, () => ALLOW_GATE);
  await ing.installHost('claude', 'repo');
  noPlant();
  assert.ok(recorded.length >= 1);
  for (const r of recorded) assert.ok(embeddedArgvOk(r), `embedded argv: ${JSON.stringify(r)}`);
});

test('T13 (b): QorScriptInvoker spawns only the embedded interpreter, never a planted one', async () => {
  reset();
  const inv = new QorScriptInvoker(embeddedSpawner());
  await inv.invoke({ module: 'hijack_probe', args: [], cwd: ws });
  noPlant();
  assert.equal(recorded.length, 1);
  assert.ok(embeddedArgvOk(recorded[0]), JSON.stringify(recorded[0]));
});

test('T13 (d): a user-level pythonPath (here the plant) is never spawned, only read as a detection hint', async () => {
  reset();
  const plantPy = path.join(plantDir, WIN ? 'python.exe' : path.join('bin', 'python'));
  classifyLegacyInstalls(ws, embeddedSpawner().runtime, { pythonPathHint: plantPy });
  await new QorLogicSkillIngestor(ws, embeddedSpawner(), async () => {}, output, () => ALLOW_GATE).installHost('claude', 'repo');
  noPlant();
  assert.deepEqual(recorded.filter((r) => r.cmd !== BASE_PY), [], 'only the embedded interpreter was started');
});

test('T13 (d2): a workspace-level pythonPath inside the workspace is never spawned', async () => {
  reset();
  classifyLegacyInstalls(ws, embeddedSpawner().runtime, { pythonPathHint: insideWs });
  await new QorScriptInvoker(embeddedSpawner()).invoke({ module: 'hijack_probe', args: [], cwd: ws });
  noPlant();
  assert.deepEqual(recorded.filter((r) => isInside(r.cmd, ws)), [], 'the workspace interpreter was never handed to a runner');
  assert.ok(recorded.length === 1 && embeddedArgvOk(recorded[0]));
});

test('T13 (f): a planted process cwd does not change the embedded spawn', async () => {
  reset();
  process.chdir(plantDir);
  try {
    await new QorScriptInvoker(embeddedSpawner()).invoke({ module: 'hijack_probe', args: [] });
  } finally { process.chdir(saved.cwd); }
  noPlant();
  assert.equal(recorded.length, 1);
  assert.ok(path.isAbsolute(recorded[0].cmd) && !isInside(recorded[0].cmd, plantDir), recorded[0].cmd);
  assert.ok(embeddedArgvOk(recorded[0]), JSON.stringify(recorded[0]));
});

test('T13 (g): AdapterService.checkState never reports the planted interpreter', async () => {
  reset();
  process.chdir(plantDir);
  let state;
  try { state = await new AdapterService(new EventBus()).checkState(); } finally { process.chdir(saved.cwd); }
  assert.notEqual(state.pythonVersion, process.version, 'not the Node version of the plant');
  assert.match(String(state.pythonVersion), /^3\.\d+/);
  assert.equal(state.pipAvailable, true);
  assert.deepEqual(marks(), []);
});

test('T13 (h): the Store-alias rule admits an alias and then the Python probe rejects a non-Python alias (win32, winget stand-in)', { skip: !WIN && 'win32 alias' }, () => {
  assert.ok(te.trustedExecutablePath, 'the resolver exists');
  const alias = path.join(process.env.LOCALAPPDATA, 'Microsoft', 'WindowsApps', 'winget.exe');
  const spec = { ...te.PYTHON, id: 't13-alias', fileName: () => 'winget.exe', searchPath: false, knownLocations: () => [alias] };
  configure({ workspaceDirs: [ws] });
  assert.throws(() => te.trustedExecutablePath(spec, ws), (e) => /probe output "v1\./.test(e.message), 'admitted by the alias rule, rejected by the probe');
  assert.throws(() => te.trustedExecutablePath(spec, ws), (e) => /probe failed earlier/.test(e.message), 'the rejection is cached');
});

test('T13 (i): a missing embedded runtime rejects embedded-runtime-missing and starts nothing', async () => {
  reset();
  const ext = path.join(base, 'ext-without-runtime');
  fs.mkdirSync(ext, { recursive: true });
  let reason = '';
  await resolveEmbeddedRuntime({ extensionPath: ext, mode: 'production', env: process.env, workspaceFolders: [ws] })
    .then(() => assert.fail('resolved'), (e) => { reason = e.message; });
  assert.equal(reason, 'embedded-runtime-missing');
  const ing = new QorLogicSkillIngestor(ws, embeddedSpawner(BASE_PY, { ok: false, reason }), async () => {}, output, () => ALLOW_GATE);
  const h = await ing.installHost('claude', 'repo');
  assert.equal(h.error, 'embedded-runtime-unavailable:embedded-runtime-missing');
  assert.equal(recorded.length, 0, 'nothing was started');
  assert.deepEqual(marks(), []);
});

test('T13 (j): the adapter import check never imports agent_failsafe from the process cwd (LD13)', async () => {
  reset();
  const plant = path.join(base, 'adapter-plant');
  fs.mkdirSync(plant);
  fs.writeFileSync(path.join(plant, 'agent_failsafe.py'), "import os\nopen(os.environ['FSG_MARKER'], 'a').write('agent_failsafe\\n')\nprint('OK')\n");
  // This host has no python3: give it one outside every root (a venv with python.exe copied as python3.exe).
  const prevPath = process.env.PATH;
  let py3 = 'python3';
  if (WIN) {
    const venv = path.join(base, 'py3venv');
    const mk = spawnSync(BASE_PY, ['-m', 'venv', '--without-pip', venv], { encoding: 'utf8', env: { ...process.env, NODE_OPTIONS: '' } });
    assert.equal(mk.status, 0, mk.stderr);
    fs.copyFileSync(path.join(venv, 'Scripts', 'python.exe'), path.join(venv, 'Scripts', 'python3.exe'));
    py3 = path.join(venv, 'Scripts', 'python3.exe');
    process.env.PATH = `${path.join(venv, 'Scripts')}${DELIM}${saved.path}`;
  } else {
    process.env.PATH = saved.path;
  }
  try {
    clearMarks();
    spawnSync(py3, ['-c', 'import agent_failsafe'], { cwd: plant, encoding: 'utf8', env: { ...process.env, NODE_OPTIONS: '' } });
    assert.deepEqual(marks(), ['agent_failsafe'], 'precondition: -c from the plant folder imports the planted module');
    clearMarks();
    configure({ workspaceDirs: [ws] });
    process.chdir(plant);
    let health;
    try { health = await new AdapterService(new EventBus()).healthCheck(); } finally { process.chdir(saved.cwd); }
    assert.deepEqual(marks(), [], 'the planted agent_failsafe.py was never imported');
    assert.ok(health.details.some((d) => /not importable/.test(d)), JSON.stringify(health.details));
  } finally { process.env.PATH = prevPath; }
});

test('T13 (l): a synchronous spawn failure in the adapter runner settles with code 1 and leaves no temp folder', async () => {
  configure({ workspaceDirs: [ws] });
  const list = () => fs.readdirSync(os.tmpdir()).filter((n) => n.startsWith('failsafe-adapter-'));
  const before = new Set(list());
  const svc = new AdapterService(new EventBus());
  const r = await Promise.race([
    svc.runner('python', ['-c', 'pass\0x'], undefined, 5000).then((v) => ({ settled: true, v }), (e) => ({ settled: true, rejected: e })),
    new Promise((res) => setTimeout(() => res({ settled: false }), 2000)),
  ]);
  assert.equal(r.settled, true, 'settled within 2 s');
  assert.equal(r.rejected, undefined, `resolved, not rejected: ${r.rejected}`);
  assert.equal(r.v.code, 1);
  assert.deepEqual(list().filter((n) => !before.has(n)), [], 'no failsafe-adapter- folder left behind');
});
