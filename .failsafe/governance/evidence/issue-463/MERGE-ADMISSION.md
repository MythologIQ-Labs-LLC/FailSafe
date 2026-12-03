# MERGE ADMISSION: PR #742 #463 PR-2 embedded Qor-logic runtime consumption

**Status**: sealed (ledger #1108, report `SEAL-PR2-iter24.md`; earlier seals #1104, `SEAL-PR2-iter23.md`, and #1100, `SEAL-PR2-fix7.md`), NOT admitted. PR #742 stays draft. Owner items A1-A5 are open.
**Plan**: `.failsafe/governance/plans/plan-v610-463-pr2-embedded-consumption.md`, iteration 24, sha256 `69f4b88832a9d7d3bbfd419d891fb1462259b93aba567e2fb9ff5b198e36ae7f`
**Base**: `origin/main` `ad94b9dd5ee299eb05659f19a678dacb918e5ea9`, checked unchanged at seal time

## Exact-head evidence

| Item | Value |
|---|---|
| Verified head | `ddfd6d188624dca6e46935630629b86b9a3c6ca5` |
| Seal commit | the commit that updates this file: records only (`SEAL-PR2-iter24.md`, this file, META_LEDGER #1108, the substantiate gate, GOVERNANCE_INDEX, SYSTEM_STATE). No source, test, workflow or plan change after `ddfd6d18`. |
| Governance chain | audit PASS #1096, IMPLEMENT #1097, VETO #1098, addendum #1099, SESSION SEAL #1100; iteration 23: PLAN #1101, audit PASS #1102, IMPLEMENT #1103, SESSION SEAL #1104; iteration 24: PLAN #1105, audit PASS #1106, IMPLEMENT #1107, SESSION SEAL #1108; #1087-#1104 and #1104-#1107 recompute (iteration-14 redaction: `REDACTION-PR2-iter14.md`) |
| Seal #1108 | content `bc7c2b0f...` (LF sha256 of `SEAL-PR2-iter24.md`), previous `3e08c7dc...`, chain `f0c4fda9...` (earlier #1104: chain `7f7c14a7...`; #1100: chain `c6871c1c...`) |
| PR-2 suites | 0 fail; symlink cells skip on EPERM without privilege (disclosed); T2.18 (d), (e1)-(e3) added by iteration 24 C3 |
| `test:node` | 1546 tests, 1511 pass, 0 fail, 35 skipped at `ddfd6d18` |
| vscode-test | last full run at the implementation tree: 7 failing, 5 load timeouts that pass alone and 2 bicameral pip cases that fail identically on main |
| lint / compile / runner-coverage | 0 errors (137 warnings) / rc 0 / PASS 791 |
| Ledger | verify-ledger post-anchor clean (boundary 382); ledger-fork rc 0 |
| Publication boundary | 724 repo-wide vs 698 on main; each of the 26 deltas is a synthetic example, a placeholder or a quotation of one, justified in `SEAL-PR2-fix7.md`; no real user or host data |
| C3 (Codex P1 thread `PRRT_kwDOQ-y_cs6_Xg5I`, containment.ts) | one-line component-aware `isWithinFolded`; red reproduced, MC3a and MC3c re-run by the sealing Judge, bypass rows (`..temp`, `..temp/x`, `..foo`, `...`, `.. `) refuse with 0 invoker and 0 mkdtemp calls |
| C4 (Codex P1 thread `PRRT_kwDOQ-y_cs6-1TrF`, backup authorization) | evidence check PASS at `ddfd6d18` (see `SEAL-PR2-iter24.md`) |
| Pre-merge evidence still required | exact-head CI on the pushed seal head; owner disposition of both Codex review threads (C3 and C4 evidence recorded; no thread resolved by an agent); the CodeQL check outcome given A4 |

## Open owner items

- **A1 (open)**: N59. In enforce mode (the default) every skill install, the first included, is evaluated by EnforcementEngine: with no active intent Axiom 1 blocks each destination, and a destination outside the active intent's scope is blocked by Axiom 2. The operator must activate an intent scoped to the host base (for example `.claude`) and, for a reinstall, `.failsafe/backups/qor-skills`, or change the governance mode. Owner confirmation that this behaviour is intended is pending.
- **A2 (open)**: explicit owner merge GO after the seal. GitHub "mergeable" is not admission.
- **A3 (open)**: acceptance of the disclosed vscode-test gap (two bicameral pip cases failing identically on main on the development host; five load timeouts that pass alone) and of the plan-declared TOCTOU residual.
- **A4 (open)**: P2-1, disposition of pre-existing CodeQL alert #31 (`js/missing-rate-limiting`, `/api/v1/tracker` in `ConsoleRouteRegistrar.ts`), which the required CodeQL check attributes to PR-2 at file level (plan iteration 23, C2). Open on main since 2026-06-25; PR-2 neither changes nor dismisses it. The owner decides, for example dismissal with the recorded rationale or a separate rate-limiting change. No agent dismisses an alert. Iteration 24 revision (RECOMMENDED, PENDING EXPLICIT OWNER CONFIRMATION, not accepted): the owner accepts the pre-existing bounded availability risk of the loopback route, tracks residual rate-limiting work under #244 and may dismiss #31 with a documented rationale; #31 is never described as a false positive.
- **A5 (open)**: #244 tracking question. #244 is open, but its text covers performance and status accuracy and does not mention rate limiting or alert #31. The owner confirms #244 as the tracking issue for the P2-1 residual or names another one. P2-2 (A1), P2-3 and P2-4 (A3) are likewise RECOMMENDED, PENDING EXPLICIT OWNER CONFIRMATION.

## Owner notes (report-only, from the iteration-24 audit and seal)

- O-J1: `path.win32.relative` under length-changing Unicode case folds is verified on Node 24 only, not on the `engines.vscode ^1.101.0` floor's Node 22; suggested follow-up: S7 on the ordinal `canonicalRemainder` primitive.
- O-J2: a folder-mounted volume could give `realpathSync.native` a non-drive spelling (W24 class); pre-existing, unchanged by C3.
- Pre-existing `startsWith('..')` sites on `main`: `intentDecision.ts:103` and `Axiom2Enforcer.ts:58` / `:68` sit on governance decision paths and merit priority in a separately owned issue; O-C3-1 and O-C3-2 remain report-only.

## Not authorized by this record

Ready-for-review, merge, labels, comments, thread resolution, dispatch, signing, tagging, release, publication or any key access.
