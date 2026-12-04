/**
 * #463 PR-2 (LD6, LD7): the governance readiness panel (T2.12), readiness
 * states end to end through the hub payload (T2.13, V2) and legacy installs
 * end to end from fixtures (T2.14, V6). Runs after `npm run compile`:
 * node --test src/test/roadmap/governanceReadiness.test.cjs
 */
'use strict';

const { test, after } = require('node:test');
const assert = require('node:assert/strict');
const cp = require('child_process');
const crypto = require('crypto');
const { EventEmitter } = require('events');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { pathToFileURL } = require('url');
const Module = require('module');

const vscodeStub = {
  commands: { registerCommand: () => ({ dispose() {} }) },
  window: { createOutputChannel: () => ({ appendLine() {}, show() {}, dispose() {} }), showInformationMessage: async () => {}, showWarningMessage: async () => {} },
  workspace: { workspaceFolders: [], getConfiguration: () => ({ get: () => undefined }) },
  extensions: { getExtension: () => undefined },
};
const origResolve = Module._resolveFilename;
Module._resolveFilename = function (r, ...rest) { return r === 'vscode' ? 'vscode' : origResolve.call(this, r, ...rest); };
require.cache.vscode = { id: 'vscode', filename: 'vscode', loaded: true, exports: vscodeStub };

const EXT = path.resolve(__dirname, '..', '..', '..');
const req = (...p) => require(path.join(EXT, 'out', ...p));
const { createRuntimeReadiness } = req('qorlogic', 'embeddedReadiness.js');
const { createEmbeddedRun } = req('qorlogic', 'embeddedRun.js');
const { resolveEmbeddedRuntime } = req('qorlogic', 'embeddedRuntime.js');
const { embeddedRuntimeStatus, collectLegacy } = req('qorlogic', 'embeddedStatus.js');
const { getQorLogicInstallStatus } = req('qorlogic', 'qorLogicInstallRecord.js');
const { planBackup, writePlannedBackup } = req('qorlogic', 'skillBackupPlan.js'); const { destinationKey } = req('qorlogic', 'writeAuthorization.js');
/** LD16 fixture: plan the backup and write exactly its destination set. */
const backupReceiptFiles = (ws, host) => { const p = planBackup(ws, host); return p.ok && p.plan ? writePlannedBackup(p.plan, new Set(p.plan.destinations.map((d) => destinationKey(d.path)))) : p; };
const { assembleServiceHubPayload } = req('roadmap', 'services', 'hub-payload-assembler.js');
const { createSubstrateRunner } = req('extension', 'substrate-command.js');
const { makeRuntime } = require('../qorlogic/embeddedRuntimeFixtures.cjs');

const WIN = process.platform === 'win32';
const base = fs.realpathSync.native(fs.mkdtempSync(path.join(os.tmpdir(), 'fs-govready-')));
after(() => fs.rmSync(base, { recursive: true, force: true, maxRetries: 5 }));
let n = 0;
const fresh = (p) => { const d = path.join(base, `${p}${n++}`); fs.mkdirSync(d, { recursive: true }); return d; };
const write = (f, d) => { fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, d); };
const sha = (b) => crypto.createHash('sha256').update(b).digest('hex');
const SKILL = 'skills/qor-audit/SKILL.md';
const SP = WIN ? 'Lib/site-packages' : 'lib/python3.11/site-packages';
const RESTORE = 'FailSafe: Restore Qor-logic Skills from Backup';

const banner = { style: {}, innerHTML: '', querySelectorAll: () => [] };
global.document = { getElementById: (id) => (id === 'bootstrap-banner' ? banner : null) };
let ui;
async function render(bootstrapState) {
  ui = ui || await import(pathToFileURL(path.join(EXT, 'src', 'roadmap', 'ui', 'modules', 'tickers.js')).href);
  banner.style = {}; banner.innerHTML = '';
  ui.updateBootstrapBanner({ bootstrapState });
  return { shown: banner.style.display !== 'none', html: banner.innerHTML };
}
const q = (runtime, hosts, external = null) => ({ runtime, legacy: { external, hosts } });
const verified = { state: 'verified', reason: '', version: '0.176.1' };

test('T2.12 each runtime, skills and workspace state renders its own text and action', async () => {
  const equal = { claude: { state: 'equal', version: '0.176.1' } };
  const runtimes = {
    corrupt: [{ state: 'corrupt', reason: 'embedded-runtime-corrupt:lib/x.py' }, 'corrupt: lib/x.py'],
    missing: [{ state: 'missing', reason: 'embedded-runtime-missing' }, 'Runtime: missing'],
    blocked: [{ state: 'blocked-by-policy', reason: 'embedded-runtime-blocked-by-policy' }, 'blocked by Windows code integrity policy (Smart App Control); a signed runtime is required'],
    refused: [{ state: 'launch-refused', reason: 'embedded-runtime-launch-refused' }, 'launch refused by Windows (code integrity policy or file permission)'],
  };
  const texts = new Set();
  for (const [rt, text] of Object.values(runtimes)) {
    const { shown, html } = await render({ governanceInitialized: true, qorLogicInstall: q(rt, {}) });
    assert.ok(shown && html.includes(text), text);
    assert.ok(!html.includes('data-action="banner-install-skills"'), `${text}: no install action`);
    texts.add(text);
  }
  assert.equal(texts.size, 4, 'each LD6 state is distinct');
  assert.match((await render({ governanceInitialized: false, qorLogicInstall: q(verified, equal) })).html, /verified 0\.176\.1/);
  const skills = {
    'installed (equal)': [{ state: 'equal', version: '0.176.1' }, false], 'below 0.169.0': [{ state: 'below', version: '0.169.0' }, true],
    'above 0.180.0': [{ state: 'above', version: '0.180.0' }, true], 'Skills (claude): unknown': [{ state: 'unknown' }, true],
  };
  for (const [text, [h, action]] of Object.entries(skills)) {
    const { html } = await render({ governanceInitialized: false, qorLogicInstall: q(verified, { claude: h }) });
    assert.ok(html.includes(text), text);
    assert.equal(html.includes('>Reinstall</button>'), action, `${text}: reinstall action`);
    assert.ok(!html.includes('Qor-Logic skills not installed'));
  }
  const none = await render({ governanceInitialized: true, qorLogicInstall: q(verified, { claude: { state: 'not-installed' } }) });
  assert.ok(none.html.includes('Skills: not installed') && none.html.includes('>Install Qor-Logic Skills</button>'));
  const ws = await render({ governanceInitialized: false, qorLogicInstall: q(verified, equal) });
  assert.ok(ws.html.includes('Workspace governance: not initialized') && ws.html.includes('/qor-bootstrap'));
  assert.equal((await render({ governanceInitialized: true, qorLogicInstall: q(verified, equal) })).shown, false, 'hidden when every line is ready');
});

test('T2.12 the restore hint is plain text, and interpolated values are escaped', async () => {
  const { html } = await render({ governanceInitialized: true, qorLogicInstall: q(verified, { claude: { state: 'below', version: '0.169.0', backup: { timestamp: 't', fileCount: 2 } } }) });
  const line = html.split('<div').find((seg) => seg.includes(RESTORE));
  assert.ok(line, 'restore hint present');
  for (const bad of ['<button', '<a ', '/api/actions/']) assert.ok(!line.includes(bad), bad);
  const evil = '<script>alert(1)</script>';
  const x = await render({ governanceInitialized: true, qorLogicInstall: q({ state: 'corrupt', reason: `embedded-runtime-corrupt:${evil}` }, { [evil]: { state: 'above', version: evil } }, { version: evil }) });
  assert.ok(!x.html.includes('<script>') && x.html.includes('&lt;script&gt;'));
});

/** A fake child for child_process.spawn: exits with `code`, or emits an error with `errCode`. */
function fakeChild({ code, errCode }) {
  const child = new EventEmitter();
  child.stdout = new EventEmitter(); child.stderr = new EventEmitter(); child.kill = () => {};
  setImmediate(() => (errCode ? child.emit('error', Object.assign(new Error(errCode), { code: errCode })) : child.emit('close', code)));
  return child;
}
let spawnPlan = null;
let spawns = 0;
const realSpawn = cp.spawn;
cp.spawn = (...a) => { if (!spawnPlan) return realSpawn(...a); spawns++; return fakeChild(spawnPlan); };
after(() => { cp.spawn = realSpawn; });

function payloadFor(root, status) {
  const source = { version: 't', workspaceRoot: root, chainValidAt: null, cachedChainValid: false, unattributedFileChanges: [],
    getAllSprints: () => [], getCurrentSprint: () => null, mergePlanBlockers: (p) => p, getRecentCheckpoints: () => [],
    getRecentVerdicts: () => [], getTransparencyEvents: () => [], getRiskRegister: () => [], getPort: () => 0,
    getAgentHealth: () => null, getGovernanceMode: () => null, getModeTransitions: () => [], getEducation: () => null };
  const artifacts = { qorLogicInstall: getQorLogicInstallStatus(root, status), systemState: {}, ledgerSummary: null, ledgerVerdicts: [], ledgerCompletions: [], latestAudit: null, recentReleases: [], qorConsumer: {} };
  const state = { activePlan: null, sentinelStatus: {}, l3Queue: [], trust: null, checkpointSummary: {}, governancePhase: 'PLAN', artifacts, runState: {}, nodeStatus: null };
  return assembleServiceHubPayload(source, state);
}

test('T2.13 a Code Integrity exit or launch refusal on win32 reaches the hub payload and stays sticky', async () => {
  const root = fresh('t13');
  const { ext } = makeRuntime({ base });
  const rt = await resolveEmbeddedRuntime({ extensionPath: ext, mode: 'production', env: {}, workspaceFolders: [root] });
  const rows = [[{ code: 3236495362 }, 'blocked-by-policy', 'embedded-runtime-blocked-by-policy'], ...['EPERM', 'EACCES', 'UNKNOWN'].map((c) => [{ errCode: c }, 'launch-refused', 'embedded-runtime-launch-refused'])];
  for (const platform of ['win32', 'linux']) {
    for (const [plan, state, reason] of rows) {
      const readiness = createRuntimeReadiness();
      readiness.fromResolution({ ok: true, version: rt.qorLogic });
      const run = createEmbeddedRun(rt, readiness, { platform, checkPath: (p) => p });
      spawnPlan = plan; spawns = 0;
      await run(rt.command, ['-I'], { timeoutMs: 5000 });
      readiness.observeSpawn({ stdout: '', stderr: '', code: 0, timedOut: false }, platform);
      const status = getQorLogicInstallStatus(root, embeddedRuntimeStatus(rt, readiness.snapshot(), collectLegacy(root, rt)));
      const expected = platform === 'win32' ? { state, reason } : { state: 'verified', reason: '' };
      assert.deepEqual({ state: status.runtime.state, reason: status.runtime.reason }, expected, `${platform} ${reason}`);
      const hub = payloadFor(root, embeddedRuntimeStatus(rt, readiness.snapshot()));
      assert.equal(hub.bootstrapState.qorLogicInstall.runtime.state, expected.state);
      await run(rt.command, ['-I'], { timeoutMs: 5000 });
      assert.equal(spawns, platform === 'win32' ? 1 : 2, 'a refused readiness never reaches spawn again');
    }
  }
  // Spawn-site case (V7): the substrate runner over the activation spawner leaves the readiness blocked.
  const readiness = createRuntimeReadiness();
  readiness.fromResolution({ ok: true, version: rt.qorLogic });
  spawnPlan = { code: 3236495362 };
  await createSubstrateRunner(root, { emit() {} }, { runtime: rt, readiness, run: createEmbeddedRun(rt, readiness, { platform: 'win32', checkPath: (p) => p }) }).runAll();
  assert.equal(readiness.snapshot().state, 'blocked-by-policy');
  spawnPlan = null;
  const invoker = fs.readFileSync(path.join(EXT, 'src', 'qorlogic', 'substrate', 'QorScriptInvoker.ts'), 'utf8');
  assert.ok(!/defaultInstallerRun|child_process/.test(invoker), 'QorScriptInvoker has no other spawn path');
});

test('T2.14 legacy installs and backups flow from fixtures into the hub payload and the panel', async () => {
  const root = fresh('t14');
  const variant = '# embedded audit';
  const { ext } = makeRuntime({ base, files: { [`${SP}/qor/dist/variants/claude/${SKILL}`]: variant } });
  const rt = await resolveEmbeddedRuntime({ extensionPath: ext, mode: 'production', env: {}, workspaceFolders: [root] });
  const pkg = fresh('pkg');
  write(path.join(pkg, 'bin', 'qor-logic'), 'launcher');
  const extSp = path.join(pkg, 'lib', 'python3.11', 'site-packages');
  write(path.join(extSp, 'qor_logic-0.169.0.dist-info', 'METADATA'), 'Version: 0.169.0\n');
  write(path.join(extSp, 'qor', 'dist', 'variants', 'codex', ...SKILL.split('/')), '# external audit');
  for (const [host, data] of [['claude', variant], ['codex', '# external audit']]) {
    const f = path.join(root, `.${host}`, ...SKILL.split('/'));
    write(f, data);
    write(path.join(root, `.${host}`, '.qorlogic-installed.json'), JSON.stringify({ files: [{ path: f, sha256: sha(Buffer.from(data)) }] }));
  }
  assert.equal(backupReceiptFiles(root, 'claude').ok, true);
  const savedPath = process.env.PATH;
  process.env.PATH = path.join(pkg, 'bin');
  try {
    const legacyOf = () => payloadFor(root, embeddedRuntimeStatus(rt, createReady(rt), collectLegacy(root, rt))).bootstrapState.qorLogicInstall.legacy;
    const first = legacyOf();
    assert.equal(first.external.version, '0.169.0');
    assert.equal(first.hosts.claude.state, 'equal');
    assert.ok(first.hosts.claude.backup.fileCount > 0);
    assert.deepEqual([first.hosts.codex.state, first.hosts.codex.version, first.hosts.codex.backup], ['below', '0.169.0', undefined]);
    const { html } = await render({ governanceInitialized: true, qorLogicInstall: { runtime: verified, legacy: first } });
    assert.equal(html.split(RESTORE).length - 1, 1, 'one restore hint');
    assert.ok(html.indexOf('Skills (claude)') < html.indexOf(RESTORE) && html.indexOf(RESTORE) < html.indexOf('Skills (codex)'), 'the hint follows claude');
    assert.equal(backupReceiptFiles(root, 'codex').ok, true);
    assert.ok(legacyOf().hosts.codex.backup.fileCount > 0, 'the next rebuild shows the codex backup');
  } finally { process.env.PATH = savedPath; }
});

function createReady(rt) { const r = createRuntimeReadiness(); r.fromResolution({ ok: true, version: rt.qorLogic }); return r.snapshot(); }
