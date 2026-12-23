# AUDIT REPORT: plan-risks-528-tracker-244, iteration 2

**Tribunal Date**: 2026-12-23T02:26Z (UTC)
**Target**: `.failsafe/governance/plans/plan-risks-528-tracker-244.md`, sha256 `5799ea960bee5e4402dff8f7ef3232b353725754ae0e9b4c9202aab258f86128`
**Patch passed**: `/tmp/lanes/risks-528-tracker-244/iter2/full.patch`, sha256 `be89082283a61fc8d95f8137a5967fe0fd79d5fb8cdff0c172f5959317cfe562`
**Baseline**: `fad6546e` (tree equal to `1aa2466f`)
**Risk Grade**: L3
**Auditor**: a fresh-context AI subagent, not the one of iteration 1. No person reviewed it.
**Human oversight**: none in this audit. Release stays the owner's.

## VERDICT: PASS

## Summary

The three binding findings of iteration 1 are closed at their cause. The code follows P1 to P12, and no order was found in which a risk update reported as saved is lost when every process runs this version. The limits are stated in the plan, the changelog and the backlog. Windows is judged by reading only; B224 stays open until the tests ran there.

## Earlier findings, attack repeated

- F1 closed. One EBUSY at release: next writer after 1 ms (iteration 1 prototype: refused after 3.0 s, taken after 5.8 s). One rmdir refusal in recovery of a lock with an owner file: 27 to 29 ms (prototype: 3.0 s, 5.0 s).
- F2 closed. Real second account (nobody), modes 755, 750, 700, 775, stale: with an owner file refused in 0 to 7 ms as "left by another account" with the directory named, for the risk store and the nonce store; an empty one is removed. A lock 1 s old was waited for first (4.0 s) and then refused.
- F3 closed. In the forced order the holder keeps its new file; the prototype loses it.

## Protocol against the code

| Step | Code | Result |
|---|---|---|
| P1 | `take`: mkdirSync, EEXIST to ELOCKED | matches |
| P2 | new random name per `take`, flag wx | matches; ENOENT goes to the withdrawal |
| P3 | exactly one owner name, and it is its own | matches |
| P4 | `drop`: own file, then rmdir | matches |
| P5 | `assertHeld`, path check, byte compare, before each attempt | matches |
| P6 | r+ write, truncate, fsync; never creates | matches |
| P7 | rename of the owner file; ENOENT becomes LOCK_LOST | matches |
| P8 | `forget`, `removeEmptyLockDir`; nothing past the budget; exit hook uses `drop` | matches |
| P9 | names first, then mtime | matches; an extra age check before the listing is harmless |
| P10 | only listed names | matches |
| P11 | rmdir, ENOTEMPTY and ENOENT accepted | matches |
| P12 | three tries, 20 ms apart | matches, with N1 and N2 below |

Why it holds: a later winner must not see the earlier owner file in P3. The file leaves the directory only by the earlier holder's own rename, which is then on disk before the later one reads, or by a delete, after which the earlier rename fails.

## Randomized run (own harness)

Real processes with random pauses up to 2.5 s, SIGKILL at random calls, SIGSTOP beyond the stale time, forced ageing of live locks, 2 percent refused removals. The variant "Windows-like" also takes the win32 branches, delays deletes so that the name stays listed and every access gives EPERM, and refuses some listings and renames. It is an emulation on Linux, not Windows.

| Code | Processes | Time | Saved | Lost | Kills | Ageings |
|---|---|---|---|---|---|---|
| patch, Windows-like (57 delayed deletes) | 2 | 62 s | 361 | 0 | 26 | 784 |
| patch | 3 | 62 s | 230 | 0 | 26 | 204 |
| patch, Windows-like (127 delayed deletes) | 3 | 65 s | 920 | 0 | 11 | 1,045 |
| patch | 2 | 65 s | 1,282 | 0 | 6 | 1,471 |
| patch, Windows-like (94 delayed deletes) | 2 | 40 s | 852 | 0 | 6 | 1,061 |
| baseline, control | 2 and 3 | 40 s each | 1,977 | 3 | 9 | 1,671 |

The patch lost 0 of 3,645. No refused update was found in the file, no duplicates, and the lock recovered after every run. A first baseline control of 20 s with heavier pauses showed no loss, so the lighter settings were used for the control.

## The surviving mutation

Confirmed, and it is equivalent. With a finite stale time the library's own removal goes through the `fs` it was given, so to `drop`: it deletes this attempt's own name, which is not there, and an rmdir that works only on an empty directory. No test can turn red without a behaviour difference. `stale: Infinity` is still right, because it leaves one judge of staleness. Seven further mutations of my own all turned a test red: exit hook by path, ENOENT not mapped, identity kept after ENOTEMPTY, LOCK_LOST reworded, any name deleted, `holds` always true, save outside the lock.

## Windows, by reading (libuv 1.51 and the patch)

- ENOTEMPTY: a deleted name can stay listed while another handle is open, on volumes without POSIX delete. Release and recovery repeat the rmdir and release reads the identity again. If it lasts beyond 40 ms the lock waits one stale time; refused, nothing lost.
- EPERM: mkdir or create in a directory that is being deleted, or access to a name that is being deleted. It counts as contention and is waited for. A rename of such a file is refused and repeated, then ends as LOCK_LOST or WRITE_FAILED; nothing is written.
- EBUSY: another program has the owner file open without delete sharing. Three tries, then the same one stale time.
- Pending delete of the directory: mkdir fails until it is gone, as today. With POSIX delete the name is free at once.
- rmdir opens a handle and then marks it: a new directory at the same path is another object, and a non-empty one is refused. Safe.
- The unlink that follows a rename, LD7(f), is real by reading and is disclosed.

## Other checks

- Patch applies to `fad6546e`; tsc rc 0; eslint on the changed files rc 0. Only the listed files change.
- New and lock tests: 33 passing; the two new lock suites three more times, 19 of 19 each. The six `staleRecovery` tests are all red on the baseline, the empty-lock cases with a missing saved update.
- RiskStore, both multiprocess suites, OpenHands import: 96 passing, 2 failing (N3 and O4, run as root; both also fail on my baseline copy). RiskRegisterManager keyed and outcome: 24 passing. Its batch suite needs the `vscode` module and was not run.
- Document tests 145 of 145; feature index and currency tests 16 of 16; the two changelogs carry the same lines; `RiskStore.ts:96` is right.
- Model: 2 processes with 3 takes, 51,375 states, no violation; the five wrong variants each give one. The three-process run was not repeated.
- plan lints rc 0. Longest function 40 lines, files at most 239 lines.
- A minified esbuild bundle of the risk store saves and recovers a stale lock.
- Real chokidar with the product's policy: no additional event for short locks.

## Findings that block

None.

## Findings that do not block

- N1 When withdrawing (P4) a late-leaving own file on Windows gives ENOTEMPTY, and `drop` does not repeat that. An empty fresh lock can then stay for one stale time. Needs two rare events; fails closed.
- N2 `clearUnreadable` tries its rmdir once, although P12 says every removal is repeated. Linux and macOS only, and harmless.
- N3 The nonce store and import texts say "Remove the directory" for every blocked code, also ENOSPC or ENOENT, where no lock exists. The risk store does so today.
- N4 Changelog: "When FailSafe cannot take the lock ... names the folder" is true for a blocked lock, not for an ordinary busy timeout.
- N5 On volumes without POSIX delete, lstat can still answer for a name that is being deleted, so a replaced nonce or import holder can pass a check. This is the class LD7(d) already names; a risk save stays safe.

## Conditions for the implementation

1. Apply this patch unchanged, apart from numbering `B-NEW` and merging shared lines.
2. Keep B224 and the Windows item of #528 open until both new suites ran on Windows, and read that run for skipped cases (B224-7 is skipped there).
3. PLAN, GATE TRIBUNAL and IMPLEMENT entries before the merge; hosted suites green on the final head.

## Not run

Windows, macOS, an installed VSIX, power loss, network folders, mixed versions, the cost figures of LD9, the free-running 700 rounds, the full suite.

## Disposition

PASS. The plan may be implemented as the patch.
