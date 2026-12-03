# REDACTION: AUDIT-PR2-PLAN-iter14.md line 78 (SUBSTANTIATE VETO #1098, ground S1)

**Session**: `2026-12-02T0315-a147ec`
**Trigger**: `SEAL-PR2-fix6.md` ground S1. `publication_boundary_lint` found an owner identifier on line 78 of the iteration-14 audit report.

## What was redacted

- **Class of string**: a real local Windows user-profile path, including the operator's account name. It appeared twice, as the two arguments of the quoted `path.win32.relative` call on line 78: one upper-case, one lower-case. The value is not repeated in this note or in any other committed text.
- **Replacement**: the account-name segment of each argument became a neutral placeholder, `<USER>` in the upper-case argument and `<user>` in the lower-case one. The quote still shows its point: a case-insensitive comparison of an upper-case profile root against a lower-case temp path gives `AppData\Local\Temp`. No other byte of the report changed.
- **Why**: the doctrine on the publication boundary bars local user paths and owner identifiers from committed text. The string entered in commit `7c9e5733` (ledger #1087). That commit was branch-local and never pushed, so pushing the branch as it stood would have published the identifier for the first time.

## How

- Rewritten history covers only the unpushed range, after the pushed PR head `58a11e2d`. Every commit whose tree held the string was rewritten. That means `AUDIT-PR2-PLAN-iter14.md` in all 21 commits from the iteration-14 audit onward, and `.agent/staging/AUDIT_REPORT.md` in the two commits where it was still a copy of that report. Each blob was replaced with the redacted bytes. Commit messages, authors, dates and every other file are unchanged. Commits before `7c9e5733` keep their ids.
- After the rewrite, no commit in `58a11e2d..HEAD` contains the string, in any tree, diff or message.
- The Content Hash convention is SHA256 over LF-normalized bytes. Under it, the report's hash changes from `76d04d5f02b435277b90fe7cb179408cfa4eea5ddededf817ef167b9414343ae` to `3e3eef85cf3d642bf483a6f1b7a73bb5743e0e34ad28916bdae81e5aac525e60`.

## Ledger re-chain (#1087-#1098, branch-local, unpushed)

The script is `rechain463-redaction.py`. Chain Hash = SHA256(content + "|" + previous). The script checked each old row against its stored chain before rewriting it.

What changed:

- **#1087**: the Content Hash.
- **#1087-#1098**: the Previous Hash and Chain Hash lines.

What did not change: entry numbers, Decision text, timestamps, and the Content Hash of #1088-#1098.

| Entry | Old Content | New Content | Old Previous | New Previous | Old Chain | New Chain |
|---|---|---|---|---|---|---|
| 1087 | 76d04d5f02b435277b90fe7cb179408cfa4eea5ddededf817ef167b9414343ae | 3e3eef85cf3d642bf483a6f1b7a73bb5743e0e34ad28916bdae81e5aac525e60 | 1b0716a5242e66e4684c79da405377a43335f741e9672b1a4cf84f30efe6ac62 | (unchanged) | 2b2a7da3628f0572cee874298f2d724e3dcc2d9b2b66c6d2d1c4e521b3ab4212 | 082a45d305152ff8986cdfd48898460149f2f1c1a2d0788dd9d707c4c6dcdd9c |
| 1088 | (unchanged) | | 2b2a7da3628f0572cee874298f2d724e3dcc2d9b2b66c6d2d1c4e521b3ab4212 | 082a45d305152ff8986cdfd48898460149f2f1c1a2d0788dd9d707c4c6dcdd9c | ee9f67627e75dd78b8a790f72352f739a63df110f40d3090c72b923e1ff35d0b | b36d0f41a3c942eb1a0f62a06c62d6e5efb4f0c52bae0f66fb284b96ea94522b |
| 1089 | (unchanged) | | ee9f67627e75dd78b8a790f72352f739a63df110f40d3090c72b923e1ff35d0b | b36d0f41a3c942eb1a0f62a06c62d6e5efb4f0c52bae0f66fb284b96ea94522b | 7b9c315187ffa2fa68cffcd7d1f437300b795389aec1da0e09a512e4159a693b | cdede00c81a87b834f69afdccd6393c64fd9fb86fcf04925055a0b5292070054 |
| 1090 | (unchanged) | | 7b9c315187ffa2fa68cffcd7d1f437300b795389aec1da0e09a512e4159a693b | cdede00c81a87b834f69afdccd6393c64fd9fb86fcf04925055a0b5292070054 | 3c0b3875a1cd4fa56b10f3473b8cc7991594c70dd064881f7d3e9756b4391757 | 35262d617d3c437bdd31f6f2e1b3d0895929d8bd222cd225fe4951f6fa2fdf66 |
| 1091 | (unchanged) | | 3c0b3875a1cd4fa56b10f3473b8cc7991594c70dd064881f7d3e9756b4391757 | 35262d617d3c437bdd31f6f2e1b3d0895929d8bd222cd225fe4951f6fa2fdf66 | d15ff6d9e65a3d8c0b0c56dca642ee7a0a3bd1b9e900cab0231dbbcc7f77b14d | 6fcbe6f70d915215f0a3c24803d628db06b7a2b3ef55d4c1c5853b9d3d777134 |
| 1092 | (unchanged) | | d15ff6d9e65a3d8c0b0c56dca642ee7a0a3bd1b9e900cab0231dbbcc7f77b14d | 6fcbe6f70d915215f0a3c24803d628db06b7a2b3ef55d4c1c5853b9d3d777134 | e4cde195fb66af6fa49c892999cc4eb15ee986573187680257ace4c5b984583c | 2adad28b51fec5202709c38be040fd241e9d8dcd07edcff652113e3d20fa9140 |
| 1093 | (unchanged) | | e4cde195fb66af6fa49c892999cc4eb15ee986573187680257ace4c5b984583c | 2adad28b51fec5202709c38be040fd241e9d8dcd07edcff652113e3d20fa9140 | 8d24c2532b53db99fa6f56e8f842988654bdbfe0749e477243438aed2a880f90 | 4d56a1743f0273d3b9e0a9f08ae1d59c913068389b7c61c5ea03359cafee1b0d |
| 1094 | (unchanged) | | 8d24c2532b53db99fa6f56e8f842988654bdbfe0749e477243438aed2a880f90 | 4d56a1743f0273d3b9e0a9f08ae1d59c913068389b7c61c5ea03359cafee1b0d | addf4c35307bfa23016c0cd966fb96d7b98b142e5a1d003996205ef2df2971a0 | 6c584880e9ba6623ba3c5901e821095cbe26b99e5eb4730907044a27d7e1ec7d |
| 1095 | (unchanged) | | addf4c35307bfa23016c0cd966fb96d7b98b142e5a1d003996205ef2df2971a0 | 6c584880e9ba6623ba3c5901e821095cbe26b99e5eb4730907044a27d7e1ec7d | 3e1b591b9805468e7cc3bf51add4291989d39db9ed00df195202291bf92934aa | 9bb9df9deaf764577fd61d3f4ef27efab595ce285fde2ead587972898da7ebeb |
| 1096 | (unchanged) | | 3e1b591b9805468e7cc3bf51add4291989d39db9ed00df195202291bf92934aa | 9bb9df9deaf764577fd61d3f4ef27efab595ce285fde2ead587972898da7ebeb | b5bf72681c1685c78aa80f015a7631d960e6efcf206bbe142e54d053f9c46d9f | b92a98837200fc4263f8964c20d9a50a857745feaa3d9af6e83db6b478acf05e |
| 1097 | (unchanged) | | b5bf72681c1685c78aa80f015a7631d960e6efcf206bbe142e54d053f9c46d9f | b92a98837200fc4263f8964c20d9a50a857745feaa3d9af6e83db6b478acf05e | edd63540e608b33768da6980ac26a5f446b6acd7ce6deb0c32e4f23c5dc18feb | ac323477b2f726ae775699c4c2c344ebac774ef27521b5257473957a47f1c3cc |
| 1098 | (unchanged) | | edd63540e608b33768da6980ac26a5f446b6acd7ce6deb0c32e4f23c5dc18feb | ac323477b2f726ae775699c4c2c344ebac774ef27521b5257473957a47f1c3cc | 8fcd697f454dc3f23ef4012116780fd11d881bd928acc62aa2a1b9eac1f98e45 | fc553aaeb4ddf254cfb5cac5bc1110bd53a865681811ee04c252a5b7ee25a443 |

## Other records checked

| Record | Embeds | Disposition |
|---|---|---|
| `.qor/gates/2026-12-02T0315-a147ec/audit-iter14.json`, `audit-iter14.provenance` | the plan hash and the gate payload hash only; not the report's Content Hash | unchanged; nothing to update |
| `docs/SHADOW_GENOME.md` Failure Entry #400 | ledger number only | unchanged |
| `IMPLEMENTATION-PR2-fix6.md` (Content Hash bound by #1097) | the old #1096 chain `b5bf7268...` | unchanged. Editing it would change #1097's Content Hash and every hash after it. Read the citation through the table above: `b5bf7268...` maps to `b92a9883...`. |
| `SEAL-PR2-fix6.md` (Content Hash bound by #1098) | the old #1097 chain `edd63540...` | unchanged for the same reason: `edd63540...` maps to `ac323477...` |
| `.qor/gates/2026-12-02T0315-a147ec/substantiate.json`, `substantiate-iter7.json` | `merkle_seal` set to the old #1098 chain `8fcd697f...` | unchanged. The gate payload is HMAC-bound in `substantiate.provenance`, and rewriting it would forge a Judge artifact. `8fcd697f...` maps to `fc553aae...`. No Qor tool checks `merkle_seal` against the ledger. |

The same convention was followed for `LEDGER-RECHAIN-R2.md` (merge `a1922f6b`): records bound to a Content Hash keep the chain values they cited when written, and this note supplies the mapping.

## Publication-boundary effect

Line 78 still produces two structural findings, because the drive-letter and Users-directory prefix survives in the placeholder. Both are now synthetic placeholders with no user or host data. They join the 15 illustrative findings the Judge justified one by one. Of the 17 PR-2 findings, none holds a real identifier.
