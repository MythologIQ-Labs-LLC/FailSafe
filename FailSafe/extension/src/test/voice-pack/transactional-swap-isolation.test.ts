// #736 LD14 (after the commit point) and LD15 (after the first failure): a
// step's exception becomes a warning or a secondary error, never the result.
import { strict as assert } from 'assert';
import * as fs from 'fs';
import * as path from 'path';
import {
  afterCommit, atomicSwapVoicePack, describeError, VoiceSwapError, VoiceSwapOps,
} from '../../voice-pack/transactional-swap';
import { builtAtOf, dirs, errnoError, fixture, old, ownedStage } from './transactional-swap-fixture';

const piperOf = (dir: string): string =>
  fs.readFileSync(path.join(dir, 'piper', 'piper.min.js'), 'utf8');

interface Faults { lstat?: (file: string) => Error | undefined; readdir?: (dir: string) => Error | undefined }
/** Real fs, with faults that switch on once `rename(prepared, final)` returns. */
function committedOps(final: string, faults: Faults): VoiceSwapOps {
  let committed = false;
  return { ...fs,
    renameSync(from: fs.PathLike, to: fs.PathLike) {
      fs.renameSync(from, to);
      if (String(from).includes('.new-') && String(to) === final) committed = true;
    },
    lstatSync: ((file: fs.PathLike, options?: fs.StatSyncOptions) => {
      const fault = committed ? faults.lstat?.(String(file)) : undefined;
      if (fault) throw fault;
      return fs.lstatSync(file, options);
    }) as typeof fs.lstatSync,
    readdirSync: ((dir: fs.PathLike, options?: unknown) => {
      const fault = committed ? faults.readdir?.(String(dir)) : undefined;
      if (fault) throw fault;
      return fs.readdirSync(dir, options as { withFileTypes: true });
    }) as typeof fs.readdirSync,
  };
}

suite('voice-pack failure and post-commit isolation #736', () => {
  test('TC24 a storage listing failure after promotion is one warning', () => fixture(root => {
    const d = dirs(root); old(d.final);
    const ops = committedOps(d.final, { readdir: dir => dir === d.storage ? errnoError('EMFILE') : undefined });
    const result = atomicSwapVoicePack(ownedStage(d), { token: 't24', ops });
    assert.equal(builtAtOf(d.final), '2026-11-19T00:00:00Z');
    assert.equal(fs.existsSync(d.final + '.old-t24'), false);
    assert.equal(result.staleBackup, undefined);
    assert.equal(result.cleanupWarnings.length, 1);
    assert.ok(result.cleanupWarnings[0].includes(d.storage) &&
      result.cleanupWarnings[0].includes('injected EMFILE'));
  }));

  test('TC25 every post-commit step failing still returns the committed swap', () => fixture(root => {
    const d = dirs(root); old(d.final);
    const backup = d.final + '.old-t25';
    const ops = committedOps(d.final, {
      lstat: file => file === backup ? errnoError('EACCES') : undefined,
      readdir: dir => dir === d.storage ? errnoError('EMFILE') : undefined,
    });
    const result = atomicSwapVoicePack(ownedStage(d), { token: 't25', ops });
    assert.equal(piperOf(d.final), 'new');
    assert.equal(piperOf(backup), 'previous', 'nothing is removed without identity');
    assert.equal(result.staleBackup, undefined);
    assert.equal(result.cleanupWarnings.length, 3, result.cleanupWarnings.join('\n'));
  }));

  test('TC26 a throwing backup check after a failed promotion is indeterminate', () => fixture(root => {
    const d = dirs(root); old(d.final);
    const backup = d.final + '.old-t26';
    const renameError = new Error('injected promotion failure');
    const accessError = errnoError('EACCES');
    let failed = false;
    let rollbacks = 0;
    const ops: VoiceSwapOps = { ...fs,
      renameSync(from: fs.PathLike, to: fs.PathLike) {
        if (String(from) === backup && String(to) === d.final) rollbacks++;
        if (!failed && String(from).endsWith('.new-t26')) { failed = true; throw renameError; }
        fs.renameSync(from, to);
      },
      lstatSync: ((file: fs.PathLike, options?: fs.StatSyncOptions) => {
        if (failed && String(file) === backup) throw accessError;
        return fs.lstatSync(file, options);
      }) as typeof fs.lstatSync,
    };
    assert.throws(() => atomicSwapVoicePack(ownedStage(d), { token: 't26', ops }), (error: unknown) => {
      assert.ok(error instanceof VoiceSwapError);
      assert.equal(error.errors[0], renameError);
      assert.deepEqual([error.errors.length, error.errors[1]], [2, accessError]);
      assert.deepEqual(error.recovery, { state: 'indeterminate', movedTo: backup });
      assert.ok(error.message.includes('whether ' + backup + ' still holds the previous voice pack could not be checked'));
      assert.ok(!error.message.includes('previous voice pack restored at'));
      assert.ok(!error.message.includes('previous voice pack retained at'));
      return true;
    });
    assert.equal(rollbacks, 0);
    assert.equal(piperOf(backup), 'previous');
    assert.equal(fs.existsSync(d.final), false);
    assert.equal(fs.existsSync(d.final + '.new-t26'), false);
  }));

  test('TC27 a throwing prepared check during failure cleanup is a secondary error', () => fixture(root => {
    const d = dirs(root); old(d.final);
    const prepared = d.final + '.new-t27';
    const copyError = new Error('injected copy failure on the third asset');
    const accessError = errnoError('EACCES');
    let copies = 0;
    const ops: VoiceSwapOps = { ...fs,
      copyFileSync(src: fs.PathLike, dest: fs.PathLike, mode?: number) {
        if (++copies === 3) throw copyError;
        fs.copyFileSync(src, dest, mode);
      },
      lstatSync: ((file: fs.PathLike, options?: fs.StatSyncOptions) => {
        if (copies >= 3 && String(file) === prepared) throw accessError;
        return fs.lstatSync(file, options);
      }) as typeof fs.lstatSync,
    };
    assert.throws(() => atomicSwapVoicePack(ownedStage(d), { token: 't27', ops }), (error: unknown) => {
      assert.ok(error instanceof VoiceSwapError);
      assert.deepEqual([error.errors[0], error.errors[1]], [copyError, accessError]);
      assert.equal(error.recovery.state, 'untouched');
      return true;
    });
    assert.equal(piperOf(d.final), 'previous');
    assert.equal(fs.existsSync(prepared), true, 'nothing is removed without identity');
  }));

  test('TC28 describeError always returns a primitive string', () => {
    const symbolMessage = new Error('s');
    (symbolMessage as unknown as { message: unknown }).message = Symbol('s');
    const throwingToString = { toString(): string { throw new Error('no text'); } };
    const throwingGetter = new Error('g');
    Object.defineProperty(throwingGetter, 'message', { get() { throw new Error('no message'); } });
    const cases: Array<[unknown, string]> = [[new Error('p'), 'p'], [symbolMessage, 'Symbol(s)'],
      [throwingToString, 'unknown error'], [throwingGetter, 'unknown error'], ['str', 'str']];
    for (const [input, expected] of cases) {
      const text = describeError(input);
      assert.equal(typeof text, 'string');
      assert.equal(text, expected);
    }
    const warnings: string[] = [];
    assert.doesNotThrow(() => afterCommit(warnings, 'step', () => { throw symbolMessage; }));
    assert.deepEqual(warnings, ['step: Symbol(s)']);
  });
});
