// #732/#736: the Console harness's Voice Pack fixture (moved from
// serveConsoleServerUI.ts for Section 4, LD11). An installed fixture pack is
// signed by a per-process in-memory test publisher; no key bytes are written
// outside the per-fixture storage directory.
import * as fs from 'fs';
import * as path from 'path';
import type { Application } from 'express';
import type { ConsoleServer } from '../../../roadmap/ConsoleServer';
import type { ConsoleServerFixtures } from './serveConsoleServerUI';

interface UiVoiceTrust { privatePem: string; publicPem: string; refs: number; restore: () => void }
let uiVoiceTrust: UiVoiceTrust | undefined;

function createUiVoiceTrust(): UiVoiceTrust {
  const { generateKeyPairSync } = require('crypto') as typeof import('crypto');
  const pair = generateKeyPairSync('ed25519');
  const privatePem = pair.privateKey.export({ type: 'pkcs8', format: 'pem' }).toString();
  const publicPem = pair.publicKey.export({ type: 'spki', format: 'pem' }).toString();
  const auth = require('../../../voice-pack/publisher-auth') as { loadPinnedVoicePublisherKey: () => string };
  const old = auth.loadPinnedVoicePublisherKey;
  auth.loadPinnedVoicePublisherKey = () => publicPem;
  return { privatePem, publicPem, refs: 0, restore: () => { auth.loadPinnedVoicePublisherKey = old; } };
}

/** Reference-counted test publisher pin; the returned release is idempotent. */
export function acquireUiVoiceTrust(): () => void {
  uiVoiceTrust = uiVoiceTrust ?? createUiVoiceTrust();
  uiVoiceTrust.refs++;
  let finished = false;
  return () => {
    if (finished || !uiVoiceTrust) return;
    finished = true;
    if (--uiVoiceTrust.refs > 0) return;
    uiVoiceTrust.restore();
    uiVoiceTrust = undefined;
  };
}

function writeUiPackAssets(packDir: string, version: string): Buffer {
  const { VOICE_ASSETS } = require('../../../voice-pack/safe-archive') as typeof import('../../../voice-pack/safe-archive');
  const { createHash } = require('crypto') as typeof import('crypto');
  const sha256: Record<string, string> = {};
  for (const rel of VOICE_ASSETS) {
    const asset = path.join(packDir, rel);
    fs.mkdirSync(path.dirname(asset), { recursive: true });
    const data = 'STUB-VOICE-ASSET:' + rel;
    fs.writeFileSync(asset, data, 'utf8');
    sha256[rel] = createHash('sha256').update(data).digest('hex');
  }
  const manifest = Buffer.from(JSON.stringify({
    version, builtAt: new Date().toISOString(), expectedFiles: [...VOICE_ASSETS], sha256,
  }), 'utf8');
  fs.writeFileSync(path.join(packDir, 'voice-pack.manifest.json'), manifest);
  return manifest;
}

function writeUiSignedReceipt(packDir: string, version: string, manifest: Buffer): void {
  const { createHash } = require('crypto') as typeof import('crypto');
  const signCandidate = require(path.resolve(__dirname, '../../../../scripts/voice-pack-auth.cjs'))
    .signCandidate as (candidate: unknown, priv: string, pub: string) =>
      { payload: Buffer; signature: Buffer };
  if (!uiVoiceTrust) throw new Error('UI voice publisher fixture not initialized');
  const signed = signCandidate({
    status: 'UNSIGNED_CANDIDATE_ONLY',
    repository: 'MythologIQ-Labs-LLC/FailSafe', version,
    sourceSha: 'a'.repeat(40), filename: 'failsafe-voice-pack-' + version + '.tar.gz',
    archiveSha256: 'b'.repeat(64),
    manifestSha256: createHash('sha256').update(manifest).digest('hex'),
    filesVerified: 6,
  }, uiVoiceTrust.privatePem, uiVoiceTrust.publicPem);
  fs.writeFileSync(path.join(packDir, 'voice-pack-release.json'), signed.payload);
  fs.writeFileSync(path.join(packDir, 'voice-pack-release.json.sig'),
    signed.signature.toString('base64') + '\n');
}

export function setupVoicePackFixture(
  workspaceRoot: string, fixtures: ConsoleServerFixtures, version: string,
): string {
  // Per-fixture globalStoragePath sibling to workspaceRoot.
  const globalStoragePath = path.join(workspaceRoot, '.test-globalStorage');
  fs.mkdirSync(globalStoragePath, { recursive: true });
  if (!fixtures.voicePackInstalled) return globalStoragePath;
  const packDir = path.join(globalStoragePath, 'voice-pack');
  writeUiSignedReceipt(packDir, version, writeUiPackAssets(packDir, version));
  return globalStoragePath;
}

export function registerVoicePackRouteOnHarness(
  server: ConsoleServer, globalStoragePath: string, version: string,
): void {
  const { setupVoicePackRoutes } = require('../../../roadmap/routes/VoicePackRoute') as typeof import('../../../roadmap/routes/VoicePackRoute');
  const app = (server as unknown as { app: Application }).app;
  setupVoicePackRoutes(app, {
    rejectIfRemote: () => false, // tests run on 127.0.0.1; allow
    broadcast: (data) => {
      const wsm = (server as unknown as { wsManager: { broadcast: (d: Record<string, unknown>) => void } }).wsManager;
      wsm.broadcast(data);
    },
    globalStoragePath,
    extensionVersion: version,
    onPackStateChanged: async () => {
      // Re-probe + update voicePackPath on the harness server so subsequent
      // /vendor mount reflects post-install/uninstall state.
      const { probeVoicePackState } = require('../../../voice-pack/voice-pack-detector') as typeof import('../../../voice-pack/voice-pack-detector');
      const state = await probeVoicePackState(globalStoragePath, version);
      const packDir = path.join(globalStoragePath, 'voice-pack');
      (server as unknown as { setVoicePackPath: (p: string | null) => void })
        .setVoicePackPath(state.state === 'installed' ? packDir : null);
    },
  });
}

/** One call from the harness: trust, fixture pack, initial path and route. Returns release. */
export function attachVoicePackFixture(
  server: ConsoleServer, workspaceRoot: string, fixtures: ConsoleServerFixtures,
): () => void {
  const version = fixtures.voicePackVersion ?? '5.2.0';
  const releaseVoiceTrust = fixtures.voicePackInstalled ? acquireUiVoiceTrust() : () => undefined;
  const globalStoragePath = setupVoicePackFixture(workspaceRoot, fixtures, version);
  if (fixtures.voicePackInstalled) {
    (server as unknown as { setVoicePackPath: (p: string) => void })
      .setVoicePackPath(path.join(globalStoragePath, 'voice-pack'));
  }
  registerVoicePackRouteOnHarness(server, globalStoragePath, version);
  return releaseVoiceTrust;
}
