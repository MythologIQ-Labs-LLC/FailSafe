# AUDIT REPORT

**Date**: 2026-12-04
**Phase**: GATE (/qor-audit, Qor-logic 0.176.1), re-audit after VETO #1085
**Target**: `.failsafe/governance/plans/plan-723-publication-scope.md` (iteration 6, sha256 0172950f169dafbc7add04ca5d624901dd42191c6a2de09809f90a12ff0d0b37, verified; supersedes iteration 5 4b4a9a5e..., preserved as blob 1796e448 at f31df8f6)
**Branch / head**: local `pr723/fix-719-publication-scope` at c0431fa6 (plan commit) on audit commit ab309624 (#1085); pushed sealed head d7877bbc
**Session**: `2026-12-03T1651-b6fe26` (plan #1086, chained from audit #1085)
**Risk Grade**: L3
**Mode**: solo, by the fresh-context Judge that issued VETO #1085. It did not write the plan. Every V1 claim was re-measured on Judge fixtures.

## Verdict: PASS

### Summary

Iteration 6 answers V1 in full. LD16 now applies on every platform:
- Git reports `core.filemode` false: the cached index mode, read with the LD15 argv;
- true or unset: the observed bit;
- anything else: refuse.

The Judge emulated that rule with real Git 2.55 Windows and Node. It agrees with what `git add` stages for all 11 boolean spellings, unset included, and for three file kinds: 0 mismatches in 33 cases. The diff from iteration 5 contains exactly the claimed changes; LD15 and LD17 are untouched. M4 and M3 are red natively on d7877bbc and are not vacuous. The records verify.

## Diff scope (ab309624..c0431fa6)

Files changed:
- the plan;
- `plan-iter6/filemode-staging-probe.sh` and `.log` (new);
- the `plan-iter6.json` gate and its provenance; `plan.json` and its provenance;
- GOVERNANCE_INDEX (one Last Reviewed line);
- META_LEDGER (#1086).

No source, test, contract or workflow file is touched.

Plan hunks:
- iteration header;
- limitation (Windows trigger, N1 branch-dependent config, N2 branch stays checked out with the files staged);
- LD16, now on every platform, with the Windows rationale, the default-init note, the read once in `captureApprovedFiles` before the first `lstat` (N3) and the N6 wording;
- F3 verification paragraph;
- probe row 13 disposition;
- Phase 5 contract sentence and FX885 text;
- the note on the mock-suite move to 100644 on Windows;
- M4 added;
- M3: runs natively, no `hash-object` before the read, stray newline in `'perhaps'` removed;
- F2 expected-seen filter;
- red-first protocol steps 1, 2 and 4;
- post-consent disposition;
- boundary-regression row;
- the new "Audit note dispositions (iteration 5, audit #1085)" section;
- FX885 inventory row, D1, D4, CI command text.

LD15 and LD17 text, the Phase 5 helper list and the Simplification Test are unchanged.

## V1 re-verification (Judge, Git 2.55.0.windows.3, native win32)

**Emulation of the iteration-6 rule:**
- The rule: the guarded `config --type=bool --get core.filemode` read; `false` gives the guarded `ls-files --stage` mode, or 100644 for an untracked file; `true`, empty, or rc 1 empty gives Node's `lstat` executable bit; anything else refuses.
- Compared with the staged mode after a content edit and `git add`, for a tracked 100755 file, a tracked 100644 file and a new file.

| core.filemode | tracked 100755 | tracked 100644 | new file |
|---|---|---|---|
| true, yes, on, 1, 2 | 100644 / 100644 | 100644 / 100644 | 100644 / 100644 |
| false, no, off, 0, empty | 100755 / 100755 | 100644 / 100644 | 100644 / 100644 |
| unset | 100644 / 100644 | 100644 / 100644 | 100644 / 100644 |

(approved / staged; 0 mismatches in 33 cases)

- **Defaults:** a default Windows `git init` writes `core.filemode=false`, so default Windows repositories keep the d7877bbc cached-mode behavior, as the plan states.
- **Invalid values:** `maybe` and `garbage` still fail every Git command (rc 128), so the flow refuses upstream (#1085 matrix).
- **Branch-dependent config:** an `includeIf onbranch:` flip after `checkout -b` leads to a refusal after staging, which fails closed. It is now disclosed in the limitation, which also states that the branch stays checked out with the files staged and nothing is committed or pushed (N1 and N2 adopted).
- **Pre-consent safety of the read on Windows:** row 13/13' starts 0 children on the #1085 hostile fixture, and F2's allowlist carries the `config --type=bool --get core.filemode` prefix.
- **The author's probe** (`plan-iter6/filemode-staging-probe.sh` and `.log`) agrees with the Judge's measurements: staged 100644 with true and unset, 100755 with false; init writes false; no exec bit from Node `lstat`.

## Tests

- **M4 is red natively on d7877bbc.** The #1085 Judge run of the compiled d7877bbc flow, with filemode true and with it unset, returned `noop` (`staged executable mode differs`), created the branch, and staged 100644 after approving 100755. M4 requires `committed` and approved == committed, so it is not vacuous. After the fix it commits 100644 on Windows. Under the linux override it is green, as the plan says; the native Windows run is its red proof.
- **M3 is red natively on d7877bbc.** d7877bbc never issues the filemode read, so the injected answers are never consulted and the snapshot returns `ok`. M3 demands the refusal. The assertion that no `hash-object` comes before the read pins N3. The real `maybe` assertion is a fail-closed pin, green on both.
- **Mock suites.** In `governedCommitFlow.test.ts` `defaultFor`, `governedCommit.test.ts` `bindGit` and their siblings, the guarded filemode read (argv[0] is `--no-optional-locks`, no `status`) falls through to the catch-all `{ code: 0, stdout: '' }`. That keeps the observed bit, which is 100644 for the real temp files on Windows, the same value the mocked `ls-files --stage` returned. `governedCommitSelection.test.ts:94` sets `core.filemode true` on POSIX only and expects the observed bit, so it is unchanged. The claim of no assertion change is plausible, and any edit must be named in the implement report.

## Records

| Check | Result |
|---|---|
| Plan hash (LF) | 0172950f... = claimed = `plan.json` / `plan-iter6.json` `plan_sha256` = #1086 Content Hash; committed blob has 0 CR; `supersedes_plan_sha256` 4b4a9a5e... |
| #1086 chain | `chain_hash(0172950f..., 181c2dd3...)` = b3c624587fd570369adc7b6f122223ed0f14661c3a36e340868c78e58a2f7e07, recomputed |
| Gate provenance | `verify_sidecar` plan-iter6.json and plan.json: payload_ok, hmac_ok |
| `verify-ledger --post-anchor --boundary 382` | post-anchor clean |
| `governance:ledger-fork` | rc 0 (1104 entries) |
| `test:citation-parity` | rc 0 (58 plans) |
| Publication boundary (`collect_findings`, archive trees) | ab309624 728, c0431fa6 728; identical finding strings; 2 added files, 0 findings |
| Added lines | 0 non-ASCII bytes; 0 local-path or owner-identifier hits |

## Notes for the implement and seal Judges (non-blocking)

- **N1**: M4's POSIX rationale ("the observed bit is 0755") holds only if the fixture sets the disk mode. With `update-index --chmod=+x` the disk stays 0644, and approved and staged are both 100644. The M4 assertion (`committed`, approved == committed) holds either way. Do not assert 100755 on POSIX unless the fixture `chmod`s the file.
- **N2**: the Phase 5 helper list still describes `readFileModePolicy` as "memoized per snapshot call". Implement it as one eager call at the start of `captureApprovedFiles`, before the first `lstat`, as LD16 now states. M3 enforces the order.
- **N3**: F2's expected-seen filter should key on the fixture's actual `core.filemode` value, not on `process.platform`.
- **N4**: carried forward. Measure the 200-line target for `governedCommitSelection.ts` in the implement report.

## Disposition

PASS. Next: /qor-implement Phase 5 under the red-first protocol (steps 1-4), then an independent substantiation. Branch-local; nothing pushed.
