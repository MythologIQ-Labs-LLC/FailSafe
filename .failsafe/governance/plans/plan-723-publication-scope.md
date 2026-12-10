# Plan: #723 governed commit publication scope (exact-base, immutable-SHA, create-only)

**iteration**: 14 (answers the regression found by the stopped iteration-13 implement, not an audit; supersedes iteration 13, sha256 93060e20259851e46e61863db45102e16fc185098059470389e426e34ed26cf8 (ledger #1191, audited PASS at #1192), preserved in Git (`git show 9b134c2b:.failsafe/governance/plans/plan-723-publication-scope.md`; not copied). Changes only: the P2 health record stays in the `publishAdvisory` orchestrator so the unchanged #474 C4 conformance check passes (option A, section "Iteration 14 amendment" in Phase 8), with the resulting new candidate binding; plan-text corrections from the stopped implement (red-step prediction, `npm test` in the verification before audit, D6 ledger sequence, the intent lock re-capture, one test:node observation). LD20's interpretation, LD21's design apart from where P2 records health, X1/X2, the inventory and every other measurement stand. Iteration 13 (answers audit #1190 VETO V1 in `.failsafe/governance/evidence/issue-723/AUDIT-PLAN-iter12.md`; supersedes iteration 12, sha256 6c09d5fb98e7ad5b77d379e43a45435a078a909d232d4648c08a79b8e8be15ed (ledger #1189), preserved in Git (`git show a0d9af01:.failsafe/governance/plans/plan-723-publication-scope.md`; not copied). Changes only: D6 of the Phase 8 deliverable no longer names a specific override authorization or iteration, requires each override gate to cite an owner authorization whose verbatim text names that gate, and states the current ledger sequence (V1); and wording corrections from notes N1 (no repository artifact defines installed-host acceptance step 4 yet) and N3 (the stale `titles-host.diff` is replaced by the host titles regenerated at implement). The candidate patch is unchanged (sha256 90575c41, patch id e940afa14248e537851049ab4e21dc889cb6dc70); LD20's interpretation, LD21, every measurement and the 160 count stand. Iteration 12 (answers audit #1188 VETO V1-V3 in `.failsafe/governance/evidence/issue-723/AUDIT-PLAN-iter11.md`; supersedes iteration 11, sha256 3746d0b93e81563fb9d6491574691ff43c56a777791e5ac1a433e3ef6c878291 (ledger #1187), preserved in Git (`git show 553e4b55:.failsafe/governance/plans/plan-723-publication-scope.md`; not copied). Changes only: the CI command lists the 13 plain-Mocha files (V1); the E2E token cites `OWNER-E2E-TOKEN-AUTHORIZATION.md` (V2); the amendment's closing sentence is the owner's verbatim line (V3); and factual corrections from notes N3, N4 and N7. The candidate patch is unchanged (sha256 90575c41, patch id e940afa14248e537851049ab4e21dc889cb6dc70); LD20's interpretation, LD21 and every measurement stand. Iteration 11 (owner direction of 2026-12-10, "Option 2", after the admission findings at df5c8021 (evidence commit 61997b96): Razor remediation of every violation this PR introduced or worsened, all five nested ternaries, and the LD20 interpretation amendment to `docs/ARCHITECTURE_PLAN.md`; supersedes iteration 10, sha256 d42f08c02c4a0e7eca21616d81d698ad2c6cac4a5b7e688a58b85efda0be489e (ledger #1182), preserved in Git (`git show 61997b96:.failsafe/governance/plans/plan-723-publication-scope.md`; not copied). Phases 1-7 are implemented and sealed and are not reopened; this iteration adds LD20, LD21 and Phase 8 only. LD1-LD19 stand. Iteration 10 (answers audit #1181 VETO V1-V3 and its notes in `.failsafe/governance/evidence/issue-723/AUDIT-PLAN-iter9.md`; supersedes iteration 9, sha256 ab52431c (ledger #1180), preserved in Git (`git show b16f9f41:.failsafe/governance/plans/plan-723-publication-scope.md`; not copied). LD19's scope, Phase 7's production files and E1 are unchanged; the label change now covers both places `3838517d` writes it, D2 states it, and E2 is a committed script whose normalized moved-code diff is pinned byte for byte by SHA-256. Iteration 9 (answers audit #1179 VETO V1-V2 and note N1 in `.failsafe/governance/evidence/issue-723/AUDIT-PLAN-iter8.md`; supersedes iteration 8, sha256 74dd17d4199d8fe470355cdda157cfdd3aa5353a69c45a44525567cca992e1ab, preserved in Git (`git show 94dc47be:.failsafe/governance/plans/plan-723-publication-scope.md`; not copied). LD19's scope and Phase 7's files are unchanged; the equivalence proof, the baseline statement and one docs label change. Iteration 8 (amendment after seal #1177 (branch-local #1153 before the round-4 re-chain) and the merge of main 9c70ad92 (ff607167); answers Codex P1 review comment 4794400635 on exact head 0c335c92, `governedCommit.ts:170`: the file and `commitPushOpenPr` exceed the AGENTS.md Section 4 limits. Supersedes iteration 7, sha256 b58ddd635dbc3f005ce09bae8afb6a49ad069fbded480c2797cd9747dd856153, preserved in Git (`git show e6f387a7:.failsafe/governance/plans/plan-723-publication-scope.md`; not copied). Phases 1-6 are implemented and sealed and are not reopened; this iteration adds LD19 and Phase 7 only and corrects the Razor baseline statement. LD1-LD18 stand. Iteration 7 (amendment after re-seal #1148; answers Codex P2 review comment 4794400631 on exact head 0c335c92, `governedCommitSelectionFiles.ts:136`, the approved executable mode must follow the owner execute bit. Supersedes iteration 6, sha256 0172950f169dafbc7add04ca5d624901dd42191c6a2de09809f90a12ff0d0b37, preserved in Git as blob 4e21f8eb456277ad2482c2d7233d278ac9c76600 (`git show 0c335c92:.failsafe/governance/plans/plan-723-publication-scope.md`; not copied, as for iterations 3-5, so the public tree gains no duplicate fixture-slug findings). Phases 1-5 are implemented and sealed and are not reopened; this iteration adds LD18 and Phase 6 only. LD1-LD17 stand. Iteration 6 (answers audit #1085 VETO V1 and notes N1-N7 in `.failsafe/governance/evidence/issue-723/AUDIT-PLAN-iter5.md`; supersedes iteration 5, sha256 4b4a9a5ee10846c759f7a6129bb6672716c448490256c531b4af726dbedeea5e, preserved in Git as blob 1796e4484296481ea4dd6808994e2aafe2390f86 (`git show f31df8f6:.failsafe/governance/plans/plan-723-publication-scope.md`; not copied). LD15 and LD17 are confirmed by #1085 and unchanged; LD16 now applies on every platform. Iteration 5 (amendment after re-seal #1083; supersedes iteration 4, sha256 4f852d3846effc3d9534465970a58b994b1099a2880308bd57cac8ec3893a7ff, preserved in Git as blob acd61fe85fab6db3d5995098f68cb084a7a48781 (`git show d7877bbc:.failsafe/governance/plans/plan-723-publication-scope.md`; not copied). Answers Codex review comments 4793033550 (P1, fsmonitor on the Windows cached-mode lookup), 4793033562 (P1, Razor) and 4793033569 (P2, core.filemode) on exact head d7877bbc. Phases 1-4 are implemented and sealed and are not reopened; this iteration adds LD15-LD17 and Phase 5 only. LD1-LD14 stand. Iteration 4 (amendment after seal #1065; supersedes iteration 3, sha256 7f5c938d4a23ce3e644b5c40bff8634f1301e058bd9e4afdf9e39feb6b4649c4, preserved in Git as blob 3aa4948d592c98ee894f278982feaa9243fdea84 (`git show 215f8dd9:.failsafe/governance/plans/plan-723-publication-scope.md`; not copied, so the public tree gains no duplicate fixture-slug findings); iteration 2 at `.failsafe/governance/evidence/issue-723/plan-iter2.md`; iteration 1 at `.failsafe/governance/evidence/issue-723/plan-iter1.md`. Answers Codex P1 review comment 4791182643 on exact head 215f8dd9 (`governedCommitSelection.ts:133`, submodule traversal by the pre-consent status). Phases 1-3 are implemented and sealed at #1065 and are not reopened; this iteration adds LD14 and Phase 4 only. LD1-LD13 stand. Iteration 3 answered audit #980 VETO V1-V2; audit #978 grounds stay closed)

**change_class**: feature

**doc_tier**: standard

**risk_grade**: L3 (security: what a governed commit publishes to a remote under the operator's credentials)

**terms**: none introduced (publication scope, approved base and create-only are described in the integration contract, not added to the glossary)

**boundaries**:
- limitations:
  - The approved base can move between the post-consent `ls-remote` read and the push, and Git config or the remote identity can race with the checks. There is no atomicity across Git and the GitHub API.
  - A malicious Git hook (pre-push), credential helper or same-OS-principal process is not contained. This plan narrows what FailSafe itself publishes; it is not a sandbox.
  - A concurrent creator of the same branch with the same SHA makes Git report up to date. No overwrite happens, and FailSafe does not claim exclusive branch creation.
  - The single-parent policy refuses legitimate local multi-commit workflows and existing target branches. Those commits stay local; the operator publishes them manually.
  - The base SHA shown before consent comes from the local remote-tracking ref. It is a claim, verified against the remote only after consent. FailSafe does not fetch.
  - Consent is exact-selection consent (files, modes, raw blob ids, base, branch), not review of content.
  - Anyone with push access to the remote can block governed publication by creating many refs whose names end in `refs/heads/<base>` (for example `refs/heads/x/refs/heads/main`) until `ls-remote` output exceeds the 4 KiB cap. Such decoys never satisfy or replace the exact base (LD5, G16); the effect is refusal, not wider publication.
  - Transport configuration that runs programs is invisible to `inspectPushBinding`: `remote.<name>.vcs` (a `git-remote-<helper>`), `core.sshCommand`, `remote.<name>.receivepack` and `uploadpack`, credential helpers and hooks. They are same-principal configuration and are not contained (audit N5).
  - (iteration 4) Submodule changes inside a selected directory are not offered: a moved, staged or dirty gitlink is excluded from the pre-consent manifest instead of refusing the selection (LD14). It is never committed or published, because staging uses the exact listed files and the post-consent index checks and LD3 run with `--ignore-submodules=none`. A selection that names only a submodule (or a path inside one) refuses because it yields no verifiable files.
  - (iteration 5) A refusal by the post-consent staged-index verifier (blob, mode or file set differs from the approval) happens after `checkout -b` and `git add`, because the staged blob and mode exist only after staging. The new branch stays checked out with the staged files; nothing is reset, unstaged or deleted (LD10). LD16 removes the reported false triggers: a content-only edit of a tracked executable under `core.filemode=false` on POSIX, and under `core.filemode` true or unset on Windows (iteration 6). A genuine change between consent and staging still refuses at that point. So does configuration that depends on the branch, such as `includeIf "onbranch:..."` flipping `core.filemode` after `checkout -b` (audit #1085 N1, measured by the Judge: read `false` on the base, `true` after the switch, staged 100644). In every such case the new branch stays checked out with the selected files staged; nothing is committed or pushed (audit #1085 N2).
- non_goals:
  - Automatic fetch or refresh of the remote-tracking ref, before or after consent.
  - Publication of pre-existing local history, multi-parent commits or reuse of an existing local or remote branch.
  - Deleting or rewriting a remote branch after a refusal, or resetting local commits, index or worktree.
  - Wiring the verified SHIELD Check Run publisher (#476 remains open for that).
  - Version bump, CHANGELOG stamp, tag or release.
- exclusions:
  - (iteration 7) Create-only receipt candidate `d5dccdf4a862627564faa056a42c146067267899` (PR #723 comment 7491073538; present only in an owner archive, not in this repository) is excluded from this cycle by owner direction of 2026-12-09. The exclusion is not a rejection, an implementation or a resolution of that candidate: it remains a separate candidate, and whether it is required for release acceptance is established separately (O4). LD4's exit-0 receipt rule and the disclosed same-SHA residual are unchanged here.
  - (iteration 8) Phase 7 additionally takes `87c18f73` (staging extraction) and `3838517d` (its contract-anchor and FX885 reconciliation) by `git cherry-pick -x`; `3b2eb15d`, `1c3909cc` and `504d9ecc` remain not taken (round-4 reconciliation is done by the merge ff607167; the docs commits describe staging-branch states).
  - (iteration 7) Of the owner staging branch `fix/723-unadmitted-review-staging`, only `a1105538` (the one-line fix) and `4023f132` (its POSIX regression test M5) are taken, by `git cherry-pick -x`. Not taken: `87c18f73` (governedCommit.ts staging extraction; the second open review finding, a separate cycle), `3b2eb15d` (round-4 main reconciliation and prospective ledger renumbering, redone after #701 merges) and the documentation commits `1c3909cc`, `3838517d`, `504d9ecc` that describe them.
  - `.github/workflows/**` (protected).
  - (iteration 11) Unchanged inherited Section 4 violations: `bootstrapServers.ts` (file, `bootstrapServers`, `offerGovernedCommit`; the PR changes only the #476 modal line), `sendGitHubRequest` and its request arrow in `github-checks-client.ts`, and the five nested ternaries and fourteen over-limit functions of `integration-contracts.test.cjs`. Disclosed in Phase 8, not refactored (owner direction).
  - The owner's evidence archive `failsafe-shield-publication.zip` is not available to this cycle; nothing is imported from it. The guard and its tests are re-derived from the 2026-11-29 comment text and reproduced on this host (research brief F2).
  - Pre-existing Section 4 findings in `governedCommit.ts` (407 lines; `commitPushOpenPr` 227 lines) are reduced, not removed (targets below).
  - (iteration 8 correction) The line above measured against 1ce100c4, a commit on this PR branch that is not on main. Against main the two findings have different baselines (iteration 9, audit #1179 V2): the file finding is introduced by this PR (`governedCommit.ts` 209 lines on main 9c70ad92, within 250; 331 at 0c335c92 and ff607167); the function finding is pre-existing on main and grown by this PR (`commitPushOpenPr` 58 lines, nesting 1, on main, already over 40; 171 lines, nesting 4, at 0c335c92 and ff607167). LD19 and Phase 7 remove both (188 lines; 27 lines, nesting 2).

## Open Questions

None blocking. Owner items for merge admission (not inferred, not approved by this plan):

- **O1**: owner acceptance of the single-parent publication policy (LD2) as the default. It is fail-closed and grants no new authority. Until accepted, #723 is not merge-admissible.
- **O2**: the pre-existing #723 holds remain: owner GO for merge, installed Windows VS Code / Dev Container acceptance (#719 handoff contract of 2026-11-19), and the #705 credential separation gate.
- **O3**: whether #715 closes at merge depends on the owner recording the #715 consent-scope decision (#715 checklist item 1) and on O2. This plan supplies the evidence; it does not decide closure.
- **O4** (iteration 7): whether receipt candidate `d5dccdf4` is required for #723 release acceptance. Owner decision; not inferred, and not blocking this cycle.

Design dialogue record: the governing design is the owner's 2026-11-29 PR #723 comment "Native integration design (proposed, no policy approval inferred)", which already allows "refuse or offer separately authorized refresh"; this plan takes the refusal branch. The 2026-12-03 owner directive cited in iteration 1 is the owner's chat instruction to this planning session (delivery-first: complete #723 using the evidence and remediation candidates recorded in its comments, preserving security, acceptance, privacy and authority boundaries; plan the single-parent policy as the default and list its acceptance as an owner item). It is not recorded in a PR comment or repository file. It does NOT answer O1 (acceptance of the single-parent policy), O2 or O3; those remain open owner items. Approaches weighed: (a) flow-level guard only: rejected, `commitPushOpenPr` is exported and `approvedFiles` is optional (research F3), so a direct caller could bypass it; (b) bind and publish full outgoing history with a wider consent: rejected, it widens authority and needs a different owner decision; (c) guard inside `commitPushOpenPr` with an approved publication scope as a value object: chosen.

## Locked Decisions

- **LD1 guard lives in the lower layer.** `commitPushOpenPr` never pushes without an `approvedPublication` scope and an `approvedFiles` manifest in the request; absent either, it commits locally and returns `committed` with warning `no approved publication scope; committed locally only, nothing pushed`. Evidence:
  - git show 1ce100c4:FailSafe/extension/src/extension/governedCommit.ts | grep -nE 'export async function commitPushOpenPr' -> 91:export async function commitPushOpenPr(
  - git show 1ce100c4:FailSafe/extension/src/extension/governedCommit.ts | grep -nE 'approvedFiles\?: ApprovedFile' -> 41:  approvedFiles?: ApprovedFile[];
- **LD2 single-parent exact base.** The commit to publish must be an object of type `commit` whose raw headers (`git --no-replace-objects cat-file commit <sha>`) carry exactly one `parent`, equal to the approved base SHA.
- **LD3 exact path set.** `git --no-replace-objects diff-tree --no-commit-id -r --no-renames --no-ext-diff --no-textconv --ignore-submodules=none --name-only -z <baseSha> <sha> --` must equal, as a set, the approved files mapped to repository-relative paths (`rev-parse --show-prefix` prefix + approved path). Output over 256 KiB, more than 64 paths, a missing NUL terminator, an empty or duplicate record, a missing path or an extra path refuses.
- **LD4 immutable SHA, create-only.** The only push is `git --no-replace-objects push --porcelain --no-follow-tags --recurse-submodules=no --force-with-lease=refs/heads/<branch>: origin <sha>:refs/heads/<branch>`. No `-u`, no branch-name push, no tag or submodule push. Replaces:
  - git show 1ce100c4:FailSafe/extension/src/extension/governedCommit.ts | grep -nE "'push', '-u', 'origin'" -> 287:  const pushed = await git(['push', '-u', 'origin', req.branch], cwd);
- **LD5 remote proof after consent.** Before push: `git ls-remote --refs origin refs/heads/<base> refs/heads/<branch>` must return exactly one line whose ref name is exactly `refs/heads/<base>` (full-string equality, never a suffix match), equal to the approved base SHA, and no line whose ref name is exactly `refs/heads/<branch>`. Before the PR: the exact base line still equal and the exact branch line equal to the pushed SHA. `ls-remote` patterns match by tail, so lines whose ref name is not exactly one of the two requested names (for example `refs/heads/x/refs/heads/main`) are discarded after the full-name comparison and never count as the base or the branch. A malformed line, two lines with the same exact name, or output over 4 KiB refuses.
- **LD6 destination verified twice.** Before the `ls-remote` read and again before the push (and again before the PR), `remote get-url origin` must equal the approved fetch URL and `inspectPushBinding` must return the approved push URL. Evidence:
  - git show 1ce100c4:FailSafe/extension/src/extension/githubPushBinding.ts | grep -nE 'export async function inspectPushBinding' -> 18:export async function inspectPushBinding(
- **LD7 no egress before consent.** The scope reader runs only local commands: `remote get-url`, `remote get-url --push --all`, `check-ref-format`, `--no-replace-objects rev-parse --verify --quiet` of `refs/remotes/origin/<base>`, `HEAD` and `refs/heads/<branch>`. No `fetch`, `ls-remote` or `push` before `confirm` resolves.
- **LD8 consent names what leaves the machine.** The prompt adds: repository (`host/owner/repo`), base ref and full base SHA with the words "local tracking ref, verified against the remote after you approve; FailSafe does not fetch", the new branch, "pushes only the new commit, create-only", and per file its state, mode and 12-hex raw blob prefix (or `deleted`). When publication is not possible, the prompt says `Publication refused: <reason>. Yes commits locally only; nothing is pushed.` Reasons: tracking ref missing or not a full name; HEAD is not the base (local history not on the base, or unborn); target branch exists locally; destination unverifiable; invalid base or branch name; base equals branch.
- **LD9 no checkout fallback.** `checkout -b <branch>` failure is a `noop` refusal before staging; the `checkout <branch>` fallback is removed. Evidence:
  - git show 1ce100c4:FailSafe/extension/src/extension/governedCommit.ts | grep -nE "checkout', req.branch" -> 144:    const switched = await git(['checkout', req.branch], cwd);
- **LD10 refusal preserves work.** After the commit, any refusal returns `committed` (before push) or `pushed` (after push) with a warning and the bound `commitSha`. No reset, unstage, branch deletion or remote deletion.
- **LD11 scope is a value.** `PublicationScope` is an immutable record created before consent and passed unchanged to `commitPushOpenPr`; `commitPushOpenPr` re-validates every field (full 40/64-hex names, `check-ref-format`, `base !== branch`, `scope.branch === req.branch`, `scope.baseRef === req.base`) because a direct caller can construct one.
- **LD12 no spec delta.** This repository holds contracted integration behavior in `docs/architecture/integrations/governed-commit-pr.md` (checked by FX1003); no `qor/specs` corpus exists (`ls qor` -> `references`). Matches the #682 and #703 seals (`spec_fold: no deltas declared`).
- **LD13 the red baseline cannot reach production.** Only files under `FailSafe/extension/src/test/**` may define or read `FAILSAFE_PUBLICATION_BASELINE`, `guardUnderTest` or `baselineGuard`. `governedCommit.ts` imports `publishApprovedCommit` and `governedCommitFlow.ts` imports `readPublicationScope` with static `import { ... } from './governedCommitPublication'` statements; no production module selects a guard implementation, uses a dynamic `import()` or `require` for it, or reads `process.env` in `governedCommitPublication.ts`. Enforced by `publicationBaselineIsolation.test.cjs` (Phase 1).
- **LD14 (iteration 4) the pre-consent manifest never enters a submodule.** The `git status` in `snapshotExactSelection` gains `--ignore-submodules=all`, the same flag `statusPaths` already passes, so the superproject starts no child process inside any submodule before consent. The argv becomes exactly `[...guard, 'status', '--porcelain=v1', '-z', '--untracked-files=all', '--ignore-submodules=all', '--', ...selectors]`. No `-c` setting is added (the F2/F8 exact-value allowlist is unchanged except for this one status prefix). Fail-closed outcomes: a gitlink in the selection is excluded, never hashed or staged; a selection containing no other changed file refuses (directory: `directory selection has no verifiable changed files`; exact file inside a submodule: `selected file manifest is incomplete or duplicated`). Evidence (grep on 215f8dd9):
  - git show 215f8dd9:FailSafe/extension/src/extension/governedCommitSelection.ts | grep -nE "'status', '--porcelain=v1'" -> 132:    ...guard, 'status', '--porcelain=v1', '-z', '--untracked-files=all', '--',
  - git show 215f8dd9:FailSafe/extension/src/extension/governedCommit.ts | grep -nE "ignore-submodules=all" -> 318:  const res = await git([...guard, 'status', '--porcelain=v1', '-z', '--ignore-submodules=all', '--', '.'], cwd);
  - git show 215f8dd9:FailSafe/extension/src/test/shared/preConsentAllowlist.ts | grep -nE "'status'" -> 29:  ['status', '--porcelain=v1', '-z', '--untracked-files=all', '--'],
  - git show 215f8dd9:docs/architecture/integrations/governed-commit-pr.md | grep -c "filter drivers configured only in that submodule are not blanked" -> 1 (the residual this LD closes, already disclosed at line 136)
- **LD15 (iteration 5) every pre-consent command that reads the index disables fsmonitor.** The cached-mode lookup in the snapshot becomes `[...guard, 'ls-files', '--stage', '-z', '--', ':(literal)' + path]`, where `guard` is the same `preConsentGitOptions` result the status uses. The F2 allowlist gains a rule: any pre-consent argv whose stripped command starts with `status` or `ls-files` must carry `-c core.fsmonitor=false` among its stripped leading options, or it is a violation. A bare `ls-files` can no longer pass F2 the way this one did. Evidence (grep on d7877bbc):
  - git show d7877bbc:FailSafe/extension/src/extension/governedCommitSelection.ts | grep -nE "'ls-files', '--stage'" -> 216:      const cached = await git(['ls-files', '--stage', '-z', '--', ':(literal)' + path], cwd);
  - git show d7877bbc:FailSafe/extension/src/test/shared/preConsentAllowlist.ts | grep -nE "'ls-files', '--stage'" -> 33:  ['ls-files', '--stage', '-z', '--', ':(literal)*'],
  - git show d7877bbc:FailSafe/extension/src/test/extension/governedCommitSelection.test.ts | grep -n "Host-specific executable proof" -> 251:    if (process.platform === 'win32') return; // Host-specific executable proof requires installed Windows acceptance.
  The only fsmonitor regression skipped Windows, and the POSIX path never runs this lookup, so no test ever ran it with a hook configured.
- **LD16 (iteration 5) the approved mode is the mode `git add` will stage.** On every platform (iteration 6; audit #1085 V1), the cached index mode is used (tracked file: its index mode; untracked file: `100644`) when Git reports `core.filemode` false. Otherwise the observed executable bit is used. This is Git's own rule: with the executable bit not trusted, `git add` keeps an existing regular entry's mode and creates new entries as 100644; with it trusted, `git add` stages the stat bit. On Windows, neither Git for Windows' stat nor Node's `lstat` reports an executable bit for a regular file, so the observed bit is `100644`, which is what Git stages there with filemode true or unset. Measured on Git 2.55 Windows: after a content edit of a tracked 100755 file, `git add` stages `100644` with filemode `true`, `100644` unset, and `100755` with `false`. A default Windows `git init` or clone writes `core.filemode=false`, so default Windows repositories keep the cached-mode behavior they have at d7877bbc. If a platform ever reports a bit Git does not stage, the post-consent verifier refuses (fail-closed). The setting is read exactly once per snapshot: in `captureApprovedFiles`, after status parsing and before the first `lstat`, when the status listed at least one path (audit #1085 N3). The read is `[...guard, 'config', '--type=bool', '--get', 'core.filemode']`. The result is interpreted as follows:
  - exit 0 with `false` selects the cached mode;
  - exit 0 with `true`, exit 1 with empty output (unset; Git's default is true), or exit 0 with empty output (mock tolerance only; real Git always prints `true`/`false` on exit 0, audit #1085 N6) keep the observed bit;
  - anything else refuses `Git file mode could not be verified`: another exit code, any other text, or output over 16 bytes.

  Measured on Git 2.55: an invalid boolean (`core.filemode=maybe`) makes every Git command exit 128 (`bad boolean config value`), including the earlier `rev-parse --is-inside-work-tree`. Such a repository is therefore already refused (`not a verified Git worktree`) before this read; the read's own failure branch guards against runner errors and unexpected output. `core.filemode=2` reads `true`, and an empty value reads `false`.
  The observed bit is never a weaker choice. The post-consent verifier still refuses any staged mode that differs from the approved one, so no unapproved mode can be committed or published. Evidence: `governedCommit.ts:203` on d7877bbc (`staged executable mode differs from approved file`) and probes 13 and 13' (the config read starts no program).
- **LD17 (iteration 5) Razor split, behavior-preserving.** `snapshotExactSelection` spans lines 114-232 at d7877bbc (119 lines; AGENTS.md:19 sets 40). It becomes an orchestrator of at most 40 lines over named helpers, each at most 40 lines with nesting at most 3. Refusal texts are byte-identical. The order of Git calls and checks is unchanged apart from LD15 and LD16. Lines 1-107 (`preConsentGitOptions`, `safePath`, `requiresExactSelection`) do not move, so the FX1003 anchor `governedCommitSelection.ts:43-58` still resolves. Per-file capture moves to a new module, because 239 lines plus helper signatures and LD16 would exceed the 250-line file limit. Evidence: `git show d7877bbc:FailSafe/extension/src/extension/governedCommitSelection.ts | grep -nE "export async function snapshotExactSelection"` -> 114, closing `}` at 232; `wc -l` 239.
- **LD18 (iteration 7) the observed bit is the owner execute bit.** When LD16 keeps the observed bit (Git trusts the executable bit), the approved mode is `100755` exactly when the owner execute bit (`S_IXUSR`, `0o100`) is set, and `100644` otherwise. Group and other execute bits are ignored. This is the rule Git applies when it stages a regular file with `core.filemode` trusted (it canonicalizes permissions to 0755 or 0644 from the owner bit only). The change is one expression in `resolveApprovedMode`: `info.mode & 0o111` becomes `info.mode & 0o100`. Evidence:
  - git show 0c335c92:FailSafe/extension/src/extension/governedCommitSelectionFiles.ts | grep -nE "info.mode & 0o111" -> 136:  const observed: FileMode = info.mode & 0o111 ? '100755' : '100644';
  - git show a1105538 | grep -nE "^\+  const observed" -> 18:+  const observed: FileMode = info.mode & 0o100 ? '100755' : '100644';
  Before the fix a file at 0645, 0654 or 0655 with `core.filemode` true or unset is approved as `100755`, Git stages `100644`, and the post-consent verifier refuses after `checkout -b` and `git add` (LD10 limitation): a false refusal, never a wider publication. The fix removes the false refusal; the verifier still refuses any staged mode that differs from the approval. Windows is unaffected in production (Node `lstat` reports no execute bit for a regular file there), and default Windows repositories use the cached mode (LD16).
- **LD19 (iteration 8) Section 4 Razor for the governed-commit orchestration, behavior-preserving.** Relative to main 9c70ad92, `governedCommit.ts` must be at most 250 lines and every function in it and in any module split from it at most 40 lines with nesting at most 3 (AGENTS.md Section 4). The split is the owner's tested extraction `87c18f73` unchanged: staged-file parsing, index, scope and manifest verification and the branch/stage preparation move to a new `governedCommitStaging.ts`; `commitPushOpenPr` keeps the orchestration. No refusal text, Git argv, call order or result changes. Evidence:
  - git show 9c70ad92:FailSafe/extension/src/extension/governedCommit.ts | grep -nE "^export async function commitPushOpenPr" -> 83:export async function commitPushOpenPr(
  - git show ff607167:FailSafe/extension/src/extension/governedCommit.ts | grep -nE "^export async function commitPushOpenPr" -> 71:export async function commitPushOpenPr(
  - git show 87c18f73:FailSafe/extension/src/extension/governedCommit.ts | grep -nE "^export async function commitPushOpenPr" -> 72:export async function commitPushOpenPr(
  - git show 87c18f73:FailSafe/extension/src/extension/governedCommitStaging.ts | grep -nE "^export async function prepareCommit" -> 178:export async function prepareCommit(git: GitRunner, cwd: string, req: GovernedCommitRequest): Promise<{ prefix: string } | GovernedCommitResult> {
  The pre-image of `87c18f73` is byte-identical to this branch: `governedCommit.ts` at 87c18f73's parent and at ff607167 is blob d494940f79fac5eb16d30bb0a44d093a6d0de4e0, the blob the owner reconstructed and verified (review reply 4813335993). The result blobs are 32c8deaf0fcc1d24189a7c5cae235754dcfc02e1 (`governedCommit.ts`) and bf62daf54ab7d7798d37fe9299cde72dc80ed332 (`governedCommitStaging.ts`), the recovered candidate blobs (PR comment 7462614243).
  (iteration 9, audit #1179 V1) Equivalence is not proved by the suites: the Judge's single-mutant battery showed that removing `verifyManifest`, the raw re-hash, the manifest set check or the staged-mode check, dropping `--ignore-submodules=none` from the initial-index argv, or rewording a refusal text all leave the nine named suites at 125 passing. The in-repository proof is therefore the equivalence check E1-E3 in Phase 7, which fails on any such deviation; the suites are a regression guard only, and the owner's 69 scenario pairs are cited evidence, not re-run.
- **LD20 (iteration 11) Section 4 interpretation.** `docs/ARCHITECTURE_PLAN.md` Build and Verification Path item 4 states how a change meets the unchanged Razor limits, in the owner's words (Phase 8). The Judge rules on whether the amendment is minimal and correct.
- **LD21 (iteration 11) Razor remediation across the PR range, behavior-preserving.** Every unit this PR introduced over a limit or worsened is brought within the limits; the five nested ternaries are removed; unchanged inherited violations are disclosed and not refactored. Exactly the candidate patch (sha256 90575c41, patch id e940afa14248e537851049ab4e21dc889cb6dc70), proved by X1, X2, the test inventories and the differential tests (Phase 8).

## Phase 1: Publication guard module and real-Git guard tests

### Affected Files

- `FailSafe/extension/src/test/shared/publicationGitFixture.ts` - NEW. Isolated Git env (`GIT_CONFIG_NOSYSTEM=1`, empty `GIT_CONFIG_GLOBAL` file created in `suiteSetup`, removed in `suiteTeardown`, `GIT_TERMINAL_PROMPT=0`, fixed author/committer); disposable worktree plus local bare remote; `runner` (real Git); `githubShimRunner` that rewrites only the stdout of `remote get-url` and `remote get-url --push --all` from the bare-remote path to `https://github.com/acme/repo.git` (declared seam: `bindGitRemote` refuses file URLs; all object and ref traffic stays real); helpers `commitFile`, `remoteTree`, `remoteRefs`, `remoteTags`, `baselineGuard` (the red baseline defined below). At most 150 lines.
- `FailSafe/extension/src/test/extension/governedCommitPublication.guard.realGit.test.ts` - NEW. Cases L0, G1-G8. At most 250 lines.
- `FailSafe/extension/src/test/extension/governedCommitPublication.remote.realGit.test.ts` - NEW. Cases G9-G16. At most 250 lines.
- `FailSafe/extension/src/extension/governedCommitPublication.ts` - NEW (at most 250 lines, every function at most 40 lines, nesting at most 3).
- `FailSafe/extension/src/test/shared/publicationBaselineIsolation.test.cjs` - NEW (`test:node`, at most 120 lines). LD13 check, described under Unit Tests.
- `FailSafe/extension/src/extension/governedCommit.ts` - `redactUrlCredentials` and `compareUrl` move out; `export { redactUrlCredentials } from './governedCommitPublication';` replaces the definition (no behavior change in Phase 1).

### Changes

`governedCommitPublication.ts` exports:

```ts
export interface PublicationScope {
  readonly remoteUrl: string; readonly pushUrl: string; readonly repository: string;
  readonly baseRef: string; readonly baseSha: string; readonly branch: string;
}
export type ScopeCheck = { ok: true } | { ok: false; reason: string };
export function validScopeShape(scope: PublicationScope, branch: string, base: string): ScopeCheck;
export async function verifyPublishableCommit(git: GitRunner, cwd: string, scope: PublicationScope, sha: string, repoPaths: string[]): Promise<ScopeCheck>;
export async function verifyRemoteRefs(git: GitRunner, cwd: string, scope: PublicationScope, branchSha: string | null): Promise<ScopeCheck>;
export async function verifyDestination(git: GitRunner, cwd: string, scope: PublicationScope, apiBaseUrl?: string): Promise<ScopeCheck>;
export async function pushCreateOnly(git: GitRunner, cwd: string, scope: PublicationScope, sha: string): Promise<ScopeCheck>;
```

- `validScopeShape`: LD11 checks; `check-ref-format` is called by the async callers, not here (pure).
- `verifyPublishableCommit`: `cat-file -t` equals `commit`; LD2 header parse stops at the first blank line; LD3 path-set equality; duplicates in `repoPaths` refuse.
- `verifyRemoteRefs`: LD5 parse of `<40|64 hex>\t<ref>` lines; `branchSha === null` means the branch must be absent.
- `verifyDestination`: LD6.
- `pushCreateOnly`: LD4; success only on exit 0. Stderr is passed through `redactUrlCredentials` before any warning.
- Import direction is one-way: `governedCommitPublication.ts` imports only types from `governedCommit.ts` (`import type`), as `governedCommitSelection.ts` already does. `redactUrlCredentials` and `compareUrl` move from `governedCommit.ts` into `governedCommitPublication.ts`; `governedCommit.ts` re-exports `redactUrlCredentials` so `governedCommitFlow.ts` and `src/test/extension/governedCommit.test.ts` keep their import path.
- The module spells no `-c` or `-m` argument (keeps the `no-bare-exec` T12 R2 allowlist unchanged) and calls Git only through the injected `GitRunner` (no new `no-bare-git` site).

### Unit Tests

`governedCommitPublication.guard.realGit.test.ts` (L0, G1-G8) and `governedCommitPublication.remote.realGit.test.ts` (G9-G16): real Git, local bare remote, no network. Each case asserts the guard's return value and the bare remote's resulting refs and trees:

- L0 leak reproduction: a fresh branch from a HEAD carrying an unpublished commit; the OLD sequence `push -u origin <branch>` publishes `outside-approval.txt` (remote tree contains it). Then the same fixture through `verifyPublishableCommit` returns `ok: false` naming the parent.
- G1 unpublished ancestor: refuses; no remote branch created.
- G2 extra path: a single-parent commit on the base that adds an unapproved file refuses with `unapproved path`.
- G3 branch tip movement: after the check, local `refs/heads/<branch>` is moved to another commit; `pushCreateOnly` publishes the approved SHA and the remote branch equals it, not the moved tip.
- G4 existing remote branch: `verifyRemoteRefs(..., null)` refuses; remote branch unchanged.
- G5 concurrent branch creation: the branch is created on the remote, pointing at the base SHA (an ancestor of the approved commit), between `verifyRemoteRefs` and `pushCreateOnly`; push refuses (stale info); the remote branch keeps the base SHA.
- G6 remote base drift: remote base advanced after scope creation; `verifyRemoteRefs` refuses.
- G7 post-push drift: base advanced or branch moved after push; `verifyRemoteRefs(..., sha)` refuses.
- G8 followTags: `push.followTags=true` and an annotated tag on the commit; `pushCreateOnly` returns `ok: true`, the remote branch equals the approved SHA, and the remote has 0 tags.
- G9 nested workspace: workspace `docs/`; approved `a.md` maps to `docs/a.md`; accepted; remote base-relative diff is exactly `docs/a.md`.
- G10 invalid or duplicate approvals: duplicate path, empty path and a path absent from the commit each refuse.
- G11 replacement refs: `refs/replace/<sha>` replacement whose parent equals the base; refuses (the real parent is read).
- G12 mirror config: `remote.origin.mirror=true`; push fails closed; nothing published.
- G13 concurrent same-SHA creation: the remote branch already equals the approved SHA when pushing; no overwrite; the result does not claim exclusive creation (the remote branch equals the SHA; `verifyRemoteRefs(..., null)` refused it beforehand).
- G14 clean-base positive control: accepted; remote branch equals the SHA; base-relative diff equals the approved set.
- G15 destination changed: `remote.origin.pushurl` changed after scope creation; `verifyDestination` refuses before any `ls-remote` or push (via the shim runner's call log).
- G16 full ref names (audit N3): the remote holds a decoy `refs/heads/x/refs/heads/main` at another SHA. (a) With the exact `refs/heads/main` deleted in the bare repository itself (`git -C <bare> update-ref -d refs/heads/main`; a push deletion is refused by `receive.denyDeleteCurrent`, audit #980 N1), `verifyRemoteRefs(..., null)` refuses (the decoy is not the base). (b) With both present, it accepts and compares only the exact `refs/heads/main` line. (c) A decoy `refs/heads/x/refs/heads/<branch>` does not count as an existing branch: `verifyRemoteRefs(..., null)` accepts.

**Red baseline (D4).** The test files are written and run before the module exists, against `baselineGuard` in `publicationGitFixture.ts`, which implements the five exports as follows:

- `validScopeShape`, `verifyPublishableCommit`, `verifyRemoteRefs`, `verifyDestination`: return `{ ok: true }` and run no Git command (no check exists at 1ce100c4).
- `pushCreateOnly`: the 1ce100c4 push, `git push -u origin <scope.branch>` (the branch name, not the SHA), returning `{ ok: true }` on exit 0, else `{ ok: false }`.

Both guard suites obtain the five functions from `guardUnderTest()` in the fixture, which returns `baselineGuard` when `process.env.FAILSAFE_PUBLICATION_BASELINE === '1'` and the real module otherwise. The same test bodies therefore run against the baseline and against the module, unchanged. The guard suites, the fixture and the module import nothing from `vscode`, so they run under plain Mocha.

The baseline run is restricted to plain Mocha in one process, where a process-local variable demonstrably applies; it is never run through `vscode-test`, and no user, system or registry environment is changed. From `FailSafe/extension`, after `npm run compile`, in Git Bash (the `VAR=value command` prefix sets the variable for that one process only):

- baseline: `FAILSAFE_PUBLICATION_BASELINE=1 npx mocha --ui tdd --timeout 60000 out/test/extension/governedCommitPublication.guard.realGit.test.js out/test/extension/governedCommitPublication.remote.realGit.test.js` (expected: exit non-zero, failures exactly the red rows below);
- module, same runner: `npx mocha --ui tdd --timeout 60000 out/test/extension/governedCommitPublication.guard.realGit.test.js out/test/extension/governedCommitPublication.remote.realGit.test.js` (expected: exit 0);
- `npm test` runs the same suites in the extension host against the module only.

Each guard suite starts with a selector check: without the variable, `guardUnderTest().pushCreateOnly` is the module's exported `pushCreateOnly` (`assert.strictEqual`), so a fixture that silently returned the baseline would fail the normal run; with the variable, the check asserts the baseline was selected, so the baseline run cannot be vacuous. Expected results, measured or derived from the probes in the research brief F2 and this iteration's scratch probe (Git 2.55.0.windows.3):

| Case | Baseline | Module | Why the baseline result |
|---|---|---|---|
| L0 | red | green | old sequence leaks (characterization part passes on both); `verifyPublishableCommit` baseline returns ok, test demands refusal |
| G1 | red | green | baseline accepts an unpublished ancestor |
| G2 | red | green | baseline accepts the extra path |
| G3 | red | green | baseline pushes the branch name, so the remote gets the moved tip, not the approved SHA |
| G4 | red | green | baseline `verifyRemoteRefs` accepts an existing remote branch |
| G5 | red | green | baseline branch push fast-forwards the competing base-SHA branch (probe: remote branch overwritten to the approved SHA) |
| G6 | red | green | baseline accepts a moved base |
| G7 | red | green | baseline accepts post-push drift |
| G8 | red | green | baseline push with `push.followTags=true` publishes the annotated tag (probe: tag present); branch-equals-SHA part passes on both |
| G9 | green | green | positive control (nested workspace accepted, exact path) |
| G10 | red | green | baseline accepts duplicate, empty and absent paths |
| G11 | red | green | baseline accepts the replacement parent |
| G12 | green | green | characterization: Git itself refuses `--mirror` with any refspec (probe rc 128), so the old push also fails closed; kept to pin that the new push stays fail-closed |
| G13 | red | green | baseline `verifyRemoteRefs(..., null)` accepts the pre-existing same-SHA branch; remote-equals-SHA part passes on both |
| G14 | green | green | positive control |
| G15 | red | green | baseline `verifyDestination` accepts a changed push URL |
| G16 | red | green | (a) baseline accepts with no exact base; (b) and (c) pass on both |

The implement report records the observed baseline and module result per case; any case whose observed baseline differs from this table is reported as a deviation, not re-labelled.

`publicationBaselineIsolation.test.cjs` (`node:test`, run by `npm run test:node`) exports `scanBaselineNames(srcRoot, bundlePath)` and asserts:

- I1 source: no file under `FailSafe/extension/src` outside `src/test/` contains `FAILSAFE_PUBLICATION_BASELINE`, `guardUnderTest` or `baselineGuard` (zero hits listed by path:line).
- I2 bundle: `dist/extension/main.js` exists (a missing bundle fails, it does not skip, as `src/test/scripts/bundleDeps.test.cjs` does) and contains none of the three names.
- I3 static wiring: `governedCommit.ts` and `governedCommitFlow.ts` each contain a static `from './governedCommitPublication'` import naming `publishApprovedCommit` and `readPublicationScope` respectively; neither contains `import(` or `require(` naming `governedCommitPublication`; `governedCommitPublication.ts` contains no `process.env`.
- I4 red proof, source: copies `src/extension/governedCommit.ts` into a temp tree `<tmp>/src/extension/` (with an empty `<tmp>/src/test/`), appends `// guardUnderTest`, and asserts `scanBaselineNames` reports exactly that file; the same copy placed under `<tmp>/src/test/` reports nothing.
- I5 red proof, bundle: copies `dist/extension/main.js` to a temp file, appends `FAILSAFE_PUBLICATION_BASELINE`, and asserts the scan reports it.
- I6 red proof, wiring: a temp copy of `governedCommitFlow.ts` with the static import replaced by `require('./governedCommitPublication')` fails I3.

Temp trees are created with `fs.mkdtempSync` and removed in `after`. The real tree is never modified.

## Phase 2: Integration into commitPushOpenPr and the consent flow

### Affected Files

Test files (sizes measured at 1ce100c4 with `wc -l`; "no growth" means the file is not longer than that count after Phase 2):

- `FailSafe/extension/src/test/extension/governedCommitPublication.flow.realGit.test.ts` - NEW. F1-F8 below. At most 250 lines.
- `FailSafe/extension/src/test/shared/preConsentAllowlist.ts` - NEW. `preConsentViolations(log)` and the recording runner used by F2 and F8. At most 120 lines.
- `FailSafe/extension/src/test/shared/governedCommitApprovalFixture.ts` (60) - answers the new Git commands from fixture state: `check-ref-format`, `rev-parse` of `refs/remotes/origin/main`, `HEAD`, `refs/heads/<branch>`, `cat-file -t|commit`, `diff-tree`, `ls-remote`, the LD4 push; builds a default `approvedPublication` scope so the mock suites below do not grow. At most 150 lines.
- `FailSafe/extension/src/test/extension/governedCommit.test.ts` (285, over 250) - push assertions move to the LD4 argv; the `push failed` and redaction cases keep their intent. No growth (at most 285).
- `FailSafe/extension/src/test/extension/governedCommitLink.test.ts` (455, over 250) - fakes take the fixture scope; the link offer still receives the bound SHA. No growth (at most 455).
- `FailSafe/extension/src/test/integrations/github-checks/github-token-egress.test.ts` (425, over 250) - PR egress cases take the fixture scope and the LD5 fakes. No growth (at most 425).
- `FailSafe/extension/src/test/integrations/credentials/credentialConsumers.test.ts` (351, over 250) - flow fakes answer the new local commands through the fixture. No growth (at most 351).
- `FailSafe/extension/src/test/extension/governedCommitSelection.test.ts` (428, over 250) - its direct `commitPushOpenPr` and `runGovernedCommitFlow` calls (lines 33-424) commit locally with no origin; under LD1 they keep their results (`committed` or `noop`); prompt assertions are unanchored substrings that LD8 keeps; any call that expects `pushed` or `pr` takes the fixture scope. Intent unchanged. No growth (at most 428).
- `FailSafe/extension/src/test/extension/governedCommitDiscovery.test.ts` (174) - D5 at line 170 asserts an end-anchored regex `Exact changed files to commit \(2\):\n • a\.md\n • b\.md$`. LD8 renders each file as `path (XY, mode, blob <12 hex>)` and appends the scope label, so the assertion changes to: the prompt contains `Exact changed files to commit (2):`, then exactly two file lines in order, ` • a.md (??, 100644, blob <first 12 hex of git hash-object --no-filters a.md>)` and the same for `b.md`, and no third file line. The test keeps its intent (a file-only selection names exactly its files before consent) and its commit assertion. At most 250 lines.
- `FailSafe/extension/src/test/extension/governedCommitPreEgress.security.test.ts` (247) - updated to the fixture scope only; the direct-caller case lives in F6, not here. At most 250 lines.
- `FailSafe/extension/src/test/extension/githubPushBinding.security.test.ts` (193) - the `requireExactRemoteApproval` / `approvedRemoteUrl` / `approvedPushUrl` cases (lines 103-104, 129-130) move to `approvedPublication`. At most 250 lines.
- `FailSafe/extension/src/test/extension/governedCommitFlow.test.ts` (247) - prompt text assertions for LD8; B311 cases keep their caps. At most 250 lines.
- `FailSafe/extension/src/test/extension-arch/delivery-assessment.extensionHost.test.ts` - no change expected (no origin, commit stays local); listed because it runs `runGovernedCommitFlow` with the production runner (339 lines; unchanged).
- Exception policy: if keeping a listed over-250 file at its count is impossible without dropping an assertion, the growth is named per file, with line counts, in the implement report as an exception for audit; no silent growth.
- Every added or changed test body is at most 40 lines; `suite()` registration callbacks are measured and disclosed, as in #703.

Contract files whose FX1003 anchors Phase 2 moves (updated in the same commit as the move so FX1003 never sees a dangling anchor):

- `docs/architecture/integrations/github-checks.md` - line 12 cites `FailSafe/extension/src/extension/governedCommit.ts:309` (`const pr = await createPullRequest(`); it moves to the `createPullRequest` call in `governedCommitPublication.ts` with the new `path:line`; the sentence keeps its meaning (used only by the governed commit flow).
- `docs/architecture/INTEGRATION_PORTFOLIO.md` - line 197 cites `governedCommit.ts:293` (`!deps.token.trim()`); it moves to the no-token check in `governedCommitPublication.ts`; meaning unchanged (no token means push only, no PR).
- `docs/architecture/integrations/governed-commit-pr.md` - line 35 and every other anchor into the moved lines of `governedCommit.ts` (Phase 3 rewrites the prose; Phase 2 keeps the anchors resolving).

Source files:

- `FailSafe/extension/src/extension/governedCommitPublication.ts` - adds `readPublicationScope` and `publishApprovedCommit`.
- `FailSafe/extension/src/extension/governedCommit.ts` - request and deps changes; tail replaced; fallback removed.
- `FailSafe/extension/src/extension/governedCommitFlow.ts` - scope before consent; prompt text; `githubDestinationNote` removed.
- `FailSafe/extension/src/extension/bootstrapServers.ts` - exempt: calls `runGovernedCommitFlow` with unchanged deps (no `base`, defaults to `main`).

### Changes

`governedCommitPublication.ts` adds:

```ts
export type ScopeRead = { label: string; scope?: PublicationScope };
export async function readPublicationScope(git: GitRunner, cwd: string, want: { branch: string; base: string; apiBaseUrl?: string; prTokenConfigured: boolean }): Promise<ScopeRead>;
export async function publishApprovedCommit(input: {
  git: GitRunner; cwd: string; req: GovernedCommitRequest; deps: GovernedCommitDeps;
  sha: string; commit: string; prefix: string;
}): Promise<GovernedCommitResult>;
```

- `readPublicationScope` (LD7, LD8): destination via `inspectPushBinding`; names via `check-ref-format refs/heads/<name>`; base SHA from `--no-replace-objects rev-parse --verify --quiet refs/remotes/origin/<base>` (full name); HEAD must equal it; `refs/heads/<branch>` must not exist. Returns the LD8 label, with `scope` only when every check passes. The authenticated PR API origin line is kept when `prTokenConfigured`.
- `publishApprovedCommit` (LD1, LD5, LD6, LD10), split so each function is at most 40 lines: scope and manifest present, else local; `validScopeShape`; `verifyPublishableCommit` with `approvedFiles` mapped through `prefix`; `verifyDestination`; `verifyRemoteRefs(null)`; `verifyDestination`; `pushCreateOnly`; no token -> `pushed` with compare URL; `verifyDestination`; `verifyRemoteRefs(sha)`; `createPullRequest` with `head: scope.branch`, `base: scope.baseRef`.

`governedCommit.ts`:
- `GovernedCommitRequest` gains `approvedPublication?: PublicationScope`.
- `GovernedCommitDeps` loses `requireExactRemoteApproval`, `approvedRemoteUrl`, `approvedPushUrl` (subsumed by the scope).
- LD9: lines 142-148 become a single `checkout -b` with `noop` refusal `target branch already exists or checkout failed; no changes committed or pushed`.
- Lines 263-316 become `return publishApprovedCommit({ git, cwd, req, deps, sha: bound.sha, commit, prefix })` with `commitSha` set by the callee.
- Razor targets: file at most 365 lines; `commitPushOpenPr` at most 185 lines (from 407 and 227). No new logic is added to `commitPushOpenPr`.

`governedCommitFlow.ts`:
- Compute `branch` once before consent from a single `deps.now()` stamp; `readPublicationScope` replaces `githubDestinationNote`; the prompt appends `scope.label`.
- `exactFileDisplay` takes `ApprovedFile[]` and renders `path (XY, mode, blob <12 hex>|deleted)`; the 8192-character cap stays.
- `commitPushOpenPr` receives `approvedPublication: read.scope`.
- `runGovernedCommitFlow` (47-92, 46 lines at 1ce100c4) goes to at most 40 lines: the post-consent manifest recheck moves to `recheckSelection(deps, selection, changedPaths)` and the link offer to `offerLink(deps, result, action, changedPaths)`, each at most 15 lines; the added scope read is one statement and the branch hoist replaces the existing `branch` line.
- File at most 215 lines.

### Unit Tests

`governedCommitPublication.flow.realGit.test.ts` (real Git through `runGovernedCommitFlow` and `commitPushOpenPr`, shim runner, fake `post`, no network):

- F1 end-to-end positive: prompt names `github.com/acme/repo`, `main`, the full base SHA, the branch, each file with blob prefix; Yes yields step `pr`; the fake `post` body has `head` = branch and `base` = `main`; remote branch equals `commitSha`.
- F2 no egress before consent, allowlist: every Git argv recorded before `confirm` resolves is checked by `preConsentViolations(log)` (`src/test/shared/preConsentAllowlist.ts`), and any violation fails the test. The recording runner keeps argv and stdout. The matcher derives the driver set D from the stdout of the same run's `config -z --name-only --get-regexp ^filter\.` (NUL-separated `filter.<driver>.<key>` names). It strips only these leading global options: `--no-optional-locks`, `--no-replace-objects`, and `-c` pairs whose value is exactly one of `core.fsmonitor=false`, `filter.<d>.clean=`, `filter.<d>.process=`, `filter.<d>.required=false` with `<d>` in D. Any other `-c` before consent (another key, another value such as `core.fsmonitor=<program>` or `filter.<d>.clean=<command>`, or a driver not in D) is a violation. After stripping, the remaining argv must start with one of these exact prefixes:
  - discovery and snapshot (existing, `governedCommitSelection.ts`): `config -z --name-only --get-regexp ^filter\.`; `rev-parse --is-inside-work-tree`; `rev-parse --show-prefix`; `status --porcelain=v1 -z --untracked-files=all --`; `ls-files -z -- :(literal)`; `ls-files --stage -z -- :(literal)`; `hash-object --no-filters --`;
  - LD7 scope reader: `remote get-url origin`; `remote get-url --push --all origin`; `check-ref-format refs/heads/`; `rev-parse --verify --quiet refs/remotes/origin/`; `rev-parse --verify --quiet HEAD`; `rev-parse --verify --quiet refs/heads/`.
  The test also asserts each allowlisted prefix that the run should use was seen (so an empty log cannot pass). On No, the full call log additionally contains no `fetch`, `ls-remote`, `push`, `remote show`, `remote update` or `remote set-head` (denylist kept), and the bare remote's refs are unchanged.
- F3 local history not on base: HEAD carries an unpublished commit; prompt says `Publication refused` and `commits locally only`; Yes yields `committed` with the bound SHA; remote has no new branch.
- F4 missing tracking ref: no `refs/remotes/origin/main`; prompt refuses publication; no `fetch` is attempted; commit stays local.
- F5 existing local branch: `refs/heads/<branch>` exists; prompt refuses publication; after Yes, `commitPushOpenPr` refuses at checkout with `noop`, index and HEAD unchanged.
- F6 direct-caller bypass: `commitPushOpenPr` with `approvedFiles` but no `approvedPublication`, and with a forged scope whose `baseSha` differs from the commit parent; both yield `committed`, no push in the call log.
- F8 allowlist matcher catches program-running options (V2 regression proof): `preConsentViolations` returns a violation for each synthetic pre-consent log: (a) `-c core.fsmonitor=/tmp/x status --porcelain=v1 -z --untracked-files=all --`; (b) `-c filter.evil.clean=/tmp/x status ...` where the run's config output names driver `evil`; (c) `-c filter.other.clean= status ...` where `other` is not in the run's config output; (d) `-c core.hooksPath=/tmp ls-files -z -- :(literal)a.md`; (e) `remote show origin`. It returns none for the recorded F2 log. F8 is red against the iteration-2 matcher (key-only stripping accepts (a), (b) and (d)).
- F7 original leak through the product: the L0 fixture driven through `commitPushOpenPr` with a scope naming the remote base; result `committed` naming the parent; the remote has no branch and no `outside-approval.txt`.

Mock-suite updates keep each test's original assertion intent; no security check is relaxed to obtain green.

## Phase 3: Contract, inventory, reconciliation and qualification

### Affected Files

- `docs/architecture/integrations/governed-commit-pr.md` - line 35 and the push/egress paragraphs describe LD4-LD8 with `path:line` source anchors into `governedCommitPublication.ts`; residuals (limitations above, including the ref-decoy refusal and the program-running transport configuration) stated.
- `.agent/staging/AUDIT_REPORT.md`, `.qor/session/current` - merge resolution only (rules below).
- `docs/FEATURE_INDEX.md` - FX885 row: publication scope, new tests and residuals.
- `docs/GOVERNANCE_INDEX.md` - Last Reviewed line at seal.
- `docs/META_LEDGER.md`, `docs/SHADOW_GENOME.md` - re-chained branch-local entries after the merge.
- `.failsafe/governance/evidence/issue-723/LEDGER-RECHAIN.md` and `.failsafe/governance/evidence/issue-723/branch-local/*.appended` - NEW, re-chain record.

### Changes

1. After audit PASS, in the implement phase, before source edits: `git merge origin/main` into the branch (two-parent merge, no rebase or squash). Research F4 measured a clean merge at 1ce100c4 only; this cycle's own records conflict. Measured at the iteration-2 base (head d0e1501e against origin/main ad94b9dd, `git merge-tree --write-tree --name-only`): CONFLICT in `.agent/staging/AUDIT_REPORT.md`, `.qor/session/current`, `docs/GOVERNANCE_INDEX.md`, `docs/META_LEDGER.md`, `docs/SHADOW_GENOME.md`; no source, test or contract file conflicts. Resolution rule per file (the implementer re-measures at the actual merge and applies the same rules to any later record conflict; a conflict in any source, test or contract file stops the merge for a plan amendment):
   - `docs/META_LEDGER.md`: take origin/main's file, then re-append this cycle's branch-local entries (#976 onward: research, plan, audits) after main's last entry, changing only number, Previous Hash and Chain Hash, as in `a1922f6b` and `.failsafe/governance/evidence/issue-660/LEDGER-RECHAIN-R2.md`.
   - `docs/SHADOW_GENOME.md`: take origin/main's file, then re-append Failure Entries #337 onward after main's last Failure Entry, changing only the number and cited ledger numbers.
   - `docs/GOVERNANCE_INDEX.md`: union, nothing dropped. Keep every `**Last Reviewed**` line from both sides, newest date first (this cycle's 2026-12-03 lines above main's 2026-12-02 lines); keep main's body changes and this branch's Tier 3 `research-brief` row; update ledger numbers cited in this cycle's lines to their re-chained numbers.
   - `.qor/session/current`: take the branch value (`2026-12-03T1651-b6fe26`, the active unsealed session); main's value names the sealed #682 session, whose gates stay in `.qor/gates/`.
   - `.agent/staging/AUDIT_REPORT.md` (a rolling copy of the latest audit): take the branch version (this cycle's latest audit); main's #682 copy is preserved in main's history and in `.failsafe/governance/evidence/issue-682/AUDIT-PLAN-iter2.md`.
   If `origin/main` moves again before the push, repeat as round 2 in the same `LEDGER-RECHAIN.md`.
2. Implement Phases 1-2 test-first; update the contract and FX885.
3. Local validation gate (CI Commands below) on this host, all green, before any push. Record exact counts.
4. Confirm `origin/fix/719-preconsent-discovery` is still `1ce100c4a361563c0fb66004eaa1434bf3dd02c6` (or re-merge), then one push: `git push origin HEAD:fix/719-preconsent-discovery` from the local branch `pr723/fix-719-publication-scope` (fast-forward; no force).
5. Exact-head CI on the pushed SHA, inspected per job; re-run a failed workflow at most once, then reproduce locally. PR stays draft.
6. Request `@codex review` on the PR; answer every thread with evidence or a fix (a fix means a new local gate run and one push).
7. `/qor-substantiate` seal by an independent Judge.
8. Closure, evidence-backed, only after merge: #715 closes only if O1-O3 are met, citing the merged SHA, the L0/G1-G16/F1-F8/I1-I6 test names and the CI job; otherwise a status comment and #715 stays open. #476 stays open with a comment that the publication-scope and repository identity slices merged and the verified SHIELD publisher remains unwired. #719 is a closed, superseded pull request; it gets a pointer comment only.

### Unit Tests

- `FailSafe/extension/src/test/docs/integration-contracts.test.cjs` - FX1003 verifies every new `path:line` anchor in `governed-commit-pr.md` resolves to the cited source text.

## Phase 4 (iteration 4): submodule-inert pre-consent manifest (Codex P1 4791182643)

Phases 1-3 are implemented and sealed (#1063-#1065). Phase 4 is the only work this iteration authorizes. It runs on the local branch `pr723/fix-719-publication-scope` from 215f8dd9; no merge of main is required (no source, test or contract conflict is expected; any conflict stops for a plan amendment, Phase 3 rules apply to records).

### Finding verification (performed by this plan, not assumed)

Host Git `git version 2.55.0.windows.3` (the reviewer used 2.43). Disposable fixture: a source repository with `a.txt` and a committed `.gitattributes` `* filter=evil`; a superproject that adds it as submodule `sub` with a command-scoped `-c protocol.file.allow=always`; the clean driver `filter.evil.clean` (appends to a marker file, then `cat`) written only to the submodule's own config `super/.git/modules/sub/config`. The superproject's `config -z --name-only --get-regexp ^filter\.` exits 1 with empty output, so `preConsentGitOptions` returns only `--no-optional-locks -c core.fsmonitor=false` and blanks nothing. Before each probe `sub/a.txt` is touched (same content, newer mtime), so any status inside the submodule must re-read the file through its clean filter. Script and redacted output: `.failsafe/governance/evidence/issue-723/plan-iter4/submodule-filter-repro.sh` and `submodule-filter-repro.log`.

| Probe | Marker | Result |
|---|---|---|
| A: the 215f8dd9 argv, selector `:(literal)sub/` | created (filter ran twice) | rc 0, empty output |
| B: same, selector `:(literal)./` (directory containing the submodule) | created | rc 0 |
| C: same, selector `:(literal)sub/a.txt` (path inside the submodule) | none | rc 0, empty (pathspec does not match the gitlink) |
| D, E: A and B with `--ignore-submodules=all` | none | rc 0 |
| F: A with `--ignore-submodules=dirty` | none | rc 0 (moved gitlink still reported) |
| G: A with `--ignore-submodules=untracked` | created | insufficient |
| H: D plus `-c submodule.recurse=true -c status.submoduleSummary=true -c diff.submodule=diff` | none | the flag holds against these settings |
| I: E plus `-c submodule.sub.ignore=none` | none | the command-line flag outranks per-submodule config and `.gitmodules` |
| R: A without the flag but `-c diff.ignoreSubmodules=all` | none | status honors it, but it is redundant with the flag and would widen the `-c` allowlist |
| S: submodule HEAD moved (gitlink changed), 215f8dd9 argv | created | ` M sub`; the existing refusal comes after the program ran |
| T: S with `--ignore-submodules=all` | none | gitlink not reported (excluded) |
| U: untracked nested repository (not a submodule) with its own clean driver | none | ` ?? nested/`, later refused as not a regular file |

`GIT_TRACE=1` on A shows `run_command: cd sub; unset GIT_PREFIX; GIT_DIR=.git git status --porcelain=2` followed by `run_command` of the driver; with `--ignore-submodules=all` no child command is started at all. Command-line `-c` settings travel to that child through `GIT_CONFIG_PARAMETERS`, which is why `core.fsmonitor=false` and the blanked superproject drivers already held there; only driver names defined solely in the submodule escaped.

Unit-level red proof: `.failsafe/governance/evidence/issue-723/plan-iter4/snapshot-unit-probe.cjs` calls the compiled `snapshotExactSelection` (out/ built from source unchanged since 9afcac2f, identical at 215f8dd9; 0 occurrences of `ignore-submodules`) on a superproject with submodule `vendor/sub`, its local driver, and a new `vendor/new.txt` (`snapshot-unit-probe.log`): `vendor` and `vendor/` return `ok: true` listing only `vendor/new.txt` with the marker created; `vendor/sub` returns `ok: true` with no files and the marker created; `vendor/sub/a.txt` creates no marker. With a moved gitlink, `sub` and `sub/` refuse `status includes a file outside the selection` after the marker was created. **Verdict: the finding is confirmed on Git 2.55**; the contract had already disclosed it as a residual (LD14 evidence).

### Sweep of every Git invocation before consent

Pre-consent callers: `runGovernedCommitFlow` (via `prepareDirectorySelection` / `prepareExactFileSelection`, `readPublicationScope`) and the offer path in `bootstrapServers.ts` (`statusPaths`). `describeAffectedArchitecture` runs no Git (its header: "Nothing here runs git").

| # | Invocation (site at 215f8dd9) | Submodule path? | Disposition |
|---|---|---|---|
| 1 | `config -z --name-only --get-regexp ^filter\.` (`preConsentGitOptions`, selection:46) | reads superproject config files only; starts nothing (probe Q) | keep |
| 2 | `-c core.fsmonitor=false ls-files -z -- :(literal)<p>` (`requiresExactSelection`, selection:99; only for a missing path) | index read; no refresh, no filter, no child; `submodule.recurse` does not apply to ls-files (git-config docs; probes J, L) | keep |
| 3 | `rev-parse --is-inside-work-tree` (selection:119) | no pathspec, no child (probe M) | keep |
| 4 | `rev-parse --show-prefix` (selection:121) | same (probe N) | keep |
| 5 | `[guard] status --porcelain=v1 -z --untracked-files=all -- <selectors>` (selection:131-134) | **enters an initialized submodule matched by a selector and runs its own filters (probes A, B, S)** | **fix: LD14 `--ignore-submodules=all`** |
| 6 | `hash-object --no-filters -- <path>` (selection:200) | reached only after `lstat` proves a regular file inside the workspace; a gitlink is a directory and is refused first (selection:186); a file inside a submodule is never listed by the superproject status (probe C); `--no-filters` runs no driver (probe O; on a gitlink directory rc 128, probe P) | keep |
| 7 | `ls-files --stage -z -- :(literal)<path>` (selection:215, win32 mode) | index read of a path already proven a regular file (probe K shows a gitlink reads as mode 160000 without a child; the mode regex refuses 160000 anyway) | keep |
| 8 | `[guard] rev-parse --show-prefix` and `[guard] status --porcelain=v1 -z --ignore-submodules=all -- .` (`statusPaths`, governedCommit:315, 318) | already submodule-inert | keep; Phase 4 aligns #5 with it |
| 9 | `remote get-url origin` (publication:173) | config read | keep |
| 10 | `remote get-url --push --all origin` (`inspectPushBinding`, githubPushBinding:28) | config read | keep |
| 11 | `check-ref-format refs/heads/<name>` x2 (publication:159) | string check | keep |
| 12 | `--no-replace-objects rev-parse --verify --quiet` of `refs/remotes/origin/<base>`, `HEAD`, `refs/heads/<branch>` (publication:151, 185) | ref reads | keep |
| - | `hash-object --path=`, `diff` (any form), `status.submoduleSummary`, `diff.submodule=diff` | no `--path` hash and no `diff` runs before consent (`hash-object --path` is post-consent at governedCommit:215; the diffs at governedCommit:114, 134, 159 and publication:87 are post-consent); `status.submoduleSummary` only affects long-format status and is suppressed by `--ignore-submodules=all` (probe H) | ruled out |
| - | `-c submodule.recurse=false`, `-c diff.ignoreSubmodules=all` | status does not consult `submodule.recurse` (git-config docs list; probe H with it set to true); `diff.ignoreSubmodules` is outranked by the command-line flag (probe I); adding either would widen the F2 exact-value `-c` allowlist for no effect | rejected |
| - | `--ignore-submodules=dirty` instead of `all` | prevents the child (probe F) but still resolves submodule refs in-process to report moved gitlinks; `all` touches nothing in the submodule and matches `statusPaths` | rejected |

Post-consent commands (`commitPushOpenPr`, `recheckSelection`) are outside this boundary; `recheckSelection` reuses `snapshotExactSelection` and inherits LD14.

### Affected Files

- `FailSafe/extension/src/extension/governedCommitSelection.ts` (238 lines) - line 132 gains `'--ignore-submodules=all',` before `'--'`; the comment above the call (lines 127-128) names submodules. Line count at most 240; no function grows past 40 lines (`snapshotExactSelection` is a pre-existing long function: measured and disclosed in the implement report, growth at most 1 line).
- `FailSafe/extension/src/test/extension/governedCommitDiscovery.test.ts` (175) - new helper `addSubmoduleWithLocalFilter` (at most 20 lines) and tests D6, D7 below. At most 250 lines; each test body at most 40 lines.
- `FailSafe/extension/src/test/shared/preConsentAllowlist.ts` (83) - the status prefix becomes `['status', '--porcelain=v1', '-z', '--untracked-files=all', '--ignore-submodules=all', '--']`; header comment notes it. At most 120 lines.
- `FailSafe/extension/src/test/extension/governedCommitPublication.flow.realGit.test.ts` (161) - F8's `status` constant takes the new argv (so cases (a)-(c) still fail on the `-c` value, not on the prefix) and adds case (f). At most 250 lines.
- `docs/architecture/integrations/governed-commit-pr.md` - line 136: the residual "the directory manifest snapshot can still inspect a submodule ... not blanked" is replaced by a statement that the snapshot also passes `--ignore-submodules=all`, anchored `FailSafe/extension/src/extension/governedCommitSelection.ts:<line>` (`'--ignore-submodules=all'`) with the line measured after the edit; "submodule changes are not offered" stays. The existing anchor `governedCommitSelection.ts:43-58` is unaffected (no line above 131 moves). Line 98's #723 paragraph gains one residual clause matching the new limitation.
- `docs/FEATURE_INDEX.md` - FX885 row: append that the pre-consent manifest never enters a submodule (`governedCommitDiscovery.test.ts` D6-D7).
- Records at implement and seal (IMPLEMENTATION addendum, gates, ledger, GOVERNANCE_INDEX) as in Phases 1-3.

No new dependency, no `.github/workflows/**` change, no new `no-bare-git` or `no-bare-exec` allowlist entry (the module spells no new `-c`).

### Unit Tests (red first)

Fixture helper `addSubmoduleWithLocalFilter(root, repo, marker)` in `governedCommitDiscovery.test.ts`: creates `root/subsrc` (committed `a.txt` and `.gitattributes` `a.txt filter=mark`, same `user.*`, `commit.gpgsign=false`, `core.autocrlf=false` as the suite's setup); runs `git -c protocol.file.allow=always submodule add -q <subsrc with forward slashes> vendor/sub` in `repo` (command-scoped only: no user, global or system config is written, and the setting is never part of a pre-consent argv) and commits; commits one change inside the submodule (moving the gitlink) before any driver exists; then writes `filter.mark.clean = <markerCommand> clean` with `git -C vendor/sub config` (the submodule's own config) and touches `vendor/sub/a.txt` with a newer mtime. Returns a `dirty()` function that re-touches it.

- **D6 (directory containing a submodule)**: precondition, non-vacuous: the superproject's `config --name-only --get-regexp ^filter\.mark\.` exits 1 (the driver exists only in the submodule), and the 215f8dd9 argv run directly (`--no-optional-locks -c core.fsmonitor=false status --porcelain=v1 -z --untracked-files=all -- :(literal)vendor/`) creates the marker and reports ` M vendor/sub`. Then, marker removed and `dirty()`: with a new `vendor/new.txt`, `snapshotExactSelection(defaultGitRunner, repo, ['vendor'])` and `[... 'vendor/']` each return `ok: true` with exactly one file `vendor/new.txt` (state `??`); the marker does not exist after either call; `.git/index` sha256 unchanged.
- **D7 (selection of the submodule itself, through the flow)**: after `dirty()`, `runGovernedCommitFlow('organize', ['vendor/sub'], ...)` with a recording `confirm` returns `noop` with warning matching `no verifiable changed files`, `confirm` is never called, the marker does not exist, and HEAD and the submodule gitlink in the index are unchanged. Then `runGovernedCommitFlow('organize', ['vendor'], ...)` answered No: the prompt lists exactly one file line ` • vendor/new.txt (??, 100644, blob <12 hex>)` and no `vendor/sub` line; the marker does not exist.
- **F8 (f)** in `governedCommitPublication.flow.realGit.test.ts`: a pre-consent `status --porcelain=v1 -z --untracked-files=all -- :(literal)a/` without `--ignore-submodules=all` (no `-c`) is a violation; cases (a)-(e) unchanged in intent and use the new status argv.
- **F2** unchanged in text; it now requires the new status prefix to be seen and every status to carry the flag.

Red-first protocol (implement phase, recorded per case in the implement report; deviations reported, not relabelled). From `FailSafe/extension`, after writing the tests and the allowlist change but before the source edit, `npm run compile`, then in Git Bash:

`npx mocha --ui tdd --timeout 60000 out/test/extension/governedCommitDiscovery.test.js out/test/extension/governedCommitPublication.flow.realGit.test.js`

| Case | 215f8dd9 source | After LD14 | Why |
|---|---|---|---|
| D6 | red | green | precondition passes; the marker is created by `snapshotExactSelection` (measured by the unit probe), and with the moved gitlink the result is the refusal `selected path is a symlink or not a regular file` instead of the one-file manifest |
| D7 | red | green | the marker is created during the pre-consent snapshot, and the warning is `status includes a file outside the selection` (the moved gitlink ` M vendor/sub` against selector `vendor/sub/`), not `no verifiable changed files` |
| F2 | red | green | the unchanged source's status lacks the flag, so the updated allowlist reports it |
| F8 | green | green | matcher-only; (f) is red against the 215f8dd9 allowlist (old prefix accepts it), shown by running F8 with the old prefix restored in a scratch copy, not in the tree |
| D1-D5, F1, F3-F7 | green | green | unchanged behavior |

Then the source edit, the same command (exit 0), then the full CI Commands below. The D6 precondition proves the fixture executes the driver on every host that runs the suite, so a host where Git never enters the submodule fails the precondition instead of passing vacuously.

Windows and Git Bash constraints: Git 2.38+ refuses local `file` transport for submodules by default; the fixture passes `-c protocol.file.allow=always` on the `submodule add` command only (it reaches the clone child through `GIT_CONFIG_PARAMETERS`). Paths given to Git use forward slashes. The marker program is `markerCommand` (node via its absolute `process.execPath`), already used by D1, so no `sh` script is needed. The suite is plain-Mocha compatible (no `vscode` import) and also runs under `npm test`.

### Publication boundary (repository is public)

Measured with `qor.scripts.publication_boundary_lint.collect_findings` on `git archive` trees, structural scope: added files 0 findings; each modified file keeps its 215f8dd9 count; repository total 729 at 215f8dd9, and any change is justified per finding. No absolute local path, user name or owner identifier in committed text, logs or commit messages (evidence logs use `<work>` placeholders). Ledger text ASCII only.

## Phase 5 (iteration 5): fsmonitor-safe mode lookup, core.filemode, Razor split (Codex 4793033550, 4793033562, 4793033569)

Phases 1-4 are implemented and sealed (#1083). Phase 5 is the only work this iteration authorizes. It runs on the local branch `pr723/fix-719-publication-scope` from d7877bbc. A conflict in a source, test or contract file stops for a plan amendment; Phase 3 rules apply to records.

### Verification (performed by this plan, not assumed)

Host: `git version 2.55.0.windows.3`, Node from PATH. Evidence: `.failsafe/governance/evidence/issue-723/plan-iter5/` contains `preconsent-program-probe.sh` and `.log`, and `unit-probe.cjs` and `unit-probe.log`, with paths redacted to `<work>`.

The probe fixture's repository config defines every program-running setting a read-only pre-consent command could reach:
- `core.fsmonitor`: the D1-style node marker command;
- clean and smudge commands for a driver applied by `.gitattributes`;
- `core.pager` and `diff.external`;
- `core.hooksPath` pointing at a directory holding every documented hook name (including `post-index-change`, `reference-transaction` and `fsmonitor-watchman`), each appending to the marker.

Before each invocation a tracked file is edited and touched. Each invocation runs with `GIT_TRACE=1`. The probe counts `run_command`/`start_command` trace lines (any child process) and reads the marker.
- Controls prove the fixture is live: an unguarded status starts 8 children and runs fsmonitor, the clean filter and `post-index-change`. An unguarded plain `ls-files` runs fsmonitor.

- **F1 (4793033550) confirmed on Git 2.55 Windows.** The d7877bbc lookup `ls-files --stage -z -- :(literal)docs/a.txt` starts 4 children and runs the fsmonitor hook twice. With `-c core.fsmonitor=false`, or the full guard, it starts none. At unit level, the compiled `snapshotExactSelection` (out/ built from source unchanged since 650e7c91, identical at d7877bbc) on `docs/` runs the hook twice on native win32 and returns `ok: true`. With `process.platform` overridden to `linux` in that one probe process, the branch is skipped and no hook runs.
- **F3 (4793033569) confirmed** through the compiled flow, with `process.platform` overridden to `linux` in the probe process and a PATH Git runner (no Linux host is available here). The fixture has `core.filemode=false` and a tracked `run.sh` at 100755 after a content edit. The snapshot approves `100644`; after Yes the flow creates `fix/organize-20261203120000`, stages `run.sh`, then returns `noop` with `staged executable mode differs from approved file`. The same fixture on native win32 (the cached-mode branch) commits with mode 100755. That is the behavior LD16 extends to every host with filemode off. Iteration 6 (audit #1085 V1, re-measured here): on native win32 with filemode `true` or unset, the d7877bbc cached-mode branch approves `100755` for the same edit while Git stages `100644`, so the flow creates and checks out the branch and refuses identically. This is the same Codex failure on the primary host; LD16 now applies on every platform.
- **F2 (4793033562) confirmed.** `snapshotExactSelection` spans 114-232 (119 lines) against AGENTS.md:19's 40-line limit. Iterations 3 and 4 disclosed it as pre-existing; the reviewer is right that it is a new security boundary and must comply.

### Re-verified pre-consent invocation table (every program-running path, not only submodules)

| # | Invocation at d7877bbc | Children / marker (probe) | Disposition |
|---|---|---|---|
| 01 | `config -z --name-only --get-regexp ^filter\.` (selection:46) | 0 / none | keep |
| 02 | `-c core.fsmonitor=false ls-files -z -- :(literal)<p>` (selection:99) | 0 / none (unguarded control C2 runs fsmonitor) | keep |
| 03 | `rev-parse --is-inside-work-tree` (selection:119) | 0 / none | keep |
| 04 | `rev-parse --show-prefix` (selection:121) | 0 / none | keep |
| 05 | `[guard] status --porcelain=v1 -z --untracked-files=all --ignore-submodules=all --` (selection:132-135) | 0 / none (unguarded control C1: 8 children, fsmonitor, clean, post-index-change) | keep |
| 06 | `hash-object --no-filters -- <path>` (selection:201) | 0 / none | keep |
| 07 | `ls-files --stage -z -- :(literal)<path>` (selection:216, win32) | **4 / fsmonitor x2** | **fix: LD15 guard (07' and 07'' both 0 / none)** |
| 08a | `[guard] rev-parse --show-prefix` (`statusPaths`, governedCommit:315) | 0 / none | keep |
| 08b | `[guard] status --porcelain=v1 -z --ignore-submodules=all -- .` (governedCommit:318) | 0 / none | keep |
| 09 | `remote get-url origin` (publication:173) | 0 / none | keep |
| 10 | `remote get-url --push --all origin` (githubPushBinding:28) | 0 / none | keep |
| 11 | `check-ref-format refs/heads/<name>` (publication:159) | 0 / none | keep |
| 12a-c | `--no-replace-objects rev-parse --verify --quiet` of `refs/remotes/origin/<base>`, `HEAD`, `refs/heads/<branch>` (publication:151, 185) | 0 / none each | keep |
| 13, 13' | (new, LD16) `config --type=bool --get core.filemode`, plain and under the guard | 0 / none | add, under the guard, on every platform (iteration 6), once per snapshot before the first `lstat` |

`describeAffectedArchitecture` runs no Git. No `hash-object --path`, `diff` or `commit` runs before consent; those are post-consent. Correction of record: iteration 4 dispositioned row 07 as "index read ... keep" after probing it only for submodule entry, and audit #1081 accepted that. Recorded as Shadow Genome Failure Entry #391 (ledger #1084).

### Affected Files

- `FailSafe/extension/src/extension/governedCommitSelection.ts` (239). Lines 1-107 unchanged. The new helpers are listed below with their line budgets. `sameExactSelection` is unchanged. File at most 200 lines.
  - `snapshotExactSelection` (orchestrator, at most 40 lines): input check, `readWorkspacePrefix`, selectors, guard, `readSelectionStatus`, `parseSelectionStates`, then `captureApprovedFiles`.
  - `readWorkspacePrefix(git, cwd)`: the two `rev-parse` calls and their refusals, at most 15 lines.
  - `readSelectionStatus(git, cwd, guard, selectors)`: the LD14 status argv, the size/NUL checks and the split, at most 20 lines.
  - `parseSelectionStates(records, prefix, selectors)`: porcelain, rename pairing, containment and the 64-file cap, at most 40 lines. A `recordNames` helper takes the rename pairing if needed.
- `FailSafe/extension/src/extension/governedCommitSelectionFiles.ts`, NEW, at most 160 lines. Every function is at most 40 lines with nesting at most 3.
  - `captureApprovedFiles(git, cwd, guard, states)`: realpath of the workspace, sorted iteration, per-file capture.
  - `inspectSelectedFile(cwd, realWorkspace, path, state)`: lstat, ENOENT-deletion, symlink/regular-file and realpath-containment checks, in the current order.
  - `hashRawBlob(git, cwd, path, state)`: the `hash-object --no-filters` call and the deletion fallback.
  - `readFileModePolicy(git, cwd, guard)`: LD16, memoized per snapshot call.
  - `resolveApprovedMode(git, cwd, guard, path, info, policy)`: the cached lookup (LD15 argv, the same 4096-byte, row-count and mode-regex checks) or the observed bit.
  - It returns `{ ok: true; files } | { ok: false; reason }`. `snapshotExactSelection` wraps the reason with the existing `refuse()`, so every warning stays byte-identical.
  - Imports are `import type { GitRunner } from './governedCommit'` and `import type { ApprovedFile } from './governedCommitSelection'` (type-only, erased, no runtime cycle). Node `fs`/`path` only.
  - It spells no `-c` (it receives `guard`), so `no-bare-exec` R2_ALLOW keeps `governedCommitSelection.ts: 1` and needs no new entry. Git is called only through the injected runner (no new `no-bare-git` site).
  - Ghost check: imported only by `governedCommitSelection.ts`, which `governedCommit.ts` and `governedCommitFlow.ts` import. `bootstrapServers.ts` imports both, and `src/extension/main.ts:35` imports `bootstrapServers`, so the new module is on the build path. The bundle check (I2 scan) covers it.
- `FailSafe/extension/src/test/extension/governedCommitManifestMode.realGit.test.ts`, NEW, at most 200 lines. M1-M4 below. It imports nothing from `vscode`, so it runs under plain Mocha and `npm test`.
- `FailSafe/extension/src/test/shared/preConsentAllowlist.ts` (85): LD15 fsmonitor-required rule for `status`/`ls-files`; a new prefix `['config', '--type=bool', '--get', 'core.filemode']`. At most 120 lines.
- `FailSafe/extension/src/test/extension/governedCommitPublication.flow.realGit.test.ts` (163): F8 cases (g)-(i); the F2 expected-seen filter (see Unit Tests). At most 250 lines.
- `docs/architecture/integrations/governed-commit-pr.md`, line 136:
  - the anchor `governedCommitSelection.ts:133` (`'--ignore-submodules=all'`) moves to the status line's new number, measured after the edit;
  - add one sentence, anchored, stating that the cached-mode lookup runs under the same guard, and that on every platform the approved mode follows `core.filemode`: cached when Git does not trust the executable bit, otherwise the observed bit (always 100644 on Windows);
  - the line-98 residual list gains the post-consent refusal clause from the limitations.
- `docs/FEATURE_INDEX.md`: append to the FX885 row: fsmonitor-safe mode lookup; filemode-aware approved mode (`governedCommitManifestMode.realGit.test.ts` M1-M4).
- `docs/SHADOW_GENOME.md`: Failure Entry #391 (added with this plan).
- Records at implement and seal as in Phases 1-4.

No dependency, no `.github/workflows/**` change, no new allowlist entry in `no-bare-git` or `no-bare-exec`. The mock suites are expected to need no edit:
- the guarded `ls-files --stage` no longer matches mocks keyed on `args[0] === 'ls-files'` and falls through to their empty catch-all, which yields `100644`, the value those mocks returned anyway;
- the catch-all `{ code: 0, stdout: '' }` answer to the filemode read keeps the observed bit (LD16). On Windows the mock suites move from the cached branch to the observed bit, which is `100644`, the same value their `ls-files --stage` answers returned.
If any mock edit proves necessary, it is named per file with line counts in the implement report; no assertion changes. `governedCommitFlow.test.ts` is at 250 lines and may not grow.

### Unit Tests (red first)

`governedCommitManifestMode.realGit.test.ts` uses a real disposable repository (suite setup as in `governedCommitDiscovery.test.ts`), `markerCommand` copied in miniature (at most 15 lines), and a PATH Git runner (`spawn('git', args, { shell: false, windowsHide: true })`). The production `defaultGitRunner` resolves Git per platform through `trustedGit` and cannot be used under the platform override below. The runner records argv.

- **M1, fsmonitor on the mode lookup (F1).**
  - Setup: `core.filemode=false`, `core.fsmonitor=<marker> fsmonitor`, a tracked `docs/a.txt` committed at 100755 (`update-index --chmod=+x`), then edited.
  - Assertions: `snapshotExactSelection(runner, repo, ['docs/'])` returns `ok: true` with `docs/a.txt` mode `100755`; the marker does not exist; and the recorded log contains an `ls-files --stage` call that carries `-c core.fsmonitor=false`.
  - It is red on every host at d7877bbc: on win32 the hook runs and the lookup is unguarded; elsewhere no lookup runs (and the mode is `100644`).
- **M2, filemode off through the flow (F3).**
  - Setup: `core.filemode=false`, tracked `run.sh` at 100755, content edit, no origin.
  - Assertions: `runGovernedCommitFlow('organize', ['run.sh'], ...)` answered Yes; the prompt names `run.sh ( M, 100755, blob <12 hex>)`; the result is `committed`; the committed `run.sh` entry is `100755`.
  - Red on POSIX hosts at d7877bbc (`noop`, `staged executable mode differs`, branch created). Green on native win32 at d7877bbc (already cached); see the red protocol.
- **M4, filemode trusted through the flow (iteration 6, audit #1085 V1).**
  - Setup: `core.filemode=true`, then a second pass with it unset; tracked `run.sh` at 100755, content edit, no origin.
  - Assertions: `runGovernedCommitFlow` answered Yes returns `committed`; the approved mode in the prompt equals the committed entry's mode; on win32 that mode is `100644`, the mode Git stages there.
  - Red natively on win32 at d7877bbc: the cached branch approves `100755`, Git stages `100644`, and the flow returns `noop` after creating the branch. Green on POSIX at d7877bbc: the observed bit is 0755 and Git stages 100755.
- **M3, unverifiable filemode (LD16 fail-closed).** Real repository with an edited tracked file. The recording runner answers exactly the filemode read with `{ code: 128, stdout: '', stderr: 'fatal' }`, and in a second pass with `{ code: 0, stdout: 'perhaps' }`; every other call goes to real Git. Each pass makes the snapshot refuse `Git file mode could not be verified`. The log shows the read before any `hash-object`, with no `hash-object` or `ls-files --stage` before or after it (audit #1085 N3). A real invalid value cannot reach this branch, because Git rejects it at the first command (LD16 measurement). M3 also asserts that real `core.filemode=maybe` refuses with `not a verified Git worktree`, to pin the fail-closed outcome. M3 runs natively on every platform (iteration 6).
- **F8 (g)-(i)** in the flow suite:
  - (g) a pre-consent `ls-files --stage -z -- :(literal)a.md` without `-c core.fsmonitor=false` is a violation;
  - (h) `-c filter.evil.clean= status --porcelain=v1 -z --untracked-files=all --ignore-submodules=all --`, with `evil` named by the run but no fsmonitor pair, is a violation;
  - (i) `[guard] config --type=bool --get core.filemode` is not a violation.
- **F2:**
  - the expected-seen filter becomes: the filemode read on every platform whenever the run's status listed a path; `ls-files --stage` iff the fixture repository reports `core.filemode` false (true on Windows fixtures by default `git init`, not on Linux);
  - every recorded `status`/`ls-files` call must carry the fsmonitor pair (enforced by the matcher).
- Behavior preservation (LD17): `governedCommitSelection.test.ts` (including the POSIX observed-bit tests at lines 94 and 127), `governedCommitDiscovery.test.ts` D1-D7, the flow suite F1-F8, and the mock suites `governedCommitFlow.test.ts`, `governedCommitLink.test.ts`, `governedCommitPreEgress.security.test.ts`, `credentialConsumers.test.ts` and `github-token-egress.test.ts` pass unchanged.

Red-first protocol (implement phase, order fixed, results per case in the implement report; deviations reported, not relabelled). Run from `FailSafe/extension` in Git Bash, `npm run compile` before each run:

1. Write M1-M4, the allowlist rule and F8 (g)-(i) against the d7877bbc source. Run `npx mocha --ui tdd --timeout 60000 out/test/extension/governedCommitManifestMode.realGit.test.js out/test/extension/governedCommitPublication.flow.realGit.test.js`. Expected:
   - M1 red (marker, unguarded lookup);
   - M2 green on native win32;
   - M3 red natively in its injected passes (no read exists yet); its real `maybe` assertion green;
   - M4 red natively on win32 (approved `100755`, staged `100644`, `noop` after branch creation);
   - F2 red (the d7877bbc lookup lacks the fsmonitor pair; reported by the new rule);
   - F8 green; (g) and (h) are red against the d7877bbc matcher, shown on a scratch copy only.
2. Same files under the documented one-process platform override, plain Mocha only, never `vscode-test`. A scratch file outside the repository (never committed), `platform-linux.cjs`, redefines `process.platform` as `linux` from the original descriptor. Run `npx mocha --require <scratch>/platform-linux.cjs --ui tdd --timeout 60000 out/test/extension/governedCommitManifestMode.realGit.test.js`. Expected:
   - M2 red (`noop`, `staged executable mode differs`, the branch created, as in `unit-probe.log`);
   - M3 red in its injected passes (the read does not exist yet, so the snapshot does not refuse); its real `maybe` assertion is green on both;
   - M1 red (no lookup);
   - M4 green (the override makes d7877bbc use the observed bit, `100644`, which Git stages); M4 is a native-win32 red case.
   This stands in for the Linux host this machine lacks; Linux CI then runs M2/M3 natively after the fix.
3. LD17 refactor alone (no LD15/LD16 change). Every behavior-preservation suite listed above is green and unchanged, and steps 1-2 give the same red cases with the same failure messages. That is the refactor's behavior-equivalence proof.
4. LD15 and LD16. Steps 1 and 2 are green (M3 refuses as specified natively and under the override; M4 commits `100644` natively on win32). Then run the full CI Commands.

Simplification Test (`/qor-refactor`) for LD17, answered here and re-checked in the implement report:
1. Removed: one 119-line function mixing five concerns.
2. That mix obscures which checks run before which Git call; that ordering is the security contract.
3. The contract that must not change: the result type, every refusal text, the check and Git-call order, the no-write guarantee, and the LD14-LD16 argv.
4. Evidence for it: the existing real-Git and mock suites, F2's allowlist and the unchanged red cases.
5. The result is easier to understand: each helper names one boundary.
6. No defensive check is removed; each moves intact.
7. Behavior equivalence is verified by step 3.

### Post-consent partial mutation (F3 follow-up question)

A staged-index refusal comes after `checkout -b` and `git add` (governedCommit.ts:122, 140, 203 on d7877bbc). This is inherent: the #715 verifier compares the staged blob and mode, which exist only after staging. A rollback (switch back, delete the branch, unstage) would itself mutate the operator's repository after a failure, against LD10 and the iteration-1 non-goal ("Deleting or rewriting a remote branch after a refusal, or resetting local commits, index or worktree"). The refusal result carries `branch` and `(inspect index)`.

Disposition: no code change. The minimal fix is LD16, which makes the approved mode equal the staged mode for content-only edits on every filemode setting and platform, and removes the reported false refusals. Audit #1085 N2 accepts leaving the checked-out branch and the staged files (pre-existing #715 behavior). The genuine-race residual is disclosed in the limitations and the contract.

### Publication boundary (repository is public)

Measured with `collect_findings` on `git archive` trees, structural scope:
- added files: 0 findings;
- each modified file keeps its d7877bbc count;
- repository total: 728 at d7877bbc (main 698 plus 30 accepted fictional fixture slugs), and any change is justified per finding.

The probe fixture uses `example.invalid`, not a GitHub slug. There is no absolute local path, user name or owner identifier in committed text, logs or messages. Ledger text is ASCII only.

## Phase 6 (iteration 7): owner execute bit (Codex P2 4794400631)

### Verification (performed by this plan, not assumed)

- Codex P2 4794400631 (exact head 0c335c92, line 136) reports that a file with group or other execute permission and no owner execute permission is approved as `100755` while Git records `100644`.
- Owner real-Git evidence on Linux, Git 2.47.3, Node 22.16.0, recorded on PR #723 and not re-run here (no POSIX host on this machine):
  - comment 7418875365: `captureApprovedFiles` from the exact 0c335c92 blob over core.filemode true, false and unset times new, tracked 100644 and tracked 100755 times all eight owner/group/other execute combinations on 0644: original 54/72 agree with `git add`, candidate 72/72; all 18 disagreements are 0645, 0654 and 0655 under true or unset;
  - comment 7489203802: the committed M1-M5 suite at staging `4023f132`, 5/5 pass; the falsifying control (restore `0o111`) gives 4 pass and 1 fail, M5 failing at `new-645` with an incorrect `100755` prompt.
- Reproduced on this Windows host (Git 2.55.0.windows.3, Node 22.24.0) by the platform-independent M6 below, as a plan-time probe on an uncommitted copy: red at 0c335c92 (`645`: approved `100755`, expected `100644`), green with `a1105538` applied (M1-M4 and M6 pass, M5 pending on win32).

### Affected Files

- `FailSafe/extension/src/extension/governedCommitSelectionFiles.ts` (155): line 136 only, by cherry-pick of `a1105538`. Line count unchanged, so the FX1003 anchors at lines 63 and 146 still resolve.
- `FailSafe/extension/src/test/extension/governedCommitManifestMode.realGit.test.ts` (135): M5 by cherry-pick of `4023f132` (unchanged, +30), then M6 (new, about 25 lines). At most 200 lines; each test body at most 40 lines.
- `docs/architecture/integrations/governed-commit-pr.md`, line 137: "otherwise the observed bit (always 100644 on Windows)" becomes "otherwise the observed owner execute bit (always 100644 on Windows)". No anchor moves.
- `docs/FEATURE_INDEX.md`: in the FX885 row, the two `M1-M4` references become `M1-M6`.
- Records at implement and seal as in Phases 1-5.

No dependency, workflow, allowlist, `-c` site or other production change.

### Unit Tests (red first)

- **M5 (from `4023f132`, unchanged), POSIX real Git through the flow.** For new and tracked `run.sh` with `core.filemode=true`, each disk mode 0644, 0645, 0654, 0655, 0744, 0745, 0754, 0755: the prompt names the expected mode (`100755` iff the owner bit is set), the flow commits, and the committed entry equals it. It skips on win32 (Node cannot set or report these bits there). Its red/green evidence is the owner's Linux run (comment 7489203802); Linux CI runs it natively at the exact head.
- **M6 (new), platform-independent.** `core.filemode=true`; untracked `run.sh`; the test replaces `fs.lstatSync` on the shared `fs` module object (precedent: `tracker-config-route.test.ts` T5n) so the stat of exactly that path reports permission bits 0645, 0654, 0655, 0744 and 0700 with its real file type; every other call is unchanged and the original is restored in `finally`. `snapshotExactSelection(runner, repo, ['run.sh'])` must approve `100644`, `100644`, `100644`, `100755`, `100755`. The 0744 and 0700 cases are green before and after the fix and prove the injected mode reaches `resolveApprovedMode`. M6 asserts only the approved mode, not the committed mode (on Windows Git stages from its own stat).

Red-first protocol (implement phase; results per case in the implement report). From `FailSafe/extension`, Node 22, `npm run compile` before each run:

1. Commit the test changes (cherry-pick `4023f132`, then M6) on the 0c335c92 source. Run `npx mocha --ui tdd --timeout 60000 out/test/extension/governedCommitManifestMode.realGit.test.js`. Expected on win32: M1-M4 pass, M5 pending, M6 red at `645` (approved `100755`).
2. Cherry-pick `a1105538`. Same run: M1-M4 and M6 pass, M5 pending.
3. Full CI Commands.

### Publication boundary (repository is public)

The new test uses only temporary repositories; no slug, path, user name or owner identifier is added. `collect_findings` totals at the seal must equal those at 0c335c92 for every touched file.

## Phase 7 (iteration 8): Section 4 Razor of governedCommit.ts (Codex P1 4794400635)

### Verification (performed by this plan, not assumed)

- Measured with the TypeScript compiler API (every function-like node's line span and its if/loop/try/switch nesting), Node 22.24.0:

| Unit | main 9c70ad92 | ff607167 (now) | after 87c18f73 + 3838517d (scratch trial) | Limit |
|---|---|---|---|---|
| `governedCommit.ts` lines | 209 | 331 | 188 | 250 |
| `commitPushOpenPr` lines | 58 | 171 (nesting 4) | 27 (nesting 2) | 40, nesting 3 |
| `governedCommitStaging.ts` lines | absent | absent | 189; 16 functions, longest 35 (`verifyFile`), nesting at most 2 | 250, 40, 3 |
| every other function in `governedCommit.ts` | within | within | longest 22 (`bindCommit`) | 40 |

- Owner equivalence evidence (review reply 4813335993, not re-run here): original/candidate in 69 actual-Git scenario pairs (14 baseline, 55 per-command failure injections), identical argv, results and status; 18/18 Node tests; patch SHA-256 c35aba757c608dc52c08dc8683e63f1608dba293f65c4a73bf0b8e77c1c580b0 (owner's archive). Limits stated there: TypeScript transpileModule, not a full typecheck, no real push or installed flow.
- Scratch trial on ff607167 (`git cherry-pick -n 87c18f73 3838517d`, reverted afterwards), Node 22.24.0, Git 2.55 Windows:
  - `npm run compile` and `npm run bundle` rc 0; eslint `--max-warnings 0` on both modules rc 0;
  - plain Mocha, governed-commit real-Git suites (manifest mode M1-M6, selection, discovery, publication flow, guard, remote) and the mock suites `governedCommit.test`, `governedCommitFlow.test`, `governedCommitPreEgress.security.test`: 125 passing, 1 pending (M5 on win32), 0 failing, with no test file changed;
  - FX1003 contract anchors: 90/91 with `87c18f73` alone (17 stale `governedCommit.ts` anchors in `governed-commit-pr.md`), 91/91 with `3838517d`;
  - `npm run test:node` with `87c18f73` alone: the only failure beyond the four environment failures recorded at #1176/#1177 was FX1003.
- `3838517d` conflicts with iteration 7 in two places only: the FX885 row (iteration 7 changed `M1-M4` to `M1-M6`; resolved by taking `3838517d`'s row with `M1-M6` restored) and the `governed-commit-pr.md` paragraph (`3838517d`'s text is a superset: it re-anchors `statusPaths` and adds the owner-execute-bit citation `governedCommitSelectionFiles.ts:136`).

### Affected Files

- `FailSafe/extension/src/extension/governedCommit.ts` (331 -> 188) and new `FailSafe/extension/src/extension/governedCommitStaging.ts` (189): exactly `87c18f73`, unchanged.
- `docs/architecture/integrations/governed-commit-pr.md` and `docs/FEATURE_INDEX.md`: `3838517d` (17 anchors re-measured, `governedCommitStaging.ts` registered in the contract and FX885), with the two conflicts resolved as stated above.
- (iteration 10, audit #1181 V1; corrects iteration 9's FX885-only change) `3838517d` writes the label `unadmitted #723 staging refactor` in exactly two places (`git show 3838517d | grep -c '^+.*unadmitted'` -> 2). Both change, because this cycle is its admission route:
  - `docs/FEATURE_INDEX.md`, FX885 row: `(index, scope and manifest verification; unadmitted #723 staging refactor)` -> `(index, scope and manifest verification; #723 staging refactor, plan-723 iteration 8)`;
  - `docs/architecture/integrations/governed-commit-pr.md`, the `governedCommitStaging.ts` bullet: `(staged-index ownership, scope and manifest verification; unadmitted #723 staging refactor, not released)` -> `(staged-index ownership, scope and manifest verification; #723 staging refactor (plan-723 iteration 8), not released)`.
  After implement, `grep -c unadmitted` on both files returns 0. No other docs text changes.
- Evidence script `.failsafe/governance/evidence/issue-723/razor8-equivalence.py` (E1-E3 below), committed with this plan iteration (iteration 10) so the audit reviews the exact check; its run log is committed at implement.
- No test file, dependency, workflow, allowlist or other production change. If the full CI Commands show a needed change beyond these, implementation stops and reports it; it is not added under this plan.

### Equivalence proof (iteration 9, audit #1179 V1)

Run at implement on the committed result, recorded in the implement report; any failure stops implementation:
- **E1, blob identity.** `git rev-parse HEAD:FailSafe/extension/src/extension/governedCommit.ts` must be `32c8deaf0fcc1d24189a7c5cae235754dcfc02e1` and `git rev-parse HEAD:FailSafe/extension/src/extension/governedCommitStaging.ts` must be `bf62daf54ab7d7798d37fe9299cde72dc80ed332`, the candidate blobs the owner's 69 scenario pairs exercised (reply 4813335993, comment 7462614243). Any byte change, including every mutant of the #1179 battery, fails E1.
- **E2, moved-code comparison (iteration 10, audit #1181 V3: pinned byte for byte).** `python .failsafe/governance/evidence/issue-723/razor8-equivalence.py` reads the pre-image blob `d494940f79fac5eb16d30bb0a44d093a6d0de4e0` and the two result blobs at HEAD from Git (CRLF -> LF). It takes the lines `difflib` reports as removed from `governedCommit.ts` and as added to it, plus every line of `governedCommitStaging.ts`, drops blank and comment-only lines (first non-blank characters `//`, `*` or `/*`), and collapses each run of whitespace to one space. Three checks, all required:
  - **E2a literals:** the multiset of quoted, template and slash-delimited literals in the removed lines is contained in that of the added lines, and the surplus is exactly `'./governedCommit'` x1, `'./governedCommitSelection'` x1, `'./governedCommitStaging'` x1 and `'step'` x4 (import specifiers and the `'step' in` discriminator).
  - **E2b order:** the ordered list of `git([...])` argv arrays, and the ordered list of `warning:` texts, are equal between removed and added lines.
  - **E2c pinned diff:** the unified diff (`n=0`) of the normalized removed lines against the normalized added lines must have SHA-256 `ef2edcef70495a48fea24d2ef414a606d576b5e986528fb2982dc6cb0fe6819c` (67 lines with `--print-diff`, measured at plan time on the candidate `87c18f73`). This replaces iteration 9's open "wrapper change" category: the complete set of allowed differences is the content of that diff, which consists of exactly these kinds and no others: the `governedCommitSelection` import losing `requiresExactSelection` in `governedCommit.ts` and the new `governedCommitStaging` import; the `prepareCommit` call site in `commitPushOpenPr` (`const prepared = await prepareCommit(git, cwd, req);`, `if ('step' in prepared) return prepared;`, `const { prefix } = prepared;`); the staging module's two imports and the `StagedEntry` type alias; the eight helper signatures (`selectedPaths`, `createBranch`, `stageFiles`, `verifyScope`, `readApprovedIndex`, `verifyFile`, `verifyManifest`, exported `prepareCommit`) with their closing braces and success returns (`return { literalPaths };`, `return { prefix };`, `return { actual };`); `if (req.approvedFiles) {` replaced by the `readApprovedIndex` signature and `if (!req.approvedFiles) return;` in `verifyManifest`; the `Map<string, { blob: string; mode: ... }>` type written as `Map<string, StagedEntry>`; `req.approvedFiles` -> parameter `approvedFiles` in the two set-check lines; `continue;` -> `return undefined;` and the loop `for (const file of req.approvedFiles)` moved into `verifyManifest` with `verifyFile` called per file; and the `prepareCommit` composition (five steps, each `if (...) return ...`, ending `return manifestFailure ?? scope;`). Any other edit to a moved code line, including a changed condition, regex or argv element, changes the diff and fails E2c.
  `--rev <commit>` runs E1 and E2 against another commit; at plan time `--rev 87c18f73` prints `E1, E2a, E2b, E2c: pass at 87c18f73`, and at ff607167 (HEAD before implement) it reports E1 not applicable because the staging file does not exist yet.
- **E3, the check is non-vacuous.** `razor8-equivalence.py --self-test` applies eight in-memory string mutants to the candidate staging text (no file is written): A `verifyManifest` call removed, D raw re-hash removed, H `--ignore-submodules=none` dropped from the initial-index argv, I a refusal text reworded, J manifest set check removed, J2 the size comparison removed from it, K staged-mode check removed, K2 the staged-mode comparison removed from it (the #1179 classes plus the two condition-only mutants #1181 named). Each mutant's target text must occur exactly once. E1 must fail for every mutant, and the command exits non-zero otherwise. Plan-time run: E1 fails 8/8; E2 also fails 8/8 (A, J2 and K2 by E2c alone; D, H, I, J and K by E2a or E2b as well).

Residual (disclosed): the repository's suites do not detect several deviations in the moved verification code (the #1179 battery). This plan adds no test (behavior-preserving scope); E1 binds the result to the owner-tested candidate, and E2 binds the moved code. Tests that kill those mutants are a follow-up for the owner to authorize, not part of this iteration. Limits of E2 (audit #1181 note): E2a and E2b check only literals, argv arrays and refusal texts, not conditions; a changed condition or regex that keeps every literal is caught by E2c's pinned diff, not by E2a or E2b. E2c ignores whitespace-only and comment-only changes, so those are covered by E1 alone; E2 proves the result matches the candidate's moved code, not that the candidate matches the original's behaviour beyond the diff it pins, for which E1 and the owner's 69 scenario pairs are the evidence.

### Unit Tests (regression guard, no red phase)

LD19 is a behavior-preserving refactor, so no new test is written and no assertion changes. The existing suites are a regression guard, not the equivalence proof (E1-E3 above). They run unchanged before and after the cherry-pick:
- plain Mocha: `governedCommitManifestMode.realGit` (M1-M6), `governedCommitSelection`, `governedCommitDiscovery`, `governedCommitPublication.flow.realGit`, `.guard.realGit`, `.remote.realGit`, `governedCommit.test`, `governedCommitFlow.test`, `governedCommitPreEgress.security.test`: identical pass/pending/fail counts and test names before and after;
- extension host (`npm test`), which also runs `governedCommitLink.test` (it needs vscode);
- `npm run test:node` (including `no-bare-git`, `no-bare-exec` and FX1003) with failures compared against ff607167 under the same Node version.

Simplification Test (`/qor-refactor`):
1. Removed: one 171-line function mixing branch creation, staging, index and scope verification and manifest checks.
2. The mix hides which verification runs before which Git write; that ordering is the #715 consent contract.
3. Must not change: result type, refusal texts, Git argv and order, the no-reset/no-delete guarantees (LD10), the publication guard call (LD1-LD6).
4. Evidence: E1 (blob identity with the owner-tested candidate), E2 (moved literals and argv equal) and E3 (both fail on the #1179 mutant classes); the owner's 69 scenario pairs are cited, not re-run; the unchanged suites guard regressions only.
5. Easier to understand: each helper names one check.
6. No defensive check is removed; each moves intact.
7. Equivalence: E1-E3 pass; suite results before and after are also identical, which is necessary but not sufficient.

### Publication boundary (repository is public)

`collect_findings` totals must equal those at ff607167 (754) for every touched file. The new module adds no slug, path or identifier.

## Phase 8 (iteration 11): Razor remediation across the PR range and the Section 4 interpretation

Owner direction (2026-12-10, "Option 2", relayed in full to this session): remediate every Razor violation #723 introduced or worsened, fix all five nested ternaries, record unchanged inherited violations without refactoring them, and encode the owner's interpretation of the binding Razor rule through the authority for `docs/ARCHITECTURE_PLAN.md` (`ARCHITECTURE_INDEX.md` registry row `runtime-composition`: `/qor-plan` updates; `/qor-audit` reviews). The limits do not change.

### LD20 (iteration 11) interpretation amendment to `docs/ARCHITECTURE_PLAN.md`

The owner's interpretation, verbatim:

> - New files and functions must comply with all applicable Razor limits.
> - Existing compliant files and functions must remain compliant.
> - Existing architectural violations must not be introduced, increased or deliberately propagated.
> - Where a change worsens an existing violation, remediate the affected architectural unit to compliance.
> - Unchanged inherited violations must be identified and disclosed, but must not automatically require unrelated historical refactoring as a condition of delivering a bounded correction.
>
> This is not a blanket exemption from architectural standards.

This plan commit amends `docs/ARCHITECTURE_PLAN.md` Build and Verification Path item 4 (line 107) by appending sentences to the existing one. The first sentence, which carries the limits, is unchanged:

- Before: `4. Binding Razor checks enforce 250 physical lines per touched file, 40 effective lines per function, nesting depth three, and no nested ternaries.`
- After: `4. Binding Razor checks enforce 250 physical lines per touched file, 40 effective lines per function, nesting depth three, and no nested ternaries. A change meets them as follows: new files and functions meet every limit; files and functions that met the limits still meet them; a change does not introduce, increase or deliberately propagate a violation, and a change that worsens a violation brings the affected file or function into compliance; violations a change leaves unchanged are identified and disclosed, and do not by themselves require refactoring unrelated code before a bounded correction is delivered. This is not a blanket exemption from architectural standards.`

Minimality claim, for the Judge's ruling: one sentence per owner bullet, in the owner's order, with the owner's verbs (introduce, increase, deliberately propagate, worsen, identify, disclose); "the affected architectural unit" is rendered as "the affected file or function", the two units the limits measure; the closing sentence is the owner's last line, verbatim (iteration 12, audit #1188 V3: iteration 11 shortened it to "This is not an exemption from the limits.", which was not the owner's text and read as absolute against the fifth clause). No limit, unit of measure or enforcement mechanism changes. The text is ASCII, like the rest of the file. `AGENTS.md:19` (limits only) is not changed; `docs/ARCHITECTURE_PLAN.md` is the canonical source the index names.

### Verification (performed by this plan, not assumed)

Measurement: `.failsafe/governance/evidence/issue-723/razor11-measure.cjs` (sha256 e1663567a1b2c927d6f361493d79682083256c8a40a8c250dc894b03080eb1e0), committed with this plan. It parses every product code file changed in the range (TypeScript anywhere, JavaScript under `FailSafe/`; governance evidence scripts under `.failsafe/` are records, not product) with the repository's TypeScript compiler, from Git blobs, at each revision:
- file lines: physical lines; limit 250;
- functions: every declaration, expression, arrow, method, constructor and accessor; effective lines are the distinct lines in the function's span that carry a token (blank and comment-only lines do not count); limit 40;
- nesting: ESLint `max-depth` semantics (`if`, loops, `try`, `switch`, `with` add one; `else if` adds none; a nested function starts again at 0); limit 3;
- nested ternary: a conditional whose condition or either branch is (after parentheses) a conditional; limit 0;
- **Mocha convention (stated once, applied everywhere):** a callback passed directly to `suite()`, `describe()` or `context()` (with `.only`/`.skip`) is a test-registration container, governed by the 250-line file limit and not the 40-line function limit. Callbacks passed to `test()`, `it()`, `specify()`, `setup()`, `teardown()`, `suiteSetup()`, `suiteTeardown()`, `before()`, `after()`, `beforeEach()` and `afterEach()` are functions like any other and meet the 40-line and nesting limits.

Range: every product code file changed between main and the candidate (`--range 9c70ad92` against the scratch worktree: 62 files, the 41 that `git diff --name-only --diff-filter=AMR 9c70ad92...df5c8021` lists plus the 21 the candidate adds), measured at main 9c70ad92, at the PR head df5c8021 and at the candidate (df5c8021 plus the candidate patch, measured in a scratch worktree as `WORKTREE`). The complete per-file table (lines, largest function, nested ternaries at each revision) and the per-unit classification are `plan-iter11/razor-table-candidate.md`; every function's measurement is `plan-iter11/razor-measure-candidate.json`.

Classification (units over a limit at any of the three revisions; "class" compares 9c70ad92 with df5c8021):

| File (under `FailSafe/extension/src/`) | Unit | 9c70ad92 | df5c8021 | candidate | Class | Candidate |
|---|---|---|---|---|---|---|
| extension/github-checks-command.ts | `publishAdvisory` | 44/2 | 61/2 | 11/1 (iteration 14; 10/1 in iteration 13) | worsened | compliant |
| integrations/github-checks/github-checks-client.ts | `createPullRequest` | 42/3 | 43/3 | 31/1 | worsened | compliant |
| integrations/github-checks/pr-linkage-audit.ts | file lines | 262 | 266 | 233 | worsened | compliant |
| integrations/github-checks/pr-linkage-audit.ts | `runLinkageAudit` | 56/3 | 60/3 | 37/2 | worsened | compliant |
| test/integrations/credentials/credentialConsumers.test.ts | file lines | 324 | 351 | 200 | worsened | compliant |
| test/integrations/github-checks/github-token-egress.test.ts | file lines | 324 | 425 | 230 | worsened | compliant |
| test/docs/integration-contracts.test.cjs | file lines | 1875 | 1876 | 1875 | worsened (one comment line) | equal to the base |
| test/extension/governedCommit.test.ts | file lines | 241 | 285 | 144 | new | compliant |
| test/extension/governedCommitLink.test.ts | file lines | 228 | 455 | 182 | new | compliant |
| test/extension/governedCommitLink.test.ts | nested ternary | 0 | 1 (line 140) | 0 | new | compliant |
| test/extension/governedCommitLink.test.ts | gitlink `test()` (line 103) | absent | 53/1 | 38/1 (moved) | new | compliant |
| test/extension/governedCommitSelection.test.ts | file lines | absent | 428 | 131 | new | compliant |
| test/integrations/credentials/credentialConsumers.test.ts | governed-commit `test()` | 34/0 | 41/0 | 27/0 (moved) | new (was compliant) | compliant |
| test/shared/governedCommitApprovalFixture.ts | `createApprovalFixture` | absent | 47/1 | 19/1 | new | compliant |
| extension/governedCommit.ts | nested ternary | 1 | 1 | 0 | inherited (fixed by direction) | compliant |
| integrations/credentials/credentialGates.ts | nested ternary | 1 | 1 | 0 | inherited (fixed by direction) | compliant |
| integrations/github-checks/pr-linkage-audit.ts | nested ternary | 1 | 1 | 0 | inherited (fixed by direction) | compliant |
| integrations/github-checks/shield-check-publish.ts | nested ternary | 1 | 1 | 0 | inherited (fixed by direction) | compliant |
| extension/governedCommit.ts | `commitPushOpenPr` | 47/1 | 23/1 | 23/1 | inherited, removed by LD19 | compliant |
| extension/bootstrapServers.ts | file lines; `bootstrapServers`; `offerGovernedCommit` | 527; 277/1; 44/2 | same | same | unchanged inherited | disclosed, not refactored |
| integrations/github-checks/github-checks-client.ts | `sendGitHubRequest`; its request arrow (df5c8021 line 198) | 46/0; 41/2 | same | same | unchanged inherited | disclosed, not refactored |
| test/docs/integration-contracts.test.cjs | 5 nested ternaries; 14 functions over 40 lines or depth 3 | same | same | same | unchanged inherited | disclosed, not refactored |

Function cells are effective lines/nesting. Confirmations behind the inherited rows:
- `github-checks-client.ts` from `function sendGitHubRequest(` to the end of the file is byte-identical at 9c70ad92, df5c8021 and the candidate (the arrow at df5c8021 line 198 is inside it): neither introduced nor worsened, so it is recorded as inherited.
- `bootstrapServers.ts`: the complete PR-range change (9c70ad92...df5c8021) is the one modal line, and the candidate does not touch the file:
  - git show df5c8021:FailSafe/extension/src/extension/bootstrapServers.ts | grep -nE 'showWarningMessage\(msg, \{ modal: true \}' -> 70:      confirm: async (msg) => (await vscode.window.showWarningMessage(msg, { modal: true }, "Yes", "No")) === "Yes",
- `integration-contracts.test.cjs`: #723 adds one comment line to a 1875-line inherited file; the candidate moves that comment onto the entry's own line, so the file is 1875 lines again and the PR's change to it is one line. Its five nested ternaries and fourteen over-limit functions are inherited, line-for-line unchanged (`razor-table-candidate.md`), and are not refactored (owner direction: "Do not refactor bootstrapServers.ts or other unchanged inherited violations").

Plan-time results on the candidate: violations at the candidate 25, every one equal to its 9c70ad92 value (bootstrapServers.ts 3, `github-checks-client.ts` 2, `integration-contracts.test.cjs` 20); nested ternaries on lines the range adds or changes: 0; nested ternaries in every TypeScript file of the range: 0.

**For the Judge's ruling (zero nested ternaries across the full PR range).** The owner's iteration-11 direction asks for zero nested ternaries across the full PR range and also forbids refactoring unchanged inherited violations. The JavaScript file `integration-contracts.test.cjs` (touched by one line) holds five inherited nested ternaries that the earlier TypeScript-only scan did not report. This plan leaves them unchanged and discloses them, because the second instruction is explicit and the amendment's last clause covers them. It demonstrates zero on every line the PR adds or changes and zero in every TypeScript file of the range. If the Judge reads "full PR range" as every line of every touched file, this is a VETO ground and implementation stops.

### LD21 (iteration 11) remediation design, behavior-preserving

Every new file and function meets every limit; no oversized function moves anywhere; refusal and message texts are byte-identical; evaluation order, error handling and security checks are unchanged. The complete candidate is the patch `candidate.patch` (iteration 14: `.failsafe/local/723-iter14/candidate.patch`, sha256 ac9e86282b110146a79fe2875da7307074b9954d1f1d69b50c94527be95f572c, `git patch-id --stable` c9114339f64fd376d61be5a0ec28b71311404603, which supersedes the iteration-11 patch, sha256 90575c410ded8081f67e3eba34ce8b21689bf2c08c09eeab01327108dae45e3c, patch id e940afa14248e537851049ab4e21dc889cb6dc70, by the iteration-14 delta), measured and tested at plan time as recorded below. It is kept in the ignored local folder for the audit and is not committed: it carries the relocated fake credential twice (removed and added lines), which would add two secret-scan findings to the public tree. It is bound by its sha256 and patch id (E1'), and the implement diff reproduces it.

Nested ternaries (each case list is the old expression's complete outcome table; evaluation order is preserved because every condition is side-effect free and is evaluated in the same order):
- **T1 `governedCommit.ts` `readBeforeCommit`:**
  - git show df5c8021:FailSafe/extension/src/extension/governedCommit.ts | grep -nE 'unborn \? null : undefined' -> 117:  const head = pre.code === 0 && FULL_NAME.test(preName) ? preName : unborn ? null : undefined;
  - becomes `headBeforeCommit(pre, preName)`: `if (pre.code === 0 && FULL_NAME.test(preName)) return preName; if (pre.code === 1 && !preName && !pre.stderr.trim()) return null; return undefined;` (exit 0 with a full name: HEAD; silent exit 1: unborn; anything else: unreadable). `governedCommit.ts` 188 -> 194 lines.
- **T2 `credentialGates.ts` `buildCredentialSnapshot`:**
  - git show df5c8021:FailSafe/extension/src/integrations/credentials/credentialGates.ts | grep -nE "typeof value === 'string' \? value.trim" -> 187:      snapshot[key] = value === true ? true : typeof value === 'string' ? value.trim().length > 0 : false;
  - becomes `value === true || (typeof value === 'string' && value.trim().length > 0)` (true: true; a string: non-blank; anything else: false). One line; no line shift.
- **T3 `pr-linkage-audit.ts` `auditPrLinkage`:**
  - git show df5c8021:FailSafe/extension/src/integrations/github-checks/pr-linkage-audit.ts | grep -nE "hasWarn \? 'neutral'" -> 131:  const conclusion: CheckConclusion = hasFail ? 'failure' : hasWarn ? 'neutral' : 'success';
  - becomes `linkageConclusion(findings)`: any fail finding: failure; else any warn: neutral; else success. The old code computed both `some()` calls first; both are pure, so short-circuiting the second changes no result.
- **T4 `shield-check-publish.ts` `publishVerifiedShieldCheck`:**
  - git show df5c8021:FailSafe/extension/src/integrations/github-checks/shield-check-publish.ts | grep -nE "res.status === 201 \? 'unconfirmed-response'" -> 129:      const reason = res.status === undefined ? 'transport-refused' : res.status === 201 ? 'unconfirmed-response' : 'github-error';
  - becomes `notPublished(refusalReason(res.status), res.error, res.status)` with `refusalReason(status: number | undefined): string` (no status: transport-refused; 201: unconfirmed-response; other: github-error). `notPublished` takes `reason: string`, so the type is unchanged.
- **T5 `governedCommitLink.test.ts` (introduced by #715 in this PR):**
  - git show df5c8021:FailSafe/extension/src/test/extension/governedCommitLink.test.ts | grep -nE "assert.match\(run.warning \|\| '', injectionPhase === 'pre-existing'" -> 140:      assert.match(run.warning || '', injectionPhase === 'pre-existing'
  - becomes `assert.match(run.warning || '', EXPECTED_WARNING[injectionPhase])` with a `Record<InjectionPhase, RegExp>` holding the same three regular expressions. This is the only assertion whose text changes in the whole remediation.

Production splits:
- **P1 `pr-linkage-audit.ts` (266 -> 233) and `runLinkageAudit` (60 -> 37 effective):**
  - git show df5c8021:FailSafe/extension/src/integrations/github-checks/pr-linkage-audit.ts | grep -nE '^export async function runLinkageAudit' -> 194:export async function runLinkageAudit(opts: LinkageRunOptions): Promise<LinkageRunResult> {
  - The issue-page loop (10-page cap, `per_page=100`, state=all, PRs separated, `truncated` on a full tenth page, the HTTP-failure result) moves unchanged to the new `pr-linkage-issues.ts` (59 lines) as `fetchIssueWindow(get, base, failed)`. The truncation disclosure moves unchanged to `withTruncationDisclosure(findings, truncated)` in the same file. The PR fetch, the head check and the generic catch stay in `runLinkageAudit`; the loop's throws (a malformed page, `token host mismatch`) still reach that catch. The request order is unchanged: PR first, then pages 1..n.
- **P2 `publishAdvisory` (61 -> 11 effective; iteration 13 said 10):**
  - git show df5c8021:FailSafe/extension/src/extension/github-checks-command.ts | grep -nE '^async function publishAdvisory' -> 69:async function publishAdvisory(opts: GitHubAdvisoryOptions, creds: IntegrationCredentials): Promise<void> {
  - Three exported helpers, each under 40:
    - `approveAdvisory(opts, readContext = readGitContext)` (33): workspace, origin and HEAD, `bindGitRemote`, modal consent, re-read after consent;
    - `reportAdvisory(result, creds)`: the same three messages (iteration 14: the health record `recordIntegrationHealth('github-checks', ...healthFromGitHubPublish(result));` stays in the orchestrator, directly after `const result = await vscode.window.withProgress(` and before `reportAdvisory`, where df5c8021 has it and where the #474 C4 conformance check requires it);
    - `publishLinkageForHead(approved, opts, creds, readContext = readGitContext)`: fresh re-read, slug, PR number, linkage publish, the same two messages.
  - The orchestrator calls them in the old order. `readContext` defaults to the old `readGitContext`, so production behavior is identical; the parameter exists for the differential tests. `if (slug && prNumber) { ... }` becomes `if (!slug || !prNumber) return;` at the end of the function (same outcome). The local `error()` helper is inlined at its two uses (`providerMessage(x ?? 'unknown error', creds)`, identical text). File 152 -> 178.
- **P3 `createPullRequest` (43/3 -> 31/1):**
  - git show df5c8021:FailSafe/extension/src/integrations/github-checks/github-checks-client.ts | grep -nE '^export async function createPullRequest' -> 122:export async function createPullRequest(
  - The status mapping (401/403, 422, other non-2xx, tolerant body parse) moves unchanged to the new `pull-request-response.ts` (25 lines) as `interpretPullRequestResponse(res)`, called inside the same `try`, so a thrown transport error is still mapped by the same `catch`. `github-checks-client.ts` 250 -> 238.
- **P4 `createApprovalFixture` (47/1 -> 19/1; test-only shared fixture):**
  - git show df5c8021:FailSafe/extension/src/test/shared/governedCommitApprovalFixture.ts | grep -nE '^export function createApprovalFixture' -> 60:export function createApprovalFixture(files: string[]) {
  - `fixtureContentId(workspaceRoot, names)` and `fixtureAnswer(contentId)` take the content-id closure and the Git answer table unchanged. `wrap` still routes only `cwd === workspaceRoot` to the fixture. One fixture per `createApprovalFixture` call, as before.

Test files (tests are relocated verbatim. Each moved test keeps its suite title, so Mocha's full titles are unchanged. Each new file re-registers the same `setup`/`teardown` per test or the same per-suite fixture. Shared helpers move to test-only modules):

| Original (df5c8021 lines) | Candidate files (lines) | Shared test-only module |
|---|---|---|
| `governedCommit.test.ts` (285) | `governedCommit.test.ts` (144: ladder, redaction, `redactUrlCredentials`); `governedCommitBinding.test.ts` (114: commit binding suite) | `test/shared/governedCommitMockLadder.ts` (39: `defaultFor`, approval fixture, `gitWith`, `okPost`, `REQ`, `pub`; one module instance, as one file had) |
| `governedCommitLink.test.ts` (455) | `governedCommitLink.test.ts` (182: link offer); `governedCommitIndexGuard.test.ts` (174: #715 index guard); `governedCommitScope.test.ts` (129: #715 nested workspace, unborn, root selectors, pathspec) | `test/shared/governedCommitLinkFixture.ts` (59: `linkWorkspace()` builds the same workspace, identity, no signing, no hooks and IntentService per test; `linkHelpers()` the same history reader, confirmer, governed commit and offer) |
| `governedCommitSelection.test.ts` (428) | `governedCommitSelection.test.ts` (131), `governedCommitSelectionScan.test.ts` (155), `governedCommitSelectionCommit.test.ts` (162) | `test/shared/exactSelectionRepo.ts` (26: `git`, `initExactSelectionRepo()`, the same setup body) |
| `credentialConsumers.test.ts` (351) | `credentialConsumers.test.ts` (200); `credentialProviderConnection.test.ts` (75: the requireCredential/providerConnection suite); `credentialConsumers.governedCommit.test.ts` (60: the governed-commit test with its own `createApprovalFixture(['.gitignore'])`, which in the original only that test used) | `test/integrations/credentials/consumerHarness.ts` (42: `TOKEN`, `WS`, `RecordingUi`, `FakeEndpoints`, `h`, `flush`, `migrate`) |
| `github-token-egress.test.ts` (425) | `github-token-egress.test.ts` (230: G1-G8); `github-token-egress.publication.test.ts` (129: G9, GRB-12, GRB-13, GRB-14, S9 with the suite's approval fixture, which in the original only these used) | `test/integrations/github-checks/egressHarness.ts` (80: transports, local server, credential fakes, `fakeGit`) |

- **S6** the gitlink test (`#715: ignored staged gitlink at ${injectionPhase} ...`, 53 -> 38 effective): three non-assertion helpers move to module level in `governedCommitIndexGuard.test.ts`:
  - `cachedDiffStatus(root, withOverride, outsideSelection)`, the same `spawnSync` argv;
  - `atInjectionSeam(phase, args)`, the same `checkout -b` / `add` condition;
  - the `IGNORED_SUBMODULE` string.
  The local `check` and `stageGitlink` keep their names and calls, so every assertion except T5 is textually identical.
- **S7** the governed-commit consumer test (41 -> 27 effective): the mocked Git runner moves verbatim to module level as `git` in `credentialConsumers.governedCommit.test.ts`; the test body and its assertions are unchanged.

### Differential tests (new; implement red-first)

The units and their outcome tables are pinned by six new test files (17 tests), each file within the limits:
- `governedCommitHeadBefore.test.ts` (T1);
- `credentialSnapshotSetting.test.ts` (T2, through `buildCredentialSnapshot`, 14 values);
- `pr-linkage-issues.test.ts` (T3; P1 request order, page cap, truncation, HTTP failure, malformed page, PR-head mismatch requesting no issues);
- `shield-check-refusal.test.ts` (T4);
- `pull-request-response.test.ts` (P3 statuses and body tolerance; `createPullRequest` still mapping 422 and a thrown transport error);
- `githubAdvisoryApproval.test.ts` (P2, extension host, with the VS Code message functions stubbed and the Git context injected):
  - the refusals before consent on a missing origin, a missing HEAD and a remote that does not bind (iteration 12, note N3: the no-workspace refusal is not covered by these tests; it is unchanged code inside `approveAdvisory`);
  - a declined consent;
  - a HEAD change during consent;
  - the consent text naming the API base, repository and token origin;
  - the five report messages (iteration 14: no health-record assertion; the record is in the orchestrator, not exported, and its placement is pinned by the unchanged #474 C4 source check, as at df5c8021);
  - the linkage refusal on a changed origin or HEAD, before any PR lookup or request.

  No case reaches the network or `gh`.

Protocol at implement:
1. Red: commit the six test files alone on the plan commit; `npm run compile` must fail, naming exactly the missing exports (`headBeforeCommit`, `linkageConclusion`, `refusalReason`, `approveAdvisory`, `reportAdvisory`, `publishLinkageForHead`, and the modules `pr-linkage-issues` and `pull-request-response`). Record the output. (Iteration 12, note N7: `credentialSnapshotSetting.test.ts` imports only the existing `buildCredentialSnapshot`, so it compiles and passes at the red step; it is a characterization test of T2, not a red test.) (Iteration 14 correction, from the red commit c20792b5, `implement-iter13/red-compile.txt`, rc 2: N7 was wrong. `credentialSnapshotSetting.test.ts` also imports the test-only module `./consumerHarness`, which the candidate adds, so the red compile also reports TS2307 for it; and `pr-linkage-issues.test.ts` reports three TS7006 implicit-any parameters (lines 29, 36, 45) that follow from the missing `pr-linkage-issues` types. Those 12 errors are the complete red output. The red step is done (c20792b5) and is not repeated in iteration 14.)
2. Green: apply the rest of the candidate; every differential test passes.
3. **X1** (`razor11-equivalence.cjs`, sha256 8a3dea665ebf7c8ff1b1a864c5fe34d91b7ce74204dcb1105831e3ba7e58341f): each removed ternary is compiled from the df5c8021 blob's own source line, located by its text, and evaluated beside the compiled replacement. Plan time: T1 160 inputs, T2 17, T3 85, T4 17, 0 differences.
4. **X2** (same script): over the production files, the multiset of normalized removed code lines against added code lines. The difference set (29 lines only removed, 77 only added) is listed in `plan-iter11/equivalence-candidate.txt`; the script prints its SHA-256 as `X2 difference-set sha256: 1dc201ca3bbbfe81c9126189c47d299d707ca229cd8e6d3338fd10db8684748e`. It consists only of:
   - the five ternary rewrites;
   - the new signatures, types and imports;
   - calls to the extracted helpers;
   - `return;` becoming `return undefined;` in `approveAdvisory`;
   - the inverted `slug && prNumber` guard;
   - the inlined `error()` helper;
   - `readGitContext(root)` becoming `readContext(root)`;
   - closing braces.

   The implement run must reproduce this hash.

Relocation proof (tests are moved, not changed):
- **Static inventory** (`razor11-test-inventory.cjs`, sha256 d8bf1e2de80dc3ce95b9f5c8b6e0500349c6b9c003a4b855ee380802c595bdcd): one line per assertion (`full title :: assertion text`, whitespace collapsed), including helper assertions. It runs over the five original files at df5c8021 and over their candidate versions plus the eight new split test files and five shared modules (the two file lists are `plan-iter11/test-inventory-files.txt`): 426 lines before and 426 after. `plan-iter11/test-inventory.diff` is exactly one changed line, T5. The two full inventories (sha256 42c8d9af5ddc99a5e598d16be32e625b4e5c4ffbd1a16f86f7f8fd5f48b22483 at df5c8021, 262bb1cf4d010de81019c227c9512ac2b2afed0ff4cf0ba4dd93fe71c2dd8e80 on the candidate) are kept in `.failsafe/local/723-iter11/` and not committed, because they repeat the tests' fixture repository slugs (20 publication-boundary findings); the committed script regenerates them.
- **Runtime titles:**
  - plain Mocha `--dry-run` over the relocated plain suites: 71 full titles at df5c8021 and 71 at the candidate, identical (`titles-plain-*.txt`);
  - extension host (`vscode-test --label default`): the 47 passing titles of `governedCommitLink` and `credentialConsumers` at df5c8021 equal the 47 relocated titles at the candidate. The only additions are the four new `githubAdvisoryApproval` tests (iteration 12, note N4: `titles-host.diff` also lists the snapshot test, which runs in plain Mocha, not in the host; the host command gives 51 passing, 47 relocated plus 4. Iteration 13, audit #1190 N3: the runtime-title diffs repeated on the implemented head, under Unit and suite gates at implement, regenerate the host titles, and the committed host-title evidence is that regenerated diff, 47 relocated plus 4).
- Plan-time runs on the candidate, Node 22.24.0:
  - plain Mocha over the 13 governed-commit files (the nine plus Binding, SelectionScan, SelectionCommit and HeadBefore): 127 passing, 1 pending (M5, POSIX only); before, the nine gave 125 passing, 1 pending, and the 2 additions are HeadBefore;
  - plain Mocha over every `github-checks` test plus the snapshot test, exactly as in CI Commands: 160 passing (re-measured in iteration 12; iteration 11's 169 counted a wider, unrecorded file set);
  - extension host over the Link family, the credential family and `githubAdvisoryApproval`, exactly as in CI Commands: 51 passing (iteration 12, note N4; iteration 11 said 52);
  - `tsc --noEmit` rc 0; eslint 0 warnings on every touched and new file;
  - `test:runner-coverage` PASS (828 files, all claimed);
  - FX1003 91/91 after re-anchoring.
  M5 and M6 are in `governedCommitManifestMode.realGit.test.ts`, which this iteration does not touch.

### Iteration 14 amendment (regression found at the iteration-13 implement)

**Stopped implement, disclosed.** After audit PASS #1192 the iteration-13 implement committed the red step c20792b5 (the six differential test files alone) and the green step b32c621d (the rest of the candidate; `git diff 51bdb75c b32c621d -- FailSafe docs/FEATURE_INDEX.md docs/architecture | git patch-id --stable` = e940afa14248e537851049ab4e21dc889cb6dc70, E1' met). Its required `npm test` gate then failed on one check the candidate did not touch, and a fix needs a change outside the candidate, so implementation stopped under E1' ("a needed change outside the candidate stops implementation and is reported"). No implement gate and no implement ledger entry were written. Both commits stay on the branch (history preserved, not reset); the iteration-14 implement builds on them. The logs are in the ignored folder `.failsafe/governance/evidence/issue-723/implement-iter13/` (`gate-npm-test.txt`, `red-compile.txt`).

**Finding.** `npm test` (default configuration) at b32c621d: 6462 passing, 35 pending, 3 failing. Two are the known host failures (`vendorVoiceSource`, `packageVoicePack`: the PATH `tar` cannot read `C:` paths). The third is a regression:

```
integration status-evidence wiring in other lanes' handlers (#474 C4, source)
  github-checks-command.ts [after const result = await vscode.window.withP]: the recorder call sits before the first return:
  AssertionError: "recorder call not found after the anchor: recordIntegrationHealth('github-checks', ...healthFromGitHubPublish(result));" !== undefined
```

`src/test/integrations/conformance/capability-conformance.test.ts:83` is a source-text contract: the recorder call must follow the anchor `const result = await vscode.window.withProgress(` and precede the first `return` after it. P2 moved the recorder into `reportAdvisory` (above the anchor, which stays in the orchestrator). Runtime behavior was unchanged, but the static contract broke. The plan-time verification ran the three focused CI commands and not the full `npm test`, so the miss was not caught before audit.

**Choice: option A** (the recorder returns to the orchestrator; the conformance check and its row are unchanged). Option B (editing the conformance row) is rejected: A meets every Razor limit, and B would weaken a cross-lane contract test (#474 C4) to fit a refactor. Razor and owner Option 2 check for A:
- `publishAdvisory` 11 effective lines, depth 1 (was 10/1); `reportAdvisory` 10/1 (was 11/1); `github-checks-command.ts` 178 lines (unchanged); no nested ternary.
- No complexity moves or is duplicated: one line returns to where df5c8021 has it (after `withProgress`, before the messages). Evaluation order is the same as at df5c8021 and at b32c621d: publish, record health, show the message, then linkage.
- The full-range Razor measurement shows no new or increased violation (results below).

**The delta** (relative to b32c621d; `.failsafe/local/723-iter14/delta-from-b32c621d.patch`, sha256 4282c8f471f99f695d4529540ff08677e55e19bff7235d04adc65bc4027ff7db, patch id 33451023e10d1b06dd222cf0992a911f8312da8b; 3 files, 11 insertions, 23 deletions):
- `github-checks-command.ts`: `recordIntegrationHealth('github-checks', ...healthFromGitHubPublish(result));` is removed from `reportAdvisory` and added in `publishAdvisory` directly after the `withProgress` call and before `reportAdvisory(result, creds);`. The `reportAdvisory` doc comment becomes `/** Tell the user what the advisory post did. */`.
- `githubAdvisoryApproval.test.ts`: the `reportAdvisory` test no longer stubs the health store or asserts the five records, because `reportAdvisory` no longer records. Its title becomes `reportAdvisory: shows the local-only, published or failed message`; the five message assertions are unchanged. The now-unused `integration-health` import is removed (90 lines; largest function 16/0). Runtime coverage of the record's placement is the #474 C4 source check, as at df5c8021 and on main.
- `docs/architecture/integrations/github-checks.md`: three FX1003 citations of `github-checks-command.ts` are re-anchored, with the anchor text unchanged: `:113` -> `:162` (the recorder), `:124` -> `:123` and `:143` -> `:142` (one-line shift). The total stays 36 re-anchored citations.

**New candidate binding.** `.failsafe/local/723-iter14/candidate.patch` = `git diff 51bdb75c <candidate tree> -- FailSafe docs/FEATURE_INDEX.md docs/architecture`, sha256 ac9e86282b110146a79fe2875da7307074b9954d1f1d69b50c94527be95f572c, patch id c9114339f64fd376d61be5a0ec28b71311404603 (39 files, 1772 insertions, 1234 deletions). It is not committed, for the same reason as before (the relocated fake credential appears twice).

**E1' (iteration 14, two parts).** Let H be the implement head:
- (a) `git diff 51bdb75c H -- FailSafe docs/FEATURE_INDEX.md docs/architecture | git patch-id --stable` = c9114339f64fd376d61be5a0ec28b71311404603;
- (b) `git diff <iteration-14 plan commit> H -- FailSafe docs/FEATURE_INDEX.md docs/architecture | git patch-id --stable` = 33451023e10d1b06dd222cf0992a911f8312da8b. The plan commit carries b32c621d's tree on these paths, so this is the delta.

A needed change outside this candidate stops implementation and is reported.

**Implement protocol (iteration 14).**
1. Re-capture the intent lock for this plan.
2. Red: on the plan commit, run the #474 C4 conformance check in the extension host and record that it fails as above.
3. Green: apply the delta as one implement commit, whose message repeats the scoped `[no-e2e: bootstrapServers.ts — ...]` token verbatim (b32c621d already carries it).
4. Run the "Unit and suite gates at implement", including the full `npm test` default configuration.

c20792b5 is the red step of the six differential test files and is not repeated.

**Pre-audit verification, required (iteration 14).** The plan-time runs of a candidate include the full `npm test` (default configuration), not only the focused commands, and the plan records its counts and every failure. `npm test` is already a CI command and a required gate (D4), so this adds no scope; it moves the check before the audit so this class of miss cannot recur.

**Plan-time results on the iteration-14 candidate** (scratch worktree from b32c621d plus the delta; Node 24.19.0, while iteration 11 used 22.24.0):
- `npm run compile` rc 0;
- #474 C4 conformance (`vscode-test --label default --run out/test/integrations/conformance/capability-conformance.test.js`): 9 passing, including `github-checks-command.ts [after const result = await vscode.window.withP]: the recorder call sits before the first return`;
- the 13 plain-Mocha governed-commit files: 127 passing, 1 pending;
- plain Mocha github-checks plus snapshot: 160 passing;
- the extension-host command: 51 passing. One host title changes against iteration 13 (`reportAdvisory: records health and shows ...` -> `reportAdvisory: shows ...`), so the regenerated host-title diff at implement shows 47 relocated titles plus 4 new ones, with that wording;
- `razor11-measure.cjs --range 9c70ad92 --revs 9c70ad92,df5c8021,WORKTREE --markdown`: compared with the same table at b32c621d, exactly two cells differ, `githubAdvisoryApproval.test.ts` (102 lines / 25/1 -> 90 / 16/0) and `publishAdvisory` (10/1 -> 11/1). There is no new or increased violation, and every remaining violation equals its 9c70ad92 value. The table is `plan-iter14/razor-table-candidate.md`;
- X1: T1 160, T2 17, T3 85, T4 17 inputs, 0 differences. X2: 8 files changed, 80 code lines removed and 128 added (iteration 13: 79 and 127), 29 only removed and 77 only added; difference-set sha256 1dc201ca3bbbfe81c9126189c47d299d707ca229cd8e6d3338fd10db8684748e, unchanged. The one extra removed/added pair is the recorder line: against df5c8021, `git diff -U0` now reports it as removed and re-added instead of as context. It pairs in the multiset, and the doc comment is not a code line, so the difference set is byte-identical to `plan-iter11/equivalence-candidate.txt` apart from that count line (`plan-iter14/equivalence-candidate.txt`);
- the static assertion inventory does not cover `githubAdvisoryApproval.test.ts` (a differential test, not a relocated one), so it is unchanged: 426 lines before and after, with the diff exactly T5, and the candidate inventory sha256 262bb1cf4d010de81019c227c9512ac2b2afed0ff4cf0ba4dd93fe71c2dd8e80, as in iteration 11;
- FX1003 `node --test src/test/docs/integration-contracts.test.cjs`: 91/91; eslint `--max-warnings 0` on the two changed source files: rc 0;
- `npm test` (default configuration): 6463 passing, 35 pending, 2 failing in the default configuration (621/621 census), then 19 passing in the architecture-index configuration; script rc 1. The two failures are the known host failures, verbatim: `1) voice vendor source pins #707 / tar extracts approved member bytes without writing arbitrary paths: AssertionError [ERR_ASSERTION]: tar (child): Cannot connect to C: resolve failed ... 2 !== 0` (`vendorVoiceSource.test.js:71`) and `2) package-voice-pack.cjs exact asset inventory #707 / positive producer creates archive and sha256 with exactly six required assets: AssertionError [ERR_ASSERTION]: tar: C\:\\Users\\...\\failsafe-voice-verify-kZqstn: Cannot open: No such file or directory ... 2 !== 0` (`packageVoicePack.test.js:94`). Against b32c621d (6462 passing, 3 failing) the #474 C4 failure is gone and nothing new fails. No pip Application Control failure appeared in this run.

**Observation (not a change).** At the stopped implement, `npm run test:node` failed once in `g4RepoIntegrity.test.cjs` with ENOENT on a `copyfile` inside its temporary falsification repository (`gate-test-node.txt`: 1577 pass, 1 fail). Run alone it passed 2/2 (`gate-test-node-g4-rerun.txt`), and the file is unchanged in the PR range. It is recorded as an intermittent host observation; the implement re-runs `test:node` and reports the result as it is.

### Affected Files

- Production: `github-checks-command.ts`, `governedCommit.ts`, `credentialGates.ts`, `github-checks-client.ts`, `pr-linkage-audit.ts`, `shield-check-publish.ts`; new `pr-linkage-issues.ts`, `pull-request-response.ts`.
- Tests: the five split files and the shared fixture as tabled above; `integration-contracts.test.cjs` (the one comment moved onto its entry line); the six differential test files.
- Docs:
  - FX1003 citations re-anchored where code moved: 36 citations in `docs/architecture/integrations/github-checks.md`, `governed-commit-pr.md`, `shield-receipts.md` and `docs/architecture/INTEGRATION_PORTFOLIO.md`, each to the anchor's new line (or its new file) with the anchor text unchanged. The exception is the T3 citation, whose anchor becomes `export function linkageConclusion(...)`. FX1003 is 91/91 with them and 90/91 without them.
  - `docs/FEATURE_INDEX.md` rows FX914, FX926, FX965, FX1005, FX1008, FX885, FX971 and FX864 name the new modules and test files.
  - `docs/ARCHITECTURE_PLAN.md` (LD20, applied by this plan commit).
- Evidence: the three scripts and `plan-iter11/` (measurement, tables, inventory file lists and diff, titles, equivalence listing), committed with this plan; the candidate patch and the two full inventories stay in `.failsafe/local/723-iter11/`, bound by sha256.
- Not changed: `bootstrapServers.ts`; `sendGitHubRequest`; `.github/workflows/**`; versions; dependencies; allowlists (no `no-bare-git`/`no-bare-exec` change); the secret-scanner allowlist.
- The fake credential `tok_SECRET_value_1234` moves with its declaration from `credentialConsumers.test.ts:26` to `consumerHarness.ts:10`. It is the same pre-existing finding (`secret_scanner --files`), relocated, not allowlisted, and remains the owner's decision.

Implementation binding (**E1'**): `git diff <plan commit> <implement head> -- FailSafe docs/FEATURE_INDEX.md docs/architecture | git patch-id --stable` must equal e940afa14248e537851049ab4e21dc889cb6dc70, the candidate's patch id. (Iteration 14: superseded by the two-part E1' in "Iteration 14 amendment": from 51bdb75c to the implement head the patch id is c9114339f64fd376d61be5a0ec28b71311404603; from the iteration-14 plan commit to the implement head it is 33451023e10d1b06dd222cf0992a911f8312da8b.) A needed change outside the candidate stops implementation and is reported; it is not added under this plan.

### E2E coverage gate

`bootstrapServers.ts` is an E2E surface. Its only PR-range change is the #476 modal confirm, which has no automated test (admission finding at df5c8021). The owner authorized this remedy: `.failsafe/governance/evidence/issue-723/OWNER-E2E-TOKEN-AUTHORIZATION.md` (sha256 2ef061a4881186633e9ed30e55c53705146154df9f597d36e45af94a15bc91b8) quotes the three owner messages verbatim with their provenance (iteration 12, audit #1188 V2). Its conditions bind this plan: the token covers only the modal consent-dialog change; the complete PR-range change to the file is re-verified at implement and seal to be only that line; installed-host acceptance step 4 must demonstrate the actual modal behavior before merge admission and is recorded PENDING until performed (iteration 13, audit #1190 N1: no repository artifact defines step 4 yet; the installed-host checklist entry this section names below is where it is first defined); planned manual testing is never reported as coverage. The implement commit message carries the scoped token `[no-e2e: bootstrapServers.ts — the only change is the #476 modal confirm of the governed commit (line 70); covered by installed-host acceptance step 4, PENDING]`. The token is per file and grants nothing for any other file. Release mode (`FAILSAFE_GATE_MODE=release`, base 9c70ad92) must log its `[e2e-gate] AUDIT:` line for `bootstrapServers.ts` and pass. Hosted CI does not run this gate, so the AUDIT line is shown from the local release-mode run. The installed-host checklist records step 4 as the coverage, PENDING, with an evidence template.

### Unit and suite gates at implement

The full CI Commands, plus:
- X1 and X2 as above;
- the static inventory and runtime-title diffs repeated on the implemented head;
- the Razor measurement at 9c70ad92, df5c8021 and the implemented head, with 0 new or worsened violations and every remaining violation equal to its 9c70ad92 value;
- `git diff --stat df5c8021 HEAD` listing only the candidate's files plus governance records.

Simplification Test (`/qor-refactor`):
1. Removed:
   - five nested ternaries;
   - three over-limit production functions (`publishAdvisory`, `runLinkageAudit`, `createPullRequest`) and one over-limit fixture function;
   - two over-limit tests;
   - five over-limit test files.
2. Each over-limit unit mixed separate decisions: consent with reporting, transport with pagination, publication with response mapping.
3. Must not change: messages, refusal texts, Git and HTTP request order, the consent and re-read points, the generic linkage error, token placement, test titles and assertions (except T5's equivalent lookup).
4. Evidence:
   - X1 (old source against new code);
   - X2 (pinned difference set);
   - the static and runtime test inventories;
   - the differential tests;
   - unchanged suites green.
5. Easier to understand: each helper names one step.
6. No defensive check is removed: the bindings, re-reads, head check, catch and page cap each move intact.
7. Equivalence: X1 0 differences; X2 hash reproduced; inventory diff exactly T5.

### Publication boundary (repository is public)

`publication_boundary_lint` stays at 754 findings. The new modules and evidence add no slug, absolute path, account name or e-mail address.

## Boundary regressions each test must catch (audit #980 advisory)

| L3 boundary | Regression | Test that fails under it |
|---|---|---|
| no egress before consent | a pre-consent `fetch`, `ls-remote`, `push`, `remote show`, `remote set-head`, or any command off the allowlist | F2 (allowlist), F8 (e) |
| no program before consent | a `-c core.fsmonitor=<program>`, `-c filter.<d>.clean=<command>`, unnamed driver or other `-c` key before consent | F8 (a)-(d), F2 |
| guard always active in production | production selects `baselineGuard`, reads the baseline variable, or loads the guard dynamically | I1-I3 (proved red by I4-I6); the selector check in each guard suite |
| guard always active for direct callers | `commitPushOpenPr` pushes without `approvedPublication`, or with a forged scope | F6, F7 |
| create-only | push overwrites or fast-forwards an existing remote branch | G4, G5, G13 |
| immutable SHA | push sends a branch name (moved tip) or tags | G3, G8 |
| exact base | unpublished ancestor, replacement parent, moved base, decoy ref accepted as base | G1, G6, G11, G16 |
| exact paths | extra, missing or duplicate path accepted | G2, G10 |
| destination | changed push URL reaches `ls-remote` or push | G15 |
| no program before consent, submodules (iteration 4) | the pre-consent status loses `--ignore-submodules=all` (or uses `untracked`), letting an initialized submodule's own clean filter run | D6, D7 (marker), F2 and F8 (f) (allowlist) |
| no program before consent, index readers (iteration 5) | an index-reading pre-consent command (`status`, `ls-files` either form) without `-c core.fsmonitor=false` | M1 (marker, guarded lookup seen), F2 and F8 (g), (h) |
| approved mode equals staged mode (iteration 5, 6) | approved mode taken from the filesystem bit when Git does not trust it, the cached mode when Git does trust it (Windows filemode true/unset), or an unreadable `core.filemode` accepted | M2, M3, M4 |
| orchestration stays bounded (iteration 8) | the staging or verification logic moves back into `commitPushOpenPr` or a helper grows past the limits | Razor measurement at implement and seal (no test asserts line counts) |
| observed mode is Git's (iteration 7) | group or other execute bit without the owner bit approved as `100755` | M5 (POSIX), M6 (every platform) |

## Section 4 Razor declarations

| Unit | At 1ce100c4 | Target | Kind |
|---|---|---|---|
| `governedCommitPublication.ts` | new | file at most 250, functions at most 40, nesting at most 3 | new |
| `governedCommit.ts` | 407 | at most 365 | pre-existing, disclosed reduction |
| `commitPushOpenPr` | 227 | at most 185, no new logic | pre-existing, disclosed reduction |
| `runGovernedCommitFlow` | 46 | at most 40 | brought within limit |
| `governedCommitFlow.ts` | 208 | at most 215 | within limit |
| new test files, `publicationGitFixture.ts`, `preConsentAllowlist.ts`, `publicationBaselineIsolation.test.cjs` | new | at most 250 (fixture at most 150; allowlist helper and isolation check at most 120) | new |
| `governedCommitLink.test.ts`, `github-token-egress.test.ts`, `governedCommitSelection.test.ts`, `credentialConsumers.test.ts`, `governedCommit.test.ts` | 455, 425, 428, 351, 285 | no growth | pre-existing, disclosed |
| (iteration 4) `governedCommitSelection.ts` | 238 at 215f8dd9 | at most 240; `snapshotExactSelection` grows at most 1 line (pre-existing length measured and disclosed) | within file limit |
| (iteration 4) `governedCommitDiscovery.test.ts`, `governedCommitPublication.flow.realGit.test.ts`, `preConsentAllowlist.ts` | 175, 161, 83 at 215f8dd9 | at most 250, 250, 120 | within limit |
| (iteration 5) `snapshotExactSelection` | 119 lines at d7877bbc | orchestrator at most 40; every helper at most 40, nesting at most 3 | brought within limit (LD17) |
| (iteration 5) `governedCommitSelection.ts`, new `governedCommitSelectionFiles.ts` | 239, new | at most 200, at most 160 | within limit (split justified in LD17) |
| (iteration 5) new `governedCommitManifestMode.realGit.test.ts`; `preConsentAllowlist.ts`; flow suite | new; 85; 163 | at most 200; 120; 250 | within limit |
| (iteration 8, correction) `governedCommit.ts`; `commitPushOpenPr` | main 9c70ad92: 209; 58. ff607167: 331; 171 | at most 250 (188 measured in trial); at most 40 (27) | file: introduced by this PR (main 209, within limit); function: pre-existing on main (58 > 40, nesting 1), grown by this PR to 171 (nesting 4); both removed by LD19 |
| (iteration 8) new `governedCommitStaging.ts` | new | at most 250 (189), functions at most 40 (35), nesting at most 3 (2) | new |
| (iteration 7) `governedCommitManifestMode.realGit.test.ts`; `governedCommitSelectionFiles.ts` | 135; 155 | at most 200, test bodies at most 40; unchanged length | within limit |
| (iteration 11) `publishAdvisory`; `runLinkageAudit`; `createPullRequest`; `createApprovalFixture` | 61/2; 60/3; 43/3; 47/1 at df5c8021 | at most 40, nesting at most 3 (11/1 (iteration 14; 10/1 in iteration 13); 37/2; 31/1; 19/1 measured on the candidate) | worsened or new; brought within limit (LD21) |
| (iteration 11) `pr-linkage-audit.ts`; `github-checks-client.ts`; `github-checks-command.ts`; `governedCommit.ts` | 266; 250; 152; 188 | at most 250 (233; 238; 178; 194) | `pr-linkage-audit.ts` worsened, brought within limit; others within limit |
| (iteration 11) new `pr-linkage-issues.ts`, `pull-request-response.ts`, split test files, shared test modules, differential test files | new | file at most 250, functions at most 40, nesting at most 3 | new |
| (iteration 11) `governedCommitLink.test.ts`, `github-token-egress.test.ts`, `governedCommitSelection.test.ts`, `credentialConsumers.test.ts`, `governedCommit.test.ts` | 455, 425, 428, 351, 285 at df5c8021 | at most 250 (182, 230, 131, 200, 144); every `test()` at most 40 | worsened or new; split (LD21); supersedes the "no growth" row above |
| (iteration 11) five nested ternaries (`governedCommit.ts`, `credentialGates.ts`, `pr-linkage-audit.ts`, `shield-check-publish.ts`, `governedCommitLink.test.ts`) | 5 | 0 | four inherited and one introduced; removed (LD21) |
| (iteration 11) `bootstrapServers.ts` (527; `bootstrapServers` 277; `offerGovernedCommit` 44), `sendGitHubRequest` (46) and its request arrow (41/2), `integration-contracts.test.cjs` (1875; 5 nested ternaries; 14 functions) | equal at 9c70ad92 | unchanged | unchanged inherited; disclosed, not refactored (LD20) |

## Audit note dispositions (iteration 1)

- **N1**: answered in the design dialogue record: the 2026-12-03 directive is the owner's chat instruction to this session and does not answer O1, O2 or O3.
- **N2**: no change; closure stays conditional (Phase 3 step 8).
- **N3**: adopted. LD5 compares full ref names; decoys are discarded; G16 tests it; the decoy-refusal residual is in the limitations and the contract.
- **N4** (case-insensitive loose refs on NTFS): accepted as fail-closed. The pre-consent `refs/heads/<branch>` probe matching a case variant only refuses publication; packed variants are not matched, but the branch name is FailSafe-generated (`<prefix>/<action>-<14 digits>`) and the push is by SHA to a create-only remote ref, so no publication widening. No change.
- **N5**: adopted as disclosure. The program-running transport settings are named in the limitations and in the contract text (Phase 3); no code change, they are same-principal configuration.
- **N6** (grafts change `bindCommit`'s `git log --format=%P`): accepted. Publication relies on LD2's raw `--no-replace-objects cat-file commit` parent, which a graft does not change (audit P3); `bindCommit` remains a local provenance check. No change.
- **N7-N9**: no action required.

## Audit note dispositions (iteration 2)

- **V1**: LD13 and `publicationBaselineIsolation.test.cjs` (I1-I6) added; each guard suite starts with a selector check.
- **V2**: F2 strips only the four exact blanking values for drivers named by the same run's config output; F8 proves the matcher rejects program-running `-c` values.
- **N1**: G16(a) deletes the base with `git -C <bare> update-ref -d refs/heads/main`.
- **N2**: the baseline run is plain Mocha with a one-process `VAR=value` prefix (commands named in Phase 1); never `vscode-test`; no environment change outside that process.
- **N3-N5**: no action required.

## Review dispositions (iteration 4)

- **Codex P1 4791182643** (215f8dd9, `governedCommitSelection.ts:133`): confirmed on Git 2.55.0.windows.3 (Phase 4 verification); answered by LD14 and Phase 4. The reviewer's suggested flag is adopted as `--ignore-submodules=all`; the reviewer's regression is D6-D7, plus the allowlist pin F2/F8 (f).

## Review dispositions (iteration 5)

- **Codex P1 4793033550** (d7877bbc, `governedCommitSelection.ts:216`): confirmed on Git 2.55 Windows (probe row 07; unit probe). Answered by LD15, M1 and F8 (g)-(h). The iteration-4 miss is recorded as Shadow Genome #391.
- **Codex P1 4793033562** (`:116`): confirmed (119 lines). Answered by LD17, a behavior-preserving split with the Simplification Test, proved by the unchanged suites and unchanged red cases (protocol step 3).
- **Codex P2 4793033569** (`:215`): confirmed through the compiled flow under the documented platform override. Answered by LD16, M2 and M3. Partial mutation assessed: no rollback (LD10); the false trigger is removed.

## Audit note dispositions (iteration 5, audit #1085)

- **V1** (blocking): adopted. LD16 now applies on every platform. Git reports `core.filemode` false -> cached mode via the LD15 argv; true or unset -> observed bit (always `100644` on Windows, what Git stages); anything else refuses. New native M4. M3 runs natively. F2's expected-seen filter, probe row 13, the limitation, the post-consent disposition, D1 and the contract sentence are updated. Re-measured here on Git 2.55 Windows (`.failsafe/governance/evidence/issue-723/plan-iter6/filemode-staging-probe.sh` and `.log`): Git stages `100644` with filemode true and unset, and `100755` with false.
- **N1**: adopted in the limitation (branch-dependent configuration such as `includeIf "onbranch:..."`; refusal after staging, fail-closed).
- **N2**: adopted. The limitation and the line-98 contract clause state that after a staged-index refusal the new branch stays checked out with the selected files staged; refusal texts are unchanged.
- **N3**: adopted. LD16 states one read per snapshot in `captureApprovedFiles`, before the first `lstat`. M3 asserts no `hash-object` precedes the read.
- **N4**: noted. The 200-line target for `governedCommitSelection.ts` is tight. The implement report measures it, and any overrun is named there with the line count and still stays within the 250-line limit.
- **N5** (tracked symlink present as a regular file under filemode false refuses `Git file mode is untrusted`, where Git would stage 100644), **N6** (the exit-0-empty branch is mock tolerance only, now named in LD16), **N7** (network-share `.git`, `include.path` or `core.hooksPath`: environmental, not program execution): recorded observations, no change.

## Review dispositions (iteration 7)

- **Codex P2 4794400631** (0c335c92, `governedCommitSelectionFiles.ts:136`): confirmed by the owner's Linux matrices (comments 7418875365, 7489203802) and by M6 on this host. Answered by LD18, M5 and M6.
- The second open review finding (`governedCommit.ts` staged-manifest and orchestration Razor, staging `87c18f73`) is not in this iteration; it stays open.

## Review dispositions (iteration 8)

- **Codex P1 4794400635** (0c335c92, `governedCommit.ts:170`): confirmed by measurement against main 9c70ad92 (209 -> 331 lines; `commitPushOpenPr` 58 -> 171). Answered by LD19 and Phase 7, adopting the owner's tested extraction `87c18f73` (equivalence evidence in reply 4813335993) with its anchor reconciliation `3838517d`.
- The iteration-1 Razor rows that called these findings pre-existing measured against 1ce100c4 (PR branch, not main); corrected in the exclusions and the Section 4 Razor declarations.

## Audit note dispositions (iteration 8, audit #1179)

- **V1** (test-failure): adopted. Suite identity is no longer presented as the equivalence proof; E1 (blob identity), E2 (moved literals and argv) and E3 (mutant self-test) are added, Simplification items 4 and 7 and D4 restated, and the suite coverage gap is disclosed as a residual.
- **V2** (specification-drift): adopted. The file finding is introduced by this PR; the `commitPushOpenPr` finding is pre-existing on main (58 lines) and grown by this PR (171, nesting 4). Stated separately in the exclusions and the Razor row.
- **N1**: adopted (FX885 label); iteration 10 corrects this disposition: the label is in two places and both change (audit #1181 V1). **N2**: `npm test` and full `test:node` run at implement (CI Commands).

## Audit note dispositions (iteration 9, audit #1181)

- **V1** (specification-drift): adopted. Both `3838517d` label locations change (FX885 row and the contract's `governedCommitStaging.ts` bullet), with exact before and after text under Affected Files; the #1179 N1 disposition is corrected above.
- **V2** (specification-drift): adopted. D2 now allows exactly `87c18f73` in production and, in docs, `3838517d` with the stated conflict resolutions and exactly the two label changes.
- **V3** (test-failure): adopted. The evidence script is committed with this iteration and E2c pins the SHA-256 of its complete normalized moved-code diff; the allowed difference kinds are listed in full, and iteration 9's open "wrapper change" category is removed. E3 runs eight mutants, including the two condition-only mutants, and the plan-time run detects all eight with E1 and with E2.
- **Note, E2 scope**: adopted in the residual: E2a and E2b do not check conditions; conditions and regex literals are bound by E2c's pinned diff and by E1; whitespace-only and comment-only changes by E1 alone.
- **Note, ledger ordering**: entry #1179 carries Timestamp 2026-12-10T05:10:00Z, later than its commit `eb173cb7` and than #1180. The entry is chained and is not rewritten (no ledger re-chain is authorized); this note records the ordering anomaly, and #1182 is timestamped from the clock at writing.

## Feature Inventory Touches

| entry_id | operation | test_path | test_descriptor |
|---|---|---|---|
| FX885 | MODIFIED | FailSafe/extension/src/test/extension/governedCommitPublication.guard.realGit.test.ts | an unpublished ancestor, extra path, existing or concurrently created remote branch or moved remote base refuses publication; the push sends the approved SHA (not a moved tip) and no tags |
| FX885 | MODIFIED | FailSafe/extension/src/test/extension/governedCommitPublication.remote.realGit.test.ts | a replacement parent, invalid approvals, changed destination or missing exact base (decoy refs ignored) refuses; a clean single-parent commit on the remote base, including from a nested workspace, is accepted with exactly the approved paths |
| FX885 | MODIFIED | FailSafe/extension/src/test/extension/governedCommitPublication.flow.realGit.test.ts | the prompt names repository, base ref and SHA, branch and per-file blob; every Git command before Yes is on the pre-consent allowlist, with only the exact blanking -c values for drivers the run named; local history off the base or a direct call without a scope commits locally and pushes nothing |
| FX885 | MODIFIED | FailSafe/extension/src/test/shared/publicationBaselineIsolation.test.cjs | no production source file or the built bundle names the red-baseline switch, and the production modules import the guard statically; inserting the name into a temp copy of a production file or the bundle makes the scan report it |
| FX885 | MODIFIED | FailSafe/extension/src/test/extension/governedCommitDiscovery.test.ts | (iteration 4) a selected directory containing an initialized submodule, or the submodule itself, never runs that submodule's own clean filter before consent; the gitlink is excluded and a submodule-only selection refuses |
| FX885 | MODIFIED | FailSafe/extension/src/test/extension/governedCommitManifestMode.realGit.test.ts | (iteration 5) the pre-consent mode lookup never runs a configured fsmonitor hook; with core.filemode off a content-only edit of a tracked executable is approved and committed as 100755, and with it on the approved mode equals the committed mode (100644 on Windows); an unreadable core.filemode refuses before hashing; (iteration 7) the observed mode follows the owner execute bit only (M5 POSIX, M6 every platform) |
| FX1008 | n/a-justified | FailSafe/extension/src/test/extension/governedCommitLink.test.ts | the bound commit (parent, tree, message, tip) is still offered for linking after committed, pushed and pr |
| FX885 | MODIFIED | FailSafe/extension/src/test/extension/governedCommitHeadBefore.test.ts | (iteration 11) the pre-commit HEAD is the full ref name on exit 0, null for a silent unborn exit 1, and unreadable otherwise |
| FX885 | MODIFIED | FailSafe/extension/src/test/integrations/github-checks/pull-request-response.test.ts | (iteration 11) a pull-request response maps 401/403, 422, other errors and a tolerant body exactly as before, and a thrown transport error is still mapped |
| FX914 | MODIFIED | FailSafe/extension/src/test/integrations/credentials/credentialSnapshotSetting.test.ts | (iteration 11) a credential setting snapshots true for true or a non-blank string and false for every other value |
| FX926 | MODIFIED | FailSafe/extension/src/test/integrations/github-checks/pr-linkage-issues.test.ts | (iteration 11) the linkage audit requests the PR then issue pages in order, stops at the page cap with a truncation disclosure, and refuses on an HTTP failure, a malformed page or a PR-head mismatch |
| FX971 | MODIFIED | FailSafe/extension/src/test/integrations/github-checks/shield-check-refusal.test.ts | (iteration 11) a refused SHIELD check publication is transport-refused without a status, unconfirmed on 201 and a GitHub error otherwise |
| FX864 | MODIFIED | FailSafe/extension/src/test/extension/githubAdvisoryApproval.test.ts | (iteration 11) the advisory publish refuses before consent, on a declined consent or a HEAD change, names API base, repository and token origin in the consent, and reports each result as before |
| FX1005 | n/a-justified | FailSafe/extension/src/test/integrations/github-checks/github-token-egress.publication.test.ts | (iteration 11) G9, GRB-12/13/14 and S9 relocated unchanged from github-token-egress.test.ts |
| FX1008 | n/a-justified | FailSafe/extension/src/test/extension/governedCommitBinding.test.ts | (iteration 11) the commit binding suite relocated unchanged from governedCommit.test.ts |

## Definition of Done

### Deliverable: publication guard

- **D1**: a governed commit publishes only one new commit whose sole parent is the approved remote base and whose base-relative paths equal the approved files, by SHA, to a branch that did not exist.
- **D2**: `governedCommitPublication.ts` exports as specified; at most 250 lines, functions at most 40 lines, nesting at most 3; `commitPushOpenPr` cannot push without `approvedPublication` and `approvedFiles`.
- **D3**: `governed-commit-pr.md` anchors pass FX1003; FX885 updated; audit, implement and seal ledger entries chained after the re-chained cycle entries.
- **D4**: L0 and G1-G16 pass against the module; against `baselineGuard` the observed results match the red baseline table (red: L0, G1-G8, G10, G11, G13, G15, G16; green: G9, G12, G14), recorded per case in the implement report.

### Deliverable: consent and no-bypass integration

- **D1**: the operator sees repository, base ref and SHA, branch and per-file content identity before Yes; nothing leaves the machine before Yes.
- **D2**: `GovernedCommitRequest.approvedPublication`; deps without the three remote-approval fields; `checkout -b` without fallback; Razor targets met (`governedCommit.ts` at most 365 lines, `commitPushOpenPr` at most 185, `runGovernedCommitFlow` at most 40, `governedCommitFlow.ts` at most 215).
- **D3**: no new `no-bare-git` or `no-bare-exec` allowlist entries; `publicationBaselineIsolation.test.cjs` I1-I3 pass on the built bundle and I4-I6 show red on the temp copies.
- **D4**: F1-F8 pass (F2 by allowlist with exact blanking values, F8 rejecting program-running options); updated mock suites pass with their original intent; the test-file size commitments hold (new files at most 250 lines, listed over-250 files no longer than at 1ce100c4, or a named exception).

### Deliverable: reconciliation and qualification

- **D1**: the branch contains current `origin/main` with a valid ledger chain.
- **D2**: two-parent merge commit; no force push; one push.
- **D3**: `LEDGER-RECHAIN.md` table (number, old and new Previous and Chain Hash, unchanged Content Hash); verify-ledger post-anchor clean; ledger-fork rc 0.
- **D4**: the local gate counts and the exact-head CI job ids recorded in the seal report.

### Deliverable: submodule-inert pre-consent manifest (iteration 4)

- **D1**: before consent, no Git command started by FailSafe enters a submodule; a submodule-local filter driver never runs; the contract states it and drops the residual.
- **D2**: `snapshotExactSelection` status argv is exactly the LD14 argv; no new `-c`, dependency or workflow change; `preConsentAllowlist.ts` status prefix requires the flag.
- **D3**: plan-iter4 gate, ledger PLAN entry chained from #1065, audit, implement and seal entries after it; FX885 row and `governed-commit-pr.md` updated with FX1003-resolving anchors; publication boundary as stated in Phase 4.
- **D4**: D6, D7, F2 red on the 215f8dd9 source and green after LD14; F8 (f) red against the old allowlist; D1-D5, F1-F8 and the full CI Commands green; observed results per case in the implement report.

### Deliverable: fsmonitor-safe mode lookup, filemode-aware mode, Razor split (iteration 5)

- **D1**: before consent, no Git command that reads the index runs without `core.fsmonitor=false`; the approved mode equals what `git add` stages for content-only edits on every `core.filemode` setting and every platform (including Windows with filemode true or unset); the contract says both.
- **D2**: the LD15 lookup argv; the LD16 read and interpretation; `snapshotExactSelection` and every helper at most 40 lines; `governedCommitSelection.ts` at most 200 lines, `governedCommitSelectionFiles.ts` at most 160; no new `-c` site, dependency or workflow change.
- **D3**: plan-iter5 gate; ledger PLAN #1084 chained from #1083, then audit, implement and seal entries; Shadow Genome #391; FX885 and `governed-commit-pr.md` with FX1003-resolving anchors; publication boundary as in Phase 5.
- **D4**: protocol steps 1-4 observed as specified (M1, M3 and M4 red natively on d7877bbc on win32; M1, M2 and M3 red under the override; refactor-only step green on every preservation suite with unchanged red cases; all green after LD15/LD16); full CI Commands green.

### Deliverable: owner execute bit (iteration 7)

- **D1**: with `core.filemode` trusted, the approved mode is `100755` iff the owner execute bit is set; group and other bits never make a file executable; the contract says so.
- **D2**: exactly the `a1105538` expression change in production; `4023f132` unchanged; M6 added; no other production, dependency, workflow or allowlist change; d5dccdf4 and the other staging commits not taken.
- **D3**: plan gate for iteration 7; ledger PLAN chained from #1148, then audit, implement and seal entries, all branch-local and re-chained after #701 merges; FX885 and `governed-commit-pr.md` updated with FX1003-resolving anchors.
- **D4**: protocol steps 1-3 observed as specified; full CI Commands on Node 22 with every failure compared against the same command on the 0c335c92 baseline.

### Deliverable: Section 4 Razor of governedCommit.ts (iteration 8)

- **D1**: `governedCommit.ts` at most 250 lines; `commitPushOpenPr` and every function in `governedCommit.ts` and `governedCommitStaging.ts` at most 40 lines with nesting at most 3, measured by the TypeScript compiler API at implement and seal.
- **D2**: exactly `87c18f73` in production (E1); in docs, `3838517d` with the two conflicts resolved as stated and exactly the two label changes listed under Affected Files (iteration 10, audit #1181 V2), and no other docs change; the evidence script and its log; no test, dependency, workflow or allowlist change.
- **D3**: plan gate for iteration 8; ledger PLAN chained from #1177, then audit, implement and seal entries; FX1003 91/91.
- **D4**: E1-E3 pass with the pinned E2c hash and are recorded (iterations 9-10); the regression suites give identical results before and after; full CI Commands on Node 22 with failures compared against ff607167 under the same Node version.

### Deliverable: Razor remediation and Section 4 interpretation (iteration 11)

- **D1**: `docs/ARCHITECTURE_PLAN.md` item 4 carries exactly the LD20 text, with the limits unchanged; the Judge's ruling on minimality and correctness is recorded in the audit.
- **D2**: exactly the candidate (iteration 14: E1' as amended, patch id c9114339f64fd376d61be5a0ec28b71311404603 from 51bdb75c and 33451023e10d1b06dd222cf0992a911f8312da8b from the iteration-14 plan commit; iteration 13: patch id e940afa14248e537851049ab4e21dc889cb6dc70 over `FailSafe docs/FEATURE_INDEX.md docs/architecture` from the plan commit to the implement head); `bootstrapServers.ts` and `sendGitHubRequest` unchanged; no workflow, version, dependency or allowlist change.
- **D3**: the Razor measurement at 9c70ad92, df5c8021 and the implement head shows 0 new or worsened violations, every remaining violation equal to its 9c70ad92 value, and 0 nested ternaries on lines the range adds or changes; the table is committed as evidence.
- **D4**: red step fails compile on exactly the missing exports (iteration 14: plus the missing `./consumerHarness` and the three TS7006 that follow, as recorded at c20792b5; for the iteration-14 delta, the #474 C4 conformance test fails at the plan commit and passes after the delta); X1 0 differences; X2 hash 1dc201ca reproduced; static inventory diff exactly T5; runtime titles identical apart from the new differential tests; the governed-commit suites green with M5 and M6 present; FX1003 91/91; the full CI Commands green, with host-only failures compared against df5c8021; `npm test` (default configuration) shows only the known host failures (iteration 14).
- **D5**: the implement commit message carries the scoped `[no-e2e: bootstrapServers.ts — ...]` token, authorized by `OWNER-E2E-TOKEN-AUTHORIZATION.md` (sha256 2ef061a4881186633e9ed30e55c53705146154df9f597d36e45af94a15bc91b8), whose conditions are met; the local release-mode E2E gate logs its AUDIT line and passes; installed-host acceptance step 4 is recorded PENDING with an evidence template.
- **D6**: plan gate, audit gate and seal gate for session 2026-12-10T0824-811214; intent lock captured at Step 5.5. Every gate records `human_oversight` as it truly is. A gate records `human_oversight: "override"` only if its `owner_authorization` cites, by path and sha256, an owner authorization record whose verbatim text names that specific gate by phase and plan iteration; `override` means no human reviewed the gate. This plan names no authorization record: the existing override authorizations name only gates of iterations 11 and 12, both vetoed, and cover no gate of this or a later iteration (iteration 13, audit #1190 V1). If no such authorization exists for a gate, the gate records `human_oversight` truthfully; the frozen runtime refuses `absent` for the audit and substantiate phases, so the work stops at that gate for an owner decision. Ledger: this iteration's PLAN #1193 chained from GATE #1192 (chain 8763e067d32a53bdc345f91e795bb04ad952b4a61d6e8a85603749429ad57c7d) (iteration 14; iteration 13 said PLAN #1191 from GATE #1190), then audit, implement and seal entries in chain order, each appended with the verified previous hash. No current owner authorization names any iteration-14 gate (OWNER-OVERRIDE-AUTHORIZATION-5.md names only iteration-13 gates), so every iteration-14 gate records `human_oversight` truthfully unless the owner issues one. The intent lock captured at 51bdb75c (`.qor/intent-lock/2026-12-10T0824-811214.json`, bound to plan sha256 93060e20) is stale after this plan; the iteration-14 implement re-captures it at Step 5.5 for this plan and its audit; the old lock is not deleted by this plan.

## CI Commands

Run from `FailSafe/extension` unless noted:

- `npm ci` - clean dependency install
- `npm run compile` - TypeScript build
- `npm run build:package` - bundle `dist/extension/main.js` (read by `test:node` bundle checks, including I2)
- `npm run lint` - ESLint, 0 errors
- `npm run test:node` - node suites, including `no-bare-git` and `no-bare-exec`
- `node --test src/test/docs/integration-contracts.test.cjs` - FX1003 contract anchors
- `npm run test:citation-parity` - plan citation structure
- `npx mocha --ui tdd --timeout 60000 out/test/extension/governedCommitDiscovery.test.js out/test/extension/governedCommitPublication.flow.realGit.test.js` - (iteration 4) red-first and green run of D6, D7, F2, F8 under plain Mocha
- `npx mocha --ui tdd --timeout 60000 out/test/extension/governedCommitManifestMode.realGit.test.js out/test/extension/governedCommitPublication.flow.realGit.test.js` - (iteration 5) red-first and green run of M1-M4, F2, F8; plus the one-process `--require <scratch>/platform-linux.cjs` run of the M suite (plain Mocha only, protocol step 2)
- `npm test` - extension-host Mocha, including the new real-Git suites
- `npx mocha --ui tdd --timeout 60000 out/test/extension/governedCommitManifestMode.realGit.test.js` - (iteration 7) red-first and green run of M1-M6
- `npm run test:ui` - Playwright
- `npx mocha --ui tdd --timeout 60000 out/test/extension/governedCommit.test.js out/test/extension/governedCommitBinding.test.js out/test/extension/governedCommitDiscovery.test.js out/test/extension/governedCommitFlow.test.js out/test/extension/governedCommitHeadBefore.test.js out/test/extension/governedCommitManifestMode.realGit.test.js out/test/extension/governedCommitPreEgress.security.test.js out/test/extension/governedCommitPublication.flow.realGit.test.js out/test/extension/governedCommitPublication.guard.realGit.test.js out/test/extension/governedCommitPublication.remote.realGit.test.js out/test/extension/governedCommitSelection.test.js out/test/extension/governedCommitSelectionCommit.test.js out/test/extension/governedCommitSelectionScan.test.js` - (iteration 12, audit #1188 V1) the 13 plain-Mocha governed-commit files, listed explicitly; the Link, IndexGuard and Scope suites import `vscode` and run only in the extension host command below. Plan time on the candidate: 127 passing, 1 pending (M5, POSIX only)
- `npx mocha --ui tdd --timeout 60000 out/test/integrations/github-checks/*.test.js out/test/integrations/credentials/credentialSnapshotSetting.test.js` - (iteration 11) plain-Mocha github-checks suites and the snapshot test. Plan time on the candidate: 160 passing
- `npx vscode-test --label default --run out/test/extension/governedCommitLink.test.js --run out/test/extension/governedCommitIndexGuard.test.js --run out/test/extension/governedCommitScope.test.js --run out/test/extension/githubAdvisoryApproval.test.js --run out/test/integrations/credentials/credentialConsumers.test.js --run out/test/integrations/credentials/credentialConsumers.governedCommit.test.js --run out/test/integrations/credentials/credentialProviderConnection.test.js` - (iteration 11) extension-host differential and relocated suites. Plan time on the candidate: 51 passing
- `node .failsafe/governance/evidence/issue-723/razor11-measure.cjs --range 9c70ad92...HEAD --revs 9c70ad92,df5c8021,HEAD --markdown` (repository root) - (iteration 11) Razor table and classification
- `node .failsafe/governance/evidence/issue-723/razor11-equivalence.cjs` (repository root, after `npm run compile`) - (iteration 11) X1 and X2
- `node .failsafe/governance/evidence/issue-723/razor11-test-inventory.cjs --rev <rev> --files <list> --helpers` (repository root; `--rev df5c8021` and `--rev HEAD` with the two file lists in `plan-iter11/test-inventory-files.txt`) - (iteration 11) assertion inventory before and after
- `FAILSAFE_GATE_MODE=release FAILSAFE_RELEASE_BASE=9c70ad92 FAILSAFE_RELEASE_HEAD=HEAD node scripts/check-e2e-coverage.cjs` - (iteration 11) E2E gate AUDIT line for `bootstrapServers.ts`
- `npm run governance:ledger-fork` - duplicate entry numbers and Previous Hash forks
- `qor-logic verify-ledger --post-anchor --boundary 382` (repository root) - chain verification
- `qor-logic governance-health --profile skill-entry` (repository root) - governance artifact health
- `powershell -NoProfile -ExecutionPolicy Bypass -File tools/reliability/prepush-validate.ps1` (repository root) - pre-push gate
