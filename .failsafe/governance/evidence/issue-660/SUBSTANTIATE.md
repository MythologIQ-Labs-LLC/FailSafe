# SUBSTANTIATE report: plan-731 iteration 3 (#660, PR #731)

**Verdict**: PASS (Reality = Promise, with disclosures)
**Judge**: independent Qor-logic Judge (fresh context). I authored neither the plan, the audits nor the implementation.
**Session**: `2026-11-29T0214-0294e7`
**Plan**: `.failsafe/governance/plans/plan-731-g4-modular-record-publication.md` iteration 3, sha256 fdf8722f972cda2739519e4bd27ac97276f9672752d6deba2e788838269b2efb (recomputed). Audit PASS L3 (Entry #1007, report `AUDIT-PLAN-iter3.md`), VETOs #1005-#1006, implement #1008.
**Target**: PR #731 branch `fix/660-g4-exclusive-record-publication`, pushed head a1922f6ba7f7867c61766f4da01ff0ac3d60e03b; protected main 33e8262ba69456496bd62a3884b2935c5f796a3d (= origin/main). Commits 83afba61 (merge of main cabef616), fb13827c (implementation), 0f0b2be9 (records), a1922f6b (merge of main 33e8262b, LD8 round 2).
**Tooling**: qor-logic 0.176.1; Node v22.23.5 win-x64 (checksum-verified copy); OpenSSL via `ts.findOpenssl`; actionlint 1.7.12 (exe sha256 54ca21be...).
**Risk Grade**: L3. **change_class**: hotfix.

## Binding audit conditions

**C1 (exact candidate set), HOLDS.**
- I re-derived the payload myself from owner comment 7248882566 (`gh api .../issues/comments/7248882566`): base64 block -> gzip sha256 48919fe9eb0a3d859f4db3fe9fc7d71b45e13636a042197a8467196c77b302b8 (equal to the stated value). Original test blob at bcc1a9a2 is 76a41b79 (`git hash-object --no-filters` reproduces it); original `records.cjs` is bf95438e.
- `rebuild731.py` on my own staging copy: 10/10 outputs equal the payload `sha256` map, no unhashed extra file. `razor731.py` on that copy: `record-io.cjs` 90b658f6... -> 43b47da4..., `g4TsaOwnership.test.cjs` a49e3feb... -> 619ee259..., as LD1a states.
- Committed blobs at HEAD (`git show HEAD:<path> | sha256sum`): 11/11 equal `candidate-razor-sha256.txt`.
- The committed entrypoint differs from the payload's by exactly the comment line and one `require("./g4RecordEntrypoints.cjs");` (diff checked). `g4RecordEntrypoints.cjs` is 32a220a5..., the audited staged suite.

**C2 (ledger after merge and re-chain), HOLDS.**
- `qor-logic verify-ledger --post-anchor --boundary 382` -> `post-anchor clean (boundary=#382)` (only declared pre-anchor residuals listed).
- `npm run governance:ledger-fork` equivalent (`node ./scripts/check-ledger-fork.cjs --repo-root ../..`) -> rc 0, 1026 entries inspected.
- I recomputed Entries #1005-#1008 with `qor.scripts.ledger_hash`: each report's `content_hash` equals the recorded Content Hash (950d1258, dec352c0, a3fd4a8a, 790c1448), and chaining from main's #1004 Chain Hash 0957b01c... reproduces each recorded Previous and Chain Hash, ending at f760e608....
- Main's ledger ends at #1004 and its Shadow Genome at Failure Entry #349 (at 33e8262b); the branch appends #1005-#1008 and Failure Entries #350-#351, whose cited ledger numbers are the round-2 numbers (#1005, #1006).
- Traceability: `LEDGER-RECHAIN.md` maps branch-local #976-#978 -> #1001-#1003 and Failure Entries #337-#338 -> #349-#350; `LEDGER-RECHAIN-R2.md` maps round-1 #1001-#1004 -> #1005-#1008 and #349-#350 -> #350-#351, with old and new Previous/Chain and the unchanged Content Hash. Composing the two maps resolves every number cited by `IMPLEMENTATION.md` and Entry #1008's Decision text (audit PASS "#1003" = #1007; VETOs "#1001-#1002" = #1005-#1006). The content hashes bind the entries regardless of number. See note N1.

**C3 (mutation), HOLDS.** In the disposable worktree `scratch731m` (HEAD b0cd5dbd, `records.cjs` blob bf95438e, the original), I copied the committed `g4RecordEntrypoints.cjs` (sha256 32a220a5...; its fixtures and the g4 helper modules are byte-identical to the PR head) and ran it: 3 pass (E1-E3), 3 fail (E4-E6), each failing on `no reply.tsr in the foreign directory`. On the PR head the same six pass. The suite therefore detects the defect the candidate fixes.

**C4 (workflow), HOLDS.** `git diff 33e8262b HEAD -- .github/` is one file, `cross-platform-compile.yml`, +4 lines: the pre-existing #660 step (two comment lines, `name`, `run: node --test src/test/scripts/g4RecordAtomicity.test.cjs`), after `npm run lint`. Against the pre-plan branch head bcc1a9a2 the only change is the LD6 comment line. No trigger, matrix, permission, concurrency or timeout change. actionlint 1.7.12 `-shellcheck= -pyflakes=` exit 0. Owner GO is still required (protected path).

**C5 (tests and exact-head CI), HOLDS.**
- Local (Windows x64, Node 22.23.5): `node --test src/test/scripts/g4RecordAtomicity.test.cjs` -> 36 tests, 35 pass, 0 fail, 1 skipped (`pre-existing file or dangling symlink never gets replaced # SKIP file symlink denied by runner`). `node --test src/test/scripts/g4KeyTransition.test.cjs` -> 19/19 pass. `npm run compile && npm run bundle && npm run test:node` -> rc 0, 1241 tests, 1230 pass, 0 fail, 11 skipped (all POSIX-only or symlink-privilege skips).
- Exact-head CI at a1922f6b (read only; nothing triggered, re-run or cancelled): `gh run list --commit a1922f6b...` shows eight runs, all completed success: Cross-platform compile 46227230401, PR Full Test 46227230360 (job "Full Test Suite (test:all)" 05:00:35Z-05:16:34Z), Dependency Review 46227230316, OSS SAST 46227230314, VSIX Proprietary Guardrails 46227230303, Repo Standards Enforcement 46227230361 (pull_request) and 46227224027 (push), PR #731 46227224977.
- Per-leg counts for the `G4 atomic record publication on native filesystem` step, from the Cross-platform compile job logs:

| Leg | Job | tests | pass | fail | skipped |
|---|---|---|---|---|---|
| ubuntu-latest | 141234974130 | 36 | 36 | 0 | 0 |
| windows-latest | 141234974002 | 36 | 36 | 0 | 0 |
| macos-latest | 141234974173 | 36 | 36 | 0 | 0 |

  E1-E6 (tests 31-36) report `ok` on every leg. No leg skips anything; the file-symlink case runs and passes on all three hosted runners. The only skip anywhere is on this local Windows host, which is the case the audit allows.

**C6 (operations document), HOLDS.** The added `docs/releases/G4_WITNESS_OPERATIONS.md` text says the writer re-checks the output directory, lock and stage after preparing the query, after the TSA reply and before creating `reply.tsr`, refusing with `RECORD_BUSY` for lock or stage and `RECORD_PATH` for the output directory or ancestors. That matches the code: `assertStage()` at `records.cjs:27,31,33,36,42`; `assertStage(tx)` = `assertOwnedOutputDirectory` (RECORD_PATH, `record-paths.cjs:52,56,59`) + `assertOwnedStaging` (RECORD_BUSY, `:72,75`). The qualification paragraph lists Windows installed-host (owner workstation, TPM key) and crash/restart evidence as "Not provided", keeps "No three-file atomic commit ... is claimed", the pathname/inode (not directory-handle) limit, and the statement that the code and docs cannot authorize a rotation, recovery, revocation, release, merge or trust-pin reset.

## Definition of Done

| Row | Status | Evidence |
|---|---|---|
| A1 | Met | parts 1-3: per-output hardlink failure 1/3, 2/3, 3/3, ENOSPC partial write, silent staged corruption, directory fsync EIO, each with retry; pass locally and on three CI legs |
| A2 | Met | concurrent lock, reversed-order lock, preexisting file or dangling symlink, symlinked parent, tampered final path; E1-E3 retry refusal with bytes unchanged. The symlink case skips on this host and runs (passes) on ubuntu, windows and macos CI |
| A3 | Met | ownership and cleanup cases in parts 2-3; `g4TsaOwnership.test.cjs` (stage, lock, parent substitution during the TSA await; empty token; valid local TSA); E4-E6 at `stampRegistry` and `writeTransition` (RECORD_BUSY, one TSA request, sentinel intact, no foreign `reply.tsr`, original `request.tsq` retained, no final record) |
| A4 | Met | `g4KeyTransition.test.cjs` unchanged by this cycle (no diff since bcc1a9a2), 19/19, including release-mode refusal of a transition missing its signature or token |
| A5 | Met | C6 above; three-OS CI at the exact head (C5); native audit PASS; this independent seal |
| D2 | Met | C1, C4, C6 |
| D3 | Met | plan, audit, implement entries #1005-#1008 and this seal under session `2026-11-29T0214-0294e7`; evidence under `.failsafe/governance/evidence/issue-660/` |
| D4 | Met | C3, C5 |

Not claimed (unchanged from the plan): crash atomicity across the three files; crash/restart evidence; Windows installed-host (TPM) evidence; protection against a concurrent same-user process; FreeTSA, TPM or trusted-root behavior; any key, revocation, recovery or release operation.

## Security review against the original records.cjs (bf95438e)

The refactor moves the original `writeNew` body into `record-paths.cjs`, `record-io.cjs`, `record-transaction.cjs` and `record-cleanup.cjs` without dropping a check, and adds checks:
- Every original identity check is kept at the same point or earlier: post-builder output-directory and staging checks, the per-output staging check (now also the output-directory check), per-link checks, pre-link `refuseExisting`, rollback ownership and post-rollback directory fsync, and the cleanup checks (parent, lock identity, single owned stage, allowed names, per-file inode identity before any unlink, no recursive delete).
- New: `requestToken` takes an `assertStage` guard and calls it before creating `request.tsq`, after registering it, after `buildQuery`, after the TSA await and after writing `reply.tsr`. TSA temp ownership now records the inode from `fstat` of the descriptor this writer opened (`registerTsaTemp`), instead of an `lstat` of the path, and re-checks the stage first.
- `requestToken`'s new parameter defaults to a no-op, so the direct callers in `g4KeyTransition.test.cjs` and `g4TokenTime.test.cjs` are unaffected; `g4-record.cjs` uses only `stampRegistry` and `writeTransition`, whose signatures are unchanged.
- Spawned commands remain argv arrays; modes stay 0o600/0o700; the verifier is untouched; no console output.
- Inherited and disclosed (plan boundaries): inode compared as a JS Number; an error thrown in cleanup replaces the primary error; the guard is path/inode based, not a directory-handle capability.

## Razor (Step 5)

TypeScript-AST probe over the 11 files: largest file part1 195 lines; largest function 29 effective lines (`record-paths.cjs`); nesting at most 3; no nested ternary. Equal to LD7. No console statements.

## Reality audit (Step 3)

- MISSING: none. Every Phase 1-3 file exists with the stated content.
- UNPLANNED (warning, documented): `LEDGER-RECHAIN-R2.md` and `branch-local-r2/` (the second LD8 re-chain, needed because #739 merged to main after implementation; same rule as LD8); evidence copies (`razor731.py`, `rebuild731.py`, TAP logs) within the declared evidence directory.
- `implement.json` `files_touched` lists `g4KeyTransition.test.cjs`, which this cycle did not change (its diff against main predates the plan, see LD2). Over-inclusive, not a missing file; see N2.

## Gates

| Step | Gate | Result |
|---|---|---|
| preflight | governance-health --profile skill-entry | 8/8 OK |
| 0 | check_prior_artifact(substantiate) | found, valid (`implement-iter1.json`; `implement.json` identical) |
| 2.5 | version validation | hotfix (release class); no root `pyproject.toml`/`package.json`/`Cargo.toml`, so `version_applicability` and Steps 7.5/7.6/9.5.5 record SKIP (Phase 75), as in the #995 hotfix seal. See finding F1 |
| 3.5 | BACKLOG blockers | no open Security or Development blockers |
| 4.6 | substantiate_gates (`--skill` installed SKILL.md) | 10 gates parsed, order verified |
| 4.6 | intent_lock verify / skill_admission / gate_skill_matrix / session_id_lint | VERIFIED / ADMITTED / 0 broken / rc 0 |
| 4.6.5 | secret_scanner `--staged` and `--files` over the 66 files changed vs main | 0 findings each |
| 4.6.6 | procedural_fidelity | rc 0 |
| 4.6.7 | dod_check (plan path explicit) | rc 0 |
| 4.6.8 | merge_velocity_check | rc 0, strained (11 PRs in 7 days) |
| 4.6.9 | skill_size_budget_lint | WARN only (qor-substantiate SKILL.md 37.0 KB) |
| 4.6.10 | data_api_acl_lint | SKIP, no SQL migrations; event 609b66b6 |
| 4.6.12 | continuity_gate | rc 0 (plan declares no execution_continuity) |
| 4.6.13 | install_drift_check | OK, install matches repo source |
| 4.6.14 | publication_boundary_lint | rc 1, 602 findings [scope: structural] = 565 (the count recorded at #995-#1004 for the tree on main) + 37 `absolute local path` findings, all in the already-pushed `evidence/issue-660/local-test-node-win32.txt` (N6); none in this report, the ledger entry file or the gate directory |
| 3 | ledger_commitment | OK (14 touched artifacts) |
| 4.7 | doc_integrity strict (tier minimal) | PASS |
| 4.7.5 | governance-index --advance-last-reviewed --enforce | rc 0 (new Last Reviewed line added; no unregistered or tier3-unarchived drift) |
| 6 | feature_index_verify --snapshot 2026-11-29T0209-dfae46 | rc 0; 805 / 765 verified / 0 unverified / 40 n/a |
| 6 | feature_index surface lint | WARN FX922 (pre-existing); event 0d5c45b6 |
| 6 | ac_close_guard --issues 660 | WARN: #660 has no machine-checkable criteria; closure allowed by the guard (owner conditions below still apply) |
| 6.5 | documentation currency | no warnings |
| 7.4 | ssdf_tagger (hotfix) | PS.2.1, RV.2.1 |
| 7.7 | seal_entry_check | rc 1 `no parseable latest entry` after the plan-filename WARN (non-phase-tagged plan), inapplicable as at #995, #1000 and #1004; verified directly: Entry #1009 Content Hash = `content_hash(plan)` fdf8722f..., Previous Hash = #1008 Chain Hash f760e608..., Chain Hash recomputed ba23433a..., the Previous Hash occurs once; `verify-ledger --post-anchor` clean and `check-ledger-fork` rc 0 (1027 entries) after the append |
| 7.8 | gate_chain_completeness | rc 0 but inspected 0 sessions (no phase-numbered seals), a vacuous pass; this session's `plan.json`, `audit.json`, `implement.json` and `substantiate.json`, each with provenance, confirmed present directly |
| 7.9 | spec_fold | no deltas declared |
| 7.7.5 / 8.5 | seal_artifacts / dist_compile | not applicable (hotfix exempt from badge currency; precedent #995) |

## Findings and disclosures

- **F1 (version bump, recorded not acted on).** The skill treats `hotfix` as a release class. Steps 7.5/7.6 SKIP here only because the repository root has no version manifest; the product manifest is `FailSafe/extension/package.json` (6.0.13, tag v6.0.13), and both CHANGELOGs have an empty `[Unreleased]` with no #660 line. The operations doc places this change in the v6.1.0 draft (#679). I made no bump, CHANGELOG stamp or tag. The owner decides whether the v6.1.0 release cycle carries the version and CHANGELOG entry.
- **N1 (numbering).** `IMPLEMENTATION.md` and Entry #1008's Decision text cite round-1 numbers (#1001-#1003), because the Decision text is kept unchanged on re-chain. The R2 map resolves them. Its "Branch-local #" column holds the round-1 numbers, not the pre-merge branch-local ones; the R2 preamble says so, but the column heading is ambiguous. Non-blocking.
- **N2.** `implement.json` `files_touched` includes `g4KeyTransition.test.cjs`, unchanged in this cycle.
- **N3.** `current_phase_plan_path` interdicts on this non-phase branch; the plan path was passed explicitly. `substantiate_gates` needed `--skill` pointing at the installed SKILL.md.
- **N4.** `g4TsaOwnership.test.cjs` runs twice in `npm run test:node` (discovered and required), as the plan discloses.
- **N5.** Two PROCESS_SHADOW_GENOME events this session: 0d5c45b6 (FX922 surface lint, pre-existing) and 609b66b6 (data_api_acl skip).
- **N6.** `publication_boundary_lint` adds 37 `absolute local path` findings over baseline, all in `local-test-node-win32.txt` (records commit 0f0b2be9, already pushed): the raw `test:node` output names local temp directories and the worktree path, including the local user profile directory. This is the same class disclosed at #995 (issue-696 teardown output). Not a code defect; redacting that log before merge is optional and the owner's call. This report avoids absolute paths.
- **N7.** `.failsafe/` and `.qor/` are gitignored; the new report, ledger-entry file and `substantiate*.json`/`.provenance` need `git add -f`, as the cycle's earlier records did.

## Merge conditions (not satisfied by this seal)

1. Explicit owner GO for the protected `.github/workflows/cross-platform-compile.yml` change (the #660 step and its LD6 comment line).
2. Before closing #660, the owner's acceptance that Windows installed-host (owner workstation, TPM) and crash/restart evidence are outside #660's acceptance.
3. Exact-head CI green (all required workflows) at the final pushed records head that carries this seal.

Not committed, pushed, merged, released or tagged by the Judge. The session was not rotated.

## Seal

Entry #1009, Entry ID `cab454fad4cb`, timestamp 2026-11-29T05:16:53Z. Content Hash fdf8722f972cda2739519e4bd27ac97276f9672752d6deba2e788838269b2efb (the plan); Previous Hash f760e6080b75f3427f67b2943eb55b61464909898f27bcf973a88ca92bc582e2 (#1008); Chain Hash (Merkle seal) ba23433aa49e187f4f2950667acc4d384a9cd8b36e030d07acdd7d1f90cd049e. All four passed `hash_guard.validate_sha256`.
