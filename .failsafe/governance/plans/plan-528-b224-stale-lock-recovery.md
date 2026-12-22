# Plan: verifiable lock ownership so simultaneous stale-lock recovery cannot lose an acknowledged risk update (#528 B224)

**change_class**: hotfix
**doc_tier**: standard
**terms**: none
**iteration**: 2 (supersedes iteration 1, sha256 41558ecffea6278b9e7ac18bd121bdbd33436324798cc33be12d72fb9743babc, VETO at ledger #1154)
**Risk Grade**: L2
**Current Version**: v6.0.13 (newest tag)
**Target Version**: none in this plan (version bump excluded; the release cycle assigns it)
**Baseline**: protected `main@d06c666b10ce622ed25868aa3f9b84aa025233fc`
**Branch**: `fix/528-b224-stale-lock-recovery` (isolated worktree; not pushed)
**originating_remediation**: FailSafe #528 residual B224 (BACKLOG B224; CHANGELOG `[6.0.8]` Known limitations). Owner authorization 9 section 4 (2026-12-22) asks for an independent native reproduction and a bounded plan before implementation. Registration comment: https://github.com/MythologIQ-Labs-LLC/FailSafe/issues/528#issuecomment-7934482945

**boundaries**:
- limitations: the fix makes lock ownership verifiable and stops any process from removing a lock it has not verified as stale; it does not make a file-system lock a lease with fencing. D1 holds only on a workspace where every FailSafe process runs a build with this fix; a build older than this fix on the same workspace keeps a pre-fix double-hold exposure (LD11). A holder that stalls for more than `LOCK_MARGIN_MS` (1000 ms, unchanged) between its last ownership check and its rename can still overwrite a later holder; at baseline that margin was 1000 ms plus 5 to 1005 ms of proper-lockfile's future-dated mtime, and after this fix it is 1000 ms plus or minus the file-system timestamp offset, measured at -0.5 to +3.2 ms on this host (LD10). When two recoverers both write a marker into the same directory, both back off and the directory waits out `staleMs` before anyone takes it, so a mutate can end LOCK_TIMEOUT (a refusal, never a lost update). A process that exits abnormally while holding the lock leaves its marked directory for stale recovery. When a release cannot remove its marker or directory within its bounded retries (another process holds the marker open without delete sharing, or a volume without POSIX delete semantics keeps a delete-pending name), the lock waits out `staleMs`, so nonce-store calls (3000 ms timeout, 5000 ms stale) can end LOCK_TIMEOUT for up to about 5 s (LD7). Windows is qualified locally; Linux is covered only by the hosted Linux job and by the owner's Linux re-run (Q1)
- non_goals: replacing proper-lockfile; changing `LockQueue` fairness, the lock budget, `staleMs`, lock timeouts or any RiskStore read, compare or write path; changing the nonce store's per-nonce markers (FX985) or the OpenHands legacy-lock handling (B231); protecting a FailSafe build older than this fix, or a fixed build sharing a workspace with one, against the pre-fix double hold (LD11)
- exclusions: version bump, tag, release, any `.github/workflows/**` change, any new dependency, any lockfile change, live installed-host acceptance (separate gate after seal)

## Iteration 2 resolution map

| Ground (#1154) | Resolution | Where |
|---|---|---|
| V1 release guard | After the marker is unlinked, `rmdir` is guarded by budget plus directory identity (dev, ino, birthtime), not by the marker. T21 (e)(i)-(iii) are walked through the new guard. D4 lists M1-M11. | LD7, Phase 2, D4 |
| V2 Windows ENOTEMPTY | Reproduced on this host: the Judge's ENOTEMPTY came from its own probe re-creating the marker name before `rmdir`. Without that step, `unlink` then `rmdir` succeeds with a handle still open (P1, P2). The real Windows case is a handle without delete sharing: `unlink` gets EBUSY (P2). Release retries EBUSY, EPERM and EACCES on the unlink, and retries ENOTEMPTY only while its own marker name is the only entry left. Every reap error is mapped to a code. The nonce-store effect is stated. U11, U13 and U15 are added. | P1, P2, LD5, LD7 |
| V3 links | `reapStale` refuses with `ENOTDIR` (LOCK_BLOCKED) unless `lstat` shows a real directory. It re-checks directory identity before each removal and accepts the remaining one-call TOCTOU explicitly. The claim also refuses to write a marker into a link. U3, U14 and U16 are added. | P3, LD4, LD5 |
| V4 mixed versions | Q2 is corrected. D1 and the Phase 3 records are scoped to workspaces where every process runs a fixed build, and the residual risk is recorded. | Q2, LD11, D1 |
| V5 margin | The budget origin is read before the marker is created, and the true margin is measured and stated. U12 is added. | P4, LD10 |
| V6 coverage | The two-process forced test runs on an empty stale directory (two staging variants) and on a marked one. Assertion 4 proves that B's `rmdir` removed A's fresh directory. M1 and M2 must fail assertion 1 (lost acknowledged update) in the empty cells. | Phase 1, Phase 2 |
| Exit hook (non-ground) | Corrected: the library forgets the lock as soon as `lockSync` returns, so its exit hook never sees it. Its probe-failure cleanup calls `refuseRemoval`, which leaves an empty directory for reap (a). | LD12 |
| OpenHands warning (non-ground) | Corrected: with the library state cleared right after `lockSync`, no refresh timer runs, so no "lock compromised" warning can occur. Under iteration 1 it would have fired after 15 s. | LD8, LD12 |

## Open Questions

- **Q1 Linux evidence** (disclosed, acceptance gate): no Linux host is available locally (no WSL). Quinn's report is from Linux. Linux evidence for this plan comes from (a) the hosted Linux job running the extension-host suite, which includes the new tests, on the pushed head, read from its log, and (b) an owner or Quinn re-run of the free-running harness on Linux x64 against the built fix. Until both exist, the Linux row stays open and nothing is claimed for Linux. That includes the timestamp offset in LD10 and the identity fields in LD6, which were measured on NTFS only.
- **Q2 Mixed versions** (disclosed, residual risk; see LD11): a build older than this fix still removes stale locks blindly. Iteration 1 said a fixed build's claim check would refuse after an old build's blind removal. That was wrong. If an old build removes a fixed build's directory between `mkdir` and the marker write, and then makes and holds its own directory, the fixed build's marker lands in the old build's directory. It is the only marker there, so the claim passes and both processes hold the lock. This plan does not close that sequence. D1 is scoped to workspaces where every FailSafe process runs a fixed build.
- **Q3 Research gate** (disclosed): this session has no research gate. The reproduction in "Evidence" below takes its place. No gate override event was emitted because no operator confirmation was available to this agent. The Judge accepted Step 0 for iteration 1 on the plan gate.

## Evidence

### Reproduction of the defect (iteration 1, unchanged)

Host: Windows 11 x64, 16 logical CPUs, Node v24.19.0, `npm ci --ignore-scripts` and `tsc -p ./` at the baseline. No Linux host. Harness, child scripts and raw results: `.failsafe/governance/evidence/issue-528-b224/repro/`. Each round uses a fresh temporary workspace with `risks.json` = `{"risks":[]}` and an empty `risks.json.lock` directory dated 60 s in the past. Two `node` processes are released together, and each makes one `RiskStore.mutate` that pushes its own id. Then `risks.json` is read from disk.

| Run | Rounds | Attempts | Acknowledged | LOCK_LOST | Acknowledged but missing |
|---|---|---|---|---|---|
| Free-running, idle (4 x 300) | 1200 | 2400 | 2398 | 2 | 0 |
| Free-running, fs tracing | 100 | 200 | 200 | 0 | 0 |
| Free-running, 8 busy loops | 300 | 600 | 600 | 0 | 0 |
| Free-running, 24 busy loops | 300 | 600 | 600 | 0 | 1 |
| Forced interleaving, identity variant | 120 | 240 | 240 | 0 | 120 |
| Forced interleaving, window variant | 120 | 240 | 239 | 1 | 119 |

The Judge reproduced the forced runs independently (30 rounds per variant, 30 missing each; ledger #1154). The forced interleaving is the deterministic proof. The free-running rate (one loss in 1,900 rounds here; none in the Judge's 600) cannot prove absence.

### File-system probes (iteration 2, this host)

Host: Windows 11 x64, system Node v24.19.0. Only NTFS volumes are present (C: and D:; `Get-Volume`). Scripts and the captured output are in `.failsafe/governance/evidence/issue-528-b224/iter2-probes/` (`results.txt`). Every probe ran in a fresh `os.tmpdir()` folder that it removed afterwards. No probe process was left running; this was checked by command line.

- **P1 unlink, then rmdir, with a handle open** (`winsem-judge.cjs`, `winsem-norecreate.cjs`). The Judge's probe, run unmodified, gives `rmdir` ENOTEMPTY. But between the `unlink` and the `rmdir` it re-creates the marker name with `wx` (its `recreate: ok` step), so the directory again holds a live file. The same probe without that one step gives `unlink ok`, `readdir []`, `lstat ENOENT` and **`rmdir ok` while the handle is still open**. Node 24 deletes with POSIX semantics on this NTFS host: the name leaves the directory at once.
- **P2 a second process holds the marker** (`xproc.cjs`; a PowerShell child opens the marker with `[IO.File]::Open` and the given `FileShare`, holding it for 2.5 s). With `ReadWrite, Delete` sharing: `unlink` ok, `rmdir` ok. With `ReadWrite` sharing (no delete sharing): `unlink` **EBUSY**, and `rename` EBUSY too. The marker stays, and `rmdir` gets ENOTEMPTY. So the Windows release failure that exists here is EBUSY on the marker, not ENOTEMPTY after a successful unlink. Volumes without POSIX delete semantics (FAT, exFAT, some network shares) keep a delete-pending name after `unlink`. None is available here, so that case is covered by a simulated test (U13 (iii)) and is not qualified.
- **P3 junctions, directory times and identity** (`sem.cjs`). For a junction at the lock path, `lstat` reports `isSymbolicLink()` true and `isDirectory()` false. `readdirSync` lists the **target**. `renameSync(junction/<name>)` moves the target's file (the outside directory was then empty). `rmdirSync(junction)` removes only the link. Creating an entry, and removing one, both change the directory's mtime. `ino` and `birthtimeNs` stay stable across entry changes, and a directory re-created at the same path had a different `ino` and `birthtimeNs`. Over 3,000 creates, a new file's mtime minus the `Date.now()` read just before its creation ranged from -0.51 ms to +3.21 ms.
- **P4 margin** (`margin.cjs`, 80 samples at random sub-second phase, proper-lockfile 4.1.2 from the worktree install). Baseline: the lock directory's mtime after `lockSync` was 30 to 1004 ms ahead of `acquiredAt` (mean 483 ms), which is proper-lockfile's probe dating it to `ceil(now/1000)*1000 + 5`. Iteration 2: the marker's mtime minus a budget origin read just before the marker create ranged from -0.07 to +2.05 ms.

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
- **LD4 (ownership claim)**: a held lock directory always contains exactly one marker file. The marker is named `owner-<pid>-<16 lowercase hex>`, where the hex is `crypto.randomBytes(8)`. Bytes: empty. Pattern: `/^owner-\d+-[0-9a-f]{16}$/`. After `lockSync` returns, `claimOwnership(lockDir, now)` runs these steps in order:
  1. `origin = now()`, the budget origin (LD10).
  2. `readIdentity(lockDir)` must be a real directory (not a link, not missing). Otherwise it returns null and writes nothing (V3: no marker is written through a link).
  3. Create the marker with `fs.closeSync(fs.openSync(<lockDir>/<marker>, "wx"))`. Any error returns null.
  4. `readdirSync(lockDir)` must return exactly `[marker]`.
  5. `identity = readIdentity(lockDir)` must be non-null. The claim is then `{ lockDir, marker, identity, origin }`.

  If step 4 or 5 fails, `discardMarker` unlinks the process's own marker by exact name (LD7 retry rule; ENOENT counts as done) and the function returns null. Invariant: among fixed builds, a process holds the lock only if its own marker was the only entry it listed, and its marker stays in that directory until it discards the marker itself or LD5 judges the marker stale. Two processes cannot both see themselves alone in one directory. If each writes before it lists, the later lister sees both markers. `readdir` returns every entry present for the whole call. A directory that holds a marker cannot be removed by `rmdir` (ENOTEMPTY on NTFS and POSIX), and a marker name is never reused. So a fixed-build holder's directory is never empty, and **removing an empty directory can never displace a fixed-build holder**. LD5 (a), LD7 and the TOCTOU cases below all rely on this.
- **LD5 (verified stale reap replaces proper-lockfile's removal)**: `tryLock` passes `fs: { ...fs, rmdirSync: refuseRemoval }`, spread per call so that tests that patch `fs` are still seen. This follows the existing per-call pattern in `clearLibraryState`. `refuseRemoval` throws `{ code: "FAILSAFE_STALE_LOCK" }` (`STALE_LOCK`). proper-lockfile therefore never removes anything. On that code, `attempt` returns `reapStale(lockDir, staleMs)`, which never throws and returns one code:
  1. `lstat(lockDir, { bigint: true })`: ENOENT returns `ELOCKED`. A link or a non-directory returns `ENOTDIR` (V3), and nothing behind the link is listed, opened or removed. Keep `before` = (dev, ino, birthtimeNs). If the directory's mtime is not older than `staleMs`, return `ELOCKED`.
  2. `readdirSync(lockDir)`. Any name that does not match the marker pattern returns `ENOTEMPTY` (LOCK_BLOCKED as today; T21 (a), T22).
  3. `lstat` each marker. ENOENT skips that marker. A marker that is not a regular file returns `ENOTEMPTY`. A marker whose mtime is not older than `staleMs` returns `ELOCKED`, and nothing is removed.
  4. For each marker, re-check `sameIdentity(before, readIdentity(lockDir))` (otherwise return `ELOCKED`), then `unlinkSync` it (ENOENT counts as done).
  5. Re-check identity, then `rmdirSync(lockDir)`. Success, ENOENT and ENOTEMPTY all return `ELOCKED`, and the caller tries again.

  Error mapping for every `fs` call in 1-5, never thrown raw (V2): ENOENT is handled as stated in each step; `EPERM`, `EACCES` and `EBUSY` return the same code (contention, so `waitForLock` keeps waiting while `isContention(lockDir)` holds); any other code, including `UNKNOWN` for a non-errno throw, is returned as is, and `waitForLock` turns it into the store's typed `blocked(code)` error (LOCK_BLOCKED or the nonce store's `NonceStoreBusyError`). With zero markers, steps 3-4 do nothing and step 5 removes an empty stale directory. That is case (a), the shape every pre-fix crash leaves.

  TOCTOU, accepted explicitly: the directory can still be swapped between a re-check and the `unlink` or `rmdir` that follows it, a gap of one system call. Within fixed builds the swap can only bring in a fresh directory, and a fresh directory is either empty (removing it displaces no holder, LD4) or holds a fresh marker (`rmdir` gets ENOTEMPTY). A swap to a link needs an actor with write access to the store's folder, and that actor can already write the store file directly. The most it can cause is the unlink of one stale file named like a marker, through the link.
  - git show d06c666b:FailSafe/extension/src/shared/fileLock/crossProcessLock.ts | grep -n 'rmdirSync: () => undefined' -> 206:    lockfile.unlockSync(file, { realpath: false, fs: { ...fs, rmdirSync: () => undefined } });
  - git show d06c666b:FailSafe/extension/src/shared/fileLock/crossProcessLock.ts | grep -n 'if (!CONTENTION.has(outcome) || !isContention(lockDir))' -> 157:        if (!CONTENTION.has(outcome) || !isContention(lockDir)) throw opts.errors.blocked(outcome);
  - git show d06c666b:FailSafe/extension/src/shared/fileLock/crossProcessLock.ts | grep -n 'const CONTENTION = new Set' -> 56:const CONTENTION = new Set(["ELOCKED", "EPERM", "EACCES", "EBUSY"]);
- **LD6 (ownership check)**: `isOwned(claim)` requires `sameIdentity(claim.identity, readIdentity(lockDir))` **and** that `lstat(<lockDir>/<marker>)` is a regular file. Any error means false. `sameIdentity` compares dev, ino and birthtimeNs. `mtimeNs` leaves the identity because marker writes and back-offs change the directory's mtime (P3). The unique marker name now does the job the mtime did against Linux inode reuse: a new directory never holds an old marker name. `assertHeld` throws `lost()` unless `budgetLeft() && isOwned(claim)`.
- **LD7 (release; V1 and V2)**: `release()` does `held.delete(key)` and then calls `releaseOwnership(claim, budgetLeft)` inside the existing try/warn. There is no `clearLibraryState` here any more (LD12).
  1. **Pre-unlink guard**: `budgetLeft() && isOwned(claim)`. If it fails, the marker and the directory are left and a warning is logged, as today. This covers T18 (iii), T18 (iv) and U9.
  2. **`discardMarker(lockDir, marker)`**: `unlinkSync` by exact name. ENOENT counts as done. `EPERM`, `EACCES` and `EBUSY` are retried up to `RELEASE_ATTEMPTS` (3), `RELEASE_RETRY_MS` (20 ms) apart. Any other error, or running out of attempts (P2: a handle without delete sharing), leaves the marker and the directory and logs "stale recovery will clear it".
  3. **Post-unlink guard**, checked before every `rmdir` attempt: `budgetLeft() && sameIdentity(claim.identity, readIdentity(lockDir))`, with no marker check. The marker is gone by design, which was the iteration 1 defect. If the guard fails, the directory is left and a warning is logged.
  4. **`rmdirSync(lockDir)`** up to `RELEASE_ATTEMPTS`, `RELEASE_RETRY_MS` apart. Success or ENOENT ends the release. `EPERM`, `EACCES` and `EBUSY` are retried. ENOTEMPTY is retried only while `readdirSync(lockDir)` lists nothing, or only this claim's own marker name (a delete-pending name on a volume without POSIX delete semantics; P1/P2). Any other entry means another claimant's marker has arrived. The directory is then theirs, so the release stops at once without a warning. Any other error, or running out of attempts, leaves the directory, logs, and lets reap (a) clear it after `staleMs`.

  Safety of step 4: `rmdir` removes only an empty directory, and a fixed-build holder's directory is never empty (LD4). The identity guard exists to keep T21 (e)(ii)'s contract, so that the retry never removes a directory that is not this holder's. It is not what makes the step safe. Worst case under inode reuse with no birthtime: the release removes another process's fresh, still-unmarked directory. That process's marker write then gets ENOENT and it tries again.

  Existing rows under this guard:
  - T21 (e)(i) (`RiskStore.test.ts` l.442): the first `rmdirSync` of the lock path throws EPERM. The identity is unchanged and the budget is left, so the second attempt removes the directory and the next acquire is immediate.
  - T21 (e)(ii) (l.457): the first `rmdirSync` removes the directory, re-creates it and throws EPERM. The re-created directory has a different `ino` and `birthtimeNs` (P3), so the guard fails, `calls === 1`, and the replacement survives.
  - T21 (e)(iii) (l.478): the first `rmdirSync` throws EPERM and moves the seam clock 4500 ms ahead. The budget (5000 - 1000) is spent, so the guard fails, `calls === 1`, and the directory stays.

  Nonce-store effect (V2): if a release leaves its marker (step 2), the lock is reapable `staleMs` (5000 ms) after the marker was written. If it leaves an empty directory (step 4), the lock is reapable 5000 ms after the unlink. The nonce store waits at most 3000 ms (`LOCK_TIMEOUT_MS`), so a `consumeNonce` that starts in that window can end LOCK_TIMEOUT. That is a refusal: replay authorization fails closed, and the per-nonce `wx` markers keep at-most-once. The RiskStore timeout (6000 ms) outlasts `staleMs` (5000 ms). Baseline had the same consequence whenever its own `rmdir` failed three times. What is new is that the marker is one more object another process can hold open.
  - git show d06c666b:FailSafe/extension/src/shared/fileLock/crossProcessLock.ts | grep -n 'const RELEASE_ATTEMPTS = 3' -> 58:const RELEASE_ATTEMPTS = 3;
  - git show d06c666b:FailSafe/extension/src/shared/fileLock/crossProcessLock.ts | grep -n 'const TRANSIENT = new Set' -> 57:const TRANSIENT = new Set(["EPERM", "EACCES", "EBUSY"]);
  - git show d06c666b:FailSafe/extension/src/shared/fileLock/crossProcessLock.ts | grep -n 'fs.rmdirSync(lockDir);' -> 220:      fs.rmdirSync(lockDir);
  - git show d06c666b:FailSafe/extension/src/governance/SecurityReplayGuard.ts | grep -n 'const LOCK_TIMEOUT_MS = 3000' -> 51:const LOCK_TIMEOUT_MS = 3000;
  - git show d06c666b:FailSafe/extension/src/governance/SecurityReplayGuard.ts | grep -n 'const LOCK_STALE_MS = 5000' -> 52:const LOCK_STALE_MS = 5000;
  - git show d06c666b:FailSafe/extension/src/shared/risk-store/RiskStore.ts | grep -n 'const DEFAULT_LOCK_TIMEOUT_MS = 6000' -> 62:const DEFAULT_LOCK_TIMEOUT_MS = 6000;
  - git show d06c666b:FailSafe/extension/src/shared/risk-store/RiskStore.ts | grep -n 'const DEFAULT_STALE_MS = 5000' -> 63:const DEFAULT_STALE_MS = 5000;
- **LD8 (consumers unchanged)**: `acquireFileLock` keeps its signature and its `FileLock` interface. Three callers need no edit: `riskStoreLock.ts`, the nonce store and the OpenHands import. The nonce store's at-most-once guarantee rests on its per-nonce `wx` markers (FX985), not on this lock. `IntentStore.ts` and `IntentHistoryLog.ts` use proper-lockfile directly and are out of scope. The OpenHands import holds the lock across an `await`. Because the library state is cleared as soon as `lockSync` returns (LD12), no refresh timer runs during that `await`. So the "lock compromised" warning cannot fire, and no directory mtime refresh happens either. Neither is needed: the holder's budget (29 s) is shorter than its `staleMs` (30 s), and staleness is judged from the marker, which the refresh never touched. Iteration 1 left the timer running. At `staleMs/2` = 15 s the timer would have seen the marker-changed directory mtime and logged that warning. Iteration 1 did not disclose this.
  - git show d06c666b:FailSafe/extension/src/governance/nonceStore.ts | grep -n 'const lock = acquireFileLock' -> 121:  const lock = acquireFileLock(file, {
  - git show d06c666b:FailSafe/extension/src/integrations/agent-observe/openhands-import.ts | grep -n 'const lock = acquireFileLock' -> 191:  const lock = acquireFileLock(target, {
  - git show d06c666b:FailSafe/extension/src/integrations/agent-observe/openhands-import.ts | grep -n 'const key = await deps.keys.readUnderLock()' -> 198:    const key = await deps.keys.readUnderLock();
  - git show d06c666b:FailSafe/extension/src/integrations/agent-observe/openhands-import.ts | grep -n 'const LOCK_STALE_MS = 30_000' -> 47:const LOCK_STALE_MS = 30_000;
  - grep -n 'options.update = options.update == null' FailSafe/extension/node_modules/proper-lockfile/lib/lockfile.js -> 220:    options.update = options.update == null ? options.stale / 2 : options.update || 0;
  - grep -n 'const isMtimeOurs' FailSafe/extension/node_modules/proper-lockfile/lib/lockfile.js -> 129:            const isMtimeOurs = lock.mtime.getTime() === stat.mtime.getTime();
- **LD9 (Razor)**: at baseline `crossProcessLock.ts` is 232 lines and `waitForLock` runs from line 137 to 173 (37 lines), so in-place growth would breach both limits. The code splits into three files, each at most 250 lines, with every function at most 40 lines and nesting at most 3:
  - `lockOwnership.ts` (new): `Claim`, `LockIdentity`, `MARKER_PATTERN`, `TRANSIENT`, `errorCode`, `sleepSync`, `readIdentity`, `sameIdentity` (without `mtimeNs`), `claimOwnership`, `isOwned`, `discardMarker`, `releaseOwnership` and `removeEmptyLockDir`. The last replaces `removeOwnLockDir`. The others are moved out of `crossProcessLock.ts`.
  - `staleLockReap.ts` (new): `STALE_LOCK`, `refuseRemoval`, `reapStale` and its private helpers.
  - `crossProcessLock.ts`: imports from both. The new `attempt(file, lockDir, opts, now): Claim | string` is: `tryLock`; on `STALE_LOCK`, return `reapStale`; on another code, return it; on success, `clearLibraryState`, then `claimOwnership(lockDir, now) ?? "ELOCKED"`. `waitForLock` returns `Claim`, and its loop changes only `if (typeof outcome === "function") return;` to `if (typeof outcome !== "string") return outcome;`. `acquireFileLock` takes `budgetLeft` from `claim.origin`.

  Test files follow the same limits (U-tests are split over three files). `RiskStore.test.ts` (608 lines) and `lockQueue.test.ts` (274) are over the limit at baseline. Only lines changed in place are touched in them; no line is added.
  - git show d06c666b:FailSafe/extension/src/shared/fileLock/crossProcessLock.ts | grep -n 'if (typeof outcome === "function") return;' -> 151:        if (typeof outcome === "function") return;
- **LD10 (margin; V5)**: the budget origin is `claim.origin`, read in LD4 step 1 before the marker exists. A holder's check passes only while `now() - origin < staleMs - LOCK_MARGIN_MS`. A reap needs the marker's mtime to be older than `Date.now() - staleMs` (LD5 step 3). The earliest reap therefore comes at least `LOCK_MARGIN_MS + (markerMtime - originWall)` after the holder's last passing check. That is 1000 ms plus an offset measured at -0.51 to +3.21 ms on this host (P3, P4), assuming the wall clock and the monotonic clock run at the same rate. A wall-clock jump is the pre-existing clock class; the "Race walk" table in #1154 records it as not new. At baseline the same gap was 1000 ms plus proper-lockfile's future-dating of the directory, 5 to 1005 ms depending on the sub-second phase (observed 30 to 1004 ms, P4). This plan does not restore that extra lead. It was an artifact of the sub-second phase at `mkdir`, never a designed bound: in the worst phase, baseline's margin was already about 1005 ms. The designed margin, `LOCK_MARGIN_MS`, is kept in full and no longer shrinks with claim latency. Any stall between `origin` and the marker write is charged to the holder's budget, never to the margin.
  - git show d06c666b:FailSafe/extension/src/shared/fileLock/crossProcessLock.ts | grep -n 'const LOCK_MARGIN_MS = 1000' -> 60:const LOCK_MARGIN_MS = 1000;
  - grep -n 'Math.ceil(Date.now() / 1000) \* 1000) + 5' FailSafe/extension/node_modules/proper-lockfile/lib/mtime-precision.js -> 20:    const mtime = new Date((Math.ceil(Date.now() / 1000) * 1000) + 5);
- **LD11 (mixed versions; V4)**: D1 and every closure statement (BACKLOG, CHANGELOG, FEATURE_INDEX, the #528 comment) are limited to workspaces where every FailSafe process runs a build with this fix. Residual risk, recorded rather than fixed:
  - (a) An old build removes a fixed build's fresh directory before the marker lands, then makes and holds its own directory. The fixed build's marker lands there and the claim passes (Q2). The fixed build's pre-write identity check (LD4 step 2) does not close this. If the swap happens before that check, the check sees the old build's directory and passes.
  - (b) A fixed build's reap (a) can remove an old build's held lock, which is an empty directory, only if the old build's directory replaces the stale one inside the one-call gap after LD5's identity re-check.
  - (c) Old build against old build: unchanged.

  An old build that meets a fixed build's marked crashed lock gets LOCK_BLOCKED (proper-lockfile's `rmdir` gets ENOTEMPTY). That lasts until a fixed build reaps the lock, or until the directory is removed by hand, as the LOCK_BLOCKED message already says. Exposure exists only while builds are mixed on one workspace, for example during an extension update with several windows open. No test claims anything for mixed versions.
- **LD12 (proper-lockfile's own removal paths; correction)**: `attempt` calls the existing `clearLibraryState(file, label)` as soon as `lockSync` returns, whether or not the claim succeeds. proper-lockfile then forgets the lock: `locks[file]` is deleted and the refresh timer is cleared before any caller code runs. Its exit hook iterates `locks`, so it never sees our lock. Even if it did, it calls `options.fs.rmdirSync`, which is `refuseRemoval` here, so it removes nothing at all. A holder that exits, normally or not, leaves its marked directory for reap (b). proper-lockfile's probe-failure cleanup (`lockfile.js` l.37) also calls `refuseRemoval` and leaves an empty directory, which reap (a) clears after `staleMs`. Because `release` no longer calls `clearLibraryState`, it no longer logs `ENOTACQUIRED`.
  - grep -n 'options.fs.rmdirSync(getLockFile' FailSafe/extension/node_modules/proper-lockfile/lib/lockfile.js -> 335:        try { options.fs.rmdirSync(getLockFile(file, options)); } catch (e) { /* Empty */ }
  - grep -n 'options.fs.rmdir(lockfilePath' FailSafe/extension/node_modules/proper-lockfile/lib/lockfile.js -> 37:                    options.fs.rmdir(lockfilePath, () => {});

## Phase 1: red test (test files only; no product change)

### Affected Files

| Path | Op | Verification command + result | Token |
|---|---|---|---|
| `FailSafe/extension/src/test/shared/risk-store/RiskStore.staleRecovery.test.ts` | NEW | `git log --oneline -- FailSafe/extension/src/test/shared/risk-store/RiskStore.staleRecovery.test.ts` returns empty; `ls` gives no such file | NEW-VERIFIED |
| `FailSafe/extension/src/test/shared/risk-store/staleRecoveryGates.ts` | NEW | `git log --oneline -- FailSafe/extension/src/test/shared/risk-store/staleRecoveryGates.ts` returns empty; `ls` gives no such file | NEW-VERIFIED |
| `FailSafe/extension/src/test/shared/risk-store/riskStoreChild.ts` | MODIFIED | `git log --oneline -1 -- FailSafe/extension/src/test/shared/risk-store/riskStoreChild.ts` shows `144b13f6` | MODIFIED-VERIFIED |
| `riskStoreChild.ts` argv parse | FITNESS | `grep -n 'const \[mode, ws, tag, countArg, staleArg\]' FailSafe/extension/src/test/shared/risk-store/riskStoreChild.ts` -> 23 | FITNESS-VERIFIED |
| `lockQueue.ts` queue path check (gate G0) | EXISTING-USE | `grep -n 'st = fs.lstatSync(this.dir);' FailSafe/extension/src/shared/fileLock/lockQueue.ts` -> 157, 162 | FITNESS-VERIFIED |
| extension-host test glob | EXISTING-USE | `grep -n "glob('\*\*/\*.test.js'" FailSafe/extension/src/test/suite/index.ts` -> 20 | EXISTING-VERIFIED |

### Changes

`riskStoreChild.ts` gains the mode `gated-mutate <ws> <role A|B> 0 5000 <cell>`, which reads a new sixth argument `<cell>`: `empty-identity`, `empty-window` or `marked`. The mode installs the gates, waits for `go`, makes one `RiskStore.mutate` pushing `<role>`, and prints `{ tag, ok, code, reachedRemoval, freshRemoved, markerWaited, gateTimeouts }`. The mode adds about 25 lines to a 157-line file.

`installGates(ws, role, cell, timeoutMs)` in `staleRecoveryGates.ts` patches `fs` on the module object, which is the object `crossProcessLock`, `lockOwnership` and `staleLockReap` read through. Each gate fires once and waits by polling `<ws>/<name>.sig`. A wait that reaches `timeoutMs` (1000) is recorded in `gateTimeouts`, and the gate then proceeds. Every wait happens inside the patched call, so any check the code makes before that call (for example LD5's identity re-check) has already passed when the real operation runs. Paths are compared after `path.resolve`.

- **G0 queue off** (all cells): `lstatSync` of `<risks.json>.queue` throws EACCES. `LockQueue` then disables itself and both children wait unqueued. Without this, B holds a ticket behind A and may not attempt until A's ticket goes non-live (`LIVE_MS` 1500 ms), which is after A's 1000 ms gate timeout. The queue only orders attempts, and mutual exclusion stays with the lock directory (`lockQueue.ts` header), so turning it off does not weaken what the test proves.
- **G1 removal** (all cells): the first `rmdirSync` of the lock directory, or the first `unlinkSync` inside it. A waits for `B-at-remove`. B signals `B-at-remove` and waits for `A-mk`. Both set `reachedRemoval`.
- **G2 creation** (all cells): the first successful `mkdirSync` of the lock directory signals `<role>-mk`.
- **G3 identity** (`empty-identity`, A only): the first `lstatSync(lockDir, { bigint: true })` after G2 waits for `B-mk`.
- **G4 rename** (all cells): the first `renameSync` whose target is `risks.json` signals `<role>-at-rename` and waits for `<other>-at-rename`.
- **G5 marker create** (`empty-*` cells): the first `openSync(<lockDir>/<marker>, "wx")`. A waits for `B-mk`, and sets `markerWaited` when that wait ends by signal rather than by timeout. B waits for `A-listed`.
- **G6 listed** (`empty-*` cells, A only): A's first `readdirSync(lockDir)` after G5 signals `A-listed` once it returns.
- **freshRemoved** (B): set when an `rmdirSync` of the lock directory returns without error after `A-mk` exists. That means B removed A's fresh directory.

Fixtures, made by the parent before each round, with `risks.json` = `{"risks":[]}`:
- `empty`: `mkdirSync(lockDir)`, then `utimes` 60 s back. This is the shape every pre-fix crash leaves, and so what a fixed build first meets after an upgrade.
- `marked`: `mkdirSync(lockDir)`, the file `owner-4242-00112233445566aa` (empty), then `utimes` 60 s back on both. This is the shape a fixed build's crash leaves.

Test `B224 simultaneous stale-lock recovery never loses an acknowledged update`, one test per cell (`empty-identity`, `empty-window`, `marked`), 5 rounds each, 60 s timeout per test. The suite sets `this.timeout`, and `npm test` runs it through the extension-host glob. Per round, assertions are checked in this order:

1. every child with `ok: true` has its id in `risks.json` read from disk;
2. at least one child has `ok: true`;
3. both children have `reachedRemoval: true`, and A's G1 wait did not time out (the race was staged);
4. (`empty-*` cells only) B has `freshRemoved: true` and A has `markerWaited: true`. B's `rmdir` removed A's fresh, still-unmarked directory, and A's marker create waited for B's new directory. That is the B224 crash shape: the iteration 1 blind spot, now staged after the fix.

Staged sequence on the fixed build (empty cells): A reaps D0 and makes D1, then holds at G5. B's reap, judged on D0, removes D1 (`freshRemoved`). B makes D2 and holds at G5 until `A-listed`. A's marker lands in D2 (the write is path-based), A lists only its own marker and claims. B's marker makes two, so B backs off, waits for A's release, then claims and writes. In the marked cell, B's reap hits the LD5 identity re-check after A's reap and gives up, so B waits for A.

### Unit Tests

- `empty-identity` and `empty-window`: **red at baseline on assertion 1** (lost acknowledged update) in the first round. The Phase 1 gates G0-G4 stage the iteration 1 interleaving, which the Judge reproduced at 30 of 30 per variant. G5 and G6 never fire at baseline, because there is no marker.
- `marked`: **red at baseline on assertion 2**. Baseline never reaps a non-empty lock, so both children end LOCK_BLOCKED (ENOTEMPTY), as T21 (a) intends for baseline.
- The implement record must show this red run on the unmodified baseline source, with the failing assertion text per cell, before any Phase 2 edit.

## Phase 2: verifiable ownership (the fix)

### Affected Files

| Path | Op | Verification command + result | Token |
|---|---|---|---|
| `FailSafe/extension/src/shared/fileLock/lockOwnership.ts` | NEW | `git log --oneline -- FailSafe/extension/src/shared/fileLock/lockOwnership.ts` returns empty; `ls` gives no such file | NEW-VERIFIED |
| `FailSafe/extension/src/shared/fileLock/staleLockReap.ts` | NEW | `git log --oneline -- FailSafe/extension/src/shared/fileLock/staleLockReap.ts` returns empty; `ls` gives no such file | NEW-VERIFIED |
| `FailSafe/extension/src/shared/fileLock/crossProcessLock.ts` | MODIFIED | `git log --oneline -1 -- FailSafe/extension/src/shared/fileLock/crossProcessLock.ts` shows `aa1c0c80` | MODIFIED-VERIFIED |
| `crossProcessLock.ts` `waitForLock` outcome check and `removeOwnLockDir` rmdir | FITNESS | `grep -n 'fs.rmdirSync(lockDir);' FailSafe/extension/src/shared/fileLock/crossProcessLock.ts` -> 220; `grep -n 'if (typeof outcome === "function") return;' FailSafe/extension/src/shared/fileLock/crossProcessLock.ts` -> 151 | FITNESS-VERIFIED |
| `FailSafe/extension/src/test/shared/fileLock/lockOwnership.test.ts` | NEW | `git log --oneline -- FailSafe/extension/src/test/shared/fileLock/lockOwnership.test.ts` returns empty; `ls` gives no such file | NEW-VERIFIED |
| `FailSafe/extension/src/test/shared/fileLock/lockRelease.test.ts` | NEW | `git log --oneline -- FailSafe/extension/src/test/shared/fileLock/lockRelease.test.ts` returns empty; `ls` gives no such file | NEW-VERIFIED |
| `FailSafe/extension/src/test/shared/fileLock/staleLockReap.test.ts` | NEW | `git log --oneline -- FailSafe/extension/src/test/shared/fileLock/staleLockReap.test.ts` returns empty; `ls` gives no such file | NEW-VERIFIED |
| `FailSafe/extension/src/test/shared/risk-store/RiskStore.test.ts` | MODIFIED | `git log --oneline -1 -- FailSafe/extension/src/test/shared/risk-store/RiskStore.test.ts` shows `20f04f37` | MODIFIED-VERIFIED |
| `RiskStore.test.ts` lines 250, 258, 271 | FITNESS | `grep -n 'fs.rmdirSync(lockDir())' FailSafe/extension/src/test/shared/risk-store/RiskStore.test.ts` -> 250, 258, 271, 398 | FITNESS-VERIFIED |
| `getLocks` from `proper-lockfile/lib/lockfile` (U10) | EXISTING-USE | `grep -n "require('proper-lockfile/lib/lockfile')" FailSafe/extension/src/test/shared/risk-store/RiskStore.test.ts` -> 19 | EXISTING-VERIFIED |

`RiskStore.test.ts`: lines 250 (T18 (iii), inside the mutate), 258 and 271 (cleanups) change from `fs.rmdirSync(lockDir())` to `fs.rmSync(lockDir(), { recursive: true, force: true })`. A held or abandoned lock is now non-empty, and these lines model an outside actor removing it. No assertion changes. Line 398 (T21 (b)) removes a directory the test made before any claim, and stays as it is.

### Changes

```ts
// lockOwnership.ts
export interface LockIdentity { dev: bigint; ino: bigint; birthtimeNs: bigint }
export interface Claim { readonly lockDir: string; readonly marker: string; readonly identity: LockIdentity; readonly origin: number }
export const MARKER_PATTERN = /^owner-\d+-[0-9a-f]{16}$/;
export function claimOwnership(lockDir: string, now: () => number): Claim | null;              // LD4
export function isOwned(claim: Claim): boolean;                                                // LD6
export function discardMarker(lockDir: string, marker: string): boolean;                       // LD7 step 2
export function releaseOwnership(claim: Claim, budgetLeft: () => boolean): void;               // LD7

// staleLockReap.ts
export const STALE_LOCK = "FAILSAFE_STALE_LOCK";
export function refuseRemoval(): never;                                                        // LD5
export function reapStale(lockDir: string, staleMs: number): string;                           // LD5, never throws

// crossProcessLock.ts (private)
function attempt(file: string, lockDir: string, opts: FileLockOptions, now: () => number): Claim | string; // LD9
```

Staleness uses `Date.now()` against `lstat` `mtimeMs`, the same clock proper-lockfile's `isLockStale` uses. The header comment of `crossProcessLock.ts` states the marker protocol, the D1 scope (LD11) and the B224 closure.

### Unit Tests

In-process, each in a fresh temporary directory. All rows are new.

`lockOwnership.test.ts`:
- U1 `claimOwnership` on a directory it just created returns a claim. The directory then holds exactly one entry matching `MARKER_PATTERN`, and two claims in a row (each released) use different markers.
- U2 with another marker already present, it returns null, the foreign marker is untouched, and no own marker remains.
- U3 with the directory missing, it returns null and creates nothing. With a junction (Windows) or directory symlink (POSIX) at the lock path pointing to an outside directory, it returns null and writes nothing into the outside directory.
- U7 `fs.rmdirSync` on a claimed directory throws ENOTEMPTY, and the claim still reports owned.
- U8 `isOwned` is true after a claim. It is false after the marker is unlinked, and false after the directory is replaced by `rmSync` + `mkdirSync`.
- U12 (V5) `acquireFileLock` with a seam clock and `staleMs` 5000, with `openSync` patched so that creating the marker moves the clock 3500 ms ahead. After 600 ms more, `assertHeld` throws `lost()`, because the budget counts from before the marker.

`lockRelease.test.ts`:
- U9 `releaseOwnership` removes the marker and the directory when owned. It leaves both when the marker has been replaced by a foreign one, and leaves both when the budget is spent.
- U10 `acquireFileLock` runs against a lock directory that already holds a fresh foreign marker. `mkdirSync` of the lock path is patched, for one call only, to return without error and without creating anything, which models a directory replaced between `mkdir` and claim. The claim fails, and the call then ends LOCK_TIMEOUT with a short timeout. Afterwards `getLocks()` holds no entry for the file, and the foreign marker is still in place. A successful acquire also leaves no `getLocks()` entry while held.
- U11 (V2, P1) a handle stays open on the marker (`fs.openSync(marker, "r")`) across `release()`. The lock directory is gone before the handle closes, and a second acquire plus release completes in under 1000 ms.
- U13 (V2) release error handling:
  - (i) `unlinkSync` of the marker throws EBUSY once: the retry removes the marker and the directory.
  - (ii) EBUSY on every attempt: `release()` does not throw, and the marker and the directory are left. After the patch is removed and the marker is older than 2000 ms, an acquire with `staleMs` 2000 reaps it and succeeds.
  - (iii) `rmdirSync` throws ENOTEMPTY once while `readdirSync` reports only the claim's own marker name (a simulated delete-pending name): the retry removes the directory.
  - (iv) `rmdirSync` gets ENOTEMPTY because a foreign marker was created after the unlink: no retry, and the directory and the foreign marker are left.

`staleLockReap.test.ts`:
- U4 `reapStale` on an empty directory dated 60 s back removes it and returns `ELOCKED`. On a fresh empty directory it removes nothing and returns `ELOCKED`.
- U5 on a directory and a single marker both dated 60 s back, it removes both. With the directory dated back but the marker fresh, it removes nothing.
- U6 with a non-marker file present, it returns `ENOTEMPTY` and removes nothing.
- U14 (V3) a junction (Windows) or directory symlink (POSIX) at the lock path points to an outside directory dated 60 s back, holding a stale file named `owner-1-0123456789abcdef`. `reapStale` returns `ENOTDIR`. `acquireFileLock` ends LOCK_BLOCKED (the store's typed error) within 1000 ms. The outside file and the link are both intact.
- U15 (V2) error mapping. `lstatSync`, `readdirSync`, `unlinkSync` and `rmdirSync` on lock-directory paths are patched to throw one at a time: ENOENT gives `ELOCKED`; EPERM, EACCES and EBUSY give the same code; EIO gives `EIO`. Through `acquireFileLock`, EIO ends in the store's `blocked("EIO")` error, never a raw exception.
- U16 (V3) the directory is replaced after `readdirSync` returns (patched to swap in a fresh empty directory). `reapStale` returns `ELOCKED`, and the replacement directory is intact.

Regression set, unchanged in assertions:
- `RiskStore.test.ts` (T18 (iii), T18 (iv), T21 (a), (b), (d), (e)(i)-(iii) as walked in LD7, and the rest);
- `RiskStore.multiprocess.test.ts` (T1, T1b, T2 crash recovery, T11, T18 (i) and (ii) steal);
- `lockQueue.test.ts` (R1, R7, R7b, R8, R9, A4);
- `SecurityReplayGuard.multiprocess.test.ts`;
- `openhands-import.test.ts` (B231 rows);
- `RiskManager.test.ts` T22.

Phase 1's test is green in all three cells, with assertion 4 holding in both empty cells.

Mutation checks (implement evidence). Each runs on a scratch copy that is then restored, and must fail the named test at the named assertion:
- M1: `tryLock` passes the real `fs` (no `refuseRemoval`) and `claimOwnership` skips the sole-entry check. The Phase 1 test fails **assertion 1** in `empty-identity` and `empty-window`, and assertion 2 in `marked`.
- M2: `claimOwnership` accepts when a second marker is present. U2 fails, and the Phase 1 test fails **assertion 1** in both empty cells.
- M3: `reapStale` ignores marker age. U5 fails.
- M4: `isOwned` skips the marker check. U8 fails.
- M5: `attempt` skips `clearLibraryState` after `lockSync` returns. U10 fails.
- M6: the LD7 post-unlink guard uses `isOwned` (iteration 1's literal LD7). T21 (e)(i) fails ("lock directory still exists") and U9 fails.
- M7: the budget origin is read after the claim. U12 fails.
- M8: `reapStale` uses `statSync` in place of `lstatSync` on the lock directory. U14 fails (the outside file is removed).
- M9: the release does not retry ENOTEMPTY when only its own marker name remains. U13 (iii) fails.
- M10: `reapStale` lets `fs` errors escape. U15 fails.
- M11: `reapStale` skips the identity re-check. U16 fails.

## Phase 3: native qualification and records

### Affected Files

| Path | Op | Verification command + result | Token |
|---|---|---|---|
| `docs/BACKLOG.md` | MODIFIED | `grep -n '\[B224\]' docs/BACKLOG.md` -> 580 | MODIFIED-VERIFIED |
| `CHANGELOG.md` | MODIFIED | `git log --oneline -1 -- CHANGELOG.md` shows `80a77700` | MODIFIED-VERIFIED |
| `FailSafe/extension/CHANGELOG.md` | MODIFIED | `git log --oneline -1 -- FailSafe/extension/CHANGELOG.md` shows `80a77700` | MODIFIED-VERIFIED |
| `docs/FEATURE_INDEX.md` | MODIFIED | `grep -n '^| FX983 ' docs/FEATURE_INDEX.md` -> 728; `grep -n '^| FX972 ' docs/FEATURE_INDEX.md` -> 717 | MODIFIED-VERIFIED |
| `.failsafe/governance/evidence/issue-528-b224/` | MODIFIED | `ls .failsafe/governance/evidence/issue-528-b224/` lists `repro`, `iter2-probes` | MODIFIED-VERIFIED |

### Changes

- `docs/BACKLOG.md`: B224 is checked off at seal, citing this plan, scoped per LD11.
- `CHANGELOG.md` and `FailSafe/extension/CHANGELOG.md`: an `[Unreleased]` Fixed line. It states the all-fixed-builds scope (LD11) and the bounded-release refusal (LD7). The `[6.0.8]` Known limitations line is left as shipped.
- `docs/FEATURE_INDEX.md`: the FX983 note "stale-takeover double holder disclosed (#528 follow-up)" is replaced with the closure, scoped per LD11, plus the Q1 Linux status. The FX972 test column gains `RiskStore.staleRecovery.test.ts`.
- `.failsafe/governance/evidence/issue-528-b224/`: the red run, green run, mutation results (M1-M11 with the failing assertion text) and qualification results.

Free-running qualification on the fixed build, using the committed harness:
- 4 x 300 idle rounds;
- 300 rounds under `busy.cjs 24`.

Required: zero acknowledged-but-missing in every run, with every refusal code counted. This is supporting evidence only. The pre-fix loss rate was about 1 in 300 under load, so it cannot prove absence. The Phase 1 test is the proof. After each run, no harness, child or busy-loop `node` process may remain, checked by command line.

### Unit Tests

- None new. Phase 1 and Phase 2 tests are the coverage.

## Feature Inventory Touches

- FX972 | MODIFIED | `FailSafe/extension/src/test/shared/risk-store/RiskStore.staleRecovery.test.ts` | two fixed-build processes recovering one crashed lock at once, empty or marked, never lose an acknowledged update (5 forced rounds per cell, every acknowledged id on disk, fresh-directory removal staged)
- FX983 | MODIFIED | `FailSafe/extension/src/test/shared/fileLock/staleLockReap.test.ts` | a stale lock is removed only after the directory is verified real and every marker stale; links are refused; every reap error is a typed refusal
- FX983 | MODIFIED | `FailSafe/extension/src/test/shared/fileLock/lockOwnership.test.ts` | ownership needs the exact sole marker; a claimed lock cannot be removed by `rmdir`; the budget counts from before the marker
- FX983 | MODIFIED | `FailSafe/extension/src/test/shared/fileLock/lockRelease.test.ts` | release removes the lock with a handle open on the marker, retries transient errors, and never removes another holder's directory
- FX985 | n/a-justified | `FailSafe/extension/src/test/governance/SecurityReplayGuard.multiprocess.test.ts` | the nonce store's lock changes underneath it; its at-most-once rows still pass

## Definition of Done

### Deliverable: B224 lock ownership

- **D1**: on a workspace where every FailSafe process runs a build with this fix, two or more processes recovering the same crashed lock at once, whether its directory is empty or marked, can never both hold it. A risk update that `mutate` acknowledges is on disk unless a later, legitimately locked update changed it. Mixed-version workspaces are out of scope and their residual risk is recorded (LD11).
- **D2**: `lockOwnership.ts` and `staleLockReap.ts` with the LD4-LD7 functions and the signatures above; `crossProcessLock.ts` with LD5, LD9, LD10 and LD12; `acquireFileLock` and `FileLock` unchanged; Razor per LD9, measured at implement.
- **D3**: ledger entries for this plan's audit, implementation and seal in session `2026-12-22T0233-5953d6`; evidence under `.failsafe/governance/evidence/issue-528-b224/`; BACKLOG, CHANGELOG, FEATURE_INDEX and GOVERNANCE_INDEX per Phase 3; one factual #528 comment with the final counts and the LD11 scope.
- **D4**: on Windows: the red run (Phase 1 failing on the baseline: the empty cells on assertion 1, the marked cell on assertion 2); the green run (all three cells passing after Phase 2, assertion 4 holding); M1-M11 each failing the named test at the named assertion; U1-U16 and the regression set passing; the Phase 3 qualification counts. On Linux: the hosted Linux job's result for `RiskStore.staleRecovery.test.ts`, `lockOwnership.test.ts`, `lockRelease.test.ts` and `staleLockReap.test.ts`, read from its log (Q1).

## CI Commands

- `npm ci` (in `FailSafe/extension`) - lockfile install
- `npm run compile` - TypeScript and UI copy
- `npm run lint` - ESLint
- `npx mocha --ui tdd --exit --timeout 90000 out/test/shared/risk-store/RiskStore.staleRecovery.test.js out/test/shared/fileLock/lockOwnership.test.js out/test/shared/fileLock/lockRelease.test.js out/test/shared/fileLock/staleLockReap.test.js` - the new tests outside the extension host (red, then green)
- `npm run test:node` - node tests
- `npm test` - extension-host suites, including the risk-store, lock-queue, nonce-store and OpenHands rows
- `node .failsafe/governance/evidence/issue-528-b224/repro/harness.cjs FailSafe/extension/out 300` (repository root, four times) and `node .failsafe/governance/evidence/issue-528-b224/repro/busy.cjs 24 .failsafe/governance/evidence/issue-528-b224/repro/harness.cjs FailSafe/extension/out 300` - free-running qualification
- `powershell -NoProfile -ExecutionPolicy Bypass -File tools/reliability/prepush-validate.ps1` (no skip flags) - the repository pre-push gate
