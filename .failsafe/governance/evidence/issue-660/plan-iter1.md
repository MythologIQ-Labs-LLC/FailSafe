# Plan: modular G4 record publication with stage-ownership enforcement at the production entrypoints (#660, PR #731)

**change_class**: hotfix
**doc_tier**: minimal
**terms**: none
**iteration**: 1
**Risk Grade**: L3 (G4 trust-evidence writer; filesystem ownership and rollback semantics)
**Baseline**: protected `main@cabef6167267f4b78dc0181ff93f8088cf7ee012`
**Branch**: `fix/660-g4-exclusive-record-publication` (PR #731), head `bcc1a9a26d1610e55fbd722f563d8dc1b2dc9b6b` (original base `b03e47b75a1e0c5f486e3b0a3051005e8719dd55`, an ancestor of main; branch is 56 commits behind main)
**Implementation input**: owner comment #731 7248882566 (modular patch, 10 files) and production-entrypoint regression evidence #731 7249101362

**boundaries**:
- limitations: publication is recoverable on ordinary failure, not a crash-atomic three-file commit (an OS crash between final-file links can leave a partial record; Windows directory-metadata fsync is not guaranteed), as `docs/releases/G4_WITNESS_OPERATIONS.md:38` already discloses; the ownership guard is pathname/inode based, not a race-free directory-handle capability against a concurrent same-user process; entrypoint tests use a local OpenSSL test TSA and software P-256 keys, not FreeTSA, TPM keys, trusted-root/CRL policy or a full G4 release chain; the symlink-refusal case skips where the OS denies unprivileged file symlinks (observed on this Windows host); `docs/releases/G4_WITNESS_OPERATIONS.md` is 300 lines and is a document, outside the code Razor
- non_goals: key enrollment, revocation, recovery or any release operation (#660 forbids them); verifier changes; TPM workbench operation; `--force` or automatic stale-lock removal
- exclusions: none

## Authority and scope

Owner instruction (2026-11-28): integrate the complete modular #731 implementation from comment 7248882566, incorporating the production-entrypoint regression evidence in comment 7249101362; complete native audit, cross-platform tests, substantiation and authorized merge; close #660 when its acceptance criteria are satisfied. The comment itself forbids applying the patch before a native plan/audit PASS; this plan is that gate.

## Open Questions

None.

## Locked decisions and evidence

- **LD1 (payload integrity)**: the comment's base64 block decodes to gzip bytes with sha256 `48919fe9eb0a3d859f4db3fe9fc7d71b45e13636a042197a8467196c77b302b8` (equal to the stated value). Original preimages at `bcc1a9a2`: `git rev-parse bcc1a9a2:FailSafe/extension/scripts/lib/g4/records.cjs` -> `bf95438e81a75e3b9d2e9e3da3a3324036a1fbb4`, `git rev-parse bcc1a9a2:FailSafe/extension/src/test/scripts/g4RecordAtomicity.test.cjs` -> `76a41b792ede6565d8bc82dfb3a86fdf83a42510` (both equal to the stated blobs; the extracted test bytes contain no CR and `git hash-object --no-filters` reproduces the blob). Reconstruction (`headerEnd` 1260; splits 1260-7816, 7816-15314, 15314-20235 as stated) yields 10 files whose UTF-8 sha256 equal the payload's `sha256` map, with no unhashed extra file: `records.cjs` 81 lines, `record-cleanup.cjs` 97, `record-io.cjs` 46, `record-paths.cjs` 92, `record-transaction.cjs` 106, `g4RecordAtomicity.test.cjs` 6 (entrypoint requiring parts 1-3 and `g4TsaOwnership.test.cjs`), `g4RecordAtomicity.part1.cjs` 195, `part2.cjs` 186, `part3.cjs` 122, `g4TsaOwnership.test.cjs` 88. Evidence: reconstruction script and output copied to `.failsafe/governance/evidence/issue-660/`.
- **LD2 (composition with main)**: a disposable detached worktree at `bcc1a9a2` merged `origin/main@cabef616` with no conflict (merge commit `b0cd5dbd`, scratch only). The branch's own changes from its base are 5 files: `.github/workflows/cross-platform-compile.yml` (+4), `scripts/lib/g4/records.cjs`, `src/test/scripts/g4KeyTransition.test.cjs`, `src/test/scripts/g4RecordAtomicity.test.cjs`, `docs/releases/G4_WITNESS_OPERATIONS.md` (`git diff --stat b03e47b7 bcc1a9a2` -> 5 files, 799 insertions, 17 deletions).
- **LD3 (scratch result on this host)**: with the 10 files applied over that merge, Node v22.23.5 (checksum-verified, Windows x64): `node --test src/test/scripts/g4RecordAtomicity.test.cjs` -> 30 tests, 29 pass, 0 fail, 1 skipped (`pre-existing file or dangling symlink never gets replaced # SKIP file symlink denied by runner`); `node --test src/test/scripts/g4KeyTransition.test.cjs` -> 19 pass, 0 fail.
- **LD4 (entrypoints)**: `git show bcc1a9a2:FailSafe/extension/scripts/lib/g4/records.cjs | grep -nE '^async function (stampRegistry|writeTransition)'` -> the two exported production entrypoints (in the candidate `records.cjs:50` `async function stampRegistry({ repoRoot, tsa, commit = "HEAD" })` and `:62` `async function writeTransition({ ... signer, tsa, createdUtc })`), called by `scripts/g4-record.cjs:64,66`. Both reach `requestToken(..., tsa, stage, markStageFile, assertStage)`, which calls `assertStage()` after `await tsa.request(...)` and before creating `reply.tsr` (candidate `records.cjs:21-44`). The stage is `fs.mkdtempSync(path.join(tx.lock, "stage-"))` with its dev/ino recorded (candidate `record-transaction.cjs:30-35`).
- **LD5 (owner regression evidence, to be reproduced natively)**: comment 7249101362 reports, Linux Node 22.16.0 / OpenSSL 3.5.5, through the real `stampRegistry` and `writeTransition`: original `records.cjs` 3/6 (the three substituted-stage negatives wrote `reply.tsr` into the foreign directory), modular candidate 6/6. This plan does not rely on that report; Phase 2 reproduces it in-repository on the exact head.
- **LD6 (workflow step)**: the branch adds to `.github/workflows/cross-platform-compile.yml` (protected), after `npm run lint`, a step `G4 atomic record publication on native filesystem` running `node --test src/test/scripts/g4RecordAtomicity.test.cjs`, which runs on the existing ubuntu/windows/macos matrix (`git show bcc1a9a2:.github/workflows/cross-platform-compile.yml | grep -n 'g4RecordAtomicity'` -> `42:        run: node --test src/test/scripts/g4RecordAtomicity.test.cjs`). No trigger, matrix, permission, concurrency or timeout change. It is the cross-platform qualification #660 acceptance 5 requires; it needs explicit owner GO at merge. The entrypoint path is unchanged, so the new suites run there without further workflow edits.
- **LD7 (Razor)**: `docs/ARCHITECTURE_PLAN.md:91` -> 250 physical lines per touched file, 40 effective lines per function, nesting depth 3, no nested ternaries. Every touched code file is at or under 250 lines (LD1; `g4KeyTransition.test.cjs` 243; the new suite below is bounded to 250); function length and nesting are checked with the repository Razor tooling at implementation.

## Phase 1: integrate the modular candidate (no behavioral edits)

### Affected Files

- merge `origin/main` into the branch (no history rewrite)
- `FailSafe/extension/scripts/lib/g4/records.cjs` - replaced by the 81-line candidate
- `FailSafe/extension/scripts/lib/g4/record-paths.cjs`, `record-io.cjs`, `record-transaction.cjs`, `record-cleanup.cjs` - NEW, from the payload
- `FailSafe/extension/src/test/scripts/g4RecordAtomicity.test.cjs` - 6-line entrypoint
- `FailSafe/extension/src/test/scripts/g4RecordAtomicity.part1.cjs`, `part2.cjs`, `part3.cjs` - the original 25 cases, split at top-level statements
- `FailSafe/extension/src/test/scripts/g4TsaOwnership.test.cjs` - NEW, five TSA-temp ownership cases

### Changes

Exactly the 10 verified files (LD1), byte-identical; the implement record lists each file's sha256 as committed.

### Unit Tests

- The 30 cases already in the candidate (25 original names once each plus five TSA ownership cases) via the unchanged entrypoint; `g4KeyTransition.test.cjs` unchanged and green.

## Phase 2: production-entrypoint stage-substitution suite

### Affected Files

- `FailSafe/extension/src/test/scripts/g4RecordEntrypoints.cjs` - NEW (registered from the entrypoint, not a `.test.cjs`, so it runs once)
- `FailSafe/extension/src/test/scripts/g4RecordAtomicity.test.cjs` - add `require("./g4RecordEntrypoints.cjs");`

### Changes

A real-module suite using the existing fixtures (`g4Scenario.cjs` `buildBase`, `copyRepo`, `addKey`, `commitAll`, `registryBytes`; `g4TestPki.cjs` `createTestSigner`; the scenario's local OpenSSL test TSA), skipping only when OpenSSL is unavailable (same rule as `g4KeyTransition.test.cjs`). Modes: `notice` (`stampRegistry` on a committed version-2 registry), `rotation` (`writeTransition` signed by the old software key), `recovery` (signed by the new software key), each with a disposable repository copy and the fixture checkpoint manifest `g4-000002`.

### Unit Tests

- E1-E3 success controls, one per mode: the published token's imprint equals the expected imprint (`noticeImprint(registryBytes)` or `transitionImprint(recordBytes, signatureBytes)`) by `ts.tokenInfo` on the written `.tsr`; for transitions the `.sig` verifies over the `.json` against the signer certificate; a second identical call is refused and leaves the published bytes unchanged (sha256 before = after)
- E4-E6 stage substitution, one per mode: a `tsa` wrapper forwards to the real test TSA, receives a genuine token, then renames the owned `stage-*` directory aside and creates a foreign directory with a sentinel file at the original stage path before returning the token. Assertions: the call rejects; exactly one TSA request was made; the sentinel bytes are unchanged; no `reply.tsr` exists in the foreign directory; the renamed original stage still holds `request.tsq`; none of the mode's final record paths exists
- Mutation check recorded in the implement record: with the original `bcc1a9a2:records.cjs` substituted for the candidate in a scratch copy, E4-E6 fail and E1-E3 pass (reproducing LD5's 3/6 on this host)

## Definition of Done

### Deliverable: modular G4 record publication

- **D1**: #660 acceptance criteria:

| Row | #660 criterion | Proof |
|---|---|---|
| A1 | failure after each output, including mid-stream, leaves no apparently valid record and no unowned files; retry is safe | existing fault-injection cases in parts 1-3 (ENOSPC mid-write, fsync EIO, per-output failure, retry) |
| A2 | never-overwrite under concurrency; malicious preexisting target, symlink/hardlink refused | existing concurrent-lock, preexisting-target and junction/symlink cases; E1-E3 retry refusal; the symlink case's skip on this host disclosed, run on Linux/macOS legs |
| A3 | same-filesystem staging with bounded rollback of owned files only, safe operator recovery, durable error signal | existing ownership/cleanup cases; `g4TsaOwnership.test.cjs`; E4-E6 at the production entrypoints |
| A4 | `g4-verify-checkpoint --release` cannot pass incomplete records; malformed, forged, partial negatives retained | existing `g4KeyTransition.test.cjs` release-mode cases (unchanged, green) |
| A5 | operations docs reflect actual guarantees; native qualification and independent audit at the exact head | `G4_WITNESS_OPERATIONS.md:34-42` (branch); LD6 step green on ubuntu, windows and macos at the exact head; this audit; independent seal |

**Not claimed**: crash atomicity across the three files; protection against a concurrent same-user process; FreeTSA/TPM/trusted-root behavior; any key, revocation, recovery or release operation.

- **D2**: 10 candidate files byte-identical to LD1; `g4RecordEntrypoints.cjs`; entrypoint gains one `require`.
- **D3**: plan, audit, implement and seal ledger entries on this branch under session `2026-11-29T0214-0294e7`; evidence under `.failsafe/governance/evidence/issue-660/`.
- **D4**: entrypoint suite 36 cases (30 + E1-E6) pass locally on Windows (symlink skip disclosed) and on the three CI legs at the exact head; `g4KeyTransition.test.cjs` green; `npm run test:node` 0 failures; E4-E6 mutation reproduction recorded.

## CI Commands

- `node --test src/test/scripts/g4RecordAtomicity.test.cjs` (Node 22, in `FailSafe/extension`)
- `node --test src/test/scripts/g4KeyTransition.test.cjs`
- `npm run compile && npm run bundle && npm run test:node`
- `actionlint .github/workflows/cross-platform-compile.yml` (scratchpad binary, v1.7.12)
