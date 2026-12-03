# MERGE ADMISSION: #699 SSDF emitter for non-release change classes (recovered onto main)

**Status**: sealed (SESSION SEAL ledger #1066, report `SUBSTANTIATE.md`), NOT admitted. No PR exists yet; the operator opens it as a draft. Owner items A1-A3 are open.
**Plan**: `.failsafe/governance/plans/plan-699-ssdf-governance-emit.md`, iteration 5, sha256 `2a13853defebc1d6682e1bc09a85c820d35106d24801245097b661a00622ee31`
**Base**: `origin/main` `ad94b9dd5ee299eb05659f19a678dacb918e5ea9`, re-fetched and unchanged at seal time

## Exact-head evidence

| Item | Value |
|---|---|
| Pre-seal head (sealed head) | `e4d514e409642811b22298eabb83ae4460eea65c` |
| Seal commit | the commit that adds this file: records only (`SUBSTANTIATE.md`, this file, `entry-1066-spec.json`, the substantiate gate and provenance, META_LEDGER #1066, GOVERNANCE_INDEX, SYSTEM_STATE). Every path is admissible for issue 699 and session `2026-12-03T1705-beec03` (plan Definitions, pushed-head rule). No source, test, workflow or plan change after `e4d514e4`. |
| Governance chain | #1056 RESEARCH BRIEF; #1057, #1058, #1060 VETO; #1059, #1061, #1062 PLAN; #1063 PASS L2; #1064 IMPLEMENT; #1065 IMPLEMENTATION ADDENDUM (`5213a7fd...7b25`); #1066 SESSION SEAL |
| Phase 1 recovery | `cdeb4077` = cherry-pick -x of `7227df3f` on `ad94b9dd`; README `43f77d7d`, emitter `aad8d126`, test `9e20788f` identical |
| Tests (LD16) | 27/27, none skipped, at `e4d514e4` (prefix `tmp.pzgFlVKrEG`, empty at start); red against the pre-guard emitter 21 failures, 4 errors |
| Mutations (LD16) | M1-M18 killed by their named killers at `e4d514e4` (prefix `tmp.VIC02vrIfo`) |
| Step 7.4 | emitter with the six pins: `**SSDF Practices**: PS.2.1`, equal to the independent Q1 recomputation over `ad94b9dd...e4d514e4` (72 files); frozen CLI negative control exit 2 |
| `test:node` | 1283 tests; head 2 fail (T13 (g), LD20), main 3 fail (the same plus T7); strict subset, no new failure |
| Extension host (focused, PowerShell, native PATH) | `#707` suites and bicameral install-handler: 50 passing, 11 pending, 2 failing at both head and main (the same two host pip-resolution cases); `#707` tar failures seen under Git Bash do not reproduce |
| Ledger | verify-ledger post-anchor clean (boundary 382) and ledger-fork rc 0, before and after the #1066 append |
| Publication boundary | added files 0; META_LEDGER 26/26, SHADOW_GENOME 4/4; repo-wide 698 = main (rc 1, pre-existing debt) |
| Identifier and path scan | every commit in `ad94b9dd..e4d514e4` (16) and every message: 0 hits |
| Seal #1066 | content `c1cec088...6195` (LF sha256 of `SUBSTANTIATE.md`), previous `5213a7fd...7b25`, chain `3f915258...b943`; substantiate gate written with ai_provenance (substantiate / claude) |
| Pre-merge evidence still required | exact-head CI on the pushed head, including `PR Full Test` / `Full Test Suite (test:all)`; the `@codex review` round with each finding answered (a source change returns through implement and a new seal) |

## Open owner items

- **A1 (open)**: explicit owner merge GO after the seal, by a history-preserving merge commit. GitHub "mergeable" is not admission.
- **A2 (open)**: standing Step 7.4 adoption of the emitter for other governance cycles is the owner's acceptance decision (owner comment 2026-11-17 17:13); this seal does not claim it.
- **A3 (open)**: lane order. If any lane (#701, #742, #736 or another) lands on main before #699, plan Phase 3 step 5 applies: merge main, resolve conflicts (the `tools/governance/README.md` add/add collision with #701 is a source change), re-chain the ledger, and implement and substantiate again with a new pre-seal head, pinned base and Q1 recomputation. This seal does not carry over.

## Not authorized by this record

Ready-for-review, merge, labels, comments, dispatch, signing, tagging, release or publication.
