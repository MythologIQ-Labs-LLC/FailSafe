# AUDIT REPORT

**Tribunal Date**: 2026-12-22T17:35:57Z
**Target**: `.failsafe/governance/plans/plan-528-b224-stale-lock-recovery.md` (iteration 1)
**Plan sha256**: `41558ecffea6278b9e7ac18bd121bdbd33436324798cc33be12d72fb9743babc` (committed LF blob at `0255714d`; working copy checked equal before hashing)
**Session**: `2026-12-22T0233-5953d6`
**Risk Grade**: L2
**Auditor**: The QoreLogic Judge (fresh-context independent AI re-run under owner authorization 14; no human reviewed this gate)
**Host**: Windows 11 x64, Node v24.19.0, worktree `<WT>` at `fix/528-b224-stale-lock-recovery` HEAD `0255714d`; probes in `<TEMP>/claude/s/.../scratchpad/r528/rerun-iter1/`

---

## VERDICT: VETO

---

### Executive Summary

The plan correctly identifies the B224 root cause (proper-lockfile 4.1.2 removes a stale lock by path with no ownership check) and every cited line was re-verified at `d06c666b`. The marker-claim protocol (LD4) and the refusal of proper-lockfile's removal (LD5) are sound in their acquisition half. The release half is not: LD6 makes the ownership predicate require the marker, and LD7 removes the marker and then runs the existing transient-retry loop, which checks that same predicate before every `rmdir`. Taken as written, every release leaves the lock directory behind, so the regression rows the plan promises "unchanged in assertions" (T21 (e)(i), T1, T1b) cannot pass, and the guard that would protect the post-unlink retries is left undefined. A probe reproduces this. The plan also leaves an undisclosed interaction with proper-lockfile's refresh timer and an unspecified error contract for transient Windows errors inside the new reap path. A locked decision that cannot be implemented as written mandates VETO.

### Audit Results

#### Security Pass

**Result**: PASS
No auth paths, credentials, placeholder logic or disabled checks. No `TODO`, `NotImplemented` or hardcoded allow/deny in the proposed design.

#### Ghost UI Pass

**Result**: PASS (not applicable)
No UI surface.

#### Section 4 Razor Pass

**Result**: PASS (with an accuracy note, V5)

| Check | Limit | Blueprint Proposes | Status |
| --- | --- | --- | --- |
| Max function lines | 40 | `waitForLock` 37 at baseline (verified lines 137-173), loop body unchanged; new functions specified at <= 40 | OK |
| Max file lines | 250 | `crossProcessLock.ts` 232 at baseline (verified); moves ~40 lines out to `lockOwnership.ts` | OK |
| Max nesting depth | 3 | stated <= 3 | OK |
| Nested ternaries | 0 | 0 | OK |

#### Dependency Pass

**Result**: PASS
No new dependency; proper-lockfile 4.1.2 verified in the baseline lockfile (`package-lock.json` line 7247) and its cited lines verified in the installed copy (`lockfile.js` 56, 73, 90, 219; `adapter.js` 6).

#### Orphan Pass

**Result**: PASS
`lockOwnership.ts` is imported by `crossProcessLock.ts`; `staleRecoveryGates.ts` by `riskStoreChild.ts`; the two new `*.test.ts` files are picked up by the extension-host glob `**/*.test.js` (`src/test/suite/index.ts` line 20) and claimed by `scripts/test-file-discovery.cjs`.

#### Macro-Level Architecture Pass

**Result**: FAIL
The ownership predicate (LD6) and the release procedure (LD7) contradict each other (V1). Consumer impact (LD8) is incomplete (V2). The reap path's error contract is undefined (V3).

### Evidence verified

- LD1-LD3, LD5, LD8, LD9 grep citations: all reproduced exactly at `d06c666b` (crossProcessLock.ts 126, 128, 183, 186, 206; RiskStore.ts 217, 220, 223; writeFileAtomic.ts 49, 53; nonceStore.ts 121; openhands-import.ts 191; file length 232).
- proper-lockfile sync adapter: `createSyncFs` wraps `fs[\`${method}Sync\`]` of the object passed, so a per-call `{ ...fs, rmdirSync: refuseRemoval }` does route `removeLock` into `refuseRemoval` (LD5 mechanism holds). The `onExit` hook also uses `options.fs.rmdirSync`, so it is refused too (consistent with the disclosed limitation).
- Branch diff `d06c666b..0255714d` touches no product source (plan commit only).

### Violations Found

Categories use the audit gate schema's closed enum: specification-drift (V1, V3, V4, V5) and infrastructure-mismatch (V2).

| ID | Category | Location | Description |
| --- | --- | --- | --- |
| V1 | specification-drift (LD6/LD7 contradiction) | Plan LD6, LD7; Phase 2 regression set | `isOwned` requires `lstat(lockDir/marker)` to be a regular file; `stillOurs = budgetLeft() && isOwned(claim)`. LD7 unlinks the marker and then removes the directory "with the existing transient-retry loop", which (baseline lines 213-232) calls `stillOurs()` before every `rmdir`. After the unlink, `stillOurs()` is false, so the loop logs "Left ... in place" and never removes the directory. If the order is reversed, `rmdir` fails ENOTEMPTY on every attempt. Either way every release leaves the lock behind, and the next acquirer waits `staleMs`. Probe `probe-ld7.cjs`: "attempt 1: guard false -> left risks.json.lock in place" (reading A); "attempt 1-3: ENOTEMPTY" (reading B). This contradicts the regression rows the plan holds unchanged: T21 (e)(i) asserts the lock is gone and the next acquire is immediate; T1/T1b (300 and 200 back-to-back mutates) would serialize on 5 s stale waits. Making it work requires a different guard for the post-unlink `rmdir` retries, which the plan does not define. The only remaining identity fields (dev, ino, birthtimeNs) are the ones LD6 itself says need the marker as protection against Linux inode reuse, and T21 (e)(ii) (directory replaced between retries) depends on that guard. |
| V2 | infrastructure-mismatch (undisclosed consumer behaviour) | Plan LD6, LD8 | proper-lockfile's refresh timer (`updateLock`, lockfile.js 99-170) compares the directory mtime with the mtime it recorded at acquire. The marker write changes the directory mtime (it also moves it back from the probe's future-rounded value), so the first refresh tick declares the lock compromised: `onCompromised` fires, `locks[file]` is deleted, and the later `clearLibraryState` gets ENOTACQUIRED and logs a warning. Probe `probe-refresh.cjs`: "dir mtime changed by marker write: true", "onCompromised events after 1.5 s async hold: [ECOMPROMISED ...]", "unlockSync threw ENOTACQUIRED". Synchronous holders never reach a tick, but the OpenHands import holds the lock across `await deps.keys.readUnderLock()` (openhands-import.ts 191-197; staleMs 30000, tick 15 s). LD8 states that consumers are unchanged without this analysis, and no test or disclosure covers it. |
| V3 | specification-drift (undefined error contract) | Plan LD5 (a)/(b), LD7 | `reapStale` specifies only ENOENT/ENOTEMPTY handling. EPERM, EACCES and EBUSY from `readdirSync`, `lstatSync`, `unlinkSync` or `rmdirSync` are not specified. These are routine on Windows (scanner handles), and the existing code treats them as contention (`TRANSIENT`, crossProcessLock.ts 57). As planned they would escape `acquireFileLock` as raw, untyped errors instead of the store's LOCK_* errors. The same gap applies to the marker `unlinkSync` in LD7 release. No unit test covers it. |
| V4 | specification-drift (consistency) | Plan Phase 2 "Mutation checks" vs DoD D4 | Five mutations are defined (M1-M5), but D4 requires only "M1-M4 each failing the named test". M5 (no `clearLibraryState` after a failed claim) is the only check on the proper-lockfile state leak and is dropped from the acceptance criteria. |
| V5 | specification-drift (accuracy) | Plan LD9 | "every touched file stays at most 250 lines": `RiskStore.test.ts`, a touched file, is already 608 lines. The edit is three lines and the file was oversized before, but the stated claim is false as written. |

### Non-blocking confirmations

- LD4 claim exclusivity holds: two claimers cannot both see a sole marker, a marked directory cannot be `rmdir`ed, and a blind `rmdir` in LD5 (a) can only hit an unmarked fresh directory, which turns into a failed claim and a retry.
- The Phase 1 forced interleaving still stages the race after the fix. B's first patched removal is `unlinkSync(M0)` in `reapStale`, and its subsequent `rmdirSync(lockDir)` lands on A's fresh directory. Neither child is ticketed on its first attempt (`lockQueue.mayAttempt`, line 79), so both reach removal. The gate timeouts (2 x 1000 ms) fit inside the default 4000 ms budget.
- Q1 (Linux evidence) and Q2 (mixed versions) are properly disclosed. On Q3: the independent reproduction (forced interleaving 120/120 and 119/120 losses) is sufficient research grounding, and this finding does not block.

### Required Remediation

1. V1: Respecify LD7 so that the marker unlink and the directory removal have one guard that can be implemented, with every retry still guarded. Define the predicate used after the marker is gone and show why it is safe against directory replacement, including Linux inode reuse. Add a unit test (U9 extension or new) that the owned release removes the directory under a transient EPERM, and confirm T21 (e)(i)/(ii) and T1 stay unchanged.
2. V2: Analyse the refresh-timer interaction. Either keep proper-lockfile's recorded mtime consistent (for example, by disabling or neutralising the refresh), or disclose and test the compromised path, including the OpenHands async hold. Update LD8 accordingly.
3. V3: Specify how `reapStale`, `claimOwnership` and `releaseOwnership` handle EPERM/EACCES/EBUSY (contention or bounded retry, never a raw throw), and add a unit test.
4. V4: Add M5 to D4.
5. V5: Correct the LD9 claim, scoping it to product files or naming the pre-existing test file exception.

## Comparison with original iteration-1 audit (dd85e468)

This section was written after this report's verdict and findings were drafted. Until then, the original report was not read. The findings above were not changed to match it.

- **Original verdict**: VETO, L2 (six grounds V1-V6; categories specification-drift, infrastructure-mismatch, coverage-gap).
- **This re-run's verdict**: VETO, L2 (five grounds V1-V5 above).
- **Verdicts equal**: yes. **Risk grade equal**: yes (L2).

Findings in both (numbered as this report / original):
- V1 / V1: LD7's release cannot remove the directory, because `stillOurs` needs the marker LD7 has just unlinked. T21 (e)(i) would fail, and the post-unlink guard is undefined.
- V4 / V1 (second half): D4 lists M1-M4 while the plan defines and relies on M5.
- V3 / V2 (part): the error mapping for non-ENOENT errors from `reapStale` (and from the LD7 unlink) is unspecified on Windows, so errors can escape as raw, untyped exceptions.
- V2 / confirmation (not a ground): proper-lockfile's refresh timer calls `onCompromised` after the marker write changes the directory mtime, and the OpenHands import holds across an `await`. Both reports find this undisclosed. The original rated it harmless and non-blocking; this re-run lists it as a violation because LD8 asserts that consumers are unchanged without the analysis.

Findings only in the original:
- V2 (main part): on Windows, `rmdir` returns ENOTEMPTY after a marker unlink while another handle is open (reproduced there), and LD7 does not retry ENOTEMPTY. This re-run did not probe open-handle semantics.
- V3: `reapStale` link and junction handling is undefined; `readdirSync` follows junctions, and a path-based unlink could reach outside the workspace.
- V4: Q2's mixed-version safety claim is false: a fixed build's marker can land in an old build's replacement directory. D1 is not scoped by version.
- V5: the 1000 ms margin shrinks by the claim latency, and the marker write cancels the probe's future-dated mtime.
- V6: after Phase 2, the two-process test runs only on a marked fixture (the empty-stale-directory reap is untested across processes), and M1 is killed by LOCK_BLOCKED, not by a lost update. During its walk, this re-run noted that M1 would be killed by assertion 2 but accepted it and did not record it as a finding.
- The original also included its own baseline reproduction (forced 60/60 missing; free-running 600 rounds, 0 missing, 1 LOCK_LOST). This re-run relied on the planner's evidence and on source verification, and did not re-run the harness.

Findings only in this re-run:
- V5: the LD9 claim "every touched file stays at most 250 lines" is false for `RiskStore.test.ts` (608 lines, pre-existing).
- V2, rated as a violation rather than a confirmation (see above).

Shared non-blocking assessments: the root cause (LD1-LD3) is confirmed; LD4 claim exclusivity holds among fixed builds; Q3 (no research gate) does not block; there are no security, ghost UI, dependency or orphan violations.

## Oversight

This report is a fresh-context independent AI Judge re-run, ordered by owner authorization 14 (`<TEMP>/.../OWNER-AUTHORIZATION-14.md`, sha256 `4461ee2ed09fb973f8e68d425cc74b766a206e57af3e8dcf97042a3a09470dde`). That authorization directs the re-run with sanitized host paths and forbids fabricating or altering audit outcomes. The audit gate records `human_oversight: override` under owner authorization 11 (`.failsafe/governance/evidence/issue-528-b224/OWNER-OVERRIDE-AUTHORIZATION-11.md`, sha256 `df32043f086e7e928a71a5be316014bdc3e5d7d1973ec4171cbf4e3321de527c`), scoped to the #528 B224 audit and seal gates only. "Override" means no human reviewed this gate. The verdict is the AI Judge's. The override records attribution only and softens no finding.

## Appendix: probes (run from `<TEMP>/claude/s/.../scratchpad/r528/rerun-iter1/`)

`probe-ld7.cjs` (no arguments): the LD6 `isOwned` predicate with the baseline `removeOwnLockDir` loop, under both orderings of LD7.

```js
// Probe: plan LD6 isOwned + LD7 releaseOwnership(claim, stillOurs) with the existing
// removeOwnLockDir retry loop (guard checked before every rmdir), taken literally.
const fs = require("fs"), os = require("os"), path = require("path"), crypto = require("crypto");
const root = fs.mkdtempSync(path.join(os.tmpdir(), "ld7-"));
const lockDir = path.join(root, "risks.json.lock");
fs.mkdirSync(lockDir);
const marker = `owner-${process.pid}-${crypto.randomBytes(8).toString("hex")}`;
fs.writeFileSync(path.join(lockDir, marker), "", { flag: "wx" });
const st = fs.lstatSync(lockDir, { bigint: true });
const claim = { lockDir, marker, identity: { dev: st.dev, ino: st.ino, birthtimeNs: st.birthtimeNs } };
function isOwned(c) {
  try {
    const s = fs.lstatSync(c.lockDir, { bigint: true });
    if (s.dev !== c.identity.dev || s.ino !== c.identity.ino || s.birthtimeNs !== c.identity.birthtimeNs) return false;
    return fs.lstatSync(path.join(c.lockDir, c.marker)).isFile();
  } catch { return false; }
}
const stillOurs = () => isOwned(claim); // budget assumed left
function removeOwnLockDir(dir, guard) {   // baseline loop, lines 213-232
  for (let a = 1; a <= 3; a++) {
    if (!guard()) { console.log(`attempt ${a}: guard false -> left ${path.basename(dir)} in place`); return; }
    try { fs.rmdirSync(dir); console.log(`attempt ${a}: removed`); return; } catch (e) { console.log(`attempt ${a}: ${e.code}`); if (e.code==="ENOENT") return; }
  }
}
console.log("owned before release:", stillOurs());
// Reading A: check guard, unlink marker, then run the existing guarded loop.
if (stillOurs()) { fs.unlinkSync(path.join(lockDir, marker)); removeOwnLockDir(lockDir, stillOurs); }
console.log("lock dir exists after release (reading A):", fs.existsSync(lockDir));
// Reading B: rmdir first (guarded loop) while marker present.
fs.writeFileSync(path.join(lockDir, marker), "", { flag: "wx" });
const st2 = fs.lstatSync(lockDir, { bigint: true }); claim.identity = { dev: st2.dev, ino: st2.ino, birthtimeNs: st2.birthtimeNs };
removeOwnLockDir(lockDir, stillOurs);
console.log("lock dir exists after release (reading B):", fs.existsSync(lockDir));
fs.rmSync(root, { recursive: true, force: true });
```

Output:

```
owned before release: true
attempt 1: guard false -> left risks.json.lock in place
lock dir exists after release (reading A): true
attempt 1: ENOTEMPTY
attempt 2: ENOTEMPTY
attempt 3: ENOTEMPTY
lock dir exists after release (reading B): true
```

`probe-refresh.cjs <WT>/FailSafe/extension/node_modules/proper-lockfile`: a marker written after `lockSync`, then a 1.5 s asynchronous hold.

```js
// Probe: does a marker file written into a proper-lockfile lock dir after lockSync make
// proper-lockfile's own refresh timer declare the lock compromised (as an async hold would)?
const plf = require(process.argv[2]);
const fs = require("fs"), os = require("os"), path = require("path");
const root = fs.mkdtempSync(path.join(os.tmpdir(), "refresh-"));
const file = path.join(root, "evidence.jsonl");
const events = [];
plf.lockSync(file, { realpath: false, stale: 2000, fs: { ...fs, rmdirSync: () => { throw Object.assign(new Error("x"), { code: "FAILSAFE_STALE_LOCK" }); } },
  onCompromised: (e) => events.push(e.code + ": " + e.message) });
const m0 = fs.statSync(file + ".lock").mtimeMs;
fs.writeFileSync(path.join(file + ".lock", "owner-1-0123456789abcdef"), "", { flag: "wx" });
const m1 = fs.statSync(file + ".lock").mtimeMs;
console.log("dir mtime changed by marker write:", m0 !== m1, `(probe ${m0} -> ${m1})`);
setTimeout(() => {
  console.log("onCompromised events after 1.5 s async hold:", JSON.stringify(events));
  try { plf.unlockSync(file, { realpath: false, fs: { ...fs, rmdirSync: () => undefined } }); console.log("unlockSync ok"); }
  catch (e) { console.log("unlockSync threw", e.code); }
  fs.rmSync(root, { recursive: true, force: true });
}, 1500);
```

Output:

```
dir mtime changed by marker write: true (probe 1797960841005 -> 1797960840840.9487)
onCompromised events after 1.5 s async hold: ["ECOMPROMISED: Unable to update lock within the stale threshold"]
unlockSync threw ENOTACQUIRED
```

---

_This verdict is binding. Implementation may NOT proceed without modification._
