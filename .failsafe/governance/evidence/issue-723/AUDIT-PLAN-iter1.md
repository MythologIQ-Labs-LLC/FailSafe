# AUDIT REPORT

**Date**: 2026-12-03
**Phase**: GATE (/qor-audit, Qor-logic 0.176.1)
**Target**: `.failsafe/governance/plans/plan-723-publication-scope.md` (iteration 1, sha256 5386a2f5100ec21b7cc584963cfbf2199c417cd53f1871d207c1ffb3cd47a472, verified)
**Branch / head**: local `pr723/fix-719-publication-scope` at 558ae51ee3fbee0a32d44df49ac2ef840b1ebab1 (tracks `origin/fix/719-preconsent-discovery` at 1ce100c4a361563c0fb66004eaa1434bf3dd02c6); origin/main ad94b9dd5ee299eb05659f19a678dacb918e5ea9
**Session**: `2026-12-03T1651-b6fe26` (research #976, plan #977)
**Risk Grade**: L3 (what a governed commit publishes under the operator's credentials)
**Mode**: solo, by a fresh-context Judge that did not author the plan or brief. `audit_risk_score` set `option_b_required: true` (high-citation-surface); this independent audit is the Option B review. Codex plugin not declared (capability shortfall, solo).

## Verdict: VETO

Categories: `test-failure`, `coverage-gap`, `infrastructure-mismatch`, `razor-overage`.

### Summary

The security design is sound, and the Judge reproduced it. On Git 2.55.0.windows.3 with disposable local bare remotes and no network, both leak variants publish an unapproved path through the 1ce100c4 sequence. They are a fresh branch inheriting an unpublished commit, and an existing local branch reused through the `checkout` fallback. The plan's guard refuses both, through the raw single parent compared with the base. An existing remote branch is refused by the empty-lease create-only push. The guard publishes only the approved object when it accepts. No attack in the Judge's matrix gets an unapproved path past LD2 to LD6. The matrix covered replace refs, `GIT_REPLACE_REF_BASE`, grafts, shallow clones, mirror config, `push.followTags`, `push.default=matching`, `remote.origin.push` globs, `submodule.recurse`, `push.useForceIfIncludes`, multiple remote URLs, `pushInsteadOf` and `insteadOf`, mode-only changes, renames, gitlinks under `ignore=all`, empty commits and two-parent commits.

The plan still cannot proceed. Four plan-text defects would leave the L3 cycle with false or unprovable evidence:

1. The red-first deliverable (D4) cannot be met as written.
2. The no-egress-before-consent test (F2) checks a denylist and would not catch a regression.
3. Affected Files misses a test and two FX1003 contract files that the planned changes break, and it calls a conflicting merge "conflict-free".
4. The Razor declarations do not cover a modified 46-line function or the sizes of the test files.

All four are plan-text grounds. None needs a design change.

## Step 0 and preflight

| Check | Result |
|---|---|
| `governance-health --profile skill-entry` | all 8 artifacts OK |
| Plan hash | 5386a2f5... equals the expected value and the #977 Content Hash |
| Step 0 prior artifact | `.qor/gates/2026-12-03T1651-b6fe26/plan.json` found, valid, errors [] |
| Step 0.3 `plan_iteration_status_lint` | rc 0 (not draft) |
| Step 0.4 unchanged-plan | should_skip false (no prior audit) |
| Step 0.5 `cce.check` / `check_session_total` | None / None |
| `current_phase_plan_path()` | raises InterdictionError (branch `pr723/fix-719-publication-scope` is not a phase branch); plan path supplied from plan.json `plan_path` |
| Step 0.6 lints | plan_test, plan_enumeration, plan_grep (5 citations truth-checked), plan_text_consistency, delivery_branch, signature_widening, data_round_trip, feature_tdd, gate_schema_freeze: rc 0. ci_coverage: WARN, `oss-sast.yml::semgrep` pip install not covered. workspace_fragility: rc 1 (repo-wide signals: 333 pre-anchor ledger chain failures, 64 branches). plan_live_progress: 18 pre-existing repo findings, none in plan scope. sg_closure_lint: crashes (no `qor/references/doctrine-shadow-genome-countermeasures.md` in this consumer). publication_boundary_lint: rc 1, 540 structural findings (repo-wide, pre-existing class). runtime_contract_walk: 0 findings. All WARN-only. |
| Step 0.7 spec delta | none declared; LD12 (no `qor/specs`; `ls qor` -> `references`) verified |
| Prompt injection canaries | rc 0. Four WARN `<script` code-span hits inside historical META_LEDGER entries; none in the plan or brief |
| Version applicability | SKIP (`pyproject.toml` absent; `change_class: feature`, no bump in scope) |
| `prose_test_lint --enforce` | rc 0 (`tests/` and `FailSafe/extension/src/test`) |
| `verify-ledger --post-anchor --boundary 382` | post-anchor clean |
| `governance:ledger-fork` (FailSafe/extension) | rc 0, 995 entries inspected |
| FX1003 at HEAD | 91/91 pass |

## Judge real-Git experiments (scratch, disposable bare remotes, no network)

Environment: `GIT_CONFIG_NOSYSTEM=1`, an empty `GIT_CONFIG_GLOBAL` file in the scratchpad and `GIT_TERMINAL_PROMPT=0`, all process-local. No global, system or registry configuration was touched.

| # | Case | Observed |
|---|---|---|
| V1 | fresh branch on HEAD carrying an unpublished commit; old `push -u origin <b>` | remote tree `approved.txt base.txt outside-approval.txt` (LEAK). Guard: REFUSE, parent != base |
| V2 | existing local branch with a draft commit; `checkout -b` fails, fallback `checkout`; old push | remote tree `approved.txt base.txt secret-draft.txt` (LEAK). Guard: REFUSE, parent != base; LD9 also refuses at checkout |
| V3 | remote branch already exists | create-only push rc 1 `[rejected] (stale info)`; remote branch unchanged |
| P1 | `push.followTags`, `push.default=matching`, `remote.origin.push` heads and tags globs, `submodule.recurse`, annotated tag on the commit, lightweight tag on another branch | rc 0 `[new branch]`; remote refs only `refs/heads/fix/p1` and `main` (no tags, no side branch) |
| P2 | `remote.origin.mirror=true` | rc 128 `--mirror can't be combined with refspecs`; nothing published |
| P3 | `refs/replace` with fake parent = base; `.git/info/grafts`; `GIT_REPLACE_REF_BASE` | without the flag, the fake parent is shown; `--no-replace-objects cat-file` shows the real parent, so the guard refuses. A graft changes `log %P` but not raw `cat-file`, so the guard refuses. The flag also defeats `GIT_REPLACE_REF_BASE` |
| P4 | two-parent commit; empty commit; mode-only change; rename; gitlink; gitlink with `.gitmodules ignore=all` | 2 parents means REFUSE. Empty: path set [] means REFUSE. Mode-only lists the path. `--no-renames` lists both paths, so a rename approved only as the new path is refused. Gitlink path listed even under `ignore=all` |
| P5 | `ls-remote --refs origin refs/heads/main ...` with remote ref `refs/heads/x/refs/heads/main` | two lines returned (tail matching); see N3 |
| P6 | two `remote.origin.url` values; `pushInsteadOf`; `insteadOf` | `get-url --push --all` lists both URLs, so `inspectPushBinding` refuses (exactly one). `pushInsteadOf` shows in the push URL; `insteadOf` shows in both |
| P7 | loose `refs/heads/FIX/Case` on NTFS | `rev-parse refs/heads/fix/case` resolves it (case-insensitive, fail-closed); after `pack-refs` it is absent and `checkout -b fix/case` coexists; see N4 |
| P8 | depth-1 clone | guard ACCEPT on a clean single parent; push by SHA `[new branch]` |
| P9 | `pre-push` hook | receives exactly `<sha> refs/heads/<b> <zero>`; cannot alter the refspec, but runs arbitrary code (limitation disclosed) |
| X1 | same-SHA concurrent creator | rc 0 `=  ... [up to date]`; no overwrite (confirms the plan's limitation, which the brief had not re-run) |
| X2 | `push.useForceIfIncludes=true`, new ref | create-only lease still creates `[new branch]` |
| X3 | `remote.origin.vcs=<helper>` | invisible to `remote get-url`; transport runs `git-remote-<helper>`; see N5 |

Scripts and outputs (Judge scratch, not committed): `exp1.sh`, `exp1.out`, `exp2.sh`, `exp2.out` in the session scratchpad.

## Security Pass (L3)

- [x] No placeholder auth logic, no hardcoded credentials, no mock auth returns, no disabled checks. The plan removes the `requireExactRemoteApproval` opt-in and makes the scope mandatory in the lower layer (LD1, LD11).
- [x] Direct-caller bypass. Production callers of `commitPushOpenPr`: only `governedCommitFlow.ts:79`. `runGovernedCommitFlow` is called only by `bootstrapServers.ts:68`. Tests call both directly. With LD1, a call without `approvedPublication` and `approvedFiles` commits locally only. A forged scope is checked against the commit's raw parent and the actual remote (LD2, LD5), so it cannot publish more than one approved commit (F6).
- [x] Refusal path: LD10 keeps work local and deletes nothing; LD9 refuses before staging.
- [x] Consent contents (LD8) name the repository, the base ref and full SHA labelled as a local tracking ref, the new branch, create-only, and per file the state, mode and blob. The refusal wording says nothing is pushed.

## OWASP Top 10 Pass

A03: Git is called through the injected argv runner, with no shell and `check-ref-format` on names. A04: every unverifiable state refuses, and refusals return a lower rung with a warning. A05: push stderr passes through `redactUrlCredentials`. A08: no deserialization. No violation.

## Ghost UI Pass

The only UI is the modal confirmation string, and each element it names is enforced after consent (LD2 to LD6). No progress UI. No violation.

## Section 4 Razor Pass

| Check | Limit | Blueprint proposes | Status |
|---|---|---|---|
| `governedCommitPublication.ts` | 250 file / 40 fn / nesting 3 | declared (plan:66, D2) | OK |
| `governedCommit.ts` file | 250 | 407 -> at most 365, disclosed pre-existing reduction | OK (precedent below) |
| `commitPushOpenPr` | 40 | 227 -> at most 185, disclosed, "no new logic" | OK (precedent below) |
| `runGovernedCommitFlow` (`governedCommitFlow.ts:47-92`) | 40 | 46 lines today; the plan adds scope read, branch hoist and `approvedPublication`; no target or exclusion | **FAIL (V4)** |
| New test files (guard: L0+G1-G15; flow: F1-F7; fixture) | 250 | no bound stated | **FAIL (V4)** |
| Modified test files already over 250 | 250 | `governedCommitLink.test.ts` 455, `github-token-egress.test.ts` 425, `credentialConsumers.test.ts` 351, `governedCommit.test.ts` 285; no non-growth commitment | **FAIL (V4)** |
| Nested ternaries | 0 | none proposed | OK |

Precedent. #703 (AUDIT-PLAN-iter1 V4, iter2 to iter4 Razor tables) accepted pre-existing over-limit files only when the plan stated their resulting size and that size did not grow past origin/main. It required that "no added or changed function or test body" exceed 40, apart from disclosed `suite()` callbacks. The governedCommit.ts exclusion is disclosed with a strict reduction and no new logic. The Judge accepts it, as #707 did for the disclosed `bundle.cjs` main exclusion. The other changed function and the test files are neither measured nor disclosed, and #703 iteration 1 was vetoed for exactly that.

## Test Functionality Pass

| Test | Invokes unit? | Asserts output? | Verdict |
|---|---|---|---|
| L0, G1, G2, G4-G7, G9-G11, G14, G15 | yes | yes (return value plus remote refs and trees) | PASS |
| G3, G12, G13 | yes | yes | PASS individually; see V1 for the red-first claim |
| G8 followTags | yes | only "remote has 0 tags" | **VETO (V1)**: a `pushCreateOnly` that pushes nothing also passes |
| F1, F3-F7 | yes | yes | PASS |
| F2 no egress before consent | yes | denylist only (`fetch`, `ls-remote`, `push`) | **VETO (V2)** |
| FX1003 anchors | yes | yes | PASS |

Closed-enum coverage: not applicable.

## Dependency Audit

No new package. Real Git is already a test prerequisite (`githubPushBinding.realGit.security.test.ts`). PASS.

## Macro-Level Architecture Pass

- [x] One-way import: the new module takes only types from `governedCommit.ts`, as `governedCommitSelection.ts` does. `redactUrlCredentials` is re-exported, so its import path does not change.
- [x] No cycle: `githubPushBinding.ts` already uses `import type` from `governedCommit.ts`, and the new module only calls into it.
- [x] Single source of truth: the scope value object replaces three loose deps fields.
- [x] No new `no-bare-git` or `no-bare-exec` sites (D3).

PASS.

## Feature Test Coverage Pass

FX885 (two rows) names behavioural descriptors. FX1008 n/a-justified has a behavioural descriptor (the bound commit is still offered). PASS, subject to V1 and V2 on the named tests.

## Infrastructure Alignment Pass

Locked Decision citations re-walked at 1ce100c4 and at HEAD: `governedCommit.ts:91` and `:41`, `:287`, `:144` and `githubPushBinding.ts:18` all match. Research F3 caller list confirmed. Governed-commit-pr.md cites `governedCommit.ts:287` at line 35, confirmed. Re-chain precedents `a1922f6b` (an ancestor of origin/main) and `.failsafe/governance/evidence/issue-660/LEDGER-RECHAIN-R2.md` exist on origin/main. Failures are recorded under V3.

## Filter-Stage Ordering Coherence

`publishApprovedCommit` runs: scope/manifest presence, `validScopeShape`, `verifyPublishableCommit` (local), `verifyDestination`, `verifyRemoteRefs(null)`, `verifyDestination`, `pushCreateOnly`, then (if a token is set) `verifyDestination`, `verifyRemoteRefs(sha)` and `createPullRequest`. Each stage's precondition comes before it. The destination is verified before the first egress, and the base equality proven by LD5 is what makes LD2's single-parent result mean "one new commit on the remote base". No inversion.

## Orphan Detection

| Proposed file | Connection | Status |
|---|---|---|
| `governedCommitPublication.ts` | imported by `governedCommit.ts` (`publishApprovedCommit`, re-export) and `governedCommitFlow.ts` (`readPublicationScope`); flow <- `bootstrapServers.ts:68` | Connected |
| `publicationGitFixture.ts` | imported by both new real-Git suites | Connected |
| two new `*.realGit.test.ts` | `npm test` extension-host glob, same as `githubPushBinding.realGit.security.test.ts` | Connected |

## Documentation Drift

`doc_integrity.render_drift_section`: empty (glossary clean; `terms: []`).

## Grounds (VETO)

### V1 (test-failure): D4 red-first claim is unsatisfiable as written

Plan:115 and D4 (plan:219) state that L0, G1-G13 and G15 "fail on a stub returning `ok: true`" and that G14 "passes on the stub". The stub is never defined.

- If every exported function is stubbed to `ok: true` with no side effect, G8 still passes, because a push that never happens leaves 0 tags (G8 asserts only the tag count, plan:108). G14 then fails, because its remote branch is never created (plan:112).
- If only the checks are stubbed and `pushCreateOnly` is real, G3, G8 and G12 pass on the stub. The real push publishes the SHA, sends no tags, and fails closed under mirror config (Judge P1, P2).

Either way D4 cannot be recorded truthfully, and an implement report would have to misstate red-first evidence (NR-002).

**Required next action:** Governor: define the red-first baseline per function, for example the 1ce100c4 behaviour or a no-op `ok: true` per export, and list the expected red and green for each case. Make G8 also assert that the remote branch equals the approved SHA. Re-run `/qor-audit`.

### V2 (coverage-gap): F2 cannot detect a pre-consent egress regression

LD7 enumerates the only commands allowed before consent. F2 (plan:170) asserts only that the call log contains no `fetch`, `ls-remote` or `push`. A regression that reads the base with `git remote show origin` or `git remote set-head origin --auto` (both contact the remote), `git fetch-pack`, or a configured alias would pass F2, even though it violates the L3 invariant D1 states ("nothing leaves the machine before Yes"). No existing test enforces a pre-consent allowlist. The PreEgress suite filters by denylist, and the flow and discovery suites check only filters and index writes.

**Required next action:** Governor: amend F2 to assert that every Git argv recorded before `confirm` resolves is in an explicit allowlist: the LD7 commands plus the existing pre-consent discovery and snapshot commands, named. Keep the denylist assertion for the No path. Re-run `/qor-audit`.

### V3 (infrastructure-mismatch): Affected Files and the reconciliation claim do not match the repository

1. `FailSafe/extension/src/test/extension/governedCommitDiscovery.test.ts:170` asserts an end-anchored regex: `Exact changed files to commit (2):` followed by the lines ` <U+2022> a.md` and ` <U+2022> b.md`, then `$`. The LD8 rendering `path (XY, mode, blob <12 hex>|deleted)` and the appended scope label break it, and the file is not listed. Other prompt assertions in `governedCommitSelection.test.ts` are unanchored, but that suite calls `commitPushOpenPr` and `runGovernedCommitFlow` directly (lines 33-424), so its behaviour under LD1 and LD8 is also unlisted.
2. FX1003 checks `docs/architecture/integrations/github-checks.md:12`, which cites `governedCommit.ts:309` (`const pr = await createPullRequest(`). It also checks `docs/architecture/INTEGRATION_PORTFOLIO.md:197`, which cites `governedCommit.ts:293` (`!deps.token.trim()`). Plan:150 and plan:156 move both statements into `governedCommitPublication.ts`, but Phase 3 lists only `governed-commit-pr.md` and `FEATURE_INDEX.md`.
3. Plan:191 says the `git merge origin/main` is "conflict-free per research F4". F4 measured 1ce100c4. At the branch head the plan will be merged on, `git merge-tree --write-tree 558ae51e origin/main` reports CONFLICT in `.qor/session/current`, `docs/GOVERNANCE_INDEX.md`, `docs/META_LEDGER.md` and `docs/SHADOW_GENOME.md`. The re-chain rule covers the ledger and Shadow Genome only.

**Required next action:** Governor: add the missing test and contract files to Affected Files, with the intent each keeps. Replace "conflict-free" with the expected record conflicts and a resolution rule for `GOVERNANCE_INDEX.md` and `.qor/session/current`. Re-run `/qor-audit`.

### V4 (razor-overage): undeclared over-limit function and test-file sizes

`runGovernedCommitFlow` is 46 lines (`governedCommitFlow.ts:47-92`), and Phase 2 adds logic to it (plan:160-162). The plan sets a file target of 215 lines but gives the function no target and no exclusion. The new guard and flow suites and the fixture have no stated size, and four modified test files are already over 250 lines (455, 425, 351, 285) with no non-growth commitment. Under the #703 precedent this is a Razor violation.

**Required next action:** `/qor-refactor` scope in the plan. Bring `runGovernedCommitFlow` to 40 lines or fewer (or disclose a measured exclusion with a reduction). State the maximum length of each new test file (at most 250, splitting the suites if needed), and state that the over-limit test files do not grow past origin/main. Then the Governor amends the plan and re-runs `/qor-audit`.

## Notes (non-blocking, for the next iteration)

- **N1 (owner fencing).** Plan:38 cites a "2026-12-03 owner directive (single-parent default, refusal instead of refresh)". It appears in no PR #723 comment (five comments, 2026-11-19 to 2026-11-29, read with gh GET) and in no repository file. The 2026-11-29 design already allows "refuse or offer separately authorized refresh", so refusal is within it. Record where the directive lives, or drop it, so that O1 (policy acceptance pending) is not read as already answered.
- **N2 (issue closure).** Correct and fenced. #715 OPEN, #476 OPEN, #719 a CLOSED draft pull request; the PR #723 body has no closing keyword, so merge auto-closes nothing. Step 8 makes #715 closure conditional on O1-O3, keeps #476 open, and gives #719 only a pointer comment.
- **N3 (ls-remote tail matching).** `ls-remote` patterns match by suffix (Judge P5). The plan's "extra line refuses" rule is fail-closed, but anyone with push access to the remote can then block governed publication by creating `refs/heads/<x>/refs/heads/<base>`. The implementation must compare full ref names, and the contract should state this residual.
- **N4 (case-insensitive refs).** On NTFS loose refs, the pre-consent `refs/heads/<branch>` probe matches case variants, which fails closed. Packed variants are not matched. The branch name is FailSafe-generated (`fix/<action>-<14 digits>`), and the push is by SHA, so no publication impact.
- **N5 (transport config).** `remote.<name>.vcs`, `core.sshCommand`, `remote.<name>.receivepack`, credential helpers and hooks can run programs and are invisible to `inspectPushBinding`. The plan's same-principal limitation covers them. The contract text should name them.
- **N6 (grafts).** `bindCommit` reads parents with `git log --format=%P`, which a graft changes (Judge P3). LD2's raw `cat-file` is the binding check for publication, so this does not widen scope.
- **N7 (CI budget).** The plan validates locally before one push, keeps the PR draft, re-runs at most once and adds no workflow change. Consistent with the budget rules.
- **N8 (research gate).** The research and plan gates exist with ai_provenance. #976 and #977 Content Hashes recompute: the brief, LF-normalised, gives 753c3817...; the plan gives 5386a2f5.... The chain verifies post-anchor clean. The owner archive is honestly declared unavailable.
- **N9 (feasibility).** L0, G1-G15 and F1-F7 are feasible on this Windows host: every primitive ran under Git 2.55.0.windows.3 here. The isolated-config pattern already runs in `npm test` (`githubPushBinding.realGit.security.test.ts`).

## Process Pattern Advisory

<!-- qor:veto-pattern-advisory -->
No repeated-VETO pattern detected in the last 2 sealed phases.

## Disposition

VETO. Governor: amend the plan for V1 to V4 (plan text only; the guard design LD1 to LD12 stands) and re-run `/qor-audit`. No implementation may begin.
