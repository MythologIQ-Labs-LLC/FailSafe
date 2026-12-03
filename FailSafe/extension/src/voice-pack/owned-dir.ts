/**
 * #736 LD5: directory identity for Voice Pack transactions.
 *
 * A transaction-acquired directory is one this transaction created exclusively
 * (mkdtemp or non-recursive mkdir) and whose bigint dev/ino it captured at
 * creation. Only such a directory, still holding that identity, is ever
 * recursively removed. Checks are made immediately before each operation but
 * are not atomic against a concurrent same-principal process (Node has no
 * handle-relative rename or unlink); see docs/architecture/integrations/voice-pack.md.
 */
import * as fs from 'fs';

export interface DirIdentity { readonly path: string; readonly dev: bigint; readonly ino: bigint }
export type OwnedDirOps = Pick<typeof fs, 'lstatSync' | 'mkdirSync' | 'mkdtempSync' | 'rmdirSync' | 'rmSync'>;
type ChildDirOps = Omit<OwnedDirOps, 'mkdtempSync'>;
export type IdentityState = 'match' | 'absent' | 'foreign';
export type RemovalResult = 'removed' | 'absent' | 'foreign';

const UNAVAILABLE = 'voice pack directory identity unavailable';

function capture(dir: string, io: ChildDirOps): DirIdentity {
  const stat = io.lstatSync(dir, { bigint: true });
  if (!stat.isDirectory() || stat.isSymbolicLink() || stat.ino === 0n) {
    throw new Error(UNAVAILABLE);
  }
  return { path: dir, dev: stat.dev, ino: stat.ino };
}

/** Capture a directory this call just created; remove it (empty) if capture fails. */
function captureCreated(dir: string, io: ChildDirOps): DirIdentity {
  try { return capture(dir, io); }
  catch (captureError) {
    try { io.rmdirSync(dir); }
    catch (rmdirError) {
      throw new AggregateError([captureError, rmdirError],
        UNAVAILABLE + '; the just-created directory was left at ' + dir);
    }
    throw captureError;
  }
}

export function createOwnedTempDir(prefix: string, io: OwnedDirOps = fs): DirIdentity {
  return captureCreated(io.mkdtempSync(prefix), io);
}

export function createOwnedChildDir(dir: string, io: ChildDirOps = fs): DirIdentity {
  io.mkdirSync(dir, { recursive: false, mode: 0o700 });
  return captureCreated(dir, io);
}

/** Identify an existing real directory (storage root, previous pack). Not an ownership claim. */
export function identifyRealDir(dir: string, io: ChildDirOps = fs): DirIdentity {
  return capture(dir, io);
}

/** "absent" only for ENOENT; every other lstat error is rethrown. */
export function holdsIdentity(id: DirIdentity, at: string = id.path, io: ChildDirOps = fs): IdentityState {
  let stat: fs.BigIntStats;
  try { stat = io.lstatSync(at, { bigint: true }); }
  catch (error) {
    if ((error as NodeJS.ErrnoException | null)?.code === 'ENOENT') return 'absent';
    throw error;
  }
  if (!stat.isDirectory() || stat.isSymbolicLink()) return 'foreign';
  return stat.dev === id.dev && stat.ino === id.ino ? 'match' : 'foreign';
}

/** Recursively remove the directory only while it still holds the captured identity. */
export function removeOwnedDir(id: DirIdentity, io: ChildDirOps = fs): RemovalResult {
  const state = holdsIdentity(id, id.path, io);
  if (state !== 'match') return state;
  io.rmSync(id.path, { recursive: true, force: false });
  return 'removed';
}
