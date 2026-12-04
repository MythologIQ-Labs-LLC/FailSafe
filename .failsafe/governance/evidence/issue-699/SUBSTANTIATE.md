# SUBSTANTIATION REPORT: plan-699-ssdf-governance-emit (iteration 5)

**Timestamp**: 2026-12-03T20:04:30Z
**Phase**: SUBSTANTIATE
**Judge**: The Qor-logic Judge, a fresh-context independent subagent. It authored none of the research, plan, audits, code, tests or implementation records. Second substantiation of this cycle: the first, at pre-seal head 4b382a24, was a VETO on one ground (V1 below), with nothing written by the Judge.
**Session**: `2026-12-03T1705-beec03`
**Target**: branch `fix/699-ssdf-governance-emit` (issue #699; not pushed before this seal, no PR yet)
**Pre-seal head**: `e4d514e409642811b22298eabb83ae4460eea65c` (the value of `--expect-head` and the sealed head)
**Pinned base**: `ad94b9dd5ee299eb05659f19a678dacb918e5ea9` (`origin/main`, re-fetched at seal time; unchanged since the plan, so Phase 3 step 5 does not apply)
**Plan**: `.failsafe/governance/plans/plan-699-ssdf-governance-emit.md` iteration 5, sha256 `2a13853defebc1d6682e1bc09a85c820d35106d24801245097b661a00622ee31` (working copy and committed blob at the pre-seal head both)
**Authority chain**: #1056 RESEARCH BRIEF; #1057, #1058, #1060 GATE TRIBUNAL VETO (stand); #1059, #1061, #1062 PLAN; #1063 GATE TRIBUNAL PASS L2 (`AUDIT-PLAN-699-recovered-iter5.md`); #1064 IMPLEMENT (`IMPLEMENTATION.md`); #1065 IMPLEMENTATION ADDENDUM (`IMPLEMENTATION-addendum.md`, answers the first substantiation VETO; Shadow Genome #386)
**Risk Grade**: L2
**change_class**: governance (non-release; no version bump, tag or CHANGELOG stamp)
**Tooling**: qor-logic 0.176.1 (frozen, not modified), QOR_SKILL_ACTIVE=substantiate, QOR_MODEL_FAMILY=claude; CPython 3.11.9; Windows 11 Pro

## VERDICT: PASS (SESSION SEAL, Entry #1066)

Reality = Promise. The recovered emitter is byte-exact, the source-binding guard matches plan Phase 2 within its budgets, all 27 tests pass, all 18 mutants are killed by their named killers, and the seal-time emitter line equals the independent recomputation.

## First substantiation VETO and its remedy

- **V1** (at 4b382a24): plan iteration 5 (Phase 2, argument validation) and audit iteration 3 N3 require the U+0662 session value to be written as a backslash-u escape so the test module stays ASCII. Line 163 of `tools/governance/test_ssdf_governance_emit_state.py` held the literal character, and the implementation record did not disclose it.
- **Remedy verified**: commit `b280bb01` changes exactly that one line (diff: one line removed, one added) to the escape form. On the committed blobs at the pre-seal head, a search for bytes outside 0x00-0x7F finds nothing in any of the five #699 Python files (`ssdf_governance_emit.py`, `ssdf_source_binding.py`, `test_ssdf_governance_emit.py`, `test_ssdf_governance_emit_state.py`, `mutants699.py`), nor in the six records added or changed by `e4d514e4` (addendum, entry spec, implement gates and provenance). The only non-ASCII bytes on added lines of the branch's docs diff are two pre-existing em dashes in GOVERNANCE_INDEX census lines that main already carries; every new META_LEDGER and SHADOW_GENOME line is ASCII. Deviation 7 is disclosed in the addendum. V1 is closed.

## Reality vs Promise

| Promise | Reality |
|---|---|
| Phase 1: `cdeb4077` = `git cherry-pick -x 7227df3f` onto `ad94b9dd`, three blobs identical | `cdeb4077^` = `ad94b9dd`; trailer present; README `43f77d7d`, emitter `aad8d126`, test `9e20788f` identical at both commits; same three added paths, nothing else |
| Phase 2 files: `.gitignore`, README, emitter, binding (new), Phase 1 test (fixtures/argv only), state test (new) | Source changes only in `688a9417` and `b280bb01`; exactly those six paths. Phase 1 test diff changes fixtures and argv only, no assertion changes |
| Budgets: emitter <= 215, binding <= 150, Phase 1 test <= 245, state test <= 240; functions <= 40; nesting <= 3 | 204, 113, 243, 224 lines; no guard check beyond the plan |
| `_load_binding` uses `_PinnedSource` via `spec_from_loader`, never `spec_from_file_location`, no `sys.modules` registration | Confirmed in source (shared `_exec_source`); no `spec_from_file_location` or `sys.modules` write in the emitter or binding module |
| Binding module defines no dataclass | Only `Refusal`, constants, the `Runner` alias and functions |
| `_run` looks up `_git` at call time | `run = _git` inside the function body; the verification-order test patches `E._git` and sees every binding call |
| Check order: pins, tagger, class sets, repo dir, prefixes, head, state, plan, base resolve, base pin, diff, emit | Confirmed in `_run` |
| `.gitignore` ignores `tools/governance/__pycache__/` | Added with the LD15/LD16 rationale |
| Intent-lock files committed before the pre-seal head | `eb11d4d5`; `intent_lock verify` -> `VERIFIED: 2026-12-03T1705-beec03` |
| No frozen, installed, vendored Qor file or workflow changed | No path under `qor/` or `.github/` in `ad94b9dd..HEAD`; installed tagger and validator sha256 equal the pins (the emitter refuses otherwise, and it emitted) |

## Tests and mutation map (LD16)

Every Python test, red, mutation and seal-replay command was run from Git Bash with `-X pycache_prefix` set to a fresh mktemp directory under the system temporary directory. The judge confirmed each prefix was non-empty as a value, existed and was empty at start (audit iteration 5 N1). Raw logs stay in local scratch; only these summaries are committed.

| Run | Head | Prefix basename | Empty at start | Result |
|---|---|---|---|---|
| both test modules | 4b382a24 (first substantiation) | `tmp.2I2WMIBUPW` | yes | 27 ran, OK, 0 skipped |
| red sample: HEAD test modules against the `cdeb4077` emitter | - | `tmp.979FIzBU3n` | yes | 21 failures, 4 errors; all 13 Phase 2 tests red |
| mutation map | 4b382a24 | `tmp.ofd8fGF3E0` | yes | control exit 0; M1-M18 killed by named killers |
| both test modules | e4d514e4 | `tmp.pzgFlVKrEG` | yes | 27 ran, OK, 0 skipped (raw log sha256 `71b682d54c4c174e7cb4f65e96503d4ee88369a67c50a690b7d3859eac177151`) |
| mutation map | e4d514e4 | `tmp.VIC02vrIfo` | yes | control exit 0; M1-M18 all killed by their named killers; 19 child prefixes, each empty (raw log sha256 `0a0682bf1b3a3d37c897dda6bfaf24923a288e441113783683e76c70f813af56`) |
| Step 7.4 emitter | e4d514e4 | `tmp.oGf42v1iNZ` | yes | exit 0, `**SSDF Practices**: PS.2.1` |

M10 (staged rename) and M18 (planted bytecode) are killed. Each mutation child received its own fresh `m699-pyc-*` prefix, reported empty.

## Rulings on the implementer's deviations

1. Staged-rename test also renames a source into the admissible set: **accepted**. In `git status --porcelain=v1 -z` a rename record prints the destination first, so the planned case alone cannot kill M10 (the implementer's survival run shows it). The added case exercises the real exposure, a pending deletion hidden by a rename into the admissible set. Guard unchanged; M10 now killed.
2. Positive (clean-fixture emits) controls: **accepted**. They make each refusal test non-vacuous; `test_argument_validation` was vacuously green before.
3. Plan-pin path cases committed with the fixture bytes: **accepted**. Only the path rule can refuse them.
4. Phase 1 fixture helpers (`write_files`, `pin_args`, `base=`, `**pins`): **accepted**. Assertions unchanged (verified on the diff).
5. Shared `_exec_source`; `_git` keyword `text=True`: **accepted**. Behaviour-preserving.
6. GOVERNANCE_INDEX census recount: **accepted**.
7. Escape form of the U+0662 value (addendum): **accepted** as the remedy for V1.

## Step 7.4 and Q1 (self-referential first use)

This cycle is `governance` class. `/qor-substantiate` Step 7.4 names the frozen `ssdf_tagger` CLI, which rejects the class (`invalid choice: 'governance'`, exit 2, negative control re-run at seal time). Step 7.4 therefore used the emitter this cycle introduces, as plan Q1/Q2 and Delivery 2 specify:

`python -I -X pycache_prefix="$(mktemp -d)" tools/governance/ssdf_governance_emit.py --change-class governance --base-ref origin/main --repo-root . --expect-head e4d514e409642811b22298eabb83ae4460eea65c --expect-base ad94b9dd5ee299eb05659f19a678dacb918e5ea9 --plan .failsafe/governance/plans/plan-699-ssdf-governance-emit.md --expect-plan-sha256 2a13853defebc1d6682e1bc09a85c820d35106d24801245097b661a00622ee31 --evidence-issue 699 --session 2026-12-03T1705-beec03`

Result: exit 0, `**SSDF Practices**: PS.2.1`, with a clean tree.

Q1 recomputation, independent of the emitter: frozen `qor.scripts.ssdf_tagger.compute_tags("governance", files)` over `git diff --name-only ad94b9dd5ee299eb05659f19a678dacb918e5ea9...e4d514e409642811b22298eabb83ae4460eea65c` (72 files), formatted with the frozen `format_tag_line` -> `**SSDF Practices**: PS.2.1`. Equal. Sealed-line seal #973 (historical local line) does not apply to this branch.

**SSDF Practices**: PS.2.1

## Validation

| Command | Result |
|---|---|
| `qor-logic governance-health --profile skill-entry` | rc 0 |
| `qor-logic verify-ledger --post-anchor --boundary 382` | post-anchor clean (pre-anchor residuals disclosed) |
| `npm run governance:ledger-fork` | rc 0 |
| `qor-logic scripts secret_scanner --files <every added or modified file of ad94b9dd..HEAD>` | rc 0 (consumer allowlist 1 token) |
| `qor-logic scripts procedural_fidelity --session 2026-12-03T1705-beec03` | rc 0 |
| `qor-logic scripts dod_check --plan <plan>` | rc 0 |
| `doc_integrity.run_all_checks_from_plan(plan gate, strict=True)` | PASS (tier standard, terms none) |
| `qor-logic governance-index --advance-last-reviewed 2026-12-03 --enforce` | rc 0, no drift (dates already 2026-12-03); a dedicated SUBSTANTIATE line was prepended per the #703 seal precedent and the command re-run: rc 0 |
| `npm run test:node` at e4d514e4 and at `ad94b9dd` (same machine, same shell) | 1283 tests each. Head: 1270 pass, 2 fail (T13 (g) planted interpreter; LD20 planted-Python suite), 11 skipped. Main: 1269 pass, 3 fail (the same two plus T7 planted gh), 11 skipped. The head's failure set is a strict subset of main's; no new failure. Raw log sha256: head `7811a3b247f68b338af4b360f26c658fcff95220f7b9f76941310f71540e5cf0`, main `33184c6a556c8b211624cb7d6bd673e49440280c0223ce18ce429fcd884e84be`. The implementer's earlier bundled-dependency failures did not reproduce in this run on either tree (environmental) |
| `prepush-validate.ps1` / `npm test` failures | The implementer's four extension-host failures were re-checked by running the `#707` suites and `integrations/bicameral install-handler` (`vscode-test --label default --grep ...`) from PowerShell with the native Windows PATH order (System32 `tar.exe` first, Git's MSYS directories removed), at the head and at `ad94b9dd`: 50 passing, 11 pending, 2 failing on both, the same two bicameral install-handler cases (host pip resolution rejects the `node_modules/.bin` pip). Every `#707` tar and voice-pack test passes under the native PATH, so those two failures are an artefact of MSYS `tar` first on PATH under Git Bash. Ruling: pre-existing on main, not introduced by #699. Raw log sha256: head `30248c6f69f3e9abfc0393b1df927afb3722132221d026e9285e39d0013eef75`, main `14058e83507c18f413c6082ffee7c922e9fbd2713743c7dd4c3d5b9e6f56eb2d` |

## Publication boundary (Step 4.6.14, plan Phase 3 three-part rule)

Measured at the pre-seal head against `ad94b9dd`, scope structural (no operator-local identity overlay on this host):
- (a) 66 added files: 0 findings from `scan_text`.
- (b) finding-bearing modified files keep their base counts: `docs/META_LEDGER.md` 26/26, `docs/SHADOW_GENOME.md` 4/4.
- (c) `qor-logic scripts publication_boundary_lint --repo-root .`: 698 findings at the head and 698 at `ad94b9dd`, rc 1. The rc 1 is pre-existing repository debt, not a pass.

The judge also scanned the added lines of every commit in `ad94b9dd..e4d514e4` (16 commits) and every commit message for owner identifiers, account names and local user or workspace paths: 0 hits. The branch has never been pushed, so every commit was in scope.

## Seal currency

The pushed head will be the pre-seal head plus this seal commit only. This seal commit touches only admissible paths for issue 699 and session `2026-12-03T1705-beec03`: `.failsafe/governance/evidence/issue-699/`, `.qor/gates/2026-12-03T1705-beec03/`, `docs/META_LEDGER.md`, `docs/SYSTEM_STATE.md` and `docs/GOVERNANCE_INDEX.md`. If any lane lands on main before #699 merges, plan Phase 3 step 5 applies and this seal does not carry over. Exact-head CI run ids are recorded in the PR body by the operator.

## Non-blocking disclosures

- **N1**: publication_boundary_lint rc 1 (698 standing findings; #699 adds 0).
- **N2**: The guard's tests and mutation check are local evidence, not run by repository CI (plan boundaries).
- **N3**: Standing Step 7.4 adoption of the emitter for other cycles is not claimed; it remains the owner's decision (owner comment 2026-11-17 17:13, audit iteration 5 N3).
- **N4**: Expected lane order #699, then #701, then #742; #701 adds its own `tools/governance/README.md` (add/add conflict) and must re-chain after this merge.
- **N5**: The Judge did not run the full Windows `prepush-validate.ps1`; see the Validation row for what it did run.
- **N6**: The substantiate gate's `ai_provenance.human_oversight` is `pass`, as in earlier seals: qor-logic requires an operator decision value for this phase and refuses `absent`. Here it records the operator's standing instruction for this cycle (seal and push on PASS, relayed through the coordinating agent). It is not a separate operator review of this report; merge remains the owner's decision.

## Disposition

Sealed at Entry #1066. Push once to `origin fix/699-ssdf-governance-emit`; the operator opens the draft PR. Not merged, released or tagged.
