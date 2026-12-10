/**
 * governedCommit — turn a set of workspace edits (e.g. the Organize/Initialize
 * outputs) into a clean, attributed git history instead of a lingering "dirty"
 * tree. Operator-confirmed (the caller asks first); this just runs the ladder.
 *
 * Degrade-safe ladder (operator-chosen floor = "commit + push branch, skip PR"):
 *   not-a-repo  → no-op (report only)
 *   noop        → the named paths have nothing staged
 *   committed   → committed locally (no `origin` remote, or push failed)
 *   pushed      → committed + pushed a branch (no GitHub token, or PR rejected) + compare URL
 *   pr          → committed + pushed + opened a PR
 *
 * PURE wiring over an INJECTED git runner + POST transport — no `spawn`/network
 * in tests. Never throws: every failure becomes a lower rung + a `warning`.
 *
 * #532 (plan-532c LD7a, B286): the commit is bound to this run before it may be offered for
 * linking to the active intent: `commitSha` is set only when its parent is the HEAD read before
 * the commit (none when unborn), its tree is the index tree FailSafe staged (`write-tree`), its
 * message is the one FailSafe wrote (`--cleanup=verbatim`), and it is the tip of the branch.
 */

import { spawn } from 'child_process';
import { trustedGitPath } from '../shared/git/trustedGit';
import type { GitHubPostFn } from '../integrations/github-checks/github-checks-client';
import { preConsentGitOptions, type ApprovedFile } from './governedCommitSelection';
import { prepareCommit } from './governedCommitStaging';
import { publishApprovedCommit, type PublicationScope } from './governedCommitPublication';

export type GitRunner = (args: string[], cwd: string) => Promise<{ code: number; stdout: string; stderr: string }>;

export interface GovernedCommitRequest {
  workspaceRoot: string;
  /** The exact paths the feature touched — staged precisely (add -A covers deletes). */
  paths: string[];
  branch: string;
  message: string;
  base: string;     // PR base, e.g. "main"
  prTitle: string;
  prBody: string;
  /** Operator-approved exact file/blob snapshot when directory consent was expanded. */
  approvedFiles?: ApprovedFile[];
  /** #723: the exact publication the operator approved; without it (and approvedFiles) nothing is pushed. */
  approvedPublication?: PublicationScope;
}

export interface GovernedCommitDeps {
  git: GitRunner;
  post?: GitHubPostFn;
  token?: string;
  apiBaseUrl?: string;
}

export type GovernedCommitStep = 'not-a-repo' | 'noop' | 'committed' | 'pushed' | 'pr';

export interface GovernedCommitResult {
  step: GovernedCommitStep;
  branch?: string;
  commit?: string;
  /** #532 (plan-532c LD7): the full name of the commit FailSafe made, set only when its parent, tree,
   *  message and branch tip bind it to this run; otherwise unset (and `warning` says why). */
  commitSha?: string;
  /** Always credential-redacted (`https://***@host/...`) — never a fetchable URL. */
  remoteUrl?: string;
  prUrl?: string;
  compareUrl?: string;
  /** Non-fatal note explaining why the ladder stopped where it did. */
  warning?: string;
}

export { redactUrlCredentials } from './governedCommitPublication';

export async function commitPushOpenPr(
  req: GovernedCommitRequest,
  deps: GovernedCommitDeps,
): Promise<GovernedCommitResult> {
  const { git } = deps;
  const cwd = req.workspaceRoot;

  const isRepo = await git(['rev-parse', '--is-inside-work-tree'], cwd);
  if (isRepo.code !== 0 || isRepo.stdout.trim() !== 'true') return { step: 'not-a-repo' };

  const prepared = await prepareCommit(git, cwd, req);
  if ('step' in prepared) return prepared;
  const { prefix } = prepared;

  const before = await readBeforeCommit(git, cwd);
  const committed = await git(['commit', '--cleanup=verbatim', '-m', req.message], cwd);
  if (committed.code !== 0) {
    return { step: 'noop', branch: req.branch, warning: `commit failed: ${committed.stderr.trim() || 'nothing staged'}` };
  }
  const head = await git(['rev-parse', '--short', 'HEAD'], cwd);
  const commit = head.stdout.trim();
  const bound = await bindCommit(git, cwd, req, before);
  if (!('sha' in bound)) return { step: 'committed', branch: req.branch, commit, warning:
    `commit not bound to this run (${bound.reason}); no push or PR attempted` };
  // #723: publication is decided by the approved scope alone (LD1-LD6, LD10).
  return publishApprovedCommit({ git, cwd, req, deps, sha: bound.sha, commit, prefix });
}

/** A full object name: SHA-1 (40 hex) or SHA-256 (64 hex). */
const FULL_NAME = /^[0-9a-f]{40}([0-9a-f]{24})?$/;
const CHANGED_BY_HOOK = 'a commit hook or a configured trailer changed the commit';

interface BeforeCommit {
  /** HEAD before the commit; null when the branch is unborn; undefined when git could not read it (a spawn error is not unborn). */
  head: string | null | undefined;
  tree: string | undefined;
}

/** HEAD's full name; null for an unborn branch (a silent exit 1); undefined when git could not read it. */
export function headBeforeCommit(pre: { code: number; stderr: string }, preName: string): string | null | undefined {
  if (pre.code === 0 && FULL_NAME.test(preName)) return preName;
  if (pre.code === 1 && !preName && !pre.stderr.trim()) return null;
  return undefined;
}

/** #532 (plan-532c LD7a): HEAD (or unborn) and the index tree, read after staging and before the commit. */
async function readBeforeCommit(git: GitRunner, cwd: string): Promise<BeforeCommit> {
  const pre = await git(['rev-parse', '--verify', '--quiet', 'HEAD'], cwd);
  const preName = pre.stdout.trim();
  // `--verify --quiet` exits 1 with no output on an unborn branch; a runner that could not start git
  // also answers code 1, but with an error message, so only a silent exit 1 is unborn.
  const head = headBeforeCommit(pre, preName);
  const tree = await git(['write-tree'], cwd);
  const treeName = tree.stdout.trim();
  return { head, tree: tree.code === 0 && FULL_NAME.test(treeName) ? treeName : undefined };
}

/** #532 (plan-532c LD7a): the commit FailSafe made, or why it cannot be bound to this run. */
async function bindCommit(
  git: GitRunner, cwd: string, req: GovernedCommitRequest, before: BeforeCommit,
): Promise<{ sha: string } | { reason: string }> {
  if (before.head === undefined) return { reason: 'git could not read HEAD before the commit' };
  if (!before.tree) return { reason: 'git could not read the staged tree before the commit' };
  const sha = (await git(['rev-parse', '--verify', 'HEAD'], cwd)).stdout.trim();
  if (!FULL_NAME.test(sha)) return { reason: 'the commit name is not a full commit name' };
  const log = await git(['log', '-1', '--format=%T%x00%P%x00%B', sha], cwd);
  if (log.code !== 0) return { reason: 'git could not read the commit' };
  const [tree = '', parents = '', ...rest] = log.stdout.split('\u0000');
  const message = rest.join('\u0000');
  const expectedParents = before.head ? [before.head] : [];
  const actualParents = parents.trim() ? parents.trim().split(/\s+/) : [];
  if (actualParents.join(' ') !== expectedParents.join(' ')) return { reason: 'its parent is not the HEAD recorded before the commit' };
  if (tree.trim() !== before.tree) return { reason: `its tree differs from what FailSafe staged; ${CHANGED_BY_HOOK}` };
  if (message !== `${req.message}\n` && message !== `${req.message}\n\n`) {
    return { reason: `its message differs from the one FailSafe wrote; ${CHANGED_BY_HOOK}` };
  }
  const tip = await git(['rev-parse', '--verify', '--quiet', `refs/heads/${req.branch}`], cwd);
  if (tip.code !== 0 || tip.stdout.trim() !== sha) return { reason: `it is not the tip of ${req.branch}` };
  return { sha };
}

/** Production git runner — trusted absolute git, `spawn` (shell:false), never throws (non-zero → {code}). */
export const defaultGitRunner: GitRunner = (args, cwd) =>
  new Promise((resolve) => {
    let exe: string;
    try { exe = trustedGitPath(cwd); } catch (e) { resolve({ code: 1, stdout: '', stderr: String(e) }); return; }
    const child = spawn(exe, args, { cwd, shell: false, windowsHide: true }); // nosemgrep: javascript.lang.security.detect-child-process.detect-child-process -- the trusted resolver's validated absolute git path, argv array, no shell
    let stdout = '';
    let stderr = '';
    child.stdout.on('data', (c) => { stdout += String(c); });
    child.stderr.on('data', (c) => { stderr += String(c); });
    child.on('error', (e) => resolve({ code: 1, stdout, stderr: stderr || String(e) }));
    child.on('close', (code) => resolve({ code: code ?? 1, stdout, stderr }));
  });

/**
 * Changed paths inside the workspace, relative to it, for the before/after diff
 * that precedes the governed-commit offer. This runs before consent, so it uses
 * the pre-consent options (no fsmonitor hook, no filter, no index write), NUL
 * framing (no octal-quoted names) and a `.` pathspec, and strips the repository
 * prefix so a nested workspace never names a same-named file elsewhere.
 * Submodules are not inspected. Any failure yields [] (no offer).
 */
export async function statusPaths(git: GitRunner, cwd: string): Promise<string[]> {
  const guard = await preConsentGitOptions(git, cwd);
  if (!guard) return [];
  const scope = await git([...guard, 'rev-parse', '--show-prefix'], cwd);
  if (scope.code !== 0) return [];
  const prefix = scope.stdout.replace(/\r?\n$/, '');
  const res = await git([...guard, 'status', '--porcelain=v1', '-z', '--ignore-submodules=all', '--', '.'], cwd);
  if (res.code !== 0 || res.stdout.length > 256 * 1024 ||
    (res.stdout.length > 0 && !res.stdout.endsWith('\0'))) return [];
  const records = res.stdout ? res.stdout.slice(0, -1).split('\0') : [];
  const paths: string[] = [];
  for (let i = 0; i < records.length; i++) {
    const state = records[i].slice(0, 2);
    const name = records[i].slice(3);
    // In -z porcelain v1 a rename or copy is followed by its source path.
    if (state.includes('R') || state.includes('C')) i++;
    if (name.length > prefix.length && name.startsWith(prefix)) paths.push(name.slice(prefix.length));
  }
  return paths;
}
