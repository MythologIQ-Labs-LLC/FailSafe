# LEDGER-RECHAIN: #699 SSDF emitter (merge of main 7312c2a9, plan Phase 3 steps 4 and 5)

Branch-local entries recorded after the merge base `ad94b9dd` were re-appended after main's last entries, because #736 (merged as `33d3d2f6`) and #742 (#463 PR-2, merged after it; main tip `7312c2a9`) added META_LEDGER #1056-#1128 (Merkle seal of #1128 `cb8e27dbef674430f69635e1fcb69b5878eeaa1113b4d72096c9a0f0a0af3362`) and SHADOW_GENOME Failure Entries #383-#414 to main. Main's two files are byte prefixes of the merged files. Rule source: plan Phase 3 step 4 (ledger mechanics) and step 5 (ii), following `a1922f6b` (`issue-660/LEDGER-RECHAIN-R2.md`), #723's `LEDGER-RECHAIN.md` round 2 and #742's round 3 (`issue-463/LEDGER-RECHAIN-R3.md`, the rule fixed by audit #1110 V1). Script: `rechain699.py` (inputs read from git: merge base `ad94b9dd`, pre-merge head `66396ba5`, main `7312c2a9`).

Branch-local entries were determined by byte-prefix comparison, not assumed: at `66396ba5` both files begin with the `ad94b9dd` file byte for byte, and the tails hold exactly META_LEDGER #1056-#1066 (11 entries) and Failure Entries #383-#386 (4 entries). Main `7312c2a9` also begins with the `ad94b9dd` files.

## Rules

1. **META_LEDGER (text unchanged)**: branch entries #1056-#1066 become #1129-#1139 (+73), in order. Only the header number, Previous Hash and Chain Hash change. Content Hash, Target and Decision text are unchanged, including any ledger or Shadow Genome numbers the Decision text cites (so the re-appended Decision and Target texts still cite their original numbers, for example "GATE TRIBUNAL PASS #1063"; those are historical branch-local numbers, mapped by the table below). Previous/Chain are recomputed with the installed `qor.scripts.ledger_hash.chain_hash` (Qor-logic 0.176.1) starting from main's #1128 seal. Before re-chaining, the script checks each old entry's Chain Hash against its Content and Previous Hash and that the old entries link to each other. New tail chain: `d1dc5a7608797b681c7fe40ff59b02b9bbebe1bb0852358470f91cc8f607aef7` (seal, formerly #1066 `3f91525807be008ffaa093832b5d6910d1403966cedbc5b68295fdbbb2a1b943`).
2. **SHADOW_GENOME (citations remapped)**: branch Failure Entries #383-#386 become #415-#418 (+32). In each re-appended entry, one regex pass over the old text remaps the header number and every in-entry branch-local citation in the forms `Entry #N` (ledger, #1056-#1066, +73), `SG #N` and `Failure Entry #N` (Shadow Genome, #383-#386, +32). Each match maps from its old number in a single pass, so the overlapping ranges cannot double-shift. Bare `#N` is deliberately not remapped: in these entries bare numbers name other lanes or issues (`the #701 branch already holds #1056`, `#742 ends at #1084`, issue numbers), and rewriting them would falsify those statements. Main's numbers and every number outside the two ranges stay unchanged. The branch entries cite none of main's #1056-#1128 or SG #383-#414 entries in the remapped forms.

Verification (`git show` of the three revisions against the working tree, CRLF-normalized): the merged META_LEDGER begins with main's file byte for byte, and the appended tail differs from the branch tail in exactly 33 lines (11 headers, 11 Previous Hash lines, 11 Chain Hash lines). The merged SHADOW_GENOME begins with main's file, and its tail differs in exactly 8 lines (4 headers plus the 4 lines that carry the 4 citations below). With numbers and hashes masked, every changed line is identical. Both appended tails are ASCII.

## Remapped Shadow Genome citations

4 citations: 4 branch-local ledger numbers (+73) and 0 branch-local Shadow Genome numbers (+32).

| Old SG # | New SG # | Preceding text | Old text | New text |
|---|---|---|---|---|
| 383 | 415 | overed-iter1.md; ledger | `Entry #1057` | `Entry #1130` |
| 384 | 416 | overed-iter2.md; ledger | `Entry #1058` | `Entry #1131` |
| 385 | 417 | overed-iter3.md; ledger | `Entry #1060` | `Entry #1133` |
| 386 | 418 | TATION ADDENDUM, ledger | `Entry #1065` | `Entry #1138` |

## Per-entry table

| File | Branch-local # | New # | Old Previous | New Previous | Old Chain | New Chain | Content Hash |
|---|---|---|---|---|---|---|---|
| META_LEDGER | 1056 | 1129 | 404c6f50b7595155495f38681c14badd08fbcaddaadbd729800c8f8f6a6ef8b9 | cb8e27dbef674430f69635e1fcb69b5878eeaa1113b4d72096c9a0f0a0af3362 | 45d5ebe827745cd0c6c4425ee2d5556ec7557cc9fbfec87401db2e0dcf9ebddd | 4c886e5c489e01db3af588e7129aff39dffe6d8f7f5d38e5e67c472f888e0c23 | db9e4c96208d54c1a5ddb41311d2806ed182acc9854a4aac225114d3460a747c |
| META_LEDGER | 1057 | 1130 | 45d5ebe827745cd0c6c4425ee2d5556ec7557cc9fbfec87401db2e0dcf9ebddd | 4c886e5c489e01db3af588e7129aff39dffe6d8f7f5d38e5e67c472f888e0c23 | fd7563a4cafef07b6a6b72f28190ce26ceb62e8763950f2eb9709f6ed4382b7f | 88b54f68d1450350f465045c94a8bdf62ee54ec90161d84d326fd9bd26ae1290 | 5b3369065bba9a08e6a7b44e63ce999ce1bcd213744d2c91a75f9ab82a87ec8d |
| META_LEDGER | 1058 | 1131 | fd7563a4cafef07b6a6b72f28190ce26ceb62e8763950f2eb9709f6ed4382b7f | 88b54f68d1450350f465045c94a8bdf62ee54ec90161d84d326fd9bd26ae1290 | 0fac3ed9a88ba6abfab07b42ea764680b02d9f68c80e1ecd975fdf75823537db | fb2ea1954bb0b920d8d592b45dd4a67d10d8d27c7e86f955fb5634dbaddea837 | ccf0fce8e723801e28282b32f0dfca063c67243cde34ec6da40838decd029756 |
| META_LEDGER | 1059 | 1132 | 0fac3ed9a88ba6abfab07b42ea764680b02d9f68c80e1ecd975fdf75823537db | fb2ea1954bb0b920d8d592b45dd4a67d10d8d27c7e86f955fb5634dbaddea837 | 2a34e9a601e31eba8db8f55a90e2b853052118d278762eb3fd1ff80c37d55246 | 026ca0caa7bdad86430a224a74ae60578c15a993717bfa01af88ba24df3f7bd3 | ada820574a9c447aa9b17ac2cfee5aac5af6b5cbc340bceb4e28358bb6f8e019 |
| META_LEDGER | 1060 | 1133 | 2a34e9a601e31eba8db8f55a90e2b853052118d278762eb3fd1ff80c37d55246 | 026ca0caa7bdad86430a224a74ae60578c15a993717bfa01af88ba24df3f7bd3 | 25f6518bbd6bb0f10967c1335d7fbe16f118e88c7c261d833ccc3fe83090f4c6 | 264395cff547e830b3574647be6658463643f17892c2dd7d36a761cf30f6fe9e | 468b29b9dcda563ec25b8aa6c799e08b141f81bf7971a62c3373ab2bde027f75 |
| META_LEDGER | 1061 | 1134 | 25f6518bbd6bb0f10967c1335d7fbe16f118e88c7c261d833ccc3fe83090f4c6 | 264395cff547e830b3574647be6658463643f17892c2dd7d36a761cf30f6fe9e | c522902a080b01e41801cfc92073bde68645fd38810a790ec08911e1e57c6002 | 2dada5cb5ae398622d07dd8d054aefe3cbe9d040f933caa943a69f288c3a1c6c | c1335f078886c397bd94be2d1037d798363f414315fe060afeb8980495def4a7 |
| META_LEDGER | 1062 | 1135 | c522902a080b01e41801cfc92073bde68645fd38810a790ec08911e1e57c6002 | 2dada5cb5ae398622d07dd8d054aefe3cbe9d040f933caa943a69f288c3a1c6c | b9ca01e7b2b9e671e961061794a9144c75fab33c18e6b7d29808881ad55a608c | c6ae38d1e2677d1338ba3995091023d4789680a78b08b540f33e083e066a4359 | 2a13853defebc1d6682e1bc09a85c820d35106d24801245097b661a00622ee31 |
| META_LEDGER | 1063 | 1136 | b9ca01e7b2b9e671e961061794a9144c75fab33c18e6b7d29808881ad55a608c | c6ae38d1e2677d1338ba3995091023d4789680a78b08b540f33e083e066a4359 | 8676d75d2e8d3915f22c92e08d86066e33cf347a554fc9a6e1056ccbecfbf190 | ba077df88bf680decd0e97460ab6ab0c8745b249474b30bfa0bea96d85fba118 | 4eddea530ac618cb782b58fa71614d142944bec0ab0fe5875919c350241825f8 |
| META_LEDGER | 1064 | 1137 | 8676d75d2e8d3915f22c92e08d86066e33cf347a554fc9a6e1056ccbecfbf190 | ba077df88bf680decd0e97460ab6ab0c8745b249474b30bfa0bea96d85fba118 | 6860b965d2e14ccfaa31ebe41f78adde62429a2855603126ea4b39d336004cf5 | 665b7362cc644f827bcbcdff369072a59395e299555a55184a049f3278606fd8 | 656bfebafae5bc7a3f2d6ee29e6ede9a6fdb28c0dfd7042d967d5daed835e0d8 |
| META_LEDGER | 1065 | 1138 | 6860b965d2e14ccfaa31ebe41f78adde62429a2855603126ea4b39d336004cf5 | 665b7362cc644f827bcbcdff369072a59395e299555a55184a049f3278606fd8 | 5213a7fdfada07f88bab6d4ee96bc38bb72472ad4e803a37e6e04aea873a7b25 | 9ae8a02152f109a8f92bb27907cb593466ae717b011d5e415da97d9cf0e2922f | f501cba66d63c66b45fcc8d4ad725b5fdac1dde568c0a0363d63fbc60d3f4477 |
| META_LEDGER | 1066 | 1139 | 5213a7fdfada07f88bab6d4ee96bc38bb72472ad4e803a37e6e04aea873a7b25 | 9ae8a02152f109a8f92bb27907cb593466ae717b011d5e415da97d9cf0e2922f | 3f91525807be008ffaa093832b5d6910d1403966cedbc5b68295fdbbb2a1b943 | d1dc5a7608797b681c7fe40ff59b02b9bbebe1bb0852358470f91cc8f607aef7 | c1cec0880a9c9cf2a166fceff8d422a81e30443b69aeb175f10c8e44a4866195 |
| SHADOW_GENOME | 383 | 415 |  |  |  |  |  |
| SHADOW_GENOME | 384 | 416 |  |  |  |  |  |
| SHADOW_GENOME | 385 | 417 |  |  |  |  |  |
| SHADOW_GENOME | 386 | 418 |  |  |  |  |  |

## Status documents (merge resolution, not produced by the script)

Following the round-2 and round-3 practice, the branch's own Last Reviewed lines in GOVERNANCE_INDEX and its SYSTEM_STATE text were remapped in the same way: in this lane's lines only, branch-local ledger numbers (#1056-#1066, written as `#N`) move +73 and branch-local Shadow Genome numbers (`Shadow Genome Failure Entry #N`, #383-#386) move +32. These lines were written by this lane and cite no other lane's ledger numbers in that range. Main's lines and main's numbers are unchanged; one new MERGE AND LEDGER RE-CHAIN line is prepended to GOVERNANCE_INDEX, and SYSTEM_STATE's Last Updated line becomes the merge note, this lane's seal clause, then main's line unchanged (the lane's older trailing clauses were already present verbatim in main's line, checked segment by segment). Hash-bound plan files, reports, gate files and evidence keep their original numbers.

GOVERNANCE_INDEX: 23 citations. SYSTEM_STATE: 3 citations.

| Document / location | Old | New |
|---|---|---|
| GOVERNANCE_INDEX Last Reviewed (SUBSTANTIATE SEAL) | `#1065` | `#1138` |
| GOVERNANCE_INDEX Last Reviewed (SUBSTANTIATE SEAL) | `#1066` | `#1139` |
| GOVERNANCE_INDEX Last Reviewed (IMPLEMENTATION ADDENDUM) | `Shadow Genome Failure Entry #386` | `Shadow Genome Failure Entry #418` |
| GOVERNANCE_INDEX Last Reviewed (IMPLEMENTATION ADDENDUM) | `#1065` | `#1138` |
| GOVERNANCE_INDEX Last Reviewed (IMPLEMENT) | `#1063` | `#1136` |
| GOVERNANCE_INDEX Last Reviewed (IMPLEMENT) | `#1064` | `#1137` |
| GOVERNANCE_INDEX Last Reviewed (AUDIT iteration 5) | `#1063` | `#1136` |
| GOVERNANCE_INDEX Last Reviewed (AUDIT iteration 5) | `#1057` | `#1130` |
| GOVERNANCE_INDEX Last Reviewed (AUDIT iteration 5) | `#1058` | `#1131` |
| GOVERNANCE_INDEX Last Reviewed (AUDIT iteration 5) | `#1060` | `#1133` |
| GOVERNANCE_INDEX Last Reviewed (PLAN iteration 5) | `#1062` | `#1135` |
| GOVERNANCE_INDEX Last Reviewed (PLAN iteration 4) | `#1060` | `#1133` |
| GOVERNANCE_INDEX Last Reviewed (PLAN iteration 4) | `#1061` | `#1134` |
| GOVERNANCE_INDEX Last Reviewed (AUDIT iteration 3) | `#1060` | `#1133` |
| GOVERNANCE_INDEX Last Reviewed (AUDIT iteration 3) | `Shadow Genome Failure Entry #385` | `Shadow Genome Failure Entry #417` |
| GOVERNANCE_INDEX Last Reviewed (PLAN iteration 3) | `#1058` | `#1131` |
| GOVERNANCE_INDEX Last Reviewed (PLAN iteration 3) | `#1059` | `#1132` |
| GOVERNANCE_INDEX Last Reviewed (AUDIT iteration 2) | `#1058` | `#1131` |
| GOVERNANCE_INDEX Last Reviewed (AUDIT iteration 2) | `Shadow Genome Failure Entry #384` | `Shadow Genome Failure Entry #416` |
| GOVERNANCE_INDEX Last Reviewed (PLAN iteration 2) | `#1057` | `#1130` |
| GOVERNANCE_INDEX Last Reviewed (AUDIT iteration 1) | `#1057` | `#1130` |
| GOVERNANCE_INDEX Last Reviewed (AUDIT iteration 1) | `Shadow Genome Failure Entry #383` | `Shadow Genome Failure Entry #415` |
| GOVERNANCE_INDEX Last Reviewed (RESEARCH + PLAN) | `#1056` | `#1129` |
| SYSTEM_STATE Last Updated | `#1066` | `#1139` |
| SYSTEM_STATE section heading | `#1066` | `#1139` |
| SYSTEM_STATE section | `#1065` | `#1138` |

## Other merge resolutions

- `.agent/staging/AUDIT_REPORT.md` and `.qor/session/current` resolve to this cycle's values (the #699 audit report for plan iteration 5 and session `2026-12-03T1705-beec03`), as plan Phase 3 step 5 (ii) requires, because #699 re-runs implement and substantiate next. `verdict_reconcile` compares this report with the session's audit gate (`.qor/gates/2026-12-03T1705-beec03/audit.json`); main's #463 PR-2 report stays in main's history and in its own evidence directory.
- No source, test or workflow file conflicted. The `tools/governance/README.md` add/add collision the plan anticipated comes from #701, which is not on main, so it does not arise.
- FEATURE_INDEX: this branch does not modify `docs/FEATURE_INDEX.md`, so no id collision exists and the FX941 rule (the older claim keeps the id; the newer claim is renumbered) is not exercised. Main's file is taken unchanged.

## Not carried over

The SESSION SEAL (now #1139) was made at pre-seal head `e4d514e4` against base `ad94b9dd` and does not carry over to the merged tree (plan Definitions, pushed-head rule; Phase 3 step 5 (iii)). The next steps are /qor-implement (an IMPLEMENT record for this merge, both test modules and the mutation check re-run on the merged tree) and an independent /qor-substantiate with a new pre-seal head descending from this merge, a new pinned base `7312c2a9` and a fresh Q1 recomputation.
