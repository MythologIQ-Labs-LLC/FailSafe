// #538 / #723: the governed commit's push and PR go only to the endpoint paired with the token, and a
// GHES origin or push target that changes after consent never becomes a push or an authenticated PR
// (G9, GRB-12, GRB-13, GRB-14, S9; moved unchanged from github-token-egress.test.ts). No live network.

import { strict as assert } from 'assert';
import { governedCommitConnection, type EndpointScope } from '../../../integrations/credentials/credentialGates';
import { governedCommitPrStep, runGovernedCommitFlow } from '../../../extension/governedCommitFlow';
import type { GitRunner } from '../../../extension/governedCommit';
import { createApprovalFixture } from '../../shared/governedCommitApprovalFixture';
import { credentials, fakeGit, GHE, recorder, TOKEN } from './egressHarness';

suite('#538 GitHub token host affinity: new seams (B265, B279)', () => {
  const approval = createApprovalFixture(['.gitignore']);
  suiteTeardown(() => approval.cleanup());
  test('G9 the production option helper sends the governed-commit PR to the endpoint paired with the token', async () => {
    const run = async (endpoint?: { value: string; scope: EndpointScope }, scope: 'user' | 'workspace' = 'user') => {
      const x = await credentials(TOKEN, endpoint, scope);
      const r = recorder();
      let prompt = '';
      const result = await runGovernedCommitFlow('organize', ['.gitignore'], ['x'], {
        workspaceRoot: approval.workspaceRoot, git: approval.wrap(async (args, cwd) => {
          const res = await fakeGit(args, cwd);
          return !endpoint && args[0] === 'remote' ? { ...res, stdout: 'https://github.com/o/r.git' } : res;
        }), confirm: async (message) => { prompt = message; return true; }, recordDeclined: async () => {}, now: () => '2026-10-18T00:00:00Z',
        ...governedCommitPrStep(governedCommitConnection(x.creds, x.endpoints, x.ui), r.post),
      });
      return { step: (result as { step: string }).step, sent: r.sent, prompt };
    };
    const refused = await run({ value: GHE, scope: 'user' });
    assert.equal(refused.step, 'committed', 'unpaired GHES remote must not use User credentials or push without an approved destination');
    assert.deepEqual(refused.sent, []);
    const ghe = await run({ value: GHE, scope: 'user' }, 'workspace');
    assert.equal(ghe.step, 'pr');
    assert.deepEqual(ghe.sent.map((s) => [s.method, s.url, s.auth]), [['POST', `${GHE}/repos/o/r/pulls`, `token ${TOKEN}`]]);
    assert.ok(ghe.prompt.includes('Git push destination: https://ghe.example/o/r.git'));
    assert.ok(ghe.prompt.includes('Authenticated PR API: https://ghe.example'));
    assert.ok(!ghe.prompt.includes(TOKEN), 'no credential in operator prompt');
    const dflt = await run();
    assert.deepEqual(dflt.sent.map((s) => s.url), ['https://api.github.com/repos/o/r/pulls']);
  });

  test('GRB-12 GHES origin changed after the operator consent never becomes a push or PR', async () => {
    const r = recorder();
    let remote = 'https://ghe.example/o/r.git';
    let pushes = 0;
    const git: GitRunner = async (args, cwd) => {
      if (args[0] === 'remote') return { code: 0, stdout: remote, stderr: '' };
      if (args.includes('push')) pushes++;
      return fakeGit(args, cwd);
    };
    const result = await runGovernedCommitFlow('organize', ['.gitignore'], ['x'], {
      workspaceRoot: approval.workspaceRoot, git: approval.wrap(git),
      confirm: async (message) => {
        assert.ok(message.includes('Git push destination: https://ghe.example/o/r.git') && message.includes('create-only'));
        remote = 'https://ghe.example/other/repository.git';
        return true;
      },
      recordDeclined: async () => {}, now: () => '2026-10-18T00:00:00Z',
      post: r.post, token: TOKEN, apiBaseUrl: GHE,
    });
    assert.equal(result.step, 'committed');
    assert.equal(pushes, 0, 'no push to a repo different from the approved destination');
    assert.deepEqual(r.sent, [], 'no token-backed API call');
    assert.match('warning' in result ? result.warning ?? '' : '', /Git origin is unreadable or changed after approval; committed locally only/);
  });

  test('GRB-13 GHES origin changed during push blocks credential-backed PR', async () => {
    const r = recorder();
    let remote = 'https://ghe.example/o/r.git';
    let pushes = 0;
    const git: GitRunner = async (args, cwd) => {
      if (args[0] === 'remote') return { code: 0, stdout: remote, stderr: '' };
      const res = await fakeGit(args, cwd);
      if (args.includes('push')) {
        pushes++;
        remote = 'https://ghe.example/other/repository.git';
      }
      return res;
    };
    const result = await runGovernedCommitFlow('organize', ['.gitignore'], ['x'], {
      workspaceRoot: approval.workspaceRoot, git: approval.wrap(git), confirm: async (m) => m.includes('create-only'),
      recordDeclined: async () => {}, now: () => '2026-10-18T00:00:00Z',
      post: r.post, token: TOKEN, apiBaseUrl: GHE,
    });
    assert.equal(result.step, 'pushed', 'the git push may have completed before the mutation was observed');
    assert.equal(pushes, 1);
    assert.deepEqual(r.sent, [], 'post-push origin change must block credential-backed PR');
    assert.match('warning' in result ? result.warning ?? '' : '', /Git origin is unreadable or changed after approval; authenticated PR refused/);
  });

  test('GRB-14 an alternate pushurl or multiple push targets cannot redirect an approved GHES push', async () => {
    const approved = 'https://ghe.example/o/r.git';
    for (const pushTargets of [
      'https://ghe.attacker.invalid/other/repository.git',
      `${approved}\nhttps://ghe.attacker.invalid/other/repository.git`,
    ]) {
      const r = recorder();
      let pushes = 0, consented = false;
      const git: GitRunner = async (args, cwd) => {
        if (args[0] === 'remote' && args.includes('--push')) return { code: 0, stdout: consented ? pushTargets : approved, stderr: '' };
        if (args[0] === 'remote') return { code: 0, stdout: approved, stderr: '' };
        if (args.includes('push')) pushes++;
        return fakeGit(args, cwd);
      };
      const result = await runGovernedCommitFlow('organize', ['.gitignore'], ['x'], {
        workspaceRoot: approval.workspaceRoot, git: approval.wrap(git),
        confirm: async (m) => { consented = m.includes('create-only'); return true; },
        recordDeclined: async () => {}, now: () => '2026-10-18T00:00:00Z',
        post: r.post, token: TOKEN, apiBaseUrl: GHE,
      });
      assert.equal(result.step, 'committed', pushTargets);
      assert.equal(pushes, 0, 'no push through a different pushurl or extra target');
      assert.deepEqual(r.sent, [], 'no credential-backed GitHub PR');
      assert.match('warning' in result ? result.warning ?? '' : '', /(push destination differs|must resolve exactly one push destination)/);
    }
  });

  test('S9 invalid untrusted GHES API base blocks both Git push and authenticated PR', async () => {
    const r = recorder();
    let prompt = '';
    const result = await runGovernedCommitFlow('organize', ['.gitignore'], ['x'], {
      workspaceRoot: approval.workspaceRoot, git: approval.wrap(fakeGit), confirm: async (m) => { prompt = m; return true; }, recordDeclined: async () => {}, now: () => '2026-10-18T00:00:00Z',
      post: r.post, token: TOKEN, apiBaseUrl: 'http://ghe.example/api/v3',
    }) as { step: string; warning?: string };
    assert.equal(r.sent.length, 0);
    assert.equal(result.step, 'committed');
    assert.match(prompt, /Publication refused: destination unverifiable \(GitHub API destination is invalid\)/);
  });
});
