# MERGE ADMISSION: #699 SSDF emitter for non-release change classes (recovered onto main)

**Status**: re-sealed after the merge of main 7312c2a9 (SESSION SEAL ledger #1141, report `SUBSTANTIATE-merge.md`), NOT admitted. Draft PR #743. Owner items A1-A3 are open.
**Plan**: `.failsafe/governance/plans/plan-699-ssdf-governance-emit.md`, iteration 5, sha256 `2a13853defebc1d6682e1bc09a85c820d35106d24801245097b661a00622ee31` (unchanged by the merge)
**Base**: `origin/main` `7312c2a93910d472d11bf2719186cb75670e36c8`, re-fetched and unchanged at seal time
**Superseded**: the earlier seal (#1066, now #1139 after the re-chain) at pre-seal head `e4d514e4` against `ad94b9dd`, pushed as `66396ba5`, does not carry over (plan Phase 3 step 5).

## Exact-head evidence

| Item | Value |
|---|---|
| Pre-seal head (sealed head) | `97fa2d4bf2955def413cb1dcdfc255933c0f7c25` (descends from merge `345e337a`) |
| Seal commit | the commit that refreshes this file: records only (`SUBSTANTIATE-merge.md`, this file, `entry-1141-spec.json`, the substantiate gate and provenance, META_LEDGER #1141, GOVERNANCE_INDEX, SYSTEM_STATE). Every path is admissible for issue 699 and session `2026-12-03T1705-beec03` (plan Definitions, pushed-head rule). No source, test, workflow or plan change after `97fa2d4b`. The push fast-forwards `66396ba5`. |
| Merge | `345e337a` = merge of `7312c2a9` into `66396ba5` (first parent); conflicts in governance records only; re-chain `LEDGER-RECHAIN.md`, recomputed independently by the seal Judge |
| Governance chain (re-chained) | #1129 RESEARCH BRIEF; #1130, #1131, #1133 VETO; #1132, #1134, #1135 PLAN; #1136 PASS L2; #1137 IMPLEMENT; #1138 IMPLEMENTATION ADDENDUM; #1139 SESSION SEAL (superseded); #1140 IMPLEMENT (merge); #1141 SESSION SEAL |
| Tests (LD16) | 27/27, none skipped, at `97fa2d4b` (prefix `tmp.FBZSu2KqlE`, empty at start) |
| Mutations (LD16) | M1-M18 killed by their named killers at `97fa2d4b` (prefix `tmp.DpSeB51PlT`) |
| Step 7.4 | emitter with the six pins (`--expect-head 97fa2d4b`, `--expect-base 7312c2a9`): `**SSDF Practices**: PS.2.1`, equal to the independent Q1 recomputation over `7312c2a9...97fa2d4b` (86 files); frozen CLI negative control exit 2 |
| `test:node` | 1610 tests, 1572 pass, 0 fail, 38 skipped; compile rc 0; citation-parity rc 0 |
| Ledger | verify-ledger post-anchor clean (boundary 382), ledger-fork rc 0, governance-health 8/8, intent lock VERIFIED, verdict_reconcile 0 |
| Publication boundary | added files 79, 0 findings; every modified file at main's count (META_LEDGER 28, SHADOW_GENOME 5, SYSTEM_STATE 4); repo-wide 724 = main (rc 1, pre-existing debt) |
| Identifier and path scan | branch content against main, the merge resolution, and all 20 branch commit messages: 0 hits |
| Seal #1141 | content `30273092...7f55` (LF sha256 of `SUBSTANTIATE-merge.md`), previous `09c573fa...0da1`, chain `2afb9365...faca7`; substantiate gate `substantiate-iter2.json` with ai_provenance (substantiate / claude) |
| Pre-merge evidence still required | exact-head CI on the pushed head, including `PR Full Test` / `Full Test Suite (test:all)`; the `@codex review` round with each finding answered (a source change returns through implement and a new seal) |

## Lane interaction

#723's lane also re-chains its branch-local entries to #1129 and later. Whichever of #723 and #743 merges second must merge main again, re-chain its ledger and Shadow Genome entries after the first lane's tail, and (for #699) return through implement and substantiate per plan Phase 3 step 5. This seal does not carry over past such a merge.

## Open owner items

- **A1 (open)**: explicit owner merge GO after the seal, by a history-preserving merge commit. GitHub "mergeable" is not admission.
- **A2 (open)**: standing Step 7.4 adoption of the emitter for other governance cycles is the owner's acceptance decision (owner comment 2026-11-17 17:13); this seal does not claim it.
- **A3 (open)**: lane order, including #701 (whose `tools/governance/README.md` add/add collision is a source change) and #723. If any lane lands on main before #699, plan Phase 3 step 5 applies again: merge main, resolve conflicts, re-chain the ledger, and implement and substantiate again with a new pre-seal head, pinned base and Q1 recomputation.

## Not authorized by this record

Ready-for-review, merge, labels, comments, thread resolution, dispatch, signing, tagging, release or publication.
