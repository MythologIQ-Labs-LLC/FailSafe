// #710 — native extension unit tests for recoverable voice-pack installation.
// These tests exercise actual disk rename/copy operations in disposable directories.
// No downloaded archive or voice content is executed.
import { strict as assert } from 'assert';
import * as fs from 'fs';
import * as path from 'path';
import { createOwnedChildDir, identifyRealDir } from '../../voice-pack/owned-dir';
import { atomicSwapVoicePack, VoiceSwapOps, preserveVoiceInstallFailure, reportVoiceCleanupWarning } from '../../voice-pack/transactional-swap';
import { dirs, fixture, old, opsWithRename, ownedStage } from './transactional-swap-fixture';
import { linkDirectory } from './link-fixture';

suite('voice-pack transactional replacement #710', () => {
  test('first installation promotes prepared pack and omits downloaded tarball', () => fixture(root => {
    const d = dirs(root);
    const result = atomicSwapVoicePack(ownedStage(d), { token: 'a' });
    assert.equal(fs.readFileSync(path.join(d.final, 'piper', 'piper.min.js'), 'utf8'), 'new');
    assert.equal(fs.existsSync(path.join(d.final, path.basename(d.tarball))), false);
    assert.equal(fs.existsSync(d.tarball), true, 'the installer, not the swap, owns staging');
    assert.equal(result.staleBackup, undefined);
  }));

  test('upgrade replaces active pack and removes successful backup', () => fixture(root => {
    const d = dirs(root); old(d.final);
    atomicSwapVoicePack(ownedStage(d), { token: 'b' });
    assert.equal(fs.readFileSync(path.join(d.final, 'piper', 'piper.min.js'), 'utf8'), 'new');
    assert.equal(fs.existsSync(d.final + '.old-b'), false);
  }));

  test('unowned destination cannot be replaced and preserves foreign content', () => fixture(root => {
    const d = dirs(root); fs.mkdirSync(d.final);
    fs.writeFileSync(path.join(d.final, 'private.txt'), 'PRESERVE');
    assert.throws(() => atomicSwapVoicePack(ownedStage(d), { token: 'own0' }),
      /unrecognized pack entry/);
    assert.equal(fs.readFileSync(path.join(d.final, 'private.txt'), 'utf8'), 'PRESERVE');
    assert.equal(fs.existsSync(d.final + '.old-own0'), false);
    assert.equal(fs.existsSync(d.final + '.new-own0'), false);
  }));

  test('valid prior pack containing an unrelated file cannot be replaced', () => fixture(root => {
    const d = dirs(root); old(d.final);
    const foreign = path.join(d.final, 'whisper', 'private.txt');
    fs.writeFileSync(foreign, 'PRESERVE');
    assert.throws(() => atomicSwapVoicePack(ownedStage(d), { token: 'own1' }),
      /unrecognized pack entry/);
    assert.equal(fs.readFileSync(foreign, 'utf8'), 'PRESERVE');
    assert.equal(fs.readFileSync(path.join(d.final, 'piper', 'piper.min.js'), 'utf8'), 'previous');
    assert.equal(fs.existsSync(d.final + '.old-own1'), false);
  }));

  test('failure of new promotion restores previous active installation', () => fixture(root => {
    const d = dirs(root); old(d.final);
    const ops = opsWithRename((from, to) => from.endsWith('.new-c') && to === d.final);
    assert.throws(() => atomicSwapVoicePack(ownedStage(d), { token: 'c', ops }), /injected rename failure/);
    assert.equal(fs.readFileSync(path.join(d.final, 'piper', 'piper.min.js'), 'utf8'), 'previous');
    assert.equal(fs.existsSync(d.final + '.old-c'), false);
    assert.equal(fs.existsSync(d.final + '.new-c'), false);
  }));

  test('failed initial install leaves destination absent', () => fixture(root => {
    const d = dirs(root);
    const ops = opsWithRename(from => from.endsWith('.new-d'));
    assert.throws(() => atomicSwapVoicePack(ownedStage(d), { token: 'd', ops }), /injected rename/);
    assert.equal(fs.existsSync(d.final), false);
  }));

  test('double rename failure retains recovery backup and both errors', () => fixture(root => {
    const d = dirs(root); old(d.final);
    const ops = opsWithRename(from => from.endsWith('.new-e') || from.endsWith('.old-e'));
    assert.throws(
      () => atomicSwapVoicePack(ownedStage(d), { token: 'e', ops }),
      (error: unknown) => error instanceof AggregateError && error.errors.length === 2
        && error.message.includes('.old-e'),
    );
    assert.equal(fs.readFileSync(path.join(d.final + '.old-e', 'piper', 'piper.min.js'), 'utf8'), 'previous');
  }));

  test('pre-existing backup path collision refuses replacement', () => fixture(root => {
    const d = dirs(root); old(d.final);
    fs.mkdirSync(d.final + '.old-f');
    assert.throws(() => atomicSwapVoicePack(ownedStage(d), { token: 'f' }), /collision/);
    assert.equal(fs.readFileSync(path.join(d.final, 'piper', 'piper.min.js'), 'utf8'), 'previous');
  }));

  test('staged symlink does not overwrite active pack', function () {
    if (process.platform === 'win32') this.skip(); // Creating symlinks can require extra Windows privilege.
    fixture(root => {
      const d = dirs(root); old(d.final);
      fs.symlinkSync(path.join(root, 'outside'), path.join(d.stage, 'bad-link'));
      assert.throws(() => atomicSwapVoicePack(ownedStage(d), { token: 'g' }), /symlink/);
      assert.equal(fs.readFileSync(path.join(d.final, 'piper', 'piper.min.js'), 'utf8'), 'previous');
    });
  });

  test('a new unlisted staging file cannot be promoted into the installed voice pack', () => fixture(root => {
    const d = dirs(root); old(d.final);
    fs.writeFileSync(path.join(d.stage, 'piper', 'injected.js'), 'UNVERIFIED');
    assert.throws(() => atomicSwapVoicePack(ownedStage(d), { token: 'x1' }),
      /unlisted staged voice asset/);
    assert.equal(fs.readFileSync(path.join(d.final, 'piper', 'piper.min.js'), 'utf8'), 'previous');
    assert.equal(fs.existsSync(d.final + '.new-x1'), false);
  }));

  test('staging-file tampering after archive verification fails before replacing old pack', () => fixture(root => {
    const d = dirs(root); old(d.final);
    fs.writeFileSync(path.join(d.stage, 'piper', 'piper.min.js'), 'TAMPERED');
    assert.throws(() => atomicSwapVoicePack(ownedStage(d), { token: 'x2' }),
      /prepared voice asset checksum mismatch/);
    assert.equal(fs.readFileSync(path.join(d.final, 'piper', 'piper.min.js'), 'utf8'), 'previous');
  }));

  test('staged manifest version substitution cannot promote a different voice pack', () => fixture(root => {
    const d = dirs(root); old(d.final);
    const file = path.join(d.stage, 'voice-pack.manifest.json');
    const manifest = JSON.parse(fs.readFileSync(file, 'utf8'));
    manifest.version = '6.0.14';
    fs.writeFileSync(file, JSON.stringify(manifest));
    assert.throws(() => atomicSwapVoicePack(ownedStage(d), { token: 'x4' }),
      /prepared voice manifest version differs from requested archive/);
    assert.equal(fs.readFileSync(path.join(d.final, 'piper', 'piper.min.js'), 'utf8'), 'previous');
  }));

  test('missing staged voice asset fails before promotion, prior install survives', () => fixture(root => {
    const d = dirs(root); old(d.final);
    fs.rmSync(path.join(d.stage, 'whisper', 'ort-wasm-simd.wasm'));
    assert.throws(() => atomicSwapVoicePack(ownedStage(d), { token: 'x3' }),
      /incomplete staged voice asset inventory/);
    assert.equal(fs.readFileSync(path.join(d.final, 'piper', 'piper.min.js'), 'utf8'), 'previous');
  }));

  test('backup cleanup failure is warning, not a false failed installation', () => fixture(root => {
    const d = dirs(root); old(d.final);
    const ops: VoiceSwapOps = {
      ...fs,
      rmSync(target: fs.PathLike, options?: fs.RmOptions) {
        if (String(target).endsWith('.old-h')) throw new Error('injected backup cleanup failure');
        fs.rmSync(target, options);
      },
    };
    const result = atomicSwapVoicePack(ownedStage(d), { token: 'h', ops });
    assert.equal(result.staleBackup, d.final + '.old-h');
    assert.equal(result.cleanupWarnings.length, 1);
    assert.equal(fs.readFileSync(path.join(d.final, 'piper', 'piper.min.js'), 'utf8'), 'new');
  }));

  test('rejects aliasing a destination inside staging', () => fixture(root => {
    const d = dirs(root);
    const nested = path.join(d.stage, 'nested');
    fs.mkdirSync(nested);
    assert.throws(() => atomicSwapVoicePack({ ...ownedStage(d), storageRoot: identifyRealDir(nested) },
      { token: 'j' }), /disjoint/);
  }));
  test('dangling backup symlink is a collision and cannot displace the previous pack', function () {
    fixture(root => {
      const d = dirs(root); old(d.final);
      const backup = d.final + '.old-k';
      linkDirectory(path.join(root, 'missing-target'), backup);
      assert.equal(fs.existsSync(backup), false, 'the old existsSync guard would miss this entry');
      assert.equal(fs.lstatSync(backup).isSymbolicLink(), true);
      assert.throws(
        () => atomicSwapVoicePack(ownedStage(d), { token: 'k' }),
        /collision/,
      );
      assert.equal(fs.readFileSync(path.join(d.final, 'piper', 'piper.min.js'), 'utf8'), 'previous');
      assert.equal(fs.lstatSync(backup).isSymbolicLink(), true);
      assert.equal(fs.existsSync(d.final + '.new-k'), false);
    });
  });

  test('existing symlink destination is refused without changing its external target', function () {
    fixture(root => {
      const d = dirs(root);
      const external = path.join(root, 'external');
      fs.mkdirSync(external);
      fs.writeFileSync(path.join(external, 'keep.txt'), 'untouched');
      linkDirectory(external, d.final);
      assert.throws(
        () => atomicSwapVoicePack(ownedStage(d), { token: 'l' }),
        /destination must be a real directory/,
      );
      assert.equal(fs.lstatSync(d.final).isSymbolicLink(), true);
      assert.equal(fs.readFileSync(path.join(external, 'keep.txt'), 'utf8'), 'untouched');
      assert.equal(fs.existsSync(d.final + '.new-l'), false);
    });
  });

  test('failed staging cleanup retains the original failure and both error causes', () => fixture(root => {
    const original = new Error('rollback failed; prior pack at .old-recovery');
    const cleanupError = new Error('injected EACCES while removing staging');
    const staging = createOwnedChildDir(path.join(root, 'stage'));
    const io = { ...fs, rmSync(): never { throw cleanupError; } };
    const result = preserveVoiceInstallFailure(staging, original, io);
    assert.ok(result instanceof AggregateError);
    assert.equal(result.errors[0], original);
    assert.equal(result.errors[1], cleanupError);
    assert.match(result.message, /rollback failed; prior pack/);
    assert.equal(fs.existsSync(staging.path), true);
  }));

  test('successful staging cleanup preserves original error instance', () => fixture(root => {
    const staging = createOwnedChildDir(path.join(root, 'stage'));
    const original = new Error('promotion refused');
    const result = preserveVoiceInstallFailure(staging, original);
    assert.equal(result, original);
    assert.equal(fs.existsSync(staging.path), false);
  }));

  test('disposed warning channel cannot misreport a completed installation as failure', () => {
    const output = { appendLine(): never { throw new Error('disposed output channel'); } };
    assert.doesNotThrow(() => reportVoiceCleanupWarning(output, 'stale prior backup'));
  });

});
