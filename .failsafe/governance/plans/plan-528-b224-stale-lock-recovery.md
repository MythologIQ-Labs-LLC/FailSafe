# Plan: verifiable lock ownership so that, on workspaces where every FailSafe process runs a fixed build, simultaneous stale-lock recovery cannot lose an acknowledged risk update (#528 B224)

**change_class**: hotfix
**doc_tier**: standard
**terms**: none
**iteration**: 3 (supersedes iteration 2, sha256 63b2b93d8e2ceb5db651729ca47e0389f01fdc788eecbb343a9e534ef6aed870, VETO at ledger #1156)
**Risk Grade**: L2
**Current Version**: v6.0.13 (newest tag)
**Target Version**: none in this plan (version bump excluded; the release cycle assigns it)
**Baseline**: protected `main@d06c666b10ce622ed25868aa3f9b84aa025233fc`
**Branch**: `fix/528-b224-stale-lock-recovery` (isolated worktree; not pushed)
**originating_remediation**: FailSafe #528 residual B224 (BACKLOG B224; CHANGELOG `[6.0.8]` Known limitations). Owner authorization 9 section 4 (2026-12-22) asks for an independent native reproduction and a bounded plan before implementation. Registration comment: https://github.com/MythologIQ-Labs-LLC/FailSafe/issues/528#issuecomment-7934482945

**boundaries**:
- limitations: the fix makes lock ownership verifiable and stops any process from removing a lock it has not verified as stale, but it does not make a file-system lock a lease with fencing; D1 holds only on a workspace where every FailSafe process runs a build with this fix, and a build older than this fix on the same workspace keeps a pre-fix double-hold exposure (LD11); a holder that stalls for more than `LOCK_MARGIN_MS` (1000 ms, unchanged) between its last ownership check and its rename can still overwrite a later holder (at baseline that margin was 1000 ms plus 5 to 1005 ms of proper-lockfile's future-dated mtime, and after this fix it is 1000 ms plus or minus the file-system timestamp offset, measured at -0.5 to +3.2 ms on this host, LD10); when two recoverers both write a marker into the same directory, both back off and the directory waits out `staleMs` before anyone takes it, so a mutate can end LOCK_TIMEOUT (a refusal, never a lost update); a process that exits abnormally while holding the lock leaves its marked directory for stale recovery; when a release can neither rename its directory away nor unlink its marker (a handle held without delete sharing, P2 and P6), or its single fallback `rmdir` fails, the lock waits out `staleMs`, so nonce-store calls (3000 ms timeout, 5000 ms stale) can end LOCK_TIMEOUT for up to about 5 s (LD7); a process killed between its release rename and the removal of its tombstone, or a tombstone whose removal fails, leaves one directory named `<lock>.<marker>` holding one empty file beside the lock, which nothing reads and which never blocks the lock (LD7); Windows is qualified locally, and Linux is covered only by the hosted Linux job and by the owner's Linux re-run (Q1)
- non_goals: replacing proper-lockfile; changing `LockQueue` fairness, the lock budget, `staleMs`, lock timeouts or any RiskStore read, compare or write path; changing the nonce store's per-nonce markers (FX985) or the OpenHands legacy-lock handling (B231); protecting a FailSafe build older than this fix, or a fixed build sharing a workspace with one, against the pre-fix double hold (LD11); sweeping tombstones left by killed processes
- exclusions: version bump, tag, release, any `.github/workflows/**` change, any new dependency, any lockfile change, live installed-host acceptance (separate gate after seal)

## Iteration 3 resolution map

| Ground (#1156) | Resolution | Where |
|---|---|---|
| V7 identity cannot tell a re-created directory apart | No guard uses directory identity any more. `LockIdentity`, `readIdentity` and `sameIdentity` are deleted. Ownership is "this claim's marker, by exact name, is a regular file inside a real directory at the lock path". Marker names are unique, created only by their claimant and never reused, so the check does not depend on inode numbers or timestamps. Release first renames the held directory, with the marker still inside, to a tombstone name derived from the marker (`<lock>.<marker>`). The guard runs before every rename attempt. Retries then work only on that private name. If the rename is refused (P6: any open handle on the marker), the fallback unlinks the marker and makes exactly one `rmdir`, with no retry. The reap re-checks only that the lock path is still a real directory, and its safety rests on unique names and on `rmdir` refusing a non-empty directory. The guard map in LD13 states which check protects which window. P3 is corrected (P5: on NTFS `ino` differed in 200 of 200 immediate re-creations, `birthtimeNs` was equal in 140 to 150 of 200). U16 is re-specified as two deterministic swaps (a claimed replacement and a link). T21 (e)(i)-(iii) move their seam from `rmdirSync` to `renameSync` with assertions unchanged, and (e)(ii) is then decided by the marker name (P8: 0 of 200 replacements held the old marker). Nothing is claimed for Linux until the hosted Linux job runs. | P5, P8, LD5, LD6, LD7, LD13, U16, Phase 2 |
| V8 claim-side link gap | Stated and accepted, with the same rigor as the reap. LD4 step 2 refuses a link already in place without writing anything. A link swapped in during the one call between step 2 and the marker create receives the marker. Step 5 sees the link and discards the marker by the same path. P8 reproduces this: the outside folder is empty after the discard. The residual is one empty marker-named file in a folder chosen by an actor who can already write the store folder. U3 (ii) tests the swap. | P8, LD4, LD13 row 2, U3 |
| V9 `freshRemoved` vacuous | `freshRemoved` and `removalRefused` are set only by B's first `rmdirSync` of the lock path at or after B's G1 gate, which is a single call. In `empty-fresh`, A is then parked at its ready gate after making D1, and B has made no directory, so that call returning without error means B removed A's fresh directory. In `empty-held` and `marked`, A is parked at G4 holding D1, so that call must get ENOTEMPTY. B's own release renames and never reaches that call. | Phase 1 |
| V4 note: title | The title is scoped to fixed-build workspaces. | title |
| Judge observation: red cell may fail assertion 4 | Staging no longer races. B's gated removal is released by a signal from A's progress (`A-ready` after `lockSync` has returned, or `A-at-rename` after `assertHeld` has passed), not by A's `mkdir`. P9 ran the specified gates on the baseline build: `empty-fresh` failed assertion 1 first in 255 of 255 rounds, `empty-held` in 250 of 250, and `marked` failed assertion 2 first in 100 of 100. The implement record still reports the failing assertion per cell, whichever it is. | P9, Phase 1 |

Iteration 2 grounds, closed at #1156 and carried forward: V2 (Windows release errors mapped and retried; every reap error typed), V3 (reap refuses links via `lstat`; link-safe removal), V4 (D1 and records scoped per LD11), V5 (budget origin before the marker; U12), V6 (three forced cells; M1 and M2 fail assertion 1). V1's post-unlink identity guard and V3's identity re-check are replaced for V7 as above. Their tests (T21 (e)(i)-(iii), U9, U13, U14, U16) are kept or re-specified below.

## Open Questions

- **Q1 Linux evidence** (disclosed, acceptance gate): no Linux host is available locally (no WSL). Quinn's report is from Linux. Linux evidence for this plan comes from (a) the hosted Linux job running the extension-host suite, which includes the new tests, on the pushed head, read from its log, and (b) an owner or Quinn re-run of the free-running harness on Linux x64 against the built fix. Until both exist, the Linux row stays open and nothing is claimed for Linux. That includes the timestamp offset in LD10 and the directory-rename behaviour in LD7, which were measured on NTFS only. The design is built so that no guard depends on inode reuse or timestamp ticks (LD13), but that is a property of the design, not an observation.
- **Q2 Mixed versions** (disclosed, residual risk; see LD11): a build older than this fix still removes stale locks blindly. If an old build removes a fixed build's directory between `mkdir` and the marker write, and then makes and holds its own directory, the fixed build's marker lands in the old build's directory. It is the only marker there, so the claim passes and both processes hold the lock. This plan does not close that sequence. D1 is scoped to workspaces where every FailSafe process runs a fixed build.
- **Q3 Research gate** (disclosed): this session has no research gate. The reproduction in "Evidence" below takes its place. No gate override event was emitted because no operator confirmation was available to this agent. The Judge accepted Step 0 for iterations 1 and 2 on the plan gate.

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

The Judge reproduced the forced runs independently (30 rounds per variant, 30 missing each; ledger #1154). The free-running rate (one loss in 1,900 rounds here; none in the Judge's 600) cannot prove absence.

### File-system probes (iteration 2, this host)

Scripts and output: `.failsafe/governance/evidence/issue-528-b224/iter2-probes/` (`results.txt`).

- **P1 unlink, then rmdir, with a handle open**. Without a re-create step, `unlink` then `rmdir` succeeds with the handle still open (POSIX delete semantics on this NTFS host). The iteration 1 ENOTEMPTY came from that probe re-creating the marker name.
- **P2 a second process holds the marker**. With `ReadWrite, Delete` sharing: `unlink` ok, `rmdir` ok. With `ReadWrite` sharing: `unlink` and `rename` of the marker get EBUSY. Volumes without POSIX delete semantics (FAT, exFAT, some network shares) are not available here and are not qualified.
- **P3 junctions and directory times** (corrected in iteration 3). For a junction at the lock path, `lstat` reports `isSymbolicLink()` true and `isDirectory()` false. `readdirSync` lists the target, and `rmdirSync(junction)` removes only the link. Creating or removing an entry changes the directory's mtime. Over 3,000 creates, a new file's mtime minus the `Date.now()` read just before it ranged from -0.51 ms to +3.21 ms. **Correction**: iteration 2 said that a re-created directory had a different `ino` and `birthtimeNs`. That came from one sample taken after other operations. It does not hold for immediate re-creation (P5).
- **P4 margin**. Baseline: the lock directory's mtime after `lockSync` was 30 to 1004 ms ahead of `acquiredAt` (proper-lockfile dates it to `ceil(now/1000)*1000 + 5`). The marker's mtime minus a budget origin read just before the marker create ranged from -0.07 to +2.05 ms.

### File-system and staging probes (iteration 3, this host)

Host: Windows 11 Pro 10.0.26300 x64, system Node v24.19.0, NTFS only. Scripts and captured output: `.failsafe/governance/evidence/issue-528-b224/iter3-probes/` (`results.txt`). Every probe ran in fresh `os.tmpdir()` folders that it removed. Every child it started exited or was killed, and no probe process remained afterwards (checked by command line).

- **P5 identity under immediate re-creation** (`identity.cjs`, 200 rounds per shape, two runs). Shape `rmdir` then `mkdir` (the T21 (e)(ii) seam): `ino` was equal in 0 of 200, and `birthtimeNs` was equal in 140 and 150 of 200. Shape `rmSync` of a marked directory then `mkdir`: `ino` equal 0 of 200, `birthtimeNs` equal 68 and 54 of 200. The old marker name was present in the new directory in 0 of 200 in both shapes. On NTFS, `ino` alone told the directories apart. `birthtimeNs` did not. On Linux, `ino` is reused at once (commit `2ed25a97`, hosted Linux job, this lock directory; not observed here), so (dev, ino, birthtime) cannot be relied on there.
- **P6 directory rename on Windows** (`dirrename.cjs`). With no handle open, `rename(lock, <lock>.<marker>)` succeeded. The lock path was then free, and the tombstone's `unlink` and `rmdir` succeeded. **Any open handle on the marker made the directory rename fail with EPERM**: a same-process `"r"` handle, and another process's handle with `ReadWrite, Delete` or with `ReadWrite` sharing. With the same-process handle, and with the `ReadWrite, Delete` handle, the fallback (unlink the marker, then one `rmdir`) removed the lock while the handle stayed open. With the `ReadWrite` handle (no delete sharing), the fallback `unlink` got EBUSY and the marked lock stayed. Each rename succeeded once the handle closed. Another process's `fs.watch` on the directory did not block the rename. A process whose working directory was the lock directory made it EBUSY. A tombstone name already taken by a non-empty directory gave EPERM, and the marker stayed at the lock path.
- **P7 release contention** (`release-contention.cjs`, 500 cycles per shape: mkdir, marker create with `wx`, immediate release). With 0, 2 and 4 other processes polling the lock path with `stat` and `lstat` in a 1 ms loop, the rename release and the unlink-then-rmdir release each had 0 first-attempt failures and 0 leftovers.
- **P8 swap primitives** (`swap.cjs`). (a) A stale marker is listed, then the directory is replaced by one holding a fresh marker: `lstat` of the stale name ENOENT, real-directory re-check true, `unlink` ENOENT, `rmdir` ENOTEMPTY, and the replacement and its marker are intact. (b) The directory is replaced by a junction to a folder holding a stale file of the listed name: the real-directory re-check returns false, and the outside file stays. Without the re-check, the `unlink` removes the outside file (the M11 effect). (c) V8: a junction swapped in after the claim's pre-write check receives the marker, `readdirSync` lists it, the step 5 re-check returns false, and the discard by the same path leaves the outside folder empty. (d) After a marked directory is replaced by `rmSync` + `mkdirSync`, the old marker was found in 0 of 200 replacements.
- **P9 Phase 1 staging on the baseline** (`child-gated3.cjs`, `harness-gated3.cjs`; the gates G0-G6 exactly as specified in Phase 1 below, in a JavaScript child against the compiled baseline). `empty-fresh`: assertion 1 failed first in every round of four runs (5 + 50 + 150 + 50 = 255), with no gate timeout; every round had `A.readyWaited` and `B.freshRemoved`. `empty-held`: assertion 1 failed first in every round of three runs (50 + 150 + 50 = 250), with no gate timeout. `marked`: assertion 2 failed first in every round of two runs (50 + 50 = 100) (both children LOCK_BLOCKED; B's G1 timed out as expected, because A never reaches its rename at baseline). No fixed build exists, so the green side of Phase 1 is a design walk (Phase 1 "Staged sequence"), not an observation.

## Locked decisions

- **LD1 (blind stale removal is the root cause)**: `crossProcessLock.tryLock` calls proper-lockfile `lockSync` with `stale`. proper-lockfile 4.1.2 stats an existing lock and, when it is stale, removes it by path with no ownership check before it retries `mkdir`. Its sync adapter maps `rmdir` to the `rmdirSync` of the `fs` object it is given. Its `stale` option has a floor of 2000 ms and cannot be switched off. So a second recoverer's `rmdir` removes the first recoverer's fresh directory. proper-lockfile calls only `mkdir`, `realpath`, `stat`, `rmdir` and `utimes` through that object, never `lstat`, `open` or `readdir`, which the Phase 1 ready gate relies on. Evidence (proper-lockfile is read from the `npm ci` install of the baseline lockfile):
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
  2. `isRealDir(lockDir)`: `lstatSync` shows a directory that is not a link. Otherwise it returns null and writes nothing. This refuses a link that is already in place.
  3. Create the marker with `fs.closeSync(fs.openSync(<lockDir>/<marker>, "wx"))`. Any error returns null.
  4. `readdirSync(lockDir)` must return exactly `[marker]`.
  5. `isRealDir(lockDir)` again. The claim is then `{ lockDir, marker, origin }`.

  If step 4 or 5 fails, `discardMarker` unlinks the process's own marker by exact name (ENOENT counts as done; EPERM, EACCES and EBUSY are retried per LD7) and the function returns null.

  **Accepted gap (V8)**: steps 2 and 3 are two path-based calls. If a link is swapped in at the lock path between them, the marker is created in the link's target, and step 4 lists the target. Step 5 sees the link, and `discardMarker` unlinks the marker by the same path, through the link, which removes only the file this process just created (P8 (c)). If the path changes again between step 5 and the discard, the discard can miss. That leaves one empty file named `owner-<pid>-<hex>` in a folder chosen by an actor who can already write the store folder. If the swap comes after step 5, the claim stands. The holder's next `isOwned` sees the link and fails, so `assertHeld` throws `lost()` before any write, and the release guard leaves the lock. Node offers no directory-relative create (`openat`), so the gap cannot be closed here. It is bounded and accepted, like the reap's gap in LD5.

  Invariant: among fixed builds, a process holds the lock only if its own marker was the only entry it listed. Its marker stays in that directory until it renames the directory away or discards the marker itself, or until LD5 judges the marker stale. Two processes cannot both see themselves alone in one directory. If each writes before it lists, the later lister sees both markers. `readdir` returns every entry present for the whole call. A directory that holds a marker cannot be removed by `rmdir` (ENOTEMPTY on NTFS and POSIX), and a marker name is never reused. So a fixed-build holder's directory is never empty, and **removing an empty directory can never displace a fixed-build holder**. LD5, LD7 and LD13 rely on this.
- **LD5 (verified stale reap replaces proper-lockfile's removal)**: `tryLock` passes `fs: { ...fs, rmdirSync: refuseRemoval }`, spread per call so that tests that patch `fs` are still seen. This follows the existing per-call pattern in `clearLibraryState`. `refuseRemoval` throws `{ code: "FAILSAFE_STALE_LOCK" }` (`STALE_LOCK`). proper-lockfile therefore never removes anything. On that code, `attempt` returns `reapStale(lockDir, staleMs)`, which never throws and returns one code:
  1. `lstatSync(lockDir)`: ENOENT returns `ELOCKED`. A link or a non-directory returns `ENOTDIR`, and nothing behind the link is listed, opened or removed. If the directory's mtime is not older than `staleMs`, return `ELOCKED`.
  2. `readdirSync(lockDir)`. Any name that does not match the marker pattern returns `ENOTEMPTY` (LOCK_BLOCKED as today; T21 (a), T22).
  3. `lstat` each listed marker. ENOENT skips that marker. A marker that is not a regular file returns `ENOTEMPTY`. A marker whose mtime is not older than `staleMs` returns `ELOCKED`, and nothing is removed.
  4. For each listed marker: if `isRealDir(lockDir)` is false, return `ENOTDIR` when the path exists and `ELOCKED` when it does not. Then `unlinkSync` it (ENOENT counts as done).
  5. The same `isRealDir` re-check, then `rmdirSync(lockDir)`. Success, ENOENT and ENOTEMPTY all return `ELOCKED`, and the caller tries again.

  Error mapping for every `fs` call in 1-5, never thrown raw: ENOENT is handled as stated in each step, and a `readdirSync` ENOENT returns `ELOCKED`. `EPERM`, `EACCES` and `EBUSY` return the same code (contention, so `waitForLock` keeps waiting while `isContention(lockDir)` holds). Any other code, including `UNKNOWN` for a non-errno throw, is returned as is, and `waitForLock` turns it into the store's typed `blocked(code)` error (LOCK_BLOCKED or the nonce store's `NonceStoreBusyError`). With zero markers, steps 3-4 do nothing and step 5 removes an empty stale directory. That is case (a), the shape every pre-fix crash leaves.

  The reap keeps no directory identity. What it removes between its staleness judgement (step 1) and its removals (steps 4-5) is decided by names and by `rmdir`, as LD13 rows 8 and 9 state. A link swapped in after the last re-check gets at most one `unlink` of a stale, marker-named file through the link. A link at the lock path needs an actor with write access to the store's folder, and that actor can already write the store file directly.
  - git show d06c666b:FailSafe/extension/src/shared/fileLock/crossProcessLock.ts | grep -n 'rmdirSync: () => undefined' -> 206:    lockfile.unlockSync(file, { realpath: false, fs: { ...fs, rmdirSync: () => undefined } });
  - git show d06c666b:FailSafe/extension/src/shared/fileLock/crossProcessLock.ts | grep -n 'if (!CONTENTION.has(outcome) || !isContention(lockDir))' -> 157:        if (!CONTENTION.has(outcome) || !isContention(lockDir)) throw opts.errors.blocked(outcome);
  - git show d06c666b:FailSafe/extension/src/shared/fileLock/crossProcessLock.ts | grep -n 'const CONTENTION = new Set' -> 56:const CONTENTION = new Set(["ELOCKED", "EPERM", "EACCES", "EBUSY"]);
- **LD6 (ownership check; V7)**: `isOwned(claim)` is `isRealDir(claim.lockDir)` and `lstatSync(<lockDir>/<marker>).isFile()`. Any error means false. `assertHeld` throws `lost()` unless `budgetLeft() && isOwned(claim)`. Directory identity is gone: `LockIdentity`, `readIdentity` and `sameIdentity` (including `mtimeNs`, which marker writes change) are deleted. Why the marker is enough: the marker name is unique to this claim, only its claimant creates it, and it is created only inside the directory the claim then listed alone. Within fixed builds, it leaves that directory only by this holder's release, its own discard, or a reap that judged it older than `staleMs`, and the budget ends `LOCK_MARGIN_MS` before that (LD10). A directory made later never holds it (P5: 0 of 200, P8 (d)). No inode number or timestamp enters the check, so Linux inode reuse and timestamp ticks cannot make it pass for a replacement. The baseline identity read that LD2 describes is removed with it.
  - git show d06c666b:FailSafe/extension/src/shared/fileLock/crossProcessLock.ts | grep -n 'const st = fs.lstatSync(lockDir, { bigint: true });' -> 89:      const st = fs.lstatSync(lockDir, { bigint: true });
  - git show d06c666b:FailSafe/extension/src/shared/fileLock/crossProcessLock.ts | grep -n 'return { dev: st.dev, ino: st.ino' -> 91:      return { dev: st.dev, ino: st.ino, mtimeNs: st.mtimeNs, birthtimeNs: st.birthtimeNs };
  - grep -n 'Linux reuses a freed inode at once' FailSafe/extension/src/test/shared/risk-store/RiskStore.multiprocess.test.ts -> 162:      // The store's own identity is dev, ino, mtime and birthtime; Linux reuses a freed inode at once,
- **LD7 (release by tombstone rename; V7, V1, V2)**: `release()` does `held.delete(key)` and then calls `releaseOwnership(claim, budgetLeft)` inside the existing try/warn. There is no `clearLibraryState` here any more (LD12). The tombstone is `tombstonePath(claim)` = `<lockDir>.<marker>`, a sibling of the lock directory. It is unique to the claim, so no other process creates, lists or removes it.
  1. **Guarded rename**, up to `RELEASE_ATTEMPTS` (3), `RELEASE_RETRY_MS` (20 ms) apart. **Before every attempt**, the guard `budgetLeft() && isOwned(claim)` runs. If it fails, the release ends at once: the lock is left as it is, a warning is logged, and there is no fallback. This covers T18 (iii), T18 (iv), U9 and T21 (e)(ii)-(iii). The attempt is `renameSync(lockDir, tombstone)`. On success, go to step 3. ENOENT ends the release with a warning. `EPERM`, `EACCES` and `EBUSY` are retried. Any other code (for example a taken tombstone name, P6) leaves the marked lock for reap (b) and logs.
  2. **Fallback**, only when every attempt in step 1 passed its guard and failed with `EPERM`, `EACCES` or `EBUSY` (P6: any open handle on the marker refuses a directory rename on Windows). Run the guard once more, and end with a warning if it fails. Then `discardMarker(lockDir, marker)`: `unlinkSync` by exact name, ENOENT counts as done, and `EPERM`, `EACCES` and `EBUSY` are retried up to `RELEASE_ATTEMPTS`. If that fails (P2 and P6: a handle without delete sharing), the marked lock is left for reap (b) with a log line. Then **exactly one** `rmdirSync(lockDir)`. Success or ENOENT ends the release. Any error leaves the empty directory for reap (a) after `staleMs` and logs. There is no retry, because after the unlink nothing can tell this directory apart from a fresh one, and LD13 row 7 bounds that single call.
  3. **Tombstone cleanup**: `unlinkSync(<tombstone>/<marker>)`, where ENOENT counts as done, then `rmdirSync(tombstone)`, where ENOENT counts as done. Each is retried on `EPERM`, `EACCES`, `EBUSY` (and, for the `rmdir`, `ENOTEMPTY`) up to `RELEASE_ATTEMPTS`. Neither needs a guard, because the name is private to this claim. On failure the tombstone is left with a warning, and the lock path is already free. Cleanup removes only this claim's exact marker name and an empty directory. If the renamed object turns out to hold anything else (only an outside actor can cause that, LD13 row 4), it is left in place under the tombstone name.

  Existing rows under this design (T21 (e)'s seam moves from `rmdirSync` to `renameSync`, Phase 2; assertions unchanged):
  - T21 (e)(i): the first `renameSync` of the lock path throws EPERM. The guard holds, so the second attempt renames and cleanup removes the tombstone. The lock path is gone, and the next acquire is immediate.
  - T21 (e)(ii): the first `renameSync` of the lock path removes the directory (`rmSync`, recursive, since it holds the marker), re-creates it empty and throws EPERM. The guard's marker lookup gets ENOENT in the replacement (P8 (d)), so the release ends: `calls === 1`, and the replacement survives with its `ino`. This is decided by the marker name, not by `ino` or `birthtime`.
  - T21 (e)(iii): the first `renameSync` throws EPERM and moves the seam clock 4500 ms ahead. The budget (5000 - 1000) is spent, so the guard fails: `calls === 1`, and the directory stays.
  - B243 (`RiskStore.test.ts` l.195, 203, 219) patches `renameSync` for every target inside the risks folder, and the tombstone is inside it. (a) The five failures are used up by the write before the release renames, so the release renames normally. (b) Every rename fails, so the release takes the fallback, and the lock is removed by the unlink and the single `rmdir`. (c) The release rename is call 4, which is real. The assertions are unaffected.

  Nonce-store effect: if a release leaves its marker (guard failure, a non-transient rename error, or a failed fallback unlink), the lock is reapable `staleMs` (5000 ms) after the marker was written. If it leaves an empty directory (fallback `rmdir` failed), the lock is reapable 5000 ms after the unlink. The nonce store waits at most 3000 ms (`LOCK_TIMEOUT_MS`), so a `consumeNonce` that starts in that window can end LOCK_TIMEOUT. That is a refusal: replay authorization fails closed, and the per-nonce `wx` markers keep at-most-once. The RiskStore timeout (6000 ms) outlasts `staleMs` (5000 ms). Baseline had the same consequence whenever its own `rmdir` failed three times. What is new is that the marker is one more object another process can hold open (P6).
  - git show d06c666b:FailSafe/extension/src/shared/fileLock/crossProcessLock.ts | grep -n 'const RELEASE_ATTEMPTS = 3' -> 58:const RELEASE_ATTEMPTS = 3;
  - git show d06c666b:FailSafe/extension/src/shared/fileLock/crossProcessLock.ts | grep -n 'const TRANSIENT = new Set' -> 57:const TRANSIENT = new Set(["EPERM", "EACCES", "EBUSY"]);
  - git show d06c666b:FailSafe/extension/src/shared/fileLock/crossProcessLock.ts | grep -n 'fs.rmdirSync(lockDir);' -> 220:      fs.rmdirSync(lockDir);
  - git show d06c666b:FailSafe/extension/src/governance/SecurityReplayGuard.ts | grep -n 'const LOCK_TIMEOUT_MS = 3000' -> 51:const LOCK_TIMEOUT_MS = 3000;
  - git show d06c666b:FailSafe/extension/src/governance/SecurityReplayGuard.ts | grep -n 'const LOCK_STALE_MS = 5000' -> 52:const LOCK_STALE_MS = 5000;
  - git show d06c666b:FailSafe/extension/src/shared/risk-store/RiskStore.ts | grep -n 'const DEFAULT_LOCK_TIMEOUT_MS = 6000' -> 62:const DEFAULT_LOCK_TIMEOUT_MS = 6000;
  - git show d06c666b:FailSafe/extension/src/shared/risk-store/RiskStore.ts | grep -n 'const DEFAULT_STALE_MS = 5000' -> 63:const DEFAULT_STALE_MS = 5000;
  - git show d06c666b:FailSafe/extension/src/test/shared/risk-store/RiskStore.test.ts | grep -n 'const ownPath = (p: unknown): boolean => {' -> 187:    const ownPath = (p: unknown): boolean => {
- **LD8 (consumers unchanged)**: `acquireFileLock` keeps its signature and its `FileLock` interface. Three callers need no edit: `riskStoreLock.ts`, the nonce store and the OpenHands import. The nonce store's at-most-once guarantee rests on its per-nonce `wx` markers (FX985), not on this lock. `IntentStore.ts` and `IntentHistoryLog.ts` use proper-lockfile directly and are out of scope. The OpenHands import holds the lock across an `await`. Because the library state is cleared as soon as `lockSync` returns (LD12), no refresh timer runs during that `await`. So the "lock compromised" warning cannot fire, and no directory mtime refresh happens either. Neither is needed: the holder's budget (29 s) is shorter than its `staleMs` (30 s), and staleness is judged from the marker, which the refresh never touched.
  - git show d06c666b:FailSafe/extension/src/governance/nonceStore.ts | grep -n 'const lock = acquireFileLock' -> 121:  const lock = acquireFileLock(file, {
  - git show d06c666b:FailSafe/extension/src/integrations/agent-observe/openhands-import.ts | grep -n 'const lock = acquireFileLock' -> 191:  const lock = acquireFileLock(target, {
  - git show d06c666b:FailSafe/extension/src/integrations/agent-observe/openhands-import.ts | grep -n 'const key = await deps.keys.readUnderLock()' -> 198:    const key = await deps.keys.readUnderLock();
  - git show d06c666b:FailSafe/extension/src/integrations/agent-observe/openhands-import.ts | grep -n 'const LOCK_STALE_MS = 30_000' -> 47:const LOCK_STALE_MS = 30_000;
  - grep -n 'options.update = options.update == null' FailSafe/extension/node_modules/proper-lockfile/lib/lockfile.js -> 220:    options.update = options.update == null ? options.stale / 2 : options.update || 0;
  - grep -n 'const isMtimeOurs' FailSafe/extension/node_modules/proper-lockfile/lib/lockfile.js -> 129:            const isMtimeOurs = lock.mtime.getTime() === stat.mtime.getTime();
- **LD9 (Razor)**: at baseline `crossProcessLock.ts` is 232 lines and `waitForLock` runs from line 137 to 173 (37 lines), so in-place growth would breach both limits. The code splits into three files, each at most 250 lines, with every function at most 40 lines and nesting at most 3:
  - `lockOwnership.ts` (new): `Claim`, `MARKER_PATTERN`, `TRANSIENT`, `RELEASE_ATTEMPTS`, `RELEASE_RETRY_MS`, `errorCode`, `sleepSync`, `isRealDir`, `claimOwnership`, `isOwned`, `discardMarker`, `tombstonePath` and `releaseOwnership`, plus private helpers: `retryTransient(op, extraCodes)` (one bounded-retry loop shared by the discard, the tombstone unlink and the tombstone `rmdir`), `renameAway`, `fallbackRemove` and `removeTombstone`, each a step of LD7. `removeOwnLockDir`, `readIdentity`, `sameIdentity` and `LockIdentity` are deleted.
  - `staleLockReap.ts` (new): `STALE_LOCK`, `refuseRemoval`, `reapStale` and its private per-step helpers.
  - `crossProcessLock.ts`: imports from both. The new `attempt(file, lockDir, opts, now): Claim | string` is: `tryLock`; on `STALE_LOCK`, return `reapStale`; on another code, return it; on success, `clearLibraryState`, then `claimOwnership(lockDir, now) ?? "ELOCKED"`. `waitForLock` returns `Claim`, and its loop changes only `if (typeof outcome === "function") return;` to `if (typeof outcome !== "string") return outcome;`. `acquireFileLock` takes `budgetLeft` from `claim.origin`.

  Test files follow the same limits (U-tests are split over three files). `RiskStore.test.ts` (608 lines) and `lockQueue.test.ts` (274) are over the limit at baseline. Only lines changed in place are touched in them; no line is added.
  - git show d06c666b:FailSafe/extension/src/shared/fileLock/crossProcessLock.ts | grep -n 'if (typeof outcome === "function") return;' -> 151:        if (typeof outcome === "function") return;
- **LD10 (margin; V5)**: the budget origin is `claim.origin`, read in LD4 step 1 before the marker exists. A holder's check passes only while `now() - origin < staleMs - LOCK_MARGIN_MS`. A reap needs the marker's mtime to be older than `Date.now() - staleMs` (LD5 step 3). The earliest reap therefore comes at least `LOCK_MARGIN_MS + (markerMtime - originWall)` after the holder's last passing check. That is 1000 ms plus an offset measured at -0.51 to +3.21 ms on this host (P3, P4), assuming the wall clock and the monotonic clock run at the same rate. A wall-clock jump is the pre-existing clock class; the "Race walk" table in #1154 records it as not new. At baseline the same gap was 1000 ms plus proper-lockfile's future-dating of the directory, 5 to 1005 ms depending on the sub-second phase (observed 30 to 1004 ms, P4). This plan does not restore that extra lead. It was an artifact of the sub-second phase at `mkdir`, never a designed bound: in the worst phase, baseline's margin was already about 1005 ms. The designed margin, `LOCK_MARGIN_MS`, is kept in full and no longer shrinks with claim latency. Any stall between `origin` and the marker write is charged to the holder's budget, never to the margin. The same budget guards every release rename attempt (LD7 step 1).
  - git show d06c666b:FailSafe/extension/src/shared/fileLock/crossProcessLock.ts | grep -n 'const LOCK_MARGIN_MS = 1000' -> 60:const LOCK_MARGIN_MS = 1000;
  - grep -n 'Math.ceil(Date.now() / 1000) \* 1000) + 5' FailSafe/extension/node_modules/proper-lockfile/lib/mtime-precision.js -> 20:    const mtime = new Date((Math.ceil(Date.now() / 1000) * 1000) + 5);
- **LD11 (mixed versions; V4)**: D1 and every closure statement (BACKLOG, CHANGELOG, FEATURE_INDEX, the #528 comment) are limited to workspaces where every FailSafe process runs a build with this fix. Residual risk, recorded rather than fixed:
  - (a) An old build removes a fixed build's fresh directory before the marker lands, then makes and holds its own directory. The fixed build's marker lands there and the claim passes (Q2). LD4 step 2 does not close this. If the swap happens before that check, the check sees the old build's directory and passes.
  - (b) A fixed build's reap can remove an old build's held lock, which is an empty directory, if the old build's directory replaces the stale one after the reap's staleness judgement (LD5 step 1) and before its `rmdir` (step 5). That window is the reap's own few calls. Iteration 2's identity re-check narrowed it to one call on NTFS only, and it is removed for V7.
  - (c) Old build against old build: unchanged.

  An old build that meets a fixed build's marked crashed lock gets LOCK_BLOCKED (proper-lockfile's `rmdir` gets ENOTEMPTY). That lasts until a fixed build reaps the lock, or until the directory is removed by hand, as the LOCK_BLOCKED message already says. Exposure exists only while builds are mixed on one workspace, for example during an extension update with several windows open. No test claims anything for mixed versions.
- **LD12 (proper-lockfile's own removal paths)**: `attempt` calls the existing `clearLibraryState(file, label)` as soon as `lockSync` returns, whether or not the claim succeeds. proper-lockfile then forgets the lock: `locks[file]` is deleted and the refresh timer is cleared before any caller code runs. Its exit hook iterates `locks`, so it never sees our lock. Even if it did, it calls `options.fs.rmdirSync`, which is `refuseRemoval` here, so it removes nothing. A holder that exits, normally or not, leaves its marked directory for reap (b). proper-lockfile's probe-failure cleanup (`lockfile.js` l.37) also calls `refuseRemoval` and leaves an empty directory, which reap (a) clears after `staleMs`. Because `release` no longer calls `clearLibraryState`, it no longer logs `ENOTACQUIRED`.
  - grep -n 'options.fs.rmdirSync(getLockFile' FailSafe/extension/node_modules/proper-lockfile/lib/lockfile.js -> 335:        try { options.fs.rmdirSync(getLockFile(file, options)); } catch (e) { /* Empty */ }
  - grep -n 'options.fs.rmdir(lockfilePath' FailSafe/extension/node_modules/proper-lockfile/lib/lockfile.js -> 37:                    options.fs.rmdir(lockfilePath, () => {});
- **LD13 (guard map; V7)**: every window in which the lock path can change, among fixed builds unless stated otherwise, with the check that protects it. No row uses directory identity. The only timestamps used are the directory's mtime age (reap step 1, which only decides when to try) and the marker's mtime age against the budget (LD10).

  | # | Window | What can happen there | Protecting check | Why it needs no directory identity | Test |
  |---|---|---|---|---|---|
  | 1 | Claim: from proper-lockfile's `mkdir` to the marker create | another reap removes the fresh, empty directory, and another process may make a new one | sole-marker listing (LD4 step 4) | the marker create by path gets ENOENT (the claim returns null and retries), or it lands in the new directory, where the listing decides; names are unique and `readdir` is complete | Phase 1 `empty-fresh`; U2; M1, M2 |
  | 2 | Claim: between LD4 step 2 and step 3 (one call) | a link swapped in receives the marker | step 5 re-check, then discard by the same path | link status comes from `lstat` of the path, not identity; residual stated in LD4 (V8) | U3 (ii) |
  | 3 | Hold: claim to each `assertHeld` | the directory is removed or replaced | `isOwned`: exact marker name in a real directory, plus the budget | a later directory never holds this claim's name (P5, P8 (d)); a reap removes the marker only after `staleMs`, which the budget ends 1000 ms before | U8; T18 (iii); multiprocess T18 (i)/(ii) |
  | 4 | Release: between a passing guard and its rename (one call) | within fixed builds, nothing: the directory holds a fresh marker, so no reap removes it and `rmdir` refuses it; only an outside actor can swap it | the guard, plus cleanup that removes only the exact marker name and an empty directory | an outside actor's object moved to the tombstone name keeps any foreign content; the warning names it | U9; U13 (v) |
  | 5 | Release: between rename attempts | the directory is removed or replaced (T21 (e)(ii) seam), or the budget runs out | the guard before every attempt | as row 3 | T21 (e)(ii), (e)(iii); M4, M6, M12 |
  | 6 | Release: tombstone cleanup | nothing: the name is private to the claim | none needed | uniqueness of the marker name | U9; U13 (v) |
  | 7 | Fallback: between the marker unlink and the single `rmdir` (one call) | the directory has a fresh mtime, so no reap judges it stale; a reap that judged an older directory stale before this one existed may remove it or a fresh empty successor | exactly one `rmdir`, no retry; `rmdir` removes only an empty directory | removing an empty directory displaces no fixed-build holder (LD4); with no retry, no removal follows a failed attempt | U11; U13 (ii)-(iv); M9 |
  | 8 | Reap: from the staleness judgement (step 1) to the removals (steps 4-5) | the directory is replaced by a held one or by a fresh empty one | unlink only listed names judged stale; `rmdir` refuses non-empty | a held directory holds a fresh marker whose name is never one of the listed stale names, so the unlink gets ENOENT and the `rmdir` ENOTEMPTY; an empty replacement's removal has row 1's consequence | U16 (a); Phase 1 `empty-held`, `marked` (`removalRefused`), `empty-fresh` (`freshRemoved`) |
  | 9 | Reap: a link swapped in after step 1 | removals through the link | `isRealDir` re-check before each removal | `lstat` link status; residual: one unlink of a stale marker-named file through a link swapped in after the last re-check (LD5) | U14; U16 (b); M8, M11 |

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

`riskStoreChild.ts` gains the mode `gated-mutate <ws> <role A|B> 0 5000 <cell>`, which reads a new sixth argument `<cell>`: `empty-fresh`, `empty-held` or `marked`. `empty-fresh` and `empty-held` replace iteration 2's `empty-identity` and `empty-window`. They stage iteration 1's identity and window variants, but B's removal is now released by a signal from A's progress instead of A's `mkdir`. The mode installs the gates, waits for `go`, makes one `RiskStore.mutate` pushing `<role>`, and prints `{ tag, ok, code, reachedRemoval, g1Signal, freshRemoved, removalRefused, readyWaited, gateTimeouts }`. The mode adds about 25 lines to a 157-line file.

`installGates(ws, role, cell, timeoutMs)` in `staleRecoveryGates.ts` patches `fs` on the module object, which is the object `crossProcessLock`, `lockOwnership` and `staleLockReap` read through. Each gate fires once and waits by polling `<ws>/<name>.sig`. A wait that reaches `timeoutMs` (1000) is recorded in `gateTimeouts`, and the gate then proceeds. Every wait happens inside the patched call, so any check the code makes before that call has already passed when the real operation runs. Paths are compared after `path.resolve`. "In the lock" means the lock path itself or a path directly under it. The behaviour matches the probe child `iter3-probes/child-gated3.cjs` (P9).

- **G0 queue off** (all cells): `lstatSync` of `<risks.json>.queue` throws EACCES. `LockQueue` then disables itself and both children wait unqueued. Without this, B holds a ticket behind A and may not attempt until A's ticket goes non-live (`LIVE_MS` 1500 ms), which is after A's 1000 ms gate timeout. The queue only orders attempts, and mutual exclusion stays with the lock directory (`lockQueue.ts` header), so turning it off does not weaken what the test proves.
- **G1 removal** (all cells): the first `rmdirSync` of the lock path, or the first `unlinkSync` in the lock, whichever comes first. Both set `reachedRemoval`. A waits for `B-at-remove`. B signals `B-at-remove` and waits for `A-ready` (`empty-fresh`) or `A-at-rename` (`empty-held`, `marked`). `g1Signal` records whether the wait ended by signal.
- **G2 creation** (all cells): the first successful `mkdirSync` of the lock path signals `<role>-mk`.
- **G3 ready** (`empty-fresh`, A only): A's first `lstatSync` or `openSync` in the lock after `A-mk`. proper-lockfile makes neither call (LD1), so this is the first call after `lockSync` has returned: the baseline identity read, or the fixed build's LD4 step 2. The gate signals `A-ready` and then waits for `B-mk`. `readyWaited` records that the wait ended by signal.
- **G4 rename** (all cells): the first `renameSync` whose target is `risks.json` signals `<role>-at-rename` and waits for `<other>-at-rename`.
- **G5 marker create** (`empty-fresh`, B only): B's first `openSync` in the lock with flag `wx` waits for `A-listed`.
- **G6 listed** (`empty-fresh`, A only): A's first `readdirSync` of the lock path after G3 signals `A-listed` once it returns.
- **freshRemoved / removalRefused** (B, V9): B's first `rmdirSync` of the lock path at or after its G1 gate, one call only. `freshRemoved` is set when that call returns without error. `removalRefused` is set when it throws ENOTEMPTY. No later call can set either flag, and B's own release renames, so it never makes that call.

Fixtures, made by the parent before each round, with `risks.json` = `{"risks":[]}`:
- `empty` (`empty-fresh`, `empty-held`): `mkdirSync(lockDir)`, then `utimes` 60 s back. This is the shape every pre-fix crash leaves, and so what a fixed build first meets after an upgrade.
- `marked`: `mkdirSync(lockDir)`, the file `owner-4242-00112233445566aa` (empty), then `utimes` 60 s back on both. This is the shape a fixed build's crash leaves.

Test `B224 simultaneous stale-lock recovery never loses an acknowledged update`, one test per cell (`empty-fresh`, `empty-held`, `marked`), 5 rounds each, 60 s timeout per test. The suite sets `this.timeout`, and `npm test` runs it through the extension-host glob. Per round, assertions are checked in this order:

1. every child with `ok: true` has its id in `risks.json` read from disk;
2. at least one child has `ok: true`;
3. both children have `reachedRemoval: true` and `g1Signal: true` (the race was staged);
4. `empty-fresh`: B has `freshRemoved` and A has `readyWaited`. `empty-held` and `marked`: B has `removalRefused`.

Why assertion 4 discriminates (V9). In `empty-fresh`, when B's flagged call runs, A has made D1 and is parked at G3, and B has made no directory yet (`B-mk` comes from B's own later `mkdir`). The only directory that can be at the path is A's D1. So `freshRemoved` means that B's reap removed A's fresh, still-unmarked directory, the B224 crash shape. `readyWaited` means that A's first claim step ran after B's replacement existed. In `empty-held` and `marked`, A is parked at G4 holding D1. So `removalRefused` means that B's reap reached a held directory and `rmdir` refused it.

Staged sequence on the fixed build (design walk; no fixed build exists yet):
- `empty-fresh`: both judge D0 stale. A's removal waits for B to reach its own. A removes D0, makes D1 (`A-mk`), and parks at G3. B's flagged `rmdir` removes D1 (`freshRemoved`), and B makes D2 (`B-mk`). A's step 2 sees D2, and A's marker lands in D2. A lists only its own marker (`A-listed`) and claims. B's marker (released by G5) makes two, so B discards it and waits. A's G4 times out (B is waiting), A writes and releases by renaming D2. B then claims a new directory and writes. Both ids are on disk.
- `empty-held`: A reaps D0, makes D1, claims it, passes `assertHeld` and parks at G4 (`A-at-rename`). B's flagged `rmdir` of the path gets ENOTEMPTY from A's marker (`removalRefused`), its reap returns `ELOCKED`, and B waits. A's G4 times out, A writes and releases, and B writes.
- `marked`: A's G1 is its unlink of the stale marker. A finishes the reap, claims D1 and parks at G4. B's G1 is its own unlink of the same stale name, which gets ENOENT in D1. B's flagged `rmdir` gets ENOTEMPTY (`removalRefused`), and B waits for A as above.

### Unit Tests

- `empty-fresh` and `empty-held`: **red at baseline on assertion 1** (lost acknowledged update) in the first round. B's flagged removal deletes A's directory: the fresh one in `empty-fresh`, the held one in `empty-held`, where baseline holds without a marker. B then holds its own, and both rename at G4. P9: every round failed assertion 1 first (255 of 255 and 250 of 250), with no gate timeout.
- `marked`: **red at baseline on assertion 2**. Baseline never reaps a non-empty lock, so both children end LOCK_BLOCKED (ENOTEMPTY), as T21 (a) intends for baseline. P9: 100 of 100.
- The implement record must show this red run on the unmodified baseline source, with the failing assertion text per cell, before any Phase 2 edit. If a cell fails at a different assertion than predicted, the record reports which one and why.

## Phase 2: verifiable ownership (the fix)

### Affected Files

| Path | Op | Verification command + result | Token |
|---|---|---|---|
| `FailSafe/extension/src/shared/fileLock/lockOwnership.ts` | NEW | `git log --oneline -- FailSafe/extension/src/shared/fileLock/lockOwnership.ts` returns empty; `ls` gives no such file | NEW-VERIFIED |
| `FailSafe/extension/src/shared/fileLock/staleLockReap.ts` | NEW | `git log --oneline -- FailSafe/extension/src/shared/fileLock/staleLockReap.ts` returns empty; `ls` gives no such file | NEW-VERIFIED |
| `FailSafe/extension/src/shared/fileLock/crossProcessLock.ts` | MODIFIED | `git log --oneline -1 -- FailSafe/extension/src/shared/fileLock/crossProcessLock.ts` shows `aa1c0c80` | MODIFIED-VERIFIED |
| `crossProcessLock.ts` `waitForLock` outcome check, `removeOwnLockDir` rmdir, `readIdentity` | FITNESS | `grep -n 'fs.rmdirSync(lockDir);' FailSafe/extension/src/shared/fileLock/crossProcessLock.ts` -> 220; `grep -n 'if (typeof outcome === "function") return;' FailSafe/extension/src/shared/fileLock/crossProcessLock.ts` -> 151; `grep -n 'function readIdentity(lockDir: string)' FailSafe/extension/src/shared/fileLock/crossProcessLock.ts` -> 86 | FITNESS-VERIFIED |
| `FailSafe/extension/src/test/shared/fileLock/lockOwnership.test.ts` | NEW | `git log --oneline -- FailSafe/extension/src/test/shared/fileLock/lockOwnership.test.ts` returns empty; `ls` gives no such file | NEW-VERIFIED |
| `FailSafe/extension/src/test/shared/fileLock/lockRelease.test.ts` | NEW | `git log --oneline -- FailSafe/extension/src/test/shared/fileLock/lockRelease.test.ts` returns empty; `ls` gives no such file | NEW-VERIFIED |
| `FailSafe/extension/src/test/shared/fileLock/staleLockReap.test.ts` | NEW | `git log --oneline -- FailSafe/extension/src/test/shared/fileLock/staleLockReap.test.ts` returns empty; `ls` gives no such file | NEW-VERIFIED |
| `FailSafe/extension/src/test/shared/risk-store/RiskStore.test.ts` | MODIFIED | `git log --oneline -1 -- FailSafe/extension/src/test/shared/risk-store/RiskStore.test.ts` shows `20f04f37` | MODIFIED-VERIFIED |
| `RiskStore.test.ts` lines 250, 258, 271 | FITNESS | `grep -n 'fs.rmdirSync(lockDir())' FailSafe/extension/src/test/shared/risk-store/RiskStore.test.ts` -> 250, 258, 271, 398 | FITNESS-VERIFIED |
| `RiskStore.test.ts` T21 (e) seam, lines 444-484 | FITNESS | `grep -n "patch('rmdirSync'" FailSafe/extension/src/test/shared/risk-store/RiskStore.test.ts` -> 446, 462, 483; `grep -n 'const realRmdir = fs.rmdirSync;' FailSafe/extension/src/test/shared/risk-store/RiskStore.test.ts` -> 444, 459, 480 | FITNESS-VERIFIED |
| `getLocks` from `proper-lockfile/lib/lockfile` (U10) | EXISTING-USE | `grep -n "require('proper-lockfile/lib/lockfile')" FailSafe/extension/src/test/shared/risk-store/RiskStore.test.ts` -> 19 | EXISTING-VERIFIED |

`RiskStore.test.ts`, in-place line edits only, no line added and no assertion changed:
- Lines 250 (T18 (iii), inside the mutate), 258 and 271 (cleanups) change from `fs.rmdirSync(lockDir())` to `fs.rmSync(lockDir(), { recursive: true, force: true })`. A held or abandoned lock is now non-empty, and these lines model an outside actor removing it. Line 398 (T21 (b)) removes a directory the test made before any claim, and stays as it is.
- T21 (e)(i)-(iii) (lines 444-484): the seam moves from `rmdirSync` to `renameSync`, because release no longer removes the lock path with `rmdir` (LD7). `const realRmdir = fs.rmdirSync;` becomes `const realRename = fs.renameSync;` (444, 459, 480). `patch('rmdirSync', (p: fs.PathLike) => {` becomes `patch('renameSync', (p: fs.PathLike, q: fs.PathLike) => {` (446, 462, 483). Each pass-through `realRmdir(p)` becomes `realRename(p, q)`. In (ii), the first call's own removal `realRmdir(p);` (466) becomes `fs.rmSync(p, { recursive: true });`, because the directory holds the marker. The test names, `calls`, `freshIno`, `FAST_PATH_MS` and every `assert` line are unchanged. The suite still pins the contract "the retry never removes a lock directory that is not this holder's" for the operation that release now performs.

### Changes

```ts
// lockOwnership.ts
export interface Claim { readonly lockDir: string; readonly marker: string; readonly origin: number }
export const MARKER_PATTERN = /^owner-\d+-[0-9a-f]{16}$/;
export function isRealDir(p: string): boolean;                                                 // lstat: directory, not a link
export function claimOwnership(lockDir: string, now: () => number): Claim | null;              // LD4
export function isOwned(claim: Claim): boolean;                                                // LD6
export function discardMarker(lockDir: string, marker: string): boolean;                       // LD4, LD7 step 2
export function tombstonePath(claim: Claim): string;                                           // `${lockDir}.${marker}`
export function releaseOwnership(claim: Claim, budgetLeft: () => boolean): void;               // LD7

// staleLockReap.ts
export const STALE_LOCK = "FAILSAFE_STALE_LOCK";
export function refuseRemoval(): never;                                                        // LD5
export function reapStale(lockDir: string, staleMs: number): string;                           // LD5, never throws

// crossProcessLock.ts (private)
function attempt(file: string, lockDir: string, opts: FileLockOptions, now: () => number): Claim | string; // LD9
```

Staleness uses `Date.now()` against `lstat` `mtimeMs`, the same clock proper-lockfile's `isLockStale` uses. The header comment of `crossProcessLock.ts` states the marker protocol, the tombstone release, the D1 scope (LD11) and the B224 closure.

### Unit Tests

In-process, each in a fresh temporary directory. All rows are new. Junction on Windows and directory symlink on POSIX wherever a link is named.

`lockOwnership.test.ts`:
- U1 `claimOwnership` on a directory it just created returns a claim. The directory then holds exactly one entry matching `MARKER_PATTERN`, and two claims in a row (each released) use different markers.
- U2 with another marker already present, it returns null, the foreign marker is untouched, and no own marker remains.
- U3 (i) with the directory missing, it returns null and creates nothing. With a link at the lock path to an outside directory, it returns null and the outside directory stays empty, because nothing was written (step 2). (ii) V8: `lstatSync` is patched so that, right after step 2 returns, the lock path is swapped for a link to an outside directory. The claim returns null, and the outside directory is empty afterwards (the marker was created through the link and discarded through it; P8 (c)).
- U7 `fs.rmdirSync` on a claimed directory throws ENOTEMPTY, and the claim still reports owned.
- U8 `isOwned` is true after a claim. It is false after the marker is unlinked, false after the directory is replaced by `rmSync` + `mkdirSync` (decided by the marker name, whatever the replacement's `ino`), and false when the lock path is replaced by a link to a directory that holds the claim's marker.
- U12 (V5) `acquireFileLock` with a seam clock and `staleMs` 5000, with `openSync` patched so that creating the marker moves the clock 3500 ms ahead. After 600 ms more, `assertHeld` throws `lost()`, because the budget counts from before the marker.

`lockRelease.test.ts`:
- U9 `releaseOwnership` on an owned claim leaves neither the lock path nor `tombstonePath(claim)`, and the parent directory lists what it listed before the acquire. It leaves the directory and both markers when the claim's marker has been replaced by a foreign one, and leaves the directory and the marker when the budget is spent. In both refusals `renameSync` of the lock path is never called.
- U10 `acquireFileLock` runs against a lock directory that already holds a fresh foreign marker. `mkdirSync` of the lock path is patched, for one call only, to return without error and without creating anything, which models a directory replaced between `mkdir` and claim. The claim fails, and the call then ends LOCK_TIMEOUT with a short timeout. Afterwards `getLocks()` holds no entry for the file, and the foreign marker is still in place. A successful acquire also leaves no `getLocks()` entry while held.
- U11 (P6, P1) a handle stays open on the marker (`fs.openSync(marker, "r")`) across `release()`. The rename is refused, and the fallback removes the lock: the lock directory is gone before the handle closes, no tombstone exists, and a second acquire plus release completes in under 1000 ms.
- U13 release error handling:
  - (i) `renameSync` of the lock path throws EBUSY once: the retry renames, and the lock path and the tombstone are both gone.
  - (ii) `renameSync` of the lock path throws EPERM on every attempt: the fallback unlinks the marker and removes the directory with one `rmdirSync`, and the lock path is gone.
  - (iii) as (ii), and `rmdirSync` of the lock path also throws EPERM: `rmdirSync` of the lock path is called exactly once, `release()` does not throw, and the empty directory is left. After the patches are removed, an acquire with `staleMs` 2000 succeeds once the directory is older than 2000 ms.
  - (iv) as (ii), and `unlinkSync` of the marker throws EBUSY on every attempt: `release()` does not throw, and the marker and the directory are left. After the patches are removed and the marker is older than 2000 ms, an acquire with `staleMs` 2000 reaps it and succeeds.
  - (v) `unlinkSync` of `<tombstone>/<marker>` throws EBUSY on every attempt: `release()` does not throw, the lock path is free (the next acquire is immediate), and the tombstone is left with its marker.

`staleLockReap.test.ts`:
- U4 `reapStale` on an empty directory dated 60 s back removes it and returns `ELOCKED`. On a fresh empty directory it removes nothing and returns `ELOCKED`.
- U5 on a directory and a single marker both dated 60 s back, it removes both. With the directory dated back but the marker fresh, it removes nothing.
- U6 with a non-marker file present, it returns `ENOTEMPTY` and removes nothing.
- U14 (V3) a link at the lock path points to an outside directory dated 60 s back, holding a stale file named `owner-1-0123456789abcdef`. `reapStale` returns `ENOTDIR`. `acquireFileLock` ends LOCK_BLOCKED (the store's typed error) within 1000 ms. The outside file and the link are both intact.
- U15 (V2) error mapping. `lstatSync`, `readdirSync`, `unlinkSync` and `rmdirSync` on lock-directory paths are patched to throw one at a time: ENOENT gives `ELOCKED`; EPERM, EACCES and EBUSY give the same code; EIO gives `EIO`. Through `acquireFileLock`, EIO ends in the store's `blocked("EIO")` error, never a raw exception.
- U16 (V7) the lock directory holds one marker dated 60 s back, and the directory is dated 60 s back. `readdirSync` is patched to return the real listing and then swap the lock path before returning: (a) for a directory holding a fresh marker `owner-2-fedcba9876543210`: `reapStale` returns `ELOCKED`, and the replacement and its marker are intact (P8 (a)); (b) for a link to an outside directory holding a file of the listed name dated 60 s back: `reapStale` returns `ENOTDIR`, and the outside file and the link are intact (P8 (b)). Neither case depends on inode numbers or timestamps of the directories.

Regression set, unchanged in assertions:
- `RiskStore.test.ts` (T18 (iii), T18 (iv), T21 (a), (b), (d), (e)(i)-(iii) with the seam moved as walked in LD7, B243 (a)-(c) as walked in LD7, and the rest);
- `RiskStore.multiprocess.test.ts` (T1, T1b, T2 crash recovery, T11, T18 (i) and (ii) steal: the parent's guard finds its marker gone and leaves the thief's directory untouched, so the thief's `ino:mtimeNs` survives);
- `lockQueue.test.ts` (R1, R7, R7b, R8, R9, A4; the risks folder lists only `risks.json` afterwards, because tombstones are removed);
- `SecurityReplayGuard.multiprocess.test.ts`;
- `openhands-import.test.ts` (B231 rows);
- `RiskManager.test.ts` T22.

Phase 1's test is green in all three cells, with assertion 4 holding in each.

Mutation checks (implement evidence). Each runs on a scratch copy that is then restored, and must fail the named test at the named assertion:
- M1: `tryLock` passes the real `fs` (no `refuseRemoval`) and `claimOwnership` skips the sole-entry check. The Phase 1 test fails **assertion 1** in `empty-fresh` and assertion 2 in `marked`. In `empty-held` the blind `rmdir` meets A's marker and B ends LOCK_BLOCKED, so that cell does not kill M1.
- M2: `claimOwnership` accepts when a second marker is present. U2 fails, and the Phase 1 test fails **assertion 1** in `empty-fresh`.
- M3: `reapStale` ignores marker age. U5 fails.
- M4: `isOwned` skips the marker check. U8 fails, and T21 (e)(ii) fails (`calls` is 2).
- M5: `attempt` skips `clearLibraryState` after `lockSync` returns. U10 fails.
- M6: the release retries the rename without re-running the guard. T21 (e)(ii) fails (`calls` is 2) and T21 (e)(iii) fails.
- M7: the budget origin is read after the claim. U12 fails.
- M8: `reapStale` uses `statSync` in place of `lstatSync` on the lock directory. U14 fails (the outside file is removed).
- M9: the fallback retries `rmdirSync` of the lock path. U13 (iii) fails (more than one call).
- M10: `reapStale` lets `fs` errors escape. U15 fails.
- M11: `reapStale` skips the real-directory re-check before removal. U16 (b) fails (the outside file is removed).
- M12: a failed guard leads into the fallback instead of ending the release. T21 (e)(iii) fails (the directory is removed), and U9 fails.

## Phase 3: native qualification and records

### Affected Files

| Path | Op | Verification command + result | Token |
|---|---|---|---|
| `docs/BACKLOG.md` | MODIFIED | `grep -n '\[B224\]' docs/BACKLOG.md` -> 580 | MODIFIED-VERIFIED |
| `CHANGELOG.md` | MODIFIED | `git log --oneline -1 -- CHANGELOG.md` shows `80a77700` | MODIFIED-VERIFIED |
| `FailSafe/extension/CHANGELOG.md` | MODIFIED | `git log --oneline -1 -- FailSafe/extension/CHANGELOG.md` shows `80a77700` | MODIFIED-VERIFIED |
| `docs/FEATURE_INDEX.md` | MODIFIED | `grep -n '^| FX983 ' docs/FEATURE_INDEX.md` -> 728; `grep -n '^| FX972 ' docs/FEATURE_INDEX.md` -> 717 | MODIFIED-VERIFIED |
| `.failsafe/governance/evidence/issue-528-b224/` | MODIFIED | `ls .failsafe/governance/evidence/issue-528-b224/` lists `repro`, `iter2-probes`, `iter3-probes` | MODIFIED-VERIFIED |

### Changes

- `docs/BACKLOG.md`: B224 is checked off at seal, citing this plan, scoped per LD11.
- `CHANGELOG.md` and `FailSafe/extension/CHANGELOG.md`: an `[Unreleased]` Fixed line. It states the all-fixed-builds scope (LD11) and the bounded-release refusal (LD7). The `[6.0.8]` Known limitations line is left as shipped.
- `docs/FEATURE_INDEX.md`: the FX983 note "stale-takeover double holder disclosed (#528 follow-up)" is replaced with the closure, scoped per LD11, plus the Q1 Linux status. The FX972 test column gains `RiskStore.staleRecovery.test.ts`.
- `.failsafe/governance/evidence/issue-528-b224/`: the red run, green run, mutation results (M1-M12 with the failing assertion text) and qualification results.

Free-running qualification on the fixed build, using the committed harness:
- 4 x 300 idle rounds;
- 300 rounds under `busy.cjs 24`.

Required: zero acknowledged-but-missing in every run, with every refusal code counted, and no tombstone left in any round's risks folder. This is supporting evidence only. The pre-fix loss rate was about 1 in 300 under load, so it cannot prove absence. The Phase 1 test is the proof. After each run, no harness, child or busy-loop `node` process may remain, checked by command line.

### Unit Tests

- None new. Phase 1 and Phase 2 tests are the coverage.

## Feature Inventory Touches

- FX972 | MODIFIED | `FailSafe/extension/src/test/shared/risk-store/RiskStore.staleRecovery.test.ts` | two fixed-build processes recovering one crashed lock at once, empty or marked, never lose an acknowledged update (5 forced rounds per cell, every acknowledged id on disk, fresh-directory removal and held-directory refusal staged)
- FX983 | MODIFIED | `FailSafe/extension/src/test/shared/fileLock/staleLockReap.test.ts` | a stale lock is removed only after the directory is verified real and every marker stale; links are refused; a replacement directory that is held or linked survives; every reap error is a typed refusal
- FX983 | MODIFIED | `FailSafe/extension/src/test/shared/fileLock/lockOwnership.test.ts` | ownership needs the exact sole marker in a real directory; a replaced directory is never owned; a claimed lock cannot be removed by `rmdir`; the budget counts from before the marker
- FX983 | MODIFIED | `FailSafe/extension/src/test/shared/fileLock/lockRelease.test.ts` | release renames the held directory to a per-claim tombstone under the guard, falls back to an unlink and one rmdir when a handle refuses the rename, and never removes another holder's directory
- FX985 | n/a-justified | `FailSafe/extension/src/test/governance/SecurityReplayGuard.multiprocess.test.ts` | the nonce store's lock changes underneath it; its at-most-once rows still pass

## Definition of Done

### Deliverable: B224 lock ownership

- **D1**: on a workspace where every FailSafe process runs a build with this fix, two or more processes recovering the same crashed lock at once, whether its directory is empty or marked, can never both hold it. A risk update that `mutate` acknowledges is on disk unless a later, legitimately locked update changed it. No ownership, reap or release guard depends on directory identity (LD13). Mixed-version workspaces are out of scope and their residual risk is recorded (LD11).
- **D2**: `lockOwnership.ts` and `staleLockReap.ts` with the LD4-LD7 functions and the signatures above; `crossProcessLock.ts` with LD5, LD9, LD10 and LD12, and without `LockIdentity`, `readIdentity`, `sameIdentity` or `removeOwnLockDir`; `acquireFileLock` and `FileLock` unchanged; Razor per LD9, measured at implement.
- **D3**: ledger entries for this plan's audit, implementation and seal in session `2026-12-22T0233-5953d6`; evidence under `.failsafe/governance/evidence/issue-528-b224/`; BACKLOG, CHANGELOG, FEATURE_INDEX and GOVERNANCE_INDEX per Phase 3; one factual #528 comment with the final counts and the LD11 scope.
- **D4**: on Windows: the red run (Phase 1 failing on the baseline: `empty-fresh` and `empty-held` on assertion 1, `marked` on assertion 2, as P9 predicts); the green run (all three cells passing after Phase 2, assertion 4 holding in each); M1-M12 each failing the named test at the named assertion; U1-U16 and the regression set passing; the Phase 3 qualification counts. On Linux: the hosted Linux job's result for `RiskStore.staleRecovery.test.ts`, `lockOwnership.test.ts`, `lockRelease.test.ts`, `staleLockReap.test.ts` and `RiskStore.test.ts` T21 (e), read from its log (Q1). The design expects these to be deterministic there because no assertion depends on inode reuse or timestamp ticks, but no Linux result is claimed until that log exists.

## CI Commands

- `npm ci` (in `FailSafe/extension`) - lockfile install
- `npm run compile` - TypeScript and UI copy
- `npm run lint` - ESLint
- `npx mocha --ui tdd --exit --timeout 90000 out/test/shared/risk-store/RiskStore.staleRecovery.test.js out/test/shared/fileLock/lockOwnership.test.js out/test/shared/fileLock/lockRelease.test.js out/test/shared/fileLock/staleLockReap.test.js` - the new tests outside the extension host (red, then green)
- `npm run test:node` - node tests
- `npm test` - extension-host suites, including the risk-store, lock-queue, nonce-store and OpenHands rows
- `node .failsafe/governance/evidence/issue-528-b224/repro/harness.cjs FailSafe/extension/out 300` (repository root, four times) and `node .failsafe/governance/evidence/issue-528-b224/repro/busy.cjs 24 .failsafe/governance/evidence/issue-528-b224/repro/harness.cjs FailSafe/extension/out 300` - free-running qualification
- `powershell -NoProfile -ExecutionPolicy Bypass -File tools/reliability/prepush-validate.ps1` (no skip flags) - the repository pre-push gate
