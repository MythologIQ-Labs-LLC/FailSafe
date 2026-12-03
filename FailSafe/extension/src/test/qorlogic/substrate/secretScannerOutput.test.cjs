/**
 * #463 PR-2 T2.18 (LD17, LD18 S7): the secret scanner writes its findings to
 * a private temporary directory outside the workspace, removed after each run;
 * a temporary folder inside the workspace (any spelling: case variant, 8.3
 * alias, subst letter) refuses before anything is created; a planted
 * `dist/secrets.findings.json` is never read. Fixtures carry no
 * credential-shaped string (FX942). RC citations: inside RC97; missing TEMP RC98.
 * These are also T2.21's S7 rows (g), (h), (i) and the missing-TEMP row.
 * Runs after `npm run compile`: node --test src/test/qorlogic/substrate/secretScannerOutput.test.cjs
 */
'use strict';

const { test, after } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const os = require('os');
const path = require('path');
const F = require('../containmentFixtures.cjs');

after(F.cleanup);
const { SecretScannerModule } = F.req('qorlogic', 'substrate', 'SecretScannerModule.js');
const FINDING = [{ RuleID: 'demo-rule', Description: 'demo finding', File: 'a.txt', StartLine: 3 }];

/** A fake invoker that records its args and writes `payload` to the `--out` path it receives (`null`: writes nothing). */
function fakeInvoker(payload = JSON.stringify(FINDING)) {
  const inv = { calls: [] };
  inv.invoke = async (opts) => {
    inv.calls.push(opts);
    const out = opts.args[opts.args.indexOf('--out') + 1];
    if (payload === null) return { ok: true, code: 0, stdout: '', stderr: '', durationMs: 1 }; // exit 0, no findings, no file
    fs.mkdirSync(path.dirname(out), { recursive: true });
    fs.writeFileSync(out, payload);
    return { ok: false, code: 1, stdout: '', stderr: '', durationMs: 1, error: { kind: 'other', message: 'exit 1' } };
  };
  return inv;
}

/** Runs the scanner with TEMP/TMP/TMPDIR set to `temp`, counting fs.mkdtempSync calls; restores everything. */
async function scanWithTemp(ws, temp, inv) {
  const saved = { TEMP: process.env.TEMP, TMP: process.env.TMP, TMPDIR: process.env.TMPDIR };
  const realMkdtemp = fs.mkdtempSync;
  let mkdtemps = 0;
  fs.mkdtempSync = (...a) => { mkdtemps++; return realMkdtemp(...a); };
  if (temp !== undefined) { process.env.TEMP = temp; process.env.TMP = temp; process.env.TMPDIR = temp; }
  try {
    return { r: await new SecretScannerModule(inv, ws).run(), mkdtemps };
  } finally {
    fs.mkdtempSync = realMkdtemp;
    for (const [k, v] of Object.entries(saved)) { if (v === undefined) delete process.env[k]; else process.env[k] = v; }
  }
}

test('T2.18 findings go to a private temp dir outside the workspace, removed after the run; no dist/ is created', async () => {
  const ws = F.fresh('scan'); const inv = fakeInvoker();
  const { r } = await scanWithTemp(ws, undefined, inv);
  const out = inv.calls[0].args[inv.calls[0].args.indexOf('--out') + 1];
  const tmpRoot = fs.realpathSync.native(os.tmpdir());
  assert.ok(out.startsWith(tmpRoot + path.sep) && !out.startsWith(ws + path.sep), out);
  assert.equal(r.findings.length, 1);
  assert.equal(fs.existsSync(path.join(ws, 'dist')), false, 'no dist/ in the workspace');
  assert.equal(fs.existsSync(path.dirname(out)), false, 'the temp dir is removed');
});

test('T2.18 the temp dir is removed after a parse error too', async () => {
  const ws = F.fresh('scan'); const inv = fakeInvoker('{ not json');
  const { r } = await scanWithTemp(ws, undefined, inv);
  assert.equal(r.error.kind, 'parse-error');
  const out = inv.calls[0].args[inv.calls[0].args.indexOf('--out') + 1];
  assert.equal(fs.existsSync(path.dirname(out)), false);
});

test('T2.18 a planted dist/secrets.findings.json is never read', async () => {
  const ws = F.fresh('scan');
  F.write(path.join(ws, 'dist', 'secrets.findings.json'), JSON.stringify([{ RuleID: 'planted-rule' }]));
  const { r } = await scanWithTemp(ws, undefined, fakeInvoker(null));
  assert.deepEqual(r.findings.map((x) => x.rule), [], 'the planted findings do not appear');
});

/** Asserts a refusal with zero invoker calls, zero mkdtemp calls and the workspace unchanged. */
async function refuses(ws, temp, code) {
  const before = F.tree(ws); const inv = fakeInvoker();
  const { r, mkdtemps } = await scanWithTemp(ws, temp, inv);
  assert.equal(r.ok, false);
  assert.equal(r.error && r.error.message, code);
  assert.equal(inv.calls.length, 0, 'the invoker records no call');
  assert.equal(mkdtemps, 0, 'fs.mkdtempSync records no call');
  assert.equal(F.tree(ws), before, 'the workspace tree is unchanged');
}

test('T2.18 N60: a temp folder inside the workspace refuses before anything is created (RC97; S7 (i) case variant on win32)', async (t) => {
  await t.test('inside', async () => { const ws = F.fresh('scan'); fs.mkdirSync(path.join(ws, 'inner')); await refuses(ws, path.join(ws, 'inner'), 'secret-scan-refused:temp-inside-workspace'); });
  await t.test('workspace is an ancestor', async () => { const ws = F.fresh('scan'); await refuses(ws, ws, 'secret-scan-refused:temp-inside-workspace'); });
  await t.test('case variant (win32)', { skip: !F.WIN && 'win32 only' }, async () => {
    const ws = F.fresh('scanvariant'); fs.mkdirSync(path.join(ws, 'inner'));
    await refuses(ws, path.join(F.caseVariant(ws), 'INNER'), 'secret-scan-refused:temp-inside-workspace');
  });
});

test('T2.18 (a) S7 (g): TEMP spelled through the 8.3 alias of a folder inside the workspace refuses (RC97)', { skip: !F.WIN && 'win32 only' }, async (t) => {
  const ws = F.fresh('scan'); const inner = path.join(ws, 'innerlongfoldername'); fs.mkdirSync(inner);
  const alias = F.shortName(inner);
  if (!alias) return t.skip('no 8.3 short name on this volume');
  await refuses(ws, alias, 'secret-scan-refused:temp-inside-workspace');
});

test('T2.18 (b) S7 (h): TEMP on a subst letter mapped to the workspace refuses (RC97)', { skip: !F.WIN && 'win32 only' }, async (t) => {
  const ws = F.fresh('scan'); fs.mkdirSync(path.join(ws, 'inner'));
  const L = F.substOn(ws);
  if (!L) return t.skip('no verified-free drive letter, or subst refused');
  try { await refuses(ws, `${L}:\\inner`, 'secret-scan-refused:temp-inside-workspace'); } finally { F.substOff(L); }
});

test('T2.18 (c) S7 missing TEMP: a temp folder that cannot be canonicalized refuses (RC98)', async () => {
  const ws = F.fresh('scan');
  await refuses(ws, path.join(F.fresh('gone'), 'missing-dir'), 'secret-scan-refused:temp-canonicalization-failed');
});
