// #723 publication guard, real Git with a local bare remote (no network): G9-G16.
// Nested workspaces, approval validity, replacement refs, mirror config, same-SHA
// creation, the clean positive control, destination change and full ref names.
import { strict as assert } from 'assert';
import * as path from 'path';
import { pushCreateOnly } from '../../extension/governedCommitPublication';
import {
  advanceRemoteRef, baselineGuard, commitFile, createFixture, githubShimRunner, guardUnderTest, mustGit,
  remoteRefs, removeFixture, runner, scopeFor, setupGitEnv, teardownGitEnv, type PublicationFixture,
} from '../shared/publicationGitFixture';

const BRANCH = 'fix/organize-20261203120000';
const REF = `refs/heads/${BRANCH}`;
const baseDiff = (fx: PublicationFixture, ref: string) =>
  mustGit(fx.bare, ['diff-tree', '-r', '--name-only', fx.baseSha, ref]).split('\n').filter(Boolean);

suite('#723 publication guard (real Git): scope, approvals, destination, ref names', () => {
  let fx: PublicationFixture;
  suiteSetup(setupGitEnv);
  suiteTeardown(teardownGitEnv);
  setup(() => { fx = createFixture(); });
  teardown(() => removeFixture(fx));
  const g = () => guardUnderTest();
  const branchCommit = (file = 'approved.txt') => {
    mustGit(fx.work, ['checkout', '-q', '-b', BRANCH]);
    return commitFile(fx.work, file, 'approved\n', 'approved');
  };

  test('selector: the guard under test matches this run mode', () => {
    if (process.env.FAILSAFE_PUBLICATION_BASELINE === '1') assert.strictEqual(guardUnderTest(), baselineGuard);
    else assert.strictEqual(guardUnderTest().pushCreateOnly, pushCreateOnly);
  });

  test('G9: a nested workspace maps a.md to docs/a.md and publishes exactly that path', async () => {
    const sha = branchCommit('docs/a.md');
    const docs = path.join(fx.work, 'docs');
    const prefix = mustGit(docs, ['rev-parse', '--show-prefix']);
    const scope = scopeFor(fx, BRANCH);
    assert.deepEqual(await g().verifyPublishableCommit(runner, docs, scope, sha, [prefix + 'a.md']), { ok: true });
    assert.equal((await g().pushCreateOnly(runner, docs, scope, sha)).ok, true);
    assert.deepEqual(baseDiff(fx, REF), ['docs/a.md']);
  });

  test('G10: duplicate, empty and absent approved paths each refuse', async () => {
    const sha = branchCommit();
    const scope = scopeFor(fx, BRANCH);
    for (const paths of [['approved.txt', 'approved.txt'], ['approved.txt', ''], ['approved.txt', 'absent.txt']]) {
      const check = await g().verifyPublishableCommit(runner, fx.work, scope, sha, paths);
      assert.equal(check.ok, false, JSON.stringify(paths));
    }
  });

  test('G11: a replacement ref whose parent is the base does not hide the real parent', async () => {
    mustGit(fx.work, ['checkout', '-q', '-b', BRANCH]);
    commitFile(fx.work, 'outside-approval.txt', 'never approved\n', 'local only');
    const sha = commitFile(fx.work, 'approved.txt', 'approved\n', 'approved');
    const replacement = mustGit(fx.work, ['commit-tree', `${sha}^{tree}`, '-p', fx.baseSha, '-m', 'disguise']);
    mustGit(fx.work, ['replace', sha, replacement]);
    const paths = ['approved.txt', 'outside-approval.txt'];
    const check = await g().verifyPublishableCommit(runner, fx.work, scopeFor(fx, BRANCH), sha, paths);
    assert.equal(check.ok, false);
  });

  test('G12: remote.origin.mirror fails closed; nothing is published', async () => {
    const sha = branchCommit();
    mustGit(fx.work, ['config', 'remote.origin.mirror', 'true']);
    const pushed = await g().pushCreateOnly(runner, fx.work, scopeFor(fx, BRANCH), sha);
    assert.equal(pushed.ok, false);
    assert.equal(remoteRefs(fx.bare).has(REF), false);
  });

  test('G13: a remote branch already at the approved SHA is refused before push and never overwritten', async () => {
    const sha = branchCommit();
    const scope = scopeFor(fx, BRANCH);
    mustGit(fx.work, ['push', '-q', 'origin', `${sha}:${REF}`]);
    const check = await g().verifyRemoteRefs(runner, fx.work, scope, null);
    await g().pushCreateOnly(runner, fx.work, scope, sha);
    assert.equal(remoteRefs(fx.bare).get(REF), sha);
    assert.equal(check.ok, false);
  });

  test('G14: a clean single-parent commit on the remote base is published by SHA', async () => {
    const sha = branchCommit();
    const scope = scopeFor(fx, BRANCH);
    assert.deepEqual(await g().verifyPublishableCommit(runner, fx.work, scope, sha, ['approved.txt']), { ok: true });
    assert.deepEqual(await g().verifyRemoteRefs(runner, fx.work, scope, null), { ok: true });
    assert.deepEqual(await g().pushCreateOnly(runner, fx.work, scope, sha), { ok: true });
    assert.deepEqual(await g().verifyRemoteRefs(runner, fx.work, scope, sha), { ok: true });
    assert.equal(remoteRefs(fx.bare).get(REF), sha);
    assert.deepEqual(baseDiff(fx, REF), ['approved.txt']);
  });

  test('G15: a push URL changed after scope creation refuses before any ls-remote or push', async () => {
    const sha = branchCommit();
    const log: string[][] = [];
    const shim = githubShimRunner(fx.bare, log);
    const scope = scopeFor(fx, BRANCH);
    assert.equal((await g().verifyDestination(shim, fx.work, scope)).ok, true, 'unchanged destination');
    const other = path.join(fx.root, 'other.git').replace(/\\/g, '/');
    mustGit(fx.root, ['init', '-q', '--bare', other]);
    mustGit(fx.work, ['config', 'remote.origin.pushurl', other]);
    const check = await g().verifyDestination(shim, fx.work, scope);
    if (check.ok && (await g().verifyRemoteRefs(shim, fx.work, scope, null)).ok) {
      await g().pushCreateOnly(shim, fx.work, scope, sha);
    }
    assert.equal(check.ok, false);
    assert.deepEqual(log.filter(args => args.includes('ls-remote') || args.includes('push')), []);
  });

  test('G16: decoy refs ending in the requested names never count as the base or the branch', async () => {
    const scope = scopeFor(fx, BRANCH);
    advanceRemoteRef(fx, 'refs/heads/x/refs/heads/main', fx.baseSha);
    assert.deepEqual(await g().verifyRemoteRefs(runner, fx.work, scope, null), { ok: true }, '(b) exact base kept');
    advanceRemoteRef(fx, `refs/heads/x/${REF}`, fx.baseSha);
    assert.deepEqual(await g().verifyRemoteRefs(runner, fx.work, scope, null), { ok: true }, '(c) branch decoy');
    mustGit(fx.bare, ['update-ref', '-d', 'refs/heads/main']);
    assert.equal((await g().verifyRemoteRefs(runner, fx.work, scope, null)).ok, false, '(a) no exact base');
  });
});
