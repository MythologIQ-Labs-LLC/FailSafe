# Governed release integration path under the Production Block ruleset (#636)

**Status:** proposed for v6.0.13. It becomes binding after independent audit and a passing acceptance test on a non-release PR (below). It does not change any GitHub setting.

## Findings (v6.0.12)

The default branch is governed by the repository ruleset **Production Block** (id 16423247, enforcement `active`). Its rules:
- `deletion`;
- `non_fast_forward`;
- `pull_request`: 0 required approvals, merge methods `merge`, `squash` and `rebase` allowed, `require_extra_approval_for_unattributed_changes: true`;
- `code_scanning`: CodeQL, errors and high-or-higher security alerts block;
- `code_quality`: errors block.

Bypass actors: OrganizationAdmin (always), EnterpriseOwner (always), and repository role 5, admin (always). The older ruleset `main-branch protection` (12543524) is disabled.

GitHub's rule-suite log records the four v6.0.12 pushes to `main` as **`result=bypass`** by Knapp-Kevin:

| Rule suite | Time (ET) | Push |
|---|---|---|
| 5010906494 | 2026-11-09 21:24:03 | `e5b0aee9 → 1c6767d4` |
| 5010914564 | 2026-11-09 21:24:40 | `1c6767d4 → 45c1957c` |
| 5023449656 | 2026-11-10 10:14:57 | `45c1957c → 0e70e539` |
| 5024054118 | 2026-11-10 10:41:34 | `0e70e539 → f923fffb` |

The owner authorized the release fast-forward. GitHub's required-PR rule was **bypassed, not satisfied**. That is a process finding, not a defect in the published bytes: v6.0.12's tag, seals #922/#925 and artifact verification (#926) stand. PR #633 was closed as superseded, not merged.

GitHub authorization (rulesets, PR merge) and the native Qor-logic audit/seal are separate controls. Neither substitutes for the other.

## Compliant release path (no bypass)

**Governance paths:** `docs/META_LEDGER.md`, `docs/SHADOW_GENOME.md`, `docs/SYSTEM_STATE.md`, `.agent/staging/**`, `.qor/gates/**`, `.qor/session/current`, `.failsafe/governance/**` and `docs/releases/**`. Excluded: any decision file cited by SHA-256 in the seal (for example a release disposition). Its SHA-256 is re-checked at H and must be unchanged. **The only exception outside those paths** is the creation of new, immutable G4 checkpoint evidence under `tools/g4/checkpoints/**`, subject to the strict conditions below. It never permits changes to G4 trust configuration, existing checkpoints or packaged product code.

1. **Release PR and seal.** The release-candidate branch (for example `release/vX.Y.Z-rc*`) is opened as a PR to `main`.
   - The seal is created on that branch at sealed commit **S**. It binds S's `FailSafe/extension` subtree hash, which identifies the packaged product source, as well as S itself.
   - Commits after S (the seal record, gate artifacts, SYSTEM_STATE) may touch **governance paths only**, except the narrowly constrained addition of G4 checkpoint files below. Any other change voids the seal.
2. **Before merging:**
   - Every required check passes on the final PR head **H**: the PR Full Test, CodeQL and code quality. A missing or skipped check is not a pass.
   - H's commit message has no CI-skip marker (`[skip ci]`, `[ci skip]`, `[no ci]`, `[skip actions]`, `[actions skip]`, `skip-checks: true`), so the PR Full Test runs on H.
   - **Ancestry**, checked immediately before `gh pr merge`: `origin/main` is an ancestor of H. If `main` moved after S, the release branch is updated and the seal is redone on the new base before merging. A stale seal is never merged.
   - **Seal scope.** `git merge-base --is-ancestor S H` exits 0 and `git rev-list --merges S..H` prints nothing; otherwise re-seal on the new base. Every post-seal commit C is inspected with `git diff-tree --no-renames -r --name-status C~1 C` (run in Git Bash or PowerShell, not `cmd.exe`): each path is a governance path or, when G4 applies, part of the one permitted checkpoint addition (see the exception, checks 1 to 7). `git rev-parse H:FailSafe/extension` equals S's sealed subtree. When G4 applies, a release-mode verification on a clean H must pass as check 7 defines; a missing owner key or approved TSA is NO-GO.
3. **Merge.** Use the **merge-commit** method only (`gh pr merge <n> --merge --match-head-commit <H>`). Squash and rebase rewrite commits and are not used for release PRs. The PR title carries no CI-skip marker, because GitHub puts the title into the merge commit message.
4. **After merging, before any tag**, all of the following are checked. Any failure is a hard stop that is reported, not overridden.
   - The merge commit **M** has parents (previous `main`, H), and `M^{tree}` equals `H^{tree}`.
   - `M:FailSafe/extension` equals the sealed subtree.
   - M's message has no CI-skip marker.
   - If G4 applies, verify on a clean checkout of **M** with `--release --commit M`, `--repository`, the owner-held fingerprint and the new checkpoint's externally retained head. Require `mode: release`, the `ok g4-NNNNNN commit <R>` line for this release's seal-record commit, and `PASS OK` without limitations before any tag; a diagnostic PASS never counts.
   - The rule suite for the push to `main` reports **`result=pass`**, meaning no rule was bypassed. It is selected by `after_sha == M` and `before_sha ==` the previous `main` (`GET /repos/{owner}/{repo}/rulesets/rule-suites?ref=refs/heads/main`).
   - **Recovery if any check fails:** do not tag. Fix forward through a new PR and re-seal. The failed merge and its rule suite are recorded.
5. **Tag.** Create an annotated `vX.Y.Z` on M, so the tag-triggered release workflow runs from M. M is the artifact-producing commit. Once any publication has started, the tag is never moved.
6. **Post-publication record (through a PR).** The record binds:
   - the merge commit M;
   - `M^{tree}` and the `FailSafe/extension` subtree, equal to the seal;
   - the tag object;
   - the release run;
   - the rule-suite ID with `result=pass`;
   - the published SHA256SUMS digest.

**Residual risks:**
- **Tags are unprotected.** No ruleset protects tags, so "never move a published tag" is enforced by policy and by the post-publication record, not by GitHub.
- **Admin merges look the same.** An admin merge with every rule satisfied also records `pass`. The control proves that no rule was bypassed, not which merge flag was used.
- **"Merge commit only" is policy.** The ruleset still allows squash and rebase. The step 4 parent and tree checks detect any other method.

## Order of a release seal (#709)

FailSafe's version is in `FailSafe/extension/package.json`. The frozen Qor-logic steps look for it in the repository root, and they seal before the release is raised or tag before it is merged. For a FailSafe release this order replaces Steps 7.5, 7.6, 7.7, 7.7.5, 8.5, 9.5, 9.5.5, 9.6 (option 3, a local merge to `main`) and 9.7 of `/qor-substantiate`, and the bump, tag and push steps of every copy of `/qor-repo-release`. Step 4.7.5 runs before S, and Step 7.4 uses another tool (both below). All other steps stay. v6.0.13 was made in the order bump, audit, seal, merge, tag; the full list was rehearsed for a 6.0.13 to 6.1.0 bump on 2026-12-23, with S, the seal, the merge and the tag on four different UTC days (simulated clocks and gate files), and without K, hosted CI and the pushes. S, R, K, H and M are defined above and below.

| # | Step | How a wrong order shows |
|---|---|---|
| 1 | **Before the bump**, on an up-to-date `main` with its tags (`git fetch --tags origin`): every implementation entry since the last release has its own audit PASS. Write the line `**change_class**: feature` (or `hotfix`, `breaking`) to a file in the release's evidence folder, run `tools/governance/version_applicability_nested.py` with it, and keep its answer: it names the target version. | Asked again after the bump, the tool answers one version too high (6.2.0), with exit 0. Its first answer is the target. |
| 2 | On `release/vX.Y.Z-rcN`, once: `node FailSafe/extension/scripts/release-gate.cjs --bump minor` (or `patch`, `major`), then `npm install --package-lock-only --ignore-scripts` in `FailSafe/extension`. The diff is one version line in `package.json` and two in `package-lock.json`. | `--preflight` refuses a lock that does not match. A second `--bump` gives 6.2.0: compare with step 1. |
| 3 | Raise every document in "Documents of the version step" below. Security changes held back from an earlier release (#705) must be in the new changelog section. | The checks named there. None of them sees a change that is missing from the changelog. |
| 4 | Write the release plan with `change_class: governance`. Run Step 4.7.5 now: `qor-logic governance-index --advance-last-reviewed <today, UTC> --enforce --repo-root .`. Commit all of it, run the checks of step 3 on that commit, and correct until they pass. This commit is **S**. `.failsafe/` and `.qor/` are in `.gitignore`: add new files there with `git add -f`. | `git status` does not show a plan that was left out: check with `git ls-files`. |
| 5 | Independent audit of S. Only after its PASS, append the seal entry, with the line of Step 7.4, and commit it as **R**. From S on, commit governance paths only. | `--sealed` refuses a release without a seal, and any other file changed after S. |
| 6 | **Owner:** the G4 checkpoint **K** of R. | See checks 1 to 7 below. |
| 7 | Pull request, all checks green on **H**. **Owner:** merge with a merge commit, giving **M**. If `main` moved after S, merge it into the release branch, go back to step 3 (new `[Unreleased]` lines belong in the new section, and the release entries in `docs/META_LEDGER.md` are appended again after those of `main`) and seal again; "Update branch" alone leaves a void seal. | `--sealed` refuses a branch commit, a squash, a merge with another tree, and any other merge after S. |
| 8 | In a full clone (not shallow) whose remote is named `origin`, after `git fetch origin`: check out M itself, not the newest `main`. Then `node FailSafe/extension/scripts/release-gate.cjs --sealed`, and the checks "After merging, before any tag". | It names the first reason and writes nothing. |
| 9 | **Owner's explicit release GO** for M. Then `release-gate.cjs --tag` on the same checkout, and push this one tag by name, never `git push --tags`. | `--tag` runs the same check as `--sealed`. |

**Documents of the version step.** All of them are changed before S. `docs/SYSTEM_STATE.md` is the only one that may be corrected after S.

| Document | What names the release | Checked by |
|---|---|---|
| `CHANGELOG.md`, `FailSafe/extension/CHANGELOG.md` | `[Unreleased]` becomes `[X.Y.Z] - <date>`, the same text in both | `--preflight` |
| `FailSafe/extension/README.md` | the "What's New in vX.Y.Z" section; `**Current Release**` | `--preflight` (the section) |
| `FailSafe/extension/docs/COMPONENT_HELP.md`, `PROCESS_GUIDE.md` in the same folder | the version line at the top | `--preflight` |
| `docs/BACKLOG.md` | a row in the Version Summary | `--preflight`, documentation tests |
| `docs/SYSTEM_STATE.md` | `**Current Release:**` (a release candidate until it is published), `**Last Updated:**`, and a section for that date that names the version | currency check, `system-state-currency` test |
| `docs/ARCHITECTURE_PLAN.md` | `**Current Release:**` | currency check |
| `docs/GOVERNANCE_INDEX.md` | the first `**Last Reviewed**` date, not older than the changelog date (Step 4.7.5) | currency check |
| `docs/FEATURE_INDEX.md` | the version in the first sentence | currency check, as a warning only |
| `docs/architecture/integrations/marketplace.md`, `shield-receipts.md` in the same folder | the line numbers of `FailSafe/extension/README.md`, which the new section moves | documentation tests (FX1003) |
| `README.md`, `FailSafe/README.md`, `docs/INTEGRATIONS.md` | Current Release and highlights; the release-notes link; the first sentence | nothing: read them |

The checks, run in `FailSafe/extension` after `npm ci` and `npm run compile` (without `out/` some tests fail with only "test failed"); a warning of the currency check is corrected too:

```
node scripts/release-gate.cjs --preflight
node scripts/check-governance-currency.cjs --repo-root ../.. --enforce
node --test src/test/docs/*.test.cjs src/test/governance/*.test.cjs src/test/scripts/governanceCurrency*.test.cjs
```

`git grep -nF <old version>` shows what is left; lines about the past stay.

**After S, only governance paths.** The frozen steps can also change `docs/GOVERNANCE_INDEX.md` (Step 4.7.5), `docs/FEATURE_INDEX.md` (Step 6), `docs/PROCESS_SHADOW_GENOME.md` (skipped steps) and `.qor/intent-lock/` (`seal_stage` adds it). These are not governance paths, and changing one after S voids the seal. Step 4.7.5 as written sets the date of the seal: on a later UTC day than S it would do exactly that, so it is not run again. The index then keeps the date of S. The read-only `governance-index --cross-check-ledger` reports it as older than the seal until the post-publication record raises it.

**The seal entry** is titled `### Entry #N: SESSION SEAL - <plan> (vX.Y.Z release)` and has these two lines, which `--sealed` reads. A new seal of the same version repeats the title; the newest one counts.

```
**Sealed commit**: `<git rev-parse S>`
**Sealed extension tree**: `<git rev-parse S:FailSafe/extension>`
```

**Why `change_class: governance`.** The release plan changes version and release text only; each product change was audited under its own plan and class. The v6.0.12 plan has this class (audited in #919). The v6.0.13 plan says "governance and release" in free text and its gate file says `governance` (#967). A release class does not fit the release seal here: Step 7.5 finds no manifest, so Step 9.5.5 has no version, and with one it would tag R instead of M. For `feature` and `breaking`, Step 7.7.5 also stops, because it looks for `.claude/agents` and pytest tests. The frozen tools call this class non-release, so they do not judge the version: step 1, the audit and the owner do. The tag message is only the version; it does not carry the seal hash.

**Step 7.4 for this class.** The frozen `ssdf_tagger` refuses `governance`. Use `tools/governance/ssdf_governance_emit.py` (#699) with all its pins, as `tools/governance/README.md` shows, at the commit before R and with nothing else pending. Put its line into the seal entry and say there where it came from.

**Replaced steps, as rehearsed.** Step 7.7 `seal_entry_check` finds no entry it can read in this ledger; use `node FailSafe/extension/scripts/check-ledger-anchor.cjs` (exit 0), and compare the entry's content hash with the plan. Step 7.8 checks no session here; look for the four gate files by hand. **Do not run Step 8.5 `dist_compile`:** there is nothing to compile here, and it rewrites the installed Qor-logic package. Step 9.5 `seal_stage` fails on a new `.qor/gates/` folder and leaves out the plan; stage by hand. Step 9.7 asks for a workflow `ci.yml` that does not exist.

**What `--sealed` does not see:** whether the ledger chain is intact, whether the audit was real, a file changed and changed back between S and H, a changed decision file that the seal cites by SHA-256, an existing checkpoint that was rewritten, the G4 witness, the rule suite, the owner's GO, an edit hidden by `git update-index --assume-unchanged`, and a break-glass push of R to `main` that a records-only pull request follows: it then calls that later merge the release merge. It trusts the local `origin/main`. `release.yml` does not run it.

**Break-glass** (below): a direct push to `main` has no merge commit, so `--tag` refuses it. Such a tag is made by hand, under the written owner authorization for that push.

## Strict G4 post-seal checkpoint exception (#638)

A G4 checkpoint attests a commit that already exists, so it cannot be part of that commit. It is therefore added after the seal and before the final qualified PR head H. The exception admits **new checkpoint evidence only**. It does not widen what else may change after the seal.

**Terms.** **S** is the sealed commit (step 1). **R** is the seal-record commit: the first commit after S whose `docs/META_LEDGER.md` contains this release's `SESSION SEAL` entry. `G4_WITNESS_OPERATIONS.md` calls R "the seal commit". **K** is the checkpoint commit. The order is S, then R, then K, then H (K may be H).

**Shell.** Run every command below in Git Bash or PowerShell, never in `cmd.exe`. `cmd.exe` strips `^`, which turns a parent reference into the commit itself and prints an empty, clean-looking result. For the same reason the commands use `C~1`, not `C^`. An empty result is never accepted as proof by itself: the expected lines must be seen.

**What may be added.** Exactly one new directory `tools/g4/checkpoints/g4-NNNNNN/`, numbered one above the previous checkpoint, with exactly these five files, all added in the single commit K: `manifest.json`, `manifest.sig`, `timestamp.tsq`, `timestamp.tsr`, `tsa-chain.pem`. Nothing under `tools/g4/checkpoints/` may be modified, deleted, renamed or replaced, in any commit.

**What stays pre-seal.** `tools/g4/keys/**`, `tools/g4/tsa-roots/**`, `tools/g4/tsa-crls/**` (a CRL current at the planned token time), `tools/g4/tsa-policy.json`, `tools/g4/revocations.json`, `tools/g4/revocation-notices/**`, `tools/g4/transitions/**`, the G4 scripts and all product source are not on the post-seal list. Key, root, policy, revocation and archive changes are committed and qualified before S.

**Checks before merging** (all must hold; any failure means re-seal or NO-GO):

1. **S is an ancestor of H, and the history is linear.** `git merge-base --is-ancestor S H` exits 0, and `git rev-list --merges S..H` prints nothing. A moved base or a merge after S means re-sealing.
2. **Every post-seal commit, all paths.** For each commit C in `git rev-list --reverse S..H`, run `git diff-tree --no-renames -r --name-status C~1 C` with no path filter. Every listed path must be a governance path (as defined above), or, in commit K only, one of the five checkpoint files with status `A`. Any other path or status voids the seal. The net `git diff S H` is not enough: it hides an add followed by a rewrite.
3. **Commit K shows its five lines.** The step 2 output for K contains exactly five `A` lines under one new `tools/g4/checkpoints/g4-NNNNNN/`, and no other checkpoint line appears in any other commit.
4. **Tree entries at H.** `git ls-tree -r H -- tools/g4/checkpoints` shows mode `100644` for every entry (no symlink `120000`, gitlink `160000` or executable `100755`), five files per directory, and no other path.
5. **The checkpoint attests this release's seal.** The new checkpoint's `manifest.json` names `"commit"` equal to R, and `git show R:docs/META_LEDGER.md` contains this release's `SESSION SEAL` entry. A checkpoint that attests any other commit, or an S..H range with no new checkpoint, does not satisfy the exception when G4 applies.
6. **Product bytes.** `git rev-parse H:FailSafe/extension` equals S's sealed subtree, and every decision file cited by SHA-256 in the seal is unchanged.
7. **Release verification on H.** The owner already holds, outside Git, the certificate fingerprint and the head of the **new** checkpoint, written down when it was created and before it was committed. On a clean checkout of H, run `g4-verify-checkpoint.cjs --release --repository <owner/name> --commit H --trust-fingerprint <pin> --trusted-head g4-NNNNNN:<pin>`. Require all of:
   - `[g4-verify] mode: release`;
   - an `ok g4-NNNNNN commit <first 12 hex of R>` line for the new checkpoint;
   - `PASS OK` with no limitation line.

   The previous checkpoint's head is not an acceptable `--trusted-head`. The exit code alone is never evidence, and a diagnostic PASS never counts.

**After the merge commit M, before any tag:** repeat check 7 on a clean checkout of M with `--commit M`, and require the same three lines, including the `ok g4-NNNNNN commit <R>` line. Then verify the sealed extension subtree and the no-bypass rule-suite receipt as in step 4 of the release path.

**On any failure** (S's provenance, signature, token, pins, the attested commit, ancestry, CI or the ruleset gate): stop, and correct through a new audited PR and a re-seal. No administrative bypass, unsigned checkpoint, diagnostic PASS or altered seal. A provider outage or a missing owner decision blocks the release; it is not permission to weaken a check. A later RC promotion that needs another checkpoint repeats all of the above.

**Why the Git checks matter.** In release mode the verifier refuses a tree committed at H that is not exactly five regular files per `g4-NNNNNN` directory, and any committed path that differs from the evidence directories only by letter case or Unicode form (`REFUSED RELEASE_EVIDENCE_LAYOUT`). That covers the tree shape that check 4 inspects; check 4 is still run by the operator. The verifier does not see history: a checkpoint rewritten, replaced or deleted in an intermediate commit, or a second new checkpoint. It also accepts an edited `tsa-chain.pem` that still verifies, and it ignores unused files under `tools/g4/keys/`. Checks 2, 3 and 5 are the only control for the history cases.

**Status of these checks.** They are operator checks, not CI enforcement, and the #640 acceptance test did not exercise them. Their only evidence so far is the independent audits of this section, which ran them against synthetic repositories and real test checkpoints. No live checkpoint is authorized or created by this document. An executable preflight needs its own tests and audit.

## Break-glass (emergency only)

Owner bypass stays technically available (bypass mode `always`). It may be used only:
- to stop an active security incident or restore a broken release pipeline when the PR path is unavailable;
- with a written owner authorization that states concretely **why the PR path is unavailable** and names the exact push (before → after SHA). The authorization covers that push only.

Within 24 hours, the rule-suite ID and `result=bypass` are recorded in the ledger and in the release notes or SYSTEM_STATE. Each bypass then gets an **independent after-the-fact review**, also recorded in the ledger. Routine releases never use it.

## Acceptance test (non-release)

PR #640 (#635, CI runner pin) is merged through steps 2–4 on a non-release change. The test passes only if:
- the merge was a normal PR merge (`mergedBy`, merge commit present) with no rule bypassed;
- its rule suite reports `result=pass` for the Production Block evaluation;
- the merge commit's tree equals the PR head's tree.

This proves that the ruleset accepts the intended path for the owner's account with no rule bypassed. A `bypass` result fails the test, and the path is redesigned before v6.0.13.

**Result (2026-11-10): PASS.**
- PR #640 was marked ready after every required check passed on head `1a5b8e3c4d33d26c2879f3e8e8b5b58fceb3773c`, including PR Full Test run 42854988809 and CodeQL.
- It was merged with `gh pr merge 640 --merge --match-head-commit <head>` by Knapp-Kevin at 2026-11-10T16:46:08Z, as merge commit `e7549b4213d5c810daddb499a4816d49733080a4` (parents `f923fffb`, `1a5b8e3c`).
- Rule suite **5025516418** records `f923fffb → e7549b42` as **`result=pass`**: all five rules passed and none was bypassed.
- The merge tree `3e208e25…2202` equals the PR head tree.

## Not changed

No ruleset, bypass-actor or branch-protection setting is modified. Any change to them needs explicit owner approval.
