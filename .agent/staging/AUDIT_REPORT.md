# AUDIT REPORT: FailSafe batch integration, iteration 1

**Tribunal Date**: 2026-12-23T03:26Z (UTC)
**Target**: local branch `fix/610-blocker-batch`, commit `0672d9de3849195a1e9eef3aac641da726bb96f5`, tree `c9c3a7c4351baae887ba86b5e47f79ef1e16dbf3`
**Baseline**: `7fffd5ad` (the patches were made on `fad6546e`; between the two only governance records and one workflow file differ, none of them touched by a patch)
**Risk Grade**: L3 (the highest grade of the eight lanes)
**Auditor**: a fresh-context AI subagent that wrote none of the plans, patches or the integration. No person reviewed this audit.
**Human oversight**: none in this audit. Merge and release remain the owner's.
**Scope**: the integration. The eight changes themselves were audited before and were not audited again.

## VERDICT: PASS

## Summary

The branch holds the eight audited patches and nothing else in product code. The shared lists are a true union. The interactions tried between lanes hold. Compile, lint and tests show no fault that the base does not have. Four small text findings, none blocks.

## 1. Files against the audited patches (scripts batchbytes.py, cites2.py)

- All eight patches have the sha256 their audit reports name; all eight plan files on the branch have the sha256 the reports name.
- Each patch was applied alone to `fad6546e`. 97 files with one owner are byte for byte equal on the branch.
- Files of two lanes: extension README, agent-observe README and the wiki page Ledger-Checkpoints-and-Integrity equal a clean three-way merge of their two patches. `integrations/sentry.md` differs from that merge in BACKLOG line numbers only.
- `sentry-cursor.test.ts` differs in line 9 only: the replacement text its audit allowed.
- `INTEGRATION_PORTFOLIO.md` and `openhands.md` differ in BACKLOG line numbers, and B-NEW became B415.
- On the branch but in no patch: the eight plans, and `acp-devin`, `aider`, `continue`, `linear` and `open-design` in `docs/architecture/integrations`, which change in BACKLOG line numbers only.

## 2. Shared lists (script union.py)

- Changelogs: every line each lane added is there once; the only difference is one repeated heading (Known Limitations) joined. Both `[Unreleased]` sections are equal, with one heading of each kind. Everything outside `[Unreleased]` is unchanged.
- BACKLOG: all added and replaced lines of the lanes are there; extra are only B422 and B423 (from the theme and approvals audits). B403 to B423: 21 numbers, each defined once, no duplicate id in the file, no placeholder outside the plans. References checked by meaning: B414 in B298, B415 in openhands.md, B419 in FX041 and B420, B420 in FX037 and FX046.
- FEATURE_INDEX: 31 rows or lines replaced, the sum of the lanes. Counted: 842 rows, 842 ids, 782 verified, 40 n/a, 16 removed, 3 partial, 1 superseded; the header says the same, 92.9 percent is right.
- Citations: every BACKLOG citation points at the exact line. Of 1,981 quoted citations, four that were exact are now one or two lines off, inside the tolerance of the contract test (N3); seven inexact ones became exact.
- The release-notes parser accepts both changelogs when `[Unreleased]` is renamed to 6.1.0: Added 3, Security 1, Fixed 27, Changed 2, Dependencies 1, Known Limitations 5; longest entry 837 characters (limit 1200).

## 3. Interactions between lanes

- Approvals, console and ledger together (inter.cjs: real ConsoleServer and HTTP, LedgerManager, TrustEngine, L3ApprovalService and event bus). Watcher, `system`, architecture index and a persona: queue, two opposite decisions at once, a rejection over the Console route, an expiry.
  - The trust count rises by exactly one per event (4 queued, then 5, 6, 8); the rejected and expired types are stored; the checkpoint chain and the ledger verify.
  - The second opposite decision gets 409, with one ledger row and one checkpoint. A trust update row comes for the persona only.
  - A ledger row without a trust value reads null; 0, 0.35 and 0.9 stay as written in request and decision rows.
  - Stub ledger (keyring refuses): decisions work and leave their checkpoints in memory, without a ledger row, as B407 says; `/api/v1/trust` answers 503 with a null count throughout. After reopening the count is the stored one again.
- Risks lock and OpenHands import (inter2.cjs, nine cases). The "Replace key" question is never asked while the lock is held, also when the damage shows only under the lock; the second save then takes the lock normally. A stale lock with an owner file is recovered in milliseconds. A blocked lock names the folder, alone and inside "the damaged signing key was replaced ... but then the save failed". No lock is left behind, except a foreign one.
- Console 503 and the web client (read): `FailSafeClient.get` throws on every status that is not ok, so the null count never reaches a caller as a number. Nothing in the repository calls `getTrustScores` (N4). No other consumer of the route or of the summary total was found.
- Theme texts: the L3 time limit, overseer ID, ledger path, feedback folder and RAG sentences hold with the merged approvals, ledger and console code.
- Changelog: all entries read against the merged code; no entry of one lane is made untrue by another.

## 4. Compile, lint, tests in the merged tree

- `tsc`: clean. The esbuild bundle builds. `git diff --check`: clean.
- `eslint`: changed .ts files 0 errors, 34 warnings. Changed browser modules: the same number of `no-undef` errors as on the base (4, 2, 11, 0); the new browser module is outside the lint project, which covers `src --ext ts`.
- New and changed test files of all lanes: 303 and 4 pass. Lock and risk-store suites: 66 pass.
- Neighbours: Console, checkpoints, L3, transparency, audio, Mind Map, theme 706 pass. qorelogic and governance 952 pass, 4 fail. Sentinel, contracts, Slack, Teams, Open Design, Bicameral 412 pass, 1 fails. agent-observe, Sentry, conformance 179 pass, 3 fail. All 8 failures are in base.txt with the same counts.
- Node tests: documents 152 of 152; index, release and citation scripts 247 pass, 4 skipped; governance and ledger scripts 141 pass, 3 skipped, 3 fail (bundleDeps: two needed a built `dist`; the third, chokidar, fails the same on the base in my copies).
- Release preflight, test runner coverage, architecture index and currency check: pass.
- `deliveryReview.test.ts` (124 in the author's batch.txt, not in base.txt) is not from this batch: it is slow, and the same three rows fail on the base in my copy. `DeliveryRoute.test.ts`: the same one row fails on both; the count of 2 or 3 depends on load.

## Findings: binding

None.

## Findings: non-binding

- N1 (low, text) B423 says "Two wiki pages". There are three: `Risk-Grading-and-Policies.md:162` also says "+5% trust" for an approval. Write "Three wiki pages".
- N2 (low, text) B422 names only the Configuration Reference; `Getting-Started.md:51` lists `failsafe.json` too. Add it.
- N3 (low, record) Four citations are one or two lines off: `sentinel-llm.md`, ConsoleServerSupport.ts 88 to 89, 102 to 103 and 110-111 to 111-112; `INTEGRATION_SCENARIOS.md`, IntentService.ts 389 to 388.
- N4 (low) `TrustOverview` in `failsafe-client.ts` does not mention that 503 `unavailable` arrives as a thrown error. One comment line would do.

N1 to N3 may be corrected as written here without a new audit, if the line count of BACKLOG.md does not change.

## Conditions for the implementation

- Ledger entries, gates and index lines at integration, as in the eight reports; run the document tests again after them, because they can move cited lines.
- The conditions of the eight reports stay in force. Above all: the owner reads "For the owner to confirm" in the approvals plan (choice 5, new Slack and Teams notices) before the merge; #528 and B224 stay open until the lock suites ran on Windows.
- Required checks green on the final head.

## Not run

The full suite, extension-host tests in a real VS Code, Playwright, Windows, macOS, a packaged VSIX, real Slack, Teams, Sentry or OpenHands data. The single commits were not built one by one. The web client and the theme texts were judged by reading.

## Note on method

The bundle script can rewrite `better-sqlite3/package.json` in the shared `node_modules`. I ran it in my copies before noticing that; the file's time stamp (2026-12-22T17:38Z) shows it was not changed. Nothing was pushed, posted or installed.

## Disposition

PASS for exactly the commit and tree named above, with the corrections allowed under N1 to N3.
