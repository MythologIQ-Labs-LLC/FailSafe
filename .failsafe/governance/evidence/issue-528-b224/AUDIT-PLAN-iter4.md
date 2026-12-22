# AUDIT REPORT

**Tribunal Date**: 2026-12-22T18:42:43Z
**Target**: `.failsafe/governance/plans/plan-528-b224-stale-lock-recovery.md` (iteration 4)
**Plan sha256**: `c3d0c688f3be8a8d857a2ef5b011229e911213b344d94165968ba6008744a04d` (committed LF blob at `20510ae1`; working copy checked equal before hashing)
**Supersedes**: iteration 3, sha256 `06ba62f694ae59b2168337a2edcac4e71a0525022189caa5ab7c192805060d42` (VETO, ledger #1158)
**Session**: `2026-12-22T0233-5953d6`
**Risk Grade**: L2
**Auditor**: The QoreLogic Judge (fresh-context independent AI re-run under owner authorization 14; no human reviewed this gate)
**Host**: Windows 11 x64, Node v24.19.0, worktree `<WT>` at `fix/528-b224-stale-lock-recovery` HEAD `20510ae1`; probes in `<TEMP>/claude/s/.../scratchpad/r528/rerun-iter4/`

---

## VERDICT: PASS

---

### Executive Summary

Iteration 4 keeps iteration 3's protocol: unique marker ownership, a reap that rests on names and on `rmdir` refusing a non-empty directory, and release by tombstone rename with a fallback. The one protocol edit is LD7's release loop. It now has a single guard site that runs before each of the three rename attempts and before the fallback, and a failed guard ends the release at any slot. The behaviour is the same as iteration 3's. Only the place where a mutant acts changes.

Both grounds of the iteration-3 report on record are resolved.

- **V1 (M8 survives U14; carries forward #1156 V1)**: M8 now removes only the step-1 `lstat`. U14 (i) asserts that `readdirSync` of the lock path is never called, and the new U14 (ii) uses a link to a fresh directory and expects `ENOTDIR`. Both fail under M8 (probe).
- **V2 (M12 cannot be killed)**: with one guard site, M12 reaches an unguarded fallback. T21 (e)(ii), T21 (e)(iii) and U9's budget case all fail under it (probe). The fallback slot's guard is split out as M13, which U13 (vi) kills.

The original iteration-3 grounds kept in that report's comparison section are also addressed:

- V11.1 (stranded claimer markers in tombstones) is disclosed in LD7 step 3, LD13 rows 1 and 6 and the boundaries. Phase 3 now counts and lists leftover tombstones with `qual/harness-qual.cjs` and requires `tombstonesForeign` 0.
- V11.2 is resolved: LD11 (d) adds the fallback's single `rmdir` as a mixed-version path.

My own transcription of LD4-LD7 confirmed that the correct design passes every named row. Each of the ten mutants I probed (M4, M6, M8, M11-M17) fails every row named for it. The planner's model (`iter4-probes/model.cjs`) also re-ran with exit 0. D4's "named test at the named assertion" can be met for M1-M17 (M1, M5 and M7 by walk). No violation was found.

### Audit Results

#### Security Pass

**Result**: PASS
The design has no auth paths, credentials, placeholder logic or disabled checks. It has no `TODO`, `NotImplemented` or hardcoded allow/deny. Link handling is explicit in LD4 steps 2 and 5, LD5 steps 1, 4 and 5, LD6, U3, U8, U14 and U16 (b)/(c). The two one-call link gaps are stated, bounded and accepted: LD4 V8 on the claim side and LD5 on the reap side. Each needs an actor that can already write the store folder.

#### Ghost UI Pass

**Result**: PASS (not applicable)
No UI surface.

#### Section 4 Razor Pass

**Result**: PASS

| Check | Limit | Blueprint Proposes | Status |
| --- | --- | --- | --- |
| Max function lines | 40 | `waitForLock` is 37 lines at baseline (verified, lines 137-173) and is changed in place. New functions are specified at <= 40. LD7 is split into `renameAway`, `fallbackRemove`, `removeTombstone` and a shared `retryTransient` | OK |
| Max file lines | 250 | `lockOwnership.ts`, `staleLockReap.ts` and `crossProcessLock.ts` (232 at baseline, verified) are each <= 250. `riskStoreChild.ts` is 157 (verified) + about 25. The over-limit test files `RiskStore.test.ts` (608) and `lockQueue.test.ts` (274) are named and edited only in place | OK |
| Max nesting depth | 3 | stated <= 3 | OK |
| Nested ternaries | 0 | 0 | OK |

#### Dependency Pass

**Result**: PASS
No new dependency. proper-lockfile 4.1.2 is in the baseline lockfile, and the installed copy matches the cited lines (lockfile.js 37, 56, 73, 90, 129, 219, 220, 335; adapter.js 6).

#### Orphan Pass

**Result**: PASS
`crossProcessLock.ts` imports `lockOwnership.ts` and `staleLockReap.ts`. `riskStoreChild.ts` imports `staleRecoveryGates.ts`. The extension-host glob `**/*.test.js` (`src/test/suite/index.ts` line 20) picks up the new test files. `qual/harness-qual.cjs` is an evidence script that a Phase 3 CI command runs.

#### Macro-Level Architecture Pass

**Result**: PASS
The protocol is unchanged from iteration 3, whose adversarial walk found no fixed-build double hold. The single-guard-site loop keeps iteration 3's behaviour. Mixed-version exposure is scoped out and recorded in LD11 (a)-(d), and D1 is scoped to match.

### Evidence verified

- Plan bytes: the working copy sha256 equals the `20510ae1` blob, `c3d0c688...`.
- Grep citations reproduce at `d06c666b` or in the installed proper-lockfile. Spot-checked again this iteration: crossProcessLock.ts 58, 60, 150-151, 220; RiskStore.test.ts 250, 258, 271, 398, 444/459/480, 446/462/483; lockfile.js 219, 335. `crossProcessLock.ts` has 232 lines and `riskStoreChild.ts` 157. T21 (e)(i)-(iii) were read at RiskStore.test.ts 442-492. The in-place seam edit maps line for line: the pass-throughs at 448, 463, 471 and 484, and the first-call removal at 466.
- T21 (e)(iii) patches every `rmdirSync` (after the edit, every `renameSync`) of the lock path to throw EPERM. Under M6, that gives three rename calls and then an unguarded fallback, so the plan's "`calls` is 3" holds. Under M12, the first slot-2 guard fails on budget (4500 >= 4000) and the fallback removes the directory, while `calls` stays 1. The `existsSync` assertion then fails, as the plan says.
- `lockQueue.test.ts` has no stale lock-directory fixture: line 78 ages a queue ticket, not the lock. That supports the plan's claim that no marker can be stranded in a tombstone in R1-R9 and A4.
- Planner's model, re-run (`node iter4-probes/model.cjs`): exit 0. All 26 rows pass on the correct transcription, and `everyNamedFails` is true for all 14 modelled mutants.
- Independent probe `probe-iter4.cjs` (appendix). It is my own transcription of LD4, LD5, LD6 and LD7 (iteration 4) on real NTFS, with swaps made through captured real functions. The as-specified build passes all 13 rows probed. Each mutant fails every row named for it:

  | Mutant | Row | Result |
  | --- | --- | --- |
  | M4 | U8 (marker unlinked) | owned true |
  | M4 | T21 (e)(ii) | calls 2, replacement gone |
  | M6 | T21 (e)(ii) | calls 2 |
  | M6 | T21 (e)(iii) | calls 3, directory gone |
  | M8 | U14 (i) | `readdirSync` of the lock path called once |
  | M8 | U14 (ii) | `ELOCKED` |
  | M11 | U16 (b) | outside file removed |
  | M12 | T21 (e)(ii) | replacement removed |
  | M12 | T21 (e)(iii) | directory removed |
  | M12 | U9 budget case | directory and marker removed |
  | M13 | U13 (vi) | `rmdirSync` called once, directory and marker removed |
  | M14 | U3 (i) link case | outside mtime changed |
  | M15 | U3 (ii) | claim non-null |
  | M16 | U8 link case | owned true |
  | M17 | U16 (c) | `ELOCKED`, link removed |

  U9's foreign-marker case is not named for M12 and correctly is not: the fallback's `rmdir` meets the foreign marker and gets ENOTEMPTY.

### Adversarial walk (no violation)

- **LD7 single guard site**: there are slots 1-3 (guard, then rename) and slot 4 (guard, then fallback), and a failed guard at any slot ends the release. This is the same as iteration 3's "step-1 guard plus fallback guard". M12 ("failed guard leads into the fallback", with the fallback action itself unguarded) is now a real mutation, distinct from M13 (the slot-4 guard removed) and from M6 (guards removed after slot 1). U13 (vi) gives every rename a passing guard, then spends the budget on the third attempt, so it decides the slot-4 guard alone.
- **Guard-layer split**: each two-layer guard is split so that each layer has its own decisive row:
  - LD4 steps 2 and 5: M14 is decided by U3 (i) via the outside mtime, and M15 by U3 (ii).
  - LD6 real directory and marker: M16 is decided by U8's link case, and M4 by U8's unlinked case.
  - LD5 steps 1, 4 and 5: M8 is decided by U14 (i)/(ii), M11 by U16 (b), and M17 by U16 (c).

  U16 (c) discriminates M17 only on Windows. On POSIX, `rmdir` of a symlink fails with ENOTDIR, which step 5 returns as is. The plan states this, and D4's mutation evidence is Windows.
- **Walked mutants**:
  - M1 (two-layer, `marked` kills `refuseRemoval` alone): closed at #1158.
  - M5: without `clearLibraryState`, `locks[file]` persists, because nothing calls `unlockSync` any more. U10 asserts that no `getLocks()` entry remains.
  - M7: an origin read after the marker gives an elapsed time of 600 < 4000 in U12, so `lost()` is not thrown.

  All three walks hold.
- **Tombstone content (original V11.1)**: a fixed-build claimer's marker reaches a held directory only after that claimer's own fresh directory was removed. Without stale recovery, the only removers are a holder's guarded rename of its own directory and the single fallback `rmdir` of its own emptied directory, so a stranded marker needs a reap somewhere in the chain. The disclosure (LD7 step 3) and the Phase 3 acceptance (leftover tombstones counted, `tombstonesForeign` 0) match that.
- **Phase 1 staging, LD10 margin, LD12, regression rows**: unchanged from iteration 3, and still sound.

### Violations Found

None.

### Non-blocking observations

- **Traceability**: the iteration-4 resolution map cites the original #1158 numbering (V10, V11). It does not name the on-record iteration-3 grounds (V1, V2) or the carried-forward #1156 V1. The substance of each is resolved (V10's M8 row = on-record V1 and #1156 V1; V10's M12 row = on-record V2). The on-record iteration-3 remediation item 1 asked for #1156 V1 to be addressed "explicitly in the resolution map". The plan was written before the re-run reports existed. The implement record should carry an explicit mapping.
- The resolution map refers to a "Guard layers" table. No table has that title. The mutation table's column "Guard layer removed (only this one)" serves that role.
- **Carried from the on-record iteration-3 report, still not taken up**:
  - LD9 says the `waitForLock` loop "changes only" the line-151 check, but line 150 (`tryLock(file, opts)` to `attempt(...)`) also changes.
  - A claim that fails before writing a marker leaves a future-dated empty directory. It can block for up to about `staleMs` + 1 s, which is a fail-closed refusal.
  - U9's fixture says "both markers", where only the foreign marker remains.
  - `gateTimeouts` is non-empty by design in green Phase 1 rounds.
- The U3 (i) mtime assertion and U16 (c) are file-system-behaviour rows. NTFS behaviour was confirmed by the probe. U3 (i) also holds on POSIX by directory-mtime semantics. U16 (c) is Windows-only, as stated.
- Q1 (Linux), Q2/LD11 (mixed versions) and Q3 (no research gate) are properly disclosed and do not block.

### Iteration-3 grounds (on record, #1158) and carried grounds

| Ground | Status in iteration 4 |
| --- | --- |
| On record V1: M8 survives U14 (carries forward #1156 V1) | **Resolved.** M8 is now step 1 only. U14 (i) adds the no-`readdirSync` assertion and U14 (ii) the fresh-link fixture. LD13 row 9 lists the step-1 `lstat`. Probe: M8 fails both rows |
| On record V2: M12 cannot be killed | **Resolved.** The single guard site makes M12's fallback unguarded. T21 (e)(ii), T21 (e)(iii) and U9's budget case fail under it. M13 and U13 (vi) cover the fallback slot's guard. Probe confirmed |
| Original V11.1 (kept in the on-record comparison): stranded claimer marker in a tombstone | **Resolved.** Disclosed in LD7 step 3, LD13 rows 1 and 6 and the boundaries (P11). Phase 3 counts leftovers through `qual/harness-qual.cjs` and requires `tombstonesForeign` 0 |
| Original V11.2: LD11 omits the fallback `rmdir` | **Resolved.** LD11 (d) adds it (P11 four-call sequence) |
| Original observations: taken tombstone name; U11 on Linux; swaps inside patches | **Resolved.** LD7 step 1 states the Windows EPERM and file-replacement behaviour. U11 asserts the outcome only. A test-construction rule is added |
| Iteration-2 grounds (original V7-V9) and iteration-1 grounds | Still hold. The protocol is unchanged from iteration 3 |

### Required Remediation

None. Implementation may proceed, subject to D4's implement-time evidence. Every kill must be repeated on the real code.

## Comparison with original iteration-4 audit (949755a9)

This section was written after this report's verdict and findings were drafted (draft kept at `<TEMP>/claude/s/.../scratchpad/r528/rerun-iter4/DRAFT-AUDIT-PLAN-iter4.md`). Until then the original report was not read. The findings above were not changed to match it.

- **Original verdict**: PASS, L2, no violations.
- **This re-run's verdict**: PASS, L2, no violations.
- **Verdicts equal**: yes. **Risk grade equal**: yes (L2).

Findings in both:
- The LD7 single-guard-site loop runs the same guards, in the same order, as iteration 3. Only the place where M12 and M13 act changes. Neither audit found a fixed-build double hold or a live-lock removal.
- M8 is killed by U14 (i), where `readdirSync` of the lock path is called, and by U14 (ii), which returns `ELOCKED`.
- M12 is killed by T21 (e)(ii), T21 (e)(iii) and U9's budget case.
- M13 is killed by U13 (vi).
- M14, M15, M16 and M17 are killed by U3 (i) (outside mtime), U3 (ii), U8's link case and U16 (c), the last on Windows.
- M4, M6 and M11 are killed at their named rows.
- The correct transcription passes every named row. The planner's `model.cjs` re-runs with exit 0.
- M1 holds by walk.
- D4 is achievable as written.
- V11 is resolved: the tombstone disclosures (LD7 step 3, LD13 rows 1 and 6, the boundaries), the Phase 3 `tombstonesForeign` criterion with `qual/harness-qual.cjs`, and LD11 (d).
- Linux is not claimed as observed.
- The Razor is feasible. Security, Ghost UI, Dependency and Orphan pass.
- Observations: the "Guard layers" table the resolution map refers to does not exist under that title. U9's "both markers" wording is inaccurate.

Findings only in the original:
- Step 0 / preflight: the qor-logic plan lints (rc 0), `audit_risk_score` (`option_b_required`, `high-citation-surface`), `governance_health`, the prompt-injection canaries and a check that no `max-len` or `one-var` ESLint rule blocks the in-place edits at lines 459 and 466. This re-run did not run the lints.
- The original modelled M5 (with the real proper-lockfile `getLocks()`), M7 (with the seam clock), M3, M9, M10 and U10/U12 in its own model. It also reproduced P11 (f0, f1, f2, the taken names and LD11 (d)). This re-run walked M5 and M7, relied on the planner's model for M2, M3, M9 and M10, and did not re-run P11.
- The original wrote Razor line estimates for `claimOwnership`, `releaseOwnership` and the reap steps.
- The original made a ledger-chain check at audit start.
- Observations:
  - Three POSIX statements (U11, U16 (c) and the U11 resolution-map row) lack an "inference" label.
  - The boundaries' stall residual also covers a stall between a release slot's guard and its rename.
- It included a process-pattern advisory.

Findings only in this re-run:
- The traceability observation. The iteration-4 resolution map cites the original #1158 numbering (V10, V11). It does not name the on-record iteration-3 grounds (V1, V2) or the carried-forward #1156 V1, which the on-record remediation item 1 asked for. Each is substantively resolved.
- This re-run carries forward the on-record iteration-3 observations that were not taken up:
  - the LD9 line-150 wording;
  - a no-marker claim failure leaves a future-dated empty directory;
  - `gateTimeouts` is non-empty in green rounds.
- This re-run checked `lockQueue.test.ts` for stale lock fixtures (none) in support of the plan's "no marker stranded" claim for R1-R9 and A4.
- U9's foreign-marker case is correctly not named for M12: the fallback `rmdir` gets ENOTEMPTY.

## Oversight

This report is a fresh-context independent AI Judge re-run, ordered by owner authorization 14 (`<TEMP>/.../OWNER-AUTHORIZATION-14.md`, sha256 `4461ee2ed09fb973f8e68d425cc74b766a206e57af3e8dcf97042a3a09470dde`). That authorization directs the re-run with sanitized host paths and forbids fabricating or altering audit outcomes.

The audit gate records `human_oversight: override` under owner authorization 11 (`.failsafe/governance/evidence/issue-528-b224/OWNER-OVERRIDE-AUTHORIZATION-11.md`, sha256 `df32043f086e7e928a71a5be316014bdc3e5d7d1973ec4171cbf4e3321de527c`), scoped to the #528 B224 audit and seal gates only. "Override" means no human reviewed this gate. The verdict is the AI Judge's. The override records attribution only and softens no finding.

## Appendix: probe (run from `<TEMP>/claude/s/.../scratchpad/r528/rerun-iter4/`)

`probe-iter4.cjs` (no arguments; exit 0):

```js
// Independent probe (re-run Judge, plan iteration 4). Own transcription of LD4 (claim), LD5 (reap),
// LD6 (isOwned) and LD7 (release, one guard site) as written in plan sha c3d0c688..., with mutants
// M4, M6, M8, M11, M12, M13, M14, M15, M16, M17 applied one at a time, on the fixtures the plan names.
// Real NTFS operations; swaps use captured real functions only. Prints one JSON line per (row, variant).
"use strict";
const fs = require("fs"), os = require("os"), path = require("path");
const R = { lstat: fs.lstatSync, stat: fs.statSync, readdir: fs.readdirSync, unlink: fs.unlinkSync, rmdir: fs.rmdirSync,
  rename: fs.renameSync, mkdir: fs.mkdirSync, open: fs.openSync, close: fs.closeSync, symlink: fs.symlinkSync };
const MARKER = /^owner-\d+-[0-9a-f]{16}$/;
const TRANSIENT = new Set(["EPERM", "EACCES", "EBUSY"]);
const code = (e) => (e && e.code) || "UNKNOWN";
const err = (c) => Object.assign(new Error(c), { code: c });
let M = ""; // active mutant
const io = { lstat: (p) => R.lstat(p), stat: (p) => R.stat(p), readdir: (p) => R.readdir(p), unlink: (p) => R.unlink(p),
  rmdir: (p) => R.rmdir(p), rename: (a, b) => R.rename(a, b), open: (p, f) => R.open(p, f) };
const isRealDir = (p) => { try { const s = io.lstat(p); return s.isDirectory() && !s.isSymbolicLink(); } catch { return false; } };
const dropLink = (p) => { try { R.unlink(p); } catch { R.rmdir(p); } };
const exists = (p) => { try { R.lstat(p); return true; } catch { return false; } };

function discard(lockDir, marker) {
  for (let a = 1; a <= 3; a++) { try { io.unlink(path.join(lockDir, marker)); return true; } catch (e) { if (code(e) === "ENOENT") return true; if (!TRANSIENT.has(code(e))) return false; } }
  return false;
}
function claim(lockDir, now, marker = "owner-7-00112233aabbccdd") {
  const origin = now();
  if (M !== "M14" && !isRealDir(lockDir)) return null;                                   // step 2
  try { R.close(io.open(path.join(lockDir, marker), "wx")); } catch { return null; }     // step 3
  let names; try { names = io.readdir(lockDir); } catch { discard(lockDir, marker); return null; }
  if (!(names.length === 1 && names[0] === marker)) { discard(lockDir, marker); return null; } // step 4
  if (M !== "M15" && !isRealDir(lockDir)) { discard(lockDir, marker); return null; }    // step 5
  return { lockDir, marker, origin };
}
function isOwned(c) {
  try { if (M !== "M16" && !isRealDir(c.lockDir)) return false; if (M === "M4") return isRealDir(c.lockDir); return io.lstat(path.join(c.lockDir, c.marker)).isFile(); } catch { return false; }
}
function reap(lockDir, staleMs) {
  let st; try { st = M === "M8" ? io.stat(lockDir) : io.lstat(lockDir); } catch (e) { return code(e) === "ENOENT" ? "ELOCKED" : code(e); }
  if (st.isSymbolicLink() || !st.isDirectory()) return "ENOTDIR";
  if (!(st.mtimeMs < Date.now() - staleMs)) return "ELOCKED";
  let names; try { names = io.readdir(lockDir); } catch (e) { return code(e) === "ENOENT" ? "ELOCKED" : code(e); }
  if (names.some((n) => !MARKER.test(n))) return "ENOTEMPTY";
  for (const n of names) { let m; try { m = io.lstat(path.join(lockDir, n)); } catch (e) { if (code(e) === "ENOENT") continue; return code(e); }
    if (!m.isFile()) return "ENOTEMPTY"; if (!(m.mtimeMs < Date.now() - staleMs)) return "ELOCKED"; }
  for (const n of names) {
    if (M !== "M11" && !isRealDir(lockDir)) return exists(lockDir) ? "ENOTDIR" : "ELOCKED";
    try { io.unlink(path.join(lockDir, n)); } catch (e) { if (code(e) !== "ENOENT") return code(e); }
  }
  if (M !== "M17" && !isRealDir(lockDir)) return exists(lockDir) ? "ENOTDIR" : "ELOCKED";
  try { io.rmdir(lockDir); } catch (e) { const c = code(e); if (!["ENOENT", "ENOTEMPTY"].includes(c)) return c; }
  return "ELOCKED";
}
function fallback(c) {
  if (!discard(c.lockDir, c.marker)) return "left-marked";
  try { io.rmdir(c.lockDir); return "fallback-removed"; } catch (e) { return code(e) === "ENOENT" ? "fallback-removed" : "left-empty"; }
}
function cleanup(t, marker) {
  try { io.unlink(path.join(t, marker)); } catch (e) { if (code(e) !== "ENOENT") return "tomb-left"; }
  for (let a = 1; a <= 3; a++) { try { io.rmdir(t); return "renamed"; } catch (e) { if (code(e) === "ENOENT") return "renamed"; } }
  return "tomb-left";
}
function release(c, budgetLeft) {
  const guard = () => budgetLeft() && isOwned(c);
  const tomb = `${c.lockDir}.${c.marker}`;
  for (let slot = 1; slot <= 4; slot++) {
    const guarded = M === "M6" ? slot === 1 : M === "M13" ? slot <= 3 : true;
    if (guarded && !guard()) { if (M === "M12") return "M12->" + fallback(c); return "guard-fail-end"; }
    if (slot === 4) return fallback(c);
    try { io.rename(c.lockDir, tomb); return cleanup(tomb, c.marker); }
    catch (e) { if (code(e) === "ENOENT") return "enoent-end"; if (!TRANSIENT.has(code(e))) return "left"; }
  }
}
// ---------- fixtures ----------
function root() { return fs.mkdtempSync(path.join(os.tmpdir(), "j4-")); }
const old = () => new Date(Date.now() - 60000);
function held(r) { const lockDir = path.join(r, "risks.json.lock"); R.mkdir(lockDir); let t = 0; const c = claim(lockDir, () => t); return { lockDir, c }; }
const rows = {
  "U3 (i) link: outside mtime unchanged": () => { const r = root(); const out = path.join(r, "out"); R.mkdir(out); const o = old(); fs.utimesSync(out, o, o);
    const before = R.lstat(out).mtimeMs; const lockDir = path.join(r, "risks.json.lock"); R.symlink(out, lockDir, "junction");
    const c = claim(lockDir, () => 0); const res = { claimNull: c === null, outsideEmpty: R.readdir(out).length === 0, mtimeUnchanged: R.lstat(out).mtimeMs === before };
    R.unlink(lockDir); return [r, res, res.claimNull && res.outsideEmpty && res.mtimeUnchanged]; },
  "U3 (ii) link swapped after step 2": () => { const r = root(); const out = path.join(r, "out"); R.mkdir(out); const lockDir = path.join(r, "risks.json.lock"); R.mkdir(lockDir);
    let n = 0; io.lstat = (p) => { const s = R.lstat(p); if (p === lockDir && ++n === 1) { R.rmdir(lockDir); R.symlink(out, lockDir, "junction"); } return s; };
    const c = claim(lockDir, () => 0); io.lstat = (p) => R.lstat(p); const res = { claimNull: c === null, outsideEmpty: R.readdir(out).length === 0 };
    dropLink(lockDir); return [r, res, res.claimNull && res.outsideEmpty]; },
  "U8 marker unlinked": () => { const r = root(); const { lockDir, c } = held(r); R.unlink(path.join(lockDir, c.marker)); const o = isOwned(c); return [r, { owned: o }, o === false]; },
  "U8 link holding the marker": () => { const r = root(); const { lockDir, c } = held(r); const out = path.join(r, "moved"); R.rename(lockDir, out); R.symlink(out, lockDir, "junction");
    const o = isOwned(c); R.unlink(lockDir); return [r, { owned: o }, o === false]; },
  "U9 budget spent": () => { const r = root(); const { lockDir, c } = held(r); let rn = 0; io.rename = (a, b) => { if (a === lockDir) rn++; return R.rename(a, b); };
    const out = release(c, () => false); io.rename = (a, b) => R.rename(a, b);
    const res = { out, renameCalls: rn, dir: exists(lockDir), marker: exists(path.join(lockDir, c.marker)) }; return [r, res, rn === 0 && res.dir && res.marker]; },
  "U9 foreign marker": () => { const r = root(); const { lockDir, c } = held(r); R.unlink(path.join(lockDir, c.marker)); fs.writeFileSync(path.join(lockDir, "owner-2-fedcba9876543210"), "");
    const out = release(c, () => true); const res = { out, dir: exists(lockDir), foreign: exists(path.join(lockDir, "owner-2-fedcba9876543210")) }; return [r, res, res.dir && res.foreign]; },
  "U13 (vi) fallback slot guard": () => { const r = root(); const { lockDir, c } = held(r); let rn = 0, rm = 0, spent = false;
    io.rename = (a, b) => { if (a === lockDir) { rn++; if (rn === 3) spent = true; throw err("EPERM"); } return R.rename(a, b); };
    io.rmdir = (p) => { if (p === lockDir) rm++; return R.rmdir(p); };
    const out = release(c, () => !spent); io.rename = (a, b) => R.rename(a, b); io.rmdir = (p) => R.rmdir(p);
    const res = { out, renameCalls: rn, rmdirCalls: rm, dir: exists(lockDir), marker: exists(path.join(lockDir, c.marker)) }; return [r, res, rn === 3 && rm === 0 && res.dir && res.marker]; },
  "T21 (e)(ii) release level": () => { const r = root(); const { lockDir, c } = held(r); let calls = 0, ino = 0n;
    io.rename = (a, b) => { if (a !== lockDir) return R.rename(a, b); calls++; if (calls === 1) { for (const n of R.readdir(a)) R.unlink(path.join(a, n)); R.rmdir(a); R.mkdir(lockDir); ino = R.lstat(lockDir, { bigint: true }).ino; throw err("EPERM"); } return R.rename(a, b); };
    const out = release(c, () => true); io.rename = (a, b) => R.rename(a, b);
    let same = false; try { same = R.lstat(lockDir, { bigint: true }).ino === ino; } catch {} const res = { out, calls, replacementSurvives: same }; return [r, res, calls === 1 && same]; },
  "T21 (e)(iii) release level": () => { const r = root(); const { lockDir, c } = held(r); let calls = 0, late = false;
    io.rename = (a, b) => { if (a !== lockDir) return R.rename(a, b); calls++; late = true; throw err("EPERM"); };
    const out = release(c, () => (late ? 4500 : 0) - c.origin < 4000); io.rename = (a, b) => R.rename(a, b);
    const res = { out, calls, dir: exists(lockDir) }; return [r, res, calls === 1 && res.dir]; },
  "U14 (i) link to stale outside": () => { const r = root(); const out = path.join(r, "out"); R.mkdir(out); const f = path.join(out, "owner-1-0123456789abcdef"); fs.writeFileSync(f, "");
    fs.utimesSync(f, old(), old()); fs.utimesSync(out, old(), old()); const lockDir = path.join(r, "risks.json.lock"); R.symlink(out, lockDir, "junction");
    let rd = 0; io.readdir = (p) => { if (p === lockDir) rd++; return R.readdir(p); }; const code_ = reap(lockDir, 5000); io.readdir = (p) => R.readdir(p);
    const res = { code: code_, readdirOfLockPath: rd, outsideFile: exists(f), link: R.lstat(lockDir).isSymbolicLink() }; R.unlink(lockDir);
    return [r, res, code_ === "ENOTDIR" && rd === 0 && res.outsideFile && res.link]; },
  "U14 (ii) link to fresh outside": () => { const r = root(); const out = path.join(r, "out"); R.mkdir(out); const lockDir = path.join(r, "risks.json.lock"); R.symlink(out, lockDir, "junction");
    const code_ = reap(lockDir, 5000); R.unlink(lockDir); return [r, { code: code_ }, code_ === "ENOTDIR"]; },
  "U16 (b) link swapped after listing": () => { const r = root(); const lockDir = path.join(r, "risks.json.lock"); R.mkdir(lockDir); const n = "owner-1-0123456789abcdef";
    fs.writeFileSync(path.join(lockDir, n), ""); fs.utimesSync(path.join(lockDir, n), old(), old()); fs.utimesSync(lockDir, old(), old());
    const out = path.join(r, "out"); R.mkdir(out); fs.writeFileSync(path.join(out, n), ""); fs.utimesSync(path.join(out, n), old(), old());
    io.readdir = (p) => { const l = R.readdir(p); if (p === lockDir) { io.readdir = (q) => R.readdir(q); R.unlink(path.join(lockDir, n)); R.rmdir(lockDir); R.symlink(out, lockDir, "junction"); } return l; };
    const code_ = reap(lockDir, 5000); io.readdir = (p) => R.readdir(p); const res = { code: code_, outsideFile: exists(path.join(out, n)), link: exists(lockDir) && R.lstat(lockDir).isSymbolicLink() };
    if (exists(lockDir)) R.unlink(lockDir); return [r, res, code_ === "ENOTDIR" && res.outsideFile && res.link]; },
  "U16 (c) link swapped after the unlink": () => { const r = root(); const lockDir = path.join(r, "risks.json.lock"); R.mkdir(lockDir); const n = "owner-1-0123456789abcdef";
    fs.writeFileSync(path.join(lockDir, n), ""); fs.utimesSync(path.join(lockDir, n), old(), old()); fs.utimesSync(lockDir, old(), old());
    const out = path.join(r, "out"); R.mkdir(out);
    io.unlink = (p) => { R.unlink(p); if (p === path.join(lockDir, n)) { io.unlink = (q) => R.unlink(q); R.rmdir(lockDir); R.symlink(out, lockDir, "junction"); } };
    const code_ = reap(lockDir, 5000); io.unlink = (p) => R.unlink(p); const res = { code: code_, link: exists(lockDir) && R.lstat(lockDir).isSymbolicLink() };
    if (exists(lockDir)) R.unlink(lockDir); return [r, res, code_ === "ENOTDIR" && res.link]; },
};
const named = { "": Object.keys(rows), M4: ["U8 marker unlinked", "T21 (e)(ii) release level"], M6: ["T21 (e)(ii) release level", "T21 (e)(iii) release level"],
  M8: ["U14 (i) link to stale outside", "U14 (ii) link to fresh outside"], M11: ["U16 (b) link swapped after listing"],
  M12: ["T21 (e)(iii) release level", "U9 budget spent", "T21 (e)(ii) release level"], M13: ["U13 (vi) fallback slot guard"],
  M14: ["U3 (i) link: outside mtime unchanged"], M15: ["U3 (ii) link swapped after step 2"], M16: ["U8 link holding the marker"],
  M17: ["U16 (c) link swapped after the unlink"] };
let ok = true;
for (const [m, list] of Object.entries(named)) {
  M = m;
  for (const row of (m === "" ? Object.keys(rows) : Object.keys(rows))) {
    const [r, res, pass] = rows[row]();
    fs.rmSync(r, { recursive: true, force: true });
    const isNamed = list.includes(row);
    if (m === "" && !pass) ok = false;
    if (m !== "" && isNamed && pass) ok = false;
    if (m === "" || isNamed || !pass) console.log(JSON.stringify({ variant: m || "as specified", row, named: m === "" ? undefined : isNamed, result: pass ? "pass" : "FAIL", res }));
  }
}
console.log(JSON.stringify({ summary: ok ? "correct passes every row; every listed mutant fails every row named for it" : "MISMATCH" }));
process.exit(ok ? 0 : 1);
```

Output:

```
{"variant":"as specified","row":"U3 (i) link: outside mtime unchanged","result":"pass","res":{"claimNull":true,"outsideEmpty":true,"mtimeUnchanged":true}}
{"variant":"as specified","row":"U3 (ii) link swapped after step 2","result":"pass","res":{"claimNull":true,"outsideEmpty":true}}
{"variant":"as specified","row":"U8 marker unlinked","result":"pass","res":{"owned":false}}
{"variant":"as specified","row":"U8 link holding the marker","result":"pass","res":{"owned":false}}
{"variant":"as specified","row":"U9 budget spent","result":"pass","res":{"out":"guard-fail-end","renameCalls":0,"dir":true,"marker":true}}
{"variant":"as specified","row":"U9 foreign marker","result":"pass","res":{"out":"guard-fail-end","dir":true,"foreign":true}}
{"variant":"as specified","row":"U13 (vi) fallback slot guard","result":"pass","res":{"out":"guard-fail-end","renameCalls":3,"rmdirCalls":0,"dir":true,"marker":true}}
{"variant":"as specified","row":"T21 (e)(ii) release level","result":"pass","res":{"out":"guard-fail-end","calls":1,"replacementSurvives":true}}
{"variant":"as specified","row":"T21 (e)(iii) release level","result":"pass","res":{"out":"guard-fail-end","calls":1,"dir":true}}
{"variant":"as specified","row":"U14 (i) link to stale outside","result":"pass","res":{"code":"ENOTDIR","readdirOfLockPath":0,"outsideFile":true,"link":true}}
{"variant":"as specified","row":"U14 (ii) link to fresh outside","result":"pass","res":{"code":"ENOTDIR"}}
{"variant":"as specified","row":"U16 (b) link swapped after listing","result":"pass","res":{"code":"ENOTDIR","outsideFile":true,"link":true}}
{"variant":"as specified","row":"U16 (c) link swapped after the unlink","result":"pass","res":{"code":"ENOTDIR","link":true}}
{"variant":"M4","row":"U8 marker unlinked","named":true,"result":"FAIL","res":{"owned":true}}
{"variant":"M4","row":"U9 foreign marker","named":false,"result":"FAIL","res":{"out":"tomb-left","dir":false,"foreign":false}}
{"variant":"M4","row":"T21 (e)(ii) release level","named":true,"result":"FAIL","res":{"out":"renamed","calls":2,"replacementSurvives":false}}
{"variant":"M6","row":"U13 (vi) fallback slot guard","named":false,"result":"FAIL","res":{"out":"fallback-removed","renameCalls":3,"rmdirCalls":1,"dir":false,"marker":false}}
{"variant":"M6","row":"T21 (e)(ii) release level","named":true,"result":"FAIL","res":{"out":"renamed","calls":2,"replacementSurvives":false}}
{"variant":"M6","row":"T21 (e)(iii) release level","named":true,"result":"FAIL","res":{"out":"fallback-removed","calls":3,"dir":false}}
{"variant":"M8","row":"U14 (i) link to stale outside","named":true,"result":"FAIL","res":{"code":"ENOTDIR","readdirOfLockPath":1,"outsideFile":true,"link":true}}
{"variant":"M8","row":"U14 (ii) link to fresh outside","named":true,"result":"FAIL","res":{"code":"ELOCKED"}}
{"variant":"M11","row":"U16 (b) link swapped after listing","named":true,"result":"FAIL","res":{"code":"ENOTDIR","outsideFile":false,"link":true}}
{"variant":"M12","row":"U9 budget spent","named":true,"result":"FAIL","res":{"out":"M12->fallback-removed","renameCalls":0,"dir":false,"marker":false}}
{"variant":"M12","row":"U13 (vi) fallback slot guard","named":false,"result":"FAIL","res":{"out":"M12->fallback-removed","renameCalls":3,"rmdirCalls":1,"dir":false,"marker":false}}
{"variant":"M12","row":"T21 (e)(ii) release level","named":true,"result":"FAIL","res":{"out":"M12->fallback-removed","calls":1,"replacementSurvives":false}}
{"variant":"M12","row":"T21 (e)(iii) release level","named":true,"result":"FAIL","res":{"out":"M12->fallback-removed","calls":1,"dir":false}}
{"variant":"M13","row":"U13 (vi) fallback slot guard","named":true,"result":"FAIL","res":{"out":"fallback-removed","renameCalls":3,"rmdirCalls":1,"dir":false,"marker":false}}
{"variant":"M14","row":"U3 (i) link: outside mtime unchanged","named":true,"result":"FAIL","res":{"claimNull":true,"outsideEmpty":true,"mtimeUnchanged":false}}
{"variant":"M15","row":"U3 (ii) link swapped after step 2","named":true,"result":"FAIL","res":{"claimNull":false,"outsideEmpty":false}}
{"variant":"M16","row":"U8 link holding the marker","named":true,"result":"FAIL","res":{"owned":true}}
{"variant":"M17","row":"U16 (c) link swapped after the unlink","named":true,"result":"FAIL","res":{"code":"ELOCKED","link":false}}
{"summary":"correct passes every row; every listed mutant fails every row named for it"}
```

---

_This verdict is binding. Implementation may proceed under the plan as audited (sha256 c3d0c688...); every M1-M17 kill must be repeated on the real code (D4)._
