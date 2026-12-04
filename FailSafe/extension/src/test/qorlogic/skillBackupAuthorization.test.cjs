/**
 * #463 PR-2 T2.16 (LD16): a consented reinstall plans its backup, evaluates
 * every backup destination through the write gate before the first mkdir, and
 * writes no backup (and spawns nothing) unless every verdict is exactly ALLOW.
 * RC citations: (a), (b) RC24; (c) RC1; (d) success; (e) RC25 (module-only);
 * (f) RC26 (seam runs and the I4-timed run), its planning run RC13.
 * Runs after `npm run compile`: node --test src/test/qorlogic/skillBackupAuthorization.test.cjs
 */
'use strict';

const { test, after } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const F = require('./containmentFixtures.cjs');

after(F.cleanup);
const NOW = () => '2026-12-03T12:00:00.000Z';
const backups = (ws) => path.join(ws, '.failsafe', 'backups');
const VIA = [['installHost', (ing) => ing.installHost('claude', 'repo')], ['ingest', (ing) => ing.ingest({ hosts: ['claude'], scope: 'repo' })]];
const errorOf = (r) => r.error ?? r.failures?.[0]?.error;
const BLOCK = { status: 'BLOCK', violation: 'Axiom 2: out of scope', axiomViolated: 2, remediation: 'r' };
const FIRST = 'skills/qor-plan/SKILL.md';

/** Runs one install on FX-R and asserts the refusal, no backup tree, no spawn and an unchanged host. */
async function refusedOnFxR(t, label, gate, expected, seams) {
  for (const [via, call] of VIA) {
    await t.test(`${label} via ${via}`, async () => {
      const f = F.mkWs({ receipt: true });
      const before = F.tree(path.join(f.ws, '.claude'));
      const { ing, run } = F.ingestor(f.ws, { gate: gate(), seams });
      assert.equal(errorOf(await call(ing)), expected);
      assert.equal(fs.existsSync(backups(f.ws)), false, '.failsafe/backups is not created');
      assert.equal(run.calls.length, 0, 'zero spawns');
      assert.equal(F.tree(path.join(f.ws, '.claude')), before, 'host files unchanged');
    });
  }
}

test('T2.16 (a) the first backup destination BLOCKed refuses before any mkdir, write or spawn (RC24)', (t) =>
  refusedOnFxR(t, 'BLOCK', () => F.fakeGate(() => BLOCK), `skill-backup-refused:enforcement:${FIRST}:Axiom 2: out of scope`));

test('T2.16 (b) ESCALATE, malformed, rejecting and never-settling backup verdicts refuse with the matching reason (RC24)', async (t) => {
  const cases = [
    ['ESCALATE', () => ({ status: 'ESCALATE', escalationTo: 'HUMAN_REVIEW', reason: 'needs review' }), 'needs review'],
    ['malformed', () => ({ status: 'BLOCK' }), 'verdict-malformed'],
    ['rejecting', () => Promise.reject(new Error('engine down')), 'evaluation-failed'],
    ['never settles', () => new Promise(() => {}), 'evaluation-timeout'],
  ];
  for (const [label, verdict, why] of cases) {
    await refusedOnFxR(t, label, () => F.fakeGate(verdict), `skill-backup-refused:enforcement:${FIRST}:${why}`, { timeoutMs: 30 });
  }
});

test('T2.16 (c) no gate refuses enforcement-unavailable with nothing evaluated, created or spawned (RC1)', (t) =>
  refusedOnFxR(t, 'no gate', () => undefined, 'skill-install-refused:enforcement-unavailable'));

test('T2.16 (d) all ALLOW: the evaluated backup paths, all file_create and evaluated before the first mkdir, are exactly the files written', async (t) => {
  for (const [via, call] of VIA) {
    await t.test(via, async () => {
      const f = F.mkWs({ receipt: true });
      const seenRoot = [];
      const gate = F.fakeGate(undefined, () => seenRoot.push(fs.existsSync(backups(f.ws))));
      const { ing, run } = F.ingestor(f.ws, { gate });
      const r = await call(ing);
      assert.equal(errorOf(r), undefined, JSON.stringify(r));
      assert.equal(run.calls.length, 1);
      assert.ok(seenRoot.length > 0 && seenRoot.every((x) => x === false), 'every evaluation precedes the first mkdir');
      const root = path.join(backups(f.ws), 'qor-skills', 'claude');
      const [ts] = fs.readdirSync(root);
      const dir = path.join(root, ts);
      const evaluated = gate.actions.filter((a) => a.targetPath.startsWith(dir + path.sep));
      assert.ok(evaluated.every((a) => a.type === 'file_create'));
      const files = F.tree(dir).split('\n').filter((l) => !l.endsWith('/')).map((l) => path.join(dir, l.split(' ')[0]));
      assert.deepEqual(evaluated.map((a) => a.targetPath).sort(), files.sort(), 'exactly the evaluated files exist');
      const dirs = F.tree(dir).split('\n').filter((l) => l.endsWith('/')).map((l) => path.join(dir, l.slice(0, -1)));
      for (const d of dirs) assert.ok(files.some((p) => p.startsWith(d + path.sep)), `${d} is an ancestor of an authorized file`);
    });
  }
});

test('T2.16 (e) writePlannedBackup refuses a set missing or adding one destination; nothing is created (RC25)', () => {
  const { planBackup, writePlannedBackup } = F.req('qorlogic', 'skillBackupPlan.js');
  const { destinationKey } = F.req('qorlogic', 'writeAuthorization.js');
  const f = F.mkWs({ receipt: true });
  const planned = planBackup(f.ws, 'claude', new Date(NOW()));
  assert.equal(planned.ok, true);
  const keys = planned.plan.destinations.map((d) => destinationKey(d.path));
  for (const set of [new Set(keys.slice(1)), new Set([...keys, destinationKey(path.join(f.ws, 'extra'))])]) {
    assert.equal(writePlannedBackup(planned.plan, set).error, 'skill-backup-refused:unauthorized-destination');
    assert.equal(fs.existsSync(backups(f.ws)), false);
  }
});

/** The (f) swap vectors, applied to the second receipt-listed source. */
const SECOND = F.DEST[1];
const SWAPS = [
  ['hard link to an outside file', (f, p) => { const o = path.join(f.out, 'secret.md'); fs.writeFileSync(o, 'outside bytes'); fs.rmSync(p); fs.linkSync(o, p); }],
  ['junction-swapped parent', (f, p) => { const d = path.dirname(p); const o = F.outsideCopy(f, d); fs.writeFileSync(path.join(o, 'SKILL.md'), 'outside bytes'); F.swap(d, (x) => F.junction(o, x)); }],
  ['different size', (f, p) => fs.writeFileSync(p, 'a longer replacement than the planned size')],
];

test('T2.16 (f) a source changed at the write-loop seam refuses source-changed naming it; zero spawns, no backup.json (RC26)', async (t) => {
  for (const [label, swapIt] of SWAPS) {
    await t.test(label, async () => {
      const f = F.mkWs({ receipt: true });
      const onBeforeSourceRead = (rel, index) => { if (index === 1) swapIt(f, F.join(f.ws, SECOND)); };
      const { ing, run } = F.ingestor(f.ws, { seams: { onBeforeSourceRead } });
      assert.equal((await ing.installHost('claude', 'repo')).error, `skill-backup-refused:source-changed:${SECOND}`);
      assert.equal(run.calls.length, 0, 'zero spawns');
      const root = path.join(backups(f.ws), 'qor-skills', 'claude');
      const dir = path.join(root, fs.readdirSync(root)[0]);
      assert.equal(fs.existsSync(path.join(dir, 'backup.json')), false, 'no backup.json');
      assert.deepEqual(F.tree(dir).split('\n').filter((l) => !l.endsWith('/')).map((l) => l.split(' ')[0].split(path.sep).join('/')), [F.MAN[0]], 'only the first source');
      assert.ok(!F.tree(dir).includes(F.sha(Buffer.from('outside bytes'))), 'no outside byte');
    });
  }
  await t.test('I4-timed: a source hard-linked during a backup evaluation is caught by the pre-pass', async () => {
    const f = F.mkWs({ receipt: true });
    const o = path.join(f.out, 'secret.md'); fs.writeFileSync(o, 'outside bytes');
    const gate = F.fakeGate(undefined, (i) => { if (i === 0) { const p = F.join(f.ws, SECOND); fs.rmSync(p); fs.linkSync(o, p); } });
    const { ing, run } = F.ingestor(f.ws, { gate });
    assert.equal((await ing.installHost('claude', 'repo')).error, `skill-backup-refused:source-changed:${SECOND}`);
    assert.equal(run.calls.length, 0);
    assert.equal(fs.existsSync(backups(f.ws)), false, 'the pre-pass creates nothing');
  });
  await t.test('planning: a source that is a hard link refuses source-hardlinked with nothing created (RC13)', async () => {
    const f = F.mkWs({ receipt: true });
    const o = path.join(f.out, 'secret.md'); fs.writeFileSync(o, 'outside bytes');
    const p = F.join(f.ws, SECOND); fs.rmSync(p); fs.linkSync(o, p);
    const { ing, run, gate } = F.ingestor(f.ws);
    assert.equal((await ing.installHost('claude', 'repo')).error, 'skill-backup-refused:source-hardlinked');
    assert.equal(gate.actions.length + run.calls.length, 0);
    assert.equal(fs.existsSync(backups(f.ws)), false);
  });
});
