// #528 B224 FX983: lock ownership needs the exact sole marker in a real directory; a replaced
// directory is never owned; a claimed lock cannot be removed by rmdir; the budget counts from
// before the marker. Swaps made inside a patched fs function use only functions captured
// before any patch, and never fs.rmSync while a patch is active.

import { strict as assert } from 'assert';
import * as fs from 'fs';
import * as os from 'os';
import * as path from 'path';
import { MARKER_PATTERN, claimOwnership, isOwned, releaseOwnership } from '../../../shared/fileLock/lockOwnership';
import { acquireRiskLock } from '../../../shared/risk-store/riskStoreLock';
import { RiskStoreError } from '../../../shared/risk-store';

type Patchable = Record<string, unknown>;
// eslint-disable-next-line @typescript-eslint/no-var-requires
const realFs = require('fs') as Patchable;
const R = { lstat: fs.lstatSync, rmdir: fs.rmdirSync, symlink: fs.symlinkSync, open: fs.openSync };
const LINK_TYPE = process.platform === 'win32' ? 'junction' : 'dir';

suite('lockOwnership (#528 B224 FX983)', () => {
  let base = '';
  let lockDir = '';
  const undo: Array<() => void> = [];
  const patch = (name: string, impl: unknown): void => {
    const original = realFs[name];
    realFs[name] = impl;
    undo.push(() => { realFs[name] = original; });
  };
  const past = (): Date => new Date(Date.now() - 60000);
  const claimFresh = (): NonNullable<ReturnType<typeof claimOwnership>> => {
    fs.mkdirSync(lockDir);
    const claim = claimOwnership(lockDir, () => 0);
    assert.ok(claim, 'precondition: the claim succeeds');
    return claim!;
  };
  const outsideDir = (): string => { const out = path.join(base, 'outside'); fs.mkdirSync(out); return out; };

  setup(() => {
    base = fs.mkdtempSync(path.join(os.tmpdir(), 'b224-own-'));
    lockDir = path.join(base, 'risks.json.lock');
  });
  teardown(() => {
    for (const restore of undo.splice(0).reverse()) restore();
    try { fs.rmSync(base, { recursive: true, force: true }); } catch { /* best effort */ }
  });

  test('U1 a claim leaves exactly one marker; two claims in a row use different markers', () => {
    const first = claimFresh();
    assert.deepEqual(fs.readdirSync(lockDir), [first.marker]);
    assert.match(first.marker, MARKER_PATTERN);
    releaseOwnership(first, () => true);
    assert.equal(fs.existsSync(lockDir), false, 'precondition: the first claim was released');
    const second = claimFresh();
    assert.deepEqual(fs.readdirSync(lockDir), [second.marker]);
    assert.notEqual(second.marker, first.marker);
    releaseOwnership(second, () => true);
  });

  test('U2 with another marker present the claim is null and only the foreign marker remains', () => {
    fs.mkdirSync(lockDir);
    const foreign = 'owner-9-00000000000000ff';
    fs.writeFileSync(path.join(lockDir, foreign), '');
    assert.equal(claimOwnership(lockDir, () => 0), null, 'claim must be null');
    assert.deepEqual(fs.readdirSync(lockDir), [foreign]);
  });

  test('U3 (i) a missing directory or a link in place: null, nothing created or written', () => {
    assert.equal(claimOwnership(lockDir, () => 0), null);
    assert.equal(fs.existsSync(lockDir), false, 'nothing created');
    const out = outsideDir();
    fs.utimesSync(out, past(), past());
    const before = R.lstat(out, { bigint: true }).mtimeNs;
    fs.symlinkSync(out, lockDir, LINK_TYPE);
    assert.equal(claimOwnership(lockDir, () => 0), null);
    assert.deepEqual(fs.readdirSync(out), [], 'the outside directory stays empty');
    assert.equal(R.lstat(out, { bigint: true }).mtimeNs, before, 'nothing was written through the link');
  });

  test('U3 (ii) V8: a link swapped in after the real-directory check receives and loses the marker', () => {
    const out = outsideDir();
    fs.mkdirSync(lockDir);
    let swapped = false;
    patch('lstatSync', (p: fs.PathLike, o?: fs.StatOptions) => {
      const st = R.lstat(p, o as fs.StatOptions);
      if (String(p) === lockDir && !swapped) { swapped = true; R.rmdir(lockDir); R.symlink(out, lockDir, LINK_TYPE); }
      return st;
    });
    assert.equal(claimOwnership(lockDir, () => 0), null, 'the claim returns null');
    assert.ok(swapped, 'precondition: the swap ran');
    assert.deepEqual(fs.readdirSync(out), [], 'the marker created through the link was discarded through it');
  });

  test('U7 rmdir of a claimed directory is ENOTEMPTY and the claim is still owned', () => {
    const claim = claimFresh();
    assert.throws(() => fs.rmdirSync(lockDir), (e: NodeJS.ErrnoException) => e.code === 'ENOTEMPTY');
    assert.equal(isOwned(claim), true);
  });

  test('U8 owned after a claim; not after unlink, replacement, or through a link holding the marker', () => {
    const unlinked = claimFresh();
    assert.equal(isOwned(unlinked), true, 'owned after the claim');
    fs.unlinkSync(path.join(lockDir, unlinked.marker));
    assert.equal(isOwned(unlinked), false, 'not owned after the marker is unlinked');
    fs.rmdirSync(lockDir);

    const replaced = claimFresh();
    fs.rmSync(lockDir, { recursive: true, force: true });
    fs.mkdirSync(lockDir);
    assert.equal(isOwned(replaced), false, 'not owned after the directory is replaced');
    fs.rmdirSync(lockDir);

    const linked = claimFresh();
    const out = outsideDir();
    fs.writeFileSync(path.join(out, linked.marker), '');
    fs.unlinkSync(path.join(lockDir, linked.marker));
    fs.rmdirSync(lockDir);
    fs.symlinkSync(out, lockDir, LINK_TYPE);
    assert.equal(isOwned(linked), false, 'not owned through a link to a directory holding the marker');
  });

  test('U12 V5: the budget counts from before the marker is created', () => {
    const clock = { t: 0 };
    const risks = path.join(base, 'risks.json');
    patch('openSync', (p: fs.PathLike, flags: fs.OpenMode, mode?: fs.Mode) => {
      if (path.dirname(path.resolve(String(p))) === path.resolve(lockDir) && flags === 'wx') clock.t += 3500;
      return R.open(p, flags, mode);
    });
    const lock = acquireRiskLock(risks, { timeoutMs: 1000, staleMs: 5000, now: () => clock.t });
    clock.t += 600;
    assert.throws(() => lock.assertHeld(), (e: unknown) => e instanceof RiskStoreError && e.code === 'LOCK_LOST');
    lock.release();
  });
});
