# AUDIT REPORT

**Tribunal Date**: 2026-11-29T16:49:58Z
**Target**: `.failsafe/governance/plans/plan-v610-463-pr1-embedded-runtime.md` (iteration 2, sha256 e9903cdbaed14a5da1d8570eaadf9d4b9dcc1b1242b78827d502b591f1620de7)
**Plan binding**: the raw sha256 of the plan file equals `plan_sha256` in `.qor/gates/2026-11-29T1625-7fd869/plan-iter2.json`. That file is byte-identical to `plan.json` (`source_revision` 154a6407, `supersedes_plan_sha256` 1099943f...). The plan was not edited after the gate was written.
**Baseline**: protected `main@938ed119`, merged into the branch at `2a2588d5`. Worktree `.failsafe/worktrees/v610emb`, branch `feat/463-embedded-governance`, HEAD `4ab9964b`, clean tree. `git diff --stat 938ed119 HEAD -- .github FailSafe tools docs/RELEASE_RECOVERY.md .gitignore .gitattributes` is empty, so every cited file is the protected-main file.
**Session**: `2026-11-29T1625-7fd869`
**Prior audit**: `AUDIT-PR1-PLAN-iter1.md` (VETO V32-V34, notes N1-N12; ledger #1016; SG #358). Iteration 1 is preserved at `pr1-plan-iter1.md`, and I diffed it line by line against iteration 2.
**Risk Grade**: L3
**Auditor**: the Qor-logic Judge, a fresh-context subagent that did not write the plan. `audit_risk_score` reports `option_b_required: true` (high-citation-surface), and this independent dispatch is the Option B review. The Codex plugin is not available, so the mode is solo; a `codex-plugin` capability shortfall was emitted (event `3e157a9b...`).
**Tooling**: qor-logic 0.176.1, installed and unmodified (host CPython 3.11); `QOR_SKILL_ACTIVE=audit`, `QOR_MODEL_FAMILY=claude`. Scratch work is in scratchpad `judge463-pr1-iter2`. I read the three python-build-standalone archives in `judge463-iter6/dl` with stdlib `tarfile` under `py -3 -I`, from a tool script kept in a separate directory.

---

## VERDICT: VETO

---

### Executive Summary

Iteration 2 answers V33 and V34 completely, and it answers most of V32.

- I simulated the LD18 `.gitattributes` rules under `core.autocrlf=true`. They keep every byte-pinned input LF in the working tree.
- The `embedded-runtime-checkout-drift` design fails closed.
- Every LD and depth reference now resolves inside the plan.
- The `featureStateProblems` dependency list is complete against the real function.
- The libpython exclusions match the real archives.
- The `validateRuntimeIfPresent(vsixPath, args)` call fits `validate-vsix.cjs` `main()`.

Two defects remain:

- **V35.** The FX950 answer contradicts the real test file. The existing stub cases cannot pass "unchanged" once the default `readRuntimeManifest` runs `zip-read.cjs` on their non-zip bytes. The builder assertion also does not show that the default packager and validator use the builders.
- **V36.** The plan moves the `featureStateProblems` body verbatim into a NEW file. That body is a 46-line function with a nested ternary chain, so the move creates a fresh Razor violation in a file LD12 does not exempt.

### Preflight and Step 0

| Step | Result |
|---|---|
| governance-health (skill-entry) | 8/8 OK |
| Step 0 prior artifact | `plan.json` found and valid; identical to `plan-iter2.json`; `plan_sha256` = target sha |
| Plan path | passed explicitly (argv-only; `current_phase_plan_path()` does not resolve on a non-phase branch) |
| 0.3 `plan_iteration_status_lint` | rc 0 (ready) |
| 0.4 unchanged-plan short-circuit | `should_skip` false (hash differs from iteration 1) |
| 0.5 cycle-count / session-total | both None (one prior VETO in this session) |
| 0.6 lints | `plan_test_lint`, `plan_enumeration_lint`, `plan_text_consistency_lint --check`, `delivery_branch_lint`, `plan_signature_widening_caller_lint`, `plan_data_round_trip_lint` and `plan_feature_tdd_lint` all returned rc 0 with no findings. `gate_schema_freeze_lint` found 0 unjustified new schemas. `sg_closure_lint` needs `--doctrine` pointed at the installed package, and with it reports 40 entries, 0 without an enforcer. `plan_grep_lint` gave 12 WARNs, the same 12 as iteration 1; I verified each by hand at `938ed119` (N1). `ci_coverage_lint` gave 1 WARN (oss-sast semgrep, unrelated). `workspace_fragility_check` reports high (pre-existing). `plan_live_progress_lint` (19) and `publication_boundary_lint` (595) report repository-wide pre-existing findings, none in a file this plan creates. |
| 0.7 spec-delta | `spec_lint --files <plan> --delta`: delta-no-sections (no delta declared; does not apply) |
| `runtime_contract_walk` | WARN only (the `qor.*` modules live in the frozen wheel, not this repository) |
| `prose_test_lint --enforce` | does not apply (no `tests/` directory) |
| Prompt Injection Pass | `prompt_injection_canaries` rc 0. The 4 WARNs are `<script` inside code spans in historical META_LEDGER entries; the plan has no hit. |
| Version applicability | checked by hand (`version_applicability.validate` needs `pyproject.toml`, which this repository lacks). The latest tag and `package.json` are both 6.0.13; this is a feature change toward v6.1.0, above the tag. |

### Empirical verification performed by the Judge

- **Diff against iteration 1.** The only changes are:
  - the LD14/LD15/LD17 renumbering;
  - the iteration-history block;
  - LD3's exclusion wording, LD12's wrapper and `deps` wording, LD14's `spawn` seam, LD17's definition of a verified runtime, and the new LD18;
  - four Affected Files entries;
  - T1.9 and T1.23, the FX1003 depths and T1.22;
  - D4, the FX950 row, the build-runtime row and the `npm test` CI line.

  LD1's digests and every other locked decision are byte-unchanged, so the earlier grounds cannot have regressed through the text.
- **LD18 against the real `.gitattributes`.**
  - The existing file has no `tools/g4/** binary` rule. It has per-directory `tools/g4/<dir>/** binary|-text` rules, so LD18's placement anchor names a rule that does not exist (N13). The placement is not load-bearing.
  - Nothing in the file conflicts with the four new rules: there is no `* text=auto`, no `*.json` rule and no `*.txt` rule.
  - I copied the real `.gitattributes` into a scratch repository with `core.autocrlf=true` and appended the four LD18 lines. I committed LF files at each planned path, deleted the tree and checked it out again. `git ls-files --eol` then shows:
    - `w/lf attr/-text` for the dist-info fixture members, `SOURCE.json` and the probe fixture ledger;
    - `w/lf attr/text eol=lf` for `runtime-lock.json`, `stdlib-allowlist.json` and `LICENSE-Apache-2.0.txt`;
    - `w/crlf attr/` for `launchers.cjs` and `derive-stdlib-allowlist.py`.

    `git check-attr -a` agrees. `embedded-runtime/*.json` matches only direct children, so `fixtures/**` keeps `binary`.
- **The `embedded-runtime-checkout-drift` design.** `launchers.cjs` is CRLF on this host, but LD18 hashes its string constants, not the file. I measured in Node 24 that a template literal containing CRLF evaluates to LF, both cooked and `String.raw`, so the constants are host-stable.
  - The other inputs that reach runtime bytes all come from the pinned archives and wheels, or from generated code that `embedded-runtime-manifest-drift` already covers: SBOM, METADATA/RECORD edits and the manifest.
  - The allowlist (selection) and the Apache text (bytes) are the two checkout files that matter. Both are pinned LF, and a CRLF copy is refused (T1.23).
  - The Changes step list for `build-runtime.cjs` does not name the drift step. T1.23 ("writes nothing") fixes it before any write (N14).
- **`featureStateProblems` (`integration-contracts.test.cjs:643-689`, call at `:818`).**
  - Besides `ctx.read` and `ctx.runnerFor` (passed at :818), the function uses exactly `STATES`, `DEPTHS`, `TEST_ROOT`, `citationsOn`, `backticked` and `stripCitations`, so the `deps` list is complete. It has no other caller.
  - `runnerFor` (`test-file-discovery.cjs:25-34`) returns null for a `.runtime.cjs` file today. Under LD17 it returns `local (...)`, and `run-node-tests.cjs:16-17` keeps filtering `.test.cjs`.
  - With the `local` condition, depth `unit` gives `proving-test` and no `test-depth`; without it, the same row gives `test-depth` and no `proving-test`. Depth `live-service` gives `proving-test` with the condition and no problem without it. Both FX1003 depths now discriminate, which closes V34's second half.
- **`package-all-targets.cjs` and `packageAllTargets.test.ts`.** See V35. `npm test` runs `out/test/!(extension-arch)/**/*.test.js` (`vscodeTestConfigs.cjs:21`), which includes the compiled file, and CI runs it through `test:all` (`pr-full-test.yml:48`, `release.yml:85`).
- **The libpython exclusions.** I matched `lib/libpython3*.so*` and `lib/libpython3*.dylib` against the members, after stripping the `python/` prefix:

  | Archive | Members excluded | `bin/python3.11` dependencies | Other binaries referencing libpython |
  |---|---|---|---|
  | darwin-arm64 | `lib/libpython3.11.dylib` (17411616 B) | system frameworks and `/usr/lib` dylibs only | 0 of 11 |
  | linux-gnu | `lib/libpython3.11.so` (symlink), `lib/libpython3.11.so.1.0` (21860056 B), `lib/libpython3.so` (9360 B) | `libc`, `libm`, `libpthread`, `libdl`, `libutil`, `librt` | 0 of 10 |
  | linux-musl | the same three (`.so.1.0` is 21053664 B) | `libc.so` | 0 of 10 |

  - Dependencies come from parsing ELF `DT_NEEDED` and Mach-O load commands.
  - The exclusion removes only the duplicates; N3 is closed.
  - darwin-x64, linux-arm64 and musl-arm64 were not downloaded. The include-only allowlist and the LD14 probe on each leg fail closed (N15).
- **`validateRuntimeIfPresent`.**
  - In `validate-vsix.cjs` `main()`, `args` (:150) and `vsixPath` (:192) are both in scope where the call would go, after the size ceiling (:256). The edit is one `require` plus one call (+2, within +3), and N11 is closed.
  - `findNativeAddons` (`native-targets.cjs:52-57`) matches only `extension/*.node`, so the runtime's `.so`/`.pyd`/`.dylib` files cannot trip the exactly-one-`.node` rule.
  - LD8 still says "`validate-vsix.cjs` requires" the NOTICE, while LD12 puts that requirement inside the conditional wrapper. N10 carries.

### Grounds

**V35 (feature-test-undeclared): the FX950 answer contradicts `packageAllTargets.test.ts`, so V32's "state how the runtime read is injected" is still unmet.**
Evidence:
- Iteration 2 makes `readRuntimeManifest` an injected option whose default "reads `extension/runtime/MANIFEST.json` from the VSIX with `zip-read.cjs`", and T1.22 says "the existing stub-based cases pass unchanged".
- The existing cases call `packageAllTargets` without a reader (`packageAllTargets.test.ts:80-82`, `:107-110`, `:124-127`, `:140`). Their packager writes the 24-byte non-zip `vsix-bytes-for-<target>` (`:28-35`).
- `zip-read.cjs` must refuse unreadable input, because `runtimeReleaseBlock` uses it and T1.12 requires "an unreadable or truncated VSIX is refused". The default reader therefore throws on the first stub target.
- That breaks three of the five existing cases:
  - `:76` "all 8 targets succeed" throws instead of returning;
  - `:103` expects `/darwin-x64/` but gets the first target's read error;
  - `:120` expects `/differ/` but gets the read error first.
- The plan can be made consistent only by an edit it does not declare. Either the existing cases inject a reader, which is not "unchanged", or the default reader swallows a read failure. The second is an undeclared fail-open default that writes `targets.json` without runtime fields.
- T1.22 asserts the exported argv builders' output, not the default packager and validator. If `defaultPackageOne` or `defaultValidateOne` kept the literal argv instead of calling the builders, T1.22 would still pass. The FX950 descriptor ("the default packager passes `--with-runtime`, the default validator `--require-runtime`") fails the acceptance question at unit scope.

Required correction:
- State how the five existing cases run under the new default. Either they inject a stub `readRuntimeManifest`, listed as an edit to the existing cases, or the default's behavior on a non-zip or runtime-less VSIX is declared and tested.
- Make T1.22 exercise the defaults themselves, for example by having `defaultPackageOne` and `defaultValidateOne` take an injected `runNode` and asserting the argv it receives. Alternatively, state and test that the defaults are built only from the exported builders.

This is a Plan-text ground.

**V36 (razor-overage): moving `featureStateProblems` into a NEW file creates a function over 40 effective lines with a nested ternary chain.**
Evidence:
- The Razor (`docs/ARCHITECTURE_PLAN.md:107`, LD12) allows 40 effective lines per function and no nested ternaries. LD12 exempts only oversize touched files ("call-site edits only"); for new files it says only "at most 250 lines".
- The plan moves "the `featureStateProblems` body" to NEW `src/test/docs/featureStateProblems.cjs` and adds the `local` condition to it (LD12, LD17).
- `integration-contracts.test.cjs:643-689` is 47 physical lines, 46 of them code. I measured it with the TypeScript-AST razor tool used by earlier audits (`jsub-razor.cjs`): `OVER40 46 lines featureStateProblems` and 3 nested ternaries. The `okDepth` chain at `:676-679` has four arms: `installed-vscode ? ... : playwright-stubbed ? ... : jsdom ? ... : live-service ? ... : ...`.
- Inside the 1875-line test file the function is grandfathered. In a new file it is new code under the Razor, and the added condition makes it 47 or more lines. The implement-record metrics LD12 requires would show the violation.

Required correction: declare that the moved function is split so that each function is at most 40 effective lines, with the `okDepth` chain replaced by a non-nested form such as a lookup map or an `if` sequence. State that behavior is preserved, as shown by every existing `integration-contracts.test.cjs` case and the FX1003 cases. This is a Plan-text ground; the refactor shape belongs to `/qor-refactor` discipline at implementation.

### Prior ground dispositions

| Ground | Disposition | Reason |
|---|---|---|
| V1-V3, V8-V10, V12, V15-V17, V19-V22, V24, V26 | CLOSED, no regression | the LD text they rest on is byte-unchanged from iteration 1 (diffed) |
| V4-V7, V11, V13, V14, V20 | CLOSED (out of PR-1 scope; owner decisions 8-10) | unchanged |
| V18 | CLOSED except FX950 | FX950 is now V35 |
| V23 | CLOSED | `local` runner rule; FX1003 depths valid (V34) |
| V25 | CLOSED | T1.9 now covers missing and non-boolean `signed` |
| V27, V31 | CLOSED | the fixture's byte identity is protected by LD18 `binary` (measured) |
| V28-V30 | CLOSED, no regression | unchanged LD10/LD5/LD14/LD15 text; T1.15 and T1.18 unchanged |
| V32 | PARTLY CLOSED; remainder reopened as V35 | the test file is in Affected Files, D4 and CI Commands, and T1.22 is declared; the existing-case contradiction and the builder-only assertion remain |
| V33 | CLOSED | the LD18 rules keep every pinned input LF under `core.autocrlf=true` (simulated); the Apache byte source is pinned; T1.23 refuses a CRLF copy; T1.17 is satisfiable |
| V34 | CLOSED | every LDn reference resolves (LD22/LD23 appear only in the V34 history line); FX1003 uses `unit` and `live-service` from `DEPTHS` (:80), both discriminating |
| iter-1 N2 | addressed | `deps` list complete against the real function |
| iter-1 N3 | addressed | exclusions measured (table above) |
| iter-1 N4 | addressed | T1.9 |
| iter-1 N5 | partly addressed | "verified" is defined; T1.16's "valid fixture runtime" still needs a lock seam (N16) |
| iter-1 N6 | addressed | injected `spawn`, not an environment override |
| iter-1 N11 | addressed | one-call wrapper; +2 lines measured |
| iter-1 N7, N8, N9, N10, N12 | carried | not addressed and not blocking (N9 and N10 below) |

### Audit Results

| Pass | Result |
|---|---|
| Prompt Injection | PASS (no plan hit) |
| Version applicability | PASS (manual) |
| Security (L3) | PASS. No auth stubs or secrets; the signed rule, release block, checkout-drift and manifest-drift all fail closed. |
| OWASP Top 10 | PASS. A03: list-form argv, no `.cmd`; A04: named fail-closed reasons (V35's tolerant-reader option would be fail-open, which is why it must be declared); A08: JSON only. |
| Ghost UI | does not apply (no UI) |
| Section 4 Razor | VETO: V36 |
| Self-application (`originating_remediation`: #463 split) | PASS. The plan now stands alone (V34 closed). |
| Test Functionality | VETO: V35 (T1.22 asserts the builders, not the defaults) |
| Feature Test Coverage | VETO: V35 (FX950) |
| Dependency | PASS (none added) |
| Macro-Level Architecture | PASS |
| Infrastructure Alignment | PASS for LD18, libpython, `validate-vsix` and `featureStateProblems` deps; the existing-test contradiction is counted under V35 |
| Filter-Stage Ordering | PASS. Build: lock, checkout-drift, fetch/digest, select, extract, license, launchers, guardrail, SBOM, manifest-drift, write (N14). |
| Orphan Detection | PASS |
| Execution-Continuity | does not apply |

### Required actions (Governor: amend plan text, re-run `/qor-audit` as iteration 3)

1. V35: declare how the existing `packageAllTargets.test.ts` cases run under the new default reader, and make T1.22 prove that the default packager and validator pass the flags.
2. V36: declare that the moved `featureStateProblems` is split to at most 40 effective lines per function, with no nested ternary, and that its behavior is preserved.

### Non-blocking notes

- N1 `plan_grep_lint`: the 7 "does not reproduce" WARNs are false positives again; each cited line holds the quoted text at `938ed119`. The 5 "no grep-evidence" WARNs were verified by hand.
- N9 (carried) T1.5: RECORD's own row has no hash, so "every RECORD row for a dist-info file has the hash" must exempt it.
- N10 (carried) LD8 says the NOTICE is always required; LD12 says it is required inside the conditional wrapper.
- N13 LD18 places its rules "next to the existing `tools/g4/** binary` rule". No such rule exists; the file has `tools/g4/checkpoints/** binary` and similar per-directory rules. The iteration-1 report used the same shorthand.
- N14 The `build-runtime.cjs` Changes list omits the `embedded-runtime-checkout-drift` step; LD18 and T1.23 place it before any write.
- N15 "statically linked on both" was measured on darwin-arm64, linux-gnu-x64 and linux-musl-x64 only. The other POSIX targets rely on the probe, which fails closed.
- N16 T1.16's positive case needs a fixture runtime that counts as "verified". A fixture's manifest cannot match the real lock, so `run-runtime-tests.cjs` needs a declared lock seam (an exported function argument, not an environment override).
- N17 `runtimeRunnerContract.test.cjs` cannot import the real `deps` without requiring `integration-contracts.test.cjs`, which is the re-run that iteration-6 N3 avoided. It must build its own. That is sound for the `proving-test` branch, which uses only `DEPTHS`, `TEST_ROOT` and `ctx`, but the plan does not say so.
- N18 `.vscodeignore` ":37-42" covers the stale v5 skills comment (37-39) and the "keep only native sqlite support" comment (42).
- N12 (carried) `workspace_fragility_check` remains high (pre-existing).

## Documentation Drift

- Topology: Tier 'system' requires a registered architecture authority; multiple registered architecture authorities: ARCHITECTURE_INDEX.md, ARCHITECTURE_PLAN.md
- Glossary: Declared term 'embedded governance runtime' has no entry in qor/references/glossary.md.

(Advisory; it blocks at /qor-substantiate. The plan defers the term homes to PR-2.)

## Process Pattern Advisory

<!-- qor:veto-pattern-advisory -->
No repeated-VETO pattern detected in the last 2 sealed phases.

### Next action

The Governor amends the plan text for V35 and V36 and re-runs `/qor-audit` (iteration 3, session `2026-11-29T1625-7fd869`). `/qor-implement` is not authorized. The protected workflow edits still need owner GO at merge.
