// #736 probes 3-6 and TC7-TC9, TC20: a directory substituted at a transaction
// path is never deleted, promoted or restored. Real directories and links only.
import { strict as assert } from 'assert';
import * as fs from 'fs';
import * as path from 'path';
import { createOwnedChildDir, removeOwnedDir } from '../../voice-pack/owned-dir';
import {
  atomicSwapVoicePack, preserveVoiceInstallFailure, VoiceSwapError, VoiceSwapOps,
} from '../../voice-pack/transactional-swap';
import {
  builtAtOf, dirs, fixture, old, ownedStage, sentinel,
} from './transactional-swap-fixture';
import { linkDirectory } from './link-fixture';

const piperOf = (dir: string): string =>
  fs.readFileSync(path.join(dir, 'piper', 'piper.min.js'), 'utf8');
const MANIFEST = 'voice-pack.manifest.json';

/** P2/N23: while the original lives at `side`, the replacement cannot share its identity. */
function assertDistinct(replacement: string, side: string, recorded?: { dev: bigint; ino: bigint }): void {
  const now = fs.lstatSync(replacement, { bigint: true });
  if (recorded) {
    assert.ok(now.dev !== recorded.dev || now.ino !== recorded.ino, 'replacement shares the recorded staging identity');
  }
  const kept = fs.lstatSync(side, { bigint: true });
  assert.ok(now.dev !== kept.dev || now.ino !== kept.ino, 'replacement shares the side identity');
}

/** Fire `substitute` once, at the exact manifest read, then read whatever is there. */
function onManifestRead(manifest: string, substitute: () => string | undefined): VoiceSwapOps {
  let fired = false;
  return { ...fs, readFileSync: ((file: fs.PathOrFileDescriptor, options?: unknown) => {
    let target = file;
    if (!fired && String(file) === manifest) { fired = true; target = substitute() ?? file; }
    return fs.readFileSync(target, options as BufferEncoding);
  }) as typeof fs.readFileSync };
}

suite('voice-pack transaction custody #736 (substitution)', () => {
  test('TC3 a directory substituted at the staging path survives failure cleanup', () => fixture(root => {
    const staging = createOwnedChildDir(path.join(root, 'stage'));
    const side = path.join(root, 'stage-original-side');
    fs.renameSync(staging.path, side);
    const file = sentinel(staging.path);
    assertDistinct(staging.path, side, staging);
    const original = new Error('sha256 mismatch: injected');
    const result = preserveVoiceInstallFailure(staging, original);
    assert.ok(result instanceof AggregateError);
    assert.equal(result.errors[0], original);
    assert.equal(fs.readFileSync(file, 'utf8'), 'FOREIGN');
  }));

  test('TC4 a link substituted at the staging path and its target both survive', () => fixture(root => {
    const staging = createOwnedChildDir(path.join(root, 'stage'));
    const side = path.join(root, 'stage-original-side');
    fs.renameSync(staging.path, side);
    const file = sentinel(path.join(root, 'target'));
    linkDirectory(path.join(root, 'target'), staging.path);
    assertDistinct(staging.path, side, staging);
    assert.ok(preserveVoiceInstallFailure(staging, new Error('x')) instanceof AggregateError);
    assert.equal(fs.lstatSync(staging.path).isSymbolicLink(), true);
    assert.equal(fs.readFileSync(file, 'utf8'), 'FOREIGN');
  }));

  test('TC5 a pre-existing directory moved onto an identity path is foreign', () => fixture(root => {
    sentinel(path.join(root, 'before'));
    const id = createOwnedChildDir(path.join(root, 'owned'));
    fs.rmdirSync(id.path);
    fs.renameSync(path.join(root, 'before'), id.path);
    assert.equal(removeOwnedDir(id), 'foreign');
    assert.equal(fs.readFileSync(path.join(id.path, 'sentinel.txt'), 'utf8'), 'FOREIGN');
  }));

  test('TC6 a foreign backup after a failed promotion is never restored', () => fixture(root => {
    const d = dirs(root); old(d.final);
    const backup = d.final + '.old-t6';
    const moved = path.join(root, 'moved-original');
    const ops: VoiceSwapOps = { ...fs, renameSync(from: fs.PathLike, to: fs.PathLike) {
      if (String(from).endsWith('.new-t6') && String(to) === d.final) {
        fs.renameSync(backup, moved);
        sentinel(backup);
        throw new Error('injected promotion failure');
      }
      fs.renameSync(from, to);
    } };
    assert.throws(() => atomicSwapVoicePack(ownedStage(d), { token: 't6', ops }), (error: unknown) => {
      assert.ok(error instanceof VoiceSwapError);
      assert.deepEqual(error.recovery, { state: 'unverified', movedTo: backup });
      return true;
    });
    assert.equal(fs.existsSync(d.final), false);
    assert.equal(fs.readFileSync(path.join(backup, 'sentinel.txt'), 'utf8'), 'FOREIGN');
    assert.equal(piperOf(moved), 'previous');
  }));

  test('TC7 a backup substituted after promotion is left untouched and not stale', () => fixture(root => {
    const d = dirs(root); old(d.final);
    const backup = d.final + '.old-t7';
    const ops: VoiceSwapOps = { ...fs, renameSync(from: fs.PathLike, to: fs.PathLike) {
      fs.renameSync(from, to);
      if (!String(from).endsWith('.new-t7') || String(to) !== d.final) return;
      fs.renameSync(backup, path.join(root, 'moved-original'));
      sentinel(backup);
    } };
    const result = atomicSwapVoicePack(ownedStage(d), { token: 't7', ops });
    assert.equal(piperOf(d.final), 'new');
    assert.equal(fs.readFileSync(path.join(backup, 'sentinel.txt'), 'utf8'), 'FOREIGN');
    assert.ok(result.cleanupWarnings.some(w => w.includes(backup) && w.includes('left untouched')));
    assert.equal(result.staleBackup, undefined);
  }));

  test('TC8 a prepared directory substituted during a failing copy survives', () => fixture(root => {
    const d = dirs(root); old(d.final);
    const prepared = d.final + '.new-t8';
    const copyError = new Error('injected copy failure');
    const ops: VoiceSwapOps = { ...fs, copyFileSync() {
      fs.renameSync(prepared, path.join(root, 'side'));
      sentinel(prepared);
      throw copyError;
    } };
    assert.throws(() => atomicSwapVoicePack(ownedStage(d), { token: 't8', ops }), (error: unknown) => {
      assert.ok(error instanceof VoiceSwapError);
      assert.equal(error.errors[0], copyError);
      assert.equal(error.recovery.state, 'untouched');
      return true;
    });
    assert.equal(fs.readFileSync(path.join(prepared, 'sentinel.txt'), 'utf8'), 'FOREIGN');
    assert.equal(piperOf(d.final), 'previous');
  }));

  test('TC9 a storage root replaced by a link before the move is refused', () => fixture(root => {
    const d = dirs(root); old(d.final);
    const movedRoot = path.join(root, 'moved-storage');
    const external = path.join(root, 'external');
    const file = sentinel(external, 'EXTERNAL');
    const ops = onManifestRead(path.join(d.final, MANIFEST), () => {
      fs.renameSync(d.storage, movedRoot);
      linkDirectory(external, d.storage);
      return path.join(movedRoot, 'voice-pack', MANIFEST);
    });
    assert.throws(() => atomicSwapVoicePack(ownedStage(d), { token: 't9', ops }),
      (error: unknown) => !(error instanceof VoiceSwapError) &&
        /storage root directory changed/.test((error as Error).message));
    assert.deepEqual(fs.readdirSync(external), ['sentinel.txt']);
    assert.equal(fs.readFileSync(file, 'utf8'), 'EXTERNAL');
    assert.equal(piperOf(path.join(movedRoot, 'voice-pack')), 'previous');
  }));

  test('TC20 a final directory substituted during validation is never moved or deleted', () => fixture(root => {
    const d = dirs(root); old(d.final);
    const side = path.join(root, 'side-original');
    const ops = onManifestRead(path.join(d.final, MANIFEST), () => {
      fs.renameSync(d.final, side);
      old(d.final, 'FOREIGN-SENTINEL');
      return undefined;
    });
    assert.throws(() => atomicSwapVoicePack(ownedStage(d), { token: 't20', ops }),
      (error: unknown) => !(error instanceof VoiceSwapError) &&
        /previous voice pack identity/.test((error as Error).message));
    assert.equal(builtAtOf(d.final), 'FOREIGN-SENTINEL');
    assert.equal(piperOf(side), 'previous');
    assert.equal(fs.existsSync(d.final + '.old-t20'), false);
    assert.equal(fs.existsSync(d.final + '.new-t20'), false);
  }));
});
