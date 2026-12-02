# IMPLEMENTATION - #682 post-seal fix (plan iteration 2)

**Session**: `2026-12-02T0439-1cb474`
**Plan**: `plan-v610-682-mcp-admission.md` iteration 2, sha256 4b9dd2a5e0d16be6b7ef3bfccc2656e1db649947ef5a83cd07b4538467a50fcb (unchanged; audit PASS #1051)
**Prior**: implement #1052, seal #1053 at `42410fd3` (observation O1)
**Commit**: `30d557ce`

## Finding

GitHub Codex review of `42410fd3` (P2, `mcpDeadline.ts:46`), the same defect the seal recorded as O1: when `withDeadline` received an already-aborted signal it returned before attaching handlers to the work promise, so the SDK's rejection of that request was unhandled and could reach host-level unhandled-rejection handling during a normal cancellation. LD6 requires cancellation to settle the call without side effects, so this is a defect against the plan, not a new requirement.

## Fix

`withDeadline` now attaches the work handlers before checking `signal.aborted`; `finish()` still settles the result exactly once, so an already-aborted call rejects with the abort error and a later work value or rejection is observed and ignored. `mcpDeadline.ts` is 54 lines.

## Test (red then green)

New `src/test/integrations/mcp/mcpDeadline.abort.test.cjs` (test:node, no timers or sleeps): an already-aborted signal rejects with the abort error and records no `unhandledRejection` when the work later rejects; an already-aborted signal does not let a later successful value through. Before the fix: 1 pass, 1 fail (the unhandled rejection reproduced). After: 2/2.

## Validation at `30d557ce`

- `npm run compile`: clean. ESLint on the two files: 0 errors.
- `npm run test:runner-coverage`: PASS.
- `npm run test:node`: 1283 tests, 1272 pass, 0 fail, 11 skipped.
- vscode-test (full, PowerShell, System32 tar first): 6267 passing, 34 pending, 0 failing; architecture configuration 19 passing.

## Outstanding

Re-substantiation; push; reply on the Codex P2 thread; exact-head CI; owner GO. Not a seal, merge or release.
