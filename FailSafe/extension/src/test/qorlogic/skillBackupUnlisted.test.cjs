/**
 * B417: a skill install backs up every existing skill file it replaces, not only the files an install receipt lists,
 * and a copy that is not complete never counts as a backup.
 * Runs after `npm run compile`: node --test src/test/qorlogic/skillBackupUnlisted.test.cjs
 */
'use strict';

const { test, after } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const F = require('./containmentFixtures.cjs');

after(F.cleanup);
const { newestBackup, planRestore, restoreBackup } = F.req('qorlogic', 'skillBackups.js');
const { planBackup } = F.req('qorlogic', 'skillBackupPlan.js');
const { MAX_FILES } = F.req('qorlogic', 'qorHostReceiptVerify.js');
const { authorizeWrites, destinationKey } = F.req('qorlogic', 'writeAuthorization.js');
const [D1, D2] = F.DEST;
const [M1, M2] = F.MAN;
const RECEIPT = '.qorlogic-installed.json';
const OWN = 'my own edits, in no receipt\n';
const VIA = [['installHost', (ing) => ing.installHost('claude', 'repo')], ['ingest', (ing) => ing.ingest({ hosts: ['claude'], scope: 'repo' })]];
const errorOf = (r) => r.error ?? r.failures?.[0]?.error;
const read = (ws, rel) => fs.readFileSync(F.join(ws, rel), 'utf8');
const OLD = `old ${D1}`;
/** Both skills with a receipt that lists them, so only the incomplete copy is under test. */
const listedSkills = (ws) => F.writeReceipt(ws, F.DEST.map((d) => ({ rel: d, data: `old ${d}` })));
const enospc = () => { throw Object.assign(new Error('injected'), { code: 'ENOSPC' }); };

/** Restore the whole backup `dir`, every destination authorized. */
function restoreAll(ws, dir) {
  const plan = planRestore(ws, 'claude', dir);
  return restoreBackup(ws, 'claude', dir, { authorized: new Set(plan.destinations.map((d) => destinationKey(d.path))) });
}

/** Run `work` with `fs[name]` replaced by `make(real)`. */
async function withFs(name, make, work) {
  const real = fs[name];
  fs[name] = make(real);
  try { return await work(); } finally { fs[name] = real; }
}

/** A disk that takes `first` bytes of the OLD skill in one call, reports that, and answers its next call with `then`. */
const nearlyFull = (first, then) => (real) => {
  let cut;
  return (fd, data, off = 0, len = data.length - off, ...rest) => {
    if (cut && data === cut) return then(real, fd, data, off, len);
    if (cut || !Buffer.isBuffer(data) || data.toString() !== OLD) return real(fd, data, off, len, ...rest);
    cut = data;
    return first === 0 ? 0 : real(fd, data, off, first);
  };
};
const HALF = Math.floor(OLD.length / 2);
const thenRest = (real, fd, data, off, len) => real(fd, data, off, len);

/** Install over `prepare`d files; the backed-up names in order and a reader for one stored file. */
async function installOver(prepare, call = VIA[0][1], opts = {}) {
  const f = F.mkWs();
  prepare(f.ws);
  const { ing, run, gate } = F.ingestor(f.ws, opts);
  const r = await call(ing);
  const b = newestBackup(f.ws, 'claude');
  const names = b ? JSON.parse(fs.readFileSync(path.join(b.dir, 'backup.json'), 'utf8')).files.map((x) => x.rel) : [];
  return { ws: f.ws, error: errorOf(r), run, gate, names, dir: b?.dir, stored: (rel) => fs.readFileSync(F.join(b.dir, rel), 'utf8') };
}

test('U1 an own file without a receipt is backed up, and Restore brings its bytes back', async (t) => {
  for (const [via, call] of VIA) {
    await t.test(via, async () => {
      const o = await installOver((ws) => F.write(F.join(ws, D1), OWN), call);
      assert.equal(o.error, undefined);
      assert.equal(read(o.ws, D1), `new ${D1}`, 'the install replaced the file');
      assert.deepEqual(o.names, [M1]);
      assert.deepEqual(restoreAll(o.ws, o.dir), { ok: true, restored: 1 });
      assert.equal(read(o.ws, D1), OWN);
    });
  }
});

test('U2 a file missing from the receipt is backed up after the listed ones; the receipt stays last', async () => {
  const o = await installOver((ws) => { F.writeReceipt(ws, [{ rel: D2, data: 'old' }]); F.write(F.join(ws, D1), OWN); });
  assert.equal(o.error, undefined);
  assert.deepEqual(o.names, [M2, M1, RECEIPT]);
  assert.equal(o.stored(M1), OWN);
});

test('U3 a receipt without a files array does not hide the files', async () => {
  const o = await installOver((ws) => { F.write(F.join(ws, F.RECEIPT), '{}'); F.write(F.join(ws, D1), OWN); });
  assert.equal(o.error, undefined);
  assert.deepEqual(o.names, [M1, RECEIPT]);
  assert.equal(o.stored(M1), OWN);
});

test('U4 a file the install does not write is neither changed nor backed up, and nothing to replace makes no backup', async () => {
  const other = '.claude/skills/my-own-skill/SKILL.md';
  const o = await installOver((ws) => F.write(F.join(ws, other), OWN));
  assert.equal(o.error, undefined);
  assert.equal(read(o.ws, other), OWN);
  assert.deepEqual(o.names, []);
  assert.equal(fs.existsSync(path.join(o.ws, '.failsafe', 'backups')), false);
});

test('U5 when the backup of an unlisted file is refused, nothing is installed and the file is unchanged', async (t) => {
  const block = { status: 'BLOCK', violation: 'Axiom 2: out of scope', axiomViolated: 2, remediation: 'r' };
  const cases = [
    ['the backup folder is out of scope', OWN, () => F.fakeGate((i, a) => (a.targetPath.includes('backups') ? block : { status: 'ALLOW', reason: 'ok', intentId: 'i' })), `skill-backup-refused:enforcement:${M1}:Axiom 2: out of scope`],
    ['the file is over the size limit', 'x'.repeat(8 * 1024 * 1024 + 1), () => F.fakeGate(), `skill-backup-refused:too-large:${D1}`],
  ];
  for (const [label, data, gate, expected] of cases) {
    await t.test(label, async () => {
      const o = await installOver((ws) => F.write(F.join(ws, D1), data), undefined, { gate: gate() });
      assert.equal(o.error, expected);
      assert.equal(o.run.calls.length, 0, 'zero spawns');
      assert.equal(read(o.ws, D1), data);
    });
  }
});

test('U6 when one write stores only a part of the copy, the rest is written or nothing is installed', async (t) => {
  await t.test('the rest fits: the whole file is in the backup', async () => {
    const o = await installOver(listedSkills, (ing) => withFs('writeSync', nearlyFull(HALF, thenRest), () => ing.installHost('claude', 'repo')));
    assert.equal(o.error, undefined);
    assert.equal(o.stored(M1), OLD);
    assert.equal(restoreAll(o.ws, o.dir).ok, true);
    assert.equal(read(o.ws, D1), OLD);
  });
  for (const [label, first, then] of [['the disk is full after the first half', HALF, enospc], ['the disk takes nothing and reports no error', 0, () => 0]]) {
    await t.test(label, async () => {
      const o = await installOver(listedSkills, (ing) => withFs('writeSync', nearlyFull(first, then), () => ing.installHost('claude', 'repo')));
      assert.equal(o.error, 'skill-backup-failed');
      assert.equal(o.run.calls.length, 0, 'zero spawns');
      assert.equal(read(o.ws, D1), OLD, 'the file is unchanged');
      assert.deepEqual(o.names, [], 'Restore does not offer the incomplete backup');
    });
  }
});

test('U7 a file that gets shorter while it is read refuses the backup, and nothing is installed', async () => {
  let cut;
  const shorter = (real) => (fd, buf, off, len, pos) => {
    if (cut && buf === cut) return 0;
    const n = real(fd, buf, off, len, pos);
    if (cut || buf.subarray(off, off + n).toString() !== OLD) return n;
    cut = buf;
    return HALF;
  };
  const o = await installOver(listedSkills, (ing) => withFs('readSync', shorter, () => ing.installHost('claude', 'repo')));
  assert.equal(o.error, `skill-backup-refused:source-changed:${D1}`);
  assert.equal(o.run.calls.length, 0, 'zero spawns');
  assert.equal(read(o.ws, D1), OLD);
});

test('U8 Restore on a nearly full disk writes the whole file or leaves the current one alone', async (t) => {
  for (const [label, then, expected, content] of [
    ['the rest fits', thenRest, undefined, OLD],
    ['the disk is full after the first half', enospc, `skill-restore-failed:write-failed:${M1} (0 of 3 restored)`, `new ${D1}`],
  ]) {
    await t.test(label, async () => {
      const o = await installOver(listedSkills);
      const r = await withFs('writeSync', nearlyFull(HALF, then), () => restoreAll(o.ws, o.dir));
      assert.equal(r.error, expected);
      assert.equal(read(o.ws, D1), content);
      assert.deepEqual(fs.readdirSync(path.dirname(F.join(o.ws, D1))), ['SKILL.md'], 'no temporary file is left');
    });
  }
});

test('U9 a backup never holds more files than Restore accepts', () => {
  const { ws } = F.mkWs();
  F.write(F.join(ws, D1), OWN);
  F.writeReceipt(ws, Array.from({ length: MAX_FILES - 1 }, (_, i) => ({ rel: `.claude/skills/s/${i}.md`, data: 'x' })));
  assert.equal(planBackup(ws, 'claude').plan.files.length, MAX_FILES, 'the listed files and the receipt just fit');
  assert.deepEqual(planBackup(ws, 'claude', new Date(), [F.join(ws, D1)]), { ok: false, error: 'skill-backup-refused:too-many-files' });
});

test('U10 on Windows a listed file with a look-alike name does not hide the file the install replaces', async (t) => {
  const { ws } = F.mkWs();
  const alike = D1.replace('SKILL.md', `S${F.K}ILL.md`); // KELVIN SIGN: toLowerCase() gives a plain k
  F.write(F.join(ws, D1), OWN);
  F.writeReceipt(ws, [{ rel: alike, data: 'other' }]);
  if (fs.readdirSync(path.dirname(F.join(ws, D1))).length < 2) return t.skip('this file system takes both names for one file');
  const platform = Object.getOwnPropertyDescriptor(process, 'platform');
  Object.defineProperty(process, 'platform', { ...platform, value: 'win32' });
  try {
    const { plan } = planBackup(ws, 'claude', new Date(), [F.join(ws, D1)]);
    assert.deepEqual(plan.files.map((f) => f.rel), [M1.replace('SKILL.md', `S${F.K}ILL.md`), M1, RECEIPT]);
    const auth = await authorizeWrites(F.fakeGate(), 'skill-backup', plan.destinations, () => 'now');
    assert.equal(auth.error, `skill-backup-refused:destination-set-invalid:${M1}`, 'two names Windows code cannot tell apart refuse the install');
  } finally { Object.defineProperty(process, 'platform', platform); }
});
