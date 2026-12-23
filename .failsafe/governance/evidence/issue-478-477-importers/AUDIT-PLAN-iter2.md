# AUDIT REPORT: importers-478-477, iteration 2

**Tribunal Date**: 2026-12-23T02:16Z (UTC)
**Target**: `.failsafe/governance/plans/plan-importers-478-477.md`, sha256 `37075037cfc024649b36639f5660582be38fb0f13c4ce903e31143be42a87fe3`
**Change under audit**: `/tmp/lanes/importers-478-477/iter2/full.patch`, sha256 `df1e854c9c697c584705657b35d575d446a268b8ea8f207b0911c62a152ffb78`
**Baseline**: `fad6546e` (tree `463cd0cc`, the same tree as `1aa2466f`)
**Risk Grade**: L2
**Auditor**: a fresh-context AI subagent that wrote none of the plan or patch. No person reviewed it.
**Human oversight**: none in this audit. The owner reads the result and keeps merge and release.

## VERDICT: PASS

## Summary

F1, F2 and F3 of iteration 1 are closed at their cause. The patch does what the plan says and
nothing else. The new loop check (cursor values) did not cut short any real multi-page import,
and Sentry's own source shows why it cannot. Two small non-binding points remain; one is a
false comment in a new test file, with the exact replacement given below.

## Checks run

- Two own clones at fad6546e under /tmp/judge/importers-478-477/i2 (`base`, `fs`). The patch
  applies cleanly to `fs`: 15 files, the ones the plan names. Both compile. `npx eslint` on the
  7 changed TypeScript files: exit 0.
- New tests plus sentry.test.ts: patched 54 pass, 0 fail. The same compiled tests on the
  baseline: 28 fail, 26 pass, and which fail is exactly what the plan states.
- Neighbouring sentry, agent-observe, conformance, timeline and wiring suites under mocha with
  a vscode stub: 166 pass and 3 fail on both builds, the same three (O13, B231, O4). They are
  not from this change; their cause was not studied.
- `node --test src/test/docs/*.test.cjs`: 145 pass, 0 fail (contracts, citations, claims,
  indexes). Runner coverage: PASS, 819 files claimed.
- Lints plan_iteration_status, plan_test, plan_enumeration, plan_grep, plan_feature_tdd: exit 0.
- Limits: signing 213 lines, client 176, command 202, new tests 77, 132 and 125; sentry.test.ts
  stays at 252.
- The attack script of iteration 1 again, eight own mutations, and two new attack scripts
  (`i2/exp/pages.cjs`, `i2/exp/more.cjs`).

## Earlier binding findings

- F1 closed. The case itself (VS Code returns no value for a good key) still replaces the key
  after the "Import" question only, as declared. LD4, D1, header comment, README, openhands.md,
  feature row, both changelogs and the new backlog row now say so. No text found that still
  promises more.
- F2 closed. LD6 ties Phase 3 to the key refusal.
- F3 closed. "Every failure asks" now gives 2 failures. Unreachable storage and an old lock
  file: one question, key unchanged, the real error.
- N1 to N5 are done and behave as described.

## Can the loop check cut short a real import? No.

- By construction: the set starts with "no cursor" (page 1) and every later link must have
  exactly one cursor. All other filters must be equal. So the check stops only a request whose
  decoded query was already sent. The old check already stopped a repeat with identical text.
- By Sentry's source (master, read 2026-12-23: `api/paginator.py` SequencePaginator,
  `search/snuba/executors.py`, `api/base.py`, `utils/cursors.py`): a cursor is value, offset and
  direction. In the list sorted newest first, a next link marked results="true" has either an
  older value or the same value with a larger offset than the cursor it answers, also when the
  data changes between pages. So a cursor cannot come back.
- By test: a port of that paginator drove the compiled client through 4000 listings (page cap
  20; ties, exact-limit pages marked "more", issues moving to the top, being deleted, being
  added). 3750 had several pages. Baseline and patch gave the same totals: 3739 complete, 261 at
  the page cap, no loop error. No issue was lost in the runs with unchanged data.
- By hand: same value with offsets 100, 200, 300; same value with another direction flag;
  cursors that differ only in letter case, in a space or in Unicode form: all followed.
  A, B, A: stopped.
- The one false match found: two different bytes that are not valid UTF-8 (`%FF`, `%FE`) decode
  to the same character. Sentry cursors are digits, dots, signs and colons, so this is not a
  real case, and it fails closed.

## Other attacks

- Storage that fails after the user pressed "Replace key", on read or on write: the damaged
  value stays, nothing is claimed as replaced, the message is that Secret Storage cannot be
  reached.
- Repair while the question is open: kept, no store call. The lock is free while it is open.
- A genuine signature copied onto a deep line, `__proto__`, array record, nested sig: unverified.
- Nothing weakens a check: origin, path, filter and page-cap refusals, HMAC, lock and writes
  are untouched.

## Binding findings

None.

## Non-binding findings

- N1 (low, record): `sentry-cursor.test.ts` line 9 says "The same filters in another order: the
  loop check compares text, so it does not catch this one." This was true in iteration 1 and is
  false now; two tests in the same file show the opposite. Replace the line by:
  `// The same filters in another order; without a cursor it names no page.`
  This one comment line may be changed when the patch is applied, without a new audit.
- N2 (low, test): a wrong loop check that compares only the part of the cursor before the first
  colon passes all new and Sentry list tests. Real tied pages differ only in the offset. The
  code is right; a later test with `T:100:0` then `T:200:0` would guard it.
- N3 (trivial): the older comment in `openhands-import.ts` ("Create the key, if none exists
  yet") is not updated; the header comment of `openhands-signing.ts` gives the exact rule.

## Conditions for the implementation

- Apply this patch unchanged, apart from: the comment line in N1, the B-NEW number, and merging
  changelog, index and backlog lines with other lanes.
- After numbering and merging, openhands.md must cite the right line of docs/BACKLOG.md (now
  838). Run the contract, claims and feature index tests again on the merged tree.
- Ledger entries are written at integration, as agreed. No issue is closed by this change. The
  required checks must be green on the final head.

## Not run

Full suite, extension-host tests, Windows, macOS, a real VS Code Secret Storage or keyring, a
real Sentry server, a real OpenHands export. VS Code's behaviour is taken from the source reading
of iteration 1 and was not read again. The simulation is a port, not Sentry's code.

## Disposition

PASS. The plan may go to implementation with exactly this patch under the conditions above.
