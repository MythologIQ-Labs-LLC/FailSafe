# SUBSTANTIATE: #736 Voice Pack custody reconciliation (plan iteration 5)

## Verdict: PASS - SESSION SEALED (Reality = Promise)

**Date**: 2026-12-03 (UTC)
**Judge**: independent Qor-logic Judge, native `/qor-substantiate`, Qor-logic 0.176.1 (frozen package not modified). It did not write the plan, the audits or the implementation.
**Risk Grade**: L3
**Session**: `2026-12-03T1654-ce3125`
**Plan**: `.failsafe/governance/plans/plan-v610-736-voice-pack-custody-reconciliation.md`, iteration 5, sha256 `fe83deec4e523f3cbe76d68fe05a2c140ba28c707d77f639bf22d7c76cdb0bb8` (raw and LF-normalized agree)
**Audit**: iteration 5 PASS L3, Entry #1063 (report LF sha256 `9a4ed5610ab198beb1a845c1a021c29df4d7ff2fd40f5fe946fbbce8646659c3`, recomputed; `.agent/staging/AUDIT_REPORT.md` is byte-equal to `AUDIT-PLAN-iter5.md` after CR stripping)
**Implementation**: Entry #1064, `IMPLEMENTATION.md` LF sha256 `f4e344f8401e0e8e68c80176a70fad9328a8b9b859223289316c2e247187a73d` and chain `dd8eddaa253aca0629bf3b0480a49ffd4695950b670e67d6d91f9a5c628cb896`, both recomputed
**Verified head**: `fb9e341c` on `fix/732-persist-signed-voice-activation` (commits `036a6f23` merge of main `ad94b9dd`, `d228d491` Phase 2, `edf06411` Phases 3-4, `fb9e341c` records). Pushed PR head before this seal: `d642913d`. Base: `origin/main` `ad94b9dd`, unchanged at seal time.
**Host**: Windows 11, Node and CPython 3.11 with qor-logic 0.176.1. Local paths and user names are redacted.

## 1. Merge (LD1, Ledger coordination)

- Binding blobs at the merge commit `036a6f23`: `release.yml` `e8ad26bb...`, `validate-vsix.cjs` `8fcda747...`, `INTEGRATION_PORTFOLIO.md` `6bd1efa5...`. All three reproduce. Independently, `git merge-tree --write-tree d642913d ad94b9dd` gives the single conflict `validate-vsix.cjs`; its auto-merged `release.yml` and portfolio blobs equal the expected values, and the conflict side with markers removed hashes to `8fcda747`. At `fb9e341c`, `release.yml` and the validator are unchanged; the portfolio is `53548d5b` (the LD13 F07 citation rebinding, which LD13 allows).
- Validator: imports in the LD1 order (lines 4-6), `requirePublisherPinForRelease(` at 168 and 202, `validateRuntimeIfPresent(` at 281. `release.yml`: `tags: ["v*", "!v*-voice"]` at line 10 and `runtime-release-block` at 138, 186, 244 and 311.
- The merge commit differs from the automatic `merge-tree` of its two parents only in the five conflicted files plus the new `MERGE.md` and `branch-local/*.appended` inputs. No other source path was hand-edited.
- Ledger: main's `META_LEDGER.md` is a byte prefix of the merged file. Entries #1056-#1063 have the same body as branch-local #976-#983 apart from the header number and the Previous/Chain Hash lines. The chain from #1050 through #1064 recomputes with SHA256(content|previous) and every link matches; #1056's previous hash is main's #1055 chain `404c6f50...`. Every value in the `MERGE.md` re-chain table matches.
- Shadow Genome: main's file is a byte prefix of the merged file. The tail differs from the branch-local tail only in the numbers #337-#340 -> #383-#386 and the cited ledger numbers #976/#978/#979/#981 -> #1056/#1058/#1059/#1061. Main's last Failure Entry is #382.
- `GOVERNANCE_INDEX.md`: every line from main and from the branch is kept. The only branch-side change since the merge base was four prepended Last Reviewed lines. `.agent/staging/AUDIT_REPORT.md` keeps the branch blob `ca19da19` (the iteration-5 PASS that gates this implementation).

**Ruling on deviation 1 (four extra governance conflicts): ACCEPTED.** LD1's stop-for-re-audit clause applies only when `origin/main` has moved, and it had not moved. The source conflict set is exactly the planned one. The four extra conflicts are append-only governance records written by this branch's own plan and audit commits after `d642913d`, and the Ledger coordination section governs them ("Later audit iterations and the IMPLEMENT entry follow in order"). The resolutions were verified above.

## 2. LD14 / LD15 isolation (`transactional-swap.ts`, `install-handler.ts`)

- Swap commit point: `io.renameSync(tx.prepared, tx.final)` (line 117). After it, `promote` runs only `tx.promoted = true` and `finishCommitted`. In `finishCommitted`, S1 (backup removal by identity), S2 (`staleBackup` check) and S3 (leftover listing) each run inside `afterCommit`. The other statements build local values and do no I/O.
- Swap failure path: `catch (error) { throw failSwap(...) }`. In `recoverPrevious`, R1-R4 each run inside `duringFailure`, W1 sets `moved` only after `rename(final, backup)` returns, and an undefined `postMove` gives `indeterminate` with no rollback. C1 (`removeOwnedDir(prepared)`) runs inside `duringFailure`, and a `"foreign"` result becomes a secondary error. C2 builds the result from strings through the guarded `asError` and `describeError`. The only throw is the last statement, and the primary is never replaced.
- Installer: every post-commit statement (`finishCommitted`) sits outside the `try`. I1 goes through `reportCommitted`. I3 runs through try/catch in `removeStagingAfterCommit`. IF1 uses `describeError`. IF2 (`preserveVoiceInstallFailure`) uses `duringFailure`, adds a secondary on `"foreign"` and returns the primary when nothing is attached. IF3's `emit` is guarded.
- Recovery phrases in the code match LD8 word for word. `voice-pack.md` (lines 112-118) and FEATURE_INDEX FX1025 name the same five states.
- The only recursive removals in `src/voice-pack/` are `removeOwnedDir` (on `"match"` only) and `uninstallVoicePackWith` (identity re-checked immediately before). `requireVoiceStorageRoot` moved unchanged apart from `export`.

**Ruling on deviation 4 (I2/I4 through `reportVoiceCleanupWarning` instead of `reportCommitted`): ACCEPTED.** Its only side effect, `output.appendLine`, is wrapped in try/catch, so the isolation is the same, and LD14 I2 itself names that function as already catching.

## 3. Tests and mutations (Judge re-run)

- `npm run compile` rc 0. Focused mocha (plan CI command): 125 passing, 1 pending (the file-symlink case that needs the Windows symlink privilege, disclosed in LD12). TC1-TC28 all pass.
- Mutations M1-M9 (`mutate736.cjs`, reviewed, then run against freshly compiled `out/`; each mutation is restored afterwards). Every result matches the record: M1 reds TC24 and TC25; M2 reds TC26 and TC27; M3 reds TC28; M4 reds TC20; M5 reds TC3-TC9, TC16 and TC19 (TC1, TC2, TC10, TC11, TC14, TC17, TC18 and TC23 stay green); M6 reds TC21; M7 reds TC22; M8 reds TC23; M9 reds TC11.

**Ruling on deviation 3 (TC11 green under M5, red under M9): D4 SATISFIED. No test or plan change is required before the seal.** TC11 is behavioural: it drives the real swap and the real `uninstallVoicePack`, and it asserts that the primary ENOENT is rethrown as the same instance, that no `.old-`/`.new-` entry remains and that `final` is absent. M9 reverts a custody invariant, the LD15 W1 rule that the `moved` and `previous` state is recorded only after `rename(final, backup)` returns, which decides whether rollback and recovery engage. TC11 is the test that falsifies that revert. Correction for the record: M9's label "(d642913d unconditional rollback)" and the plan's Phase 3 phrase "TC11 red against d642913d semantics" are inaccurate. At `d642913d`, `rename(final, backup)` sits outside `promotePrepared`'s `try`, so TC11's scenario rethrows the bare ENOENT there too, and TC11 behaves as a guard against `d642913d`. This correction is recorded here because the sealed `IMPLEMENTATION.md` (#1064) is not edited.

## 4. Public-only canonical publisher pin (LD2-LD4)

Judge probes with keys generated in memory, in per-run temporary directories:

- `parseCanonicalPublisherPin` accepts only canonical LF and CRLF Ed25519 SPKI PEMs. It refuses PKCS8 private, private+public, public+private, two public keys, trailing text, leading text, RSA, non-PEM, a missing final newline and a BOM, always with the fixed canonical refusal and no input or OpenSSL text in the error.
- `requirePublisherPinForRelease('6.1.0')` with a private or trailing-text source refuses before the archive reader is called (0 calls). With a canonical source and a different packaged key it refuses with "packaged key differs".
- `writeBundledPin` writes nothing for refused input. For canonical input it writes the validated bytes, and no destination ever contains `PRIVATE`. `mirrorTestPin` removes a stale destination in every case.
- The `d642913d` gate, run the same way, ACCEPTED all four of private, dual, trailing and leading text. The defect was real, and the fix closes it.
- The runtime `parseCanonicalPinnedKey` (compiled) accepts LF and CRLF and refuses private, dual, trailing, leading, RSA and junk input with `publisher authentication refused: invalid pinned trust root`. The signer's `parseEd25519Public` delegates to the gate parser, and `createPrivateKey` in `voice-pack-auth.cjs` is unchanged.
- No `.pem`, `.key` or private PEM text is added by the PR (`git diff ad94b9dd..HEAD` scan). There is no pin file in the repository, so packaging fails closed by design.

## 5. Suites, lint and packaging

- `npm run test:node`, run alone on `fb9e341c`: tests 1340, pass 1322, fail 5, skipped 13. On main `ad94b9dd` (`main-baseline` worktree, same host): tests 1283, pass 1267, fail 5, skipped 11. The failing set is identical on both trees (fail count 5; the reported names are bundleDeps chokidar 4, bundleDeps picomatch and "never changes committed browser voice assets" (these need `dist/`, which is built by `npm run bundle`, CI's pretest), "bundled dependencies (C2 T5)", and the planted-Python items "LD20" and "T13 (g)" (host interpreter)). None of these files is touched by the PR. A first run made concurrently with the main run also showed `T13 (l)` and `T9 (d) precondition`, both timing-sensitive. Their files are unchanged by the PR, and run alone, twice, they pass (only the baseline `T13 (g)` fails). **Ruling on reconciliation D4 ("test:node passes on the merge commit"): satisfied for this seal.** The PR adds no failure, and the residual set is this host's baseline, identical on main. Linux exact-head CI remains the confirming run.
- `npm run lint`: rc 0, 0 errors, 150 warnings against main's 139. The +11 are all `@typescript-eslint/no-var-requires` in test files and fixtures (net per file: `voicePackConsoleFixture.ts` +8, `serveConsoleServerUI.ts` -3, and +1 each in six voice-pack test or helper files). There is no production delta. **Accepted**: warning level only, test-only, and the in-process module patching that the plan's TC22 technique requires.
- `npm run test:runner-coverage`: PASS, 796 files, all claimed.
- **`build:package` ruling: not required for this seal.** It is not in the plan's CI Commands or Definition of Done. Compile already runs `copy-ui-js.cjs` (`mirrorTestPin`), and the 8 packaging cases unit-test `writeBundledPin`. Exact-head CI runs `npm run build:package` in `voice-pack-candidate.yml`, and that remains merge evidence (D4 of the qualification deliverable). As extra evidence, the Judge ran `npm run bundle` offline on `fb9e341c`: rc 0, with the fail-closed notice `bundle: owner-approved Voice Pack publisher pin unavailable; installs fail closed` and no pin written. `bundleDeps.test.cjs` then passed 3/3, which covers the three dist-dependent failures and "bundled dependencies (C2 T5)". `dist/` was removed afterwards. With a built `dist/`, the only remaining environmental failures are the two planted-Python items, which also fail on main on this host.

## 6. Governance gates

| Check | Result |
|---|---|
| governance-health | 8/8 OK |
| `intent_lock verify` | `VERIFIED: 2026-12-03T1654-ce3125` |
| skill_admission / gate_skill_matrix | ADMITTED / 32 skills, 0 broken |
| substantiate_gates (`--skill` the installed skill; the default source path does not exist in this repository) | 10 gates, order verified |
| gate check (prior artifact) | implement gate found and valid |
| verdict_reconcile | Raw report: one finding, "no **Target** line", because a comma follows the backticked path on line 7. The same report with only that comma removed gives 0 findings, including the digest check. **Ruling on deviation 5: ACCEPTED.** This is a parser format strictness issue. The verdict, target and digest agree with the audit gate. |
| doc_integrity strict (plan gate, `doc_tier: standard`) | PASS |
| plan_text_consistency_lint --check | rc 0 |
| secret_scanner `--files` (90 added or modified files) | rc 0 |
| procedural_fidelity / dod_check / merge_velocity / session_id_lint | rc 0 each |
| skill_size_budget | WARN only (37.0 KB) |
| data_api_acl | SKIP (no SQL migrations) |
| install_drift_check | OK |
| `qor-logic verify-ledger --post-anchor --boundary 382` | post-anchor clean (disclosed pre-anchor residuals only) |
| `npm run governance:ledger-fork` | rc 0 |
| feature_index_verify `--snapshot 2026-12-02T0439-1cb474` | total 813 / verified 773 / unverified 0 / n/a 40, rc 0 |
| publication_boundary_lint (scope `structural`) | repo-wide 698 on both head and main; 0 findings in added files; each modified file has the same count as main |
| Section 4 razor (`razor736.cjs`, all 42 changed TS/CJS files) | No function over 40 lines, nesting over 3 or nested ternary outside E1-E3 (Mocha suite wrappers excluded). E1 `bundle.cjs` 300 (`wc -l`) / `main` 96 / `bundlePattern` 46 (nesting 4 at line 222 is pre-existing; main's bundle.cjs has nesting 4 too). E2 `validate-vsix.cjs` 304 / `main` 134. E3 `serveConsoleServerUI.ts` 446 / 100 / 45. All are within bounds. |
| BACKLOG | no open Security or Development Blockers |
| console.log / stubs | none in production source; the three `console.log` lines are deliberate CLI output in `scripts/` |
| SSDF | PO.1.4, PS.2.1, PW.1.1 |

Version bump, CHANGELOG stamp and seal tag: SKIP, because this is not a release. The plan's non-goals exclude any release, and a seal tag would be premature before merge.

## 7. Workflows and owner admission

No commit after `d642913d` other than the merge `036a6f23` touches `.github/workflows/**`. `d228d491`, `edf06411` and `fb9e341c` touch no workflow path, and neither does this seal. At the verified head every workflow blob equals main's, except `release.yml` (`e8ad26bb`, the LD1 merge blob: main plus the reviewed `!v*-voice` filter) and `voice-pack-candidate.yml` (`02241739`, unchanged from `d642913d`).

Open merge-admission items (not granted by this seal):

- **A1**: owner GO for the workflow content this PR carries, including the N5 disclosure (`voice-pack-candidate.yml` has no `timeout-minutes` and no draft skip).
- **A2**: explicit owner merge GO. GitHub "mergeable" is not admission.
- **A3**: #732 stays open (its closure needs a real customer install from an approved, publisher-authenticated release). #710 closes only if the owner accepts or waives installed-host item 6.

## Not claimed

Exact-head CI on PR #736 (Linux TC1-TC28, `build:package`, signing job skipped); the `@codex review` round and the per-issue evidence comments (plan D4); race-free containment; any signed or published Voice Pack; installed-host speech; owner key custody; #732 delivery; merge or release.

## Disposition

Sealed. The seal records add no source, test, workflow or plan change. Merge admission is listed in `MERGE-ADMISSION.md`.
