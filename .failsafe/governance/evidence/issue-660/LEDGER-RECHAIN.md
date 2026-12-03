# LEDGER-RECHAIN: plan-731 LD8

Branch-local entries recorded before the merge of main `cabef616` were re-appended after main's last entries (META_LEDGER #1000, SHADOW_GENOME Failure Entry #348). Report Content Hash and Decision text unchanged; only the header number and Previous/Chain Hash lines changed (ledger); Shadow Genome entries changed only their number and cited ledger numbers. Originals: `branch-local/*.appended`.

| File | Branch-local # | New # | Old Previous | New Previous | Old Chain | New Chain | Content Hash |
|---|---|---|---|---|---|---|---|
| META_LEDGER | 976 | 1001 | b9571093ac543c0e291850bfe05627da2e4e2e8cfbd584a68a60c9f031413510 | d6f4979f41add36c897ca853a4809a8c3234065df601527c2453f89e60586b90 | d3885cbc4b15c81dc0e5e33f2c301b1b2e3841c0c40a08947afc2e0c2c3ebd05 | 8e98a753e6286bd6545f1e88055f24341a11b2ec9d6597bc552c6a9f4cb3e61c | 950d125848e6ba324caf26240682bb632ca3b3e91cfbbf9cf59fdf35e31637fa |
| META_LEDGER | 977 | 1002 | d3885cbc4b15c81dc0e5e33f2c301b1b2e3841c0c40a08947afc2e0c2c3ebd05 | 8e98a753e6286bd6545f1e88055f24341a11b2ec9d6597bc552c6a9f4cb3e61c | 18549929456ed1252f07c65961512ce52bb14514e0005d68d272e4b27890e5d4 | 9e2fe6c49b30e23e3aa1cc968dcbf7b9358834bb37cde980541052596b4b0e8b | dec352c0593990703a2027a2c3fc40ee69c687b19fbbff70fa9be3d2d1790bb9 |
| META_LEDGER | 978 | 1003 | 18549929456ed1252f07c65961512ce52bb14514e0005d68d272e4b27890e5d4 | 9e2fe6c49b30e23e3aa1cc968dcbf7b9358834bb37cde980541052596b4b0e8b | ec2e142f5f464d512776b61a1001ed710e52029bd00c3318baafe97074419399 | 79a9e09bb72544b1c3ea506c1258db898346484843fb164ecc1ef7626ebf6767 | a3fd4a8ad214fdf4607ecb9fdd64595ba67fedd41f276be56e386a72a9d239dd |
| SHADOW_GENOME | 337 | 349 |  |  |  |  |  |
| SHADOW_GENOME | 338 | 350 |  |  |  |  |  |

One further text change: Failure Entry #350's Verdict ID said `branch-local ledger Entry #977`; after renumbering it reads `ledger Entry #1002, branch-local #977)`.
