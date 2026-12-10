# MERGE ADMISSION - #723 governed commit publication scope (draft PR #723)

**Session**: `2026-12-03T1651-b6fe26`
**Seal**: ledger Entry #1148 (`SEAL-iter6.md`, plan iteration 6 Phase 5, LD15-LD17, on merge f0afb80c with origin/main 7312c2a9), on top of the Phase 4 re-seal (`SEAL-iter4.md`, Entry #1083 when written, #1142 after the round-3 re-chain) and the iteration-3 seal (`SEAL.md`, Entry #1065 branch-local, #1079 after round 2, #1138 after round 3), which followed the VETO (`SEAL-VETO.md`, #1064, #1078, now #1137) and the redaction (`REDACTION.md`). Ledger and Shadow Genome numbers below are round-3 values unless marked; read older records through the tables in `LEDGER-RECHAIN.md`.
**Status**: sealed on the branch; not merge-admissible. Every item below is open. The seal grants none of them.
**Update 2026-12-10**: the owner decided O1 (accepted), O3 (accepted) and O4 (release-scope exclusion) in `OWNER-DECISIONS-O1-O3-O4.md` (ledger #1186). O2 stays open, and #723 stays not merge-admissible until it is met. O4 was added in plan iteration 7 and is listed here now. Later seals: #1177 (Phase 6, after the round-4 re-chain) and #1185 (Phase 7, df5c8021).

## Owner items (not inferred, not approved by the plan, the audit or the seal)

| Item | What is needed | State |
|---|---|---|
| O1 | Owner acceptance of the single-parent publication policy (plan LD2) as the default. It fails closed: multi-commit local history, multi-parent commits and existing target branches are refused for publication and stay local. | accepted 2026-12-10, with the boundaries in `OWNER-DECISIONS-O1-O3-O4.md` (no merge-commit or other publication strategy in this release scope) |
| O2 | The holds that already existed on #723: (a) owner GO for merge; (b) installed VS Code on Windows and Dev Container acceptance (the #719 handoff contract of 2026-11-19); (c) the #705 credential separation gate. | open |
| O3 | #715 closes at merge only if the owner records the #715 consent-scope decision (#715 checklist item 1) and O2 is met. Otherwise #715 gets a status comment and stays open. | consent scope accepted 2026-12-10 (A2 + B-B + C1 + D1; recorded in the contract); #715 closure still waits for O2 |
| O4 | Receipt candidate d5dccdf4 (PR #723 comment 7491073538). | excluded from the current release scope 2026-12-10; a release-scope disposition, not a rejection, implementation or resolution; reopened only for a binding release requirement or a demonstrated security defect |

## Issue dispositions after merge (evidence-backed, plan Phase 3 step 8)

- #715: conditional on O1-O3. Cite the merged SHA, the test names (L0, G1-G16, F1-F8, I1-I6) and the CI job.
- #476: stays open. The publication-scope and repository-identity slices merge; the verified SHIELD Check Run publisher remains unwired.
- #719: an already-closed, superseded pull request. Pointer comment only.
- The PR body carries no closing keywords.

## Merge-order and record items

- **#701 / #723 ledger numbering**: the local, unpushed branch `fix/701-nested-manifest-applicability` also appends branch-local entries #1056-#1058 after main's #1055. Whichever of #701 and #723 merges second takes the other's merged ledger and re-chains its own entries after it (number, Previous Hash and Chain Hash only; Content Hash unchanged), with a `LEDGER-RECHAIN.md` table, as in `issue-723/LEDGER-RECHAIN.md`.
- **#699 / #723 ledger numbering (new at round 3)**: the #699 lane (PR #743) also re-chains its branch-local entries locally to #1129 and later after main's #1128, so it and this lane (#1129-#1148) claim the same numbers. Whichever of #699 and #723 merges second takes the other's merged ledger and Shadow Genome and re-chains its own entries after them by the same rule, with a new round in its `LEDGER-RECHAIN.md`.
- **Main movement**: if origin/main moves past ad94b9dd before merge, repeat the Phase 3 step 1 merge and re-chain as round 2 in `LEDGER-RECHAIN.md`. Done twice:
  - Round 2 merged origin/main 33d3d2f6 (#736) in 442609c9 and re-chained the lane's #1056-#1068 as #1070-#1082 (verified by the Phase 4 seal).
  - Round 3 merged origin/main 7312c2a9 (#742, #463 PR-2) in f0afb80c and re-chained the lane's #1070-#1088 as #1129-#1147 and Shadow Genome #387-#392 as #415-#420, with 7 in-entry citation remaps (script `rechain723-r3.py`, inputs `branch-local-r3/`). Verified independently by the #1148 seal: main's ledger, Shadow Genome and PROCESS_SHADOW_GENOME kept; all 19 ledger rows and 6 Shadow Genome renumbers recomputed; contract anchors resolve (FX1003 91/91).
  - If origin/main moves past 7312c2a9 before merge, repeat as round 4.
- **ARCHITECTURE_PLAN drift (report only, not reconciled)**: `docs/ARCHITECTURE_PLAN.md` names no governed-commit module (`governedCommit.ts`, `governedCommitFlow.ts`, `governedCommitSelection.ts`, and now `governedCommitPublication.ts`). The drift predates #723. The architecture authority for this integration is the canonical `governed-commit-pr` contract registered in `ARCHITECTURE_INDEX.md`; this change updated it, and FX1003 passes. The owner decides whether ARCHITECTURE_PLAN should list these modules.

## Qualification still required before merge

- Exact-head CI on the pushed head, inspected per job. Re-run a failed workflow at most once, then reproduce locally. Stop on any billing or spending-limit error.
- Items not covered by the local seal run (see `SEAL.md`): the VSIX metadata preflight and VSIX packaging steps of `tools/reliability/prepush-validate.ps1`.
- Pre-existing host failures recorded at the seal (identical on main ad94b9dd): test:node T13 (g) and the LD20 wrapper (pip availability); the extension-host Bicameral install-handler pair (`no trusted pip executable`).
- Pre-existing fake test credentials flagged by `secret_scanner --files` (not changed by this cycle): `githubPushBinding.security.test.ts` (the `FAKEPASSWORD` URL, from PR commit ca293ecc) and `credentialConsumers.test.ts` (`tok_SECRET_value_1234`, present on main). Not allowlisted; owner decision.
- Codex review threads on the PR (plan Phase 3 step 6): none requested by the seal.
- Codex P1 4791182643 (submodule-only filter drivers ran during the pre-consent snapshot status on 215f8dd9): remediated in code by LD14, commit 650e7c91 (`--ignore-submodules=all` at `governedCommitSelection.ts:133`), with D6, D7, F2 and F8 red on the old source and green after; re-verified at 442609c9 by the #1083 seal, including an independent GIT_TRACE fixture (no marker, no child Git in the submodule). The review thread is not resolved by the seal; the owner or reviewer resolves it.
- Phase 4 local test record (`SEAL-iter4.md`, #1083 then #1142): compile, test:node, FX1003, citation-parity, the #723 focused suites, vscode-test and test:ui all passed at 442609c9 with no failure to adjudicate.
- Codex review on d7877bbc, remediated in code by Phase 5 (plan iteration 6, LD15-LD17; seal #1148). The review threads are not resolved by the seal; the owner or reviewer resolves them.
  - 4793033550 (P1, fsmonitor in the Windows `ls-files --stage` lookup): LD15, commit 7ae8fcf9. The lookup runs under the pre-consent guard (`governedCommitSelectionFiles.ts:146`). The #1148 Judge's hostile fixture (fsmonitor, filters and hooks, include and includeIf configuration) started 0 child processes and wrote no marker before consent in 16 runs, against 4-16 children on d7877bbc.
  - 4793033562 (P1, Razor 40-line limit): LD17, commit 6c6243f1. `snapshotExactSelection` went from 119 lines to 22, every helper is at most 28 lines, and the files are 198 and 155 lines. Behavior preservation was confirmed by an argv and fault-injection comparison with byte-identical output.
  - 4793033569 (P2, core.filemode): LD16, commit 7ae8fcf9. core.filemode is read once per snapshot under the guard (`governedCommitSelectionFiles.ts:63`): false selects the cached index mode, true or unset selects the observed bit, anything else refuses. Approved mode equalled committed mode in all 25 committed probe cases.
- #1148 local test record (`SEAL-iter6.md`): compile, test:node, the 8 preservation suites, the M suite and flow suite, FX1003, citation-parity, vscode-test and test:ui all passed at f0afb80c (figures in the report).
- Limitation accepted by the seal, the same as pre-existing #715 behaviour: a refusal by the post-consent staged-index verifier comes after `checkout -b` and `git add`. The new branch stays checked out with the selected files staged, and nothing is committed or pushed. LD16 removes the reported false triggers. A genuine change between consent and staging, or configuration that depends on the branch (`includeIf "onbranch:..."` flipping core.filemode after the switch), still refuses at that point. The #1148 Judge reproduced both onbranch directions as fail-closed refusals. Recorded in the `governed-commit-pr` contract residual list.

## Record notes from the #1148 seal (not blocking)

- `docs/architecture/integrations/github-checks.md`: main's #742 re-measured the `main.ts` citation of the check-publish row to `:263`. The round-3 resolution took this lane's side, so the row still cites `:266`. The anchor is at line 263, inside FX1003's +/-3 window, so FX1003 passes. Main's edit to that file was only this line number. A later contract touch can set `:263`.
- `LEDGER-RECHAIN.md` round 3 states 9 chain-prefix occurrences remapped in `GOVERNANCE_INDEX.md`. The pairs it lists, and the file, give 8. No old prefix remains and every new prefix is present, so the content is correct and only the count is off.

## Owner note from the Phase 4 seal (#1083, now #1142; new behaviour, not decided by the seal)

- After LD14, a gitlink inside a selected directory (moved, staged or dirty submodule) is silently excluded from the pre-consent manifest, and the consent prompt does not mention that anything was left out. The gitlink is never committed or published: staging uses the exact listed files, and a staged gitlink refuses after consent (`pre-existing staged changes require manual review`). A selection that names only a submodule, or a path inside one, refuses before the prompt (`no verifiable changed files`). The owner decides whether the prompt should name excluded gitlinks; until then this is an accepted fail-closed limitation recorded in the `governed-commit-pr` contract (:98, :136).
