# LEDGER-RECHAIN: #695 glob lane (bundled minimatch) after the merge of main 0debfad1

origin/main moved from the lane's base `ca910543e0c106d2fbe520f567fcd53589352e57` to `0debfad1ed09ce88f1a4d0a4382cddf5126223a8` (merge commit of PR #769, #463 bundled licences), through 13 first-parent merges: `df785c35` (#748), `63bbd5cf` (#756), `ad117c35` (#757), `a5cbf1a9` (#755), `44dde47e` (#759), `8397e792` (#760), `fad6546e` (#761), `a614fbbf` (#763), `63becf21` (#764), `884237ab` (#766), `ff6f79b6` (#767), `652b3545` (#768) and `0debfad1` (#769). Main added META_LEDGER #1171-#1296 (Merkle seal of #1296 `6c12a6bee8a8917c2755292327f06c0170976d9af1985e138acc496b76f629ac`) and SHADOW_GENOME Failure Entries #425-#453. Merged with `git merge --no-ff origin/main` into `fix/695-glob-bundled-minimatch` at pre-merge head `0185fe2f` (first parent; never pushed; no rebase, it stays an ancestor; the lane's 8 commits are unchanged). Merge base `ca910543`. Authority: plan iteration 2 Q3 (merge `origin/main` by merge commit and re-chain before Phase 2), relayed by the coordinator with owner authorization 15.

Plan precondition checked before resolving: `git diff 63bbd5cf 0debfad1 -- FailSafe/extension/package-lock.json FailSafe/extension/scripts/bundle.cjs` is empty, so the lock the plan's LD2 delta is stated against (63bbd5cf) is main's lock, and the bundler is unchanged. `FailSafe/extension/package.json` differs from 63bbd5cf only in two `description`/`enumDescriptions` strings (`failsafe.qorelogic.strictMode`, `failsafe.governance.mode`); the `"glob": "^14.0.6"` line and every dependency field are unchanged. No file main changed under `FailSafe/` names glob, minimatch, path-scurry, brace-expansion or nonrecursive-glob-match except the CHANGELOG/README wording, the lock lines already present at 63bbd5cf, and unrelated source (`git diff ca910543 0debfad1 -- FailSafe/`).

Verified by byte prefix, not assumed: at `0185fe2f` both files begin with the `ca910543` blobs byte for byte (3115187 and 418588 bytes, LF). Their tails hold exactly META_LEDGER #1171-#1174 (4 entries: plan iteration 1, GATE TRIBUNAL VETO, plan iteration 2, GATE TRIBUNAL PASS) and Failure Entry #425 (the iteration 1 VETO). Main `0debfad1` also begins with the `ca910543` blobs. The pre-merge tails are kept byte for byte (git blob bytes, LF) in `branch-local/META_LEDGER.md.appended` (sha256 `76627bd53a745f33bc392a5f03ac18d642c14e9d7d468a84b3b27102d37fe9bc`, 19073 bytes, 81 lines) and `branch-local/SHADOW_GENOME.md.appended` (sha256 `6f146ac823a75c57b5690827c1e3ff151c643d0788896b0e34346661d2d6f260`, 3184 bytes, 26 lines).

Script: `rechain695g.py`. It is `issue-528-b224/rechain528.py` with only the docstring and the inputs changed (merge base `ca910543`, pre-merge lane head `0185fe2f`, main `0debfad1`, shifts +126 and +29). The first old Previous Hash must equal the merge base's tail seal (`2093c484`, #1170). The shifts are constants; the script asserts that the first branch number plus the shift is main's last number plus one, in both files, before writing anything. Checked before the real run: copies with ledger shift 125 and with Shadow Genome shift 28 both stopped with `AssertionError` (`([1171, 1172], 1296)` and `([425], 453)`) and left both files equal to main's (sha256 unchanged).

## Rules

1. **META_LEDGER (text unchanged)**: #1171-#1174 become #1297-#1300 (+126) in order. Only the header number, Previous Hash and Chain Hash change. Content Hash, header title text and all body text are unchanged, including the ledger numbers they quote (for example "answers GATE TRIBUNAL VETO #1172"); those are historical branch-local numbers, mapped by the table below. Previous/Chain recomputed with the installed `qor.scripts.ledger_hash.chain_hash` (Qor-logic 0.176.1) from main's #1296 seal. Each old link was verified (`chain_hash(content, old_previous) == old_chain`, consecutive, first old Previous = `2093c484`) before rewriting. New tail chain `68c73ca81705639fe579b9e79276c2dbc68aceae7081908890716159596185ce` (#1300, the GATE TRIBUNAL PASS, formerly #1174 `ed7ae744...79e8`).
2. **SHADOW_GENOME (citations remapped)**: Failure Entry #425 becomes #454 (+29). One regex pass over the old text remaps the header number and every in-entry branch-local citation of the form `Entry #N` (ledger, #1171-#1174, +126), `SG #N` or `Failure Entry #N` (Shadow Genome, #425, +29). Bare `#N` is not remapped (precedent rule), so the entry's own sentence "collides with main's #425" keeps its text. One citation changed (table below).
3. **Number collision, disclosed**: on main, #1171-#1296 and Failure Entries #425-#453 belong to main's lanes. Text inside this lane's re-appended ledger entries, its reports (`AUDIT-PLAN-iter1.md`, `AUDIT-PLAN-iter2.md`, `IMPLEMENT.md` Phase 1 section, `PLAN-EVIDENCE*.md`), the plan, entry specs, gate scripts, `.qor/gates/2026-12-22T1444-1f6723/*`, the intent lock and this lane's earlier GOVERNANCE_INDEX Last Reviewed lines still quote the branch-local numbers of their time (#1171-#1174, SG #425). They are not rewritten (hashed evidence); read them through this table.

Verification (`git show` of the revisions against the working tree, CRLF-normalized): the merged META_LEDGER and SHADOW_GENOME begin with main's files byte for byte (first 3361077 and 444049 bytes, LF). The appended tails differ from the branch tails in exactly 12 lines (4 headers, 4 Previous Hash lines, 4 Chain Hash lines) and 2 lines (1 header and the 1 citation line); with `#N` numbers and 64-hex hashes masked, every changed line is identical. Both tails are ASCII; both working copies are CRLF. `qor-logic verify-ledger --ledger docs/META_LEDGER.md --post-anchor --boundary 382` -> `post-anchor clean (boundary=#382)` (pre-boundary residuals reported as DISCLOSED_PRE_ANCHOR, including BREAK #340 and #382, as before).

## Status documents and other conflicts (merge resolution, not produced by the script)

`git merge-tree --write-tree --name-only 0185fe2f 0debfad1` listed exactly five conflicted paths. No `FailSafe/` path, no `.github/` path and no `package*.json` conflicted; main's changes there merged cleanly and are byte-identical to `0debfad1`, and every lane-only path is byte-identical to `0185fe2f`. `docs/SYSTEM_STATE.md` merged without conflict (the lane never changed it), so it equals main's file.

| File | Resolution |
|---|---|
| `docs/META_LEDGER.md`, `docs/SHADOW_GENOME.md` | Main's file is an exact byte prefix; rules 1 and 2. |
| `docs/GOVERNANCE_INDEX.md` | One MERGE AND RE-CHAIN line at line 3, then this lane's 4 lines and main's 54 lines, verbatim, then the merge-base file. The resolution asserted both sides are exactly "new lines after line 2 + merge-base file"; the result differs from main's file only by the 5 inserted lines. |
| `.agent/staging/AUDIT_REPORT.md` | Lane bytes: the #695 glob iteration 2 PASS report (equal to `AUDIT-PLAN-iter2.md`, bound by intent lock `2026-12-22T1444-1f6723`), as precedent. Main's reports stay in main's history and evidence directories. |
| `.qor/session/current` | Lane bytes: `2026-12-22T1444-1f6723`, as precedent. |

## Not carried over

The lane was never sealed. Next: Phase 2 (dependency change) under owner authorization 15, then Phase 3 and the IMPLEMENT record and ledger entry, then an independent /qor-substantiate on a pre-seal head descending from this merge, pinned to main `0debfad1`.

### Remapped Shadow Genome citations

1 citations: 1 branch-local ledger numbers (+126) and 0 branch-local Shadow Genome numbers (+29).

| Old SG # | New SG # | Preceding text | Old text | New text |
|---|---|---|---|---|
| 425 | 454 | T-PLAN-iter1.md; ledger | `Entry #1172` | `Entry #1298` |

### Per-entry table

| File | Branch-local # | New # | Old Previous | New Previous | Old Chain | New Chain | Content Hash |
|---|---|---|---|---|---|---|---|
| META_LEDGER | 1171 | 1297 | 2093c4846435fa656baf0a4dbab7f8e443f729f4f54f1d953181f0b2eaac8fc3 | 6c12a6bee8a8917c2755292327f06c0170976d9af1985e138acc496b76f629ac | fa9693664d3d504f21d1f7008153eaca9005c5cbe34502929a1223d102fba774 | cb3fb37b082a1e0987ba8ba6c273b0ed22d40f8e04a9bd0299671ddd170d74ad | f02267682646654586c4121dc1b8dc528fa35a54009be847d5a95c936afa7bee |
| META_LEDGER | 1172 | 1298 | fa9693664d3d504f21d1f7008153eaca9005c5cbe34502929a1223d102fba774 | cb3fb37b082a1e0987ba8ba6c273b0ed22d40f8e04a9bd0299671ddd170d74ad | 8e1c45d1b8a65940c18dcb6c1ceacf69ccc531592950bb5d4d36f8fbe62c0e4a | 6fad9d238647de76680968a3a399feca063b2e3916f9515f5be27bcb703dfcd2 | 5b8a475902340299ed6c5f268fd6789325fabf96b424198fbc97c6cc8250e4dd |
| META_LEDGER | 1173 | 1299 | 8e1c45d1b8a65940c18dcb6c1ceacf69ccc531592950bb5d4d36f8fbe62c0e4a | 6fad9d238647de76680968a3a399feca063b2e3916f9515f5be27bcb703dfcd2 | 432b670c089df9aecb251f63eaf97df9b879abe2551d93ed40dcb6ab1db9665f | 309a11de775d4b49c076faea9c5396c01e5d19df23432768ce73e1afa6336b28 | 3657bb424a981e02c0c3d9edc215dc74cd39c6b4ae9972f4ed805aca201eab0d |
| META_LEDGER | 1174 | 1300 | 432b670c089df9aecb251f63eaf97df9b879abe2551d93ed40dcb6ab1db9665f | 309a11de775d4b49c076faea9c5396c01e5d19df23432768ce73e1afa6336b28 | ed7ae744b256e45236bfe4c9de82440f50ac509d9f4bf9e56de698712d1f79e8 | 68c73ca81705639fe579b9e79276c2dbc68aceae7081908890716159596185ce | a7eff66941daf86958755954dda3716e76d00ea3ec3387cbb9c377ad0a4c2a6e |
| SHADOW_GENOME | 425 | 454 |  |  |  |  |  |
