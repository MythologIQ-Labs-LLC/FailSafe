# AUDIT REPORT

**Tribunal Date**: 2026-12-09T22:23:56Z
**Target**: `.failsafe/governance/plans/plan-701-version-applicability-nested.md` (iteration 1, sha256 dbce3550c3f07f4fb2a1de56036e1821bcda95e57c43b1d017cf2e373e4beb5d LF-normalized, committed at `c5e15b9f`)
**Plan binding**: `.qor/gates/2026-12-09T2210-f2fdcc/plan.json`; `check_prior_artifact` found it and it is valid.
**Research**: `docs/research-brief-701-nested-manifest-reconstruction-2026-12-09.md` (ledger #1142).
**Baseline**: protected `main@17453f72d5fd8840083e0a4a91544f048e9f76b6`; installed frozen qor-logic 0.176.1.
**Session**: `2026-12-09T2210-f2fdcc`
**Risk Grade**: L2
**Auditor**: the Qor-logic Judge, a fresh-context subagent that wrote none of the research, plan or code. `audit_risk_score` returned `option_b_required: true` (high-citation-surface); this independent review is the Option B review. No external reviewer is configured.
**Step 0**: `plan_iteration_status_lint` exit 0; unchanged-plan short-circuit `should_skip=False` (no prior audit); cycle-count `check` and `check_session_total` both None. The explicit plan path was used because the frozen resolver refuses `fix/` branches.
**Health and ledger**: `governance-health --profile skill-entry` 8/8 OK; `verify-ledger --post-anchor --boundary 382` post-anchor clean.

---

## VERDICT: VETO

---

### Executive Summary

The plan's diagnosis is correct. The Judge reproduced all three research defects on the carried code:
- F4: a dirty manifest under `assume-unchanged` or `skip-worktree` is accepted.
- F5: a configured `core.fsmonitor` program runs.
- F6: the change class depends on the order of the declarations.

The corrections LD2 and LD3 are necessary and, as designed, sound. The CRLF-image rule cannot change the verdict. The link walk catches Windows junctions. The remaining git calls run no configured program. The ledger chain is exact.

The plan fails on three grounds:
- **V1**: it silently carries a behaviour that the owner recorded as "NOT accepted behavior for the successor". A duplicate JSON `version` key evades the single-match count. The plan neither refuses this case nor declines it as a non-goal.
- **V2**: one planned red-first test, as described, passes on the carried code that has the defect it targets.
- **V3**: one more red claim is false on the qualification host, with the fixture helpers the plan names. As a result, Definition of Done D4 ("the 7 red-marked tests fail on the Phase 1 commit") cannot be met as written.

All three are plan-text grounds.

### Independent reproduction (disposable fixtures in a session scratch directory, never in the repository)

| Claim | Judge result |
|---|---|
| LD1 four blobs at `2dad165e` and `8b16b9a8` | MATCH: `git ls-tree` shows `ebfb9e2e`, `a242fb17`, `2577b732` and `68016048` at both commits. Only README differs (`95b1d7b5` and `eb5738db`). The parent of `2dad165e` is `7d2641c0`. |
| F8: 29 carried tests green | MATCH: `git archive 2dad165e tools/governance` was run in scratch. With `-X pycache_prefix=<fresh>` and `unittest discover -p "test_*nested*.py"`, 29 tests passed (OK). |
| F3 frozen pins | MATCH: `<site-packages>/qor/scripts/governance_helpers.py` `2bcf5b81...a7147c`, `version_applicability.py` `64782f68...6515ac` and `version_backends.py` `ca6eb4d1...e4dbb`; distribution version 0.176.1. `governance_helpers` imports `os`, `re`, `subprocess` and `pathlib` at module level. The `qor` import is at line 99, after the three release returns. |
| LD2 citation | MATCH: line 141 of `nested_manifest_git.py` at `2dad165e` is `git(repo_root, "diff", "--quiet", commit, "--", path)`. |
| LD3 citations | MATCH: `version_applicability_nested.py` line 193 is `parse_change_class(plan)` and line 197 is `plan.read_bytes()`. Frozen `governance_helpers.py` line 72 is `m = _CHANGE_CLASS_RE.search(text)`. |
| LD5 README | MATCH: main's README is blob `43cc3f1a`, 118 lines, `## ssdf_governance_emit.py (#699)` at line 8 and `## append_epoch_entry.py (#467)` at line 115. |
| LD6 `.gitignore` | MATCH: line 151 is `tools/governance/__pycache__/`. |
| LD7 | MATCH: frozen `validate` on this plan returns `version-not-applicable`, `current_highest (6, 0, 13)`. |
| F4 | REPRODUCED: with each of `--assume-unchanged` and `--skip-worktree`, a manifest edited to 9.9.9 gives exit 0 and target `[6, 1, 0]`. |
| F5 | REPRODUCED: exit 0, and the `core.fsmonitor` marker is written. |
| F6 | REPRODUCED: governance then feature gives exit 0 `version-not-applicable`. Feature then governance gives exit 0 `release`. A lone-CR separator (`governance\r...feature`) also gives `version-not-applicable`. |
| Real manifest | MATCH: blob `c5e9a878e1e5b74e98dda491447ec647e5990d88`, `i/lf w/crlf`. The working copy equals `blob.replace(LF, CRLF)` exactly, and the blob holds no CR. There is exactly one `_JSON_RE` match, no duplicate keys, root `version` is 6.0.13. 69 `v*` tags, highest `v6.0.13`, not shallow. |

### Soundness of the corrections

- **CRLF-image rule (LD2.3): sound.** The verdict is always computed from the verified blob, never from the working copy, so the rule cannot change a version. The rule accepts only (a) the exact blob, or (b) when the blob holds no CR, the exact CRLF image. Under universal newlines (the frozen `read_text` decode), (b) decodes to the same text as the blob. A blob that holds a CR is accepted only as an exact copy. Partial CRLF and an image with an extra byte are refused. Side finding: under the host's system `core.autocrlf=true`, the carried `git diff` check accepts a working copy with CRLF on only one line (reproduced, exit 0). LD2 closes this too, although the research did not list it.
- **Link and reparse-point walk (LD2.1): sound on Windows, but the attribute test is load-bearing.** Measured on Python 3.11, `os.lstat` of a junction gives `S_ISLNK False`, `S_ISDIR True`, `FILE_ATTRIBUTE_REPARSE_POINT` set and reparse tag `0xa0000003`. The `S_ISLNK` check alone would miss a junction; the plan's attribute check catches it. `st_file_attributes` exists only on Windows, so the implementation must read it defensively elsewhere. On this host, `os.symlink` raises `WinError 1314` for both file and directory links, so the leaf-link test will skip, as disclosed in Q1.
- **Remaining git calls: no configured program runs.** A fixture set `core.fsmonitor`, `filter.x.clean`, `filter.x.smudge`, `filter.x.process`, `diff.x.textconv`, `core.pager` and `diff.external` to a marker script, with `* filter=x diff=x` in `.gitattributes`. Each remaining call was run with `--no-replace-objects -c column.ui=never` and a `GIT_*`-free environment: the four `rev-parse` forms, `rev-parse --verify HEAD^{commit}`, `for-each-ref refs/replace`, `cat-file commit`, `cat-file tree`, `cat-file blob` and `tag --list v*`. None wrote the marker. Control: `git diff --quiet <commit> -- <path>` wrote it.
- **One declaration (LD3): sound.** The line test `^\*\*change_class\*\*:` is a prefix of frozen `_CHANGE_CLASS_RE`, so every frozen match is also a line match. With exactly one match, `search` returns that match, so the class equals `parse_change_class`. Frozen `\s+` can span a newline (`**change_class**:\nfeature`). That gives one line and one match, which is consistent with the frozen behaviour. Decoding the plan with `TextIOWrapper(..., newline=None)` reproduces `read_text` (universal newlines, strict UTF-8, BOM kept).

### Violations Found

| ID | Category | Location | Description |
|---|---|---|---|
| V1 | specification-drift | Plan `boundaries.non_goals`; Phase 2 scope; research Q4 | An owner-rejected behaviour is carried silently: a duplicate or non-root JSON `version` evades the single-match count. |
| V2 | test-failure | Phase 2, `test_class_and_plan_sha256_come_from_the_same_bytes` | As described, the test passes on the carried code that reads the plan twice, so it is not red and does not detect the defect. |
| V3 | test-failure | Phase 2, `test_crlf_image_of_an_lf_blob_is_accepted`; DoD D4 | The red claim is false with the named `make_repo` fixtures on a host with system `core.autocrlf=true`, which is the host the research records. |

### Per-ground directives

#### Plan-text

**V1: the owner rejected duplicate JSON version keys for the successor, and the plan carries them without a decision.** The owner's issue comment "Reconstruction pre-native evidence and bounded plan input" lists, among frozen-runtime checks, "malformed duplicate JSON version can evade a count of regex matches". It also states: "The last four are negative evidence, NOT accepted behavior for the successor". It asks the native audit to "verify these proposed stricter refusal rules", "including duplicate JSON keys and mismatched canonical root version". The later custody amendment changes the factual premise (recovered code becomes a reference input) but does not withdraw this requirement. The plan handles the other three negative-evidence items: duplicate headers (LD3), non-semver-only tags (carried vacuous-tag refusal) and tags read from the process working directory (carried root-bound `tag_names`). The fourth item appears nowhere in the research, the Locked Decisions, the tests or the declared non-goals. The Judge reproduced it on the carried code:
- `{"name":"f","version":"6.0.13","version":"9.0.0-rc.1"}` gives exit 0 and target `[6, 1, 0]`. The frozen pattern matches once (6.0.13), but a JSON reader (last key wins, as Node and npm read it) sees 9.0.0-rc.1.
- A manifest whose only `"version"` is inside a nested object, with no root `version`, gives exit 0 and target `[6, 1, 0]`.

The rule is within #701's existing scope: issue clause 3 ("Exactly one version") and the owner's reconstruction list ("strict single version", tests for "malformed/multiple version"). It needs no dependency, because `json` and `tomllib` are in the standard library. On the real manifest it changes nothing: no duplicate keys, root `version` 6.0.13 equal to the single match.

**Required next action:** Governor: amend plan text, re-run `/qor-audit`. Either add a refusal with a red-first test (for example, refuse a `package.json` that has duplicate keys, or a root `version` that is not the single frozen match), or record an explicit non-goal that cites an owner disposition withdrawing the requirement.

**V2: the same-bytes test is not red and does not prove its property.** As planned, the test patches `Path.read_bytes` to count calls on the plan path and asserts exactly one read whose sha256 equals `plan_sha256`. The carried `verdict` reads the plan with frozen `read_text`, which in Python 3.11 goes through `open()` and not `read_bytes`, and then calls `read_bytes` once. The Judge ran exactly this check in process against the carried code: 1 `read_bytes` call, and `plan_sha256` equal to the sha256 of those bytes. The assertion therefore passes on the double-reading code. The test fails the acceptance question ("if the unit were broken, would this fail?"), and the plan's "Red on Phase 1" is false.

**Required next action:** Governor: amend plan text, re-run `/qor-audit`. Make the test observe every read of the plan, or make the bytes seen by the hash differ from the bytes on disk (for example, a patched read that returns a different class line), so that two reads give a detectable mismatch on Phase 1.

**V3: the CRLF red claim depends on configuration that the named fixtures do not set.** The plan's red claim is "with `core.autocrlf=false`, `git diff` reports the CRLF copy as a change; exit 2". The named helper `make_repo` passes `-c core.autocrlf=false` to the fixture's own git commands only. The checker's `git diff` runs without that flag and therefore uses the host's system `core.autocrlf=true`, which research F7 records for this machine. The Judge reproduced both cases on the carried code:
- Fixture committed with per-command `-c core.autocrlf=false`, working copy rewritten as the exact CRLF image: exit 0, not red.
- The same with repository-local `git config core.autocrlf false`: exit 2, red.

As written, D4 ("the 7 red-marked tests fail on the Phase 1 commit") is unattainable on the qualification host.

**Required next action:** Governor: amend plan text, re-run `/qor-audit`. Specify repository-local `core.autocrlf=false` in that fixture, or remove the red mark and correct the D4 count.

### Audit Results

#### Prompt Injection Pass
**Result**: PASS. `prompt_injection_canaries` exit 0 over ARCHITECTURE_PLAN, META_LEDGER, CONCEPT, the plan and the brief. It printed 4 WARN `<script` code-span hits, all in historical META_LEDGER text and none in the plan or brief.

#### Version-Applicability Pass
**Result**: PASS. `change_class: governance`; frozen `validate` returns `version-not-applicable`.

#### Security Pass
**Result**: PASS. There are no credentials, auth stubs or bypassed checks. The tool is read-only, and its refusals fail closed (exit 2).

#### OWASP Top 10 Pass
**Result**: PASS.
- A03: list-form argv, `shell=False`, `GIT_*` removed. LD2 removes the only call that ran configured programs.
- A04: every error path refuses.
- A05: no secrets.
- A08: `ast.parse` reads literals only. The one execution is of pinned, hash-verified `governance_helpers` bytes through a source-only loader. There is no pickle, `eval` or `yaml`.

#### Ghost UI Pass
**Result**: PASS (not applicable). The plan has no UI.

#### Section 4 Razor Pass
**Result**: PASS (planned).

| Check | Limit | Blueprint proposes | Status |
|---|---|---|---|
| Max function lines | 40 | `worktree_identity` about 20 lines; the `verdict` change is net about +4 with a small class helper | OK |
| Max file lines | 250 | `version_applicability_nested.py` 235 -> about 245 (tight); `nested_manifest_git.py` 150 -> about 175; new test file at most 250 for 11 tests (tight but feasible) | OK |
| Max nesting depth | 3 | Component walk loop with one condition: depth 2 | OK |
| Nested ternaries | 0 | 0 | OK |

#### Self-Application Sub-Pass
**Result**: Applied. `originating_remediation` is FailSafe #701, which introduces "exactly one" and "source-bound" disciplines. The plan's own version pass is native (LD7). V1 is itself a gap in applying "exactly one version" to the JSON key level.

#### Test Functionality Pass
**Result**: FAIL (V2).

| Test | Invokes unit? | Asserts on output? | Verdict |
|---|---|---|---|
| assume-unchanged / skip-worktree refused | yes (CLI) | exit, stderr, stdout | PASS (red on Phase 1 confirmed) |
| fsmonitor program not run | yes | exit, target, marker absent | PASS (red confirmed) |
| CRLF image accepted | yes | exit, verdict, blob | VETO (red claim false as specified; V3) |
| near images refused | yes | exit, message | PASS |
| CR-holding blob refused | yes | exit | PASS |
| linked ancestor refused | yes | exit, names link | PASS |
| linked leaf refused | yes | exit (skips on this host) | PASS (disclosed Q1) |
| conflicting declarations refused | yes | exit, message | PASS (red confirmed) |
| duplicate or extra invalid declaration refused | yes | exit | PASS (red by construction: frozen `search` accepts both) |
| class and sha256 from the same bytes | yes | read count, hash | VETO (passes on the defect; V2) |

`prose_test_lint`: not applicable. There is no top-level `tests/` presence-only pattern and the plan adds no SKILL.md test. `plan_test_lint` exit 0.

#### Dependency Pass
**Result**: PASS. Standard library only; no new dependency.

#### Macro-Level Architecture Pass
**Result**: PASS. There are two modules: git access with refusals, and verdict with frozen loading. Both are unchanged in boundary. The new test file reuses the shared fixtures.

#### Feature Test Coverage Pass
**Result**: PASS (exempt). The block declares None, and the plan touches only `tools/governance/` and records.

#### Infrastructure Alignment Pass
**Result**: PASS. Every citation was reproduced (table above), and the affected files are declared NEW or modified. `plan_grep_lint`: 5 citations truth-checked, 0 warnings. `runtime_contract_walk`: 0 findings. The non-repository frozen citations were reproduced against the installed bytes.

#### Filter-Stage Ordering Coherence
**Result**: PASS. The order in `verdict` is: class (one declaration), then route, then repository checks, then HEAD, then verified walk, then working-tree identity, then single version, then tags. Each stage's preconditions run before it.

#### Orphan Pass
**Result**: PASS. The new test file is matched by the documented discover pattern `test_*nested*.py`. The modules are reached from the CLI entry point.

### Notes (non-binding; carried to the next iteration)

- **N1**: The carried `test_junction_replacing_a_parent_directory_is_refused` asserts the substring `differs`. Once the link walk refuses first, its message must contain `differs` for that test to stay green. The plan asserts this but does not specify the wording.
- **N2**: `--repo-root` keeps its default `.`. The owner's pre-native input said "Require explicit repo root". The issue body does not require it, and release classes still require the root to be the top level. The governance route never calls `check_repository`.
- **N3**: Pre-audit lints, all WARN-only: `ci_coverage_lint` warns once on the unrelated `oss-sast.yml` semgrep install. All other lints were silent.
- **N4**: The ledger #1143 `Timestamp` is 22:40:00Z, but the commit that recorded it is dated 22:15:53Z. A record timestamp is later than its own commit.
- **N5**: Commands not run by the Judge: `npm --prefix FailSafe/extension run test:node` and `governance:ledger-fork` (records-only audit commit, no push).

### Ledger verification

- Main's `docs/META_LEDGER.md` blob is a byte prefix of the HEAD blob (3014374 of 3018999 bytes). Main's tail chain hash is `2afb93658b6825ca50b0859ae3b7f324b0c56d37897560858c3ab4e2983faca7` (#1141).
- #1142: content `b6d986bb...cae07` equals the LF-normalized sha256 of the brief, previous `2afb9365...`, chain `8bd33802...2761d`. Recomputed with frozen `chain_hash`.
- #1143: content `dbce3550...beb5d` equals the LF-normalized sha256 of the plan, previous `8bd33802...`, chain `f9f59de1...881a9`. Recomputed with frozen `chain_hash`.

### Documentation Drift

None. `terms: none`, `doc_tier: standard`.

## Process Pattern Advisory

<!-- qor:veto-pattern-advisory -->
No repeated-VETO pattern detected in the last 2 sealed phases.

### Disposition

VETO, L2. The work returns to `/qor-plan` for iteration 2. Address V1, V2 and V3 in the plan text, then re-run `/qor-audit`. No implementation is admitted.
