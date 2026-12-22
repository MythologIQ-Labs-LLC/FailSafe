# AUDIT REPORT

**Tribunal Date**: 2026-12-22T18:23:01Z
**Target**: `.failsafe/governance/plans/plan-528-b224-stale-lock-recovery.md` (iteration 3)
**Plan sha256**: `06ba62f694ae59b2168337a2edcac4e71a0525022189caa5ab7c192805060d42` (committed LF blob at `4ed11f2e`; working copy checked equal before hashing)
**Supersedes**: iteration 2, sha256 `63b2b93d8e2ceb5db651729ca47e0389f01fdc788eecbb343a9e534ef6aed870` (VETO, ledger #1156)
**Session**: `2026-12-22T0233-5953d6`
**Risk Grade**: L2
**Auditor**: The QoreLogic Judge (fresh-context independent AI re-run under owner authorization 14; no human reviewed this gate)
**Host**: Windows 11 x64, Node v24.19.0, worktree `<WT>` at `fix/528-b224-stale-lock-recovery` HEAD `4ed11f2e`; probes in `<TEMP>/claude/s/.../scratchpad/r528/rerun-iter3/`

---

## VERDICT: VETO

---

### Executive Summary

Iteration 3 removes directory identity from every guard. Ownership is now "this claim's unique marker, by exact name, is a regular file in a real directory at the lock path". Release renames the held directory to a per-claim tombstone under a guard that runs before every attempt, and falls back to an unlink plus one `rmdir` when a handle refuses the rename. The reap rests on unique names and on `rmdir` refusing a non-empty directory. The protocol held up under an adversarial walk, and so did the re-specified Phase 1 staging (assertion 4 now discriminates) and the regression rows. The original iteration-2 grounds that the plan cites (V7-V9) are resolved.

The plan does not resolve the single ground of the iteration-2 report on record (#1156 V1): mutation M8's named kill cannot occur. M8 is unchanged word for word ("`reapStale` uses `statSync` in place of `lstatSync` on the lock directory. U14 fails (the outside file is removed)"), and the resolution map does not mention it. Under iteration 3 the outcome is worse than under iteration 2. The LD5 step-4 and step-5 re-check is now `isRealDir`, which uses `lstat` and refuses links. Under M8 that re-check returns `ENOTDIR`, the same code as the unmutated reap. So U14 passes in full and M8 survives (probe). The new mutation M12 has the same defect: LD7 step 2 runs the guard once more before the fallback removes anything, so a mutant that routes a failed guard into the fallback still removes nothing, and T21 (e)(iii) and U9 both pass (probe). D4 requires "M1-M12 each failing the named test at the named assertion". As written, that cannot be met for M8 or M12. An acceptance criterion that cannot be met as written mandates VETO. This is the same class as the iteration-2 ground on record.

### Audit Results

#### Security Pass

**Result**: PASS
No auth paths, credentials, placeholder logic or disabled checks. No `TODO`, `NotImplemented` or hardcoded allow/deny in the proposed design. Link handling is explicit (LD4 steps 2 and 5, LD5 steps 1, 4 and 5, U3, U14, U16 (b)). The two remaining one-call link gaps (claim side, LD4 V8; reap side, LD5) are stated, bounded and accepted. Each requires an actor that can already write the store folder.

#### Ghost UI Pass

**Result**: PASS (not applicable)
No UI surface.

#### Section 4 Razor Pass

**Result**: PASS

| Check | Limit | Blueprint Proposes | Status |
| --- | --- | --- | --- |
| Max function lines | 40 | `waitForLock` 37 at baseline (verified, lines 137-173), changed in place; new functions specified at <= 40, with LD7 split into `renameAway`, `fallbackRemove`, `removeTombstone` and a shared `retryTransient` | OK |
| Max file lines | 250 | `lockOwnership.ts`, `staleLockReap.ts`, `crossProcessLock.ts` (232 at baseline, verified), each <= 250; `riskStoreChild.ts` 157 (verified) + about 25; over-limit test files `RiskStore.test.ts` 608 and `lockQueue.test.ts` 274 (verified) are named and edited only in place | OK |
| Max nesting depth | 3 | stated <= 3 | OK |
| Nested ternaries | 0 | 0 | OK |

#### Dependency Pass

**Result**: PASS
No new dependency. proper-lockfile 4.1.2 is in the baseline lockfile, and the installed copy matches every cited line.

#### Orphan Pass

**Result**: PASS
`lockOwnership.ts` and `staleLockReap.ts` are imported by `crossProcessLock.ts`. `staleRecoveryGates.ts` is imported by `riskStoreChild.ts`. The extension-host glob `**/*.test.js` (`src/test/suite/index.ts` line 20) picks up the new test files.

#### Macro-Level Architecture Pass

**Result**: FAIL (acceptance specification only; see V1 and V2). The protocol design passes. See "Adversarial walk".

### Evidence verified

- Grep citations reproduce exactly at `d06c666b`, in the worktree, or in the installed proper-lockfile: crossProcessLock.ts 56, 57, 58, 60, 86, 89, 91, 126, 128, 151, 157, 183, 186, 206, 220; RiskStore.test.ts 19, 187, 250, 258, 271, 398, 444/459/480, 446/462/483; riskStoreChild.ts 23; lockQueue.ts 157, 162; suite/index.ts 20; RiskStore.multiprocess.test.ts 162; BACKLOG.md 580; FEATURE_INDEX.md 717, 728; lockfile.js 37, 90, 129, 219, 335; adapter.js 6. The last-commit shas (`144b13f6`, `aa1c0c80`, `20f04f37`, `80a77700`) match. Every NEW path has no history and does not exist. The iteration-3 probe results file (`iter3-probes/results.txt`) shows the P5 and P6 values the plan quotes.
- T21 (e)(i)-(iii) read at RiskStore.test.ts 442-492. The seam move to `renameSync` keeps every assertion meaningful under LD7. (ii) is decided by the marker lookup in the replacement (ENOENT), so `calls === 1` and the replacement keeps its `ino`. (iii) has the step-1 guard fail before attempt 2 on budget (4500 >= 4000), so `calls === 1` and the directory stays.

### Adversarial walk (no violation)

- **LD4 claim exclusivity**: write-then-list with unique names and a complete `readdir` means two fixed-build claimants cannot both list themselves alone in one directory. A held directory is never empty, so an `rmdir` of an empty directory displaces no fixed-build holder. This carries LD7 row 7 and LD13 rows 1 and 8.
- **LD6 without identity**: a replacement directory never holds this claim's marker name (P5, P8 (d)), so the check does not depend on inode reuse or timestamps. That resolves the original V7 on every platform by construction.
- **LD7 tombstone release**: the guard before every rename attempt and the private tombstone name hold. A guard failure ends the release with no fallback, and the fallback makes exactly one `rmdir`.
- **Phase 1 on the fixed design, all three cells**: traced through G0-G6 with the LD4/LD5 call order. `empty-fresh`: A's first post-`lockSync` `lstat` is LD4 step 2 (proper-lockfile's `mtimePrecision` probe uses `stat` and `utimes`, and `clearLibraryState` routes `rmdir` to a no-op, so neither trips G3). B's flagged `rmdir` removes A's unmarked D1 (`freshRemoved`), A's marker lands in B's D2 and A lists alone before B's G5 releases, so B discards and waits. `empty-held` and `marked`: B's flagged `rmdir` meets A's marker (ENOTEMPTY, `removalRefused`). B's release renames, so no later call can set the flags (original V9 resolved). Under M1 and M2 both children hold D2, and G4 stages the double rename, so assertion 1 fails in `empty-fresh` as claimed. Under M1 in `marked`, the blind `rmdir` gets ENOTEMPTY and both end LOCK_BLOCKED (assertion 2).
- **Mutations M1-M7, M9-M11**: each was walked against its named row and fails where the plan says it does. M11 (no re-check) is killed by U16 (b), because the link appears after step 1.
- **Regression rows**: T18 (iii)/(iv) with the planned `rmSync` edits; T21 (a), (b), (d), (e)(i)-(iii); B243 (a)-(c) as walked in LD7; T2; T18 (i)/(ii) steal; RiskManager T22; B231 OpenHands rows. None needs an assertion change.

### Violations Found

Category uses the audit gate schema's closed enum.

| ID | Category | Location | Description |
| --- | --- | --- | --- |
| V1 | specification-drift (unattainable acceptance criterion; iteration-2 ground #1156 V1 unresolved) | Plan Phase 2 "Mutation checks" M8, U14, LD13 row 9, D4, resolution map | M8 reads "`reapStale` uses `statSync` in place of `lstatSync` on the lock directory. U14 fails (the outside file is removed)", unchanged from iteration 2. The iteration-2 report on record vetoed exactly this kill as one that cannot occur, and the iteration-3 resolution map does not list that ground. Under iteration 3's LD5, steps 4 and 5 re-check `isRealDir(lockDir)` (`lstat`, refusing links) before every unlink and before `rmdir`, and return `ENOTDIR` when the path exists. On the U14 fixture under M8, step 1's `statSync` follows the junction and sees a stale directory, steps 2 and 3 pass on the outside stale marker-named file, and step 4's re-check returns `ENOTDIR`. Probe `probe-reap3.cjs`: as specified, `ENOTDIR` with the outside file and the link intact; M8, `ENOTDIR` with the outside file and the link intact. Through `acquireFileLock`, `ENOTDIR` is not contention, so both end LOCK_BLOCKED. Every U14 assertion holds under M8, so M8 survives U14 entirely. U16 (b) cannot kill it either, because the lock path is a real directory at step 1. M8 is killable only on fixtures that U14 does not have: a link to a fresh outside directory gives `ELOCKED` under M8, and a link to a stale outside directory holding a non-marker name gives `ENOTEMPTY` (probe). LD13 row 9 also lists M8 against the re-check, which M8 does not touch. D4's "M1-M12 each failing the named test at the named assertion" cannot be met for M8. |
| V2 | specification-drift (unattainable acceptance criterion) | Plan Phase 2 "Mutation checks" M12, LD7 step 2, U9, T21 (e)(iii), D4 | M12 reads "a failed guard leads into the fallback instead of ending the release. T21 (e)(iii) fails (the directory is removed), and U9 fails." LD7 step 2 specifies that the fallback "Run[s] the guard once more, and end[s] with a warning if it fails" before it unlinks or removes anything. A failed step-1 guard (budget spent in T21 (e)(iii) and U9; marker replaced in U9) fails that fallback guard too, so the M12 mutant ends the release with the directory and marker in place, and `renameSync` of the lock path is not called again. Probe `probe-release3.cjs` (LD7 as specified versus M12): T21 (e)(iii) gives `renameCalls` 1 and the directory stays under both. The U9 foreign-marker and budget-spent fixtures give `renameCalls` 0, with the directory and marker left, under both. M12 survives both named tests. Its named kill could occur only if the mutant also skipped the fallback's own guard, and the plan does not say so. |

### Non-blocking observations

- LD9 still says the `waitForLock` loop "changes only" the line-151 outcome check. Line 150 must also change from `tryLock(file, opts)` to `attempt(file, lockDir, opts, now)` (iteration-2 observation on record, not taken up). This does not affect the Razor.
- A claim that fails with no marker written (for example a non-ENOENT error from the marker `openSync`, or step 2 refusing) leaves the claimant's own empty directory with proper-lockfile's future-dated mtime (P4: up to about 1005 ms ahead). It becomes reapable only up to about `staleMs` + 1 s later. That can exceed the RiskStore's 6000 ms timeout. The result is a fail-closed refusal, never a loss. The boundaries name the two-marker back-off case but not this one, and no U-row covers the `claimOwnership` error path (iteration-2 observation on record, not taken up).
- U9's first refusal says it "leaves the directory and both markers when the claim's marker has been replaced by a foreign one". After a replacement only the foreign marker exists. The wording should say what the fixture holds.
- In the green Phase 1 walk, A's G4 wait times out in every round of every cell (`gateTimeouts` is non-empty by design), so a green round costs at least 1 s. The assertions do not use `gateTimeouts`. That is consistent, but the implement record should not read gate timeouts as a staging failure.
- Q1 (Linux evidence), Q2/LD11 (mixed versions) and Q3 (no research gate; the independent reproduction is sufficient grounding) are properly disclosed and do not block. The LD10 offset and the P6 rename behaviour are NTFS-only, as Q1 says.

### Iteration-2 grounds

| Ground | Status in iteration 3 |
| --- | --- |
| On record #1156 V1: M8's named kill cannot occur (the re-check refuses links) | **Not resolved.** M8 is unchanged, and the resolution map omits the ground. Under the new `isRealDir` re-check, M8 now survives U14 entirely (V1 above) |
| Original V7 (preserved in the on-record comparison): identity cannot tell a same-tick re-created directory apart on inode-reusing file systems | Resolved: no guard uses directory identity (LD6, LD13); T21 (e)(ii) and U16 are decided by marker names |
| Original V8: claim-side link gap stated as absolute | Resolved: stated, bounded and accepted (LD4, LD13 row 2, U3 (ii), P8 (c)) |
| Original V9: `freshRemoved` vacuous | Resolved: both flags are set by one call only, and B's release renames (Phase 1) |
| Original observations: title scope; red cell may fail at assertion 4 | Resolved: title scoped; staging released by A's progress; P9 on baseline 255/255, 250/250, 100/100 |
| Iteration-1 grounds on record (#1154 V1-V5) and the original iteration-1 grounds preserved there | Still hold under iteration 3: release removes the lock (tombstone rename or fallback); LD12 clears library state; LD5/LD7 map every error; D4 lists M1-M12; LD9 names the over-limit test files |

### Required Remediation

1. V1: Make M8's named kill attainable. Either (a) give U14 (or a new row) a fixture that only the step-1 `lstat` decides, such as a link to a fresh outside directory, where the expected code is `ENOTDIR` and M8 gives `ELOCKED`, and name that assertion, or (b) redefine M8 as a mutant whose stated effect can occur (for example, `isRealDir` replaced by a `stat`-based check in both step 1 and the re-checks), and correct LD13 row 9. In either case, address #1156 V1 explicitly in the resolution map.
2. V2: Make M12 consistent with LD7 step 2. Either define it as "a failed guard leads into the fallback's removal steps" (skipping the fallback guard as well), or name a test and assertion that the mutant as written actually fails. If the step-1 "end at once" is meant only as defence in depth behind the fallback guard, say so and drop M12 or re-scope it.
3. Keep D4's "named test at the named assertion" true for every listed M.

## Comparison with original iteration-3 audit (a39d409d)

This section was written after this report's verdict and findings were drafted. Until then the original report was not read. The findings above were not changed to match it.

- **Original verdict**: VETO, L2 (two grounds, V10 and V11; categories test-failure and specification-drift).
- **This re-run's verdict**: VETO, L2 (two grounds, V1 and V2 above; category specification-drift).
- **Verdicts equal**: yes. **Risk grade equal**: yes (L2).

Findings in both:
- M12 is an equivalent mutant under LD7 as written. The fallback's own guard ends the release, so T21 (e)(iii) and both U9 refusals pass under M12 (original V10; this re-run's V2). Both reports confirmed this with a literal transcription.
- M8 survives U14. Step 4's `isRealDir` re-check refuses the link and returns `ENOTDIR`, so every U14 assertion holds (original V10; this re-run's V1). Both require M8 to be redefined or given a fixture that only step 1 decides. D4's "named test at the named assertion" cannot be met.
- The original iteration-2 grounds V7, V8 and V9 and the iteration-2 observations (title scope; red cell may fail assertion 4) are closed. No guard uses directory identity.
- The protocol held under an adversarial walk. No fixed-build double hold or live-lock removal was found.
- The Phase 1 staging was traced on the fixed design in all three cells. B's flagged `rmdir` removes A's unmarked D1 in `empty-fresh` and meets A's marker in `empty-held` and `marked`. A's G4 times out by design. M1 and M2 fail assertion 1 in `empty-fresh`, and M1 fails assertion 2 in `marked`.
- T21 (e)(i)-(iii) were walked on the moved `renameSync` seam. M1-M7 and M9-M11 are killed by their named rows. The regression rows need no assertion change.
- Security, Ghost UI, Dependency, Orphan and Razor passes. Grade L2. The grep citations reproduce.
- Q1 (Linux) is properly left open.

Findings only in the original:
- V11.1: a fixed-build claimer's marker, or a killed claimer's marker, can be stranded in another holder's tombstone. The tombstone `rmdir` then gets ENOTEMPTY. That contradicts LD7 step 3 ("only an outside actor can cause that"), the tombstone-privacy sentence and the boundaries ("one empty file"). It can also fail the Phase 3 "no tombstone left" requirement on a correct implementation. This re-run did not walk a late claimer's marker into a renamed directory.
- V11.2: LD11 omits the fallback's single `rmdir` as a mixed-version path that can remove an old build's held (empty) lock. This re-run did not raise it.
- Observations: LD7 step 1 cites a taken tombstone name as "any other code", but on Windows it gives EPERM, and a file at that name is silently replaced. P7 did not exercise Defender or indexer handles. On Linux, U11 takes the rename path. A swap inside a patched `fs` function may bind patched functions if `rmSync` is the JS rimraf. The original also had a preflight lint table, the J6 to J9 reproductions (including the baseline red table 263/263, 263/263, 42/42), the B243 (a)-(c) walk and a Razor line estimate.

Findings only in this re-run:
- This re-run names #1156 V1 explicitly as the on-record iteration-2 ground that the resolution map omits and that remains unresolved, with M8 unchanged word for word. The original treats M8 as part of a new ground, V10, and does not tie it to the on-record #1156 V1 report, which did not yet exist in that form.
- M8's killable shapes, shown by probe: a link to a fresh outside directory gives `ELOCKED`, and a link to a stale outside directory holding a non-marker name gives `ENOTEMPTY`. LD13 row 9 lists M8 against the re-check, which M8 does not touch.
- Observations: the LD9 "changes only" wording omits the line-150 `tryLock` to `attempt` change. The no-marker claim failure leaves a future-dated empty directory, and its blocking time can exceed the RiskStore timeout. U9's fixture wording says "both markers". `gateTimeouts` is non-empty by design in green rounds.

## Oversight

This report is a fresh-context independent AI Judge re-run, ordered by owner authorization 14 (`<TEMP>/.../OWNER-AUTHORIZATION-14.md`, sha256 `4461ee2ed09fb973f8e68d425cc74b766a206e57af3e8dcf97042a3a09470dde`). That authorization directs the re-run with sanitized host paths and forbids fabricating or altering audit outcomes. The audit gate records `human_oversight: override` under owner authorization 11 (`.failsafe/governance/evidence/issue-528-b224/OWNER-OVERRIDE-AUTHORIZATION-11.md`, sha256 `df32043f086e7e928a71a5be316014bdc3e5d7d1973ec4171cbf4e3321de527c`), scoped to the #528 B224 audit and seal gates only. "Override" means no human reviewed this gate. The verdict is the AI Judge's. The override records attribution only and softens no finding.

## Appendix: probes (run from `<TEMP>/claude/s/.../scratchpad/r528/rerun-iter3/`)

`probe-reap3.cjs` (no arguments): LD5 `reapStale` as specified in iteration 3, and mutation M8, on the U14 fixture and on two shapes that only step 1 decides.

```js
// Probe: plan iteration 3 LD5 reapStale as specified (step 1 lstat; isRealDir re-check before each
// unlink (step 4) and before rmdir (step 5)), and mutation M8 (statSync in place of lstatSync on the
// lock directory, step 1 only). Fixture: U14 (junction at the lock path to an outside directory dated
// 60 s back holding a stale file named owner-1-0123456789abcdef). Also the M8-only kill shapes.
const fs = require("fs"), os = require("os"), path = require("path");
const MARKER = /^owner-\d+-[0-9a-f]{16}$/;
const code = (e) => (e && e.code) || "UNKNOWN";
function isRealDir(p) { try { const s = fs.lstatSync(p); return s.isDirectory() && !s.isSymbolicLink(); } catch { return false; } }
const exists = (p) => { try { fs.lstatSync(p); return true; } catch { return false; } };
function reapStale(lockDir, staleMs, m8) {
  let st; try { st = m8 ? fs.statSync(lockDir) : fs.lstatSync(lockDir); } catch (e) { return code(e) === "ENOENT" ? "ELOCKED" : code(e); }
  if (st.isSymbolicLink() || !st.isDirectory()) return "ENOTDIR";
  if (!(st.mtimeMs < Date.now() - staleMs)) return "ELOCKED";
  const names = fs.readdirSync(lockDir);
  if (names.some((n) => !MARKER.test(n))) return "ENOTEMPTY";
  for (const n of names) { let m; try { m = fs.lstatSync(path.join(lockDir, n)); } catch (e) { if (code(e) === "ENOENT") continue; return code(e); } if (!m.isFile()) return "ENOTEMPTY"; if (!(m.mtimeMs < Date.now() - staleMs)) return "ELOCKED"; }
  for (const n of names) { if (!isRealDir(lockDir)) return exists(lockDir) ? "ENOTDIR" : "ELOCKED"; try { fs.unlinkSync(path.join(lockDir, n)); } catch (e) { if (code(e) !== "ENOENT") return code(e); } }
  if (!isRealDir(lockDir)) return exists(lockDir) ? "ENOTDIR" : "ELOCKED";
  try { fs.rmdirSync(lockDir); } catch {} return "ELOCKED";
}
function fixture(outsideFiles, outsideAgeMs) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "reap3-"));
  const outside = path.join(root, "outside"); fs.mkdirSync(outside);
  const old = new Date(Date.now() - 60000);
  for (const n of outsideFiles) { const f = path.join(outside, n); fs.writeFileSync(f, ""); fs.utimesSync(f, old, old); }
  const t = new Date(Date.now() - outsideAgeMs); fs.utimesSync(outside, t, t);
  const lockDir = path.join(root, "risks.json.lock"); fs.symlinkSync(outside, lockDir, "junction");
  return { root, outside, lockDir };
}
const shapes = [
  ["U14 fixture (outside dir 60 s back, stale marker-named file)", ["owner-1-0123456789abcdef"], 60000],
  ["link to a FRESH outside dir (not in U14)", ["owner-1-0123456789abcdef"], 0],
  ["link to a stale outside dir holding a non-marker name (not in U14)", ["notes.txt"], 60000],
];
for (const [name, files, age] of shapes) for (const m8 of [false, true]) {
  const { root, outside, lockDir } = fixture(files, age);
  const r = reapStale(lockDir, 5000, m8);
  console.log(JSON.stringify({ shape: name, variant: m8 ? "M8 statSync" : "as specified", returns: r, outsideIntact: files.every((n) => fs.existsSync(path.join(outside, n))), linkIntact: fs.lstatSync(lockDir).isSymbolicLink() }));
  fs.unlinkSync(lockDir); fs.rmSync(root, { recursive: true, force: true });
}
```

Output:

```
{"shape":"U14 fixture (outside dir 60 s back, stale marker-named file)","variant":"as specified","returns":"ENOTDIR","outsideIntact":true,"linkIntact":true}
{"shape":"U14 fixture (outside dir 60 s back, stale marker-named file)","variant":"M8 statSync","returns":"ENOTDIR","outsideIntact":true,"linkIntact":true}
{"shape":"link to a FRESH outside dir (not in U14)","variant":"as specified","returns":"ENOTDIR","outsideIntact":true,"linkIntact":true}
{"shape":"link to a FRESH outside dir (not in U14)","variant":"M8 statSync","returns":"ELOCKED","outsideIntact":true,"linkIntact":true}
{"shape":"link to a stale outside dir holding a non-marker name (not in U14)","variant":"as specified","returns":"ENOTDIR","outsideIntact":true,"linkIntact":true}
{"shape":"link to a stale outside dir holding a non-marker name (not in U14)","variant":"M8 statSync","returns":"ENOTEMPTY","outsideIntact":true,"linkIntact":true}
```

`probe-release3.cjs` (no arguments): LD7 `releaseOwnership` as specified and mutation M12, on the T21 (e)(iii) fixture and the two U9 refusal fixtures.

```js
// Probe: plan iteration 3 LD7 releaseOwnership as specified, and mutation M12 ("a failed guard leads
// into the fallback instead of ending the release"), on the T21 (e)(iii) fixture: the first renameSync
// of the lock path throws EPERM and moves the seam clock 4500 ms ahead (staleMs 5000, margin 1000).
// Also U9's two refusal fixtures (foreign marker; budget spent before release).
const fs = require("fs"), os = require("os"), path = require("path");
const TRANSIENT = new Set(["EPERM", "EACCES", "EBUSY"]);
const code = (e) => (e && e.code) || "UNKNOWN";
const isRealDir = (p) => { try { const s = fs.lstatSync(p); return s.isDirectory() && !s.isSymbolicLink(); } catch { return false; } };
const isOwned = (c) => { try { return isRealDir(c.lockDir) && fs.lstatSync(path.join(c.lockDir, c.marker)).isFile(); } catch { return false; } };
function releaseOwnership(c, budgetLeft, m12, io) {
  const guard = () => budgetLeft() && isOwned(c);
  const tomb = `${c.lockDir}.${c.marker}`;
  let allTransient = true;
  for (let a = 1; a <= 3; a++) {
    if (!guard()) { if (!m12) return "guard-fail-end"; allTransient = true; break; }
    try { io.rename(c.lockDir, tomb); fs.unlinkSync(path.join(tomb, c.marker)); fs.rmdirSync(tomb); return "renamed"; }
    catch (e) { if (code(e) === "ENOENT") return "enoent-end"; if (!TRANSIENT.has(code(e))) return "left"; if (a === 3) break; }
  }
  if (!allTransient) return "left";
  if (!guard()) return "fallback-guard-fail-end";            // LD7 step 2: "Run the guard once more"
  try { fs.unlinkSync(path.join(c.lockDir, c.marker)); } catch (e) { if (code(e) !== "ENOENT") return "left-marked"; }
  try { io.rmdir(c.lockDir); } catch {}
  return "fallback-removed";
}
function setup() {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "rel3-"));
  const lockDir = path.join(root, "risks.json.lock"); fs.mkdirSync(lockDir);
  const marker = "owner-1-0123456789abcdef"; fs.closeSync(fs.openSync(path.join(lockDir, marker), "wx"));
  return { root, c: { lockDir, marker, origin: 0 } };
}
for (const m12 of [false, true]) {
  // T21 (e)(iii)
  { const { root, c } = setup(); let clock = 0, calls = 0;
    const budgetLeft = () => clock - c.origin < 5000 - 1000;
    const io = { rename: (p, q) => { calls++; if (calls === 1) { clock += 4500; const e = new Error("EPERM"); e.code = "EPERM"; throw e; } fs.renameSync(p, q); }, rmdir: (p) => fs.rmdirSync(p) };
    const r = releaseOwnership(c, budgetLeft, m12, io);
    console.log(JSON.stringify({ fixture: "T21 (e)(iii)", variant: m12 ? "M12" : "as specified", result: r, renameCalls: calls, dirStays: fs.existsSync(c.lockDir) }));
    fs.rmSync(root, { recursive: true, force: true }); }
  // U9 refusals
  for (const kind of ["foreign marker", "budget spent"]) { const { root, c } = setup(); let calls = 0;
    if (kind === "foreign marker") { fs.unlinkSync(path.join(c.lockDir, c.marker)); fs.writeFileSync(path.join(c.lockDir, "owner-2-fedcba9876543210"), ""); }
    const budgetLeft = () => kind !== "budget spent";
    const io = { rename: (p, q) => { calls++; fs.renameSync(p, q); }, rmdir: (p) => fs.rmdirSync(p) };
    const r = releaseOwnership(c, budgetLeft, m12, io);
    console.log(JSON.stringify({ fixture: `U9 ${kind}`, variant: m12 ? "M12" : "as specified", result: r, renameCalls: calls, dirStays: fs.existsSync(c.lockDir), entries: fs.existsSync(c.lockDir) ? fs.readdirSync(c.lockDir) : null }));
    fs.rmSync(root, { recursive: true, force: true }); }
}
```

Output:

```
{"fixture":"T21 (e)(iii)","variant":"as specified","result":"guard-fail-end","renameCalls":1,"dirStays":true}
{"fixture":"U9 foreign marker","variant":"as specified","result":"guard-fail-end","renameCalls":0,"dirStays":true,"entries":["owner-2-fedcba9876543210"]}
{"fixture":"U9 budget spent","variant":"as specified","result":"guard-fail-end","renameCalls":0,"dirStays":true,"entries":["owner-1-0123456789abcdef"]}
{"fixture":"T21 (e)(iii)","variant":"M12","result":"fallback-guard-fail-end","renameCalls":1,"dirStays":true}
{"fixture":"U9 foreign marker","variant":"M12","result":"fallback-guard-fail-end","renameCalls":0,"dirStays":true,"entries":["owner-2-fedcba9876543210"]}
{"fixture":"U9 budget spent","variant":"M12","result":"fallback-guard-fail-end","renameCalls":0,"dirStays":true,"entries":["owner-1-0123456789abcdef"]}
```

---

_This verdict is binding. Implementation may NOT proceed without modification._
