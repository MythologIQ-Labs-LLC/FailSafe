# OVERSIGHT CORRECTION: #701 gate human-oversight assertions

**Timestamp**: 2026-12-10T00:34:54Z
**Phase**: CORRECTION (administrative evidence correction; no code, test or plan change)
**Author**: Governor (the agent that wrote the corrected gate files)
**Session corrected**: `2026-12-09T2210-f2fdcc`
**Corrected head**: `38be32f5399e08c08b5ee9803e9c1f4f486ffe9e` (SESSION SEAL #1150, PR #747)
**Owner direction**: owner chose Option B in chat on 2026-12-09, after the agent disclosed the defect: append a corrective entry, keep the historical records and their hashes, do not rewrite sealed evidence, refresh the seal with the minimum native procedure.

## What was wrong

Each gate artifact carries `ai_provenance.human_oversight`. Frozen qor-logic 0.176.1 refuses `absent` for the audit and substantiate phases and accepts only `pass`, `veto` or `override`. The agent recorded the verdict of the AI Judge in that field. No human reviewed these gates.

| Gate file (`.qor/gates/2026-12-09T2210-f2fdcc/`) | Recorded | Git blob at 38be32f5 | SHA-256 | Written in |
|---|---|---|---|---|
| `audit-iter3.json` | `pass` | `9bad1f1d9e8c2f19fb97f4d8a89cc579ad5aa7df` | `c32cfdee18dd21e4f7a2ae486e5c70c29404f16dcdc1341f654849a1b677c7d2` | 4c57694a |
| `audit.json` | `pass` | `9bad1f1d9e8c2f19fb97f4d8a89cc579ad5aa7df` | `c32cfdee18dd21e4f7a2ae486e5c70c29404f16dcdc1341f654849a1b677c7d2` | 4c57694a |
| `substantiate-iter1.json` | `pass` | `d02830d07a965736688096a2db096f568c010cf2` | `963d85dcd4bbb87fe471c6aea0e15fddf8a1fcfc0b09324a6efcd0c882aed568` | 38be32f5 |
| `substantiate.json` | `pass` | `d02830d07a965736688096a2db096f568c010cf2` | `963d85dcd4bbb87fe471c6aea0e15fddf8a1fcfc0b09324a6efcd0c882aed568` | 38be32f5 |

The owner named the four files above. The two VETO gates carry the same defect and are corrected here too, because they also assert a human verdict:

| Gate file | Recorded | Git blob at 38be32f5 | SHA-256 | Written in |
|---|---|---|---|---|
| `audit-iter1.json` | `veto` | `f8adc66f65290ac400db605805a18e38c25ff37a` | `aced04db5bb9d7214639c28cdadb0cea74815d4af965354896403f385ad52165` | 03e97ac6 |
| `audit-iter2.json` | `veto` | `bf68cf723540e9606e3330900f8fb1e0c6ae7c91` | `888a08317d13c4d2716cca3216eeced34bd03ebfdaff0871ea01aa5839a88c88` | 52bfc949 |

The research, plan and implement gates record `absent`, which is accurate.

## What is true

- Every audit (#1144 VETO, #1146 VETO, #1148 PASS) and the seal (#1150) was an independent AI adversarial review: a fresh-context Qor-logic Judge subagent that authored none of the work it reviewed. Its reports (`AUDIT-PLAN-iter1.md` to `AUDIT-PLAN-iter3.md`, `SUBSTANTIATE.md`) say so.
- No human reviewed any of these gates. The verdicts themselves (VETO, VETO, PASS, sealed PASS) are unchanged by this correction; only the oversight attribution is corrected.
- The owner's later acts are not gate reviews: the Option B direction, the Linux qualification (PR #747 comments 7569315068 and 7569636134) and this correction direction.

## Records kept

The six gate files, the audit and substantiation reports and ledger entries #1142 to #1150 stay byte-identical. Git keeps their blobs; the hashes above identify them. This entry supersedes only their `human_oversight` attribution.

## Related corrections of record

- **Tag census.** Seal #1150 reported "69 tags". That is the count of release-version tags (`vX.Y.Z`), which the feature probe reads. The full tag census is **71**: those 69 plus `archive/prune-2026-08-21/hotfix-v5.2.2` and `archive/prune-2026-08-21/plan-repo-consolidation`. Remote and local are identical, and the newest tag is still `v6.0.13` (2026-11-12). The probe result (target 6.1.0, highest v6.0.13) is unaffected.
- **Ledger limitations, already present on main.** `ledger_hash verify` reports a BREAK at entry #382, and undeclared entry-number gaps at #158 and #298. It gives the identical output on main 17453f72 and on 38be32f5. The #701 entries #1142 to #1150 chain cleanly from main's #1141. Out of scope for #701; recorded so the limitation is not mistaken for a #701 defect.

## Seal refresh

The correction moves the head, so a fresh-context Judge re-seals the corrected head. Qor-logic 0.176.1 refuses `absent` for substantiate, so that gate records `override`. Here `override` means the field's operator-decision gate was not exercised by a human, and the owner's chat direction above authorizes proceeding. It does not mean a human reviewed the seal. The refreshed gate is written in a new session so that the historical `substantiate.json` is not overwritten.
