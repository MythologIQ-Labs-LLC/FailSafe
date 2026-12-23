# Plan: stop on a malformed Sentry cursor, and keep OpenHands evidence usable when a line or the key is damaged

**change_class**: hotfix
**doc_tier**: standard
**terms**: none
**iteration**: 2
**Risk Grade**: L2
**Baseline**: `main@fad6546e` (same tree as `1aa2466f`)
**Branch**: `fix/importers-478-477`

This plan is written before the change. No product or test file is changed until it has a PASS.

**boundaries**:
- limitations: no real Sentry account, no real OpenHands export and no real VS Code Secret Storage is used; the tests use an injected transport and an injected secret store with real files and real HMACs; the damaged stored key is a made-up value, no user report of one is known; a key for which VS Code returns no value is still replaced without a question (LD4)
- non_goals: closing #478 or #477; protecting a key that VS Code itself reports as absent; a retention rule for the evidence file; the real export layout (B230); a wider reading of the `Link` header; a size limit for one evidence line; a notice when the key is damaged and the user only looks at the timeline
- exclusions: the HMAC, the record format, the lock, the file writes and `openhands-evidence-file.ts`; package.json, settings, commands, workflows, versions

## Open Questions

None that blocks the change. For the owner, later: should an import ask before it creates a key in a folder that already holds records (new backlog row)?

## Changes since iteration 1

The audit of iteration 1 was a VETO with three binding findings.

- **F1**, false promise about the key: corrected in LD4, LD5, D1, the header comment, both changelogs, the README, the contract and the feature row. All now speak of a value that VS Code returns. The silent case is in the limitations, in a new open backlog row and in what stays open on #477. The optional code fix was not taken; LD4 says why.
- **F2**, Phase 3 not separable: LD6 now says that Phase 3 and the key refusal of Phase 2 stand or fall together.
- **F3**, untested claim: two command tests with a good key and a failing save. The mutation that asks after every failure is now caught.
- **N1** loop check compared text: it now compares cursor values, with two tests. **N2** the question says that the old records cannot be verified now either. **N3** a save that fails after the replacement says that the key was replaced. **N4** rows for an upper-case key and a C1 control. **N5** null counts as no value.

## Locked Decisions

- **LD1 What was reproduced on today's code.** (a) 12 of 13 malformed next cursors are followed: missing with reordered filters, empty, bare name, whitespace, four kinds of duplicate, NUL, CRLF, DEL and a C1 control. The token is sent again and the import ends as a success. Only a link that repeats the first URL letter for letter is stopped, by the loop check. The same happens on page 2. The same valid cursor, encoded differently or with reordered filters, is requested again too. (b) One evidence line nested 20,000 deep (40 KB) ends every import in that workspace with `RangeError: Maximum call stack size exceeded`. The same line makes the reader throw, `AgentTimelineService.getEntries` catches it, and the timelines show no imported entries, for all open folders. A cloned repository can carry such a line. (c) A returned key that is cut short, upper case, not hexadecimal, empty or followed by a line break is overwritten by the next import without a word, and the earlier records become unverified.
- **LD2 Cursor.** A next link must carry exactly one `cursor` that is not blank and has no control character. Anything else is refused where the other link checks are, before the next request. The value stays opaque: no format is assumed. The other filters may not change, so the cursor value alone names a page, and the loop check compares that value.
- **LD3 Nested line.** `verifyRecord` returns false when the record cannot be put into canonical form. This one place serves both the import scan and the timeline reader. The importer writes flat records only, so no real record is lost. `signRecord` still throws: a record that cannot be signed must not be written.
- **LD4 Damaged key.** A value that VS Code returns but that is not 64 lower-case hex characters is refused with a message of its own, before the lock and again under it. Upper case is refused too: accepting it would be a second key format. When VS Code returns no value (`undefined`, or null from another host), a new key is created without a question, as today. That covers three cases: no key was ever stored, the key could not be decrypted, or it cannot be read now. VS Code's source (1.101.0, 1.105.0 and main) returns `undefined` for all of them; the released versions read also delete a value they cannot decrypt. So a key can still be lost this way, and the import then only says how many records could not be verified. A check with `keys()` was not taken: it is not in the 1.101 API, and where the stored value stays but can never be decrypted again it would block every import with no way out.
- **LD5 Message.** "OpenHands import NOT saved: the stored key that signs OpenHands evidence is damaged. Nothing was written and the key was not changed. To continue with a new key, run the import again and choose "Replace key"". Today the case under the lock says that Secret Storage cannot be reached, which is not true when a value was returned. No value or a timeout under the lock keeps the old message.
- **LD6 The way out.** VS Code has no screen for a single extension secret and FailSafe's Clear Integration Credential does not cover this key, so a refusal alone would block imports with no way out. After a refusal the command asks once, in a second modal. Its button is "Replace key"; closing it changes nothing. The text says that one key serves all workspaces of this installation; that records signed with it cannot be verified or shown while it is damaged; that a new key makes that permanent and keeping the damaged one helps only if it can be restored; and that importing the same exports again adds them. Phase 3 and the key refusal of Phase 2 (LD4, LD5) stand or fall together: dropping only Phase 3 would create the dead end. The nested-line fix and Phase 1 depend on neither.
- **LD7 Credit.** The faults and the first candidate fixes are from the issue comments of 2026-12-03 and 2026-12-05 on #478 and of 2026-12-05 on #477. Taken over: the place and the shape of the cursor check, unverified on a canonicalization failure, and the refusal of a damaged key. Not taken over: a separate format check of `sig`, because the constant-time comparison already refuses every wrong value.

## Phase 1: Sentry cursor (#478)

### Affected Files

- `FailSafe/extension/src/integrations/sentry/sentry-client.ts` - `requireOneCursor`, called at the end of `nextSentryPage`; the loop check in `fetchSentryIssues`
- `FailSafe/extension/src/test/integrations/sentry/sentry-cursor.test.ts` - new
- `FailSafe/extension/src/test/integrations/sentry/sentry.test.ts` - the loop test's link gets a real repeated cursor; the file has 252 lines and does not grow
- `FailSafe/extension/src/integrations/sentry/README.md` - the pagination sentences in steps and security, and the test list
- `docs/architecture/integrations/sentry.md` - the pagination sentence, one new line, and the citations into `sentry-client.ts` that move by about ten lines

### Changes

`requireOneCursor(next: URL): void` throws unless `next.searchParams.getAll('cursor')` holds one value that is not blank and does not match `/\p{Cc}/u`. `fetchIssuePage` already turns a throw into "Untrusted or malformed Sentry pagination; no risks imported." and the caller drops the pages read so far. The set of visited pages holds cursor values instead of URLs.

A user notices: an import that followed such a link before now ends with that error, or with the existing loop error for a repeated cursor, and nothing is imported.

### Unit Tests

- `sentry-cursor.test.ts` - twelve malformed cursors: exactly one request, not ok, no items, the pagination error. All twelve fail on today's code (two requests, success).
- `sentry-cursor.test.ts` - an empty cursor on page 2: two requests, page 1 is discarded, the outcome names cursor 1. Fails on today's code (three requests, success).
- `sentry-cursor.test.ts` - the same cursor encoded differently, and with reordered filters: two requests, the loop error. Both fail on today's code (three requests, success).
- `sentry-cursor.test.ts` - Sentry's `0:100:0` and an unknown opaque cursor are sent unchanged over three pages. Passes on today's code; it guards against a check that is too strict.
- `sentry.test.ts` - the loop test repeats `cursor=0:100:0` and still ends with the loop error. Passes on both; its old link had no cursor and would now be refused earlier.

## Phase 2: OpenHands evidence and key refusal (#477)

### Affected Files

- `FailSafe/extension/src/integrations/agent-observe/openhands-signing.ts` - `verifyRecord`, `ensureKey`, `readUnderLock`, `DamagedEvidenceKeyError`, two private helpers for read and store, header comment
- `FailSafe/extension/src/test/integrations/agent-observe/openhands-evidence-damage.test.ts` - new; `openhands-import.test.ts` has 787 lines and may not grow
- `FailSafe/extension/src/integrations/agent-observe/README.md` - "Signed for this install", a new paragraph "Damaged or lost key", and the test list
- `docs/architecture/integrations/openhands.md` - the failure section gets the nested line, the damaged key and the missing key; the new open defect; citations that move
- `docs/BACKLOG.md` - one open row (placeholder B-NEW, numbered at integration) for the key that VS Code does not return

### Changes

- `verifyRecord`: the call of `signRecord` is inside a `try`; a throw returns false.
- `ensureKey`: read; no value creates and stores a key; a value that is not a key throws `DamagedEvidenceKeyError`; a failed read or store throws `EvidenceKeyError` as before.
- `readUnderLock`: no value or a timeout keeps `EvidenceKeyError`; a value that is not a key throws `DamagedEvidenceKeyError`. The lock is released by the existing `finally`.

A user notices: an import works again in a workspace with such a line, and says "1 records in this file could not be verified and were ignored."; the timelines show the good records; a returned key that is damaged gives the LD5 message, and the card shows failing / storage, as for every import that was not saved.

### Unit Tests

- `openhands-evidence-damage.test.ts` - a line nested 50,000 deep, as arrays and as objects, between two good records: the test first proves that the line overflows the stack; then the reader shows 2 and counts 1, a repeat import adds 1 and skips 2, and no earlier byte changes. Both fail on today's code (RangeError).
- `openhands-evidence-damage.test.ts` - returned keys that are cut short, upper case, not hexadecimal, followed by a line break, or empty: refused with the new message, no store call, the stored value and the evidence file unchanged, and the old record verifies again when the good key is back. All five fail on today's code (key replaced).
- `openhands-evidence-damage.test.ts` - damage between the two reads: the same message, no evidence file, no lock left. Fails on today's code (wrong message).
- `openhands-evidence-damage.test.ts` - `undefined` and null: before the lock a key is created and the import is saved; under the lock the message is that Secret Storage cannot be reached. All four pass on both; they guard the first import and LD4.

## Phase 3: the user's choice to replace a damaged key (#477)

### Affected Files

- `FailSafe/extension/src/integrations/agent-observe/openhands-signing.ts` - `EvidenceKeyHolder.replaceDamagedKey`
- `FailSafe/extension/src/extension/openhands-import-command.ts` - `saveOrAskForNewKey` at the end of the file; `confirm` gets an optional button name, default "Import"
- `FailSafe/extension/src/test/integrations/agent-observe/openhands-damaged-key-command.test.ts` - new
- `docs/architecture/integrations/openhands.md` - the second modal under customer UI
- `docs/FEATURE_INDEX.md` - rows FX829 and FX997: behaviour and test files
- `CHANGELOG.md`, `FailSafe/extension/CHANGELOG.md` - three entries under Unreleased, Fixed

### Changes

- `replaceDamagedKey` reads again and stores a new key only if the value is still not a key, because another window may have repaired it. It returns whether it replaced the key.
- `runOpenHandsImport` calls the save through `saveOrAskForNewKey(ui, keys, save)`. Only `DamagedEvidenceKeyError` leads to the question; every other error goes on as today. No other caller of `persistOpenHandsObservations` replaces a key. The function does not grow.
- If the save fails after the key was replaced, the error says "the damaged signing key was replaced with a new one, but then the save failed:" and the reason.
- Left as it is: two windows that both replace the key at the same moment can leave the records of the first one unverified. The first creation of a key has the same narrow race today.

### Unit Tests

- `openhands-damaged-key-command.test.ts` - declined: two questions, "Import" and "Replace key"; the second names all workspaces, that the records cannot be verified now, and when keeping the key helps; key unchanged, no evidence file, one error with the LD5 text. Fails on today's code (one question, key replaced).
- `openhands-damaged-key-command.test.ts` - accepted: the same two questions, a new key, the event is saved again, the old record is counted as unverified. Fails on today's code (no second question).
- `openhands-damaged-key-command.test.ts` - accepted, then the save fails on an old lock file: one error that names the replacement and the lock. Fails on today's code (no mention).
- `openhands-damaged-key-command.test.ts` - repaired while the question is open, then the save fails: the good key stays and no replacement is claimed. Fails on today's code (key replaced).
- `openhands-damaged-key-command.test.ts` - a good key with Secret Storage out of reach, and with an old lock file, every button pressed: one question, key unchanged, the real error. Both pass on today's code; they fail when the check for the damaged-key error is removed.
- `openhands-damaged-key-command.test.ts` - a usable key: one question only. Passes on both.
- `openhands-evidence-damage.test.ts` - `replaceDamagedKey` replaces a damaged key and leaves a repaired one, and says which. Fails on today's code (no such method).

## Feature Inventory Touches

- FX829 (`failsafe.sentry.import`) - modified; test: `sentry-cursor.test.ts`
- FX997 (OpenHands signed historical import) - modified; tests: `openhands-evidence-damage.test.ts`, `openhands-damaged-key-command.test.ts`

No feature row is added. `ARCHITECTURE_INDEX.md`, the glossary, the extension README and the wiki hold no text about these faults and stay as they are.

## Definition of Done

### Deliverable: the two importers

- **D1**: a malformed or repeated cursor ends the Sentry import before the token is sent again; an evidence line nested too deeply to check no longer hides or blocks the good ones; a value that VS Code returns for the key but that is not a key is never replaced unless the user presses "Replace key". Nothing is promised about a key for which VS Code returns no value.
- **D2**: one optional parameter on the UI interface; no setting, command, file format or stored value changes.
- **D3**: PLAN, GATE TRIBUNAL and IMPLEMENT entries before the merge. The session seal is a separate step and must exist before any release.
- **D4**: the new tests fail on the baseline as stated above and pass after the change; the existing Sentry, agent-observe and conformance suites and the contract, claims and feature index checks pass; required checks are green on the final head.

What stays open: on #478 the run against a real Sentry organization; on #477 a key that VS Code does not return is replaced without a question (B-NEW), a retention rule and a real export (B230). Neither issue is closed by this change.

## CI Commands

- `cd FailSafe/extension && npm run compile` - compile sources and tests
- `cd FailSafe/extension && npm run lint` - lint
- `cd FailSafe/extension && npm test` - the TypeScript suites in the extension host, with the three new files
- `cd FailSafe/extension && node --test src/test/docs/integration-contracts.test.cjs src/test/docs/integration-claims.test.cjs` - contracts, citations and claims
- `cd FailSafe/extension && npm run test:runner-coverage` - every new test file has a runner
