# SUBSTANTIATE: #463 PR-2 plan iteration 26 (C7 merge of main 33d3d2f6 and ledger re-chain round 3, C5 insideAny, C6 restore host base)

## Verdict: PASS; session sealed

**Date**: 2026-12-03
**Judge**: fresh-context independent Qor-logic Judge (Qor-logic 0.176.1, package not modified). It did not write the iteration-25 or iteration-26 plan, their audits, the merge resolution, the re-chain, the C5/C6 tests or fixes, or the implement record.
**Session**: `2026-12-02T0315-a147ec`
**Plan**: `.failsafe/governance/plans/plan-v610-463-pr2-embedded-consumption.md`, iteration 26, sha256 `f56826391c8a78e62dedaa790ff89f558ef0b63b9024dd18ef06feeb198881bc` (unchanged since audit `bb318f9b`)
**Audit**: PASS L3, recorded #1112, re-chained #1126 (`AUDIT-PR2-PLAN-iter26.md`, sha256 `51431249...`, equal to `.agent/staging/AUDIT_REPORT.md`); C5/C6 findings from `AUDIT-PR2-PLAN-iter25.md`
**Implement**: #1127 (`IMPLEMENTATION-PR2-iter26.md`, LF sha256 `d036110d...`, chain `e0f0d72a...`)
**Prior seal**: #1108 at `f6936e44`, re-chained to #1122 (chain `5169f506...`); `f6936e44` is the pushed head
**Under review**: `67646eea` (merge, C7), `50e8b775` (C5 tests), `ce992d53` (C5 fix), `0c0da05f` (C6 tests), `fa62a941` (C6 fix), `871edf5b` (records)
**Target**: branch `feat/463-pr2-embedded-consumption`, local HEAD `871edf5b`, clean tree
**Ledger**: Entry #1128 (SESSION SEAL)

## 1. Merge (C7)

- `67646eea` is a true merge (parents `bb318f9b`, `33d3d2f6`); `f6936e44`, `bb318f9b` and `33d3d2f6` are ancestors of HEAD.
- `git merge-tree --write-tree bb318f9b 33d3d2f6` reproduces exactly the 9 planned content conflicts (AUDIT_REPORT, no-bare-exec.test.cjs, FEATURE_INDEX, GOVERNANCE_INDEX, META_LEDGER, SHADOW_GENOME, SYSTEM_STATE, acp-devin.md, voice-pack.md). Against the auto-merge tree, the merge commit differs only in those 9 files, the two new records (`LEDGER-RECHAIN-R3.md`, `rechain463-r3.py`) and `INTEGRATION_PORTFOLIO.md` (D2).
- `no-bare-exec.test.cjs`: the only hand-resolved hunk is the header; it keeps #736's R1 text (ps sampler is the only deferred site, no tar) and PR-2's R2 text (`embeddedArgv(`); the body (auto-merged) holds both rails. T12 passes in `test:node`.
- `.agent/staging/AUDIT_REPORT.md` equals `AUDIT-PR2-PLAN-iter26.md`. Every line of main's GOVERNANCE_INDEX is present in the merged file; SYSTEM_STATE loses only main's superseded Last Updated line; FEATURE_INDEX differs from main only in the header tally, the PR-2-modified rows and FX1025/FX1026 -> FX1030/FX1031 (D1).
- Contract citations: FX1003 (`integration-contracts.test.cjs`) 91/91, `test:citation-parity` rc 0 (58 plans), strict `doc_integrity` (tier standard) PASS.
- Decision 9: `git diff 33d3d2f6 HEAD -- .github FailSafe/extension/scripts` is empty (PR-2 changes no workflow or script); against `f6936e44` the only workflow/script changes are #736's (`release.yml` tag filter `!v*-voice`, voice-pack scripts); `release-artifacts.cjs` unchanged; 4 `runtime-release-block` references in `release.yml`; `verify:publish-block` rc 0. Decision 20: no `quota` line in the `src/` diff against `33d3d2f6` or `f6936e44`.

## 2. Re-chain round 3 (independent recomputation)

With a Judge-written script (sha256 of `content|previous`, not the implementer's script):

- Main's META_LEDGER and SHADOW_GENOME at `33d3d2f6` are byte prefixes of the merged files (and the merged ledger is a prefix of HEAD's).
- META_LEDGER: 57 branch entries #1056-#1112 -> #1070-#1126. For every entry, Content Hash is unchanged, Previous equals the prior Chain starting at main's #1069 seal `4cc9e101...`, and Chain recomputes; 0 mismatches. Head #1126 chain `086af80dd59b3f02756cc76124dd207835cdcef36b818f0fef75a7006b9cc2f0`. With hashes and the header number masked, each entry is identical to its branch original; 171 changed lines (57 x 3). #1127 (IMPLEMENT) recomputes to `e0f0d72af5ca04a98df39618f180c3c4e406b40cfd32c64c3b8cae5d33b54962`.
- SHADOW_GENOME: 28 entries #383-#410 -> #387-#414 (+4) after main's #386. A token-level number diff counts exactly 32 remapped citations: 30 ledger (+14; 12 of them citing #1056-#1069) and 2 Shadow Genome (`SG #393` -> `#397` in old #394, `Failure Entry #405` -> `#409` in old #406); 30 changed non-header lines, 58 changed lines in total; with digits masked the tails are identical; no unmapped branch-range citation remains.
- `LEDGER-RECHAIN-R3.md` is complete: 57 ledger rows, 28 SG rows and 32 citation rows; every row's New Previous, New Chain and Content Hash match the ledger.

## 3. Deviation rulings

- **D1 (FEATURE_INDEX FX1025/FX1026 collision): implementer's choice upheld; no change.** The repo rule is FX941 and its ledger record Entry #605: in the FX935 case an unmerged PR (#445, older claim) collided with a row already merged to `main` (newer claim); the operator ruling was "the older claim wins", `main`'s row was renumbered (to FX940), and the newer cycle's sealed evidence and hash-bound plan were deliberately left untouched. The detector (`feature-index-id-integrity.test.cjs`) says "renumber the newer claim". PR-2's claims (`06417080` 2026-12-02; `0e9246d8` 2026-12-03 13:34) are older than #736's (`fb9e341c` 2026-12-03 14:01). The FX934 exception (shipped work outranks a dormant claim) does not apply: PR-2's FX1025-FX1029 are implemented, tested and sealed. Renumbering PR-2 instead would either edit the audited plan (breaking the plan hash that #1126 and the intent lock bind) or leave 20+ plan iterations, gate files and ledger entries citing ids that no longer exist, which is more drift than renumbering two #736 rows whose only other citations are sealed history (`issue-736/IMPLEMENTATION.md`, `SEAL.md`, ledger #1068/#1069, main's GOVERNANCE_INDEX line), kept as history exactly as Entry #605 kept #602's. The new rows' provenance is stated in the FEATURE_INDEX header. Not a rewrite of a published identifier: #736 shipped in no release. Recheck: feature-index-id-integrity 4/4, qorlogic-config (FX940) 8/8, FX1003 91/91, `feature_index_verify --snapshot 2026-11-29T1625-7fd869` total 823 / verified 783 / unverified 0 / n/a 40, rc 0.
- **D2 (INTEGRATION_PORTFOLIO `scan-2-files` 6 -> 5): accepted.** The value is computed by the FX1003 check; each lane removed a different scan-2 file and the check passes only with 5.
- **D3 (76 status-document citations remapped): accepted.** Follows round 2 (`39bc8617`). Independently: GOVERNANCE_INDEX 40 remaps, SYSTEM_STATE 26 in section lines plus the rewritten Last Updated line (10 in the R3 table); every remap is +14 within #1056-#1112 or +4 within SG #383-#410; main's lines are unchanged. Three numbers inside the round-2 description line ("#1050-#1073 ... as #1056-#1079") are intentionally left as round-2 history (disclosed).
- **D4 (MA3 bit an extra row): accepted.** Re-run by the Judge: MA3 fails (t4) (`embedded-runtime-missing` instead of `resolved:below-sibling`) and the existing link row (`embedded-runtime-missing` instead of `override-inside-workspace`), as disclosed; still a refusal, so fail-safe.
- **D5 (re-chain inputs read from git): accepted.** The inputs are immutable commits (`ad94b9dd`, `bb318f9b`, `33d3d2f6`); the Judge recomputed from the same commits and matched.

## 4. C5 and C6 verified independently

- The test files are identical between the red and green commits (`50e8b775`/`ce992d53`, `0c0da05f`/`fa62a941`).
- **C5 red** (source of `50e8b775`, tests of HEAD): (t1)-(t3) `resolved:elsewhere`, (t4) `resolved:below-sibling` (pass), (t5) missing rejection. **Green**: `embeddedRuntime.test.cjs` 9/9. MA1 is byte-identical to the pre-fix line, so the red run is MA1 (bites (t1)-(t3), (t5)). This is the Codex reproduction: a `<ws>/..runtime` development override is now refused.
- **C6 red** (source of `0c0da05f`): (hb1), (hb2), (hb3) fail (`write-failed`), (hb4) pass, (hb5 b) EPERM skip, (hb5 c), (hb5 e) pass; 54 tests, 44 pass, 3 fail, 7 skipped. **Green**: 47 pass, 0 fail, 7 skipped. **MB3** (Judge's own mutation: skip `levelRefusal` at the host base level): (hb2) fails with the outside folder gaining `skills` through the junction, (hb3) fails; (hb1) passes. Codex reproductions: restore with the host base deleted succeeds (hb1); a junction swapped in at the just-created host base is refused with the outside folder empty (hb2).
- `skillBackups.ts` reads: `makeDirs(t.ws, ${t.baseRel}/..., onLevel)` with `baseRel = HOST_INSTALL_LAYOUTS[host].base` (single-component bases for all four hosts); each level runs `checkContained(ws, level, 'dir')` and then the destination check.
- Every source was restored from a saved copy: `embeddedRuntime.ts` sha256 `31800bce...` and `skillBackups.ts` `aa9afd73...` before and after, `git status` clean, recompiled, green re-run.
- Razor on the touched test files (`no-nested-ternary`, `max-depth` 3, `max-lines-per-function` 40; rule sensitivity confirmed on a fixture): 0 findings. `embeddedRuntime.ts` 121 lines, `skillBackups.ts` 193.

## 5. Verification at HEAD `871edf5b`

| Check | Result |
|---|---|
| `npm run compile` / `npm run lint` | rc 0 / 0 errors, 148 warnings |
| `npm run test:node` | 1610 tests, 1572 pass, 0 fail, 38 skipped (equal to the implement record) |
| PR-2 suites | T2.3 9/9; T2.8 legacyInstallClassify 7/7; skillBackupRestore 28/28; T2.16 25/25; T2.17 30 + 1 skip; T2.18 16 + 1 skip; writeAuthorization 7/7; T2.21 read 47 + 7 skips; write 72 + 16 skips; 0 fail |
| vscode-test (`npm test`, Windows tar first on PATH) | rc 0: 6363 passing, 0 failing, 35 pending; second suite 19 passing. No failure, so no comparison against main was needed |
| `test:citation-parity` / FX1003 / FX940 / FX941 | rc 0 / 91/91 / 8/8 / 4/4 |
| `verify-ledger --post-anchor --boundary 382` | post-anchor clean |
| `governance:ledger-fork` | rc 0, 1145 entries before this seal |
| governance-health (skill-entry) / strict doc_integrity | 8/8 OK / PASS |
| `intent_lock verify` | VERIFIED (`2026-12-02T0315-a147ec`) |
| `verdict_reconcile` (AUDIT_REPORT vs `audit.json`, plan digest `f5682639...`) | 0 findings |
| feature_index_verify | rc 0 (see D1) |

## 6. Publication boundary

`collect_findings` (structural scope): main `33d3d2f6` 698; merged HEAD 724; `f6936e44` 724. Per file, HEAD equals `f6936e44` exactly (146 files, 0 deltas). Against main, every file keeps main's count except META_LEDGER (26 -> 28) and SHADOW_GENOME (4 -> 5), whose extra findings are the PR-2 entries already present at `f6936e44` (now shifted by the re-chain), and five PR-2 evidence files already in the accepted set; main's 26 ledger and 4 SG findings sit on identical lines. Added files beyond the accepted PR-2 set: 0 findings.

Owner identifier scan of every unpushed commit not on main (`2897c291`, `49954922`, `d7670500`, `bb318f9b`, `50e8b775`, `ce992d53`, `0c0da05f`, `fa62a941`, `871edf5b`: added lines and messages) and of the merge resolution (auto-merge tree -> `67646eea`): no account name, e-mail, user-profile or local checkout path. The only pattern hit is the generic `%APPDATA%\Python\Python3XY\Scripts\` placeholder in the plan copies, already accepted at #1108. Commit author metadata is git's standard field and is not content.

## 7. Owner notes (recorded, not decided)

- P2-1 (revised), P2-2, P2-3, P2-4 and MERGE-ADMISSION A5 stand as **RECOMMENDED, PENDING EXPLICIT OWNER CONFIRMATION**; none is accepted here. Alert #31 is not a false positive and is not dismissed.
- Pre-existing `startsWith('..')` sites on `main` (report-only): `intentDecision.ts:103` and `Axiom2Enforcer.ts:58` / `:68`, on governance decision paths; they merit priority in a separately owned issue.
- O-J1: `path.win32.relative` under length-changing Unicode case folds verified on Node 24 only, not the Node 22 floor. O-J2: folder-mounted volume spellings from `realpathSync.native` (W24 class), pre-existing.
- D1 note: #736's sealed evidence and main's ledger #1068/#1069 cite FX1025/FX1026 for the Voice Pack rows now numbered FX1030/FX1031; the FEATURE_INDEX header carries the mapping.

## Disposition

PASS; the session is sealed at ledger #1128 for HEAD `871edf5b`. Not claimed: exact-head CI, thread resolution, alert dismissal, ready-for-review, merge, release or signing. The Judge made no source, test, workflow, plan or Qor package edit; it committed only these records.
