// Real-Git #715 exact-selection scans: manifest changes, refusals and pre-consent Git hardening.
// (#723: moved unchanged from governedCommitSelection.test.ts.) Disposable repositories, no remote.
import { strict as assert } from 'assert';
import * as fs from 'fs';
import * as os from 'os';
import * as path from 'path';
import { defaultGitRunner, type GitRunner } from '../../extension/governedCommit';
import { snapshotExactSelection, sameExactSelection } from '../../extension/governedCommitSelection';
import { git, initExactSelectionRepo } from '../shared/exactSelectionRepo';

suite('#715 exact-directory manifest, real Git', () => {
  let root = '';
  setup(() => {
    root = initExactSelectionRepo();
  });
  teardown(() => fs.rmSync(root, { recursive: true, force: true }));

  test('new descendant after checkpoint changes the manifest; content change also changes it', async () => {
    fs.writeFileSync(path.join(root, 'docs', 'approved.md'), '# reviewed\n');
    const first = await snapshotExactSelection(defaultGitRunner, root, ['docs/']);
    assert.equal(first.ok, true);
    if (!first.ok) return;
    fs.writeFileSync(path.join(root, 'docs', 'unreviewed.md'), 'not consented\n');
    const second = await snapshotExactSelection(defaultGitRunner, root, ['docs/']);
    assert.equal(second.ok, true);
    if (!second.ok) return;
    assert.equal(sameExactSelection(first.selection, second.selection), false);
    assert.deepEqual(second.selection.files.map(f => f.path), ['docs/approved.md', 'docs/unreviewed.md']);
    fs.writeFileSync(path.join(root, 'docs', 'approved.md'), '# changed after review\n');
    const third = await snapshotExactSelection(defaultGitRunner, root, ['docs/']);
    assert.equal(third.ok, true);
    if (third.ok) assert.equal(sameExactSelection(second.selection, third.selection), false);
  });

  test('nested workspace returns workspace-relative exact filenames', async () => {
    const nested = path.join(root, 'docs');
    fs.mkdirSync(path.join(nested, 'sub'));
    fs.writeFileSync(path.join(nested, 'sub', 'file.md'), 'nested\n');
    const result = await snapshotExactSelection(defaultGitRunner, nested, ['sub/']);
    assert.equal(result.ok, true, JSON.stringify(result));
    if (result.ok) assert.deepEqual(result.selection.files.map(f => f.path), ['sub/file.md']);
  });

  test('tracked deletion in selected directory has an explicit null blob', async () => {
    fs.writeFileSync(path.join(root, 'docs', 'deleted.md'), 'old\n');
    git(root, 'add', '--', 'docs/deleted.md');
    git(root, 'commit', '-qm', 'baseline');
    fs.rmSync(path.join(root, 'docs', 'deleted.md'));
    const result = await snapshotExactSelection(defaultGitRunner, root, ['docs/']);
    assert.equal(result.ok, true, JSON.stringify(result));
    if (result.ok) {
      assert.deepEqual(result.selection.files.map(f => f.path), ['docs/deleted.md']);
      assert.equal(result.selection.files[0].blob, null);
      assert.match(result.selection.files[0].state, /D/);
    }
  });

  test('more than 64 untracked files refuse rather than silently truncate approval', async () => {
    for (let i = 0; i < 65; i++) fs.writeFileSync(path.join(root, 'docs', 'a' + i + '.md'), 'x\n');
    const result = await snapshotExactSelection(defaultGitRunner, root, ['docs/']);
    assert.equal(result.ok, false);
    if (!result.ok) assert.match(result.warning, /64 changed files/i);
  });

  test('Unicode bidi controls cannot visually spoof approved filenames', async () => {
    if (process.platform === 'win32') return; // Windows names can be restricted by platform policy.
    const spoof = 'visible' + '\u202e' + 'txt.dm';
    fs.writeFileSync(path.join(root, 'docs', spoof), 'spoofed\n');
    const result = await snapshotExactSelection(defaultGitRunner, root, ['docs/']);
    assert.equal(result.ok, false, JSON.stringify(result));
    if (!result.ok) assert.match(result.warning, /invalid|outside|unsafe|status/i);
  });

  test('unmerged and conflicted Git porcelain states cannot be approved', async () => {
    for (const state of ['UU', 'AA', 'DD', 'AU', 'UA', 'DU', 'UD']) {
      const spoofed: GitRunner = async (args, cwd) => {
        if (args.includes('status')) return {
          code: 0, stdout: state + ' docs/conflicted.md\0', stderr: '',
        };
        return defaultGitRunner(args, cwd);
      };
      const result = await snapshotExactSelection(spoofed, root, ['docs/']);
      assert.equal(result.ok, false, state + ': ' + JSON.stringify(result));
      if (!result.ok) assert.match(result.warning, /conflict|unmerged/i);
    }
  });

  test('unreadable, misleading or truncated porcelain cannot authorize any filenames', async () => {
    const cases = [
      { code: 1, stdout: '', stderr: 'refused' },
      { code: 0, stdout: '?? docs/approved.md', stderr: '' },
      { code: 0, stdout: '?? docs/../private.md\0', stderr: '' },
      { code: 0, stdout: '?? docs/evil\nname.md\0', stderr: '' },
    ];
    for (const injected of cases) {
      const guard: GitRunner = async (args, cwd) => args.includes('status')
        ? injected : defaultGitRunner(args, cwd);
      const result = await snapshotExactSelection(guard, root, ['docs/']);
      assert.equal(result.ok, false, JSON.stringify(result));
    }
  });

  test('a symlinked selected file is refused before any content hashing', async () => {
    if (process.platform === 'win32') return; // Symlink creation is privileged on some Windows hosts.
    const outside = fs.mkdtempSync(path.join(os.tmpdir(), 'failsafe-symlink-target-'));
    try {
      fs.writeFileSync(path.join(outside, 'secret.md'), 'not workspace content\n');
      fs.symlinkSync(path.join(outside, 'secret.md'), path.join(root, 'docs', 'link.md'));
      const calls: string[][] = [];
      const guarded: GitRunner = async (args, cwd) => {
        calls.push(args);
        if (args[0] === 'hash-object') throw new Error('hashing a symlink target is forbidden');
        return defaultGitRunner(args, cwd);
      };
      const result = await snapshotExactSelection(guarded, root, ['docs/']);
      assert.equal(result.ok, false, JSON.stringify(result));
      if (!result.ok) assert.match(result.warning, /symlink|regular file|outside workspace/i);
      assert.equal(calls.some(args => args[0] === 'hash-object'), false);
    } finally {
      fs.rmSync(outside, { recursive: true, force: true });
    }
  });

  test('preconsent status and tracked-file lookup do not invoke core.fsmonitor commands', async () => {
    if (process.platform === 'win32') return; // Host-specific executable proof requires installed Windows acceptance.
    const hook = path.join(root, 'fsmonitor.sh');
    const marker = path.join(root, 'fsmonitor-executed.log');
    fs.writeFileSync(hook, '#!/bin/sh\nprintf "hook ran\\n" >> "' + marker + '"\nprintf "\\0"\n');
    fs.chmodSync(hook, 0o755);
    git(root, 'config', 'core.fsmonitor', hook);
    fs.writeFileSync(path.join(root, 'docs', 'approved.md'), 'raw content\n');
    const current = await snapshotExactSelection(defaultGitRunner, root, ['docs/']);
    assert.equal(current.ok, true, JSON.stringify(current));
    assert.equal(fs.existsSync(marker), false, 'status must not run configured fsmonitor');
    const missing = await snapshotExactSelection(defaultGitRunner, root, ['docs/missing.md']);
    assert.equal(missing.ok, true, JSON.stringify(missing));
    assert.equal(fs.existsSync(marker), false, 'ls-files must not run configured fsmonitor');
  });

  test('pre-approval file hashes never invoke configured Git clean filters', async () => {
    fs.writeFileSync(path.join(root, 'docs', 'approved.md'), 'original\n');
    const calls: string[][] = [];
    const captureOnly: GitRunner = async (args, cwd) => {
      calls.push(args);
      if (args[0] === 'hash-object' && !args.includes('--no-filters')) {
        throw new Error('Git filter capable hashing occurred before consent');
      }
      return defaultGitRunner(args, cwd);
    };
    const manifest = await snapshotExactSelection(captureOnly, root, ['docs/']);
    assert.equal(manifest.ok, true, JSON.stringify(manifest));
    assert.ok(calls.some(x => x[0] === 'hash-object' && x.includes('--no-filters')));
    assert.equal(calls.some(x => x[0] === 'hash-object' && x.some(v => v.startsWith('--path='))), false);
  });
});
