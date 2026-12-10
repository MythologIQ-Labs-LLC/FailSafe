// #723 iteration 11: differential tests for interpretPullRequestResponse, split from createPullRequest.
// The expected results are what createPullRequest returned for each response before the split.

import { strict as assert } from 'assert';
import { createPullRequest } from '../../../integrations/github-checks/github-checks-client';
import { interpretPullRequestResponse } from '../../../integrations/github-checks/pull-request-response';

const AUTH = 'GitHub auth failed — check the token / pull-request write permission.';
const REJECTED = 'GitHub rejected the PR (422) — branch may be unpushed or a PR already exists for it.';

suite('#723 pull-request response mapping split from createPullRequest', () => {
  test('401 and 403 are auth failures; 422 is a rejection; other non-2xx (3xx included) report the status', () => {
    assert.deepEqual(interpretPullRequestResponse({ status: 401, body: '' }), { ok: false, status: 401, error: AUTH });
    assert.deepEqual(interpretPullRequestResponse({ status: 403, body: '' }), { ok: false, status: 403, error: AUTH });
    assert.deepEqual(interpretPullRequestResponse({ status: 422, body: '' }), { ok: false, status: 422, error: REJECTED });
    for (const status of [199, 302, 404, 500]) {
      assert.deepEqual(interpretPullRequestResponse({ status, body: '{}' }), { ok: false, status, error: `GitHub returned HTTP ${status}.` });
    }
  });

  test('a 2xx reads html_url and number when they have the right types and tolerates a malformed body', () => {
    assert.deepEqual(interpretPullRequestResponse({ status: 201, body: '{"html_url":"https://x/pull/9","number":9}' }),
      { ok: true, status: 201, url: 'https://x/pull/9', number: 9 });
    assert.deepEqual(interpretPullRequestResponse({ status: 200, body: '{"html_url":9,"number":"9"}' }),
      { ok: true, status: 200, url: undefined, number: undefined });
    assert.deepEqual(interpretPullRequestResponse({ status: 201, body: 'not json' }),
      { ok: true, status: 201, url: undefined, number: undefined });
    assert.deepEqual(interpretPullRequestResponse({ status: 201, body: 'null' }),
      { ok: true, status: 201, url: undefined, number: undefined });
  });

  test('createPullRequest returns the mapped response and still maps a thrown transport error', async () => {
    const opts = { token: 't', remoteUrl: 'https://github.com/o/r.git', title: 'T', head: 'h', base: 'main', body: 'b' };
    assert.deepEqual(await createPullRequest(opts, async () => ({ status: 422, body: '' })), { ok: false, status: 422, error: REJECTED });
    assert.deepEqual(await createPullRequest(opts, async () => { throw new Error('reset'); }), { ok: false, error: 'reset' });
  });
});
