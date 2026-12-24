# LEDGER-RECHAIN (merge of main 93b1ee9b): #528 RiskStore T19 (b), no backup create through a planted link on Windows

origin/main moved from the lane's base `0debfad1ed09ce88f1a4d0a4382cddf5126223a8` to `93b1ee9b9f9c7594832cb42ccf082894bd39b9af` (merge commit of PR #770, #695 glob 15.0.7 for the bundled minimatch, sealed at `c0e2701a`). Main added META_LEDGER #1297-#1302 (the #695 glob lane; tail #1302 is its SESSION SEAL, Merkle seal `a7ec3bea4c9140d4bd1af3f4bcd05da7f035bc3b934e2ebb2b7c02a370c7a215`) and SHADOW_GENOME Failure Entry #454. Merged with `git merge --no-ff origin/main` into `fix/528-t19b-dangling-symlink` (draft PR #771) at pre-merge head `98743db1` (SESSION SEAL #1302 of this lane on base `0debfad1`; first parent; no rebase, no amend, it stays an ancestor). Merge base `0debfad1`.

Verified by byte prefix, not assumed: at `98743db1` both files begin with the `0debfad1` blobs byte for byte (3361077 and 444049 bytes, LF). Their tails hold exactly META_LEDGER #1297-#1302 (6 entries: PLAN #1297, VETO #1298, PLAN iteration 2 #1299, PASS #1300, IMPLEMENT #1301, SESSION SEAL #1302) and Failure Entry #454 (the iteration 1 VETO). Main `93b1ee9b` also begins with the `0debfad1` blobs (3393153 and 447233 bytes), and its tails hold #1297-#1302 and #454 of the #695 glob lane. The pre-merge tails are kept byte for byte (git blob bytes, LF) in `branch-local-merge-93b1ee9b/META_LEDGER.md.appended` (sha256 `f71bea0ff03e5568a7cfcedbd5610e334316079a02e16c33f87097d16f7543e8`, 13809 bytes, 125 split lines) and `branch-local-merge-93b1ee9b/SHADOW_GENOME.md.appended` (sha256 `29ad58f980eb6fc839388fba94c49ab1733d79df58d52f5aedcac7bb66b78ec8`, 1102 bytes, 19 split lines).

Script: `rechain528t19b-merge-93b1ee9b.py`. It is `issue-695/glob/rechain695g.py` with only the docstring and the inputs changed (merge base `0debfad1`, pre-merge lane head `98743db1`, main `93b1ee9b`, shifts +6 and +1). The first old Previous Hash must equal the merge base's tail seal (`6c12a6be`, #1296). Shift derivation: main's last ledger number 1302 minus the merge base's 1296 = 6; main's last Shadow Genome number 454 minus the merge base's 453 = 1. The script asserts that the first branch number plus the shift is main's last number plus one, in both files, before writing anything.

## Rules

1. **META_LEDGER (text unchanged)**: #1297-#1302 become #1303-#1308 (+6) in order. Only the header number, Previous Hash and Chain Hash change. Content Hash, header title text, Target, Report, Gate and body text are unchanged, including the ledger numbers they quote (for example "audited PASS #1300", "after VETO #1298"); those are the numbers of their time, mapped by the table below. Previous/Chain recomputed with the installed `qor.scripts.ledger_hash.chain_hash` (Qor-logic 0.176.1) from main's #1302 seal. Each old link was verified (`chain_hash(content, old_previous) == old_chain`, consecutive, first old Previous = `6c12a6be`) before rewriting. New tail chain `4880445afc4be025c43a7ad8fa6953c4d0ec7d9b0b8f36771f2d8e5f4e95312a` (#1308, the lane's SESSION SEAL on base 0debfad1, formerly #1302 `55fcacf2...`).
2. **SHADOW_GENOME (citations remapped)**: Failure Entry #454 becomes #455 (+1). One regex pass over the old text remaps the header number and every in-entry citation of the form `Entry #N` (ledger, #1297-#1302, +6), `SG #N` or `Failure Entry #N` (Shadow Genome, #454, +1). Bare `#N` is not remapped (precedent rule). One citation changed (table below).
3. **Number collision, disclosed**: on main, #1297-#1302 and Shadow Genome #454 belong to the #695 glob lane. Text inside this lane's ledger entries, its reports (`AUDIT-PLAN-iter*.md`, `IMPLEMENTATION.md`, `SUBSTANTIATE.md`, the owner authorizations), the plan, entry specs, gate scripts, `.qor/gates/2026-12-23T2214-6ed85b/*`, the intent lock, this lane's GOVERNANCE_INDEX Last Reviewed lines and its SYSTEM_STATE section still quote the branch-local numbers of their time (#1297-#1302, SG #454). They are not rewritten (hashed or sealed evidence); read them through the tables below.
4. **The seal does not carry over**: the SESSION SEAL (#1302, now #1308, Merkle seal recomputed to `4880445a`, Content Hash `20e527fe` unchanged) sealed pre-seal head `24361ff4` on base `0debfad1`. It stays in the chain as history; the merged tree needs its own IMPLEMENT record and a fresh independent seal pinned to `93b1ee9b`.

Verification (`git show` of the three revisions against the working tree, CRLF-normalized): the merged META_LEDGER and SHADOW_GENOME begin with main's files byte for byte (first 3393153 and 447233 bytes, LF). The appended tails (125 and 19 split lines) differ from the branch tails in exactly 18 lines (6 headers, 6 Previous Hash lines, 6 Chain Hash lines) and 2 lines (the header and the 1 citation line); with `#N` numbers and 64-hex hashes masked, every changed line is identical. Both tails are ASCII; both working copies are CRLF. `qor-logic verify-ledger --post-anchor --boundary 382` -> `post-anchor clean (boundary=#382)` (pre-boundary residuals reported as DISCLOSED_PRE_ANCHOR, including BREAK #340 and #382, as before).

## Status documents and other conflicts (merge resolution, not produced by the script)

`git merge-tree --write-tree --name-only 98743db1 93b1ee9b` listed exactly seven conflicted paths, all governance or session records. No `FailSafe/` source or test path, no `.github/` path, no `package*.json` and no CHANGELOG conflicted. Main did not change `FailSafe/extension/src/shared/risk-store/riskDocument.ts`, any risk-store test or `FailSafe/extension/CHANGELOG.md`; its `package.json`/`package-lock.json` (glob 15.0.7) and its glob tests merged cleanly and equal `93b1ee9b`, and every lane-only path equals `98743db1`.

| File | Resolution |
|---|---|
| `docs/META_LEDGER.md`, `docs/SHADOW_GENOME.md` | Main's file is an exact byte prefix; rules 1 and 2. Main's entries are not modified. |
| `docs/GOVERNANCE_INDEX.md` | One MERGE AND LEDGER RE-CHAIN line at line 3, then this lane's 6 lines and main's 7 lines, verbatim, then the merge-base file. The resolution asserted both sides are exactly "new lines after line 2 + merge-base file". |
| `docs/SYSTEM_STATE.md` | Main's header (main changed only its Last Updated line; not extended), then one merge section, then this lane's section and main's two sections verbatim, then the merge-base file. The resolution asserted both sides are pure insertions after the header. The Current Release marker stays at character 11945 of the CRLF working copy (11940 LF), as on main, inside the 12000-character window of `check-governance-currency.cjs`. |
| `docs/PROCESS_SHADOW_GENOME.md` | Both sides appended one JSONL record after the merge-base file. Union: merge-base file, main's record (`7f261a92...`, #695 glob seal), then this lane's record (`fbfbd044...`, this lane's seal), both verbatim. |
| `.agent/staging/AUDIT_REPORT.md` | Lane bytes: the iteration 2 PASS report (LF sha256 `1ca90de9...`, equal to `AUDIT-PLAN-iter2.md`, Content Hash of #1306), as precedent. Main's report stays in main's history and `issue-695/glob/`. |
| `.qor/session/current` | Lane bytes: `2026-12-23T2214-6ed85b`, as precedent (main's `2026-12-22T1444-1f6723` belongs to the #695 glob lane). |

## Next

The IMPLEMENT record for this merge (`IMPLEMENTATION-merge-93b1ee9b.md`, ledger #1309), then an independent /qor-substantiate on a pre-seal head descending from this merge, pinned to main `93b1ee9b` (expected #1310).

### Remapped Shadow Genome citations

1 citations: 1 branch-local ledger numbers (+6) and 0 branch-local Shadow Genome numbers (+1).

| Old SG # | New SG # | Preceding text | Old text | New text |
|---|---|---|---|---|
| 454 | 455 | T-PLAN-iter1.md; ledger | `Entry #1298` | `Entry #1304` |

### Per-entry table

| File | Branch-local # | New # | Old Previous | New Previous | Old Chain | New Chain | Content Hash |
|---|---|---|---|---|---|---|---|
| META_LEDGER | 1297 | 1303 | 6c12a6bee8a8917c2755292327f06c0170976d9af1985e138acc496b76f629ac | a7ec3bea4c9140d4bd1af3f4bcd05da7f035bc3b934e2ebb2b7c02a370c7a215 | f211062db06aac8a6fb7f35655563a3ef1573a7c8d3f0c1346d10c7e4da0308a | ad0ab5bb2326de94b45be8daf7456d65b6fa5d55b6667f0c187c4edd6c893fb3 | 50a0cf7856a3706d0d39df31c7193503c6f2d79817af66182c1d5b2f67cf7337 |
| META_LEDGER | 1298 | 1304 | f211062db06aac8a6fb7f35655563a3ef1573a7c8d3f0c1346d10c7e4da0308a | ad0ab5bb2326de94b45be8daf7456d65b6fa5d55b6667f0c187c4edd6c893fb3 | acf3d4de1b5d6fa22930338ba0a151cbc6419f1efed43780ed6fcf252740843a | c18a9da613e9d04b6b38d6b551d22ab901364e8724a36d58368cf6a3349e106e | 8650fdd7ebe02a96d8e4c5862195329fa155b32bbab83c784ac6bc11ceecf9af |
| META_LEDGER | 1299 | 1305 | acf3d4de1b5d6fa22930338ba0a151cbc6419f1efed43780ed6fcf252740843a | c18a9da613e9d04b6b38d6b551d22ab901364e8724a36d58368cf6a3349e106e | 1277c0e809f3a7712db72d17f809726392bf6775f444c3503fbceb7a476f937d | 2d3f453ed80180f6088f6ae991014d52b474e18621fd2d99d0e9bf90bd225313 | 2ac6e3e5961dbac9713e453bd8876dadfdd579c4c0152179b4bc8d5bb1aa0787 |
| META_LEDGER | 1300 | 1306 | 1277c0e809f3a7712db72d17f809726392bf6775f444c3503fbceb7a476f937d | 2d3f453ed80180f6088f6ae991014d52b474e18621fd2d99d0e9bf90bd225313 | 3b4600328876a0580155235b1fe1852b171e2d75331ad3d675f0a98deac7768f | b0faff280abd8652c2e8136e21f9b12bdffd5102987b9ab4e093ac2c5b7dd0ae | 1ca90de9715cb749b7e1d84c9c67b3d1933e55efbf7b11bdb5cc51bbb4b2c5bd |
| META_LEDGER | 1301 | 1307 | 3b4600328876a0580155235b1fe1852b171e2d75331ad3d675f0a98deac7768f | b0faff280abd8652c2e8136e21f9b12bdffd5102987b9ab4e093ac2c5b7dd0ae | 931c5b8077c0d3d935e6475a7670c7e6502bdeb4ad95cb006a60f8dddc68d95f | 037321e67f28dbe119503520703d8c0e767b19f5e3ff6f9937e576ef4114cbb7 | dd6631abd43735c4405f3c8ec46406d126a11a90ec4edf3465b888991e584a7a |
| META_LEDGER | 1302 | 1308 | 931c5b8077c0d3d935e6475a7670c7e6502bdeb4ad95cb006a60f8dddc68d95f | 037321e67f28dbe119503520703d8c0e767b19f5e3ff6f9937e576ef4114cbb7 | 55fcacf2b5f171b3f4b138d417642eb35bfe5a07e986d5af6afc82c9fe51eb35 | 4880445afc4be025c43a7ad8fa6953c4d0ec7d9b0b8f36771f2d8e5f4e95312a | 20e527fee1be6affd1e86915b048a940cb52e824245f50aabf147d91986e88a0 |
| SHADOW_GENOME | 454 | 455 |  |  |  |  |  |
