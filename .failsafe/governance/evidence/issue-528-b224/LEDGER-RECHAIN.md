# LEDGER-RECHAIN: #528 B224 simultaneous stale-lock recovery after the merge of main a5cbf1a9

origin/main moved from the lane's base `d06c666b10ce622ed25868aa3f9b84aa025233fc` to `a5cbf1a9fb0c62af72258e4a431efc675ed02742` (merge commit of PR #755, #592 Node 22 toolchain parity), through `12666aee` (PR #753, #502 unit A), `ca910543` (PR #754, #502 unit B), `df785c35` (PR #748, actions/setup-node v7.2.0 pin), `63bbd5cf` (PR #756, #695 ws 8.23.4 and minimatch 11.0.10 lockfile updates) and `ad117c35` (PR #757, #505 no-intent wording). Main added META_LEDGER #1153-#1199 (Merkle seal of #1199 `d4bb966fad97f38c4d519cee94edef93a6f4079cc056eb0ee849835b37e06ff0`) and SHADOW_GENOME Failure Entries #421-#425. Merged with `git merge --no-ff origin/main` into `fix/528-b224-stale-lock-recovery` at pre-merge head `11f432cf` (first parent; never pushed; no rebase, it stays an ancestor; the lane's 12 commits are unchanged). Merge base `d06c666b`. Authority: owner authorization 12 (same ledger reconciliation discipline for #528, serialized after #755) and section 7 of `REDACTION.md` (merge current origin/main at the serialized turn, re-chain, IMPLEMENT record, fresh independent seal), relayed by the coordinator.

Verified by byte prefix, not assumed: at `11f432cf` both files begin with the `d06c666b` blobs byte for byte (3043861 and 409382 bytes, LF). Their tails hold exactly META_LEDGER #1153-#1161 (9 entries: plan iterations 1-4, the four re-run GATE TRIBUNAL audits and the IMPLEMENT record) and Failure Entries #421-#423 (the three re-run VETOs). Main `a5cbf1a9` also begins with the `d06c666b` blobs. The pre-merge tails are kept byte for byte (git blob bytes, LF) in `branch-local/META_LEDGER.md.appended` (sha256 `64561323d79bcdf211b32cd2ff72b8cc4668ef1f76666656b6fc97362ad2cd12`, 30159 bytes, 179 lines) and `branch-local/SHADOW_GENOME.md.appended` (sha256 `ba9d0df9881fed64f359916521eab9f41ed05d1c5cfc5b5f06b86ad1267425ee`, 5927 bytes, 73 lines).

Script: `rechain528.py`. It is `issue-695-ws/rechain695-r2.py` with only the docstring and the inputs changed (merge base `d06c666b`, pre-merge lane head `11f432cf`, main `a5cbf1a9`, shifts +47 and +5). The first old Previous Hash must equal the merge base's tail seal (`ed09dffc`, #1152). The shifts are constants; the script asserts that the first branch number plus the shift is main's last number plus one, in both files, before writing anything. Checked before the real run: copies with ledger shift 46 and with Shadow Genome shift 4 both stopped with `AssertionError` (`([1153, 1154], 1199)` and `([421, 422], 425)`) and left both files equal to main's.

## Rules

1. **META_LEDGER (text unchanged)**: #1153-#1161 become #1200-#1208 (+47) in order. Only the header number, Previous Hash and Chain Hash change. Content Hash, header title text, Target, Report, Gate, Commits and Decision text are unchanged, including the ledger numbers they quote (for example "audit PASS #1160" and "VETO #1158 V10-V11"); those are historical branch-local numbers, mapped by the table below. Previous/Chain recomputed with the installed `qor.scripts.ledger_hash.chain_hash` (Qor-logic 0.176.1) from main's #1199 seal. Each old link was verified (`chain_hash(content, old_previous) == old_chain`, consecutive, first old Previous = `ed09dffc`) before rewriting. New tail chain `b11e1277681ac10549bc02dd552b5c7b0c3148b825a885475578253379948d57` (#1208, the IMPLEMENT record, formerly #1161 `34d80407...`).
2. **SHADOW_GENOME (citations remapped)**: Failure Entries #421-#423 become #426-#428 (+5). One regex pass over the old text remaps the header number and every in-entry branch-local citation of the form `Entry #N` (ledger, #1153-#1161, +47), `SG #N` or `Failure Entry #N` (Shadow Genome, #421-#423, +5). Bare `#N` is not remapped (precedent rule). Three citations changed (table below).
3. **Number collision, disclosed**: on main, #1153-#1160 belong to #502 unit A, #1161-#1170 to #502 unit B and later numbers through #1199 to #748, #756 and #592; Shadow Genome #421-#425 belong to main's lanes. Text inside this lane's re-appended ledger entries, its reports (`AUDIT-PLAN-iter1.md`-`AUDIT-PLAN-iter4.md`, `IMPLEMENTATION.md`, `REDACTION.md`), the plan, entry specs, gate scripts, `.qor/gates/2026-12-22T0233-5953d6/*`, the intent lock, this lane's GOVERNANCE_INDEX Last Reviewed lines and its SYSTEM_STATE section still quote the branch-local numbers of their time (#1153-#1161, SG #421-#423). They are not rewritten (hashed evidence); read them through this table.

Verification (`git show` of the three revisions against the working tree, CRLF-normalized): the merged META_LEDGER and SHADOW_GENOME begin with main's files byte for byte (first 3228554 and 420811 bytes, LF). The appended tails (180 and 74 split lines) differ from the branch tails in exactly 27 lines (9 headers, 9 Previous Hash lines, 9 Chain Hash lines) and 6 lines (3 headers and the 3 citation lines); with `#N` numbers and 64-hex hashes masked, every changed line is identical. Both tails are ASCII; both working copies are CRLF. `qor-logic verify-ledger --post-anchor --boundary 382` -> `post-anchor clean (boundary=#382)` (pre-boundary residuals reported as DISCLOSED_PRE_ANCHOR, including BREAK #340 and #382, as before).

## Status documents and other conflicts (merge resolution, not produced by the script)

`git merge-tree --write-tree --name-only 11f432cf a5cbf1a9` listed exactly eight conflicted paths. No `FailSafe/` source or test path, no `.github/` path and no `package*.json` conflicted; main's changes there (#502 units A and B, #748 workflow pins, #756 lockfile, #757 wording, #592 Node 22 guard) merged cleanly and are byte-identical to `a5cbf1a9`, and every lane-only path is byte-identical to `11f432cf`. `docs/FEATURE_INDEX.md` merged without conflict; every line either side added is present and no line either side removed remains.

| File | Resolution |
|---|---|
| `docs/META_LEDGER.md`, `docs/SHADOW_GENOME.md` | Main's file is an exact byte prefix; rules 1 and 2. |
| `docs/GOVERNANCE_INDEX.md` | One MERGE AND RE-CHAIN line at line 3, then this lane's 9 lines and main's 53 lines, verbatim, then the merge-base file. The resolution asserted both sides are exactly "new lines after line 2 + merge-base file". |
| `docs/SYSTEM_STATE.md` | Main's header unchanged, including its Last Updated line (the lane never changed it; keeping it leaves the Current Release marker at character 11882, inside the 12000-character window of `check-governance-currency.cjs`). Sections: one merge section, this lane's one section (8 lines) and main's 163 inserted lines, verbatim, then the merge-base file. Both sides asserted to be "header + one block inserted before the 2026-12-09 #701 section" (main also replaced its Last Updated line). |
| `CHANGELOG.md`, `FailSafe/extension/CHANGELOG.md` | Both sides added `### Fixed` with one bullet under `[Unreleased]`. Union: one `### Fixed` heading, main's #505 bullet, then this lane's #528 bullet, both verbatim. |
| `.agent/staging/AUDIT_REPORT.md` | Lane bytes: the #528 iteration 4 re-run PASS report (equal to `AUDIT-PLAN-iter4.md`, bound by intent lock `2026-12-22T0233-5953d6`), as precedent. Main's reports stay in main's history and evidence directories. |
| `.qor/session/current` | Lane bytes: `2026-12-22T0233-5953d6`, as precedent. |

## Not carried over

The lane was never sealed. Next: the IMPLEMENT record for this merge (`IMPLEMENTATION-merge-a5cbf1a9.md`, ledger #1209), then an independent /qor-substantiate on a pre-seal head descending from this merge, pinned to main `a5cbf1a9`.

### Remapped Shadow Genome citations

3 citations: 3 branch-local ledger numbers (+47) and 0 branch-local Shadow Genome numbers (+5).

| Old SG # | New SG # | Preceding text | Old text | New text |
|---|---|---|---|---|
| 421 | 426 | T-PLAN-iter1.md; ledger | `Entry #1154` | `Entry #1201` |
| 422 | 427 | T-PLAN-iter2.md; ledger | `Entry #1156` | `Entry #1203` |
| 423 | 428 | T-PLAN-iter3.md; ledger | `Entry #1158` | `Entry #1205` |

### Per-entry table

| File | Branch-local # | New # | Old Previous | New Previous | Old Chain | New Chain | Content Hash |
|---|---|---|---|---|---|---|---|
| META_LEDGER | 1153 | 1200 | ed09dffc5a2678e045fde86b0b3be9f4f0bffa00290c02bcebb03f51ca9f809c | d4bb966fad97f38c4d519cee94edef93a6f4079cc056eb0ee849835b37e06ff0 | 9016c41df6dc0c31c1d720c1967e4499b2821fe8f65fbb30e8caa19397b3a02d | 9c848fd572e894bd663de849140c5589db89ad95fab731fd56ccb6d0d027d28f | 41558ecffea6278b9e7ac18bd121bdbd33436324798cc33be12d72fb9743babc |
| META_LEDGER | 1154 | 1201 | 9016c41df6dc0c31c1d720c1967e4499b2821fe8f65fbb30e8caa19397b3a02d | 9c848fd572e894bd663de849140c5589db89ad95fab731fd56ccb6d0d027d28f | 24843a09f1d807ee2ff0f31c6e5f058a5d67559ccccc6cfd087df2e7880c12b5 | 17360b626b9bcf3972f33c35d6cfa39b58783b10e5bfad8d2055c5781e33bb79 | bfac0641e98f29a47d392ed11fe0e256edee74f6518ab67958865ca6ed7ef2c5 |
| META_LEDGER | 1155 | 1202 | 24843a09f1d807ee2ff0f31c6e5f058a5d67559ccccc6cfd087df2e7880c12b5 | 17360b626b9bcf3972f33c35d6cfa39b58783b10e5bfad8d2055c5781e33bb79 | 8b0678861a70e8b0a4de59f8e56c9a0ec3d88b70c1b2ba2b53364a910a1d81c9 | f6135c30117081fa42182ab5be918e72daf5c648e7e63509efc803866d70e6ad | 63b2b93d8e2ceb5db651729ca47e0389f01fdc788eecbb343a9e534ef6aed870 |
| META_LEDGER | 1156 | 1203 | 8b0678861a70e8b0a4de59f8e56c9a0ec3d88b70c1b2ba2b53364a910a1d81c9 | f6135c30117081fa42182ab5be918e72daf5c648e7e63509efc803866d70e6ad | f0af9bd7e51e636ebcac5e3f2879a797dc3f1150afe4f903ece05e4d70ccdbec | 6129c30ee159a17e15959224c87608e91a25d8fb48a0fa3d1749f61c38d81e5c | 8cf5e26b974c8b7d664a9062aaab0b577c4f517e95f074fe8594276d8e2ecf08 |
| META_LEDGER | 1157 | 1204 | f0af9bd7e51e636ebcac5e3f2879a797dc3f1150afe4f903ece05e4d70ccdbec | 6129c30ee159a17e15959224c87608e91a25d8fb48a0fa3d1749f61c38d81e5c | 53a8bce2d4f78b540545e451e79f861375072ff1c032bc673e2b42d2910bfc7a | b3559cbc97ee18eb96e60d7460d7617c518b333072d5e515c6dd743baf0a8dc6 | 06ba62f694ae59b2168337a2edcac4e71a0525022189caa5ab7c192805060d42 |
| META_LEDGER | 1158 | 1205 | 53a8bce2d4f78b540545e451e79f861375072ff1c032bc673e2b42d2910bfc7a | b3559cbc97ee18eb96e60d7460d7617c518b333072d5e515c6dd743baf0a8dc6 | 146bea6df49aeae89dd316ca0926bbdea6a981ee86447e0e885698d3854cf2bc | 636b829c3e6a1e793522748750494d266fd561ca8f8449ddf56bce93ce3e6c26 | 447b207d763d2acf6f32a8753754a180fc08b33b21a355705a78ea3d5e4772c3 |
| META_LEDGER | 1159 | 1206 | 146bea6df49aeae89dd316ca0926bbdea6a981ee86447e0e885698d3854cf2bc | 636b829c3e6a1e793522748750494d266fd561ca8f8449ddf56bce93ce3e6c26 | 3ad5dd0ee9be35d746f2a9d181f0bca72f320a19496657ac5a80cb092334c5d9 | 3727a90a81e2089aa9f59d8fdbff099825023a164ab644e8ca0dd3da632f12a7 | c3d0c688f3be8a8d857a2ef5b011229e911213b344d94165968ba6008744a04d |
| META_LEDGER | 1160 | 1207 | 3ad5dd0ee9be35d746f2a9d181f0bca72f320a19496657ac5a80cb092334c5d9 | 3727a90a81e2089aa9f59d8fdbff099825023a164ab644e8ca0dd3da632f12a7 | 28dad05acbafdce8e83fd61a2df0423931321e91f8916e975dc86c52a473d704 | 1529ed9ab503a1c6bcb89959e2328d88d75d3f94e4232e57aa2e69affebd427c | baa047a42f451185abfb1842fbf7a8c94cd00e70999590591847041234aaeffd |
| META_LEDGER | 1161 | 1208 | 28dad05acbafdce8e83fd61a2df0423931321e91f8916e975dc86c52a473d704 | 1529ed9ab503a1c6bcb89959e2328d88d75d3f94e4232e57aa2e69affebd427c | 34d8040791ef0e0913726b12bf721ec023822225afc1af0dd42dbff2817864f5 | b11e1277681ac10549bc02dd552b5c7b0c3148b825a885475578253379948d57 | c55dde9f67cba254fb84748df3631b00a746d4466be6b3701f23e9cdd1d405bf |
| SHADOW_GENOME | 421 | 426 |  |  |  |  |  |
| SHADOW_GENOME | 422 | 427 |  |  |  |  |  |
| SHADOW_GENOME | 423 | 428 |  |  |  |  |  |
