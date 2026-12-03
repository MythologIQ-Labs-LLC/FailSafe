// #723 publication guard, real Git with a local bare remote (no network): L0, G1-G8.
// Each case asserts the guard's answer and the bare remote's resulting refs and trees.
// The same bodies run against the module and, with FAILSAFE_PUBLICATION_BASELINE=1
// under plain Mocha, against the 1ce100c4 baseline (plan-723 red baseline table).
import { strict as assert } from 'assert';
import { pushCreateOnly } from '../../extension/governedCommitPublication';
import {
  advanceRemoteRef, baselineGuard, commitFile, createFixture, guardUnderTest, mustGit, remoteRefs,
  remoteTags, remoteTree, removeFixture, runner, scopeFor, setupGitEnv, teardownGitEnv,
  type PublicationFixture,
} from '../shared/publicationGitFixture';

const BRANCH = 'fix/organize-20261203120000';
const REF = `refs/heads/${BRANCH}`;

suite('#723 publication guard (real Git): leak, ancestry, paths, create-only, tags', () => {
  let fx: PublicationFixture;
  suiteSetup(setupGitEnv);
  suiteTeardown(teardownGitEnv);
  setup(() => { fx = createFixture(); });
  teardown(() => removeFixture(fx));
  const g = () => guardUnderTest();

  test('selector: the guard under test matches this run mode', () => {
    if (process.env.FAILSAFE_PUBLICATION_BASELINE === '1') assert.strictEqual(guardUnderTest(), baselineGuard);
    else assert.strictEqual(guardUnderTest().pushCreateOnly, pushCreateOnly);
  });

  test('L0: the old branch push leaks an unpublished ancestor; the guard names the parent', async () => {
    commitFile(fx.work, 'outside-approval.txt', 'never approved\n', 'local only');
    mustGit(fx.work, ['checkout', '-q', '-b', BRANCH]);
    const sha = commitFile(fx.work, 'approved.txt', 'approved\n', 'approved');
    mustGit(fx.work, ['push', '-q', '-u', 'origin', BRANCH]);
    assert.ok(remoteTree(fx.bare, REF).includes('outside-approval.txt'), 'characterization: the old push leaks');
    const check = await g().verifyPublishableCommit(runner, fx.work, scopeFor(fx, BRANCH), sha, ['approved.txt']);
    assert.equal(check.ok, false);
    assert.match(check.ok ? '' : check.reason, /parent/);
  });

  test('G1: an unpublished ancestor refuses; no remote branch is created', async () => {
    commitFile(fx.work, 'outside-approval.txt', 'never approved\n', 'local only');
    mustGit(fx.work, ['checkout', '-q', '-b', BRANCH]);
    const sha = commitFile(fx.work, 'approved.txt', 'approved\n', 'approved');
    const scope = scopeFor(fx, BRANCH);
    const check = await g().verifyPublishableCommit(runner, fx.work, scope, sha, ['approved.txt']);
    if (check.ok) await g().pushCreateOnly(runner, fx.work, scope, sha);
    assert.equal(check.ok, false);
    assert.equal(remoteRefs(fx.bare).has(REF), false);
  });

  test('G2: a single-parent commit on the base with an extra path refuses', async () => {
    mustGit(fx.work, ['checkout', '-q', '-b', BRANCH]);
    commitFile(fx.work, 'extra.txt', 'unapproved\n', 'stage extra');
    mustGit(fx.work, ['reset', '-q', '--soft', fx.baseSha]);
    const sha = commitFile(fx.work, 'approved.txt', 'approved\n', 'approved plus extra');
    const check = await g().verifyPublishableCommit(runner, fx.work, scopeFor(fx, BRANCH), sha, ['approved.txt']);
    assert.equal(check.ok, false);
    assert.match(check.ok ? '' : check.reason, /unapproved path/);
  });

  test('G3: a moved local branch tip is not published; the approved SHA is', async () => {
    mustGit(fx.work, ['checkout', '-q', '-b', BRANCH]);
    const sha = commitFile(fx.work, 'approved.txt', 'approved\n', 'approved');
    commitFile(fx.work, 'moved.txt', 'moved tip\n', 'moved tip');
    const pushed = await g().pushCreateOnly(runner, fx.work, scopeFor(fx, BRANCH), sha);
    assert.equal(pushed.ok, true);
    assert.equal(remoteRefs(fx.bare).get(REF), sha);
  });

  test('G4: an existing remote branch refuses; the remote branch is unchanged', async () => {
    mustGit(fx.work, ['push', '-q', 'origin', `${fx.baseSha}:${REF}`]);
    mustGit(fx.work, ['checkout', '-q', '-b', BRANCH]);
    const sha = commitFile(fx.work, 'approved.txt', 'approved\n', 'approved');
    const scope = scopeFor(fx, BRANCH);
    const check = await g().verifyRemoteRefs(runner, fx.work, scope, null);
    if (check.ok) await g().pushCreateOnly(runner, fx.work, scope, sha);
    assert.equal(check.ok, false);
    assert.equal(remoteRefs(fx.bare).get(REF), fx.baseSha);
  });

  test('G5: a branch created on the remote after the check makes the push refuse', async () => {
    mustGit(fx.work, ['checkout', '-q', '-b', BRANCH]);
    const sha = commitFile(fx.work, 'approved.txt', 'approved\n', 'approved');
    const scope = scopeFor(fx, BRANCH);
    assert.equal((await g().verifyRemoteRefs(runner, fx.work, scope, null)).ok, true);
    mustGit(fx.bare, ['update-ref', REF, fx.baseSha]);
    const pushed = await g().pushCreateOnly(runner, fx.work, scope, sha);
    assert.equal(pushed.ok, false);
    assert.equal(remoteRefs(fx.bare).get(REF), fx.baseSha);
  });

  test('G6: a remote base that moved after scope creation refuses', async () => {
    const scope = scopeFor(fx, BRANCH);
    advanceRemoteRef(fx, 'refs/heads/main', fx.baseSha);
    const check = await g().verifyRemoteRefs(runner, fx.work, scope, null);
    assert.equal(check.ok, false);
  });

  test('G7: base or branch drift after the push refuses the post-push check', async () => {
    mustGit(fx.work, ['checkout', '-q', '-b', BRANCH]);
    const sha = commitFile(fx.work, 'approved.txt', 'approved\n', 'approved');
    const scope = scopeFor(fx, BRANCH);
    mustGit(fx.work, ['push', '-q', 'origin', `${sha}:${REF}`]);
    advanceRemoteRef(fx, REF, sha);
    assert.equal((await g().verifyRemoteRefs(runner, fx.work, scope, sha)).ok, false, 'branch moved');
    mustGit(fx.work, ['push', '-q', '--force', 'origin', `${sha}:${REF}`]);
    advanceRemoteRef(fx, 'refs/heads/main', fx.baseSha);
    assert.equal((await g().verifyRemoteRefs(runner, fx.work, scope, sha)).ok, false, 'base moved');
  });

  test('G8: push.followTags and an annotated tag publish the SHA and no tag', async () => {
    mustGit(fx.work, ['config', 'push.followTags', 'true']);
    mustGit(fx.work, ['checkout', '-q', '-b', BRANCH]);
    const sha = commitFile(fx.work, 'approved.txt', 'approved\n', 'approved');
    mustGit(fx.work, ['tag', '-a', 'v-local', '-m', 'local tag', sha]);
    const pushed = await g().pushCreateOnly(runner, fx.work, scopeFor(fx, BRANCH), sha);
    assert.equal(pushed.ok, true);
    assert.equal(remoteRefs(fx.bare).get(REF), sha);
    assert.deepEqual(remoteTags(fx.bare), []);
  });
});
