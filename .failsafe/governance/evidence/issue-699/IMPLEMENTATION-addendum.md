# IMPLEMENTATION ADDENDUM - plan-699-ssdf-governance-emit (iteration 5)

**Session**: `2026-12-03T1705-beec03`
**Plan**: `.failsafe/governance/plans/plan-699-ssdf-governance-emit.md`, sha256 `2a13853defebc1d6682e1bc09a85c820d35106d24801245097b661a00622ee31` (unchanged)
**Amends**: `IMPLEMENTATION.md`, IMPLEMENT Entry #1064 (content `656bfeba...e0d8`, chain `6860b965...4cf5`). That report is ledger-hashed and is left unchanged; this addendum supersedes its deviation list and its row for `test_ssdf_governance_emit_state.py`.
**Cause**: independent SUBSTANTIATE VETO at pre-seal head `4b382a24` on one ground (nothing written by the Judge). Everything else passed: Phase 1 byte-exact, 27/27, M1-M18 killed, deviations 1-6 accepted, Step 7.4 line `PS.2.1`, scans clean.
**Shadow Genome**: Failure Entry #386 (plan-reality drift, undisclosed)
**Baseline**: `origin/main` still `ad94b9dd5ee299eb05659f19a678dacb918e5ea9` (`git ls-remote`, checked before the fix and before this record)
**Author**: Specialist (`/qor-implement` addendum, model family claude)

## Ground

Plan iteration 5 (Phase 2, argument validation) and audit iteration 3 note N3 require the `--session` value whose first digit is U+0662 (ARABIC-INDIC DIGIT TWO) to be written as a `\u` escape, so the module stays ASCII. At `4b382a24`, line 163 of `tools/governance/test_ssdf_governance_emit_state.py` held the literal UTF-8 character (bytes `d9 a2`), and the deviation list in `IMPLEMENTATION.md` did not mention it.

Root cause, confirmed while writing this addendum: the file-writing tool used at implement decodes a backslash-u escape in the content it writes into the literal character. The first draft of this addendum was affected in the same way and was corrected at the byte level before commit. The fixes in `b280bb01` and in this file were therefore applied as byte replacements and checked on the bytes.

## Fix (commit `b280bb01`)

- Line 163 now reads `"\u0662" + P.SESSION[1:])]`. The parsed string constant still holds U+0662, so the runtime value and the test are unchanged.
- The module decodes as ASCII. `grep -nP '[^\x00-\x7F]'` finds no match in any of the five #699 Python files: `tools/governance/ssdf_governance_emit.py`, `ssdf_source_binding.py`, `test_ssdf_governance_emit.py`, `test_ssdf_governance_emit_state.py` and `.failsafe/governance/evidence/issue-699/mutants699.py`.

| File | Blob | sha256 (LF) | Lines | Budget |
|---|---|---|---|---|
| `tools/governance/test_ssdf_governance_emit_state.py` at `b280bb01` | `678c34ff` | `7387170888cda52cb00d2c1abd5951e7be0c4a9b31448b6723580915aee4b9e2` | 224 | <= 240 |

The row it replaces (at `688a9417`): blob `037baa91`, sha256 `bd587a13...21e8`. The other source files are unchanged since `688a9417`.

## Re-runs under LD16

Run from Git Bash as `python -X pycache_prefix="$(mktemp -d)" ...` through the wrapper that refuses an empty or non-empty prefix. Prefix form: fresh mktemp directory under the system temporary directory, passed as -X pycache_prefix; each mutation-test child gets its own fresh prefix, checked empty.

| Run | Prefix basename | Empty at start | Result | Raw log sha256 (local only) |
|---|---|---|---|---|
| both test modules (tree equal to `b280bb01`) | `tmp.y37PAMJPPG` | yes | 27 ran, OK, 0 skipped | `498e2e233612db4946b8c2f2bc93d60e64d28897e396ae4a133db383443f798c` |
| `mutants699.py` at `b280bb01` | `tmp.ODMkhJfgjB` | yes | control exit 0; M1-M18 all killed by their named killers | `c861b25aa7be8c5cde161402c32330588852dd0891e2d657d327bf9ae54cba61` |

## Corrected deviation list

Deviations 1-6 in `IMPLEMENTATION.md` stand as written. Added:

7. **Encoding form of the U+0662 test value (undisclosed at `4b382a24`, corrected in `b280bb01`).** The plan and audit iteration 3 N3 require a `\u` escape; the module held the literal character. Behaviour was identical, but this was a plan-reality difference in an audit-closed code form, and the IMPLEMENT record did not disclose it. Fixed as above. Shadow Genome #386 records the pattern: check audit-closed code forms against the committed bytes at implement time.

## Validation after the addendum

Recorded in the IMPLEMENTATION ADDENDUM ledger entry (#1065) and the commit that adds this file: verify-ledger post-anchor, governance:ledger-fork, governance-health, and the three-part boundary rule (added files 0, META_LEDGER and SHADOW_GENOME at their base counts, repository-wide count equal to main's 698). No owner identifier or local user path appears in this file.
