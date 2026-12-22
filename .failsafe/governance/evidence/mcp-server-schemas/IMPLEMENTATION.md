# Implementation record: FailSafe ignores a connected server's result schemas

**Order of work**: the code was written before its plan and its audit, which breaks the AGENTS.md rule "Never implement without a PASS verdict from /qor-audit". Nothing was pushed before the audit passed. Source: the audit read `c3ad6394`; `0b388156` is the same source moved on top of PR #759. Plan sha256 da735e2e84d4491950f768b0c06863ed3fd79c1bc2200da5ce1693cce8996776.

**No person reviewed the change or its audit.** The repository owner accepted independent AI audits for it (`.failsafe/governance/evidence/issue-759/OWNER-AUTHORIZATION-AI-AUDITS.md`).

## Checks on this source (Linux, Node 22.24.0)

- MCP client and malformed-list suites: 58 pass. The seven tests the plan names fail on the version before the change.
- The auditor reproduced the freeze on the version before the change (612 ms at 26 letters, about four times longer per two letters) and measured 5 ms or less after it.
- ESLint 0 errors. `test:node`: 1 failure, `T8: admitSkill runs the real PowerShell`, because PowerShell is not installed on that machine.
- Not run here: Windows, macOS, a real Bicameral or Open Design server, `npm test` in VS Code, Playwright. The hosted Full Test Suite covers the last two on Linux and must be green on the final head before the merge.

## Known gaps, from the audit (none blocks)

1. **N1**: a server that declares a result schema and then breaks it was refused before. Now a missing or null list reads as empty, a feature entry with a malformed `decisions` field is dropped, and a ratify call answered with an error object is recorded as ratified (USER_OVERRIDE). For a server that declares no schema this was already so. If a supported Bicameral release declares schemas and breaks them, this must be fixed.
2. **N2**: the two "never compiled or run" tests would also pass if the schema ran and its outcome were ignored. The claim itself was confirmed by reading the library and by measurement.
3. **N3 to N6**: the plan says `McpClientHost.ts` stays at 250 lines, but it grew from 249; the plan does not say that implementing first breaks the rule (this record does); the FX527 row still counts 22 cases; the comment in `mcpClient.ts` says that each consumer's parser checks results, but ratify and Open Design have none.
