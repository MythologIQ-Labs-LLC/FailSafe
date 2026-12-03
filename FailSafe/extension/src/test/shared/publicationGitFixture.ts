/**
 * #723 real-Git publication fixture: an isolated Git environment, a disposable
 * worktree with a local bare remote, and the red baseline (the 1ce100c4 push)
 * that the guard suites run against with FAILSAFE_PUBLICATION_BASELINE=1.
 * Test-only (LD13): no production module imports this file. No network.
 */
import * as fs from 'fs';
import * as os from 'os';
import * as path from 'path';
import { spawnSync } from 'child_process';
import * as publication from '../../extension/governedCommitPublication';
import type { PublicationScope } from '../../extension/governedCommitPublication';
import type { GitRunner } from '../../extension/governedCommit';

export const GITHUB_URL = 'https://github.com/acme/repo.git';
export type Guard = Pick<typeof publication,
  'validScopeShape' | 'verifyPublishableCommit' | 'verifyRemoteRefs' | 'verifyDestination' | 'pushCreateOnly'>;

let globalDir = '';
const env: Record<string, string | undefined> = {};

/** Call from suiteSetup: Git for Windows cannot open os.devNull as config, so use an empty file. */
export function setupGitEnv(): void {
  globalDir = fs.mkdtempSync(path.join(os.tmpdir(), 'failsafe-723-global-'));
  const globalFile = path.join(globalDir, 'gitconfig');
  fs.writeFileSync(globalFile, '');
  Object.assign(env, process.env, {
    GIT_CONFIG_NOSYSTEM: '1', GIT_CONFIG_GLOBAL: globalFile, GIT_TERMINAL_PROMPT: '0',
    GIT_AUTHOR_NAME: 'FailSafe Test', GIT_AUTHOR_EMAIL: 'test@example.invalid',
    GIT_COMMITTER_NAME: 'FailSafe Test', GIT_COMMITTER_EMAIL: 'test@example.invalid',
    GIT_AUTHOR_DATE: '2026-12-03T12:00:00Z', GIT_COMMITTER_DATE: '2026-12-03T12:00:00Z',
  });
}

/** Call from suiteTeardown. */
export function teardownGitEnv(): void {
  if (globalDir) fs.rmSync(globalDir, { recursive: true, force: true });
}

export function runGit(cwd: string, args: string[]) {
  const result = spawnSync('git', args, { cwd, env, encoding: 'utf8' });
  return { code: result.status ?? 1, stdout: result.stdout || '', stderr: result.stderr || '' };
}

/** Real Git, or throw: for fixture setup steps that must succeed. */
export function mustGit(cwd: string, args: string[]): string {
  const result = runGit(cwd, args);
  if (result.code !== 0) throw new Error(`git ${args.join(' ')} failed: ${result.stderr}`);
  return result.stdout.trim();
}

export const runner: GitRunner = async (args, cwd) => runGit(cwd, args);

export interface PublicationFixture { root: string; work: string; bare: string; baseSha: string; }

/** A worktree on `main` whose single commit is published to a local bare remote. */
export function createFixture(): PublicationFixture {
  const root = fs.realpathSync.native(fs.mkdtempSync(path.join(os.tmpdir(), 'failsafe-723-pub-')));
  const bare = path.join(root, 'remote.git').replace(/\\/g, '/');
  const work = path.join(root, 'work');
  mustGit(root, ['init', '-q', '--bare', '-b', 'main', bare]);
  fs.mkdirSync(work);
  mustGit(work, ['init', '-q', '-b', 'main']);
  commitFile(work, 'README.md', 'base\n', 'base');
  mustGit(work, ['remote', 'add', 'origin', bare]);
  mustGit(work, ['push', '-q', 'origin', 'main']);
  return { root, work, bare, baseSha: mustGit(work, ['rev-parse', 'refs/remotes/origin/main']) };
}

export function removeFixture(fx: PublicationFixture): void {
  fs.rmSync(fx.root, { recursive: true, force: true });
}

/** Write, stage and commit one file; returns the new commit's full name. */
export function commitFile(cwd: string, file: string, content: string, message: string): string {
  const absolute = path.join(cwd, file);
  fs.mkdirSync(path.dirname(absolute), { recursive: true });
  fs.writeFileSync(absolute, content);
  mustGit(cwd, ['add', '--', file]);
  mustGit(cwd, ['commit', '-q', '-m', message]);
  return mustGit(cwd, ['rev-parse', 'HEAD']);
}

export const remoteTree = (bare: string, ref: string): string[] =>
  mustGit(bare, ['ls-tree', '-r', '--name-only', ref]).split('\n').filter(Boolean);

/** Remote refs as `refname -> sha`. */
export function remoteRefs(bare: string): Map<string, string> {
  const listed = mustGit(bare, ['for-each-ref', '--format=%(refname) %(objectname)']);
  return new Map(listed.split('\n').filter(Boolean).map(line => line.split(' ') as [string, string]));
}

export const remoteTags = (bare: string): string[] => [...remoteRefs(bare).keys()].filter(ref => ref.startsWith('refs/tags/'));

/** Commit on the remote base without touching the worktree; returns its name. */
export function advanceRemoteRef(fx: PublicationFixture, ref: string, parent: string): string {
  const created = mustGit(fx.work, ['commit-tree', `${parent}^{tree}`, '-p', parent, '-m', 'concurrent']);
  mustGit(fx.work, ['push', '-q', '--force', 'origin', `${created}:${ref}`]);
  return created;
}

/**
 * Real Git with one declared seam: `remote get-url` output naming the bare
 * remote reads as a GitHub URL (bindGitRemote refuses file URLs). All object
 * and ref traffic stays real. Every argv is appended to `log`.
 */
export function githubShimRunner(bare: string, log: string[][] = []): GitRunner {
  return async (args, cwd) => {
    log.push(args);
    const result = runGit(cwd, args);
    if (args[0] !== 'remote' || args[1] !== 'get-url') return result;
    const stdout = result.stdout.split('\n').map(line => (line.trim() === bare ? GITHUB_URL : line)).join('\n');
    return { ...result, stdout };
  };
}

export function scopeFor(fx: PublicationFixture, branch: string, baseSha = fx.baseSha): PublicationScope {
  return Object.freeze({ remoteUrl: GITHUB_URL, pushUrl: GITHUB_URL, repository: 'github.com/acme/repo',
    baseRef: 'main', baseSha, branch });
}

/** The red baseline: no check exists at 1ce100c4, and the push names the branch. */
export const baselineGuard: Guard = {
  validScopeShape: () => ({ ok: true }),
  verifyPublishableCommit: async () => ({ ok: true }),
  verifyRemoteRefs: async () => ({ ok: true }),
  verifyDestination: async () => ({ ok: true }),
  pushCreateOnly: async (git, cwd, scope) => {
    const pushed = await git(['push', '-u', 'origin', scope.branch], cwd);
    return pushed.code === 0 ? { ok: true } : { ok: false, reason: 'push failed' };
  },
};

/** The module, or the red baseline when this one process sets FAILSAFE_PUBLICATION_BASELINE=1. */
export function guardUnderTest(): Guard {
  return process.env.FAILSAFE_PUBLICATION_BASELINE === '1' ? baselineGuard : publication;
}
