# OVERSIGHT CORRECTION: #723 gate human-oversight assertions

**Timestamp**: 2026-12-10T00:37:23Z
**Phase**: CORRECTION (administrative evidence correction; no code, test or plan change)
**Author**: Governor
**Session corrected**: `2026-12-03T1651-b6fe26` (the only #723 session whose gates record `pass` or `veto`)
**Corrected head**: `2dbabb0cab0e0a96481da57f7255300b7d983ea5` (local branch work/723-execbit; audit #1150 of plan iteration 7)
**Owner direction**: owner chose Option B in chat on 2026-12-09: no human reviewed the gates; record that truthfully, do not rewrite sealed or historical evidence, continue #723 independently.

## What was wrong

Each gate artifact carries `ai_provenance.human_oversight`. Frozen qor-logic 0.176.1 refuses `absent` for the audit and substantiate phases and accepts only `pass`, `veto` or `override`. The lane recorded the verdict of the AI Judge in that field. No human reviewed these gates.

| Gate file (`.qor/gates/2026-12-03T1651-b6fe26/`) | Recorded | Verdict report | Git blob at HEAD | SHA-256 | Last written in |
|---|---|---|---|---|---|
| `audit-iter1.json` | `veto` | `.agent/staging/AUDIT_REPORT.md` | `7cc874bb2b9532c4e2c902fe9f7b41d3b2e9b52e` | `2ae98356e1602ddfe6f31829d9f8275ac2909d5b7f51f04d4552f26af318525a` | d0e1501e |
| `audit-iter2.json` | `veto` | `.agent/staging/AUDIT_REPORT.md` | `58591e488f8fcd60fb7d3f0d93609c39e6bb7d78` | `22679a64a5f085448ba11b84719b5dad5cc5d86b8e65c950568dd1819581f740` | 415ecd32 |
| `audit-iter3.json` | `pass` | `.agent/staging/AUDIT_REPORT.md` | `9c467bbb7de54b160a550d29518deff0e1254328` | `76989ac2d7bdab00aae75bf2c96df324c1c8bf8fa7b8610962c4894fcccaed53` | 8e80b094 |
| `audit-iter4.json` | `pass` | `.agent/staging/AUDIT_REPORT.md` | `5e09fc9ca342e1b273601de2c25ddd72343421a5` | `4197508821ef554c995d68f734942df0247b8051105ab95cabccb5ddbca95089` | 5d16ac4a |
| `audit-iter5.json` | `veto` | `.agent/staging/AUDIT_REPORT.md` | `90e90e1ab32254bb5fd56af390163fea885e8bb0` | `9baba3ee34f420415c1fbaca6e51aead6be08613826bdbad72e407f185b547df` | ab309624 |
| `audit-iter6.json` | `pass` | `.agent/staging/AUDIT_REPORT.md` | `bc38723277259433ed0bcd4bf2c427eeb1d29c30` | `236cc57ad1274beca24a314d11ec01085ffd951fbc83ea9c09ca4625a175e214` | c99eb90a |
| `audit.json` | `pass` | `.agent/staging/AUDIT_REPORT.md` | `bc38723277259433ed0bcd4bf2c427eeb1d29c30` | `236cc57ad1274beca24a314d11ec01085ffd951fbc83ea9c09ca4625a175e214` | c99eb90a |
| `substantiate-iter1.json` | `veto` | `.failsafe/governance/evidence/issue-723/SEAL-VETO.md` | `723a2f47985db6dd27b5bc5b86a6efe8028f0657` | `d15afb595d933c6552b4e049c5176ff4f27eaadb7bcf78e09cc6815d29e46931` | 47e38c9c |
| `substantiate-iter2.json` | `pass` | `.failsafe/governance/evidence/issue-723/SEAL.md` | `22ca31dd23f811f636afdc7d379a5d7984b180f8` | `adaafa48cccec2fca3593d7e81a5c2dd0ee423d4ffad28c63b6e08f4a5be8c51` | 215f8dd9 |
| `substantiate-iter3.json` | `pass` | `.failsafe/governance/evidence/issue-723/SEAL-iter4.md` | `fac6c08765543ffa0be5ed1ffbccf18d658b0a85` | `4c7eb79949552c118f1446d7d871c0df4a331788ff493c640067f51632d691f4` | d7877bbc |
| `substantiate-iter4.json` | `pass` | `.failsafe/governance/evidence/issue-723/SEAL-iter6.md` | `ed7b6383a3f0fbb7b76cc9c5b6e50ecb030e30e8` | `eff946be4d4d31ac70f2ef6ed73d86fc7347a87138f0cea67bbd2753a507d132` | 0c335c92 |
| `substantiate.json` | `pass` | `.failsafe/governance/evidence/issue-723/SEAL-iter6.md` | `ed7b6383a3f0fbb7b76cc9c5b6e50ecb030e30e8` | `eff946be4d4d31ac70f2ef6ed73d86fc7347a87138f0cea67bbd2753a507d132` | 0c335c92 |

The SHA-256 column is the hash of the blob content. The plan, research and implement gates of that session record `absent`, which is accurate. Session `2026-12-09T2337-54a5f8` holds only plan gates (`absent`) at this head.

## What is true

- Every audit and seal of this lane was an independent AI adversarial review: a fresh-context Qor-logic Judge subagent that authored none of the work it reviewed. Its reports (`AUDIT-PLAN-iter1.md` to `AUDIT-PLAN-iter6.md`, `SEAL-VETO.md`, `SEAL.md`, `SEAL-iter4.md`, `SEAL-iter6.md`) say so. Ledger entries (round-3 numbering on this branch): GATE TRIBUNAL #1131 VETO, #1133 VETO, #1135 PASS, #1140 PASS, #1144 VETO, #1146 PASS; SUBSTANTIATE #1137 VETO; SESSION SEAL #1138, #1142, #1148.
- No human reviewed any of these gates. The verdicts stand unchanged; only the oversight attribution is superseded.
- The owner's acts on PR #723 (evidence comments, staging directions, the 2026-12-09 exclusion of receipt candidate d5dccdf4 and this correction direction) are not gate reviews.
- Audit #1150 (plan iteration 7, PASS) wrote no gate: the Judge declined to record `pass` for an unreviewed gate. Its gate is written after this entry with `override`.

## Records kept

The twelve gate files above, the audit and seal reports, and ledger entries #1131 to #1150 stay byte-identical. Git keeps their blobs; the hashes above identify them. This entry supersedes only their `human_oversight` attribution.

## Meaning of override from here on

From this entry on, audit and substantiate gates of this lane record `override` with a `human_oversight_note`. Here `override` means the field's operator-decision gate was not exercised by a human, and the owner's chat direction above authorizes proceeding. It does not mean a human reviewed the gate.
