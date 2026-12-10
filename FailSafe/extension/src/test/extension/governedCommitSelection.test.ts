// Real-Git admission tests for #715 directory selection manifests.
// Deliberately use disposable repositories, no GitHub remote or authenticated PR.
import { strict as assert } from 'assert';
import * as fs from 'fs';
import * as path from 'path';
import { commitPushOpenPr, defaultGitRunner } from '../../extension/governedCommit';
import { snapshotExactSelection, sameExactSelection } from '../../extension/governedCommitSelection';
import { runGovernedCommitFlow } from '../../extension/governedCommitFlow';
import { git, initExactSelectionRepo } from '../shared/exactSelectionRepo';

suite('#715 exact-directory manifest, real Git', () => {
  let root = '';
  setup(() => {
    root = initExactSelectionRepo();
  });
  teardown(() => fs.rmSync(root, { recursive: true, force: true }));

  test('directory without trailing slash is expanded and shown as exact files before approval', async () => {
    fs.writeFileSync(path.join(root, 'docs', 'approved.md'), '# reviewed\n');
    let prompt = '';
    const result = await runGovernedCommitFlow('organize', ['docs'], ['Organize docs'], {
      workspaceRoot: root, git: defaultGitRunner,
      confirm: async text => { prompt = text; return true; },
      recordDeclined: async () => {}, now: () => '2026-11-18T12:00:00.000Z',
    });
    assert.match(prompt, /Exact changed files to commit \(1\):/);
    assert.match(prompt, /docs\/approved\.md/);
    assert.equal(result.step, 'committed', JSON.stringify(result));
    assert.equal(git(root, 'show', '--format=', '--name-only', 'HEAD'), 'docs/approved.md');
  });

  test('deleted last tracked child still makes a missing bare directory selector unsafe', async () => {
    fs.writeFileSync(path.join(root, 'docs', 'gone.md'), 'before\n');
    git(root, 'add', '--', 'docs/gone.md');
    git(root, 'commit', '-qm', 'baseline');
    fs.rmSync(path.join(root, 'docs', 'gone.md'));
    fs.rmdirSync(path.join(root, 'docs'));

    const original = git(root, 'rev-parse', 'HEAD');
    const direct = await commitPushOpenPr({
      workspaceRoot: root, paths: ['docs'], branch: 'fix/missing-dir',
      message: 'unsafe directory selector', base: 'main', prTitle: 'test', prBody: '',
    }, { git: defaultGitRunner });
    assert.equal(direct.step, 'noop');
    assert.match(direct.warning ?? '', /directory selection.*exact/i);
    assert.equal(git(root, 'rev-parse', 'HEAD'), original);
    assert.equal(git(root, 'diff', '--cached', '--name-only'), '');

    let prompt = '';
    const flow = await runGovernedCommitFlow('organize', ['docs'], ['Delete docs/gone.md'], {
      workspaceRoot: root, git: defaultGitRunner,
      confirm: async text => { prompt = text; return true; },
      recordDeclined: async () => {}, now: () => '2026-11-18T12:00:00.000Z',
    });
    assert.match(prompt, /Exact changed files to commit \(1\):/);
    assert.match(prompt, /docs\/gone\.md/);
    assert.equal(flow.step, 'committed', JSON.stringify(flow));
    assert.equal(git(root, 'show', '--format=', '--name-status', 'HEAD'), 'D\tdocs/gone.md');
  });

  test('direct bare directory cannot stage more than the authorized file manifest', async () => {
    fs.writeFileSync(path.join(root, 'docs', 'approved.md'), '# approved\n');
    fs.writeFileSync(path.join(root, 'docs', 'unreviewed.md'), '# unreviewed\n');
    for (const approvedFiles of [undefined, [
      { path: 'docs/approved.md', state: '??', blob: git(root, 'hash-object', '--no-filters', '--', 'docs/approved.md'), mode: '100644' as const },
    ]]) {
      const before = git(root, 'symbolic-ref', '--short', 'HEAD');
      const result = await commitPushOpenPr({
        workspaceRoot: root, paths: ['docs'], approvedFiles,
        branch: 'fix/unsafe-dir', message: 'test', base: 'main', prTitle: 'test', prBody: '',
      }, { git: defaultGitRunner });
      assert.equal(result.step, 'noop', JSON.stringify(result));
      assert.match(result.warning ?? '', /directory selection.*exact.*files/i);
      assert.equal(git(root, 'diff', '--cached', '--name-only'), '');
      assert.equal(git(root, 'symbolic-ref', '--short', 'HEAD'), before);
      assert.equal(git(root, 'branch', '--list', 'fix/unsafe-dir'), '');
    }
  });


  test('approved regular-file mode must also bind the executable bit in the staged Git index', async () => {
    if (process.platform === 'win32') return; // Native Windows stat permissions do not represent Git executable mode.
    const file = path.join(root, 'docs', 'reviewed.sh');
    fs.writeFileSync(file, 'echo baseline\\n');
    fs.chmodSync(file, 0o644);
    git(root, 'config', 'core.filemode', 'true');
    git(root, 'add', '--', 'docs/reviewed.sh');
    git(root, 'commit', '-qm', 'baseline');
    fs.writeFileSync(file, 'echo modified\\n');
    const approved = await snapshotExactSelection(defaultGitRunner, root, ['docs/reviewed.sh']);
    assert.equal(approved.ok, true, JSON.stringify(approved));
    if (!approved.ok) return;
    assert.equal(approved.selection.files[0].mode, '100644');
    const approvedBlob = approved.selection.files[0].blob;
    const baselineHead = git(root, 'rev-parse', 'HEAD');

    // A post-approval chmod changes executable authority but not the content SHA.
    fs.chmodSync(file, 0o755);
    assert.equal(git(root, 'hash-object', '--no-filters', '--', 'docs/reviewed.sh'), approvedBlob);
    const rescanned = await snapshotExactSelection(defaultGitRunner, root, ['docs/reviewed.sh']);
    assert.equal(rescanned.ok, true, JSON.stringify(rescanned));
    if (!rescanned.ok) return;
    assert.equal(rescanned.selection.files[0].mode, '100755');
    assert.equal(sameExactSelection(approved.selection, rescanned.selection), false);

    // Exercise the lower-level call directly to prove staged-index verification
    // still rejects the mode change if a caller fails to resnapshot.
    const result = await commitPushOpenPr({
      workspaceRoot: root, paths: ['docs/reviewed.sh'], approvedFiles: approved.selection.files,
      branch: 'fix/mode-approval', message: 'must-not-commit', base: 'main', prTitle: 'test', prBody: '',
    }, { git: defaultGitRunner });
    assert.equal(result.step, 'noop', JSON.stringify(result));
    assert.match(result.warning ?? '', /staged executable mode differs from approved file/);
    assert.equal(git(root, 'rev-parse', 'HEAD'), baselineHead, 'unapproved executable mode must never commit');
    assert.equal(git(root, 'ls-files', '--stage', '--', 'docs/reviewed.sh').split(' ')[0], '100755',
      'the negative test must prove Git actually staged the changed executable mode');
  });

  test('untracked directory is expanded to reviewed individual filenames, not "docs/"', async () => {
    fs.writeFileSync(path.join(root, 'docs', 'approved.md'), '# approved\n');
    const first = await snapshotExactSelection(defaultGitRunner, root, ['docs/']);
    assert.equal(first.ok, true, JSON.stringify(first));
    if (!first.ok) return;
    assert.deepEqual(first.selection.files.map(f => f.path), ['docs/approved.md']);
    assert.equal(first.selection.files[0].state, '??');
    assert.match(first.selection.files[0].blob ?? '', /^[a-f0-9]{40,64}$/);
    const again = await snapshotExactSelection(defaultGitRunner, root, ['docs/']);
    assert.equal(again.ok, true);
    if (again.ok) assert.equal(sameExactSelection(first.selection, again.selection), true);
  });
});
