# AUDIT REPORT

**Tribunal Date**: 2026-12-22T18:01:17Z
**Target**: `.failsafe/governance/plans/plan-528-b224-stale-lock-recovery.md` (iteration 2)
**Plan sha256**: `63b2b93d8e2ceb5db651729ca47e0389f01fdc788eecbb343a9e534ef6aed870` (committed LF blob at `9a24608a`; working copy checked equal before hashing)
**Supersedes**: iteration 1, sha256 `41558ecffea6278b9e7ac18bd121bdbd33436324798cc33be12d72fb9743babc` (VETO, ledger #1154)
**Session**: `2026-12-22T0233-5953d6`
**Risk Grade**: L2
**Auditor**: The QoreLogic Judge (fresh-context independent AI re-run under owner authorization 14; no human reviewed this gate)
**Host**: Windows 11 x64, Node v24.19.0, worktree `<WT>` at `fix/528-b224-stale-lock-recovery` HEAD `9a24608a`; probes in `<TEMP>/claude/s/.../scratchpad/r528/rerun-iter2/`

---

## VERDICT: VETO

---

### Executive Summary

Iteration 2 closes the substantive grounds of the iteration-1 audit on record. The release now has a post-unlink guard that can be implemented (budget plus directory identity, with `rmdir` safe because a fixed-build holder's directory is never empty). proper-lockfile's state, and with it the refresh timer, is cleared as soon as `lockSync` returns. Every `fs` error in the reap and release paths maps to a typed code. D4 lists M1-M11, and the LD9 size claim names the oversized test files. The protocol design held up under an adversarial walk, and so did the staged two-process test and the regression rows. The plan fails on one acceptance criterion. Mutation M8 is specified as failing U14 because "the outside file is removed". As LD5 specifies `reapStale`, that cannot happen: the identity re-check before every unlink calls `readIdentity`, which rejects links, so the M8 mutant returns `ELOCKED` and removes nothing (probe). D4 requires each of M1-M11 to fail "the named test at the named assertion", so as written D4 cannot be met for M8. M8 also does not show what the plan says it shows, namely that `lstat` in step 1 is what keeps the reap out of a linked directory. An acceptance criterion that cannot be met as written mandates VETO. That is the same class as iteration-1 ground V4 on record (D4 drift).

### Audit Results

#### Security Pass

**Result**: PASS
No auth paths, credentials, placeholder logic or disabled checks. No `TODO`, `NotImplemented` or hardcoded allow/deny in the proposed design. Link handling is explicit (LD4 step 2, LD5 step 1, U3, U14, U16), and the remaining one-call TOCTOU is disclosed and bounded.

#### Ghost UI Pass

**Result**: PASS (not applicable)
No UI surface.

#### Section 4 Razor Pass

**Result**: PASS

| Check | Limit | Blueprint Proposes | Status |
| --- | --- | --- | --- |
| Max function lines | 40 | `waitForLock` 37 at baseline (verified), changed in place; new functions specified at <= 40 | OK |
| Max file lines | 250 | split into `lockOwnership.ts`, `staleLockReap.ts`, `crossProcessLock.ts` (232 at baseline), each <= 250; `riskStoreChild.ts` 157 + about 25; the over-limit test files (`RiskStore.test.ts` 608, `lockQueue.test.ts` 274, verified) are named and only edited in place | OK |
| Max nesting depth | 3 | stated <= 3 | OK |
| Nested ternaries | 0 | 0 | OK |

#### Dependency Pass

**Result**: PASS
No new dependency. proper-lockfile 4.1.2 is in the baseline lockfile, and the installed copy matches every cited line.

#### Orphan Pass

**Result**: PASS
`lockOwnership.ts` and `staleLockReap.ts` are imported by `crossProcessLock.ts`. `staleRecoveryGates.ts` is imported by `riskStoreChild.ts`. The extension-host glob `**/*.test.js` (`src/test/suite/index.ts` line 20) picks up the four new test files.

#### Macro-Level Architecture Pass

**Result**: FAIL (acceptance specification only; see V1). The protocol design passes. See "Adversarial walk".

### Evidence verified

- All grep citations in LD1-LD12 and in the Phase 1-3 Affected Files tables reproduce exactly at `d06c666b` or in the installed proper-lockfile: crossProcessLock.ts 56, 57, 58, 60, 126, 128, 151, 157, 183, 186, 206, 220; SecurityReplayGuard.ts 51, 52; RiskStore.ts 62, 63, 217, 220, 223; nonceStore.ts 121; openhands-import.ts 47, 191, 198; riskStoreChild.ts 23; lockQueue.ts 157, 162; suite/index.ts 20; RiskStore.test.ts 19, 250, 258, 271; BACKLOG.md 580; FEATURE_INDEX.md 717, 728; lockfile.js 37, 56, 73, 90, 129, 219, 220, 335; mtime-precision.js 20; adapter.js 6. The last-commit shas (`144b13f6`, `aa1c0c80`, `20f04f37`, `80a77700`) match. Every NEW path has no history on HEAD and does not exist.
- proper-lockfile mechanics: `createSyncFs` reads `fs[method + "Sync"]` from the object it is given at call time, so a per-call `{ ...fs, rmdirSync: refuseRemoval }` routes `removeLock`, the probe-failure cleanup (l.37) and the exit hook (l.335) into `refuseRemoval`. `removeLock`'s error reaches `lockSync`'s caller with its own code, so `tryLock` sees `FAILSAFE_STALE_LOCK`. `unlockSync` clears `updateTimeout` and deletes `locks[file]`. With `lockSync` synchronous, calling `clearLibraryState` straight after it means no refresh tick can run (LD8, LD12).
- P1 reproduced independently (`probe-handle.cjs`). With a Node `r` handle open on the marker, `unlink` succeeds, `readdir` returns `[]`, the directory keeps its (dev, ino, birthtimeNs), and `rmdir` succeeds. The LD7 post-unlink identity guard therefore holds across the unlink, and U11 is achievable.
- G0 (queue off): `LockQueue.usableDir` rethrows a non-ENOENT `lstat` error, and both `join` and `liveTickets` then call `disable`, so an EACCES from `lstat` on the queue path turns the queue off as the plan says.

### Adversarial walk (no violation)

- **LD4 claim exclusivity**: the later of two marker writers lists while the earlier marker is present for its whole `readdir`. The earlier marker is discarded only by a process that has itself seen two markers and is not claiming. So no two fixed-build processes can both claim one directory. Removing an empty directory can displace no holder.
- **Reap TOCTOU (LD5)**: if two reapers race on a marked stale directory, the slower one's unlink hits a never-reused marker name (ENOENT), and its step-5 re-check sees the new directory. A swap in the one-call gap brings in only an empty fresh directory, whose removal makes the claimant retry, or a marked one, where `rmdir` gets ENOTEMPTY.
- **Release (LD7)**: the unlink bumps the directory mtime, so nobody can judge the emptied directory stale before the holder's `rmdir`. A late claimant's marker that arrives between the unlink and the `rmdir` stops the release (foreign entry), and that claimant then lists alone and holds.
- **Regression rows under the fix**: T18 (iii) and (iv) (with the planned `rmSync` edits at 250, 258 and 271); T21 (a) (non-marker name gives ENOTEMPTY, then LOCK_BLOCKED, fast); T21 (b) (both EPERM patches are removed before the claim's `lstat`); T21 (d); T21 (e)(i)-(iii) as walked in LD7; T2 (the killed holder's marked directory is reaped once the marker is older than 2000 ms, within the 5000 ms timeout); T18 (i)/(ii) steal (the parent's budget, 1000 ms, is spent long before the child can reap its 2000 ms-stale marker, and the stolen directory's mtime is fixed after the child's claim); the B231 OpenHands rows (an empty stale directory is reap (a)); RiskManager T22. None needs an assertion change.
- **Phase 1 staging on the fixed build**: in both empty cells, B's step-5 identity re-check runs before its G1 wait, while D0 is intact. Its real `rmdir` then hits A's unmarked D1 (A is held at G3 or G5, before any marker), so `freshRemoved` and `markerWaited` are deterministic. In the marked cell, B's unlink gets ENOENT and its step-5 re-check fails. Under M1 and M2, both children hold D2 with their own markers, and G4 stages the double rename, so assertion 1 fails in both empty cells as the plan claims. M2-M7 and M9-M11 were walked against their named rows and each fails where the plan says it does.

### Violations Found

Category uses the audit gate schema's closed enum.

| ID | Category | Location | Description |
| --- | --- | --- | --- |
| V1 | specification-drift (unattainable acceptance criterion) | Plan Phase 2 "Mutation checks" M8, U14, D4 | M8 is "reapStale uses statSync in place of lstatSync on the lock directory. U14 fails (the outside file is removed)", and D4 requires "M1-M11 each failing the named test at the named assertion". As LD5 specifies it, `reapStale` re-checks `sameIdentity(before, readIdentity(lockDir))` before each unlink (step 4) and before `rmdir` (step 5). `readIdentity` (moved to `lockOwnership.ts` by LD9; baseline crossProcessLock.ts l.86-97) uses `lstat` and returns null for a link. With the M8 substitution in step 1, the junction passes step 1, and its target's stale marker-named file passes steps 2 and 3. The step-4 re-check then fails, and the call returns `ELOCKED` with nothing removed. Probe `probe-reap.cjs` on the U14 fixture: as specified, `ENOTDIR`, outside file intact; M8, `ELOCKED` at the unlink re-check, outside file intact. U14 still fails under M8, but only on its return-code assertion. Through `acquireFileLock`, M8 still ends LOCK_BLOCKED (`isContention` rejects the link), and the outside file and the link survive. So the M8 kill that D4 names cannot occur, and M8 does not show what the plan uses it to show (that the step-1 `lstat` keeps the reap from unlinking through a link). The named assertion would hold only if the mutant also changed `readIdentity`, which is shared with `claimOwnership` and `isOwned`, and the plan does not say so. |

### Non-blocking observations

- LD9 says the `waitForLock` loop "changes only" line 151. Line 150 must also change, from `tryLock(file, opts)` to `attempt(file, lockDir, opts, now)`, and the return type changes to `Claim`. Neither affects the Razor count.
- A claim that fails with no marker written (for example a non-ENOENT error from the marker `openSync`) leaves the claimant's own empty directory with proper-lockfile's future-dated mtime (P4: up to about 1005 ms ahead). It becomes reapable only up to about `staleMs` + 1 s later, which can exceed the RiskStore's 6000 ms timeout as well as the nonce store's 3000 ms timeout. The result is a fail-closed refusal, never a loss. No test exercises the `claimOwnership` error path. The limitations cover the double back-off case, which leaves a directory whose mtime was just set by the unlinks, but not this one.
- The LD10 offset (-0.51 to +3.21 ms) and the P-series identity fields are NTFS-only, as Q1 says. File systems with coarse mtime (FAT: 2 s) are neither measured nor named. Baseline had the same exposure.
- Q1 (Linux evidence), Q2/LD11 (mixed versions) and Q3 (no research gate; the independent reproduction is sufficient grounding) are properly disclosed and do not block.

### Iteration-1 grounds on record (ledger #1154, report sha256 `bfac0641...`)

| Iteration-1 ground (on-record numbering) | Status in iteration 2 |
| --- | --- |
| V1 LD6/LD7 contradiction: release cannot remove the directory | Resolved (LD7 steps 1-4; post-unlink guard = budget + identity; T21 (e)(i)-(iii) walked; M6 tied to T21 (e)(i) and U9) |
| V2 refresh timer / `onCompromised` / ENOTACQUIRED undisclosed | Resolved (LD12 clears the library state right after `lockSync`; LD8 analysis; M5/U10) |
| V3 EPERM/EACCES/EBUSY unspecified in reap and release | Resolved for reap (LD5 error mapping, U15, M10) and release (LD7 retries, U13). `claimOwnership` errors are specified ("any error returns null"), but no test covers them (see the observations) |
| V4 D4 omits M5 | Resolved (D4 lists M1-M11) |
| V5 LD9 250-line claim false for `RiskStore.test.ts` | Resolved (LD9 names `RiskStore.test.ts` 608 and `lockQueue.test.ts` 274 as pre-existing, in-place edits only) |
| Original grounds preserved in the on-record comparison section (open-handle ENOTEMPTY; junction handling; Q2 mixed versions; margin shrink; empty-directory coverage and the M1 kill by assertion 2) | Addressed by P1/P2 and LD7 step 4 (independently re-probed: P1 holds), LD4 step 2/LD5 step 1/U3/U14/U16, Q2/LD11/D1 scoping, LD10/U12/M7, and the empty cells with assertion 4 and M1/M2 on assertion 1 |

No iteration-1 ground on record is left unaddressed.

### Required Remediation

1. V1: Make M8 consistent with LD5. Either (a) name the assertion U14 actually fails under the single-call substitution (`reapStale` returns `ENOTDIR`) and state that the step-4/5 identity re-check also guards the unlink through a link, or (b) define M8 so that its stated kill can occur (for example, a mutant that removes the link check in both step 1 and the re-check), keeping D4's "named test at the named assertion" true for every M.

## Comparison with original iteration-2 audit (9723334c)

This section was written after this report's verdict and findings were drafted. Until then the original report was not read. The findings above were not changed to match it.

- **Original verdict**: VETO, L2 (three grounds V7-V9; categories specification-drift, test-failure).
- **This re-run's verdict**: VETO, L2 (one ground, V1 above; category specification-drift).
- **Verdicts equal**: yes. **Risk grade equal**: yes (L2).

Findings in both:
- All iteration-1 grounds are closed by iteration 2, and the core design (sole-marker claim; `rmdir` only of an empty directory) is sound among fixed builds.
- P1 reproduced independently: unlink, then rmdir, succeeds with a Node handle open on the marker. The iteration-1 ENOTEMPTY is not the real Windows release failure.
- LD12 holds: `refuseRemoval` reaches proper-lockfile's exit hook and probe-failure cleanup, and clearing the library state straight after `lockSync` means no refresh timer runs.
- The Phase 1 staging was traced on the fixed design. B's gated `rmdir` runs after its identity re-check passed on D0 and removes A's unmarked D1, and A's marker lands in B's D2. The marked cell ends with B's re-check failing. Under M1 and M2 both children hold D2, which gives a lost update and fails assertion 1. G0 turns the queue off through `LockQueue`'s documented fallback.
- The regression rows traced on the design (T18 (iii)/(iv) with the `rmSync` edits, T21 (a)-(e), T2, T11, T18 (i)/(ii), RiskManager T22, OpenHands B231) need no assertion change.
- The Razor is feasible. `waitForLock` also changes its `tryLock` call to `attempt` (the original noted it in the Razor confirmation; this re-run lists it as a non-blocking observation on the LD9 wording).
- Security, Ghost UI, Dependency and Orphan passes, and grade L2.

Findings only in the original:
- V7: identity without mtime cannot tell apart a directory re-created within one timestamp tick on a file system that reuses inodes at once. U16 is predicted to fail on the hosted Linux job with a correct implementation, and T21 (e)(ii) holds on Linux only by timing. The original measured birthtime collisions on NTFS for immediate re-creation (135/200 and 25/40). This re-run did not probe birthtime collision. It relied on P3 and on NTFS `ino` for its T21 (e)(ii) and U16 walks.
- V8: LD4 step 2 and the resolution map say no marker is ever written through a link, but the claim has the same one-call gap between its `lstat` and its path-based `openSync`, and that gap is not accepted. This re-run's Security pass treated link handling as explicit and did not raise the claim-side gap.
- V9: `freshRemoved` is also set by B's later release `rmdir`, so that conjunct of assertion 4 is vacuous, and the proof rests on `markerWaited`. This re-run traced `freshRemoved` only through the staged reap-path `rmdir`.
- Observations: the plan title is not scoped to fixed builds. The baseline red run of `empty-window` is probabilistic: a LOCK_LOST round would fail assertion 4, not assertion 1. The original's preflight lint table.

Findings only in this re-run:
- V1: M8's named kill ("the outside file is removed") cannot occur, because the LD5 identity re-check uses `readIdentity`, which refuses links (probe). U14 fails only on its return-code assertion, so D4's "named test at the named assertion" is not attainable for M8. The original's confirmation lists M8 as traced and killed by U14.
- Observations: a claim that fails with no marker written leaves the claimant's own future-dated empty directory, which can block for longer than the RiskStore's 6000 ms timeout, and no test covers the `claimOwnership` error path. Coarse-mtime file systems are neither measured nor named.

## Oversight

This report is a fresh-context independent AI Judge re-run, ordered by owner authorization 14 (`<TEMP>/.../OWNER-AUTHORIZATION-14.md`, sha256 `4461ee2ed09fb973f8e68d425cc74b766a206e57af3e8dcf97042a3a09470dde`). That authorization directs the re-run with sanitized host paths and forbids fabricating or altering audit outcomes. The audit gate records `human_oversight: override` under owner authorization 11 (`.failsafe/governance/evidence/issue-528-b224/OWNER-OVERRIDE-AUTHORIZATION-11.md`, sha256 `df32043f086e7e928a71a5be316014bdc3e5d7d1973ec4171cbf4e3321de527c`), scoped to the #528 B224 audit and seal gates only. "Override" means no human reviewed this gate. The verdict is the AI Judge's. The override records attribution only and softens no finding.

## Appendix: probes (run from `<TEMP>/claude/s/.../scratchpad/r528/rerun-iter2/`)

`probe-reap.cjs` (no arguments): LD5 `reapStale` as specified, and mutation M8, on the U14 fixture.

```js
// Probe: LD5 reapStale as specified (lstat on the lock dir, readIdentity = lstat refusing links,
// identity re-check before each unlink and before rmdir), and mutation M8 (statSync in place of
// lstatSync on the lock directory in step 1). Target: a junction at the lock path to an outside
// directory dated 60 s back holding a stale file named like a marker (U14 fixture).
const fs = require("fs"), os = require("os"), path = require("path");
const MARKER = /^owner-\d+-[0-9a-f]{16}$/;
const code = (e) => (e && e.code) || "UNKNOWN";
function readIdentity(d) { try { const s = fs.lstatSync(d, { bigint: true }); if (!s.isDirectory() || s.isSymbolicLink()) return null; return { dev: s.dev, ino: s.ino, b: s.birthtimeNs }; } catch { return null; } }
const same = (a, b) => !!a && !!b && a.dev === b.dev && a.ino === b.ino && a.b === b.b;
function reapStale(lockDir, staleMs, m8) {
  let st; try { st = m8 ? fs.statSync(lockDir, { bigint: true }) : fs.lstatSync(lockDir, { bigint: true }); } catch (e) { return code(e) === "ENOENT" ? "ELOCKED" : code(e); }
  if (st.isSymbolicLink() || !st.isDirectory()) return "ENOTDIR";
  const before = { dev: st.dev, ino: st.ino, b: st.birthtimeNs };
  if (!(Number(st.mtimeMs) < Date.now() - staleMs)) return "ELOCKED";
  const names = fs.readdirSync(lockDir);
  if (names.some((n) => !MARKER.test(n))) return "ENOTEMPTY";
  for (const n of names) { const m = fs.lstatSync(path.join(lockDir, n)); if (!m.isFile()) return "ENOTEMPTY"; if (!(m.mtimeMs < Date.now() - staleMs)) return "ELOCKED"; }
  for (const n of names) { if (!same(before, readIdentity(lockDir))) return "ELOCKED(recheck-unlink)"; try { fs.unlinkSync(path.join(lockDir, n)); } catch (e) { if (code(e) !== "ENOENT") return code(e); } }
  if (!same(before, readIdentity(lockDir))) return "ELOCKED(recheck-rmdir)";
  try { fs.rmdirSync(lockDir); } catch {} return "ELOCKED";
}
for (const m8 of [false, true]) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "reap-"));
  const outside = path.join(root, "outside"); fs.mkdirSync(outside);
  const f = path.join(outside, "owner-1-0123456789abcdef"); fs.writeFileSync(f, "");
  const old = new Date(Date.now() - 60000); fs.utimesSync(f, old, old); fs.utimesSync(outside, old, old);
  const lockDir = path.join(root, "risks.json.lock"); fs.symlinkSync(outside, lockDir, "junction");
  const r = reapStale(lockDir, 5000, m8);
  console.log(JSON.stringify({ variant: m8 ? "M8 statSync" : "as specified (lstat)", returns: r, outsideFileIntact: fs.existsSync(f), linkIntact: fs.lstatSync(lockDir).isSymbolicLink() }));
  fs.unlinkSync(lockDir); fs.rmSync(root, { recursive: true, force: true });
}
```

Output:

```
{"variant":"as specified (lstat)","returns":"ENOTDIR","outsideFileIntact":true,"linkIntact":true}
{"variant":"M8 statSync","returns":"ELOCKED(recheck-unlink)","outsideFileIntact":true,"linkIntact":true}
```

`probe-handle.cjs` (no arguments): the LD7 release order with a Node handle open on the marker (U11 fixture, P1).

```js
// Probe: release order (unlink own marker, then rmdir) with a handle still open on the marker,
// node default share mode (U11 fixture); then the empty-directory identity after unlink (LD7 step 3).
const fs = require("fs"), os = require("os"), path = require("path");
const root = fs.mkdtempSync(path.join(os.tmpdir(), "hnd-"));
const d = path.join(root, "risks.json.lock"); fs.mkdirSync(d);
const m = path.join(d, "owner-1-0123456789abcdef"); fs.closeSync(fs.openSync(m, "wx"));
const id0 = fs.lstatSync(d, { bigint: true });
const fd = fs.openSync(m, "r");
const out = {};
try { fs.unlinkSync(m); out.unlink = "ok"; } catch (e) { out.unlink = e.code; }
out.list = fs.readdirSync(d);
const id1 = fs.lstatSync(d, { bigint: true });
out.identityStable = id0.ino === id1.ino && id0.dev === id1.dev && id0.birthtimeNs === id1.birthtimeNs;
try { fs.rmdirSync(d); out.rmdir = "ok"; } catch (e) { out.rmdir = e.code; }
fs.closeSync(fd);
out.dirGone = !fs.existsSync(d);
console.log(JSON.stringify(out));
fs.rmSync(root, { recursive: true, force: true });
```

Output:

```
{"unlink":"ok","list":[],"identityStable":true,"rmdir":"ok","dirGone":true}
```

---

_This verdict is binding. Implementation may NOT proceed without modification._
