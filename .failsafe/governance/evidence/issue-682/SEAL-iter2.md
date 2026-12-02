# SUBSTANTIATE: #682 shared MCP admission correction, re-seal after post-seal fix (plan iteration 2)

## Verdict: PASS - SESSION SEALED (Reality = Promise)

**Date**: 2026-12-02 (UTC)
**Judge**: fresh-context independent Qor-logic Judge. It did not write the plan, the audits, the implementation or the fix.
**Session**: `2026-12-02T0439-1cb474` (`.qor/session/current` unchanged throughout)
**Plan**: `.failsafe/governance/plans/plan-v610-682-mcp-admission.md`, iteration 2, sha256 `4b9dd2a5e0d16be6b7ef3bfccc2656e1db649947ef5a83cd07b4538467a50fcb` (unchanged; raw sha256 and LF-normalized content hash agree)
**Audit**: iteration 2 PASS L3, Entry #1051
**Prior seal**: Entry #1053 at `42410fd3` (`SEAL.md`), observation O1
**Fix record**: Entry #1054 (`IMPLEMENTATION-fix1.md`, commit `30d557ce`); content hash `e51e793f...` and chain hash `7198c7cb...` both reproduce
**Sealed head**: `8db00760` on `plan/v610-668-qortara-native-status-pilot` (base main `d851947c`, which is still the current `origin/main`), clean tree before the seal records
**Ledger**: Entry #1055 (SESSION SEAL), Merkle seal `404c6f50b7595155495f38681c14badd08fbcaddaadbd729800c8f8f6a6ef8b9`
**Host**: Windows 11, CPython 3.11 with qor-logic 0.176.1 through `python -m`. Local paths and user names are redacted.

## Scope of change since the prior seal

`git diff --stat 42410fd3..HEAD` touches 9 files: `mcpDeadline.ts` (+3/-2), the new `mcpDeadline.abort.test.cjs` (48 lines), and governance records only (`IMPLEMENTATION-fix1.md`, `implement-gate-fix1.py`, `implement.json`/`.provenance`, `implement-iter2.json`/`.provenance`, `META_LEDGER.md` #1054). No other source, test, workflow or plan changed, so every other Reality = Promise row in `SEAL.md` stands.

## The fix (commit `30d557ce`)

`withDeadline` now attaches `work.then(onValue, onError)` before checking `signal.aborted`. Assessment:

- Handlers attached before the abort check: yes. The early-abort path calls `onAbort()` after the work is observed, so a later SDK rejection lands in `finish()` and is ignored.
- Single settlement: unchanged. `finish()` still guards on `done`, cancels the timer and removes the listener once; the work callbacks run asynchronously, so the synchronous `onAbort()` always settles first on a pre-aborted signal.
- No other behaviour change: in the non-aborted path the two synchronous statements only swap order inside the executor; listener registration and work observation both complete before any callback can run. `mcpDeadline.ts` is 54 lines; Razor clean (no nested ternary, nesting at most 3).
- Closes O1 and the Codex P2; LD6 ("a deadline or abort stops FailSafe waiting and discards the result") now holds without a side effect.

Test (`mcpDeadline.abort.test.cjs`, test:node, no timers): Judge replay in a scratch copy with the `42410fd3` `mcpDeadline.ts` transpiled by the repo TypeScript: 1 pass, 1 fail (the `unhandledRejection` case fails, reproducing the defect). With the head module: 2/2 pass. The test invokes the unit and asserts its output and side effect (not presence-only).

## Verification (this host, head `8db00760`)

| # | Check | Result |
|---|---|---|
| 1 | `npm run compile` | exit 0 |
| 2 | `npm run lint` | exit 0, 0 errors, 139 warnings (unchanged from #1053) |
| 3 | `npm run test:node` | exit 0: tests 1283, pass 1272, fail 0, skipped 11 (both new abort cases pass) |
| 4 | `npm test` (vscode-test, PowerShell `npm.cmd`, System32 first on PATH) | exit 0: 6267 passing, 34 pending, 0 failing; architecture configuration 19 passing |
| 5 | `npm run test:runner-coverage` | PASS, 784 test files all claimed (one more than #1053: the new abort test, under test:node) |
| 6 | Red/green replay of the abort test | reverted 1 pass / 1 fail; fixed 2/2 |
| 7 | Step 4.7 strict `doc_integrity.run_all_checks_from_plan` (plan gate, `doc_tier: standard`) | PASS with both slug forms |
| 8 | `python -m qor.cli verify-ledger --post-anchor --boundary 382` | post-anchor clean (disclosed pre-anchor #340, #382 only) |
| 9 | `npm run governance:ledger-fork` | rc 0 (1072 entries inspected before this seal) |
| 10 | intent lock verify | `VERIFIED: 2026-12-02T0439-1cb474` |
| 11 | `feature_index_verify --snapshot 2026-11-29T1625-7fd869` | total 811 / verified 771 / unverified 0 / n/a 40, rc 0 |

Gate ladder: governance-health skill-entry 8/8 OK; skill_admission ADMITTED; gate_skill_matrix rc 0 (32 skills, 0 broken); substantiate_gates 10 gates, order verified (run with `--skill` pointing at the installed skill, as the default source path does not exist in this repository); secret_scanner `--staged` rc 0 and `--files` over the four changed non-gate files rc 0; procedural_fidelity rc 0; dod_check rc 0; merge_velocity rc 0; skill_size_budget WARN only (37.0 KB); data_api_acl SKIP (no SQL migrations); install_drift OK; session_id_lint rc 0; SSDF PO.1.4, PS.2.1, PW.1.1, RV.1.1, RV.1.2. BACKLOG: no open Security or Development Blockers. Version bump, CHANGELOG stamp and tag SKIP (no root manifest, no release in scope). The O3 and O5 SKIPs from `SEAL.md` (seal_artifacts layout, seal_entry_check numeric phase, gate_chain_completeness inspecting 0 sessions) apply unchanged; equivalent proof: #1055 chain hash recomputed from #1054 and the plan content hash, verify-ledger post-anchor clean and ledger-fork rc 0 after the append.

## Codex review threads on #682

| Thread | Finding (head) | Disposition | Evidence |
|---|---|---|---|
| `PRRT_kwDOQ-y_cs6-QFvq` | P1 complete current-base reconciliation (89962fd8) | Addressed for this scope; resolvable | Registered plan binds to protected `main@d851947c`, verified equal to current `origin/main` at seal time; every plan citation is a `git show d851947c:` command; pilot plan records the post-PR-1 reconciliation and the 2026-12-02 split. Provider-activation reconciliation (Qortara source, native vs hosted contract) stays a precondition of the unregistered pilot and is not claimed here |
| `PRRT_kwDOQ-y_cs6-QFv0` | P1 atomic admission (89962fd8) | Addressed; resolvable | `McpClientHost.ts` `connect()` checks the pending promise first; `admit()` publishes by one synchronous `session.admitted = true` after a final generation check; `callRaw` uses only `owner.admitted()`. Tests A1, A2, QST-28, FX800 case 13; Bicameral and Open Design suites green |
| `PRRT_kwDOQ-y_cs6-QFv6` | P1 generation-bound cancellation and teardown (89962fd8) | Addressed; resolvable | `mcpSession.ts` monotonic generation, synchronous invalidation, `isCurrent` checks, external close invalidates only its own session; `onclose` set before `client.connect` so the SDK chains it. Tests A3, A5, A6, A11, QST-29, QST-30, QST-35.2, QST-35.6 |
| `PRRT_kwDOQ-y_cs6-QFwA` | P1 complete discovery before uniqueness (89962fd8) | Addressed; resolvable | `mcpDiscovery.ts` strict mode (opt-in) refuses pagination (non-empty or malformed `nextCursor`), duplicates, malformed names or schemas, more than 128 tools, over 256 KiB, throw or timeout, and keeps raw declarations; legacy degraded default kept. Tests A8, A9, QST-31, QST-35.5, QST-35.8 |
| `PRRT_kwDOQ-y_cs6-QFwI` | P1 bind each result to the admission epoch (89962fd8) | Addressed; resolvable | `callRaw` takes a deep-frozen snapshot before `authorizeCall`, rechecks the session after authorization, after the response and after `runtimeGuard`; disconnect bumps the generation. Tests A7, QST-32, QST-33, QST-34, QST-36 |
| `PRRT_kwDOQ-y_cs6-dMXe` | P2 observe the work promise before an aborted return (42410fd3, `mcpDeadline.ts:46`) | Fixed in `30d557ce`; resolvable | Handlers attached before the abort check; `mcpDeadline.abort.test.cjs` red on the reverted module, green on head |

A seventh thread, `PRRT_kwDOQ-y_cs6-TY2A` (P1 obsolete Open Design one-shot approval oracle, 164abb20), is already outdated on GitHub; the plan's LD7 replaces the oracle with unconditional refusal, and the FX806 suite (both entry points, claimed approval, zero dispatch) passes in this run.

## Not claimed

Merge, push, release or tag; exact-head CI on draft #682 (required before merge evidence); thread replies or resolution on GitHub (left to the Governor); any Qortara behaviour.

## Disposition

Sealed. Next: the Governor commits the seal records, pushes to draft #682, replies to and resolves the six threads with the evidence above, obtains exact-head CI, and presents merge evidence for owner GO. No commit, push, dispatch, comment, merge or release by the Judge.
