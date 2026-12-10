/**
 * pull-request-response — maps GitHub's answer to `POST /repos/{owner}/{repo}/pulls`
 * onto a CreatePullRequestResult. Split unchanged from `createPullRequest` (#723):
 * the same status checks in the same order; a malformed 2xx body is tolerated.
 * Pure: no network, no token.
 */

import type { CreatePullRequestResult } from './github-checks-client';

export function interpretPullRequestResponse(res: { status: number; body: string }): CreatePullRequestResult {
  if (res.status === 401 || res.status === 403) {
    return { ok: false, status: res.status, error: 'GitHub auth failed — check the token / pull-request write permission.' };
  }
  if (res.status === 422) {
    // 422 also fires when a PR for this head already exists — not a hard failure.
    return { ok: false, status: 422, error: 'GitHub rejected the PR (422) — branch may be unpushed or a PR already exists for it.' };
  }
  if (res.status < 200 || res.status >= 300) {
    return { ok: false, status: res.status, error: `GitHub returned HTTP ${res.status}.` };
  }
  let prUrl: string | undefined;
  let num: number | undefined;
  try { const j = JSON.parse(res.body); if (j && typeof j.html_url === 'string') prUrl = j.html_url; if (j && typeof j.number === 'number') num = j.number; } catch { /* tolerate */ }
  return { ok: true, status: res.status, url: prUrl, number: num };
}
