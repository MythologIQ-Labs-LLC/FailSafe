# MERGE ADMISSION: PR #742 #463 PR-2 embedded Qor-logic runtime consumption

**Status**: sealed (ledger #1100, report `SEAL-PR2-fix7.md`), NOT admitted. PR #742 stays draft. Owner items A1-A3 are open.
**Plan**: `.failsafe/governance/plans/plan-v610-463-pr2-embedded-consumption.md`, iteration 22, sha256 `6835d5f754a44e9a5ee89af6bd2d2a8febf2a13a97e936195409271f5f72147e`
**Base**: `origin/main` `ad94b9dd5ee299eb05659f19a678dacb918e5ea9`, checked unchanged at seal time

## Exact-head evidence

| Item | Value |
|---|---|
| Verified head | `be39468793f1437725173f5d5a88d00c8eeca98c` |
| Seal commit | the commit that adds this file: records only (`SEAL-PR2-fix7.md`, this file, META_LEDGER #1100, the substantiate gate, GOVERNANCE_INDEX, SYSTEM_STATE). No source, test, workflow or plan change after `be394687`. |
| Governance chain | audit PASS #1096, IMPLEMENT #1097, VETO #1098, addendum #1099, SESSION SEAL #1100; #1087-#1100 recompute after the iteration-14 redaction (`REDACTION-PR2-iter14.md`) |
| Seal #1100 | content `9e8eddc2...` (LF sha256 of `SEAL-PR2-fix7.md`), previous `b979eee0...`, chain `c6871c1c...` |
| PR-2 suites | 0 fail; symlink cells skip on EPERM without privilege (disclosed) |
| `test:node` | 1539 tests, 1503 pass, 2 fail (T13 (g), LD20), 34 skipped; the two fail identically on main on the same host (D4 unmet, pre-existing, disclosed) |
| vscode-test | last full run at the implementation tree: 7 failing, 5 load timeouts that pass alone and 2 bicameral pip cases that fail identically on main |
| lint / compile / runner-coverage | 0 errors (137 warnings) / rc 0 / PASS 791 |
| Ledger | verify-ledger post-anchor clean (boundary 382); ledger-fork rc 0 |
| Publication boundary | 724 repo-wide vs 698 on main; each of the 26 deltas is a synthetic example, a placeholder or a quotation of one, justified in `SEAL-PR2-fix7.md`; no real user or host data |
| Pre-merge evidence still required | exact-head CI on the pushed seal head; disposition of the Codex P1 review thread on the backup-authorization finding |

## Open owner items

- **A1 (open)**: N59. In enforce mode (the default) every skill install, the first included, is evaluated by EnforcementEngine: with no active intent Axiom 1 blocks each destination, and a destination outside the active intent's scope is blocked by Axiom 2. The operator must activate an intent scoped to the host base (for example `.claude`) and, for a reinstall, `.failsafe/backups/qor-skills`, or change the governance mode. Owner confirmation that this behaviour is intended is pending.
- **A2 (open)**: explicit owner merge GO after the seal. GitHub "mergeable" is not admission.
- **A3 (open)**: acceptance of the disclosed D4 gap (two `test:node` and two vscode-test failures pre-existing on main on the development host) and of the plan-declared TOCTOU residual.

## Not authorized by this record

Ready-for-review, merge, labels, comments, thread resolution, dispatch, signing, tagging, release, publication or any key access.
