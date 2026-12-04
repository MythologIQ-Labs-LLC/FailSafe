# LEDGER-RECHAIN round 3: plan-v610-463-pr2-embedded-consumption (merge of main 33d3d2f6)

Branch-local entries recorded after the merge base `ad94b9dd` were re-appended after main's last entries, because #736 (merged as `33d3d2f6`) added META_LEDGER #1056-#1069 (Merkle seal of #1069 `4cc9e101d8efc2ef207276274babdf2678165c59c6ab6ec4079ec72db175ef67`) and SHADOW_GENOME Failure Entries #383-#386 to main. Main's entries are byte-identical to `33d3d2f6`. Rule source: plan iteration 26, C7 step (iii), following `a1922f6b` (`issue-660/LEDGER-RECHAIN-R2.md`) and this lane's `LEDGER-RECHAIN-R2.md` / `rechain463-r2.py`. Script: `rechain463-r3.py` (inputs read from git: merge base `ad94b9dd`, pre-merge head `bb318f9b`, main `33d3d2f6`).

## Rules

1. **META_LEDGER (text unchanged)**: branch entries #1056-#1112 become #1070-#1126 (+14), in order. Only the header number, Previous Hash and Chain Hash change. Content Hash, Target and Decision text are unchanged, including any ledger or Shadow Genome numbers the Decision text cites. Previous/Chain are recomputed with the installed `qor.scripts.ledger_hash.chain_hash` (Qor-logic 0.176.1) starting from main's #1069 seal. Before re-chaining, the script checks each old entry's Chain Hash against its Content and Previous Hash and that the old entries link to each other.
2. **SHADOW_GENOME (citations remapped)**: branch Failure Entries #383-#410 become #387-#414 (+4). In each re-appended entry, one regex pass over the old text remaps the header number, every cited branch-local ledger number (#1056-#1112 in any `#N` form, such as `Entry #N` or `ledger Entry #N`, +14) and every cited branch-local Shadow Genome number (`SG #N` and in-body `Failure Entry #N`, #383-#410, +4). Because each match maps from its old number in a single pass, the overlapping old and new ranges cannot double-shift. Numbers outside those ranges stay unchanged: main's entries, `SG #381`, and issue and PR numbers. Main's #1056-#1069 and Failure Entries #383-#386 are never cited by the branch entries, which were written before those main entries existed.

Verification (`git show` of the three revisions against the working tree): the merged META_LEDGER begins with main's file byte for byte, and the appended tail differs from the branch tail in exactly 171 lines (57 headers, 57 Previous Hash lines, 57 Chain Hash lines). The merged SHADOW_GENOME begins with main's file, and its tail differs in exactly 58 lines (28 headers plus the 30 lines that carry the 32 citations above). With numbers and hashes masked, every changed line is identical. The citation count matches the iteration-26 auditor's dry run: 32 citations, 30 of them ledger citations (12 citing #1056-#1069), plus `SG #393` -> `SG #397` and `Failure Entry #405` -> `Failure Entry #409`.


## Remapped Shadow Genome citations

32 citations: 30 branch-local ledger numbers (+14) and 2 branch-local Shadow Genome numbers (+4).

| Old SG # | New SG # | Preceding text | Old text | New text |
|---|---|---|---|---|
| 383 | 387 | iter14.md; ledger Entry | `#1056` | `#1070` |
| 384 | 388 | -iter1.md; ledger Entry | `#1057` | `#1071` |
| 385 | 389 | iter15.md; ledger Entry | `#1058` | `#1072` |
| 386 | 390 | -iter2.md; ledger Entry | `#1059` | `#1073` |
| 387 | 391 | iter16.md; ledger Entry | `#1060` | `#1074` |
| 388 | 392 | -iter3.md; ledger Entry | `#1061` | `#1075` |
| 389 | 393 | iter17.md; ledger Entry | `#1062` | `#1076` |
| 390 | 394 | -iter4.md; ledger Entry | `#1063` | `#1077` |
| 391 | 395 | iter18.md; ledger Entry | `#1064` | `#1078` |
| 392 | 396 | -iter5.md; ledger Entry | `#1065` | `#1079` |
| 393 | 397 | -iter6.md; ledger Entry | `#1067` | `#1081` |
| 394 | 398 | -iter7.md; ledger Entry | `#1068` | `#1082` |
| 394 | 398 | It Failed This repeats | `SG #393` | `SG #397` |
| 395 | 399 | AL-PR2.md; ledger Entry | `#1071` | `#1085` |
| 396 | 400 | -iter9.md; ledger Entry | `#1078` | `#1092` |
| 397 | 401 | 2-fix4.md; ledger Entry | `#1081` | `#1095` |
| 398 | 402 | iter12.md; ledger Entry | `#1085` | `#1099` |
| 399 | 403 | iter13.md; ledger Entry | `#1086` | `#1100` |
| 400 | 404 | iter14.md; ledger Entry | `#1087` | `#1101` |
| 401 | 405 | iter15.md; ledger Entry | `#1088` | `#1102` |
| 402 | 406 | iter16.md; ledger Entry | `#1089` | `#1103` |
| 403 | 407 | iter17.md; ledger Entry | `#1090` | `#1104` |
| 404 | 408 | iter18.md; ledger Entry | `#1091` | `#1105` |
| 405 | 409 | iter19.md; ledger Entry | `#1092` | `#1106` |
| 406 | 410 | iter20.md; ledger Entry | `#1093` | `#1107` |
| 406 | 410 | ve; the same pattern as | `Failure Entry #405` | `Failure Entry #409` |
| 407 | 411 | iter21.md; ledger Entry | `#1095` | `#1109` |
| 408 | 412 | 2-fix6.md; ledger Entry | `#1098` | `#1112` |
| 409 | 413 | iteration 24 PLAN Entry | `#1105` | `#1119` |
| 409 | 413 | Entry #1105, audit PASS | `#1106` | `#1120` |
| 409 | 413 | audit PASS #1106, seal | `#1108` | `#1122` |
| 410 | 414 | iter25.md; ledger Entry | `#1110` | `#1124` |

## Per-entry table

| File | Branch-local # | New # | Old Previous | New Previous | Old Chain | New Chain | Content Hash |
|---|---|---|---|---|---|---|---|
| META_LEDGER | 1056 | 1070 | 404c6f50b7595155495f38681c14badd08fbcaddaadbd729800c8f8f6a6ef8b9 | 4cc9e101d8efc2ef207276274babdf2678165c59c6ab6ec4079ec72db175ef67 | 82536df81edd291704e0b0f65c5dfd0e53c57c745e9146211b7ab283885a0b62 | 527d65d0960d1322721d94ea0cc3402e4a79ce069879b994dda52389f8fe973a | a74b0ad3767a2874b18f3c5a045dad691b61788dd587158cef1f74e5d32fa75e |
| META_LEDGER | 1057 | 1071 | 82536df81edd291704e0b0f65c5dfd0e53c57c745e9146211b7ab283885a0b62 | 527d65d0960d1322721d94ea0cc3402e4a79ce069879b994dda52389f8fe973a | 0b424228021e9a1706c865f5265d965efe9d8359e540d83cc1c26df6c7b78f1d | 872db4e7660c73c4f3905d296e2bec8f0d1ea1353cb96f89448c35ada3384d9c | e82431a948dacd69cc21d351a5cf0973a5bb31c79efca9f396ec27335b985a69 |
| META_LEDGER | 1058 | 1072 | 0b424228021e9a1706c865f5265d965efe9d8359e540d83cc1c26df6c7b78f1d | 872db4e7660c73c4f3905d296e2bec8f0d1ea1353cb96f89448c35ada3384d9c | 4cddfeb935ad8c149542c5d08b407757eb8e435cddae703e5f1c0067e5e59a37 | 8ee44cc9d7da294caf5b5fafcc0f34e8d30b01f2dd56a7f8c36e50b0b05b08dd | 998c447a1f18a90e7a2828af3d91c75cf74ced333587fdf7916c3d82f5f8b03c |
| META_LEDGER | 1059 | 1073 | 4cddfeb935ad8c149542c5d08b407757eb8e435cddae703e5f1c0067e5e59a37 | 8ee44cc9d7da294caf5b5fafcc0f34e8d30b01f2dd56a7f8c36e50b0b05b08dd | abbdcb4e1a8300ee3c2b1384db02e5cd8700fe180a6ea1b9c6f1ecbd673af8ee | 2b0c1d687751e7187bd60e8e80630d45e825383c4b291eec3ba62e5859189213 | 3399a6de61f2f7b8a4a4d68b7ff9ce088c2638a5c5decd3161082ac34e38824a |
| META_LEDGER | 1060 | 1074 | abbdcb4e1a8300ee3c2b1384db02e5cd8700fe180a6ea1b9c6f1ecbd673af8ee | 2b0c1d687751e7187bd60e8e80630d45e825383c4b291eec3ba62e5859189213 | af1d085a0105b8735f9ec988505eafbac02b5c924d551a7f872f9761ada733aa | 3848e0936316c7a5ba6f50821c918ad59656e395d9133a5aab44f13a6e37755a | cf85d5da989f45ad23c38e194218aeda67d054b90cac8454fd4588d40e7d9a99 |
| META_LEDGER | 1061 | 1075 | af1d085a0105b8735f9ec988505eafbac02b5c924d551a7f872f9761ada733aa | 3848e0936316c7a5ba6f50821c918ad59656e395d9133a5aab44f13a6e37755a | f2ecb4e50cc2fcb736627e6b698bf8d5e957bf3495514adc53dae4f5c4942dde | cc4768a3f460d96f0f938b8663863593badd0dc6b41d3ff88bcbe583d66a1b99 | 99f8b85bd410b936a269061ffc650ce68752f75c2732a07d0ffb49bfb72234d0 |
| META_LEDGER | 1062 | 1076 | f2ecb4e50cc2fcb736627e6b698bf8d5e957bf3495514adc53dae4f5c4942dde | cc4768a3f460d96f0f938b8663863593badd0dc6b41d3ff88bcbe583d66a1b99 | 231fd1b0c383384188cc286007bc475badc5b18d9ef6732e5c8d4060f6bf014d | d34da45336c619d61a771a48b1f360516ae44ac93a2eb4afef325931da4392f6 | b7590c5894007af5c13964b1c0483a3f87a4d8f767e0cf75bcfcabc8f32adaa8 |
| META_LEDGER | 1063 | 1077 | 231fd1b0c383384188cc286007bc475badc5b18d9ef6732e5c8d4060f6bf014d | d34da45336c619d61a771a48b1f360516ae44ac93a2eb4afef325931da4392f6 | 6b0711a30cc9e15711ba6ce2191b8ba36e4229312043283f83ab59ab7c7aad6e | 1a5c44f587dc22e46bd98f3ed360eeed37c79c9faac37c924052d8b97edd5b42 | c090e2b1ad3eab88a6db70916a3f913bc622ca79017a2bbea8a36ced48f65987 |
| META_LEDGER | 1064 | 1078 | 6b0711a30cc9e15711ba6ce2191b8ba36e4229312043283f83ab59ab7c7aad6e | 1a5c44f587dc22e46bd98f3ed360eeed37c79c9faac37c924052d8b97edd5b42 | 0fa3c7de513e41f1f3c960364391c799311adb4a56a4a118bf0a418ef32eca8f | 4ea52d4cd54440f0d018d3f6d3c169d81d0bcc33b75679858881da7b9eee4896 | c27a97e7a26b8975210774ac6bf9786d8e28aa947f9df62cb887442a1d2a1045 |
| META_LEDGER | 1065 | 1079 | 0fa3c7de513e41f1f3c960364391c799311adb4a56a4a118bf0a418ef32eca8f | 4ea52d4cd54440f0d018d3f6d3c169d81d0bcc33b75679858881da7b9eee4896 | 2b06b390ea6a33fc043263dc4e14eb822a7959b5d9c974b7e2b17a29508d6c79 | 79d0e92f0885ccf46622cc00c971fdd4d0bc20d974634c1f3c60b134f89115ab | 0a22a5ec8b2360bc1fedf8919ea74e7da30b72644d7ba71255587bb5a156a166 |
| META_LEDGER | 1066 | 1080 | 2b06b390ea6a33fc043263dc4e14eb822a7959b5d9c974b7e2b17a29508d6c79 | 79d0e92f0885ccf46622cc00c971fdd4d0bc20d974634c1f3c60b134f89115ab | 3c10c76260fd743c4a360c27a9f3cb65f970bcdf83ff22a5db417773cdbf7d9a | 467e2b747bbc54b98ce4003595f21933655a08e0b4d94d32e91bd7af24b9aa63 | 3991c4d9e97feee915d5f2652a76347638969e1e342b54905936d9b789351967 |
| META_LEDGER | 1067 | 1081 | 3c10c76260fd743c4a360c27a9f3cb65f970bcdf83ff22a5db417773cdbf7d9a | 467e2b747bbc54b98ce4003595f21933655a08e0b4d94d32e91bd7af24b9aa63 | 963c60b2daea7dfb3cebd9e67460bf6ed94b1657ad527f0cd7daef21d9bc723a | b4f417c47445c1c6ae574116b1722b32977859dca2f1a668448adf4b345441a9 | 47889edc612587247acfed7e579fb1903bf1aafbb2ada6aaf23afa40231a9ee8 |
| META_LEDGER | 1068 | 1082 | 963c60b2daea7dfb3cebd9e67460bf6ed94b1657ad527f0cd7daef21d9bc723a | b4f417c47445c1c6ae574116b1722b32977859dca2f1a668448adf4b345441a9 | f3a9f1410555287329d3058e6118aeb7a11962e3b9bc391b00f178a8fb549cd5 | f8514faacaa1ba088e71ac29b01a3a780821d164f534cf360f5890e4ab7f11c6 | 4c4e1a326d88da5e1a3e519a9898507bfe64a65ce7061de92afde5ef7466d2c2 |
| META_LEDGER | 1069 | 1083 | f3a9f1410555287329d3058e6118aeb7a11962e3b9bc391b00f178a8fb549cd5 | f8514faacaa1ba088e71ac29b01a3a780821d164f534cf360f5890e4ab7f11c6 | 06bcba230a2b44769d9cb0181a928b6655d95e29860ed11754ad61477dd50677 | e0bcdd31f9a36ac21eb1328661526b912c366216d172bff4da66bdf6f82076c6 | 9cc5e76a4eb2842e550c3cb5a1b42b820c22d2f44e28a7166ff53e5b4e74e60b |
| META_LEDGER | 1070 | 1084 | 06bcba230a2b44769d9cb0181a928b6655d95e29860ed11754ad61477dd50677 | e0bcdd31f9a36ac21eb1328661526b912c366216d172bff4da66bdf6f82076c6 | 0cdc14cfad36ef237b30dedd4da6b516801920105cd045cb43299ff2cced67d6 | 6bec3284134b38057d99907549a90f5589ed66b67e5654bd29cc5a92ad0fd0ad | 4bfcd36eafa415dbb655e4e706f1fffc65c168d53e28aee356023f66811d5e7d |
| META_LEDGER | 1071 | 1085 | 0cdc14cfad36ef237b30dedd4da6b516801920105cd045cb43299ff2cced67d6 | 6bec3284134b38057d99907549a90f5589ed66b67e5654bd29cc5a92ad0fd0ad | c4f671bf55085e7c33529ae22a4bba198b9affd7c05a4d9c7fc48b70e1d691fb | f8f8b07c2cd1ffafd0e499629d99536aa6e98ad390d210a3fd74fb9f28d74550 | a2bf7efa5e883598218d0d3d58bac71c6f777f4c51084c133ebbdc59906b039a |
| META_LEDGER | 1072 | 1086 | c4f671bf55085e7c33529ae22a4bba198b9affd7c05a4d9c7fc48b70e1d691fb | f8f8b07c2cd1ffafd0e499629d99536aa6e98ad390d210a3fd74fb9f28d74550 | a878101eb2e888af342bc77b221a84905a6292d98e3e41badffbb1270d5ab642 | 0d9feb10e3d982d693ade037a7037bb4429fbed6c3a2fd28d523be1aa1141624 | 7d0fea268e89f6736c143270c7409d3287acb45edfb8656aeb1fd95aea365a0e |
| META_LEDGER | 1073 | 1087 | a878101eb2e888af342bc77b221a84905a6292d98e3e41badffbb1270d5ab642 | 0d9feb10e3d982d693ade037a7037bb4429fbed6c3a2fd28d523be1aa1141624 | 23870ba19338b0d731541a49f8aa62961bf3ed1b9c2f9a9462df4c6de6ef2268 | 9242a481643b3dafb270a732b35f178a249b75b72029fa513b535960cd6a7c21 | 03a862859d8f4d4306d4dd2d32f0e050fd0b71fc3be0cf04cb394f1d3339e71f |
| META_LEDGER | 1074 | 1088 | 23870ba19338b0d731541a49f8aa62961bf3ed1b9c2f9a9462df4c6de6ef2268 | 9242a481643b3dafb270a732b35f178a249b75b72029fa513b535960cd6a7c21 | 80b2ecdc2b0458e0be44749c0df19d2b8bdbef5c257fa0af114651bf49c92d9e | 0689401d54267730585a4bc0c45eaedf4fa146ef9f4d96b8ca2284e37965917b | 2b7babc69961b3db40a83f154941cd3bdbc7042b820677bfcc43f0b7974b31b0 |
| META_LEDGER | 1075 | 1089 | 80b2ecdc2b0458e0be44749c0df19d2b8bdbef5c257fa0af114651bf49c92d9e | 0689401d54267730585a4bc0c45eaedf4fa146ef9f4d96b8ca2284e37965917b | 4608eee1df1b776d31a5a5a0cb9cbac890372a7108e9ef52f3f31ae21a58acec | 48a6b5448ef3efc8751491d46bcd5f5b7f07ed525309f533b2ed157963434587 | 8c3c7d53e4c01a2c33183191f26daff45455fe79ae84eebdbd09a26899921009 |
| META_LEDGER | 1076 | 1090 | 4608eee1df1b776d31a5a5a0cb9cbac890372a7108e9ef52f3f31ae21a58acec | 48a6b5448ef3efc8751491d46bcd5f5b7f07ed525309f533b2ed157963434587 | c2a2177dc7eca7cb7cfdfc260ed6a3331b7c494fb62cdd06f52e3676b2ac4dee | 2400e5489d96cfc1ba1017a04b9c629ac955a47936a099bf67745e0eceabe742 | c48c4f79a53b18d577b22dd544b063ce3597dcc635888748870a405a1cad7098 |
| META_LEDGER | 1077 | 1091 | c2a2177dc7eca7cb7cfdfc260ed6a3331b7c494fb62cdd06f52e3676b2ac4dee | 2400e5489d96cfc1ba1017a04b9c629ac955a47936a099bf67745e0eceabe742 | b1c9ce77c0457ce2abc2da9ac4aa8d86141bcbfba0c0847f94e54dcd6f870aea | cf1b6ed0ea661b0b10186e1bf090f46daf78d5432e9073177818afd1ec29d400 | ef455e5b5aae170fd460f459d90f2b2868945c412d057a99ae624e023e61f24b |
| META_LEDGER | 1078 | 1092 | b1c9ce77c0457ce2abc2da9ac4aa8d86141bcbfba0c0847f94e54dcd6f870aea | cf1b6ed0ea661b0b10186e1bf090f46daf78d5432e9073177818afd1ec29d400 | a2f0c538fca554c229c84a8f82e616b066cd0b0d7ef1825eda46052812a13c4e | 07ded2cfed3e7e3ced18e00878ee11f18b9a608719ed8afa79074dfac43748fc | 3df3db7ddb3a026c1d3baf23d5260e63982bdbb744cee6034b4024626b7f559c |
| META_LEDGER | 1079 | 1093 | a2f0c538fca554c229c84a8f82e616b066cd0b0d7ef1825eda46052812a13c4e | 07ded2cfed3e7e3ced18e00878ee11f18b9a608719ed8afa79074dfac43748fc | aa9836083b9e74565a9ab7956f9a1d0328153c40c77fb547d8cf8647818a760e | c6166149ac44e904e1e6ac4e04ce27d8d540c09575f24c6d35752d72a9f9a4d2 | ce71ff1ed24c24e2cb16ccabb62ecfd4aece21fecb96ef8e8261948dee395599 |
| META_LEDGER | 1080 | 1094 | aa9836083b9e74565a9ab7956f9a1d0328153c40c77fb547d8cf8647818a760e | c6166149ac44e904e1e6ac4e04ce27d8d540c09575f24c6d35752d72a9f9a4d2 | 206bade09a97bed81ca90a0a238fccf1bfc712833298ed338fc86ff0dc8bca81 | ba71036eaa257902427c71a28d03e3a9eadcd0f02a32eed245801b27aa9e0b8f | 22845463ecf215f6a4802dc5f9c30136334758e646b9c8e3cdedd0cca3ff0d12 |
| META_LEDGER | 1081 | 1095 | 206bade09a97bed81ca90a0a238fccf1bfc712833298ed338fc86ff0dc8bca81 | ba71036eaa257902427c71a28d03e3a9eadcd0f02a32eed245801b27aa9e0b8f | 86387444c08b8cc4a48bce96a6da98b8f029b176e9233b10ba173301787793e9 | 2d60994f6a393363a4ce77d716acc6e4ddb06d98db573cda6615135e93feec20 | 2c3c890b08ac1d51c8adfb730fab56e2efd60d364c4d4d1632a8b3d2b8b90d7c |
| META_LEDGER | 1082 | 1096 | 86387444c08b8cc4a48bce96a6da98b8f029b176e9233b10ba173301787793e9 | 2d60994f6a393363a4ce77d716acc6e4ddb06d98db573cda6615135e93feec20 | 7ad524bd827c1bbf6c62bf4c046bdbd02875c376fb68bafa65a35a8b009e1143 | e12091b9c9a687207408c19b134d10e62284fca560b81668fb2c09af57ca21a1 | 3ffd114d3cb894bc836d63c6d74bf5f4e5efa50b1a171649d08fae2accb34b22 |
| META_LEDGER | 1083 | 1097 | 7ad524bd827c1bbf6c62bf4c046bdbd02875c376fb68bafa65a35a8b009e1143 | e12091b9c9a687207408c19b134d10e62284fca560b81668fb2c09af57ca21a1 | 664e0f92451768e2107aaa20441abe96b5dbdc9a1a971b435632b2b4738322b8 | 6df815f8dc4f654e86fe853e064e8a34af16ad9e5dd14d2e70de6b58b4e8702c | 51781b12982a04aa0af9cefe3936dc3fefa2c4ffa70e2ad180edc0e6355dfe9b |
| META_LEDGER | 1084 | 1098 | 664e0f92451768e2107aaa20441abe96b5dbdc9a1a971b435632b2b4738322b8 | 6df815f8dc4f654e86fe853e064e8a34af16ad9e5dd14d2e70de6b58b4e8702c | 8496b11d6aeb24aa942036887254c9f28b97370d750c7396c74c1d3fe3ff562d | db765f6e7fc186cd80b0719b7879d43ce422cc898a61fc8381dcbb43423225a3 | 9aa0c2488c0e18fb0c61094f9c61f9419daa50d457aa05449a23f4dc9d49aca4 |
| META_LEDGER | 1085 | 1099 | 8496b11d6aeb24aa942036887254c9f28b97370d750c7396c74c1d3fe3ff562d | db765f6e7fc186cd80b0719b7879d43ce422cc898a61fc8381dcbb43423225a3 | 6cfe2a8cc771864b416af9f496c2cad80dd1c36a2f0dc67d3e9b6c1f1dae0307 | c3263da7e13a98635b7d9df105edb008795f28c9191bda2011af3592502b8b79 | 12ec671560b679390663558ef0074c0a5c34afaa838b40d1041bdea428239ece |
| META_LEDGER | 1086 | 1100 | 6cfe2a8cc771864b416af9f496c2cad80dd1c36a2f0dc67d3e9b6c1f1dae0307 | c3263da7e13a98635b7d9df105edb008795f28c9191bda2011af3592502b8b79 | 1b0716a5242e66e4684c79da405377a43335f741e9672b1a4cf84f30efe6ac62 | b8ad71363e30b3b4cf7cc7085a0ef8f3b28fae543a8c69946ca75260c80aaa7e | 10aa05969a2dc6441db445fd7e9bf8361262f30044d14acd4e156a678ae89680 |
| META_LEDGER | 1087 | 1101 | 1b0716a5242e66e4684c79da405377a43335f741e9672b1a4cf84f30efe6ac62 | b8ad71363e30b3b4cf7cc7085a0ef8f3b28fae543a8c69946ca75260c80aaa7e | 082a45d305152ff8986cdfd48898460149f2f1c1a2d0788dd9d707c4c6dcdd9c | 1cd75ba404122abb1b052c54ec49f1b23c4025bf3ceedf8c5f738a329e8b3867 | 3e3eef85cf3d642bf483a6f1b7a73bb5743e0e34ad28916bdae81e5aac525e60 |
| META_LEDGER | 1088 | 1102 | 082a45d305152ff8986cdfd48898460149f2f1c1a2d0788dd9d707c4c6dcdd9c | 1cd75ba404122abb1b052c54ec49f1b23c4025bf3ceedf8c5f738a329e8b3867 | b36d0f41a3c942eb1a0f62a06c62d6e5efb4f0c52bae0f66fb284b96ea94522b | 3d8dd854d198a78f1f6b41aaf0280516806a5a2cc1a0a65e82a4f39002b72fdf | 6ed1d251762ceb95e137cdfb270a92fe55d31ac9b699e3959ab053c11895130a |
| META_LEDGER | 1089 | 1103 | b36d0f41a3c942eb1a0f62a06c62d6e5efb4f0c52bae0f66fb284b96ea94522b | 3d8dd854d198a78f1f6b41aaf0280516806a5a2cc1a0a65e82a4f39002b72fdf | cdede00c81a87b834f69afdccd6393c64fd9fb86fcf04925055a0b5292070054 | 4a18576f2410a5f22965fc8f3357124e532831db0ac5d378a836e5d004800c7f | 733a810b0061732a6f11337b7c85328bf3a5adf87902c205811fcff1d4a8e730 |
| META_LEDGER | 1090 | 1104 | cdede00c81a87b834f69afdccd6393c64fd9fb86fcf04925055a0b5292070054 | 4a18576f2410a5f22965fc8f3357124e532831db0ac5d378a836e5d004800c7f | 35262d617d3c437bdd31f6f2e1b3d0895929d8bd222cd225fe4951f6fa2fdf66 | 711d819c6177798cd92af6d3b315b4309ef12e7b49c580680eda946ff000739f | 34894cc8568044388c58943a89e2cccda29837f8f1aca1aadec2eb1dce872ad0 |
| META_LEDGER | 1091 | 1105 | 35262d617d3c437bdd31f6f2e1b3d0895929d8bd222cd225fe4951f6fa2fdf66 | 711d819c6177798cd92af6d3b315b4309ef12e7b49c580680eda946ff000739f | 6fcbe6f70d915215f0a3c24803d628db06b7a2b3ef55d4c1c5853b9d3d777134 | ad2a6bced990f8551639fd6c97d30f1adc1707ca954b3db51dd84d07f1f4162c | 0cbdfa8e323b11c80ef936e9de173446d2a0b4bc454fb993751e216dc1e7626b |
| META_LEDGER | 1092 | 1106 | 6fcbe6f70d915215f0a3c24803d628db06b7a2b3ef55d4c1c5853b9d3d777134 | ad2a6bced990f8551639fd6c97d30f1adc1707ca954b3db51dd84d07f1f4162c | 2adad28b51fec5202709c38be040fd241e9d8dcd07edcff652113e3d20fa9140 | 93ef4f61cc5c7f15755b4ea7a69db58818aec904f51bd541b363b04bf084ee64 | e7f7008b8768928f77a9b3aa2117ec91e6aa11d225dc35357b5317d615e1629a |
| META_LEDGER | 1093 | 1107 | 2adad28b51fec5202709c38be040fd241e9d8dcd07edcff652113e3d20fa9140 | 93ef4f61cc5c7f15755b4ea7a69db58818aec904f51bd541b363b04bf084ee64 | 4d56a1743f0273d3b9e0a9f08ae1d59c913068389b7c61c5ea03359cafee1b0d | e22c61f0c44837864afe5f131ff25d1b1e0f0093690b6bb27f11f9e16ede335e | 1738f136877b939656bb7a166941849249c9e2e1b182fb9cd99254c40a6b8bfc |
| META_LEDGER | 1094 | 1108 | 4d56a1743f0273d3b9e0a9f08ae1d59c913068389b7c61c5ea03359cafee1b0d | e22c61f0c44837864afe5f131ff25d1b1e0f0093690b6bb27f11f9e16ede335e | 6c584880e9ba6623ba3c5901e821095cbe26b99e5eb4730907044a27d7e1ec7d | dc0f69634f17239df5f943e7d0299029ec47d40cd3bb5e1b661bbc38c87da640 | b1a52848ce2f182ab85864c31abe49a91c0795cf5c7706e873077cf2bc8dc74e |
| META_LEDGER | 1095 | 1109 | 6c584880e9ba6623ba3c5901e821095cbe26b99e5eb4730907044a27d7e1ec7d | dc0f69634f17239df5f943e7d0299029ec47d40cd3bb5e1b661bbc38c87da640 | 9bb9df9deaf764577fd61d3f4ef27efab595ce285fde2ead587972898da7ebeb | 02f881c9e1a10196096ac4b39614ab699ba65fe50f3c72f624e0f252c7ab0c12 | 4a95ad7cc4264bf31bb98edd27c1ee70b7233181af5fc459f3ed950678c40eb3 |
| META_LEDGER | 1096 | 1110 | 9bb9df9deaf764577fd61d3f4ef27efab595ce285fde2ead587972898da7ebeb | 02f881c9e1a10196096ac4b39614ab699ba65fe50f3c72f624e0f252c7ab0c12 | b92a98837200fc4263f8964c20d9a50a857745feaa3d9af6e83db6b478acf05e | 2341ad3b7105ca413f4efef91cb63f6f4dcbbc2d2255afb741b5d70d0376e167 | 4929bd4143c0fe7b221594c84ab9cfd71e7b5df17d679c172f4dbe5b46d51535 |
| META_LEDGER | 1097 | 1111 | b92a98837200fc4263f8964c20d9a50a857745feaa3d9af6e83db6b478acf05e | 2341ad3b7105ca413f4efef91cb63f6f4dcbbc2d2255afb741b5d70d0376e167 | ac323477b2f726ae775699c4c2c344ebac774ef27521b5257473957a47f1c3cc | cca86675e9594d972419b3fb6cc88c11df480401d90e4309fd3dfc0dd8471e8a | 767a80d56b8efb0cdc29fbe51bb87df3f82053ba2dfb120e482e93f34efeb712 |
| META_LEDGER | 1098 | 1112 | ac323477b2f726ae775699c4c2c344ebac774ef27521b5257473957a47f1c3cc | cca86675e9594d972419b3fb6cc88c11df480401d90e4309fd3dfc0dd8471e8a | fc553aaeb4ddf254cfb5cac5bc1110bd53a865681811ee04c252a5b7ee25a443 | 920e3337846172f911dff410776cc9bffe12df5b21fc9733f8907785a007a64d | 771cf72852959249d26aab968c859c3a99191f5d39f221cd5b88605d55db89d9 |
| META_LEDGER | 1099 | 1113 | fc553aaeb4ddf254cfb5cac5bc1110bd53a865681811ee04c252a5b7ee25a443 | 920e3337846172f911dff410776cc9bffe12df5b21fc9733f8907785a007a64d | b979eee053d06b530d1c0c52c032188f6f5c86b3a99332abcc6c953361202d2f | 60681bfc9ad3b3e20df620d6d58f404b339b3cc58721c9aa984a68861511ae0f | ed659d971a48150ec383a7321d0c029d2ef928f59efb93960105e8ebee7738a1 |
| META_LEDGER | 1100 | 1114 | b979eee053d06b530d1c0c52c032188f6f5c86b3a99332abcc6c953361202d2f | 60681bfc9ad3b3e20df620d6d58f404b339b3cc58721c9aa984a68861511ae0f | c6871c1cb0f20f65a26133b80db82d1bccd010baebaac64e5a42772d38142165 | 92abe0adb85c946b68380ee2267098f9161465cfd188eaefc55309db05ba942b | 9e8eddc20bde1c1794ca36677c3b4471c7ee32d9e14e348b8f9ae2df6fc4f9ca |
| META_LEDGER | 1101 | 1115 | c6871c1cb0f20f65a26133b80db82d1bccd010baebaac64e5a42772d38142165 | 92abe0adb85c946b68380ee2267098f9161465cfd188eaefc55309db05ba942b | c5dfe60b9ff46e1986beb86cf77c2369be5c514b83d02f08b91326dc689bde0b | 90be0fa62a2f0a21948adb18da3b025b51738e8f577af78b2ccfa273bb6b8fd9 | 9893a4ec0b4abc82c492a35a1eaeb2dd5a1f15e3e1dfe38934b7c4ab468a313c |
| META_LEDGER | 1102 | 1116 | c5dfe60b9ff46e1986beb86cf77c2369be5c514b83d02f08b91326dc689bde0b | 90be0fa62a2f0a21948adb18da3b025b51738e8f577af78b2ccfa273bb6b8fd9 | 37af6f2a299d1722928713eeaa66ef8e5f45d8fe13e7f5a78f2e39d390cea921 | 4f56a087ca56f19afdb1a1f0a795fb83d72b2c4be5d048ae80a1eb0963b968f1 | 5cf0f9de8eb35beaeec24e818c8730579878b3a9a03450f82048d2a65410efe1 |
| META_LEDGER | 1103 | 1117 | 37af6f2a299d1722928713eeaa66ef8e5f45d8fe13e7f5a78f2e39d390cea921 | 4f56a087ca56f19afdb1a1f0a795fb83d72b2c4be5d048ae80a1eb0963b968f1 | 3d95352e0a9496a20bb625eeb741f5c6ed8280eb67f6cf46d68779d76c05aed7 | f931d11a7b9249c81fd0bd356a502569324350d5aa29ef0e57a679bd61a5a030 | 57b815c28601e77871d0175ab307bc8be2672c0ab19c0b038244d0804325b80e |
| META_LEDGER | 1104 | 1118 | 3d95352e0a9496a20bb625eeb741f5c6ed8280eb67f6cf46d68779d76c05aed7 | f931d11a7b9249c81fd0bd356a502569324350d5aa29ef0e57a679bd61a5a030 | 7f7c14a762645eddb394d6c4c6ad8eba62d88acecd5dc2acdaf84f089a7b98da | fd61a44cd823f467d7519a8dc3fc4a572aa16e8c2906a65897d0e9d96dfed570 | 465ca1f3a7b830e6c987c32fff33d09ae721ff142a34b9a277b481a32a40f1a8 |
| META_LEDGER | 1105 | 1119 | 7f7c14a762645eddb394d6c4c6ad8eba62d88acecd5dc2acdaf84f089a7b98da | fd61a44cd823f467d7519a8dc3fc4a572aa16e8c2906a65897d0e9d96dfed570 | 244bb864ab3eae6b8699a9844635c21de1a01500ac481c67480a1ce290c5ad7c | 23ce88194b2e715d6eead2dc846bd300a232afb68fd751cf57d507303cd92338 | 69f4b88832a9d7d3bbfd419d891fb1462259b93aba567e2fb9ff5b198e36ae7f |
| META_LEDGER | 1106 | 1120 | 244bb864ab3eae6b8699a9844635c21de1a01500ac481c67480a1ce290c5ad7c | 23ce88194b2e715d6eead2dc846bd300a232afb68fd751cf57d507303cd92338 | 857c194843b7a78df156e638b0db5b3b5fc8fd3ddc6a2172ce2d4410b19044d7 | 3fbc6ab7e7d1ea3ff7e0fb59ac864b0014facb8cc2ac82513f0f34420af5c70c | 2ffca2e58a737eca6c70344eee7fe286769de2bbdabd6b36b41adf581fd3af3a |
| META_LEDGER | 1107 | 1121 | 857c194843b7a78df156e638b0db5b3b5fc8fd3ddc6a2172ce2d4410b19044d7 | 3fbc6ab7e7d1ea3ff7e0fb59ac864b0014facb8cc2ac82513f0f34420af5c70c | 3e08c7dce22b24ed2cb44862b6cd97630404b4389c05aaab167e6b895900f746 | d84cb72cc8ee4f63e7bae0611a1c8a30b340ca87695df79c6b70b97ccdaaf493 | 04400cbfc5dc1bc6c9bea97051790e8219ad65fda00015aea30594780da996f6 |
| META_LEDGER | 1108 | 1122 | 3e08c7dce22b24ed2cb44862b6cd97630404b4389c05aaab167e6b895900f746 | d84cb72cc8ee4f63e7bae0611a1c8a30b340ca87695df79c6b70b97ccdaaf493 | f0c4fda9eac6d9de926e1208d095cec216454df816971cc5590aeabba7c8dae7 | 5169f506b844e1548531f747ad12c6477b9bc148a9eae62dab1a18229c0141a8 | bc7c2b0f5ad7f8a8e7ef66cd4ecd0a93423e0c083ef28c041e4e96f9f0143f5c |
| META_LEDGER | 1109 | 1123 | f0c4fda9eac6d9de926e1208d095cec216454df816971cc5590aeabba7c8dae7 | 5169f506b844e1548531f747ad12c6477b9bc148a9eae62dab1a18229c0141a8 | 6e2ecd02ba49696b825056c3921ca3c7f384acbc36af83c60ec97265f70b29e3 | 4fd3e90fba4f171d6fbd258f4540546dd0094be0ce9c32e4ab09da5d42b64c74 | a08fd5f02627c195369be8cefdf4fa1510216be89eb35476d8a97385947d001b |
| META_LEDGER | 1110 | 1124 | 6e2ecd02ba49696b825056c3921ca3c7f384acbc36af83c60ec97265f70b29e3 | 4fd3e90fba4f171d6fbd258f4540546dd0094be0ce9c32e4ab09da5d42b64c74 | c367ea6ff0bc85a18e3ffe0d4fae2a905e7b632dbd6e893462cfe4753e0a451a | 9dc18f25745fd85bac3a6002646977052aa67de657c53bac188d99980576e3f4 | 2e33006cf8c38572c8fab216bdcfcc461acdea2abff1dbcbd8c2df493c2b3e5d |
| META_LEDGER | 1111 | 1125 | c367ea6ff0bc85a18e3ffe0d4fae2a905e7b632dbd6e893462cfe4753e0a451a | 9dc18f25745fd85bac3a6002646977052aa67de657c53bac188d99980576e3f4 | e23b97a164b66971ad283adb33360442f59fc79b2b43371a87166f52fd871b68 | e6af31eb8c3ecfbdffc8096f70b4d66ac16f1014138bcd328ff2fb7bad604881 | f56826391c8a78e62dedaa790ff89f558ef0b63b9024dd18ef06feeb198881bc |
| META_LEDGER | 1112 | 1126 | e23b97a164b66971ad283adb33360442f59fc79b2b43371a87166f52fd871b68 | e6af31eb8c3ecfbdffc8096f70b4d66ac16f1014138bcd328ff2fb7bad604881 | 59095963059f9e89b55c545d858d099bc22e4e5fbf46a09e2e99ec979ae79be0 | 086af80dd59b3f02756cc76124dd207835cdcef36b818f0fef75a7006b9cc2f0 | 514312496bb609f032abea6fc74e9d354d906e28ef4e0e039d4c24428230f792 |
| SHADOW_GENOME | 383 | 387 |  |  |  |  |  |
| SHADOW_GENOME | 384 | 388 |  |  |  |  |  |
| SHADOW_GENOME | 385 | 389 |  |  |  |  |  |
| SHADOW_GENOME | 386 | 390 |  |  |  |  |  |
| SHADOW_GENOME | 387 | 391 |  |  |  |  |  |
| SHADOW_GENOME | 388 | 392 |  |  |  |  |  |
| SHADOW_GENOME | 389 | 393 |  |  |  |  |  |
| SHADOW_GENOME | 390 | 394 |  |  |  |  |  |
| SHADOW_GENOME | 391 | 395 |  |  |  |  |  |
| SHADOW_GENOME | 392 | 396 |  |  |  |  |  |
| SHADOW_GENOME | 393 | 397 |  |  |  |  |  |
| SHADOW_GENOME | 394 | 398 |  |  |  |  |  |
| SHADOW_GENOME | 395 | 399 |  |  |  |  |  |
| SHADOW_GENOME | 396 | 400 |  |  |  |  |  |
| SHADOW_GENOME | 397 | 401 |  |  |  |  |  |
| SHADOW_GENOME | 398 | 402 |  |  |  |  |  |
| SHADOW_GENOME | 399 | 403 |  |  |  |  |  |
| SHADOW_GENOME | 400 | 404 |  |  |  |  |  |
| SHADOW_GENOME | 401 | 405 |  |  |  |  |  |
| SHADOW_GENOME | 402 | 406 |  |  |  |  |  |
| SHADOW_GENOME | 403 | 407 |  |  |  |  |  |
| SHADOW_GENOME | 404 | 408 |  |  |  |  |  |
| SHADOW_GENOME | 405 | 409 |  |  |  |  |  |
| SHADOW_GENOME | 406 | 410 |  |  |  |  |  |
| SHADOW_GENOME | 407 | 411 |  |  |  |  |  |
| SHADOW_GENOME | 408 | 412 |  |  |  |  |  |
| SHADOW_GENOME | 409 | 413 |  |  |  |  |  |
| SHADOW_GENOME | 410 | 414 |  |  |  |  |  |

## Status documents (merge resolution, not produced by the script)

Round 2 also remapped the branch's Last Reviewed lines in GOVERNANCE_INDEX and its SYSTEM_STATE sections (`39bc8617`), and this round follows that practice. In this lane's lines only, branch-local ledger numbers (#1056-#1112) move +14 and branch-local Shadow Genome numbers (`Shadow Genome #N`, `Shadow Genome Failure Entry #N`, #383-#410) move +4. Three kinds of text are left unchanged: text describing round 2's own mapping (the round-2 MERGE line, the phrase "the R2 ledger re-chain (#1056-#1079 from main #1055, ..., SG #383-#396 shifted once)" and SYSTEM_STATE's "re-chained its ledger entries #1050-#1073 to #1056-#1079", which is now marked as round-2 numbering), main's numbers (for example "main's #1069"), and main's lines. Hash-bound plan files, reports and gate files keep their original numbers.

SYSTEM_STATE: 36 citations. GOVERNANCE_INDEX: 40 citations.

| Document / location | Old | New |
|---|---|---|
| SYSTEM_STATE Last Updated | `#1108` | `#1122` |
| SYSTEM_STATE Last Updated | `#1104` | `#1118` |
| SYSTEM_STATE Last Updated | `#1100` | `#1114` |
| SYSTEM_STATE Last Updated | `#1098` | `#1112` |
| SYSTEM_STATE Last Updated | `#1084` | `#1098` |
| SYSTEM_STATE Last Updated | `#1081` | `#1095` |
| SYSTEM_STATE Last Updated | `#1077` | `#1091` |
| SYSTEM_STATE Last Updated | `#1075` | `#1089` |
| SYSTEM_STATE Last Updated | `#1073` | `#1087` |
| SYSTEM_STATE Last Updated | `#1071` | `#1085` |
| SYSTEM_STATE section | `#1108` | `#1122` |
| SYSTEM_STATE section | `#1105` | `#1119` |
| SYSTEM_STATE section | `#1106` | `#1120` |
| SYSTEM_STATE section | `#1107` | `#1121` |
| SYSTEM_STATE section | `#1104` | `#1118` |
| SYSTEM_STATE section | `#1101` | `#1115` |
| SYSTEM_STATE section | `#1102` | `#1116` |
| SYSTEM_STATE section | `#1103` | `#1117` |
| SYSTEM_STATE section | `#1100` | `#1114` |
| SYSTEM_STATE section | `#1096` | `#1110` |
| SYSTEM_STATE section | `#1097` | `#1111` |
| SYSTEM_STATE section | `#1099` | `#1113` |
| SYSTEM_STATE section | `#1098` | `#1112` |
| SYSTEM_STATE section | `#1077` | `#1091` |
| SYSTEM_STATE section | `#1075` | `#1089` |
| SYSTEM_STATE section | `#1076` | `#1090` |
| SYSTEM_STATE section | `#1075` | `#1089` |
| SYSTEM_STATE section | `#1073` | `#1087` |
| SYSTEM_STATE section | `#1074` | `#1088` |
| SYSTEM_STATE section | `#1073` | `#1087` |
| SYSTEM_STATE section | `#1069` | `#1083` |
| SYSTEM_STATE section | `#1070` | `#1084` |
| SYSTEM_STATE section | `#1072` | `#1086` |
| SYSTEM_STATE section | `#1071` | `#1085` |
| SYSTEM_STATE section | `#1073` | `#1087` |
| SYSTEM_STATE section | `#1071` | `#1085` |
| GOVERNANCE_INDEX Last Reviewed (GATE TRIBUNAL PASS) | `#1112` | `#1126` |
| GOVERNANCE_INDEX Last Reviewed (PLAN) | `#1110` | `#1124` |
| GOVERNANCE_INDEX Last Reviewed (PLAN) | `Shadow Genome #410` | `Shadow Genome #414` |
| GOVERNANCE_INDEX Last Reviewed (PLAN) | `#1111` | `#1125` |
| GOVERNANCE_INDEX Last Reviewed (GATE TRIBUNAL VETO) | `#1110` | `#1124` |
| GOVERNANCE_INDEX Last Reviewed (GATE TRIBUNAL VETO) | `Shadow Genome #410` | `Shadow Genome #414` |
| GOVERNANCE_INDEX Last Reviewed (PLAN) | `Shadow Genome Failure Entry #409` | `Shadow Genome Failure Entry #413` |
| GOVERNANCE_INDEX Last Reviewed (PLAN) | `#1109` | `#1123` |
| GOVERNANCE_INDEX Last Reviewed (SUBSTANTIATE SEAL) | `#1108` | `#1122` |
| GOVERNANCE_INDEX Last Reviewed (IMPLEMENT) | `#1107` | `#1121` |
| GOVERNANCE_INDEX Last Reviewed (GATE TRIBUNAL PASS) | `#1106` | `#1120` |
| GOVERNANCE_INDEX Last Reviewed (PLAN) | `#1105` | `#1119` |
| GOVERNANCE_INDEX Last Reviewed (SUBSTANTIATE SEAL) | `#1104` | `#1118` |
| GOVERNANCE_INDEX Last Reviewed (IMPLEMENT) | `#1103` | `#1117` |
| GOVERNANCE_INDEX Last Reviewed (GATE TRIBUNAL PASS) | `#1102` | `#1116` |
| GOVERNANCE_INDEX Last Reviewed (PLAN) | `#1101` | `#1115` |
| GOVERNANCE_INDEX Last Reviewed (SUBSTANTIATE SEAL) | `#1098` | `#1112` |
| GOVERNANCE_INDEX Last Reviewed (SUBSTANTIATE SEAL) | `#1087` | `#1101` |
| GOVERNANCE_INDEX Last Reviewed (SUBSTANTIATE SEAL) | `#1099` | `#1113` |
| GOVERNANCE_INDEX Last Reviewed (SUBSTANTIATE SEAL) | `#1100` | `#1114` |
| GOVERNANCE_INDEX Last Reviewed (REDACTION, LEDGER RE-CHAIN AND IMPLEMENTATION ADDENDUM) | `#1098` | `#1112` |
| GOVERNANCE_INDEX Last Reviewed (REDACTION, LEDGER RE-CHAIN AND IMPLEMENTATION ADDENDUM) | `#1087` | `#1101` |
| GOVERNANCE_INDEX Last Reviewed (REDACTION, LEDGER RE-CHAIN AND IMPLEMENTATION ADDENDUM) | `#1087` | `#1101` |
| GOVERNANCE_INDEX Last Reviewed (REDACTION, LEDGER RE-CHAIN AND IMPLEMENTATION ADDENDUM) | `#1098` | `#1112` |
| GOVERNANCE_INDEX Last Reviewed (REDACTION, LEDGER RE-CHAIN AND IMPLEMENTATION ADDENDUM) | `#1099` | `#1113` |
| GOVERNANCE_INDEX Last Reviewed (SUBSTANTIATE VETO) | `#1098` | `#1112` |
| GOVERNANCE_INDEX Last Reviewed (SUBSTANTIATE VETO) | `Shadow Genome #408` | `Shadow Genome #412` |
| GOVERNANCE_INDEX Last Reviewed (SUBSTANTIATE SEAL) | `#1082` | `#1096` |
| GOVERNANCE_INDEX Last Reviewed (SUBSTANTIATE SEAL) | `#1084` | `#1098` |
| GOVERNANCE_INDEX Last Reviewed (SUBSTANTIATE VETO) | `#1081` | `#1095` |
| GOVERNANCE_INDEX Last Reviewed (SUBSTANTIATE VETO) | `Shadow Genome #397` | `Shadow Genome #401` |
| GOVERNANCE_INDEX Last Reviewed (SUBSTANTIATE SEAL) | `#1076` | `#1090` |
| GOVERNANCE_INDEX Last Reviewed (SUBSTANTIATE SEAL) | `#1077` | `#1091` |
| GOVERNANCE_INDEX Last Reviewed (SUBSTANTIATE SEAL) | `#1074` | `#1088` |
| GOVERNANCE_INDEX Last Reviewed (SUBSTANTIATE SEAL) | `#1075` | `#1089` |
| GOVERNANCE_INDEX Last Reviewed (SUBSTANTIATE SEAL) | `#1071` | `#1085` |
| GOVERNANCE_INDEX Last Reviewed (SUBSTANTIATE SEAL) | `#1072` | `#1086` |
| GOVERNANCE_INDEX Last Reviewed (SUBSTANTIATE SEAL) | `#1073` | `#1087` |
| GOVERNANCE_INDEX Last Reviewed (SUBSTANTIATE VETO) | `#1071` | `#1085` |
| GOVERNANCE_INDEX Last Reviewed (SUBSTANTIATE VETO) | `Shadow Genome #395` | `Shadow Genome #399` |

## FEATURE_INDEX id collision (merge resolution)

Both lanes allocated FX1025 and FX1026. PR-2 took FX1025 (restore authorization, `06417080`, 2026-12-02) and FX1026 (containment primitive, `0e9246d8`, 2026-12-03 13:34). #736 took FX1025 and FX1026 for its Voice Pack rows (`fb9e341c`, 2026-12-03 14:01). Taking the union of the rows would allocate each of those ids twice, which FX940 (`feature-index-id-integrity.test.cjs`) refuses with the instruction "renumber the newer claim" (the FX935 -> FX940 precedent). PR-2's claims are older, so main's two rows become FX1030 (Voice Pack transaction custody) and FX1031 (Voice Pack canonical publisher pin custody). The audited plan, which cites PR-2's FX1025-FX1029, is unchanged. Main's sealed #736 evidence files keep their original ids as history. Totals are recomputed from the rows: 842 entries, 783 verified (93.0%).
