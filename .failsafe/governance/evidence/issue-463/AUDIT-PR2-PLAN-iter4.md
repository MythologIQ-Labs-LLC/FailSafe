# AUDIT REPORT

**Date**: 2026-12-02
**Target**: `.failsafe/governance/plans/plan-v610-463-pr2-embedded-consumption.md` (iteration 4, sha256 c68fec539c3de09debb674f01e98ed615b8faf7c4eae960b20c576d7784dffae)
**Baseline**: main@d851947c; branch `feat/463-pr2-embedded-consumption`
**Session**: `2026-12-02T0315-a147ec`
**Risk Grade**: L3
**Mode**: solo, fresh-context independent Judge (Option B satisfied; `audit_risk_score` option_b_required: true, high-citation-surface). Codex is not installed on this host; a codex-plugin capability shortfall was emitted.

## Verdict: VETO

## Preflight

- governance-health (skill-entry): all OK.
- plan_iteration_status_lint: exit 0 (not draft).
- prompt_injection_canaries: exit 0; WARN-only `<script` hits are the plan's T2.12 XSS fixture text and two historical ledger code spans, not instructions.
- Step 0.4: plan changed since iteration 3 (79374ea4... -> c68fec53...); no carry-forward.
- Step 0.5: no cycle-count or session-total escalation.
- plan_grep_lint: 8 WARNs; all 8 are false positives. An independent script re-walked all 60 `git show d851947c:<path> | grep -n` citations: every cited line holds the quoted text (see N24 for one cosmetic output list).

## Iteration-3 grounds, re-verified

- **V9 closed.** `substrate-command.test.cjs` (254 lines) is declared with its disposition and LD12 bound; the seven call sites are at `:108, :118, :130, :150, :202, :215, :238`; `fakeRun` is at `:92`; FX715 is at `FEATURE_INDEX.md:920` and has an inventory row. (N25 covers the descriptor wording.)
- **V10 partially closed.** `embeddedRun.ts` exports `createEmbeddedRun`, `EmbeddedSpawner` and `unavailableResult`. LD6, T2.13 and LD4 all use the three-argument `embeddedRuntimeStatus`. LD12 and FX710 agree. The residual contradiction is V13.
- **V11 closed.** `normalizeVersion` (`QorLogicPackageInstaller.ts:172`) and `compareVersions` (`:180`) are numeric segment by segment, and they have no other importer in `src`. Moved unchanged, `compareVersions('0.176.1','0.31.1')` returns 1 and `'0.30.0'` returns -1. `meetsFloor` guards `null`. `consumer-adapter.ts:60` is cited correctly. T2.9 asserts all three cases.
- **V12 closed.** `MAX_FILES = MAX_RECEIPT_FILES` (2048, `boundedReceiptRead.ts:8`), `MAX_FILE_BYTES` and `MAX_TOTAL_BYTES` (`qorHostReceiptVerify.ts:15-17`) are exported, not duplicated, and applied from `lstat` before any read. T2.8 lists five oversized cases.
- **N16-N20.** N16 closed (`:34`). N17 is closed for the `InstallerRunResult` shape, but the site-level return claim is wrong (V14). N18 closed: `RunCommand` and `RunResult` have no user outside the three moved or deleted files plus the comment at `ConsoleRouteRegistrar.ts:290`. N19 export closed, and the boundary claim was verified (N21). N20's Affected Files part is closed; its second half is open (N22).

## Findings (grounds)

**V13 (specification-drift)**: the V10 remediation says every spawn site receives "that one `spawner` (never a bare `EmbeddedRuntime`, V10)". The caller list and the iteration-history disposition say the same. Two spawn sites contradict it:
- LD2 item (1) sets `QorScriptInvoker`'s constructor to `(runtime, run: InstallerRun)`.
- LD2 item (2) says the ingestor "takes `spawner.runtime` and `spawner.run`".

Both are a bare `EmbeddedRuntime` without the readiness. LD2 also requires every site, when the runtime is `undefined`, to return `unavailableResult(spawner.readiness.snapshot().reason)`. With the item (1) and (2) signatures, the invoker and the ingestor have no readiness, so they cannot produce that reason. This is the V10 class again: the threading is described two ways.
**Remediation**: Governor: give `QorScriptInvoker` and `QorLogicSkillIngestor` a single signature each that takes `EmbeddedSpawner`. If a site takes parts of it, say so and say where the unavailable reason comes from. Align LD2 (1)-(2), the caller list, FX710 and T2.4, then re-run /qor-audit.

**V14 (specification-drift)**: LD2 says every spawn site with an `undefined` runtime "returns `unavailableResult(...)` without calling `run`". T2.4 asserts that each of the four sites "returns `unavailableResult` (`timedOut: false`)". FX710 says the invoker "yields `unavailableResult`". None of the four sites returns an `InstallerRunResult`:
- `QorScriptInvoker.invoke` returns `InvokeResult` (`{ ok, code, stdout, stderr, durationMs, error }`, `QorScriptInvoker.ts:44`).
- `loadShadowGenome` returns `ShadowGenomeResult` (`shadow-genome-client.ts:135-141`).
- The ingestor returns `HostInstallResult`.
- `runQorlogicCli` returns `{ stdout, stderr, code }` (`qorCliRun.ts:16`).

None of these has a `timedOut` field. As written, the T2.4 assertion cannot be implemented. The plan also never says how each site maps the unavailable state: which `error.kind` the invoker uses (FX715's "reports the runtime unavailable" depends on this), which `error` the ingestor returns, or whether the LD5 backup runs before or after the runtime check.
**Remediation**: Governor: for each of the four sites, state its own return value when the spawner is unavailable (for example, the invoker returns `error.kind 'spawn-error'` with the `embedded-runtime-unavailable:<reason>` message, and the ingestor returns `error: 'embedded-runtime-unavailable'` before any backup). Rewrite the T2.4, FX710 and FX715 descriptors to assert those values, then re-run /qor-audit.

## Notes (non-blocking)

- **N21 (N19 boundary verified)**: the claim holds. Host install roots are workspace-relative dot directories (`hostLayouts.ts:50-59`: `.claude`, `.codex`, `.kilo`, `.gemini`), never the user profile. The ingestor refuses any non-`repo` scope (`QorLogicSkillIngestor.ts:76`, `:158`). `loadReceipt` realpaths the base and requires it to be within the realpathed workspace (`qorHostReceiptVerify.ts:49-51`), so a `.claude` junctioned to a profile `~/.claude` fails containment. Two points for the next iteration to state explicitly. First, restore recomputes `hostRoot` through that same realpath-within-workspace check at restore time, not from `backup.json` `base`. Second, the only residual case is a workspace opened at the profile root itself, where the claim holds trivially.
- **N22**: T2.13's "constructing it without a `run` is a type error" still cannot be asserted at runtime in a `.cjs` test (iteration-3 N20, second half, not dispositioned). It needs a compile-time anchor, or it should be dropped.
- **N23**: restore does not `lstat` the chosen `<ts>` backup directory or its ancestors (iteration-3 N19 suggestion). This affects reads only: a junctioned backup directory still has to match digests the planter cannot know for victim files. State the check, or state why it is unnecessary.
- **N24**: the `InstallerRunOptions` citation lists `22:` and `23:` as grep output for `'timeoutMs: number;'`. Only `21:` matches; the other two lines are context.
- **N25**: the FX715 disposition says "same assertions (no module process runs, one unavailable message)". The existing suite asserts neither. Say which assertions are added, and give the recording `run` a zero-call check.
- **N26**: plan_grep_lint's 8 WARNs are tool false positives (see Preflight).

## Pass summary

Security L3, OWASP (A03 list-form argv, `shell: false`; A04 refuses without fallback; A08 none), Ghost UI (restore is a hint only), Razor (LD12 bounds), Dependency (none added), Orphan (all NEW files have importers: activation, `main.ts`, `bootstrapServers.ts`, `tickers.js`), Macro architecture, Feature Test Coverage (rows cite test paths and behavioral descriptors, except where V14 makes the FX710 and FX715 descriptors unassertable as written) and Infrastructure Alignment (60 of 60 citations reproduce): no further grounds.

## Process Pattern Advisory
<!-- qor:veto-pattern-advisory -->
No repeated-VETO pattern detected in the last 2 sealed phases.

## Required next action

Governor: amend V13-V14 and re-run /qor-audit as iteration 5. Notes start at N27.
