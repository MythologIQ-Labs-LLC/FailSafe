/**
 * #463 PR-2 (LD5): existing-install classification (T2.6) and skill backups
 * before a consented install, with restore (T2.8, V3, V8, V12). Fixture trees
 * live in temp dirs; a child_process recorder asserts classification spawns
 * nothing. Runs after `npm run compile`: node --test src/test/qorlogic/legacyInstallClassify.test.cjs
 */
'use strict';

const { test, after } = require('node:test');
const assert = require('node:assert/strict');
const cp = require('child_process');
const crypto = require('crypto');
const fs = require('fs');
const os = require('os');
const path = require('path');
const Module = require('module');

const spawned = [];
for (const k of ['spawn', 'spawnSync', 'execFile', 'execFileSync', 'exec', 'execSync']) {
  const orig = cp[k];
  cp[k] = (...a) => { spawned.push([k, a[0]]); return orig(...a); };
}
let confirmAnswer;
const shown = [];
const vscodeStub = {
  workspace: { workspaceFolders: [], getConfiguration: () => ({ get: () => undefined }) },
  window: {
    showWarningMessage: async (m) => { shown.push(m); return confirmAnswer; },
    showInformationMessage: async (m) => { shown.push(m); },
    showErrorMessage: async (m) => { shown.push(m); },
    showQuickPick: async (items) => items[0],
  },
  commands: { registerCommand: () => ({ dispose() {} }) },
  ExtensionMode: { Production: 1, Development: 2, Test: 3 },
};
const origResolve = Module._resolveFilename;
Module._resolveFilename = function (r, ...rest) { return r === 'vscode' ? 'vscode' : origResolve.call(this, r, ...rest); };
require.cache.vscode = { id: 'vscode', filename: 'vscode', loaded: true, exports: vscodeStub };

const OUT = path.resolve(__dirname, '..', '..', '..', 'out');
const req = (...p) => require(path.join(OUT, ...p));
const { classifyLegacyInstalls, detectExternalInstall } = req('qorlogic', 'legacyInstalls.js');
const { resolveEmbeddedRuntime } = req('qorlogic', 'embeddedRuntime.js');
const { createRuntimeReadiness } = req('qorlogic', 'embeddedReadiness.js');
const { newestBackup, planRestore, restoreBackup } = req('qorlogic', 'skillBackups.js');
const { planBackup, writePlannedBackup } = req('qorlogic', 'skillBackupPlan.js'); const { destinationKey } = req('qorlogic', 'writeAuthorization.js');
const { MAX_FILES, MAX_FILE_BYTES, MAX_TOTAL_BYTES } = req('qorlogic', 'qorHostReceiptVerify.js');
const { QorLogicSkillIngestor } = req('qorlogic', 'QorLogicSkillIngestor.js');
const { restoreSkillsCommand, setEmbeddedWriteGate } = req('extension', 'embeddedRuntimeActivation.js');
const { makeRuntime } = require('./embeddedRuntimeFixtures.cjs');

const WIN = process.platform === 'win32';
const base = fs.realpathSync.native(fs.mkdtempSync(path.join(os.tmpdir(), 'fs-legacy-')));
after(() => fs.rmSync(base, { recursive: true, force: true, maxRetries: 5 }));
let n = 0;
const fresh = (p) => { const d = path.join(base, `${p}${n++}`); fs.mkdirSync(d, { recursive: true }); return d; };
const sha = (b) => crypto.createHash('sha256').update(b).digest('hex');
const write = (f, d) => { fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, d); };
const SKILL = 'skills/qor-audit/SKILL.md';
const SP = WIN ? 'Lib/site-packages' : 'lib/python3.11/site-packages';
const keys = (dests) => new Set(dests.map((d) => destinationKey(d.path))); // LD16/LD14 fixtures: write or restore exactly the planned set
const backupReceiptFiles = (ws, host) => { const p = planBackup(ws, host); return p.ok && p.plan ? writePlannedBackup(p.plan, keys(p.plan.destinations)) : p; };
const restoreAll = (ws, host, dir) => { const p = planRestore(ws, host, dir); return p.ok ? restoreBackup(ws, host, dir, { authorized: keys(p.destinations) }) : p; };
const allowGate = (seen = []) => ({ evaluateAction: async (a) => { seen.push(a.targetPath); return { status: 'ALLOW', reason: 'ok', intentId: 'i' }; }, getActiveIntentId: async () => 'i' });
const VARIANT = { [`${SP}/qor/dist/variants/claude/manifest.json`]: JSON.stringify({ files: [SKILL, 'agents/a.md'].map((r) => ({ install_rel_path: r })) }), [`${SP}/qor/dist/variants/claude/agents/a.md`]: '# agent' };
function treeHash(dir) {
  const h = crypto.createHash('sha256');
  const walk = (d) => { for (const e of fs.readdirSync(d, { withFileTypes: true }).sort((a, b) => (a.name < b.name ? -1 : 1))) {
    const f = path.join(d, e.name); h.update(path.relative(dir, f));
    if (e.isSymbolicLink()) h.update(`link:${fs.readlinkSync(f)}`); else if (e.isDirectory()) walk(f); else h.update(fs.readFileSync(f));
  } };
  walk(dir); return h.digest('hex');
}
/** A host install receipt in `ws` listing `files` (rel -> content) under `.<host>`. */
function receipt(ws, host, files) {
  const hb = path.join(ws, `.${host}`);
  const entries = Object.entries(files).map(([rel, data]) => { const f = path.join(hb, ...rel.split('/')); write(f, data); return { path: f, sha256: sha(Buffer.from(data)) }; });
  write(path.join(hb, '.qorlogic-installed.json'), JSON.stringify({ files: entries }));
  return hb;
}
/** A pip-style external package: <root>/<bin>/<launcher> beside <root>/<sp>/qor_logic-<v>.dist-info. */
function external(root, bin, launcher, sp, version, variants = {}) {
  write(path.join(root, bin, launcher), 'launcher');
  if (version) write(path.join(root, sp, `qor_logic-${version}.dist-info`, 'METADATA'), `Name: qor-logic\nVersion: ${version}\n`);
  for (const [host, data] of Object.entries(variants)) write(path.join(root, sp, 'qor', 'dist', 'variants', host, ...SKILL.split('/')), data);
  return path.join(root, bin);
}
async function embedded(content = '# embedded audit', variant = {}) {
  const { ext } = makeRuntime({ base, files: { [`${SP}/qor/dist/variants/claude/${SKILL}`]: content, [`${SP}/qor/dist/variants/codex/${SKILL}`]: content, ...variant } });
  return resolveEmbeddedRuntime({ extensionPath: ext, mode: 'production', env: {}, workspaceFolders: [] });
}

test('T2.6 external installs are detected from pip layouts by reading METADATA only', () => {
  spawned.length = 0;
  const w = fresh('ext');
  const cases = [
    [external(path.join(w, 'venv'), 'Scripts', 'qor-logic.exe', 'Lib/site-packages', '0.169.0'), 'win32'],
    [external(path.join(w, 'Python311'), 'Scripts', 'qor-logic.exe', 'site-packages', '0.169.0'), 'win32'],
    [external(path.join(w, 'posix'), 'bin', 'qor-logic', 'lib/python3.11/site-packages', '0.169.0'), process.platform],
  ];
  const pipx = external(path.join(w, 'pipx', 'venvs', 'qor-logic'), 'bin', 'qor-logic', 'lib/python3.11/site-packages', '0.169.0');
  const linkDir = path.join(w, 'local-bin');
  if (WIN) { fs.symlinkSync(pipx, linkDir, 'junction'); } else { fs.mkdirSync(linkDir); fs.symlinkSync(path.join(pipx, 'qor-logic'), path.join(linkDir, 'qor-logic')); }
  cases.push([linkDir, process.platform]);
  const bare = external(path.join(w, 'bare'), 'bin', 'qor-logic', 'x', undefined);
  const before = treeHash(w);
  for (const [dir, platform] of cases) assert.equal(detectExternalInstall({ pathEnv: dir, platform })?.version, '0.169.0', dir);
  assert.equal(detectExternalInstall({ pathEnv: bare, platform: process.platform }).version, 'unknown');
  assert.equal(treeHash(w), before, 'fixtures unchanged');
  assert.deepEqual(spawned, [], 'nothing spawned');
});

test('T2.6 host receipts classify as equal / below / above / unknown against embedded and external variants', async () => {
  spawned.length = 0;
  const rt = await embedded();
  const ws = fresh('ws');
  const classify = (version, content, pythonPathHint) => {
    const e = fresh('pkg');
    const bin = external(e, 'bin', 'qor-logic', 'lib/python3.11/site-packages', version, { claude: content, codex: content });
    return classifyLegacyInstalls(ws, rt, { pathEnv: bin, pythonPathHint, platform: process.platform });
  };
  receipt(ws, 'claude', { [SKILL]: '# embedded audit' });
  receipt(ws, 'codex', { [SKILL]: '# external audit' });
  const r169 = classify('0.169.0', '# external audit');
  assert.equal(r169.external.version, '0.169.0');
  assert.deepEqual(r169.hosts.claude, { state: 'equal', version: '0.176.1' });
  assert.deepEqual(r169.hosts.codex, { state: 'below', version: '0.169.0' });
  assert.deepEqual(classify('0.180.0', '# external audit').hosts.codex, { state: 'above', version: '0.180.0' });
  assert.deepEqual(classify('0.30.0', '# external audit').hosts.codex, { state: 'below', version: '0.30.0', reason: 'below-readable-floor' });
  assert.deepEqual(classify('0.169.0', '# other').hosts.codex, { state: 'unknown' });
  assert.deepEqual(r169.hosts.gemini, { state: 'not-installed' });
  fs.writeFileSync(path.join(ws, '.codex', ...SKILL.split('/')), 'tampered');
  assert.deepEqual(classify('0.169.1', '# external audit').hosts.codex, { state: 'unknown', reason: 'receipt-unverifiable' });
  assert.deepEqual(spawned, [], 'nothing spawned');
});

/** An ingestor over a recording fake spawner; `seen` records whether backup.json existed at spawn time. */
async function ingestorFor(ws, count = 1) {
  const rt = await embedded(undefined, VARIANT);
  const readiness = createRuntimeReadiness();
  readiness.fromResolution({ ok: true, version: rt.qorLogic });
  const calls = [];
  const run = async (cmd, args) => {
    const b = newestBackup(ws, 'claude');
    calls.push({ cmd, args, backupAtSpawn: b ? b.fileCount : 0 });
    return { stdout: `Installed ${count} files to claude\n`, stderr: '', code: 0, timedOut: false };
  };
  return { ing: new QorLogicSkillIngestor(ws, { runtime: rt, readiness, run }, async () => {}, { appendLine() {} }, () => allowGate()), calls };
}

test('T2.8 installHost and ingest back up receipt-listed files before the install spawn', async () => {
  for (const viaIngest of [false, true]) {
    const ws = fresh('bk');
    const hb = receipt(ws, 'claude', { [SKILL]: '# v1', 'agents/a.md': '# agent' });
    const { ing, calls } = await ingestorFor(ws, 2);
    if (viaIngest) await ing.ingest({ hosts: ['claude'], scope: 'repo' }); else await ing.installHost('claude', 'repo');
    assert.equal(calls.length, 1);
    assert.equal(calls[0].backupAtSpawn, 3, 'the backup (two skills and the receipt) existed before the spawn');
    const m = JSON.parse(fs.readFileSync(path.join(newestBackup(ws, 'claude').dir, 'backup.json'), 'utf8'));
    const rec = JSON.parse(fs.readFileSync(path.join(hb, '.qorlogic-installed.json'), 'utf8'));
    assert.deepEqual(m.files.filter((f) => f.rel !== '.qorlogic-installed.json').map((f) => f.sha256).sort(), rec.files.map((f) => f.sha256).sort());
  }
});

test('T2.8 a backup write failure returns skill-backup-failed and spawns nothing', async () => {
  const ws = fresh('bkfail');
  receipt(ws, 'claude', { [SKILL]: '# v1' });
  const { ing, calls } = await ingestorFor(ws);
  const realOpen = fs.openSync; fs.openSync = (f, flags, ...r) => { if (flags === 'wx') throw Object.assign(new Error('injected'), { code: 'EIO' }); return realOpen(f, flags, ...r); };
  const r = await ing.installHost('claude', 'repo').finally(() => { fs.openSync = realOpen; }); // an injected write fault after authorization
  assert.equal(r.error, 'skill-backup-failed');
  assert.equal(calls.length, 0);
});

test('T2.8 restoreSkills reproduces the original bytes only after the modal confirmation', async () => {
  const ws = fresh('rs');
  const hb = receipt(ws, 'claude', { [SKILL]: '# original' });
  assert.equal(backupReceiptFiles(ws, 'claude').ok, true);
  fs.writeFileSync(path.join(hb, ...SKILL.split('/')), '# replaced by install');
  vscodeStub.workspace.workspaceFolders = [{ uri: { fsPath: ws } }]; confirmAnswer = undefined;
  const before = treeHash(hb);
  const evaluated = []; setEmbeddedWriteGate(allowGate(evaluated)); // LD5: a recording all-ALLOW WriteGate, cleared afterwards
  try {
    await restoreSkillsCommand();
    assert.equal(treeHash(hb), before, 'declined: nothing written');
    assert.equal(evaluated.length, 0, 'declined: nothing evaluated');
    confirmAnswer = 'Restore';
    await restoreSkillsCommand();
  } finally { setEmbeddedWriteGate(undefined); }
  assert.equal(evaluated.length, 2, 'the skill and the receipt were each evaluated');
  assert.equal(fs.readFileSync(path.join(hb, ...SKILL.split('/')), 'utf8'), '# original');
});

test('T2.8 hostile or oversized receipt entries refuse the backup and spawn nothing', async () => {
  const outside = fresh('outside');
  write(path.join(outside, 'secret.md'), 'secret');
  const cases = [
    (ws, hb) => [{ path: path.join(outside, 'secret.md'), sha256: sha(Buffer.from('secret')) }],
    (ws, hb) => { fs.mkdirSync(path.join(hb, 'skills'), { recursive: true }); fs.symlinkSync(outside, path.join(hb, 'skills', 'link'), WIN ? 'junction' : 'dir'); return [{ path: path.join(hb, 'skills', 'link', 'secret.md'), sha256: sha(Buffer.from('secret')) }]; },
    (ws, hb) => { const f = path.join(hb, 'skills', 'big.md'); write(f, ''); fs.truncateSync(f, MAX_FILE_BYTES + 1); return [{ path: f, sha256: sha(fs.readFileSync(f)) }]; },
  ];
  for (const make of cases) {
    const ws = fresh('hb');
    const hb = path.join(ws, '.claude');
    fs.mkdirSync(hb, { recursive: true });
    write(path.join(hb, '.qorlogic-installed.json'), JSON.stringify({ files: make(ws, hb) }));
    const { ing, calls } = await ingestorFor(ws);
    const r = await ing.installHost('claude', 'repo');
    assert.match(String(r.error), /^skill-backup-refused:/);
    assert.equal(calls.length, 0);
  }
});

const EXPECT = {
  'dotdot rel': 'unsafe-path', 'absolute rel': 'unsafe-path', 'stored digest differs': 'digest-mismatch',
  'stored file not listed': 'stored-file-not-listed', 'listed file missing': 'stored-file-missing',
  'destination is a link': 'destination-parent-linked', 'tampered manifestSha256': 'manifest-digest-mismatch',
  'backup.json over 1 MiB': 'manifest-too-large', 'stored file over MAX_FILE_BYTES': 'too-large',
  'stored total over MAX_TOTAL_BYTES': 'too-large', 'more than MAX_FILES entries': 'too-many-files',
};
const digest = (files) => sha(Buffer.from(JSON.stringify(files.map((f) => ({ rel: f.rel, size: f.size, sha256: f.sha256 })))));
test('T2.8 restore refuses hostile or oversized backups and leaves the host directory unchanged', () => {
  const tamper = {
    'dotdot rel': (m) => { m.files[0].rel = '../../outside.txt'; m.manifestSha256 = digest(m.files); },
    'absolute rel': (m) => { m.files[0].rel = path.resolve(base, 'abs.md'); m.manifestSha256 = digest(m.files); },
    'stored digest differs': (m, dir) => fs.writeFileSync(path.join(dir, ...m.files[0].rel.split('/')), '# evil!!!'),
    'stored file not listed': (m, dir) => write(path.join(dir, 'skills', 'extra.md'), 'x'),
    'listed file missing': (m, dir) => fs.rmSync(path.join(dir, ...m.files[0].rel.split('/'))),
    'destination is a link': (m, dir, hb) => { const s = path.join(hb, 'skills', 'qor-audit'); fs.rmSync(s, { recursive: true }); fs.symlinkSync(fresh('dst'), s, WIN ? 'junction' : 'dir'); },
    'tampered manifestSha256': (m) => { m.manifestSha256 = '0'.repeat(64); },
    'backup.json over 1 MiB': (m) => { m.pad = 'x'.repeat(1024 * 1024); },
    'stored file over MAX_FILE_BYTES': (m, dir) => { const f = path.join(dir, ...m.files[0].rel.split('/')); fs.truncateSync(f, MAX_FILE_BYTES + 1); m.files[0].size = MAX_FILE_BYTES + 1; m.manifestSha256 = digest(m.files); },
    'stored total over MAX_TOTAL_BYTES': (m, dir) => {
      m.files = [];
      for (let i = 0; i * MAX_FILE_BYTES <= MAX_TOTAL_BYTES; i++) { const rel = `skills/f${i}.md`; const f = path.join(dir, ...rel.split('/')); write(f, ''); fs.truncateSync(f, MAX_FILE_BYTES); m.files.push({ rel, size: MAX_FILE_BYTES, sha256: '0'.repeat(64) }); }
      m.manifestSha256 = digest(m.files);
    },
    'more than MAX_FILES entries': (m) => { m.files = Array.from({ length: MAX_FILES + 1 }, (_, i) => ({ rel: `s/${i}`, size: 1, sha256: '0'.repeat(64) })); },
  };
  for (const [name, fn] of Object.entries(tamper)) {
    const ws = fresh('rt');
    const hb = receipt(ws, 'claude', { [SKILL]: '# original' });
    const b = backupReceiptFiles(ws, 'claude');
    const mf = path.join(b.dir, 'backup.json'); const m = JSON.parse(fs.readFileSync(mf, 'utf8'));
    fn(m, b.dir, hb); fs.writeFileSync(mf, JSON.stringify(m));
    const before = treeHash(hb); const r = restoreAll(ws, 'claude', b.dir);
    assert.equal(r.error, `skill-restore-refused:${EXPECT[name]}`, name);
    assert.equal(treeHash(hb), before, `${name}: host directory unchanged`);
  }
});
