# SESSION SEAL - #723 governed commit publication scope, Phase 7 (plan iteration 10, LD19 Section 4 Razor of governedCommit.ts)

**Date**: 2026-12-10
**Phase**: SUBSTANTIATE (/qor-substantiate, Qor-logic 0.176.1), independent fresh-context Judge
**Session**: `2026-12-10T0440-c9c1ea`
**Risk Grade**: L3
**Plan**: `.failsafe/governance/plans/plan-723-publication-scope.md` iteration 10, sha256 (LF) d42f08c02c4a0e7eca21616d81d698ad2c6cac4a5b7e688a58b85efda0be489e. Records: plan #1182, audit PASS #1183 (`AUDIT-PLAN-iter10.md`, notes N1-N4), implement #1184 (`IMPLEMENTATION-iter10.md`), all branch-local.
**Target**: local branch `work/723-execbit` at 56c08c8da8ba153c72676eb630909f32607c5f64. Phase 7 commits: 979822ff (`cherry-pick -x 87c18f73`), 176edc77 (`cherry-pick -x 3838517d`, conflicts resolved), 71c9c75b (the two label changes), 56c08c8d (implement records). Audit gate commit 2df3e8fc is the pre-implement base.
**Mode**: this Judge wrote none of the plan, audit, implementation or records it verifies. Every claim below was re-run on this host: Windows 11, git 2.55.0.windows.3, Node 22.24.0 (official portable build).
**Oversight**: no human reviewed this gate. The substantiate gate records `human_oversight: override` under the repository owner's second authorization (`OWNER-OVERRIDE-AUTHORIZATION-2.md`, received 2026-12-10T05:32:30Z), which names "#723 corresponding substantiation" of the iteration-10 audit. The authorization is a relayed record, not a signed one, and covers only the oversight field. It does not cover, and was not used for, any technical finding below.

## Verdict: PASS (Reality = Promise, with disclosures)

## Findings

### F1. Scope matches D2 exactly

`git diff 2df3e8fc HEAD --stat` touches 16 files. Outside governance records (`.failsafe/`, `.qor/`, META_LEDGER, GOVERNANCE_INDEX) the changes are exactly these four files.

| File | Change | Plan |
|---|---|---|
| `FailSafe/extension/src/extension/governedCommit.ts` | 331 -> 188 lines (979822ff only) | Phase 7, exactly `87c18f73` |
| `FailSafe/extension/src/extension/governedCommitStaging.ts` | new, 189 lines (979822ff only) | Phase 7, exactly `87c18f73` |
| `docs/architecture/integrations/governed-commit-pr.md` | `3838517d` anchor reconciliation plus the `governedCommitStaging.ts` bullet label | Affected Files, D2 |
| `docs/FEATURE_INDEX.md` | FX885 row: `3838517d`'s row with `M1-M6` restored and the label | Affected Files, D2 |

`git diff 3838517d HEAD` on the two docs files shows exactly two changed lines: the FX885 row (`unadmitted #723 staging refactor)` -> `#723 staging refactor, plan-723 iteration 8)` and `M1-M4` -> `M1-M6` twice) and the contract bullet (`unadmitted #723 staging refactor, not released` -> `#723 staging refactor (plan-723 iteration 8), not released`). `grep -c unadmitted` returns 0 on both files. No test, dependency, workflow, package or allowlist file changed. META_LEDGER changes are append-only. `razor8-equivalence.py` is unchanged since the plan commit (sha256 aef6a9f6..., equal to the plan gate's `equivalence_script_sha256`).

### F2. Equivalence proof E1-E3 reproduced

| Check | Result |
|---|---|
| `git rev-parse HEAD:<path>` and `87c18f73:<path>` | `governedCommit.ts` 32c8deaf0fcc1d24189a7c5cae235754dcfc02e1 and `governedCommitStaging.ts` bf62daf54ab7d7798d37fe9299cde72dc80ed332 at both revisions |
| `python .failsafe/governance/evidence/issue-723/razor8-equivalence.py` | `E1, E2a, E2b, E2c: pass at HEAD`, rc 0 (E2c pinned diff ef2edcef...819c) |
| `razor8-equivalence.py --self-test` | E1 fails 8/8 mutants (A, D, H, I, J, J2, K, K2); E2 fails 8/8; rc 0 |

Audit note N1 is answered: `IMPLEMENTATION-iter10.md` names the two `readApprovedIndex` lines in `verifyManifest` (`governedCommitStaging.ts:170-171`), and they are part of the pinned diff. Note N2 (two E2 blind spots, both caught by E1) is moot because E1 passes.

### F3. Section 4 Razor (AGENTS.md:19), measured by this Judge

TypeScript compiler API from the worktree's `node_modules`: line span of every function-like node, and if/loop/try/switch nesting that does not descend into nested functions (an `else if` is not counted as a deeper level).

| Unit | main 9c70ad92 | HEAD | Limit |
|---|---|---|---|
| `governedCommit.ts` lines | 209 | 188 | 250 |
| `commitPushOpenPr` | 58 lines, nesting 1 | 27 lines, nesting 1 | 40, 3 |
| other `governedCommit.ts` functions | | `bindCommit` 22, `statusPaths` 20 (nesting 2), `defaultGitRunner` 12, `readBeforeCommit` 11 | 40, 3 |
| `governedCommitStaging.ts` | absent | 189 lines; `verifyFile` 35, `selectedPaths` 31, `createBranch` 26, `readApprovedIndex` 25, `verifyScope` 24, `stageFiles` 15, `prepareCommit` 12, `verifyManifest` 9; nesting at most 2 | 250, 40, 3 |

Every function in both files is within 40 lines and nesting 3. D1 is met. `eslint --max-warnings 0` on both modules rc 0. No TODO, stub, `console.log` or new dependency. The new module is imported by `governedCommit.ts`; its back-import is type-only.

### F4. Security invariants of the governed commit flow preserved

Read at HEAD (`governedCommitStaging.ts`, `prepareCommit` and helpers; `governedCommit.ts`, `commitPushOpenPr`). The #715 consent order is intact:
1. path validation and directory refusal (`selectedPaths`), then `status --porcelain` on literal pathspecs;
2. initial-index check `diff --cached --quiet --exit-code --ignore-submodules=none --` before `checkout -b` (`createBranch`), refusing on code 1 and on any other non-zero code;
3. `checkout -b` with no fallback (LD9), then `symbolic-ref` identity check;
4. post-switch index check before `git add` (`stageFiles`);
5. scope guard after `git add` (`verifyScope`: prefix validation, `:(top)` diff with `:(exclude,top,literal)` exclusions);
6. manifest verification (`verifyManifest` -> `readApprovedIndex`, `verifyFile` per approved file: set check, mode check, raw re-hash, filtered-hash check) before the commit;
7. `commitPushOpenPr` then reads HEAD, commits, binds the commit and calls `publishApprovedCommit({ git, cwd, req, deps, sha: bound.sha, commit, prefix })`, the same call as at ff607167 (LD1-LD6 publication guard unchanged).

Every refusal returns before the next Git write, as before. E2b confirms the ordered argv and refusal texts are equal to the pre-image.

### F5. Test gates at HEAD (this Judge, Node 22.24.0)

| Suite | Result |
|---|---|
| `npm run compile` | rc 0 |
| plain Mocha, the nine governed-commit suites (manifest mode, selection, discovery, publication flow, guard, remote, `governedCommit`, `governedCommitFlow`, `governedCommitPreEgress.security`) | 125 passing, 1 pending (M5 on win32), 0 failing. The implement logs `suites-before.txt` and `suites-after.txt` differ only in timings. |
| FX1003 `node --test src/test/docs/integration-contracts.test.cjs` | 91/91 |
| `npm run test:node` | 1476 tests, 1457 pass, 4 fail, 15 skipped: `containmentMatrix.read` and `.write` (exit 3221226505, 0xC0000409, before any test), T13 (g) and LD20 (host pip) |
| `npm test` (Windows tar first on PATH) | default: 6446 passing, 35 pending, 2 failing (integrations/bicameral install-handler "runStep timeout" and "spawn throw": `pip was not found on a trusted path`), census 607/607; architecture-index: 19 passing, census 5/5 |

Every failure is environmental and outside this change: none of the failing suites imports the governed-commit modules, and the same failures are recorded at #1177 and #1184 on this host. `npm test` reproduces seal #1177's 6446 passing / 2 failing; the implementer's two extra voice tar failures came from GNU tar on PATH and do not occur with Windows tar.

### F6. Records

| Check | Result |
|---|---|
| Ledger #1184 | Content hash def4f2b7... recomputed from `IMPLEMENTATION-iter10.md` (LF); chain_hash(def4f2b7..., a1421dbd...) = 04b09146..., as recorded |
| `qor-logic verify-ledger --post-anchor --boundary 382` | post-anchor clean (rc 0) |
| `governance-health --profile skill-entry` | 8/8 OK |
| Intent lock | `intent_lock verify --session 2026-12-10T0440-c9c1ea`: VERIFIED |
| Gate sidecars (`gate_provenance.verify_sidecar`) | plan, audit, audit-iter1, implement, implement-iter1: payload_ok, hmac_ok, key_present |
| Gate oversight | plan `absent`, implement `absent`, audit `override` with `owner_authorization.sha256` 98c0296e..., equal to the committed `OWNER-OVERRIDE-AUTHORIZATION-2.md` (unchanged since 2df3e8fc). Audit gate ts 05:33:24Z is after the authorization (05:32:30Z). |
| Implement gate | `report_content_hash` def4f2b7... = the report; `plan_sha256` d42f08c0... |
| Committed text | The added lines in 2df3e8fc..HEAD have no drive-rooted or user-profile path, account name or e-mail |
| Publication boundary | `publication_boundary_lint --repo-root .`: 754 findings, scope structural (baseline 754) |
| d5dccdf4 | stays excluded, as in the plan, #1184 and the implement gate; not rejected, implemented or resolved |

## Disclosures (non-blocking)

- **D1 (pre-existing, outside scope)**: `governedCommit.ts:117` (`readBeforeCommit`) holds a nested ternary, `... ? preName : unborn ? null : undefined`. It is present on main 9c70ad92 (line 159) since #532 (604788c6) and unchanged by Phase 7, whose E1 binds the blob byte for byte. AGENTS.md Section 4 states line and nesting limits only. Audit #1183's "No nested ternaries" is inaccurate for this file. Replacing it is a separate change for the owner to schedule; it is not a ground here.
- **D2 (from audit #1183 N3)**: `commitPushOpenPr`'s own nesting is 1; the plan's "nesting 2" is the file maximum (`statusPaths`). Both are within 3.
- **D3**: `createBranch` ends with a blank line before its closing brace and returns `undefined` implicitly. Cosmetic; it is part of the owner-tested candidate blob.
- **D4**: M5 has no native run on this host. Its native proof is the exact-head Linux CI job, which runs only after a push this seal does not make. `npm run test:ui` was not run (no UI change).
- The `[UNADMITTED]` subject line of 979822ff is carried by `cherry-pick -x` from 87c18f73 (commit history, not docs text), following the iteration-7 precedent.

## Merge admission

Not merge-admissible. Open items: owner items O1-O4 (d5dccdf4 excluded, not rejected, implemented or resolved), the re-chain of the branch-local entries, exact-head CI including M5 natively, and the Codex P1 4794400635 thread, which this seal does not resolve.

## Disposition

Sealed on local branch `work/723-execbit` at ledger #1185 (from #1184, previous 04b09146). The entry is branch-local and is re-chained with the lane's other branch-local entries. Nothing is pushed, commented on or run in CI.
