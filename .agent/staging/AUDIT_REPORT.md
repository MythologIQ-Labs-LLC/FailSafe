# AUDIT REPORT

**Date**: 2026-11-30T19:20:00Z
**Phase**: GATE
**Target**: `.failsafe/governance/plans/plan-v610-463-embedded-governance.md` (iteration 10, sha256 2064c748609474bc6891bc106893856a1e42bfaf24da6db3bd60dde23b90cc3f, equal to `plan-iter10.json` plan_sha256)
**Session**: `2026-11-26T0731-e7a823` (passed explicitly; `.qor/session/current` untouched)
**Baseline**: main 938ed119; branch HEAD ee1c681f (plan bytes unchanged since dfbe48f5)
**Risk Grade**: L3
**Mode**: Option B, fresh-context independent Judge (audit_risk_score: option_b_required, high-citation-surface); solo, codex-plugin shortfall emitted
**Prior**: iteration 9 VETO V61-V63, notes N91-N95, Entry #1034, Shadow Genome #372

## Verdict: VETO

## Step 0 results

- Prior plan artifact `plan-iter10.json`: found, valid. Unchanged-plan short-circuit: not taken (new hash). Cycle-count and session-total escalators: no record (owner override 2c8a58bf stands).
- `plan_iteration_status_lint`: exit 0. `prompt_injection_canaries`: exit 0 (four known `<script` code-span WARNs in `docs/META_LEDGER.md`). `plan_test_lint`: exit 0. Version applicability: not evaluable (no `pyproject.toml`; this program releases nothing, owner decision 9).
- Security / OWASP: no credential, stub or fail-open introduced by iteration 10 except the findings below.

## Measurement method

qor-logic 0.176.1 (host interpreter, `python -I -B`), on copies of the PR-1 fixtures (`scripts/embedded-runtime/fixtures/workspace`, `META_LEDGER.altered.md`) in a scratch directory outside the repository with no `.qorlogic/` on any ancestor (checked). Additional fixtures built from the intact fixture: a three-entry chain whose entry 2 content hash is altered (entries 1 and 3 verify), placed (a) in a workspace with no `.qorlogic/` under a parent directory whose `.qorlogic/config.json` declares `ledger.post_anchor_boundary` 3, and (b) in a workspace declaring 2. SDK: `FailSafe/extension/node_modules/@modelcontextprotocol/sdk` 1.32.0, `dist/cjs`.

### LD33 witness table (measured exit / output -> LD33 rule)

| Case | Measured | LD33 result | Correct |
|---|---|---|---|
| gh intact | exit 0, all 8 findings `ok` | ALLOW | yes |
| gh altered | exit 2, ledger `damaged` | BLOCK | yes |
| `qor-logic governance-health --format json` | exit 2 `usage:` | ERROR | yes |
| gh altered + ws declaration 999 | exit 0, `overall` ok, ledger reason `passes health checks (disclosed pre-anchor residuals tolerated; post-anchor band clean)` | "ALLOW only under the boundary rule" (no input defined) | see V70 |
| gh empty ledger | exit 2, `damaged` `file is empty` | BLOCK | yes |
| vl intact, no declaration | exit 0, OK #1, OK #2, `post-anchor clean (boundary=#2)` | ALLOW (auto, B = highest OK) | yes |
| vl altered, no declaration | exit 1, `FAIL post-anchor: no boundary declared...` + indented FAIL/BREAK | BLOCK | yes |
| vl altered, ws declaration 1 | exit 1, `post-anchor DIRTY (boundary=#1; 2 post-boundary failures)` | BLOCK | yes |
| vl altered, ws declaration 999 (and `--boundary 999`) | exit 0, OK #1, DISCLOSED #2, clean (boundary=#999) | ERROR (no OK above D) | yes |
| vl intact, ws declaration 1 | exit 0, clean (boundary=#1) | ALLOW (OK #2 > 1) | yes |
| vl intact, ws declaration 2 | exit 0, clean (boundary=#2) | ERROR (covering) | yes |
| vl empty ledger | exit 0, only `post-anchor clean (boundary=#0)` | ERROR | yes |
| vl 3-entry, entry 2 altered, no declarations | exit 1 refusal | BLOCK | yes |
| vl 3-entry, entry 2 altered, **ancestor** declaration 3, none in ws | exit 0, `OK Entry #1`, `DISCLOSED_PRE_ANCHOR Entry #2`, `OK Entry #3`, `post-anchor clean (boundary=#3)` | **ALLOW** (no ws declaration, B 3 = highest OK 3) | **no: V69** |
| gh same workspace (repo_root ignores ancestors) | exit 2 `damaged` | BLOCK | disagrees with vl |
| vl 3-entry altered, ws declaration 2 | exit 0, OK #3, clean (boundary=#2) | ALLOW (declared residual) | consistent with qor-logic semantics (N115) |

Additional measured fact: `OK Entry #n: chain hash verified (post-anchor)` is printed for entries at or below the boundary (OK #1 under boundary 999 and 3), so an `OK Entry` line does not mean "above the boundary".

## Findings (grounds)

### V69 (L3, infrastructure-mismatch): an ancestor's boundary declaration yields a false ALLOW on a damaged ledger

LD33's auto case accepts "no declaration and `B` equals the highest `OK Entry` number". `_declared_boundary` (`ledger_hash.py:687-718`) searches ancestors of the ledger when no `repo_root` is passed, and the CLI prints `OK Entry` for pre-boundary entries. Measured: a workspace without `.qorlogic/`, whose parent declares 3, with entry 2 altered, exits 0 with `OK Entry #3` and `post-anchor clean (boundary=#3)`, so LD33 maps it to ALLOW. LD33 and T4.23 claim an ancestor declaration is ERROR ("an output boundary that differs from the workspace declaration"), but the rule only catches it when B differs from the highest OK entry. `governance-health` on the same workspace is BLOCK (exit 2), so the two capabilities disagree. A FailSafe workspace nested in a repository whose root holds `.qorlogic/` reaches this case.
**Remediation**: in the auto case also require zero `DISCLOSED_PRE_ANCHOR` lines (auto detection runs only on a strictly clean ledger, `ledger_hash.py:869-881`), or pass `--boundary` with FailSafe's own reading of the workspace value, or refuse any ancestor `.qorlogic/` between the workspace and the root. Add this captured case to T4.23.

### V70 (L3, specification-drift): the governance-health disclosed-reason rule has no defined input

LD33: a ledger finding with the disclosed-residuals reason "is ALLOW only under the boundary rule below". That rule's inputs (`B`, `OK Entry` lines) are `verify-ledger` stdout, and `governance-health --format json` emits neither. Measured: altered ledger plus declaration 999 gives exit 0, `overall` ok, every finding `ok`. LD33, Phase 4 and the `embeddedQorProvider.ts` entry never say how the provider decides. T4.23's case ("a workspace declaration covering every entry -> ERROR") needs the ledger's entry numbers, and no source for them is named.
**Remediation**: state the mechanism, for example map the disclosed reason to ERROR, or run the `ledger-verify` invocation and apply its rule, naming the second spawn. T4.23 then uses the captured pair.

### V71 (L3, specification-drift): the implementing file's specification contradicts LD33 (V62 residual)

Phase 4 Affected Files, line 402, `embeddedQorProvider.ts`: "exit 0 -> `ALLOW`, the documented decision exits -> `BLOCK`, a Code Integrity block -> `UNAVAILABLE`, any other exit or spawn failure -> `ERROR`". This classifies on the exit code with no witness (V54/V61), and it sends spawn `EACCES`/`EPERM`/`UNKNOWN` to `ERROR`, not `UNAVAILABLE` `embedded-runtime-launch-refused`. The V62 places that were named (T2.10 line 360, T4.23 line 468, inventory line 580, panel line 349) are fixed.
**Remediation**: restate line 402 from LD33: witness-gated ALLOW and BLOCK, both UNAVAILABLE reasons, and ERROR for everything else.

### V72 (specification-drift): Q1's "no Python" VM is the evidence VM that PR-1 iteration 17 fills with Python

Q1 (line 487) runs "on a Windows machine with no Python and no qor-logic (the offline Hyper-V qualification VM)". Line 471 binds the Phase 4 real-runtime evidence to "the offline Hyper-V qualification VM of Q1". PR-1 iteration 17 LD21 and decision 16 make `failsafe-qual` "the only VM this evidence runs on". It is a copy of the source VM's `toolchains` checkpoint, whose recorded toolchain includes Python 3.11.9, and LD21 stages "Python 3.11 with pip" into it. Its `failsafe-baseline` checkpoint is taken after the toolchain, so no state of that VM has no Python. The program plan never records decision 16 or names `failsafe-qual`.
**Remediation**: name the VMs. Either Q1 uses a separate clean VM (new decision, or this plan's choice stated as such), or Q1's precondition changes with the reason. The Phase 2-4 evidence clauses cite `failsafe-qual` per PR-1 LD21 and decision 16, decoupled from Q1.

### V73 (L3, HALLUCINATION): N93 claims no registration request inside a governed call; SDK 1.32.0 sends one

LD28/N93: `invalidateCredentials` is a no-op and `saveClientInformation` throws outside activation, "so no registration request ... happens inside a governed call". In `auth.js`, `issuer = String(authorizationServerUrl)` (`:287`) comes from discovery. `discardIfIssuerMismatch` (`:304`, `:189-197`) drops stored client information stamped for a different authorization server URL. With `saveClientInformation` defined and `redirectUrl` set (`canRegisterAgain`, `:305`), the SDK calls `registerClient` (`:342`), which sends the registration POST, before `saveClientInformation` (`:349`) throws. The in-call 401 path reaches this (`streamableHttp.js:339-345`). The discovery cache is in memory only, so the first call after a restart re-discovers. The LD29 registration row restricts origin, fields and scope, not the activation window. The scope pin limits the effect, but the plan's absolute statement is false.
**Remediation**: the adapter refuses the registration POST outside an activation window (`qortara-reauthorization-required`, before the socket opens), with a T4.25 case for an issuer-mismatched stored client in a governed call. Alternatively, correct N93 to the measured behaviour and justify the egress.

## Confirmed (not grounds)

- **V61 closed in its own terms**: both invocations run as specified, and the grammar, exits, boundary source, the empty ledger and the 999 case all reproduce (table). V69 and V70 are new.
- **V62**: closed at T2.10, T4.23, inventory row 580 and panel line 349. Residual at line 402 is V71.
- **V63 closed**: decision 15 (line 160) is "an owner-accepted proposal ... not a quotation", which matches PR-1 iteration 17 decision 15. Decision 14 (line 159) is "quoted in the PR-1 plan" and states that the Phases 2-5 extension is this plan's own choice. LD23 and the D4 and CI lines say "this plan's evidence-host choice applying PR-1 decision 14". Line 105 is iteration-9 history.
- **N91** (`streamableHttp.js:321`, `:352`, `:379`), **N92** (`auth.js:988`), **N94** and **N95** (`finishAuth` `:283`, not a Transport member) reproduce. **N93** is V73.
- **Cross-check**: LD33 x LD12 and LD33 x LD31 hold. "No workspace declaration can produce ALLOW without a verified entry above it" holds for workspace declarations but fails for ancestor ones (V69).

## Notes

- N114: a JSON `true` boundary is the integer 1 to the CLI (`isinstance(True, int)`), but JS reads it as non-integer and treats it as no declaration. `999.0` goes the other way. Measured reasoning: every such divergence reaches ERROR under the B = D rule or the auto rule, once V69 is fixed. State the type rule.
- N115: a workspace declaration below a broken entry (declaration 2, entry 2 altered, entry 3 OK) is ALLOW for both capabilities (measured). This is qor-logic's declared-residual semantics. Record it as a limitation in the decision evidence.
- N116: LD33 runs `ledger-verify` "through the embedded launcher", while line 402 runs both commands "through `embeddedArgv`" (interpreter `-I -B`). Pick one.
- N117: the SDK wraps `_fetchWithInit` with `fetchLeavingRedirects` (`streamableHttp.js:41`) and the POST with `fetchWithinOrigin` (`:325`). This is consistent with the LD27 3xx throw; cite it when LD27 is next touched.

## Required next action

Governor: amend the plan for V69-V73 (plan text), then re-run /qor-audit as iteration 11. /qor-implement is not authorized for Phases 2-5.
