/**
 * #710/#736 LD9: the Voice Pack storage boundary and identity-bound uninstall.
 */
import * as fs from 'fs';
import * as path from 'path';
import { assertRemovableVoicePack, VoiceDirReadOps } from './uninstall-boundary';
import { holdsIdentity, identifyRealDir, OwnedDirOps } from './owned-dir';

export type VoiceStorageOps = VoiceDirReadOps & Omit<OwnedDirOps, 'mkdtempSync'>;

/**
 * The VS Code globalStorage path is trusted only when it names a real local
 * directory. Never follow a link at the application storage boundary into
 * another directory during an opt-in install or uninstall.
 */
export function requireVoiceStorageRoot(root: string): string {
  if (!path.isAbsolute(root)) throw new Error('voice pack storage root must be absolute');
  const canonical = path.resolve(root);
  if (canonical === path.parse(canonical).root) {
    throw new Error('voice pack storage root must not be a filesystem root');
  }
  let cursor = path.parse(canonical).root;
  // Check each existing ancestor before creating a missing child: recursive
  // mkdir would otherwise follow a linked parent outside VS Code's storage.
  for (const segment of canonical.slice(cursor.length).split(path.sep).filter(Boolean)) {
    cursor = path.join(cursor, segment);
    try {
      const stat = fs.lstatSync(cursor);
      if (!stat.isDirectory() || stat.isSymbolicLink()) {
        throw new Error('voice pack storage root must be a real directory, without linked ancestors');
      }
    } catch (e) {
      if ((e as NodeJS.ErrnoException).code !== 'ENOENT') throw e;
      fs.mkdirSync(cursor, { mode: 0o700 });
    }
  }
  return canonical;
}

/** Remove <storage>/voice-pack only while it holds the identity that was validated. Idempotent. */
export function uninstallVoicePackWith(globalStoragePath: string, io: VoiceStorageOps): void {
  const storageRoot = requireVoiceStorageRoot(globalStoragePath);
  const packDir = path.join(storageRoot, 'voice-pack');
  let stat: fs.Stats;
  try { stat = io.lstatSync(packDir); }
  catch (e) {
    if ((e as NodeJS.ErrnoException).code === 'ENOENT') return;
    throw e;
  }
  if (!stat.isDirectory() || stat.isSymbolicLink()) {
    throw new Error('voice pack uninstall refused: destination is not a real directory');
  }
  const pack = identifyRealDir(packDir, io);
  assertRemovableVoicePack(packDir, io);
  if (holdsIdentity(pack, packDir, io) !== 'match') {
    throw new Error('voice pack uninstall refused: pack directory changed during validation');
  }
  io.rmSync(packDir, { recursive: true, force: false });
}
