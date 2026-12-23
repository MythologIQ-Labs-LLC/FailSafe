# Plan: a stale lock has one owner, so no saved risk update is lost (#528, B224)

**change_class**: hotfix
**doc_tier**: standard
**terms**: owner file
**iteration**: 2
**Risk Grade**: L3
**Baseline**: `main@fad6546e` (same tree as `1aa2466f`)
**Branch**: `fix/risks-528-tracker-244`

This plan is written before the change. No product file or test is changed until it has a PASS. L3, because the replay-nonce store uses the same lock.

**boundaries**:
- limitations: local file systems, on Linux with Node 22 so far; Windows and macOS are shown only by the hosted and native runs; no installed VSIX is run; the guarantee needs every process to run this version (LD7); a program that writes `risks.json` without the lock is still found only by the byte compare that exists today
- non_goals: the batching guard of #528 (`riskImportBatch.ts`) and the tracker request cost of #244, which get their own lanes; the linked `.failsafe` policy and the R1 test's way of counting (#528); a stronger commit for the nonce store or the OpenHands import
- exclusions: any change to `proper-lockfile` or its version; the wait time, the stale time and the lock budget; the waiter queue; version bump, tag or publication

## Changes since iteration 1

The audit of iteration 1 refused the plan with F1 to F3. All three were right and are fixed at their cause.

- F1, one brief refusal left the lock for a whole stale time: every removal is now tried three times, 20 ms apart: the own file and the directory at release and when withdrawing, the listed files and the directory in recovery (P4, P8, P11, P12). Two more places with the same effect were found while fixing it: a second old owner file refused after the first one was deleted, and a deleted file that leaves the listing late and renews the directory's mtime, which made release give up.
- F2, a lock of another account that cannot be listed: refused at once as "left by another account" when it is stale and not empty; waited for while it is live; removed when it is empty, as today. The nonce store and the import now name their lock directory in the refusal. LD7(b), LD7(c) and the Known Limitations say what is true.
- F3, an owner name was used again: `take()` draws a new name each time, and a taker must see its own name in the listing (P2, P3).
- N1 is named in LD7(f) and in the B224 row. N2: B224 stays open until the new tests ran on Windows. N3: the headers of `riskStoreLock.ts` and `writeFileAtomic.ts` are corrected. N4: `writeFileAtomicSync` is not changed at all; the staged write is its own function. N5: the test texts below say how each test fails today. N6 needed no change.

## Open Questions

None. The owner decisions on #528 (linked `.failsafe`) do not affect this plan.

## Locked Decisions

- **LD1 The fault, reproduced.** Two real processes, compiled code of today, Linux, scripts in `/tmp/lanes/risks-528-tracker-244`. Free running: 700 rounds, 1,392 updates reported as saved, 12 of them missing. With one ordering forced by pausing `fs` calls: 20 of 20 rounds lost one ("window") and 20 of 20 ("identity"). This confirms the comment of 2026-12-22 on #528, which found it on Windows.
- **LD2 The interleaving.** Both processes judge the old lock directory stale. A removes it and makes its own. B's `rmdir` was decided on the old directory but acts on the path, so it removes A's new one, and B makes its own. Both hold the lock and both read the same `risks.json`. Both pass the byte compare, and the second rename replaces the first saved update. In "window" A passed its ownership check before B took over. In "identity" A read its lock's identity after B's directory was in place, so both have the same identity.
- **LD3 Two more faults with the same cause, reproduced.** (a) A holder that is paused after its last check and resumes after another process took over the stale lock can overwrite that process's saved update: 4 of 12 rounds. (b) When a process exits while it still has an expired lock, the library's exit hook removes the lock directory by path, so a live holder loses its lock.
- **LD4 The fix: an owner file.** Each holder keeps one file, `owner-PID-RANDOM`, in its lock directory (new module `lockOwner.ts`). The protocol section below gives every step.
- **LD5 The library stays.** `lockSync` gets its documented `fs` option with `mkdirSync` (take) and `rmdirSync` (give up), and `stale: Infinity`, so the library never removes a lock by path. FailSafe decides staleness with the same rule and the same times as today: the directory's mtime is older than `staleMs`. A lock younger than that is never touched.
- **LD6 What it guarantees.** When every process runs this version: at most one process that won the lock has its owner file in the directory, and a risk update that was reported as saved was renamed onto `risks.json` while its writer still owned the lock. An update that cannot be saved is refused with an error and nothing is written. The one known gap on Windows is LD7(f).
- **LD7 What it cannot do.** (a) An older FailSafe version on the same folder still removes a stale lock by path: the loss stays possible while versions are mixed (reproduced, 11 of 12 forced rounds in three of the four pairings). (b) If this version crashes while it holds the lock, an older version cannot clear that lock and refuses with LOCK_BLOCKED until a process of this version recovers it; the older risk store names the directory, the older nonce store and import do not. (c) On Linux and macOS, a crashed lock with an owner file that belongs to another account, in a directory that account does not share, is refused at once and must be removed by hand; an older version's empty lock is still removed. (d) The nonce store and the OpenHands import keep their own check-then-write: while a paused holder has not reached its next check, another one can be inside; the nonce markers still decide that case. (e) Power loss is not covered beyond today's fsync of the file. (f) Windows, by reading libuv only: a delete opens the file first and marks it deleted second. If a holder paused for more than the stale time makes its rename exactly between the two, the delete follows the file to `risks.json`. Today's sweep of old temp files has the same gap. (g) A crash in the middle of a recovery (after P10, before P11) renews the mtime, so waiters wait one more stale time.
- **LD8 Side effect, wanted.** The lock is identified by its file and no longer by the directory's mtime. The library refreshes that mtime after half the stale time, so today an OpenHands import longer than 15 s refuses itself although its budget is 29 s (reproduced with shorter times). That refusal goes away; the budget stays.
- **LD9 Cost.** One more small file per lock: a register update takes 1.3 ms instead of 1.2 ms (median of 1,500, Linux). The workspace watcher drops the file's create and modify events and sees its deletion, as it does for the temp file today; an update that changes nothing now also causes one.

## The protocol

D is the lock directory, X a process's owner file in it. Invariants:

- **I1** An owner name is used for one attempt only.
- **I2** At most one process that passed P3 still has its owner file in D.
- **I3** Recovery deletes only owner files that were in D when it was stale.
- **I4** Only the rename of such a file replaces `risks.json`, so a saved update is read by every later holder.
- **I5** A directory with a file in it is never removed. `rmdir` guarantees it, so every `rmdir` here may come late.

Take:

1. **P1** `mkdir D`. EEXIST: someone has it, go to P9. Keeps I2: only the maker of D, or a maker of a directory that was removed since, goes on.
2. **P2** Draw a new random name and create X in D, failing if it exists. ENOENT: a late recovery removed the empty D, go to P4. Keeps I1. From here I5 protects D.
3. **P3** List D. Go on only if X is there and no other owner file is. Keeps I2: each taker writes before it lists, so of two takers in one D the later one sees the other. If X is missing, a recovery judged this process dead.
4. **P4** Otherwise withdraw: delete X, `rmdir D`, wait and try again. Keeps I2 and I5: X is this process's own name, and D goes only if it is empty.

Save (`risks.json` only):

5. **P5** Check that X is there and that the lock budget (stale time less 1 s) is not used up; then compare the bytes of `risks.json` with what was read. A failure is LOCK_LOST or CONFLICT, nothing is written.
6. **P6** Write the new contents into X, opened without creating it, and fsync it. ENOENT is LOCK_LOST. Keeps I4: a replaced holder cannot make its file again.
7. **P7** `rename X` onto `risks.json`. This is the commit, and it also gives up X. ENOENT is LOCK_LOST. Keeps I4: the rename works only while X is in D, and by I2 nobody else then holds the lock. However long the pause before P7 is, either the update is on disk before recovery deletes X, and the next holder reads it, or P7 fails.
8. **P8** Release: delete X if it is still there, then `rmdir D`. By I5 it can hit only an empty D: this holder's, one of a taker before P2, which tries again, or one of a holder that has saved. Past the budget both stay for recovery, as today. The library's exit hook does the same at any time.

Recover a stale lock:

9. **P9** List the names in D, and only after that read D's mtime. Younger than the stale time: wait. Keeps I3: a name that was listed and is still there is as old as the directory. A name that is no owner file: refuse, as today. If D cannot be listed: go to P11 and refuse if it is not empty.
10. **P10** Delete exactly the listed names. Keeps I3 by I1: a newer holder, also a new attempt of the same process, has a name that was not listed. ENOENT: another recovery did it.
11. **P11** `rmdir D`, then P1. By I5 it cannot remove a new holder's D; ENOTEMPTY and ENOENT are fine.
12. **P12** Refused removals (EPERM, EACCES, EBUSY, and ENOTEMPTY for `rmdir D` at release and in recovery) are tried three times, 20 ms apart, because P4, P8 and P10 renew D's mtime. Repeating is safe for the same reasons as the first try. On Linux and macOS EACCES and EPERM in P10 mean another account and are refused at once.

A crash after any step leaves an empty D, or a D with owner files only, and P9 to P11 clear both once D is stale.

### What was tried

The change exists as `iter2/full.patch` in the script folder; it applies to `fad6546e`.

- Every interleaving, as a model of P1 to P11 (`iter2/model.cjs`), with a crash before any step and D turning stale at any moment, also under a live holder: two processes with three takes each (51,375 states) and three processes with one take each (1,002,378 states), no violation of I2, I3 or I4. The model finds today's loss, and it finds a violation when P2 keeps the name, P3 is left out, P9 judges first, or P7 works without X.
- Randomized real processes on the final code (`iter2/rand`): random pauses at every lock and register call, kills, stops longer than the stale time, forced ageing of live locks, and one refusal in 150 removals. Two processes, 62 s: 850 saved, 0 missing, 14 kills, 1,194 forced ageings. Three processes, 62 s: 725 saved, 0 missing, 10 kills, 830 ageings. The lock recovered after each run. Today's code with the same script, 25 s each: 558 saved, 2 missing; 426 saved, 8 missing.
- Free running: 700 rounds, 1,400 saved, none missing.
- Two real accounts, lock directory modes 755 and 700: refused after 4 to 6 ms with the directory's name; an empty one is removed.
- Eight single mutations of the compiled code (`iter2/mutations.txt`): seven turned at least one new test red. The eighth, giving the library its stale time back, stays green: by LD5 the library's removal then also goes through `drop`, which by I5 removes only an empty directory. `stale: Infinity` keeps the one judge of staleness in FailSafe; it is not what protects the lock.

## Phase 1: the owner file

### Affected Files

- `FailSafe/extension/src/shared/fileLock/lockOwner.ts` - NEW, 239 lines
- `FailSafe/extension/src/shared/fileLock/crossProcessLock.ts` - uses it; 232 to 214 lines
- `FailSafe/extension/src/shared/writeFileAtomic.ts` - new function `commitStagedFileSync`, header
- `FailSafe/extension/src/shared/risk-store/RiskStore.ts` - commits through the lock
- `FailSafe/extension/src/shared/risk-store/riskStoreLock.ts` - header comment only
- `FailSafe/extension/src/governance/nonceStore.ts` - text of one refusal
- `FailSafe/extension/src/integrations/agent-observe/openhands-import.ts` - text of one refusal
- `FailSafe/extension/src/test/shared/fileLock/lockOwner.test.ts` - NEW
- `FailSafe/extension/src/test/shared/fileLock/staleRecovery.test.ts` - NEW
- `FailSafe/extension/src/test/shared/fileLock/staleRecoveryChild.ts` - NEW, the paused child process
- `FailSafe/extension/src/test/shared/risk-store/RiskStore.test.ts` - three lines
- `FailSafe/extension/src/test/shared/risk-store/RiskStore.multiprocess.test.ts` - one comment
- `FailSafe/extension/src/test/shared/risk-store/riskStoreChild.ts` - one comment
- `FailSafe/extension/src/test/shared/writeFileAtomic.test.ts` - two tests

### Changes

- `lockOwner.ts`: class `LockOwner` with `take` (P1 to P4), `holds` (P5), `commit` (P6, P7), `forget` and `drop` (P4, P8); `clearStaleLock` (P9 to P11); `removeEmptyLockDir`, today's guarded removal with its identity check moved here. After ENOTEMPTY it reads the identity again, because a late deletion changes the mtime.
- `crossProcessLock.ts`: `tryLock` makes one attempt, clears a stale lock if there is one, and tries once more. `assertHeld` means: budget left and own file present. `FileLock` gains `commit(data)`, which turns ENOENT into the store's "lost" error.
- `commitStagedFileSync(staged, target, data)`: P6 and P7, with today's rename retries. It never creates `staged` and leaves it to its owner on failure.
- `RiskStore.writeChecked`: `lock.commit(text)` in place of `writeFileAtomicSync`; a LOCK_LOST from it is passed on and not reworded as WRITE_FAILED. The lock, path and byte checks before each attempt stay.
- `RiskStore.test.ts`: T18 (iii) and (iv) remove a lock directory by hand with `rmdirSync`, in the test body and as cleanup. The directory now has a file in it, so these three lines use `rmSync` with `recursive`. No assertion changes.

What a user notices: no lost update after a crash; a paused window gets "nothing was written. Try again." instead of overwriting; `risks.json.lock` holds one small file while it is held; a long OpenHands import no longer refuses itself; a lock left by another account is named as such; the nonce store and the import name the directory to remove.

### Unit Tests

`staleRecovery.test.ts` starts two child processes that run the product code; the child pauses only `fs` calls. Each forced test asserts from the children's logs that the ordering really happened, so it cannot pass by missing the race. All six fail today.

- B224-1 window ordering, and B224-2 identity ordering, each with an empty stale lock and with one that holds an owner file: both updates are saved and in `risks.json`, and no lock is left. Today the empty cases miss one update, the owner file cases get LOCK_BLOCKED.
- B224-3 a holder paused before its rename until another process saved gets LOCK_LOST and the other update stays.
- B224-4 a process that exits with an expired lock leaves the new holder's lock, and that holder still passes `assertHeld`.

`lockOwner.test.ts`, one process, one injected refusal or ordering each. All thirteen fail today. Five of them (B224-6, B224-10 twice, B224-11, B224-12) fail only because the module does not exist, and B224-8 only because there is no owner file; these guard the new code and do not show today's fault. B224-7 stops at the missing function too, and today's refusal text would also fail it. "It. 1" marks the ones that also fail on the first prototype.

- B224-5 a holder that runs its event loop past one refresh, inside its budget, still holds the lock.
- B224-6 a live lock is not cleared, also when it becomes fresh between listing and judging.
- B224-7 (it. 1, not on Windows) an unreadable lock is waited for while it is live, removed when stale and empty, and refused at once with the directory's name when an entry or the listing is refused.
- B224-7b (it. 1) the nonce store and the import name their lock directory.
- B224-8 and B224-8b (it. 1) release with the own file refused once, and with an entry that leaves the listing late: the next acquire is immediate.
- B224-9 (EBUSY, ENOTEMPTY) and B224-9b (it. 1) recovery with one `rmdir` or the second of two old files refused once: the lock is taken at once.
- B224-10 (it. 1) withdrawing with `unlink` or `rmdir` refused once leaves no lock.
- B224-11 (it. 1) the order of F3: a late delete of an earlier attempt's name does not hit the new one.
- B224-12 (it. 1) a taker that does not see its own file does not take the lock.

`writeFileAtomic.test.ts`: a staged file that is gone gives ENOENT, creates nothing and leaves the target; a shorter text leaves no tail, and a refused rename keeps the staged file. Both fail today because the function does not exist.

Unchanged and still passing: `RiskStore.multiprocess.test.ts`, `lockQueue.test.ts`, `SecurityReplayGuard.multiprocess.test.ts`, `openhands-import.test.ts`, `RiskManager.test.ts`, the three `RiskRegisterManager` suites and `transparency-risk-route.test.ts`. N3 and O4 need a user that is not root; they pass as one and fail as root with and without the change.

## Phase 2: the records that describe it

### Affected Files

- `docs/BACKLOG.md` - row B224 says what is done and stays open for the Windows run; a new row B-NEW for a refusal text that names the wrong cause (found on the way, not changed here)
- `docs/FEATURE_INDEX.md` - rows FX963, FX972 and FX983
- `CHANGELOG.md` and `FailSafe/extension/CHANGELOG.md` - three Fixed lines and two Known Limitations lines under Unreleased
- `docs/architecture/integrations/agent-audit.md`, `docs/architecture/integrations/sarif.md`, `docs/architecture/integrations/sentry.md` - the citation `RiskStore.ts:97` becomes `:96`

### Changes

- The Known Limitations say: reload every window and update every editor on the folder; an older version can still cause the loss; a lock of another account may need removal by hand. The note of `[6.0.8]` stays as history.
- The Fixed line says that the fix is tested on Linux only so far. No text says that a risk update can never be lost.

### Unit Tests

- The citation test (`integration-contracts.test.cjs`), `backlog-version-status.test.cjs` and the feature index tests pass on the changed texts (142 before, 142 after).

## Feature Inventory Touches

- FX972 (shared risk store): modified. Test `src/test/shared/fileLock/staleRecovery.test.ts` added to its row.
- FX983 (cross-process lock): modified. `lockOwner.ts` and tests `src/test/shared/fileLock/lockOwner.test.ts` and `src/test/shared/fileLock/staleRecovery.test.ts` added; "stale-takeover double holder disclosed" is replaced by the limits of LD7.
- FX963 (atomic write): modified. `commitStagedFileSync`; tests in its existing file `src/test/shared/writeFileAtomic.test.ts`.

## Definition of Done

### Deliverable: one owner per lock

- **D1**: a risk update that FailSafe reports as saved is not lost when several processes of this version recover a crashed process's lock at once, within the limits of LD7.
- **D2**: `LockOwner`, `clearStaleLock`, `removeEmptyLockDir`, `FileLock.commit` and `commitStagedFileSync`; no other interface changes and no new dependency.
- **D3**: PLAN, GATE TRIBUNAL and IMPLEMENT entries before the merge. The session seal is a separate step and must exist before any release.
- **D4**: the tests above are red on the baseline and green after; the free-running script shows no loss in at least 700 rounds; the hosted suites are green on the final head. B224 and #528's Windows item are closed only after the new tests ran on Windows.

## CI Commands

- `cd FailSafe/extension && npm run compile` - compile sources and tests
- `cd FailSafe/extension && npx mocha --ui tdd --exit out/test/shared/fileLock/staleRecovery.test.js out/test/shared/fileLock/lockOwner.test.js out/test/shared/fileLock/lockQueue.test.js out/test/shared/writeFileAtomic.test.js` - the lock
- `cd FailSafe/extension && npx mocha --ui tdd --exit out/test/shared/risk-store/RiskStore.test.js out/test/shared/risk-store/RiskStore.multiprocess.test.js` - the risk store
- `cd FailSafe/extension && npx mocha --ui tdd --exit out/test/governance/SecurityReplayGuard.multiprocess.test.js out/test/integrations/agent-observe/openhands-import.test.js` - the other users of the lock
