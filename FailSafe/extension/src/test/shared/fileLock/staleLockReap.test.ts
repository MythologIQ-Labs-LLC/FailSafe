// #528 B224 FX983: a stale lock is removed only after the directory is verified real and every
// marker stale; links are refused; a replacement directory that is held or linked survives;
// every reap error is a typed refusal. Swaps made inside a patched fs function use only
// functions captured before any patch, and never fs.rmSync while a patch is active.

import { strict as assert } from 'assert';
import * as fs from 'fs';
import * as os from 'os';
import * as path from 'path';
import { reapStale } from '../../../shared/fileLock/staleLockReap';
import { acquireRiskLock } from '../../../shared/risk-store/riskStoreLock';
import { RiskStoreError } from '../../../shared/risk-store';

type Patchable = Record<string, unknown>;
type FsFn = (p: fs.PathLike, o?: unknown) => unknown;
// eslint-disable-next-line @typescript-eslint/no-var-requires
const realFs = require('fs') as Patchable;
const R: Record<string, FsFn> = {
  lstatSync: fs.lstatSync as FsFn, readdirSync: fs.readdirSync as FsFn,
  unlinkSync: fs.unlinkSync as FsFn, rmdirSync: fs.rmdirSync as FsFn, mkdirSync: fs.mkdirSync as FsFn,
};
const realSymlink = fs.symlinkSync;
const realWrite = fs.writeFileSync;
const LINK_TYPE = process.platform === 'win32' ? 'junction' : 'dir';
const STALE = 'owner-1-00000000000000aa';
const errno = (code: string): Error => Object.assign(new Error(code), { code });

suite('staleLockReap (#528 B224 FX983)', () => {
  let base = '';
  let lockDir = '';
  const undo: Array<() => void> = [];
  const patch = (name: string, impl: unknown): void => {
    const original = realFs[name];
    realFs[name] = impl;
    undo.push(() => { realFs[name] = original; });
  };
  const unpatch = (): void => { for (const restore of undo.splice(0).reverse()) restore(); };
  const ageBack = (...paths: string[]): void => {
    const old = new Date(Date.now() - 60000);
    for (const p of paths) fs.utimesSync(p, old, old);
  };
  const exists = (p: string): boolean => { try { fs.lstatSync(p); return true; } catch { return false; } };
  const staleMarked = (): string => {
    fs.mkdirSync(lockDir);
    const marker = path.join(lockDir, STALE);
    fs.writeFileSync(marker, '');
    ageBack(marker, lockDir);
    return marker;
  };
  const outsideDir = (): string => { const out = path.join(base, 'outside'); fs.mkdirSync(out); return out; };
  const inLockDir = (p: unknown): boolean => {
    const r = path.resolve(String(p));
    return r === path.resolve(lockDir) || path.dirname(r) === path.resolve(lockDir);
  };

  setup(() => {
    base = fs.mkdtempSync(path.join(os.tmpdir(), 'b224-reap-'));
    lockDir = path.join(base, 'risks.json.lock');
  });
  teardown(() => {
    unpatch();
    try { fs.rmSync(base, { recursive: true, force: true }); } catch { /* best effort */ }
  });

  test('U4 an empty stale directory is removed; a fresh one is not', () => {
    fs.mkdirSync(lockDir);
    ageBack(lockDir);
    assert.equal(reapStale(lockDir, 5000), 'ELOCKED');
    assert.equal(exists(lockDir), false, 'the stale empty directory is removed');
    fs.mkdirSync(lockDir);
    assert.equal(reapStale(lockDir, 5000), 'ELOCKED');
    assert.ok(exists(lockDir), 'the fresh empty directory stays');
  });

  test('U5 a stale marker is removed with its directory; a fresh marker keeps both', () => {
    staleMarked();
    assert.equal(reapStale(lockDir, 5000), 'ELOCKED');
    assert.equal(exists(lockDir), false, 'directory and stale marker removed');
    fs.mkdirSync(lockDir);
    const fresh = path.join(lockDir, STALE);
    fs.writeFileSync(fresh, '');
    ageBack(lockDir);
    assert.equal(reapStale(lockDir, 5000), 'ELOCKED');
    assert.ok(exists(fresh), 'fresh marker: nothing removed');
  });

  test('U6 a non-marker entry is ENOTEMPTY and nothing is removed', () => {
    const marker = staleMarked();
    const other = path.join(lockDir, 'committed.txt');
    fs.writeFileSync(other, 'x');
    ageBack(other, lockDir);
    assert.equal(reapStale(lockDir, 5000), 'ENOTEMPTY');
    assert.ok(exists(marker) && exists(other), 'nothing removed');
  });

  test('U14 (i) a link to a stale outside directory is ENOTDIR, never listed, and blocks the store', () => {
    const out = outsideDir();
    const file = path.join(out, 'owner-1-0123456789abcdef');
    fs.writeFileSync(file, '');
    ageBack(file, out);
    fs.symlinkSync(out, lockDir, LINK_TYPE);
    let listed = 0;
    patch('readdirSync', (p: fs.PathLike, o?: unknown) => { if (path.resolve(String(p)) === path.resolve(lockDir)) listed++; return R.readdirSync(p, o); });
    assert.equal(reapStale(lockDir, 5000), 'ENOTDIR');
    assert.equal(listed, 0, 'nothing behind the link is listed');
    const t0 = Date.now();
    assert.throws(() => acquireRiskLock(path.join(base, 'risks.json'), { timeoutMs: 3000, staleMs: 5000 }),
      (e: unknown) => e instanceof RiskStoreError && e.code === 'LOCK_BLOCKED');
    assert.ok(Date.now() - t0 < 1000, `took ${Date.now() - t0} ms`);
    assert.ok(exists(file), 'the outside file is intact');
    assert.ok(fs.lstatSync(lockDir).isSymbolicLink(), 'the link is intact');
  });

  test('U14 (ii) a link to a fresh outside directory is ENOTDIR (decided by lstat alone)', () => {
    fs.symlinkSync(outsideDir(), lockDir, LINK_TYPE);
    assert.equal(reapStale(lockDir, 5000), 'ENOTDIR');
  });

  test('U15 V2: every fs error of the reap maps to a code; EIO blocks the store with a typed error', () => {
    const expected: Record<string, string> = { ENOENT: 'ELOCKED', EPERM: 'EPERM', EACCES: 'EACCES', EBUSY: 'EBUSY', EIO: 'EIO' };
    for (const fn of ['lstatSync', 'readdirSync', 'unlinkSync', 'rmdirSync']) {
      for (const code of Object.keys(expected)) {
        staleMarked();
        let fired = false;
        patch(fn, (p: fs.PathLike, o?: unknown) => {
          if (!fired && inLockDir(p)) { fired = true; throw errno(code); }
          return R[fn](p, o);
        });
        let result: string;
        try { result = reapStale(lockDir, 5000); } catch (e) { result = `THROWN ${(e as { code?: string }).code}`; }
        unpatch();
        fs.rmSync(lockDir, { recursive: true, force: true });
        assert.equal(result, expected[code], `${fn} ${code}`);
      }
      staleMarked();
      let fired = false;
      patch(fn, (p: fs.PathLike, o?: unknown) => { if (!fired && inLockDir(p)) { fired = true; throw errno('EIO'); } return R[fn](p, o); });
      assert.throws(() => acquireRiskLock(path.join(base, 'risks.json'), { timeoutMs: 3000, staleMs: 5000 }),
        (e: unknown) => e instanceof RiskStoreError && e.code === 'LOCK_BLOCKED' && e.message.includes('(EIO)'), `${fn} EIO through acquire`);
      unpatch();
      fs.rmSync(lockDir, { recursive: true, force: true });
    }
  });

  for (const shape of ['a', 'b'] as const) {
    test(`U16 (${shape}) V7: a replacement after the listing ${shape === 'a' ? 'that is held' : 'that is a link'} survives`, () => {
      staleMarked();
      const out = outsideDir();
      const outsideFile = path.join(out, STALE);
      if (shape === 'b') { fs.writeFileSync(outsideFile, ''); ageBack(outsideFile); }
      const held = path.join(lockDir, 'owner-2-fedcba9876543210');
      let swapped = false;
      patch('readdirSync', (p: fs.PathLike, o?: unknown) => {
        const names = R.readdirSync(p, o);
        if (path.resolve(String(p)) !== path.resolve(lockDir) || swapped) return names;
        swapped = true;
        R.unlinkSync(path.join(lockDir, STALE));
        R.rmdirSync(lockDir);
        if (shape === 'a') { R.mkdirSync(lockDir); realWrite(held, ''); } else realSymlink(out, lockDir, LINK_TYPE);
        return names;
      });
      const result = reapStale(lockDir, 5000);
      assert.ok(swapped, 'precondition: the swap ran');
      if (shape === 'a') {
        assert.equal(result, 'ELOCKED');
        assert.ok(exists(held), 'the replacement and its marker are intact');
      } else {
        assert.equal(result, 'ENOTDIR');
        assert.ok(exists(outsideFile), 'the outside file is intact');
        assert.ok(fs.lstatSync(lockDir).isSymbolicLink(), 'the link is intact');
      }
    });
  }

  test('U16 (c) the re-check before rmdir refuses a link swapped in after the last unlink', () => {
    staleMarked();
    const out = outsideDir();
    const stale = path.resolve(lockDir, STALE);
    patch('unlinkSync', (p: fs.PathLike) => {
      R.unlinkSync(p);
      if (path.resolve(String(p)) === stale) { R.rmdirSync(lockDir); realSymlink(out, lockDir, LINK_TYPE); }
    });
    assert.equal(reapStale(lockDir, 5000), 'ENOTDIR');
    assert.ok(exists(lockDir) && fs.lstatSync(lockDir).isSymbolicLink(), 'the link is intact');
  });
});
