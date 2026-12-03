# Plan: SSDF emission for non-release change classes on frozen qor-logic 0.176.1, recovered onto main (#699)

**change_class**: governance
**doc_tier**: standard
**terms**: none
**iteration**: 1
**Risk Grade**: L2
**Baseline**: protected `main@ad94b9dd5ee299eb05659f19a678dacb918e5ea9`
**Candidate**: local commit `cdeb4077` on `fix/699-ssdf-governance-emit` = `git cherry-pick -x 7227df3ff610790384943d157e9361083299be8f` onto the baseline (not pushed)
**originating_remediation**: FailSafe #699 (frozen `ssdf_tagger` CLI rejects the `governance` class that the frozen schema and validator accept)
**Research**: `docs/research-brief-699-ssdf-governance-emit-2026-12-03.md`, ledger Entry #1056 (this branch), gate `.qor/gates/2026-12-03T1705-beec03/research.json`

**boundaries**:
- limitations: local Python tool; its tests need the installed frozen qor-logic 0.176.1 and are not run by repository CI (they are local evidence; the exact-head CI proves only that the rest of the repository is unaffected); the emitter refuses by design when the installed files differ from the pinned bytes; the Python interpreter, its standard library and the git executable are trusted, not pinned; the SSDF line reflects committed changes only, so governance records written during substantiation never contribute practices (the frozen CLI behaves the same)
- non_goals: editing frozen Qor-logic source, the installed package, the frozen wheel pin or any vendored qor-* skill; retiring a predecessor skill; emitting for release classes; any Qortara hosted substitution; backfilling SSDF lines into earlier seals (#700); publishing, copying or deriving the sealed-line evidence
- exclusions: version bump, tag, CHANGELOG stamp, class rewriting, a caller-supplied file list, importing `qor` at runtime, any change under `.github/workflows/`

## Iteration history

None on this branch. This is iteration 1 of a new governance cycle (session `2026-12-03T1705-beec03`).

## Provenance and lineage

**Cherry-pick provenance.** The only source commit on this branch before governance records is `cdeb4077`, created with `git cherry-pick -x` from `7227df3ff610790384943d157e9361083299be8f` (its message carries the `(cherry picked from commit ...)` trailer). The three files are blob-identical to the source: `tools/governance/README.md` `43f77d7da01548be21bfd61b29eb4bda8b2830ed`, `tools/governance/ssdf_governance_emit.py` `aad8d1267ce78fbfaf76d4a49f0b306611da1a99`, `tools/governance/test_ssdf_governance_emit.py` `9e20788f0b55fb3f5d2995bbaa7b44cb224a412e`. This follows the #737 recovery precedent (`plan-696-g4-witness-fixtures.md`).

**Historical lineage (recorded, not relied on as authority).** The same change was planned, audited and sealed on the local line `fix/699-ssdf-governance-class-compat` (stacked on #698's `a2f411ed`): that line's Entry #970 (VETO), #971 (PASS L2), #972 (implement) and #973 (seal). **Seal #973 does not apply to this branch, and none of #970-#973 is carried.** Their numbers collide with main's #970-#975 (#707), the line was based on a superseded main, and its evidence holds absolute local paths. The sealed plan (iteration 2, sha256 `1a2356a07fa27c5a24f48f102a621cea650328aab45ffcda02b87faec503c579`, 0 structural boundary findings) is the design this plan carries. Three of its evidence files are path-bearing and stay local: `AUDIT-PLAN-iter1.md` (sha256 `44142da8f43b6184424e3c44c7098062ac59e931a474603d5aabe446a6160692`, 2 findings), `AUDIT-PLAN-iter2.md` (`a9332dc3a170117e587ed6f8ffc587892fcd84cbf9911513df1da74369e91195`, 2), `tests-red.log` (`82b1b363a187ae3ecc36cc6bcdc57644c8f033154bcb5d4c5bc0acabb2d131a3`, 3). Per the owner's decisions on #699 (2026-11-17 19:54 and 23:01), path-bearing originals are not pushed. If a derivative is ever needed, it has its own hash, and an original-to-derivative manifest is kept. This plan creates no derivative. It describes those files by name, digest and finding count only, and never copies their text.

## Authority and scope

Issue #699 describes the bounded correction and is filed from the owner's account. Its comments add: an iteration judge must weigh research-gate provenance (2026-11-17 17:13); the file-set oracle must be challenged on four source-binding cases (17:26); path-bearing originals stay local and only sanitized derivatives may be published (19:54, 23:01); standing Step 7.4 adoption of the emitter is an explicit owner acceptance decision after native PASS, not a consequence of this plan (17:13). The research gate for this cycle was satisfied by a native `/qor-research` run (Entry #1056), not by an override. This plan does not change which classes are valid and does not grant itself a verdict.

## Open Questions

None blocking the audit. Disclosed for the auditor:

- **Q1 Self-referential first use.** This cycle is itself `governance` class. Its own seal obtains its SSDF line from the emitter it introduces, and the seal entry must say so. The substantiation judge recomputes the line independently from the frozen `compute_tags` over `git diff --name-only origin/main...HEAD` at the sealed head.
- **Q2 Procedural deviation.** `/qor-substantiate` Step 7.4 names the frozen CLI. Running the emitter instead, for non-release classes only, departs from the frozen skill text. The skill file is not edited.
- **Q3 Scope added beyond the sealed design (Phase 2).** The source-binding guard answers the owner's 17:26 comment (research F4). It is new code: tests are written red first and it goes through this audit like the rest. Alternative rejected: documenting the gap only. That leaves the emitter able to print an incomplete line silently, which the comment asks the judge to refuse.
- **Q4 Repository-wide publication boundary debt.** `qor-logic scripts publication_boundary_lint --repo-root .` exits 1 on main (698 pre-existing findings). The PASS this plan claims is defined in D3: zero findings in the branch's own files, and a repository-wide count equal to main's. The repository-wide exit 1 is recorded as pre-existing debt and is never reported as a pass (precedent: #696 seal N1). Whether Step 4.6.14's ABORT row admits that is the substantiation judge's call.
- **Q5 Earlier seals.** SESSION SEAL entries after #644 carry no SSDF line (#700, P2). This plan does not edit them.

## Locked decisions and evidence

All grep evidence re-run on 2026-12-03 against the installed package (`<site-packages>` is the interpreter's site-packages directory) and protected main `ad94b9dd`.

- **LD1** (the frozen schema accepts the class): `python -c "import json,qor,pathlib;print(json.loads((pathlib.Path(qor.__file__).parent/'gates/schema/plan.schema.json').read_text(encoding='utf-8'))['properties']['change_class']['enum'])"` -> `['hotfix', 'feature', 'breaking', 'governance']`
- **LD2** (the frozen validator treats it as non-release): `grep -nE '^(RELEASE|NON_RELEASE)_CLASSES =' <site-packages>/qor/scripts/version_applicability.py` -> `16:RELEASE_CLASSES = frozenset({"hotfix", "feature", "breaking"})`, `17:NON_RELEASE_CLASSES = frozenset({"governance"})`
- **LD3** (only the CLI argument rejects it): `grep -nE 'choices=' <site-packages>/qor/scripts/ssdf_tagger.py` -> `78:    ap.add_argument("--change-class", required=True, choices=["feature", "breaking", "hotfix"])`. Negative control: `qor-logic scripts ssdf_tagger --change-class governance --base-ref origin/main --repo-root .` -> `invalid choice: 'governance'`, exit 2.
- **LD4** (the class contributes no practices): same file, `grep -nE '_CLASS_RULES.get'` -> `48:    tags: set[str] = set(_CLASS_RULES.get(change_class, []))`
- **LD5** (installed files equal the pins): `sha256sum <site-packages>/qor/scripts/ssdf_tagger.py` -> `055cfec8cd3ee582bc20ed65cc0b5bdf1e7ff227de1ef745bd0abba53e7c166a`; `sha256sum <site-packages>/qor/scripts/version_applicability.py` -> `64782f68e5ff43c137cdb72fb66445601c006553be774d6426d073dbcde515ac`; `git show cdeb4077:tools/governance/ssdf_governance_emit.py | grep -nE '"(055cfec8|64782f68)'` -> lines 37 and 38 carry exactly these digests.
- **LD6** (the frozen git helper ignores failure): same tagger file, `grep -nE 'check=False'` -> `71:        cwd=str(repo_root), capture_output=True, text=True, check=False,`
- **LD7** (a consumer-side precedent exists): `git show ad94b9dd:tools/governance/append_epoch_entry.py | grep -nE '^from qor'` -> `23:from qor.scripts.ledger_emit import LedgerEntry, render, _tail_chain_hash, _body_content_hash`, `24:from qor.scripts.ledger_hash import assert_sealable_text, chain_hash`
- **LD8** (the tagger imports only the standard library, so its verified bytes can run without importing `qor`): `grep -nE '^(import|from) ' <site-packages>/qor/scripts/ssdf_tagger.py` -> `11:from __future__ import annotations`, `13:import argparse`, `14:import re`, `15:import subprocess`, `16:from pathlib import Path`
- **LD9** (option-shaped references cannot reach git as options): `git rev-parse --verify --quiet --end-of-options "--output=x^{commit}"` -> exit 1, no file `x`; `git rev-parse --verify --quiet --end-of-options "origin/main^{commit}"` -> `ad94b9dd5ee299eb05659f19a678dacb918e5ea9`
- **LD10** (the #698 dependency is gone): `git show ad94b9dd:qor/references/glossary.md | grep -nE '^(term: Vacuous pass|home: docs/SYSTEM_STATE.md)'` -> `97:term: Vacuous pass` and `111:home: docs/SYSTEM_STATE.md` (the home of the line-97 term; line 14 is another term's). The baseline is main, not `a2f411ed`.
- **LD11** (the file oracle omits uncommitted work): research F4, a disposable fixture probe with `python -I`. One committed `notes/a.md` change plus an untracked, then staged, `qor/scripts/new_tool.py`: the candidate emitter prints `**SSDF Practices**: PS.2.1`, exit 0, in every state; frozen `hotfix` prints `PS.2.1, RV.2.1`. A committed `qor/scripts/*.py` adds `PW.5.1` (`grep -nE 'qor/scripts/\.\*' <site-packages>/qor/scripts/ssdf_tagger.py` -> `30:    (re.compile(r"qor/scripts/.*\.py$"),                      ["PW.5.1"]),`).
- **LD12** (what substantiation writes before Step 7.4): research F5. `.gitignore:12` `.qor/` and `.gitignore:77` `dist/` (`git check-ignore -v` output); `python -c "from qor import workdir; print(workdir.shadow_log())"` -> `docs/PROCESS_SHADOW_GENOME.md` under the repository root.
- **LD13** (bytecode is not ignored): `git check-ignore tools/governance/__pycache__/x.pyc` -> exit 1.

## Phase 1: the recovered emitter (no edits)

### Affected Files

- `tools/governance/test_ssdf_governance_emit.py` - recovered, blob `9e20788f...`; changed only in Phase 2
- `tools/governance/ssdf_governance_emit.py` - recovered, blob `aad8d126...`; changed only in Phase 2
- `tools/governance/README.md` - recovered, blob `43f77d7d...`; changed only in Phase 2

### Changes

None beyond `cdeb4077`. Design carried from the sealed plan (iteration 2). Standard library only, never imports `qor`:

- `PINNED_VERSION = "0.176.1"` and `PINNED_SHA256` for the two frozen files (LD5). `class Refusal(Exception)` marks every refused condition.
- `read_pinned(relative) -> str` locates the file through `importlib.metadata.distribution("qor-logic")`. It refuses unless the version equals the pin and the sha256 of the bytes read equals the pin, and returns those same bytes. An absent distribution or file is a `Refusal`.
- `load_tagger(source) -> ModuleType` executes exactly `source` through an `InspectLoader` (LD8). It is not registered in `sys.modules`.
- `class_sets(source)` reads `RELEASE_CLASSES` and `NON_RELEASE_CLASSES` with `ast`, literal `frozenset({...})` of strings only.
- `resolve_base(repo_root, base_ref) -> str` checks `^[A-Za-z0-9][A-Za-z0-9._/-]*$`, no `..`, then runs `git rev-parse --verify --quiet --end-of-options <ref>^{commit}` and requires a 40-hex id (LD9).
- `files_touched(repo_root, base_commit)` runs `git diff --name-only <commit>...HEAD` and refuses on a non-zero exit or an empty result (LD6).
- `emit(...)` refuses a release class (the message names the native CLI), an unknown class, or a class holding a frozen class rule. Otherwise it returns `format_tag_line(compute_tags(class, files))`.
- Every git call is list-form `subprocess.run(..., shell=False)` with `cwd=repo_root`. The emitter writes nothing.

### Unit Tests

The 14 recovered tests in `tools/governance/test_ssdf_governance_emit.py` (stdlib `unittest`, the real installed frozen package, disposable repositories and shadow distributions under a temporary directory). Each one invokes the emitter and asserts its output or exit:

- governance over a file matching no frozen pattern -> exactly `**SSDF Practices**: PS.2.1`, exit 0
- governance over `qor/references/doctrine-x.md` + `tests/test_x.py` -> exactly `**SSDF Practices**: PO.1.3, PS.2.1, PW.5.1`
- the governance tag set equals the native CLI's `hotfix` set minus `RV.2.1` and its `feature` set minus `PO.1.4`, `PW.1.1`, on the same fixture
- `hotfix`, `feature`, `breaking` (stderr names the native CLI) and `bogus`, `""`, `Governance` -> exit 2, empty stdout
- a shadow `qor` package on `PYTHONPATH` and in the working directory, proven importable by a control, cannot change the line
- a shadow distribution is read (control), and refused when the tagger is edited, the validator is edited, the version is `0.176.2`, or the files are absent
- when `read_pinned` refuses, `main` returns 2 and the git runner is never called
- a tagger with a class rule for `governance` is refused by `emit`
- `class_sets` refuses an absent, computed or non-string `NON_RELEASE_CLASSES`
- the pinned class sets are exactly `{hotfix, feature, breaking}` and `{governance}`, and their union equals the frozen schema enum
- `--output=<tmp>/injected.txt`, `-x`, `a..b`, a reference with a space, a trailing newline, `HEAD~1`, `@{u}` -> exit 2, empty stdout, and the injected file never exists
- a missing base reference is refused, where the frozen helper returns `[]`
- a branch identical to its base and a missing repository directory are refused
- end to end, a fixture changing `qor/references/glossary.md` -> exit 0, exactly `PS.2.1`, and HEAD, tags, status and listing are unchanged afterwards

## Phase 2: source-binding guard (owner comment 2026-11-17 17:26)

### Affected Files

- `tools/governance/test_ssdf_governance_emit_state.py` - NEW, written and run red before the guard exists; imports the fixture helpers from the Phase 1 test module
- `tools/governance/test_ssdf_governance_emit.py` - `cli()` gains `expect: str | None = None` and passes `--expect-head` (by default the fixture's `git rev-parse HEAD`, or 40 zeros when the repository directory does not exist); the two direct `main`/`runpy` argv lists in the shadow-package and verification-order tests gain `--expect-head`. No assertion changes.
- `tools/governance/ssdf_governance_emit.py` - the guard below
- `tools/governance/README.md` - usage with `--expect-head`; the admissible-state rule; the committed-changes-only limitation
- `.gitignore` - add `tools/governance/__pycache__/` (LD13). Without it, a local test run leaves an untracked path that the guard refuses and that the boundary lint walks.

### Changes

In `ssdf_governance_emit.py`:

- `ADMISSIBLE_PREFIXES = (".failsafe/governance/", ".qor/")` and `ADMISSIBLE_FILES = frozenset({"docs/META_LEDGER.md", "docs/SHADOW_GENOME.md", "docs/PROCESS_SHADOW_GENOME.md", "docs/PROCESS_SHADOW_GENOME_UPSTREAM.md", "docs/SYSTEM_STATE.md", "docs/GOVERNANCE_INDEX.md", "docs/FEATURE_INDEX.md"})`. These are exactly the governance records substantiation writes before Step 7.4 (LD12). Matching is by exact file name or by prefix including the trailing slash.
- `check_head(repo_root: Path, expected: str) -> str` raises `Refusal` unless `expected` fully matches `[0-9a-f]{40}` and `git rev-parse --verify --quiet HEAD^{commit}` exits 0 with stdout equal to `expected`. Returns the commit.
- `pending_paths(repo_root: Path) -> list[str]` runs `git status --porcelain=v1 -z --untracked-files=all --no-renames`, raises `Refusal` on a non-zero exit, and returns the path of every record (staged, unstaged or untracked; gitignored files are not listed). `--no-renames` makes a rename appear as a deletion plus an addition, so every record holds exactly one path.
- `check_state(paths: list[str]) -> None` raises `Refusal` naming the count and the first five sorted inadmissible paths when any path is outside the admissible set.
- `main` gains a required `--expect-head`. `_run` order: `read_pinned` (both files), `load_tagger`, `class_sets`, the repository-directory check, `check_head`, `check_state(pending_paths(...))`, `resolve_base`, `files_touched`, `emit`. Verification precedes enumeration, and enumeration precedes diffing.
- The file set is unchanged: committed changes only (`files_touched`). Admissible pending records are tolerated and never added. That keeps parity with the frozen CLI and keeps the line independent of how far substantiation has progressed.

Section 4 budget: the emitter grows from 176 to at most 230 lines; every function stays at most 40 lines and nesting at most 3. The Phase 1 test module stays at most 235 lines and the new module at most 200.

### Unit Tests

`tools/governance/test_ssdf_governance_emit_state.py` (red before the guard exists; every case runs the real emitter as a subprocess against a disposable repository unless stated):

- **head pin**: a valid 40-hex `--expect-head` naming `origin/main` (not HEAD) -> exit 2, empty stdout. After a new commit on top of the pinned HEAD, the old pin -> exit 2. `HEAD`, a 7-character prefix of the real HEAD, the real HEAD in upper case and `--output=x` -> each exit 2 with empty stdout, and no file `x`. Omitting `--expect-head` -> exit 2 (argparse).
- **modified tracked source**: a committed `notes/a.md` edited and not committed -> exit 2, empty stdout, stderr names `notes/a.md`.
- **untracked source** (the LD11 state): an untracked `qor/scripts/new_tool.py` -> exit 2, stderr names it.
- **staged source**: the same file staged and not committed -> exit 2.
- **staged rename out of the admissible set**: `git mv .failsafe/governance/x.md tools/x.md` -> exit 2, stderr names `tools/x.md`.
- **substantiation lifecycle**: the base commit holds the seven admissible docs files, and the branch commits `qor/scripts/x.py`. Then edit `docs/META_LEDGER.md`, `docs/PROCESS_SHADOW_GENOME.md`, `docs/SYSTEM_STATE.md`, `docs/GOVERNANCE_INDEX.md` without staging; stage an edit of `docs/FEATURE_INDEX.md`; add untracked `.failsafe/governance/evidence/issue-1/SUBSTANTIATE.md` and `.qor/gates/s/substantiate.json`. Result: exit 0, stdout exactly `**SSDF Practices**: PS.2.1, PW.5.1`, equal to the clean-state output of the same fixture. `RV.1.1` is absent, so a dirty `PROCESS_SHADOW_GENOME.md` did not contribute. The fixture's HEAD and status are unchanged by the run.
- **near-miss paths**: untracked `docs/META_LEDGER.md.bak`, `.failsafe/governance-x/a.md`, `.qorx/a.json`, `docs/other.md` and `src/.qor/a.json` -> each exit 2 (subTest per path).
- **verification order** (in-process, git runner replaced by a recorder): with a wrong pin, `main` returns 2 and the only git argv recorded is the `rev-parse` of HEAD, with no `status` and no `diff`. With a status runner returning exit 128, `pending_paths` raises `Refusal` and no `diff` is recorded.

**Mutation check** (script `.failsafe/governance/evidence/issue-699/mutants699.py`). It copies `tools/governance/` into a temporary directory, applies one textual mutant at a time, runs both test modules there, and records killed or survived. The repository copy is never edited. Every mutant must be killed:

| Mutant | Change | Must be killed by |
|---|---|---|
| M1 | `_run` skips `check_head` | head pin |
| M2 | `check_head` accepts any 40-hex value | head pin |
| M3 | `_run` skips `check_state` | untracked source, staged source, modified tracked source |
| M4 | `--untracked-files=no` | untracked source |
| M5 | admissible prefixes include `docs/` | near-miss paths (`docs/other.md`) |
| M6 | prefix `.failsafe/governance` without trailing slash | near-miss paths |
| M7 | exact-file match replaced by `startswith` | near-miss paths (`docs/META_LEDGER.md.bak`) |
| M8 | `pending_paths` ignores the git exit code | verification order |
| M9 | `pending_paths` runs before `check_head` | verification order |
| M10 | `--no-renames` dropped and only the first path of a record read | staged rename |
| M11 | admissible pending paths added to the file set | substantiation lifecycle |

## Phase 3: registration and records

### Affected Files

- `docs/GOVERNANCE_INDEX.md` - a Last Reviewed line per governance-writing step; a Tier 5 row for `tools/governance/README.md` (next to `tools/release-verification/README.md`). The research brief is covered by the `docs/research-brief-*.md` row, and the plan and evidence by the Tier 4 rows.
- `docs/META_LEDGER.md` - native cycle records only, appended with `.failsafe/governance/evidence/issue-699/append_entry.py` (frozen render and hash primitives; tail, expected-previous and byte-prefix guards)
- `docs/SHADOW_GENOME.md` - Failure Entries only if an audit or substantiation VETOes
- `docs/SYSTEM_STATE.md` - at substantiation (Step 6)
- `.failsafe/governance/evidence/issue-699/` - this cycle's reports, entry specs, the mutation script and path-free summaries

### Changes

**Ledger numbering (branch-local).** #1056 RESEARCH BRIEF is recorded. Then, in order: the GATE TRIBUNAL entry for each audit iteration (first #1057), then IMPLEMENT, then SESSION SEAL, each taking the next number at write time. The plan itself gets no entry (repository precedent). **Re-chain at merge.** Draft PR #742 holds branch-local #1056-#1094 on the same base, and the #701 branch (`fix/701-nested-manifest-applicability`) may add records. Whichever lane merges second takes main into its branch with a merge commit and re-appends its own entries after main's tail. Number, Previous Hash and Chain Hash are recomputed with `qor.scripts.ledger_hash.chain_hash`; Content Hash and Decision text are unchanged; cited numbers are remapped. The old-to-new table goes in `.failsafe/governance/evidence/issue-699/LEDGER-RECHAIN.md`, following the `a1922f6b` / `.failsafe/governance/evidence/issue-660/LEDGER-RECHAIN-R2.md` precedent. A re-chain changes the head, so verify-ledger, governance:ledger-fork and the exact-head CI are re-run on the new head.

**Evidence rule (Step 4.6.14).** Every file this cycle adds or changes must give 0 findings from `qor.scripts.publication_boundary_lint.scan_text`. Raw command output that holds absolute paths (test failures name temporary directories; node logs name the worktree) stays in local scratch and is never committed. The committed form is a written summary: command, exit code, counts, test names and the sha256 of the local raw file. Owner identifiers and account names never appear in committed text, commit messages or PR text.

## Delivery

1. **Local validation** at the final local head (all CI Commands below). `test:node` must show the same failure set as pristine main at the same environment (measured on 2026-12-03: 5 failures on both, in the planted-Python adapter suites and the bundled-dependency suite), with no new failure. The full `prepush-validate.ps1` runs without skip flags.
2. **Audit** (independent, fresh context), **implement**, **substantiate** (independent judge). All records are committed locally.
3. **One push** of `fix/699-ssdf-governance-emit` after the seal commit, then a **draft PR** titled `fix(governance #699): SSDF practices for non-release change classes` with body `Closes #699`. The body lists the cherry-pick provenance, states that seal #973 does not apply, lists the ledger entries, and gives the local validation summary, all path-free.
4. **Exact-head CI** on the pushed head, including `PR Full Test` / `Full Test Suite (test:all)` (runs on draft PRs) and the standards workflows. A failed run is re-run at most once, then reproduced locally.
5. **Review**: a `@codex review` comment on the PR. Each thread is answered with evidence. A source change goes back through implement and a seal update, and is pushed once with the batched fixes.
6. **Seal currency**: the seal names the exact pushed head and its CI run ids. If main moves first, re-chain per Phase 3.
7. **Merge** is the owner's decision, by a history-preserving merge commit. **Closure**: `Closes #699` closes the issue on merge. A closing comment names the merge commit, the seal entry, the CI run ids and the boundary-lint result, without paths. Standing Step 7.4 adoption is not claimed and stays the owner's decision.

## Feature Inventory Touches

None. No `src/` file and no user-facing feature changes.

## Definition of Done

### Deliverable: non-release SSDF emitter with source binding

- **D1**: A correctly classified governance cycle obtains a file-derived SSDF line computed by the pinned frozen tagger bytes over the committed change set at an expected HEAD. It carries no release-class practice, version bump or tag. Every other class is refused. A shadowed or drifted tagger cannot influence the line. Staged, unstaged or untracked work outside the governance records substantiation writes makes it refuse instead of emitting an incomplete line.
- **D2**: `tools/governance/ssdf_governance_emit.py` with `read_pinned`, `load_tagger`, `class_sets`, `check_head`, `pending_paths`, `check_state`, `resolve_base`, `files_touched`, `emit`, `main` as specified. No `import qor`. No function over 40 lines, no file over 250 lines, nesting at most 3. `.gitignore` ignores `tools/governance/__pycache__/`. No frozen, installed or vendored Qor file changed.
- **D3**: Independent source-bound audit PASS of this plan. Native research, plan, audit, implement and substantiate gate artifacts written with `gate_chain.write_gate_artifact` and an `ai_provenance` manifest. The seal entry states that Step 7.4 used the emitter, why, and that #973 does not apply. Ledger entries per Phase 3, with `qor-logic verify-ledger --post-anchor --boundary 382` clean and `npm run governance:ledger-fork` exit 0. Step 4.6.14 counts as passed only when every branch-changed or branch-added file gives 0 `scan_text` findings and the repository-wide finding count equals main's at the same base. The repository-wide exit 1 is recorded as pre-existing debt (Q4). Governance Index refreshed.
- **D4**: `python -m unittest discover -s tools/governance -p "test_ssdf_governance_emit*.py" -v`. The Phase 2 module fails before the guard exists (red summary committed path-free). Afterwards all 22 tests pass with none skipped. All mutants M1-M11 are killed. `python tools/governance/ssdf_governance_emit.py --change-class governance --base-ref origin/main --repo-root . --expect-head <head>` exits 0 on the committed branch head with only admissible pending records. The frozen CLI negative control still exits 2.

## CI Commands

- `python -m unittest discover -s tools/governance -p "test_ssdf_governance_emit*.py" -v` - emitter and guard behaviour against the installed frozen package (local only)
- `python .failsafe/governance/evidence/issue-699/mutants699.py` - every guard mutant killed
- `python tools/governance/ssdf_governance_emit.py --change-class governance --base-ref origin/main --repo-root . --expect-head <head>` - emits this branch's line at the stated head
- `qor-logic scripts ssdf_tagger --change-class governance --base-ref origin/main --repo-root .` - must still exit 2 (frozen behaviour unchanged, negative control)
- `qor-logic scripts publication_boundary_lint --repo-root .` - repository-wide count must equal main's; plus `scan_text` over every branch-changed file must give 0 findings
- `qor-logic governance-health --profile skill-entry` - governance artifacts healthy
- `qor-logic verify-ledger --post-anchor --boundary 382` - ledger chain after native records
- `npm run governance:ledger-fork` (in `FailSafe/extension`) - no ledger fork
- `npm run compile`, `npm run lint`, `npm run test:node` (in `FailSafe/extension`) - repository unaffected; failure set equal to pristine main
- `powershell -NoProfile -ExecutionPolicy Bypass -File tools/reliability/prepush-validate.ps1` - full local gate, no skip flags
- `node FailSafe/extension/scripts/check-architecture-index.cjs --repo-root .` - architecture index unchanged and valid
- `qor-logic scripts plan_text_consistency_lint --check .failsafe/governance/plans/plan-699-ssdf-governance-emit.md` - plan self-consistency
- exact-head CI on the #699 PR, including `Full Test Suite (test:all)`
