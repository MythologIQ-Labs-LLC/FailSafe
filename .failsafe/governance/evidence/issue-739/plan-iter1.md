# Plan: adopt actions/dependency-review-action v5.0.1 pin (PR #739)

**change_class**: governance
**doc_tier**: minimal
**terms**: none
**iteration**: 1
**Risk Grade**: L1
**Baseline**: protected `main@cabef6167267f4b78dc0181ff93f8088cf7ee012`
**Candidate**: Dependabot commit `f070825b9d8f6276a73b8a9f8157fd10f7a7b106` on `dependabot/github_actions/actions/dependency-review-action-5.0.1` (PR #739), parent `cabef616`

**boundaries**:
- limitations: the action's bundled `lib/` JavaScript (58 upstream commits, 23 files) is not reviewed line by line; trust rests on the GitHub-verified commit signature, the immutable release, the exact-SHA pin and the green exact-head run; actionlint ran without shellcheck and pyflakes
- non_goals: any other workflow content, other action pins, the `fail-on-severity` policy
- exclusions: none

## Authority and scope

Owner instruction (2026-11-28): qualify PR #739 through native governance and merge it following required authorization. `.github/workflows/**` is protected; this plan is the governance record for the one-line pin change, and merge needs explicit owner GO.

## Open Questions

None.

## Locked decisions and evidence

- **LD1 (change)**: `gh pr diff 739` -> one file, `.github/workflows/dependency-review.yml`, one line: `uses: actions/dependency-review-action@a1d282b36b6f3519aa1f3fc636f609c47dddb294 # v5.0.0` -> `uses: actions/dependency-review-action@bbc44d14a204704ccc493733616cd1e93a0321ec # v5.0.1`. `git show cabef616:.github/workflows/dependency-review.yml | grep -n dependency-review-action@` -> `24:        uses: actions/dependency-review-action@a1d282b36b6f3519aa1f3fc636f609c47dddb294 # v5.0.0`.
- **LD2 (pin identity)**: `gh api repos/actions/dependency-review-action/git/ref/tags/v5.0.1` -> `commit bbc44d14a204704ccc493733616cd1e93a0321ec` (lightweight tag on the pinned commit); `.../git/ref/tags/v5.0.0` -> `commit a1d282b36b6f3519aa1f3fc636f609c47dddb294` (the old pin). `gh api repos/actions/dependency-review-action/releases/tags/v5.0.1` -> published 2026-11-17T22:04:02Z, `immutable=true`. `gh api .../commits/bbc44d14...` -> `verification.verified=true`, reason `valid`, committer `GitHub`.
- **LD3 (interface)**: `gh api repos/actions/dependency-review-action/compare/a1d282b3...bbc44d14` -> 58 commits, 23 files; `action.yml` not among the changed files, so inputs (including `fail-on-severity`) and the runtime are unchanged; `package.json` changes are version and dependency ranges only.
- **LD4 (validation)**: rhysd/actionlint v1.7.12 (archive sha256 `6e7241b51e6817ea6a047693d8e6fed13b31819c9a0dd6c5a726e1592d22f6e9`, record `.failsafe/governance/evidence/issue-708/ACTIONLINT-708.md`) on `.github/workflows/dependency-review.yml` at `f070825b`: exit 0, no findings.
- **LD5 (exact-head CI)**: `gh run list --commit f070825b9d8f6276a73b8a9f8157fd10f7a7b106` -> success: VSIX Proprietary Guardrails 45858415250, Repo Standards Enforcement 45858415254, Cross-platform compile 45858415303, Dependency Review 45858415344 (the job running v5.0.1), OSS SAST 45858415404, PR Full Test 45858415176.

## Phase 1: the Dependabot change (no edits)

### Affected Files

- `.github/workflows/dependency-review.yml` - action pin, one line

### Changes

None beyond `f070825b`.

## Definition of Done

### Deliverable: dependency-review pin

- **D1**: claims:

| Row | Claim | Proof |
|---|---|---|
| P1 | The diff from main is exactly the one pin line | LD1; `git diff --stat cabef616 f070825b` = 1 file, 1 insertion, 1 deletion |
| P2 | The new SHA is the v5.0.1 release commit, signed and from an immutable release | LD2 |
| P3 | The action interface is unchanged | LD3 |
| P4 | The workflow is valid for actionlint 1.7.12 | LD4 |
| P5 | Dependency Review ran green with v5.0.1 at the exact head, with the other five workflows | LD5 |

**Not claimed**: a line-level review of the action's bundled code.

- **D2**: one workflow line.
- **D3**: plan, audit, implementation and seal ledger entries on this branch under session `2026-11-29T0209-dfae46`; evidence under `.failsafe/governance/evidence/issue-739/`.
- **D4**: P1-P5 re-checked at substantiation; exact-head CI re-checked at the records head.

## CI Commands

- `actionlint .github/workflows/dependency-review.yml` (scratchpad binary, v1.7.12)
- `git diff --stat origin/main HEAD`
