# AUDIT REPORT

**Date**: 2026-12-02
**Target**: `.failsafe/governance/plans/plan-v610-463-pr2-embedded-consumption.md` (iteration 5, sha256 59bce3c083ab1ab984f3ca9ff2599565f143674334196bd90605b6ea13d9b2f6)
**Baseline**: main@d851947c; branch `feat/463-pr2-embedded-consumption`
**Session**: `2026-12-02T0315-a147ec`
**Risk Grade**: L3
**Mode**: solo, fresh-context independent Judge (Option B satisfied; `audit_risk_score` option_b_required: true, high-citation-surface). Codex is not installed on this host; a codex-plugin capability shortfall was emitted.

## Verdict: VETO

## Preflight

- governance-health (skill-entry): all OK.
- plan_iteration_status_lint: exit 0.
- prompt_injection_canaries: exit 0. The only WARN-only hits are three historical `<script` code spans in the ledger.
- Step 0.4: the plan changed since iteration 4 (c68fec53... -> 59bce3c0...). No carry-forward.
- Step 0.5: no cycle-count or session-total escalation.
- plan_grep_lint: 8 WARNs, the same false-positive class as in iteration 4. An independent script re-ran every `git show d851947c:<path> | grep -n` citation: 71 of 72 reproduce. The 72nd is a parser artifact on the `git grep` inline, and its `ConsoleRouteRegistrar.ts:290` target holds.
- Diff against `pr2-plan-iter4.md`: confined to the iteration-4 history paragraph, LD2, LD5, LD6, LD12, the activation and caller entries in Affected Files, the FX715 suite disposition, T2.4, T2.13, FX710 and FX715.

## Iteration-4 grounds, re-verified at d851947c

- **V13 closed.** `QorScriptInvoker(spawner: EmbeddedSpawner)` replaces `constructor(private readonly resolver` (`:42`), and the `defaultInstallerRun` field (`:40`) is removed. The ingestor's signature `(workspaceRoot, spawner, rescan, output)` replaces `(installer, resolver, workspaceRoot, run, rescan, output)` (`:65-:70`). The resolver calls at `:77`, `:92` and `:163` and `checkFrozenQorPackage` at `:159` and `:193` are replaced or removed. LD2, LD6, the caller list, FX710 and T2.4 agree.
- **V14 closed.** At every site, `spawnerUnavailable(spawner)` runs before argv is built and before any backup. Each site's unavailable value is in its existing return type, verified against the source:
  - `InvokeResult` (`:18-25`) follows the unresolved-branch shape at `:49-59`.
  - `ingest` returns `failAll` (`:79`, `:196-204`).
  - `installHost` returns `HostInstallError` (`:50-57`, `:165`).
  - `runQorlogicCli` returns `{ stdout, stderr, code: number | null }` (`:16`, `:18`).
  - `ShadowGenomeResult` (`:135-141`) is checked after the `enabled !== true` return (`:155`).
  - The backup runs only inside `runQorInstall` (`:171`), after both ingestor checks.
  - The T2.4 and FX710 assertions match these values. FX715: see V16.
- **N21-N25 closed.** Restore recomputes the host root and refuses a mismatched `base`. Restore `lstat`s the backup directory and its ancestors. T2.13's type clause moves to `npm run compile`. The `InstallerRunOptions` lines are cited `21:`/`22:`/`23:`. The FX715 assertions are named; V16 covers one wrong clause.

## Findings (grounds)

**V15 (infrastructure-mismatch)**: the plan deletes `PythonInterpreterResolver.ts`. That file is the only exporter of `ConfigLike` (`export interface ConfigLike`). `substrate-command.ts` imports `type ConfigLike` from it (`:43-45`) and types `config: ConfigLike` in `createSubstrateRunner` (`:55`) and `registerSubstrateCommand` (`:86`).

The plan keeps that parameter:
- T2.13 calls `createSubstrateRunner(ws, bus, config, spawner)`.
- LD2 replaces only `run`.
- The FX715 suite keeps all seven call sites' argument positions, including `fakeConfig()`.

LD2's type-move inventory (`InstallerRun`, `InstallerRunOptions`, `InstallerRunResult`, `OutputChannelLike` to `qorRunTypes.ts`; `RunCommand` and `RunResult` removed) gives `ConfigLike` no disposition. As written, `substrate-command.ts` does not compile. The parameter is also dead once the resolver is gone: `config` fed only `new PythonInterpreterResolver(config, ...)` at `:58`.

**Remediation**: Governor: state the disposition. Either drop `config` from both functions and update `main.ts:232`, T2.13 and the seven suite call sites, or move `ConfigLike` to a named file and say why the parameter stays. Then re-run /qor-audit.

**V16 (feature-test-undeclared)**: the FX715 row says the manual run writes "three module lines, each module line carrying `embedded-runtime-unavailable`". The three lines the suite asserts are `secret_scanner`, `feature_index_verify` and `model_pinning_lint` (`substrate-command.test.cjs:135-137`). `FeatureIndexVerifyAdapter` is "TS-local ... NOT a Python subprocess": it takes no invoker (`createSubstrateRunner` `:63`, the adapter's `:6`, `:20`). So its line never carries that marker, and the row's assertion would fail against a correct implementation. Only `SecretScannerModule` (`:44-51`) and `ModelPinningLintModule` (`:43`) propagate the invoker's `spawn-error`, which `appendReport` prints as `(ERROR: spawn-error - <message>)` (`substrate-command.ts:77`). The suite disposition's "the module lines carry" is ambiguous in the same way.

**Remediation**: Governor: restrict the FX715 row and the suite disposition to the two invoker-backed module lines (`secret_scanner`, `model_pinning_lint`). Optionally also assert that `feature_index_verify`'s line has no marker. Then re-run /qor-audit.

## Notes (non-blocking)

- **N27**: `spawnerUnavailable` returns `string | undefined` and is not a type guard, so `spawner.runtime` stays `EmbeddedRuntime | undefined` after the check. Meanwhile the ingestor threads `py: ResolvedInterpreter` (a deleted type) through `prepareHostInstall` (`:149`), `runQorInstall` (`:172`), `runHosts` (`:207`) and `installSingleHost` (`:240`). State that these carry the narrowed `EmbeddedRuntime` (for example `prepareHostInstall` returns `{ ok: true, runtime }`).
- **N28**: "`spawnerUnavailable(spawner)` first" means before argv and before the backup. The existing host, filter and scope refusals in `ingest`/`prepareHostInstall` (`:74-76`, `:150-158`) still precede it. T2.4's `installHost` case therefore needs a valid host, `repo` scope and no filter. Say so.
- **N29**: the `ConsoleRouteRegistrar.ts` disabled stub must now build a `RuntimeReadiness` (or receive the activation spawner), which may add imports against LD12's net delta <= 0 at 588 lines. State how the stub is built.
- **N30**: plan_grep_lint's 8 WARNs are tool false positives (see Preflight).

## Pass summary

All other passes raise no further grounds:

- **Security L3**: unchanged since iteration 4.
- **OWASP**: A03 uses list-form argv with `shell: false`. A04 refuses with no fallback. A08 has nothing in scope.
- **Ghost UI**: restore is a hint only.
- **Razor**: within the LD12 bounds.
- **Dependency**: none added.
- **Orphan**: all NEW files have importers.
- **Macro architecture**: no grounds.
- **Infrastructure Alignment**: no grounds beyond V15. Every importer of the six deleted modules, in `src` and tests, has a disposition except `ConfigLike`. The `QorLogicVersionStatus` consumers import `qorLogicInstallRecord`, not the deleted installer.
- **Feature Test Coverage**: no grounds beyond V16.

## Process Pattern Advisory
<!-- qor:veto-pattern-advisory -->
No repeated-VETO pattern detected in the last 2 sealed phases.

## Required next action

Governor: amend V15-V16 and re-run /qor-audit as iteration 6. Notes continue from N31.
