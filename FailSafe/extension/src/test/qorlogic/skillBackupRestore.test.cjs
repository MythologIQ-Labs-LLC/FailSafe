/**
 * #463 PR-2 (LD5) T2.8 restore hardening: written-file re-hash, exclusive
 * unpredictable temp files (no planted path is followed), and the host
 * receipt restored with the skills so the previous install verifies again.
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
const { backupReceiptFiles, restoreBackup } = require(path.join(OUT, 'skillBackups.js'));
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
const skillOf = (hb) => fs.readFileSync(path.join(hb, ...SKILL.split('/')), 'utf8');

test('T2.8 a restored file whose written bytes differ from the manifest digest fails the restore', () => {
  const ws = fresh('rw'); install(ws, '# original'); const b = backupReceiptFiles(ws, 'claude');
  const real = fs.writeSync;
  fs.writeSync = (fd) => real(fd, Buffer.from('changed in flight'));
  try { assert.match(restoreBackup(ws, 'claude', b.dir).error, /^skill-restore-failed:written-digest-mismatch:skills\/qor-audit\/SKILL\.md/); } finally { fs.writeSync = real; }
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
    const r = restoreBackup(ws, 'claude', b.dir, { tempSuffix: () => 'fixed' });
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
  const r = restoreBackup(ws, 'claude', b.dir);
  assert.match(String(r.error), /^skill-restore-refused:/);
  assert.equal(fs.readFileSync(path.join(outsideDir, 'SKILL.md'), 'utf8'), 'outside');
});

test('T2.8 temp names are unpredictable and leave nothing behind after a successful restore', () => {
  const ws = fresh('ok'); const hb = install(ws, '# original'); const b = backupReceiptFiles(ws, 'claude');
  fs.writeFileSync(path.join(hb, ...SKILL.split('/')), '# reinstalled');
  assert.equal(restoreBackup(ws, 'claude', b.dir).ok, true);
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
  assert.equal(restoreBackup(ws, 'claude', b.dir).ok, true);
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
