// #528 B224 FX983: release renames the held directory to a per-claim tombstone under a guard run
// before every rename attempt and before the fallback, falls back to an unlink and one rmdir when
// every attempt is refused, and never removes another holder's directory. Swaps made inside a
// patched fs function use only functions captured before any patch.

import { strict as assert } from 'assert';
import * as fs from 'fs';
import * as os from 'os';
import * as path from 'path';
import { Claim, RELEASE_ATTEMPTS, claimOwnership, releaseOwnership, tombstonePath } from '../../../shared/fileLock/lockOwnership';
import { RiskLock, acquireRiskLock } from '../../../shared/risk-store/riskStoreLock';

type Patchable = Record<string, unknown>;
// eslint-disable-next-line @typescript-eslint/no-var-requires
const realFs = require('fs') as Patchable;
// eslint-disable-next-line @typescript-eslint/no-var-requires
const { getLocks } = require('proper-lockfile/lib/lockfile') as { getLocks(): Record<string, unknown> };
const R = { rename: fs.renameSync, unlink: fs.unlinkSync, rmdir: fs.rmdirSync, mkdir: fs.mkdirSync };
const FAST_PATH_MS = 1000;
const errno = (code: string): Error => Object.assign(new Error(code), { code });

suite('lockRelease (#528 B224 FX983)', () => {
  let base = '';
  let risks = '';
  let lockDir = '';
  const undo: Array<() => void> = [];
  const patch = (name: string, impl: unknown): void => {
    const original = realFs[name];
    realFs[name] = impl;
    undo.push(() => { realFs[name] = original; });
  };
  const unpatch = (): void => { for (const restore of undo.splice(0).reverse()) restore(); };
  const isLock = (p: unknown): boolean => path.resolve(String(p)) === path.resolve(lockDir);
  const claimFresh = (): Claim => {
    fs.mkdirSync(lockDir);
    const claim = claimOwnership(lockDir, () => 0);
    assert.ok(claim, 'precondition: the claim succeeds');
    return claim!;
  };
  const acquire = (staleMs = 5000): RiskLock => acquireRiskLock(risks, { timeoutMs: 3000, staleMs });
  const markerOf = (): string => fs.readdirSync(lockDir)[0];
  const renameOfLock = (impl: (p: fs.PathLike, q: fs.PathLike) => void): void =>
    patch('renameSync', (p: fs.PathLike, q: fs.PathLike) => (isLock(p) ? impl(p, q) : R.rename(p, q)));
  const ageBack = (...paths: string[]): void => {
    const old = new Date(Date.now() - 60000);
    for (const p of paths) fs.utimesSync(p, old, old);
  };

  setup(() => {
    base = fs.mkdtempSync(path.join(os.tmpdir(), 'b224-rel-'));
    risks = path.join(base, 'risks.json');
    lockDir = `${risks}.lock`;
  });
  teardown(() => {
    unpatch();
    try { fs.rmSync(base, { recursive: true, force: true }); } catch { /* best effort */ }
  });

  test('U9 owned: lock and tombstone gone, parent as before', () => {
    const before = fs.readdirSync(base);
    const claim = claimFresh();
    releaseOwnership(claim, () => true);
    assert.equal(fs.existsSync(lockDir), false);
    assert.equal(fs.existsSync(tombstonePath(claim)), false);
    assert.deepEqual(fs.readdirSync(base), before);
  });

  for (const refusal of ['foreign', 'budget'] as const) {
    test(`U9 refused (${refusal}): the directory and its marker stay and the lock is never renamed`, () => {
      const claim = claimFresh();
      const kept = refusal === 'foreign' ? 'owner-2-00000000000000bb' : claim.marker;
      if (refusal === 'foreign') { fs.unlinkSync(path.join(lockDir, claim.marker)); fs.writeFileSync(path.join(lockDir, kept), ''); }
      let renames = 0;
      renameOfLock((p, q) => { renames++; R.rename(p, q); });
      releaseOwnership(claim, () => refusal !== 'budget');
      assert.equal(renames, 0, 'renameSync of the lock path is never called');
      assert.ok(fs.existsSync(lockDir), 'the directory stays');
      assert.ok(fs.existsSync(path.join(lockDir, kept)), 'the marker stays');
    });
  }

  test('U10 a claim that fails leaves no proper-lockfile state, and neither does a held lock', () => {
    fs.mkdirSync(lockDir);
    const foreign = path.join(lockDir, 'owner-2-00000000000000bb');
    fs.writeFileSync(foreign, '');
    let skipped = false;
    patch('mkdirSync', (p: fs.PathLike, o?: fs.MakeDirectoryOptions) => {
      if (isLock(p) && !skipped) { skipped = true; return undefined; }
      return R.mkdir(p, o);
    });
    const ours = (): string[] => Object.keys(getLocks()).filter((k) => k.startsWith(path.resolve(base)));
    assert.throws(() => acquireRiskLock(risks, { timeoutMs: 300, staleMs: 5000 }), (e: { code?: string }) => e.code === 'LOCK_TIMEOUT');
    assert.ok(skipped, 'precondition: the replaced-directory mkdir ran');
    assert.deepEqual(ours(), [], 'no getLocks() entry after the failed claim');
    assert.ok(fs.existsSync(foreign), 'the foreign marker stays');
    unpatch();
    fs.rmSync(lockDir, { recursive: true, force: true });
    const lock = acquire();
    assert.deepEqual(ours(), [], 'no getLocks() entry while held');
    lock.release();
  });

  test('U11 a handle open on the marker: the lock is gone, no tombstone, the next acquire is fast', () => {
    const lock = acquire();
    const fd = fs.openSync(path.join(lockDir, markerOf()), 'r');
    try {
      lock.release();
      assert.equal(fs.existsSync(lockDir), false, 'the lock directory is gone before the handle closes');
      assert.deepEqual(fs.readdirSync(base).filter((n) => n.startsWith('risks.json.lock.')), [], 'no tombstone');
    } finally { fs.closeSync(fd); }
    const t0 = Date.now();
    acquire().release();
    assert.ok(Date.now() - t0 < FAST_PATH_MS, `took ${Date.now() - t0} ms`);
  });

  test('U13 (i) one EBUSY rename: the retry renames; lock and tombstone gone', () => {
    const claim = claimFresh();
    let failed = false;
    renameOfLock((p, q) => { if (!failed) { failed = true; throw errno('EBUSY'); } R.rename(p, q); });
    releaseOwnership(claim, () => true);
    assert.ok(failed, 'precondition: the first rename failed');
    assert.equal(fs.existsSync(lockDir), false);
    assert.equal(fs.existsSync(tombstonePath(claim)), false);
  });

  test('U13 (ii) every rename EPERM: the fallback unlinks the marker and removes the directory', () => {
    const lock = acquire();
    renameOfLock(() => { throw errno('EPERM'); });
    lock.release();
    assert.equal(fs.existsSync(lockDir), false);
  });

  test('U13 (iii) the fallback rmdir fails: exactly one rmdir, the empty directory is left and reaped later', () => {
    const lock = acquire();
    let rmdirs = 0;
    renameOfLock(() => { throw errno('EPERM'); });
    patch('rmdirSync', (p: fs.PathLike) => { if (isLock(p)) { rmdirs++; throw errno('EPERM'); } R.rmdir(p); });
    assert.doesNotThrow(() => lock.release());
    assert.equal(rmdirs, 1, `rmdirSync of the lock path called exactly once (got ${rmdirs})`);
    assert.deepEqual(fs.readdirSync(lockDir), [], 'the empty directory is left');
    unpatch();
    ageBack(lockDir);
    acquire(2000).release();
    assert.equal(fs.existsSync(lockDir), false);
  });

  test('U13 (iv) the fallback unlink fails: marker and directory left, reaped once stale', () => {
    const lock = acquire();
    const marker = path.join(lockDir, markerOf());
    renameOfLock(() => { throw errno('EPERM'); });
    patch('unlinkSync', (p: fs.PathLike) => { if (path.resolve(String(p)) === path.resolve(marker)) throw errno('EBUSY'); R.unlink(p); });
    assert.doesNotThrow(() => lock.release());
    assert.ok(fs.existsSync(marker), 'the marker and the directory are left');
    unpatch();
    ageBack(marker, lockDir);
    acquire(2000).release();
    assert.equal(fs.existsSync(lockDir), false);
  });

  test('U13 (v) the tombstone marker cannot be unlinked: the lock path is free, the tombstone stays', () => {
    const lock = acquire();
    const marker = markerOf();
    const tombstoned = path.resolve(`${lockDir}.${marker}`, marker);
    patch('unlinkSync', (p: fs.PathLike) => { if (path.resolve(String(p)) === tombstoned) throw errno('EBUSY'); R.unlink(p); });
    assert.doesNotThrow(() => lock.release());
    assert.equal(fs.existsSync(lockDir), false, 'the lock path is free');
    assert.ok(fs.existsSync(tombstoned), 'the tombstone is left with its marker');
    unpatch();
    const t0 = Date.now();
    acquire().release();
    assert.ok(Date.now() - t0 < FAST_PATH_MS, `took ${Date.now() - t0} ms`);
  });

  test('U13 (vi) V10: the fallback slot runs its own guard', () => {
    const claim = claimFresh();
    let renames = 0;
    let spent = false;
    let rmdirs = 0;
    renameOfLock(() => { renames++; if (renames === RELEASE_ATTEMPTS) spent = true; throw errno('EPERM'); });
    patch('rmdirSync', (p: fs.PathLike) => { if (isLock(p)) rmdirs++; R.rmdir(p); });
    releaseOwnership(claim, () => !spent);
    assert.equal(renames, RELEASE_ATTEMPTS, `${RELEASE_ATTEMPTS} rename attempts`);
    assert.ok(fs.existsSync(path.join(lockDir, claim.marker)), 'the directory and the marker stay');
    assert.equal(rmdirs, 0, 'rmdirSync of the lock path is never called');
  });
});
