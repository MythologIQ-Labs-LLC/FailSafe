# SESSION SEAL - #723 governed commit publication scope, Phase 6 (plan iteration 7, LD18 owner execute bit)

**Date**: 2026-12-10
**Phase**: SUBSTANTIATE (/qor-substantiate, Qor-logic 0.176.1), independent fresh-context Judge
**Session**: `2026-12-09T2337-54a5f8`
**Risk Grade**: L3
**Plan**: `.failsafe/governance/plans/plan-723-publication-scope.md` iteration 7, sha256 (LF) b58ddd635dbc3f005ce09bae8afb6a49ad069fbded480c2797cd9747dd856153. Records: plan #1149, audit PASS #1150, oversight correction #1151, implement #1152 (all branch-local).
**Target**: local branch `work/723-execbit` at 4668dc0fc28f39694dacd180225288c4b6aada7e. Sealed PR #723 head 0c335c925a4d7d2ce418f9458a17d7e4e6a2e620 (seal #1148) is its ancestor.
**Mode**: this Judge wrote none of the plan, audit, correction, implementation or records it verifies. Every claim below was re-run on this host: Windows 11, git 2.55.0.windows.3, Node 22.24.0 (official portable build; `node` 24.19.0 on PATH used only for the containmentMatrix comparison).
**Oversight**: no human reviewed this gate. The substantiate gate records `human_oversight: override` under the repository owner's authorization for this gate only (`OWNER-OVERRIDE-AUTHORIZATION.md`, received 2026-12-10T00:47:29Z). The authorization covers only the oversight field. It does not cover, and was not used for, any technical finding below.

## Verdict: PASS (Reality = Promise, with disclosures)

## Findings

### F1. Scope matches the plan exactly

`git diff 0c335c92 HEAD --stat` touches 36 files. Outside governance records (`.failsafe/`, `.qor/`, `.agent/staging/`, META_LEDGER, GOVERNANCE_INDEX) the changes are exactly these four files.

| File | Change | Plan |
|---|---|---|
| `FailSafe/extension/src/extension/governedCommitSelectionFiles.ts` | one line, 136: `info.mode & 0o111` -> `info.mode & 0o100` | LD18; equal to a1105538's diff |
| `FailSafe/extension/src/test/extension/governedCommitManifestMode.realGit.test.ts` | +54: M5 (lines 136-163) and M6 (lines 165-188) only | Phase 6 Unit Tests |
| `docs/architecture/integrations/governed-commit-pr.md` | line 137, word diff `{+owner execute+}` only | Affected Files |
| `docs/FEATURE_INDEX.md` | FX885 row, word diff `(M1-M4)` -> `(M1-M6)` and `M1-M4).` -> `M1-M6).` only | Affected Files |

No dependency, workflow, package or allowlist file changed. META_LEDGER changes are append-only (no removed line).

### F2. Re-applied blobs equal the reverted originals

`git rev-parse <rev>:<path>`:

| Path | HEAD and 8ad30e41 | Original | Baseline 0c335c92 and revert 414a2177 |
|---|---|---|---|
| governedCommitSelectionFiles.ts | 62232cab | e93f0053, b5b0576d and staging a1105538: 62232cab | 04023201 |
| governedCommitManifestMode.realGit.test.ts | fe4f2924 | e93f0053, e9955ac0: fe4f2924 | fa63bcc2 |
| FEATURE_INDEX.md | 49ebc545 | e93f0053: 49ebc545 | 4de807b3 |
| governed-commit-pr.md | f1ffe420 | e93f0053: f1ffe420 | 0e28a609 |

M5 is unchanged from staging: the test blob at d5493aeb, ea4a7b2f and 4023f132 is 78a75fd8 in each, and 4023f132's parent has the baseline blob fa63bcc2. The source at 1ea3e790 (the red point) is the baseline blob 04023201. d5493aeb and ed258038 carry `cherry picked from` lines for 4023f132 and a1105538.

### F3. Red and green reproduced by this Judge

From `FailSafe/extension`, `npm run compile`, then `npx mocha --ui tdd --timeout 60000 out/test/extension/governedCommitManifestMode.realGit.test.js`.

| Source | Result |
|---|---|
| HEAD with line 136 reverted to `0o111` (uncommitted; `git diff --quiet 0c335c92 -- FailSafe/extension/src/extension` true) | M1-M4 pass, M5 pending (win32), **M6 fails at `645`: approved `100755`, expected `100644`**; exit 1 |
| Mutation control, `0o000` (execute bit ignored) | M6 fails at `744`; exit 1. The 0744/0700 controls catch an always-100644 rule. |
| HEAD (`0o100`), restored with `git checkout` | M1-M4 and M6 pass, M5 pending; exit 0 |

On win32 Node's lstat reports no execute bit for a regular file, so red at 645 also proves that the injected permission bits reach `resolveApprovedMode`. Git's staging rule (`ce_permissions`: 0755 iff the owner execute bit, else 0644) matches LD18.

### F4. Test gates at HEAD (this Judge, Node 22.24.0)

| Suite | Result |
|---|---|
| Governed-commit real-Git suites (manifest mode, selection, discovery, publication flow, guard, remote; plain Mocha) | 64 passing, 1 pending (M5), 0 failing |
| `governedCommit`, `governedCommitFlow`, `governedCommitPreEgress.security` (plain Mocha) | 26, 11, 24 passing (`governedCommitLink` needs the extension host; it ran under `npm test`) |
| `npm test` (vscode-test 1.122.1; includes build:package) | default: 6446 passing, 35 pending, 2 failing, census 607/607; architecture-index: 19 passing, census 5/5. M1-M4 and M6 pass in the host, M5 pending. |
| `npm run test:node` | 1476 tests, 1457 pass, 4 fail, 15 skipped (the same counts and the same four failures as `IMPLEMENTATION-iter7.md`) |
| `npm run test:ui` | 264 passed, 4 skipped, 0 failed |
| FX1003 `node --test src/test/docs/integration-contracts.test.cjs` | 91/91 |
| `npm run test:citation-parity` | rc 0 |
| `eslint --max-warnings 0` on the two touched TypeScript files | rc 0 |

### F5. Every failure is environmental and independent of this change

The only FailSafe/ difference from 0c335c92 is the one expression and the M5/M6 tests. `governedCommitSelectionFiles.ts` is imported only by `governedCommitSelection.ts`, which only the governed-commit modules import. None of the failing suites reaches them.
- `containmentMatrix.read.test.cjs` and `.write.test.cjs`: under Node 22.24.0 the test process exits 3221226505 (0xC0000409) before reporting a test. The read file under `node` 24.19.0 gives 54 tests, 47 pass, 0 fail, 7 skipped. `src/qorlogic` and `src/test/qorlogic` are unchanged since 0c335c92.
- T13 (g) and LD20: `checkState` returns `pipAvailable: false`. The host's `pip` and `pip3` shims fail with "Permission denied" from the shell. T13's inputs are byte-identical to the baseline.
- vscode-test `integrations/bicameral install-handler` "runStep timeout" and "spawn throw": both stop at `pip was not found on a trusted path` before the asserted spawn path. This is the same host pip condition. `install-handler.ts` imports only Node built-ins, `install-detector`, `trustedExecutable` and types.

The seal at 0c335c92 (#1148, 2026-12-04, Node 24) recorded 0 failures for test:node and npm test. These failures come from the host and Node version, not from the code.

### F6. Section 4 Razor

`governedCommitSelectionFiles.ts` stays at 155 lines, and no function grows. The test file is 189 lines (plan cap 200). M5 is 28 lines and M6 is 24 (cap 40). There are no nested ternaries, no stubs, no TODOs and no new dependency.

### F7. Records

| Check | Result |
|---|---|
| Ledger #1149-#1152 | Content hashes recomputed from the committed plan, `AUDIT-PLAN-iter7.md`, `OVERSIGHT-CORRECTION.md` and `IMPLEMENTATION-iter7.md` (LF) all match. Each chain = chain_hash(content, previous). The links run from #1148 b9eed1c1 to 2bbb6d20, aa1ef679, 78cf0d8c and f9d8612c. |
| `qor-logic verify-ledger --post-anchor --boundary 382` | post-anchor clean (rc 0) |
| `npm run governance:ledger-fork` | rc 0 (1170 entries) |
| `governance-health --profile skill-entry` | 8/8 OK |
| Gate sidecars (`gate_provenance.verify_sidecar`) | plan, plan-iter1, audit, audit-iter1, implement, implement-iter1: payload_ok, hmac_ok |
| Gate oversight | plan `absent`, implement `absent`, audit `override` with note and `owner_authorization.sha256` c1027718..., which equals the committed blob of `OWNER-OVERRIDE-AUTHORIZATION.md` (unchanged since 3bf51170). The audit gate ts 2026-12-10T00:48:28Z is after the authorization (00:47:29Z). |
| Intent lock | `intent_lock verify --session 2026-12-09T2337-54a5f8`: VERIFIED (plan b58ddd63, audit abc0a6de, head 3bf51170) |
| verdict_reconcile (`AUDIT_REPORT.md` vs `audit.json`, plan digest) | 0 findings. `.agent/staging/AUDIT_REPORT.md` equals `AUDIT-PLAN-iter7.md` (LF). |
| Reverted history | 94ffa2db..e93f0053 are reverted by d1a6069f..414a2177. The unauthorized override gate of 94ffa2db stays reverted. The authorization excludes it, and the current audit gate is the 3bf51170 rewrite. |
| Ledger ASCII | 0 non-ASCII bytes from #1149 on. The 13660 earlier bytes are byte-identical to 0c335c92. |
| Committed text | The added lines and the messages in 0c335c92..HEAD have no drive-rooted or user-profile path, account name or e-mail. The only new non-ASCII is the Mocha check marks in the two `implement-iter7` logs. |
| d5dccdf4 | Excluded in the plan (exclusions, O4), the plan gate (`excluded_candidates`, `owner_items`, boundaries), #1149, #1152 and the implement gate. Each place says it was not rejected, implemented or resolved. The object is not in this repository. |

### F8. Publication boundary (public repository)

A structural `collect_findings` scan on `git archive` trees gives 754 at 0c335c92 and 754 at HEAD. The only per-finding differences are the existing fictional `acme/repo` slugs in the plan moving lines (89 -> 96 and 260 -> 267). `publication_boundary_lint --repo-root .` gives 754, scope structural, rc 0.

### F9. Gate ladder (Step 4.6 and later)

| Step | Result |
|---|---|
| substantiate_gates | The default path `qor/skills/...` does not exist in a consumer repository. With `--skill .claude/skills/qor-substantiate/SKILL.md`: 10 gates parsed, order verified |
| intent_lock, skill_admission, gate_skill_matrix, session_id_lint | VERIFIED; ADMITTED; 32 skills, 0 broken; rc 0 |
| secret_scanner (`--files`, the 36 added or modified files) | 0 findings |
| procedural_fidelity | 0 findings |
| dod_check | rc 0 |
| merge_velocity_check | rc 0 (repair_density 0.0) |
| skill_size_budget_lint | rc 0; WARN on qor-substantiate SKILL.md, 37.0 KB |
| data_api_acl_lint | disclosed SKIP (no SQL migrations) |
| install_drift_check | local claude install matches the repository source |
| publication_boundary_lint | F8 |
| doc_integrity strict (plan artifact, tier standard) | PASS |
| feature_index_verify (snapshots 2026-12-03T1651-b6fe26 and 2026-12-02T0439-1cb474) | rc 0: total 823 / verified 783 / unverified 0 / n/a 40 |
| SSDF tagger, change_class feature, base origin/main | `PO.1.4, PS.2.1, PW.1.1, RV.1.1, RV.1.2`. RV.* comes from `docs/PROCESS_SHADOW_GENOME.md` in the lane's diff against origin/main. With base 0c335c92 the cycle alone gives `PO.1.4, PS.2.1, PW.1.1`. |
| Version bump, CHANGELOG, tag | Disclosed SKIP. This is a plan non-goal, and the owner authorization excludes version changes. Doc currency WARN (README and CHANGELOG are not touched) is accepted for the same reason. |
| Spec fold | none (no deltas declared) |
| seal_entry_check, gate_chain_completeness, seal_artifacts | run after the append; reported in the seal commit, as at the earlier #723 seals |

Open security blockers in BACKLOG: none.

## Disclosures (non-blocking)

- **N1** (from audit #1150): the docstrings at `governedCommitSelectionFiles.ts:56` and `:131` still say "observed bit". They are still true, and the plan restricts production to the one expression.
- **N2** (from audit #1150): the medium of the 2026-12-09 owner direction that excluded d5dccdf4 is still recorded only as "owner direction". `OVERSIGHT-CORRECTION.md` lists it among the owner's acts on PR #723.
- **N3**: M5 has no native run on this host (no POSIX host or WSL). Its evidence is the owner's Linux runs (PR #723 comments 7418875365, 7489203802), and exact-head Linux CI is its in-repository proof. That run happens only after a push, which this seal does not do.
- **D4**: the implement phase did not run `npm test` or `test:ui`. This Judge ran both (F4), and every failure is explained in F5.
- The intent-lock snapshot files of this session are untracked and ignored, as left by the implement phase. This seal does not change or commit them.

## Merge admission

Not merge-admissible. Open items:
- owner items O1-O3;
- O4 (whether d5dccdf4 is required for release acceptance);
- the re-chain of branch-local entries #1149-#1153 after #701 merges;
- exact-head CI, including M5 natively;
- the second open review finding (`governedCommit.ts`, staging 87c18f73).

This seal does not resolve the Codex P2 4794400631 thread.

## Disposition

Sealed on local branch `work/723-execbit` at ledger #1153 (from #1152, previous f9d8612c). The entry is branch-local: its number collides with main and #701, and it is re-chained after #701 merges. Nothing is pushed, commented on or run in CI.
