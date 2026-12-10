// #715: the governed commit's selection scope on a real temp git repository (#723: moved from
// governedCommitLink.test.ts). A nested workspace stages only the requested file and its post-add
// guard covers the whole repository; an unborn branch still binds a root commit; root selectors and
// pathspec magic refuse before any staging.

import { strict as assert } from 'assert';
import * as fs from 'fs';
import * as os from 'os';
import * as path from 'path';
import { commitPushOpenPr, defaultGitRunner } from '../../extension/governedCommit';
import { runGovernedCommitFlow } from '../../extension/governedCommitFlow';
import { git, type DeliveryWorkspace } from '../governance/delivery/deliveryFixtures';
import { linkWorkspace } from '../shared/governedCommitLinkFixture';

suite('#532 governed commit link (B286)', () => {
  let ws: DeliveryWorkspace;

  setup(() => {
    ({ ws } = linkWorkspace());
  });
  teardown(() => ws.cleanup());

  test('#715: nested workspace with only requested file staged succeeds, not a false-positive off-scope refusal', async () => {
    const before = git(ws.root, 'rev-parse', 'HEAD');
    const nested = path.join(ws.root, 'docs');
    fs.writeFileSync(path.join(nested, 'nested-allowed.md'), '# Selected content\n');
    const calls: string[][] = [];
    const r = await commitPushOpenPr({
      workspaceRoot: nested, paths: ['nested-allowed.md'],
      branch: 'fix/nested-workspace-allowed', message: 'test selected only',
      base: 'main', prTitle: 'test', prBody: '',
    }, {
      git: async (args, cwd) => { calls.push(args); return defaultGitRunner(args, cwd); },
    });
    assert.equal(r.step, 'committed', JSON.stringify(r));
    assert.ok(r.commitSha, 'the local commit must be source-bound');
    assert.notEqual(git(ws.root, 'rev-parse', 'HEAD'), before);
    assert.equal(git(ws.root, 'show', '--format=', '--name-only', 'HEAD'), 'docs/nested-allowed.md');
    assert.ok(calls.some(args => args.join(' ') === 'rev-parse --show-prefix'),
      'the scope guard must resolve the subdirectory relative to the repository root');
    assert.equal(git(ws.root, 'diff', '--cached', '--name-only'), '');
  });

  test('#715: post-add guard checks entire repository when workspace is a nested directory', async () => {
    const before = git(ws.root, 'rev-parse', 'HEAD');
    const nested = path.join(ws.root, 'docs');
    fs.writeFileSync(path.join(nested, 'nested-new.md'), '# Requested change\n');
    fs.mkdirSync(path.join(ws.root, 'notes'), { recursive: true });
    fs.writeFileSync(path.join(ws.root, 'notes', 'outside.txt'), 'unrelated root work\n');
    const calls: string[][] = [];
    const result = await commitPushOpenPr({
      workspaceRoot: nested, paths: ['nested-new.md'],
      branch: 'fix/nested-workspace-index', message: 'test nested staging',
      base: 'main', prTitle: 'test', prBody: '',
    }, {
      git: async (args, cwd) => {
        calls.push(args);
        const reply = await defaultGitRunner(args, cwd);
        if (args[0] === 'add' && reply.code === 0) {
          git(ws.root, 'add', '--', 'notes/outside.txt');
        }
        return reply;
      },
    });
    assert.equal(result.step, 'noop', JSON.stringify(result));
    assert.match(result.warning || '', /staged changes outside selected paths/i);
    assert.ok(calls.some(args => args[0] === 'diff' && args.includes(':(top)')),
      'scope check must include staged files outside nested cwd');
    assert.equal(calls.filter(args => ['commit', 'push', 'remote'].some(name => args.includes(name))).length, 0);
    assert.equal(git(ws.root, 'rev-parse', 'HEAD'), before);
    assert.match(git(ws.root, 'diff', '--cached', '--name-only'), /notes\/outside\.txt/);
  });

  test('#715: clean index on an unborn branch still permits a bound root commit', async () => {
    const root = fs.mkdtempSync(path.join(os.tmpdir(), 'failsafe-index-unborn-'));
    try {
      git(root, 'init', '-q');
      git(root, 'config', 'user.name', 'FailSafe-Test');
      git(root, 'config', 'user.email', 'test@failsafe.invalid');
      git(root, 'config', 'commit.gpgsign', 'false');
      const hooks = path.join(root, 'disabled-hooks');
      fs.mkdirSync(hooks);
      git(root, 'config', 'core.hooksPath', hooks);
      fs.writeFileSync(path.join(root, 'first.md'), '# Initial\n');
      const r = await runGovernedCommitFlow('organize', ['first.md'], ['Add first.md'], {
        workspaceRoot: root, git: defaultGitRunner, confirm: async () => true,
        recordDeclined: async () => {}, now: () => '2026-10-19T12:00:00.000Z',
      });
      assert.equal(r.step, 'committed', JSON.stringify(r));
      assert.equal('commitSha' in r ? r.commitSha : undefined, git(root, 'rev-parse', 'HEAD'));
      assert.equal(git(root, 'rev-list', '--count', 'HEAD'), '1');
      assert.equal(git(root, 'show', '--pretty=format:', '--name-only', 'HEAD'), 'first.md');
    } finally {
      fs.rmSync(root, { recursive: true, force: true });
    }
  });

  for (const selected of ['.', 'docs/..']) {
    test(`#715: Git-normalized root selection '${selected}' refuses before any staging`, async () => {
      const before = git(ws.root, 'rev-parse', 'HEAD');
      fs.writeFileSync(path.join(ws.root, 'private.txt'), 'unrelated private work\n');
      const r = await commitPushOpenPr({
        workspaceRoot: ws.root, paths: [selected], branch: 'fix/unsafe-root-selector',
        message: 'test root selection', base: 'main', prTitle: 'test', prBody: '',
      }, { git: defaultGitRunner });
      assert.equal(r.step, 'noop', JSON.stringify(r));
      assert.match(r.warning || '', /invalid selected paths/i);
      assert.equal(git(ws.root, 'rev-parse', 'HEAD'), before);
      assert.equal(git(ws.root, 'branch', '--list', 'fix/unsafe-root-selector'), '');
      assert.equal(git(ws.root, 'diff', '--cached', '--name-only'), '');
      assert.equal(git(ws.root, 'status', '--porcelain', '--', 'private.txt'), '?? private.txt');
    });
  }

  test('#715: Git pathspec magic must not expand a selected literal filename into unrelated files', async () => {
    const previous = git(ws.root, 'rev-parse', 'HEAD');
    fs.writeFileSync(path.join(ws.root, 'private.txt'), 'unrelated private work\n');
    const r = await commitPushOpenPr({
      workspaceRoot: ws.root, paths: [':(glob)**'],
      branch: 'fix/untrusted-pathspec', message: 'test', base: 'main',
      prTitle: 'test', prBody: '',
    }, { git: defaultGitRunner });
    assert.equal(r.step, 'noop', JSON.stringify(r));
    assert.equal(git(ws.root, 'rev-parse', 'HEAD'), previous);
    assert.equal(git(ws.root, 'branch', '--list', 'fix/untrusted-pathspec'), '');
    assert.equal(git(ws.root, 'diff', '--cached', '--name-only'), '');
    assert.equal(git(ws.root, 'status', '--porcelain', '--', 'private.txt'), '?? private.txt');
  });
});
