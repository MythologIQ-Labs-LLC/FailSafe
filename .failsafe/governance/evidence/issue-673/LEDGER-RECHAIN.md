# LEDGER-RECHAIN: plan-680 LD7 (merge of main `ad94b9dd`)

Branch-local entries recorded on `feat/673-v6013-marketing-kit` after the merge-base `26c1161a` were re-appended after main's last entries: META_LEDGER #1055 (Chain Hash `404c6f50b7595155495f38681c14badd08fbcaddaadbd729800c8f8f6a6ef8b9`) and main's last Shadow Genome entry. For the ledger, Report Content Hash and Decision text are unchanged. Only the header number, the Previous Hash and Chain Hash values, and (Entry #1058 only) the "(Entry #970 Chain Hash)" label on its Previous Hash line changed. That label now reads "(Entry #1057 Chain Hash)". Before the re-chain, every old Chain Hash was recomputed from its Content Hash and old Previous Hash as SHA256(content + "|" + previous), and all six reproduced. The three Shadow Genome SG Events (unnumbered) changed only their cited ledger numbers, in the forms `ledger #<new>, branch-local #<old>` and `Entry #<new> (branch-local #<old>)`. Originals: `branch-local/*.appended`.

| File | Branch-local # | New # | Old Previous | New Previous | Old Chain | New Chain | Content Hash |
|---|---|---|---|---|---|---|---|
| META_LEDGER | 969 | 1056 | ea8c9230b102faa6074b4543bdf8a537a8a5fd977adf908660f65f0170aecc54 | 404c6f50b7595155495f38681c14badd08fbcaddaadbd729800c8f8f6a6ef8b9 | 23d8f0b1b78ec46ebad346d5f166d5bbcb98bd49731708ae8bae05a578715afc | 26fe5f1e465aabb078e3be349ebd5e5ea656420f88de46c06b451aa9ec259f68 | e03b89f5604614eaa3b24c81fcc55e673472530f1bfb43cca042568646e27920 |
| META_LEDGER | 970 | 1057 | 23d8f0b1b78ec46ebad346d5f166d5bbcb98bd49731708ae8bae05a578715afc | 26fe5f1e465aabb078e3be349ebd5e5ea656420f88de46c06b451aa9ec259f68 | 77239637158403e42723636204bb646c2ccf5dcaa68df0aba35279c55e985753 | c88aaf518fddbd697c47da7729ac0a8fce9ba64c085a999396d4a3a2bfedeb1b | 3276bfa0a26d1d554dbb81093997af99f004999e0b426f315b494e26d351d5ee |
| META_LEDGER | 971 | 1058 | 77239637158403e42723636204bb646c2ccf5dcaa68df0aba35279c55e985753 | c88aaf518fddbd697c47da7729ac0a8fce9ba64c085a999396d4a3a2bfedeb1b | ab653642411440fcaf8e529cd3d73cdaef13abb88a1aa9a23edfa0f98734f4aa | 991ce0af4ff69befa95435172b00aaeccc48ca21b1ce5018fcb5bc43bb5ed421 | 560464d49ae18a5b66f30c262cfd990c5d066f3a6bf5b882f29383de0c8a6e3d |
| META_LEDGER | 972 | 1059 | ab653642411440fcaf8e529cd3d73cdaef13abb88a1aa9a23edfa0f98734f4aa | 991ce0af4ff69befa95435172b00aaeccc48ca21b1ce5018fcb5bc43bb5ed421 | ab5418b168f0ed41e3c087b8f50599221c84756527cd13fc204c037a1d10c8fe | fcedf77987946f00c32f2bd22e58b05d490af540374c1ab15943c2bdefd06197 | d81aa9f7e64938cdd58ae16b83f584cfcbc81848108c7d93ca646859c2981a7e |
| META_LEDGER | 973 | 1060 | ab5418b168f0ed41e3c087b8f50599221c84756527cd13fc204c037a1d10c8fe | fcedf77987946f00c32f2bd22e58b05d490af540374c1ab15943c2bdefd06197 | eaef5eec92bd6f03ba6dcceb193fd26c55a9eaa9c962a99a633e8d83f6ea05db | cd4306c7ce97e0e7d7826fe5d6c429042bdce013087c48701aa76a65d81e02b4 | 150a524e862fb3c15d6f2d8c1c3666b02ea1b401eee858444111c35c0d3c511e |
| META_LEDGER | 974 | 1061 | eaef5eec92bd6f03ba6dcceb193fd26c55a9eaa9c962a99a633e8d83f6ea05db | cd4306c7ce97e0e7d7826fe5d6c429042bdce013087c48701aa76a65d81e02b4 | 23c1cfb5fe64585c5890916136d410b417e2047554b112ad626d0aa38b1b1a6c | f109876a29010afa0483943aa26fe57216fc982bde2baca95ce3422243199197 | 7cf8ba7a92e7816bbbcf6759570afc4dd85ccb691dfc518fd6935ede80215ddd |
| SHADOW_GENOME | SG Event (ledger #969) | SG Event (ledger #1056) |  |  |  |  |  |
| SHADOW_GENOME | SG Event (ledger #970) | SG Event (ledger #1057) |  |  |  |  |  |
| SHADOW_GENOME | SG Event (ledger #971) | SG Event (ledger #1058) |  |  |  |  |  |

Other conflict files, resolved per LD7:
- **`docs/GOVERNANCE_INDEX.md`:** main's side taken whole. This lane's single "Last Reviewed" line (RESEARCH, PR #680) is re-inserted verbatim above main's newest line. Its text still cites the branch-local number "ledger #971", which is now #1058.
- **`.qor/session/current`:** this branch's value, `2026-12-03T0325-3a18dd`.
- **`.agent/staging/AUDIT_REPORT.md`:** this lane's latest audit text, byte-equal (LF) to `AUDIT-PR680-PLAN-iter4.md`.
- **`docs/PROCESS_SHADOW_GENOME.md`:** changed only on main; no conflict, so it is taken from main.

No other file conflicted.

Lane governance records written before the merge still cite their branch-local numbers (#969-#974). Examples are the gate artifacts' `ledger_entry`, `IMPLEMENT-PR680.md`, `MANIFEST-VERIFICATION.md` and the audit reports. Each one marks the number as provisional under LD7, and this table maps them.

Verification after the re-chain:
- `qor-logic verify-ledger --post-anchor --boundary 382`: `post-anchor clean (boundary=#382)`.
- `npm run governance:ledger-fork` (from `FailSafe/extension`): rc 0, `inspected 1079 entries; previous_hash labels 1060 (recovered 993, sentinel 63, unclassified 4)`.
- `governance-health`: all OK.
