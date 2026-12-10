# SUBSTANTIATION REPORT (merge): plan-699-ssdf-governance-emit (iteration 5), main 7312c2a9 merged

**Timestamp**: 2026-12-04T02:08:05Z
**Phase**: SUBSTANTIATE
**Judge**: The Qor-logic Judge, a fresh-context independent subagent. It authored none of the research, plan, audits, code, tests, merge, re-chain or implementation records, and did not take part in the earlier seal (now #1139).
**Session**: `2026-12-03T1705-beec03`
**Target**: branch `fix/699-ssdf-governance-emit`, draft PR #743 (pushed head before this seal `66396ba5`, the old seal commit)
**Plan step**: Phase 3 step 5 (iii), substantiation after the merge of main
**Pre-seal head**: `97fa2d4bf2955def413cb1dcdfc255933c0f7c25` (the value of `--expect-head` and the sealed head; descends from merge `345e337a`)
**Pinned base**: `7312c2a93910d472d11bf2719186cb75670e36c8` (`origin/main`, re-fetched at seal time)
**Plan**: `.failsafe/governance/plans/plan-699-ssdf-governance-emit.md` iteration 5, sha256 `2a13853defebc1d6682e1bc09a85c820d35106d24801245097b661a00622ee31` (committed blob at the pre-seal head; unchanged, so no return to /qor-audit)
**Authority chain (re-chained numbers)**: #1129 RESEARCH BRIEF; #1130, #1131, #1133 GATE TRIBUNAL VETO; #1132, #1134, #1135 PLAN; #1136 GATE TRIBUNAL PASS L2; #1137 IMPLEMENT; #1138 IMPLEMENTATION ADDENDUM; #1139 SESSION SEAL at `e4d514e4` against `ad94b9dd` (does not carry over); #1140 IMPLEMENT (merge of main 7312c2a9, `IMPLEMENTATION-merge.md`)
**Risk Grade**: L2
**change_class**: governance (non-release; no version bump, tag or CHANGELOG stamp)
**Tooling**: qor-logic 0.176.1 (frozen, not modified), QOR_SKILL_ACTIVE=substantiate, QOR_MODEL_FAMILY=claude; CPython 3.11.9; Git Bash on Windows 11 Pro

## VERDICT: PASS (SESSION SEAL, Entry #1141)

Reality = Promise. The merge is a true merge with only governance records resolved, the re-chain recomputes exactly, the #699 source is byte-identical to the previously sealed line, all 27 tests pass and all 18 mutants are killed under LD16, and the seal-time emitter line equals the independent Q1 recomputation at the new pins.

## 1. Merge and re-chain (independently recomputed)

- `345e337a` has two parents: `66396ba5` (first) and `7312c2a9`. `66396ba5` and `7312c2a9` are both ancestors of the pre-seal head. `git merge-base 66396ba5 7312c2a9` = `ad94b9dd`.
- Re-running the merge with `git merge-tree --write-tree 66396ba5 7312c2a9` conflicts in exactly six governance records: `.agent/staging/AUDIT_REPORT.md`, `.qor/session/current`, `docs/GOVERNANCE_INDEX.md`, `docs/META_LEDGER.md`, `docs/SHADOW_GENOME.md`, `docs/SYSTEM_STATE.md`. The committed merge tree differs from the automatic merge tree only in those six paths plus the two added evidence files `LEDGER-RECHAIN.md` and `rechain699.py`. No source, test or workflow file conflicted. The `tools/governance/README.md` collision with #701 does not arise (#701 is not on main).
- `.agent/staging/AUDIT_REPORT.md` and `.qor/session/current` at the merge and at the pre-seal head are the `66396ba5` blobs (this cycle's values, step 5 (ii)).
- META_LEDGER and SHADOW_GENOME: main's committed files are exact byte prefixes of the merge and of the pre-seal head. The appended tails are ASCII.
- Ledger: the Judge recomputed Previous Hash and Chain Hash with `qor.scripts.ledger_hash.chain_hash` for #1129-#1140 starting from main's #1128 seal `cb8e27db...3362`. Every Previous Hash links and every Chain Hash matches; #1139 chain `d1dc5a76...aef7`, #1140 chain `09c573fa49b868ba216e3ac9762da84b49a987158c82227b5ac218584c510da1`. All 11 rows of the `LEDGER-RECHAIN.md` per-entry table equal the recomputed values. Each re-appended entry has the same Content Hash as its branch-local original, and with entry numbers and 64-hex hashes masked the old and new entry texts are identical (3 changed lines per entry; #1139 additionally gains only the blank line before #1140).
- Shadow Genome: Failure Entries #383-#386 are #415-#418 (+32) after main's #414. The tail has the same line count, 8 changed lines: 4 headers and 4 `ledger Entry #N` citations (#1057, #1058, #1060, #1065 to #1130, #1131, #1133, #1138, all +73). With `#N` masked every changed line is identical.
- Plain `#N` left untouched: the only in-range bare number in the re-appended tail is "the #701 branch already holds #1056", which names #701's own branch-local entry, and "#742 ends at #1084" names #742's. Rewriting them would falsify those statements, so leaving bare cross-lane `#N` unmapped is correct. The re-appended ledger Decision and Target texts keep their original numbers by the precedent rule (`issue-660/LEDGER-RECHAIN-R2.md`, `issue-463/LEDGER-RECHAIN-R3.md`), mapped by the table.
- Status documents: the Judge matched every lane-only line of `66396ba5` to its merged counterpart with numbers masked. GOVERNANCE_INDEX 23 remapped citations, SYSTEM_STATE 3 (2 in the section, 1 in the Last Updated line), total 26, all in range with the right offset; no in-range lane citation was left unmapped. Every GOVERNANCE_INDEX line of main is present in the merge except two census lines that carry the branch's own pre-existing recount (80 of 112), which the branch already held. Main's SYSTEM_STATE Last Updated body is carried verbatim as the tail of the merged line. Each of the nine trailing clauses the implementer dropped from the lane's old Last Updated line is present verbatim in main's line, so nothing from either side was lost.

## 2. #699 source byte identity

At the pre-seal head, these blobs equal `66396ba5`: `tools/governance/ssdf_governance_emit.py`, `ssdf_source_binding.py`, `test_ssdf_governance_emit.py`, `test_ssdf_governance_emit_state.py`, `README.md`, `.gitignore`, the plan, `mutants699.py` and the research brief. Main changed neither `.gitignore` nor anything under `tools/` since `ad94b9dd`. `git ls-files -v` shows no skip-worktree or assume-unchanged entry.

## 3. Re-runs at the pre-seal head (LD16)

Run from Git Bash; each `-X pycache_prefix` was a fresh mktemp directory under the system temporary directory, checked empty at start. Raw logs stay local; only digests are recorded.

| Run | Command form | Prefix basename | Result | Raw log sha256 |
|---|---|---|---|---|
| both test modules | `python -I -X pycache_prefix=<fresh> -m unittest discover -s tools/governance -p "test_ssdf_governance_emit*.py" -v` | `tmp.FBZSu2KqlE` | 27 ran, OK, 0 skipped | `71a90c313846980f0a2b524b2ae634655a62cfe440717fdde713444bd8107fb2` |
| mutation map | `python -X pycache_prefix=<fresh> .failsafe/governance/evidence/issue-699/mutants699.py` | `tmp.DpSeB51PlT` | control exit 0; M1-M18 all killed by their named killers; 19 child prefixes, each empty | `ae0fdc9c67ced6417af4cc586b6c3cadb3cb341f2e56c42827201cac7d300978` |
| Step 7.4 emitter | see section 4 | `tmp.AsUNoIwh8R` | exit 0, `**SSDF Practices**: PS.2.1` | - |

| Check | Result |
|---|---|
| `npm run compile` | rc 0 |
| `npm run test:citation-parity` | rc 0 (59 tracked plans) |
| `npm run test:node` | 1610 tests, 1572 pass, 0 fail, 38 skipped (raw log sha256 `e1fe455d89a18a8c7fb8fcdbd2cf776c1cc4d04727423e2a2d55ba207887e8bd`); no failure, so no new failure against main |

## 4. Step 7.4 and Q1 (self-referential first use)

- Installed frozen files equal the pins: `ssdf_tagger.py` `055cfec8...166a`, `version_applicability.py` `64782f68...15ac`.
- Q1: `git diff --name-only 7312c2a93910d472d11bf2719186cb75670e36c8...97fa2d4bf2955def413cb1dcdfc255933c0f7c25` lists 86 files. Frozen `compute_tags("governance", files)` -> `['PS.2.1']`; `format_tag_line` -> `**SSDF Practices**: PS.2.1`.
- Emitter: `python -I -X pycache_prefix=<fresh> tools/governance/ssdf_governance_emit.py --change-class governance --base-ref origin/main --repo-root . --expect-head 97fa2d4b... --expect-base 7312c2a9... --plan .failsafe/governance/plans/plan-699-ssdf-governance-emit.md --expect-plan-sha256 2a13853d... --evidence-issue 699 --session 2026-12-03T1705-beec03` -> exit 0, `**SSDF Practices**: PS.2.1`. Equal to Q1.
- Negative control: `qor-logic scripts ssdf_tagger --change-class governance ...` exits 2 (the frozen CLI rejects the class), which is why Step 7.4 uses the emitter (plan Q2). Seal #973 of the earlier local line does not apply.

## 5. Ledger and governance state

| Check | Result |
|---|---|
| `qor-logic verify-ledger --post-anchor --boundary 382` | post-anchor clean (pre-anchor residuals disclosed) |
| `npm run governance:ledger-fork` | rc 0 (1158 entries inspected) |
| `qor-logic governance-health --profile skill-entry` | 8/8 OK |
| `qor-logic reliability intent_lock verify --session 2026-12-03T1705-beec03` | VERIFIED |
| `verdict_reconcile --report .agent/staging/AUDIT_REPORT.md --artifact .qor/gates/2026-12-03T1705-beec03/audit.json` | 0 findings |

## 6. Publication boundary (Step 4.6.14, three-part rule)

Counted with `qor.scripts.publication_boundary_lint` (structural scope; no operator overlay present) over the committed trees, cross-checked with `collect_findings` in git mode on the clean worktree (724).

- (a) Added files against main: 79, total findings 0.
- (b) Modified files, base -> head: META_LEDGER 28 -> 28, SHADOW_GENOME 5 -> 5, SYSTEM_STATE 4 -> 4, GOVERNANCE_INDEX 0 -> 0, AUDIT_REPORT 0 -> 0, `.gitignore` 0 -> 0, session pointer 0 -> 0. No per-file difference anywhere in the tree.
- (c) Repository-wide: main `7312c2a9` 724, pre-seal head 724. The repository-wide exit 1 is pre-existing debt, not a pass.
- Identifier and local-path scan: the branch's content against main (all added lines of `git diff 7312c2a9 97fa2d4b`), the merge resolution against the automatic merge, the two later commits, and the messages of all 20 branch commits not on main: 0 hits. The 45 hits in `git diff 66396ba5 345e337a` come from main's own commits (present in `git diff ad94b9dd 7312c2a9`) and are excluded by rule. The path-bearing originals of the earlier line are not tracked, and no committed #699 file has their digests.

## Pushed-head rule

The seal commit adds only admissible paths for issue 699 and session `2026-12-03T1705-beec03`: this report, `MERGE-ADMISSION.md`, `entry-1141-spec.json`, the substantiate gate and provenance files, META_LEDGER #1141, GOVERNANCE_INDEX and SYSTEM_STATE. No source, test, workflow, plan or session-pointer change after `97fa2d4b`.

## Not authorized by this record

Ready-for-review, merge, labels, comments, thread resolution, dispatch, signing, tagging, release or publication. Standing Step 7.4 adoption of the emitter stays the owner's decision.
