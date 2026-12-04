# IMPLEMENTATION - #463 PR-2 restore authorization (Codex P1 on 10006693, plan iteration 10)

**Session**: `2026-12-02T0315-a147ec`
**Plan**: `plan-v610-463-pr2-embedded-consumption.md` iteration 10, sha256 c1ed83b1ad08ea7d3ff0dac5f29973bb08e44b9e3810e3fe4f037b4241c7918a (audit PASS L3, ledger #1079; recorded as #1073 before the merge re-chain below)
**Prior**: seal #1077 (recorded as #1071) at `10006693`; plan iteration 9 VETO #1078 (was #1072); owner override of the Step 0.5 session-total escalation, PROCESS_SHADOW_GENOME `orchestration_override` `e0024901` (commit `92b140f4`)
**Commit**: `06417080` (source); merged with main `ad94b9dd` in the merge commit that precedes this record

## Finding (GitHub Codex review of #742 at `10006693`)

- **P1**: `failsafe.qorlogic.restoreSkills` wrote restored skill files without consulting `EnforcementEngine`, so a restore could write where an editor save of the same path would be blocked (AGENTS.md:18). Plan iteration 9 added LD5 "Restore authorization"; iteration 10 (PASS) closed V20-V22.

## Fix (LD5 Restore authorization)

- NEW `FailSafe/extension/src/qorlogic/restoreAuthorization.ts` (65 lines): `authorizeRestore(gate, destinations, now, timeoutMs = 10_000)` refuses with `skill-restore-refused:enforcement-unavailable` when no gate is set, then evaluates each final destination in manifest order through `gate.evaluateAction` with the `ProposedAction` shape `GovernanceRouter` builds (`file_write` for an existing destination, `file_create` otherwise, `proposedBy: 'vscode-user'`). The active intent id is read before each evaluation (V22). Only `ALLOW` continues; `BLOCK` and `ESCALATE` refuse with the engine's violation or reason, and a throw, rejection or timeout refuses with `evaluation-failed` or `evaluation-timeout`. The first refusal stops evaluation and nothing is written.
- N47 taken at implement: the intent read runs inside the same `try` and bounded wait as the evaluation (`restoreAuthorization.ts:40-46`), so a rejecting or hanging `getActiveIntentId()` answers `evaluation-failed` or `evaluation-timeout` instead of a generic command error or a pending command.
- `FailSafe/extension/src/qorlogic/skillBackups.ts` (244 lines): `planRestore` runs the existing verification (no write) and returns each absolute destination in manifest order; `restoreBackup` takes `opts.authorized` and refuses with `skill-restore-refused:unauthorized-destination` unless the re-verified destination set equals the evaluated set (`sameSet`, `skillBackups.ts:203-204`, `:221`).
- `FailSafe/extension/src/extension/embeddedRuntimeActivation.ts` (140 lines): `setEmbeddedRestoreGate`; `authorizedRestore` (plan, authorize, restore exactly the authorized set); `deactivateEmbeddedRuntime` clears the gate (N44).
- `FailSafe/extension/src/extension/main.ts` (506 lines, unchanged count): one line after `bootstrapGovernance` installs the gate backed by `gov.enforcementEngine.evaluateAction` and `gov.intentService.getActiveIntent()`. Until then restore is refused.
- `docs/architecture/integrations/qor-logic-consumer.md`: restore authorization, the refusal before governance starts and the per-destination 10 s bound documented with re-anchored citations; other integration contracts re-anchored for the shifted `main.ts`/activation lines. `docs/FEATURE_INDEX.md`: FX1025.

## Declared deviation: optional `rel` on `RestoreDestination`

The plan's LD5 signatures type a destination as `{ path: string; exists: boolean }`. The implementation adds an optional `rel?: string` (the manifest-relative path), `restoreAuthorization.ts:18`:

```ts
export interface RestoreDestination { path: string; exists: boolean; rel?: string }
```

It is used only to label the refusal message. Every authorization decision uses only the resolved `path` and the `exists` flag:

- the evaluated action: `type: dest.exists ? 'file_write' : 'file_create'` and `targetPath: dest.path` (`restoreAuthorization.ts:43-44`);
- the authorized set: `new Set(destinations.map((d) => d.path))` (`restoreAuthorization.ts:64`);
- the write-time re-check: `sameSet` compares `d.path` only (`skillBackups.ts:203-204`).

The single read of `rel` is the refusal text, `skill-restore-refused:enforcement:${dest.rel ?? dest.path}:${refusal}` (`restoreAuthorization.ts:62`), so the user sees `skills/x/SKILL.md` rather than an absolute path. A caller that omits `rel` gets the absolute path in the message and identical decisions. `planRestore` fills `rel` from the verified manifest entry (`skillBackups.ts:199`).

## Plan-text notes carried from audit iteration 10

- **N48**: the V21 edits (the T2.8 `restoreSkills` case installs a recording all-`ALLOW` `RestoreGate` through `setEmbeddedRestoreGate`, clears it afterwards, and the declined half records zero evaluations; the `legacyInstallClassify.test.cjs` Affected Files entry and its 250-line bound) were made in plan iteration 10. The plan labels them "iteration 9" at Affected Files (line 126) and T2.8 (line 191); this record cites them as iteration 10. The plan file is hash-bound to the audit and is not edited.
- **N49**: the install gap (consented skill installation, `qor.cli install`, unchanged from `d851947c`, does not consult `EnforcementEngine`; only restore does) is tracked in the plan's Not-claimed line (line 208) and in this record. A search of #463's comments on 2026-12-02 found no PR-4 tracking entry (the only related comment is the 2026-11-07 install-path review correction), so the plan's "tracked under #463 for PR-4" disposition is not yet true on GitHub. Posting that tracking note on #463 is an open action for the owner or Governor before seal; this implementation did not post it.
- **N50**: restore calls `EnforcementEngine.evaluateAction` only (no `evaluationRouter` decision, no `GovernanceAdapter` preflight); "the shape `GovernanceRouter` builds" refers to the `ProposedAction`.
- **N51**: the bound is per evaluation (intent read included); the worst case is `MAX_FILES` x 10 s before refusal, with nothing written meanwhile. Recorded in the contract document.

## Tests

- T2.15 (a)-(g), `src/test/qorlogic/skillBackupRestore.test.cjs` (212 lines): (a) no gate refuses with `enforcement-unavailable`; (b) a `BLOCK` on the second destination refuses naming it and the violation; (c) an `ESCALATE` refuses with its reason; (d) a rejecting or throwing evaluation, or intent read, refuses with `evaluation-failed`; (e) all `ALLOW`: each destination evaluated once in order with a fresh intent read (`file_create` for a missing destination), then restored; (f) `restoreBackup` refuses an authorized set missing a destination; (g) an evaluation or intent read that never settles refuses with `evaluation-timeout` (injected short timeout). Every refusal case asserts the tree is unchanged. The suite is red at `92b140f4` (no `restoreAuthorization` module, no `planRestore`).
- T2.8, `src/test/qorlogic/legacyInstallClassify.test.cjs` (250 lines, at the plan bound): the `restoreSkills` case runs with a recording all-`ALLOW` gate, asserts zero evaluations when declined and two (skill and receipt) when confirmed, and clears the gate in `finally`.

## Function metrics (physical lines / max nesting; N52)

| Function | Lines / nesting |
|---|---|
| `withinTimeout` (new) | 9 / 1 |
| `evaluateDestination` (new) | 19 / 2 |
| `authorizeRestore` (new) | 10 / 2 |
| `verifiedRestore` (new) | 3 / 1 |
| `destinationsOf` (new) | 4 / 1 |
| `sameSet` (new) | 2 / 1 |
| `planRestore` (new) | 5 / 1 |
| `restoreBackup` | 12 / 2 |
| `restoreSkillsCommand` | 28 / 1 (`embeddedRuntimeActivation.ts:97-124`) |
| `authorizedRestore` (new) | 6 / 1 |

File sizes: `restoreAuthorization.ts` 65, `skillBackups.ts` 244, `embeddedRuntimeActivation.ts` 140, `skillBackupRestore.test.cjs` 212, `legacyInstallClassify.test.cjs` 250, `main.ts` 506 (pre-existing over 250, one line changed in place). ESLint `max-depth:[error,3]` on `restoreAuthorization.ts`, `skillBackups.ts` and `embeddedRuntimeActivation.ts`: 0 errors.

## Merge with main and ledger re-chain

- `origin/main` at `ad94b9dd` (Merge #682, shared MCP admission correction, sealed ledger #1055) merged into the branch. Main's #682 changes (`McpClientHost.ts` admission, `mcpSession.ts`, `mcpDiscovery.ts`, `protocolCaptureTransport.ts`, `mcpDeadline.ts`, FX1023-FX1024) are kept intact; no source file conflicted. The release block's four runtime-release-block steps are unchanged.
- Conflicts resolved preserving both sides: `docs/FEATURE_INDEX.md` (PR-2 FX1017-FX1022 and FX1025 with #682 FX1023-FX1024; totals recomputed from the table: 836 entries, 777 verified (92.9%), 40 n/a, 19 other), `docs/SYSTEM_STATE.md`, `docs/GOVERNANCE_INDEX.md` (Last Reviewed refreshed), `docs/PROCESS_SHADOW_GENOME.md` (both sides' records, by timestamp), `docs/architecture/integrations/bicameral.md` (citations re-anchored to the merged tree: `McpClientHost.ts:38-40`, `package.json:779-794`), `.agent/staging/AUDIT_REPORT.md` and `.qor/session/current` (branch side).
- Ledger re-chain per the `a1922f6b` precedent: branch META_LEDGER entries #1050-#1073 re-appended after main's #1055 as #1056-#1079 (Previous/Chain Hash recomputed with `qor.scripts.ledger_hash.chain_hash`, Content Hash and Decision text unchanged), Shadow Genome Failure Entries #382-#395 as #383-#396 with their cited ledger and SG numbers remapped in one pass. Record `LEDGER-RECHAIN-R2.md`, inputs `branch-local-r2/*.appended`, script `rechain463-r2.py`. Hash-bound plan files, earlier reports, gate artifacts and the `e0024901` override record keep their original numbers.

## Validation on the merged tree (merge of `06417080` and `ad94b9dd`)

- `npm run compile`: exit 0.
- `npm run lint`: 0 errors, 137 warnings (existing).
- `npm run test:node`: 1316 tests, 1305 pass, 0 fail, 11 skipped (110 suites).
- `npm run test:runner-coverage`: PASS, 785 test files all claimed (131 node --test, 588 vscode-test, 5 architecture-index configuration, 61 playwright).
- `integration-contracts.test.cjs` (`node --test`): 91/91.
- vscode-test (full `npm test`, PowerShell, System32 first on PATH): 6263 passing, 34 pending, 0 failing (census 593/593 files); architecture-index configuration 19 passing (5/5); exit 0. "Error mutex already exists" was printed and is benign (mocha reported counts).
- `npm run governance:ledger-fork`: exit 0 (inspected 1097 entries; previous_hash labels 1078: recovered 1011, sentinel 63, unclassified 4).
- `python -m qor.cli verify-ledger --post-anchor --boundary 382`: exit 0, "post-anchor clean (boundary=#382)"; the pre-anchor residuals (#232-#236 duplicates, #340 and #382 breaks) are reported as DISCLOSED_PRE_ANCHOR and did not raise the exit code on this run.

## Outstanding

Re-substantiation; the #463 install-gap tracking note (N49); push; reply on the Codex thread; exact-head CI; owner GO. Not a seal, merge or release.
