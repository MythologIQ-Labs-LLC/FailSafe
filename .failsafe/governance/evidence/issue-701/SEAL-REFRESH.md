# SESSION SEAL REFRESH: plan-701-version-applicability-nested (after oversight correction #1151)

**Timestamp**: 2026-12-10T00:49:00Z
**Phase**: SUBSTANTIATE (seal refresh)
**Judge**: The Qor-logic Judge, a fresh-context independent subagent. It authored none of the research, plan, audits, code, tests, implementation records, the #1150 seal or the #1151 correction.
**Review type**: independent AI review. No human reviewed this seal.
**Session**: `2026-12-10T0048-4531c8` (new session, rotated so the historical `.qor/gates/2026-12-09T2210-f2fdcc/substantiate.json` is not overwritten)
**Target**: branch `fix/701-version-applicability-nested` (issue #701, PR #747), worktree `failsafe-701`
**Pre-seal head**: `aeb92c04fc7029d8153b811c4e1295ce18b9a998` (OVERSIGHT CORRECTION #1151)
**Prior sealed head**: `38be32f5399e08c08b5ee9803e9c1f4f486ffe9e` (SESSION SEAL #1150)
**Pinned base**: `17453f72d5fd8840083e0a4a91544f048e9f76b6` (`origin/main`; `git ls-remote origin main` after a fresh fetch returned the same SHA)
**Plan**: `.failsafe/governance/plans/plan-701-version-applicability-nested.md` iteration 3, sha256 `fa0146f26b2bddcb598eb04b03a273e4db923e03d615dea4f27fc19592264667` (unchanged)
**Authority chain**: owner Option B direction for #701; #1142 RESEARCH BRIEF; #1143, #1145, #1147 PLAN; #1144, #1146 GATE TRIBUNAL VETO (stand); #1148 GATE TRIBUNAL PASS L2; #1149 IMPLEMENT; #1150 SESSION SEAL (`SUBSTANTIATE.md`); #1151 OVERSIGHT CORRECTION (`OVERSIGHT-CORRECTION.md`). The owner directed this refresh in chat on 2026-12-09 (Option B for the correction): keep historical records and hashes, do not rewrite sealed evidence, refresh the seal with the minimum native procedure, and reuse evidence that still applies. Owner authorization of `human_oversight: override` for this gate only: `OWNER-OVERRIDE-AUTHORIZATION.md` (received 2026-12-10T00:47:29Z).
**Risk Grade**: L2
**change_class**: governance (non-release; no version bump, no tag, no CHANGELOG stamp)
**Tooling**: qor-logic 0.176.1 (frozen, not modified), CPython 3.11, Windows 11 Pro, Git Bash

## VERDICT: PASS (SESSION SEAL REFRESH, Entry #1152)

The only change since #1150 is governance records: the correction report, its ledger spec, ledger entry #1151 and one GOVERNANCE_INDEX line. Production and test code, the plan and every historical gate file are byte-identical to the #1150 head. The correction's factual claims check out. The ledger chain extends cleanly. The targeted re-check gives the sealed result.

## Verification

### V1. Change scope (38be32f5..aeb92c04)

`git diff --name-status 38be32f5 HEAD`:

```
A  .failsafe/governance/evidence/issue-701/OVERSIGHT-CORRECTION.md
A  .failsafe/governance/evidence/issue-701/entry-1151-spec.json
M  docs/GOVERNANCE_INDEX.md
M  docs/META_LEDGER.md
```

`git diff --name-status 38be32f5 HEAD -- tools FailSafe .github`: 0 lines.

Blob ids (`git rev-parse <rev>:<path>`), identical at 38be32f5 and HEAD:

| File (`tools/governance/`) | Blob |
|---|---|
| `nested_manifest_git.py` | `7d0c66a0c217ea887dca95ffc502167a131134f0` |
| `nested_manifest_version.py` | `72b844728ff2c2ec3a227d9592afdc5a977495c3` |
| `version_applicability_nested.py` | `9d84f1712e9d312fe5d1db4d76af7ac93cb9266f` |
| `test_nested_manifest_git.py` | `68016048ba604cdfc962214faa36dc67a14ac276` |
| `test_nested_manifest_identity.py` | `036ecf76e4d62766c994edb01e113313f1f16ce9` |
| `test_version_applicability_nested.py` | `2577b73241bb64f31d3339c02a229c1206ab49e3` |

These are the six blob ids the owner verified in PR #747 comment 7569636134.

Gate files in `.qor/gates/2026-12-09T2210-f2fdcc/` have identical blobs at 38be32f5 and HEAD. The SHA-256 of each HEAD blob equals the value in the correction report:

| Gate | Blob | SHA-256 | human_oversight | First added |
|---|---|---|---|---|
| `audit-iter1.json` | `f8adc66f` | `aced04db...ad52165` | `veto` | 03e97ac6 |
| `audit-iter2.json` | `bf68cf72` | `888a0831...a88c88` | `veto` | 52bfc949 |
| `audit-iter3.json` | `9bad1f1d` | `c32cfdee...b677c7d2` | `pass` | 4c57694a |
| `audit.json` | `9bad1f1d` | `c32cfdee...b677c7d2` | `pass` | (same blob) |
| `substantiate-iter1.json` | `d02830d0` | `963d85dc...882aed568` | `pass` | (same blob) |
| `substantiate.json` | `d02830d0` | `963d85dc...882aed568` | `pass` | 38be32f5 |

The full 40-hex blob ids and 64-hex digests match the correction report character for character. The research, plan and implement gates of that session record `absent`, as the correction states.

### V2. Ledger

- `git show origin/main:docs/META_LEDGER.md` (3,014,374 bytes) is a byte prefix of HEAD's blob (3,040,135 bytes).
- The 38be32f5 blob (3,037,905 bytes) is a byte prefix of HEAD's blob.
- The working copy differs from the blob only in line endings (`core.autocrlf=true`). `git hash-object docs/META_LEDGER.md` equals `git rev-parse HEAD:docs/META_LEDGER.md` = `41978fe3`.
- Entry #1151 recomputed with the frozen primitives (`ledger_hash.content_hash` and `chain_hash` = SHA-256 of `content + "|" + previous`), confirmed by a manual hashlib computation:
  - content `7e304eab2e1d274bab754afb45fdf21adb05dbafcb774375abf9578dae978499` (LF-normalized SHA-256 of `OVERSIGHT-CORRECTION.md`, both on the working copy and on the HEAD blob)
  - previous `21cd961263c100afb567dbbf4589809fe9be4345ee5855ddb31030b2572bb2c5` (= #1150 chain, the tail of the 38be32f5 ledger)
  - chain `2d416c1a7e4a99c29422bb0aea3a39815855bc41569bc3e3fd5964eefef52b30`
  - all three equal the recorded fields, and the chain is the HEAD ledger tail.
- Frozen verifier `qor-logic scripts ledger_hash verify docs/META_LEDGER.md`: rc 1 on HEAD and rc 1 on a temporary copy of main's ledger. `diff` of the two outputs shows only 10 added lines, `TAINTED Entry #1142` to `#1151: depends on failed predecessor #341`. Main already shows the same TAINTED line for #1140 and #1141, so the #701 entries inherit an existing condition and add no new break.
- Complete pre-existing verifier findings, identical on main 17453f72 (813 TAINTED lines there) and on this head:
  - 333 `FAIL Entry #N: hash field labeled but its value matches no recognized form` lines for legacy entries
  - `FAIL: duplicate entry number(s) [113, 204, 205, 218, 222, 223, 224, 225, 226, 227, 228, 229, 230, 232, 233, 234, 235, 236]` (a ledger fork)
  - `BREAK Entry #340` (previous a27e1fad3ec8c764, preceding chain 70922e36198361bf)
  - `BREAK Entry #382` (previous bfd9f17c7d684d0b, preceding chain 24b5b3b5a43eb506)
  - `TAINTED` from entry #341 onward (`depends on failed predecessor #341`)
  - 13 entries skipped with non-verifiable markup
  - `WARN: undeclared entry-number gap(s): [158, 298]`
- Correction of record: #1151 named only BREAK #382 and the gaps #158 and #298, so it understated these findings. Its claim that the output is identical to main's is true. This report completes the list. #1151 itself is not changed. None of the findings comes from #701.

### V3. Claims in the correction

- human_oversight values: as tabulated in V1 (true).
- Judge authorship: `AUDIT-PLAN-iter1.md` line 10, `AUDIT-PLAN-iter2.md` line 11 and `AUDIT-PLAN-iter3.md` line 11 each name the auditor as a fresh-context Qor-logic Judge subagent that wrote none of the research, plan or code. `SUBSTANTIATE.md` line 5 makes the same statement for the seal. Its note N5 says the `pass` value "records the coordinating instruction to seal on PASS; it is not a separate owner review". That agrees with the correction.
- Tag census, after `git fetch -q origin` (rc 0): `git ls-remote --tags origin` without `^{}` lines gives 71 refs. `git show-ref --tags` gives 71. After tab/space normalization and sorting, the two lists are byte-identical (same SHA and ref). 69 refs match `^v[0-9]+\.[0-9]+\.[0-9]+$`. The other two are `archive/prune-2026-08-21/plan-repo-consolidation` and `archive/prune-2026-08-21/hotfix-v5.2.2`. The newest `v*` tag by version sort is `v6.0.13`.
- `git ls-remote origin main`: `17453f72d5fd8840083e0a4a91544f048e9f76b6` (unchanged; plan Q2 does not apply).

### V4. Targeted re-check (not the full matrix)

- I extracted `git archive HEAD tools/governance` into a fresh `mktemp -d` and gave `-X pycache_prefix` a fresh empty `mktemp -d`.
- `python -I -X pycache_prefix=<fresh> -m unittest discover -s <dir> -p "test_*.py"`: 70 run, OK, 1 skipped, rc 0. That pattern also collects the 27 #699 emitter tests in the same directory.
- Split by pattern, each run with a fresh pycache dir:
  - `test_nested_manifest_*.py`: 32 run, OK, 1 skip
  - `test_version_applicability_nested.py`: 11 run, OK
  - `test_ssdf_governance_emit*.py`: 27 run, OK
- The #701 suite is therefore 43 run, 42 pass, 1 skip, equal to #1150. The skip is `IdentityTests.test_linked_leaf_is_refused`, "file symbolic links unavailable on this host (OSError)". On this host `os.symlink` raises `OSError` with `winerror` 1314.
- `qor-logic governance-health --profile skill-entry`: rc 0, 8/8 OK (META_LEDGER, CONCEPT, ARCHITECTURE_PLAN, SYSTEM_STATE, SHADOW_GENOME, BACKLOG, FEATURE_INDEX, GOVERNANCE_INDEX).

### V5. Boundary scan of the four changed files

I scanned `git diff 38be32f5 HEAD` (110 lines) for email addresses, GitHub, AWS, Slack and OpenAI token shapes, PEM headers, the words password, secret, token, api key and bearer, user-profile paths, and long non-hex base64 runs. None found. The diff is ASCII-only and has no carriage returns in the blob form.

## Evidence reused, and why it still applies

The sealed implementation evidence of #1150 (`SUBSTANTIATE.md`) is reused unchanged because the code, tests and plan it measured are byte-identical at this head (V1):

- the red run on 5d64c039 (12 red-marked tests on behaviour)
- the green run (43/42/1)
- #699 emitter 27/27
- the real-repository probe (exit 0, target 6.1.0, highest v6.0.13, blob c5e9a878)
- the Razor measurements
- the README prefix check
- the SSDF line PS.2.1
- the reality-versus-promise table

`npm --prefix FailSafe/extension run test:node` was not rerun. The #1150 result (1610 tests, 1569 pass, 2 host-environmental failures T13 (g)/LD20, 39 skipped) is cited as reused: no file under `FailSafe/` changed between 38be32f5 and this head.

Owner Linux qualification at 38be32f5 applies to this head because the six blobs are identical. It consists of PR #747 comment 7569315068 (direct production-helper leaf-symlink refusal) and comment 7569636134 (`-p 'test_*nested*.py'`: 43 discovered, 42 pass, 0 failures, 1 skip of the Windows-only junction test; real leaf symlink and POSIX ancestor directory symlink pass). Together with the Windows runs, all 43 distinct tests have executed. The #1150 open conditions are now covered:

- capable-host symlink leaf run: owner Linux
- POSIX link behaviour: owner Linux
- remote tag comparison: V3 here, and the owner's admission comment 7569371494
- re-chain if main moves: main unchanged

## Gate oversight attribution

The new gate `.qor/gates/2026-12-10T0048-4531c8/substantiate.json` records `ai_provenance.human_oversight = override`.

- The repository owner authorized `override` for this gate only. The authorization is `.failsafe/governance/evidence/issue-701/OWNER-OVERRIDE-AUTHORIZATION.md`, SHA-256 `c10277187626a1fe01a400f7d8cf60f308d64fe13dfaa5b4e3ac49dbb4490ef4`, received 2026-12-10T00:47:29Z. It is the owner's text as relayed by the agent; it is not signed or hosted on GitHub.
- The authorization covers only the human-oversight field. It does not override technical findings, verdicts, tests, intent locks, branch protection or admission requirements. It is not a standing policy.
- An independent AI adversarial Judge reviewed this seal. No human reviewed it.
- The gate records this in `human_oversight_note` and `owner_authorization`.

## Open admission items

- Owner merge authorization (and required branch-protection checks at admission).

## Notes

- N1: Not pushed, merged, tagged or released. No version bump. No hosted CI.
- N2: No historical record was rewritten. The session `2026-12-09T2210-f2fdcc` gate files, reports and entries #1142-#1151 stay byte-identical; #1152 is append-only.
- N3: Not run in this refresh: test:node (reused, see above), the red run, the feature probe, `prepush-validate.ps1`, the extension-host suites.
