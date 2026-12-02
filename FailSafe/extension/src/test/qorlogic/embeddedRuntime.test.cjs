/**
 * #463 PR-2 T2.1-T2.3, T2.10: embedded runtime resolution, verification and
 * readiness states. Runs against out/ after `npm run compile`.
 */
'use strict';

const { test, after } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { makeRuntime, EXT } = require('./embeddedRuntimeFixtures.cjs');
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
  await assert.rejects(resolveEmbeddedRuntime(prod(r.ext)), new RegExp(`^Error: embedded-runtime-corrupt:${expectPath.replace(/[.]/g, '\\.')}$`));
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
