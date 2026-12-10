// Real-Git #715 exact-selection commits: consent counts, the reviewed set, and changes after approval.
// (#723: moved unchanged from governedCommitSelection.test.ts.) Disposable repositories, no remote.
import { strict as assert } from 'assert';
import * as fs from 'fs';
import * as path from 'path';
import { defaultGitRunner } from '../../extension/governedCommit';
import { runGovernedCommitFlow } from '../../extension/governedCommitFlow';
import { git, initExactSelectionRepo } from '../shared/exactSelectionRepo';

suite('#715 exact-directory manifest, real Git', () => {
  let root = '';
  setup(() => {
    root = initExactSelectionRepo();
  });
  teardown(() => fs.rmSync(root, { recursive: true, force: true }));

  test('approved CRLF content can be staged with Git text normalization', async () => {
    fs.writeFileSync(path.join(root, '.gitattributes'), '*.md text\n');
    fs.writeFileSync(path.join(root, 'docs', 'approved.md'), '# win\r\nline\r\n');
    const result = await runGovernedCommitFlow('organize', ['docs/'], ['Normalize approved markdown'], {
      workspaceRoot: root, git: defaultGitRunner,
      confirm: async text => { assert.match(text, /docs\/approved\.md/); return true; },
      recordDeclined: async () => {}, now: () => '2026-11-18T12:00:00.000Z',
    });
    assert.equal(result.step, 'committed', JSON.stringify(result));
    assert.equal(git(root, 'show', '--format=', '--name-only', 'HEAD'), 'docs/approved.md');
    const raw = git(root, 'hash-object', '--no-filters', '--', 'docs/approved.md');
    const staged = git(root, 'rev-parse', 'HEAD:docs/approved.md');
    assert.notEqual(raw, staged, 'Git text normalization changes the object ID');
  });

  test('consent and commit count use expanded file count, not collapsed directory count', async () => {
    fs.writeFileSync(path.join(root, 'docs', 'a.md'), 'a\n');
    fs.writeFileSync(path.join(root, 'docs', 'b.md'), 'b\n');
    let prompt = '';
    const result = await runGovernedCommitFlow('organize', ['docs/'], ['Organize docs'], {
      workspaceRoot: root, git: defaultGitRunner,
      confirm: async message => { prompt = message; return true; },
      recordDeclined: async () => {}, now: () => '2026-11-18T12:00:00.000Z',
    });
    assert.match(prompt, /applied 2 change\(s\)/);
    assert.match(prompt, /Exact changed files to commit \(2\):/);
    assert.equal(result.step, 'committed', JSON.stringify(result));
    assert.equal(git(root, 'log', '-1', '--format=%s'), 'chore(organize): apply 2 workspace change(s)');
  });

  test('approved directory lists exact filenames and commits only that reviewed set', async () => {
    fs.writeFileSync(path.join(root, 'docs', 'approved.md'), '# approved\n');
    let prompt = '';
    const result = await runGovernedCommitFlow('organize', ['docs/'], ['Add docs files'], {
      workspaceRoot: root, git: defaultGitRunner,
      confirm: async text => { prompt = text; return true; },
      recordDeclined: async () => {}, now: () => '2026-11-18T12:00:00.000Z',
    });
    assert.match(prompt, /Exact changed files to commit \(1\):/);
    assert.match(prompt, /docs\/approved\.md/);
    assert.equal(result.step, 'committed', JSON.stringify(result));
    assert.equal(git(root, 'show', '--format=', '--name-only', 'HEAD'), 'docs/approved.md');
  });

  test('new file inside selected directory after consent refuses without checkout or staging', async () => {
    fs.writeFileSync(path.join(root, 'docs', 'approved.md'), '# approved\n');
    const before = git(root, 'symbolic-ref', '--short', 'HEAD');
    const result = await runGovernedCommitFlow('organize', ['docs/'], ['Add docs files'], {
      workspaceRoot: root, git: defaultGitRunner,
      confirm: async text => {
        assert.match(text, /docs\/approved\.md/);
        assert.doesNotMatch(text, /docs\/unreviewed\.md/);
        fs.writeFileSync(path.join(root, 'docs', 'unreviewed.md'), '# introduced later\n');
        return true;
      },
      recordDeclined: async () => {}, now: () => '2026-11-18T12:00:00.000Z',
    });
    assert.equal(result.step, 'noop');
    assert.match('warning' in result ? result.warning || '' : '', /manifest changed after approval/i);
    assert.equal(git(root, 'symbolic-ref', '--short', 'HEAD'), before);
    assert.equal(git(root, 'diff', '--cached', '--name-only'), '');
    assert.equal(git(root, 'branch', '--list', 'fix/organize-20261118120000'), '');
  });

  test('#715: changed contents of a selected single file after approval refuse before checkout', async () => {
    fs.writeFileSync(path.join(root, 'docs', 'approved.md'), '# reviewed\n');
    const before = git(root, 'symbolic-ref', '--short', 'HEAD');
    const run = await runGovernedCommitFlow('organize', ['docs/approved.md'], ['Update approved file'], {
      workspaceRoot: root, git: defaultGitRunner,
      confirm: async text => {
        assert.match(text, /Exact changed files to commit \(1\):/);
        assert.match(text, /docs\/approved\.md/);
        fs.writeFileSync(path.join(root, 'docs', 'approved.md'), '# swapped after consent\n');
        return true;
      },
      recordDeclined: async () => {}, now: () => '2026-11-18T12:00:00.000Z',
    });
    assert.equal(run.step, 'noop', JSON.stringify(run));
    assert.match('warning' in run ? run.warning || '' : '', /manifest changed after approval/i);
    assert.equal(git(root, 'symbolic-ref', '--short', 'HEAD'), before);
    assert.equal(git(root, 'diff', '--cached', '--name-only'), '');
    assert.equal(git(root, 'branch', '--list', 'fix/organize-20261118120000'), '');
  });

  test('#715: unchanged selected single file is committed with the same content identity', async () => {
    fs.writeFileSync(path.join(root, 'docs', 'approved.md'), '# reviewed\n');
    const run = await runGovernedCommitFlow('organize', ['docs/approved.md'], ['Update approved file'], {
      workspaceRoot: root, git: defaultGitRunner,
      confirm: async text => { assert.match(text, /docs\/approved\.md/); return true; },
      recordDeclined: async () => {}, now: () => '2026-11-18T12:00:00.000Z',
    });
    assert.equal(run.step, 'committed', JSON.stringify(run));
    assert.equal(git(root, 'show', '--format=', '--name-only', 'HEAD'), 'docs/approved.md');
  });

  test('changed contents after directory approval refuse even when filename set is unchanged', async () => {
    fs.writeFileSync(path.join(root, 'docs', 'approved.md'), '# approved\n');
    const result = await runGovernedCommitFlow('organize', ['docs/'], ['Add docs files'], {
      workspaceRoot: root, git: defaultGitRunner,
      confirm: async () => {
        fs.writeFileSync(path.join(root, 'docs', 'approved.md'), '# different content\n');
        return true;
      },
      recordDeclined: async () => {}, now: () => '2026-11-18T12:00:00.000Z',
    });
    assert.equal(result.step, 'noop');
    assert.match('warning' in result ? result.warning || '' : '', /manifest changed after approval/i);
    assert.equal(git(root, 'diff', '--cached', '--name-only'), '');
  });

  test('new descendant appearing after the recheck still cannot enter approved commit', async () => {
    fs.writeFileSync(path.join(root, 'docs', 'approved.md'), '# approved\n');
    let injected = 0;
    const result = await runGovernedCommitFlow('organize', ['docs/'], ['Add docs files'], {
      workspaceRoot: root,
      git: async (args, cwd) => {
        const response = await defaultGitRunner(args, cwd);
        if (args[0] === 'checkout' && args[1] === '-b' && response.code === 0) {
          fs.writeFileSync(path.join(root, 'docs', 'unreviewed.md'), 'late newcomer\n');
          injected++;
        }
        return response;
      },
      confirm: async () => true,
      recordDeclined: async () => {}, now: () => '2026-11-18T12:00:00.000Z',
    });
    assert.equal(injected, 1);
    assert.equal(result.step, 'committed', JSON.stringify(result));
    assert.equal(git(root, 'show', '--format=', '--name-only', 'HEAD'), 'docs/approved.md');
    assert.equal(git(root, 'status', '--porcelain', '--', 'docs/unreviewed.md'), '?? docs/unreviewed.md');
  });

  test('an approved tracked deletion remains a valid directory change', async () => {
    fs.writeFileSync(path.join(root, 'docs', 'gone.md'), 'before\n');
    git(root, 'add', '--', 'docs/gone.md');
    git(root, 'commit', '-qm', 'baseline');
    fs.rmSync(path.join(root, 'docs', 'gone.md'));
    const result = await runGovernedCommitFlow('organize', ['docs/'], ['Remove file'], {
      workspaceRoot: root, git: defaultGitRunner,
      confirm: async text => { assert.match(text, /docs\/gone\.md/); return true; },
      recordDeclined: async () => {}, now: () => '2026-11-18T12:00:00.000Z',
    });
    assert.equal(result.step, 'committed', JSON.stringify(result));
    assert.equal(git(root, 'show', '--format=', '--name-status', 'HEAD'), 'D\tdocs/gone.md');
  });
});
