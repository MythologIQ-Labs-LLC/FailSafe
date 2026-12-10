VERDICT: VETO

# AUDIT: plan-723 iteration 12 (answers audit #1188 VETO V1-V3)

**Risk grade**: L3 (GitHub token egress, publication consent and credential snapshot code paths are touched)
**Target**: `.failsafe/governance/plans/plan-723-publication-scope.md` iteration 12 at plan commit a0d9af01 (branch work/723-execbit), sha256 6c09d5fb98e7ad5b77d379e43a45435a078a909d232d4648c08a79b8e8be15ed (verified); `docs/ARCHITECTURE_PLAN.md` item 4; candidate `.failsafe/local/723-iter11/candidate.patch` (not committed).
**Session**: `2026-12-10T0824-811214` (PLAN #1189, chained from GATE #1188; chain head 588a11b22b0bbf782ba6ebc5d46ffe3fcc5cb9d2cd62d7848d4cd0736236ede8 verified at the ledger tail)
**Judge**: independent fresh-context /qor-audit tribunal, 2026-12-10. This Judge wrote neither the plan nor audit #1188.
**Oversight**: no human reviewed this audit. The gate records `human_oversight: "override"` under `OWNER-OVERRIDE-AUTHORIZATION-4.md` (sha256 1d95dd2b38c5382655d7bc0c7d79a739f60013af1c1e9ff6e42364a1a92877c7), which names the "#723 iteration-12 audit gate". The verdict is the Judge's alone.
**Phases 1-7**: sealed; not re-audited except where Phase 8 interacts.

## What was run (nothing below is marked verified unless it was run or read)

- `git diff ea4d1622 a0d9af01` (plan, `docs/ARCHITECTURE_PLAN.md`, `OWNER-E2E-TOKEN-AUTHORIZATION.md`, gate and ledger files). The plan diff is the header plus five hunks: V3 After text and minimality claim; N3; N7; N4 and the 160 count; the E2E section; D5; the CI Commands block. `docs/ARCHITECTURE_PLAN.md` changes one sentence only.
- Hashes: plan 6c09d5fb... (verified); `OWNER-E2E-TOKEN-AUTHORIZATION.md` 2ef061a4881186633e9ed30e55c53705146154df9f597d36e45af94a15bc91b8 (verified); razor11-measure.cjs e1663567..., razor11-equivalence.cjs 8a3dea66..., razor11-test-inventory.cjs d8bf1e2d... (all equal the plan).
- Candidate binding: candidate.patch sha256 90575c410ded8081f67e3eba34ce8b21689bf2c08c09eeab01327108dae45e3c; `git patch-id --stable` e940afa14248e537851049ab4e21dc889cb6dc70. The scratch worktree (df5c8021 plus candidate) gives `git diff HEAD | git patch-id --stable` = e940afa1... Byte-identical to what audit #1188 reviewed.
- `npx tsc -p ./` in the scratch worktree (rc 0), so `out/` is the candidate.
- All three test CI commands run exactly as written in the plan, on the candidate (Node 24.19.0; the plan's plan-time runs used 22.24.0).
- `razor11-measure.cjs --range 9c70ad92 --revs 9c70ad92,df5c8021,WORKTREE --markdown` over the full PR range (merge base 9c70ad92 = origin/main tip; 62 product code files).
- Independent cross-check, not the plan's script: ESLint 8.57.1 core rules `no-nested-ternary`, `max-depth 3`, `max-lines 250`, `max-lines-per-function 40 (skip blank and comment lines)` over the same 62 files on the candidate.
- `razor11-equivalence.cjs` (X1, X2) and `razor11-test-inventory.cjs` with both file lists from `plan-iter11/test-inventory-files.txt`.
- `git diff 9c70ad92 -- bootstrapServers.ts`, `-- integration-contracts.test.cjs`, `-- github-checks-client.ts` on the candidate.
- Read of `check-e2e-coverage.cjs` token policy (B-B199-5), the admission findings, OWNER-OVERRIDE-AUTHORIZATION-3 and -4, the owner interpretation quoted at plan LD20.
- `qor-logic scripts plan_iteration_status_lint` on the plan: rc 0 (audit-ready).
- `qor-logic verify-ledger --post-anchor --boundary 382`: post-anchor clean; #1189 is the tail; file is CRLF.
- Not run: `npm test`, `npm run test:node`, `npm run test:ui`, `test:runner-coverage`, FX1003, the red step, the release-mode E2E gate (it cannot pass before the implement commit carries the token). The version-applicability pass could not run (`version_applicability.validate` requires a `pyproject.toml` this repository does not have).

## Re-run test counts versus the plan's claims

| CI command (as written in the plan) | Plan claims | Measured on the candidate |
|---|---|---|
| plain Mocha, the 13 explicitly listed governed-commit files | 127 passing, 1 pending | 127 passing, 1 pending (60 s) |
| plain Mocha, `github-checks/*.test.js` plus `credentialSnapshotSetting.test.js` | 160 passing | 160 passing (9 s) |
| `vscode-test --label default` with the seven `--run` files | 51 passing | 51 passing (39 s), rc 0 |

The 160 correction is accepted: audit #1188's 169 was measured over a wider set than the command lists. The 51 correction answers #1188 N4.

## Closure of audit #1188

**V1 (CI glob includes host suites): CLOSED.** The plain-Mocha command now lists the 13 files #1188 named, exactly. Of the 16 `out/test/extension/governedCommit*.test.js` files, the three omitted (Link, IndexGuard, Scope) are the host suites, and all three are in the vscode-test command. The `github-checks/*.test.js` glob loads no `vscode` module (the run completes, 160 passing). Counts match.

**V2 (no owner record for the E2E token): CLOSED.** `OWNER-E2E-TOKEN-AUTHORIZATION.md` quotes three owner messages verbatim, with provenance stated honestly (relayed, not signed). Messages 1 and 2 authorize the path-scoped token for `bootstrapServers.ts` under B-B199-5 and are not iteration-bound; message 3 carries it into iteration 11; the extension to iteration 12 rests on messages 1 and 2 plus the coordinator's relayed direction, and the record says so. The policy exists: `check-e2e-coverage.cjs:12-16` (path-scoped tokens; legacy unscoped tokens grant nothing). The owner's conditions are bound in the plan's E2E section (plan:851) and D5 (plan:1066):
- scope: modal consent-dialog change only. Verified: the complete 9c70ad92..candidate diff of `bootstrapServers.ts` is one line, `showInformationMessage(msg, "Yes", "No")` to `showWarningMessage(msg, { modal: true }, "Yes", "No")`, now at line 70, which the token text cites;
- re-verification at implement and seal; step 4 PENDING until performed; manual testing never reported as coverage.

**V3 (closing sentence not the owner's line): CLOSED.** `docs/ARCHITECTURE_PLAN.md:107` now ends "This is not a blanket exemption from architectural standards.", byte-equal to the last line of the owner's interpretation quoted at plan LD20 ("This is not a blanket exemption from architectural standards."). The plan's After text is identical. The minimality claim is corrected. No other word of item 4 changed (one-line diff). The four limits in the first sentence are unchanged; `AGENTS.md` is untouched in the range.

## Carried rulings, re-measured (candidate unchanged, so #1188 R2-R4 were re-checked, not assumed)

- **Full-range Razor (62 files).** The plan's script reproduces the classification table cell for cell (`publishAdvisory` 44/2, 61/2, 10/1; `createPullRequest` 42/3, 43/3, 31/1; `pr-linkage-audit.ts` 262, 266, 233 and `runLinkageAudit` 56/3, 60/3, 37/2; the four test files and `createApprovalFixture`; T5 removed). The independent ESLint pass agrees: outside test-registration containers (each hit read and confirmed to be a `suite(` callback), the only violations on the candidate are
  - `bootstrapServers.ts`: file 527 lines, `bootstrapServers` 277 lines (unchanged from main; the PR's change is the one modal line);
  - `github-checks-client.ts` `sendGitHubRequest` (45 by ESLint, 46 effective by the plan's script) and its request arrow (41): unchanged from main;
  - `integration-contracts.test.cjs`: 1875 lines, fourteen over-limit functions, max-depth hits at lines 115-1835, and nested ternaries at 676, 677, 678, 824 and 1160. Against 9c70ad92 the candidate's change to this file is exactly one line (the NAMED_HITS path entry `governedCommit.ts` to `governedCommitPublication.ts`).
  No new file or function exceeds a limit; nothing compliant became non-compliant; no violation increased; every worsened unit is compliant.
- **Nested ternaries.** 0 in every TypeScript file of the range. The four production ternaries of the admission findings (`governedCommit.ts`, `credentialGates.ts`, `pr-linkage-audit.ts`, `shield-check-publish.ts`) and T5 (`governedCommitLink.test.ts`) are removed. The five in `integration-contracts.test.cjs` are byte-identical to main, in a file the PR changes by one required line, and fall under "unchanged inherited violations are disclosed, not refactored". #1188 R2 stands, with N5 (disclosure by line at seal).
- **Behavior preservation.** X1: T1 160, T2 17, T3 85, T4 17 inputs, 0 differences. X2: 8 files changed, removed 79, added 127, only-removed 29, only-added 77, difference-set sha256 1dc201ca3bbbfe81c9126189c47d299d707ca229cd8e6d3338fd10db8684748e (reproduced). Static inventory: 426 lines before and after, sha256 42c8d9af... and 262bb1cf... (both reproduced), diff exactly the T5 line.
- **No moved or duplicated complexity; no `bootstrapServers.ts` refactor.** Confirmed by the table and the one-line `bootstrapServers.ts` diff.

## VETO ground

**V1. specification-drift / governance provenance (plan text). Location: plan:1067, D6.**

D6 reads: "plan gate, audit gate and seal gate for session 2026-12-10T0824-811214; audit and substantiate gates cite `OWNER-OVERRIDE-AUTHORIZATION-3.md` by path and sha256; ... ledger PLAN #1187 chained from #1186, then audit, implement and seal entries."

- `OWNER-OVERRIDE-AUTHORIZATION-3.md` covers only the iteration-11 audit and substantiation gates. Its own text: "It covers no other iteration. If iteration 11 is vetoed, a later iteration's gates are not covered." Iteration 11 was vetoed (#1188).
- The plan's own ledger entry #1189 states "OWNER-OVERRIDE-AUTHORIZATION-3 does not cover iteration-12 gates", and audit #1188 N10 said the same. Iteration 12 nevertheless left D6 unchanged, so the plan's binding Definition of Done directs the iteration-12 audit and substantiate gates to record `human_oversight: "override"` under an authorization that does not cover them.
- This is not hypothetical: D6 governs the gate this audit writes. Complying with D6 literally would make this gate's `owner_authorization` false. This gate cites authorization 4 instead, which contradicts the plan it audits. The substantiate gate would face the same choice: write false provenance, or deviate from the audited plan, which the owner's directive ("Implement the audited candidate without discretionary changes"; "Preserve ... authorization provenance"; "evidence integrity ... remain[s] binding") does not allow.
- The ledger numbers in D6 are also stale: the iteration-12 PLAN entry is #1189, chained from #1188, not #1187 from #1186.

Remedy (plan text only; no candidate, measurement or evidence change):
- amend D6 so that each override gate cites, by path and sha256, an owner authorization whose text names that gate, and records `human_oversight` truthfully otherwise. State that authorization 3 covered only the vetoed iteration-11 gates and that override means no human reviewed the gate.
- Caution: `OWNER-OVERRIDE-AUTHORIZATION-4.md` (sha256 1d95dd2b...) names the "#723 iteration-12 audit gate" and "iteration-12 substantiation gate". If the amended plan is numbered iteration 13, authorization 4 read literally does not name its audit or substantiation gates, and D6 must not repeat this defect by citing it for them. Either obtain an owner authorization that names the iteration-13 gates (or the #723 cycle's remaining gates), or have D6 require `human_oversight` recorded as it truly is. That choice is the owner's; this audit does not extend authorization 4.
- correct the ledger sequence in D6 (PLAN #1189 chained from GATE #1188, this GATE #1190, then the next plan, audit, implement and seal entries);
- make no other change. V1-V3 of #1188 and every ruling above carry forward if the candidate and measurements are unchanged.

## Advisory notes (for implement and seal; not VETO grounds)

- **N1.** "Installed-host acceptance step 4" is named by the owner and the plan, but no in-repository artifact defines it. At implement, create the checklist entry with the evidence template: modal warning dialog shown, "Yes" proceeds, "No" and Escape decline with nothing published, recorded on the installed VSIX. Record it PENDING.
- **N2.** The token reason says "covered by installed-host acceptance step 4, PENDING", and plan:851 says the checklist "records step 4 as the coverage". Both are honest only because PENDING is attached. No implement, seal or PR text may drop PENDING or call the modal covered before step 4 is performed.
- **N3.** `plan-iter11/titles-host.diff` still lists the plain-Mocha snapshot test as a host addition (the plan acknowledges this at plan:825). Regenerate the host title evidence at implement so the committed evidence matches the 47 + 4 = 51 the command produces.
- **N4.** The plan's plan-time runs used Node 22.24.0; this audit used Node 24.19.0 with identical counts. Record the Node version used at implement.
- **N5 (carried from #1188).** The seal and PR description must disclose by line the five nested ternaries, fourteen over-limit functions and file length of `integration-contracts.test.cjs`, plus `bootstrapServers.ts` and the `sendGitHubRequest` pair, and must not call the range free of nested ternaries without that qualification. #1188 N1, N2, N6, N8 and N9 also carry forward.
- **N6.** The owner's verbatim "Option 2" text that says "all five nested ternaries" is not in the repository; the identification of the five (four production plus T5) rests on the plan, audit #1188 R2 and the coordinator's relay. It is consistent with the owner's separate "do not refactor ... other unchanged inherited violations" and with LD20 clause 5. If the owner meant the five in `integration-contracts.test.cjs`, that is an owner correction, not a Judge finding.

## Normal passes

- Security: no check, consent point, host binding, token placement or error text is removed or reordered (re-checked through X1/X2 and the unchanged candidate). No security stub, TODO or placeholder in the candidate's production hunks.
- Ghost paths: none. Dependencies: none added. Orphans: none (every new module is imported by production code and its test).
- Razor: passes under LD20 as ruled above.
- Test adequacy: the three CI commands run as written and match the plan's counts.
- Publication boundary: this report and the evidence copy contain no drive paths, user-profile paths, account names or e-mail addresses; ASCII only.
- Merkle: post-anchor clean at boundary 382; tail #1189 chain 588a11b2... matches the expected previous hash.

## Disposition

VETO, one plan-text ground (D6 authorization provenance and ledger sequence). The candidate code passes every technical check this audit ran. Required next action: Governor amends D6 only, as above, in plan iteration 13, then re-runs /qor-audit. Shadow Genome category: SPECIFICATION_DRIFT (Failure Entry #429).
