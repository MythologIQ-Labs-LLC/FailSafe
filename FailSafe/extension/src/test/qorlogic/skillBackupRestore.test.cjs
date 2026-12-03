/**
 * #463 PR-2 (LD5) T2.8 restore hardening: written-file re-hash, exclusive
 * unpredictable temp files (no planted path is followed), and the host
 * receipt restored with the skills so the previous install verifies again.
 * T2.15 (E1): restore asks EnforcementEngine (a fake WriteGate here) about
 * every destination and writes nothing unless every verdict is ALLOW.
 * Runs after `npm run compile`: node --test src/test/qorlogic/skillBackupRestore.test.cjs
 */
'use strict';

const { test, after } = require('node:test');
const assert = require('node:assert/strict');
const crypto = require('crypto');
const fs = require('fs');
const os = require('os');
const path = require('path');

const OUT = path.resolve(__dirname, '..', '..', '..', 'out', 'qorlogic');
const { planRestore, restoreBackup } = require(path.join(OUT, 'skillBackups.js'));
const { planBackup, writePlannedBackup } = require(path.join(OUT, 'skillBackupPlan.js'));
const { authorizeWrites, destinationKey } = require(path.join(OUT, 'writeAuthorization.js'));
const { verifyHostInstallReceipt } = require(path.join(OUT, 'qorHostReceiptVerify.js'));
const { classifyLegacyInstalls } = require(path.join(OUT, 'legacyInstalls.js'));

const WIN = process.platform === 'win32';
const base = fs.realpathSync.native(fs.mkdtempSync(path.join(os.tmpdir(), 'fs-restore-')));
after(() => fs.rmSync(base, { recursive: true, force: true, maxRetries: 5 }));
let n = 0;
const fresh = (p) => { const d = path.join(base, `${p}${n++}`); fs.mkdirSync(d, { recursive: true }); return d; };
const sha = (b) => crypto.createHash('sha256').update(b).digest('hex');
const write = (f, d) => { fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, d); };
const SKILL = 'skills/qor-audit/SKILL.md';
const RECEIPT = '.qorlogic-installed.json';
/** Writes the host files and a receipt listing them; returns the host base. */
function install(ws, content) {
  const hb = path.join(ws, '.claude');
  const f = path.join(hb, ...SKILL.split('/'));
  write(f, content);
  write(path.join(hb, RECEIPT), JSON.stringify({ files: [{ path: f, sha256: sha(Buffer.from(content)) }] }));
  return hb;
}
const keys = (dests) => new Set(dests.map((d) => destinationKey(d.path)));
/** LD16 fixture: plan the backup and write exactly its destination set (the gate is exercised in skillBackupAuthorization). */
const backupReceiptFiles = (ws, host, now) => { const p = planBackup(ws, host, now); return p.ok && p.plan ? writePlannedBackup(p.plan, keys(p.plan.destinations)) : p; };
/** LD14 fixture: restore exactly the planned destination set. */
const restoreAll = (ws, host, dir, opts = {}) => { const p = planRestore(ws, host, dir); return p.ok ? restoreBackup(ws, host, dir, { ...opts, authorized: keys(p.destinations) }) : p; };
const skillOf = (hb) => fs.readFileSync(path.join(hb, ...SKILL.split('/')), 'utf8');

test('T2.8 a restored file whose written bytes differ from the manifest digest fails the restore', () => {
  const ws = fresh('rw'); install(ws, '# original'); const b = backupReceiptFiles(ws, 'claude');
  const real = fs.writeSync;
  fs.writeSync = (fd) => real(fd, Buffer.from('changed in flight'));
  try { assert.match(restoreAll(ws, 'claude', b.dir).error, /^skill-restore-failed:written-digest-mismatch:skills\/qor-audit\/SKILL\.md/); } finally { fs.writeSync = real; }
});

test('T2.8 a path planted at the temp name is never followed or written; restore fails and the plant is unchanged', () => {
  const outside = path.join(fresh('outside'), 'target.md');
  write(outside, 'outside target');
  for (const kind of ['file', 'symlink']) {
    const ws = fresh(`tmp-${kind}`); const hb = install(ws, '# original'); const b = backupReceiptFiles(ws, 'claude');
    fs.writeFileSync(path.join(hb, ...SKILL.split('/')), '# reinstalled');
    const plant = `${path.join(hb, ...SKILL.split('/'))}.failsafe-restore-fixed`;
    if (kind === 'file') write(plant, 'planted');
    else {
      try { fs.symlinkSync(outside, plant, 'file'); } catch (e) { if (WIN && e.code === 'EPERM') continue; throw e; } // Windows without symlink privilege: the regular-file plant covers the exclusive create
    }
    const r = restoreAll(ws, 'claude', b.dir, { tempSuffix: () => 'fixed' });
    assert.match(String(r.error), /^skill-restore-failed:temp-exists:skills\/qor-audit\/SKILL\.md/, kind);
    assert.equal(fs.readFileSync(outside, 'utf8'), 'outside target', `${kind}: outside target unchanged`);
    assert.equal(skillOf(hb), '# reinstalled', `${kind}: destination untouched`);
    assert.ok(fs.lstatSync(plant)[kind === 'file' ? 'isFile' : 'isSymbolicLink'](), `${kind}: the plant is left as found`);
  }
});

test('T2.8 a linked destination is refused before any write; the outside target is unchanged', () => {
  const outsideDir = fresh('outside-dir');
  write(path.join(outsideDir, 'SKILL.md'), 'outside');
  const ws = fresh('dst'); const hb = install(ws, '# original'); const b = backupReceiptFiles(ws, 'claude');
  const dest = path.join(hb, ...SKILL.split('/'));
  fs.rmSync(dest);
  fs.symlinkSync(outsideDir, dest, WIN ? 'junction' : 'dir');
  const r = restoreAll(ws, 'claude', b.dir);
  assert.match(String(r.error), /^skill-restore-refused:/);
  assert.equal(fs.readFileSync(path.join(outsideDir, 'SKILL.md'), 'utf8'), 'outside');
});

test('T2.8 temp names are unpredictable and leave nothing behind after a successful restore', () => {
  const ws = fresh('ok'); const hb = install(ws, '# original'); const b = backupReceiptFiles(ws, 'claude');
  fs.writeFileSync(path.join(hb, ...SKILL.split('/')), '# reinstalled');
  assert.equal(restoreAll(ws, 'claude', b.dir).ok, true);
  assert.equal(skillOf(hb), '# original');
  assert.deepEqual(fs.readdirSync(path.join(hb, 'skills', 'qor-audit')).filter((f) => f.includes('.failsafe-restore-')), []);
});

test('T2.8 round trip: the receipt is backed up and restored last, so the previous install verifies and classifies', () => {
  const ws = fresh('rt');
  const hb = install(ws, '# v0.169.0 audit');
  const b = backupReceiptFiles(ws, 'claude');
  const m = JSON.parse(fs.readFileSync(path.join(b.dir, 'backup.json'), 'utf8'));
  assert.equal(m.files[m.files.length - 1].rel, RECEIPT, 'the receipt is the last entry');
  install(ws, '# v0.176.1 audit');
  const pkg = fresh('pkg');
  write(path.join(pkg, 'bin', 'qor-logic'), 'launcher');
  const sp = path.join(pkg, 'lib', 'python3.11', 'site-packages');
  write(path.join(sp, 'qor_logic-0.169.0.dist-info', 'METADATA'), 'Version: 0.169.0\n');
  write(path.join(sp, 'qor', 'dist', 'variants', 'claude', ...SKILL.split('/')), '# v0.169.0 audit');
  const classify = (key) => classifyLegacyInstalls(ws, undefined, { pathEnv: path.join(pkg, 'bin'), pythonPathHint: key, platform: process.platform }).hosts.claude;
  assert.equal(classify('before').state, 'unknown');
  assert.equal(restoreAll(ws, 'claude', b.dir).ok, true);
  assert.equal(verifyHostInstallReceipt(ws, 'claude').ok, true, 'the restored receipt matches the restored files');
  assert.deepEqual(classify('after'), { state: 'equal', version: '0.169.0' });
  assert.equal(skillOf(hb), '# v0.169.0 audit');
});

test('T2.8 a pre-existing backup directory with a planted link or file is refused; nothing is written outside', () => {
  const now = new Date('2026-12-02T10:00:00.000Z');
  const outside = fresh('bk-outside');
  for (const kind of ['link', 'file']) {
    const ws = fresh(`bk-${kind}`); install(ws, '# original');
    const ts = path.join(ws, '.failsafe', 'backups', 'qor-skills', 'claude', '2026-12-02T10-00-00-000Z');
    fs.mkdirSync(path.join(ts, 'skills'), { recursive: true });
    if (kind === 'link') fs.symlinkSync(outside, path.join(ts, 'skills', 'qor-audit'), WIN ? 'junction' : 'dir');
    else write(path.join(ts, 'skills', 'qor-audit', 'SKILL.md'), 'planted');
    const r = backupReceiptFiles(ws, 'claude', now);
    assert.equal(r.ok, false, kind);
    assert.match(String(r.error), /^skill-backup-refused:/, kind);
    assert.deepEqual(fs.readdirSync(outside), [], `${kind}: nothing written through the link`);
    if (kind === 'file') assert.equal(fs.readFileSync(path.join(ts, 'skills', 'qor-audit', 'SKILL.md'), 'utf8'), 'planted');
  }
});

const NOW = () => '2026-12-02T12:00:00.000Z';
const ALLOW = async () => ({ status: 'ALLOW', reason: 'in scope', intentId: 'i' });
/** A recording fake RestoreGate; `verdictFor(i)` answers the i-th evaluation, and the intent id changes per read. */
function fakeGate(verdictFor, readIntent = async (i) => `intent-${i}`) {
  const gate = { reads: 0, actions: [] };
  gate.getActiveIntentId = () => readIntent(gate.reads++);
  gate.evaluateAction = (a) => { gate.actions.push(a); return verdictFor(gate.actions.length - 1); };
  return gate;
}
const hostState = (hb) => `${skillOf(hb)}
${fs.readFileSync(path.join(hb, RECEIPT), 'utf8')}`;
/** A verified backup whose host files were reinstalled afterwards, so any restore write shows. */
function changedBackup(tag) {
  const ws = fresh(tag); const hb = install(ws, '# original'); const { dir } = backupReceiptFiles(ws, 'claude');
  install(ws, '# reinstalled');
  return { ws, hb, dir, before: hostState(hb) };
}
/** The restore command's sequence after its confirmation: plan, authorize, restore the authorized set. */
async function gatedRestore(gate, ws, dir, timeoutMs) {
  const plan = planRestore(ws, 'claude', dir);
  if (!plan.ok) return plan;
  const auth = await authorizeWrites(gate, 'skill-restore', plan.destinations, NOW, timeoutMs);
  return auth.ok ? restoreBackup(ws, 'claude', dir, { authorized: auth.authorized }) : auth;
}
const refused = (rel, why) => `skill-restore-refused:enforcement:${rel}:${why}`;

test('T2.15 (a) no restore gate refuses with enforcement-unavailable and writes nothing', async () => {
  const { ws, hb, dir, before } = changedBackup('ga');
  assert.equal((await gatedRestore(undefined, ws, dir)).error, 'skill-restore-refused:enforcement-unavailable');
  assert.equal(hostState(hb), before);
});

test('T2.15 (b) a BLOCK on the second destination refuses naming it and the violation; nothing is written', async () => {
  const { ws, hb, dir, before } = changedBackup('gb');
  const gate = fakeGate((i) => (i === 1 ? Promise.resolve({ status: 'BLOCK', violation: 'Axiom 2: out of scope', axiomViolated: 2, remediation: 'r' }) : ALLOW()));
  assert.equal((await gatedRestore(gate, ws, dir)).error, refused(RECEIPT, 'Axiom 2: out of scope'));
  assert.equal(gate.actions.length, 2);
  assert.equal(hostState(hb), before, 'the first destination is not written either');
});

test('T2.15 (c) an ESCALATE refuses with its reason; nothing is written', async () => {
  const { ws, hb, dir, before } = changedBackup('gc');
  const gate = fakeGate(async () => ({ status: 'ESCALATE', escalationTo: 'HUMAN_REVIEW', reason: 'needs review' }));
  assert.equal((await gatedRestore(gate, ws, dir)).error, refused(SKILL, 'needs review'));
  assert.equal(gate.actions.length, 1, 'stops at the first non-ALLOW');
  assert.equal(hostState(hb), before);
});

test('T2.15 (d) a rejecting or throwing evaluation, or intent read, refuses with evaluation-failed; nothing is written', async () => {
  const { ws, hb, dir, before } = changedBackup('gd');
  const gates = [
    fakeGate(async () => { throw new Error('engine down'); }),
    fakeGate(() => { throw new Error('sync throw'); }),
    fakeGate(ALLOW, async () => { throw new Error('intent store unreadable'); }), // N47
  ];
  for (const gate of gates) assert.equal((await gatedRestore(gate, ws, dir)).error, refused(SKILL, 'evaluation-failed'));
  assert.equal(hostState(hb), before);
});

test('T2.15 (e) all ALLOW: each destination evaluated once in order, with a fresh intent read, then restored', async () => {
  const { ws, hb, dir } = changedBackup('ge');
  fs.rmSync(path.join(hb, ...SKILL.split('/'))); // missing destination -> file_create
  const gate = fakeGate(ALLOW);
  assert.equal((await gatedRestore(gate, ws, dir)).ok, true);
  const action = (rel, type, i) => ({ type, targetPath: path.join(hb, ...rel.split('/')), intentId: `intent-${i}`, proposedAt: NOW(), proposedBy: 'vscode-user' });
  assert.deepEqual(gate.actions, [action(SKILL, 'file_create', 0), action(RECEIPT, 'file_write', 1)]);
  assert.equal(gate.reads, 2, 'one intent read per evaluation (V22)');
  assert.equal(skillOf(hb), '# original');
});

test('T2.15 (f) restoreBackup refuses an authorized set missing a destination; nothing is written', () => {
  const { ws, hb, dir, before } = changedBackup('gf');
  const plan = planRestore(ws, 'claude', dir);
  assert.equal(plan.destinations.length, 2);
  const authorized = new Set(plan.destinations.slice(1).map((d) => d.path));
  assert.equal(restoreBackup(ws, 'claude', dir, { authorized }).error, 'skill-restore-refused:unauthorized-destination');
  assert.equal(hostState(hb), before);
});

test('T2.15 (g) an evaluation or intent read that never settles refuses with evaluation-timeout; nothing is written', { timeout: 5000 }, async () => {
  const { ws, hb, dir, before } = changedBackup('gg');
  const hang = () => new Promise(() => {});
  for (const gate of [fakeGate(hang), fakeGate(ALLOW, hang)]) {
    assert.equal((await gatedRestore(gate, ws, dir, 20)).error, refused(SKILL, 'evaluation-timeout'));
  }
  assert.equal(hostState(hb), before);
});

/** (h)-(j): each verdict, on a fresh backup and a fresh gate (N55), stops at the first destination with `why`; nothing is written. */
async function refusesEach(t, tag, verdicts, why) {
  for (const [label, verdict] of verdicts) {
    await t.test(label, async () => {
      const { ws, hb, dir, before } = changedBackup(tag);
      const gate = fakeGate(async () => verdict);
      assert.equal((await gatedRestore(gate, ws, dir)).error, refused(SKILL, why));
      assert.equal(gate.actions.length, 1, 'the first destination stops the restore');
      assert.equal(hostState(hb), before, 'nothing is written');
    });
  }
}

test('T2.15 (h) a BLOCK without a usable violation refuses with verdict-malformed; nothing is written', (t) => refusesEach(t, 'gh', [
  ['missing', { status: 'BLOCK' }], ['empty', { status: 'BLOCK', violation: '' }],
  ['whitespace', { status: 'BLOCK', violation: '   ' }], ['non-string (N56)', { status: 'BLOCK', violation: 42 }],
], 'verdict-malformed'));

test('T2.15 (i) an ESCALATE without a usable reason refuses with verdict-malformed; nothing is written', (t) => refusesEach(t, 'gi', [
  ['missing', { status: 'ESCALATE', escalationTo: 'HUMAN_REVIEW' }], ['empty', { status: 'ESCALATE', escalationTo: 'HUMAN_REVIEW', reason: '' }],
  ['whitespace', { status: 'ESCALATE', escalationTo: 'HUMAN_REVIEW', reason: '   ' }], ['non-string (N56)', { status: 'ESCALATE', escalationTo: 'HUMAN_REVIEW', reason: 42 }],
], 'verdict-malformed'));

test('T2.15 (j) a verdict that is not an explicit ALLOW refuses with evaluation-failed; nothing is written', (t) => refusesEach(t, 'gj', [
  ['unknown status', { status: 'DENY', reason: 'x' }], ['wrong case', { status: 'allow', reason: 'x' }],
  ['no status', { reason: 'x' }], ['null', null],
], 'evaluation-failed'));
