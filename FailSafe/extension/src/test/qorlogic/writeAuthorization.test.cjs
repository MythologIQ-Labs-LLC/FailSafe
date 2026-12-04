/**
 * #463 PR-2 T2.19 (LD17): the Console CLI runner starts only the read-only
 * `list` and `info` subcommands (RC99). T2.20 (LD14): the generalized write
 * gate prefixes refusals with its operation, refuses no gate, an empty set and
 * a relative or duplicate destination before any evaluation (RC94-RC96), and
 * `restoreBackup` without an authorized set refuses with nothing written (RC61).
 * Runs after `npm run compile`: node --test src/test/qorlogic/writeAuthorization.test.cjs
 */
'use strict';

const { test, after } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const F = require('./containmentFixtures.cjs');

after(F.cleanup);
const NOW = () => '2026-12-03T12:00:00.000Z';
const OPS = ['skill-restore', 'skill-backup', 'skill-install'];
const dest = (p, rel = path.basename(p)) => ({ path: p, exists: false, rel });

/** A fake spawner whose `run` records calls; `available` false gives an unresolved runtime. */
function spawner(available) {
  const { createRuntimeReadiness } = F.req('qorlogic', 'embeddedReadiness.js');
  const readiness = createRuntimeReadiness();
  const rt = F.mkRuntime();
  readiness.fromResolution(available ? { ok: true, version: '0.176.1' } : { ok: false, reason: 'embedded-runtime-missing' });
  const calls = [];
  return { calls, runtime: available ? rt : undefined, readiness, run: async (cmd, args) => { calls.push([cmd, ...args]); return { stdout: '', stderr: '', code: 0, timedOut: false }; } };
}

test('T2.19 runQorlogicCli refuses every writing or missing subcommand without spawning (RC99)', async () => {
  const { runQorlogicCli } = F.req('qorlogic', 'qorCliRun.js');
  for (const available of [true, false]) {
    for (const extra of [['install', '--host', 'claude'], ['uninstall'], ['compile'], ['seed'], ['init'], []]) {
      const sp = spawner(available);
      const r = await runQorlogicCli(sp, F.fresh('cli'), extra);
      assert.deepEqual(r, { stdout: '', stderr: `qor-cli-refused:not-read-only:${extra[0] ?? 'none'}`, code: -1 });
      assert.equal(sp.calls.length, 0, `${extra[0]}: no spawn`);
    }
  }
});

test('T2.19 list and info spawn once with the embedded isolated argv', async () => {
  const { runQorlogicCli } = F.req('qorlogic', 'qorCliRun.js');
  for (const sub of ['list', 'info']) {
    const sp = spawner(true);
    await runQorlogicCli(sp, F.fresh('cli'), [sub]);
    assert.deepEqual(sp.calls, [[sp.runtime.command, '-I', '-B', '-X', 'utf8', '-m', 'qor.cli', sub]]);
  }
});

test('T2.20 authorizeWrites prefixes each refusal with its operation; no gate refuses with zero evaluations (RC94)', async () => {
  const { authorizeWrites } = F.req('qorlogic', 'writeAuthorization.js');
  const p = path.join(F.fresh('aw'), 'a.md');
  for (const op of OPS) {
    assert.equal((await authorizeWrites(undefined, op, [dest(p)], NOW)).error, `${op}-refused:enforcement-unavailable`);
    const gate = F.fakeGate(() => ({ status: 'BLOCK', violation: 'v' }));
    assert.equal((await authorizeWrites(gate, op, [dest(p, 'a.md')], NOW)).error, `${op}-refused:enforcement:a.md:v`);
  }
});

test('T2.20 an empty list refuses empty-destination-set (RC95)', async () => {
  const { authorizeWrites } = F.req('qorlogic', 'writeAuthorization.js');
  const gate = F.fakeGate();
  assert.equal((await authorizeWrites(gate, 'skill-backup', [], NOW)).error, 'skill-backup-refused:empty-destination-set');
  assert.equal(gate.actions.length, 0);
});

test('T2.20 a relative or duplicate destination refuses destination-set-invalid before any evaluation (RC96)', async () => {
  const { authorizeWrites } = F.req('qorlogic', 'writeAuthorization.js');
  const d = F.fresh('aw');
  const sets = [
    [[dest('relative/a.md', 'relative/a.md')], 'relative/a.md'],
    [[dest(path.join(d, 'a.md'), 'a1'), dest(path.join(d, 'a.md'), 'a2')], 'a2'],
  ];
  if (F.WIN) sets.push([[dest(path.join(d, 'a.md'), 'lower'), dest(path.join(d, 'A.MD'), 'upper')], 'upper']);
  for (const [list, rel] of sets) {
    const gate = F.fakeGate();
    assert.equal((await authorizeWrites(gate, 'skill-install', list, NOW)).error, `skill-install-refused:destination-set-invalid:${rel}`);
    assert.equal(gate.actions.length, 0, 'zero evaluations');
  }
});

test('T2.20 all ALLOW returns the destinationKey set; sameDestinationSet rejects missing, extra and duplicated paths', async () => {
  const { authorizeWrites, destinationKey, sameDestinationSet } = F.req('qorlogic', 'writeAuthorization.js');
  const d = F.fresh('aw'); const a = path.join(d, 'a.md'); const b = path.join(d, 'b.md');
  const r = await authorizeWrites(F.fakeGate(), 'skill-restore', [dest(a), dest(b)], NOW);
  assert.deepEqual([...r.authorized], [destinationKey(a), destinationKey(b)]);
  assert.equal(sameDestinationSet(r.authorized, [a, b]), true);
  for (const paths of [[a], [a, b, path.join(d, 'c.md')], [a, a, b]]) assert.equal(sameDestinationSet(r.authorized, paths), false);
});

/** A verified FX-B backup written by hand (no backup API), with the host files changed afterwards. */
function handBackup() {
  const ws = F.fresh('rb'); const hb = path.join(ws, '.claude'); const skill = 'skills/qor-audit/SKILL.md';
  F.write(F.join(hb, skill), '# reinstalled');
  const dir = path.join(ws, '.failsafe', 'backups', 'qor-skills', 'claude', '2026-12-03T12-00-00-000Z');
  const data = Buffer.from('# original');
  F.write(F.join(dir, skill), data);
  const files = [{ rel: skill, size: data.length, sha256: F.sha(data) }];
  const manifestSha256 = F.sha(Buffer.from(JSON.stringify(files)));
  F.write(path.join(dir, 'backup.json'), JSON.stringify({ host: 'claude', base: '.claude', files, manifestSha256 }));
  return { ws, hb, dir };
}

test('T2.20 restoreBackup without an authorized set refuses unauthorized-destination; the host is unchanged (RC61)', () => {
  const { restoreBackup } = F.req('qorlogic', 'skillBackups.js');
  for (const call of [(b) => restoreBackup(b.ws, 'claude', b.dir), (b) => restoreBackup(b.ws, 'claude', b.dir, {})]) {
    const b = handBackup(); const before = F.tree(b.hb);
    assert.equal(call(b).error, 'skill-restore-refused:unauthorized-destination');
    assert.equal(F.tree(b.hb), before);
  }
});
