// #723 publication through the product: runGovernedCommitFlow and commitPushOpenPr over real
// Git, a local bare remote, the GitHub URL shim and a fake PR transport (no network): F1-F8.
import { strict as assert } from 'assert';
import * as fs from 'fs';
import * as path from 'path';
import { commitPushOpenPr } from '../../extension/governedCommit';
import { runGovernedCommitFlow, type GovernedFlowDeps } from '../../extension/governedCommitFlow';
import { snapshotExactSelection } from '../../extension/governedCommitSelection';
import type { GitHubPostFn } from '../../integrations/github-checks/github-checks-client';
import {
  commitFile, createFixture, githubShimRunner, mustGit, remoteRefs, removeFixture, runGit, runner, scopeFor,
  setupGitEnv, teardownGitEnv, type PublicationFixture,
} from '../shared/publicationGitFixture';
import {
  PRE_CONSENT_PREFIXES, matchesPrefix, namedDrivers, preConsentViolations, recordingRunner, stripHarmless,
  type RecordedCall,
} from '../shared/preConsentAllowlist';

const BRANCH = 'fix/organize-20261203120000';
const NOW = '2026-12-03T12:00:00.000Z';
const EGRESS = ['fetch', 'ls-remote', 'push', 'show', 'update', 'set-head'];

suite('#723 governed commit publication through the flow (real Git)', () => {
  let fx: PublicationFixture;
  suiteSetup(setupGitEnv);
  suiteTeardown(teardownGitEnv);
  setup(() => { fx = createFixture(); fs.writeFileSync(path.join(fx.work, 'a.md'), 'approved\n'); });
  teardown(() => removeFixture(fx));

  function flowDeps(answer: boolean, log: RecordedCall[], seen: { prompt: string; preConsent: RecordedCall[]; bodies: string[] }) {
    const post: GitHubPostFn = async (_url, _headers, body) => {
      seen.bodies.push(body);
      return { status: 201, body: JSON.stringify({ html_url: 'https://github.com/acme/repo/pull/1' }) };
    };
    const deps: GovernedFlowDeps = { workspaceRoot: fx.work, git: recordingRunner(githubShimRunner(fx.bare), log),
      now: () => NOW, recordDeclined: async () => {}, post, token: 'fixture-token',
      confirm: async (message) => { seen.prompt = message; seen.preConsent = log.slice(); return answer; } };
    return deps;
  }
  async function runFlow(answer: boolean) {
    const log: RecordedCall[] = [];
    const seen = { prompt: '', preConsent: [] as RecordedCall[], bodies: [] as string[] };
    const result = await runGovernedCommitFlow('organize', ['a.md'], ['add a.md'], flowDeps(answer, log, seen));
    return { result, log, ...seen };
  }
  const blob12 = () => mustGit(fx.work, ['hash-object', '--no-filters', 'a.md']).slice(0, 12);
  const egress = (log: RecordedCall[]) => log.filter(call => EGRESS.some(name => call.args.includes(name)));

  test('F1: the prompt names what leaves the machine; Yes publishes the bound commit and opens the PR', async () => {
    const run = await runFlow(true);
    for (const part of ['github.com/acme/repo', 'main', fx.baseSha, BRANCH, `a.md (??, 100644, blob ${blob12()})`,
      'FailSafe does not fetch', 'create-only']) {
      assert.ok(run.prompt.includes(part), `prompt lacks ${part}: ${run.prompt}`);
    }
    assert.equal(run.result.step, 'pr');
    const body = JSON.parse(run.bodies[0]);
    assert.equal(body.head, BRANCH);
    assert.equal(body.base, 'main');
    assert.equal(remoteRefs(fx.bare).get(`refs/heads/${BRANCH}`), (run.result as { commitSha?: string }).commitSha);
  });

  test('F2: every Git command before consent is on the allowlist; No leaves the remote unchanged', async () => {
    const before = remoteRefs(fx.bare);
    const run = await runFlow(false);
    assert.equal(run.result.step, 'declined');
    assert.deepEqual(preConsentViolations(run.preConsent), []);
    // LD16: the filemode read always runs here (status lists a.md); the cached-mode lookup runs
    // only when this fixture's Git reports core.filemode false (audit #1087 N3: not the platform).
    const filemodeOff = runGit(fx.work, ['config', '--type=bool', '--get', 'core.filemode']).stdout.trim() === 'false';
    const expected = PRE_CONSENT_PREFIXES.filter(prefix => prefix[0] !== 'ls-files' ||
      (filemodeOff && prefix[1] === '--stage'));
    const drivers = namedDrivers(run.preConsent);
    for (const prefix of expected) {
      const used = run.preConsent.some(call => matchesPrefix(prefix, stripHarmless(call.args, drivers) ?? []));
      assert.ok(used, `expected pre-consent command not seen: ${prefix.join(' ')}`);
    }
    assert.deepEqual(egress(run.log), []);
    assert.deepEqual(remoteRefs(fx.bare), before);
  });

  test('F3: local history not on the base refuses publication; Yes commits locally only', async () => {
    commitFile(fx.work, 'outside-approval.txt', 'never approved\n', 'local only');
    const run = await runFlow(true);
    assert.match(run.prompt, /Publication refused/);
    assert.match(run.prompt, /commits locally only/);
    assert.equal(run.result.step, 'committed');
    assert.match((run.result as { commitSha?: string }).commitSha ?? '', /^[0-9a-f]{40}$/);
    assert.deepEqual([...remoteRefs(fx.bare).keys()], ['refs/heads/main']);
  });

  test('F4: a missing tracking ref refuses publication without fetching; the commit stays local', async () => {
    mustGit(fx.work, ['update-ref', '-d', 'refs/remotes/origin/main']);
    const run = await runFlow(true);
    assert.match(run.prompt, /Publication refused/);
    assert.equal(run.result.step, 'committed');
    assert.deepEqual(egress(run.log), []);
    assert.deepEqual([...remoteRefs(fx.bare).keys()], ['refs/heads/main']);
  });

  test('F5: an existing local branch refuses publication and then refuses at checkout', async () => {
    mustGit(fx.work, ['branch', BRANCH]);
    const run = await runFlow(true);
    assert.match(run.prompt, /Publication refused/);
    assert.equal(run.result.step, 'noop');
    assert.equal(mustGit(fx.work, ['symbolic-ref', '--short', 'HEAD']), 'main');
    assert.equal(mustGit(fx.work, ['rev-parse', 'HEAD']), fx.baseSha);
    assert.equal(mustGit(fx.work, ['diff', '--cached', '--name-only']), '');
  });

  async function directCall(file: string, branch: string, forged: boolean) {
    fs.writeFileSync(path.join(fx.work, file), 'approved\n');
    const snapshot = await snapshotExactSelection(runner, fx.work, [file]);
    assert.ok(snapshot.ok);
    const log: RecordedCall[] = [];
    const otherBase = mustGit(fx.work, ['commit-tree', `${fx.baseSha}^{tree}`, '-m', 'unrelated root']);
    const result = await commitPushOpenPr({ workspaceRoot: fx.work, paths: [file], branch, message: 'm', base: 'main',
      prTitle: 't', prBody: 'b', approvedFiles: snapshot.ok ? snapshot.selection.files : [],
      approvedPublication: forged ? scopeFor(fx, branch, otherBase) : undefined },
    { git: recordingRunner(githubShimRunner(fx.bare), log) });
    mustGit(fx.work, ['checkout', '-q', 'main']);
    return { result, log };
  }

  test('F6: a direct caller without a scope, or with a forged base, commits locally and pushes nothing', async () => {
    for (const [file, branch, forged] of [['b.md', 'fix/direct-1', false], ['c.md', 'fix/direct-2', true]] as const) {
      const { result, log } = await directCall(file, branch, forged);
      assert.equal(result.step, 'committed', branch);
      assert.match(result.commitSha ?? '', /^[0-9a-f]{40}$/, branch);
      assert.deepEqual(log.filter(call => call.args.includes('push')), [], branch);
    }
    assert.deepEqual([...remoteRefs(fx.bare).keys()], ['refs/heads/main']);
  });

  test('F7: the original leak through commitPushOpenPr commits locally and names the parent', async () => {
    commitFile(fx.work, 'outside-approval.txt', 'never approved\n', 'local only');
    fs.writeFileSync(path.join(fx.work, 'approved.txt'), 'approved\n');
    const snapshot = await snapshotExactSelection(runner, fx.work, ['approved.txt']);
    assert.ok(snapshot.ok);
    const result = await commitPushOpenPr({ workspaceRoot: fx.work, paths: ['approved.txt'], branch: BRANCH,
      message: 'm', base: 'main', prTitle: 't', prBody: 'b', approvedFiles: snapshot.ok ? snapshot.selection.files : [],
      approvedPublication: scopeFor(fx, BRANCH) }, { git: githubShimRunner(fx.bare), token: 'fixture-token',
      post: async () => { throw new Error('no PR may be attempted'); } });
    assert.equal(result.step, 'committed');
    assert.match(result.warning ?? '', /parent/);
    assert.deepEqual([...remoteRefs(fx.bare).keys()], ['refs/heads/main']);
    assert.equal(mustGit(fx.bare, ['ls-tree', '-r', '--name-only', 'main']).includes('outside-approval.txt'), false);
  });

  test('F8: the allowlist rejects program-running options and accepts the recorded F2 log', async () => {
    const config = (stdout: string): RecordedCall => ({ args: ['config', '-z', '--name-only', '--get-regexp', '^filter\\.'], stdout });
    const status = ['status', '--porcelain=v1', '-z', '--untracked-files=all', '--ignore-submodules=all', '--'];
    const cases: Array<[string, RecordedCall[]]> = [
      ['a', [config(''), { args: ['-c', 'core.fsmonitor=/tmp/x', ...status], stdout: '' }]],
      ['b', [config('filter.evil.clean\0'), { args: ['-c', 'filter.evil.clean=/tmp/x', ...status], stdout: '' }]],
      ['c', [config('filter.evil.clean\0'), { args: ['-c', 'filter.other.clean=', ...status], stdout: '' }]],
      ['d', [config(''), { args: ['-c', 'core.hooksPath=/tmp', 'ls-files', '-z', '--', ':(literal)a.md'], stdout: '' }]],
      ['e', [config(''), { args: ['remote', 'show', 'origin'], stdout: '' }]],
      // (f) LD14: a status that can enter a submodule (no --ignore-submodules=all) is off the allowlist.
      ['f', [config(''), { args: ['status', '--porcelain=v1', '-z', '--untracked-files=all', '--', ':(literal)a/'], stdout: '' }]],
      // (g), (h) LD15: an index reader without the exact core.fsmonitor=false pair is a violation.
      ['g', [config(''), { args: ['ls-files', '--stage', '-z', '--', ':(literal)a.md'], stdout: '' }]],
      ['h', [config('filter.evil.clean\0'), { args: ['-c', 'filter.evil.clean=', ...status], stdout: '' }]],
    ];
    for (const [label, log] of cases) assert.equal(preConsentViolations(log).length, 1, label);
    const guard = ['--no-optional-locks', '-c', 'core.fsmonitor=false'];
    const filemodeRead = { args: [...guard, 'config', '--type=bool', '--get', 'core.filemode'], stdout: 'true\n' };
    assert.deepEqual(preConsentViolations([config(''), filemodeRead]), [], 'i');
    const run = await runFlow(false);
    assert.ok(run.preConsent.length > 0);
    assert.deepEqual(preConsentViolations(run.preConsent), []);
  });
});
