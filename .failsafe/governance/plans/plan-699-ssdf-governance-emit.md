# Plan: SSDF emission for non-release change classes on frozen qor-logic 0.176.1, recovered onto main (#699)

**change_class**: governance
**doc_tier**: standard
**terms**: none
**iteration**: 5
**Risk Grade**: L2
**Baseline**: protected `main@ad94b9dd5ee299eb05659f19a678dacb918e5ea9`
**Candidate**: local commit `cdeb4077` on `fix/699-ssdf-governance-emit` = `git cherry-pick -x 7227df3ff610790384943d157e9361083299be8f` onto the baseline (not pushed)
**originating_remediation**: FailSafe #699 (frozen `ssdf_tagger` CLI rejects the `governance` class that the frozen schema and validator accept)
**Research**: `docs/research-brief-699-ssdf-governance-emit-2026-12-03.md`, ledger Entry #1056 (this branch), gate `.qor/gates/2026-12-03T1705-beec03/research.json`

**boundaries**:
- limitations: local Python tool; its tests need the installed frozen qor-logic 0.176.1 and are not run by repository CI (they are local evidence; the exact-head CI proves only that the rest of the repository is unaffected); the emitter refuses by design when the installed files differ from the pinned bytes; trusted, not pinned: the Python interpreter, its standard library, the git executable and the repository's git configuration (for example `core.fsmonitor`), and the in-tree source of the emitter and of its binding module (pending edits to either are refused by the pending-state check; the emitter run as a script is compiled from its source file, and the binding module is executed from its source bytes everywhere, so no bytecode cache is executed for either on those paths; an import of the emitter or of a test module by name does read `__pycache__`, so every local test, red-run, mutation and seal-replay command, and every emitter child a test starts, runs with `-X pycache_prefix=<fresh, empty directory>` (LD16); backstop: the independent recomputation at the pre-seal head); gitignored paths are invisible to the pending-state check and can contribute only once force-added and committed; the SSDF line reflects committed changes only, so governance records written during substantiation never contribute practices (the frozen CLI behaves the same)
- non_goals: editing frozen Qor-logic source, the installed package, the frozen wheel pin or any vendored qor-* skill; retiring a predecessor skill; emitting for release classes; any Qortara hosted substitution; backfilling SSDF lines into earlier seals (#700); publishing, copying or deriving the sealed-line evidence
- exclusions: version bump, tag, CHANGELOG stamp, class rewriting, a caller-supplied file list, importing `qor` at runtime, any change under `.github/workflows/`

## Iteration history

Iteration 1 (sha256 `631e80657306a566bc6572d613a312c5e5ab557cb95adac6d0da1eb3b142b68c`, preserved at `.failsafe/governance/evidence/issue-699/plan-iter1.md`) received an independent VETO L2, ledger Entry #1057 (this branch), report `.failsafe/governance/evidence/issue-699/AUDIT-PLAN-699-recovered-iter1.md`. The auditor confirmed the recovery is exact and accepted Phase 2 as justified scope. All five grounds were plan-text grounds. This iteration answers them:

- **V1** (D3 unmeetable because `docs/META_LEDGER.md` already carries findings): the evidence rule now has three parts. Added files give 0 findings. Each modified file's count at the head equals its count at the base. The repository-wide count equals main's. The seal records the rule, the counts and the exit code (Phase 3, D3, CI Commands).
- **V2** (the allow-list is wider than its evidence and admits the plan): the allow-list now covers exactly what seal commits touch: `.failsafe/governance/evidence/issue-<N>/` for the cycle's own issue, `.qor/gates/<session>/` for the cycle's own session, and the seven docs files. Both values are required arguments. A pending plan edit is refused. The plan is pinned by its committed blob hash and the base by commit id. The owner's four 17:26 cases are dispositioned one by one (new section).
- **V3** (index flags hide modified tracked files from `git status`): the emitter refuses when `git ls-files -v` shows any skip-worktree or assume-unchanged entry. This has a test and mutants M13-M14. D1 is unchanged.
- **V4** (stale ledger-lane facts): lane facts corrected to what was observed on 2026-12-03, with re-chain text for three lanes in the expected merge order: #699, then #701, then #742.
- **V5** (two incompatible heads): one term, **pre-seal head**, is used for `--expect-head`, the independent recomputation and the seal entry. The pushed head is recorded separately, and its relation to the pre-seal head is checked (Definitions; Delivery 6).

Iteration 2 (sha256 `e72e3673840f46d4e7c923723e9047beca0505ae51a7ee777dad4be35f3f4c86`, preserved at `.failsafe/governance/evidence/issue-699/plan-iter2.md`) received an independent VETO L2, ledger Entry #1058 (this branch), report `.failsafe/governance/evidence/issue-699/AUDIT-PLAN-699-recovered-iter2.md`. The auditor closed V1-V5 and ruled the guard proportionate but at its limit. This iteration answers the two new plan-text grounds and adds no guard growth beyond them:

- **V6** (the re-chain and pushed-head rules contradict each other when another lane lands first): the auditor's first option is taken, the simplest and fail-closed one. If any lane lands on main before #699 merges, #699 merges main, resolves the conflicts (named: the `tools/governance/README.md` add/add collision with #701, plus `docs/META_LEDGER.md`, `.agent/staging/AUDIT_REPORT.md` and `.qor/session/current`), treats the README resolution as a source change, and returns through implement and substantiate with a new pre-seal head, a new pinned base and a fresh Q1 recomputation. The unconditional "unchanged" claim is deleted (Definitions; Phase 3 steps 1, 4 and 5; Delivery 6).
- **V7** (A08: file-location loading executes a planted bytecode cache, and the ignore rule hides it): the emitter reads the bytes of `ssdf_source_binding.py` and executes them through the existing `_PinnedSource` source-only loader, never `spec_from_file_location`. A new test plants a matching-header `.pyc` for the binding module and shows the guard still refuses a pending source file and still emits the genuine line on a clean fixture. Mutant M18 restores `spec_from_file_location` and is killed by that test. LD15 states the bytecode-cache behaviour (Phase 2).
- **Notes folded in**: N2, case 1 now cites M3, M12 and M13, not M14. N3, the session pattern uses ASCII-only `[0-9]`, with a non-ASCII-digit argument-validation value. N4, intent-lock files are committed by implement, before the pre-seal head (Phase 3).
- **Notes acknowledged, no plan change**: N1, the per-file equal-count part (b) is exact for append-only files; for other modified files, equal counts could hide a paired removal and addition, and parts (a) and (c) bound that exposure. N5, `seal_stage` stages `.agent/staging/AUDIT_REPORT.md` when it is modified. That path is not admissible, so a seal commit touching it fails the pushed-head check and forces a new seal, which is the conservative outcome.

Iteration 3 (sha256 `ada820574a9c447aa9b17ac2cfee5aac5af6b5cbc340bceb4e28358bb6f8e019`, preserved at `.failsafe/governance/evidence/issue-699/plan-iter3.md`) received an independent VETO L2, ledger Entry #1060 (this branch), report `.failsafe/governance/evidence/issue-699/AUDIT-PLAN-699-recovered-iter3.md`. The auditor closed V6 and V7 and found no guard growth. This iteration answers the one remaining ground, V8, with plan text only and no guard growth:

- **V8** (the "never executed" bytecode claim is false for the test harness, which imports the emitter and the test modules by name): the claim is narrowed in the boundaries, LD15 and the `.gitignore` rationale to what holds, namely the emitter run as a script and the binding module everywhere. The auditor's first option is taken. Every local test, red-run, mutation and seal-replay command runs with `PYTHONPYCACHEPREFIX` set to a fresh, empty directory created per run in the system temporary directory, never in the repository (new LD16). The committed summaries record the prefix used, in path-free form. Hosted CI needs no workflow change (LD16). (Iteration 5 replaced the environment variable with `-X pycache_prefix`; see below.) The CI Commands, D4, the red run, the implement record and the seal replay are updated.
- **Auditor notes**: N1 is recorded as an implementation obligation. `_run` looks up the emitter's module-global `_git` at call time and passes it to the binding checks, so `mock.patch.object(E, "_git")` reaches them. Nothing pickles a `Refusal`, which cannot be pickled from the unregistered module. N2 is folded into the planted-bytecode test: the in-process control does not register the copied binding in `sys.modules`.
- Budgets, the 27 tests and mutants M1-M18 are unchanged.

Iteration 4 (sha256 `c1335f078886c397bd94be2d1037d798363f414315fe060afeb8980495def4a7`, preserved at `.failsafe/governance/evidence/issue-699/plan-iter4.md`) was amended before audit, on the coordinator's decision to keep `python -I`. Iteration 4 had forbidden `-I` and `-E`, because `-I` ignores `PYTHONPYCACHEPREFIX`. That would have dropped the `safe_path` protection LD15 relies on against planted modules on `sys.path`, which weakens an existing control. This iteration changes only the cache-redirect mechanism:

- LD16 now uses one mechanism everywhere: `-X pycache_prefix=<fresh mktemp directory>` on the command line, never the `PYTHONPYCACHEPREFIX` environment variable. `-X` is honoured under `-I`. The prohibition on `-I` and `-E` is removed.
- The seal-time emitter run is `python -I -X pycache_prefix=...`. Commands that do not use `-I` (unittest, the mutation script) also use `-X pycache_prefix`.
- An `-X` option is not inherited through the environment. Every emitter child a test starts therefore gets `-X pycache_prefix=<sys.pycache_prefix>` explicitly, and so does every test-run child of the mutation script (with its own fresh directory).
- The planted-bytecode test stays non-vacuous under the prefix (Phase 2).
- No other change.

## Provenance and lineage

**Cherry-pick provenance.** The only source commit on this branch before governance records is `cdeb4077`, created with `git cherry-pick -x` from `7227df3ff610790384943d157e9361083299be8f` (its message carries the `(cherry picked from commit ...)` trailer). The three files are blob-identical to the source: `tools/governance/README.md` `43f77d7da01548be21bfd61b29eb4bda8b2830ed`, `tools/governance/ssdf_governance_emit.py` `aad8d1267ce78fbfaf76d4a49f0b306611da1a99`, `tools/governance/test_ssdf_governance_emit.py` `9e20788f0b55fb3f5d2995bbaa7b44cb224a412e`. The independent audit (Entry #1057) confirmed this. It follows the #737 recovery precedent (`plan-696-g4-witness-fixtures.md`).

**Historical lineage (recorded, not relied on as authority).** The same change was planned, audited and sealed on the local line `fix/699-ssdf-governance-class-compat` (stacked on #698's `a2f411ed`): that line's Entry #970 (VETO), #971 (PASS L2), #972 (implement) and #973 (seal). **Seal #973 does not apply to this branch, and none of #970-#973 is carried.** Their numbers collide with main's #970-#975 (#707), the line was based on a superseded main, and its evidence holds absolute local paths. The sealed plan (iteration 2, sha256 `1a2356a07fa27c5a24f48f102a621cea650328aab45ffcda02b87faec503c579`, 0 structural boundary findings) is the design this plan carries. Three of its evidence files are path-bearing and stay local: `AUDIT-PLAN-iter1.md` (sha256 `44142da8f43b6184424e3c44c7098062ac59e931a474603d5aabe446a6160692`, 2 findings), `AUDIT-PLAN-iter2.md` (`a9332dc3a170117e587ed6f8ffc587892fcd84cbf9911513df1da74369e91195`, 2), `tests-red.log` (`82b1b363a187ae3ecc36cc6bcdc57644c8f033154bcb5d4c5bc0acabb2d131a3`, 3). Per the owner's decisions on #699 (2026-11-17 19:54 and 23:01), path-bearing originals are not pushed. If a derivative is ever needed, it has its own hash, and an original-to-derivative manifest is kept. This plan creates no derivative. It describes those files by name, digest and finding count only, and never copies their text.

## Authority and scope

Issue #699 describes the bounded correction and is filed from the owner's account. Its comments add: an iteration judge must weigh research-gate provenance (2026-11-17 17:13); the file-set oracle must be challenged on four source-binding cases (17:26); path-bearing originals stay local and only sanitized derivatives may be published (19:54, 23:01); standing Step 7.4 adoption of the emitter is an explicit owner acceptance decision after native PASS, not a consequence of this plan (17:13). The research gate for this cycle was satisfied by a native `/qor-research` run (Entry #1056), not by an override, as the iteration 1 auditor confirmed. This plan does not change which classes are valid and does not grant itself a verdict.

## Definitions

- **Pre-seal head**: the commit at which `/qor-substantiate` runs Step 7.4. It contains the implementation, the IMPLEMENT record and every governance commit made before the seal, but not the seal commit. It is the value of `--expect-head`. The independent recomputation runs at it. The seal entry names it as the sealed head (repository convention, for example #1055 "sealed head 8db00760" with seal commit `b0b6c530` on top).
- **Pinned base**: the commit `origin/main` resolves to when the judge runs Step 7.4. It is the value of `--expect-base`, and the seal entry names it.
- **Pushed head**: the commit pushed to the PR. It equals the pre-seal head plus the seal commit and any later governance-only commits. The seal-currency record (PR body and the seal report's currency section) names it with its exact-head CI run ids. `git diff --name-only <pre-seal head>..<pushed head>` must list only admissible paths (as defined in Phase 2) for this issue and session. Otherwise the pushed head holds unsealed change, and the cycle returns to implement and substantiate with a new pre-seal head. The pushed head never contains a merge of main made after the pre-seal head: if main must be merged in (Phase 3 step 5), the seal does not carry over, and the check is then taken from the new pre-seal head, which descends from that merge.

## Open Questions

None blocking the audit. Disclosed for the auditor:

- **Q1 Self-referential first use.** This cycle is itself `governance` class. Its own seal obtains its SSDF line from the emitter it introduces, and the seal entry must say so. The substantiation judge recomputes the line independently with the frozen `compute_tags`. The input is `git diff --name-only <pinned base>...<pre-seal head>`, with both values given as explicit commit ids (never `HEAD`). The result must equal the emitter's output.
- **Q2 Procedural deviation.** `/qor-substantiate` Step 7.4 names the frozen CLI. Running the emitter instead, for non-release classes only, departs from the frozen skill text. The skill file is not edited.
- **Q3 Scope added beyond the sealed design (Phase 2).** Accepted by the iteration 1 auditor as justified scope under the owner's 17:26 comment. Tests are written red first.
- **Q4 Repository-wide publication boundary debt.** `qor-logic scripts publication_boundary_lint --repo-root .` exits 1 on main (698 pre-existing findings). Step 4.6.14 is evaluated by the three-part rule in Phase 3. The repository-wide exit 1 is recorded as pre-existing debt and is never reported as a pass.
- **Q5 Earlier seals.** SESSION SEAL entries after #644 carry no SSDF line (#700, P2). This plan does not edit them.

## Locked decisions and evidence

All grep evidence re-run on 2026-12-03 against the installed package (`<site-packages>` is the interpreter's site-packages directory) and protected main `ad94b9dd`. The iteration 1 auditor reproduced LD1-LD13.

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
- **LD12** (what seal commits touch): `git show --name-only --format= <c>` for the main seal commits `42410fd3`, `b0b6c530`, `fbeeda57`, `4f9e5109`, `749099ce`. Outside `.failsafe/governance/evidence/issue-<N>/` and `.qor/gates/<session>/`, each lists only `docs/GOVERNANCE_INDEX.md`, `docs/META_LEDGER.md`, `docs/SYSTEM_STATE.md` and (four of five) `docs/PROCESS_SHADOW_GENOME.md`. Each touches exactly one issue directory (its own: 682, 682, 696, 708, 703) and exactly one session directory. The iteration 1 auditor checked ten seal commits with the same result. `python -c "from qor import workdir; print(workdir.shadow_log())"` -> `docs/PROCESS_SHADOW_GENOME.md` under the repository root. `docs/SHADOW_GENOME.md` (VETO entries), `docs/FEATURE_INDEX.md` (feature totals) and `docs/PROCESS_SHADOW_GENOME_UPSTREAM.md` (the frozen upstream shadow log, `workdir.shadow_log_upstream()`) are the other governance records the native skills write. With the four above they make the seven admissible docs files.
- **LD13** (bytecode is not ignored): `git check-ignore tools/governance/__pycache__/x.pyc` -> exit 1.
- **LD14** (index flags hide changes from `git status`): iteration 1 audit V3. A fixture file marked `git update-index --skip-worktree` and another marked `--assume-unchanged`, both then modified, are absent from `git status --porcelain=v1 -z --untracked-files=all --no-renames`. On this branch, `git ls-files -v | cut -c1 | sort | uniq -c` -> `3695 H` (no flagged entry). Refusing any flagged entry therefore does not block this repository.
- **LD15** (`python -I` drops the script directory from `sys.path`, and file-location loading reads the bytecode cache): `python -I -c "import sys;print(sys.flags.safe_path)"` -> `True` (Python 3.11.9), so a sibling module cannot be imported by name. Loading it with `importlib.util.spec_from_file_location` is not safe either. That path uses `SourceFileLoader`, which executes `__pycache__/<name>.cpython-311.pyc` whenever the header's source mtime and size match the source. Neither `-I` nor `-B` disables reading the cache (`-B` only stops writing it). Governor reproduction on 2026-12-03 in a disposable directory under `python -I`, with `binding.py` holding `VALUE = "genuine"` and a timestamp `.pyc` compiled from `VALUE = "PLANTED"` written with the genuine file's mtime and size: `spec_from_file_location` printed `genuine` before the plant and `PLANTED` after it. Reading the source bytes and executing them through an `InspectLoader` subclass (`_PinnedSource`, whose `get_code` compiles `get_source`) printed `genuine` both times. A script run as `python <path>` is compiled from its source file, and a planted `.pyc` for it is ignored (same probe: `script genuine`). Consequence: the binding module is executed only from its source bytes through `_PinnedSource`, on every path. The emitter run as a script is compiled from its source file. These two paths never execute a bytecode cache, ignored or not. An import by name (the test modules import the emitter, and unittest imports the test modules) does go through `SourceFileLoader` and does read `__pycache__`. That case is handled by LD16, not by this LD.
- **LD16** (an import by name reads the bytecode cache unless the cache prefix is redirected): the iteration 3 auditor reproduced it on a disposable copy of the emitter under CPython 3.11.9. Importing by name printed `0.176.1`, then `PLANTED` after a matching-header `.pyc` was planted. It still printed `PLANTED` with `PYTHONDONTWRITEBYTECODE=1` and with `python -B`. With the cache prefix set to an empty directory it printed `0.176.1`. Governor checks on 2026-12-03 (CPython 3.11.9):
  - `python -I -X pycache_prefix=<dir> -c "import sys;print(sys.pycache_prefix)"` printed the directory. `importlib.util.cache_from_source(<path>)` then returned a path inside that directory.
  - `python -I` with only `PYTHONPYCACHEPREFIX` set printed `None`, because `-I` implies `-E`.
  - From a parent run as `python -I -X pycache_prefix=<dir>`, a child started as plain `[sys.executable, "-c", ...]` printed `None`. The same child given `-X pycache_prefix=<parent's sys.pycache_prefix>` printed the prefix. `-X` options are command-line only and are never inherited.
  **Rule (one mechanism)**:
  - Every local test, red-run, mutation and seal-replay command passes `-X pycache_prefix="$(mktemp -d)"` on its own command line. The directory is fresh, empty, created per run in the system temporary directory and never inside the repository. The `PYTHONPYCACHEPREFIX` environment variable is not used.
  - The seal-time emitter run keeps `-I` (LD15 `safe_path`) and adds the option: `python -I -X pycache_prefix="$(mktemp -d)" tools/governance/ssdf_governance_emit.py ...`.
  - Commands without `-I` use the same `-X` form: `python -X pycache_prefix="$(mktemp -d)" -m unittest ...` and `python -X pycache_prefix="$(mktemp -d)" .failsafe/governance/evidence/issue-699/mutants699.py`.
  - **Children**: the Phase 1 test module gains one fixture helper, `_xprefix() -> list[str]`, which returns `["-X", f"pycache_prefix={sys.pycache_prefix}"]` when `sys.pycache_prefix` is set and `[]` otherwise. Every emitter child argv (`cli()`, the two shadow-package and verification-order argv lists, and the planted-bytecode child) is `[sys.executable, *_xprefix(), <emitter>, ...]`. The mutation script starts each test-run child as `[sys.executable, "-X", f"pycache_prefix={fresh}", "-m", "unittest", ...]` with its own fresh directory per mutant.
  - The recovered emitter children keep their existing interpreter flags otherwise. `-I` is not added to them. `-I` ignores `PYTHONPATH`, so the recovered shadow-package test, which plants a shadow `qor` on `PYTHONPATH` for the emitter child, could then no longer fail on that path. The production run's isolation is `-I` itself.
  - The committed summary records the prefix as "fresh mktemp directory under the system temporary directory, passed as -X pycache_prefix", plus its basename and that it was empty at start. The absolute path stays only in the local raw log, whose sha256 is committed.
  **Hosted CI**: these tests are local evidence and not run by repository CI. Every hosted job starts from a fresh checkout. `git ls-files '*.pyc'` returns nothing, and `__pycache__` is untracked (and gitignored after Phase 2), so no `.pyc` can reach a hosted run through the repository. No workflow change is needed or proposed.

## Owner comment 2026-11-17 17:26: case dispositions

| Case | Owner's concern | Disposition | Proof (Phase 2 tests / mutants) |
|---|---|---|---|
| 1 | A modified or new emitter (or other source) in the worktree but not in HEAD; `origin/main...HEAD` succeeds and misrepresents scope | Refused. Any pending path outside the admissible set (staged, unstaged or untracked) refuses, and so does any skip-worktree or assume-unchanged index entry, so a modification hidden from `git status` also refuses. A planted bytecode cache for the binding module is never executed (LD15) | modified tracked source; index flags; planted bytecode; M3, M12, M13, M18 |
| 2 | Untracked or staged-but-uncommitted files that belong to the change | Refused, by the same rule. The line is computed only from committed changes, so the emitter can only emit when nothing outside the admissible set is pending | untracked source; staged source; staged rename; M4, M10 |
| 3 | HEAD, plan or base moving after audit but before emission | Three pins, each failing closed. **Source**: `--expect-head` must equal `HEAD`. **Plan**: `--plan` names the plan, and the sha256 of its committed blob at `HEAD` must equal `--expect-plan-sha256`. A pending edit to the plan is refused because the plans directory is not admissible. **Base**: `--expect-base` must equal the commit `--base-ref` resolves to. The three-dot diff uses the merge base of base and HEAD, so with HEAD pinned, the base pin is what makes a refreshed `origin/main` a refusal rather than a silent change | head pin; plan pin; base pin; M1, M2, M14, M15 |
| 4 | Working-tree writes made by normal substantiation; no indiscriminate clean-tree rule | A narrow, documented rule: admissible paths are exactly what seal commits touch (LD12). That is `.failsafe/governance/evidence/issue-<N>/` for `--evidence-issue N`, `.qor/gates/<S>/` for `--session S`, and the seven docs files. Everything else refuses, including other issues' evidence, other sessions' gates, `.qor/session/current` and the plans directory. Admissible pending records are tolerated and never added to the file set | substantiation lifecycle; near-miss paths; M5, M6, M7, M11, M16 |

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
- `tools/governance/test_ssdf_governance_emit.py` - fixture and argv changes only, no assertion changes (including the `_xprefix()` helper and its use in every emitter child argv, LD16):
  - `make_repo` commits `.failsafe/governance/plans/plan-fixture.md` in the base commit, so it never appears in a branch diff
  - `cli()` gains keyword parameters for the six new arguments. By default it passes the fixture's `git rev-parse HEAD`, `git rev-parse origin/main`, the fixture plan path, the sha256 of that plan's committed blob, `--evidence-issue 1` and `--session 2026-01-01T0000-abcdef`. When the repository directory does not exist, it passes 40 zeros for both commits and 64 zeros for the plan hash.
  - the two direct `main`/`runpy` argv lists in the shadow-package and verification-order tests gain the same arguments
- `tools/governance/ssdf_source_binding.py` - NEW, standard library only: the pins, the pending-state rule and the index-flag check, as pure functions taking a git runner
- `tools/governance/ssdf_governance_emit.py` - executes the sibling `ssdf_source_binding.py` from its source bytes through `_PinnedSource` (LD15), adds the six required arguments, and calls the binding checks in the fixed order below
- `tools/governance/README.md` - usage with every argument; the four-case table in short form; the trusted list; the committed-changes-only limitation
- `.gitignore` - add `tools/governance/__pycache__/` (LD13). Without it, a local test run leaves an untracked path that the guard refuses and that the boundary lint walks. Hiding that directory from `git status` is safe for the production line because the emitter run as a script and the binding module never execute bytecode from it (LD15; planted-bytecode test; M18). It is safe for the evidence because every test, red-run, mutation and seal-replay command, and every emitter child a test starts, redirects the cache with `-X pycache_prefix=<fresh, empty directory>`, so a `.pyc` beside the sources is never read (LD16).

### Changes

`ssdf_source_binding.py` (no import of `qor`, no module-level side effects). `Runner = Callable[..., subprocess.CompletedProcess]` is the emitter's `_git(repo_root, *args)`, passed in so a test recorder sees every git call.

- `ADMISSIBLE_FILES = frozenset({"docs/META_LEDGER.md", "docs/SHADOW_GENOME.md", "docs/PROCESS_SHADOW_GENOME.md", "docs/PROCESS_SHADOW_GENOME_UPSTREAM.md", "docs/SYSTEM_STATE.md", "docs/GOVERNANCE_INDEX.md", "docs/FEATURE_INDEX.md"})` (LD12).
- `admissible_prefixes(issue: str, session: str) -> tuple[str, str]` raises `Refusal` unless `issue` fully matches `[1-9][0-9]{0,5}` and `session` fully matches `[0-9]{4}-[0-9]{2}-[0-9]{2}T[0-9]{4}-[0-9a-f]{6}`. Both patterns use explicit ASCII classes, never `\d`, which in Python also matches non-ASCII digits. Returns `(f".failsafe/governance/evidence/issue-{issue}/", f".qor/gates/{session}/")`. A path is admissible only if it equals a member of `ADMISSIBLE_FILES` exactly or starts with one of the two prefixes, trailing slash included.
- `check_head(run, repo_root, expected) -> str`: `Refusal` unless `expected` fully matches `[0-9a-f]{40}` and `git rev-parse --verify --quiet HEAD^{commit}` exits 0 with stdout equal to `expected`.
- `check_base(resolved: str, expected: str) -> None`: `Refusal` unless `expected` fully matches `[0-9a-f]{40}` and equals the commit `resolve_base` returned.
- `check_plan(run, repo_root, plan: str, expected_sha256: str) -> None`: `Refusal` unless `plan` fully matches `\.failsafe/governance/plans/plan-[A-Za-z0-9._-]+\.md` with no `..`, `expected_sha256` fully matches `[0-9a-f]{64}`, `git cat-file blob HEAD:<plan>` exits 0, and the sha256 of its stdout bytes equals `expected_sha256`. That run is bytes-mode, not text, so line endings are not translated. The committed blob is what is pinned. A pending working copy of the plan is refused by `check_state`.
- `pending_paths(run, repo_root) -> list[str]` runs `git status --porcelain=v1 -z --untracked-files=all --no-renames`, raises `Refusal` on a non-zero exit, and returns the path of every record. `--no-renames` gives one path per record.
- `flagged_paths(run, repo_root) -> list[str]` runs `git ls-files -v -z`, raises `Refusal` on a non-zero exit, and returns every path whose tag is `S` (skip-worktree) or a lower-case letter (assume-unchanged).
- `check_state(pending, flagged, prefixes) -> None`: `Refusal` when any flagged path exists (no exception for admissible paths), or when any pending path is not admissible. The message names the count and the first five sorted offending paths.

`ssdf_governance_emit.py`:

- Required arguments added: `--expect-head`, `--expect-base`, `--plan`, `--expect-plan-sha256`, `--evidence-issue`, `--session`. Existing: `--change-class` (required), `--base-ref` (default `origin/main`), `--repo-root` (default `.`).
- `_load_binding() -> ModuleType` reads the bytes of `Path(__file__).with_name("ssdf_source_binding.py")`, decodes them as UTF-8, and executes exactly that text through the existing `_PinnedSource` loader under `importlib.util.spec_from_loader("failsafe_ssdf_source_binding", loader)`, the same way `load_tagger` runs the frozen tagger. It never calls `spec_from_file_location` or any file-based loader, so it does not depend on `sys.path`, works under `python -I`, and never reads `__pycache__` (LD15). The module is not registered in `sys.modules`. It therefore defines no dataclass or anything else that looks its own module up in `sys.modules`: only the `Refusal` class, constants and functions. It is called once at emitter import. A missing or undecodable binding file fails that import with a non-zero exit and empty stdout, so no line can be emitted. Its `Refusal` is the emitter's `Refusal` (the binding module defines it; the emitter re-exports it).
- `_run` looks up the emitter's module-global `_git` at call time, never through a reference bound at import or default-argument time, and passes it to the binding checks as their runner. That way `mock.patch.object(E, "_git")` in the recorder tests reaches every binding git call. No test patches the binding module by its private name, which is not in `sys.modules`. Nothing pickles a `Refusal`.
- `_run` order: `read_pinned` (both files), `load_tagger`, `class_sets`, repository-directory check, `admissible_prefixes`, `check_head`, `check_state(pending_paths, flagged_paths, prefixes)`, `check_plan`, `resolve_base`, `check_base`, `files_touched`, `emit`. Verification precedes enumeration, and enumeration precedes diffing.
- The file set is unchanged: committed changes only. Admissible pending records are tolerated and never added.

Section 4 budget: the emitter grows from 176 to at most 215 lines and the binding module is at most 150 lines. The Phase 1 test module stays at most 245 lines and the new module at most 240. Every function is at most 40 lines and nesting is at most 3. Iteration 3 keeps these budgets: `_load_binding` replaces the file-location loader at about the same size and reuses `_PinnedSource`, and the guard gains no check beyond the V6 and V7 fixes.

### Unit Tests

`tools/governance/test_ssdf_governance_emit_state.py` (red before the guard exists, and the red run uses a fresh `-X pycache_prefix` per LD16; every case runs the real emitter as a subprocess against a disposable repository unless stated; every refusal asserts exit 2 and empty stdout):

- **head pin**: a valid `--expect-head` naming the `origin/main` commit (not HEAD) is refused. After a new commit on top of the pinned HEAD, the old pin is refused. `HEAD`, a 7-character prefix of the real HEAD, the real HEAD in upper case and `--output=x` are each refused, and no file `x` exists. Omitting `--expect-head` is refused (argparse).
- **base pin**: a valid 40-hex `--expect-base` naming HEAD (not the resolved `origin/main`) is refused. After `origin/main` is moved to a new commit, the old base pin is refused. `origin/main` as a literal value is refused.
- **plan pin**: a 64-hex hash that is not the plan blob's is refused. A plan path outside the plans directory (`docs/plan-x.md`), one containing `..`, and a plan absent from HEAD are each refused. A committed plan with an uncommitted edit is refused, and stderr names the plan path.
- **modified tracked source**: a committed `notes/a.md` edited and not committed is refused, and stderr names `notes/a.md`.
- **untracked source** (the LD11 state): an untracked `qor/scripts/new_tool.py` is refused, and stderr names it.
- **staged source**: the same file staged and not committed is refused.
- **staged rename out of the admissible set**: `git mv .failsafe/governance/evidence/issue-1/x.md tools/x.md` is refused, and stderr names `tools/x.md`.
- **index flags** (LD14; subTest per flag): a committed `qor/scripts/t.py` marked `--skip-worktree` and modified is refused, and stderr names it. A committed `notes/a.md` marked `--assume-unchanged` and modified is refused. A committed admissible `docs/META_LEDGER.md` marked `--skip-worktree` and left unmodified is also refused (flags admit no exception).
- **substantiation lifecycle**: the base commit holds the seven admissible docs files and the fixture plan. The branch commits `qor/scripts/x.py`. Then, with `--evidence-issue 1 --session 2026-01-01T0000-abcdef`: edit `docs/META_LEDGER.md`, `docs/PROCESS_SHADOW_GENOME.md`, `docs/SYSTEM_STATE.md` and `docs/GOVERNANCE_INDEX.md` without staging; stage an edit of `docs/FEATURE_INDEX.md`; add untracked `.failsafe/governance/evidence/issue-1/SUBSTANTIATE.md` and `.qor/gates/2026-01-01T0000-abcdef/substantiate.json`. Result: exit 0, stdout exactly `**SSDF Practices**: PS.2.1, PW.5.1`, equal to the clean-state output of the same fixture. `RV.1.1` is absent, so a dirty `PROCESS_SHADOW_GENOME.md` did not contribute. The fixture's HEAD and status are unchanged by the run.
- **near-miss paths** (subTest per path; each untracked or modified alone in an otherwise clean fixture is refused):
  - pending edits to `.failsafe/governance/plans/plan-fixture.md` and to a committed `.qor/session/current`
  - untracked `.failsafe/governance/evidence/issue-2/a.md`, `.failsafe/governance/evidence/issue-10/a.md`, `.failsafe/governance/evidence/a.md`, `.qor/gates/2026-01-01T0000-000000/x.json`, `.qor/x.py`, `docs/META_LEDGER.md.bak`, `.failsafe/governance-x/a.md`, `docs/other.md`, `src/.qor/gates/2026-01-01T0000-abcdef/x.json`
- **argument validation** (subTest per value): `--evidence-issue` of `0`, `1/../2`, `x` and `1234567`, and `--session` of `../x`, `2026-01-01T0000-ABCDEF`, `2026-01-01` and `2026-01-01T0000-abcdef` with its first digit replaced by U+0662 (ARABIC-INDIC DIGIT TWO, written as a `\u` escape in the test source so the module stays ASCII) are each refused.
- **planted bytecode** (LD15): the test copies `ssdf_governance_emit.py` and `ssdf_source_binding.py` from its own directory into a temporary directory. It writes a timestamp `.pyc` at `importlib.util.cache_from_source(<copy>/ssdf_source_binding.py)`, compiled from a variant of the binding source whose `check_state` returns without checking, with a header that carries the genuine copy's mtime and size. The plant path comes from `cache_from_source` in the test process. With the run's `-X pycache_prefix` (LD16), `cache_from_source` resolves inside the prefix directory, not beside the source. The child receives the same prefix explicitly through `_xprefix()`, so under M18 the child's file-location loader looks for the binding bytecode at exactly the planted path. The test therefore stays non-vacuous under the prefix. Control: loading the copy in-process with `spec_from_file_location` returns the variant, which proves the plant is effective. That control module is not registered in `sys.modules`. The copied emitter is started as `[sys.executable, *_xprefix(), <copy>, ...]`. Then the copied emitter, run as a subprocess against a fixture whose branch commits `qor/scripts/x.py` and which also holds an untracked `qor/scripts/new_tool.py`, is refused (exit 2, empty stdout, stderr names the path). With the untracked file removed it exits 0 with exactly the genuine line `**SSDF Practices**: PS.2.1, PW.5.1`.
- **verification order** (in-process; git runner replaced by a recorder): with a wrong head pin, `main` returns 2 and the only git argv recorded is the `rev-parse` of HEAD. With a status runner returning exit 128, `main` returns 2 and no `ls-files`, `cat-file` or `diff` argv is recorded. With an `ls-files` runner returning exit 128, `main` returns 2 and no `diff` argv is recorded.

**Mutation check** (script `.failsafe/governance/evidence/issue-699/mutants699.py`). It copies `tools/governance/` into a temporary directory without any `__pycache__` (`shutil.ignore_patterns("__pycache__")`), applies one textual mutant at a time, runs both test modules there in a child process started as `[sys.executable, "-X", f"pycache_prefix={fresh}", "-m", "unittest", ...]`, with a fresh, empty temporary directory per mutant run (LD16), and records killed or survived. The repository copy is never edited. Every mutant must be killed:

| Mutant | Change | Must be killed by |
|---|---|---|
| M1 | `_run` skips `check_head` | head pin |
| M2 | `check_head` accepts any 40-hex value | head pin |
| M3 | `_run` skips `check_state` | untracked source, staged source, modified tracked source |
| M4 | `--untracked-files=no` | untracked source |
| M5 | `docs/` admitted as a prefix | near-miss paths (`docs/other.md`) |
| M6 | evidence prefix without the issue number (`.failsafe/governance/evidence/`) | near-miss paths (`issue-2`, bare `evidence/a.md`) |
| M7 | exact-file match replaced by `startswith` | near-miss paths (`docs/META_LEDGER.md.bak`) |
| M8 | `pending_paths` ignores the git exit code | verification order |
| M9 | `pending_paths` runs before `check_head` | verification order |
| M10 | `--no-renames` dropped and only the first path of a record read | staged rename |
| M11 | admissible pending paths added to the file set | substantiation lifecycle |
| M12 | `_run` skips `flagged_paths` (empty list passed) | index flags |
| M13 | flag test matches only `S` (assume-unchanged missed) | index flags (`--assume-unchanged`) |
| M14 | `_run` skips `check_plan` | plan pin |
| M15 | `_run` skips `check_base` | base pin |
| M16 | gates prefix without the session (`.qor/gates/`) | near-miss paths (other session) |
| M17 | issue pattern `[0-9]+` without the issue-number bound and the trailing slash dropped | near-miss paths (`issue-10` against issue 1), argument validation |
| M18 | `_load_binding` loads through `importlib.util.spec_from_file_location` instead of `_PinnedSource` | planted bytecode |

## Phase 3: registration and records

### Affected Files

- `docs/GOVERNANCE_INDEX.md` - a Last Reviewed line per governance-writing step; a Tier 5 row for `tools/governance/README.md` (next to `tools/release-verification/README.md`). The research brief is covered by the `docs/research-brief-*.md` row, and the plan and evidence by the Tier 4 rows.
- `docs/META_LEDGER.md` - native cycle records only, appended with `.failsafe/governance/evidence/issue-699/append_entry.py` (frozen render and hash primitives; tail, expected-previous and byte-prefix guards)
- `docs/SHADOW_GENOME.md` - Failure Entries for VETO verdicts only
- `docs/SYSTEM_STATE.md` - at substantiation (Step 6)
- `.failsafe/governance/evidence/issue-699/` - this cycle's reports, entry specs, the mutation script and path-free summaries

### Changes

**Ledger numbering (branch-local).** Recorded so far: #1056 RESEARCH BRIEF, #1057 GATE TRIBUNAL iteration 1 VETO, #1058 GATE TRIBUNAL iteration 2 VETO, #1059 PLAN iteration 3 (PLAN entries are recorded from iteration 3 at the operator's instruction; iterations 1 and 2 had none), #1060 GATE TRIBUNAL iteration 3 VETO, #1061 PLAN iteration 4, and #1062 PLAN iteration 5 (iteration 4 was amended before audit). Next: the GATE TRIBUNAL entry for this iteration (#1063), then IMPLEMENT, then SESSION SEAL, each taking the next number at write time.

**Intent lock (audit note N4).** `/qor-implement` writes `.qor/intent-lock/<session>.*`. Those files are committed in the implement commit, before the pre-seal head, as in repository precedent (`9a5d3ddb`, `0f0b2be9`). They are not admissible paths. `/qor-substantiate` Step 4.6 `verify` only reads them, so they are never pending at Step 7.4.

**Lane facts (observed 2026-12-03; volatile, re-checked at merge).** Three lanes branch from main `ad94b9dd` and number from #1056. Remote `main` was still `ad94b9dd` when this iteration was written:
- this branch: #1056-#1059 so far
- draft PR #742, pushed head `58a11e2d`: #1056-#1084. The local `feat/463-pr2-embedded-consumption` continues past that (#1096 at the time of writing, still growing).
- `fix/701-nested-manifest-applicability` (#701), not pushed, at `2879055c`: branch-local #1056 and #1057. It adds its own `tools/governance/README.md` (blob `eb5738db`, against this branch's `43f77d7d`). `git merge-tree --write-tree --name-only HEAD fix/701-nested-manifest-applicability` reports conflicts in `tools/governance/README.md` (add/add), `docs/META_LEDGER.md`, `.agent/staging/AUDIT_REPORT.md` and `.qor/session/current`.

**Re-chain, three lanes, expected merge order #699, then #701, then #742.**
1. **#699 merges first.** If main is still `ad94b9dd` at merge time, its entries keep their numbers and its seal stands. If any lane has landed on main first, step 5 applies and the seal does not carry over.
2. **#701 merges second.** It takes main (now including #699) into its branch with a merge commit. Its entries are re-appended after #699's last entry.
3. **#742 merges later.** It does the same after both, and again after any lane that lands before it.
4. **Ledger mechanics**, for every lane that merges after another (and again if yet another lane lands first). For #699 they are used only inside step 5. Merge main into the branch with a merge commit and re-append the lane's own entries after main's tail. Number, Previous Hash and Chain Hash are recomputed with `qor.scripts.ledger_hash.chain_hash`. Content Hash and Decision text are unchanged. Cited ledger and Shadow Genome numbers are remapped in one pass. For #699, the old-to-new table goes in `.failsafe/governance/evidence/issue-699/LEDGER-RECHAIN.md`, following the `a1922f6b` / `.failsafe/governance/evidence/issue-660/LEDGER-RECHAIN-R2.md` precedent.
5. **If any lane lands on main before #699 merges** (fail-closed; nothing from the old seal carries over):
   - (i) Merge the new main into `fix/699-ssdf-governance-emit` with a merge commit.
   - (ii) Resolve every conflict. Against #701 these are expected (observed with `git merge-tree`, Lane facts): `tools/governance/README.md` (add/add), `docs/META_LEDGER.md`, `.agent/staging/AUDIT_REPORT.md` and `.qor/session/current`. Against #742, at least `docs/META_LEDGER.md`. The README resolution keeps both lanes' sections and **is a source change**. The ledger is resolved by taking main's ledger and re-appending #699's entries per step 4. `.agent/staging/AUDIT_REPORT.md` and `.qor/session/current` are resolved to this cycle's values, because #699 re-runs implement and substantiate next. Any other conflict is also treated as a source change.
   - (iii) Return through `/qor-implement` (an IMPLEMENT record for the merge and its resolution, both test modules and the mutation check re-run on the merged tree, intent lock committed before the new pre-seal head) and `/qor-substantiate` (independent judge) with a **new pre-seal head** that descends from the merge commit, a **new pinned base** (the commit the new `origin/main` resolves to), and a **fresh Q1 recomputation** at those two commits. The SSDF line is recomputed, never assumed equal to the old one. The emitter runs with the new pins. The audited plan sha256 stays the plan pin unless the resolution needs a plan change, in which case the plan goes back through `/qor-audit` first.
   - (iv) Re-run local validation, verify-ledger and governance:ledger-fork on the new head, push once, and re-run the exact-head CI. The pushed-head check in Definitions is then taken from the new pre-seal head to the new pushed head.

**Evidence rule (Step 4.6.14), three parts, all required.**
- (a) Every file the branch adds gives 0 findings from `qor.scripts.publication_boundary_lint.scan_text` (structural; plus the operator-local identity overlay when present, never committed).
- (b) Every file the branch modifies has the same finding count at the head as at the base, so its added lines contribute none. At `38456310` the only finding-bearing modified file is `docs/META_LEDGER.md`, 26 at both.
- (c) The repository-wide `qor-logic scripts publication_boundary_lint --repo-root .` count at the head equals main's count at the same base (698 at `ad94b9dd`).

The seal entry and report record the rule as applied, the counts for (a), (b) and (c), the scope achieved and the exit code. A repository-wide exit 1 is recorded as pre-existing debt and never called a pass. Raw command output that holds absolute paths (test failures name temporary directories; node logs name the worktree) stays in local scratch and is never committed. The committed form is a written summary: command, exit code, counts, test names, the sha256 of the local raw file and, for every Python test, red-run, mutation or seal-replay command, the `-X pycache_prefix` used, in the path-free form of LD16. Owner identifiers and account names never appear in committed text, commit messages or PR text.

## Delivery

1. **Local validation** at the final local head (all CI Commands below). `test:node` must show the same failure set as pristine main at the same environment (measured on 2026-12-03: 5 failures on both, in the planted-Python adapter suites and the bundled-dependency suite), with no new failure. The full `prepush-validate.ps1` runs without skip flags. The Python test and mutation commands run under LD16.
2. **Audit** (independent, fresh context), **implement**, **substantiate** (independent judge). At Step 7.4 the judge runs the emitter as `python -I -X pycache_prefix="$(mktemp -d)" tools/governance/ssdf_governance_emit.py --change-class governance --base-ref origin/main --repo-root .` with `--expect-head <pre-seal head> --expect-base <pinned base> --plan .failsafe/governance/plans/plan-699-ssdf-governance-emit.md --expect-plan-sha256 <audited plan sha256> --evidence-issue 699 --session 2026-12-03T1705-beec03` and performs the Q1 recomputation at the same two commits. The IMPLEMENT record and the seal judge's replay of both test modules and the mutation check run under LD16 and record the prefix used. All records are committed locally.
3. **One push** of `fix/699-ssdf-governance-emit` after the seal commit, then a **draft PR** titled `fix(governance #699): SSDF practices for non-release change classes` with body `Closes #699`. The body lists the cherry-pick provenance, states that seal #973 does not apply, names the pre-seal head, pinned base and pushed head, lists the ledger entries, and gives the local validation summary, all path-free.
4. **Exact-head CI** on the pushed head, including `PR Full Test` / `Full Test Suite (test:all)` (runs on draft PRs) and the standards workflows. A failed run is re-run at most once, then reproduced locally.
5. **Review**: a `@codex review` comment on the PR. Each thread is answered with evidence. A source change goes back through implement and a new seal with a new pre-seal head, and is pushed once with the batched fixes.
6. **Seal currency**: the seal entry names the pre-seal head and pinned base. The seal-currency record names the pushed head, the result of the pushed-head path check (Definitions) and the exact-head CI run ids. If any lane lands on main first, Phase 3 step 5 applies: merge main, resolve conflicts, then implement and substantiate again with a new pre-seal head, a new pinned base and a fresh Q1 recomputation.
7. **Merge** is the owner's decision, by a history-preserving merge commit. **Closure**: `Closes #699` closes the issue on merge. A closing comment names the merge commit, the seal entry, the pre-seal head, the CI run ids and the boundary-lint counts, without paths. Standing Step 7.4 adoption is not claimed and stays the owner's decision.

## Feature Inventory Touches

None. No `src/` file and no user-facing feature changes.

## Definition of Done

### Deliverable: non-release SSDF emitter with source binding

- **D1**: A correctly classified governance cycle obtains a file-derived SSDF line computed by the pinned frozen tagger bytes over the committed change set between a pinned base and a pinned pre-seal head, with a pinned committed plan. It carries no release-class practice, version bump or tag. Every other class is refused. A shadowed or drifted tagger cannot influence the line. The emitter refuses instead of emitting an incomplete line in either of two cases: staged, unstaged or untracked work exists outside the cycle's own evidence directory, its own session's gate directory and the seven docs files; or any index entry carries a skip-worktree or assume-unchanged flag.
- **D2**: `tools/governance/ssdf_source_binding.py` with `admissible_prefixes`, `check_head`, `check_base`, `check_plan`, `pending_paths`, `flagged_paths`, `check_state`, and `tools/governance/ssdf_governance_emit.py` with `read_pinned`, `load_tagger`, `_load_binding` (source bytes through `_PinnedSource`, never `spec_from_file_location`), `class_sets`, `resolve_base`, `files_touched`, `emit`, `main`, all as specified. No `import qor`. No function over 40 lines, no file over 250 lines, nesting at most 3. `.gitignore` ignores `tools/governance/__pycache__/`. No frozen, installed or vendored Qor file changed.
- **D3**: Independent source-bound audit PASS of this plan. Native research, plan, audit, implement and substantiate gate artifacts written with `gate_chain.write_gate_artifact` and an `ai_provenance` manifest with `QOR_MODEL_FAMILY` set. The seal entry states that Step 7.4 used the emitter, why, the pre-seal head, the pinned base, the Q1 recomputation result, and that #973 does not apply. Ledger entries per Phase 3, with `qor-logic verify-ledger --post-anchor --boundary 382` clean and `npm run governance:ledger-fork` exit 0. Step 4.6.14 is satisfied when the three-part evidence rule in Phase 3 holds, and the seal records the rule, the counts and the exit code. Governance Index refreshed.
- **D4**: `python -X pycache_prefix="$(mktemp -d)" -m unittest discover -s tools/governance -p "test_ssdf_governance_emit*.py" -v`, with a fresh, empty prefix for each run (LD16), recorded path-free in every summary. The Phase 2 module fails before the guard exists (red summary committed path-free, also under LD16). Afterwards all 27 tests pass with none skipped (14 recovered plus 13 Phase 2 groups, the planted-bytecode test included). All mutants M1-M18 are killed. The emitter, run with the six pins, exits 0 at the pre-seal head with only admissible pending records, and its output equals the Q1 recomputation. The frozen CLI negative control still exits 2.

## CI Commands

- `python -X pycache_prefix="$(mktemp -d)" -m unittest discover -s tools/governance -p "test_ssdf_governance_emit*.py" -v` - emitter and guard behaviour against the installed frozen package (local only; fresh, empty cache prefix per run, LD16)
- `python -X pycache_prefix="$(mktemp -d)" .failsafe/governance/evidence/issue-699/mutants699.py` - every guard mutant killed (each mutant run gets its own fresh prefix, LD16)
- `python -I -X pycache_prefix="$(mktemp -d)" tools/governance/ssdf_governance_emit.py --change-class governance --base-ref origin/main --repo-root . --expect-head <pre-seal head> --expect-base <pinned base> --plan .failsafe/governance/plans/plan-699-ssdf-governance-emit.md --expect-plan-sha256 <audited plan sha256> --evidence-issue 699 --session 2026-12-03T1705-beec03` - emits this branch's line at the pre-seal head
- `qor-logic scripts ssdf_tagger --change-class governance --base-ref origin/main --repo-root .` - must still exit 2 (frozen behaviour unchanged, negative control)
- `qor-logic scripts publication_boundary_lint --repo-root .` - repository-wide count must equal main's (rule part c); plus `scan_text` over added files (0, part a) and modified files (count equal to base, part b)
- `qor-logic governance-health --profile skill-entry` - governance artifacts healthy
- `qor-logic verify-ledger --post-anchor --boundary 382` - ledger chain after native records
- `npm run governance:ledger-fork` (in `FailSafe/extension`) - no ledger fork
- `npm run compile`, `npm run lint`, `npm run test:node` (in `FailSafe/extension`) - repository unaffected; failure set equal to pristine main
- `powershell -NoProfile -ExecutionPolicy Bypass -File tools/reliability/prepush-validate.ps1` - full local gate, no skip flags
- `node FailSafe/extension/scripts/check-architecture-index.cjs --repo-root .` - architecture index unchanged and valid
- `qor-logic scripts plan_text_consistency_lint --check .failsafe/governance/plans/plan-699-ssdf-governance-emit.md` - plan self-consistency
- exact-head CI on the #699 PR, including `Full Test Suite (test:all)`
