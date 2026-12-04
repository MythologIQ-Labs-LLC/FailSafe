/**
 * #463 PR-2 T2.1-T2.5, T2.9, T2.10: embedded runtime resolution, verification,
 * spawn sites, status and readiness states. Runs against out/ after `npm run compile`.
 */
'use strict';

const { test, after } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { makeRuntime, variantRoot, ALLOW_GATE, EXT } = require('./embeddedRuntimeFixtures.cjs'); // PR-2: LD15 variant manifests, LD14 the ingestor's fifth argument
const { removeTempTree } = require('../shared/removeTempTree.cjs');

const OUT = path.join(EXT, 'out', 'qorlogic');
const { resolveEmbeddedRuntime, embeddedArgv } = require(path.join(OUT, 'embeddedRuntime.js'));
const { createRuntimeReadiness } = require(path.join(OUT, 'embeddedReadiness.js'));
const { createEmbeddedRun, spawnerUnavailable } = require(path.join(OUT, 'embeddedRun.js'));

const made = [];
const mk = (o) => { const r = makeRuntime(o); made.push(r.ext); return r; };
after(() => { for (const d of made) removeTempTree(d); });

const prod = (ext, extra = {}) => ({ extensionPath: ext, mode: 'production', env: {}, workspaceFolders: [], ...extra });

test('T2.1 a valid tree resolves and embeddedArgv writes -I -B -X utf8', async () => {
  const { ext, root, interp } = mk();
  const rt = await resolveEmbeddedRuntime(prod(ext));
  assert.equal(rt.python, '3.11.18');
  assert.equal(rt.qorLogic, '0.176.1');
  assert.equal(rt.command, path.join(root, ...interp.split('/')));
  assert.equal(rt.launcherDir, path.join(root, 'launchers'));
  assert.deepEqual(embeddedArgv(rt, ['-m', 'x']), [rt.command, '-I', '-B', '-X', 'utf8', '-m', 'x']);
});

async function rejectsCorrupt(mutate, expectPath) {
  const r = mk();
  mutate(r);
  await assert.rejects(resolveEmbeddedRuntime(prod(r.ext)), (e) => e instanceof Error && e.message === `embedded-runtime-corrupt:${expectPath}`);
}

test('T2.2 a changed byte, an extra file, a deleted file and a symlink each reject naming the path', async () => {
  await rejectsCorrupt((r) => fs.writeFileSync(path.join(r.root, 'Lib/site-packages/qor/__init__.py'), '# QOR'), 'Lib/site-packages/qor/__init__.py');
  await rejectsCorrupt((r) => { fs.mkdirSync(path.join(r.root, '__pycache__')); fs.writeFileSync(path.join(r.root, '__pycache__', 'x.pyc'), 'x'); }, '__pycache__/x.pyc');
  await rejectsCorrupt((r) => fs.rmSync(path.join(r.root, 'launchers', 'qor-logic')), 'launchers/qor-logic');
  let linked = true;
  await rejectsCorrupt((r) => {
    const f = path.join(r.root, 'launchers', 'qor-logic');
    const outside = path.join(r.ext, 'outside');
    fs.writeFileSync(outside, 'launcher');
    fs.rmSync(f);
    try { fs.symlinkSync(outside, f); } catch { linked = false; fs.writeFileSync(f, 'launcherX'); }
  }, 'launchers/qor-logic');
  assert.ok(linked || process.platform === 'win32', 'symlink creation is only skipped on Windows without privilege');
});

test('T2.3 target mismatch, missing root and the development-mode override', async () => {
  const other = mk({ target: process.platform === 'win32' ? 'linux-x64' : 'win32-x64' });
  await assert.rejects(resolveEmbeddedRuntime(prod(other.ext)), /^Error: embedded-runtime-target-mismatch/);
  const empty = fs.mkdtempSync(path.join(os.tmpdir(), 'fs-ert-empty-'));
  made.push(empty);
  await assert.rejects(resolveEmbeddedRuntime(prod(empty)), /^Error: embedded-runtime-missing/);
  const good = mk();
  // Production ignores the variable.
  await assert.rejects(resolveEmbeddedRuntime(prod(empty, { env: { FAILSAFE_EMBEDDED_RUNTIME_DIR: good.root } })), /embedded-runtime-missing/);
  // Development honors it for a directory outside every workspace folder.
  const rt = await resolveEmbeddedRuntime({ ...prod(empty), mode: 'development', env: { FAILSAFE_EMBEDDED_RUNTIME_DIR: good.root } });
  assert.equal(rt.root, good.root);
  // ...and refuses one inside a workspace folder.
  await assert.rejects(resolveEmbeddedRuntime({ ...prod(empty), mode: 'development', env: { FAILSAFE_EMBEDDED_RUNTIME_DIR: good.root }, workspaceFolders: [good.ext] }), /embedded-runtime-missing/);
  // Development with <extensionPath>/runtime inside a workspace folder and no variable names the variable.
  const inWs = mk();
  await assert.rejects(resolveEmbeddedRuntime({ ...prod(inWs.ext), mode: 'development', workspaceFolders: [inWs.ext] }), /embedded-runtime-missing.*FAILSAFE_EMBEDDED_RUNTIME_DIR/);
  const ws = fs.realpathSync.native(tempWs()); const sib = ws + '..runtime'; made.push(sib); const at = (...p) => { const d = path.join(...p); fs.mkdirSync(d, { recursive: true }); return mk({ base: d }); }; // C5 (t1)-(t4): two-dot workspace children are inside, the sibling is outside
  const dev = (r) => resolveEmbeddedRuntime({ ...prod(empty), mode: 'development', env: { FAILSAFE_EMBEDDED_RUNTIME_DIR: r.root }, workspaceFolders: [ws] }).then((rt) => `resolved:${path.relative(sib, rt.root).startsWith('..') ? 'elsewhere' : 'below-sibling'}`, (e) => e.message.split(':')[0]);
  assert.deepEqual(await Promise.all([at(ws, '..runtime'), at(ws, '..rt', 'x'), at(ws, '...'), at(sib)].map(dev)), ['embedded-runtime-missing', 'embedded-runtime-missing', 'embedded-runtime-missing', 'resolved:below-sibling'], '(t1) <ws>/..runtime, (t2) <ws>/..rt/x, (t3) <ws>/..., (t4) <ws>..runtime');
});

function fakeRuntime() { return { root: '/r', command: process.platform === 'win32' ? 'C:\\r\\python.exe' : '/r/bin/python3.11', launcherDir: '/r/launchers', python: '3.11.18', qorLogic: '0.176.1', target: 'x' }; }

test('T2.10 Code Integrity exits and launch refusals classify on win32 only, without a second spawn', async () => {
  const cases = [
    { result: { code: 3236495362 }, state: 'blocked-by-policy', reason: 'embedded-runtime-blocked-by-policy' },
    { result: { code: -1058471934 }, state: 'blocked-by-policy', reason: 'embedded-runtime-blocked-by-policy' },
    { result: { code: null, spawnErrorCode: 'EPERM' }, state: 'launch-refused', reason: 'embedded-runtime-launch-refused' },
    { result: { code: null, spawnErrorCode: 'EACCES' }, state: 'launch-refused', reason: 'embedded-runtime-launch-refused' },
    { result: { code: null, spawnErrorCode: 'UNKNOWN' }, state: 'launch-refused', reason: 'embedded-runtime-launch-refused' },
  ];
  for (const c of cases) {
    for (const platform of ['win32', 'linux']) {
      const readiness = createRuntimeReadiness();
      readiness.fromResolution({ ok: true, version: '0.176.1' });
      let spawns = 0;
      const rt = fakeRuntime();
      const run = createEmbeddedRun(rt, readiness, {
        platform,
        checkPath: (p) => p,
        spawnChild: async () => { spawns += 1; return { stdout: '', stderr: '', timedOut: false, ...c.result }; },
      });
      await run(rt.command, ['-I'], { timeoutMs: 1000 });
      const snap = readiness.snapshot();
      if (platform === 'win32') {
        assert.equal(snap.state, c.state);
        assert.equal(snap.reason, c.reason);
        const again = await run(rt.command, ['-I'], { timeoutMs: 1000 });
        assert.equal(again.stderr, `embedded-runtime-unavailable:${c.reason}`);
        assert.equal(spawnerUnavailable({ runtime: rt, run, readiness }), c.reason);
      } else {
        assert.equal(snap.state, 'verified');
      }
      assert.equal(spawns, 1, 'no second spawn after a classified result');
    }
  }
});

// ---- T2.4, T2.5, T2.9 (spawn sites, ignored pythonPath, hub status) ----
const req = (...p) => require(path.join(EXT, 'out', ...p));
const { QorScriptInvoker } = req('qorlogic', 'substrate', 'QorScriptInvoker.js');
const { QorLogicSkillIngestor } = req('qorlogic', 'QorLogicSkillIngestor.js');
const { runQorlogicCli } = req('qorlogic', 'qorCliRun.js');
const { loadShadowGenome } = req('qorlogic', 'shadow-genome-client.js');
const { embeddedRuntimeStatus, collectLegacy } = req('qorlogic', 'embeddedStatus.js');
const { compareVersions } = req('qorlogic', 'qorVersion.js');
const { MIN_QOR_LOGIC_VERSION, TESTED_AGAINST_QOR_LOGIC_VERSION } = req('qorlogic', 'hostLayouts.js');
const { ISOLATION: PR1_ISOLATION } = require(path.join(EXT, 'scripts', 'embedded-runtime', 'launchers.cjs'));
const output = { appendLine() {} };

function recordingSpawner(runtime, readiness) {
  const calls = [];
  const run = async (cmd, args) => { calls.push([cmd, ...args]); return { stdout: 'Installed 1 files to claude\n', stderr: '', code: 0, timedOut: false }; };
  return { spawner: { runtime, readiness, run }, calls };
}
function verifiedReadiness() { const r = createRuntimeReadiness(); r.fromResolution({ ok: true, version: '0.176.1' }); return r; }
function tempWs() { const ws = fs.mkdtempSync(path.join(os.tmpdir(), 'fs-ert-ws-')); made.push(ws); return ws; }
async function everySite(spawner, ws) {
  return {
    invoke: await new QorScriptInvoker(spawner).invoke({ module: 'secret_scanner', args: [], cwd: ws }),
    ingest: await new QorLogicSkillIngestor(ws, spawner, async () => {}, output, () => ALLOW_GATE).ingest({ hosts: ['claude', 'codex'], scope: 'repo' }),
    installHost: await new QorLogicSkillIngestor(ws, spawner, async () => {}, output, () => ALLOW_GATE).installHost('claude', 'repo'),
    cli: await runQorlogicCli(spawner, ws, ['list']),
    genome: await loadShadowGenome({ enabled: true, spawner }),
  };
}

test('T2.4 every spawn site passes the embedded argv; the spawn env is isolated', async () => {
  const ws = tempWs();
  const rt = { ...fakeRuntime(), root: variantRoot(tempWs()) };
  const { spawner, calls } = recordingSpawner(rt, verifiedReadiness());
  await everySite(spawner, ws);
  assert.equal(calls.length, 6, 'invoker, two ingest hosts, installHost, cli, genome');
  for (const argv of calls) {
    assert.deepEqual(argv.slice(0, 5), [rt.command, '-I', '-B', '-X', 'utf8']);
    assert.ok(!['python', 'python3', 'py'].includes(argv[0]));
  }
  const before = new Set(Object.keys(process.env));
  process.env.PYTHONPATH = '/planted';
  process.env.PythonStartup = '/planted/start.py';
  process.env.pythonhome = '/planted/home';
  let env;
  try {
    const run = createEmbeddedRun(rt, verifiedReadiness(), {
      platform: 'linux', checkPath: (p) => p,
      spawnChild: async (_e, _a, o) => { env = o.env; return { stdout: '', stderr: '', code: 0, timedOut: false }; },
    });
    await run(rt.command, ['-I'], { timeoutMs: 1000, env: { QORLOGIC_PROJECT_DIR: ws } });
  } finally {
    for (const k of Object.keys(process.env)) if (!before.has(k)) delete process.env[k];
  }
  const py = Object.keys(env).filter((k) => /^python/i.test(k)).sort();
  assert.deepEqual(py, Object.keys(PR1_ISOLATION).sort(), 'only the ISOLATION variables');
  for (const [k, v] of Object.entries(PR1_ISOLATION)) assert.equal(env[k], v);
  assert.equal(env.QORLOGIC_PROJECT_DIR, ws);
});

test('T2.4 an unavailable or blocked runtime makes each site return its own unavailable value with no spawn', async () => {
  const blocked = verifiedReadiness();
  blocked.observeSpawn({ stdout: '', stderr: '', code: 3236495362, timedOut: false }, 'win32');
  const missing = createRuntimeReadiness();
  missing.fromResolution({ ok: false, reason: 'embedded-runtime-missing' });
  const rows = [[undefined, missing, 'embedded-runtime-missing'], [fakeRuntime(), blocked, 'embedded-runtime-blocked-by-policy']];
  for (const [runtime, readiness, reason] of rows) {
    const ws = tempWs();
    const marker = `embedded-runtime-unavailable:${reason}`;
    const { spawner, calls } = recordingSpawner(runtime, readiness);
    const r = await everySite(spawner, ws);
    assert.equal(r.invoke.ok, false);
    assert.equal(r.invoke.code, null);
    assert.deepEqual(r.invoke.error, { kind: 'spawn-error', message: marker });
    assert.deepEqual(r.ingest.failures, [{ host: 'claude', error: marker }, { host: 'codex', error: marker }]);
    assert.equal(r.installHost.error, marker);
    assert.equal(r.installHost.command, '');
    assert.deepEqual(r.cli, { code: -1, stdout: '', stderr: marker });
    assert.deepEqual(r.genome, { ok: false, error: marker });
    assert.deepEqual(await loadShadowGenome({ enabled: false }), { ok: true, localOnly: true });
    assert.equal(calls.length, 0);
    assert.equal(fs.existsSync(path.join(ws, '.failsafe', 'backups')), false, 'no backup directory');
    let reached = 0;
    const run = createEmbeddedRun(runtime, readiness, { checkPath: (p) => p, spawnChild: async () => { reached++; return {}; } });
    assert.deepEqual(await run(fakeRuntime().command, ['-I'], { timeoutMs: 1000 }), { code: -1, stdout: '', stderr: marker, timedOut: false });
    assert.equal(reached, 0);
  }
});

test('T2.5 a set pythonPath naming a real interpreter is never spawned', async () => {
  const ws = tempWs();
  const rt = fakeRuntime();
  const hint = process.execPath; // an existing executable standing in for the configured interpreter
  collectLegacy(ws, rt, hint);
  const { spawner, calls } = recordingSpawner(rt, verifiedReadiness());
  await everySite(spawner, ws);
  assert.ok(calls.length > 0);
  for (const argv of calls) { assert.equal(argv[0], rt.command); assert.notEqual(argv[0], hint); }
});

test('T2.9 embeddedRuntimeStatus takes installed from the verified manifest and the rest from hostLayouts', () => {
  const rt = fakeRuntime();
  const s = embeddedRuntimeStatus(rt, verifiedReadiness().snapshot());
  assert.equal(s.installed, '0.176.1');
  assert.equal(s.minimum, MIN_QOR_LOGIC_VERSION);
  assert.equal(s.testedAgainst, TESTED_AGAINST_QOR_LOGIC_VERSION);
  assert.equal(s.matchesTested, TESTED_AGAINST_QOR_LOGIC_VERSION === '0.176.1');
  assert.equal(MIN_QOR_LOGIC_VERSION, '0.31.1');
  assert.equal(s.meetsFloor, true);
  const corrupt = createRuntimeReadiness();
  corrupt.fromResolution({ ok: false, reason: 'embedded-runtime-corrupt:x' });
  const u = embeddedRuntimeStatus(rt, corrupt.snapshot());
  assert.equal(u.installed, null);
  assert.equal(u.meetsFloor, false);
  assert.equal(embeddedRuntimeStatus({ ...rt, qorLogic: '0.30.0' }, verifiedReadiness().snapshot()).meetsFloor, false);
  assert.equal(compareVersions('0.176.1', '0.31.1'), 1);
});

test('T2.3 an override that reaches a workspace runtime through a link is refused and contributes no PATH', async () => {
  const ws = fs.mkdtempSync(path.join(os.tmpdir(), 'fs-ert-ws-')); made.push(ws);
  const inWs = mk({ base: ws });
  const outside = fs.mkdtempSync(path.join(os.tmpdir(), 'fs-ert-link-')); made.push(outside);
  const direct = path.join(outside, 'runtime-link');
  fs.symlinkSync(inWs.root, direct, process.platform === 'win32' ? 'junction' : 'dir');
  const viaParent = path.join(outside, 'ext-link');
  fs.symlinkSync(inWs.ext, viaParent, process.platform === 'win32' ? 'junction' : 'dir');
  const dotRt = path.join(ws, '..rt'); fs.mkdirSync(dotRt); const dotLink = path.join(outside, 'dot-link'); fs.symlinkSync(mk({ base: dotRt }).ext, dotLink, process.platform === 'win32' ? 'junction' : 'dir'); // C5 (t5): realOutside
  for (const override of [direct, path.join(viaParent, 'runtime'), path.join(dotLink, 'runtime')]) {
    const opts = { extensionPath: outside, mode: 'development', env: { FAILSAFE_EMBEDDED_RUNTIME_DIR: override }, workspaceFolders: [ws] };
    await assert.rejects(resolveEmbeddedRuntime(opts), /^Error: embedded-runtime-override-inside-workspace/, override);
  }
  const { applyRuntimePath } = require(path.join(EXT, 'out', 'qorlogic', 'runtimePathContribution.js'));
  const env = new Map([['PATH', 'stale']]);
  applyRuntimePath({ prepend: (k, v) => env.set(k, v), delete: (k) => env.delete(k) }, undefined);
  assert.equal(env.has('PATH'), false, 'an unresolved runtime contributes nothing to PATH');
});
