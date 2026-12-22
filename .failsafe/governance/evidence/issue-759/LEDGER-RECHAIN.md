# LEDGER-RECHAIN: PR #759 after the merge of main a5cbf1a9

PR #755 (#592, Node 22 toolchain) merged into main first, as `a5cbf1a9`. It added META_LEDGER #1194 to #1199, numbers this lane had also used. main is merged into the lane with `git merge --no-ff`, not a rebase: the pushed head `5cc9e732` stays an ancestor. Merge base `ad117c35`.

## Rule (the one of `issue-592/LEDGER-RECHAIN.md`)

- main's ledger is kept byte for byte. The lane's #1194 to #1204 are appended after it as #1200 to #1210 (+6). Only the entry number, Previous Hash and Chain Hash change. Content Hash and all other text stay, including the numbers that text quotes.
- Reports, entry specs, gates, this lane's older GOVERNANCE_INDEX lines and commit messages also keep the numbers of their time. Read them through the table below: for example the audit PASS written as #1202 is now #1208, the implementation record #1203 is now #1209 and its amendment #1204 is now #1210.
- The Shadow Genome entries #426 to #428 keep their numbers, because main added none. Their ledger citations are changed to the new numbers.
- The old tail is kept in `branch-local/META_LEDGER.md.appended`. Script: `rechain759.py`; it checks every old link first.

## Other conflicts

| File | Resolution |
|---|---|
| `docs/GOVERNANCE_INDEX.md` | one MERGE AND RE-CHAIN line, this lane's lines, main's lines, then the shared rest |
| `docs/PROCESS_SHADOW_GENOME.md` | main's file, then this lane's one line |
| `.agent/staging/AUDIT_REPORT.md`, `.qor/session/current` | this lane's |

No path under `FailSafe/` or `.github/` conflicted. #755 changed no file that this lane's source uses: under `FailSafe/` it touched `.nvmrc`, one README line, two packaging scripts and three script tests.

## Checked on the merged tree (Linux, Node 22.24.0)

- `tsc` exit 0; ESLint on the changed folders without errors
- 84 of 84 CommitGuard tests; 117 of 117 script tests on docs, governance, feature index, ledger, runner and Node toolchain
- `verify-ledger --post-anchor --boundary 382`: post-anchor clean
- Not run here: Windows, macOS, the VS Code host suites and Playwright. The hosted checks on the final head cover all but the Windows run of the hook tests.

The audited source is unchanged by the merge, so PASS #1208 still applies. No person reviewed this. Not sealed.

## Per-entry table

| Lane number | New number | Old Previous | New Previous | Old Chain | New Chain | Content Hash |
|---|---|---|---|---|---|---|
| 1194 | 1200 | 74713ae8cc737dd3c149425b729365897ed056e01800bf6e22de644425b1d027 | d4bb966fad97f38c4d519cee94edef93a6f4079cc056eb0ee849835b37e06ff0 | 14799c5dbda83936e00a8ed5ff4bb0cecf69a8b6ecf81b83fc22ab5be2c4741a | 73ecec7dd2fdbc72f26382bf530684991bacc15fdc06869487e1ff65df2e15c3 | 3aedac3ad40cb57d7e5e6d65e3b770bacfc4ae129b0de668b7bdb4d428b27ccb |
| 1195 | 1201 | 14799c5dbda83936e00a8ed5ff4bb0cecf69a8b6ecf81b83fc22ab5be2c4741a | 73ecec7dd2fdbc72f26382bf530684991bacc15fdc06869487e1ff65df2e15c3 | 46a3ff45a7cda3f0a404aca3b70f77eabfd67322272ef33ab00e05749db18f97 | 523a761747ec7879bde2d21b968ce0b32b6e22f3237df61bb68ff7a654e08026 | e422b317d0ff892e9cfacaf8311e24984c31b7bd9f7b01451b4fdf616afc94b8 |
| 1196 | 1202 | 46a3ff45a7cda3f0a404aca3b70f77eabfd67322272ef33ab00e05749db18f97 | 523a761747ec7879bde2d21b968ce0b32b6e22f3237df61bb68ff7a654e08026 | 50903a9e1e779e1584a2be62ea60abc2da0746d90db3d6530919d0129401ad1e | eec885bd9e06ce187301e30371eb9b8129ba3fec2254a6993692343daa3d7f7a | e9c3ef524a13349c3bd592ac2b485f9771cdab7fa9c3f90f3e55370eaf98e831 |
| 1197 | 1203 | 50903a9e1e779e1584a2be62ea60abc2da0746d90db3d6530919d0129401ad1e | eec885bd9e06ce187301e30371eb9b8129ba3fec2254a6993692343daa3d7f7a | bd521e90108f6aec144277ad8567fc2bbe527e95e965c5373c4ce0e082bd4d7d | 09af715ba658ada6bb28d7a142559bc4d30c46be5fc902f0883bb317f4342403 | 710b43e955632e574cd71f423e9f7b27f1c0480cfbbe287bd5fb614de7fc7757 |
| 1198 | 1204 | bd521e90108f6aec144277ad8567fc2bbe527e95e965c5373c4ce0e082bd4d7d | 09af715ba658ada6bb28d7a142559bc4d30c46be5fc902f0883bb317f4342403 | 6d54dbddcc86eba0cd3eec27eb8f5213fa3b8a04f499da48f08b4250879b7724 | ac877c6195fb0ff711998e3205ff49ef9df38c49015158184108bd28768218b5 | 54b897db0295a101e946de1932bceacd8cf088d187ce63a64738872261377829 |
| 1199 | 1205 | 6d54dbddcc86eba0cd3eec27eb8f5213fa3b8a04f499da48f08b4250879b7724 | ac877c6195fb0ff711998e3205ff49ef9df38c49015158184108bd28768218b5 | db32ebee5c18831d850b0b55f2d9e279c0728d06bafcd144c97c8782f5b141a9 | b4d3b2ad8e297b06f25967f30852b1797f1e3b4ab707605a0bb503c66424f02f | caea2f200cf8270377047e15e5eedb5529334294e609a6c3ef7ce9ce708f6e33 |
| 1200 | 1206 | db32ebee5c18831d850b0b55f2d9e279c0728d06bafcd144c97c8782f5b141a9 | b4d3b2ad8e297b06f25967f30852b1797f1e3b4ab707605a0bb503c66424f02f | bc48e2a5eb44eac564406c7c18b0a3405d04df73f4903989a8d9a52118164562 | f158191c84b5ea3a01a88306b5797c28410f6d47a788ddd4e0ce24e8b5bdd34d | 7d2b65be1955cbe4c879b0a86a29ff47402dbe66f514ad947de9b460ce605abf |
| 1201 | 1207 | bc48e2a5eb44eac564406c7c18b0a3405d04df73f4903989a8d9a52118164562 | f158191c84b5ea3a01a88306b5797c28410f6d47a788ddd4e0ce24e8b5bdd34d | b33b8173a18f14d87ba9e70e806804b1cb6e37c28ae103916966936b7ef69aef | 4fef5f04529a2cf077560c87758e16af6a09b52c7d321438e59d1d6d98a3ee68 | f820b871268daae75777ee40b60c01b59789c2e6c1e6a6675082173e79f9c13c |
| 1202 | 1208 | b33b8173a18f14d87ba9e70e806804b1cb6e37c28ae103916966936b7ef69aef | 4fef5f04529a2cf077560c87758e16af6a09b52c7d321438e59d1d6d98a3ee68 | 363b254fde0f833ef172c9a80a7bfbd2e052f157f11aac9b24ad8cc18f4904ad | 57e77bad76232c832e5cc6a1a21744075d92ce043c401e1c3a1525d721b25355 | 0ca3c950d1397cbcd18ddc219007d60b309cfecdff260e745724f16128ee234b |
| 1203 | 1209 | 363b254fde0f833ef172c9a80a7bfbd2e052f157f11aac9b24ad8cc18f4904ad | 57e77bad76232c832e5cc6a1a21744075d92ce043c401e1c3a1525d721b25355 | 3327b55d281faec75e5ff1c431eb6d3805b397a0a1f5aec5910895198f5687a2 | 5e115e61059026dbe076258db6da029244d36f0eaa96fea17b8ae16719aefa75 | d5e3a7601faebbb1a85abe95434c9949c1fb82bcb634303d7d7e9b1221f9c07c |
| 1204 | 1210 | 3327b55d281faec75e5ff1c431eb6d3805b397a0a1f5aec5910895198f5687a2 | 5e115e61059026dbe076258db6da029244d36f0eaa96fea17b8ae16719aefa75 | cf2a63dc03848006cfdea14517f0b43b79369f567b3368a5ee373fdc2fd276ea | e79d1f0a12f9e75261de74d420449809b11bb1da57513fb921cdd4dd20d69306 | a7cbada0bd3d4a22acb84a655b7860f3532152726af6cf34feea56f06d613191 |
