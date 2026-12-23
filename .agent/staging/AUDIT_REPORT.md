# AUDIT REPORT

**Tribunal Date**: 2026-12-22T20:26:00Z
**Target**: `.failsafe/governance/plans/plan-mcp-ignore-server-schemas.md` (iteration 1, sha256 da735e2e84d4491950f768b0c06863ed3fd79c1bc2200da5ce1693cce8996776, recomputed)
**Plan binding**: `.qor/gates/2026-12-22T2015-14a6f8/plan.json` (byte-identical to `plan-iter1.json`; `plan_sha256` equals the above; `source_revision` c3ad6394434e1cd489d778132f22ad945bc1ae73). `check_prior_artifact`: found, valid.
**Candidate**: `c3ad6394` = `f176381b` + `b8c9e607` + `c3ad6394`. Audited at HEAD `7fe30bf0`, which adds only the plan, gate files, session pointer and plan-gate script.
**Baseline**: `2925255f` (PR #759 head; not audited here), above protected `main@ad117c35`. The two MCP/Bicameral integration folders are identical at both revisions.
**Session**: `2026-12-22T2015-14a6f8`
**Risk Grade**: L2
**Auditor**: the Qor-logic Judge, a fresh-context AI subagent under frozen qor-logic 0.176.1. It wrote none of the change, plan or records. No human reviewed this audit. Solo mode: no external reviewer or codex plugin is configured.
**Human oversight**: NOT DECIDED. The owner has not made a human_oversight decision for this gate. No gate artifact, ledger entry, Shadow Genome entry or commit was written.

---

## VERDICT: PASS

---

### Executive Summary

The defect is real. With the SDK defaults, one tool result held the event loop for 612 ms with a 26-letter value, and the time grows about four times for every two letters. With the change, the same calls block for 5 ms or less. The fix is complete for this client: `outputSchema` is the only server-supplied schema the SDK compiles or runs, and `McpClientHost` is the only place in `FailSafe/extension/src` that builds an MCP client. All seven tests the plan names as failing on the baseline do fail there, and pass here.

The change is not free. Where a server declares a schema and then breaks it, the SDK used to refuse the answer. The parsers replace that refusal for a list field holding an object, a string or a number. They do not replace it for a missing or null list, for a malformed feature entry, or for the answer to a ratify call, which nothing parses. The plan does not say so (N1). I reproduced each case. None blocks, for three reasons: it takes a server that breaks its own declared schema without reporting an error; for a server that declares no schema the behavior is exactly as before; and the SDK's own high-level server refuses to send such an answer. A possible editor freeze is the larger loss.

This was the closest call in the audit. Evidence that a supported Bicameral release declares output schemas and sends results that break them would make N1 binding.

### Step 0 (independently run)

| Check | Result |
|---|---|
| `governance-health --profile skill-entry` | 8/8 OK |
| Step 0 gate check | found=True, valid=True, errors [] |
| Step 0.3 `plan_iteration_status_lint` | rc 0 |
| Step 0.4 unchanged-plan short-circuit | should_skip=False (first audit) |
| Step 0.5 cycle count / session total | None / None |
| Plan path | passed explicitly (detached clone without the branch name) |
| `plan_test_lint`, `plan_enumeration_lint`, `plan_text_consistency_lint`, `delivery_branch_lint`, `plan_signature_widening_caller_lint`, `plan_data_round_trip_lint`, `plan_feature_tdd_lint` | rc 0, no output |
| `plan_grep_lint` | rc 0, 1 citation truth-checked |
| `ci_coverage_lint` | WARN: `oss-sast.yml::semgrep` not covered by CI Commands. Pre-existing, unrelated |
| `workspace_fragility_check` | WARN: 333 legacy ledger hash-form failures, 4 dirty gate artifacts. Repository-wide |
| `plan_live_progress_lint` | WARN: 43 findings, none in a file this change touches |
| `sg_closure_lint` | tool error: relative path `qor/references/...` not found from the repository root. No result |
| `gate_schema_freeze_lint` | rc 0 |
| `publication_boundary_lint` | WARN: 811 findings repository-wide |
| Step 0.7 spec-delta | not applicable: no delta declared |
| `audit_risk_score` | option_b_required: false. The audit was independent anyway |
| `verify-ledger --post-anchor --boundary 382` | post-anchor clean |
| veto_pattern (run in a scratch clone) | not detected |

### Audit Passes

**1. The defect (LD1): CONFIRMED.**
- Baseline source compiled in a scratch copy, real `BicameralMcpClient`, real SDK 1.32.0, real stdio server, schema pattern `^(a+)+$`. Longest event-loop block: 249 ms (22 letters, first call), 113 ms (24), 612 ms (26).
- The validator alone, by total length including the final `!`: 57 ms (24), 215 to 257 ms (26), 858 to 929 ms (28). "About four times per pair" holds. The plan's 434 ms is a machine-dependent figure of the right size.
- SDK lines 112 and 538 to 540 are as cited. The cited `git show` command returns the cited line 172, and also line 61, a comment the plan does not list.

**2. Completeness of the fix (LD2): CONFIRMED.**
- In the SDK client, `_jsonSchemaValidator` is used in one place, `cacheToolMetadata`. A supplied validator also stops the AJV validator from being constructed.
- Input schemas: a tool whose `inputSchema` carries the pattern blocked for 1 ms or less, on both revisions. Input schemas are never compiled.
- Elicitation: a server that sent `elicitation/create` with the pattern got "Method not found". FailSafe declares no capability and registers no handler. The SDK would not run a requested schema here in any case; it only applies defaults.
- Tasks: no task store or handler is configured. Task metadata is read as plain strings.
- Protocol fields: checked by the SDK's own fixed schemas. The only code that builds an expression from data is `uriTemplate.js`, which this client never calls. The reported server version is only split and parsed as integers.
- Client construction: `new Client(` occurs once outside tests, in `mcpClient.ts`. Both production constructions (`bootstrapBicameral.ts:106`, `bootstrapOpenDesignMcp.ts:82`) pass no `clientFactory`. `src/mcp/FailSafeServer.ts` is a server, not a client.

**3. What removing the check loses (LD3).** Same server, both revisions, schema declared:

| Result sent | Baseline | Candidate |
|---|---|---|
| list field is an object | refused | refused, field named |
| no `structuredContent` at all | refused | refused (SDK rule still active) |
| `structuredContent` is an array | refused | refused (`CallToolResultSchema`) |
| required `drifted`, `drift` or `features` missing | refused | read as an empty list |
| `drifted` is null | refused | read as an empty list |
| `drifted: ["D-1"]` | refused | entry dropped, empty list (disclosed) |
| feature entry whose `decisions` is not a list | refused | entry dropped, empty history |
| status not one of the allowed values | refused | kept with its value; not treated as drifted |
| ratify answered with `{"error": ...}` | refused, 500, nothing recorded | 200, override recorded, verdict event emitted |
| dashboard count is a string | refused | passed through as sent |

- The other ten deferred tools keep their guards: a missing or wrong top-level field still throws.
- Open Design: only `isError` and "content is a list" are checked. No production caller reads an Open Design tool result today, and `create_artifact` always throws, so nothing is misread.
- "Allowed" decisions: no permission decision reads an MCP result.
- Preflight: an operator saw no conflict line before (the refusal was only logged) and sees none now. The log line is what is lost.
- See N1.

**4. Callers handle the new error (LD3a): CONFIRMED by execution.**
- `PreflightToL3Mediator.onTier3Queued`: logs a warning with the field name, does not throw.
- History and drift routes: 500 with "bicameral result field ... is not a list", no ledger entry or event.
- `gatherBicameralBriefs`: returns [].

**5. A schema that does not compile (LD4): CONFIRMED.** Baseline: 0 tools listed, connection kept. Candidate: 6 tools listed.

**6. Test Functionality.**

| Test | Invokes unit | Asserts output | On the baseline source |
|---|---|---|---|
| five malformed-list tests | yes | yes, error names the field | all 5 fail ("Missing expected exception") |
| missing or null field, real entries kept | yes | yes | passes (guards existing behavior) |
| output-schema | yes, real SDK and process | yes | fails with the SDK's schema error |
| bad-output-schema | yes | yes | fails, tool list is [] |

None is presence-only. Mutation: a client that still compiles and runs every schema but ignores the outcome passes both schema tests while blocking for 445 ms. See N2.

**7. Section 4 Razor: PASS.** `McpClientHost.ts` 250, `mcpClient.ts` 22, `parsers.ts` 145 lines (`wc -l`). No function over 40 lines, deepest nesting 2, no nested ternary.

**8. Security / OWASP: PASS.** No credential, bypass, subprocess or deserialization change. A04 was considered for pass 3 and is recorded as N1: the parsers' tolerance of missing fields is not new, and the removed check never applied to a server that declares no schema.

**9. Dependency, Orphan, Macro-architecture, Ghost UI, Filter-stage: PASS or not applicable.** No new dependency. `mcpClient.ts` is imported by `McpClientHost.ts`. No cycle, no UI change. `.github/` is untouched.

**10. Feature Test Coverage: PASS.** Three rows, each with a test path and a behavioral descriptor. FX1024's "10 cases" is correct (8 + 2). See N5.

**11. Infrastructure Alignment: PASS.** Every cited path, line and signature exists. `runtime_contract_walk`: 0 findings.

**12. Prompt Injection: PASS.** rc 0. Four WARN hits, all quoted `<script` code spans already in `META_LEDGER.md`; none in the plan.

**13. Version applicability: NO TOOL RESULT.** `version_applicability.validate` needs `pyproject.toml`, which this repository does not have. The plan excludes a version bump, so no release target is claimed.

**14. Documentation drift: none reported.**

**15. Unrelated changes: none.** Every hunk belongs to LD2, LD3, their tests, the changelogs or the index. The two changelog entries are identical, and true: "reported as an error" is a 500 for history and drift and a log line for preflight.

**16. The change came before the plan. Precedent #597: HOLDS, for the order of work only.** #597 passed a plan written after the change and audited before the merge. It also says that implementing first breaks AGENTS.md and that no risk grade is exempt. So it supports auditing now; it does not excuse the order. Two differences: #597 was L1 and already pushed, this is L2 and not pushed. #759's plan names the AGENTS.md rule it broke; this plan only says the work came first (N4).

**17. Other limitations: CONFIRMED.** The SDK's 10 MB buffer limit exists. A text answer that is not JSON reads as empty, as before.

### Commands run

| Command | Result |
|---|---|
| `npx tsc -p ./` | rc 0 |
| `npm run lint` | 0 errors, 148 warnings |
| focused mocha run from CI Commands | 58 passing |
| `npm run test:node` | rc 1: 1514 pass, 112 skipped, 1 fail (T8 `admitSkill runs the real PowerShell`: no `pwsh` on this machine; unrelated) |
| razor736 | no OVER40, nesting 2 or less |
| `test:citation-parity`, `test:runner-coverage` | pass |
| 52 Bicameral, MCP, Open Design, interceptor and manifest suites, one by one with the vscode stub | 50 clean, 419 tests passing in total. `bicameral-activation` (stub lacks a function) and `governance-l3-preflight` (UI file not copied by plain `tsc`) fail the same way on the baseline |

### Findings

**Binding: none.**

**Non-binding:**

- **N1** (low to medium, `specification-drift`, does not block). `FailSafe/extension/src/integrations/bicameral/parsers.ts:42-49, 72-77`; `BicameralMcpClient.ts:110-112`; `roadmap/routes/bicameralDecisionRoutes.ts:183-186`. LD3 says what the old check protected and names only a list field of the wrong type. For a server that declares a schema it also refused a missing or null list, a malformed feature entry, and a wrong answer to ratify. These now read as "no drift", "no history" or a recorded ratification. The ratify case is the most serious: FailSafe writes a USER_OVERRIDE entry and emits "ratified", which closes the mirrored risk, although the server answered with an error object. The missing and null behavior appears in the plan only as a test description, not as a loss. The limitations list reads as complete and is not.
- **N2** (low, `coverage-gap`, does not block). `FailSafe/extension/src/test/integrations/mcp/McpClientHost.sdkStdio.test.ts:114-122`. The title says "never compiled or run", but the tests only prove that a schema's outcome has no effect. The mutation in pass 6 freezes and still passes. The property holds today by reading `mcpClient.ts` and by measurement.
- **N3** (low, does not block). LD5 says `McpClientHost.ts` "stays at 250 lines". It was 249 at `2925255f` and at `ad117c35`, and is now 250. The limit is met with no room left.
- **N4** (low, does not block). The plan does not say that writing the change first breaks the AGENTS.md rule.
- **N5** (low, does not block). `docs/FEATURE_INDEX.md` FX527 still counts "22 SG-035 cases" and a 135-line `parsers.ts`. The six new cases are not counted, the file has 145 lines, and the new tests cover the history, preflight and drift parsers, while the row is about the 11 deferred tools.
- **N6** (low, does not block). `FailSafe/extension/src/integrations/mcp/mcpClient.ts:9-10` says each consumer's own parser checks results. Ratify and Open Design results have no parser, and the dashboard guard accepts any object.

### Conditions before merge

1. PR #759 merges first. If its final content changes any file in this change, or this branch is rebased with conflicts, the candidate needs a re-check.
2. The PLAN, GATE TRIBUNAL and IMPLEMENT entries are chained after #759's entries, with the matching `GOVERNANCE_INDEX.md` line. The missing PLAN entry is a stated condition, not a finding.
3. The GATE TRIBUNAL or IMPLEMENT entry records N1 as a known limitation, with the ratify case named, so the record does not rest on LD3 alone.
4. The owner decides the human_oversight value for this gate.
5. The hosted Full Test Suite is green on the final head (D4).
6. A session seal exists before any release (D3).

### Not run

- Windows and macOS. VS Code host tests (`npm test`), Playwright, the hosted Full Test Suite.
- A real Bicameral or Open Design server. Whether a supported Bicameral release (0.14 up to 0.16) declares output schemas is unknown; nothing in the repository says.
- `npm run compile` in full: only its `tsc` step was run.
- A freeze inside a real VS Code window. The block was measured in Node with the compiled extension code.

### Process Pattern Advisory

<!-- qor:veto-pattern-advisory -->
No repeated-VETO pattern detected in the last 2 sealed phases.

### Disposition

PASS L2 for candidate `c3ad6394`. Next: the owner's human_oversight decision, then the ledger entries after #759's, then `/qor-implement` as a record of the existing candidate. This audit authorizes no push, merge, tag or release.
