/**
 * pr-linkage-issues — the repository issue window behind the PR-linkage audit (#154).
 * Split unchanged from `runLinkageAudit` (#723): same request order, page cap,
 * failure results and truncation disclosure. Network only through the caller's `get`.
 */

import type { LinkageFinding } from './pr-linkage-audit';

type IssueGet = (url: string) => Promise<{ status: number; body: string }>;

export type IssueWindowResult =
  | { ok: true; openIssues: number[]; knownIssues: number[]; knownPrs: number[]; truncated: boolean }
  | { ok: false; error: string };

/**
 * #241 Tranche C D-3 (FX914): paginate the issue set (per_page=100 returned only
 * page 1, producing FALSE 'already closed' findings for open issues past it).
 * Capped at 10 pages; a full final page sets `truncated` for the disclosure.
 *
 * #241 F-7: fetch state=all (not just open) so `knownIssues` can be populated.
 * Without it, `auditPrLinkage`'s fail-severity "closes a nonexistent issue"
 * branch is unreachable. #374: keep the PR numbers the filter removes, so a
 * close-reference to a PR gets an accurate detail, not "does not exist".
 */
export async function fetchIssueWindow(
  get: IssueGet, base: string, failed: (status: number) => boolean,
): Promise<IssueWindowResult> {
  const openIssues: number[] = [];
  const knownIssues: number[] = [];
  const knownPrs: number[] = [];
  let truncated = false;
  for (let page = 1; page <= 10; page++) {
    const issRes = await get(`${base}/issues?state=all&per_page=100&page=${page}`);
    if (failed(issRes.status)) return { ok: false, error: `GitHub issue fetch failed (HTTP ${issRes.status}).` };
    const issues = JSON.parse(issRes.body || '[]') as Array<{ number: number; state?: string; pull_request?: unknown }>;
    const realIssues = issues.filter((i) => !i.pull_request);
    openIssues.push(...realIssues.filter((i) => i.state === 'open').map((i) => i.number));
    knownIssues.push(...realIssues.map((i) => i.number));
    knownPrs.push(...issues.filter((i) => i.pull_request).map((i) => i.number));
    if (issues.length < 100) break;
    if (page === 10) truncated = true;
  }
  return { ok: true, openIssues, knownIssues, knownPrs, truncated };
}

/** #241C (FX914): a full 10th page means the issue set was truncated. DISCLOSE it instead of claiming completeness. */
export function withTruncationDisclosure(findings: LinkageFinding[], truncated: boolean): LinkageFinding[] {
  if (!truncated) return findings;
  return [
    ...findings,
    {
      kind: 'truncated-issue-list' as const,
      issue: 0,
      severity: 'warn' as const,
      detail:
        'Issue+PR set exceeds the 10-page fetch window (1000 items; PRs count toward it) — staleness/existence checks may be incomplete; unverifiable references are reported as warns, not fails.',
    },
  ];
}
