// #736 LD5-LD8 and LD15: the swap and the failure path only remove, promote or
// restore directories this transaction acquired, and report truthful recovery.
// Every case uses real directories under a per-test temporary root.
import { strict as assert } from 'assert';
import * as fs from 'fs';
import * as path from 'path';
import {
  createOwnedChildDir, identifyRealDir, OwnedDirOps,
} from '../../voice-pack/owned-dir';
import {
  atomicSwapVoicePack, preserveVoiceInstallFailure, VoiceSwapError, VoiceSwapOps,
} from '../../voice-pack/transactional-swap';
import { dirs, fixture, old, opsWithRename, ownedStage } from './transactional-swap-fixture';

const piperOf = (dir: string): string =>
  fs.readFileSync(path.join(dir, 'piper', 'piper.min.js'), 'utf8');
const txEntries = (storage: string): string[] =>
  fs.readdirSync(storage).filter(name => /\.(old|new)-/.test(name));
type FakeStat = { isDirectory(): boolean; isSymbolicLink(): boolean; dev: bigint; ino: bigint };
const fakeStat = (dir: boolean, link: boolean, ino: bigint): FakeStat =>
  ({ isDirectory: () => dir, isSymbolicLink: () => link, dev: 1n, ino });
function statOps(stat: FakeStat, extra: Partial<OwnedDirOps> = {}): Omit<OwnedDirOps, 'mkdtempSync'> {
  return { ...fs, ...extra, lstatSync: (() => stat) as unknown as typeof fs.lstatSync };
}

suite('voice-pack transaction custody #736 (failure cleanup)', () => {
  test('TC1 owned staging is removed and the original error instance is returned', () => fixture(root => {
    const staging = createOwnedChildDir(path.join(root, 'stage'));
    const original = new Error('download failed: injected');
    assert.equal(preserveVoiceInstallFailure(staging, original), original);
    assert.equal(fs.existsSync(staging.path), false);
  }));

  test('TC2 absent staging returns the original error instance without throwing', () => fixture(root => {
    const staging = createOwnedChildDir(path.join(root, 'stage'));
    fs.rmdirSync(staging.path);
    const original = new Error('download failed: injected');
    assert.equal(preserveVoiceInstallFailure(staging, original), original);
  }));

  test('TC10 double rename failure keeps both errors and reports the retained backup', () => fixture(root => {
    const d = dirs(root); old(d.final);
    const ops = opsWithRename(from => from.endsWith('.new-t10') || from.endsWith('.old-t10'));
    assert.throws(() => atomicSwapVoicePack(ownedStage(d), { token: 't10', ops }), (error: unknown) => {
      assert.ok(error instanceof VoiceSwapError && error instanceof AggregateError);
      assert.equal(error.errors.length, 2);
      assert.deepEqual(error.recovery, { state: 'retained', path: d.final + '.old-t10' });
      assert.ok(error.message.includes('previous voice pack retained at ' + d.final + '.old-t10'));
      return true;
    });
    assert.equal(piperOf(d.final + '.old-t10'), 'previous');
    assert.equal(fs.existsSync(d.final + '.new-t10'), false);
  }));

  test('TC11 uninstall inside the swap boundary fails the swap untouched', () => fixture(root => {
    const d = dirs(root); old(d.final);
    const { uninstallVoicePack } = require('../../voice-pack/install-handler') as
      typeof import('../../voice-pack/install-handler');
    const ops: VoiceSwapOps = { ...fs, renameSync(from: fs.PathLike, to: fs.PathLike) {
      if (String(from) === d.final && String(to).endsWith('.old-t11')) uninstallVoicePack(d.storage);
      fs.renameSync(from, to);
    } };
    assert.throws(() => atomicSwapVoicePack(ownedStage(d), { token: 't11', ops }),
      (error: unknown) => !(error instanceof VoiceSwapError) &&
        (error as NodeJS.ErrnoException).code === 'ENOENT');
    assert.deepEqual(txEntries(d.storage), []);
    assert.equal(fs.existsSync(d.final), false);
  }));

  test('TC14 partial preparation removes prepared and rethrows the original error', () => fixture(root => {
    const d = dirs(root); old(d.final);
    const copyError = new Error('injected copy failure on the third asset');
    let copies = 0;
    const ops: VoiceSwapOps = { ...fs, copyFileSync(src: fs.PathLike, dest: fs.PathLike, mode?: number) {
      if (++copies === 3) throw copyError;
      fs.copyFileSync(src, dest, mode);
    } };
    assert.throws(() => atomicSwapVoicePack(ownedStage(d), { token: 't14', ops }),
      (error: unknown) => error === copyError);
    assert.equal(fs.existsSync(d.final + '.new-t14'), false);
    assert.equal(piperOf(d.final), 'previous');
  }));

  test('TC17 identity capture refuses ino 0, a link or a file', () => fixture(root => {
    for (const stat of [fakeStat(true, false, 0n), fakeStat(true, true, 5n), fakeStat(false, false, 5n)]) {
      assert.throws(() => identifyRealDir(root, statOps(stat)), /directory identity unavailable/);
    }
    const child = path.join(root, 'child');
    assert.throws(() => createOwnedChildDir(child, statOps(fakeStat(true, false, 0n))),
      /directory identity unavailable/);
    assert.equal(fs.existsSync(child), false, 'the just-created directory is removed');
    const rmdirSync = (() => { throw new Error('injected rmdir failure'); }) as typeof fs.rmdirSync;
    assert.throws(() => createOwnedChildDir(child, statOps(fakeStat(true, false, 0n), { rmdirSync })),
      (error: unknown) => error instanceof AggregateError && error.message.includes(child));
    assert.equal(fs.existsSync(child), true, 'a failed rmdir leaves the named directory');
  }));

  test('TC18 restored rollback rethrows the original error with the previous pack at final', () => fixture(root => {
    const d = dirs(root); old(d.final);
    let failed = false;
    const ops = opsWithRename((from, to) => {
      if (failed || !from.endsWith('.new-t18') || to !== d.final) return false;
      failed = true;
      return true;
    });
    assert.throws(() => atomicSwapVoicePack(ownedStage(d), { token: 't18', ops }),
      (error: unknown) => !(error instanceof AggregateError) &&
        (error as Error).message === 'injected rename failure');
    assert.equal(piperOf(d.final), 'previous');
    assert.deepEqual(txEntries(d.storage), []);
  }));

  test('TC23 an earlier leftover backup is kept and reported after a successful swap', () => fixture(root => {
    const d = dirs(root); old(d.final);
    const earlier = path.join(d.storage, 'voice-pack.old-earlier');
    fs.mkdirSync(earlier);
    fs.writeFileSync(path.join(earlier, 'sentinel.txt'), 'EARLIER');
    const result = atomicSwapVoicePack(ownedStage(d), { token: 't23' });
    assert.equal(piperOf(d.final), 'new');
    assert.equal(fs.readFileSync(path.join(earlier, 'sentinel.txt'), 'utf8'), 'EARLIER');
    assert.ok(result.cleanupWarnings.some(w => w.includes(earlier)), result.cleanupWarnings.join('\n'));
    assert.equal(fs.existsSync(d.final + '.old-t23'), false);
  }));
});
