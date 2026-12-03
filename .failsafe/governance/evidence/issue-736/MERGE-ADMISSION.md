# MERGE ADMISSION: PR #736 Voice Pack custody reconciliation (#710, #732)

**Status**: sealed (ledger #1065, report `SEAL.md`), NOT admitted. PR #736 stays draft. Owner items A1-A3 are open.
**Plan**: `.failsafe/governance/plans/plan-v610-736-voice-pack-custody-reconciliation.md`, iteration 5, sha256 `fe83deec4e523f3cbe76d68fe05a2c140ba28c707d77f639bf22d7c76cdb0bb8`
**Base**: `origin/main` `ad94b9dd5ee299eb05659f19a678dacb918e5ea9`, checked unchanged at seal time

## Exact-head evidence

| Item | Value |
|---|---|
| Verified implementation head | `fb9e341caef69cce168d5aebedb9de0b295a0019` |
| Seal commit | the commit that adds this file: records only (`SEAL.md`, this file, META_LEDGER #1065, GOVERNANCE_INDEX, SYSTEM_STATE). No source, test, workflow or plan change after `fb9e341c`. |
| Governance chain | #1056-#1063 (re-chained branch-local plan and audit entries), IMPLEMENT #1064 (`dd8eddaa...`), SESSION SEAL #1065 |
| Binding merge blobs (LD1) | `release.yml` `e8ad26bb`, `validate-vsix.cjs` `8fcda747`, `INTEGRATION_PORTFOLIO.md` `6bd1efa5` at merge `036a6f23` (the portfolio is later rebound by LD13) |
| Focused Windows mocha | 125 passing, 1 pending (disclosed file-symlink case); TC1-TC28 pass |
| Mutations | M1-M9 reproduce the recorded reds |
| `test:node` | 1340 tests, 1322 pass, 5 fail, 13 skipped. The failing set equals main `ad94b9dd` on the same host (dist-absent and planted-Python environment); with `npm run bundle` the dist-dependent ones pass |
| lint / compile / runner-coverage | 0 errors (150 warnings, +11 test-only `no-var-requires`) / rc 0 / PASS 796 |
| Ledger | verify-ledger post-anchor clean (boundary 382); ledger-fork rc 0 |
| Publication boundary | 698 repo-wide (equal to main), 0 in added files; unchanged after the seal records were staged |
| Seal #1065 | content `977c5952...` (LF sha256 of `SEAL.md`), previous `dd8eddaa...`, chain `b9267a96...`; the chain #1050-#1065 recomputes; verify-ledger post-anchor clean and ledger-fork rc 0 after the append; substantiate gate written with ai_provenance (skill substantiate, model family claude, oversight pass) |
| Post-append steps | `governance-index --advance-last-reviewed 2026-12-03 --enforce` rc 0, index unchanged by the tool. `seal_entry_check` SKIP: it cannot derive a numeric phase from this repository's plan filename ("no parseable latest entry"), as in the #682 seals. `gate_chain_completeness` inspected 0 sessions (WARN, same cause). Equivalent proof: the chain recompute above, plus `plan`, `audit`, `implement` and `substantiate` gate files present for session `2026-12-03T1654-ce3125` |
| Pre-merge evidence still required | exact-head CI on the pushed seal head (Linux TC1-TC28, `build:package` in `voice-pack-candidate.yml`, signing job "Sign candidate with OWNER PIN (never publish)" skipped); the `@codex review` round with each finding answered; per-issue evidence comments on #710 and #732 (plan D4) |

## Open owner items

- **A1 (open)**: owner GO for the `.github/workflows/**` content this PR carries: the `release.yml` tag filter `!v*-voice` (blob `e8ad26bb`) and the new non-publishing `voice-pack-candidate.yml` (blob `02241739`, unchanged since `d642913d`). Disclosure (N5): that workflow has `concurrency` but no `timeout-minutes` and no draft skip on its `pull_request` trigger. The owner decides whether to require both before merge, through a separate, owner-approved workflow change. No commit after `d642913d` other than the main merge touches a workflow.
- **A2 (open)**: explicit owner merge GO after the seal. GitHub "mergeable" is not admission.
- **A3 (open)**: issue disposition. #732 stays open, because its closure rule needs a real customer install from an approved, publisher-authenticated release. #710 closes only if the owner accepts or waives installed-host item 6. Merging this PR evidences source acceptance only.

## Not authorized by this record

Ready-for-review, merge, labels, comments, dispatch, signing, tagging, release, publication or any key access.
