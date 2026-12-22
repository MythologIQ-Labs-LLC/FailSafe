# Plan: adopt actions/setup-node v7.2.0 pin (PR #748)

**change_class**: governance
**doc_tier**: minimal
**terms**: none
**iteration**: 1
**Risk Grade**: L2
**Baseline**: protected `main@9c70ad9281997b853aa7f2d074ee887a7f0f8b53` (PR #748 base); current `main@0b33a832` is one commit ahead (#749, `FailSafe/extension/package.json` and `package-lock.json` only, no `.github` change)
**Candidate**: Dependabot commit `d16627498f4b2e341c2a37e8c1851c25ce6a74b4` on `dependabot/github_actions/actions/setup-node-7.2.0` (PR #748), parent `9c70ad92`

**boundaries**:
- limitations: the action's executed bundles `dist/setup/index.js` (+237/-66) and `dist/cache-save/index.js` (+134/-30) are not reviewed line by line, only the `src/` changes are (LD3b); trust in the bundles rests on the GitHub-verified commit signature, the immutable release, the exact-SHA pin and the green exact-head runs; five of the ten changed `uses:` sites (`release.yml` lines 76 and 295, `native-vsix-qualification.yml` lines 49 and 156, `voice-pack-candidate.yml` line 182) run only on tag push, `release/v*-rc*` push or `workflow_dispatch` (or a job skipped on pull requests), so exact-head CI does not exercise them; actionlint ran without shellcheck and pyflakes
- non_goals: any other workflow content; other action pins; the Node version (`node-version` stays `22`); merging or rebasing onto current main
- exclusions: none

## Iteration history

Iteration 1. Follows the PR #739 precedent (Entries #1001-#1004): governance records are committed on the Dependabot branch, the Dependabot commit is the only source change, and main is not merged in. Unlike #739, this cycle records a PLAN ledger entry, as later cycles (#699, #701) do.

## Authority and scope

Owner instruction (2026-12-21): "#748: Follow the full governance precedent established by #739. Proceed through independent audit, implementation and substantiation. Return the sealed head for final merge GO." `.github/workflows/**` is protected. This plan is the governance record for the ten pin lines, and merge needs explicit owner GO. The owner has not authorized a human_oversight override for this cycle's audit or substantiate gates. Those gates need an owner oversight decision before they are written.

## Open Questions

None.

## Locked decisions and evidence

- **LD1 (change)**: `git diff --stat 9c70ad92 d1662749` -> 7 files, 10 insertions, 10 deletions, all under `.github/workflows/`. `git diff -U0 9c70ad92 d1662749` with lines that are not `uses: actions/setup-node@` filtered out -> empty: every changed line is `actions/setup-node@949feb2413d6458794dcd2491c4babbbce0c15c1 # v7.1.0` -> `actions/setup-node@8fccf151e3ba8038c300f83b40c8fd1e94f9c5ce # v7.2.0`. `git grep 'setup-node@' d1662749 -- .github` shows no remaining v7.1.0 pin. Because only `uses:` lines change, no trigger, `permissions`, `concurrency`, `timeout-minutes`, matrix leg, `if:` or `with:` input changes. The ten sites at d1662749:
  - `git show d1662749:.github/workflows/cross-platform-compile.yml | grep -n setup-node@` -> 31: - uses: actions/setup-node@8fccf151e3ba8038c300f83b40c8fd1e94f9c5ce # v7.2.0
  - `git show d1662749:.github/workflows/native-vsix-qualification.yml | grep -n setup-node@` -> 49: - uses: actions/setup-node@8fccf151e3ba8038c300f83b40c8fd1e94f9c5ce # v7.2.0
  - `git show d1662749:.github/workflows/native-vsix-qualification.yml | grep -n setup-node@` -> 156: - uses: actions/setup-node@8fccf151e3ba8038c300f83b40c8fd1e94f9c5ce # v7.2.0
  - `git show d1662749:.github/workflows/pr-full-test.yml | grep -n setup-node@` -> 33: - uses: actions/setup-node@8fccf151e3ba8038c300f83b40c8fd1e94f9c5ce # v7.2.0
  - `git show d1662749:.github/workflows/release.yml | grep -n setup-node@` -> 76: - uses: actions/setup-node@8fccf151e3ba8038c300f83b40c8fd1e94f9c5ce # v7.2.0
  - `git show d1662749:.github/workflows/release.yml | grep -n setup-node@` -> 295: - uses: actions/setup-node@8fccf151e3ba8038c300f83b40c8fd1e94f9c5ce # v7.2.0
  - `git show d1662749:.github/workflows/repo-standards-enforcement.yml | grep -n setup-node@` -> 34: uses: actions/setup-node@8fccf151e3ba8038c300f83b40c8fd1e94f9c5ce # v7.2.0
  - `git show d1662749:.github/workflows/voice-pack-candidate.yml | grep -n setup-node@` -> 79: uses: actions/setup-node@8fccf151e3ba8038c300f83b40c8fd1e94f9c5ce # v7.2.0
  - `git show d1662749:.github/workflows/voice-pack-candidate.yml | grep -n setup-node@` -> 182: - uses: actions/setup-node@8fccf151e3ba8038c300f83b40c8fd1e94f9c5ce # v7.2.0
  - `git show d1662749:.github/workflows/vsix-proprietary-guardrails.yml | grep -n setup-node@` -> 29: uses: actions/setup-node@8fccf151e3ba8038c300f83b40c8fd1e94f9c5ce # v7.2.0
- **LD2 (pin identity)**: `gh api repos/actions/setup-node/git/ref/tags/v7.2.0` -> `commit 8fccf151e3ba8038c300f83b40c8fd1e94f9c5ce` (lightweight tag on the pinned commit). `.../git/ref/tags/v7.1.0` -> `commit 949feb2413d6458794dcd2491c4babbbce0c15c1` (the old pin). `gh api repos/actions/setup-node/releases/tags/v7.2.0` -> published 2026-12-02T02:48:31Z, `immutable=true`, not draft or prerelease. `gh api .../commits/8fccf151...` -> `verification.verified=true`, reason `valid`, committer `GitHub`.
- **LD3a (interface and runtime entry)**: `gh api repos/actions/setup-node/compare/949feb24...8fccf151` -> status ahead, 6 commits ahead, 0 behind, 13 files. `action.yml` changes by +3/-0, adding one input `allow-alpha` (default `false`); no input is removed or changed, and the runtime entry is not changed. FailSafe's sites pass only `node-version` (`22`), `cache` and `cache-dependency-path`. None sets `mirror`, `mirror-token`, `allow-alpha`, `registry-url` or `check-latest` (`git grep` at d1662749).
- **LD3b (source behavior changes, reviewed)**: `src/main.ts` reads `allow-alpha` (default false), and `src/distributions/base-models.ts` adds the field. `src/distributions/official_builds/official_builds.ts` changes three things. (i) Alpha releases are used only when `allow-alpha` is true and no stable release matches. With the default false, version selection is unchanged except that the error message names a matching alpha. A `latest`/`current`/`node` alias now resolves to the first non-prerelease version. FailSafe uses `22`, which is not affected. (ii) Manifest fetch: after an HTTP 403 or 429 from the GitHub API, or once retries are used up, it falls back to `https://raw.githubusercontent.com/actions/node-versions/main/versions-manifest.json`. An empty or invalid manifest still raises an error, and if both sources fail, the fetch fails. (iii) Requests to GitHub endpoints send `auth` (the `token` input) instead of `mirror-token`. FailSafe sets no mirror, so the token it sends is the same as before. The other changed files are upstream tests, `versions.yml` CI, README and docs, `.licenses/npm/undici.dep.yml`, `package.json` (version 7.2.0), `package-lock.json` (undici 6.29.0 -> 6.29.1) and the two `dist/` bundles (limitations).
- **LD4 (validation)**: rhysd/actionlint v1.7.12 (archive `actionlint_1.7.12_windows_amd64.zip` sha256 `6e7241b51e6817ea6a047693d8e6fed13b31819c9a0dd6c5a726e1592d22f6e9`, equal to the release checksums file; `actionlint.exe` sha256 `54ca21be3de4c7cfa26914aa8b61bd76bf573ef3caac5f80d110558cdf241718`, the same as `.failsafe/governance/evidence/issue-708/ACTIONLINT-708.md`). It was run with `-shellcheck= -pyflakes=` on the seven changed workflow files at d1662749 (exit 0, no findings) and at base 9c70ad92 (exit 0, no findings).
- **LD5 (exact-head CI)**: `gh run list --commit d16627498f4b2e341c2a37e8c1851c25ce6a74b4` -> completed success for VSIX Proprietary Guardrails 48592076502, Dependency Review 48592076476, OSS SAST 48592076297, Voice Pack Candidate (Non-publishing) 48592076281 (its signing job skipped by design), PR Full Test 48592076287, Cross-platform compile 48592076279 (ubuntu, windows, macos) and Repo Standards Enforcement 48592076157. The logs for 48592076281 and 48592076287 show `Download action repository 'actions/setup-node@8fccf151e3ba8038c300f83b40c8fd1e94f9c5ce'`. The required check `Full Test Suite (test:all)` is green, and the ruleset's `strict_required_status_checks_policy` is false, so being one commit behind main does not block the merge.

## Phase 1: the Dependabot change (no edits)

### Affected Files

- `.github/workflows/cross-platform-compile.yml` - action pin, one line
- `.github/workflows/native-vsix-qualification.yml` - action pin, two lines
- `.github/workflows/pr-full-test.yml` - action pin, one line
- `.github/workflows/release.yml` - action pin, two lines
- `.github/workflows/repo-standards-enforcement.yml` - action pin, one line
- `.github/workflows/voice-pack-candidate.yml` - action pin, two lines
- `.github/workflows/vsix-proprietary-guardrails.yml` - action pin, one line

### Changes

None beyond `d1662749`.

## Definition of Done

### Deliverable: setup-node pin

- **D1**: claims:

| Row | Claim | Proof |
|---|---|---|
| P1 | The diff from base is exactly the ten setup-node pin lines and no other line | LD1; `git diff --stat 9c70ad92 d1662749` = 7 files, 10 insertions, 10 deletions |
| P2 | The new SHA is the v7.2.0 release commit, signed and from an immutable release | LD2 |
| P3 | The action interface gains only an opt-in input that FailSafe does not set; the reviewed source behavior changes leave version selection and token use unchanged for FailSafe's inputs, or add a fail-closed manifest fallback | LD3a, LD3b |
| P4 | The seven workflows are valid for actionlint 1.7.12 | LD4 |
| P5 | The PR workflows ran green with v7.2.0 at the exact head | LD5 |

**Not claimed**: a line-level review of `dist/setup/index.js` or `dist/cache-save/index.js`; that the five `uses:` sites in `release.yml`, `native-vsix-qualification.yml` and the voice-pack signing job have been exercised; compatibility with main after 9c70ad92 beyond the absence of `.github` changes in #749.

- **D2**: ten workflow lines in seven files.
- **D3**: plan, audit, implementation and seal ledger entries on this branch under one session; evidence under `.failsafe/governance/evidence/issue-748/`.
- **D4**: P1-P5 re-checked at substantiation; exact-head CI re-checked at the pushed records head before merge.

## CI Commands

- `actionlint -shellcheck= -pyflakes= .github/workflows/cross-platform-compile.yml .github/workflows/native-vsix-qualification.yml .github/workflows/pr-full-test.yml .github/workflows/release.yml .github/workflows/repo-standards-enforcement.yml .github/workflows/voice-pack-candidate.yml .github/workflows/vsix-proprietary-guardrails.yml` (scratchpad binary, v1.7.12)
- `git diff --stat 9c70ad9281997b853aa7f2d074ee887a7f0f8b53 HEAD -- .github`
