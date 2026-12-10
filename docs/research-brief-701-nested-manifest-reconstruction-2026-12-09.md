# Research Brief: #701 nested-manifest version applicability, fresh cycle from recovered implementations

**Date**: 2026-12-09
**Session**: `2026-12-09T2210-f2fdcc`
**Risk Grade**: L2 (proposed; audit grades)
**Baseline**: protected `main@17453f72d5fd8840083e0a4a91544f048e9f76b6` (tree `c94e99a514f451337e7ef0bdfdc85c39c0e0041a`)
**Runtime**: installed frozen qor-logic 0.176.1
**Authority**: issue #701 contract; owner reconstruction disposition (issue comment 7564411359); custody amendment and Option B direction (issue comment 7567270165)

## Questions

1. What do the two recovered implementations contain, and how do they differ?
2. Does the defect still reproduce on protected main?
3. Do the frozen helper pins and the helper load surface still hold?
4. Does the recovered checker meet every clause of the issue contract, tested adversarially?
5. What constrains a working-tree identity check in this repository?
6. What test baseline and size budget does the recovered code bring?
7. Which ledger and custody facts bind the new cycle?

## Findings

**F1 (MATCH): the two recovered lines carry the same code.** The original seal commit `2dad165e` (ledger Entry #984 on its own line, parent `7d2641c0`) and the later branch-local line `8b16b9a8` (cherry-pick `75bfd8db` onto `ad94b9dd`, then plan/audit/implement records #1056-#1058 branch-local) hold identical tool blobs:

| File | Blob |
|---|---|
| `tools/governance/version_applicability_nested.py` | `ebfb9e2e30f6412afd55f4b10f9b4b6e62f3e5b8` (235 lines) |
| `tools/governance/nested_manifest_git.py` | `a242fb17577eaff86d07704bcfcfe2c409f11028` (150 lines) |
| `tools/governance/test_version_applicability_nested.py` | `2577b73241bb64f31d3339c02a229c1206ab49e3` (250 lines) |
| `tools/governance/test_nested_manifest_git.py` | `68016048ba604cdfc962214faa36dc67a14ac276` (241 lines) |

Only `tools/governance/README.md` differs. The original line's README is `95b1d7b5`. The later line's README is `eb5738db`: it **replaces** the #699 section that main carries (`43cc3f1a`), so it is a regression and is not carried. The later line's audit (iteration 1, PASS) raised no findings and changed no code. Neither line's verdicts transfer.

**F2 (REPRO): the defect reproduces on main.** Frozen `version_applicability.validate(<hotfix plan>, '.')` raises `FileNotFoundError: [Errno 2] No such file or directory: 'pyproject.toml'`. The canonical manifest is `FailSafe/extension/package.json`, mode 100644, blob `c5e9a878e1e5b74e98dda491447ec647e5990d88`, `"version": "6.0.13"`. Main has 69 local `v*` tags, highest `v6.0.13`. Local and remote tag refs are identical, and the clone is not shallow. Main has no `version_applicability_nested.py`.

**F3 (MATCH): frozen pins and load surface.** The installed sources hash to the issue pins: `governance_helpers.py` `2bcf5b81...a7147c`, `version_applicability.py` `64782f68...6515ac`, `version_backends.py` `ca6eb4d1...e4dbb`. `governance_helpers.py` imports only `os`, `re`, `subprocess` and `pathlib` at module level. `_compute_new` imports `qor.scripts.version_applicability` only after the three release classes have returned, so a release-class call never imports `qor`. `parse_change_class` returns the **first** `_CHANGE_CLASS_RE` match (`search`). Frozen `validate` accepts `highest is None` as ok. The issue contract (clause 4) refuses that state.

**F4 (DEFECT): dirty manifest accepted under index flags.** On a disposable fixture (`package.json` 6.0.13, tag `v6.0.13`, feature plan), the working-tree manifest was edited to 9.9.9. With `assume-unchanged` set, the recovered checker exits 0 and reports the HEAD verdict. With `skip-worktree` set, it does the same. The recovered check is `git diff --quiet <commit> -- <path>`, which trusts the index flags. This breaks issue clause 2: "the working-tree copy must match HEAD".

**F5 (DEFECT): a configured program runs during a read-only check.** On the same fixture, `core.fsmonitor` was set to a script that writes a marker file. A clean run of the recovered checker exits 0 and the marker is written: `git diff` invokes the hook. The checker documents repository git configuration as trusted, but issue clause 7 makes the tool read-only, and running a configured program is outside that. Removing the `git diff` call (see F4) removes this path. The other git calls (`rev-parse`, `for-each-ref`, `cat-file`, `tag --list`) do not refresh the index.

**F6 (DEFECT): order-dependent change class.** A plan carrying `**change_class**: governance` followed by `**change_class**: feature` gives exit 0 `version-not-applicable`. Reversing the lines would give a release verdict. The frozen header regex matches twice, and the checker keeps the first match. Issue clause 3 already refuses ambiguity for the version. The same ambiguity in the class decides which route runs. The plan file is also read twice: once by `parse_change_class` and once for `plan_sha256`.

**F7 (CONSTRAINT): line-ending conversion.** The system git configuration sets `core.autocrlf=true`, and `git ls-files --eol` reports `i/lf w/crlf` for the manifest: the working copy differs byte-for-byte from the blob only by CRLF line ends. A strict raw-byte identity check would refuse on every checkout of this kind. Using git's own conversion (`cat-file --filters`) can run configured filter drivers (the F5 class). A rule that runs no program: accept only the exact blob bytes, or, when the blob holds no CR, the blob with every LF replaced by CRLF.

**F8 (BASELINE): recovered tests.** Run with `python -X pycache_prefix=<fresh dir> -m unittest discover -p "test_*nested*.py"` against the installed runtime, the 29 recovered tests pass. None exercises F4, F5 or F6.

**F9 (LIMIT): size budget.** Section 4 Razor: 40 lines per function, 250 lines per file, nesting depth 3. The recovered checker is at 235 lines and the two test files at 250 and 241, so new tests need a new test file. The tests are local evidence only and are not run by repository CI. `tools/governance/__pycache__/` is already ignored (`.gitignore` line 151).

**F10 (VOLATILE): ledger and custody.** Main's ledger tail is #1141 (the #699 merge seal). This cycle numbers branch-locally from #1142. Historical seal #984 and the later line's #1056-#1058 collide with main's numbering, are custody history only, and are not carried or edited.

## Drifts

- Working-tree identity bypassed by index flags (F4).
- Configured program executed by a read-only check (F5).
- Order-dependent change class and double plan read (F6).
- Later line's README drops the #699 section (F1).

## Recommendation

A fresh governance-class plan on `17453f72` that carries the recovered four tool files, with three narrow corrections: (1) a working-tree identity check by direct byte comparison under the F7 rule, refusing links or junctions on the path, in place of `git diff`; (2) exactly one change-class declaration, matched once by the frozen regex, read from the same plan bytes that are hashed; (3) the README section appended after #699's, not in its place. Red-first tests for F4-F6 go in a new test file. Advisory only; next is `/qor-plan`. No source changed in this phase.

## Sources

- `tools/governance/README.md`, `.gitignore` (main)
- Recovered commits `2dad165e`, `8b16b9a8` (tool files, README, later line's audit report)
- `<site-packages>/qor/scripts/governance_helpers.py`, `version_applicability.py`, `version_backends.py`
- `FailSafe/extension/package.json`, `docs/META_LEDGER.md`
- FailSafe issue #701 and comments
