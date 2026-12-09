# Plan: version applicability for an explicitly named nested manifest on frozen qor-logic 0.176.1, fresh cycle from recovered implementations (#701)

**change_class**: governance
**doc_tier**: standard
**terms**: none
**iteration**: 1
**Risk Grade**: L2
**Baseline**: protected `main@17453f72d5fd8840083e0a4a91544f048e9f76b6` (tree `c94e99a514f451337e7ef0bdfdc85c39c0e0041a`)
**Branch**: `fix/701-version-applicability-nested` (isolated worktree; not pushed)
**originating_remediation**: FailSafe #701 (frozen `version_applicability.validate` reads only a root `pyproject.toml`; this repository's version is in `FailSafe/extension/package.json`)
**Research**: `docs/research-brief-701-nested-manifest-reconstruction-2026-12-09.md`, ledger Entry #1142 (this branch), gate `.qor/gates/2026-12-09T2210-f2fdcc/research.json`

**boundaries**:
- limitations: local Python tool; its tests need the installed frozen qor-logic 0.176.1 and are not run by repository CI (they are local evidence); the checker refuses by design when the installed files differ from the pinned bytes; trusted, not pinned: the Python interpreter and its standard library, the git executable, the repository's git configuration for the read-only plumbing calls it still makes (`rev-parse`, `for-each-ref`, `cat-file`, `tag --list`), the directory named by `--repo-root` and its ancestors, and the completeness of the local `v*` tag set (the operator compares `tag_count` and `highest_tag` with the remote's tags); the working-tree identity check runs as the operator's own principal and is not an OS isolation boundary (a same-principal writer racing between the link checks and the read is out of scope; the verdict is always computed from the verified HEAD blob, never from working-tree bytes); a change-class declaration line inside a fenced code block still counts as a declaration and refuses; tests that need a file symbolic link skip where the host cannot create one, and the directory-link test uses a junction on Windows and a symbolic link elsewhere, so it always runs
- non_goals: editing frozen Qor-logic source, the installed package or any vendored qor-* skill; the substantiate Step 7.5 version bump (still root-manifest only; release-time owner decision); any Qortara hosted substitution; changing #695, #705 or #709 plans, records or VETOs; carrying or re-validating historical seal #984 or the later line's #1056-#1058; refusal pins `--expect-head` and `--expect-plan-sha256` (the verdict prints `head`, `blob` and `plan_sha256`, which the auditor compares; no reproduced defect needs a pin); full repository admission for the `governance` class (the frozen validator reads no manifest for it, and parity is kept); executing an AST allow-list of selected definitions instead of the whole pinned `governance_helpers.py` (research F3: the module imports no `qor` at load, and the one `qor` import sits past the release classes); verifying remote tag completeness inside the tool
- exclusions: version bump, tag, CHANGELOG stamp, ledger write by the checker, importing `qor` at runtime, running `git diff`, `git status` or any git filter from the checker, any change under `.github/workflows/`, any new dependency

## Open Questions

- **Q1 Leaf-link test coverage** (disclosed, non-blocking): creating a file symbolic link on Windows needs Developer Mode or elevation. The leaf-link test skips with a named reason where `os.symlink` raises `OSError`. The ancestor-link test always runs (junction on Windows). The implement record states whether the leaf test ran or skipped on the qualification host.
- **Q2 Merge order with other lanes** (disclosed, non-blocking): numbering is branch-local from #1142. If any lane lands on main before this branch merges, this branch merges main, re-chains its own entries after main's tail, and returns through implement and substantiate with a new pre-seal head (the #699 precedent, `.failsafe/governance/evidence/issue-699/LEDGER-RECHAIN.md`).

## Provenance and lineage

**Reference inputs (Option B, owner direction on #701, comment 7567270165).** The original seal commit `2dad165e1abef9ca88f7f236d32aafb90bae5a14` (ledger Entry #984 on its own line) and the later branch-local line `8b16b9a8` carry the same four tool blobs (research F1). This plan carries those four blobs byte-for-byte as its first source commit, then corrects them red-first. Qualified code is reused, not rewritten.

**Not carried.** Seal #984, the later line's research, plan, audit PASS and implement records (#1056-#1058 on that line), and its README `eb5738db` (it drops main's #699 section). None of their verdicts or authority transfers. They stay unedited as custody history.

## Locked Decisions

- **LD1 Carry the recovered blobs exactly.** Phase 1 writes the four files from `2dad165e` with `git checkout 2dad165e -- <four paths>` and commits them with no other change. Evidence: `git ls-tree 2dad165e tools/governance/` -> `ebfb9e2e...` `version_applicability_nested.py`, `a242fb17...` `nested_manifest_git.py`, `2577b732...` `test_version_applicability_nested.py`, `68016048...` `test_nested_manifest_git.py`; the same four ids at `8b16b9a8`.
- **LD2 Working-tree identity by bytes, not by `git diff`.** The recovered check is:
  - `git show 2dad165e:tools/governance/nested_manifest_git.py | grep -n '"diff", "--quiet"' -> 141:        git(repo_root, "diff", "--quiet", commit, "--", path)`

  It is replaced by `worktree_identity(repo_root: Path, path: str, blob: bytes) -> None` in `nested_manifest_git.py`:
  1. Walk from `repo_root` through each `/`-separated component of `path` with `os.lstat`. Refuse if any component is a symbolic link (`stat.S_ISLNK`) or carries `stat.FILE_ATTRIBUTE_REPARSE_POINT` in `st_file_attributes` (Windows junctions and other reparse points), if an ancestor is not a directory, or if the leaf is not a regular file.
  2. Read the leaf bytes once.
  3. Accept only when the bytes equal `blob`, or when `b"\r" not in blob` and the bytes equal `blob.replace(b"\n", b"\r\n")` (research F7: `core.autocrlf=true`, `i/lf w/crlf`). Otherwise refuse with a message containing `differs from commit`.
  No git command, filter or hook runs for this check, which closes research F4 (index flags) and F5 (`core.fsmonitor`).
- **LD3 One change-class declaration, read from the hashed bytes.** Recovered and frozen evidence (the frozen file is outside the repository; the lint cannot resolve it, and the auditor reproduces it against the installed bytes):
  - `git show 2dad165e:tools/governance/version_applicability_nested.py | grep -n 'parse_change_class(plan)' -> 193:        change_class = fz.helpers.parse_change_class(plan)`
  - `git show 2dad165e:tools/governance/version_applicability_nested.py | grep -n 'plan.read_bytes' -> 197:             "plan_sha256": hashlib.sha256(plan.read_bytes()).hexdigest()}`
  - frozen `<site-packages>/qor/scripts/governance_helpers.py`, `grep -n '_CHANGE_CLASS_RE.search'`, observed line 72: `m = _CHANGE_CLASS_RE.search(text)`

  `verdict` reads the plan bytes once, takes `plan_sha256` from them, decodes them with the existing strict-UTF-8 universal-newline decoder (renamed `_decode` -> `decode` in `nested_manifest_git.py`; its two callers are updated), and refuses unless the text has exactly one line matching `^\*\*change_class\*\*:` (MULTILINE) and exactly one match of the pinned module's `_CHANGE_CLASS_RE`. The class is that match's group 1. With exactly one match, frozen `search` returns the same match, so the class equals `parse_change_class`'s. Refusal messages contain `change_class`. This closes research F6.
- **LD4 Everything else is unchanged.** Pins and version check, the executed `governance_helpers` bytes through `_PinnedSource`, the AST-read class sets and pattern call shapes, verified object hashing and tree walk, the single-version rule, the vacuous-tag refusal, the `governance` route (no manifest read, frozen parity), the JSON output fields and the exit codes 0 ok, 1 not ok, 2 refused.
- **LD5 README appended, #699 preserved.** Main's README (118 lines, blob `43cc3f1a`):
  - `git show 17453f72:tools/governance/README.md | grep -n '^## ssdf' -> 8:## ssdf_governance_emit.py (#699)`
  - `git show 17453f72:tools/governance/README.md | grep -n '^## append' -> 115:## append_epoch_entry.py (#467)`

  The #701 section is appended after line 118. Main's README, LF-normalized, is a byte prefix of the new README. The section covers why the tool exists, usage, the output and exit codes, trust assumptions (the boundaries above), and retirement: retire the tool when frozen qor-logic is unfrozen and its validator reads a named manifest, or when this repository gains a root manifest the frozen validator reads.
- **LD6 Bytecode and interpreter.** The checker keeps `sys.dont_write_bytecode = True`. Every local test, red-run and replay command runs with `-X pycache_prefix=<fresh, empty directory>` (the #699 LD16 rule). The documented operator run is `python -I -X pycache_prefix=<fresh dir> tools/governance/version_applicability_nested.py ...`. `.gitignore` line 151 already ignores `tools/governance/__pycache__/`.
- **LD7 This plan's own version pass.** This plan is `governance`. Frozen `validate` on it takes the non-release route before reading any manifest (frozen `version_applicability.py` lines 50-60), so the native pass gives `version-not-applicable` without this tool.
- **LD8 SSDF line at substantiation.** Step 7.4 uses the #699 emitter (`tools/governance/ssdf_governance_emit.py`, approved route) because the frozen `ssdf_tagger` CLI rejects `governance`.

## Phase 1: Carry the recovered implementation

### Affected Files

- `tools/governance/test_version_applicability_nested.py` - NEW, blob `2577b732` from `2dad165e`
- `tools/governance/test_nested_manifest_git.py` - NEW, blob `68016048` from `2dad165e`
- `tools/governance/version_applicability_nested.py` - NEW, blob `ebfb9e2e` from `2dad165e`
- `tools/governance/nested_manifest_git.py` - NEW, blob `a242fb17` from `2dad165e`

### Changes

One commit, `feat(#701): carry recovered nested-manifest checker from 2dad165e`, containing exactly those four blobs (LD1).

### Unit Tests

- The 29 carried tests run green at this commit (research F8). This is the differential baseline: their verdicts for the frozen targets, downgrade, governance, root-pyproject parity, pins, forged objects, paths, shallow and tag refusals must be unchanged after Phase 2.

## Phase 2: Red-first corrections

### Affected Files

- `tools/governance/test_nested_manifest_identity.py` - NEW; the failing tests below, committed and run red against the Phase 1 code before any source change
- `tools/governance/nested_manifest_git.py` - `worktree_identity` replaces the `git diff` call (LD2); `_decode` renamed `decode` (LD3)
- `tools/governance/version_applicability_nested.py` - `verdict` reads the plan once and enforces one declaration (LD3); uses `g.decode`

### Changes

As LD2 and LD3. No other behavior changes. Each file stays at most 250 lines and each function at most 40 lines, nesting at most 3.

### Unit Tests

`tools/governance/test_nested_manifest_identity.py` reuses the fixture helpers of `test_version_applicability_nested.py` (`make_repo`, `cli`) and runs the checker as a subprocess with `-I -X pycache_prefix=<sys.pycache_prefix>`:

- `test_dirty_manifest_under_assume_unchanged_is_refused`: manifest edited to 9.9.9 after `git update-index --assume-unchanged`; exit 2, stderr contains `differs from commit`, stdout empty. Red on Phase 1 (exit 0).
- `test_dirty_manifest_under_skip_worktree_is_refused`: same with `--skip-worktree`. Red on Phase 1.
- `test_configured_fsmonitor_program_is_not_run`: `core.fsmonitor` names a script that writes a marker; a clean feature run exits 0 with target `[6, 1, 0]`, and the marker does not exist. Red on Phase 1 (marker written).
- `test_crlf_image_of_an_lf_blob_is_accepted`: fixture committed with `core.autocrlf=false`, then the working copy rewritten as the exact CRLF image; exit 0, same verdict, `blob` equal to the committed id. Red on Phase 1 (with `core.autocrlf=false`, `git diff` reports the CRLF copy as a change; exit 2).
- `test_near_images_are_refused`: working copy with CRLF on only some lines, and the exact image plus one trailing byte; each exit 2 `differs from commit`.
- `test_crlf_working_copy_of_a_blob_holding_cr_is_refused`: the blob contains a CR; the CRLF-converted working copy is refused (exit 2).
- `test_linked_ancestor_directory_is_refused`: the manifest's parent directory replaced by a junction (Windows) or symbolic link (elsewhere) to a copy with identical bytes; exit 2, stderr names the link.
- `test_linked_leaf_is_refused`: the manifest replaced by a file symbolic link to identical bytes; exit 2. Skips with reason only if `os.symlink` raises `OSError` (Q1).
- `test_conflicting_change_class_declarations_are_refused_in_either_order`: governance then feature, and feature then governance; each exit 2, stderr contains `change_class`. Red on Phase 1 (exit 0 for both).
- `test_duplicate_or_extra_invalid_declaration_is_refused`: two identical `feature` lines; one valid `feature` line plus `**change_class**: hotfx`; each exit 2. Red on Phase 1.
- `test_class_and_plan_sha256_come_from_the_same_bytes`: in process, `V.verdict` with `Path.read_bytes` patched to count calls on the plan path; the plan is read exactly once, and `plan_sha256` equals the sha256 of those bytes. Red on Phase 1 (frozen `read_text` plus `read_bytes`).

The carried `test_uncommitted_or_staged_manifest_edit_is_refused` and `test_junction_replacing_a_parent_directory_is_refused` must stay green: their refusal text `differs` is a substring of the new message, and the junction is now refused by the link walk.

## Phase 3: Documentation and records

### Affected Files

- `tools/governance/README.md` - append the #701 section (LD5)
- `.failsafe/governance/evidence/issue-701/` - research, plan, audit, implement and substantiate records written by the native lifecycle
- `docs/META_LEDGER.md`, `docs/GOVERNANCE_INDEX.md` (Last Reviewed refresh), `docs/SYSTEM_STATE.md` as the native lifecycle requires

### Changes

README section per LD5. Governance Index: register `plan-701-version-applicability-nested.md` under the Tier 4 plans glob (no new artifact class) and refresh Last Reviewed at each governance write.

### Unit Tests

- None new. Phase 3 runs the full `test_*nested*.py` suite again and checks the README prefix rule with `git show 17453f72:tools/governance/README.md` compared to the head copy, LF-normalized.

## Definition of Done

### Deliverable: nested-manifest checker

- **D1**: For an explicitly named `package.json`, `pyproject.toml` or `Cargo.toml` committed at HEAD, the checker returns the frozen `VersionVerdict` fields computed by the pinned frozen functions, and refuses (exit 2) every case of the issue contract plus research F4-F6.
- **D2**: `tools/governance/version_applicability_nested.py` (`main`, `verdict`), `tools/governance/nested_manifest_git.py` (`worktree_identity`, `decode`), Python standard library only, never imports `qor`; each file at most 250 lines, each function at most 40.
- **D3**: Ledger entries for research (#1142), plan, audit, implement and seal on this branch, each chained from the previous tail; Governance Index Last Reviewed refreshed; README section per LD5; no frozen, workflow, version or tag change.
- **D4**: The 29 carried tests plus the 11 tests in `test_nested_manifest_identity.py` pass (at most one disclosed skip, Q1), and the 7 red-marked tests fail on the Phase 1 commit. On the real repository at the pre-seal head, a `feature` probe plan gives exit 0, target `[6, 1, 0]`, `highest_tag` `v6.0.13`, `blob` `c5e9a878e1e5b74e98dda491447ec647e5990d88`.

### Deliverable: README section

- **D1**: An operator can run the checker, read its output and exit codes, and knows its trust assumptions and retirement criteria.
- **D2**: Appended after line 118 of main's README.
- **D3**: Main's README, LF-normalized, is a byte prefix of the head README.
- **D4.d**: Documentation only; verified by the prefix comparison in Phase 3, not a runtime test. **Follow-up phase**: none.

## Feature Inventory Touches

None. The plan touches `tools/governance/` and governance records only, not `src/`.

## CI Commands

- `python -X pycache_prefix="$(mktemp -d)" -m unittest discover -s tools/governance -p "test_*nested*.py" -v` - the carried and new checker tests against the installed frozen runtime
- `python -I -X pycache_prefix="$(mktemp -d)" tools/governance/version_applicability_nested.py --plan <feature probe plan> --manifest FailSafe/extension/package.json --repo-root .` - real-repository verdict at the pre-seal head
- `python -X pycache_prefix="$(mktemp -d)" -m unittest discover -s tools/governance -p "test_ssdf_governance_emit*.py"` - #699 emitter unaffected
- `qor-logic governance-health --profile skill-entry` - governance artifacts healthy
- `npm --prefix FailSafe/extension run test:node` - repository guard tests unaffected (records-only changes still run guards)
