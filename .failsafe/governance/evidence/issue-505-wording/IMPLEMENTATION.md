# Implementation record: what FailSafe's texts say about an editor save

**Order of work**: PR #757 merged with no plan and no audit. The correction (`c9d07a2f`, `667dcee7`, `6615d23e`) was written before its audits, which breaks the AGENTS.md rule "Never implement without a PASS verdict from /qor-audit". It was not pushed before the audit passed and the owner said yes. Plan sha256 59687a1a37ccba05822fb908fc4067883ea3015b39414d78177cb567ce0639ce.

**No person reviewed the change or its audits.** The owner's answer is in `OWNER-AUTHORIZATION-TEXTS-AND-WINDOWS.md`.

## Checks on this source (Linux, Node 22.24.0)

- The lessons and agent block suites pass, 17 tests. The new lessons test and the changed agent block test fail on the texts before.
- The auditors' runs: 202 education tests, 145 docs tests, and the whole node suite on `667dcee7` with only the failures the baseline has there (no built bundle, no PowerShell).
- `tsc` and ESLint clean. With string literals removed, the source is identical to the baseline: no behaviour changed.
- Not run here: Windows, macOS, `npm test` in VS Code, Playwright. The hosted checks must be green on the final head before the merge.

## Corrections to the records, from the fourth audit (none blocks)

1. **N1**: `docs/architecture/integrations/agent-config-injection.md` lines 79 and 103 changed too in iteration 4. They quote the agent block. The plan, `REMEDIATE-505.md` and ledger #1222 say that LD6 lists every changed line; it leaves out these two.
2. **N2**: "queued for a human" holds only for files that FailSafe sees. An agent's own write to a file type nobody watches is not queued.
3. **N3 and N4**: LD3 says two audits, and there were three before iteration 4. `REMEDIATE-505.md` calls every false sentence a replaced promise; the ones on switching mode and on the dialog were wrong instructions.
4. **N5**: older loose texts remain in `Risk-Grading-and-Policies.md:147`, `docs/BACKLOG.md:622` and the start-up message in `main.ts`.
5. **N6**: no test would notice if the sentence removed in iteration 4 came back.
