# SUBSTANTIATE: #682 shared MCP admission correction (plan iteration 2)

## Verdict: PASS - SESSION SEALED (Reality = Promise, with disclosures)

**Date**: 2026-12-02 (UTC)
**Judge**: fresh-context independent Qor-logic Judge. It did not write the plan, the audits or the implementation.
**Session**: `2026-12-02T0439-1cb474` (`.qor/session/current` unchanged)
**Plan**: `.failsafe/governance/plans/plan-v610-682-mcp-admission.md`, iteration 2, sha256 `4b9dd2a5e0d16be6b7ef3bfccc2656e1db649947ef5a83cd07b4538467a50fcb` (equal to `plan.json` and `implement.json` `plan_sha256`; LF-normalized content hash identical)
**Audit**: iteration 2 PASS L3, Entry #1051 (`AUDIT-PLAN-iter2.md`, byte-identical to `.agent/staging/AUDIT_REPORT.md`; `audit.json` verdict PASS)
**Implement record**: Entry #1052 (`IMPLEMENTATION.md`, content hash `774ce833...` reproduces; #1052 chain hash reproduces from #1051)
**Sealed head**: `9ade9962` on `plan/v610-668-qortara-native-status-pilot` (base main `d851947c`), clean tree before the seal records
**Ledger**: Entry #1053 (SESSION SEAL), Merkle seal `a3fcbc621b2bd361356f1473da95a2fc72bd1e625c735dcc262cac1d0b834c06`
**Host**: Windows 11, Smart App Control enforcing, CPython 3.11 with qor-logic 0.176.1 through `python -m`. Local paths and user names are redacted.

## Reality = Promise

Every Phase 1 Affected File exists and matches the plan:

| File | Plan | Found |
|---|---|---|
| `integrations/mcp/McpClientHost.ts` | LD1, LD2, LD5, LD6; at most 250 lines | 249 lines. Session published by one synchronous `session.admitted = true` after a final `assertCurrent` (no await between); `connect()` checks the pending promise before admitted state; `postConnectAssertion(client, admission)` gets a frozen admission with defensive copies; teardown handler set on the wrapper before `client.connect` (SDK chains it); `callRaw` order preCallGate -> admitted session -> `deepFreeze(structuredClone({name,args}))` -> `authorizeCall` -> recheck -> `beginCall` -> `callTool(snapshot)` under SDK `timeout` and host deadline -> recheck -> `runtimeGuard` -> recheck -> `isError` (200-char cap kept); `endCall` on the owning session; no retry |
| `integrations/mcp/mcpSession.ts` (NEW) | LD2, LD8 | 93 lines. Monotonic generation bumped on begin and every invalidation; synchronous detach and idle dispose; host close at most once (`closed` flag); external close invalidates only |
| `integrations/mcp/mcpDiscovery.ts` (NEW) | LD4 | 87 lines. Legacy degraded default kept; strict mode refuses throw/timeout, non-array, non-empty or non-string `nextCursor`, duplicates, missing name, non-object `inputSchema`, >128 tools, >256 KiB |
| `integrations/mcp/protocolCaptureTransport.ts` (NEW) | LD3 | 41 lines. Forwards start/send/close/sessionId and the three callbacks (installed on the inner transport at construction); records and forwards `setProtocolVersion`; no other member |
| `integrations/mcp/mcpDeadline.ts` (NEW) | LD5, LD6 | 53 lines. `performance.now` deadline; late completion after the deadline rejects; settles once |
| `integrations/mcp/index.ts` | option type exports | adds `McpAdmission`, `McpCallOptions`, `McpToolDeclaration` |
| `McpClientHost.test.ts` (FX800) | case 13, net delta at most +6 | +4; case 13 asserts the admission keys and empty public capabilities while pending |
| `McpClientHost.admission.test.ts` (NEW) | A1-A16, QST-28..34, QST-35a, QST-36, D1, P1 | 250 lines, 27 cases |
| `McpClientHost.sdkStdio.test.ts` (NEW) | QST-35 real SDK | 8 cases; real `Client`/`StdioClientTransport` (no client or transport factory) against `admission-mcp-server.ts` on the real SDK `Server`/`StdioServerTransport` (locked 1.32.0, lockfile line 1185 and installed `package.json` agree) |
| `admission-mcp-server.ts` (NEW) | at most 140 lines, release-file holds | 70 lines; holds resolve only on `fs.watch` plus a one-shot existence check of the release file |
| `OpenDesignMcpClient.test.ts` (FX806) | extend existing test | +4: claimed `approval: 'granted'` on `executeApprovedCreateArtifact` and `callRaw('create_artifact')`, both `WRITE_TOOL_NOT_APPROVED`, `calls.length === 0` |
| `docs/architecture/integrations/bicameral.md`, `open-design.md` | V5 re-anchors | `McpClientHost.ts:38-40` (assertLaunchableCommand at line 38) and `:212` with the prefix anchor (callRaw at line 212); FX1003 passes |
| `qor/references/glossary.md` | `admitted MCP session` | present, home `McpClientHost.ts` (the term is defined in its header) |
| `docs/FEATURE_INDEX.md` | FX800, FX806 MODIFIED; two NEW | FX800 and FX806 carry `#682 MODIFIED` notes; FX1023 (admission test) and FX1024 (sdkStdio test) verified; totals 829 / 771 updated |
| pilot plan addendum | split recorded | "Split of the shared correction (2026-12-02)" paragraph, +2 lines vs `19208d70` |

MISSING: none. UNPLANNED: none in source (the `README.md` refresh answers audit note N10). Consumers unchanged: `git diff d851947c` touches no file under `integrations/bicameral/` or `integrations/open-design/` source, nor `idle-scheduler.ts`.

Razor: all source files at most 249 lines; largest functions `admit` and `callRaw` 25 lines; nesting at most 3; no nested ternary; no TODO, stub or `console.log` in the new source. Test files over 250 lines (FX800 323, Open Design 286) were over before and grew +4 each within plan bounds.

## Verification (this host, sealed head)

| # | Check | Result |
|---|---|---|
| 1 | `npm run compile` | exit 0 |
| 2 | `npm run lint` | exit 0, 0 errors, 139 warnings (one new: `prefer-const` at `mcpSession.ts:46`, warning only) |
| 3 | `npm run test:node` | exit 0: tests 1281, pass 1270, fail 0, skipped 11; FX1003 integration-contracts suites pass (339 claims checked against v6.0.8) |
| 4 | `npm test` (vscode-test, PowerShell `npm.cmd`) | exit 0: 6267 passing, 34 pending, 0 failing (architecture configuration 19 passing). FX800 15/15; admission A1-A16 16/16; QST-28..36, D1, P1 11/11; real SDK QST-35 8/8; Bicameral: client 18, protocol floor 5, connect race 4, idle 5, deferred tools 22, callRaw 5, vendored echo 5; Open Design: client 15 (all three FX806 cases), allowlist 9, launch spec 10, L3 executor 6 (see O2) |
| 5 | `npm run test:runner-coverage` | PASS, 783 test files all claimed |
| 6 | Red-first replay (Judge): compiled admission suite against the `d851947c` host transpiled with the repo TypeScript | A1-A7, A9-A11 fail; A8, A12-A16 pass (exactly LD9); QST-28 passes on baseline (disclosed by the implementer); QST-29..36 fail; FX800 case 13 fails on baseline. Against the head host: 42/42 pass |
| 7 | No fixed sleeps | no `setTimeout`/sleep in the three new test files; deadlines (`timeoutMs`, `connectTimeoutMs`, `listTimeoutMs`) are the units under test, not waits |
| 8 | Open Design `create_artifact` | refused on both entry points with zero transport dispatch, with and without a claimed approval (FX806 suite green) |
| 9 | Bicameral protocol floor | unchanged hook `postConnectAssertion: (client) => ...` now runs before publication; `BicameralMcpClient protocol floor (FX541)` 5/5 |
| 10 | Step 4.7 strict `doc_integrity.run_all_checks_from_plan` (plan gate, `doc_tier: standard`) | PASS (no ValueError), with either slug form |
| 11 | `python -m qor.cli verify-ledger --post-anchor --boundary 382` | post-anchor clean |
| 12 | `npm run governance:ledger-fork` script | rc 0 (1070 entries inspected) |
| 13 | intent lock verify | `VERIFIED: 2026-12-02T0439-1cb474` |
| 14 | FEATURE_INDEX | FX800, FX806, FX1023, FX1024 consistent with the plan's inventory table; `feature_index_verify --snapshot 2026-11-29T1625-7fd869` total 811 / verified 771 / unverified 0 / n/a 40, rc 0 |

Gate ladder: governance-health skill-entry 8/8 OK; skill_admission ADMITTED; gate_skill_matrix rc 0 (32 skills, 0 broken); substantiate_gates 10 gates, order verified; secret_scanner `--staged` rc 0 and `--files` over every changed non-gate file rc 0; procedural_fidelity rc 0; dod_check rc 0; merge_velocity rc 0 (`strained`, 11 PRs in 7 days); skill_size_budget WARN only (37.0 KB); data_api_acl SKIP (no SQL migrations); install_drift OK; session_id_lint rc 0; ledger_commitment OK (6 artifacts); plan_text_consistency_lint `--check` rc 0; surface lint WARN-only (FX922 untagged, pre-existing); doc currency WARN (README.md, CHANGELOG.md untouched; feature class, no release in scope); SSDF PO.1.4, PS.2.1, PW.1.1. BACKLOG: no open Security or Development Blockers.

## Disclosed departures (Judge rulings)

| Departure | Ruling |
|---|---|
| `idleFactory` test seam | Accepted. Opt-in, same pattern as the existing `clientFactory`/`transportFactory` seams; `idle-scheduler.ts` unchanged (LD2); no consumer sets it; not exported from the barrel |
| `withDeadline` honours the caller's abort signal | Accepted. Matches LD6's boundary ("a deadline or abort stops FailSafe waiting and discards the result") and makes QST-34 meaningful against a fake client. See observation O1 |
| Non-strict discovery publishes empty declarations | Accepted. LD4 specifies declarations only for strict mode; empty is the conservative choice and exposes no unvalidated schema |
| Deadline tests accept either the SDK timeout or the host message | Accepted. LD5 arms both with the same value; each test still asserts rejection and non-admission |
| FEATURE_INDEX rows FX1023-FX1024 | Accepted. The plan assigns NEW row numbers at implementation; avoids #463 PR-2's FX1017-FX1022 |
| Two pre-existing >250-line test files +4 each | Accepted. FX800 is within its +6 bound; the Open Design delta is the planned two calls; both were over 250 before |

## Observations (not seal blockers)

- O1: `withDeadline` returns early when the signal is already aborted, before attaching handlers to the work promise. If the SDK request then rejects (it calls `signal.throwIfAborted()`), that rejection is unhandled. The Judge reproduced this with a pre-aborted signal against the compiled module (`caller saw: x aborted`, then one `unhandledRejection`). The caller still gets the correct rejection and no result is returned, so no LD is violated, and no consumer passes a signal in this change. Recommended before the first `signal` consumer (the #463 PR-3 strict consumer): attach `work.catch(() => {})` (or the normal handlers) before the early return, with a pre-aborted-signal test.
- O2: `npm test` was launched from PowerShell inheriting a Git Bash PATH. The first run gave 6265 passing, 2 failing: the #707 voice-pack tests `tar extracts approved member bytes...` and `positive producer creates archive...` spawn `tar` from PATH, which resolved to Git's GNU tar (`Cannot connect to C: resolve failed`). The Judge reproduced the difference directly (Git tar exit 2, System32 tar exit 0) and re-ran the full suite with System32 first on PATH: exit 0, 6267 passing, 0 failing. Neither test touches #682 files; this is a host PATH artifact, not a regression.
- O3: `seal_artifacts --check` (Step 7.7.5, feature class) cannot resolve its layout in this worktree (`.claude/agents` is gitignored and absent): recorded SKIP with a `gate_skipped_prerequisite_absent` event (Phase 75). No README badge or release artifact is in scope (no release, PR-1 release block stays).
- O5: post-seal checks. `seal_entry_check` (Step 7.7) exits 1 with "no parseable latest entry" because this ledger's `**Phase**: SUBSTANTIATE` line has no numeric phase; it fails the same way on the prior sealed ledger at `d851947c`, so it was recorded as SKIP with a `gate_skipped_prerequisite_absent` event. Equivalent proof: #1053 chain hash recomputed from #1052 and the plan content hash; `verify-ledger --post-anchor --boundary 382` clean after the append; ledger-fork rc 0 (1071 entries). `gate_chain_completeness` rc 0 but inspected 0 sessions for the same reason (the four gate artifacts plan, audit, implement and substantiate exist for this session). `publication_boundary_lint` rc 1 with 698 structural findings, none in any file changed by #682 or by this seal (scope `structural`). `governance-index --advance-last-reviewed 2026-12-02 --enforce` rc 0.
- O4: version bump, CHANGELOG stamp and seal tag SKIP: no root version manifest; `FailSafe/extension/package.json` stays 6.0.13; no release in scope. `dist_compile` not run (no skill file changed). The session is not rotated by the Judge.

## Ledger coordination

Entries #1050-#1053 are branch-local after #1049. #463 PR-2 also continues from #1049; whichever merges second re-chains its own entries after the other's tip (precedent `a1922f6b`).

## Not claimed

Merge, push, release or tag; exact-head CI on the #682 PR (D4, required before merge evidence; the PR stays draft until then); any Qortara behaviour; pagination; proof that a server stopped work after an abort or deadline.

## Disposition

Sealed. Next: the Governor commits the seal records, pushes the sealed head to draft #682, obtains exact-head CI and review, and presents merge evidence for owner GO. No commit, push, dispatch, comment, merge or release by the Judge.
