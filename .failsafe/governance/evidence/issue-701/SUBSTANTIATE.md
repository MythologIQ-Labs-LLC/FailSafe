# SUBSTANTIATION REPORT: plan-701-version-applicability-nested (iteration 3)

**Timestamp**: 2026-12-09T23:15:47Z
**Phase**: SUBSTANTIATE
**Judge**: The Qor-logic Judge, a fresh-context independent subagent. It authored none of the research, plan, audits, code, tests or implementation records.
**Session**: `2026-12-09T2210-f2fdcc`
**Target**: branch `fix/701-version-applicability-nested` (issue #701; isolated worktree, never pushed, no PR)
**Pre-seal head**: `acff61abe1bad6272fa12b7c5b00be1e98c4bbe3` (the value of `--expect-head` and the sealed head)
**Pinned base**: `17453f72d5fd8840083e0a4a91544f048e9f76b6` (`origin/main`, confirmed with `git ls-remote origin main` and a fresh fetch at seal time; unchanged since the plan, so plan Q2 does not apply)
**Plan**: `.failsafe/governance/plans/plan-701-version-applicability-nested.md` iteration 3, sha256 `fa0146f26b2bddcb598eb04b03a273e4db923e03d615dea4f27fc19592264667` (working copy, LF-normalized, and the value the emitter pinned)
**Authority chain**: owner Option B direction (issue #701 comment 7567270165, amending the reconstruction disposition 7564411359; pre-native plan input 7565620758). #1142 RESEARCH BRIEF; #1143, #1145, #1147 PLAN; #1144, #1146 GATE TRIBUNAL VETO (stand); #1148 GATE TRIBUNAL PASS L2 (`AUDIT-PLAN-iter3.md`); #1149 IMPLEMENT (`IMPLEMENTATION.md`, `tests-red.md`). Historical seal #984 (the `2dad165e` line) and the later line's #1056-#1058 are custody history only; none of their verdicts is carried or relied on here.
**Risk Grade**: L2
**change_class**: governance (non-release; Step 7.5 version bump and Step 9.5.5 tag skipped; no CHANGELOG stamp)
**Tooling**: qor-logic 0.176.1 (frozen, not modified), QOR_SKILL_ACTIVE=substantiate, QOR_MODEL_FAMILY=claude; CPython 3.11.9; Node 24; Windows 11 Pro; Git Bash

## VERDICT: PASS (SESSION SEAL, Entry #1150)

Reality = Promise. The carried blobs are byte-identical to `2dad165e`, the red run reproduces exactly the 12 red-marked tests on behaviour, the corrected code passes 43 tests with the one disclosed skip, the real-repository probe matches DoD D4, the Razor holds, the README keeps main's text as a byte prefix, nothing under `FailSafe/` or `.github/` changed, and the ledger chain from main's #1141 recomputes.

## Reality vs Promise

| Promise | Reality |
|---|---|
| LD1 / Phase 1: one commit carrying the four `2dad165e` blobs, nothing else | `deb1ac97` (parent `4c57694a`) adds exactly four paths; blob ids `ebfb9e2e` (`version_applicability_nested.py`), `a242fb17` (`nested_manifest_git.py`), `2577b732` (`test_version_applicability_nested.py`), `68016048` (`test_nested_manifest_git.py`) equal `git ls-tree 2dad165e tools/governance/` |
| Phase 2 red: new test module committed before any source change | `5d64c039` adds only `test_nested_manifest_identity.py` and `tests-red.md`; no test file changes in `e6e5267b` (assertions identical red to green) |
| Phase 2 green: LD2, LD3, LD9, LD10 in the three planned files | `e6e5267b` changes exactly `nested_manifest_git.py`, `version_applicability_nested.py` and adds `nested_manifest_version.py` |
| LD2 byte identity, no git command for the working copy | `worktree_identity` walks components with `os.lstat`, refuses `S_ISLNK` or the reparse attribute (read with `getattr`), wrong file types, reads the leaf once, accepts only the exact blob or the exact CRLF image of a CR-free blob; refusal texts contain `differs from commit` and `is a link or reparse point`; no `diff`/`status` call remains (`grep` finds none) |
| LD3 one declaration from the hashed bytes | `verdict` calls `plan.read_bytes()` once; `declared_class` requires one `^\*\*change_class\*\*:` line and one pinned `_CHANGE_CLASS_RE` match; `plan_sha256` from the same bytes; `_decode` renamed `decode` |
| LD9 canonical root version | `canonical_version` parses with `json` (repeated-key hook, `parse_constant` refusal) or `tomllib`, walks object/table steps only, refuses `ValueError` and `RecursionError` as `does not parse`; `verdict` compares with `%d.%d.%d` of the single pattern match |
| LD10 explicit root | `--repo-root` is `required=True` |
| LD4 unchanged remainder | pins, `_PinnedSource`, AST class sets and pattern shapes, verified object walk, single-match rule, vacuous-tag refusal, governance route and exit codes 0/1/2 unchanged; the 29 carried tests pass unmodified |
| LD5 README appended after line 118, main's README a byte prefix | main's README (blob `43cc3f1a`, 118 lines), LF-normalized, is a byte prefix of the head README (226 lines); the #701 section starts at line 120 after the #699 and #467 sections |
| No frozen, workflow, version, tag or `FailSafe/` change | `git diff --name-only 17453f72 HEAD -- FailSafe/ .github/` is empty; tree `HEAD:FailSafe` = `17453f72:FailSafe` = `499db6ad`; no tag created |
| Intent lock | captured at `4c57694a`; `intent_lock verify --session 2026-12-09T2210-f2fdcc` -> `VERIFIED` |

**UNPLANNED (warning, non-blocking, recorded in the ledger)**: (1) `worktree_identity` takes a fourth parameter `commit` beyond the plan's three-parameter signature; LD2's own refusal message must name the commit id, which the three-parameter signature cannot produce, so the extra parameter carries out the plan's message rule and changes no behaviour. (2) LD3's check sits in a helper `declared_class` called from `verdict`. The implementation record states no deviation; these two are signature-level and are disclosed here.

## Tests (LD6)

Every Python run used `-X pycache_prefix` set to a fresh mktemp directory, confirmed empty at start. Red and green suites ran on `git archive` extractions of the named commits in the Judge's own scratch directory; this worktree's checkout was never changed. Raw logs stay in local scratch.

| Run | Tree | Prefix basename | Result | Raw log sha256 |
|---|---|---|---|---|
| red: `test_*nested*.py` | `5d64c039` (carried code + new tests) | `tmp.ENlMJAcdxd` | 43 run, 23 failures, 0 errors, 1 skip; distinct failing tests exactly the 12 marked red, every failure an `AssertionError` on exit code, fsmonitor marker or plan open count; CR-holding guard passes; 29 carried pass | `9e62f6dbbe8b84ab357547e62b07cbeaeb16c4d105dad5731ff8419aeaec76c8` |
| green: `test_*nested*.py` | `acff61ab` | `tmp.kizByOwMwB` | 43 run, 42 pass, 0 fail, 1 skip (`test_linked_leaf_is_refused`: file symbolic links unavailable, `os.symlink` OSError) | `9656b7cf036ef35506611fff3eafac43703e403cb64a79b06db8c2f39dc0ca23` |
| #699 emitter `test_ssdf_governance_emit*.py` | `acff61ab` | `tmp.m00egeN1pc` | 27 run, OK | `b4b9c8f9982326d985949f6b49973ff802faea5db19b193f0366f5452f2ca373` |
| real-repository probe (`feature` probe plan outside the repository), `python -I` | this worktree at `acff61ab` | fresh | exit 0; target [6, 1, 0]; current_highest [6, 0, 13]; highest_tag v6.0.13; tag_count 69; blob `c5e9a878e1e5b74e98dda491447ec647e5990d88` (= `git rev-parse HEAD:FailSafe/extension/package.json`); head `acff61ab`; the CRLF working copy accepted as the exact image | - |

Presence-only gate: every new test runs the checker (subprocess or `V.verdict`) and asserts exit code, stdout/stderr text or a side effect; the red run shows 12 of them fail on the carried behaviour, and the CR-holding guard asserts a refusal the new rule must keep.

## Section 4 Razor

| File | Lines | Longest function | Max nesting | Nested ternaries |
|---|---|---|---|---|
| `version_applicability_nested.py` | 249 | 19 (`verdict`) | 2 | 0 |
| `nested_manifest_git.py` | 176 | 21 (`worktree_identity`) | 3 | 0 |
| `nested_manifest_version.py` | 53 | 10 (`canonical_version`) | 2 | 0 |
| `test_nested_manifest_identity.py` | 178 | 15 | 2 | 0 |

Measured with `ast` (function span, control-statement depth). Within the plan's 250-line, 40-line and depth-3 budgets.

## test:node

`npm --prefix FailSafe/extension run test:node` at `acff61ab`: 1610 tests, 1569 pass, 2 fail, 39 skipped (raw log sha256 `97ebc8207a305cff226aed5c23bcf454e0a190a0e156256f67c0cc8198c55ff2`). The two failures are the implementer's: `T13 (g): AdapterService.checkState never reports the planted interpreter` (assertion `state.pipAvailable === true` is false) and `LD20`, which counts T13 (g). Root cause found by the Judge: `AdapterService.checkState` probes `pip3 --version` then `pip --version`; on this host both `Scripts/pip3` and `Scripts/pip` on PATH fail to launch (`Permission denied`, exit 126) while `python -m pip` works. That is a host condition. The `FailSafe/` tree at the head is the same git tree as main's (`499db6ad`), so the same test code runs either way, and the #699 merge seal (#1141) recorded 0 failures for this suite on an earlier host state. Ruling: host-environmental, not introduced by #701. A separate clean-main checkout run was not performed (identical `FailSafe/` tree; disclosed).

## Step 7.4 SSDF line

The frozen `ssdf_tagger` CLI rejects the class (negative control at seal time: `invalid choice: 'governance'`, exit 2). Step 7.4 used the approved #699 emitter on a clean tree at the pre-seal head:

`python -I -X pycache_prefix="$(mktemp -d)" tools/governance/ssdf_governance_emit.py --change-class governance --base-ref origin/main --repo-root . --expect-head acff61abe1bad6272fa12b7c5b00be1e98c4bbe3 --expect-base 17453f72d5fd8840083e0a4a91544f048e9f76b6 --plan .failsafe/governance/plans/plan-701-version-applicability-nested.md --expect-plan-sha256 fa0146f26b2bddcb598eb04b03a273e4db923e03d615dea4f27fc19592264667 --evidence-issue 701 --session 2026-12-09T2210-f2fdcc`

Result: exit 0, `**SSDF Practices**: PS.2.1` (prefix `tmp.qQSD6RhmeM`). Independent recomputation: frozen `compute_tags("governance", files)` over `git diff --name-only 17453f72...acff61ab` (58 files) with frozen `format_tag_line` -> `**SSDF Practices**: PS.2.1`. Equal.

**SSDF Practices**: PS.2.1

## Version validation (Step 2.5)

Frozen `version_applicability.validate(plan, ".")` -> `ok=True, classification='version-not-applicable', change_class='governance'` (LD7). No bump, no tag.

## Ledger and records

- #1142-#1149 recomputed with frozen `chain_hash` from main's #1141 chain `2afb93658b6825ca50b0859ae3b7f324b0c56d37897560858c3ab4e2983faca7`: every Previous Hash links, every Chain Hash recomputes. Content hashes equal the LF sha256 of their reports (#1142 research brief, #1144/#1146/#1148 audit reports, #1149 implementation record) or, for the PLAN entries #1143/#1145/#1147, of the plan iteration they name (`plan-iter1.md`, `plan-iter2.md`, the iteration 3 plan). Tail before this seal: `7659c4131fdc1d7dd9d592dc64a7b84a00302d528c53e3e11180ce2828e6a26e`.
- Main's `META_LEDGER.md` (3014374 bytes) and `SHADOW_GENOME.md` (405221 bytes) are exact byte prefixes of the head blobs; no added ledger or Shadow Genome line holds a byte outside ASCII.
- `.agent/staging/AUDIT_REPORT.md` equals `AUDIT-PLAN-iter3.md` (LF) and carries `VERDICT: PASS`; `verdict_reconcile` against `audit.json`: 0 findings.

## Validation

| Command | Result |
|---|---|
| `qor-logic governance-health --profile skill-entry` | 8/8 OK |
| `qor-logic reliability intent_lock verify`, `skill_admission qor-substantiate`, `gate_skill_matrix` | VERIFIED; ADMITTED; 32 skills, 0 broken |
| `qor-logic verify-ledger --post-anchor --boundary 382` | post-anchor clean (pre-anchor residuals disclosed) |
| `npm run governance:ledger-fork` | rc 0 (1167 entries inspected) |
| `npm run test:citation-parity` | rc 0 (60 tracked plans) |
| `secret_scanner --files <every added or modified file of 17453f72..HEAD>` | rc 0 (consumer allowlist 1 token) |
| `procedural_fidelity --session 2026-12-09T2210-f2fdcc` | rc 0 |
| `dod_check --plan <plan>` | rc 0 |
| `merge_velocity_check --window-days 7` | healthy, merge_ok |
| `skill_size_budget_lint` | rc 0 (one WARN: the installed substantiate skill at 37.0 KB, below the 40 KB abort) |
| `data_api_acl_lint` | SKIP, no SQL migrations (disclosed) |
| `install_drift_check --host claude --scope auto` | local install matches repo source |
| `feature_index_verify` | total 823, verified 783, unverified 0, n/a 40; the plan touches no feature row |
| `doc_integrity.run_all_checks_from_plan(plan gate, strict=True)` | PASS (tier standard, terms none) |
| `qor-logic governance-index --advance-last-reviewed 2026-12-09 --enforce` | rc 0, no drift; a dedicated SUBSTANTIATE line is prepended per the #699 seal precedent and the command re-run after the seal records: rc 0 |
| Step 7.7 `qor-logic reliability seal_entry_check --ledger docs/META_LEDGER.md --plan <plan>` | rc 1, `no parseable latest entry` after the warning that the plan file name is not `plan-qor-phase<N>-<slug>.md`. The same command on an archive of main `17453f72` (tail #1141, plan-699) gives the same rc 1 and message: a standing incompatibility of the frozen checker with this repository's plan naming, not a defect of this change. Substitute evidence: the independent recomputation of #1142-#1149 (Ledger and records) and of this seal's entry after its append (link, chain, content hash) and `governance:ledger-fork` rc 0 after the append (previous-hash labels unique) |
| Step 7.8 `gate_chain_completeness --phase-min 52` | rc 0 with WARN: 0 sessions inspected, so completeness is unverified by the tool; the Judge confirmed `research`, `plan`, `audit`, `implement` and `substantiate` artifacts with provenance sidecars exist for session `2026-12-09T2210-f2fdcc` |

## Publication boundary (Step 4.6.14)

Scope structural. Added files (52): 0 findings from frozen `scan_text`. Modified files keep main's counts: `META_LEDGER.md` 28/28, `SHADOW_GENOME.md` 5/5, `GOVERNANCE_INDEX.md`, `README.md`, `AUDIT_REPORT.md` and the session pointer 0/0. Repository-wide `publication_boundary_lint`: 724 findings at the head and 724 on an archive of `17453f72`; rc 1 is pre-existing repository debt, not a pass. Identifier and local-path scan of every added line of `17453f72..acff61ab` and of all 12 branch commit messages: 0 hits.

## Open admission conditions (not claimed by this seal)

- **A1 Capable-host symlink run**: `test_linked_leaf_is_refused` skipped on this host (WinError 1314). The owner requires the leaf-link case to be qualified on a host that can create file symbolic links before final admission. Pending.
- **A2 POSIX**: the linked-ancestor red and green are established on Windows (junction) only; POSIX symbolic-link behaviour was not run (audit iteration 3 N1).
- **A3 Merge order**: if any lane lands on main before this branch merges, plan Q2 applies: merge main, re-chain this branch's entries after main's tail and return through implement and substantiate with a new pre-seal head. This seal does not carry over.
- **A4 Tag completeness**: the probe used the local tag set (69 `v*` tags, highest v6.0.13); the operator compares with the remote's tags at admission.

## Non-blocking disclosures

- **N1**: the two UNPLANNED signature-level items above.
- **N2**: test:node 2 host-environmental failures (pip launcher denied on this host); no clean-main rerun.
- **N3**: publication_boundary_lint rc 1 (724 standing findings; #701 adds 0).
- **N4**: the checker's tests are local evidence, not run by repository CI (plan boundaries).
- **N5**: the substantiate gate's `ai_provenance.human_oversight` is `pass`, as in earlier seals, because qor-logic requires an operator decision value for this phase. It records the coordinating instruction to seal on PASS; it is not a separate owner review. Admission and merge remain the owner's decision.
- **N6**: the Judge did not run `prepush-validate.ps1` or the extension-host suites.
- **N7**: Step 7.7 `seal_entry_check` rc 1 is pre-existing on main (see Validation); Step 7.8 inspected 0 sessions. Step 8.5 `dist_compile` and Step 7.9 spec fold not run: this consumer repository holds no Qor skill source and the plan declares no spec deltas. Step 9.5.4 `seal_trailer_check` not run: the seal commit uses this repository's established `Co-Authored-By` trailer form (as seal #1141), not the full `commit_trailer()` form.

## Disposition

Sealed at Entry #1150 (branch-local). Not pushed, merged, released or tagged.
