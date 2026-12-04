/**
 * Per-file capture for the pre-consent manifest (#723 LD17, split from
 * governedCommitSelection.ts): filesystem identity, the raw blob and the mode
 * each selected file is approved with. Never writes the worktree, index, branch
 * or remote. Git runs only through the injected runner, and every Git read here
 * that can reach the index or configuration carries the caller's pre-consent guard.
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
/** cachedMode: Git reports core.filemode false, so `git add` keeps the index mode (LD16). */
interface CaptureContext { git: GitRunner; cwd: string; guard: string[]; cachedMode: boolean }

const FULL_BLOB = /^[a-f0-9]{40}([a-f0-9]{24})?$/;
const MAX_MODE_BYTES = 4096;
const MAX_FILEMODE_BYTES = 16;
const fail = (reason: string): Refusal => ({ ok: false, reason });

/**
 * Captures every selected path in sorted order; the first refusal stops the capture.
 * `guard` is the caller's preConsentGitOptions result. core.filemode is read once,
 * here, before any selected file is inspected or hashed (LD16).
 */
export async function captureApprovedFiles(
  git: GitRunner, cwd: string, guard: string[], states: Map<string, string>,
): Promise<FileCaptureResult> {
  const cachedMode = await readFileModePolicy(git, cwd, guard);
  if (!cachedMode.ok) return cachedMode;
  const context: CaptureContext = { git, cwd, guard, cachedMode: cachedMode.value };
  let realWorkspace: string;
  try {
    realWorkspace = fs.realpathSync.native(cwd);
  } catch {
    return fail('workspace location could not be verified');
  }
  const files: ApprovedFile[] = [];
  for (const [path, state] of [...states.entries()].sort(([a], [b]) => a.localeCompare(b, 'en'))) {
    const captured = await captureSelectedFile(context, realWorkspace, path, state);
    if (!captured.ok) return captured;
    files.push(captured.file);
  }
  return { ok: true, files };
}

/**
 * LD16: Git's core.filemode, read with the pre-consent guard. false selects the cached
 * index mode; true or unset (exit 1, Git's default is true) keep the observed bit.
 * Exit 0 with empty output is mock tolerance only (real Git prints true or false).
 * Anything else refuses.
 */
async function readFileModePolicy(
  git: GitRunner, cwd: string, guard: string[],
): Promise<{ ok: true; value: boolean } | Refusal> {
  const read = await git([...guard, 'config', '--type=bool', '--get', 'core.filemode'], cwd);
  const value = read.stdout.replace(/\r?\n$/, '');
  if (read.stdout.length > MAX_FILEMODE_BYTES) return fail('Git file mode could not be verified');
  if (read.code === 0 && value === 'false') return { ok: true, value: true };
  if (read.code === 0 && (value === 'true' || value === '')) return { ok: true, value: false };
  if (read.code === 1 && value === '') return { ok: true, value: false };
  return fail('Git file mode could not be verified');
}

async function captureSelectedFile(
  context: CaptureContext, realWorkspace: string, path: string, state: string,
): Promise<FileCapture> {
  const deleted: FileCapture = { ok: true, file: { path, state, blob: null, mode: null } };
  const inspected = inspectSelectedFile(context.cwd, realWorkspace, path, state);
  if (!inspected.ok) return inspected;
  if (!inspected.info) return deleted;
  const hashed = await hashRawBlob(context.git, context.cwd, path, state);
  if (!hashed.ok) return hashed;
  if (hashed.blob === null) return deleted;
  const mode = await resolveApprovedMode(context, path, inspected.info);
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
 * Content SHA alone does not bind the executable bit (100644 vs 100755). The
 * approved mode is the one `git add` will stage, on every platform (LD16). When
 * Git trusts the executable bit, that is the observed bit (always 100644 on
 * Windows, where neither Node nor Git for Windows reports one). When it does not
 * (core.filemode false), Git keeps the cached index mode, and a new file is 100644.
 */
async function resolveApprovedMode(context: CaptureContext, path: string, info: fs.Stats): Promise<ModeResult> {
  const observed: FileMode = info.mode & 0o111 ? '100755' : '100644';
  if (!context.cachedMode) return { ok: true, mode: observed };
  return readCachedMode(context, path);
}

/**
 * The index mode of one tracked regular file, or 100644 when the path is not in the
 * index. The lookup reads the index, so it runs under the pre-consent guard (LD15).
 */
async function readCachedMode(context: CaptureContext, path: string): Promise<ModeResult> {
  const cached = await context.git([...context.guard, 'ls-files', '--stage', '-z', '--', ':(literal)' + path], context.cwd);
  if (cached.code !== 0 || cached.stdout.length > MAX_MODE_BYTES ||
    (cached.stdout !== '' && !cached.stdout.endsWith('\0'))) return fail('Git file mode could not be verified');
  if (!cached.stdout) return { ok: true, mode: '100644' };
  const rows = cached.stdout.slice(0, -1).split('\0');
  if (rows.length !== 1) return fail('Git file mode is ambiguous');
  const matched = /^(100644|100755) [a-f0-9]{40}(?:[a-f0-9]{24})? 0\t(.+)$/.exec(rows[0]);
  if (!matched || matched[2] !== path) return fail('Git file mode is untrusted');
  return { ok: true, mode: matched[1] as FileMode };
}
