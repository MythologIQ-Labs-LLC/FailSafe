# Implementation record: PR #759, plan-759 iteration 4

**Order of work**: the code was written before the audit that passed it. The plan says so. Three earlier versions were refused (ledger #1195, #1197, #1199). The version merged is the one the fourth audit passed: source `6f21aa4f`, plan sha256 f820b871268daae75777ee40b60c01b59789c2e6c1e6a6675082173e79f9c13c. No source file changed after that audit.

**No person reviewed the change or its audits.** The repository owner accepted independent AI audits for it (`OWNER-AUTHORIZATION-AI-AUDITS.md`).

## Checks on this source (Linux, Node 22.24.0)

- CommitGuard suites: 84 pass. The states tests fail on the version refused before.
- 450 commits over random install sequences (`stress.js`, seeds 5 and 77): none blocked, no hook left out, none ran twice.
- ESLint 0 errors; runner coverage PASS; integration-contracts 91 pass; plan lints rc 0; ledger clean after its anchor.
- `test:node`: 1 failure, `T8: admitSkill runs the real PowerShell`, because PowerShell is not installed on that machine. The audit had the same result.
- Not run here: Windows, macOS, the real pre-commit framework, `npm test` in VS Code, Playwright. The hosted Full Test Suite covers the last two on Linux and must be green on the final head before the merge.

## Known gaps, from the audit that passed (none blocks; details in `AUDIT-PLAN-iter4.md`)

1. **N2**: own hook, FailSafe, a tool, FailSafe, the tool again, then a second tool on top: the first tool's hook runs twice on every commit. If it refuses to run inside itself, every commit is blocked. Ways out: `git commit --no-verify`, or deleting the saved copies in `.git/hooks`. The pre-commit framework is handled. If a real tool of this kind turns up, this must be fixed.
2. **N1**: an edited old hook can lose the FailSafe script it calls when the new version starts. Commits then fail with "not found", only while another window still runs the old version. Installing again cures it.
3. **N3**: an old hook that was edited and then wrapped by a tool keeps the repository's own hook off, also after Install and Remove.
4. **N4**: a tool that was there before FailSafe and is installed again overwrites the hook it had kept. The tool does this, with or without this change.
5. **N5**: an edit that removes FailSafe's marker or its endpoint is not recognised, so Remove leaves that hook in place.
6. **N6**: for a commit that never returns, Remove does not help if the tool changed between two installs. `--no-verify` does.
7. **N7, N8, N9**: an edited script saved as the original is set aside at start too; saved copies are never cleaned up; one check in the states test is skipped without need.

The plan's statement "once each" (D1) is not true for N2.
