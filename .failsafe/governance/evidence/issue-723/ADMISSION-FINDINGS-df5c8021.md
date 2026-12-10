# Admission findings at df5c8021: the E2E coverage rule and nested ternaries

**Date**: 2026-12-10
**Head**: df5c80212f09371c7c0cf6ff0464286eeeaa2256 (sealed #1185; the pushed PR head)
**Ranges**:
- complete PR diff: merge base of 0c335c92 with main, 7312c2a9, through df5c8021;
- the diff against current main: `main...df5c8021`, with main at 9c70ad92.

## 1. `bootstrapServers.ts` and the E2E coverage rule

**What changed.** This is the only change to `FailSafe/extension/src/extension/bootstrapServers.ts` in either range. Both ranges show the same one-line diff (blob 5ce95735 -> a60aada4):
- It comes from 40c45f7a (2026-11-14, "fix(#476): require modal operator approval on governed commit and GitHub destination"). It reached the merge line through f0afb80c (round-3 merge) and was already pushed at 0c335c92.
- Before: `confirm: async (msg) => (await vscode.window.showInformationMessage(msg, "Yes", "No")) === "Yes",`
- After: `confirm: async (msg) => (await vscode.window.showWarningMessage(msg, { modal: true }, "Yes", "No")) === "Yes",`
- Effect: the governed-commit consent becomes a modal dialog that can't be dismissed by losing focus. It is security-relevant, because it is the consent O3 accepts.

**What the rule requires** (`FailSafe/extension/scripts/check-e2e-coverage.cjs`):
- When the active plan's change_class is `feature` or `breaking`, every changed file matching a surface pattern needs a `*.spec.ts` change in the same range, or a scoped `[no-e2e: <fragment> — <reason>]` token in a commit message in range.
- `bootstrapServers.ts` is a listed surface (kind `integration`), and plan-723's change_class is `feature`.
- Measured:
  - **Release mode against main 9c70ad92:** BLOCK, "FailSafe/extension/src/extension/bootstrapServers.ts (integration)". The range has no `*.spec.ts` change and no `[no-e2e:` token.
  - **Release mode against 0c335c92:** "no surface files changed" (this push did not touch the file).
  - **Prepush mode, the only mode that is wired** (`tools/reliability/prepush-validate.ps1:118`): checks the staged index only, so "no changed files".
- No workflow under `.github/` invokes the script in release mode or at all. `package.json` exposes it as `test:e2e:coverage`.

**Is there a covering test?** No test asserts this wiring:
- The unit tests of the flow (`governedCommitFlow.test.ts`, `governedCommit.test.ts`) inject `confirm`, so they never reach `bootstrapServers.ts`.
- The only tests that read `bootstrapServers.ts` (`scaffold-callback-ordering.test.ts`) check unrelated route wiring.
- No `src/test/ui` spec covers Organize or Initialize consent.
- A search of `src/test` for `modal: true` and `showWarningMessage` near governed commit or bootstrap finds nothing.

**Disposition: a real coverage gap.** The rule binds the complete PR diff in its stated form: a feature-class change to a listed surface, with no spec and no token. It is not caught today only because no wired gate runs the rule over the PR range.

Closing it needs one of:
- (a) a test that asserts the production confirm is modal with Yes and No. A vscode-test spec can stub `vscode.window.showWarningMessage` around `offerGovernedCommit`; this would change test files under a new native plan iteration.
- (b) an owner-acknowledged scoped token, `[no-e2e: bootstrapServers.ts — <reason>]`, in a commit in range, with the installed-host acceptance (O2, which checks the modal by hand) as the stated coverage.

Neither is done here. The choice is the owner's.

## 2. Nested ternaries in files #723 touches

**Rule status.** `AGENTS.md:19` sets only line and nesting limits. But the canonical runtime-composition authority, `docs/ARCHITECTURE_PLAN.md:107` (`ARCHITECTURE_INDEX.md:38`), states: "Binding Razor checks enforce 250 physical lines per touched file, 40 effective lines per function, nesting depth three, and no nested ternaries."

The qor-implement skill also lists "No nested ternaries in any code" among its success criteria (`.claude/skills/qor-implement/SKILL.md:431`, Step 9 "for each file modified/created"). The no-nested-ternary rule therefore binds touched files. Seal #1185 (disclosure D1) and audit #1183 cited only AGENTS.md; that understated the rule.

**Measured.** A TypeScript AST scan looked for a ConditionalExpression whose branch is a ConditionalExpression. It covered the 16 production `.ts` files changed in `main...df5c8021`:

| File:line at df5c8021 | Expression | Blame (origin on main) | Line on main 9c70ad92 |
|---|---|---|---|
| `FailSafe/extension/src/extension/governedCommit.ts:117` | `... ? preName : unborn ? null : undefined` | 604788c6 (#532), yes | 159, identical |
| `FailSafe/extension/src/integrations/credentials/credentialGates.ts:187` | `value === true ? true : typeof value === 'string' ? ... : false` | 608a3bff, yes | 171 |
| `FailSafe/extension/src/integrations/github-checks/pr-linkage-audit.ts:131` | `hasFail ? 'failure' : hasWarn ? 'neutral' : 'success'` | 5aa4cee9, yes | 131 |
| `FailSafe/extension/src/integrations/github-checks/shield-check-publish.ts:129` | `res.status === undefined ? ... : res.status === 201 ? ... : ...` | 666c9aae, yes | 127 |

The five files new in #723 (`githubPushBinding.ts`, `governedCommitPublication.ts`, `governedCommitSelection.ts`, `governedCommitSelectionFiles.ts`, `governedCommitStaging.ts`) contain none.

**Disposition.** All four are pre-existing on main, and #723 did not change those lines: each line's blame commit is an ancestor of main. #723 introduced none. They are in files #723 touches, so under `ARCHITECTURE_PLAN.md:107` they are binding Razor violations of the touched files that #723 inherits. They are not new defects.

Fixing them changes production code:
- For `governedCommit.ts`, it ends E1's blob identity with the owner-tested candidate.
- It needs a native plan iteration with its own equivalence evidence.

Whether #723 must carry that fix, or the rule's "touched file" scope excuses inherited lines, is an owner or admission decision. It is not taken here.
