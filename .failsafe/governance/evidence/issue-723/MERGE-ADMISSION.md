# MERGE ADMISSION - #723 governed commit publication scope (draft PR #723)

**Session**: `2026-12-03T1651-b6fe26`
**Seal**: ledger Entry #1065 (`SEAL.md`), after the VETO #1064 (`SEAL-VETO.md`) and the redaction (`REDACTION.md`)
**Status**: sealed on the branch; not merge-admissible. Every item below is open. The seal grants none of them.

## Owner items (not inferred, not approved by the plan, the audit or the seal)

| Item | What is needed | State |
|---|---|---|
| O1 | Owner acceptance of the single-parent publication policy (plan LD2) as the default. It fails closed: multi-commit local history, multi-parent commits and existing target branches are refused for publication and stay local. | open |
| O2 | The holds that already existed on #723: (a) owner GO for merge; (b) installed VS Code on Windows and Dev Container acceptance (the #719 handoff contract of 2026-11-19); (c) the #705 credential separation gate. | open |
| O3 | #715 closes at merge only if the owner records the #715 consent-scope decision (#715 checklist item 1) and O2 is met. Otherwise #715 gets a status comment and stays open. | open |

## Issue dispositions after merge (evidence-backed, plan Phase 3 step 8)

- #715: conditional on O1-O3. Cite the merged SHA, the test names (L0, G1-G16, F1-F8, I1-I6) and the CI job.
- #476: stays open. The publication-scope and repository-identity slices merge; the verified SHIELD Check Run publisher remains unwired.
- #719: an already-closed, superseded pull request. Pointer comment only.
- The PR body carries no closing keywords.

## Merge-order and record items

- **#701 / #723 ledger numbering**: the local, unpushed branch `fix/701-nested-manifest-applicability` also appends branch-local entries #1056-#1058 after main's #1055. Whichever of #701 and #723 merges second takes the other's merged ledger and re-chains its own entries after it (number, Previous Hash and Chain Hash only; Content Hash unchanged), with a `LEDGER-RECHAIN.md` table, as in `issue-723/LEDGER-RECHAIN.md`.
- **Main movement**: if origin/main moves past ad94b9dd before merge, repeat the Phase 3 step 1 merge and re-chain as round 2 in `LEDGER-RECHAIN.md`.
- **ARCHITECTURE_PLAN drift (report only, not reconciled)**: `docs/ARCHITECTURE_PLAN.md` names no governed-commit module (`governedCommit.ts`, `governedCommitFlow.ts`, `governedCommitSelection.ts`, and now `governedCommitPublication.ts`). The drift predates #723. The architecture authority for this integration is the canonical `governed-commit-pr` contract registered in `ARCHITECTURE_INDEX.md`; this change updated it, and FX1003 passes. The owner decides whether ARCHITECTURE_PLAN should list these modules.

## Qualification still required before merge

- Exact-head CI on the pushed head, inspected per job. Re-run a failed workflow at most once, then reproduce locally. Stop on any billing or spending-limit error.
- Items not covered by the local seal run (see `SEAL.md`): the VSIX metadata preflight and VSIX packaging steps of `tools/reliability/prepush-validate.ps1`.
- Pre-existing host failures recorded at the seal (identical on main ad94b9dd): test:node T13 (g) and the LD20 wrapper (pip availability); the extension-host Bicameral install-handler pair (`no trusted pip executable`).
- Pre-existing fake test credentials flagged by `secret_scanner --files` (not changed by this cycle): `githubPushBinding.security.test.ts` (the `FAKEPASSWORD` URL, from PR commit ca293ecc) and `credentialConsumers.test.ts` (`tok_SECRET_value_1234`, present on main). Not allowlisted; owner decision.
- Codex review threads on the PR (plan Phase 3 step 6): none requested by the seal.
