/**
 * #463 PR-2 T2.17 (LD15): the installer's predicted destination set (the
 * variant manifest through the host install map, the receipt last) is
 * contained and evaluated before the spawn, re-planned at (6a), and the
 * receipt's files are contained and compared after it (I8b-I8c).
 * RC citations: (a) RC37; (b) success; (c) RC57; (d) RC29, RC30; (e) RC28;
 * (f) success (ordering); (g) RC30, RC29; (h) RC38; (i1) RC31; (i2) RC3, RC4;
 * (i3) RC41; (j-A), (j-B) RC49; (u) RC2, RC45; (v) RC57; S3/S4-post (c) RC48; N86 RC43.
 * Runs after `npm run compile`: node --test src/test/qorlogic/skillInstallAuthorization.test.cjs
 */
'use strict';

const { test, after } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const F = require('./containmentFixtures.cjs');

after(F.cleanup);
const [D1, D2] = F.DEST;
const VIA = [['installHost', (ing) => ing.installHost('claude', 'repo')], ['ingest', (ing) => ing.ingest({ hosts: ['claude'], scope: 'repo' })]];
const errorOf = (r) => r.error ?? r.failures?.[0]?.error;
const BLOCK = { status: 'BLOCK', violation: 'Axiom 2: out of scope', axiomViolated: 2, remediation: 'r' };
const outsideFile = (f, data = 'outside bytes') => { const o = path.join(f.out, `o${Math.random().toString(36).slice(2)}.md`); fs.writeFileSync(o, data); return o; };
const hardlink = (o, p) => { if (fs.existsSync(p)) fs.rmSync(p); fs.mkdirSync(path.dirname(p), { recursive: true }); fs.linkSync(o, p); };

/** One install; asserts the code, and with `none`, zero evaluations and zero spawns. */
async function expectInstall(f, expected, o = {}) {
  const { ing, run, gate } = F.ingestor(f.ws, o);
  const r = await (o.via || VIA[0][1])(ing);
  assert.equal(errorOf(r), expected, JSON.stringify(r));
  if (o.none) assert.equal(gate.actions.length + run.calls.length, 0, 'zero evaluations and zero spawns');
  if (o.noSpawn) assert.equal(run.calls.length, 0, 'zero spawns');
  return { r, run, gate };
}

test('T2.17 (a) an install destination BLOCKed refuses with zero spawns and no backup directory (RC37)', async () => {
  const f = F.mkWs({ receipt: true });
  const gate = F.fakeGate((i, a) => (a.targetPath === F.join(f.ws, D1) ? BLOCK : { status: 'ALLOW', reason: 'ok', intentId: 'i' }));
  await expectInstall(f, `skill-install-refused:enforcement:${D1}:Axiom 2: out of scope`, { gate, noSpawn: true });
  assert.equal(fs.existsSync(path.join(f.ws, '.failsafe', 'backups')), false);
});

test('T2.17 (b) all ALLOW evaluates the backup of the file it replaces (B417), then exactly the prediction plus the receipt, in manifest order, then spawns once', async () => {
  const f = F.mkWs();
  F.write(F.join(f.ws, D1), 'pre-existing');
  const rt = F.mkRuntime(F.MAN, { entries: [{ install_rel_path: 'skills/ghost/SKILL.md', sha256: '0'.repeat(64) }] });
  F.write(path.join(rt.vdir, 'other', 'x.md'), 'no route');
  const man = JSON.parse(fs.readFileSync(path.join(rt.vdir, 'manifest.json'), 'utf8'));
  man.files.push({ install_rel_path: 'other/x.md', sha256: '0'.repeat(64) });
  fs.writeFileSync(path.join(rt.vdir, 'manifest.json'), JSON.stringify(man));
  const { gate, run } = await expectInstall(f, undefined, { rt });
  const seen = gate.actions.map((a) => [path.relative(f.ws, a.targetPath).split(path.sep).join('/'), a.type]);
  assert.deepEqual(seen.slice(0, 2).map(([rel, type]) => [rel.replace(/^\.failsafe\/backups\/qor-skills\/claude\/[^/]+\//, 'backup:'), type]),
    [[`backup:${F.MAN[0]}`, 'file_create'], ['backup:backup.json', 'file_create']]);
  assert.deepEqual(seen.slice(2), [[D1, 'file_write'], [D2, 'file_create'], [F.RECEIPT, 'file_create']]);
  assert.equal(run.calls.length, 1);
});

test('T2.17 (c) a receipt listing a path outside the authorized set fails the host (RC57)', async (t) => {
  for (const [via, call] of VIA) {
    await t.test(via, () => expectInstall(F.mkWs(), 'skill-install-unauthorized-write:.claude/skills/extra/SKILL.md',
      { via: call, run: F.fakeRun({ extra: [{ rel: '.claude/skills/extra/SKILL.md', data: 'x' }] }) }));
  }
});

test('T2.17 (d) a linked .claude/skills or a directory at a destination refuses before any evaluation (RC29, RC30)', async () => {
  const f = F.mkWs(); const o = F.outsideCopy(f, path.join(f.ws, '.claude', 'skills'));
  F.swap(path.join(f.ws, '.claude', 'skills'), (p) => F.junction(o, p));
  await expectInstall(f, `skill-install-refused:destination-parent-linked:${D1}`, { none: true });
  assert.deepEqual(fs.readdirSync(o), [], 'the outside directory is unchanged');
  const g = F.mkWs(); fs.mkdirSync(F.join(g.ws, D1), { recursive: true });
  await expectInstall(g, `skill-install-refused:destination-not-a-file:${D1}`, { none: true });
});

test('T2.17 (e) a missing, oversized, non-JSON or unsafe variant manifest refuses variant-manifest-invalid (RC28)', async (t) => {
  const variants = [
    ['missing', (rt) => fs.rmSync(path.join(rt.vdir, 'manifest.json'))],
    ['over 1 MiB', (rt) => fs.writeFileSync(path.join(rt.vdir, 'manifest.json'), JSON.stringify({ files: [], pad: 'x'.repeat(1024 * 1024) }))],
    ['not JSON', (rt) => fs.writeFileSync(path.join(rt.vdir, 'manifest.json'), '{ not json')],
    ['.. segment', (rt) => fs.writeFileSync(path.join(rt.vdir, 'manifest.json'), JSON.stringify({ files: [{ install_rel_path: 'skills/../../x', sha256: 'a' }] }))],
    ['absolute', (rt) => fs.writeFileSync(path.join(rt.vdir, 'manifest.json'), JSON.stringify({ files: [{ install_rel_path: path.join(rt.root, 'x'), sha256: 'a' }] }))],
  ];
  for (const [label, spoil] of variants) {
    await t.test(label, async () => { const rt = F.mkRuntime(); spoil(rt); await expectInstall(F.mkWs(), 'skill-install-refused:variant-manifest-invalid', { rt, none: true }); });
  }
});

test('T2.17 (f) every evaluation happens before any write, backup evaluations first', async () => {
  const f = F.mkWs({ receipt: true });
  const before = F.tree(f.ws); const trees = [];
  const gate = F.fakeGate(undefined, () => trees.push(F.tree(f.ws)));
  await expectInstall(f, undefined, { gate });
  assert.ok(trees.length > 0 && trees.every((x) => x === before), 'the workspace is unchanged at every evaluation');
  const isBackup = gate.actions.map((a) => a.targetPath.includes(`${path.sep}.failsafe${path.sep}`));
  assert.deepEqual(isBackup, [...isBackup].sort((a, b) => Number(b) - Number(a)), 'backup evaluations come first');
});

test('T2.17 (g) a dangling symlink at a destination, or a dangling junction parent, refuses before evaluation (RC30, RC29)', async (t) => {
  await t.test('dangling symlink (priv)', async (tt) => {
    const f = F.mkWs(); fs.mkdirSync(path.dirname(F.join(f.ws, D1)), { recursive: true });
    try { fs.symlinkSync(path.join(f.out, 'missing.md'), F.join(f.ws, D1), 'file'); } catch (e) { if (F.WIN && e.code === 'EPERM') return tt.skip('EPERM: no symlink privilege'); throw e; }
    await expectInstall(f, `skill-install-refused:destination-not-a-file:${D1}`, { none: true });
  });
  await t.test('dangling junction parent', async () => {
    const f = F.mkWs(); const gone = path.join(f.out, 'gone'); fs.mkdirSync(gone);
    F.swap(path.join(f.ws, '.claude', 'skills'), (p) => F.junction(gone, p)); fs.rmSync(gone, { recursive: true });
    await expectInstall(f, `skill-install-refused:destination-parent-linked:${D1}`, { none: true });
  });
});

/** A gate that runs `plant` once, during the first install evaluation, then answers ALLOW. */
const plantingGate = (f, plant) => { let done = false; return F.fakeGate(undefined, (i, a) => { if (!done && a.targetPath.includes(`${path.sep}.claude${path.sep}`)) { done = true; plant(f); } }); };

test('T2.17 (h) .claude/skills swapped for a junction during an install evaluation refuses at (6a), zero spawns (RC38)', async () => {
  const f = F.mkWs(); const o = path.join(f.out, 'target'); fs.mkdirSync(o);
  await expectInstall(f, `skill-install-refused:destination-parent-linked:${D1}`, { gate: plantingGate(f, () => F.swap(path.join(f.ws, '.claude', 'skills'), (p) => F.junction(o, p))), noSpawn: true });
  assert.deepEqual(fs.readdirSync(o), [], 'the outside directory is unchanged');
});

test('T2.17 (i) hard links: a destination at planning (RC31), the receipt at planning (RC3, RC4), and both at (6a) (RC41)', async (t) => {
  await t.test('(i1) destination at planning', async () => {
    const f = F.mkWs(); const o = outsideFile(f); hardlink(o, F.join(f.ws, D1));
    await expectInstall(f, `skill-install-refused:destination-hardlinked:${D1}`, { none: true });
    assert.equal(fs.readFileSync(o, 'utf8'), 'outside bytes');
  });
  await t.test('(i2) receipt at planning', async () => {
    const f = F.mkWs({ receipt: true }); hardlink(outsideFile(f, 'not json'), F.join(f.ws, F.RECEIPT));
    await expectInstall(f, `skill-backup-refused:receipt-hardlinked:${F.RECEIPT}`, { none: true });
    const g = F.mkWs({ receipt: true }); fs.rmSync(F.join(g.ws, F.RECEIPT)); fs.mkdirSync(F.join(g.ws, F.RECEIPT));
    await expectInstall(g, `skill-backup-refused:receipt-not-a-file:${F.RECEIPT}`, { none: true });
  });
  for (const rel of [D1, F.RECEIPT]) {
    await t.test(`(i3) planted at (6a): ${rel}`, async () => {
      const f = F.mkWs(); const o = outsideFile(f);
      await expectInstall(f, `skill-install-refused:destination-hardlinked:${rel}`, { gate: plantingGate(f, () => hardlink(o, F.join(f.ws, rel))), noSpawn: true });
      assert.equal(fs.readFileSync(o, 'utf8'), 'outside bytes');
    });
  }
});

test('T2.17 (j) a written destination hard-linked after the write fails the host (RC49)', async (t) => {
  const dirs = [['j-A', (f) => (ws) => fs.linkSync(F.join(ws, D1), path.join(f.out, 'alias.md'))],
    ['j-B', (f) => (ws) => hardlink(outsideFile(f), F.join(ws, D1))]];
  for (const [label, afterOf] of dirs) {
    for (const [via, call] of VIA) {
      await t.test(`${label} via ${via}`, () => { const f = F.mkWs(); return expectInstall(f, `skill-install-hardlinked-write:${D1}`, { via: call, run: F.fakeRun({ after: afterOf(f) }) }); });
    }
  }
});

test('T2.17 (u) a non-JSON receipt refuses at planning (RC2) and after the install (RC45)', async () => {
  const f = F.mkWs({ receipt: true }); fs.writeFileSync(F.join(f.ws, F.RECEIPT), 'not json');
  await expectInstall(f, 'skill-backup-refused:receipt-unreadable', { none: true });
  await expectInstall(F.mkWs(), 'install-receipt-integrity-failed', { run: F.fakeRun({ receiptBytes: 'not json', count: 2 }) });
});

test('T2.17 (v) every unauthorized entry is named in receipt order (RC57)', async () => {
  const extra = [{ rel: '.claude/skills/first/SKILL.md', data: 'x', first: true }, { rel: '.claude/skills/last/SKILL.md', data: 'y' }];
  const list = (ws, files) => [files[2], files[0], files[1], files[3]];
  await expectInstall(F.mkWs(), 'skill-install-unauthorized-write:.claude/skills/first/SKILL.md,.claude/skills/last/SKILL.md', { run: F.fakeRun({ extra, list }) });
});

test('T2.21 (c) at S3/S4-post: a junction planted at a written file\'s parent fails the host (RC48)', async () => {
  const f = F.mkWs();
  const after = (ws) => { const d = path.dirname(F.join(ws, D2)); const o = F.outsideCopy(f, d); F.swap(d, (p) => F.junction(o, p)); };
  await expectInstall(f, `skill-install-linked-write:${D2}`, { run: F.fakeRun({ after }) });
});

test('T2.21 N86 at S3: a destination absent at planning made a regular file before (6a) refuses destination-set-changed (RC43)', async () => {
  const f = F.mkWs();
  await expectInstall(f, 'skill-install-refused:destination-set-changed', { gate: plantingGate(f, () => F.write(F.join(f.ws, D2), 'planted')), noSpawn: true });
});
