# SESSION SEAL: the corrupt-copy backup never creates a file through a planted link on Windows (#528, RiskStore T19 (b))

- Verdict: **PASS** (Reality = Promise). Ledger #1302, session `2026-12-23T2214-6ed85b`.
- Judge: a fresh-context independent AI Judge (Claude) that wrote none of the plan, audits, tests, fix or implementation records. No person reviewed this gate. human_oversight is override under owner override authorization 18 (`OWNER-OVERRIDE-AUTHORIZATION-18.md` in this folder, sha256 5160f3132ecb80710113f1d08c8c17abe711fd1dd86a4d37d8b2674a48066450; the original in <TEMP> has the same digest; its scope covers the audit and seal gates of this lane). Override means that no human reviewed the gate; it overrides no technical finding, test, evidence requirement, release control or merge authorization.
- Plan: `.failsafe/governance/plans/plan-528-t19b-dangling-symlink.md` iteration 2, sha256 2ac6e3e5961dbac9713e453bd8876dadfdd579c4c0152179b4bc8d5bb1aa0787 (LF-normalized, recomputed), change_class hotfix, Risk Grade L2. GATE TRIBUNAL PASS #1300 (after VETO #1298); IMPLEMENT #1301.
- Sealed tree: pre-seal head 24361ff428682ce9ccc72b5e0187817cae94da2c on branch `fix/528-t19b-dangling-symlink`, base origin/main 0debfad1ed09ce88f1a4d0a4382cddf5126223a8 (fetched at seal time; main had not moved; merge-base equals main).
- Host: Windows 11, Node v24.19.0, Developer Mode on (symlinks allowed); left unchanged, no elevation.

## Reality audit

| Promise | Reality | Result |
|---|---|---|
| Phase 2, LD2: `writeFresh` gains `if (exists(full)) return false;` as its first statement; one-line docstring reworded | `git diff origin/main..HEAD -- FailSafe/extension/src` outside tests is exactly these two lines in `riskDocument.ts` (one line added, one docstring line replaced, text as the plan states) | EXISTS |
| Phase 1, LD4: new `src/test/shared/risk-store/riskDocument.copy.test.ts` with U1 to U7; `RiskStore.test.ts` untouched | New file, 160 lines, seven tests that call `saveCorruptCopy` and assert outcomes as U1 to U7 describe (U5 plants from the `openSync` seam; U7 uses a junction and never skips; symlink tests skip on EPERM with a reason); `RiskStore.test.ts` not in the diff | EXISTS |
| Phase 3: FEATURE_INDEX FX972 test column and one note sentence; CHANGELOG `[Unreleased]` / `### Fixed` one line | Both present, wording as planned (symbolic link and directory junction named) | EXISTS |
| D3: META_LEDGER PLAN, GATE and IMPLEMENT entries chained from #1296; GOVERNANCE_INDEX Last Reviewed refreshed | #1297 to #1301 present and chained (below); GOVERNANCE_INDEX lines for each | EXISTS |
| Exclusions: no `.github/workflows` change, no version bump, tag or dependency change | No workflow, `package.json`, lockfile or version file in `origin/main..HEAD`; no tag | EXISTS |

MISSING: none. UNPLANNED: none in product or test code. Governance by-products, disclosed: `docs/SHADOW_GENOME.md` failure entry #454 from VETO #1298; `.agent/staging/AUDIT_REPORT.md` holds the iteration-2 audit (sha256 1ca90de9, equal to the intent lock's audit hash); this seal's surface lint appended one WARN event (`fbfbd044`, FX922 missing surface tag, pre-existing) to `docs/PROCESS_SHADOW_GENOME.md`.

## Section 4 Razor

- `riskDocument.ts`: 250 lines (limit 250, no margin); `writeFresh` 26 lines (limit 40); nesting unchanged (try inside try, depth 2 within the function); no nested ternary; no `console.log` added.
- `riskDocument.copy.test.ts`: 160 lines; longest test body about 20 lines; no nested ternary.

## Red and green, reproduced by the Judge

- Red: commit c2fae477 checked out in a temporary detached worktree in <TEMP> (the branch was not moved), `npx tsc -p ./` rc 0. `riskDocument.copy.test.js`: 3 passing, 4 failing: U1 (`the link target outside was created`), U3 (`created aaaaaaaaaaaa.txt`), U4 (`draw 1 was opened`), U7 (`the junction target outside was created`); U2, U5, U6 pass. `RiskStore.test.js`: 34 passing, 1 failing, T19 (b) (`(b) planted symlinks (dangling and live) are never followed`). This is exactly the red set of D4. The temporary worktree was removed afterwards.
- Green at HEAD after `npm run build:package` (rc 0): `riskDocument.copy.test.js` 7 passing, 0 failing, none skipped; `RiskStore.test.js` 35 passing, 0 failing, T19 (a) to (d) pass.
- Presence-only check: each new test calls `saveCorruptCopy` and asserts its return value and the file system after it; U1, U3, U4 and U7 fail when the fix line is absent, so they are not presence-only. U2, U5 and U6 are regression guards that pass on both trees, as the plan declares.

## Validation at HEAD (Judge runs)

- `npm run build:package`: rc 0.
- `npm run lint`: rc 0, 0 errors, 145 warnings; `npx eslint src/shared/risk-store src/test/shared/risk-store --ext ts`: no finding.
- `npm run test:runner-coverage`: PASS, 841 test files, all claimed.
- `npm run test:node` (Git Bash): 1679 tests, 1667 pass, 0 fail, 12 skipped. None of the known unrelated flakes appeared.
- `npm test` (PowerShell, once; VS Code and its updater untouched): exit 0; main configuration 6596 passing, 33 pending, 0 failing, census 623/623; architecture-index configuration 21 passing, census 6/6. U1 to U7 and T19 (b) pass in the extension host.

## Ledger

- Direct recompute of SHA256(content|previous) for #1295 to #1301: every chain hash recomputes and every Previous Hash equals the preceding entry's chain hash; #1301 chain is 931c5b8077c0d3d935e6475a7670c7e6502bdeb4ad95cb006a60f8dddc68d95f.
- Content hashes recomputed from the files (LF-normalized): #1297 = `plan-iter1.md` 50a0cf78; #1298 = `AUDIT-PLAN-iter1.md`; #1299 = plan iteration 2 2ac6e3e5; #1300 = `AUDIT-PLAN-iter2.md` 1ca90de9; #1301 = `IMPLEMENTATION.md` dd6631ab; #1296 = `compiled-in-licences-463/IMPLEMENTATION.md` 833b88d7. All match.
- `qor-logic verify-ledger --post-anchor --boundary 382`: rc 0, post-anchor clean (pre-anchor BREAK #340 and #382 disclosed). Plain `verify-ledger` reports those two known pre-anchor breaks and marks later entries, #1300 and #1301 included, TAINTED through them, plus the known gaps 158 and 298; expected and disclosed, not caused by this lane.

## Gates (frozen qor-logic 0.176.1, QOR_SKILL_ACTIVE=substantiate, QOR_MODEL_FAMILY=claude)

- governance-health `--profile skill-entry`: 8/8 OK.
- intent_lock verify: VERIFIED (bound to 0c4c0761, plan hash 2ac6e3e5, audit hash 1ca90de9).
- check_prior_artifact("substantiate"): found, valid (implement-iter1.json; implement.json is byte-identical).
- skill_admission: ADMITTED. gate_skill_matrix: 0 broken. session_id_lint: rc 0.
- secret_scanner over the lane's changed files: rc 0 (one consumer allowlist token loaded).
- procedural_fidelity: rc 0, 0 findings. dod_check: rc 0. merge_velocity_check: strained, rc 0. skill_size_budget_lint: WARN only (qor-substantiate 37.0 KB), rc 0. data_api_acl_lint: SKIP (no SQL migrations). install_drift_check: OK.
- doc_integrity strict (tier standard): PASS. feature_index_verify: total 823, verified 783, unverified 0, n/a 40, rc 0; surface lint WARN FX922 (pre-existing).
- `FailSafe/extension/scripts/check-governance-currency.cjs`: 0 errors, 0 warnings.
- verdict_reconcile on `AUDIT-PLAN-iter2.md` against `audit.json` with `--plan-digest 2ac6e3e5...`: one finding, `report-unreadable: no **Target** line`. Ruling: a report-format mismatch, not a disagreement. The report's line 4 is a Target line, but a comma follows the closing backtick, and `verdict_dialect.TARGET_RE` (`^\*\*Target\*\*\s*:\s*`?([^`\s]+)`?(?:[ \t]+.*)?$`) accepts only whitespace there; the same mismatch is recorded in `issue-463/IMPLEMENTATION-PR2-iter23-C1.md`. A scratch copy in <TEMP> with only that comma removed gave 0 findings against the same artifact and digest, so verdict (PASS), target and plan digest agree. The hash-bound report was not edited. Not a blocking finding.
- Known frozen quirks: `substantiate_gates` crashes in this consumer layout (FileNotFoundError on the skill source path), so the rows were run one by one as above; `seal_entry_check` and `gate_chain_completeness` results are in the ledger entry decision.

## Version and release

- hotfix, version-not-applicable for this lane: no bump, no CHANGELOG stamp, no tag. SSDF Practices: PS.2.1, RV.2.1.

## Open items

- Not run here: POSIX hosts, a host without symlink privilege, hosted CI. Windows CI does not run `RiskStore.test.js` or the new file; adding that needs separate owner approval (LD8).
- LD3 residual stays open on Windows by design (a link planted between the lstat and the open); U5 pins it.
- The sibling creation sites listed in the plan's non_goals remain under the #528 review.
- Not pushed, merged, released or tagged.
