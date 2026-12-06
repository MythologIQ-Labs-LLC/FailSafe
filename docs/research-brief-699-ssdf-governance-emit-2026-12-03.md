# Research Brief

**Date**: 2026-12-03T17:05:00Z
**Analyst**: The Qor-logic Analyst
**Target**: FailSafe issue #699 (frozen SSDF tagger rejects the `governance` change class its own schema accepts), recovered on branch `fix/699-ssdf-governance-emit`
**Scope**: whether the sealed #699 design still holds on current main; what the cherry-picked candidate is; what the owner's later comments on #699 require that the sealed design did not answer; ledger and publication constraints for a fresh cycle
**Session**: `2026-12-03T1705-beec03`

---

## Executive Summary

The candidate `cdeb4077` is a `git cherry-pick -x` of the sealed source commit `7227df3f` onto protected main `ad94b9dd`; its three files are blob-identical to the source. Every locked decision of the sealed plan (iteration 2) still holds against the installed frozen qor-logic 0.176.1, and the #698 stacking dependency is gone because the glossary home it fixed is on main. One drift: the owner's 2026-11-17 comment on source binding is not answered by the sealed design; a disposable fixture shows the emitter (and the frozen CLI) silently omit staged and untracked changes from the file set. The sealed seal (#973) and its evidence do not transfer: the evidence holds absolute local paths and the owner ruled that path-bearing originals stay local.

## Findings

### F1 Candidate identity (durable; exact target revision)

- `git log -1 cdeb4077` message ends `(cherry picked from commit 7227df3ff610790384943d157e9361083299be8f)`; parent `ad94b9dd5ee299eb05659f19a678dacb918e5ea9` (origin/main).
- `git diff --stat ad94b9dd..cdeb4077` -> 3 files, 484 insertions: `tools/governance/README.md` (85, new), `tools/governance/ssdf_governance_emit.py` (176, new), `tools/governance/test_ssdf_governance_emit.py` (223, new).
- Blob ids equal at `7227df3f` and `cdeb4077`: README `43f77d7da01548be21bfd61b29eb4bda8b2830ed`, emitter `aad8d1267ce78fbfaf76d4a49f0b306611da1a99`, tests `9e20788f0b55fb3f5d2995bbaa7b44cb224a412e`.
- `tools/governance/` on main holds only `append_epoch_entry.py` (tree `08063a28fada4432ac1aaf9e778842b17fc759f0`).

### F2 Frozen package facts (re-verified on this host, 2026-12-03)

- Installed version `0.176.1` (`importlib.metadata.version("qor-logic")`).
- `sha256(<site-packages>/qor/scripts/ssdf_tagger.py)` = `055cfec8cd3ee582bc20ed65cc0b5bdf1e7ff227de1ef745bd0abba53e7c166a`; `sha256(<site-packages>/qor/scripts/version_applicability.py)` = `64782f68e5ff43c137cdb72fb66445601c006553be774d6426d073dbcde515ac`. Both equal the emitter's `PINNED_SHA256` (emitter lines 36-39).
- Plan schema `change_class` enum -> `['hotfix', 'feature', 'breaking', 'governance']`.
- `version_applicability.py:16` `RELEASE_CLASSES = frozenset({"hotfix", "feature", "breaking"})`; `:17` `NON_RELEASE_CLASSES = frozenset({"governance"})`.
- `ssdf_tagger.py:78` `choices=["feature", "breaking", "hotfix"]`; `:48` `_CLASS_RULES.get(change_class, [])`; `:71` `check=False`; imports at `:11-16` are standard library only.
- Negative control: `qor-logic scripts ssdf_tagger --change-class governance --base-ref origin/main --repo-root .` -> `invalid choice: 'governance'`, exit 2.
- `git rev-parse --verify --quiet --end-of-options "--output=x^{commit}"` -> exit 1, no file created; `... "origin/main^{commit}"` -> `ad94b9dd5ee299eb05659f19a678dacb918e5ea9`.
- Candidate run on this branch: `python tools/governance/ssdf_governance_emit.py --change-class governance --base-ref origin/main --repo-root .` -> `**SSDF Practices**: PS.2.1`, exit 0 (three changed files match no frozen pattern).

### F3 The #698 stacking dependency is gone

The sealed plan was stacked on #698's candidate because strict `doc_integrity` failed on the old main for the `Vacuous pass` glossary home. On `ad94b9dd`, `qor/references/glossary.md:97` defines `Vacuous pass` with `home: docs/SYSTEM_STATE.md`, which exists. #698 and #696 reached main through PRs #721 and #737.

### F4 Source binding gap (DRIFT against the owner's 2026-11-17 17:26 comment)

The comment asks that the plan answer four cases: a modified emitter in the worktree but not in HEAD; untracked or staged files that belong to the change; HEAD moving after audit; and working-tree writes made by normal substantiation, without an indiscriminate clean-tree rule. The sealed design (emitter `files_touched`, lines 125-133) derives files only from `git diff --name-only <base>...HEAD`. The sealed iteration 2 audit report does not mention the comment.

Disposable fixture probe (`python -I` against the candidate emitter; repository with one committed `notes/a.md` change):

| State | Candidate emitter | Frozen CLI, `hotfix` |
|---|---|---|
| clean | `PS.2.1`, exit 0 | - |
| plus untracked `qor/scripts/new_tool.py` | `PS.2.1`, exit 0 | - |
| same file staged, not committed | `PS.2.1`, exit 0 | `PS.2.1, RV.2.1`, exit 0 |

A committed `qor/scripts/*.py` file would add `PW.5.1` (tagger pattern rule). Both tools omit it silently. The emitter must refuse such states rather than emit an incomplete line.

### F5 What substantiation writes before Step 7.4 (admissible state)

From the installed `/qor-substantiate` skill: Step 4.6 gate rows write findings under `dist/` (gitignored, `.gitignore:77`); Step 4.7.5 advances `docs/GOVERNANCE_INDEX.md`; Step 6 writes `docs/SYSTEM_STATE.md`; gate artifacts go to `.qor/gates/<session>/` (`.qor/` is gitignored at `.gitignore:12`, gate files are force-added); shadow events go to `docs/PROCESS_SHADOW_GENOME.md` and `docs/PROCESS_SHADOW_GENOME_UPSTREAM.md` (`qor.workdir.shadow_log()`); reports go to `.failsafe/governance/evidence/issue-<N>/`; the ledger and Shadow Genome are `docs/META_LEDGER.md` and `docs/SHADOW_GENOME.md`; feature totals are in `docs/FEATURE_INDEX.md`. These are the only paths a narrow admissible-state rule needs to tolerate.

### F6 Test and CI reach

- The candidate's tests are Python `unittest` and need the installed frozen package. `.github/workflows/` contains no step that installs qor-logic for tests (only `oss-sast.yml` mentions it); `pr-full-test.yml` runs `npm run test:all` (lint, runner coverage, citation parity, vscode-test, test:node, test:ui). The Python tests are therefore local evidence only, as the sealed plan already disclosed.
- `git check-ignore tools/governance/__pycache__/x.pyc` -> exit 1 (not ignored); the local test run left an untracked `tools/governance/__pycache__/`.

### F7 Publication boundary

- `qor.scripts.publication_boundary_lint.scan_text` over each candidate file -> 0 findings each.
- Repository-wide `qor-logic scripts publication_boundary_lint --repo-root .` on the candidate -> exit 1, 698 findings, scope `structural`; the candidate adds 0, so main `ad94b9dd` carries the same 698 (pre-existing debt, for example `.failsafe/governance/evidence/issue-696/teardown696.txt`).
- Sealed-line originals (`fix/699-ssdf-governance-class-compat`, read only, structural scan of committed bytes): `AUDIT-PLAN-iter1.md` sha256 `44142da8f43b6184424e3c44c7098062ac59e931a474603d5aabe446a6160692` 2 findings; `AUDIT-PLAN-iter2.md` `a9332dc3a170117e587ed6f8ffc587892fcd84cbf9911513df1da74369e91195` 2; `tests-red.log` `82b1b363a187ae3ecc36cc6bcdc57644c8f033154bcb5d4c5bc0acabb2d131a3` 3; the sealed plan `plan-699-ssdf-governance-class-compat.md` `1a2356a07fa27c5a24f48f102a621cea650328aab45ffcda02b87faec503c579` 0. The owner's decisions on #699 (2026-11-17 19:54 and 23:01) keep path-bearing originals local and allow only sanitized derivatives with their own hashes. No original is copied to this branch.

### F8 Ledger lanes (volatile; re-check at merge)

- Main tail: Entry #1055, chain `404c6f50b7595155495f38681c14badd08fbcaddaadbd729800c8f8f6a6ef8b9`; `qor-logic verify-ledger --post-anchor --boundary 382` -> post-anchor clean; `npm run governance:ledger-fork` -> exit 0.
- Draft PR #742 (`feat/463-pr2-embedded-consumption`) already holds branch-local #1056-#1094 after its re-chain onto `ad94b9dd` (merge `39bc8617`).
- Branch `fix/701-nested-manifest-applicability` (#701) sits on `ad94b9dd` with no ledger records yet.
- The sealed #699 line's #970-#973 collide with main's #970-#975 (#707). This cycle's entries are branch-local from #1056; whichever lane merges second re-appends after the other, Previous and Chain Hash recomputed, Content Hash and Decision text unchanged, with a mapping table (precedent: merge `a1922f6b`, `.failsafe/governance/evidence/issue-660/LEDGER-RECHAIN-R2.md`).

## Blueprint Alignment

| Sealed plan claim (iteration 2) | Actual finding on `ad94b9dd` | Status |
|---|---|---|
| LD1-LD6, LD8 frozen facts | re-verified (F2) | MATCH |
| LD7 `append_epoch_entry.py` imports frozen primitives | file present on main, unchanged tree (F1) | MATCH |
| LD9 option-shaped ref refused, `origin/main` resolves | re-verified; resolves to `ad94b9dd` (F2) | MATCH |
| Baseline `a2f411ed`, stacked on #698 | #698 on main; stacking unnecessary (F3) | DRIFT (resolved by rebasing onto main) |
| File set from `git diff <base>...HEAD` is the change set | omits staged and untracked changes (F4) | DRIFT (requires a guard) |
| Tests run locally only | still true (F6) | MATCH |
| `__pycache__` side effect (sealed audit O3) | still not ignored (F6) | DRIFT (small fix) |

## Recommendations

1. Plan a fresh governance-class cycle on `ad94b9dd` that carries the sealed design unchanged where F2 holds and does not inherit #970-#973.
2. Add a narrow source-binding guard answering F4: an expected-HEAD pin and a refusal of any staged, modified or untracked path outside the F5 governance-record set. Keep the file set as committed changes only (parity with the frozen CLI).
3. Ignore `tools/governance/__pycache__/` so local test runs do not leave untracked files that the new guard (or the boundary lint) would see.
4. Keep every new evidence file free of absolute paths and account names; describe path-bearing originals by name, digest and finding count only.

## Updated Knowledge

Recorded here and in the plan rather than in `docs/SHADOW_GENOME.md`: no verdict failed in this phase, and Shadow Genome failure entries in this ledger are tied to VETO verdicts. The pattern: a successful, non-empty `git diff <base>...HEAD` is not a complete inventory of the change being sealed; staged, unstaged and untracked work is invisible to it. It applies to the frozen `ssdf_tagger` as well.

---

_Research complete. Findings are advisory; implementation decisions remain with the Governor._
