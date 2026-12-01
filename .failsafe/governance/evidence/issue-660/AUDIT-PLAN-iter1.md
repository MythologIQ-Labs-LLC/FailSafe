# AUDIT REPORT

**Tribunal Date**: 2026-11-29T02:25:08Z
**Target**: `.failsafe/governance/plans/plan-731-g4-modular-record-publication.md` (iteration 1, sha256 4495233d132f322bde858c34b0a5798dc9bc7eed5de315c34b17fa1c61cb7a05)
**Scope audited**: PR #731 head bcc1a9a26d1610e55fbd722f563d8dc1b2dc9b6b (protected main cabef6167267f4b78dc0181ff93f8088cf7ee012), plus the 10-file modular candidate reconstructed from owner comment 7248882566 and the entrypoint evidence in comment 7249101362
**Session**: `2026-11-29T0214-0294e7`. Plan gate `.qor/gates/2026-11-29T0214-0294e7/plan-iter1.json`: plan_sha256 4495233d... equals the target file sha256.
**Risk Grade**: L3 (G4 trust-evidence writer)
**Auditor**: The Qor-logic Judge. I am a fresh-context independent subagent and did not write the plan or the candidate. Mode: solo, because the codex-plugin and external reviewer are absent (capability shortfall emitted). `audit_risk_score`: option_b_required false. This audit is independent anyway.
**Tooling**: qor-logic 0.176.1, QOR_SKILL_ACTIVE=audit, QOR_MODEL_FAMILY=claude. Checksum-verified Node v22.23.5 win-x64. OpenSSL 3.5.7 on PATH. actionlint 1.7.12. Windows 11.

---

## VERDICT: VETO

---

### Executive Summary

The candidate is what the plan says it is, and its core security change works. I decoded the payload from the comment myself and rebuilt all 10 files. Every sha256 matches. I confirmed the 25 original test names and bodies survive the split unchanged. I also reproduced the owner's entrypoint regression natively: the original `records.cjs` passes 3 of 6 and the candidate passes 6 of 6. The plan still cannot pass, for three reasons:

- **V1 (Razor):** two candidate files contain nested ternaries. The binding Razor rule forbids them. Phase 1 requires those files to be committed byte-identical, so implementation cannot comply.
- **V2 (infrastructure mismatch):** the planned E1-E3 imprint check names `ts.tokenInfo`, which does not return or compare an imprint.
- **V3 (specification drift):** the A5 proof cites an operations section that does not describe the candidate's main new guarantee. That section also lists outstanding qualification that this plan neither produces nor amends, yet the plan intends to close #660.

All three are plan-text corrections. None of them is a defect in the G4 verifier.

### Preflight and Step 0

- `governance-health --profile skill-entry`: all 8 artifacts OK.
- Step 0 prior artifact: found and valid (`plan-iter1.json`). Step 0.3 `plan_iteration_status_lint`: rc 0. Step 0.4: should_skip false (new hash). Step 0.5: cycle-count and session-total both None.
- `current_phase_plan_path()` raises `Not on a phase branch`, so every plan-path lint ran with the explicit target path.
- Step 0.6 ladder (WARN-only):
  - plan_test_lint, plan_enumeration_lint, plan_text_consistency_lint, delivery_branch_lint, plan_feature_tdd_lint, plan_signature_widening_caller_lint and plan_data_round_trip_lint: clean.
  - plan_grep_lint: 2 WARNs. The first is a false positive: I ran the cited command at bcc1a9a2 and it returns `42:        run: node --test src/test/scripts/g4RecordAtomicity.test.cjs`. The second, `docs/ARCHITECTURE_PLAN.md:91`, has no grep evidence in the plan. I checked it by hand: line 91 reads "Binding Razor checks enforce 250 physical lines per touched file, 40 effective lines per function, nesting depth three, and no nested ternaries."
  - ci_coverage_lint: 1 WARN (oss-sast semgrep install), out of scope.
  - workspace_fragility_check: high, pre-existing.
  - plan_live_progress_lint: 18 pre-existing findings, none in scope.
  - gate_schema_freeze_lint: 0.
  - publication_boundary_lint: 538 pre-existing structural findings.
  - sg_closure_lint: crashed (FileNotFoundError on `qor\references\...`). Recorded as SKIP.
- Prompt Injection Pass: rc 0. The only hits are 4 `<script` code-span WARNs in historical META_LEDGER text. The plan is clean.
- Version-Applicability Pass: SKIP, because the tool needs `pyproject.toml`, which this repository does not have. Manual check: `change_class: hotfix`, and non_goals exclude any release or tag. No finding.
- Runtime Contract Walk: 0 findings.

### Locked-decision re-walk (all independently reproduced)

- **LD1 (reproduced).**
  - I fetched comment 7248882566 with `gh api`. It is byte-identical to the planner's `comment.md`. Its base64 block decodes to gzip bytes with sha256 48919fe9eb0a3d859f4db3fe9fc7d71b45e13636a042197a8467196c77b302b8.
  - The bcc1a9a2 blobs are bf95438e... (`records.cjs`) and 76a41b79... (test). The test has 0 CR bytes, and `git hash-object --no-filters` reproduces the blob.
  - The payload carries headerEnd 1260 and splits 1260-7816, 7816-15314 and 15314-20235. The original is 20236 bytes; the omitted last byte is `\n`, which the rebuild re-appends.
  - My own rebuild, in an isolated directory, gave 10/10 OK and no unhashed extra file. Line counts: records 81, record-cleanup 97, record-io 46, record-paths 92, record-transaction 106, entrypoint 6, part1 195, part2 186, part3 122, g4TsaOwnership 88. All 10 files are byte-identical to the files in scratch731.
- **LD2 (reproduced).** bcc1a9a2 is 56 commits behind cabef616, and b03e47b7 is an ancestor of main. `git diff --stat b03e47b7 bcc1a9a2` shows 5 files, 799 insertions, 17 deletions. scratch731 HEAD is merge b0cd5dbd.
- **LD3 (reproduced in scratch731 with Node 22.23.5).** g4RecordAtomicity: 30 tests, 29 pass, 0 fail, 1 skipped (`pre-existing file or dangling symlink never gets replaced # SKIP file symlink denied by runner`). g4KeyTransition: 19 of 19 pass.
- **LD4 (verified).** At bcc1a9a2, `stampRegistry` is at line 347 and `writeTransition` at line 359. In the candidate, `records.cjs:50` and `:62` hold them, `:21-44` holds `requestToken`, and `assertStage()` runs at `:36`, after `await tsa.request` and before `openSync(tsr, "wx")`. `record-transaction.cjs:30-35` holds the mkdtemp and the dev/ino capture. The callers are at `scripts/g4-record.cjs:64,66` at bcc1a9a2, as the plan states. After the merge with main they are at `:63,65` (scratch731).
- **LD5 (reproduced natively).** I ran a 6-case entrypoint suite: the planner's undeclared draft `g4RecordEntrypoints.cjs` from scratch731, run unmodified. Against the candidate it passes 6/6. In an isolated `git archive bcc1a9a2` copy with the original `records.cjs` (plus a stub git repository so `realLedgerBlob` resolves), it passes 3/6. All three failures are `no reply.tsr in the foreign directory`. The planned mutation check is therefore feasible and does fail on the original.
- **LD6 (verified).** The branch's only workflow delta is +4 lines after `npm run lint`. Trigger, matrix, permissions, concurrency and `timeout-minutes: 30` are unchanged. actionlint 1.7.12 rc 0. The step uses only Node builtins, git and OpenSSL. `npm ci` already runs earlier and the step does not depend on it. The step needs owner GO.
- **LD7: FAILS. See V1.**

### Audit Results

#### Security Pass
**Result**: PASS.
- No placeholder auth, credentials or bypass. No owner key, TPM or network TSA is touched.
- The candidate keeps every check of the original `writeNew`. It adds the following:
  - `assertStage()` (output-directory, lock and stage identity) before and after each TSA-temp create and after the TSA await.
  - fd-bound `fstat` identity for TSA temps instead of a path lstat.
  - A stage assertion inside `registerTsaTemp`.
- I compared rollback and cleanup line by line with `bcc1a9a2:records.cjs:248-343`. The logic is equivalent: assert parent before rollback, unlink only inodes it owns, retain the lock on ambiguity, validate every entry before any unlink, and never remove recursively.
- The verifier is not changed.

#### OWASP Top 10 Pass
**Result**: PASS.
- A03: OpenSSL and git are spawned with argv arrays and no shell.
- A04: every ambiguity fails closed, with the lock retained.
- A05: modes are 0o600 and 0o700.
- A08: no deserialization of untrusted code.

#### Ghost UI Pass
**Result**: PASS (N/A; no UI).

#### Section 4 Razor Pass
**Result**: FAIL (V1).

I measured with a TypeScript-AST probe (scratchpad `judge-tools/razor.cjs`, typescript from the main checkout).

| File | Lines | Max fn (effective) | Max nesting | Nested ternaries |
|---|---|---|---|---|
| records.cjs | 81 | 23 | 2 | 0 |
| record-paths.cjs | 92 | 29 | 3 | 0 |
| record-io.cjs | 46 | 16 | 3 | **1 (line 35)** |
| record-transaction.cjs | 106 | 20 | 2 | 0 |
| record-cleanup.cjs | 97 | 26 | 2 | 0 |
| part1 / part2 / part3 | 195 / 186 / 122 | 22 / 20 / 20 | 2 / 3 / 1 | 0 |
| g4TsaOwnership.test.cjs | 88 | 20 | 1 | **1 (line 30)** |
| g4RecordAtomicity.test.cjs | 6 | - | 0 | 0 |

#### Test Functionality Pass
**Result**: FAIL as worded (V2). Every planned test invokes the unit: the real `stampRegistry` and `writeTransition`, the real test TSA and real files. The E1-E3 imprint assertion names a helper that cannot perform it. E4-E6 assert behaviour (one request, sentinel unchanged, no foreign `reply.tsr`, `request.tsq` retained, no final path), and I showed they fail on the original. The plan has no presence-only test. `prose_test_lint` printed no findings.

#### Dependency Pass
**Result**: PASS. No new package.

#### Orphan Pass
**Result**: PASS.
- `record-*.cjs` are reached through `records.cjs`, which `scripts/g4-record.cjs:26` requires.
- part1-3 and `g4TsaOwnership.test.cjs` are required by `g4RecordAtomicity.test.cjs`, which the workflow step and test:node run.
- The planned `g4RecordEntrypoints.cjs` gets a `require` in the entrypoint.
- `check-test-runner-coverage.cjs` passes: 776 files, 120 test:node.

#### Macro-Level Architecture Pass
**Result**: PASS.
- The dependency graph is acyclic: `records` -> `record-transaction` -> {`record-paths`, `record-io`, `record-cleanup`}, and `record-cleanup` -> {`record-paths`, `record-io`}.
- Each module has one concern.
- The export surface (`requestToken`, `stampRegistry`, `writeTransition`, `writeNew`) is preserved. The new `assertStage` parameter of `requestToken` is optional, so the direct callers `g4KeyTransition.test.cjs:101` and `g4TokenTime.test.cjs:176` still work.

#### Infrastructure Alignment Pass
**Result**: FAIL (V2). All other cited paths, functions and fixtures exist: `buildBase`, `copyRepo`, `addKey`, `commitAll`, `registryBytes`, `createTestSigner`, checkpoint `g4-000002`, `noticeImprint`, `transitionImprint`, `verifySignature` and `loadCertificate`.

#### Filter-Stage Ordering Pass
**Result**: PASS. Every `writeNew` stage runs after the check it depends on:
1. path validation, then preflight existence check, then lock create and identity capture
2. stage create and identity capture
3. make (TSA, with a stage assertion at each boundary)
4. output-set validation, then per-output stage assertion and exclusive staging with readback
5. parent assertion, then existence re-check, then per-link stage assertion and hardlink
6. directory sync, then rollback or cleanup

### Violations Found

| ID | Category | Location | Description |
|---|---|---|---|
| V1 | razor-overage | candidate `record-io.cjs:35-39`, `g4TsaOwnership.test.cjs:30`; plan Phase 1 "Changes", LD7 | Two nested ternaries in touched files; the plan requires them to be committed byte-identical and claims Razor compliance |
| V2 | infrastructure-mismatch | plan Phase 2 Unit Tests, E1-E3 | `ts.tokenInfo` (`timestamp.cjs:67-76`) returns `granted`, `hashAlgorithm`, `genTime`, `text`; it has no imprint field and compares nothing |
| V3 | specification-drift | plan D1 row A5; `docs/releases/G4_WITNESS_OPERATIONS.md:34-42` | The cited proof omits the TSA-await stage guarantee and states outstanding qualification that the plan neither produces nor amends |

### Per-ground directives

#### Section 4 Razor

**V1.**
- `record-io.cjs:35-39` (`syncDirectory`) reads `process.platform === "win32" ? [...] : process.platform === "darwin" ? [...] : []`. The same pattern is inherited from `bcc1a9a2:records.cjs:156-160`.
- `g4TsaOwnership.test.cjs:30` reads `level === "stage" ? stage : level === "lock" ? path.dirname(stage) : path.dirname(path.dirname(stage))`.
- `docs/ARCHITECTURE_PLAN.md:91` makes "no nested ternaries" binding per touched file. Both files are new.
- Phase 1 says "Exactly the 10 verified files (LD1), byte-identical". LD7 claims compliance from line counts alone and defers function and nesting checks to implementation. The ternary rule is not mentioned. So the plan, as written, can only produce a Razor violation.

**Required correction:** amend Phase 1 to declare a Razor-only, behaviour-preserving edit of these two expressions (for example, a platform lookup table and an explicit `if`/`else` or a map). The plan must record the new sha256 values next to the payload sha256 values so custody stays traceable. Amend LD7 to state the measured per-file function length, nesting and nested-ternary results.

**Required next action:** `/qor-refactor` (the scope is these two expressions). The plan text must first authorize the non-byte-identical integration, so the Governor amends the plan and re-runs `/qor-audit`.

#### Plan-text

**V2.**
- E1-E3 require that "the published token's imprint equals the expected imprint (...) by `ts.tokenInfo` on the written `.tsr`".
- `scripts/lib/g4/timestamp.cjs:67-76` runs `openssl ts -reply -in <tsr> -text` and returns only `{granted, hashAlgorithm, genTime, text}`.
- An implementation that follows the plan has two options: it checks nothing about the imprint, or it scrapes the hex dump in `text`, which the plan does not specify.
- The repository already has the right primitive: `ts.verifyToken(bin, { imprintHex, tsrPath, caFile })` (`timestamp.cjs:93-98`). The fixture exposes `base.tsa.rootPath` (`g4TestPki.cjs:80`). The owner's evidence (7249101362) used `openssl ts -verify`.

**Required correction:** replace the `tokenInfo` clause with `ts.verifyToken(found.bin, { imprintHex: <expected>, tsrPath: <published .tsr>, caFile: base.tsa.rootPath }).ok === true`. Optionally add a control: a token verified against a different imprint must not be ok.

**V3.**
- D1 row A5 offers `G4_WITNESS_OPERATIONS.md:34-42` (branch) as proof that the operations docs "reflect actual guarantees". The plan's Authority section says #660 will be closed when the criteria are met.
- That section says nothing about the guarantee the candidate adds. After the TSA await, and before any TSA reply is written, the writer re-checks the identity of the output directory, lock and stage. A directory substituted during the request never receives `reply.tsr`, and the call refuses. That is the behaviour E4-E6 prove and the main reason for the candidate.
- `:42` says "Qualification needed: ... Windows installed-host and crash/restart evidence, native plan/adversarial audit and owner authorization". The plan produces no Windows installed-host or crash/restart evidence. It leaves that sentence unchanged and does not list it under "Not claimed".
- The plan therefore closes #660 on a document that still says its own qualification is incomplete, with items this plan does not deliver.

**Required correction:** do one of the following.
- Add `docs/releases/G4_WITNESS_OPERATIONS.md` to Affected Files. Describe the TSA-await stage-identity guarantee. Replace the "Qualification needed" sentence with what was actually qualified (exact head, the three CI legs, this audit and seal) and what remains explicitly unqualified (crash/restart, Windows installed-host).
- Or move those items to "Not claimed" and state that #660 closure is conditional on the owner accepting them as out of scope.

**Required next action:** Governor: amend plan text, re-run `/qor-audit`.

### Notes (non-blocking)

- **N1.** All of these reproduce independently: payload sha, blobs, headerEnd and splits, the 10 sha256 values, line counts, 30/29/0/1-skip, 19/19, 56 commits behind, and the 5-file diffstat (799/17). The plan's `g4-record.cjs:64,66` is correct at bcc1a9a2. After the main merge it moves to `:63,65`, which matters to any implement-time citation.
- **N2.** The test split is faithful. The 25 original test names appear once each, in the original order, before the five TSA cases. Each part starts with the exact original header `[0:1260]`. The concatenated bodies equal `original[1260:]` modulo whitespace at the split boundaries. No case was dropped or weakened.
- **N3.** `g4TsaOwnership.test.cjs` is both discovered by `run-node-tests.cjs` (it matches `.test.cjs`) and required by the entrypoint. Under `npm run test:node` its five cases therefore run twice, in two processes with separate mkdtemp roots. Nothing breaks and the runner-coverage guard passes, but test:node counts will include five duplicates. The Phase 2 suite avoids this by not being a `.test.cjs`; the plan should state the expected duplicate count, or rename the file to `.cjs`. Renaming would also change a candidate file (see V1).
- **N4.** scratch731 already holds an undeclared 123-line `g4RecordEntrypoints.cjs` draft. It uses `openssl ts -verify`, not `tokenInfo`, and it relocates the stage to the record parent, not inside the lock. The plan does not mention it. Implementation must be checked against the amended plan, not against this draft. In the E4-E6 draft, `assert.rejects(s.run())` has no matcher; pinning the rejection to `RECORD_BUSY` would make it sharper.
- **N5.** The protected workflow comment (`cross-platform-compile.yml`: "No owner key, TSA, checkout mutation or release publication is involved") becomes inaccurate. The step now runs a local OpenSSL test TSA (g4TsaOwnership, plus E1-E6 after Phase 2) and disposable git repositories. Correcting the comment needs owner GO, the same as the step itself.
- **N6.** There is no CI-leg evidence yet that the fixture PKI works on the macOS and Windows runners. The fixture uses `openssl ca -selfsign`, `genpkey` EC and `ts -reply`, and `findOpenssl` prefers PATH, which on macOS may resolve to LibreSSL. A vacuous pass is not possible: `g4TsaOwnership`'s valid-TSA case calls `requireOpenssl()` without a skip in the same process, so a missing binary fails the step rather than skipping E1-E6. D4 should still record the per-leg pass and skip counts.
- **N7.** The identity guards compare `fs.lstatSync(...).ino` as a JS Number. NTFS 64-bit file IDs above 2^53 lose precision, which weakens the Windows identity check. This is inherited from bcc1a9a2 and falls inside the disclosed "pathname/inode guard, not race-free against a same-user process" limitation. It is not the doc's "fail closed on an unreliable inode", because the code rejects only `ino === 0`. Possible follow-up: `{ bigint: true }`.
- **N8.** When `cleanupOwned` throws in `writeNew`'s `finally`, its error replaces the primary error (inherited behaviour). The durable signal is the retained lock and the RECORD_BUSY code.
- **N9.** `.failsafe/` is ignored (`.gitignore:11`). For D3, the evidence files under `.failsafe/governance/evidence/issue-660/` must be force-added.
- **N10.** The planner did not run `npm run compile && npm run bundle && npm run test:node` in scratch731, which has no `node_modules`. That CI command is still unexercised.
- **N11.** This worktree's ledger ends at #975, while main reaches #1000. Ledger numbers on this branch will need reconciliation when main is merged in Phase 1.

### Documentation Drift

<!-- qor:drift-section -->
(clean)

## Process Pattern Advisory

<!-- qor:veto-pattern-advisory -->

> No repeated-VETO pattern detected in the last 2 sealed phases.

---
_This verdict is binding._
