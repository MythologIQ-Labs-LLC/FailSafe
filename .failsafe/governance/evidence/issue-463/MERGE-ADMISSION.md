# MERGE ADMISSION: PR #742 #463 PR-2 embedded Qor-logic runtime consumption

**Status**: sealed (ledger #1104, report `SEAL-PR2-iter23.md`; earlier seal #1100, `SEAL-PR2-fix7.md`), NOT admitted. PR #742 stays draft. Owner items A1-A4 are open.
**Plan**: `.failsafe/governance/plans/plan-v610-463-pr2-embedded-consumption.md`, iteration 23, sha256 `9893a4ec0b4abc82c492a35a1eaeb2dd5a1f15e3e1dfe38934b7c4ab468a313c`
**Base**: `origin/main` `ad94b9dd5ee299eb05659f19a678dacb918e5ea9`, checked unchanged at seal time

## Exact-head evidence

| Item | Value |
|---|---|
| Verified head | `845b5944a7e10f0a4e77e1e2045ce07d8d276cd9` |
| Seal commit | the commit that updates this file: records only (`SEAL-PR2-iter23.md`, this file, META_LEDGER #1104, the substantiate gate, GOVERNANCE_INDEX, SYSTEM_STATE). No source, test, workflow or plan change after `845b5944`. |
| Governance chain | audit PASS #1096, IMPLEMENT #1097, VETO #1098, addendum #1099, SESSION SEAL #1100; iteration 23: PLAN #1101, audit PASS #1102, IMPLEMENT #1103, SESSION SEAL #1104; #1087-#1104 recompute (iteration-14 redaction: `REDACTION-PR2-iter14.md`) |
| Seal #1104 | content `465ca1f3...` (LF sha256 of `SEAL-PR2-iter23.md`), previous `3d95352e...`, chain `7f7c14a7...` (earlier #1100: chain `c6871c1c...`) |
| PR-2 suites | 0 fail; symlink cells skip on EPERM without privilege (disclosed) |
| `test:node` | 1539 tests, 1505 pass, 0 fail, 34 skipped at `845b5944` (T13 (g) and LD20, failing at #1100 on host pip state, passed on this run) |
| vscode-test | last full run at the implementation tree: 7 failing, 5 load timeouts that pass alone and 2 bicameral pip cases that fail identically on main |
| lint / compile / runner-coverage | 0 errors (137 warnings) / rc 0 / PASS 791 |
| Ledger | verify-ledger post-anchor clean (boundary 382); ledger-fork rc 0 |
| Publication boundary | 724 repo-wide vs 698 on main; each of the 26 deltas is a synthetic example, a placeholder or a quotation of one, justified in `SEAL-PR2-fix7.md`; no real user or host data |
| Pre-merge evidence still required | exact-head CI on the pushed seal head; disposition of the Codex P1 review thread on the backup-authorization finding; the CodeQL check outcome given A4 |

## Open owner items

- **A1 (open)**: N59. In enforce mode (the default) every skill install, the first included, is evaluated by EnforcementEngine: with no active intent Axiom 1 blocks each destination, and a destination outside the active intent's scope is blocked by Axiom 2. The operator must activate an intent scoped to the host base (for example `.claude`) and, for a reinstall, `.failsafe/backups/qor-skills`, or change the governance mode. Owner confirmation that this behaviour is intended is pending.
- **A2 (open)**: explicit owner merge GO after the seal. GitHub "mergeable" is not admission.
- **A3 (open)**: acceptance of the disclosed vscode-test gap (two bicameral pip cases failing identically on main on the development host; five load timeouts that pass alone) and of the plan-declared TOCTOU residual.
- **A4 (open)**: P2-1, disposition of pre-existing CodeQL alert #31 (`js/missing-rate-limiting`, `/api/v1/tracker` in `ConsoleRouteRegistrar.ts`), which the required CodeQL check attributes to PR-2 at file level (plan iteration 23, C2). Open on main since 2026-06-25; PR-2 neither changes nor dismisses it. The owner decides, for example dismissal with the recorded rationale or a separate rate-limiting change. No agent dismisses an alert.

## Not authorized by this record

Ready-for-review, merge, labels, comments, thread resolution, dispatch, signing, tagging, release, publication or any key access.
