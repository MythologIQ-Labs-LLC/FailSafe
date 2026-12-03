// #710/#736: shared real-directory fixtures for the Voice Pack swap tests.
import * as fs from 'fs';
import * as os from 'os';
import * as path from 'path';
import { createHash } from 'crypto';
import { VOICE_ASSETS } from '../../voice-pack/safe-archive';
import { identifyRealDir } from '../../voice-pack/owned-dir';
import { VoiceSwapOps, VoiceSwapRequest } from '../../voice-pack/transactional-swap';

export interface SwapDirs { stage: string; final: string; tarball: string; storage: string }

export function fixture(run: (root: string) => void): void {
  const root = fs.mkdtempSync(path.join(fs.realpathSync(os.tmpdir()), 'failsafe-710-swap-'));
  try { run(root); }
  finally { fs.rmSync(root, { recursive: true, force: true }); }
}

export function dirs(root: string): SwapDirs {
  const stage = path.join(root, 'stage');
  const final = path.join(root, 'storage', 'voice-pack');
  const hashes: Record<string, string> = {};
  for (const name of VOICE_ASSETS) {
    const file = path.join(stage, name);
    fs.mkdirSync(path.dirname(file), { recursive: true });
    const bytes = name === 'piper/piper.min.js' ? 'new' : 'fixture:' + name;
    fs.writeFileSync(file, bytes);
    hashes[name] = createHash('sha256').update(bytes).digest('hex');
  }
  fs.writeFileSync(path.join(stage, 'voice-pack.manifest.json'), JSON.stringify({
    version: '6.0.13', builtAt: '2026-11-19T00:00:00Z',
    expectedFiles: [...VOICE_ASSETS], sha256: hashes,
  }));
  const tarball = path.join(stage, 'failsafe-voice-pack-6.0.13.tar.gz');
  fs.writeFileSync(tarball, 'fixture tar');
  fs.mkdirSync(path.dirname(final), { recursive: true });
  return { stage, final, tarball, storage: path.dirname(final) };
}

/** A valid, removable previous pack; `builtAt` marks which directory is which. */
export function old(final: string, builtAt = '2026-11-01T00:00:00Z'): void {
  fs.mkdirSync(final, { recursive: true });
  const sha256: Record<string, string> = {};
  for (const name of VOICE_ASSETS) {
    const file = path.join(final, name);
    const contents = name === 'piper/piper.min.js' ? 'previous' : 'prior:' + name;
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, contents);
    sha256[name] = createHash('sha256').update(contents).digest('hex');
  }
  fs.writeFileSync(path.join(final, 'voice-pack.manifest.json'), JSON.stringify({
    version: '6.0.12', builtAt, expectedFiles: [...VOICE_ASSETS], sha256,
  }));
}

export function builtAtOf(dir: string): string {
  return JSON.parse(fs.readFileSync(path.join(dir, 'voice-pack.manifest.json'), 'utf8')).builtAt;
}

/** The swap request for `dirs`: staging and storage root identities captured now. */
export function ownedStage(d: SwapDirs): VoiceSwapRequest {
  return { staging: identifyRealDir(d.stage), storageRoot: identifyRealDir(d.storage),
    stagingTarball: d.tarball };
}

/** A directory the transaction never acquired, holding one sentinel file. */
export function sentinel(dir: string, text = 'FOREIGN'): string {
  fs.mkdirSync(dir, { recursive: true });
  const file = path.join(dir, 'sentinel.txt');
  fs.writeFileSync(file, text);
  return file;
}

export function opsWithRename(fails: (from: string, to: string) => boolean): VoiceSwapOps {
  return {
    ...fs,
    renameSync(from: fs.PathLike, to: fs.PathLike) {
      if (fails(String(from), String(to))) {
        throw Object.assign(new Error('injected rename failure'), { code: 'EIO' });
      }
      fs.renameSync(from, to);
    },
  };
}

export function errnoError(code: string, message = 'injected ' + code): NodeJS.ErrnoException {
  return Object.assign(new Error(message), { code });
}
