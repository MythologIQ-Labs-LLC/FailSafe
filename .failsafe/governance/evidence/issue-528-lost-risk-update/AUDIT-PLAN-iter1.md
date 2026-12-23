# AUDIT REPORT: plan-risks-528-tracker-244, iteration 1

**Tribunal Date**: 2026-12-23T01:42Z (UTC)
**Target**: `.failsafe/governance/plans/plan-risks-528-tracker-244.md`, sha256 `e4e7c5c162be7ba5ec9c3740452b200eb9ad1dbca0fde17e7e28e397f08449d8`
**Prototype read and attacked**: `candidate.diff`, sha256 `70dc7bc0593c5e4489d5f51d0c829aab0387e2295bb94494c3b62cb2451b99ca`
**Baseline**: `1aa2466f`
**Risk Grade**: L3
**Auditor**: a fresh-context AI subagent. No person reviewed it.
**Human oversight**: none in this audit. The owner has accepted AI audits for this work; release stays the owner's.

## VERDICT: VETO

## Summary

The fault is real and the core design is right: no interleaving was found in which a risk update reported as saved is lost when every process runs the new version. The veto is about three smaller holes around that core. One brings a wait of a full stale period (5 s, or 30 s for the OpenHands import) where today a retry takes 20 ms, and it breaks a guarantee the suite already tests for the old removal. One is an untrue statement about a lock left by another account. One makes the plan's own rule (3) false. Each has a small fix; the design does not need to change.

## The protocol, step by step

Take: T1 mkdir D; T2 create D/owner-X (wx); T3 list D, go on only if no other owner file; else unlink own, rmdir.
Recover: R1 lstat; R2 list names; R3 lstat, compare age; R4 unlink the listed names; R5 rmdir.
Save: S1 own file present and budget left; S2 byte compare; S3 write into owner-X without creating it, fsync; S4 rename owner-X onto risks.json. Release: unlink own, rmdir if empty.

- Two holders both save: for A to save between B's read and B's save, A's file must exist at A's S4 and A must have won (T3) after B did. A's T3 would then list B's file, unless B's file was gone, and then B has already saved or B's S4 fails. No such order exists. The same holds with three processes and with files created in a directory another process made.
- Late rmdir (R5, release, the exit hook): it can only hit an empty directory. That is a taker between T1 and T2 (its create fails with ENOENT and it retries), a taker whose create lands in the next directory (T3 sees the other), or a holder that already saved. All safe.
- Paused holder: S3 or S4 fails with ENOENT once R4 ran. If S4 came first, the update is on disk and the next holder reads it.
- Pause between R3 and the clock read: the holder has used up the same time; its save still fails or is already done. Safe.
- Crash after T1, T2, S3, S4, R4, or in release: D stays, empty or with owner files only, and is recovered after the stale time. Never stuck for good for one account and one version. A crash after R4 restarts the stale time, because deleting an entry renews the directory's mtime (see F1).
- Rename: D is a child of the target's directory, so it is the same file system; the rename is atomic on POSIX. On Windows Node uses MoveFileExW with REPLACE_EXISTING, as for today's temp file; an open handle gives EPERM/EBUSY/EACCES and both retry loops still apply. rmdir on a non-empty directory is refused on Windows too.
- Durability: the same fsync of the file, and no directory fsync, before and after. No change found by reading.

## Checks run

- plan_iteration_status_lint, plan_test_lint, plan_enumeration_lint, plan_grep_lint, plan_feature_tdd_lint: rc 0.
- Own copies of the baseline and of baseline plus candidate.diff; both compile.
- Author's reproduction. Baseline: window 4 of 4 rounds lost one, identity 4 of 4, stall 1 of 4, exit hook removes the live lock, LOST after one refresh. Prototype: none lost, stall LOCK_LOST 4 of 4, the other two fixed.
- Own randomized test: workers on one register, random pauses around each lock and register call, SIGKILL at random calls, SIGSTOP beyond the stale time, and live locks aged at random. Prototype, two workers, 65 s: 847 saved, 0 lost, 14 kills, 1,370 forced agings, recovers afterwards. Prototype, three workers, 30 s: 251 saved, 0 lost. Control, baseline, 15 s: 322 saved, 9 lost.
- Existing suites on the prototype: lockQueue, writeFileAtomic, RiskStore 47 passing. RiskStore multiprocess, nonce guard multiprocess, OpenHands import: 60 passing, 3 failing. N3 and O4 fail the same way on the baseline (run as root); B231 passes on both with a longer mocha timeout. This matches LD10.
- One transient refusal, a stale lock with a restrictive mode, and reuse of an owner name: see F1 to F3.
- Size limits: files 214, 183, 232 and 69 lines; `acquireFileLock` is exactly 40 lines, so nothing more fits there.

## Users of the shared lock

| User | Wait | Stale | Hold | Writes through commit |
|---|---|---|---|---|
| RiskStore | 6 s | 5 s | about 1 ms, up to about 1.5 s with rename retries; budget 4 s | yes |
| nonceStore (SecurityReplayGuard) | 3 s | 5 s | short, synchronous; budget 4 s | no, check then rename |
| OpenHands import | 2 s | 30 s | asynchronous, up to the 29 s budget | no, check then append |

IntentStore and IntentHistoryLog use proper-lockfile directly and are not touched. For the nonce store and the import the wait is shorter than the stale time, so any lock left behind means refusals, not only a delay.

## Findings that block

**F1 (medium). One brief refusal now leaves the lock for a full stale period.** Two places.
(a) Release: `forget()` tries `unlinkSync` once and swallows the error. If that fails, `removeEmptyLockDir` retries only the rmdir, which cannot succeed while the file is there. With one EBUSY injected into the first removal at release (wait 3 s, stale 5 s, the nonce store's values), the next writer got LOCK_TIMEOUT after 3.0 s and the lock after 5.4 s. Baseline: 1 ms. It concerns every nonce update, every import and every risk update that writes nothing, since only a risk save moves the file out. T21 (e)(i) states this very guarantee ("one EPERM: the retry removes the lock and the next acquire is immediate") but injects only into rmdir, so it stays green.
(b) Recovery: R4 renews the directory's mtime. If R5 is then refused once, the lock counts as fresh again. Same injection into rmdir: LOCK_TIMEOUT after 3.0 s, taken after 5.0 s. Baseline: 15 ms. A risk update that waited out a new crash can now pass its 6 s wait, and the text "clears within 6 s" is then untrue. The plan itself expects ENOTEMPTY here on Windows, but handles it only at release.
Smallest fix: retry the unlink of the own file on EPERM/EACCES/EBUSY with the existing three attempts, at release and when withdrawing; in `clearStaleLock` retry the rmdir the same way (safe, because rmdir never removes an owned lock). Two tests: one refusal of unlink at release, one refusal of rmdir in recovery, next acquire immediate.

**F2 (medium). What happens to a lock left by another account is not what the plan says.** LD7(c) says it is refused at once with the hint that names the directory. If that account's umask is 077 or 027, `readdirSync` fails with EACCES before the age is judged; that counts as contention, and every update waits 6 s and gets LOCK_TIMEOUT with "a lock left by a crashed process clears within 6 s", which never happens (reproduced with modes 700 and 750; the baseline saves in about 0.1 s). Also, only the risk store's text names a directory: the nonce store and import texts for "blocked" give the code and no path, so "the same hint" is untrue for them in LD7(b) and (c). And the changelog's Known limitation names only the old-version loss.
The trade itself is acceptable: it is rare, it fails closed, and nothing is lost. But it turns a lock that cleared itself into one a person must remove, so it must be true and told.
Smallest fix: when the directory's own mtime is stale and it cannot be listed (not on Windows), refuse as "left by another account" at once; correct LD7(b) and (c) for the two other stores, or name the lock path in their "blocked" texts; add both cases to the Known limitation line; extend B224-7 with an unreadable directory.

**F3 (low, binding because the plan's argument rests on it). An owner name is reused.** Rule (3) says a newer holder has another name. `LockOwner` picks its name once per acquire and `take()` runs again on every retry. Forced order: A pauses past the stale time after writing its file; two others list and judge it; one clears the lock; A retries, wins with the same name; the other one's late unlink then deletes A's live file. A had won, and C could take a second fresh lock. No risk update is lost (A's save fails), but A is refused without cause, and for the nonce store and the import two holders are inside until A's next check, against LD7(d). `take()` also counts an empty listing as "alone".
Smallest fix: choose a new random name at each `take()`, and require the own name in the listing. One test with that order.

## Findings that do not block

- N1 Windows, by reading libuv 1.51 only: unlink opens a handle and then marks that handle for deletion. If a paused holder's rename falls between the two calls, the deletion could follow the file to its new name and remove `risks.json` itself. The window is microseconds and needs a holder paused beyond 5 s. Today's sweep of old temp files has the same gap, so it is not new, but LD6 excludes it and LD7 should name it.
- N2 Phase 2 closes B224 with this change, while D4 asks for the Windows run only before #528's item closes. The fault was found on Windows; close B224 after that run.
- N3 The header of `riskStoreLock.ts` ("the same proper-lockfile mkdir lock", "identity-guarded release") and that of `writeFileAtomic.ts` ("a temp file in the same directory") become untrue; the first file is not in Affected Files.
- N4 "Without it nothing changes" for `writeFileAtomicSync`: the prototype adds a ftruncate to the ordinary path too. Harmless; limit it to `staged` or say so.
- N5 The two staged-write tests fail today at compile time (a third argument), not "because the argument is ignored".
- N6 Older versions beside this one: the plan's account is right. Old code clears an empty stale lock by path, and refuses one with an owner file (LOCK_BLOCKED reproduced on the baseline).

## Conditions for the implementation

1. F1 to F3 fixed in the plan and shown by tests that are red on the present prototype.
2. The randomized or free-running test repeated on the final code: no loss in at least 700 rounds.
3. The new tests run on Windows before B224 is closed or the loss is called fixed there.
4. Ledger entries at integration, before the merge.

## Not run

Windows, macOS and any installed VSIX; power loss; network or synced folders; the watcher claim of LD9; the cost figures of LD9; the mixed-version rounds of LD7(a); the full suite.

## Disposition

VETO. Return to the author for iteration 2 with F1, F2 and F3. The owner-file design stands and need not be re-argued.
