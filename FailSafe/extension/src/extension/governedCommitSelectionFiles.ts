/**
 * Per-file capture for the pre-consent manifest (#723 LD17, split from
 * governedCommitSelection.ts): filesystem identity, the raw blob and the mode
 * each selected file is approved with. Never writes the worktree, index, branch
 * or remote. Git runs only through the injected runner.
 */
import * as fs from 'fs';
import * as nodePath from 'path';
import type { GitRunner } from './governedCommit';
import type { ApprovedFile } from './governedCommitSelection';

type FileMode = '100644' | '100755';
type Refusal = { ok: false; reason: string };
export type FileCaptureResult = { ok: true; files: ApprovedFile[] } | Refusal;
/** info is null for a Git-declared deletion whose file is gone. */
type Inspection = { ok: true; info: fs.Stats | null } | Refusal;
type FileCapture = { ok: true; file: ApprovedFile } | Refusal;
type ModeResult = { ok: true; mode: FileMode } | Refusal;

const FULL_BLOB = /^[a-f0-9]{40}([a-f0-9]{24})?$/;
const MAX_MODE_BYTES = 4096;
const fail = (reason: string): Refusal => ({ ok: false, reason });

/** Captures every selected path in sorted order; the first refusal stops the capture. */
export async function captureApprovedFiles(
  git: GitRunner, cwd: string, states: Map<string, string>,
): Promise<FileCaptureResult> {
  let realWorkspace: string;
  try {
    realWorkspace = fs.realpathSync.native(cwd);
  } catch {
    return fail('workspace location could not be verified');
  }
  const files: ApprovedFile[] = [];
  for (const [path, state] of [...states.entries()].sort(([a], [b]) => a.localeCompare(b, 'en'))) {
    const captured = await captureSelectedFile(git, cwd, realWorkspace, path, state);
    if (!captured.ok) return captured;
    files.push(captured.file);
  }
  return { ok: true, files };
}

async function captureSelectedFile(
  git: GitRunner, cwd: string, realWorkspace: string, path: string, state: string,
): Promise<FileCapture> {
  const deleted: FileCapture = { ok: true, file: { path, state, blob: null, mode: null } };
  const inspected = inspectSelectedFile(cwd, realWorkspace, path, state);
  if (!inspected.ok) return inspected;
  if (!inspected.info) return deleted;
  const hashed = await hashRawBlob(git, cwd, path, state);
  if (!hashed.ok) return hashed;
  if (hashed.blob === null) return deleted;
  const mode = await resolveApprovedMode(git, cwd, path, inspected.info);
  if (!mode.ok) return mode;
  return { ok: true, file: { path, state, blob: hashed.blob, mode: mode.mode } };
}

/** lstat, the ENOENT deletion case, the regular-file check and canonical containment, in that order. */
function inspectSelectedFile(cwd: string, realWorkspace: string, path: string, state: string): Inspection {
  // Git hash-object follows symlinks, so inspect filesystem type and canonical
  // scope before reading any selected file. Devices/FIFOs must not be hashed.
  const diskPath = nodePath.resolve(cwd, path);
  let info: fs.Stats;
  try {
    info = fs.lstatSync(diskPath);
  } catch (e) {
    const missing = (e as NodeJS.ErrnoException).code === 'ENOENT';
    if (missing && state.includes('D')) return { ok: true, info: null };
    return fail('selected filesystem entry cannot be inspected');
  }
  if (info.isSymbolicLink() || !info.isFile()) return fail('selected path is a symlink or not a regular file');
  let realFile: string;
  try {
    realFile = fs.realpathSync.native(diskPath);
  } catch {
    return fail('selected filesystem identity cannot be resolved');
  }
  const relative = nodePath.relative(realWorkspace, realFile);
  if (relative === '' || relative === '..' || relative.startsWith('..' + nodePath.sep) ||
    nodePath.isAbsolute(relative)) return fail('selected file is outside workspace');
  return { ok: true, info };
}

/** The raw blob id; null for a Git-declared deletion Git cannot hash. */
async function hashRawBlob(
  git: GitRunner, cwd: string, path: string, state: string,
): Promise<{ ok: true; blob: string | null } | Refusal> {
  // --path would run a configured clean filter BEFORE the operator consents.
  // Capture the raw content without executing any configured filter programs.
  const blob = await git(['hash-object', '--no-filters', '--', path], cwd);
  if (blob.code !== 0) {
    // A missing tracked file is meaningful only for a Git-declared deletion.
    return state.includes('D') ? { ok: true, blob: null } : fail('could not hash selected file');
  }
  const objectId = blob.stdout.trim();
  return FULL_BLOB.test(objectId) ? { ok: true, blob: objectId } : fail('unverifiable Git file content hash');
}

/**
 * Content SHA alone does not bind the executable bit (100644 vs 100755).
 * On POSIX, Git uses the observed executable permission when filemode is
 * honored. Windows cannot reliably expose that bit through fs.stat: bind
 * the cached Git mode for an existing regular file, or 100644 for a new file.
 */
async function resolveApprovedMode(git: GitRunner, cwd: string, path: string, info: fs.Stats): Promise<ModeResult> {
  const observed: FileMode = info.mode & 0o111 ? '100755' : '100644';
  if (process.platform !== 'win32') return { ok: true, mode: observed };
  return readCachedMode(git, cwd, path);
}

/** The index mode of one tracked regular file, or 100644 when the path is not in the index. */
async function readCachedMode(git: GitRunner, cwd: string, path: string): Promise<ModeResult> {
  const cached = await git(['ls-files', '--stage', '-z', '--', ':(literal)' + path], cwd);
  if (cached.code !== 0 || cached.stdout.length > MAX_MODE_BYTES ||
    (cached.stdout !== '' && !cached.stdout.endsWith('\0'))) return fail('Git file mode could not be verified');
  if (!cached.stdout) return { ok: true, mode: '100644' };
  const rows = cached.stdout.slice(0, -1).split('\0');
  if (rows.length !== 1) return fail('Git file mode is ambiguous');
  const matched = /^(100644|100755) [a-f0-9]{40}(?:[a-f0-9]{24})? 0\t(.+)$/.exec(rows[0]);
  if (!matched || matched[2] !== path) return fail('Git file mode is untrusted');
  return { ok: true, mode: matched[1] as FileMode };
}
