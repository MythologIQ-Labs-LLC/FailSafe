# Plan: verifiable lock ownership so simultaneous stale-lock recovery cannot lose an acknowledged risk update (#528 B224)

**change_class**: hotfix
**doc_tier**: standard
**terms**: none
**iteration**: 1
**Risk Grade**: L2
**Baseline**: protected `main@d06c666b10ce622ed25868aa3f9b84aa025233fc`
**Branch**: `fix/528-b224-stale-lock-recovery` (isolated worktree; not pushed)
**originating_remediation**: FailSafe #528 residual B224 (BACKLOG B224; CHANGELOG `[6.0.8]` Known limitations). Owner authorization 9 section 4 (2026-12-22) asks for an independent native reproduction and a bounded plan before implementation. Registration comment: https://github.com/MythologIQ-Labs-LLC/FailSafe/issues/528#issuecomment-7934482945

**boundaries**:
- limitations: the fix makes lock ownership verifiable and stops any process from removing a lock it has not verified as stale; it does not make a file-system lock a lease with fencing. A holder that stalls for more than the existing 1000 ms margin between its last ownership check and its rename can still overwrite a later holder (pre-existing; `LOCK_MARGIN_MS`, unchanged). When two recoverers both write a marker into the same directory, both back off and the directory waits out `staleMs` before anyone takes it; in that rare case a mutate can end LOCK_TIMEOUT (a refusal, never a lost update). A process that exits abnormally while holding the lock leaves its marked directory for stale recovery: proper-lockfile's exit hook can no longer remove a non-empty directory. Windows is qualified locally; Linux is covered only by the hosted Linux job and by the owner's Linux re-run (Q1)
- non_goals: replacing proper-lockfile; changing `LockQueue` fairness, the lock budget, `staleMs`, lock timeouts or any RiskStore read, compare or write path; changing the nonce store's per-nonce markers (FX985) or the OpenHands legacy-lock handling (B231); protecting FailSafe builds older than this fix against each other
- exclusions: version bump, tag, release, any `.github/workflows/**` change, any new dependency, any lockfile change, live installed-host acceptance (separate gate after seal)

## Open Questions

- **Q1 Linux evidence** (disclosed, acceptance gate): no Linux host is available locally (no WSL). Quinn's report is from Linux. Linux evidence for this plan comes from (a) the hosted Linux job running the extension-host suite, which includes the new tests, on the pushed head, read from its log, and (b) an owner or Quinn re-run of the free-running harness on Linux x64 against the built fix. Until then the Linux row is open.
- **Q2 Mixed versions** (disclosed, non-blocking): a FailSafe build older than this fix, on the same workspace, still recovers stale locks blindly. A marked stale lock makes that old build fail LOCK_BLOCKED (proper-lockfile's `rmdir` gets ENOTEMPTY) until a fixed build reaps it. An old build can still blindly remove a fixed build's unmarked directory in the instant between `mkdir` and the marker write; the fixed build's claim check (LD4) then refuses ownership, so no fixed-build holder is displaced after it has claimed.
- **Q3 Research gate** (disclosed): this session has no research gate. The reproduction in "Evidence" below takes its place. No gate override event was emitted because no operator confirmation was available to this agent. The auditor decides whether Step 0 is satisfied.

## Evidence (independent reproduction, 2026-12-21)

Host: Windows 11 x64, 16 logical CPUs, Node v24.19.0, `npm ci --ignore-scripts` and `tsc -p ./` at the baseline. No Linux host. Harness, child scripts and raw results: `.failsafe/governance/evidence/issue-528-b224/repro/`. Each round uses a fresh temporary workspace with `risks.json` = `{"risks":[]}` and an empty `risks.json.lock` directory dated 60 s in the past. Two `node` processes are released together, and each makes one `RiskStore.mutate` that pushes its own id. Then `risks.json` is read from disk.

| Run | Rounds | Attempts | Acknowledged | LOCK_LOST | Acknowledged but missing |
|---|---|---|---|---|---|
| Free-running, idle (4 x 300) | 1200 | 2400 | 2398 | 2 | 0 |
| Free-running, fs tracing | 100 | 200 | 200 | 0 | 0 |
| Free-running, 8 busy loops | 300 | 600 | 600 | 0 | 0 |
| Free-running, 24 busy loops | 300 | 600 | 600 | 0 | 1 |
| Forced interleaving, identity variant | 120 | 240 | 240 | 0 | 120 |
| Forced interleaving, window variant | 120 | 240 | 239 | 1 | 119 |

The forced runs (`child-gated.cjs`) leave product code untouched. They pause only `fs` calls inside the two children:
- both processes judge the lock stale before either removes it;
- B removes the lock only after A has created its fresh one;
- each writer waits before its `risks.json` rename until the other writer also reaches its rename.

In the identity variant, A also reads its lock identity only after B has replaced A's directory. The first free-running idle batch ran an earlier copy of `harness.cjs`; the committed copy adds trace classification behind `trace=1`, and the code path with `trace=0` is unchanged. After the runs, both committed child scripts were changed in one place only: they resolve the build path with `path.resolve`, so that a relative path such as `FailSafe/extension/out` works. A 3-round forced re-check with the changed scripts lost 3 of 3, as before. The free-running rate is low (one loss in 1,900 rounds). The forced interleaving is the deterministic proof.

## Locked decisions

- **LD1 (blind stale removal is the root cause)**: `crossProcessLock.tryLock` calls proper-lockfile `lockSync` with `stale`. proper-lockfile 4.1.2 stats an existing lock and, when it is stale, removes it by path with no ownership check before it retries `mkdir`. Its sync adapter maps `rmdir` to the `rmdirSync` of the `fs` object it is given. Its `stale` option has a floor of 2000 ms and cannot be switched off. So a second recoverer's `rmdir` removes the first recoverer's fresh directory. Evidence (proper-lockfile is read from the `npm ci` install of the baseline lockfile):
  - git show d06c666b:FailSafe/extension/src/shared/fileLock/crossProcessLock.ts | grep -n 'return lockfile.lockSync' -> 126:    return lockfile.lockSync(file, {
  - git show d06c666b:FailSafe/extension/src/shared/fileLock/crossProcessLock.ts | grep -n 'stale: opts.staleMs' -> 128:      stale: opts.staleMs,
  - git show d06c666b:FailSafe/extension/package-lock.json | grep -n -A1 '"node_modules/proper-lockfile": {' -> 7247:      "version": "4.1.2",
  - grep -n 'options.fs.stat(lockfilePath' FailSafe/extension/node_modules/proper-lockfile/lib/lockfile.js -> 56:        options.fs.stat(lockfilePath, (err, stat) => {
  - grep -n 'removeLock(file, options, (err)' FailSafe/extension/node_modules/proper-lockfile/lib/lockfile.js -> 73:            removeLock(file, options, (err) => {
  - grep -n 'options.fs.rmdir(getLockFile' FailSafe/extension/node_modules/proper-lockfile/lib/lockfile.js -> 90:    options.fs.rmdir(getLockFile(file, options), (err) => {
  - grep -n 'options.stale = Math.max' FailSafe/extension/node_modules/proper-lockfile/lib/lockfile.js -> 219:    options.stale = Math.max(options.stale || 0, 2000);
  - grep -n 'const methods' FailSafe/extension/node_modules/proper-lockfile/lib/adapter.js -> 6:    const methods = ['mkdir', 'realpath', 'stat', 'rmdir', 'utimes'];
- **LD2 (why the identity check does not catch it)**: identity is read once, after `waitForLock`, and compared by `stillOurs`. If A reads its identity after B's replacement, both processes hold B's identity. If A has already passed `assertHeld`, nothing checks again before the rename.
  - git show d06c666b:FailSafe/extension/src/shared/fileLock/crossProcessLock.ts | grep -n 'const identity = readIdentity' -> 183:  const identity = readIdentity(lockDir);
  - git show d06c666b:FailSafe/extension/src/shared/fileLock/crossProcessLock.ts | grep -n 'const stillOurs' -> 186:  const stillOurs = (): boolean => budgetLeft() && sameIdentity(identity, readIdentity(lockDir));
- **LD3 (why the byte compare does not catch it)**: `RiskStore.writeChecked` checks ownership, compares bytes, and then writes, fsyncs and renames. Two holders can both pass the compare before either renames.
  - git show d06c666b:FailSafe/extension/src/shared/risk-store/RiskStore.ts | grep -n 'lock.assertHeld' -> 217:      lock.assertHeld();
  - git show d06c666b:FailSafe/extension/src/shared/risk-store/RiskStore.ts | grep -n 'const unchanged' -> 220:      const unchanged = current === null ? raw === null : raw !== null && current.equals(raw);
  - git show d06c666b:FailSafe/extension/src/shared/risk-store/RiskStore.ts | grep -n 'writeFileAtomicSync(this.risksPath' -> 223:        writeFileAtomicSync(this.risksPath, text);
  - git show d06c666b:FailSafe/extension/src/shared/writeFileAtomic.ts | grep -n 'fs.fsyncSync(fd)' -> 49:      fs.fsyncSync(fd);
  - git show d06c666b:FailSafe/extension/src/shared/writeFileAtomic.ts | grep -n 'renameWithRetry(tmp, target)' -> 53:    renameWithRetry(tmp, target);
- **LD4 (ownership marker; the fix)**: a live lock directory always holds exactly one ownership marker file named `owner-<pid>-<16 lowercase hex>` (random per acquisition). A process owns the lock only after all four steps hold, in order:
  1. its `mkdir` succeeded inside proper-lockfile;
  2. it created its marker with flag `wx`;
  3. `readdirSync(lockDir)` returns exactly its marker and nothing else;
  4. it then read the directory identity.

  If step 2 or 3 fails, it unlinks its own marker by exact name (ENOENT ignored). `attempt` then calls the existing `clearLibraryState(file, label)`, so proper-lockfile forgets the lock and cancels its refresh timer without removing anything, and reports `ELOCKED`. U10 covers this. Two processes cannot both pass step 3 for the same directory. If each writes before it lists, the later lister sees both markers. A marked directory cannot be removed with `rmdir` (ENOTEMPTY on NTFS and on POSIX). No code path unlinks a marker it did not create, unless LD5 has judged that marker stale.
- **LD5 (verified stale reap replaces proper-lockfile's removal)**: `tryLock` passes, per call, `fs: { ...fs, rmdirSync: refuseRemoval }`, where `refuseRemoval` throws `{ code: "FAILSAFE_STALE_LOCK" }`. The spread is per call so that tests that patch `fs` are still seen. This follows the existing per-call pattern in `clearLibraryState` (evidence below). proper-lockfile then never removes anything. On that code, `reapStale(lockDir, staleMs)` decides:
  - (a) Empty directory whose `lstat` mtime is older than `staleMs`: `rmdirSync`. The result is `ELOCKED` on success, ENOENT or ENOTEMPTY.
  - (b) Only marker entries, each with an `lstat` mtime older than `staleMs`: unlink each by exact name (ENOENT ignored), then `rmdirSync` (ENOENT and ENOTEMPTY ignored). Returns `ELOCKED`.
  - (c) Any marker younger than `staleMs`, or a directory that is not stale: returns `ELOCKED` and removes nothing.
  - (d) Any entry that is not a marker: returns `ENOTEMPTY` and removes nothing. The existing `blocked` path then refuses with LOCK_BLOCKED, as today. Test T21(a) holds this behaviour.

  - git show d06c666b:FailSafe/extension/src/shared/fileLock/crossProcessLock.ts | grep -n 'rmdirSync: () => undefined' -> 206:    lockfile.unlockSync(file, { realpath: false, fs: { ...fs, rmdirSync: () => undefined } });

  A blind `rmdir` in (a) can hit another recoverer's fresh, still-unmarked directory only between that recoverer's `mkdir` and its marker write. LD4 step 2 or 3 then fails for that recoverer, so this costs a retry and is never a double holder.
- **LD6 (ownership check)**: `stillOurs` becomes `budgetLeft() && isOwned(claim)`. `isOwned` requires two things:
  - same `dev`, `ino` and `birthtimeNs` as the identity read in LD4 step 4;
  - `lstat(lockDir/marker)` is a regular file.

  `mtimeNs` leaves the identity because marker writes and back-offs change the directory's mtime. The unique marker name now does the job the mtime did against Linux inode reuse: a new directory never holds the old marker name. `assertHeld` and the release guard both use `stillOurs`.
- **LD7 (release)**: `release()` keeps `held.delete` and `clearLibraryState`. It then calls `releaseOwnership(claim, stillOurs)`. While `stillOurs()` holds, that function unlinks the marker by exact name and removes the directory with the existing transient-retry loop (`RELEASE_ATTEMPTS`, `RELEASE_RETRY_MS`). If `stillOurs()` fails, it leaves both in place and logs as today.
- **LD8 (consumers unchanged)**: `acquireFileLock` keeps its signature and `FileLock` interface. Three callers need no edit: `riskStoreLock.ts`, the nonce store and the OpenHands import (evidence below). The nonce store's at-most-once guarantee rests on its per-nonce `wx` markers (FX985), not on this lock. `IntentStore.ts` and `IntentHistoryLog.ts` use proper-lockfile directly and are out of scope.
  - git show d06c666b:FailSafe/extension/src/governance/nonceStore.ts | grep -n 'const lock = acquireFileLock' -> 121:  const lock = acquireFileLock(file, {
  - git show d06c666b:FailSafe/extension/src/integrations/agent-observe/openhands-import.ts | grep -n 'const lock = acquireFileLock' -> 191:  const lock = acquireFileLock(target, {
- **LD9 (Razor)**: at baseline `crossProcessLock.ts` is 232 lines and `waitForLock` runs from line 137 to 173 (37 lines), so in-place growth would breach both limits (`git show d06c666b:FailSafe/extension/src/shared/fileLock/crossProcessLock.ts | wc -l` gives 232). `LockIdentity`, `readIdentity`, `sameIdentity` and `removeOwnLockDir` move out of `crossProcessLock.ts` into the new `lockOwnership.ts`. One new function, `attempt(file, lockDir, opts): Claim | string`, takes over `tryLock` -> reap or claim, so `waitForLock`'s loop changes only `typeof outcome === "function"` to `typeof outcome !== "string"` and returns the `Claim`. Every function stays at most 40 lines with nesting at most 3, and every touched file stays at most 250 lines.

## Phase 1: red test (test files only; no product change)

### Affected Files

- `FailSafe/extension/src/test/shared/risk-store/RiskStore.staleRecovery.test.ts` (new) - the deterministic two-process test
- `FailSafe/extension/src/test/shared/risk-store/staleRecoveryGates.ts` (new) - `fs`-level gates, installed only inside the child
- `FailSafe/extension/src/test/shared/risk-store/riskStoreChild.ts` - new mode `gated-mutate <ws> <role A|B> <variant identity|window>`, which installs the gates, waits for `go`, makes one `RiskStore.mutate` pushing `<role>`, and prints `{ tag, ok, code, reachedRemoval, gateTimeouts }`

### Changes

`installGates(ws, role, variant, timeoutMs)` patches `fs` on the module object, which is the object `crossProcessLock` reads. Each gate fires once and waits by polling `<ws>/<name>.sig`. A wait that reaches `timeoutMs` (1000) is recorded in `gateTimeouts` and the gate then proceeds.

- **G1 removal**: the first `rmdirSync` or `unlinkSync` whose path is the lock directory or inside it. A waits for `B-at-remove`. B signals `B-at-remove` and waits for `A-mk`. Both set `reachedRemoval`.
- **G2 creation**: the first successful `mkdirSync` of the lock directory signals `<role>-mk`.
- **G3 identity** (identity variant, A only): the first `lstatSync(lockDir, { bigint: true })` after G2 waits for `B-mk`.
- **G4 rename**: the first `renameSync` whose target is `risks.json` signals `<role>-at-rename` and waits for `<other>-at-rename`.

Fixture per round: the existing `hold-and-kill` child mode, then `utimes` 60 s into the past on the lock directory and every entry in it. This way the crashed lock has whatever shape the code under test leaves: empty at baseline, marked after Phase 2.

Test `B224 simultaneous stale-lock recovery never loses an acknowledged update` (parameterized `identity`, `window`; 5 rounds each), asserted per round:

1. every child with `ok: true` has its id in `risks.json` read from disk;
2. at least one child has `ok: true`;
3. both children have `reachedRemoval: true`, and A's G1 wait did not time out (the race was actually staged).

Suite timeout 90 s.

### Unit Tests

- `RiskStore.staleRecovery.test.ts` (identity): **red at baseline**. Assertion 1 fails in the first round; the scratch equivalent lost an acknowledged update in 120 of 120 rounds.
- `RiskStore.staleRecovery.test.ts` (window): **red at baseline**. Assertion 1 fails in the first round; the scratch equivalent lost one in 119 of 120 rounds, and the one exception was LOCK_LOST.
- The implement record must show this red run on the unmodified baseline source, with the failing assertion text, before any Phase 2 edit.

## Phase 2: verifiable ownership (the fix)

### Affected Files

- `FailSafe/extension/src/test/shared/fileLock/lockOwnership.test.ts` (new) - U1-U10
- `FailSafe/extension/src/test/shared/risk-store/RiskStore.test.ts` - T18 (iii) line 250 and the cleanups at 258 and 271: `fs.rmdirSync(lockDir())` becomes `fs.rmSync(lockDir(), { recursive: true, force: true })`. A held or abandoned lock is now non-empty, and these lines model an outside actor removing it. No assertion changes.
- `FailSafe/extension/src/shared/fileLock/lockOwnership.ts` (new) - `Claim`, `claimOwnership`, `reapStale`, `isOwned`, `releaseOwnership`, the moved `LockIdentity`, `readIdentity`, `sameIdentity` (without `mtimeNs`, per LD6) and `removeOwnLockDir`
- `FailSafe/extension/src/shared/fileLock/crossProcessLock.ts` - LD5 `tryLock` fs, `attempt`, `waitForLock` returns `Claim`, `acquireFileLock` uses `isOwned` and `releaseOwnership`; header comment states the marker protocol and the B224 closure

### Changes

```ts
// lockOwnership.ts
export interface Claim { readonly lockDir: string; readonly marker: string; readonly identity: LockIdentity }
export const STALE_LOCK = "FAILSAFE_STALE_LOCK";
export function claimOwnership(lockDir: string): Claim | null;      // LD4
export function reapStale(lockDir: string, staleMs: number): string; // LD5: "ELOCKED" | "ENOTEMPTY"
export function isOwned(claim: Claim): boolean;                      // LD6
export function releaseOwnership(claim: Claim, stillOurs: () => boolean): void; // LD7
```

Marker pattern: `/^owner-\d+-[0-9a-f]{16}$/`. Marker bytes: empty. Staleness uses `Date.now()` against `lstat` `mtimeMs`, the same clock proper-lockfile's `isLockStale` uses.

### Unit Tests

All in `lockOwnership.test.ts`, in-process, each in a fresh temporary directory:

- U1 `claimOwnership` on a directory it just created returns a claim, and the directory then holds exactly one entry matching the marker pattern.
- U2 with another marker already present, it returns null, the foreign marker is untouched and no own marker remains.
- U3 when the directory is missing, it returns null and creates nothing.
- U4 `reapStale` on an empty directory dated 60 s back removes it and returns `ELOCKED`. On a fresh empty directory it removes nothing and returns `ELOCKED`.
- U5 on a directory and single marker both dated 60 s back, it removes both. With the directory dated back but the marker fresh, it removes nothing.
- U6 with a non-marker file present, it returns `ENOTEMPTY` and removes nothing.
- U7 `fs.rmdirSync` on a claimed directory throws ENOTEMPTY, and the claim still reports owned.
- U8 `isOwned` is true after a claim. It is false after the marker is unlinked, and false after the directory is replaced by `rmSync` + `mkdirSync`.
- U9 `releaseOwnership` removes the marker and the directory when owned. When the marker has been replaced by a foreign one, it leaves both.
- U10 `acquireFileLock` against a lock directory that already holds a fresh foreign marker, with `mkdirSync` of the lock path patched, for one call only, to return without error and without creating anything (modeling a directory replaced between `mkdir` and claim): the claim fails, then the call ends LOCK_TIMEOUT with a short timeout. Afterwards `getLocks()` from `proper-lockfile/lib/lockfile` holds no entry for the file, and the foreign marker is still in place.

Regression set, unchanged in assertions:
- `RiskStore.test.ts` (T18, T21 (a) and (b), and the rest);
- `RiskStore.multiprocess.test.ts` (T1, T1b, T2 crash recovery, T11, T18 (i) and (ii) steal);
- `lockQueue.test.ts` (R1, R7, R7b, R8, R9, A4);
- `SecurityReplayGuard.multiprocess.test.ts`;
- `openhands-import.test.ts` (B231 rows);
- `RiskManager.test.ts` T22.

Phase 1's test is green in both variants.

Mutation checks (implement evidence; each run on a scratch copy, then restored):
- M1: pass the real `fs` to `lockSync`, with no `refuseRemoval`, and drop the sole-entry check. The Phase 1 test fails.
- M2: `claimOwnership` accepts when a second marker is present. U2 fails.
- M3: `reapStale` ignores marker age. U5 fails.
- M4: `isOwned` skips the marker check. U8 fails.
- M5: `attempt` skips `clearLibraryState` after a failed claim. U10 fails.

## Phase 3: native qualification and records

### Affected Files

- `docs/BACKLOG.md` - B224 checked off at seal, citing this plan
- `CHANGELOG.md` and `FailSafe/extension/CHANGELOG.md` - `[Unreleased]` Fixed line; the `[6.0.8]` Known limitations line is left as shipped
- `docs/FEATURE_INDEX.md` - FX983 note "stale-takeover double holder disclosed (#528 follow-up)" replaced with the closure and the Q1 Linux status; FX972 test column gains `RiskStore.staleRecovery.test.ts`
- `.failsafe/governance/evidence/issue-528-b224/` - red run, green run, mutation results and qualification results

### Changes

Free-running qualification on the fixed build, using the committed harness:
- 4 x 300 idle rounds;
- 300 rounds under `busy.cjs 24`.

Required: zero acknowledged-but-missing in every run, and every refusal code counted. This is supporting evidence only. Its pre-fix loss rate was about 1 in 300 under load, so it cannot prove absence. The Phase 1 test is the proof.

### Unit Tests

- None new. Phase 1 and Phase 2 tests are the coverage.

## Feature Inventory Touches

- FX972 | MODIFIED | `FailSafe/extension/src/test/shared/risk-store/RiskStore.staleRecovery.test.ts` | two processes recovering one crashed lock at once never lose an acknowledged update (5 forced rounds per variant, every acknowledged id on disk)
- FX983 | MODIFIED | `FailSafe/extension/src/test/shared/fileLock/lockOwnership.test.ts` | a stale lock is removed only after its markers are verified stale; a claimed lock cannot be removed by `rmdir`, and ownership needs the exact marker
- FX985 | n/a-justified | `FailSafe/extension/src/test/governance/SecurityReplayGuard.multiprocess.test.ts` | the nonce store's lock changes underneath it; its at-most-once rows still pass

## Definition of Done

### Deliverable: B224 lock ownership

- **D1**: two or more FailSafe processes recovering the same crashed lock at once can never both hold it. A risk update that `mutate` acknowledges is on disk unless a later, legitimately locked update changed it.
- **D2**: `lockOwnership.ts` with the LD4-LD7 functions and the signatures above; `crossProcessLock.ts` with LD5, LD6 and LD9; `acquireFileLock` and `FileLock` unchanged; Razor per LD9.
- **D3**: ledger entries for this plan's audit, implementation and seal in session `2026-12-22T0233-5953d6`; evidence under `.failsafe/governance/evidence/issue-528-b224/`; BACKLOG, CHANGELOG, FEATURE_INDEX and GOVERNANCE_INDEX per Phase 3; one factual #528 comment with the final counts.
- **D4**: on Windows, the red run (Phase 1 test failing on the baseline in both variants) and the green run (passing after Phase 2); M1-M4 each failing the named test; the Phase 3 qualification counts. On Linux, the hosted Linux job's result for `RiskStore.staleRecovery.test.ts` and `lockOwnership.test.ts`, read from its log (Q1).

## CI Commands

- `npm ci` (in `FailSafe/extension`) - lockfile install
- `npm run compile` - TypeScript and UI copy
- `npm run lint` - ESLint
- `npx mocha --ui tdd --timeout 90000 out/test/shared/risk-store/RiskStore.staleRecovery.test.js out/test/shared/fileLock/lockOwnership.test.js` - the new tests outside the extension host (red, then green)
- `npm run test:node` - node tests
- `npm test` - extension-host suites, including the risk-store, lock-queue, nonce-store and OpenHands rows
- `node .failsafe/governance/evidence/issue-528-b224/repro/harness.cjs FailSafe/extension/out 300` (repository root, four times) and `node .failsafe/governance/evidence/issue-528-b224/repro/busy.cjs 24 .failsafe/governance/evidence/issue-528-b224/repro/harness.cjs FailSafe/extension/out 300` - free-running qualification
- `powershell -NoProfile -ExecutionPolicy Bypass -File tools/reliability/prepush-validate.ps1` (no skip flags) - the repository pre-push gate
