# AUDIT REPORT

**Date**: 2026-12-03
**Phase**: GATE (/qor-audit, Qor-logic 0.176.1), binding re-audit
**Target**: `.failsafe/governance/plans/plan-723-publication-scope.md` (iteration 3, sha256 7f5c938d4a23ce3e644b5c40bff8634f1301e058bd9e4afdf9e39feb6b4649c4, verified. It supersedes b16722ae.... Iteration 2 is preserved byte-identical (CR-stripped) at `.failsafe/governance/evidence/issue-723/plan-iter2.md`.)
**Branch / head**: local `pr723/fix-719-publication-scope` at c1f718bb (on 415ecd32); PR head 1ce100c4a361563c0fb66004eaa1434bf3dd02c6; origin/main ad94b9dd5ee299eb05659f19a678dacb918e5ea9
**Session**: `2026-12-03T1651-b6fe26` (plan #981, chained from audit #980)
**Risk Grade**: L3
**Mode**: solo, by a fresh-context Judge that did not write the plan. `audit_risk_score` sets `option_b_required: true`, and this independent audit is the Option B review.

## Verdict: PASS

### Summary

Iteration 3 closes both grounds of audit #980. The Judge checked each closure against the plan text and the real tree, not against the author's summary.

**V1 (LD13 and `publicationBaselineIsolation.test.cjs`) is closed.**
- LD13 restricts the switch names to `src/test/**`. It requires static imports and forbids `process.env` in the guard module.
- I1-I3 enforce this on the source and on the shipped bundle. I4-I6 prove each scan red on temporary copies.
- I2 is not vacuous. `scripts/bundle.cjs` builds `dist/extension/main.js` (the `package.json` `main`, shipped in the VSIX) with no `minify`. A Judge esbuild probe, using the repository's installed esbuild and the same options, kept `FAILSAFE_PUBLICATION_BASELINE`, `baselineGuard` and `guardUnderTest` in the output. On a name collision esbuild renamed one binding to `guardUnderTest2`, which still contains the scanned substring. The environment-variable string literal survives even minification.
- A missing bundle fails I2, matching the existing `bundleDeps.test.cjs:27`. `run-node-tests.cjs` collects every `*.test.cjs` under `src/test`, so the new suite in `src/test/shared/` is connected.
- The selector check makes both the normal run and the baseline run non-vacuous.

**V2 (`preConsentAllowlist.ts` and F8) is closed.**
- The matcher strips only `core.fsmonitor=false`, `filter.<d>.clean=`, `filter.<d>.process=` and `filter.<d>.required=false`. The driver names `<d>` come from the same run's `config -z --name-only --get-regexp ^filter\.` output.
- Every other `-c` before consent is a violation: another key, another value, or a driver not in D.
- A `--config-env=` form is neither stripped nor an allowlisted prefix, so it is also a violation.
- F8 asserts violations for a program-valued fsmonitor, a program-valued filter, an unnamed driver, another key (`core.hooksPath`) and `remote show`. It also asserts that the recorded F2 log produces no violation.
- These five values match the real pre-consent emitters (`governedCommitSelection.ts:58`, `:99`).

**Notes N1 and N2 are closed.** G16(a) deletes the base with `update-ref -d` in the bare repository. The baseline run uses plain Mocha with a one-process `VAR=value` prefix and never runs under `vscode-test`.

**Boundary regression table: every row has a test that fails under its regression.** For the destination row, the failing tests are the listed mock suite's GRB-12/13/14 and the HTTPS-to-SSH case, not G15 alone (N2 below).

LD1-LD12 are unchanged from iteration 2. The audit #978 closures stand. The only text defect found is a misstated red claim in F8 (N1). It does not affect any Definition of Done item or any assertion.

## Step 0 and preflight

| Check | Result |
|---|---|
| `governance-health --profile skill-entry` | all OK |
| Plan hash (LF) | 7f5c938d... = expected = `plan.json` `plan_sha256` = #981 Content Hash; `plan.json` byte-identical to `plan-iter3.json`; `supersedes_plan_sha256` b16722ae... |
| #981 chain | SHA256(content \| #980 a89df4be...) = 5dff2319d50c096c3a6bb85a9f0b264fb142804dd896a7f475d27e75b94ea2d5, recomputed |
| Step 0 / 0.3 / 0.4 / 0.5 | prior artifact valid, errors []; status lint rc 0; should_skip false; `cce.check` and `check_session_total` None |
| Step 0.6 lints | plan_test, enumeration, grep (5 truth-checked), text_consistency, delivery_branch, signature_widening, data_round_trip, feature_tdd, gate_schema_freeze, runtime_contract_walk: rc 0. ci_coverage: semgrep WARN (unchanged). The repo-wide lints are unchanged and out of scope. |
| Prompt injection canaries | rc 0 |
| `verify-ledger --post-anchor --boundary 382` | post-anchor clean |

## Closure of audit #980 grounds and notes

| Item | Iteration 3 text | Judge verification | Status |
|---|---|---|---|
| V1 switch containment | LD13 (plan:63); I1-I6 (plan:160-170); selector check (plan:136); Affected File plan:73; D3 (plan:353) | bundle path and entry confirmed (`bundle.cjs:99-100`, `package.json` main); no minify in `bundle.cjs`; esbuild probe keeps all three names (collision rename keeps the substring); missing-bundle-fails precedent `bundleDeps.test.cjs:27`; `run-node-tests.cjs` collects `src/test/**/*.test.cjs`; no current production `process.env.FAILSAFE*` read | closed |
| V2 exact-value matcher | F2 (plan:241) and F8 (plan:249); helper `preConsentAllowlist.ts` (plan:178) | the exact list equals what `preConsentGitOptions` and the tracked-file probe emit; drivers come from the same run; every other `-c` value or key is rejected by construction; F8 (a)-(e) are negative and the F2 log is the positive control | closed (see N1) |
| N1 G16(a) | `git -C <bare> update-ref -d refs/heads/main` | matches the Judge's exp3 observation (`receive.denyDeleteCurrent`) | closed |
| N2 baseline run | plain Mocha commands named; `vscode-test` excluded; process-local only | the guard module's runtime import chain (`githubPushBinding`, `github-checks-map`, `github-host-affinity`, `github-checks-client`, `addressPolicy`) imports no `vscode`; `mocha` resolves at the top level of `node_modules` (`package-lock.json` `node_modules/mocha`) through `@vscode/test-cli` | closed (see N4) |
| #978 V1-V4 | unchanged | re-read; no regression | closed |

## Security Pass (L3)

- [x] No placeholder auth logic, no hardcoded credentials, no mock auth in production.
- [x] No bypassed security checks. The only guard-replacement seam is confined to test code by LD13 and enforced, with red proofs, on the source and on the packaged bundle (I1-I6).
- [x] No egress before consent: LD7, with the exact allowlist (F2) and the matcher red proofs (F8).
- [x] Direct callers cannot publish without a scope and a manifest (LD1; F6, F7). Refusals keep work local (LD10).

## OWASP Top 10 Pass

A03: argv-only Git and `check-ref-format` names. A04: fail-closed throughout, and the test seam is contained (LD13). A05: credentials are redacted from push stderr. A08: no deserialization. No violation.

## Ghost UI Pass

The consent prompt is the only UI, and every element it shows is enforced after consent. No violation.

## Section 4 Razor Pass

| Check | Limit | Blueprint proposes | Status |
|---|---|---|---|
| `governedCommitPublication.ts` | 250 / 40 / 3 | declared | OK |
| `governedCommit.ts` / `commitPushOpenPr` | 250 / 40 | 407 -> at most 365 / 227 -> at most 185, disclosed reduction, no new logic | OK (accepted at #978) |
| `runGovernedCommitFlow` | 40 | 46 -> at most 40 | OK |
| `governedCommitFlow.ts` | 250 | at most 215 | OK |
| new files | 250 | test suites at most 250; fixture at most 150; `preConsentAllowlist.ts` and isolation check at most 120 | OK |
| over-limit test files | 250 | no growth, or an exception named per file | OK (disclosed) |
| changed test bodies | 40 | at most 40; `suite()` callbacks disclosed | OK |
| nested ternaries | 0 | none | OK |

## Test Functionality Pass

| Test | Invokes unit? | Asserts output? | Verdict |
|---|---|---|---|
| L0, G1-G16 (plus selector check) | yes | yes | PASS |
| F1-F7 | yes | yes | PASS |
| F8 | yes (`preConsentViolations`) | yes (violation per bad log, none for the F2 log) | PASS |
| I1-I3 | yes (`scanBaselineNames` on the real tree and bundle) | yes (zero hits / static-import facts) | PASS |
| I4-I6 | yes (on temp copies) | yes (the scan reports the inserted name or wiring) | PASS |
| FX1003 | yes | yes | PASS |

Acceptance question for the new tests:
- If production read the switch, I1 or I2 fails.
- If the matcher accepted a program value, F8 fails.
- If the fixture always returned the baseline, the selector check fails.

## Dependency Audit

No new declared package. Plain Mocha is used only for the evidence-only baseline run. It is a transitive, top-level-hoisted dependency of `@vscode/test-cli` (N4). PASS.

## Macro-Level Architecture Pass

The test seam stays in `src/test/shared`. Production imports the guard statically, one way. The allowlist helper is test-only. PASS.

## Feature Test Coverage Pass

Four FX885 rows and one FX1008 n/a-justified row all carry behavioural descriptors. The new isolation row names its red proof. PASS.

## Infrastructure Alignment Pass

Locked Decisions LD1-LD13 were re-walked:
- LD1, LD4, LD6 and LD9 citations match at 1ce100c4.
- LD13's named files and the bundle path exist or are declared new.
- The `bundleDeps.test.cjs` precedent and the `run-node-tests.cjs` collection rule were verified.
- The `governedCommitSelection.ts` emitters behind the allowlist were verified at `:46`, `:58`, `:99`, `:119`, `:121`, `:131`, `:200` and `:215`.
- The conflict list re-measured at #980 is unaffected by this records-only iteration (same five record files).

No mismatch.

## Filter-Stage Ordering Coherence

`publishApprovedCommit` is unchanged. The destination is verified before the first egress, LD5 runs before the push, and LD5(sha) runs before the PR. No inversion.

## Orphan Detection

| Proposed file | Connection | Status |
|---|---|---|
| `publicationBaselineIsolation.test.cjs` | `test:node` (`run-node-tests.cjs` collects `src/test/**/*.test.cjs`) | Connected |
| `preConsentAllowlist.ts` | imported by the flow suite (F2, F8) | Connected |
| guard, remote and flow suites; fixture | `npm test` glob; plain-Mocha evidence run | Connected |

## Documentation Drift

None.

## Notes (non-blocking; the implement and seal Judges verify them)

- **N1 (F8 red claim misstated).** Plan:249 says the iteration-2 key-only matcher "accepts (a), (b) and (d)". It actually accepts (a), (b) and (c): `filter.other.clean` matches the key pattern. It rejects (d), because `core.hooksPath` was never a stripped key, so the argv begins with `-c` and matches no prefix. No iteration-2 matcher was ever implemented. The implement report must either show this red result by running a scratch key-only matcher, stating which cases are red, or omit the claim. It must not repeat the plan's wording.
- **N2 (destination row).** G15 changes only `remote.origin.pushurl`. With the shim (one bare path mapped to `github.com/acme/repo`), that change is refused by `inspectPushBinding`'s fetch/push identity check whether or not `verifyDestination` compares against the scope. The regression "the scope comparison is dropped" is caught instead by `github-token-egress.test.ts` GRB-12 (origin switched to another repository after consent: no push, no token call), GRB-13 and GRB-14, and by `githubPushBinding.security.test.ts:93` (the HTTPS-to-SSH rewrite is refused). Both files are listed under "keep original intent". The seal Judge must confirm these cases were migrated with a scope, so they fail under that regression rather than passing vacuously through LD1's no-scope refusal.
- **N3 (I1/I2 threat model).** The scans are substring scans for accidental drift. A deliberately obfuscated read, such as a concatenated environment-variable name, is outside their reach. That falls under the plan's same-principal limitation.
- **N4 (Mocha binary).** The baseline run depends on the hoisted transitive `mocha`. The implement report should record the resolved version.
- **N5.** Issue closure stays fenced: #715 is conditional on O1-O3, #476 stays open, #719 is a closed pull request, and the PR body has no closing keywords.

## Process Pattern Advisory

<!-- qor:veto-pattern-advisory -->
No repeated-VETO pattern detected in the last 2 sealed phases.

## Disposition

PASS. The next phase is `/qor-implement` under the plan's Phase 3 order: merge origin/main with the record re-chain first, then Phases 1-2 test-first, then the local gate before the single push. The owner items O1-O3 remain merge-admission conditions. This verdict does not grant them.
