// Voice-pack install-handler — operator-triggered download + verify + extract.
// Plan: docs/plan-qor-voice-substrate-extraction.md Phase 1.
// #538 (B261): redirects are followed one hop at a time by fetchAllowlisted, each
// hop checked against the GitHub host allowlist, so no non-GitHub body reaches disk.
// #736: staging stays bound to its creation identity across every await (LD6);
// after the swap commits nothing can report the install as failed (LD14).

import * as fs from 'fs';
import * as os from 'os';
import * as path from 'path';
import { Readable, Transform } from 'stream';
import { pipeline } from 'stream/promises';
import { createHash } from 'crypto';
import { extractValidatedVoiceArchive } from './safe-archive';
import { fetchAllowlisted } from './allowlisted-fetch';
import * as publisher from './publisher-auth';
import { verifyPublisherBeforePromotion } from './release-attestation-fetch';
import { refuseSignedVoiceDowngrade } from './signed-version-guard';
import {
  atomicSwapVoicePack, describeError, preserveVoiceInstallFailure, reportVoiceCleanupWarning, VoiceSwapResult,
} from './transactional-swap';
import { createOwnedTempDir, DirIdentity, holdsIdentity, identifyRealDir, removeOwnedDir } from './owned-dir';
import { requireVoiceStorageRoot, uninstallVoicePackWith } from './voice-storage';
import {
  InstallReport, InstallVoicePackOptions, InstallProgressEvent, VoicePackDownloadProvenance, VoicePackManifest,
} from './types';

const SEMVER_RE = /^\d+\.\d+\.\d+$/;
const MAX_PACK_DOWNLOAD_BYTES = 96 * 1024 * 1024;
const MAX_CHECKSUM_BYTES = 8 * 1024;
const PACK_FILENAME = (version: string) => `failsafe-voice-pack-${version}.tar.gz`;
const RELEASE_BASE = 'https://github.com/MythologIQ-Labs-LLC/FailSafe/releases/download';

/** Resolve the canonical GitHub Releases asset URL for a given extension version. */
export function resolveVoicePackUrl(version: string): string {
  if (typeof version !== 'string' || !SEMVER_RE.test(version)) {
    throw new Error(`invalid version (semver MAJOR.MINOR.PATCH required): ${version}`);
  }
  return `${RELEASE_BASE}/v${version}-voice/${PACK_FILENAME(version)}`;
}

/** Resolve the companion sha256 file URL. */
const resolveVoicePackChecksumUrl = (version: string): string => `${resolveVoicePackUrl(version)}.sha256`;

/** Resolve and verify both voice release downloads before touching installed assets. */
async function downloadAndVerifyPack(
  opts: InstallVoicePackOptions,
  tarballUrl: string, checksumUrl: string, stagingTarball: string,
) {
  emit(opts, { phase: 'download', status: 'running' });
  const tarball = await downloadToFile(tarballUrl, stagingTarball);
  emit(opts, { phase: 'download', status: 'success' });
  emit(opts, { phase: 'verify', status: 'running' });
  const { expected, provenance: checksum } = await fetchChecksum(checksumUrl, path.basename(stagingTarball));
  const actual = sha256OfFile(stagingTarball);
  if (actual !== expected) {
    throw new Error(`sha256 mismatch: expected ${expected}, got ${actual}`);
  }
  logProvenance(opts, 'tarball', tarball, actual);
  logProvenance(opts, 'checksum', checksum, expected);
  return { tarball, checksum, actual };
}

interface StagedPack { manifest: VoicePackManifest; stagingTarball: string; actual: string;
  tarball: VoicePackDownloadProvenance; checksum: VoicePackDownloadProvenance }

function requireStagingHeld(staging: DirIdentity): void {
  if (holdsIdentity(staging) !== 'match') throw new Error('voice pack staging directory changed during installation');
}

/** Download, verify, extract and authenticate into held staging; nothing installed yet. */
async function stageAuthenticatedPack(
  opts: InstallVoicePackOptions, staging: DirIdentity, storageRoot: string, pinnedPublisher: string,
): Promise<StagedPack> {
  const { version } = opts;
  const stagingTarball = path.join(staging.path, PACK_FILENAME(version));
  await refuseSignedVoiceDowngrade(storageRoot, version);
  requireStagingHeld(staging);
  const downloaded = await downloadAndVerifyPack(opts, resolveVoicePackUrl(version),
    resolveVoicePackChecksumUrl(version), stagingTarball);
  requireStagingHeld(staging);
  emit(opts, { phase: 'extract', status: 'running' });
  // No external tar: header, path, type, size, manifest and SHA-256 checks precede any write.
  const manifest = extractValidatedVoiceArchive(stagingTarball, staging.path, version);
  emit(opts, { phase: 'extract', status: 'success' });
  emit(opts, { phase: 'manifest-verify', status: 'success' });
  // A publisher signature bound to *this* archive and manifest bytes precedes any displacement.
  const signed = await verifyPublisherBeforePromotion(version, downloaded.actual,
    path.join(staging.path, 'voice-pack.manifest.json'), pinnedPublisher);
  // Persist the authenticated receipt so the next launch's read-only probe can reauthenticate.
  requireStagingHeld(staging);
  fs.writeFileSync(path.join(staging.path, 'voice-pack-release.json'),
    signed.record, { flag: 'wx', mode: 0o600 });
  fs.writeFileSync(path.join(staging.path, 'voice-pack-release.json.sig'),
    signed.signature, { flag: 'wx', mode: 0o600 });
  emit(opts, { phase: 'verify', status: 'success' });
  return { ...downloaded, manifest, stagingTarball };
}

/** The last await is the downgrade probe; the storage-root recheck and swap are synchronous. */
async function promoteStagedPack(
  opts: InstallVoicePackOptions, staging: DirIdentity, storageRoot: DirIdentity, staged: StagedPack,
): Promise<VoiceSwapResult> {
  // A newer, still-authentic pack must not be replaced mid-download.
  await refuseSignedVoiceDowngrade(storageRoot.path, opts.version);
  requireStagingHeld(staging);
  if (holdsIdentity(storageRoot, requireVoiceStorageRoot(opts.globalStoragePath)) !== 'match') {
    throw new Error('voice pack storage root directory changed during installation');
  }
  return atomicSwapVoicePack({ staging, storageRoot, stagingTarball: staged.stagingTarball });
}

/** LD14 I1-I4: after the commit every report and the staging removal are best-effort. */
function finishCommitted(opts: InstallVoicePackOptions, staging: DirIdentity, staged: StagedPack,
  swap: VoiceSwapResult, finalPath: string): InstallReport {
  reportCommitted(opts, { phase: 'install', status: 'success' });
  for (const warning of swap.cleanupWarnings) reportVoiceCleanupWarning(opts.output, warning);
  const stagingWarning = removeStagingAfterCommit(staging);
  if (stagingWarning) reportVoiceCleanupWarning(opts.output, stagingWarning);
  return { ok: true, version: staged.manifest.version, finalPath,
    provenance: { tarball: staged.tarball, checksum: staged.checksum, sha256: staged.actual } };
}

function removeStagingAfterCommit(staging: DirIdentity): string | undefined {
  const left = 'voice pack staging left in place at ' + staging.path;
  try { return removeOwnedDir(staging) === 'foreign' ? left + ' (not acquired by this transaction)' : undefined; }
  catch (e) { return left + '; cleanup failed: ' + describeError(e); }
}

/** LD15 IF1-IF3: the primary error is preserved; reporting cannot replace it. */
function failInstall(opts: InstallVoicePackOptions, staging: DirIdentity, err: unknown): Error {
  const originalMessage = describeError(err);
  const failure = preserveVoiceInstallFailure(staging, err);
  try { emit(opts, { phase: currentPhaseFromError(originalMessage), status: 'error', error: failure.message }); }
  catch { /* a reporting callback must not replace the installation failure */ }
  return failure;
}

/** Public entry — download, verify, extract, atomic-rename. Throws on failure. */
export async function installVoicePack(opts: InstallVoicePackOptions): Promise<InstallReport> {
  // Refuse linked storage, and load the reviewed VSIX's publisher pin, before any download.
  const storageRoot = identifyRealDir(requireVoiceStorageRoot(opts.globalStoragePath));
  const pinnedPublisher = publisher.loadPinnedVoicePublisherKey();
  const staging = createOwnedTempDir(path.join(os.tmpdir(), 'failsafe-voice-pack-staging-'));
  let staged: StagedPack;
  let swap: VoiceSwapResult;
  try {
    staged = await stageAuthenticatedPack(opts, staging, storageRoot.path, pinnedPublisher);
    swap = await promoteStagedPack(opts, staging, storageRoot, staged);
  } catch (err) {
    throw failInstall(opts, staging, err);
  }
  return finishCommitted(opts, staging, staged, swap, path.join(storageRoot.path, 'voice-pack'));
}

/** Public entry — remove <globalStoragePath>/voice-pack/ by identity. Idempotent. */
export function uninstallVoicePack(globalStoragePath: string): void { uninstallVoicePackWith(globalStoragePath, fs); }

// ── Internals ──────────────────────────────────────────────────────────

function emit(opts: InstallVoicePackOptions, evt: InstallProgressEvent): void {
  opts.onProgress?.(evt);
  if (opts.output && evt.status !== 'running') {
    opts.output.appendLine(`[voice-pack] ${evt.phase} ${evt.status}${evt.error ? `: ${evt.error}` : ''}`);
  }
}

/** LD6/LD14: same shape as reportVoiceCleanupWarning, for post-commit progress. */
function reportCommitted(opts: InstallVoicePackOptions, evt: InstallProgressEvent): void {
  try { emit(opts, evt); } catch { /* a reporting callback cannot undo a committed installation */ }
}

function logProvenance(opts: InstallVoicePackOptions, what: string, p: VoicePackDownloadProvenance, sha256: string): void {
  opts.output?.appendLine(`[voice-pack] provenance ${what} ${p.requestedUrl} -> ${p.finalUrl} sha256 ${sha256}`);
}

async function downloadToFile(url: string, destPath: string): Promise<VoicePackDownloadProvenance> {
  const { response: res, requestedUrl, finalUrl } = await fetchAllowlisted(url, 'download failed');
  if (!res.body) throw new Error('download failed: empty response body');
  const claimed = Number(res.headers.get('content-length'));
  if (Number.isFinite(claimed) && claimed > MAX_PACK_DOWNLOAD_BYTES) {
    throw new Error('download failed: compressed voice pack exceeds size budget');
  }
  let received = 0;
  const limiter = new Transform({
    transform(chunk: Buffer, _encoding, done) {
      received += chunk.length;
      if (received > MAX_PACK_DOWNLOAD_BYTES) {
        done(new Error('download failed: compressed voice pack exceeds size budget'));
      } else done(null, chunk);
    },
  });
  await pipeline(Readable.fromWeb(res.body as unknown as import('stream/web').ReadableStream),
    limiter, fs.createWriteStream(destPath, { flags: 'wx', mode: 0o600 }));
  return { requestedUrl, finalUrl };
}

async function fetchChecksum(url: string, expectedFilename: string): Promise<{ expected: string; provenance: VoicePackDownloadProvenance }> {
  const { response: res, requestedUrl, finalUrl } = await fetchAllowlisted(url, 'checksum fetch failed');
  if (!res.body) throw new Error('checksum fetch failed: empty body');
  const chunks: Buffer[] = [];
  let bytes = 0;
  for await (const chunk of Readable.fromWeb(res.body as unknown as import('stream/web').ReadableStream)) {
    bytes += chunk.length;
    if (bytes > MAX_CHECKSUM_BYTES) throw new Error('checksum fetch failed: response exceeds budget');
    chunks.push(Buffer.from(chunk));
  }
  const text = Buffer.concat(chunks).toString('utf8');
  // Exactly our packager's one line: no other asset name, extra records or shell marker.
  const match = /^([a-f0-9]{64}) {2}([^\r\n]+)\r?\n?$/i.exec(text);
  if (!match || match[2] !== expectedFilename) {
    throw new Error('checksum fetch failed: malformed or mismatched archive filename');
  }
  return { expected: match[1].toLowerCase(), provenance: { requestedUrl, finalUrl } };
}

function sha256OfFile(p: string): string {
  return createHash('sha256').update(fs.readFileSync(p)).digest('hex');
}

/** Classify by the failure prefix only; a message can quote a hostname (#538). */
function currentPhaseFromError(msg: string): InstallProgressEvent['phase'] {
  if (msg.startsWith('download failed')) return 'download';
  if (msg.startsWith('checksum fetch failed') || msg.startsWith('sha256 mismatch') ||
      msg.startsWith('publisher authentication refused')) return 'verify';
  if (msg.startsWith('tar extract')) return 'extract';
  if (/^(extracted |manifest )/.test(msg)) return 'manifest-verify';
  // A failed promotion or unsafe storage root is not a network failure; the cause stays in error.
  return 'install';
}
