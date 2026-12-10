VERDICT: PASS

# AUDIT: plan-723 iteration 13 (answers audit #1190 VETO V1)

**Risk grade**: L3 (GitHub token egress, publication consent and credential snapshot code paths are touched)
**Target**: `.failsafe/governance/plans/plan-723-publication-scope.md` iteration 13 at plan commit 9b134c2b (branch work/723-execbit), sha256 93060e20259851e46e61863db45102e16fc185098059470389e426e34ed26cf8 over the LF blob (verified); candidate `.failsafe/local/723-iter11/candidate.patch` (not committed).
**Session**: `2026-12-10T0824-811214` (PLAN #1191, chained from GATE #1190; chain head dc414e21a2435910b653eaa7e3d3d3908b12b326da69850a55cb00eb5d23c082 verified at the ledger tail)
**Judge**: independent fresh-context /qor-audit tribunal, 2026-12-10. This Judge wrote neither the plan nor audits #1188 and #1190.
**Oversight**: no human reviewed this audit. The gate records `human_oversight: "override"` under `OWNER-OVERRIDE-AUTHORIZATION-5.md` (sha256 5b0bd39689a70bd7ab89c9c87bf9b9482d6a2b5d4b2fb13de6090d2b2a70e887), whose verbatim text names the "#723 plan iteration 13 ... Iteration 13 audit gate". The authorization is not a PASS; the verdict is the Judge's alone.
**Phases 1-7**: sealed; not re-audited.

## What was run (nothing below is marked verified unless it was run or read)

- `git diff a0d9af01..9b134c2b -- <plan>`: exactly four changed lines, the iteration header (plan:3), the N3 clause in the runtime-titles bullet (plan:825), the N1 clause in the E2E coverage gate (plan:851) and D6 (plan:1067). No other line of the plan changed. The rest of the commit adds only records (plan gate, plan-iter13-gate.py, entry-1191-spec.json, ledger #1191, a new GOVERNANCE_INDEX line); no earlier record is edited.
- Plan hash: `git cat-file -p 9b134c2b:<plan> | sha256sum` = 93060e20... (LF, no CR), equal to ledger #1191.
- D6's runtime claim, read in the frozen qor-logic 0.176.1 `qor/scripts/ai_provenance.py`: `_OPERATOR_DECISION_PHASES = {"audit", "substantiate", "validate"}`, and `_validate_human_oversight` raises `ValueError` ("human_oversight must be one of pass/veto/override, not absent") for those phases. The claim is true. Plan and implement phases accept `absent` or `override`.
- Candidate binding: candidate.patch sha256 90575c410ded8081f67e3eba34ce8b21689bf2c08c09eeab01327108dae45e3c and `git patch-id --stable` e940afa14248e537851049ab4e21dc889cb6dc70 (both reproduced). Scratch worktree wt-df5 (HEAD df5c8021 plus candidate): `git diff HEAD | git patch-id --stable` = e940afa1... (same). `git apply --check` of the candidate passes at 9b134c2b; `git diff 553e4b55 9b134c2b -- FailSafe docs/FEATURE_INDEX.md docs/architecture` is empty, so E1' is unaffected by the iteration-12 and iteration-13 commits.
- `npm run compile` in wt-df5, so `out/` is the candidate. Then the three test CI commands exactly as plan:1085-1087 write them (Node 24.19.0; the plan's plan-time runs used 22.24.0; Node 22 is not installed on this machine).
- `razor11-measure.cjs --range 9c70ad92 --revs 9c70ad92,df5c8021,WORKTREE --markdown` in wt-df5 (62 files): output sha256 1ddf41915db0176e9cfde64cc1215bc6f00d972a819f10988a73a78886471b11, byte-identical to the committed `plan-iter11/razor-table-candidate.md`.
- `razor11-equivalence.cjs`: X1 T1 160, T2 17, T3 85, T4 17 inputs, 0 differences; X2 8 files, removed 79, added 127, only-removed 29, only-added 77, difference-set sha256 1dc201ca3bbbfe81c9126189c47d299d707ca229cd8e6d3338fd10db8684748e (reproduced).
- Script hashes: razor11-measure.cjs e1663567..., razor11-equivalence.cjs 8a3dea66..., razor11-test-inventory.cjs d8bf1e2d... (equal the plan).
- `qor-logic scripts plan_iteration_status_lint --plan <plan>`: rc 0.
- `qor-logic verify-ledger --post-anchor --boundary 382`: post-anchor clean; #1191 is the tail.
- Not re-run (candidate unchanged, iteration-12 measurements relied on as the owner permits): the static test inventory, the independent ESLint cross-check, `npm test`, `npm run test:node`, `npm run test:ui`, `test:runner-coverage`, FX1003, the red step, the release-mode E2E gate.

## Re-run test counts versus the plan's claims

| CI command (as written in the plan) | Plan claims | Measured on the candidate at this HEAD |
|---|---|---|
| plain Mocha, the 13 explicitly listed governed-commit files | 127 passing, 1 pending | 127 passing, 1 pending (58 s) |
| plain Mocha, `github-checks/*.test.js` plus `credentialSnapshotSetting.test.js` | 160 passing | 160 passing (9 s) |
| `vscode-test --label default` with the seven `--run` files | 51 passing | 51 passing (34 s), rc 0 |

The qualification evidence of audit #1190 still applies: the candidate is byte-identical, the scripts are unchanged, the counts, the Razor table and X1/X2 reproduce exactly.

## Closure of audit #1190

**V1 (D6 authorization provenance and stale ledger sequence): CLOSED.** The new D6:
- names no specific authorization record or iteration, so it cannot direct a gate to cite an authorization that does not cover it;
- permits `human_oversight: "override"` only when `owner_authorization` cites, by path and sha256, an owner record whose verbatim text names that gate by phase and plan iteration, and states that override means no human reviewed the gate;
- otherwise requires truthful recording and correctly states that the frozen runtime refuses `absent` for audit and substantiate (verified above), so work stops for an owner decision;
- corrects the ledger sequence to PLAN #1191 chained from GATE #1190 (verified at the ledger tail).
This gate satisfies the amended D6: `OWNER-OVERRIDE-AUTHORIZATION-5.md` names "FailSafe PR #723, plan iteration 13 ... Iteration 13 audit gate" verbatim, and is cited by path and sha256.

**N1 wording (plan:851)**: accurate; the plan now says no repository artifact defines step 4 yet and that the installed-host checklist entry is where it is first defined.
**N3 wording (plan:825)**: accurate; the committed host-title evidence is to be the diff regenerated at implement (47 relocated plus 4), consistent with "Unit and suite gates at implement" (plan:857).

## Adversarial re-check of the whole plan

- Every #1188 and #1190 ruling (LD20 minimality, full-range Razor, nested ternaries, behavior preservation, E2E token scope, bootstrapServers.ts one-line change) rests on the unchanged candidate and unchanged plan text outside the four lines; none reopened.
- No new stale reference: the plan no longer cites OWNER-OVERRIDE-AUTHORIZATION-3 or -4 anywhere; the only ledger numbers in the changed lines are #1189, #1190 and #1191, all correct.
- Security, ghost paths, dependencies, orphans: unchanged from #1190 (no candidate change). No security stub, TODO or placeholder.
- Publication boundary: the changed plan lines, this report and the authorization copy contain no drive paths, user-profile paths, account names or e-mail addresses.

## Advisory notes (not VETO grounds)

- **N1.** D6's sentence "the existing override authorizations name only gates of iterations 11 and 12" was true at the plan commit (17:23:47Z); authorization 5 was received at 18:16:14Z. It does not contradict the operative rule, which authorization 5 satisfies. Seal and PR text should cite authorization 5, not this sentence.
- **N2.** Authorization 5 covers the iteration-13 audit and seal (substantiation) gates only. The implement gate is not covered and records `absent` truthfully (permitted for the implement phase). Authorization 5 does not cover any later plan iteration.
- **N3.** wt-df5's working diff equals the candidate by patch id, not byte for byte: the only byte differences are the `governed-commit-pr.md` index line and hunk offsets, because the patch's preimage is blob e67b285e (the plan-commit and 9b134c2b version, with the O3 paragraph) while df5c8021 has 2f9db696. This is the known O3 offset (#1188); the content change is identical.
- **N4.** The plan's plan-time Node is 22.24.0; this audit used 24.19.0 with identical counts. Record the Node version at implement.
- **N5 (carried).** #1190 N2 (PENDING must not be dropped), N5 (line-level disclosure of the inherited `integration-contracts.test.cjs`, `bootstrapServers.ts` and `sendGitHubRequest` violations) and N6 (owner correction question on "all five nested ternaries") carry forward to implement, seal and the PR text.

## Disposition

PASS. The plan's single prior ground is closed, the only plan changes are the declared four lines, D6 is correct and truthful, and the candidate (sha256 90575c41, patch id e940afa1) and its qualification evidence reproduce at this HEAD. Next: implement exactly the candidate under Phase 8, with the implement gate recorded truthfully and the seal gate under authorization 5.
