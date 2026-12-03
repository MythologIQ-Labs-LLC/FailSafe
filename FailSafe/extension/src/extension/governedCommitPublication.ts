/**
 * governedCommitPublication (#723): exact-base, immutable-SHA, create-only publication. Only the
 * commit FailSafe made, whose sole parent is the approved remote base and whose base-relative paths
 * equal the approved files, is pushed by SHA to a branch absent from the remote. The scope is created
 * before consent and re-validated here (a direct caller can construct one). Not atomic against
 * concurrent Git config, hooks or remote writers; every refusal leaves the local commit in place.
 */
import { createPullRequest } from '../integrations/github-checks/github-checks-client';
import { parseRepoSlug } from '../integrations/github-checks/github-checks-map';
import { inspectPushBinding } from './githubPushBinding';
import type { GitRunner, GovernedCommitDeps, GovernedCommitRequest, GovernedCommitResult } from './governedCommit';

export interface PublicationScope {
  readonly remoteUrl: string; readonly pushUrl: string; readonly repository: string;
  readonly baseRef: string; readonly baseSha: string; readonly branch: string;
}
export type ScopeCheck = { ok: true } | { ok: false; reason: string };

const FULL_NAME = /^[0-9a-f]{40}([0-9a-f]{24})?$/;
const NO_REPLACE = '--no-replace-objects';
/** Bounds: diff-tree output, changed paths (as the selection manifest), ls-remote output. */
const MAX_DIFF_BYTES = 256 * 1024, MAX_PATHS = 64, MAX_REFS_BYTES = 4096;
const PASS: ScopeCheck = { ok: true };
const fail = (reason: string): ScopeCheck => ({ ok: false, reason });

export function compareUrl(remoteUrl: string, base: string, head: string): string | undefined {
  const slug = parseRepoSlug(remoteUrl);
  return slug ? `https://github.com/${slug.owner}/${slug.repo}/compare/${base}...${head}` : undefined;
}

/**
 * Strip http(s) userinfo (`https://user:pw@host` -> `https://***@host`) at our own boundary: `git remote
 * get-url` returns it verbatim. ssh `git@host` is a username, not a credential. Greedy to the LAST `@`
 * before the path (#349), as curl/git parse userinfo; a path `@` stays safe.
 */
export function redactUrlCredentials(text: string): string {
  return text.replace(/(https?:\/\/)[^/\s]+@/gi, '$1***@');
}

/** LD11: the pure shape checks; `check-ref-format` is run by the async callers. */
export function validScopeShape(scope: PublicationScope, branch: string, base: string): ScopeCheck {
  if (!scope || typeof scope !== 'object') return fail('no approved publication scope');
  if (typeof scope.baseSha !== 'string' || !FULL_NAME.test(scope.baseSha)) return fail('approved base is not a full commit name');
  if (!scope.baseRef || !scope.branch || scope.baseRef === scope.branch) return fail('invalid base or branch name');
  if (scope.branch !== branch || scope.baseRef !== base) return fail('publication scope does not match the requested branch and base');
  if (!scope.remoteUrl || !scope.pushUrl) return fail('publication destination is missing');
  return PASS;
}

/** The parents in a raw commit object's header (stops at the first blank line). */
function commitParents(raw: string): string[] {
  const header = raw.split('\n\n', 1)[0];
  return header.split('\n').filter(line => line.startsWith('parent ')).map(line => line.slice('parent '.length).trim());
}

/** LD3: the NUL-framed changed-path list must equal the approved repository paths as a set. */
function samePathSet(stdout: string, repoPaths: string[]): ScopeCheck {
  if (stdout.length > MAX_DIFF_BYTES || (stdout.length > 0 && !stdout.endsWith('\0'))) {
    return fail('changed paths could not be read completely');
  }
  const records = stdout ? stdout.slice(0, -1).split('\0') : [];
  const changed = new Set(records);
  if (records.some(record => !record) || changed.size !== records.length) return fail('changed path list is ambiguous');
  if (changed.size > MAX_PATHS) return fail('more than 64 changed paths');
  const extra = records.find(record => !repoPaths.includes(record));
  if (extra !== undefined) return fail(`unapproved path ${extra} in the commit`);
  if (repoPaths.some(approved => !changed.has(approved))) return fail('an approved path is missing from the commit');
  return PASS;
}

/** LD2 + LD3: one commit object whose only parent is the approved base, with exactly the approved paths. */
export async function verifyPublishableCommit(
  git: GitRunner, cwd: string, scope: PublicationScope, sha: string, repoPaths: string[],
): Promise<ScopeCheck> {
  if (!FULL_NAME.test(sha)) return fail('commit is not a full commit name');
  if (repoPaths.length === 0 || repoPaths.some(p => !p) || new Set(repoPaths).size !== repoPaths.length) {
    return fail('approved paths are empty or duplicated');
  }
  const type = await git([NO_REPLACE, 'cat-file', '-t', sha], cwd);
  if (type.code !== 0 || type.stdout.trim() !== 'commit') return fail('object to publish is not a commit');
  const raw = await git([NO_REPLACE, 'cat-file', 'commit', sha], cwd);
  if (raw.code !== 0) return fail('commit to publish could not be read');
  const parents = commitParents(raw.stdout.replace(/\r\n/g, '\n'));
  if (parents.length !== 1 || parents[0] !== scope.baseSha) {
    return fail(`its parent (${parents.join(' ') || 'none'}) is not the approved base ${scope.baseSha}`);
  }
  const diff = await git([NO_REPLACE, 'diff-tree', '--no-commit-id', '-r', '--no-renames', '--no-ext-diff', '--no-textconv',
    '--ignore-submodules=none', '--name-only', '-z', scope.baseSha, sha, '--'], cwd);
  if (diff.code !== 0) return fail('changed paths could not be read');
  return samePathSet(diff.stdout, repoPaths);
}

/** LD5: exact `refs/heads/<name>` lines only; tail-matching decoys are discarded. */
function exactRefs(stdout: string, names: string[]): Map<string, string> | null {
  const found = new Map<string, string>();
  for (const line of stdout.split('\n').map(l => l.replace(/\r$/, '')).filter(Boolean)) {
    const match = /^([0-9a-f]{40}(?:[0-9a-f]{24})?)\t(\S+)$/.exec(line);
    if (!match) return null;
    if (!names.includes(match[2])) continue;
    if (found.has(match[2])) return null;
    found.set(match[2], match[1]);
  }
  return found;
}

/** LD5: the remote base equals the approved SHA; the branch is absent (null) or equals `branchSha`. */
export async function verifyRemoteRefs(
  git: GitRunner, cwd: string, scope: PublicationScope, branchSha: string | null,
): Promise<ScopeCheck> {
  const baseName = `refs/heads/${scope.baseRef}`;
  const branchName = `refs/heads/${scope.branch}`;
  const listed = await git(['ls-remote', '--refs', 'origin', baseName, branchName], cwd);
  if (listed.code !== 0 || listed.stdout.length > MAX_REFS_BYTES) return fail('remote refs could not be read');
  const refs = exactRefs(listed.stdout, [baseName, branchName]);
  if (!refs) return fail('remote refs were malformed or ambiguous');
  if (refs.get(baseName) !== scope.baseSha) return fail('remote base moved or is missing');
  if (branchSha === null && refs.has(branchName)) return fail('target branch already exists on the remote');
  if (branchSha !== null && refs.get(branchName) !== branchSha) return fail('remote branch is not the pushed commit');
  return PASS;
}

/** LD6: fetch URL and effective push URL still equal the approved destination. */
export async function verifyDestination(
  git: GitRunner, cwd: string, scope: PublicationScope, apiBaseUrl?: string,
): Promise<ScopeCheck> {
  const remote = await git(['remote', 'get-url', 'origin'], cwd);
  if (remote.code !== 0 || remote.stdout.trim() !== scope.remoteUrl) return fail('Git origin is unreadable or changed after approval');
  const binding = await inspectPushBinding(git, cwd, scope.remoteUrl, apiBaseUrl);
  if (!binding.ok) return fail(binding.error);
  if (binding.pushUrl !== scope.pushUrl) return fail('Git push destination changed after approval');
  return PASS;
}

/** LD4: the approved SHA, to a create-only ref, no tags, no submodules, no upstream. */
export async function pushCreateOnly(
  git: GitRunner, cwd: string, scope: PublicationScope, sha: string,
): Promise<ScopeCheck> {
  const ref = `refs/heads/${scope.branch}`;
  const pushed = await git([NO_REPLACE, 'push', '--porcelain', '--no-follow-tags', '--recurse-submodules=no',
    `--force-with-lease=${ref}:`, 'origin', `${sha}:${ref}`], cwd);
  if (pushed.code === 0) return PASS;
  return fail(`push failed: ${redactUrlCredentials(pushed.stderr.trim())}`);
}

export type ScopeRead = { label: string; scope?: PublicationScope };
type ScopeWant = { branch: string; base: string; apiBaseUrl?: string; prTokenConfigured: boolean };
const refusedRead = (reason: string): ScopeRead =>
  ({ label: ` Publication refused: ${reason}. Yes commits locally only; nothing is pushed.` });

async function fullName(git: GitRunner, cwd: string, ref: string): Promise<string | null> {
  const read = await git([NO_REPLACE, 'rev-parse', '--verify', '--quiet', ref], cwd);
  const name = read.stdout.trim();
  return read.code === 0 && FULL_NAME.test(name) ? name : null;
}

async function refNamesValid(git: GitRunner, cwd: string, base: string, branch: string): Promise<ScopeCheck> {
  if (!base || !branch || base === branch) return fail('invalid base or branch name');
  for (const name of [base, branch]) {
    if ((await git(['check-ref-format', `refs/heads/${name}`], cwd)).code !== 0) return fail('invalid base or branch name');
  }
  return PASS;
}

function scopeLabel(scope: PublicationScope, apiOrigin: string): string {
  return ` Git push destination: ${redactUrlCredentials(scope.pushUrl)}. Repository: ${scope.repository}.` +
    ` Base: ${scope.baseRef} at ${scope.baseSha} (local tracking ref, verified against the remote after you approve;` +
    ` FailSafe does not fetch). New branch: ${scope.branch}; pushes only the new commit, create-only.` +
    (apiOrigin ? ` Authenticated PR API: ${apiOrigin}.` : '');
}

/** LD7 + LD8: local commands only (no fetch, ls-remote or push); a scope only when every check passes. */
async function readScope(git: GitRunner, cwd: string, want: ScopeWant): Promise<ScopeRead> {
  const remote = await git(['remote', 'get-url', 'origin'], cwd);
  const remoteUrl = remote.stdout.trim();
  if (remote.code !== 0 || !remoteUrl) return refusedRead('destination unverifiable');
  const binding = await inspectPushBinding(git, cwd, remoteUrl, want.apiBaseUrl);
  if (!binding.ok) return refusedRead(`destination unverifiable (${binding.error})`);
  const names = await refNamesValid(git, cwd, want.base, want.branch);
  if (!names.ok) return refusedRead(names.reason);
  const baseSha = await fullName(git, cwd, `refs/remotes/origin/${want.base}`);
  if (!baseSha) return refusedRead(`tracking ref refs/remotes/origin/${want.base} missing or not a full name`);
  if (await fullName(git, cwd, 'HEAD') !== baseSha) {
    return refusedRead(`HEAD is not the base (local history not on origin/${want.base}, or unborn)`);
  }
  const existing = await git([NO_REPLACE, 'rev-parse', '--verify', '--quiet', `refs/heads/${want.branch}`], cwd);
  if (existing.code !== 1 || existing.stdout.trim() || existing.stderr.trim()) {
    return refusedRead(`target branch ${want.branch} exists locally`);
  }
  const id = binding.identity;
  const scope: PublicationScope = Object.freeze({ remoteUrl, pushUrl: binding.pushUrl,
    repository: `${id.host}/${id.owner}/${id.repo}`, baseRef: want.base, baseSha, branch: want.branch });
  return { scope, label: scopeLabel(scope, want.prTokenConfigured ? binding.apiOrigin : '') };
}

export async function readPublicationScope(git: GitRunner, cwd: string, want: ScopeWant): Promise<ScopeRead> {
  try { return await readScope(git, cwd, want); } catch { return refusedRead('destination unverifiable'); }
}

type PublishInput = {
  git: GitRunner; cwd: string; req: GovernedCommitRequest; deps: GovernedCommitDeps;
  sha: string; commit: string; prefix: string;
};

async function firstRefusal(checks: Array<() => ScopeCheck | Promise<ScopeCheck>>): Promise<ScopeCheck> {
  for (const check of checks) { const result = await check(); if (!result.ok) return result; }
  return PASS;
}

/** LD1 + LD5 + LD6 + LD10: every check before the push; any refusal keeps the commit local. */
export async function publishApprovedCommit(input: PublishInput): Promise<GovernedCommitResult> {
  const { git, cwd, req, deps, sha, commit, prefix } = input;
  const local = { step: 'committed' as const, branch: req.branch, commit, commitSha: sha };
  const scope = req.approvedPublication;
  if (!scope || !req.approvedFiles) {
    return { ...local, warning: 'no approved publication scope; committed locally only, nothing pushed' };
  }
  const remoteUrl = redactUrlCredentials(String(scope.remoteUrl));
  const repoPaths = req.approvedFiles.map(file => prefix + file.path);
  const ready = await firstRefusal([
    () => validScopeShape(scope, req.branch, req.base),
    () => refNamesValid(git, cwd, scope.baseRef, scope.branch),
    () => verifyPublishableCommit(git, cwd, scope, sha, repoPaths),
    () => verifyDestination(git, cwd, scope, deps.apiBaseUrl),
    () => verifyRemoteRefs(git, cwd, scope, null),
    () => verifyDestination(git, cwd, scope, deps.apiBaseUrl),
    () => pushCreateOnly(git, cwd, scope, sha),
  ]);
  if (!ready.ok) return { ...local, remoteUrl, warning: `${ready.reason}; committed locally only, nothing pushed` };
  return openPullRequest(input, scope, remoteUrl);
}

/** After the push: no token means push only; otherwise destination and remote refs again, then the PR. */
async function openPullRequest(input: PublishInput, scope: PublicationScope, remoteUrl: string): Promise<GovernedCommitResult> {
  const { git, cwd, req, deps, sha, commit } = input;
  const compare = compareUrl(scope.remoteUrl, scope.baseRef, scope.branch);
  const pushed = (warning: string): GovernedCommitResult =>
    ({ step: 'pushed', branch: req.branch, commit, commitSha: sha, remoteUrl, compareUrl: compare, warning });
  if (!deps.post || !deps.token || !deps.token.trim()) return pushed('no GitHub token — branch pushed; open the PR manually');
  const after = await firstRefusal([
    () => verifyDestination(git, cwd, scope, deps.apiBaseUrl),
    () => verifyRemoteRefs(git, cwd, scope, sha),
  ]);
  if (!after.ok) return pushed(`${after.reason}; authenticated PR refused`);
  const pr = await createPullRequest({ token: deps.token, apiBaseUrl: deps.apiBaseUrl, remoteUrl: scope.remoteUrl,
    head: scope.branch, base: scope.baseRef, title: req.prTitle, body: req.prBody }, deps.post);
  if (pr.ok && pr.url) {
    return { step: 'pr', branch: req.branch, commit, commitSha: sha, remoteUrl, prUrl: pr.url, compareUrl: compare };
  }
  return pushed(pr.error || 'PR not created — open it manually');
}
