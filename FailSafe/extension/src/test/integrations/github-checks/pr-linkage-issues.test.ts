// #723 iteration 11: differential tests for the units split out of pr-linkage-audit.ts. The
// expected values are the outcomes of the code before the split (the nested-ternary conclusion,
// the inline page loop and the inline truncation disclosure), enumerated case by case.

import { strict as assert } from 'assert';
import { linkageConclusion, runLinkageAudit, type LinkageFinding } from '../../../integrations/github-checks/pr-linkage-audit';
import { fetchIssueWindow, withTruncationDisclosure } from '../../../integrations/github-checks/pr-linkage-issues';

const finding = (severity: 'warn' | 'fail'): LinkageFinding => ({ kind: 'referenced-not-closed', issue: 1, severity, detail: 'd' });
const page = (count: number, start = 1) => JSON.stringify(Array.from({ length: count }, (_, i) => ({ number: start + i, state: 'open' })));
const failed = (status: number) => status < 200 || status >= 300;

suite('#723 PR-linkage units split from runLinkageAudit and auditPrLinkage', () => {
  test('linkageConclusion: fail wins over warn, warn gives neutral, nothing is success', () => {
    const cases: Array<[LinkageFinding[], string]> = [
      [[], 'success'],
      [[finding('warn')], 'neutral'],
      [[finding('fail')], 'failure'],
      [[finding('warn'), finding('fail')], 'failure'],
      [[finding('fail'), finding('warn')], 'failure'],
      [[finding('warn'), finding('warn')], 'neutral'],
    ];
    for (const [findings, want] of cases) assert.equal(linkageConclusion(findings), want, JSON.stringify(findings));
  });

  test('fetchIssueWindow: stops on a short page, separates PRs and open issues, requests pages in order', async () => {
    const urls: string[] = [];
    const body = JSON.stringify([{ number: 1, state: 'open' }, { number: 2, state: 'closed' }, { number: 3, state: 'open', pull_request: {} }]);
    const r = await fetchIssueWindow(async (url) => { urls.push(url); return { status: 200, body }; }, 'B', failed);
    assert.deepEqual(r, { ok: true, openIssues: [1], knownIssues: [1, 2], knownPrs: [3], truncated: false });
    assert.deepEqual(urls, ['B/issues?state=all&per_page=100&page=1']);
  });

  test('fetchIssueWindow: ten full pages set truncated and stop; a full page before ten continues', async () => {
    const urls: string[] = [];
    const r = await fetchIssueWindow(async (url) => { urls.push(url); return { status: 200, body: page(100, urls.length * 100) }; }, 'B', failed);
    assert.equal(r.ok && r.truncated, true);
    assert.equal(urls.length, 10);
    assert.equal(urls[9], 'B/issues?state=all&per_page=100&page=10');
    assert.equal(r.ok && r.knownIssues.length, 1000);
  });

  test('fetchIssueWindow: a non-2xx page fails with its status and requests nothing further; a malformed page throws', async () => {
    const urls: string[] = [];
    const r = await fetchIssueWindow(async (url) => {
      urls.push(url);
      return urls.length === 3 ? { status: 302, body: '' } : { status: 200, body: page(100) };
    }, 'B', failed);
    assert.deepEqual(r, { ok: false, error: 'GitHub issue fetch failed (HTTP 302).' });
    assert.equal(urls.length, 3);
    await assert.rejects(fetchIssueWindow(async () => ({ status: 200, body: '{not json' }), 'B', failed));
  });

  test('withTruncationDisclosure: unchanged when not truncated; appends the disclosure warn when truncated', () => {
    const base = [finding('fail')];
    assert.equal(withTruncationDisclosure(base, false), base);
    const out = withTruncationDisclosure(base, true);
    assert.equal(out.length, 2);
    assert.deepEqual(out[0], base[0]);
    assert.equal(out[1].kind, 'truncated-issue-list');
    assert.equal(out[1].issue, 0);
    assert.equal(out[1].severity, 'warn');
    assert.match(out[1].detail, /exceeds the 10-page fetch window/);
  });

  test('runLinkageAudit: a malformed issue page still reports the generic error, and a PR head mismatch fetches no issues', async () => {
    const opts = { owner: 'o', repo: 'r', prNumber: 7, headSha: 'abc', token: 't' };
    const pr = JSON.stringify({ body: 'Closes #1', head: { sha: 'abc' } });
    const malformed = await runLinkageAudit({ ...opts, get: async (url) => ({ status: 200, body: url.includes('/pulls/') ? pr : '{x' }) });
    assert.deepEqual(malformed, { ok: false, error: 'PR linkage audit failed (network or parse error).' });
    const urls: string[] = [];
    const moved = await runLinkageAudit({ ...opts, headSha: 'other', get: async (url) => { urls.push(url); return { status: 200, body: pr }; } });
    assert.deepEqual(moved, { ok: false, error: 'GitHub PR head does not match the authorized local HEAD' });
    assert.equal(urls.length, 1);
  });
});
