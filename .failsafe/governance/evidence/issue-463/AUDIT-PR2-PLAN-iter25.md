# AUDIT REPORT - #463 PR-2 plan iteration 25 (post-seal Codex re-review amendment and main integration)

**Date**: 2026-12-03
**Phase**: GATE (independent /qor-audit, native Qor-logic 0.176.1, fresh context; the auditor did not author the plan)
**Target**: `.failsafe/governance/plans/plan-v610-463-pr2-embedded-consumption.md` iteration 25, sha256 a08fd5f02627c195369be8cefdf4fa1510216be89eb35476d8a97385947d001b
**Supersedes**: iteration 24, sha256 69f4b88832a9d7d3bbfd419d891fb1462259b93aba567e2fb9ff5b198e36ae7f (preserved at `.failsafe/governance/evidence/issue-463/pr2-plan-iter24.md`; recomputed: byte-identical to the plan at `f6936e44`)
**Head audited**: `2897c291` on the pushed seal head `f6936e44` (seal #1108); ledger #1109 (PLAN)
**Session**: `2026-12-02T0315-a147ec`
**Risk Grade**: L3

## Verdict: VETO

One finding mandates rejection (Finding 7, C7 re-chain method). C5 and C6 are sound as planned and need no change.

## Scope

`git diff f6936e44 2897c291 -- FailSafe/` is empty: the amendment commit changes no source, test or build file. The plan changes the iteration number, adds the iteration-25 history block (C5, C6, O-C3-2, O-C5-1, C7, owner dispositions, reachability delta) and amends the wording of LD1, LD5 (N40), LD13 row M3, RC68, RC74, RC75, the Affected Files notes and the T2.3 / T2.21 acceptance text. Owner decision 9 (publication block) and decision 20 (quota failover) are untouched; no workflow file changes.

## Findings

### 1. C5 defect reproduced independently at `f6936e44`

A scratch script outside the repository loaded the compiled `out/qorlogic/embeddedRuntime.js` (compiled `insideAny` is the old line; `src/` at HEAD equals `f6936e44`), built fixture runtimes with `makeRuntime` (valid co-located `MANIFEST.json`), one workspace folder `<ws>`, `extensionPath` outside at `<out>`, `mode: 'development'`, Node 24.19.0 on win32:

| override (`FAILSAFE_EMBEDDED_RUNTIME_DIR`) | old (head) | planned fix | MA2 | MA3 | MA4 |
|---|---|---|---|---|---|
| (t1) `<ws>/..runtime/<fx>/runtime` | **ACCEPTED** | missing | missing | missing | missing |
| (t2) `<ws>/..rt/x/<fx>/runtime` | **ACCEPTED** | missing | missing | missing | missing |
| (t3) `<ws>/.../<fx>/runtime` | **ACCEPTED** | missing | missing | missing | missing |
| (t4) sibling `<ws>..runtime/<fx>/runtime` | accepted | accepted | accepted | **missing** | accepted |
| (t5) `<out>/dot-link/runtime`, `dot-link` a junction to `<ws>/..rt2/<fx>` | **ACCEPTED** | inside-workspace | inside-workspace | missing | inside-workspace |
| `<ws>/inner/...`, `<ws>/.hidden/...` (controls) | missing | missing | missing | missing | missing |
| (t1) spelled upper-case (case fold) | **ACCEPTED** | missing | missing | missing | missing |
| workspace folder = `<root>/launchers` (runtime is an ancestor) | inside-workspace | inside-workspace | missing | inside-workspace | inside-workspace |
| production mode, extension folder inside `<ws>` | accepted | accepted | accepted | accepted | accepted |

"missing" = `embedded-runtime-missing`, "inside-workspace" = `embedded-runtime-override-inside-workspace`. The bypass is real on both rails (lexical `runtimeRoot` for t1-t3, real-path `realOutside` for t5). The fix refuses every workspace-child row and keeps the sibling control; production mode is unaffected (it returns before `insideAny`).

### 2. C5 predicate: correct, monotone, both rails fixed

- Evaluated on explicit `path.win32` / `path.posix`: workspace children `..rt`, `...`, `.. ` (trailing space), `..\x` (posix), `/w/../w/..rt`, forward-slash spellings on win32 -> inside; true parents `..`, `../x`, `a/../../x`, sibling `w..rt`, filesystem root, other drive, UNC -> outside. No misclassification.
- The new "outside" set (`rel === '..'`, `rel` starting `..` + `path.sep`, absolute) is a strict subset of the old one, so the change can only turn an acceptance into a refusal; every residual misread is in the refusing direction. `insideAny` feeds `path.resolve`d strings to the same host `path.relative` whose `sep` it tests, so the separator is consistent (also under an injected `platform: 'win32'` on a POSIX host).
- One function serves both rails (lines 55, 66, 67), so the one-line change fixes both. Parent-link cases go through `realOutside`'s `realpathSync.native` (t5); a link at the root itself is still refused by the `lstat` check; 8.3 aliases are expanded by `realpathSync.native` on the `realOutside` rail.
- No other PR-2 path decision relies on the old semantics: of the PR-2-changed production files, only `embeddedRuntime.ts:46` and `legacyInstalls.ts:88` contain `startsWith('..')`; the latter is read-only and fails closed (agreed with the plan's O-C3-2). `trustedExecutable.ts`'s `insideAny` is separator-aware and not PR-2-changed.
- **MA2 / MA4 unbitten: acceptable.** Simulated: MA2 changes only the "runtime is an ancestor of a workspace folder" row from accepted-then-`realOutside` to an earlier refusal; MA4 can only matter for an absolute `rel` (another drive on win32; never on POSIX). Both mutations only add refusals in development/test mode; neither can admit a workspace-controlled runtime. The security-relevant direction is bitten by MA1 (t1-t3, t5) and MA3 (t4). The plan declares them unbitten rather than claiming them.

### 3. C6 defect reproduced independently at `f6936e44`

On the T2.21 FX-B shape (two skills plus receipt; three destinations) with `.claude` removed after the backup: `planRestore` -> `ok: true`, all three destinations `exists: false`; `authorizeWrites` evaluated 3; `restoreBackup` -> `skill-restore-failed:write-failed:skills/qor-plan/SKILL.md (0 of 3 restored)`; `.claude` still absent. (The plan's `0 of 2` is its T2.8 one-skill fixture; (hb1) asserts the manifest count, so this is consistent.)

### 4. C6 is not a new unauthorized mutation class (security-critical question)

Simulated the planned change on a scratch copy of the compiled module (`RestoreTarget.baseRel` = `HOST_INSTALL_LAYOUTS[host].base`; `makeDirs(t.ws, baseRel + '/' + dirname(rel), undefined, onLevel)`):

| row | planned fix | MB2 (unchecked recursive mkdir) | MB3 (skip `levelRefusal` at the base level, hook still fires) |
|---|---|---|---|
| (hb1) FX-B0 | `ok: true, restored: 3`, 3 evaluations, files under `.claude` | ok | ok |
| (hb2) junction swapped in at the base level just created | `destination-parent-linked`, outside empty | **ok: true** | refused, **outside gains `skills`** |
| (hb3) regular file swapped in at the base level | `destination-parent-linked` | **ok: true** | **write-failed** |
| (hb4) junction planted at `.claude` after authorization | `destination-parent-linked`, outside empty | same | same |
| extra: `.claude` a regular file before planning | refused at R3, 0 evaluations | same | same |
| extra: `.CLAUDE` directory planted after authorization (case alias) | `case-mismatch:...:.CLAUDE`, nothing created | same | same |
| extra: junction at `.claude` to a folder inside the workspace | `destination-parent-linked`, target empty | same | same |

Assessment against "complete destination authorization before any mutation, fail closed":

- Ordering holds: the first mutation (the host base `mkdir`) happens inside R5, after R4's all-`ALLOW` evaluation of every final file destination and R5's authorized-set equality and re-verification. Nothing is created on any refusal before that point.
- A directory `mkdir` is a mutation, but under this repository's contract it is a derived intermediate of an evaluated destination, not an evaluated destination: LD5 (N40) evaluates final destinations only; rule R3 (`qor-logic-consumer.md:113`) states directories are not evaluated separately; LD13 row M3 lists `makeDirs`/`mkdirOne` as unevaluated intermediates. The host base is an ancestor of every evaluated `.claude/...` path, so an `ALLOW` on those paths covers its creation.
- The class is already accepted: the backup half (LD16, `skillBackupPlan.ts` `createBackupDir`) creates `.failsafe/backups/qor-skills/<host>` from the workspace root with the same per-level re-check, which creates the top-level workspace child `.failsafe` when absent without evaluation; the restore at `f6936e44` already creates `.claude/skills/...` levels unevaluated. C6 moves the restore's start point one level up to the same pattern; it adds no new class.
- Containment of the created directory: the `mkdir` is a non-recursive `mkdirSync(<ws>/<literal base>)`. The base name is the layout literal (`verifyManifest` requires `m.base` to equal it), not manifest data. Immediately after create-or-accept, `checkContained(ws, level, 'dir')` lstat-walks from the workspace root (link, junction, mount-point or non-directory refuses), canonicalizes with `realpathSync.native` (redirection refuses `outside-root`/`redirected`), and compares the remainder ordinally (case alias refuses `case-mismatch`). 8.3 names cannot alias a created `.claude` (a dot-leading name is not a valid short name) and canonicalization returns long names; `unsafeName` covers trailing dot/space and device names.
- TOCTOU: a swap at the base between its re-check and the next level's `mkdirOne` lets that one `mkdir` land through the link before the next re-check refuses. This is the bounded window the boundaries declare for every level (owner disposition P2-4), and the same window already existed at `f6936e44` between R5's re-verification and the first `mkdirOne(<base>/skills)`. No new window.
- Not adding the base to the destination set is correct: it would put a directory into `WriteDestination` (kind `'file'`), `sameDestinationSet` and a `file_write` `ProposedAction`, a semantic change outside minimal scope.

C6 passes. MB1-MB3 are bitten as the plan states (MB3 requires (hb2)'s "outside folder still empty" assertion, which the plan includes).

### 5. Tests: functionality tests, red at `f6936e44`, non-vacuous, caps feasible

- T2.3 (t1)-(t3), (t5) fail at the head and pass with the fix; (t4) passes at both (control). Each asserts an exact refusal code against the real compiled resolver.
- T2.21 (hb1)-(hb3) fail at the head; (hb4)/(hb5) are controls that pass before and after. Assertions include exact codes, evaluation counts, written digests and the outside folder staying empty (the detector MB3 needs).
- Caps: `embeddedRuntime.test.cjs` 246 lines (t1-t3 as one loop, t4 one line, t5 inside the existing link test fits 250; checked at implement); `containmentMatrix.read.test.cjs` 208; `skillBackups.ts` 193 net 0; `embeddedRuntime.ts` 121 net 0.

### 6. C7 integration: merge plan sound, one source overlap, ordering justified

- `origin/main` = `33d3d2f6`; merge base `ad94b9dd`. `git merge-tree --write-tree --name-only HEAD origin/main` (and from `f6936e44`) reports exactly the 9 conflicting files the plan lists plus the auto-merged `INTEGRATION_PORTFOLIO.md`.
- Of the 42 files #736 changes under `FailSafe/`, the only one PR-2 also changes is `no-bare-exec.test.cjs`. The resolution rule keeps #736's R1 (`R1_ALLOW` = process-tree only, `r1a.length === 1`, the `execFile('ps',` match) and PR-2's R2 `embeddedArgv(` guard; both lanes' assertions survive. No production overlap.
- Merge, never rebase, with `f6936e44` kept an ancestor; integrate-first ordering is justified (final numbers assigned once, red-first runs on the tree that will merge, no re-seal). #1069 seal 4cc9e101... and main SG end #386 confirmed; the +14 / +4 offsets are correct.

### 7. VETO: C7 step (iii) diverges from the re-chain precedent it cites (specification-drift)

The plan says the re-appended Shadow Genome entries keep their "text unchanged; references inside the re-appended entries to a renumbered entry are not rewritten (precedent R2)". Both precedents do the opposite for Shadow Genome entries:

- `a1922f6b` / `.failsafe/governance/evidence/issue-660/LEDGER-RECHAIN-R2.md`: "Shadow Genome entries changed only their number and cited ledger numbers."
- This lane's `.failsafe/governance/evidence/issue-463/LEDGER-RECHAIN-R2.md` / `rechain463-r2.py`: "Shadow Genome entries changed only their number, cited branch ledger numbers and cited branch Shadow Genome numbers", remapped in one pass because the ranges overlap.

Effect if implemented as written: the branch Shadow Genome entries #383-#409 contain 29 citations of branch ledger entries (#1056-#1108) and 2 branch Shadow Genome cross-references (`SG #393`, and `Failure Entry #405` in body text). After the merge, the 12 ledger citations that fall in #1056-#1069 would name main's #736 entries, which main's own Failure Entries #383-#386 already cite under the same numbers (`ledger Entry #1056`, `#1058`, `#1059`, `#1061`), and the rest would be off by 14. A governance record would knowingly misattribute verdicts. META_LEDGER handling (Decision and Target text unchanged, only header, Previous and Chain recomputed) does match precedent and needs no change.

### 8. Owner dispositions and alert #31

P2-1 (revised) to P2-4 and MERGE-ADMISSION A5 stay "RECOMMENDED, PENDING EXPLICIT OWNER CONFIRMATION"; nothing is dismissed, posted or resolved. Alert #31 is never called a false positive (the plan states "#31 is never described as a false positive").

## Report-only observations (non-blocking)

- O-J3: `intentDecision.ts:103`, `Axiom2Enforcer.ts:58/:68` and other pre-existing main sites keep the lexical `startsWith('..')` form (carried from iteration 24; not PR-2 scope).
- O-C5-1 (plan): `qor-logic-consumer.md:113`'s location wording for R3 is left to the owner; agreed.

## Audit Checklist

- [x] Section 4 Razor: two one-to-three-line changes, net 0, no function growth, no nested ternary.
- [x] No security stubs, logic stubs or hardcoded allow/deny.
- [x] No ghost paths; no UI change.
- [x] No hallucinated dependency.
- [x] Build path connected: both test files run under `test:node`; both modules are on the activation and restore paths.
- [x] Merkle chain valid (pre-merge numbering).
- [ ] Records method consistent with precedent (Finding 7).

## Checks (run by this auditor at `2897c291`)

- Plan lints, `--plan`: rc 0 for `plan_test_lint`, `plan_enumeration_lint`, `delivery_branch_lint`, `plan_signature_widening_caller_lint`, `plan_data_round_trip_lint`, `plan_feature_tdd_lint`, `plan_iteration_status_lint`; `plan_text_consistency_lint --check` rc 0; `plan_grep_lint` 18 WARNs, equal to the iteration-24 copy.
- `test:citation-parity`: rc 0, 56 tracked plans.
- Gate: `plan.json` byte-equal to `plan-iter26.json` (payload `iteration: 25`, `plan_sha256` a08fd5f0..., `supersedes_plan_sha256` 69f4b888..., `source_revision` f6936e44); both HMAC sidecars verify; `plan-iter25.json` keeps payload `iteration: 24`.
- Ledger: #1109 Content Hash equals the plan sha256; Previous equals the #1108 seal f0c4fda9...; Chain recomputed = 6e2ecd02ba49696b825056c3921ca3c7f384acbc36af83c60ec97265f70b29e3; #1108 also recomputes. `verify-ledger --post-anchor --boundary 382`: post-anchor clean. `governance:ledger-fork`: rc 0, 1127 entries. Lines added by `2897c291` are ASCII.
- Publication boundary (`collect_findings`): 724 findings, unchanged; files added by `2897c291` (3): 0 findings; files changed: 0 findings; no added line carries a local user path or owner identifier.

## Required Actions

1. Amend C7 step (iii) only: re-appended Shadow Genome entries change their header number, every cited branch-local ledger number (#1056 through the last branch-local entry, +14) and every cited branch-local Shadow Genome number (`SG #N` and in-body `Failure Entry #N`, #383 through the last branch-local Failure Entry including this VETO's, +4; `SG #381` and main's numbers unchanged), in one pass as `rechain463-r2.py` does; META_LEDGER entries keep Decision and Target text unchanged; `LEDGER-RECHAIN-R3.md` states both rules and the mapping. Correct the "(precedent R2)" attribution accordingly.
2. No change to C5, C6, their tests or mutations, owner dispositions, decision 9 or decision 20. Re-audit the amended iteration.

No agent dismisses alert #31, resolves a thread, merges main or pushes as part of this audit.
