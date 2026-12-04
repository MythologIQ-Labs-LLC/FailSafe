// FX491 fixture (moved from voice-pack-detector.test.ts for Section 4, #736 LD11):
// a real pack tree, optionally signed by a per-test in-memory publisher key.
import * as fs from 'fs';
import * as os from 'os';
import * as path from 'path';
import { createHash, generateKeyPairSync } from 'crypto';
import * as publisher from '../../voice-pack/publisher-auth';
import { VOICE_ASSETS } from '../../voice-pack/safe-archive';
import type { VoicePackManifest } from '../../voice-pack/types';

interface TestSigner { privatePem: string; publicPem: string }
let activeSigner: TestSigner | undefined;
const signCandidate = require('../../../scripts/voice-pack-auth.cjs').signCandidate as
  (candidate: unknown, privatePem: string, publicPem: string) =>
    { payload: Buffer; signature: Buffer };

export function mkTempDir(prefix: string): string {
  return fs.mkdtempSync(path.join(os.tmpdir(), prefix));
}

export function sha256OfFile(p: string): string {
  return createHash('sha256').update(fs.readFileSync(p)).digest('hex');
}

export interface FixtureOptions {
  manifestVersion: string;
  files?: Array<{ rel: string; content: string }>;
  omitManifest?: boolean;
  corruptOneFile?: boolean;
  /** Override manifest contents AFTER files written (used for sha256 desync tests). */
  manifestOverride?: VoicePackManifest;
}

/** Pin a fresh test publisher for the probe; returns the restore function. */
export function useTestPublisher(): () => void {
  const keys = generateKeyPairSync('ed25519');
  const signer = {
    privatePem: keys.privateKey.export({ type: 'pkcs8', format: 'pem' }).toString(),
    publicPem: keys.publicKey.export({ type: 'spki', format: 'pem' }).toString(),
  };
  activeSigner = signer;
  const original = publisher.loadPinnedVoicePublisherKey;
  const target = publisher as { loadPinnedVoicePublisherKey: () => string };
  target.loadPinnedVoicePublisherKey = () => signer.publicPem;
  return () => { target.loadPinnedVoicePublisherKey = original; activeSigner = undefined; };
}

function writeFixtureFiles(packDir: string, opts: FixtureOptions) {
  const sha256: Record<string, string> = {};
  const files = opts.files ?? VOICE_ASSETS.map(rel => ({ rel, content: 'verified-' + rel }));
  for (const f of files) {
    const abs = path.join(packDir, f.rel);
    fs.mkdirSync(path.dirname(abs), { recursive: true });
    fs.writeFileSync(abs, f.content, 'utf8');
    sha256[f.rel] = sha256OfFile(abs);
  }
  if (opts.corruptOneFile && files.length > 0) {
    fs.writeFileSync(path.join(packDir, files[0].rel), 'CORRUPTED PAYLOAD', 'utf8');
  }
  return { files, sha256 };
}

function writeSignedReceipt(packDir: string, version: string, rawManifest: Buffer): void {
  if (!activeSigner) return;
  const candidate = {
    status: 'UNSIGNED_CANDIDATE_ONLY',
    repository: 'MythologIQ-Labs-LLC/FailSafe',
    version,
    sourceSha: 'a'.repeat(40),
    filename: 'failsafe-voice-pack-' + version + '.tar.gz',
    archiveSha256: 'b'.repeat(64),
    manifestSha256: createHash('sha256').update(rawManifest).digest('hex'),
    filesVerified: 6,
  };
  const signed = signCandidate(candidate, activeSigner.privatePem, activeSigner.publicPem);
  fs.writeFileSync(path.join(packDir, 'voice-pack-release.json'), signed.payload);
  fs.writeFileSync(path.join(packDir, 'voice-pack-release.json.sig'),
    signed.signature.toString('base64') + '\n');
}

export function writePackFixture(globalStoragePath: string, opts: FixtureOptions): VoicePackManifest {
  const packDir = path.join(globalStoragePath, 'voice-pack');
  fs.mkdirSync(packDir, { recursive: true });
  const { files, sha256 } = writeFixtureFiles(packDir, opts);
  const manifest: VoicePackManifest = opts.manifestOverride ?? {
    version: opts.manifestVersion,
    builtAt: new Date().toISOString(),
    expectedFiles: files.map((f) => f.rel),
    sha256,
  };
  if (opts.omitManifest) return manifest;
  const raw = Buffer.from(JSON.stringify(manifest, null, 2), 'utf8');
  fs.writeFileSync(path.join(packDir, 'voice-pack.manifest.json'), raw);
  writeSignedReceipt(packDir, opts.manifestVersion, raw);
  return manifest;
}
