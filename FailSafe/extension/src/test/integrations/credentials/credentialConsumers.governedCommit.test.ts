// FX965 (#482): the governed commit's PR step takes the stored GitHub token through the credential
// gate; a plain-text token skips the PR step and the commit is still made (#723: moved unchanged from
// credentialConsumers.test.ts; the mocked Git runner is lifted out of the test body).

import { strict as assert } from 'assert';
import { governedCommitConnection, moveMessage } from '../../../integrations/credentials/credentialGates';
import { governedCommitPrStep, runGovernedCommitFlow } from '../../../extension/governedCommitFlow';
import type { GitRunner } from '../../../extension/governedCommit';
import { createApprovalFixture } from '../../shared/governedCommitApprovalFixture';
import { h, TOKEN, type H } from './consumerHarness';

/** The local Git a one-file organize commit reads: bound HEAD, tree, message and branch tip, and a GitHub origin. */
const git: GitRunner = async (a) => {
  if (a[0] === 'rev-parse' && a.includes('--is-inside-work-tree')) return { code: 0, stdout: 'true', stderr: '' };
  const bindingOp = a.join(' ');
  if (bindingOp === 'rev-parse --verify --quiet HEAD') return { code: 0, stdout: 'a'.repeat(40), stderr: '' };
  if (bindingOp === 'rev-parse --verify HEAD') return { code: 0, stdout: 'b'.repeat(40), stderr: '' };
  if (bindingOp.startsWith('rev-parse --verify --quiet refs/heads/')) return { code: 0, stdout: 'b'.repeat(40), stderr: '' };
  if (bindingOp === 'write-tree') return { code: 0, stdout: '7'.repeat(40), stderr: '' };
  if (a[0] === 'log') return { code: 0, stdout: '7'.repeat(40) + '\0' + 'a'.repeat(40) + '\0' + "chore(organize): apply 1 workspace change(s)\n\n- x" + '\n', stderr: '' };
  if (a[0] === 'rev-parse') return { code: 0, stdout: 'abc1234', stderr: '' };
  if (a[0] === 'status') return { code: 0, stdout: ' M .gitignore\n', stderr: '' };
  if (a[0] === 'symbolic-ref') return { code: 0, stdout: 'fix/organize-20261015000000', stderr: '' };
  if (a[0] === 'remote') return { code: 0, stdout: 'https://github.com/o/r.git', stderr: '' };
  return { code: 0, stdout: '', stderr: '' };
};

suite('integration consumers (FX965 #482)', () => {
  const approval = createApprovalFixture(['.gitignore']);
  suiteTeardown(() => approval.cleanup());
  test('governed commit: a stored token reaches the PR creator; plain text only -> PR step skipped, commit still made', async () => {
    const run = async (x: H) => {
      const auth: string[] = [];
      const commits: string[][] = [];
      const r = await runGovernedCommitFlow('organize', ['.gitignore'], ['x'], {
        workspaceRoot: approval.workspaceRoot, confirm: async () => true, recordDeclined: async () => {}, now: () => '2026-10-15T00:00:00Z',
        git: approval.wrap(async (a, cwd) => { if (a[0] === 'commit') commits.push(a); return git(a, cwd); }),
        ...governedCommitPrStep(governedCommitConnection(x.creds, x.endpoints, x.ui), async (_u, headers) => {
          auth.push(String(headers.Authorization));
          return { status: 201, body: '{"html_url":"https://github.com/o/r/pull/1"}' };
        }),
      });
      return { step: (r as { step: string }).step, auth, commits: commits.length };
    };

    const stored = await h();
    await stored.creds.set('github.token', 'user', TOKEN);
    const a = await run(stored);
    assert.equal(a.step, 'pr');
    assert.ok(a.auth[0].includes(TOKEN));

    const plain = await h();
    plain.config.set('failsafe.integrations.github.token', 'user', TOKEN);
    const b = await run(plain);
    assert.notEqual(b.step, 'pr');
    assert.equal(b.commits, 1, 'the commit is still made');
    assert.deepEqual(b.auth, []);
    assert.deepEqual(plain.ui.warnings, [moveMessage('GitHub')]);
  });
});
