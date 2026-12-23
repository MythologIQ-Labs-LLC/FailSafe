# Plan: FailSafe never compiles or runs a connected server's result schema

**change_class**: hotfix
**doc_tier**: standard
**terms**: none
**iteration**: 1
**Risk Grade**: L2
**Baseline**: protected `main@ad117c35ef9b43b6291ffdee85f29adac5688a38` (#757) with PR #759 below it
**Branch**: `fix/mcp-ignore-server-schemas` (not pushed)
**Candidate**: `c3ad6394` (on top of PR #759: `f176381b`, `b8c9e607`, `c3ad6394`)

**RETROSPECTIVE**: the change and its tests were written before this plan and before any `/qor-audit`. They are not pushed. The owner chose "Audit each first" (2026-12-22). Precedent: Entry #597.

**boundaries**:
- limitations: tests ran on Linux only (Node 22.24.0); a very large result can still hold up the extension host, because the SDK buffers up to 10 MB and parses it before FailSafe sees it; a Bicameral list that holds entries which are not objects drops those entries without a message, as it did before for a server that declares no schema; a text answer that is not JSON still reads as an empty result, as before; the servers are local programs that already run with the user's rights, so this is a reliability fix more than a new security boundary
- non_goals: a size limit for the shared host; checking every field of a Bicameral or Open Design result; changing any runtime guard
- exclusions: any new dependency; any change to the SDK; any change under `.github/`; version bump, tag or publication

## Open Questions

None.

## Locked Decisions

- **LD1 The defect.** `McpClientHost` builds the SDK client with its defaults. The SDK then compiles every `outputSchema` a server lists and runs it on that tool's results inside the extension host. A schema `pattern` is a regular expression the server chose. With `^(a+)+$` and 26 characters, one check took 434 ms here, and each extra pair of characters multiplies it by about four. No deadline fires while it runs. Evidence:
  - `git show ad117c35:FailSafe/extension/src/integrations/mcp/McpClientHost.ts | grep -n 'new Client(' -> 172:      : new Client({ name: this.opts.clientName, version: this.opts.clientVersion ?? '1.0.0' });`
  - SDK 1.32.0, `node_modules/@modelcontextprotocol/sdk/dist/cjs/client/index.js`, lines 112 and 538 to 540: the default AJV validator, and the compile step for each listed `outputSchema`
- **LD2 The fix.** NEW `mcpClient.ts` exports `newMcpClient(name, version)`. It passes the SDK a validator that accepts everything, so a server's schema is never compiled or run. `McpClientHost` uses it when no `clientFactory` is given.
- **LD3 What the old check protected.** `bicameral/parsers.ts` reads `structuredContent` before the text content. It is the only file under `FailSafe/extension/src` outside tests, on this branch, that does. For a server that declares a schema, the SDK's check refused a list field of the wrong type. Without it, the Bicameral parsers would have read `{"drifted": {...}}` as "no drift". They now refuse a list field that is present and is not a list, for structured and for text results, and name the field. This also closes the same gap for a server that declares no schema. The SDK still refuses `structuredContent` that is not an object (`CallToolResultSchema`).
- **LD3a Every caller handles the error.** `PreflightToL3Mediator.onTier3Queued` logs a warning. The history and drift routes in `bicameralDecisionRoutes.ts` answer 500 with the message. `gatherBicameralBriefs` falls back to its other layers, as for any tool error.
- **LD4 A second effect.** A schema that does not compile used to make `tools/list` fail, which left the server with an empty tool set. The listing now survives.
- **LD5 Section 4.** `McpClientHost.ts` stays at 250 lines; `mcpClient.ts` has 22, `parsers.ts` 145. No function over 40 lines.

## Phase 1: the client and the parsers

### Affected Files

- `FailSafe/extension/src/integrations/mcp/mcpClient.ts` - NEW: `newMcpClient`
- `FailSafe/extension/src/integrations/mcp/McpClientHost.ts` - uses it
- `FailSafe/extension/src/integrations/bicameral/parsers.ts` - LD3
- `CHANGELOG.md` - one entry under Unreleased
- `FailSafe/extension/CHANGELOG.md` - the same entry
- `docs/FEATURE_INDEX.md` - FX800 and FX1024 name the new file, FX527 the new parser test

### Changes

LD2 and LD3.

### Unit Tests

- `FailSafe/extension/src/test/integrations/mcp/McpClientHost.sdkStdio.test.ts` - against the real SDK and a real server process: a server whose own result breaks its schema, and one whose schema does not compile, both keep their tool list and return the call's content
- `FailSafe/extension/src/test/integrations/mcp/admission-mcp-server.ts` - fixture with the two behaviours
- `FailSafe/extension/src/test/integrations/bicameral/parsers.malformedLists.test.ts` - each of the five list fields, given an object, a string or a number, is refused by name, in a structured and in a text result; a missing or null field is an empty list; real entries are kept

## Feature Inventory Touches

| entry_id | operation | test_path | test_descriptor |
|---|---|---|---|
| FX800 | MODIFIED | `FailSafe/extension/src/test/integrations/mcp/McpClientHost.sdkStdio.test.ts` | a call to a tool whose result breaks its own schema returns the content instead of a validation error |
| FX1024 | MODIFIED | `FailSafe/extension/src/test/integrations/mcp/McpClientHost.sdkStdio.test.ts` | a server whose schema does not compile keeps its tool list |
| FX527 | MODIFIED | `FailSafe/extension/src/test/integrations/bicameral/parsers.malformedLists.test.ts` | a drifted field that is an object is refused instead of read as no drift |

## Definition of Done

### Deliverable: MCP client

- **D1**: no schema or pattern a connected server supplies is compiled or run in the extension host, and a Bicameral list field of the wrong type is an error, never an empty list.
- **D2**: `newMcpClient(name: string, version?: string): Client` in `src/integrations/mcp/mcpClient.ts`; `McpClientHost.doConnect` uses it.
- **D3**: PLAN, GATE TRIBUNAL and IMPLEMENT entries before the merge. The session seal is a separate step and must exist before any release.
- **D4**: the two "a server's output schema is never compiled or run in the editor" tests fail on the baseline host and pass with the change. The five malformed-list tests fail on the baseline parsers. The hosted Full Test Suite is green on the final head before the merge.

## CI Commands

- `cd FailSafe/extension && npm run compile` - compile sources and tests
- `cd FailSafe/extension && npm run lint` - ESLint
- `cd FailSafe/extension && npx mocha --ui tdd --exit out/test/integrations/bicameral/parsers.malformedLists.test.js out/test/integrations/mcp/McpClientHost.sdkStdio.test.js out/test/integrations/mcp/McpClientHost.test.js out/test/integrations/mcp/McpClientHost.admission.test.js` - focused run
- `npm --prefix FailSafe/extension run test:node` - repository node guard suites
- `node .failsafe/governance/evidence/issue-736/razor736.cjs FailSafe/extension src/integrations/mcp/McpClientHost.ts src/integrations/mcp/mcpClient.ts src/integrations/bicameral/parsers.ts` - Section 4 measurement
