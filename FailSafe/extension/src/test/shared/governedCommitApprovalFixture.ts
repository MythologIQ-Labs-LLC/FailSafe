/**
 * Test-only content-bound approval fixtures for mocked Git transport tests.
 * No production module imports this. Real Git approval/security tests remain
 * authoritative for filesystem behavior and negative content-race coverage.
 */
import * as crypto from 'crypto';
import * as fs from 'fs';
import * as os from 'os';
import * as path from 'path';
import type { GitRunner } from '../../extension/governedCommit';
import type { PublicationScope } from '../../extension/governedCommitPublication';
import type { ApprovedFile } from '../../extension/governedCommitSelection';

const ok = (stdout = '') => ({ code: 0, stdout, stderr: '' });
const refused = () => ({ code: 1, stdout: '', stderr: 'fixture file unavailable' });
const literalPaths = (args: string[]): string[] => {
  const separator = args.indexOf('--');
  return separator < 0 ? [] : args.slice(separator + 1)
    .filter(item => item.startsWith(':(literal)'))
    .map(item => item.slice(':(literal)'.length));
};

/** #723: the approved remote base every mock suite reports (equal to their pre-commit HEAD). */
export const FIXTURE_BASE = 'a'.repeat(40);

/** #723: an approved publication scope for mocked Git transport tests. */
export function fixtureScope(branch: string, remoteUrl: string, pushUrl = remoteUrl): PublicationScope {
  return Object.freeze({ remoteUrl, pushUrl, repository: 'fixture/repository', baseRef: 'main', baseSha: FIXTURE_BASE, branch });
}

/**
 * #723: answers the scope reader and publication guard commands from fixture state (base
 * FIXTURE_BASE, target branch absent until a successful push, the commit's paths equal to what
 * `add` staged); everything else, including the push itself, goes to `delegate`. State resets
 * at each `checkout`, so one runner serves consecutive runs.
 */
export function withPublication(delegate: GitRunner): GitRunner {
  let staged: string[] = [];
  let pushed: string | null = null;
  return async (args, cwd) => {
    const joined = args.join(' ');
    const verify = '--no-replace-objects rev-parse --verify --quiet ';
    if (args[0] === 'checkout') { staged = []; pushed = null; }
    if (args[0] === 'add') staged = literalPaths(args);
    if (args[0] === 'check-ref-format') return ok();
    if (joined.startsWith(verify + 'refs/remotes/origin/') || joined === verify + 'HEAD') return ok(FIXTURE_BASE);
    if (joined.startsWith(verify + 'refs/heads/')) return { code: 1, stdout: '', stderr: '' };
    if (joined.startsWith('--no-replace-objects cat-file -t ')) return ok('commit');
    if (joined.startsWith('--no-replace-objects cat-file commit ')) {
      return ok(`tree ${'7'.repeat(40)}\nparent ${FIXTURE_BASE}\n\nm\n`);
    }
    if (joined.startsWith('--no-replace-objects diff-tree ')) return ok(staged.map(name => name + '\0').join(''));
    if (args[0] === 'ls-remote') return ok(`${FIXTURE_BASE}\t${args[3]}\n` + (pushed ? `${pushed}\t${args[4]}\n` : ''));
    const result = await delegate(args, cwd);
    if (args.includes('push') && result.code === 0) pushed = args[args.length - 1].split(':')[0];
    return result;
  };
}

/** The Git blob id of a selected fixture file; null when it is not selected or cannot be read. */
function fixtureContentId(workspaceRoot: string, names: Set<string>): (name: string) => string | null {
  return (name: string): string | null => {
    if (!names.has(name)) return null;
    try {
      const bytes = fs.readFileSync(path.join(workspaceRoot, name));
      return crypto.createHash('sha1').update(Buffer.concat([
        Buffer.from('blob ' + bytes.length + '\0'), bytes,
      ])).digest('hex');
    } catch { return null; }
  };
}

/** Answers the workspace, status, hash and index queries from fixture content; the rest goes to `delegate`. */
function fixtureAnswer(contentId: (name: string) => string | null) {
  const selected = literalPaths;
  return async (args: string[], cwd: string, delegate: GitRunner) => {
    if (args[0] === 'rev-parse' && args.includes('--is-inside-work-tree')) return ok('true');
    if (args[0] === 'rev-parse' && args.includes('--show-prefix')) return ok('');
    if (args.includes('status') && args.includes('--porcelain=v1') && args.includes('-z')) {
      const paths = selected(args);
      if (paths.some(name => contentId(name) === null)) return refused();
      return ok(paths.map(name => ' M ' + name + '\0').join(''));
    }
    if (args[0] === 'hash-object' && args.includes('--no-filters')) {
      const id = contentId(args[args.length - 1]);
      return id ? ok(id) : refused();
    }
    if (args[0] === 'ls-files' && args.includes('--stage') && args.includes('-z')) {
      const paths = selected(args);
      if (paths.some(name => contentId(name) === null)) return refused();
      return ok(paths.map(name =>
        '100644 ' + contentId(name) + ' 0\t' + name + '\0').join(''));
    }
    return delegate(args, cwd);
  };
}

export function createApprovalFixture(files: string[]) {
  const workspaceRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'failsafe-approval-fixture-'));
  const names = new Set(files);
  for (const name of names) {
    const absolute = path.join(workspaceRoot, name);
    fs.mkdirSync(path.dirname(absolute), { recursive: true });
    fs.writeFileSync(absolute, 'selected file fixture\n');
  }
  const contentId = fixtureContentId(workspaceRoot, names);
  const answer = fixtureAnswer(contentId);
  const wrap = (inner: GitRunner): GitRunner => {
    const delegate = withPublication(inner);
    return async (args, cwd) => (cwd === workspaceRoot ? answer(args, cwd, delegate) : inner(args, cwd));
  };
  /** The exact-file manifest the fixture files would produce before consent. */
  const approvedFiles = (): ApprovedFile[] => [...names].sort().map(name =>
    ({ path: name, state: ' M', blob: contentId(name), mode: '100644' as const }));
  return { workspaceRoot, wrap, approvedFiles, cleanup: () => fs.rmSync(workspaceRoot, { recursive: true, force: true }) };
}
