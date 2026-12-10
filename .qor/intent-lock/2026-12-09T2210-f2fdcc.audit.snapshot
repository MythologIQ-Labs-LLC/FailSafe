# AUDIT REPORT

**Tribunal Date**: 2026-12-09T22:52:00Z
**Target**: `.failsafe/governance/plans/plan-701-version-applicability-nested.md` (iteration 3, sha256 fa0146f26b2bddcb598eb04b03a273e4db923e03d615dea4f27fc19592264667 LF-normalized, committed at `8f65fc15`)
**Plan binding**: `.qor/gates/2026-12-09T2210-f2fdcc/plan.json` (byte-identical to `plan-iter3.json`); `check_prior_artifact` found it and it is valid.
**Prior verdicts**: VETO L2, ledger #1144 (`AUDIT-PLAN-iter1.md`, grounds V1-V3); VETO L2, ledger #1146 (`AUDIT-PLAN-iter2.md`, grounds V1-V2), both under `.failsafe/governance/evidence/issue-701/`.
**Research**: `docs/research-brief-701-nested-manifest-reconstruction-2026-12-09.md` (ledger #1142).
**Baseline**: protected `main@17453f72d5fd8840083e0a4a91544f048e9f76b6` (tree `c94e99a5`, the merge base of the branch); installed frozen qor-logic 0.176.1 on CPython 3.11.9 (three pins re-hashed: `2bcf5b81...a7147c`, `64782f68...6515ac`, `ca6eb4d1...e4dbb`).
**Session**: `2026-12-09T2210-f2fdcc`
**Risk Grade**: L2
**Auditor**: the Qor-logic Judge, a fresh-context subagent. It wrote none of the research, plan or code and did not audit iterations 1 or 2. `audit_risk_score` returned `option_b_required: true` (high-citation-surface); this review is the Option B review. No external reviewer or codex plugin is configured (solo mode; `capability_shortfall` emitted to the local, untracked shadow log).
**Step 0**: `plan_iteration_status_lint` exit 0. Unchanged-plan short-circuit `should_skip=False` (content hash `fa0146f2...` differs from iteration 2). Cycle-count `check` and `check_session_total` both None. The explicit plan path was used because the frozen resolver refuses `fix/` branches.
**Health and ledger**: `governance-health --profile skill-entry` 8/8 OK. `verify-ledger --post-anchor --boundary 382` post-anchor clean.

---

## VERDICT: PASS

---

### Executive Summary

Iteration 3 closes both grounds of #1146, and the three grounds of #1144 stay closed. The Judge built all 14 planned tests from the plan text in a session scratch directory (never in the repository) and ran them with the 29 carried tests against `git archive 2dad165e tools/governance`:
- 43 tests ran: the 29 carried tests pass, exactly the 12 red-marked tests fail, the CR-holding guard passes, and the leaf-link test skips (`WinError 1314`, Q1).
- Each of the 12 failures is behavioural: a wrong exit code, a written fsmonitor marker, or 2 plan opens instead of 1. None fails on wording.

The Judge then drafted LD2, LD3, LD9 and LD10 from the plan text alone, in scratch:
- All 43 tests pass, with the one leaf-link skip.
- The Razor holds.
- A 30-case manifest fuzz and a plan/argument sweep end only in exit 0 or a refusal with exit 2. None ends in a traceback or exit 1.
- The real-repository probe gives exit 0, target `[6, 1, 0]`, `highest_tag` `v6.0.13` and blob `c5e9a878`.

Every citation in LD1 to LD10 was re-walked. The ledger chain #1142 to #1147 is exact. No binding ground remains.

### Closure of prior grounds

| Ground | Iteration 3 answer | Judge result |
|---|---|---|
| #1144 V1 owner-rejected duplicate or non-root JSON version | LD9, LD10 (unchanged from iteration 2) | CLOSED. On the carried code, both repeated-key cases and all 9 canonical-root cases exit 0 with target `[6, 1, 0]`, and a run without `--repo-root` from the fixture directory exits 0. With the draft, each one exits 2 with the planned message. Scope: owner comment 7565620758 ("Require explicit repo root"; "duplicate JSON keys and mismatched canonical root version"). |
| #1144 V2 same-bytes test not red | Count every `Path.open` of the plan | CLOSED. Python 3.11.9 `pathlib.py`: `read_bytes` opens through `self.open` (line 1050) and `read_text` does too (line 1058). On the carried code the assertion fails with `2 != 1`. The draft (`plan.read_bytes()` once) passes. |
| #1144 V3 CRLF red claim depends on host | Repository-local `core.autocrlf` | CLOSED. The host's system `core.autocrlf` is `true`. On the carried code the CRLF image with local `false` exits 2 (`differs`), and the first-line-CRLF near image with local `true` exits 0. Both are red regardless of the host's setting. |
| #1146 V1 red-first counts and D4 false | 12 marked red (linked ancestor now marked, red on behaviour); CR-holding test green; leaf may skip | CLOSED. There are exactly 12 "Red on Phase 1" marks. The Judge's red run fails exactly those 12 and no others. The linked-ancestor test exits 0 on the carried code (a junction to identical bytes). The CR-holding test passes. D4 ("12 red-marked tests fail on the Phase 1 commit"; "43 tests, at most one disclosed skip") is met on this host. |
| #1146 V2 LD9 traceback path | Every step of the root path must be an object or table; four cases added | CLOSED. Each of the following exits 0 on the carried code: `[{"version":"6.0.13"}]` as `package.json`, `[[project]]`, `project = "x"` with a version under `[tool.y]`, and `[[package]]` as `Cargo.toml`. The draft, which follows the amended LD9 text (refuse unless each step is a mapping), refuses each with exit 2 and `no string version in its <root object/project/package>`. |

### Independent reproduction (disposable fixtures in a session scratch directory)

| Claim | Judge result |
|---|---|
| LD1: the four blobs at `2dad165e` and `8b16b9a8` | MATCH: `ebfb9e2e`, `a242fb17`, `2577b732` and `68016048` at both commits. |
| Phase 1: 29 carried tests green | MATCH. They pass in the red run (`-X pycache_prefix=<fresh>`, `unittest discover -p "test_*nested*.py"`). |
| LD2 citation | MATCH: line 141 is `git(repo_root, "diff", "--quiet", commit, "--", path)`. |
| LD3 citations | MATCH: line 193 is `parse_change_class(plan)` and line 197 is `plan.read_bytes()`. Frozen `governance_helpers.py` line 72 is `m = _CHANGE_CLASS_RE.search(text)`. `_decode` has one caller at `2dad165e` (line 144), as LD3 now states. |
| LD5 README | MATCH: blob `43cc3f1a`, 118 lines, `## ssdf_governance_emit.py (#699)` at line 8, `## append_epoch_entry.py (#467)` at line 115. |
| LD6 `.gitignore` line 151 | MATCH: `tools/governance/__pycache__/`. |
| LD7 frozen route (lines 50-60) | MATCH. Frozen `validate` on this plan returns `version-not-applicable`, `current_highest (6, 0, 13)`. |
| LD8 emitter and #699 re-chain precedent | MATCH: `tools/governance/ssdf_governance_emit.py` and `.failsafe/governance/evidence/issue-699/LEDGER-RECHAIN.md` exist. |
| LD9 real manifest | MATCH: blob `c5e9a878e1e5b74e98dda491447ec647e5990d88`. The draft's LD9 accepts it: no repeated key, and the root `version` `6.0.13` equals the single `_JSON_RE` match. |
| D4 real-repository probe (draft, `-I -X pycache_prefix=<fresh>`, feature probe, `--manifest FailSafe/extension/package.json --repo-root .`) | MATCH: exit 0, target `[6, 1, 0]`, `current_highest [6, 0, 13]`, `highest_tag` `v6.0.13`, `tag_count` 69, blob `c5e9a878`, head `8f65fc15`. No `__pycache__` was written beside the tool. |
| Red-first, the 12 marked tests (carried code) | MATCH, all behavioural. Assume-unchanged and skip-worktree: exit 0. Fsmonitor: marker written. CRLF image: exit 2. Near images: first-line variant exit 0. Linked ancestor: exit 0. Conflicting declarations: exit 0 in both orders. Duplicate or invalid declaration: exit 0 for both bodies. Same bytes: 2 opens. Repository root: exit 0. Repeated keys: exit 0 for both. Canonical root: exit 0 for all 9. |
| Not red | CR-holding guard passes on the carried code (exit 2). Leaf link skips (`WinError 1314`). |

### Draft conformance (LD2, LD3, LD9, LD10 written from the plan text only)

- **LD2**: `worktree_identity(repo_root, path, blob)` walks each component with `os.lstat`. It refuses `S_ISLNK`, or `FILE_ATTRIBUTE_REPARSE_POINT` read with `getattr`. It refuses a non-directory ancestor or a non-regular leaf. It reads the leaf once and accepts only the exact blob, or its exact CRLF image when the blob holds no CR. `manifest_blob` prefixes the commit id, so a link refusal reads `<path> in the working tree differs from commit <id>: 'pkg' is a link or reparse point`. The carried `differs` assertions and the carried junction test stay green.
- **LD3**: the plan is read once. The draft refuses unless there is exactly one line matching `^\*\*change_class\*\*:` and exactly one match of the pinned `_CHANGE_CLASS_RE`.
  - Refused (exit 2): a BOM plan, a lone-CR conflict, a directory, a missing file and invalid UTF-8.
  - Accepted, as frozen `search` does: a declaration whose class is on the next line.
  - The plan itself is read as `governance` (`version-not-applicable`), and its `plan_sha256` equals its content hash.
- **LD9**: the 30-case fuzz covered:
  - repeated, escaped, nested and array-valued keys
  - BOM, NaN and Infinity, trailing data, a NUL byte
  - deep nesting in JSON and TOML (`RecursionError`), integers past the 4300-digit limit
  - lone surrogates, leading zeros
  - dotted and inline `project.version`
  - multi-line strings that hold a frozen match
  - Poetry-only and workspace-inherited versions, a doubled `[package]` table

  Every case exits 0 with a version equal to the parsed root version, or exits 2. None tracebacks or exits 1.
- **LD10**: without `--repo-root`, argparse exits 2 with empty stdout and stderr naming `--repo-root`.

### Violations Found

None.

### Audit Results

#### Prompt Injection Pass
**Result**: PASS. `prompt_injection_canaries` exit 0 over ARCHITECTURE_PLAN, META_LEDGER, CONCEPT, the plan and the brief. It printed 4 WARN `<script` code-span hits, all in historical META_LEDGER text.

#### Version-Applicability Pass
**Result**: PASS. `change_class: governance`; frozen `validate` returns `version-not-applicable` (LD7).

#### Security Pass
**Result**: PASS. There are no credentials, auth stubs or bypassed checks. The tool is read-only, and every refusal fails closed (exit 2).

#### OWASP Top 10 Pass
**Result**: PASS.
- A03: list-form argv, `shell=False`, `GIT_*` removed. LD2 removes the one git call that ran a configured program.
- A04: no error path exits 0 or 1. Draft evidence is above.
- A05: no secrets.
- A08: `json` and `tomllib` parse data only. `ast` reads literals. The one execution is of pinned, hash-verified bytes.

#### Ghost UI Pass
**Result**: PASS (not applicable). The plan has no UI.

#### Section 4 Razor Pass
**Result**: PASS (measured on the Judge's scratch draft).

| Check | Limit | Draft | Status |
|---|---|---|---|
| Max function lines | 40 | `check_repository` 20, `verdict` 19, `worktree_identity` about 16, `canonical_version` 8 | OK |
| Max file lines | 250 | `version_applicability_nested.py` 246 (tight); `nested_manifest_git.py` 173; `nested_manifest_version.py` 41; new test file 173 | OK |
| Max nesting depth | 3 | 3 (carried `_entry`); new code 2 | OK |
| Nested ternaries | 0 | 0 | OK |

#### Self-Application Sub-Pass
**Result**: PASS. `originating_remediation` is FailSafe #701. Its disciplines are "exactly one, source-bound" and "refuse, never a traceback".
- Applied to the plan itself: the plan has exactly one line-start `**change_class**:` declaration. Its in-text `hotfx` example sits inside a list-item code span, so a conforming checker reads it as `governance`.
- Its red-first evidence now reproduces against the carried commit.
- LD9's error paths are closed in the text, and the draft confirms them.

#### Test Functionality Pass
**Result**: PASS.

| Test | Invokes unit? | Asserts on output? | On `2dad165e` (Judge) |
|---|---|---|---|
| assume-unchanged dirty manifest refused | yes (CLI) | exit, stdout, stderr | red (exit 0) |
| skip-worktree dirty manifest refused | yes | exit, stdout, stderr | red (exit 0) |
| fsmonitor program not run | yes | exit, target, marker | red (marker written) |
| CRLF image accepted | yes | exit, target, blob | red (exit 2) |
| near images refused | yes | exit, message | red (first-line exit 0) |
| CR-holding blob CRLF copy refused | yes | exit | green (guard, as the plan states) |
| linked ancestor refused | yes | exit, names link | red (exit 0) |
| linked leaf refused | yes | exit | skipped (`WinError 1314`; Q1) |
| conflicting declarations refused | yes | exit, message | red (exit 0, both orders) |
| duplicate or invalid declaration refused | yes | exit | red (exit 0) |
| class and sha256 from the same bytes | yes (in process) | open count, hash, class | red (2 opens) |
| repository root required | yes | exit, stdout, stderr | red (exit 0) |
| repeated JSON keys refused | yes | exit, message | red (exit 0) |
| version outside the canonical root refused (9 cases) | yes | exit, message | red (exit 0, all 9) |

None is presence-only. `plan_test_lint` exit 0. `prose_test_lint` is not applicable: the plan adds no SKILL.md test.

#### Dependency Pass
**Result**: PASS. Standard library only (`json`, `tomllib` of Python 3.11). No new dependency.

| Package | Justification | <10 lines vanilla? | Verdict |
|---|---|---|---|
| (none) | - | - | PASS |

#### Macro-Level Architecture Pass
**Result**: PASS. Git and working-tree access stays in `nested_manifest_git.py`, manifest parsing goes in the new `nested_manifest_version.py`, and verdict assembly with frozen loading stays in the checker. There is no cycle: `nested_manifest_version` imports only `Refusal`.

#### Feature Test Coverage Pass
**Result**: PASS (exempt). The block declares None, and the plan touches only `tools/governance/` and governance records.

#### Infrastructure Alignment Pass (full re-walk, iteration 3)
**Result**: PASS.
- Every citation in LD1 to LD10 was re-walked against the current tree, `2dad165e`, `8b16b9a8`, `17453f72` and the installed frozen sources (table above).
- `plan_grep_lint` truth-checked 5 citations with 0 warnings. `runtime_contract_walk` reported 0 findings.
- New files (`nested_manifest_version.py`, `test_nested_manifest_identity.py`) are declared NEW in Affected Files. Cross-module names (`worktree_identity`, `decode`, `canonical_version`) are declared in the Phase 2 Affected Files.
- The Delivery-Branch Currency check passes: the branch's merge base is protected main `17453f72`, and `delivery_branch_lint` exit 0.

#### Filter-Stage Ordering Coherence
**Result**: PASS. The order is:
1. read the plan once
2. one declaration
3. route (governance returns before any manifest read)
4. repository checks
5. HEAD
6. verified walk
7. working-tree identity
8. single match
9. canonical root (needs the decoded verified blob and the match)
10. tags

Every stage's preconditions run before it.

#### Orphan Pass
**Result**: PASS.

| Proposed file | Entry point connection | Status |
|---|---|---|
| `nested_manifest_version.py` | imported by `version_applicability_nested.py` | Connected |
| `test_nested_manifest_identity.py` | matched by `test_*nested*.py` in the CI command | Connected |

#### Pre-audit lints (WARN-only)
- `ci_coverage_lint`, `plan_enumeration_lint`, `plan_text_consistency_lint`, `delivery_branch_lint`, `plan_signature_widening_caller_lint`, `plan_data_round_trip_lint`, `plan_feature_tdd_lint` and `gate_schema_freeze_lint`: exit 0.
- `workspace_fragility_check`, `plan_live_progress_lint` and `publication_boundary_lint`: repository-wide pre-existing findings. None is in this plan or in the `issue-701` records.
- `sg_closure_lint`: crashed on a missing in-package doctrine path. This is a frozen tooling defect, not a defect of this plan.

### Notes (non-binding)

- **N1**: The red mark on `test_linked_ancestor_directory_is_refused` rests on the Windows junction, which the carried `git diff` follows. On a POSIX host the test uses a directory symbolic link. Git may treat a symlinked leading directory as a change, so that test could be green on the carried code there. D4 is met on the Windows qualification host that Q1 names. The implement record should name the host its red run used.
- **N2**: Under LD9 an escaped root key (`"version"`) with a nested plain match of equal value is accepted. The verdict version still equals the parsed root version, so the "exactly one, canonical" rule holds.
- **N3**: Not run by the Judge: `npm --prefix FailSafe/extension run test:node` and `governance:ledger-fork` (records-only audit commit, no push). The leaf-link test could not run on this host.

### Ledger verification

- The `docs/META_LEDGER.md` blob on main is a byte prefix of the HEAD blob (3014374 of 3029392 bytes; the index holds LF, the working copy CRLF, LF-equal). Main's tail #1141 chain is `2afb93658b6825ca50b0859ae3b7f324b0c56d37897560858c3ab4e2983faca7`.
- Each entry was recomputed with frozen `chain_hash`. Every content hash equals the LF-normalized sha256 of its report at HEAD, and every previous hash equals the prior chain:

| Entry | Report | Chain hash |
|---|---|---|
| #1142 | brief | `8bd33802410060a9...` |
| #1143 | `plan-iter1.md` | `f9f59de159e98223...` |
| #1144 | `AUDIT-PLAN-iter1.md` | `59b9e459bd055980...` |
| #1145 | `plan-iter2.md` | `df9fe94729999b5f...` |
| #1146 | `AUDIT-PLAN-iter2.md` | `d20f798cb4d44fee...` |
| #1147 | the plan (iteration 3) | `2edd646e1fe6269ab32188f54855e6e9db9dbdbd84006e5c0e3174c4f0c0f214` |

### Documentation Drift

None. `terms: none`, `doc_tier: standard`; `render_drift_section` returned an empty string.

## Process Pattern Advisory

<!-- qor:veto-pattern-advisory -->
No repeated-VETO pattern detected in the last 2 sealed phases.

### Disposition

PASS, L2. Implementation is admitted for plan-701 iteration 3 as written. Next: `/qor-implement`.
- Phase 1 carries the four `2dad165e` blobs exactly.
- Phase 2 commits `test_nested_manifest_identity.py` and runs it red against the Phase 1 commit before any source change. The implement record names the host and the leaf-link outcome.
- Phase 3 appends the README with main's README as a byte prefix.

No push, merge, version bump or tag is authorized by this verdict.
