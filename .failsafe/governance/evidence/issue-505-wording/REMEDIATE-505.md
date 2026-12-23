# /qor-remediate: editor-save wording plan audit loop (session 2026-12-22T2349-85362c)

**Trigger**: three VETOs in a row on `plan-757-editor-save-wording.md` (ledger #1216, #1218, #1220), each with `infrastructure-mismatch`. The automatic check could not see them, because no audit gate is written for a refused iteration. Started by hand on the third report's advice.

## Pattern

| VETO | False sentence | Written by |
|---|---|---|
| #1216 | size limits are evaluated when a file is saved | PR #757 |
| #1218 | switching mode never stops the message; the denial dialog offers the mode setting; high-risk actions need approval wherever FailSafe controls them | the answer to #1216 |
| #1220 | every other write is found and reviewed after the fact | the answer to #1218 |

Each false sentence was new. Each replaced an old promise with a different one.

## Root cause

A false promise was rewritten as a positive statement about what FailSafe does instead, and that statement was a claim of its own that nobody had looked up. Removing the promise would have been enough.

## Countermeasure (binding on iteration 4 and its audit)

1. Take a false promise out, or say what FailSafe does not do. Add a sentence on what it does only when its code is named.
2. The table "changed sentences with the code that supports each" in `AUDIT-PLAN-iter3.md` is the reference. Iteration 4 changes only the lines listed in the plan's LD6, and LD6 names the code for each.
3. The auditor checks each line of LD6 against its code, and that nothing else changed.

**closure_enforcer**: `/qor-audit Step 3`
