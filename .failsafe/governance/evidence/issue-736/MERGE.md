# MERGE: PR #736 takes main `ad94b9dd` and re-chains its branch-local governance entries (plan-736 Phase 1, LD1)

Merge command: `git merge --no-ff origin/main` in `.failsafe/worktrees/pr736` from branch HEAD `c51b0968` (PR head on origin `d642913d` plus the plan and audit iteration commits). `git rev-parse origin/main` gave `ad94b9dd5ee299eb05659f19a678dacb918e5ea9` (main had not moved since the plan); merge base `b03e47b75a1e0c5f486e3b0a3051005e8719dd55`.

## Conflicts

- Context only (N1): `git merge-tree --write-tree --name-only d642913d origin/main` gives tree `64be3960a81aad15ba53010a1afe5f4b5ac8c6df` and the single source conflict `FailSafe/extension/scripts/validate-vsix.cjs`, as LD1 states. From the actual merge HEAD `c51b0968`, merge-tree gives tree `0e865c0ffaeb27ac18883e04eb85d8bcea51276a` and four further conflicts, all in append-only governance files changed by the branch-local plan and audit commits after `d642913d`: `docs/META_LEDGER.md`, `docs/SHADOW_GENOME.md`, `docs/GOVERNANCE_INDEX.md` and `.agent/staging/AUDIT_REPORT.md`. No other source path conflicted.

- `validate-vsix.cjs`: both import lines kept in the LD1 order (`native-targets.cjs`, then `voice-publisher-release-gate.cjs`, then `embedded-runtime/validate-runtime.cjs`). No other edit.

- `docs/META_LEDGER.md` and `docs/SHADOW_GENOME.md`: the merge base is a byte prefix of both sides, so the result is main's file followed by the branch-local tail, renumbered and re-chained as tabled below (the "Ledger coordination" re-chain; precedent `a1922f6b`).

- `docs/GOVERNANCE_INDEX.md`: both sides prepended "Last Reviewed" lines at the top; the result keeps every line, the branch's four 2026-12-03 lines first, then main's lines, text unchanged.

- `.agent/staging/AUDIT_REPORT.md`: the branch blob `ca19da19` is kept; it is the iteration-5 PASS report (`AUDIT-PLAN-iter5.md`, LF sha256 `9a4ed561...`) that gates this implementation. Main's copy is the sealed #682 report, preserved in main's own evidence directory.

## Binding blob check (LD1, before any other edit)

| Path | `git hash-object` | Expected |
|---|---|---|
| `.github/workflows/release.yml` | `e8ad26bbe1b6888ebb7ff2efc561b9d307055842` | `e8ad26bbe1b6888ebb7ff2efc561b9d307055842` (match) |
| `FailSafe/extension/scripts/validate-vsix.cjs` | `8fcda74762f5900966949db1f9522727a69f6e2d` | `8fcda74762f5900966949db1f9522727a69f6e2d` (match) |
| `docs/architecture/INTEGRATION_PORTFOLIO.md` | `6bd1efa51f80c86447d4e36e2624f01fe85a836f` | `6bd1efa51f80c86447d4e36e2624f01fe85a836f` (match) |

Resolved validator: `requirePublisherPinForRelease(` at lines 168 and 202, `validateRuntimeIfPresent(` at line 281. Merged `release.yml`: `tags: ["v*", "!v*-voice"]` at line 10, `runtime-release-block` at lines 138, 186, 244 and 311.

## Re-chain map

Branch-local entries were re-appended after main's tip, Entry #1055 (Chain Hash `404c6f50b7595155495f38681c14badd08fbcaddaadbd729800c8f8f6a6ef8b9`). Content Hash and Decision text are unchanged; only the header number and the Previous/Chain Hash lines changed in the ledger. Shadow Genome entries changed only their number and the cited ledger number (main's last Failure Entry is #382). Chain Hash = SHA256(content + "|" + previous). Inputs: `branch-local/*.appended`.

| File | Branch-local # | New # | Old Previous | New Previous | Old Chain | New Chain | Content Hash |
|---|---|---|---|---|---|---|---|
| META_LEDGER | 976 | 1056 | b9571093ac543c0e291850bfe05627da2e4e2e8cfbd584a68a60c9f031413510 | 404c6f50b7595155495f38681c14badd08fbcaddaadbd729800c8f8f6a6ef8b9 | 3c34cc821db56f1c59521f602182f8d7d2a2334f3657ec6db9c7caa640bcc611 | c3134f8b09eceadc6f2ccede7753752592ffe44f9289bf11bb9b8abf1547db8d | 2c0f31ab8b782ead0c561e53e6ad83dfde4010f78a494019e0efbd41c8b4b65a |
| META_LEDGER | 977 | 1057 | 3c34cc821db56f1c59521f602182f8d7d2a2334f3657ec6db9c7caa640bcc611 | c3134f8b09eceadc6f2ccede7753752592ffe44f9289bf11bb9b8abf1547db8d | 933a57bf51ec07b6a924d577db2ad58f918c0d3c40a2034a12809cb1b7b51d37 | dd6659c304ce88efc3491ef4cba505ec1dbf818eae67f69e073d0fc8c311b813 | 67d66c4ad336bba47136d9c400c0667c666094fa0262dfd44e78c79465701d2a |
| META_LEDGER | 978 | 1058 | 933a57bf51ec07b6a924d577db2ad58f918c0d3c40a2034a12809cb1b7b51d37 | dd6659c304ce88efc3491ef4cba505ec1dbf818eae67f69e073d0fc8c311b813 | 1552786bbb63492c3bee598ae1ae9b31897b017c24b7cd3cb4ec5386360ce4dc | 1f6797e0111bb762576505ceaa9476c678c5c564a368d413ea17c0eb9f6416f3 | a0c426b5f172e50eff20e5987a4ba6ab49c60401e5349dfdc318b5babd0c81a0 |
| META_LEDGER | 979 | 1059 | 1552786bbb63492c3bee598ae1ae9b31897b017c24b7cd3cb4ec5386360ce4dc | 1f6797e0111bb762576505ceaa9476c678c5c564a368d413ea17c0eb9f6416f3 | de44f2948a70b3ad9aa9cacb120a96e5a282f1d4b60e1786b9969a7cfbb31065 | 0beac5ebf775cc313c504cd616c16fbc0b67c985806c66f5a3b1667a75b55a18 | 56624593b0449b16f607872963a1821372753eb9dc9b2fdc1aed041761f032d3 |
| META_LEDGER | 980 | 1060 | de44f2948a70b3ad9aa9cacb120a96e5a282f1d4b60e1786b9969a7cfbb31065 | 0beac5ebf775cc313c504cd616c16fbc0b67c985806c66f5a3b1667a75b55a18 | b9e8016e13ac80b147e44a77b89fe5480932d778ba1ff0e26cb0218de636949f | 443116b73326b7a8eeeca7e5594d57f64ed863be9d90a3cf64e1b56e0ddf68ff | 4c62c239ae3fbcfe292edef88de27e30d3d147dd9c88cc07460624ee5b701d7a |
| META_LEDGER | 981 | 1061 | b9e8016e13ac80b147e44a77b89fe5480932d778ba1ff0e26cb0218de636949f | 443116b73326b7a8eeeca7e5594d57f64ed863be9d90a3cf64e1b56e0ddf68ff | e37c1744fd664ceb3b90630a0e7d9d979364e6c2e8646020b8ea4e22cd5120ec | 6e6d36e76a3d19d12ebdf2d935288c1cadc01375206ae24bd5606c309556d145 | b8d9c736889e2be0a280ba8c50e01cc1720113e02935838cb92622311b1d2312 |
| META_LEDGER | 982 | 1062 | e37c1744fd664ceb3b90630a0e7d9d979364e6c2e8646020b8ea4e22cd5120ec | 6e6d36e76a3d19d12ebdf2d935288c1cadc01375206ae24bd5606c309556d145 | 87b2785528b3581a0c5334c7803639f81361034caf6a8c6248bc1614458f1dd1 | 21eea0eb03fcc7bd44f26ce2fedb92866806d0d5e7a261f52a5970d476add4e8 | fe83deec4e523f3cbe76d68fe05a2c140ba28c707d77f639bf22d7c76cdb0bb8 |
| META_LEDGER | 983 | 1063 | 87b2785528b3581a0c5334c7803639f81361034caf6a8c6248bc1614458f1dd1 | 21eea0eb03fcc7bd44f26ce2fedb92866806d0d5e7a261f52a5970d476add4e8 | 551e440414951017e539b1f5b0a117c476abeccbb4148ef65ef4629d39390d16 | d05b4cb6fe18ee60ea6d421c419eed936759badd7bbdbc9192ecf16b8957e5a4 | 9a4ed5610ab198beb1a845c1a021c29df4d7ff2fd40f5fe946fbbce8646659c3 |
| SHADOW_GENOME | 337 | 383 |  |  |  |  |  |
| SHADOW_GENOME | 338 | 384 |  |  |  |  |  |
| SHADOW_GENOME | 339 | 385 |  |  |  |  |  |
| SHADOW_GENOME | 340 | 386 |  |  |  |  |  |

