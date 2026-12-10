// #715: the governed commit's index guard on a real temp git repository (#723: moved from
// governedCommitLink.test.ts). An ignored staged gitlink, pre-staged unrelated content, a partially
// staged selected file, staged deletions and renames, and staging injected after `add` all refuse
// the commit and leave the index for operator review.

import { strict as assert } from 'assert';
import * as fs from 'fs';
import * as path from 'path';
import { spawnSync } from 'child_process';
import type { GitRunner } from '../../extension/governedCommit';
import type { IntentService } from '../../governance/IntentService';
import type { DeliveryContext } from '../../governance/delivery/deliveryService';
import { git, importedIntent, type DeliveryWorkspace } from '../governance/delivery/deliveryFixtures';
import { linkHelpers, linkWorkspace } from '../shared/governedCommitLinkFixture';

type InjectionPhase = 'pre-existing' | 'checkout' | 'post-add';

// Real Git repro: .gitmodules ignore=all makes a staged 160000 entry
// invisible to git diff --cached unless --ignore-submodules=none is set.
const IGNORED_SUBMODULE = '[submodule "sub"]\n\tpath = sub\n\turl = ./disconnected\n\tignore = all\n';

/** The refusal each injection phase must report. */
const EXPECTED_WARNING: Record<InjectionPhase, RegExp> = {
  'pre-existing': /pre-existing staged/i,
  checkout: /staged changes appeared during checkout/i,
  'post-add': /staged changes outside selected paths/i,
};

/** Exit status of `git diff --cached --quiet`, optionally with the submodule override and only outside the selection. */
function cachedDiffStatus(root: string, withOverride: boolean, outsideSelection: boolean): number | null {
  return spawnSync(
    'git',
    ['diff', '--cached', '--quiet', '--exit-code',
      ...(withOverride ? ['--ignore-submodules=none'] : []), '--',
      ...(outsideSelection ? [':(top)', ':(exclude,top,literal)docs/new.md'] : [])],
    { cwd: root, encoding: 'utf8' },
  ).status;
}

/** The Git call after which the gitlink is injected: `checkout -b` for checkout, `add` for post-add. */
function atInjectionSeam(phase: InjectionPhase, args: string[]): boolean {
  if (phase === 'checkout') return args[0] === 'checkout' && args[1] === '-b';
  return args[0] === 'add';
}

suite('#532 governed commit link (B286)', () => {
  let ws: DeliveryWorkspace;
  let service: IntentService;
  let ctx: DeliveryContext;

  setup(() => {
    ({ ws, service, ctx } = linkWorkspace());
  });
  teardown(() => ws.cleanup());

  const { historyLines, governedCommit } = linkHelpers(() => ({ ws, service, ctx }));

  for (const injectionPhase of ['pre-existing', 'checkout', 'post-add'] as const) {
    test(`#715: ignored staged gitlink at ${injectionPhase} cannot escape the index guard`, async () => {
      // Real Git repro: .gitmodules ignore=all makes a staged 160000 entry
      // invisible to git diff --cached unless --ignore-submodules=none is set.
      fs.writeFileSync(path.join(ws.root, '.gitmodules'), IGNORED_SUBMODULE);
      const originalHead = git(ws.root, 'rev-parse', 'HEAD');
      const stageGitlink = () => git(ws.root, 'update-index', '--add', '--cacheinfo', `160000,${originalHead},sub`);
      if (injectionPhase === 'pre-existing') stageGitlink();
      const check = (withOverride: boolean, outsideSelection = false) => cachedDiffStatus(ws.root, withOverride, outsideSelection);
      if (injectionPhase === 'pre-existing') {
        assert.equal(check(false), 0, 'fixture must reproduce ignored staged gitlink');
        assert.equal(check(true), 1, 'explicit override must detect the gitlink');
      }

      let injected = 0;
      const wrap = injectionPhase === 'pre-existing' ? undefined : (inner: GitRunner): GitRunner =>
        async (args, cwd) => {
          const result = await inner(args, cwd);
          if (result.code === 0 && injected === 0 && atInjectionSeam(injectionPhase, args)) {
            stageGitlink();
            injected++;
          }
          return result;
        };
      const run = await governedCommit(wrap);
      assert.equal(run.step, 'noop', JSON.stringify(run));
      assert.equal(run.sha, undefined, 'an ignored foreign gitlink may never become a bound commit');
      assert.match(run.warning || '', EXPECTED_WARNING[injectionPhase]);
      if (injectionPhase !== 'pre-existing') {
        assert.equal(injected, 1, 'fixture must inject the gitlink at the intended Git seam');
      }
      assert.match(git(ws.root, 'ls-files', '--stage', '--', 'sub'),
        /^160000 [a-f0-9]{40} 0\tsub/m,
        'the refused gitlink remains inspectable in the index');
      assert.equal(git(ws.root, 'rev-parse', 'HEAD'), originalHead,
        'no unauthorized commit may be created');
      // After git add, the operator-approved file is legitimately staged;
      // exclude it to measure ONLY the attacker-supplied gitlink.
      const outsideSelection = injectionPhase === 'post-add';
      assert.equal(check(false, outsideSelection), 0,
        'ignore=all still conceals the foreign gitlink outside approved scope');
      assert.equal(check(true, outsideSelection), 1,
        'fail-closed override detects the foreign gitlink');
    });
  }

  test('#715: pre-staged unrelated content refuses automated commit and remains staged', async () => {
    await importedIntent(service);
    fs.mkdirSync(path.join(ws.root, 'notes'), { recursive: true });
    fs.writeFileSync(path.join(ws.root, 'notes', 'extra.txt'), 'staged earlier\n');
    git(ws.root, 'add', '--', 'notes/extra.txt');
    const before = git(ws.root, 'diff', '--cached', '--name-status');
    const head = git(ws.root, 'rev-parse', 'HEAD');
    const run = await governedCommit();
    assert.equal(run.step, 'noop');
    assert.equal(run.sha, undefined);
    assert.match(run.warning || '', /pre-existing staged/i);
    assert.equal(git(ws.root, 'rev-parse', 'HEAD'), head);
    assert.equal(git(ws.root, 'diff', '--cached', '--name-status'), before);
    assert.equal(git(ws.root, 'branch', '--list', 'fix/organize-20261019120000'), '');
    assert.equal(historyLines().filter(line => line.includes('"LINKED"')).length, 0);
  });

  test('#715: a partially staged selected file is preserved and refuses auto-commit', async () => {
    fs.writeFileSync(path.join(ws.root, 'docs', 'new.md'), '# Staged version\n');
    git(ws.root, 'add', '--', 'docs/new.md');
    fs.writeFileSync(path.join(ws.root, 'docs', 'new.md'), '# Unstaged newer version\n');
    const staged = git(ws.root, 'show', ':docs/new.md');
    const head = git(ws.root, 'rev-parse', 'HEAD');
    const run = await governedCommit();
    assert.equal(run.step, 'noop');
    assert.equal(run.sha, undefined);
    assert.match(run.warning || '', /pre-existing staged/i);
    assert.equal(git(ws.root, 'show', ':docs/new.md'), staged);
    assert.equal(git(ws.root, 'rev-parse', 'HEAD'), head);
  });

  for (const mode of ['staged deletion', 'staged rename'] as const) {
    test(`#715: ${mode} in unrelated paths refuses without disturbing the index`, async () => {
      if (mode === 'staged deletion') {
        fs.rmSync(path.join(ws.root, 'docs', 'architecture', 'RUNTIME.md'));
        git(ws.root, 'add', '-u', '--', 'docs/architecture/RUNTIME.md');
      } else {
        git(ws.root, 'mv', 'docs/architecture/RUNTIME.md', 'docs/architecture/RUNTIME-renamed.md');
      }
      const before = git(ws.root, 'diff', '--cached', '--name-status');
      const head = git(ws.root, 'rev-parse', 'HEAD');
      const run = await governedCommit();
      assert.equal(run.step, 'noop');
      assert.equal(run.sha, undefined);
      assert.match(run.warning || '', /pre-existing staged/i);
      assert.equal(git(ws.root, 'diff', '--cached', '--name-status'), before);
      assert.equal(git(ws.root, 'rev-parse', 'HEAD'), head);
    });
  }

  test('#715: unexpected staging after selected git add cannot be committed or published', async () => {
    const before = git(ws.root, 'rev-parse', 'HEAD');
    fs.mkdirSync(path.join(ws.root, 'notes'), { recursive: true });
    fs.writeFileSync(path.join(ws.root, 'notes', 'unexpected.txt'), 'unselected private work\n');
    let injected = 0;
    const result = await governedCommit((inner) => async (args, cwd) => {
      const response = await inner(args, cwd);
      if (args[0] === 'add' && response.code === 0) {
        git(cwd, 'add', '--', 'notes/unexpected.txt');
        injected++;
      }
      return response;
    });
    assert.equal(injected, 1, 'the unexpected index mutation occurred after add');
    assert.equal(result.step, 'noop', JSON.stringify(result));
    assert.equal(result.sha, undefined);
    assert.match(result.warning || '', /staged changes outside selected paths/i);
    assert.equal(git(ws.root, 'rev-parse', 'HEAD'), before, 'no unauthorized commit');
    assert.match(git(ws.root, 'diff', '--cached', '--name-only'), /notes\/unexpected\.txt/, 'index is preserved for operator review');
  });
});
