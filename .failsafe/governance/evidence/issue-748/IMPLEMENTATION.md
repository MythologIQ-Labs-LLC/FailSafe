# IMPLEMENT report: plan-748 iteration 1 (PR #748)

**Session**: `2026-12-22T0026-e7c5e0`. **Plan**: `.failsafe/governance/plans/plan-748-setup-node-7-2-0.md` iteration 1, sha256 37394f33d5d19d43f44a2f8b75293eb7c901e861726eb8f019340e552d7fd638; GATE TRIBUNAL PASS L2 Entry #1154 (gate `audit-iter1.json`, human_oversight override under owner authorization 8; no human reviewed the audit).

**Implementer**: the Qor-logic Specialist, an AI subagent under frozen qor-logic 0.176.1. No human reviewed this implementation record.

## Gate and lock

- `governance-health --profile skill-entry` -> 8/8 OK.
- `check_prior_artifact("implement")` -> found True, valid True, errors [].
- `verdict_reconcile --report .agent/staging/AUDIT_REPORT.md --artifact .qor/gates/2026-12-22T0026-e7c5e0/audit.json` -> 0 findings, rc 0.
- `intent_lock capture` -> LOCKED at `bfe342d6` (plan 37394f33..., audit b03d0dd2...). `intent_lock verify` after the main merge -> VERIFIED (bfe342d6 is an ancestor of HEAD).
- `workspace_fragility_check` -> WARN high (333 legacy ledger hash-form failures, 77 branches, 3 dirty gate artifacts): repository-wide and pre-existing; scope kept to the blueprint.

## Change

No new source commit. The audited candidate is Dependabot commit `d16627498f4b2e341c2a37e8c1851c25ce6a74b4` (parent `9c70ad92`): ten `uses: actions/setup-node` lines in seven workflows, `949feb2413d6458794dcd2491c4babbbce0c15c1` (v7.1.0) -> `8fccf151e3ba8038c300f83b40c8fd1e94f9c5ce` (v7.2.0). No file under `.github/` was edited in this pass.

## Main integration (declared deviation)

- `git fetch origin`: `origin/main` = `d06c666b10ce622ed25868aa3f9b84aa025233fc`, as expected.
- Merge commit `345ba640` (`git merge --no-ff`, no rebase), parents `bfe342d6` and `d06c666b`. `9c70ad92..d06c666b` changes only `FailSafe/extension/package.json` and `FailSafe/extension/package-lock.json` (#749 glob 14.0.6, #751 cross-spawn 7.1.2, #752 serialize-javascript 7.1.5); no `.github` change; no conflict.
- The plan's `non_goals` list "merging or rebasing onto current main". This merge was made on the coordinator's instruction and is a declared deviation from that non-goal. The audit report's merge-time condition 4 states that a main merge, if chosen, needs a re-check under the seal. The seal must re-check it.
- After the merge: `git diff --name-only d06c666b HEAD` outside the governance paths (`.agent`, `.failsafe`, `.qor`, `docs`) is exactly the seven workflow files. `git diff d06c666b HEAD -- .github` is byte-identical to `git diff 9c70ad92 d1662749 -- .github`. Every changed `.github` line is a setup-node pin line. `git grep setup-node@ HEAD -- .github` shows no pin other than 8fccf151. `git diff d06c666b HEAD -- FailSafe` is empty.

## Pin identity (re-verified live, gh api)

- `repos/actions/setup-node/git/ref/tags/v7.2.0` -> object type `commit`, sha `8fccf151e3ba8038c300f83b40c8fd1e94f9c5ce` (lightweight tag on the pinned commit).
- `.../git/ref/tags/v7.1.0` -> `commit 949feb2413d6458794dcd2491c4babbbce0c15c1` (the old pin).
- `.../releases/tags/v7.2.0` -> immutable true, draft false, prerelease false, published 2026-12-02T02:48:31Z, target `main`.
- `.../commits/8fccf151...` -> verification verified true, reason `valid`, committer `GitHub`.
- `.../compare/8fccf151...main` -> status `ahead`, ahead_by 4, behind_by 0 (the pin is on upstream main).
- PR #748: head `d16627498f4b...` unchanged, state OPEN, not draft, mergeStateStatus CLEAN.

## Validation (plan CI Commands and test:node)

Host: Windows 11, system Node v24.19.0, npm 11.17.0, Python 3.11.9, qor-logic 0.176.1. Worktree `failsafe-748` at `345ba640`.

- actionlint: rhysd/actionlint v1.7.12 downloaded with `gh release download` into an isolated scratch directory. Archive sha256 `6e7241b51e6817ea6a047693d8e6fed13b31819c9a0dd6c5a726e1592d22f6e9` equals the release checksums file. `actionlint.exe` sha256 `54ca21be3de4c7cfa26914aa8b61bd76bf573ef3caac5f80d110558cdf241718`. `-shellcheck= -pyflakes=` on the seven changed workflow files -> exit 0, no findings. On all 11 workflows -> exit 0, no findings.
- `git diff --stat 9c70ad9281997b853aa7f2d074ee887a7f0f8b53 HEAD -- .github` -> 7 files, 10 insertions, 10 deletions.
- `FailSafe/extension`: `npm ci` rc 0 (npm 11 `allow-scripts` left the install scripts of better-sqlite3, esbuild and keytar unrun), `npm run compile` rc 0, `npm run build:package` rc 0 (bundle and voice pack built).
- `npm run test:node` after `build:package`: 140 `.cjs` suite files, 110 suites, 1610 tests, 1597 pass, 1 fail, 12 skipped, 0 cancelled.
  - The one failure is `trustedExecutable.adversarial.test.cjs` "T7: resolvePrNumber(ws) never runs the planted gh". The planted-gh assertions pass (the marker is empty). The final positive check, that the real gh resolves, throws `TRUSTED_EXECUTABLE_UNAVAILABLE` because the probe of `C:\Program Files\GitHub CLI\gh.exe` timed out: `PROBE_TIMEOUT_MS` is 5000, and `gh --version` takes 7.4 s to 9.6 s on this host. The failure reproduces when the file runs alone (9 tests, 8 pass, 1 fail). It is host-environmental. The `FailSafe/` tree at HEAD is byte-identical to main d06c666b.
  - An earlier run made after `compile` but before `build:package` gave 1610 tests, 1595 pass, 3 fail, 12 skipped. The two extra failures were in `bundleDeps.test.cjs`, which reported "no bundle at dist/extension/main.js" and "missing distribution copy of Whisper". After `build:package`, that file gave 3/3. In CI, `test:all` runs `npm test` (whose pretest is `build:package`) before `test:node`.
- `pro-retirement.test.cjs` -> 4/4 before the audit records commit and again before this records commit.

## Exact-head CI

Reused, read only: at `d1662749`, seven PR workflows succeeded (48592076502, 48592076476, 48592076297, 48592076281, 48592076287, 48592076279, 48592076157). No CI has run at `345ba640` or at this records head, because nothing is pushed. D4 still needs the exact-head CI re-check at the pushed records head.

## Not claimed

No push, seal or merge. No line-level review of the action's `dist/` bundles. The five `uses:` sites that pull requests do not exercise were not exercised. Main compatibility past d06c666b is not claimed.
