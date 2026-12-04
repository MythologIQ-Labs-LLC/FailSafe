# MERGE ADMISSION: PR #742 #463 PR-2 embedded Qor-logic runtime consumption

**Status**: sealed (ledger #1128, report `SEAL-PR2-iter26.md`; earlier seals #1122 (recorded #1108), `SEAL-PR2-iter24.md`, and #1118 (recorded #1104), `SEAL-PR2-iter23.md`), NOT admitted. PR #742 stays draft. Owner items A1-A5 are open.
**Plan**: `.failsafe/governance/plans/plan-v610-463-pr2-embedded-consumption.md`, iteration 26, sha256 `f56826391c8a78e62dedaa790ff89f558ef0b63b9024dd18ef06feeb198881bc`
**Base**: `origin/main` `33d3d2f6b332a1f57313c08a56dea21a1c7a14fa` (Merge #736), merged into the branch at `67646eea` and checked unchanged at seal time

## Exact-head evidence

| Item | Value |
|---|---|
| Verified head | `871edf5b369d086cfc4ca003d580bf97e9238ede` |
| Seal commit | the commit that updates this file: records only (`SEAL-PR2-iter26.md`, `pr2-seal-gate-iter26.py`, this file, META_LEDGER #1128, the substantiate gate, GOVERNANCE_INDEX, SYSTEM_STATE). No source, test, workflow or plan change after `871edf5b`. |
| Governance chain | iteration 25: PLAN #1123, audit VETO #1124 (Shadow Genome #414); iteration 26: PLAN #1125, audit PASS #1126, IMPLEMENT #1127, SESSION SEAL #1128. Numbers after re-chain round 3 (recorded #1109-#1112) |
| Seal #1128 | content `7e0b8bbd...` (LF sha256 of `SEAL-PR2-iter26.md`), previous `e0f0d72a...`, chain `cb8e27dbef674430f69635e1fcb69b5878eeaa1113b4d72096c9a0f0a0af3362` |
| C7 (main integration) | true merge of `33d3d2f6`; 9 planned conflicts reproduced and resolved; no-bare-exec keeps #736 R1 and PR-2 R2; FX1003 91/91, citation-parity rc 0, strict doc_integrity PASS; decision 9 block and decision 20 unchanged |
| Re-chain round 3 | Judge-recomputed: main's META_LEDGER and SHADOW_GENOME are byte prefixes; 57 entries #1056-#1112 -> #1070-#1126 (head chain `086af80d...`); 28 Failure Entries #383-#410 -> #387-#414; 32 remapped citations (30 ledger, 2 SG); masked diffs identical (`LEDGER-RECHAIN-R3.md`) |
| FEATURE_INDEX collision | FX1025/FX1026: PR-2's older claims keep the ids; #736's newer rows renumbered FX1030/FX1031 (FX941 / Entry #605 precedent); #736 sealed history unchanged |
| C5 (Codex P2, review comment 4792307700, `embeddedRuntime.ts:46`) | component-aware `insideAny`; red reproduced ((t1)-(t3), (t5)); MA1 and MA3 re-run by the sealing Judge; a `<ws>/..runtime` development override is refused |
| C6 (Codex P2, review comment 4792307708, restore host base) | restore creates a deleted host base from the workspace root, each level re-checked; red reproduced ((hb1)-(hb3)); MB3 re-run by the sealing Judge; a junction swapped in at the host base is refused with nothing written outside |
| PR-2 suites | 0 fail; symlink cells skip on EPERM without privilege (disclosed) |
| `test:node` | 1610 tests, 1572 pass, 0 fail, 38 skipped at `871edf5b` |
| vscode-test | full run at `871edf5b`: 6363 passing, 0 failing, 35 pending (Windows tar first on PATH) |
| lint / compile | 0 errors (148 warnings) / rc 0 |
| Ledger | verify-ledger post-anchor clean (boundary 382); ledger-fork rc 0 |
| Publication boundary | 724 repo-wide vs 698 on main `33d3d2f6`; per file identical to the previously accepted `f6936e44` set (each delta justified in `SEAL-PR2-fix7.md`); files added since: 0 findings; no owner identifier or local path in any unpushed commit |
| Pre-merge evidence still required | exact-head CI on the pushed seal head; owner disposition of the Codex review threads (C3, C4, C5, C6 evidence recorded; no thread resolved by an agent); the CodeQL check outcome given A4 |

## Open owner items

- **A1 (open)**: N59. In enforce mode (the default) every skill install, the first included, is evaluated by EnforcementEngine: with no active intent Axiom 1 blocks each destination, and a destination outside the active intent's scope is blocked by Axiom 2. The operator must activate an intent scoped to the host base (for example `.claude`) and, for a reinstall, `.failsafe/backups/qor-skills`, or change the governance mode. Owner confirmation that this behaviour is intended is pending.
- **A2 (open)**: explicit owner merge GO after the seal. GitHub "mergeable" is not admission.
- **A3 (open)**: acceptance of the plan-declared TOCTOU residual and of the EPERM symlink skips; the earlier vscode-test gap (bicameral pip cases, load timeouts) did not reproduce on the iteration-26 run (0 failing).
- **A4 (open)**: P2-1, disposition of pre-existing CodeQL alert #31 (`js/missing-rate-limiting`, `/api/v1/tracker` in `ConsoleRouteRegistrar.ts`), which the required CodeQL check attributes to PR-2 at file level (plan iteration 23, C2). Open on main since 2026-06-25; PR-2 neither changes nor dismisses it. The owner decides, for example dismissal with the recorded rationale or a separate rate-limiting change. No agent dismisses an alert. Iteration 24 revision (RECOMMENDED, PENDING EXPLICIT OWNER CONFIRMATION, not accepted): the owner accepts the pre-existing bounded availability risk of the loopback route, tracks residual rate-limiting work under #244 and may dismiss #31 with a documented rationale; #31 is never described as a false positive.
- **A5 (open)**: #244 tracking question. #244 is open, but its text covers performance and status accuracy and does not mention rate limiting or alert #31. The owner confirms #244 as the tracking issue for the P2-1 residual or names another one. RECOMMENDED, PENDING EXPLICIT OWNER CONFIRMATION. P2-2 (A1), P2-3 and P2-4 (A3) are likewise RECOMMENDED, PENDING EXPLICIT OWNER CONFIRMATION.

## Owner notes (report-only)

- O-J1: `path.win32.relative` under length-changing Unicode case folds is verified on Node 24 only, not on the `engines.vscode ^1.101.0` floor's Node 22; suggested follow-up: S7 on the ordinal `canonicalRemainder` primitive.
- O-J2: a folder-mounted volume could give `realpathSync.native` a non-drive spelling (W24 class); pre-existing.
- Pre-existing `startsWith('..')` sites on `main`: `intentDecision.ts:103` and `Axiom2Enforcer.ts:58` / `:68` sit on governance decision paths and merit priority in a separately owned issue; O-C3-1 and O-C3-2 remain report-only.
- #736's sealed evidence and main's ledger #1068/#1069 cite FX1025/FX1026 for the Voice Pack rows now numbered FX1030/FX1031; the FEATURE_INDEX header records the mapping.

## Not authorized by this record

Ready-for-review, merge, labels, comments, thread resolution, alert dismissal, dispatch, signing, tagging, release, publication or any key access.
