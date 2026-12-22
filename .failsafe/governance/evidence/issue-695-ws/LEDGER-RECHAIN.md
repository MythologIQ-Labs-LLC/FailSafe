# LEDGER-RECHAIN: #695 ws 8.23.4 lane (with the minimatch 11.0.10 cycle) after the merge of main 12666aee

Why: `plan-695-ws-8-23-2-lockfile.md` iteration 3 (sha256 `fcbf2d84`, GATE TRIBUNAL PASS branch-local #1162, now #1170) Phase 1 step 3 says "if origin/main moved, merge it first", and Q4 then requires Phase 1 checks 3-5 and all of Phase 2 to be re-run on the merged tree. The IMPLEMENT record (`IMPLEMENTATION.md`, branch-local #1163, now #1171) did not merge and disclosed that as a deviation. This record closes the merge half; the Q4 rerun is in `IMPLEMENTATION-merge-12666aee.md`.

origin/main moved from `d06c666b10ce622ed25868aa3f9b84aa025233fc` to `12666aee1b56a3500bb7e522634a91546420b132` (merge commit of PR #753, #502 unit A packaging target binding), which added META_LEDGER #1153-#1160 (Merkle seal of #1160 `cd60bfcae2bb24f01e833be9b1ed93f6e3aed28d72f4f25ca9eb3e01f17d310c`) and SHADOW_GENOME Failure Entries #421-#422. `git ls-remote origin refs/heads/main` returned `12666aee...` when the merge was made. Merged with `git merge --no-ff origin/main` into `fix/minimatch-11.0.8-lockfile` at pre-merge head `0c961460` (first parent; no rebase). Merge base `d06c666b`. Main's lock blob `1a4727fc` equals the merge base's, so the lane's lock blob `3393021f` and `package.json` blob `58dbcd37` come through the merge unchanged.

Verified by byte prefix, not assumed: at `0c961460` both files begin with the `d06c666b` blobs byte for byte (3043861 and 409382 bytes). Their tails hold exactly META_LEDGER #1153-#1163 (11 entries, two cycles: minimatch #1153-#1157, sealed at #1157; ws #1158-#1163, unsealed) and Failure Entry #421 (1 entry). Main `12666aee` also begins with the `d06c666b` blobs. The pre-merge tails are kept byte for byte (git blob bytes, LF) in `branch-local/META_LEDGER.md.appended` (sha256 `afdc6651f9f80246eccf4fd787e252d1aa434bf1560a03522cc327b2b0de5eea`, 225 lines) and `branch-local/SHADOW_GENOME.md.appended` (sha256 `216b746537c5c5e464905e6797b3a60b8aacac04440844ed3cfc2fd2866a268c`, 25 lines).

Script: `rechain695.py`. It is `issue-502/shadow/rechain502b.py` (#502 unit B, the precedent with Shadow Genome renumbering) with only the docstring, the evidence folder and the pre-merge revision changed; merge base `d06c666b`, main `12666aee` and both shifts (+8, +2) are the same as there. The ledger code is the same as `issue-748/rechain748.py`. The script wrote `rechain695-tables.generated`, which was pasted below and then deleted.

## Rules (unchanged from the #502 unit B and #748 precedents)

1. **META_LEDGER (text unchanged)**: branch entries #1153-#1163 become #1161-#1171 (+8), in order. Only the header number, Previous Hash and Chain Hash change. Content Hash, Target, header title text and Decision text are unchanged, including ledger numbers they quote (for example the #1161 header "answers VETO #1160" and "PASS #1154 reissued #1155"); those are historical branch-local numbers, mapped by the table below. Previous Hash and Chain Hash are recomputed with the installed `qor.scripts.ledger_hash.chain_hash` (Qor-logic 0.176.1), starting from main's #1160 seal. Before re-chaining, the script checks each old entry's Chain Hash against its Content Hash and Previous Hash (`chain_hash(content, old_previous) == old_chain`) and that the old entries link to each other. New tail chain: `c6568e7e1f72f8cf6cfb405fb3d558ab833fc737331ee86411f8f329a6499e47` (#1171, formerly #1163 `25cbdf642993cde9c9c7b3f7ea448ee05afd495d63f957a865d2cb0de1905209`).
2. **SHADOW_GENOME (citations remapped)**: Failure Entry #421 becomes #423 (+2). One regex pass over the old text remaps the header number and every in-entry branch-local citation of the form `Entry #N` (ledger, #1153-#1163, +8), `SG #N` or `Failure Entry #N` (Shadow Genome, #421, +2). Bare `#N` is not remapped (precedent rule); the re-appended entry contains no bare `#N` citation, so nothing is left unmapped. Main's numbers and every number outside the two ranges stay unchanged.

Verification (CRLF-normalized `git show` of the three revisions against the working tree): the merged META_LEDGER and SHADOW_GENOME begin with main's blobs byte for byte (`cmp` over the first 3071913 and 413928 bytes). The appended tails differ from the branch tails in exactly 33 lines (11 headers, 11 Previous Hash lines, 11 Chain Hash lines) and 2 lines (the header and the one citation line below). With `#N` numbers and 64-hex hashes masked, both tails are identical to the branch tails. Both appended tails are ASCII. `qor-logic verify-ledger --post-anchor --boundary 382` -> `post-anchor clean (boundary=#382)`, rc 0.

## Remapped Shadow Genome citations

1 citations: 1 branch-local ledger numbers (+8) and 0 branch-local Shadow Genome numbers (+2).

| Old SG # | New SG # | Preceding text | Old text | New text |
|---|---|---|---|---|
| 421 | 423 | T-PLAN-iter2.md; ledger | `Entry #1160` | `Entry #1168` |

## Per-entry table

| File | Branch-local # | New # | Old Previous | New Previous | Old Chain | New Chain | Content Hash |
|---|---|---|---|---|---|---|---|
| META_LEDGER | 1153 | 1161 | ed09dffc5a2678e045fde86b0b3be9f4f0bffa00290c02bcebb03f51ca9f809c | cd60bfcae2bb24f01e833be9b1ed93f6e3aed28d72f4f25ca9eb3e01f17d310c | 6b95ae63844a4b79a51f8e99769173e711b011503046dbaffd7aa384cc0717a1 | d5f73a062db8f8f334e86a38d92181016ade0180335214016365bb15c8068a74 | 8b54fe920ae84678cda62aa251e363ee040444bff273a8e6bd1f996a7a4bdeae |
| META_LEDGER | 1154 | 1162 | 6b95ae63844a4b79a51f8e99769173e711b011503046dbaffd7aa384cc0717a1 | d5f73a062db8f8f334e86a38d92181016ade0180335214016365bb15c8068a74 | 85d339665cd72d48b42b8fd6adafeebe1d1b9d14653aeb7440b5fb6427f41462 | 8ffb3c4e4494fb50ef898e995cfe34f4f5660b39b90de314b31e6c70595cf537 | 02c3962d4bbc32ab3d79d34df816a403ee57558f41a38d52143dbc02d813b413 |
| META_LEDGER | 1155 | 1163 | 85d339665cd72d48b42b8fd6adafeebe1d1b9d14653aeb7440b5fb6427f41462 | 8ffb3c4e4494fb50ef898e995cfe34f4f5660b39b90de314b31e6c70595cf537 | 06d209238dcfd4ba7e8a23425cedeb41f9aa5371573c210980b4a30aac8f018a | 65abd7bbbafb83fb4d1fca87d4e89dfd85b1d7aa7a22e0ab456aa1ebdae198a6 | 6b2c4279607000a00afb828430304838b44dd9c651ac6120d97c370bd3256081 |
| META_LEDGER | 1156 | 1164 | 06d209238dcfd4ba7e8a23425cedeb41f9aa5371573c210980b4a30aac8f018a | 65abd7bbbafb83fb4d1fca87d4e89dfd85b1d7aa7a22e0ab456aa1ebdae198a6 | 0aa3ea5aaeb13b52dcea8ee5d4618ff0067dd8e4e0b87a69f1d2e7621e21538c | f33eafa7a5d4ffc128682b6f852a4c4135b929f5a9738021d39a40c4ec9f6b7c | 7071a80b98851a1afa83d2b8084cd28cd277b4f66bb82199935640eb13034a65 |
| META_LEDGER | 1157 | 1165 | 0aa3ea5aaeb13b52dcea8ee5d4618ff0067dd8e4e0b87a69f1d2e7621e21538c | f33eafa7a5d4ffc128682b6f852a4c4135b929f5a9738021d39a40c4ec9f6b7c | 140ea4df5fb0a9eaa64102c58427b807739dd1c547e7f56c93f2a7bed7598347 | 7bf056457e48a05fc2b811e093ac71af3b7991dba5f7f6b411fe1db9e6b3952d | b21e7680ff972b344a320bdc0a326706fb9e10332a340b192324ee108d90c849 |
| META_LEDGER | 1158 | 1166 | 140ea4df5fb0a9eaa64102c58427b807739dd1c547e7f56c93f2a7bed7598347 | 7bf056457e48a05fc2b811e093ac71af3b7991dba5f7f6b411fe1db9e6b3952d | 5b9c887e248b1fd55d2b5b9b2a4a0fa9616a5e07991397fc5507ba7c3ad7176d | 1f415e7e36e6c735cde5c191c47c60f39b99531a9c7db8abca46ec9de1136b03 | 8c123ec0cf642ab710405eec2b234806924e6bfcc0875727a8247b18192d7d79 |
| META_LEDGER | 1159 | 1167 | 5b9c887e248b1fd55d2b5b9b2a4a0fa9616a5e07991397fc5507ba7c3ad7176d | 1f415e7e36e6c735cde5c191c47c60f39b99531a9c7db8abca46ec9de1136b03 | 78f39b99dbab50906a4e7ffc19be8e13bc65c339fc995c07cdbd88743463e0f1 | 82c61799e850d49363a0bc30112b2dc1b35fdcb1dc30f0b58009c87bdf2a3aaf | 4a95777c426091c2cb1c02be4f757ab44ecc4b081cb1d87a3e63a58f9411f49e |
| META_LEDGER | 1160 | 1168 | 78f39b99dbab50906a4e7ffc19be8e13bc65c339fc995c07cdbd88743463e0f1 | 82c61799e850d49363a0bc30112b2dc1b35fdcb1dc30f0b58009c87bdf2a3aaf | 4873b29112aa5faa48257ba20edbbf72a993b3c247086debc17819b80b316dde | 9d3c7e1920b1d465ca20970a7ba8ab6eeb2dabe35c0521d9dee82c932f5a8923 | 416d1388dcf47a2fe986dacb97dc15ea4d489fa67c57fbe7e565cf2a150b609a |
| META_LEDGER | 1161 | 1169 | 4873b29112aa5faa48257ba20edbbf72a993b3c247086debc17819b80b316dde | 9d3c7e1920b1d465ca20970a7ba8ab6eeb2dabe35c0521d9dee82c932f5a8923 | e47af64ca817371043046bc0cda0d7b8e412766c3c4adf21777db084e8b77f34 | 2fab8123f83465d58d91cc29f227508c5aa10233480ba8f3486f35c02ae49606 | fcbf2d848f38a9c01cef49b78196372d47892f1432f595d41e20c9a2e53edbf2 |
| META_LEDGER | 1162 | 1170 | e47af64ca817371043046bc0cda0d7b8e412766c3c4adf21777db084e8b77f34 | 2fab8123f83465d58d91cc29f227508c5aa10233480ba8f3486f35c02ae49606 | d8bf6609f3a28b9193e0b3b950203867f2017da89cc3e8e4cadccdecef953eb1 | 78c166b4451b3782364af48d85cb61c48065dc577ab535bcf7d783f58580287e | dbab8ee4b38e8b41e85715f4ae9ad36906fb6e1b853814ff27699696bd57f291 |
| META_LEDGER | 1163 | 1171 | d8bf6609f3a28b9193e0b3b950203867f2017da89cc3e8e4cadccdecef953eb1 | 78c166b4451b3782364af48d85cb61c48065dc577ab535bcf7d783f58580287e | 25cbdf642993cde9c9c7b3f7ea448ee05afd495d63f957a865d2cb0de1905209 | c6568e7e1f72f8cf6cfb405fb3d558ab833fc737331ee86411f8f329a6499e47 | 77590388b66926f19081579b28740b18b7ab41015d45e5325c1bafb8b9dbdb0b |
| SHADOW_GENOME | 421 | 423 |  |  |  |  |  |

## Status documents (merge resolution, not produced by the script)

The #748 practice applies (`issue-748/LEDGER-RECHAIN.md` rule 2-3): no historical statement is rewritten.

- GOVERNANCE_INDEX: one new MERGE AND RE-CHAIN line at line 3, then this lane's eleven Last Reviewed lines (verbatim, branch-local numbers kept; the table above maps them), then main's eight #502 unit A lines (verbatim), then the merge-base file. The resolution asserted that both sides are exactly "new lines + merge-base file".
- SYSTEM_STATE: the Last Updated line reads, in order: the merge note, this lane's minimatch seal clause (verbatim, branch-local #1157), then "Previously on main:" and main's line unchanged. The lane's older trailing clauses (from "; earlier, 2026-12-09, #701" onward) were asserted equal to main's, so they appear once. Sections: one merge section, then this lane's ws and minimatch sections (verbatim, headings keep #1163 and #1157), then main's #502 unit A section (verbatim).
- PROCESS_SHADOW_GENOME: append-only JSON lines. Main's file byte for byte, then the lane's one appended event (`5f2715bd...`, FX922 surface-lint degradation of session `2026-12-22T0127-bae2c3`), byte-equal.

## Other merge resolutions

`git merge-tree --write-tree --name-only 0c961460 12666aee` listed exactly seven conflicted paths, all governance records. No `FailSafe/`, `.github/` or `package*.json` path conflicted.

| File | Resolution |
|---|---|
| `docs/META_LEDGER.md` | Main's file is an exact byte prefix; branch #1153-#1163 become #1161-#1171 (rule 1). |
| `docs/SHADOW_GENOME.md` | Main's file is an exact byte prefix; branch #421 becomes #423 (rule 2). |
| `docs/PROCESS_SHADOW_GENOME.md` | Main's file, then the lane's one line. |
| `docs/GOVERNANCE_INDEX.md`, `docs/SYSTEM_STATE.md` | Both sides kept (status documents above). |
| `.agent/staging/AUDIT_REPORT.md` | Lane bytes: the ws iteration 3 PASS report, LF-normalized sha256 `dbab8ee4...` equal to `AUDIT-PLAN-iter3.md` and to the intent lock `2026-12-22T0245-195c06` audit hash. Main's #502 report stays in main's history and its evidence directory. |
| `.qor/session/current` | Lane bytes: `2026-12-22T0245-195c06`. |

## Not rewritten

The reports (`PLAN-EVIDENCE*.md`, `AUDIT-PLAN-iter2.md`, `AUDIT-PLAN-iter3.md`, `IMPLEMENTATION.md`, `OWNER-AUTHORIZATION-9.md`, `OWNER-AUTHORIZATION-10.md`, and the minimatch cycle's `evidence/minimatch-11.0.10/*`), the entry specs (`entry-1158-spec.json` through `entry-1163-spec.json` and the minimatch specs), gate scripts, `.qor/gates/2026-12-22T0127-bae2c3/*`, `.qor/gates/2026-12-22T0245-195c06/*`, both intent locks and their snapshots are byte-identical; they quote the branch-local numbers of their time.

## Not carried over

The minimatch SESSION SEAL (now #1165) was made at pre-seal head `2c8b8a7f` against main `d06c666b` and does not carry over to this merged tree. The ws cycle was not sealed. Next: an IMPLEMENT record for this merge with the plan Q4 rerun (`IMPLEMENTATION-merge-12666aee.md`), then an independent /qor-substantiate on a pre-seal head descending from this merge, pinned to main `12666aee`.
