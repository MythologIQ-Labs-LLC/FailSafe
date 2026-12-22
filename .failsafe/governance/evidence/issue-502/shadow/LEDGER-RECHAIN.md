# LEDGER-RECHAIN: #502 unit B Shadow Genome ledger reference (merge of main 12666aee, plan Q1, seal admission condition A2)

The branch-local entries recorded after the merge base `d06c666b` were re-appended after main's last entries. #753 (#502 unit A, packaging target binding) merged to main as `12666aee1b56a3500bb7e522634a91546420b132` and added META_LEDGER #1153-#1160 (unit A SESSION SEAL #1160, chain `cd60bfcae2bb24f01e833be9b1ed93f6e3aed28d72f4f25ca9eb3e01f17d310c`) and SHADOW_GENOME Failure Entries #421-#422. `git rev-parse origin/main` equalled that commit when the merge was made. Main's two files are byte prefixes of the merged files. Rule source: plan Q1 ("the #699 precedent, `.failsafe/governance/evidence/issue-699/LEDGER-RECHAIN.md`"), which follows `a1922f6b` (`issue-660/LEDGER-RECHAIN-R2.md`), #723 round 2 and #742 round 3 (`issue-463/LEDGER-RECHAIN-R3.md`, the rule fixed by audit #1110 V1). Script: `rechain502b.py`. It is `rechain699.py` with only the docstring, evidence folder, the three revisions and the two shifts changed. Its inputs come from git: merge base `d06c666b`, pre-merge head `703c69d0` and main `12666aee`.

The branch-local entries were found by byte-prefix comparison, not assumed. At `703c69d0`, both files begin with the `d06c666b` file byte for byte. Their tails hold exactly META_LEDGER #1153-#1160 (8 entries) and Failure Entries #421-#422 (2 entries). Main `12666aee` also begins with the `d06c666b` files, and its tails hold unit A's #1153-#1160 and #421-#422.

## Rules (unchanged from the #699 precedent)

1. **META_LEDGER (text unchanged)**: branch entries #1153-#1160 become #1161-#1168 (+8), in order. Only the header number, Previous Hash and Chain Hash change. The Content Hash, Target and Decision text are unchanged, including any ledger or Shadow Genome numbers the Decision text cites. Those numbers are historical branch-local numbers, mapped by the table below. Previous Hash and Chain Hash are recomputed with the installed `qor.scripts.ledger_hash.chain_hash` (Qor-logic 0.176.1), starting from main's #1160 seal. Before re-chaining, the script checks each old entry's Chain Hash against its Content Hash and Previous Hash, and checks that the old entries link to each other. New tail chain: `0ba3fad97a44283b608923096ff02892a0c390b98cc6440a6b6a7e849f74df3e` (seal #1168, formerly #1160 `633b9c88cace9a9081ff1610ad1899b5e9895af70a1b67725c7604d4c2abbaa9`).
2. **SHADOW_GENOME (citations remapped)**: branch Failure Entries #421-#422 become #423-#424 (+2). In each re-appended entry, one regex pass over the old text remaps the header number and every in-entry branch-local citation of the form `Entry #N` (ledger, #1153-#1160, +8), `SG #N` or `Failure Entry #N` (Shadow Genome, #421-#422, +2). Bare `#N` is not remapped (precedent rule). One bare citation exists. Failure Entry #424 (formerly #422) still reads "Iteration 2 closed V1, V2, V3 and N1-N3 of #1154". That is the historical branch-local number of the iteration 1 VETO, now #1162 by the table below. Main's numbers and every number outside the two ranges stay unchanged. Main's unit A entries #1153-#1160 and Failure Entries #421-#422 are not cited by the branch entries.

Verification: the staged META_LEDGER and SHADOW_GENOME blobs begin with main's blobs byte for byte (`cmp` over the first 3071913 and 413928 bytes). With CRLF normalized, the appended tails differ from the branch tails in exactly 24 lines (8 headers, 8 Previous Hash lines, 8 Chain Hash lines) and 4 lines (2 headers and the 2 citation lines below). With numbers and hashes masked, every changed line is identical. Both appended tails are ASCII. `qor-logic verify-ledger --post-anchor --boundary 382` reports post-anchor clean, and `npm run governance:ledger-fork` returns rc 0 (1186 entries).

## Remapped Shadow Genome citations

2 citations: 2 branch-local ledger numbers (+8) and 0 branch-local Shadow Genome numbers (+2).

| Old SG # | New SG # | Preceding text | Old text | New text |
|---|---|---|---|---|
| 421 | 423 | T-PLAN-iter1.md; ledger | `Entry #1154` | `Entry #1162` |
| 422 | 424 | T-PLAN-iter2.md; ledger | `Entry #1156` | `Entry #1164` |

## Per-entry table

| File | Branch-local # | New # | Old Previous | New Previous | Old Chain | New Chain | Content Hash |
|---|---|---|---|---|---|---|---|
| META_LEDGER | 1153 | 1161 | ed09dffc5a2678e045fde86b0b3be9f4f0bffa00290c02bcebb03f51ca9f809c | cd60bfcae2bb24f01e833be9b1ed93f6e3aed28d72f4f25ca9eb3e01f17d310c | 4e1e6b095bb1c5edebeb6312cfe9a0e453ec695310798a506a76fe6669f0fce5 | 031d33fdc906e1cc60abaeeac796902f91f632fb80eda55704023b41b0ce7b34 | 1f0c8e77a5b50df5006cd083561bc538af0d5d324cd7532d4c48ac73084a93cc |
| META_LEDGER | 1154 | 1162 | 4e1e6b095bb1c5edebeb6312cfe9a0e453ec695310798a506a76fe6669f0fce5 | 031d33fdc906e1cc60abaeeac796902f91f632fb80eda55704023b41b0ce7b34 | 81ff5a788d35084e58bf735866abdaf4a159a0163ee52b79c19e01f7888fd4f0 | 2fdba0bbd061a96e806a54fa26c62bd32d0255bdf1b4de6ec968a8003c2855c3 | 0cafb90a81edeaecd94f01af48a0b3064e07113c58e1784e3cce1d090533a214 |
| META_LEDGER | 1155 | 1163 | 81ff5a788d35084e58bf735866abdaf4a159a0163ee52b79c19e01f7888fd4f0 | 2fdba0bbd061a96e806a54fa26c62bd32d0255bdf1b4de6ec968a8003c2855c3 | a48d8b7251568f83d796c91094b081f40eb30d29f2c4d8ee9c34169845a95346 | 88dd128c4373621adf3eac58e5bbfa3860e068e203a2f4094c77ac4af2364b3c | 387ae223e247fc49da110f81bee24ec4291f8f9b7213d7b9127d33106aafa85e |
| META_LEDGER | 1156 | 1164 | a48d8b7251568f83d796c91094b081f40eb30d29f2c4d8ee9c34169845a95346 | 88dd128c4373621adf3eac58e5bbfa3860e068e203a2f4094c77ac4af2364b3c | 1e0e1e131666f3b6742ae5c8eba84bf1ec72c75b19c248c5e517c9f271eb05af | 085379bc3b9d1da7001c546ba03a0bd3213beafd3516651b5627115b85363ab9 | 0ec860263741f7242291a63f887017e9d2811bb6e57824cc59dfc77c58864365 |
| META_LEDGER | 1157 | 1165 | 1e0e1e131666f3b6742ae5c8eba84bf1ec72c75b19c248c5e517c9f271eb05af | 085379bc3b9d1da7001c546ba03a0bd3213beafd3516651b5627115b85363ab9 | de3fc2bdcc9bcb0cce02b13338d88f30d6637c24ae298e4eb5f667ad0a99c1f8 | 92b3ab62fbbeb66279105cd9cd41a4827711c88aa2199cfb58b309a0a4f0ebfb | 88239e1b3d7a2373599469748754753a9a3738ea10ca1eba5166b6d5ed080271 |
| META_LEDGER | 1158 | 1166 | de3fc2bdcc9bcb0cce02b13338d88f30d6637c24ae298e4eb5f667ad0a99c1f8 | 92b3ab62fbbeb66279105cd9cd41a4827711c88aa2199cfb58b309a0a4f0ebfb | 48ef08d7424a2e446a009c4b6c2b6ef165df11b7b99fc311a057988d6ce303e9 | 92632cb7ebc69e7e8750136cdd730505369c5aea3b3471e688ef6a02552f5937 | e64177d7fa17cdb717566c1af2bf73a2cacce45a0acf59dfb6ee96811db22d72 |
| META_LEDGER | 1159 | 1167 | 48ef08d7424a2e446a009c4b6c2b6ef165df11b7b99fc311a057988d6ce303e9 | 92632cb7ebc69e7e8750136cdd730505369c5aea3b3471e688ef6a02552f5937 | 9679a6ccc1bee8625dfc50922d3d5fdf59d7197f323d318912a885ee26f4c642 | c7b5c67f64dc65c3878aa1fea5ce1d535c43979097a5256d7c8115f9fa6dc6af | f8e129432f490bf480aa418cd53469252ad1456b549155f0478bc1e7f4a1e7fa |
| META_LEDGER | 1160 | 1168 | 9679a6ccc1bee8625dfc50922d3d5fdf59d7197f323d318912a885ee26f4c642 | c7b5c67f64dc65c3878aa1fea5ce1d535c43979097a5256d7c8115f9fa6dc6af | 633b9c88cace9a9081ff1610ad1899b5e9895af70a1b67725c7604d4c2abbaa9 | 0ba3fad97a44283b608923096ff02892a0c390b98cc6440a6b6a7e849f74df3e | 778289560aecf825802c6eee85729d1f5388e1b476faba51f6467a27fee67efd |
| SHADOW_GENOME | 421 | 423 |  |  |  |  |  |
| SHADOW_GENOME | 422 | 424 |  |  |  |  |  |

## Status documents (merge resolution, not produced by the script)

The #699 practice applies. In this lane's own GOVERNANCE_INDEX Last Reviewed lines, branch-local ledger numbers (#1153-#1160, written as `#N`) move +8 and `Shadow Genome Failure Entry #N` (#421-#422) moves +2. These lines cite no other lane's number in those ranges. Main's eight unit A lines are unchanged and follow the lane's lines. One new MERGE AND LEDGER RE-CHAIN line is prepended. The diff against main adds 9 lines and removes none.

SYSTEM_STATE: the Last Updated line now reads, in order: the merge note, this lane's seal clause, then main's line unchanged. This lane's older trailing clauses (from "earlier, 2026-12-09, #701" onward) were already present verbatim in main's line. This was asserted by the resolution script. In the lane's seal clause, only the seal number moves (#1160 to #1168). Its admission-condition text "re-chain of the branch-local #1153-#1160 numbering" is kept verbatim, because it names the pre-merge numbering this merge closes. Remapping it would falsify that statement. The lane's dated section is placed above main's unit A section, and only its heading number changes (#1160 to #1168). Main's section is unchanged.

GOVERNANCE_INDEX: 17 citations. SYSTEM_STATE: 2 citations.

| Document / location | Old | New |
|---|---|---|
| GOVERNANCE_INDEX Last Reviewed (SUBSTANTIATE SEAL) | `#1158` | `#1166` |
| GOVERNANCE_INDEX Last Reviewed (SUBSTANTIATE SEAL) | `#1159` | `#1167` |
| GOVERNANCE_INDEX Last Reviewed (SUBSTANTIATE SEAL) | `#1160` | `#1168` |
| GOVERNANCE_INDEX Last Reviewed (IMPLEMENT) | `#1158` | `#1166` |
| GOVERNANCE_INDEX Last Reviewed (IMPLEMENT) | `#1159` | `#1167` |
| GOVERNANCE_INDEX Last Reviewed (GATE TRIBUNAL iteration 3 PASS) | `#1156` | `#1164` |
| GOVERNANCE_INDEX Last Reviewed (GATE TRIBUNAL iteration 3 PASS) | `#1158` | `#1166` |
| GOVERNANCE_INDEX Last Reviewed (PLAN iteration 3) | `#1156` | `#1164` |
| GOVERNANCE_INDEX Last Reviewed (PLAN iteration 3) | `#1157` | `#1165` |
| GOVERNANCE_INDEX Last Reviewed (GATE TRIBUNAL iteration 2 VETO) | `#1154` | `#1162` |
| GOVERNANCE_INDEX Last Reviewed (GATE TRIBUNAL iteration 2 VETO) | `#1156` | `#1164` |
| GOVERNANCE_INDEX Last Reviewed (GATE TRIBUNAL iteration 2 VETO) | `Shadow Genome Failure Entry #422` | `Shadow Genome Failure Entry #424` |
| GOVERNANCE_INDEX Last Reviewed (PLAN iteration 2) | `#1154` | `#1162` |
| GOVERNANCE_INDEX Last Reviewed (PLAN iteration 2) | `#1155` | `#1163` |
| GOVERNANCE_INDEX Last Reviewed (GATE TRIBUNAL iteration 1 VETO) | `#1154` | `#1162` |
| GOVERNANCE_INDEX Last Reviewed (GATE TRIBUNAL iteration 1 VETO) | `Shadow Genome Failure Entry #421` | `Shadow Genome Failure Entry #423` |
| GOVERNANCE_INDEX Last Reviewed (PLAN iteration 1) | `#1153` | `#1161` |
| SYSTEM_STATE Last Updated (lane seal clause) | `#1160` | `#1168` |
| SYSTEM_STATE section heading | `#1160` | `#1168` |

## Other merge resolutions

The merge found eight overlapping governance files. Seven conflicted, and one merged automatically.

| File | Resolution |
|---|---|
| `docs/META_LEDGER.md` | Main's file is an exact byte prefix. The branch's #1153-#1160 become #1161-#1168 (rule 1). |
| `docs/SHADOW_GENOME.md` | Main's file is an exact byte prefix. The branch's #421-#422 become #423-#424 (rule 2). |
| `docs/PROCESS_SHADOW_GENOME.md` | Append-only JSON lines. Main's file is kept unchanged, and the branch's one added line follows it, byte-equal (the FX922 surface-lint degradation event of session `2026-12-22T0013-6a76de`). |
| `docs/GOVERNANCE_INDEX.md` | Both sides are kept (status documents above). |
| `docs/SYSTEM_STATE.md` | Both sides are kept (status documents above). |
| `docs/FEATURE_INDEX.md` | Merged automatically with no conflict. Main changed row FX950 (unit A). The branch changed rows FX329, FX331 and FX405. No row id is duplicated, so the FX941 renumbering rule is not exercised. |
| `.agent/staging/AUDIT_REPORT.md` | Resolved to this cycle's value: the unit B iteration 3 PASS report, byte-equal to `AUDIT-PLAN-iter3.md` with CRLF normalized. `verdict_reconcile` reads it against the session `2026-12-22T0013-6a76de` audit gate. Main's unit A report stays in main's history and in `.failsafe/governance/evidence/issue-502/`. |
| `.qor/session/current` | Resolved to this cycle's session, `2026-12-22T0013-6a76de`. |

No source, test, workflow, `package.json` or `package-lock.json` file conflicted or was changed by the resolution. Every non-governance path from main merged without a conflict.

## Not carried over

The SESSION SEAL (now #1168) was made at pre-seal head `9a36d104` against base `d06c666b`. It does not carry over to the merged tree (plan Q1; seal admission condition A2). The next steps are /qor-implement, which writes an IMPLEMENT record for this merge and re-runs the plan's tests on the merged tree, and then an independent /qor-substantiate with a new pre-seal head that descends from this merge and a new pinned base `12666aee`. The evidence files from before the merge, including `entry-1153-spec.json` through `entry-1160-spec.json`, `IMPLEMENTATION.md`, `SUBSTANTIATE.md`, the audit reports and the gate files, are unchanged and keep their original branch-local numbers.
