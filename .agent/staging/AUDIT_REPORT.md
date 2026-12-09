# AUDIT REPORT

**Tribunal Date**: 2026-12-09T22:38:52Z
**Target**: `.failsafe/governance/plans/plan-701-version-applicability-nested.md` (iteration 2, sha256 877c34e63c71641e1cbb5f9afb6fd5a4b3e408b65bc59f9a3b904ee33732651f LF-normalized, committed at `ba6b846b`)
**Plan binding**: `.qor/gates/2026-12-09T2210-f2fdcc/plan.json` (byte-identical to `plan-iter2.json`); `check_prior_artifact` found it and it is valid.
**Prior verdict**: VETO L2, ledger #1144, report `.failsafe/governance/evidence/issue-701/AUDIT-PLAN-iter1.md` (grounds V1-V3, notes N1-N5).
**Research**: `docs/research-brief-701-nested-manifest-reconstruction-2026-12-09.md` (ledger #1142).
**Baseline**: protected `main@17453f72d5fd8840083e0a4a91544f048e9f76b6`; installed frozen qor-logic 0.176.1 (three pins re-hashed: `2bcf5b81...a7147c`, `64782f68...6515ac`, `ca6eb4d1...e4dbb`).
**Session**: `2026-12-09T2210-f2fdcc`
**Risk Grade**: L2
**Auditor**: the Qor-logic Judge, a fresh-context subagent. It wrote none of the research, plan or code and did not audit iteration 1. `audit_risk_score` returned `option_b_required: true` (high-citation-surface); this review is the Option B review. No external reviewer or codex plugin is configured (solo mode; `capability_shortfall` emitted to the local, untracked shadow log).
**Step 0**: `plan_iteration_status_lint` exit 0. Unchanged-plan short-circuit `should_skip=False` (hash differs from iteration 1). Cycle-count `check` and `check_session_total` both None. The explicit plan path was used because the frozen resolver refuses `fix/` branches.
**Health and ledger**: `governance-health --profile skill-entry` 8/8 OK. `verify-ledger --post-anchor --boundary 382` post-anchor clean.

---

## VERDICT: VETO

---

### Executive Summary

Iteration 2 closes the three grounds of #1144. The Judge rebuilt all 14 planned tests in a session scratch directory, never in the repository, and ran them against the carried `2dad165e` code. Results:
- V2 closed: the open-count test fails on the carried code (2 opens, not 1).
- V3 closed: with repository-local `core.autocrlf`, the CRLF-image test fails on the carried code (exit 2) and the near-image test fails (exit 0 on the first-line variant), whatever the host's setting.
- V1 closed: the repeated-key and non-root-version tests fail on the carried code (exit 0, target `[6, 1, 0]`). LD9 and LD10 both trace to the owner's pre-native evidence comment on #701, so they add nothing outside #701's scope.

The Judge also drafted the corrections in scratch, following LD2, LD3, LD9 and LD10. With them, all 43 tests pass with one skip, and the Razor limits are met. On the real repository, the draft gives exit 0, target `[6, 1, 0]`, `highest_tag` `v6.0.13` and `blob` `c5e9a878`.

The plan fails on two new grounds:
- **V1**: the red-first evidence and Definition of Done D4 are false as written. This is the same class of defect as iteration 1's V3.
- **V2**: LD9's refusal contract leaves a reachable path that ends in a traceback and exit 1. No planned test catches it.

Both are plan-text grounds.

### Closure of the iteration 1 grounds

| #1144 ground | Iteration 2 answer | Judge result |
|---|---|---|
| V1 owner-rejected duplicate or non-root JSON version | LD9 (canonical root version, standard-library `json` with a repeated-key hook, and `tomllib`); LD10 (`--repo-root` required) | CLOSED. On the carried code, each of these exits 0 with target `[6, 1, 0]`: root `version` given twice, a repeated nested key, nested-only `version`, `pyproject.toml` version only under `[tool.x]`, `Cargo.toml` version only under `[workspace.package]`, and a trailing comma. A run without `--repo-root`, with the fixture as working directory, also exits 0. With the draft, each case exits 2 with the planned message. Scope: owner comment "Reconstruction pre-native evidence and bounded plan input" asks for "Require explicit repo root" and refusal of "duplicate JSON keys and mismatched canonical root version". |
| V2 same-bytes test not red | Count every `Path.open` of the plan | CLOSED. In Python 3.11, `pathlib.py` line 1050 shows `read_bytes` uses `self.open`, and frozen `parse_change_class` calls `Path(plan_path).read_text`. Carried code: `2 != 1`, so the test fails. Draft (`plan.read_bytes()` once): passes. |
| V3 CRLF red claim depends on host | Repository-local `core.autocrlf` | CLOSED. Host system `core.autocrlf=true`. Carried code: CRLF image with local `false` gives exit 2 `differs` (red). Near images with local `true`: the first-line-CRLF variant gives exit 0 (red). |

### Independent reproduction (disposable fixtures in a session scratch directory)

| Claim | Judge result |
|---|---|
| LD1 four blobs at `2dad165e` and `8b16b9a8` | MATCH: `ebfb9e2e`, `a242fb17`, `2577b732`, `68016048` at both commits. |
| Phase 1: 29 carried tests green | MATCH: all 29 pass in the red run, which used `-X pycache_prefix=<fresh>`. |
| LD2 citation (`"diff", "--quiet"` line 141) | MATCH. |
| LD3 citations (lines 193 and 197; frozen line 72) | MATCH. |
| LD5 README (blob `43cc3f1a`, 118 lines, headings at 8 and 115) | MATCH. |
| LD6 `.gitignore` line 151 | MATCH. |
| LD7 (frozen route lines 50-60) | MATCH: frozen `validate` on this plan gives `version-not-applicable`, `current_highest (6, 0, 13)`. |
| LD9 real manifest | MATCH: blob `c5e9a878`, no repeated key, no BOM, root `version` `6.0.13`, which is the only `_JSON_RE` match. |
| LD9 parity on a normal root `pyproject.toml` | MATCH for a PEP 621 `[project]` file. The carried parity test passes with the draft. Frozen `_VERSION_RE` and backend `_TOML_RE` are the same pattern. See note N2 for Poetry-style files. |
| Planned red-first counts | DOES NOT MATCH. See V1. |

### LD9 soundness

When LD9 refuses unless the single frozen match, formatted `%d.%d.%d`, equals the parsed root string, the version in a verdict always equals the version the standard-library reader sees. The Judge's draft refused each of these with exit 2:
- an escaped-key duplicate (`"version"`): `repeats the key`
- an escaped root key with a nested plain match
- leading zeros (`06.0.13`)
- a BOM: `does not parse`
- an integer longer than the 4300-digit limit: `ValueError`, `does not parse`
- `RecursionError` from deep nesting in both JSON and TOML: `does not parse`

A pre-release version gives 0 matches and is refused by the carried rule. A dotted `project.version` whose value equals the single match is accepted, which is correct because the two values agree. Error paths outside V2 all exit 2.

### Violations Found

| ID | Category | Location | Description |
|---|---|---|---|
| V1 | test-failure | Iteration history ("13 of the 14 new tests fail (12 on behaviour, 1 on message wording only)"); Phase 2 line "Red on Phase 1, by behaviour: the 12 tests marked above" and the linked-ancestor sentence; DoD D4 | The red-first counts and one red classification are false, so D4 cannot be met as written. |
| V2 | specification-drift | LD9; Phase 2 test list; DoD D1 | A manifest whose root or canonical table is not a mapping passes the single-match rule. LD9 does not list it as a refusal and no planned test covers it. A draft that passes all 43 planned tests tracebacks with exit 1 on it. |

### Per-ground directives

#### Plan-text

**V1: the red-first evidence and D4 do not match the carried code.**

The Judge's red run against `2dad165e` used the 14 tests as the plan specifies them. Result: 43 tests ran, 12 new tests failed, 1 new test passed and 1 skipped.

Three statements in the plan are false:
- **"the 12 tests marked above"**: only 11 Phase 2 tests carry a "Red on Phase 1" mark (assume-unchanged, skip-worktree, fsmonitor, CRLF image, near images, conflicting declarations, duplicate or invalid declaration, same bytes, repository root, repeated keys, outside the canonical root).
- **"the carried code already refuses the junction (`differs`) without naming the link"**: false for the fixture the plan specifies, a junction "to a copy with identical bytes". The carried `git diff` follows the junction and accepts. The checker gives exit 0 and target `[6, 1, 0]` with no repository-local `core.autocrlf`, with `false` and with `true`, and `git status` is clean. The carried code refuses only when the bytes behind the junction differ: the carried junction test uses `6.0.20` and gets exit 2. `test_linked_ancestor_directory_is_refused` is therefore red on behaviour, not on wording.
- **"13 of the 14 new tests fail"** and D4's "12 behaviour-red tests plus the one wording-red test" (13 failing): `test_crlf_working_copy_of_a_blob_holding_cr_is_refused` passes on the carried code. The Judge tried two CR-holding blobs (a CRLF line and a lone CR), both working-copy conversions, and no, `false` and `true` repository-local `core.autocrlf`. All 12 variants gave exit 2 `differs from commit`. On the qualification host, where the leaf test skips (`WinError 1314`), at most 12 new tests can fail on the Phase 1 commit.

D4 is a binding acceptance criterion. As written, the implement phase cannot satisfy it. The iteration history also records a red result that the Judge could not reproduce.

**Required next action:** Governor: amend plan text, re-run `/qor-audit`. Correct the red-first evidence:
- Reclassify the linked-ancestor test as red on behaviour, and correct the claim about what the carried code does.
- Either mark the CR-holding test green on Phase 1 or change it so it is red.
- Restate the iteration-history count and D4 so they match a run against `2dad165e` on the qualification host.

**V2: LD9 can end in a traceback and exit 1.**

LD9 says `canonical_version` "returns the string `version` of the root object (`package.json`), the `[project]` table (`pyproject.toml`) or the `[package]` table (`Cargo.toml`)". It defines refusals for only two cases: the text does not parse, and "that value is absent or not a string". It does not cover a root that is not a JSON object, or a `project` or `package` key that is not a table.

The Judge confirmed four such manifests reach LD9, because each has exactly one frozen-pattern match:
- `[{"version":"6.0.13"}]` as `package.json`
- `[[project]]` with `version = "6.0.13"`
- `project = "x"` with `version` under `[tool.y]`
- `[[package]]` with `version = "6.0.13"` as `Cargo.toml`

On the carried code, each gives exit 0 and target `[6, 1, 0]`. These are non-root versions of the kind the owner rejected. The Judge's draft follows LD9's text (`data.get(...)`, then `table.get("version")`) and passes all 43 planned tests. On each of the four, it raises `AttributeError` with a traceback and exits 1.

`main` catches only `Refusal`, `OSError`, `ValueError` and `SubprocessError`. Exit 1 is the contract's "computed, not ok" code (LD4: 0 ok, 1 not ok, 2 refused). A malformed manifest would therefore be reported as a computed verdict instead of a refusal. That contradicts:
- D1, which promises exit 2 for "every case of ... the owner-rejected duplicate-key and non-root versions"
- the owner's contract "read-only verdict and exit 0/1/2"
- the carried "refused without a traceback" discipline

No planned test fails on this defect, so the acceptance question fails at the scope of LD9.

**Required next action:** Governor: amend plan text, re-run `/qor-audit`. Make LD9 refuse with exit 2 when the root (`package.json`) or the `project` or `package` value (TOML) is not a mapping, with a message that names the root object or table. Add a red-first case for at least a JSON array root and a TOML array of tables. Both exit 0 on the carried code.

### Audit Results

#### Prompt Injection Pass
**Result**: PASS. `prompt_injection_canaries` exit 0 over ARCHITECTURE_PLAN, META_LEDGER, CONCEPT, the plan and the brief. It printed 4 WARN `<script` code-span hits, all in historical META_LEDGER text.

#### Version-Applicability Pass
**Result**: PASS. `change_class: governance`; frozen `validate` returns `version-not-applicable`.

#### Security Pass
**Result**: PASS. There are no credentials, auth stubs or bypassed checks. The tool is read-only.

#### OWASP Top 10 Pass
**Result**: PASS.
- A03: list-form argv, `shell=False`, `GIT_*` removed. LD2 removes the only git call that ran a configured program.
- A04: no path exits 0 on error. The V2 path exits 1 with a traceback. It is not fail-open, but it breaks the exit contract, which is the V2 ground.
- A05: no secrets.
- A08: `json` and `tomllib` parse data only. `ast` reads literals. The one execution is of pinned, hash-verified bytes.

#### Ghost UI Pass
**Result**: PASS (not applicable). The plan has no UI.

#### Section 4 Razor Pass
**Result**: PASS (measured on the Judge's scratch draft).

| Check | Limit | Draft | Status |
|---|---|---|---|
| Max function lines | 40 | `verdict` 19, `check_repository` 20, `worktree_identity` about 17, `canonical_version` 8 | OK |
| Max file lines | 250 | `version_applicability_nested.py` 244 with the docstring unchanged (tight); `nested_manifest_git.py` 165; `nested_manifest_version.py` 36; new test file 170 | OK |
| Max nesting depth | 3 | 2 | OK |
| Nested ternaries | 0 | 0 | OK |

#### Self-Application Sub-Pass
**Result**: Applied. `originating_remediation` is FailSafe #701, which introduces two disciplines: "exactly one, source-bound" and "refuse, never a traceback". V2 is a gap in applying the second discipline to LD9's own error paths. V1 is a gap in source-bound evidence: the red counts were not reproduced against the carried commit.

#### Test Functionality Pass
**Result**: FAIL (V1, V2).

| Test | Invokes unit? | Asserts on output? | Red on `2dad165e` (Judge) |
|---|---|---|---|
| assume-unchanged dirty manifest refused | yes (CLI) | exit, stdout, stderr | red (exit 0) |
| skip-worktree dirty manifest refused | yes | exit, stdout, stderr | red (exit 0) |
| fsmonitor program not run | yes | exit, target, marker | red (marker written) |
| CRLF image accepted | yes | exit, target, blob | red (exit 2) |
| near images refused | yes | exit, message | red (first-line exit 0) |
| CR-holding blob CRLF copy refused | yes | exit | GREEN on carried (plan count says red; V1) |
| linked ancestor refused | yes | exit, names link | red on BEHAVIOUR (exit 0; plan says wording only; V1) |
| linked leaf refused | yes | exit | skipped (`WinError 1314`; Q1) |
| conflicting declarations refused | yes | exit, message | red (exit 0, both orders) |
| duplicate or invalid declaration refused | yes | exit | red (exit 0) |
| class and sha256 from the same bytes | yes (in process) | open count, hash, class | red (2 opens) |
| repository root required | yes | exit, stdout, stderr | red (exit 0) |
| repeated JSON keys refused | yes | exit, message | red (exit 0) |
| version outside the canonical root refused | yes | exit, message | red (exit 0, all four) |
| (absent) non-mapping root or table refused | - | - | not planned; exit 0 on carried, traceback exit 1 on a conforming draft (V2) |

All planned tests are behavioural. None is presence-only. `plan_test_lint` exit 0. `prose_test_lint` is not applicable: the plan adds no SKILL.md test.

#### Dependency Pass
**Result**: PASS. Standard library only (`json`, `tomllib` of Python 3.11). No new dependency.

#### Macro-Level Architecture Pass
**Result**: PASS. Git access stays in `nested_manifest_git.py`, manifest parsing goes in the new `nested_manifest_version.py`, and verdict assembly with frozen loading stays in the checker. There is no cycle: `nested_manifest_version` imports only `Refusal` from `nested_manifest_git`.

#### Feature Test Coverage Pass
**Result**: PASS (exempt). The block declares None, and the plan touches only `tools/governance/` and records.

#### Infrastructure Alignment Pass (full re-walk, iteration 2)
**Result**: PASS on citations. Every citation in LD1-LD10 was re-walked and reproduced (table above), including the frozen sources outside the repository. `plan_grep_lint` truth-checked 5 citations with 0 warnings. `runtime_contract_walk` reported 0 findings. Affected files are declared NEW or modified. The false claim about carried junction behaviour is counted under V1, not here.

#### Filter-Stage Ordering Coherence
**Result**: PASS. The order is:
1. one declaration (read once)
2. route
3. repository checks
4. HEAD
5. verified walk
6. working-tree identity
7. single match
8. canonical root (LD9; needs the decoded verified blob and the match)
9. tags

Every stage's preconditions run before it.

#### Orphan Pass
**Result**: PASS. `test_nested_manifest_identity.py` is matched by `test_*nested*.py`. `nested_manifest_version.py` is imported by the checker.

#### Pre-audit lints (WARN-only)
- `ci_coverage_lint`: one pre-existing warning (`oss-sast.yml` semgrep install).
- `workspace_fragility_check`, `plan_live_progress_lint` and `publication_boundary_lint`: repository-wide pre-existing findings, none in this plan or in `issue-701` records.
- `sg_closure_lint`: crashed on a missing in-package doctrine path (frozen tooling defect; not this plan).
- All other lints silent.

### Notes (non-binding)

- **N1**: Python `json` accepts `NaN`, `Infinity` and `-Infinity`, which RFC 8259 and Node's `JSON.parse` reject. A `package.json` holding them gets a verdict, although npm cannot read it. The version is unaffected, and the boundary discloses the standard-library grammar as trusted.
- **N2**: A Poetry-style root `pyproject.toml` (`[tool.poetry]` version, no `[project]`) gets a verdict from frozen `validate` but is refused under LD9. Frozen parity holds only for PEP 621 files. The planned `[tool.x]` case covers this behaviour, but the README should state it.
- **N3**: LD3 says `_decode` has "two callers". At `2dad165e` it has one (`manifest_blob`); the second is the new `verdict` use.
- **N4**: `st_file_attributes` exists only on Windows. LD2 should be implemented with a defensive read (carried from #1144).
- **N5**: Not run by the Judge: `npm --prefix FailSafe/extension run test:node` and `governance:ledger-fork` (records-only audit commit, no push). The leaf-link test could not run on this host.

### Ledger verification

- The `docs/META_LEDGER.md` blob on main is a byte prefix of the HEAD blob (3014374 of 3024298 bytes; the index holds LF, the working copy CRLF). Main's tail #1141 chain is `2afb93658b6825ca50b0859ae3b7f324b0c56d37897560858c3ab4e2983faca7`.
- Each entry was recomputed with frozen `chain_hash`. Every content hash equals the LF-normalized sha256 of its report:

| Entry | Report | Content hash | Chain hash |
|---|---|---|---|
| #1142 | brief | `b6d986bb...` | `8bd33802...2761d` |
| #1143 | `plan-iter1.md` | `dbce3550...` | `f9f59de1...881a9` |
| #1144 | `AUDIT-PLAN-iter1.md` | `154315f0...` | `59b9e459...88328` |
| #1145 | the plan | `877c34e6...` | `df9fe947...b36a9` |

### Documentation Drift

None. `terms: none`, `doc_tier: standard`; `render_drift_section` returned an empty string.

## Process Pattern Advisory

<!-- qor:veto-pattern-advisory -->
No repeated-VETO pattern detected in the last 2 sealed phases.

### Disposition

VETO, L2. The work returns to `/qor-plan` for iteration 3. Address V1 and V2 in the plan text, then re-run `/qor-audit`. No implementation is admitted. If the plan is re-audited with the same signature, `cycle_count_escalator` should be consulted (this is the second consecutive `test-failure` VETO in the session).
