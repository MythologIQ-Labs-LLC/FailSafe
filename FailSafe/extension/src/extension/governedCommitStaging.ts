import type { GitRunner, GovernedCommitRequest, GovernedCommitResult } from './governedCommit';
import { requiresExactSelection, type ApprovedFile } from './governedCommitSelection';

type StagedEntry = { blob: string; mode: '100644' | '100755' };

async function selectedPaths(git: GitRunner, cwd: string, req: GovernedCommitRequest): Promise<{ literalPaths: string[] } | GovernedCommitResult> {
  // A bare `git add -A --` has repository-wide reach. Refuse empty or
  // non-filename input rather than treating absence of paths as broad authority.
  if (!Array.isArray(req.paths) || req.paths.length === 0 || req.paths.some(path =>
    typeof path !== 'string' || !path.trim() || path.includes('\0') ||
    path.startsWith('/') || path.startsWith('\\') || /^[A-Za-z]:/.test(path) ||
    path.split(/[\\/]/).some(segment => segment === '.' || segment === '..'))) {
    return { step: 'noop', branch: req.branch,
      warning: 'invalid selected paths; no status, branch, commit, push or PR attempted' };
  }

  // Even with an approved manifest, directory pathspecs may stage additional
  // descendants before the staged-index check. Only exact file paths may reach
  // the lower-level Git add boundary, regardless of trailing slash spelling.
  const broadPaths = await Promise.all(req.paths.map(path => requiresExactSelection(git, cwd, path)));
  if (broadPaths.some(Boolean)) {
    return { step: 'noop', branch: req.branch,
      warning: 'directory selection must be expanded to exact approved files; no branch, commit, push or PR attempted' };
  }

  // Git pathspec magic must never reinterpret an operator-selected filename.
  const literalPaths = req.paths.map((path) => `:(literal)${path}`);
  const status = await git(['status', '--porcelain', '--', ...literalPaths], cwd);
  if (status.code !== 0) {
    return { step: 'noop', branch: req.branch,
      warning: 'git status failed; no branch changes, commit, push or PR attempted' };
  }
  if (status.stdout.trim() === '') return { step: 'noop' };

  return { literalPaths };
}

async function createBranch(git: GitRunner, cwd: string, req: GovernedCommitRequest): Promise<GovernedCommitResult | undefined> {
  // An automated commit cannot silently include content staged before this offer.
  // Explicitly include submodule changes: repository .gitmodules ignore=all can
  // otherwise conceal a staged 160000 gitlink from all three diff checks.
  // Git diff --cached returns 0 for an empty index (including unborn HEAD), 1 for
  // staged content and >1 on errors; only 0 authorizes the next step.
  const initialIndex = await git(['diff', '--cached', '--quiet', '--exit-code', '--ignore-submodules=none', '--'], cwd);
  if (initialIndex.code !== 0) return { step: 'noop', branch: req.branch,
    warning: initialIndex.code === 1
      ? 'pre-existing staged changes require manual review; no branch, commit, push or PR attempted'
      : 'staged index could not be verified; no branch, commit, push or PR attempted' };

  // #723 LD9: only a new branch. An existing branch (and its history) is never
  // reused, and a failed switch never falls through to staging on another branch.
  const branched = await git(['checkout', '-b', req.branch], cwd);
  if (branched.code !== 0) {
    return { step: 'noop', branch: req.branch,
      warning: 'target branch already exists or checkout failed; no changes committed or pushed' };
  }
  // A zero exit code is not itself proof that the intended branch is active.
  const active = await git(['symbolic-ref', '--quiet', '--short', 'HEAD'], cwd);
  if (active.code !== 0 || active.stdout.trim() !== req.branch) {
    return { step: 'noop', branch: req.branch, warning: 'target branch identity verification failed; no changes committed or pushed' };
  }

}

async function stageFiles(git: GitRunner, cwd: string, req: GovernedCommitRequest, literalPaths: string[]): Promise<GovernedCommitResult | undefined> {
  // A checkout hook may have staged different content; refuse before touching it.
  const switchedIndex = await git(['diff', '--cached', '--quiet', '--exit-code', '--ignore-submodules=none', '--'], cwd);
  if (switchedIndex.code !== 0) return { step: 'noop', branch: req.branch,
    warning: switchedIndex.code === 1
      ? 'staged changes appeared during checkout; no add, commit, push or PR attempted'
      : 'staged index could not be verified after checkout; no add, commit, push or PR attempted' };

  const staged = await git(['add', '-A', '--', ...literalPaths], cwd);
  if (staged.code !== 0) {
    // git add can have staged a subset before failing. Refuse to commit any
    // pre-existing/partial index, and leave inspection/recovery to the owner.
    return { step: 'noop', branch: req.branch, warning: 'git staging failed; no commit or push attempted (inspect the index for partial staging)' };
  }
}

async function verifyScope(git: GitRunner, cwd: string, req: GovernedCommitRequest): Promise<{ prefix: string } | GovernedCommitResult> {
  // git add may have succeeded while another actor staged an unrelated file.
  // The inclusion pathspec covers the whole repo. Resolve each exclusion from
  // the same root; unprefixed exclusions here silently reject valid commits in
  // nested workspaces, or fail to describe their authorized files.
  const scope = await git(['rev-parse', '--show-prefix'], cwd);
  const prefix = scope.stdout.replace(/\r?\n$/, '');
  if (scope.code !== 0 || prefix.startsWith('/') || prefix.startsWith('\\') ||
    /^[A-Za-z]:/.test(prefix) || /[\r\n\0]/.test(prefix) ||
    prefix.split(/[\\/]/).some(segment => segment === '.' || segment === '..')) {
    return { step: 'noop', branch: req.branch,
      warning: 'repository-relative scope could not be verified after git add; no commit, push or PR attempted (inspect index)' };
  }
  const outsideSelection = await git([
    'diff', '--cached', '--quiet', '--exit-code', '--ignore-submodules=none', '--', ':(top)',
    ...req.paths.map((path) => `:(exclude,top,literal)${prefix}${path}`),
  ], cwd);
  if (outsideSelection.code !== 0) return { step: 'noop', branch: req.branch,
    warning: outsideSelection.code === 1
      ? 'staged changes outside selected paths detected after git add; no commit, push or PR attempted (inspect index)'
      : 'staged scope could not be verified after git add; no commit, push or PR attempted (inspect index)' };

  return { prefix };
}

async function readApprovedIndex(git: GitRunner, cwd: string, req: GovernedCommitRequest, literalPaths: string[], approvedFiles: ApprovedFile[]): Promise<{ actual: Map<string, StagedEntry> } | GovernedCommitResult> {
  const stagedFiles = await git(['ls-files', '--stage', '-z', '--', ...literalPaths], cwd);
  if (stagedFiles.code !== 0 || stagedFiles.stdout.length > 256 * 1024 ||
    (stagedFiles.stdout.length > 0 && !stagedFiles.stdout.endsWith('\0'))) {
    return { step: 'noop', branch: req.branch,
      warning: 'approved file blobs could not be verified; no commit, push or PR attempted (inspect index)' };
  }
  const actual = new Map<string, StagedEntry>();
  for (const row of stagedFiles.stdout.slice(0, -1).split('\0').filter(Boolean)) {
    // Reject symlink, gitlink and unmerged-index stages until reviewed.
    const match = /^(100644|100755) ([a-f0-9]{40}(?:[a-f0-9]{24})?) 0\t(.+)$/.exec(row);
    if (!match || actual.has(match[3])) {
      return { step: 'noop', branch: req.branch,
        warning: 'approved file blobs were ambiguous; no commit, push or PR attempted (inspect index)' };
    }
    actual.set(match[3], { blob: match[2], mode: match[1] as '100644' | '100755' });
  }
  const approved = new Map(approvedFiles.map(file => [file.path, file.blob]));
  if (approved.size !== approvedFiles.length ||
    [...actual].some(([path]) => !approved.has(path))) {
    return { step: 'noop', branch: req.branch,
      warning: 'staged file set differs from approved manifest; no commit, push or PR attempted (inspect index)' };
  }
  return { actual };
}

async function verifyFile(git: GitRunner, cwd: string, req: GovernedCommitRequest, actual: Map<string, StagedEntry>, file: ApprovedFile): Promise<GovernedCommitResult | undefined> {
  const stagedEntry = actual.get(file.path) ?? null;
  if (file.blob === null) {
    if (file.mode !== null || stagedEntry !== null) return { step: 'noop', branch: req.branch,
      warning: 'approved deletion changed before commit; no commit, push or PR attempted (inspect index)' };
    return undefined;
  }
  if (stagedEntry === null) return { step: 'noop', branch: req.branch,
    warning: 'approved file missing from staged index; no commit, push or PR attempted (inspect index)' };
  if ((file.mode !== '100644' && file.mode !== '100755') || stagedEntry.mode !== file.mode) {
    return { step: 'noop', branch: req.branch,
      warning: 'staged executable mode differs from approved file; no commit, push or PR attempted (inspect index)' };
  }
  const stagedObject = stagedEntry.blob;
  const raw = await git(['hash-object', '--no-filters', '--', file.path], cwd);
  if (raw.code !== 0 || raw.stdout.trim() !== file.blob) {
    return { step: 'noop', branch: req.branch,
      warning: 'approved file contents changed before commit; no commit, push or PR attempted (inspect index)' };
  }
  // Git may normalize line endings or apply an owner-configured clean filter
  // when staging. Never invoke that filter before consent. Only if the staged
  // blob differs from raw content, compute the expected filtered blob now.
  if (stagedObject !== file.blob) {
    const filtered = await git(['hash-object', '--path=' + file.path, '--', file.path], cwd);
    if (filtered.code !== 0 || filtered.stdout.trim() !== stagedObject) {
      return { step: 'noop', branch: req.branch,
        warning: 'Git-filtered staging differed from approved file; no commit, push or PR attempted (inspect index)' };
    }
    const rawAgain = await git(['hash-object', '--no-filters', '--', file.path], cwd);
    if (rawAgain.code !== 0 || rawAgain.stdout.trim() !== file.blob) {
      return { step: 'noop', branch: req.branch,
        warning: 'approved file contents changed during staging verification; no commit, push or PR attempted (inspect index)' };
    }
  }
}

async function verifyManifest(git: GitRunner, cwd: string, req: GovernedCommitRequest, literalPaths: string[]): Promise<GovernedCommitResult | undefined> {
  if (!req.approvedFiles) return;
  const index = await readApprovedIndex(git, cwd, req, literalPaths, req.approvedFiles);
  if ('step' in index) return index;
  for (const file of req.approvedFiles) {
    const failure = await verifyFile(git, cwd, req, index.actual, file);
    if (failure) return failure;
  }
}

export async function prepareCommit(git: GitRunner, cwd: string, req: GovernedCommitRequest): Promise<{ prefix: string } | GovernedCommitResult> {
  const selection = await selectedPaths(git, cwd, req);
  if ('step' in selection) return selection;
  const branchFailure = await createBranch(git, cwd, req);
  if (branchFailure) return branchFailure;
  const stageFailure = await stageFiles(git, cwd, req, selection.literalPaths);
  if (stageFailure) return stageFailure;
  const scope = await verifyScope(git, cwd, req);
  if ('step' in scope) return scope;
  const manifestFailure = await verifyManifest(git, cwd, req, selection.literalPaths);
  return manifestFailure ?? scope;
}
