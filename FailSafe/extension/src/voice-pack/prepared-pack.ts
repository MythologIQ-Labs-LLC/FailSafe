/**
 * #710/#736: copy a validated staging payload into the prepared directory and
 * recheck the copied bytes before anything is promoted (moved from
 * transactional-swap.ts; behaviour unchanged, split for Section 4).
 */
import * as fs from 'fs';
import * as path from 'path';
import { createHash } from 'crypto';
import { VOICE_ASSETS } from './safe-archive';
import * as publisher from './publisher-auth';

export type PreparedOps = Pick<typeof fs, 'readdirSync' | 'mkdirSync' | 'copyFileSync' | 'readFileSync'>;

const MANIFEST = 'voice-pack.manifest.json';
const REQUIRED_FILES = new Set([...VOICE_ASSETS, MANIFEST]);
const SIGNED_FILES = ['voice-pack-release.json', 'voice-pack-release.json.sig'] as const;
const KNOWN_FILES = new Set([...REQUIRED_FILES, ...SIGNED_FILES]);
const REQUIRED_DIRS = new Set(['piper', 'whisper']);

/** The copy phase must not trust a mutable staging directory's inventory. */
export function copyPayload(
  source: string, target: string, stagingTarball: string, io: PreparedOps,
  seen: Set<string>, prefix = '',
): void {
  for (const ent of io.readdirSync(source, { withFileTypes: true })) {
    const src = path.join(source, ent.name);
    if (src === stagingTarball) continue;
    const rel = prefix ? prefix + '/' + ent.name : ent.name;
    const dest = path.join(target, ent.name);
    if (ent.isSymbolicLink()) throw new Error('voice pack contains a symlink: ' + rel);
    if (ent.isDirectory()) {
      if (!REQUIRED_DIRS.has(rel)) throw new Error('unlisted staged voice directory: ' + rel);
      io.mkdirSync(dest, { recursive: false, mode: 0o700 });
      copyPayload(src, dest, stagingTarball, io, seen, rel);
      continue;
    }
    if (!ent.isFile()) throw new Error('voice pack contains unsupported filesystem entry: ' + rel);
    if (!KNOWN_FILES.has(rel) || seen.has(rel)) throw new Error('unlisted staged voice asset: ' + rel);
    io.copyFileSync(src, dest, fs.constants.COPYFILE_EXCL);
    seen.add(rel);
  }
}

function verifyInventory(seen: Set<string>): void {
  if ([...REQUIRED_FILES].some(name => !seen.has(name)) ||
      seen.size !== REQUIRED_FILES.size +
        SIGNED_FILES.filter(name => seen.has(name)).length) {
    throw new Error('incomplete staged voice asset inventory');
  }
  if (SIGNED_FILES.some(name => seen.has(name)) &&
      !SIGNED_FILES.every(name => seen.has(name))) {
    throw new Error('partial publisher attestation cannot be promoted');
  }
}

function readPreparedManifest(prepared: string, io: PreparedOps, version: string) {
  let parsed: unknown;
  try { parsed = JSON.parse(io.readFileSync(path.join(prepared, MANIFEST), 'utf8')); }
  catch { throw new Error('prepared voice manifest cannot be read'); }
  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    throw new Error('prepared voice manifest schema mismatch');
  }
  const m = parsed as { version?: unknown; builtAt?: unknown; expectedFiles?: unknown; sha256?: unknown };
  if (m.version !== version || typeof m.builtAt !== 'string') {
    throw new Error('prepared voice manifest version differs from requested archive');
  }
  return m;
}

function verifyManifestHashes(prepared: string, io: PreparedOps, version: string): void {
  const m = readPreparedManifest(prepared, io, version);
  const expected = [...VOICE_ASSETS].sort();
  const hashes = m.sha256;
  if (!Array.isArray(m.expectedFiles) || JSON.stringify([...m.expectedFiles].sort()) !== JSON.stringify(expected) ||
      !hashes || typeof hashes !== 'object' || Array.isArray(hashes) ||
      JSON.stringify(Object.keys(hashes).sort()) !== JSON.stringify(expected)) {
    throw new Error('prepared voice manifest inventory mismatch');
  }
  for (const name of VOICE_ASSETS) {
    const value = (hashes as Record<string, unknown>)[name];
    if (typeof value !== 'string' || !/^[a-f0-9]{64}$/.test(value) ||
        createHash('sha256').update(io.readFileSync(path.join(prepared, name))).digest('hex') !== value) {
      throw new Error('prepared voice asset checksum mismatch: ' + name);
    }
  }
}

/**
 * Existing rollback unit fixtures may contain legacy unsigned packs. An
 * installer-created signed pack must reverify the copied bytes, including the
 * signed raw-manifest digest, before any existing pack is displaced.
 */
function verifySignedReceipt(prepared: string, seen: Set<string>, io: PreparedOps, version: string): void {
  if (!SIGNED_FILES.every(name => seen.has(name))) return;
  const rawManifest = io.readFileSync(path.join(prepared, MANIFEST));
  const manifestSha = createHash('sha256').update(rawManifest).digest('hex');
  publisher.verifyInstalledVoiceAttestation(
    io.readFileSync(path.join(prepared, SIGNED_FILES[0])),
    io.readFileSync(path.join(prepared, SIGNED_FILES[1])),
    publisher.loadPinnedVoicePublisherKey(), version, manifestSha);
}

/** Recheck copied final bytes, not only the previously validated archive. */
export function verifyPrepared(prepared: string, seen: Set<string>, io: PreparedOps, tarball: string): void {
  const requested = /^failsafe-voice-pack-(\d+\.\d+\.\d+)\.tar\.gz$/.exec(path.basename(tarball));
  if (!requested) throw new Error('unexpected voice archive filename for promotion');
  verifyInventory(seen);
  verifyManifestHashes(prepared, io, requested[1]);
  verifySignedReceipt(prepared, seen, io, requested[1]);
}
