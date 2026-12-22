# AUDIT REPORT

**Tribunal Date**: 2026-12-22T01:30:00Z
**Target**: `.failsafe/governance/plans/plan-748-setup-node-7-2-0.md` (iteration 1, sha256 37394f33d5d19d43f44a2f8b75293eb7c901e861726eb8f019340e552d7fd638; the committed LF blob at `48615380` and the working file both hash to this value)
**Plan binding**: `.qor/gates/2026-12-22T0026-e7c5e0/plan.json` (byte-identical to `plan-iter1.json`, `plan_sha256` equal to the above, `source_revision` d16627498f4b2e341c2a37e8c1851c25ce6a74b4). `check_prior_artifact` found it and it is valid.
**Candidate**: Dependabot commit `d16627498f4b2e341c2a37e8c1851c25ce6a74b4` (PR #748 head, unchanged on GitHub at audit time; base `9c70ad9281997b853aa7f2d074ee887a7f0f8b53`). Branch `dependabot/github_actions/actions/setup-node-7.2.0`, local HEAD `48615380` (one records commit on top of the candidate).
**Baseline**: protected `main@9c70ad92` (PR base). Current `main@0b33a832` differs from it only in `FailSafe/extension/package.json` and `FailSafe/extension/package-lock.json` (2 files, +7/-6), re-verified.
**Session**: `2026-12-22T0026-e7c5e0`
**Risk Grade**: L2
**Auditor**: the Qor-logic Judge, a fresh-context AI subagent under frozen qor-logic 0.176.1. It wrote none of the plan or records and did not take part in PR #739 or #748 before this audit. No human reviewed this audit. No external reviewer or codex plugin is configured (solo mode).
**Human oversight**: NOT DECIDED. The owner has not made a human_oversight decision for this audit gate. Frozen 0.176.1 refuses `absent` for the audit phase (`ai_provenance._validate_human_oversight`). No gate artifact, ledger entry or commit was written by this audit. The prepared, unexecuted script `.failsafe/governance/evidence/issue-748/audit-iter1-gate.py` takes the owner's value and its authorization record as arguments.

---

## VERDICT: PASS

---

### Executive Summary

The candidate changes ten `uses: actions/setup-node` lines in seven workflows, from `949feb2413d6458794dcd2491c4babbbce0c15c1` (v7.1.0) to `8fccf151e3ba8038c300f83b40c8fd1e94f9c5ce` (v7.2.0), and nothing else. The new SHA is the v7.2.0 tag target, a GitHub-verified commit on upstream `main`, published in an immutable release. The interface delta is one opt-in input that FailSafe does not set. The executed changes for FailSafe's inputs are inert on the observed path: every hosted runner in every affected workflow, including the five sites that pull requests do not exercise, has resolved Node 22 from the hosted tool cache, which bypasses the changed manifest and download code. actionlint 1.7.12 is clean at head and base. All seven PR workflows are green at the exact head. Every plan citation, the ledger arithmetic and all Step 0 lints were re-run independently. No binding ground survives.

### Step 0 (independently re-run)

| Check | Result |
|---|---|
| Step 0 gate check | `check_prior_artifact` found=True, valid=True, errors [] |
| Step 0.3 `plan_iteration_status_lint` | rc 0 (not a draft) |
| Step 0.4 unchanged-plan short-circuit | `should_skip=False` (first audit) |
| Step 0.5 cycle-count `check` / `check_session_total` | None / None |
| Plan path resolution | `current_phase_plan_path()` raises InterdictionError on the Dependabot branch name; the explicit plan path was used, as in #701 (fix/ branch) |
| `plan_test_lint` | rc 0 |
| `plan_enumeration_lint` | rc 0 |
| `plan_grep_lint` | rc 0, 10 citations truth-checked |
| `plan_text_consistency_lint` | rc 0 |
| `delivery_branch_lint` | rc 0 |
| `ci_coverage_lint` | WARN: `oss-sast.yml::semgrep` pip install not in CI Commands. That workflow has no setup-node step and is outside the change; it ran green at the exact head (48592076297) |
| `workspace_fragility_check` | WARN high: 333 legacy ledger hash-form failures, 75 local branches, 3 unsealed gate sessions. Repository-wide, pre-existing, not plan-relevant |
| `plan_signature_widening_caller_lint` | rc 0 |
| `plan_data_round_trip_lint` | rc 0 |
| `plan_live_progress_lint` | WARN: 19 findings, all in `FailSafe/extension/src/**`. #748 changes no `FailSafe/` file (`git diff --name-only 9c70ad92 HEAD -- FailSafe` is empty) |
| `plan_feature_tdd_lint` | rc 0 |
| `sg_closure_lint` | tool error: FileNotFoundError on the relative path `qor\references\doctrine-shadow-genome-countermeasures.md` (frozen runtime resolves it from the CWD). No result |
| `gate_schema_freeze_lint --session 2026-12-22T0026-e7c5e0` | rc 0, 0 unjustified new schemas |
| `publication_boundary_lint` | WARN: 724 findings; none in any #748 file, `META_LEDGER.md` or `GOVERNANCE_INDEX.md` |
| Step 0.7 spec-delta pre-pass | not applicable: the plan declares no spec delta |
| `governance-health --profile skill-entry` | 8/8 OK |
| `verify-ledger --post-anchor --boundary 382` | post-anchor clean |
| veto_pattern advisory | not detected |

All Step 0.6 lints are WARN-only by contract. None of the warnings concerns the plan or the candidate.

### Audit Passes

**1. Diff identity (LD1, P1): CONFIRMED.**
- `git diff --stat 9c70ad92 d1662749` -> 7 files, 10 insertions, 10 deletions.
- Every +/- line, once the `actions/setup-node@949feb24... # v7.1.0` and `actions/setup-node@8fccf151... # v7.2.0` lines are filtered out, leaves an empty set.
- The ten sites are at the cited lines (`plan_grep_lint` truth-checked all ten): cross-platform-compile 31, native-vsix-qualification 49 and 156, pr-full-test 33, release 76 and 295, repo-standards-enforcement 34, voice-pack-candidate 79 and 182, vsix-proprietary-guardrails 29.
- `git grep -nE "mirror|allow-alpha|registry-url|check-latest|node-version-file" d1662749 -- .github` is empty. Every site passes `node-version` 22. Only cross-platform-compile and vsix-proprietary-guardrails add `cache: npm` and `cache-dependency-path`.
- `git diff d1662749 HEAD -- .github` is empty. The records commit `48615380` adds only governance records (10 files: plan, plan gates and provenance, session pointer, entry spec, plan-gate script, GOVERNANCE_INDEX +1, META_LEDGER +18).

**2. Pin identity (LD2, P2): CONFIRMED.**
- `gh api repos/actions/setup-node/git/ref/tags/v7.2.0` -> object type `commit`, sha `8fccf151e3ba8038c300f83b40c8fd1e94f9c5ce` (lightweight tag).
- The `v7.1.0` tag -> `949feb2413d6458794dcd2491c4babbbce0c15c1`.
- `releases/tags/v7.2.0` -> `immutable: true`, `draft: false`, `prerelease: false`, published 2026-12-02T02:48:31Z.
- `commits/8fccf151...` -> `verification.verified: true`, reason `valid`, committer `GitHub`.
- `compare/8fccf151...main` -> `ahead`, behind_by 0: the pinned commit is on upstream `main`, not a fork or side branch.
- `compare/949feb24...8fccf151` -> 6 commits, all six `verified: true`.

**3. Interface and source behavior (LD3a, LD3b, P3): CONFIRMED.**
- `action.yml` is +3/-0. It adds only `allow-alpha` (default false). `src/main.ts` reads it with default `'false'`.
- `official_builds.ts` was reviewed hunk by hunk:
  - Alpha versions are opt-in. `evaluateVersions` returns `super.evaluateVersions` unchanged when `allowAlpha` is false. `latest`/`current`/`node` now skip prereleases.
  - `getManifest` breaks out of the retry loop on HTTP 403/429. After the loop it tries an unauthenticated `httpClient.getJson` of `raw.githubusercontent.com/actions/node-versions/main/versions-manifest.json`. It still throws when the result is not a non-empty array or when both sources fail.
  - The `mirror && mirrorToken ? mirrorToken : auth` selection is replaced by `auth` in `getManifestFromRepo` and in `tc.downloadTool`. FailSafe sets no mirror, so the token passed is the same.
- Hunks the plan does not list, all inert for FailSafe's inputs:
  - The `check-latest` branch now fetches the manifest lazily. FailSafe does not set `check-latest`.
  - `downloadDirectlyFromNode` reuses an already-fetched version list. This only avoids a second fetch.
  - A tool-cache lookup applies only when the evaluated version is a prerelease. That cannot happen with `22` and `allow-alpha` false, because `semver.maxSatisfying` excludes prereleases.
- The upstream `package-lock.json` hunk also bumps the dev-only `handlebars` 4.7.9 -> 4.7.10 (commit 436c6561, `"dev": true`). It is not part of the `dist/` runtime.
- The plan's description of the omitted hunks is incomplete but contains no false claim, and P3 stays true. No audit category applies.

**4. Validation (LD4, P4): CONFIRMED.** The Judge re-ran it independently (see "actionlint" below).

**5. Exact-head CI (LD5, P5): CONFIRMED.**
- `gh run list --commit d16627498f4b...` -> success for 48592076502, 48592076476, 48592076297, 48592076281, 48592076287, 48592076279 and 48592076157.
- Run 48592076287 shows `Download action repository 'actions/setup-node@8fccf151...'`, then `Found in cache @ /opt/hostedtoolcache/node/22.23.5/x64`.
- Run 48592076279 shows `Cache restored successfully` and a primary-key cache hit on macOS, Windows and Linux. Run 48592076502 shows the same on Linux. So the `cache: npm` restore and post steps ran under v7.2.0's rebuilt `dist/cache-save` bundle.
- PR #748: mergeStateStatus CLEAN, head unchanged.

**6. Unexercised sites (risk to release.yml, native-vsix-qualification.yml and the voice-pack signing job): disclosed, and acceptably so. No mitigation is required.**
- The five sites are release.yml 76 (`build`, ubuntu-24.04) and 295 (`github-release`, ubuntu-24.04), native-vsix-qualification.yml 49 (`package-all`, ubuntu-24.04) and 156 (the `smoke` matrix: ubuntu-latest, ubuntu-24.04-arm, windows-latest, windows-11-arm, macos-15-intel, macos-15; skipped for the docker legs), and voice-pack-candidate.yml 182 (`sign`, ubuntu-24.04, `environment: production`, workflow_dispatch only).
- None of the five uses `cache`, so the rebuilt `dist/cache-save` bundle does not run there.
- With `node-version: 22` and no `check-latest`, setup-node resolves from the hosted tool cache before it consults the manifest or downloads anything. Historical logs of these exact jobs show the tool cache on every runner class:
  - native-vsix-qualification run 46471074706: `Found in cache` on linux-x64, linux-arm64, win32-x64, win32-arm64, darwin-x64 and darwin-arm64, and in the package job.
  - release run 43337880053 (v6.0.13): `Found in cache` in `Build & Test` and `Create GitHub Release`.
- The code that changed upstream (the manifest fallback, the token selection and alpha handling) is therefore off the observed execution path in all five sites. The path that does run is the same one the green PR runs exercised on the same runner families.
- If a runner image ever lacks Node 22, the new path fails closed (a red job). The fallback source is the same publisher's `actions/node-versions` repository on `main`, which is the same trust root the API path reads. It sends no token.
- The voice-pack `sign` job holds production-environment context. The action there is a first-party `actions/` action pinned to an exact verified SHA from an immutable release, so trust is the same as for the v7.1.0 pin it replaces.
- The plan states this limitation in `boundaries.limitations` and in the DoD "Not claimed" list, and it claims no exercise of those sites. workflow_dispatch and extra CI are owner-restricted, so a qualification run is not required and is not recommended. Residual exposure is unchanged from any action pin bump that reaches release.yml, and the plan grades it L2.

**7. Protected workflows rule: COMPLIANT.** No trigger, OS or matrix leg, `concurrency`, draft skip, `timeout-minutes`, `permissions`, `if:` or `with:` line changed (Pass 1). The plan requires explicit owner GO for merge ("Authority and scope"), and the owner's 2026-12-21 instruction for #748 is the owned authorization for this governance cycle.

**8. Plan structure: COMPLIANT.**
- Risk grade L2 is justified: release.yml is in scope and the upstream Node download path changed. It is not L3, because no `auth/` or `security/` code path changes and there are no credentials or permissions changes.
- Definition of Done: D1 (claim table P1-P5 with proofs, plus "Not claimed"), D2 (ten lines, seven files), D3 (plan, audit, implement and seal entries on this branch under one session, evidence under `issue-748/`), D4 (re-check at substantiation and exact-head CI at the pushed records head).
- CI Commands are executable. Both were re-run.
- Open Questions: None.
- The non-goals exclude a main merge or rebase. That matches the #739 precedent and is consistent with the ruleset (`strict_required_status_checks_policy: false`, required check `Full Test Suite (test:all)` only).

**9. Precedent and records: COMPLIANT.**
- The records sit on the Dependabot branch, the Dependabot commit is the only source change, and main is not merged in, all per the #739 precedent.
- The PLAN ledger entry is a declared divergence from #739 that follows #699 and #701.
- The plan does not copy #739's mislabelled gate oversight values. The plan gate records `absent`, which is correct for the plan phase. "Authority and scope" states that the audit and substantiate gates need an owner oversight decision.
- Ruleset: `require_extra_approval_for_unattributed_changes: true`, required approvals 0 (re-read). The plan does not describe the push identity. D3 and D4 commit the records to the branch and require an exact-head CI re-check at the pushed head, and merge requires owner GO. Whether the owner-identity push needs an extra approval is a merge-time admission condition outside the plan's claims, so the plan contains no violation here. It is listed below for the merge GO.
- `GOVERNANCE_INDEX.md` has a new top "Last Reviewed" line dated 2026-12-22 (UTC, matching the session timestamp). It registers the plan under the Tier 4 plans glob and declares no new artifact class, which is correct because the evidence falls under the `evidence/issue-<N>/*` Tier 4 row.

**10. Ledger (Merkle validation): VALID.**
- Entry #1153 recomputes: `sha256("37394f33...d638" + "|" + "ed09dffc...809c")` = `a6d62b3e3f6b9f5e6421f48ac1c8cb05fde04379c87dfcf491cc6a515088299a`, equal to the recorded chain.
- The previous hash equals #1152's recorded chain.
- The HEAD ledger blob is a byte-prefix extension of the base blob (+18 lines, ASCII only). The working-copy CRLF difference is checkout conversion only.
- `ledger_hash verify` at HEAD differs from the same command at base by exactly one line, `TAINTED Entry #1153: depends on failed predecessor #341`, which is the documented pre-existing taint inherited by every later entry. The post-anchor band is clean.

**11. Section 4 Razor, ghost paths, stubs, hallucinated dependencies: NOT APPLICABLE / CLEAN.**
- The change has no source code.
- The only dependency change is a re-pin of an existing first-party action. The pinned SHA was proven to exist and to be the tag target.
- The records commit adds `plan-gate.py`, a 59-line governance helper using only the frozen runtime APIs (`ai_provenance`, `gate_chain`, `shadow_process`). It is outside the build path, and it hard-codes `HumanOversight.ABSENT` only for the plan phase, which is correct.

### actionlint (independent re-run)

- Source: rhysd/actionlint v1.7.12, `actionlint_1.7.12_windows_amd64.zip` downloaded with `gh release download` into an isolated session scratch directory.
- Archive sha256 `6e7241b51e6817ea6a047693d8e6fed13b31819c9a0dd6c5a726e1592d22f6e9`, equal to the release's `actionlint_1.7.12_checksums.txt`. `actionlint.exe` sha256 `54ca21be3de4c7cfa26914aa8b61bd76bf573ef3caac5f80d110558cdf241718`, equal to `.failsafe/governance/evidence/issue-708/ACTIONLINT-708.md`. `-version` reports 1.7.12.
- Inputs: exact trees via `git archive <rev> .github` for d16627498f4b and 9c70ad928199.
- Results, all with `-shellcheck= -pyflakes=` (shellcheck is not installed on this host):

| Revision | Files | Exit | Findings |
|---|---|---|---|
| d1662749 | the seven changed files | 0 | none |
| d1662749 | all 11 workflows | 0 | none |
| 9c70ad92 | the seven changed files | 0 | none |
| 9c70ad92 | all 11 workflows | 0 | none |

### Findings

None. No violation maps to any of the 12 `findings_categories`.

### Merge-time conditions (outside the plan's claims; for the owner's merge GO)

1. The PR head must still be unchanged, and the required check `Full Test Suite (test:all)` must be green at the final pushed records head (D4).
2. Records pushed under the owner's identity: confirm that `require_extra_approval_for_unattributed_changes` raises no approval requirement at merge. #739 merged under the same arrangement.
3. Owner human_oversight decision for this audit gate, and later for the substantiate gate.
4. The branch is one commit behind main (0b33a832, FailSafe/extension package files only). This is not blocking under the non-strict policy. A main merge, if chosen, needs a re-check under the seal.

### Process Pattern Advisory

<!-- qor:veto-pattern-advisory -->
No repeated-VETO pattern detected in the last 2 sealed phases.

### Disposition

PASS L2. Next: once the owner records a human_oversight decision and its authorization, run `audit-iter1-gate.py`, append the GATE TRIBUNAL ledger entry, and proceed to /qor-implement (a no-source IMPLEMENT record; the candidate is d1662749). This audit wrote no gate, ledger entry, commit or push.
