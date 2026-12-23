// #528 B224: the owner file in one process. Each case injects one refusal or
// one ordering through fs and checks what the next acquire gets.

import { strict as assert } from 'assert';
import * as fs from 'fs';
import * as os from 'os';
import * as path from 'path';
import { withNonceLock } from '../../../governance/nonceStore';
import { evidencePath, persistOpenHandsObservations } from '../../../integrations/agent-observe/openhands-import';
import { acquireFileLock, FileLock, LockErrors } from '../../../shared/fileLock/crossProcessLock';
import { clearStaleLock, LockOwner } from '../../../shared/fileLock/lockOwner';
import { RiskStore } from '../../../shared/risk-store';

type FsCall = (p: fs.PathLike, ...rest: unknown[]) => unknown;
// eslint-disable-next-line @typescript-eslint/no-var-requires
const realFs = require('fs') as Record<string, FsCall>;

/** The next acquire must not wait: the slow path takes the 5000 ms stale time. */
const AT_ONCE_MS = 1000;
const WAIT = { timeoutMs: 3000, staleMs: 5000 };

const coded = (code: string, message = code): Error => Object.assign(new Error(message), { code });
const ERRORS: LockErrors = {
  timeout: (code) => coded('LOCK_TIMEOUT', `timeout ${code}`),
  blocked: (code) => coded('LOCK_BLOCKED', `blocked ${code}`),
  lost: () => coded('LOCK_LOST'),
  reentrant: () => coded('REENTRANT'),
};

function messageOf(fn: () => unknown): string {
  try { fn(); } catch (e) { return `${(e as { code?: string }).code}: ${(e as Error).message}`; }
  return 'no error';
}

suite('Lock owner file (#528 B224)', function () {
  this.timeout(20000);
  let dir = '';
  const undo: Array<() => void> = [];
  const file = (): string => path.join(dir, 'x');
  const lockDir = (): string => `${file()}.lock`;
  const acquire = (staleMs = WAIT.staleMs): FileLock => acquireFileLock(file(), { ...WAIT, staleMs, label: 'test', errors: ERRORS });
  const age = (d = lockDir()): void => { const old = new Date(Date.now() - 60000); fs.utimesSync(d, old, old); };

  setup(() => { dir = fs.mkdtempSync(path.join(os.tmpdir(), 'lock-owner-')); });
  teardown(() => {
    for (const u of undo.splice(0).reverse()) u();
    fs.rmSync(dir, { recursive: true, force: true });
  });

  function patch(name: string, impl: (real: FsCall) => FsCall): void {
    const real = realFs[name];
    realFs[name] = impl(real);
    undo.push(() => { realFs[name] = real; });
  }

  /** Refuse the first `times` matching calls; `before` runs with each refusal. */
  function refuse(name: string, code: string, matches: (p: string) => boolean, times = 1, before = (): void => undefined): () => number {
    let refused = 0;
    patch(name, (real) => (p, ...rest) => {
      if (refused < times && matches(String(p))) { refused++; before(); throw coded(code); }
      return real(p, ...rest);
    });
    return () => refused;
  }

  function plantStale(d: string, ...names: string[]): void {
    fs.mkdirSync(d, { recursive: true });
    for (const n of names) fs.writeFileSync(path.join(d, n), '');
    age(d);
  }
  const owner = (letter: string): string => `owner-1-${letter.repeat(24)}`;
  const inLock = (p: string): boolean => p.startsWith(lockDir() + path.sep);

  function assertAcquiredAtOnce(): void {
    const t0 = Date.now();
    acquire().release();
    assert.ok(Date.now() - t0 < AT_ONCE_MS, `the next acquire took ${Date.now() - t0} ms`);
    assert.equal(fs.existsSync(lockDir()), false);
  }

  test('B224-5 a holder that runs its event loop past a refresh, inside its budget, still holds the lock', async () => {
    const lock = acquire(4000); // refreshed after 2000 ms, budget 3000 ms
    const before = fs.lstatSync(lockDir()).mtimeMs;
    await new Promise((resolve) => setTimeout(resolve, 2400));
    assert.notEqual(fs.lstatSync(lockDir()).mtimeMs, before, 'inconclusive: no refresh happened');
    lock.assertHeld();
    lock.release();
    assert.equal(fs.existsSync(lockDir()), false);
  });

  test('B224-6 a live lock is not cleared, also when it becomes fresh between listing and judging', () => {
    fs.mkdirSync(lockDir());
    fs.writeFileSync(path.join(lockDir(), owner('a')), '');
    assert.equal(clearStaleLock(lockDir(), 2000), false);
    age();
    patch('readdirSync', (real) => (p, ...rest) => {
      const names = real(p, ...rest);
      if (String(p) === lockDir()) fs.utimesSync(lockDir(), new Date(), new Date());
      return names;
    });
    assert.equal(clearStaleLock(lockDir(), 2000), false);
    assert.deepEqual(fs.readdirSync(lockDir()), [owner('a')]);
  });

  test('B224-7 a stale lock of another account is refused at once, a live one is waited for', function () {
    if (process.platform === 'win32') this.skip(); // there a refusal can pass, so it stays a wait
    fs.mkdirSync(lockDir());
    refuse('readdirSync', 'EACCES', (p) => p === lockDir(), Infinity);
    assert.match(messageOf(() => acquireFileLock(file(), { timeoutMs: 200, staleMs: 5000, label: 'test', errors: ERRORS })), /LOCK_TIMEOUT/);
    undo.splice(0).reverse().forEach((u) => u());
    age(); // stale and empty: it is removed without being read
    refuse('readdirSync', 'EACCES', (p) => p === lockDir());
    assert.equal(clearStaleLock(lockDir(), 5000), true);
    assert.equal(fs.existsSync(lockDir()), false);
    for (const call of ['unlinkSync', 'readdirSync']) {
      const ws = path.join(dir, call);
      const lock = path.join(ws, '.failsafe', 'risks', 'risks.json.lock');
      plantStale(lock, owner('a'));
      refuse(call, 'EACCES', (p) => p.startsWith(lock), Infinity);
      const t0 = Date.now();
      const message = messageOf(() => new RiskStore(ws).mutate((doc) => { doc.risks.push({ id: 'n' }); }));
      assert.ok(Date.now() - t0 < AT_ONCE_MS, `${call}: took ${Date.now() - t0} ms`);
      assert.match(message, /LOCK_BLOCKED.*left by another account.*\.failsafe\/risks\/risks\.json\.lock/);
      undo.splice(0).reverse().forEach((u) => u());
    }
  });

  test('B224-7b the nonce store and the OpenHands import name the lock directory to remove', async () => {
    const nonces = path.join(dir, '.failsafe', 'security', 'nonces.json');
    plantStale(`${nonces}.lock`, 'not-an-owner');
    assert.match(messageOf(() => withNonceLock(nonces, WAIT, () => undefined)), /LOCK_BLOCKED.*\.failsafe\/security\/nonces\.json\.lock/);
    plantStale(`${evidencePath(dir)}.lock`, 'not-an-owner');
    const deps = { keys: { ensureKey: async () => undefined } } as unknown as Parameters<typeof persistOpenHandsObservations>[4];
    await assert.rejects(persistOpenHandsObservations(dir, 'export.json', Buffer.from(''), [], deps),
      /OPENHANDS_IMPORT_LOCKED.*\.failsafe\/logs\/openhands-imports\.jsonl\.lock/);
  });

  test('B224-8 release: the owner file refused once, the next acquire is immediate', () => {
    const lock = acquire();
    const refused = refuse('unlinkSync', 'EBUSY', inLock);
    lock.release();
    assert.equal(refused(), 1, 'inconclusive: nothing was refused');
    assertAcquiredAtOnce();
  });

  test('B224-8b release: a deleted owner file that leaves the listing late does not leave the lock', () => {
    const lock = acquire();
    const later = new Date(Date.now() + 3);
    const refused = refuse('rmdirSync', 'ENOTEMPTY', (p) => p === lockDir(), 1, () => fs.utimesSync(lockDir(), later, later));
    lock.release();
    assert.equal(refused(), 1, 'inconclusive: nothing was refused');
    assertAcquiredAtOnce();
  });

  for (const code of ['EBUSY', 'ENOTEMPTY']) {
    test(`B224-9 recovery: rmdir refused once with ${code}, the lock is taken at once`, () => {
      plantStale(lockDir(), owner('a'));
      const refused = refuse('rmdirSync', code, (p) => p === lockDir());
      assertAcquiredAtOnce();
      assert.equal(refused(), 1, 'inconclusive: nothing was refused');
    });
  }

  test('B224-9b recovery: one of two old owner files refused once, the lock is taken at once', () => {
    plantStale(lockDir(), owner('a'), owner('b'));
    const refused = refuse('unlinkSync', 'EBUSY', (p) => p.endsWith(owner('b')));
    assertAcquiredAtOnce();
    assert.equal(refused(), 1, 'inconclusive: nothing was refused');
  });

  for (const call of ['unlinkSync', 'rmdirSync']) {
    test(`B224-10 withdrawing: ${call} refused once leaves no lock behind`, () => {
      const loser = new LockOwner(lockDir());
      const rival = path.join(lockDir(), owner('b'));
      patch('readdirSync', (real) => (p, ...rest) => {
        if (String(p) === lockDir()) fs.writeFileSync(rival, '');
        const names = real(p, ...rest);
        if (String(p) === lockDir()) fs.unlinkSync(rival);
        return names;
      });
      assert.match(messageOf(() => { refuse(call, 'EBUSY', (p) => p !== rival && (p === lockDir() || inLock(p))); loser.take(); }), /EEXIST/);
      assert.equal(fs.existsSync(lockDir()), false);
    });
  }

  test('B224-11 a recovery that listed an earlier attempt of this holder cannot delete its new owner file', () => {
    const holder = new LockOwner(lockDir());
    let late = '';
    let paused = false;
    patch('readdirSync', (real) => (p, ...rest) => {
      if (String(p) !== lockDir() || paused) return real(p, ...rest);
      paused = true; // the holder stops between writing its file and listing, past the stale time
      age();
      refuse('unlinkSync', 'PAUSED', (f) => { late = f; return true; });
      assert.throws(() => clearStaleLock(lockDir(), 2000), /PAUSED/); // one recovery listed, judged, and stops
      assert.equal(clearStaleLock(lockDir(), 2000), true); // another one finishes
      return real(p, ...rest);
    });
    assert.match(messageOf(() => holder.take()), /EEXIST/);
    holder.take();
    assert.equal(holder.holds(), true);
    assert.ok(late.startsWith(lockDir()), 'inconclusive: the first recovery deleted nothing');
    fs.rmSync(late, { force: true }); // the first recovery goes on
    assert.equal(holder.holds(), true, 'the late delete hit the new owner file');
  });

  test('B224-12 a taker whose own file is gone from the listing does not take the lock', () => {
    const holder = new LockOwner(lockDir());
    patch('readdirSync', (real) => (p, ...rest) => {
      if (String(p) === lockDir()) for (const n of real(p) as string[]) fs.unlinkSync(path.join(lockDir(), n));
      return real(p, ...rest);
    });
    assert.match(messageOf(() => holder.take()), /EEXIST/);
    assert.equal(fs.existsSync(lockDir()), false);
  });
});
