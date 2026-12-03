/** #710: only manifest-owned, known Voice Pack files may be recursively uninstalled.
 * A corrupted/missing browser asset is removable; foreign files and linked
 * directories are never deliberately deleted by this command. Same-user
 * concurrent filesystem mutation is outside this preflight guarantee.
 */
import * as fs from 'fs';
import * as path from 'path';
import { VOICE_ASSETS } from './safe-archive';

const REFUSE = 'voice pack uninstall refused: ';
const EXPECTED = [...VOICE_ASSETS].sort();

/** #736 LD9: the read-only filesystem seam used by every removal preflight. */
export type VoiceDirReadOps = Pick<typeof fs, 'lstatSync' | 'readdirSync' | 'readFileSync'>;

function requireOwnedManifest(folder: string, io: VoiceDirReadOps): void {
  const name = path.join(folder, 'voice-pack.manifest.json');
  let stat: fs.Stats;
  try { stat = io.lstatSync(name); }
  catch { throw new Error(REFUSE + 'missing ownership manifest'); }
  if (!stat.isFile() || stat.isSymbolicLink() ||
      stat.size === 0 || stat.size > 64 * 1024) {
    throw new Error(REFUSE + 'invalid ownership manifest');
  }
  let parsed: unknown;
  try { parsed = JSON.parse(io.readFileSync(name, 'utf8')); }
  catch { throw new Error(REFUSE + 'invalid ownership manifest'); }
  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    throw new Error(REFUSE + 'invalid ownership manifest');
  }
  const m = parsed as Record<string, unknown>;
  const hashes = m.sha256;
  if (JSON.stringify(Object.keys(m).sort()) !==
      JSON.stringify(['builtAt', 'expectedFiles', 'sha256', 'version']) ||
      typeof m.version !== 'string' || !/^\d+\.\d+\.\d+$/.test(m.version) ||
      typeof m.builtAt !== 'string' || !Array.isArray(m.expectedFiles) ||
      JSON.stringify([...m.expectedFiles].sort()) !== JSON.stringify(EXPECTED) ||
      !hashes || typeof hashes !== 'object' || Array.isArray(hashes) ||
      JSON.stringify(Object.keys(hashes).sort()) !== JSON.stringify(EXPECTED) ||
      Object.values(hashes).some(value => typeof value !== 'string' || !/^[a-f0-9]{64}$/.test(value))) {
    throw new Error(REFUSE + 'invalid ownership manifest');
  }
}

/** lstat that maps ENOENT to undefined and rethrows every other error. */
function lstatIfPresent(file: string, io: VoiceDirReadOps): fs.Stats | undefined {
  try { return io.lstatSync(file); }
  catch (e) {
    if ((e as NodeJS.ErrnoException).code === 'ENOENT') return undefined;
    throw e;
  }
}

function requireApprovedTopLevel(folder: string, io: VoiceDirReadOps): void {
  const approved = new Set(['voice-pack.manifest.json', 'piper', 'whisper',
    'voice-pack-release.json', 'voice-pack-release.json.sig']);
  for (const entry of io.readdirSync(folder, { withFileTypes: true })) {
    if (!approved.has(entry.name)) throw new Error(REFUSE + 'unrecognized pack entry');
  }
}

/** Release attestations are known owned files, never links or directories. */
function requireSignedReceiptFiles(folder: string, io: VoiceDirReadOps): void {
  for (const [name, limit] of [['voice-pack-release.json', 4096],
    ['voice-pack-release.json.sig', 90]] as const) {
    const stat = lstatIfPresent(path.join(folder, name), io);
    if (!stat) continue; // legacy pack
    if (!stat.isFile() || stat.isSymbolicLink() ||
        stat.size === 0 || stat.size > limit) {
      throw new Error(REFUSE + 'unsafe signed pack entry');
    }
  }
}

function requireGroupEntries(folder: string, io: VoiceDirReadOps): void {
  for (const group of ['piper', 'whisper']) {
    const dir = path.join(folder, group);
    const stat = lstatIfPresent(dir, io);
    if (!stat) continue;
    if (!stat.isDirectory() || stat.isSymbolicLink()) {
      throw new Error(REFUSE + 'linked pack directory');
    }
    const allowed = new Set(VOICE_ASSETS.filter(item => item.startsWith(group + '/'))
      .map(item => path.basename(item)));
    for (const item of io.readdirSync(dir, { withFileTypes: true })) {
      if (!item.isFile() || item.isSymbolicLink() || !allowed.has(item.name)) {
        throw new Error(REFUSE + 'unrecognized pack entry');
      }
    }
  }
}

/** Validate entire tree before removing anything; do not require intact payload hashes. */
export function assertRemovableVoicePack(folder: string, io: VoiceDirReadOps = fs): void {
  requireApprovedTopLevel(folder, io);
  requireSignedReceiptFiles(folder, io);
  requireGroupEntries(folder, io);
  requireOwnedManifest(folder, io);
}
