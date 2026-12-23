# /qor-remediate: PR #759 plan audit loop (session 2026-12-22T1950-9541a3)

**Trigger**: three VETOs in a row on `plan-759-commit-hook-original-checks.md`, each `specification-drift` (ledger #1195, #1197, #1199). The automatic check could not see them, because no audit gate can be written before the owner decides human_oversight. This remediation is started by hand on the third report's advice.

## Pattern

| VETO | What failed | What had been tested |
|---|---|---|
| #1195 | Installing again over a tool that wraps FailSafe's hook lost the original or looped | the pre-commit framework, with no hook of the repository's own |
| #1197 | A tool's hook ran several times after repeated installs | a commit after the tool's install only, never after FailSafe's |
| #1199 | A FailSafe hook edited at its top was put back by Remove | edits at the end of the script only |

Two of the three were introduced by the answer to the finding before.

## Root cause

The behaviour depends on a state (whose hook is in place, edited or not, where, wrapped or not, FailSafe reachable or not) and an action. The plan and the tests listed cases by hand, one per known fault. Nothing named the full set, so each answer was checked on its own case and not on its neighbours. In #1199 two functions also decided separately what counts as FailSafe's hook.

## Countermeasure (binding on iteration 4 and later, and their audits)

1. The states and actions are one table in code: `FailSafe/extension/src/test/governance/CommitGuard.states.test.ts`. It runs each state against each action, with FailSafe reachable and closed, with and without a hook of the repository's own, and asserts the same few properties every time. A new state or action goes into that table, not into a test of its own.
2. Sequences are covered by `stress.js`: a commit after every step, every hook exactly once.
3. One function decides what counts as FailSafe's hook.
4. The auditor checks the table for a missing state or action first, before single cases.

**closure_enforcer**: `/qor-audit Step 3`
