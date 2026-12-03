# SUBSTANTIATE: #463 PR-1 embedded Qor-logic runtime (plan iteration 11)

## Verdict: SUBSTANTIATION FAILED (VETO); session NOT sealed

**Date**: 2026-11-30
**Judge**: fresh-context independent Qor-logic Judge. It did not write the plan, the audits or the implementation.
**Session**: `2026-11-29T1625-7fd869`
**Plan**: `.failsafe/governance/plans/plan-v610-463-pr1-embedded-runtime.md`, iteration 11, sha256 `c1a5893efc32fd1e921c1a4a93467562a5112b5288bd469ff9dafe8397034db2` (equal to `plan.json`, `audit.json` `target_content_hash`, `implement.json` `plan_sha256` and the intent-lock plan snapshot)
**Audits**: iteration 10 PASS L3 #1025, iteration 11 PASS L3 #1027 (`AUDIT-PR1-PLAN-iter11.md`)
**Implement records**: #1026 (`IMPLEMENTATION-PR1.md`; commits 4ede0c14, a7a40c2b, 746df144, 77978fc2) and #1028 (`IMPLEMENTATION-PR1-iter11.md`; commit 84eb4d64)
**Target**: branch `feat/463-embedded-governance`, draft PR #740. Local HEAD ddaed29f. Pushed head 39042745. The commits after 39042745 are governance records only: `git diff 39042745 ddaed29f` touches no path under `FailSafe/` or `.github/`.
**Ledger**: Entry #1030 (SUBSTANTIATE VETO). Shadow Genome Failure Entry #368.
**Host**: Windows 11, Node v24.19.0, CPython 3.11 with qor-logic 0.176.1 run through `python -m`. Local paths and user names are redacted.

## Blocking grounds

| ID | Type | Details | Required action |
|---|---|---|---|
| S1 | VIOLATION (skill Step 4.7, ABORT, no waiver) | Strict `doc_integrity.run_all_checks_from_plan` on the plan gate (`doc_tier: system`) raises `ValueError: Tier 'system' requires a registered architecture authority; multiple registered architecture authorities: ARCHITECTURE_INDEX.md, ARCHITECTURE_PLAN.md`. This is pre-existing at main 938ed119: `docs/GOVERNANCE_INDEX.md` and `ARCHITECTURE_INDEX.md` are unchanged by the PR, and earlier seals used `doc_tier: minimal`. | Owner decision, then either resolve the index registration (an UNPLANNED governance change) or amend the plan's `doc_tier`. Re-audit after any plan change. |
| S2 | VIOLATION (skill Step 4.7, same call) | The next check in the same call raises `ValueError: Declared term 'embedded governance runtime' has no entry in qor/references/glossary.md`. The plan declares three terms and defers their homes (`qor-logic-consumer.md`) to PR-2. Orphans, term-drift and cross-doc checks pass. | Amend the plan: write the glossary entries and homes in PR-1, or declare `terms: []` and move the terms to PR-2. Then re-audit. |
| S3 | DoD D4 not met as written | D4 requires `npm run test:node` with 0 failures, and the real win32-x64 VSIX passing all 13 probe steps locally at the exact head. On this host, test:node has 2 failures and the local probe passes 3 of 13 steps (Smart App Control; see below). | Owner decision on how D4 can be met. The Judge cannot grant this deviation. |

All three audits (iter1, iter10, iter11) printed S1 and S2 in their Documentation Drift sections as advisory. The same pattern produced Failure Entry #336 (#974).

## Reality = Promise (code): verified

- **Planned files**: all 36 Affected Files entries exist. None is MISSING.
- **UNPLANNED (WARNING, disclosed in #1026)**: `FailSafe/extension/src/test/scripts/embeddedRuntimeFixtures.cjs` (a shared test fixture helper). Other changed paths: `docs/ARCHITECTURE_PLAN.md` (one paragraph on platform packaging), `docs/FEATURE_INDEX.md` (inventory rows) and governance records.
- **Runtime-affecting source**: `git diff 77978fc2 39042745` changes only `native-vsix-qualification.yml`, `releaseWorkflow.test.cjs`, `RELEASE_RECOVERY.md`, `FEATURE_INDEX.md` and records. No file under `FailSafe/extension/scripts/` changed.
- **Razor** (TypeScript AST, run by the Judge on 21 new or changed scripts and tests): largest function 31 effective lines (a test callback), nesting at most 3, 0 nested ternaries, every file at most 216 lines. `validate-vsix.cjs` is 300 lines, a declared oversize file with a net change of +2 (LD12).
- **Stubs and markers**: no TODO, FIXME or NotImplemented. The only `console.log` is the probe CLI's designed per-step output.
- **Tests**: the new suites invoke their units and assert named rejection reasons. None is presence-only.
- **LD15 release block** (re-run by the Judge): `release-artifacts.cjs runtime-release-block` on a set containing an `extension/runtime/` entry gives `[FAIL] embedded-runtime-release-integration-pending`, exit 1. On a set without a runtime it gives PASS, exit 0. `release.yml` has the four unconditional block steps (lines 136, 184, 242, 309), and `grep -c qualification_only release.yml` is 0.
- **Local real artifact at HEAD**: `package-target.cjs win32-x64 --with-runtime` built manifest `dda0dcc4577afed6b75f08c23b17047bfe2b98626d8182d1b9d3c9378eef7cad` (equal to the lock), a 16251388-byte VSIX, and `validate-vsix.cjs --require-runtime` passed. On the per-PR path, `linux-x64` without the flag packaged and validated.

## Independent verification of qualification run 46471074706

Checked with `gh run view` and the full job logs; the evidence file was not relied on.

- Head `39042745af3eada7ae08c7a6eca033d8dac95756`, `workflow_dispatch`, conclusion success, 9 of 9 jobs.
- The published-lookup rehearsal was skipped and the qualification-only notice was emitted (LD19).
- All 8 `[PASS] Embedded runtime <target>: manifest ...` digests equal `runtime-lock.json`, and all 8 VSIXs validated.
- Each leg's SQLite load step succeeded (host or `node:22-alpine` container), and each probe step succeeded.
- The logs contain 104 `[PASS] step` lines (8 x 13) and 0 `[FAIL]` lines. All 8 JSON summaries report 13/13 ok, with cold starts of 279-1204 ms.

## Verification commands

| Check | Result |
|---|---|
| governance-health skill-entry | 8/8 OK |
| `npm run compile` (PowerShell) | exit 0 |
| `npm run lint` | exit 0; 0 errors, 138 pre-existing warnings |
| `npm run test:node` (PowerShell) | 1281 tests, 1268 pass, 2 fail, 11 skipped. The failures are `pythonResolution.adversarial` T13(g) and its LD20 wrapper. The Judge reproduced `pip3.exe` "blocked by an Application Control policy" directly, and `VerifiedAndReputablePolicyState` = 1. The suite is untouched by the PR. |
| `npm test` (vscode-test, PowerShell launched from Git Bash) | default configuration: 6228 passing, 34 pending, 4 failing (census 591/591). Architecture configuration: 19 passing. T1.22 and T1.24 pass. The 4 failures are outside PR-1. Two are the Voice Pack #707 tar tests: GNU tar reached through the inherited Git Bash PATH reads `C:` as a remote host, the documented tar issue. Two are Bicameral install-handler cases: no trusted pip on this host, as in the #990 N3 precedent. |
| PR-1 suites inside test:node | all pass (no PR-1 test among the failures) |
| actionlint 1.7.12 (scratchpad binary, not blocked) on both workflows | exit 0, no findings |
| local probe on the HEAD-built win32-x64 VSIX | exit 1. Steps 1-8, 11 and 12 fail with exit 3236495362 (0xC0E90002); steps 13, 9 and 10 pass. Code Integrity 3077 events show blocked loads. |
| `verify-ledger --post-anchor --boundary 382` | post-anchor clean |
| `governance:ledger-fork` | exit 0 (1047 entries) |
| intent_lock verify | VERIFIED. See the staging note. |
| skill_admission / gate_skill_matrix / substantiate_gates (`--skill` installed SKILL.md) | ADMITTED / 0 broken / 10 gates, order verified |
| secret_scanner (`--staged`, and `--files` on the 51 changed source files) | exit 0 |
| procedural_fidelity, dod_check, session_id_lint | exit 0 |
| merge_velocity | exit 0 (strained) |
| skill_size_budget | WARN only (37.0 KB) |
| data_api_acl | SKIP (no migrations) |
| install_drift | OK |
| plan_text_consistency_lint `--check` | exit 0 |
| feature_index_verify `--snapshot 2026-11-29T0214-0294e7` | total 809, verified 769, unverified 0, n/a 40 |
| doc_integrity strict (Step 4.7) | **FAIL**: S1, S2 |
| doc currency (Step 6.5) | WARN: README.md and CHANGELOG.md untouched (feature class, no release in scope) |
| publication_boundary_lint | 612 findings, structural. Those in issue-463 evidence are illustrative paths, and the user name appears nowhere. |
| BACKLOG | no open Security or Development Blockers |
| version (Step 2.5) | `version_applicability` needs `pyproject.toml`, so it SKIPs. `FailSafe/extension/package.json` 6.0.13 equals tag v6.0.13, and owner decision 12 keeps 6.0.13. The release-class bump, stamp and tag are not reached because the seal was refused. |

**Staging note**: `.agent/staging/AUDIT_REPORT.md` held the program plan iteration-7 VETO, which is byte-identical to `AUDIT-PLAN-iter7.md` (sha256 aabe55ac...). Intent lock verify then reported DRIFT against its captured audit snapshot (be7acbb4...). As the caller authorized, the Judge copied `AUDIT-PR1-PLAN-iter11.md` (be7acbb4...) into the staging file, and the lock then VERIFIED. No content is lost.

## D4 determination: NOT MET as written

| D4 clause | Status |
|---|---|
| T1.x in test:node | met |
| T1.22, T1.24 in vscode-test | met |
| per-PR packaging path | met |
| 8-leg qualification at the PR head | met (39042745) |
| test:node 0 failures | not met: 2 host-policy failures in an untouched suite |
| local 13/13 probe at the exact head | not met: 3/13 under Smart App Control |

Substitute evidence supports the local probe clause in substance:

- The 2026-11-29 local probe at 77978fc2 passed 13/13 on a VSIX with the same manifest digest. No runtime-affecting file changed after 77978fc2.
- The CI win32-x64 and win32-arm64 legs passed 13/13 at 39042745.

Substituting this evidence changes the plan's DoD, so it needs an owner decision. The Judge cannot approve with a deviation.

## What this record claims and does not claim

**Claims**:
- The code matches the plan.
- The runtime is reproducible across hosts for all 8 targets.
- All 8 targets pass the probe on hosted runners at 39042745.
- The release block refuses runtime sets.
- The ledger is intact.

**Does not claim**:
- A seal.
- That D4 is met.
- That Step 4.7 passes.
- Embedded-runtime behavior on Windows hosts that enforce Smart App Control or WDAC. The unsigned python-build-standalone PE files and the distlib launchers are blocked there. This is the scope of owner decision 8 (release-integration signing), and it is a product risk for any Windows user with Smart App Control on.
- Release eligibility, merge or exact-head PR CI.

## Disposition

The session is NOT sealed, and no seal tag, version bump, commit, push or dispatch was made. The PR-1 session gate (`.qor/gates/2026-11-29T1625-7fd869/substantiate.json`) records verdict FAIL. Required:

1. Make an owner decision on S1, S2 and S3.
2. Amend the plan where needed and re-audit.
3. Re-run /qor-substantiate.
