# AUDIT REPORT: importers-478-477, iteration 1

**Tribunal Date**: 2026-12-23T01:35Z (UTC)
**Target**: `.failsafe/governance/plans/plan-importers-478-477.md`, sha256 `f8528bb7c5c9e2dd36c92dd42be1d9503d05728449de16c79cec2d1be973d3cc`
**Material**: `prototype.patch`, sha256 `786c6f6ac130658974172514eca504fb351cc71500b9b0c2404ab0b5c18fd299`
**Baseline**: `1aa2466f`
**Risk Grade**: L2
**Auditor**: a fresh-context AI subagent that wrote none of the plan. No person reviewed it.
**Human oversight**: none in this audit. The owner reads the result and keeps merge and release.

## VERDICT: VETO

## Summary

All three faults are real. Phase 1 and the nested-line part of Phase 2 are sound: no real or
forged case broke them. The key part does what its code says for a value that VS Code returns.
But the plan rests on "only `undefined` means that no key exists" (LD4) and promises "a damaged
key is never replaced unless the user presses Replace key" (D1). VS Code's own source shows
that this is not so. VETO for that, with two small further corrections. No redesign is needed.

## Checks run

- Own clones at 1aa2466f under /tmp/judge/importers-478-477 (`base`, and `fs` with the
  prototype). Prototype compiles clean. The new tests on base: 22 fail, as the plan says
  (the only compile errors are the two calls of the missing method). With the prototype all pass.
- Sentry, evidence-damage, damaged-key-command, openhands-import and agent-observe suites under
  mocha with a vscode stub: the prototype has 2 failures (B231 active lock directory, O4
  read-only target). Both also fail on base here, so they are not from this change; their cause
  was not studied.
- Both of the author's reproduction scripts, run on my base build: output identical to the recorded one.
- Own attack script `exp/attack.cjs` on both builds, and five mutations of the prototype.
- Read online: Sentry `api/base.py` and `utils/cursors.py` (master); VS Code `secrets.ts`,
  `mainThreadSecretState.ts`, `encryptionMainService.ts` (main) and `secrets.ts` at 1.90.0,
  1.100.0, 1.101.0, 1.103.0 and 1.105.0.
- Lints plan_iteration_status, plan_test, plan_enumeration, plan_grep, plan_feature_tdd: exit 0.
  audit_risk_score: option_b_required false.
- Limits: signing 205 lines, client 175, command 197; new functions within 40 lines and
  nesting 3; sentry.test.ts stays at 252.

## Attack results

- Real cursors: Sentry removes the old cursor before it appends the new one, so a real link has
  exactly one. `0:100:0`, raw and encoded, `1443575731:0:0`, 13-digit, decimal, negative, text,
  emoji, `%ZZ` and zero-width values were all followed, value unchanged.
- Token: every malformed cursor in the plan stops after one request. See N1 for a loop case.
- Verification: the catch only ever returns false. A genuine signature copied onto a deep line,
  an extra `__proto__`, an array record and a nested sig are all unverified. The bad line is
  counted, not hidden; before the change the reader threw and the timeline showed nothing.
- Key, value returned but malformed: refused, kept, no lock held while the question is open.
  Repaired during the question: kept, zero stores. Storage error or lock error: no question.

## Binding findings

### F1 (medium-high, blocks): a damaged or unreadable key is still replaced without a question
Category: specification-drift.
VS Code's `SecretStorage.get` does not return a damaged secret. If decryption fails it returns
`undefined`. Released versions read here (1.90 to 1.105, engine floor ^1.101.0) also delete the
stored value. The current main branch deletes it too, except for a decryption failure on Linux
(possibly a locked keyring), where it keeps the value "for a later read" and still returns
`undefined`.
`ensureKey` then creates and stores a new key at once. Case K1 of the attack script, a good key
that the host reports as `undefined`: one question ("Import"), key overwritten, old record
unverified, outcome "imported". So the damage VS Code is known to report takes the silent path,
and on current VS Code a good key could be lost. Whether the store succeeds right after a
cancelled keyring unlock was not tested.
The behaviour is not new. The false statement is, and it would go into D1, the header comment,
README, design document and changelogs.
Smallest fix, either one:
 (a) Text only. LD4: `undefined` means VS Code returned no value: none stored, removed because
     it could not be decrypted, or not readable now; a new key is created in all three cases.
     Narrow D1 and every public text to "a stored value that VS Code returns but that is not a
     key". Add the silent case to limitations and to what stays open on #477.
 (b) Also in code: when `get` gives `undefined` but `secrets.keys?.()` lists the id, throw
     `EvidenceKeyError` (cannot reach Secret Storage), in `ensureKey` and `replaceDamagedKey`.
     Never the damaged question: the key may be good. `keys()` is not in the 1.101 and 1.103
     API files, so it must be optional and the text of (a) is still needed.

### F2 (medium, blocks): Phase 3 is not separable as stated
Category: specification-drift.
LD6 says a refusal alone would block imports with no way out, and then that the owner can drop
Phase 3 "without touching the rest". Dropping it alone creates that dead end in all workspaces.
Smallest fix: say that Phase 3 and the key refusal of Phase 2 (LD4, LD5) stand or fall
together; the nested-line fix is independent of both.

### F3 (medium, blocks): the claim that only a damaged key leads to the question has no test
Category: test-failure.
Mutation M1 removed the `instanceof DamagedEvidenceKeyError` check, so every failed save asks
to replace the key. All tests still passed.
Smallest fix: one command test with a good key and a failing save (storage error or held lock),
answering yes to everything: one question, key unchanged, the real error shown.

## Judgement on Phase 3

Needed: yes, as long as the refusal stays. Safe: yes. It runs only after a refusal, before any
record is written, reads again before it stores, and closing the message changes nothing. The
remaining race (two windows between read and store) is disclosed and equals today's first-key
race. Honest: mostly; see N2. Keep it, tied to the refusal. Do not drop it on its own.

## Non-binding findings

- N1 (low): the loop check compares text. The same valid cursor re-encoded, or with reordered
  filters, was requested again (3 requests, success). Same host and path, bounded by the page
  cap, existing behaviour. Track cursor values, or list it as open.
- N2 (low): the question says old records can no longer be verified "after you replace it".
  They already cannot be verified while the key is damaged. Say so, and that keeping the key
  helps only if it can be restored.
- N3 (low): if the save fails after the replacement (case K6), the message does not say that
  the key was replaced.
- N4 (low): no test for upper-case keys (M2) or C1 controls (M3); both mutations survived.
  Add one row each.
- N5 (low): a host that returns null gets the damaged question on a first import. Treat null
  like undefined.

## Conditions for the implementation (after a PASS)

- Re-check the nine sentry.md citations and the moved openhands.md citations with the contract
  tests.
- Ledger entries are written at integration, as agreed. No issue is closed by this change.

## Not run

Full suite, extension-host tests, conformance suite, lint, contract and claims tests, feature
index check, Windows, macOS, a real VS Code Secret Storage or keyring, a real Sentry server, a
real OpenHands export. VS Code and Sentry behaviour is from reading source.

## Disposition

Return to the author. Amend per F1, F2 and F3 and submit iteration 2. Nothing is implemented.
