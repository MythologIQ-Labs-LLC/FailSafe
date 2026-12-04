# IMPLEMENTATION - plan-699-ssdf-governance-emit (iteration 5)

**Session**: `2026-12-03T1705-beec03`
**Plan**: `.failsafe/governance/plans/plan-699-ssdf-governance-emit.md`, sha256 `2a13853defebc1d6682e1bc09a85c820d35106d24801245097b661a00622ee31` (committed blob equals the working copy)
**Audit**: GATE TRIBUNAL PASS L2, ledger #1063, report `AUDIT-PLAN-699-recovered-iter5.md` (identical to `.agent/staging/AUDIT_REPORT.md`, content hash `4eddea53...25f8`)
**Baseline**: protected `main@ad94b9dd5ee299eb05659f19a678dacb918e5ea9`; `git ls-remote origin refs/heads/main` returned `ad94b9dd` at implement start and again before this record
**Author**: Specialist (Qor-logic 0.176.1 `/qor-implement`, model family claude)
**Delivery status**: implemented; not sealed, pushed or merged

## Entry checks

- `qor-logic governance-health --profile skill-entry`: 8/8 OK.
- `gate_chain.check_prior_artifact("implement")`: found and valid. It resolves to `audit-iter4.json`, the fourth audit of the session, which is the iteration 5 PASS (`target_content_hash` = plan sha256); the singleton `audit.json` is identical.
- `qor-logic scripts verdict_reconcile --report .agent/staging/AUDIT_REPORT.md --artifact .qor/gates/2026-12-03T1705-beec03/audit.json`: 0 findings.
- `workspace_fragility_check`: `fragility=high action=branch_only` (pre-existing signals: 333 pre-anchor ledger chain residuals, 64 active branches). Scope kept inside the audited blueprint.
- `governance_helpers.current_phase_plan_path()` raises `Not on a phase branch` on `fix/699-...`, so the plan path was passed explicitly.
- Intent lock captured before any implementation write: `qor-logic reliability intent_lock capture --session 2026-12-03T1705-beec03 --plan <plan> --audit .agent/staging/AUDIT_REPORT.md` -> `LOCKED`, `head_commit` `3ebd06cb`. `intent_lock verify` after the lock commit -> `VERIFIED`. The three `.qor/intent-lock/2026-12-03T1705-beec03.*` files are committed in `eb11d4d5`, before the pre-seal head (audit note N4).

## Commits (local only)

| Commit | Content |
|---|---|
| `688a9417` | Source: `.gitignore`, `tools/governance/README.md`, `ssdf_governance_emit.py`, `ssdf_source_binding.py` (new), `test_ssdf_governance_emit.py`, `test_ssdf_governance_emit_state.py` (new) |
| `eb11d4d5` | Intent lock (3 files), `mutants699.py`, GOVERNANCE_INDEX (IMPLEMENT Last Reviewed, Tier 5 row, census first claim) |
| `58a5fe7a` | GOVERNANCE_INDEX second census claim (found by test:node) |
| records commit | this report, entry spec, `implement.json` gate, ledger #1064 |

## Source at `688a9417`

| File | Blob | sha256 (LF) | Lines | Budget |
|---|---|---|---|---|
| `tools/governance/ssdf_governance_emit.py` | `d27ca08c` | `a26af4a864362259d1fd22b408279d2039655aa55054eda68876748cf36003bf` | 204 | <= 215 |
| `tools/governance/ssdf_source_binding.py` | `d15c61c7` | `892ef4cab75aaa8e35028ba320598e83e0c1530067c9232a835700b3816cfc97` | 113 | <= 150 |
| `tools/governance/test_ssdf_governance_emit.py` | `d8dcc614` | `d414e2ed63cc40acd8c5118dd07765e6fce40879f9e8f03ab94316cc853199ea` | 243 | <= 245 |
| `tools/governance/test_ssdf_governance_emit_state.py` | `037baa91` | `bd587a13be99fe1ae0f3e5a97342d479d3f68e0e4e280b5303f74df16cf021e8` | 224 | <= 240 |
| `tools/governance/README.md` | `43cc3f1a` | `ea524b49260445708d4d06465fe6a438f56ced8103b8dacc0b1f63070283ddbe` | 118 | - |
| `.gitignore` | `67913b8a` | `2c1442eb62f43d3c3918efa038c763f53fe719e7ec3aa225dca90822cc20dc13` | 151 | - |

Section 4 (AST measurement): longest function emitter `_run` 17 lines, binding `check_plan` 12, Phase 1 tests 18, Phase 2 tests 27 (planted bytecode), `mutants699.py` `run_suite` 17; maximum nesting 2, 1, 2, 3, 2; no nested ternary in any of the five files. No `import qor` in the emitter or the binding module; standard library only.

## Implementation obligations (earlier audits)

- `_load_binding` reads the bytes of `Path(__file__).with_name("ssdf_source_binding.py")`, decodes UTF-8 and executes them through `_PinnedSource` under `spec_from_loader("failsafe_ssdf_source_binding", ...)`; never `spec_from_file_location`. Not registered in `sys.modules`. Called once at import; `Refusal = _binding.Refusal`. The tagger loader and the binding loader share one helper, `_exec_source`.
- The binding module defines only `Refusal`, constants (`ADMISSIBLE_FILES`, patterns, the `Runner` alias) and functions: no dataclass.
- `_run` binds `run = _git` inside the function body, a module-global lookup at call time, and passes it to every binding check; `mock.patch.object(E, "_git")` reaches them (verification-order test). Nothing pickles a `Refusal`.
- `_run` order: `read_pinned` x2, `load_tagger`, `class_sets`, repository-directory check, `admissible_prefixes`, `check_head`, `pending_paths` + `flagged_paths` -> `check_state`, `check_plan`, `resolve_base`, `check_base`, `files_touched`, `emit`.
- Session and issue patterns use explicit ASCII classes. User-supplied values are rendered with `!a` in refusal messages, so a non-ASCII argument cannot raise an encoding error on a legacy-code-page stderr.
- `check_plan` runs `git cat-file blob HEAD:<plan>` in bytes mode (`_git(..., text=False)`).
- In-process planted-bytecode control is not registered in `sys.modules` (iteration 3 N2).

## LD16 cache prefix

Every Python test, red-run and mutation command was run from Git Bash as `python -X pycache_prefix="$(mktemp -d)" ...` through a wrapper that refuses an empty or non-empty prefix (audit iteration 5 N1). Prefix form: fresh mktemp directory under the system temporary directory, passed as -X pycache_prefix. Each mutation-test child received its own fresh `tempfile.mkdtemp` prefix, checked empty.

| Run | Prefix basename | Empty at start | Result | Raw log sha256 (local only) |
|---|---|---|---|---|
| baseline, recovered tests at `3ebd06cb` | `tmp.Z2YCo09axi` | yes | 14 ran, OK | `d9be9d47dc114e0b86b40fb822b359963f55fa9558834e0e930fa24d9d63407c` |
| red (guard absent) | `tmp.XN2FPetijD` | yes | 27 ran, failures 21, errors 4 | `376c2652973cd42a1799355e8f899cb6be6a57e9f07b577694fe46d083a6f123` |
| green (working tree = `688a9417` sources) | `tmp.EclXOjsWiT` | yes | 27 ran, OK, 0 skipped | `eebb7cea6d9d7ef87e77123a1792776dcf8c20603bde85d5f79ecc16e54bb34e` |
| green at committed `eb11d4d5` | `tmp.duo4hvzBNK` | yes | 27 ran, OK, 0 skipped | `1631b30da339a1724f4a355122c75286913087eec2a75673ba556ad64bedb59d` |
| mutation, forward-only rename test | `tmp.benFFilzAg` | yes | M10 SURVIVED, 17 killed | `9233c40446bafe2e7c5266f24406ece8e29d218376936901b68d0ee2fd5e4d4c` |
| mutation (working tree = `688a9417` sources) | `tmp.iS8Fca03vL` | yes | 18/18 killed by named killers | `4771c4315ac5607566083bb3ac83202a8db9c68ec8467d58dda8cec60a2534e7` |
| mutation at committed `eb11d4d5` | `tmp.Xe1pyjjtt8` | yes | 18/18 killed by named killers | `3385fd0bc14f0452b27c387a8a8232d02ef2191dedca47959d36ed22f02a1cea` |

## Tests: red then green

Command: `python -X pycache_prefix="$(mktemp -d)" -m unittest discover -s tools/governance -p "test_ssdf_governance_emit*.py" -v`.

The 14 recovered tests were green at the baseline (14/14) before any edit; their assertions are unchanged, and only fixtures and argv changed. In the red run eight recovered tests failed (argparse rejects the six new arguments the fixtures now pass, so emissions, the native-CLI pointer and the in-process `main` call fail), and the six that assert plain refusals or call functions directly stayed green, as expected for refusal assertions. All 13 new Phase 2 tests were red before the guard existed, and all 27 are green after.

| # | Test | Red (guard absent) | Green |
|---|---|---|---|
| 1 | file matching no pattern -> PS.2.1 | FAIL (exit 2, empty stdout) | ok |
| 2 | file-derived practices, no class practices | FAIL (empty stdout) | ok |
| 3 | parity with native CLI minus class rules | ERROR (empty line) | ok |
| 4 | release and invalid classes refused | FAIL (hotfix, feature, breaking: stderr is argparse usage, not the native-CLI pointer) | ok |
| 5 | shadow package cannot influence the line | FAIL (empty stdout) | ok |
| 6 | shadow distribution only with pinned bytes and version | FAIL (control: empty stdout) | ok |
| 7 | no git process when verification refuses | ERROR (SystemExit 2 from argparse) | ok |
| 8 | class rule for a non-release class refused | ok (in-process `emit`) | ok |
| 9 | class sets must be literal frozensets | ok (in-process `class_sets`) | ok |
| 10 | pinned class sets partition the schema enum | ok (in-process) | ok |
| 11 | option-shaped and malformed references refused | ok (refusal) | ok |
| 12 | missing base reference refused | ok (refusal) | ok |
| 13 | identical branch and missing repository refused | ok (refusal) | ok |
| 14 | end to end leaves the repository untouched | FAIL (exit 2) | ok |
| 15 | head pin | FAIL (control: exit 2) | ok |
| 16 | base pin | FAIL (control: exit 2) | ok |
| 17 | plan pin | FAIL (control: exit 2) | ok |
| 18 | modified tracked source | FAIL (stderr does not name `notes/a.md`) | ok |
| 19 | untracked source | FAIL (stderr does not name `qor/scripts/new_tool.py`) | ok |
| 20 | staged source | FAIL (stderr does not name the path) | ok |
| 21 | staged rename out of the admissible set | FAIL (stderr does not name `tools/x.md`) | ok |
| 22 | index flags (3 subtests) | FAIL x3 (stderr does not name the flagged path) | ok |
| 23 | substantiation lifecycle | FAIL (control: exit 2) | ok |
| 24 | near-miss paths | FAIL (control: exit 2) | ok |
| 25 | argument validation | FAIL (control: exit 2) | ok |
| 26 | planted bytecode | ERROR (`ssdf_source_binding.py` absent) | ok |
| 27 | verification order | ERROR (SystemExit 2 from argparse) | ok |

## Mutation map (`mutants699.py` at `eb11d4d5`)

Copy of `tools/governance/` without `__pycache__`; each original text must occur exactly once; an unmutated control run passes first (exit 0); a mutant counts as killed only when the run fails and every named killer is among the failures.

| Mutant | Change | Named killer(s) | Result |
|---|---|---|---|
| M1 | `_run` skips `check_head` | head pin | killed |
| M2 | `check_head` accepts any 40-hex value | head pin | killed |
| M3 | `_run` skips `check_state` | untracked, staged, modified tracked source | killed |
| M4 | `--untracked-files=no` | untracked source | killed |
| M5 | `docs/` admitted as a prefix | near-miss paths | killed |
| M6 | evidence prefix without the issue number | near-miss paths | killed |
| M7 | exact-file match replaced by `startswith` | near-miss paths | killed |
| M8 | `pending_paths` ignores the git exit code | verification order | killed |
| M9 | `pending_paths` before `check_head` | verification order | killed |
| M10 | `--no-renames` dropped, only the first path of a record read | staged rename | killed (after deviation 1) |
| M11 | admissible pending paths added to the file set | substantiation lifecycle | killed |
| M12 | `flagged_paths` skipped (empty list) | index flags | killed |
| M13 | flag test matches only `S` | index flags | killed |
| M14 | `_run` skips `check_plan` | plan pin | killed |
| M15 | `_run` skips `check_base` | base pin | killed |
| M16 | gates prefix without the session | near-miss paths | killed |
| M17 | issue pattern `[0-9]+`, trailing slash dropped | near-miss paths, argument validation | killed |
| M18 | `_load_binding` via `spec_from_file_location` | planted bytecode | killed |

## Deviations from the plan text (disclosed; no guard growth, test count unchanged)

1. **Staged rename test gains the reverse direction.** In `git status --porcelain=v1 -z`, a rename record is `R  <to>\0<from>\0`: the destination comes first. With only the planned case (`issue-1/x.md` -> `tools/x.md`), a parser that reads only the first path still sees `tools/x.md` and refuses, so M10 survived (mutation run `tmp.benFFilzAg`). The real exposure is a source file renamed into the admissible set, which hides its pending deletion. The test now also runs `git mv tools/y.md .failsafe/governance/evidence/issue-1/y.md` and requires a refusal naming `tools/y.md`. M10 is then killed. The guard itself is unchanged.
2. **Positive controls added.** `test_argument_validation` passed vacuously in the first red run, because the pre-guard emitter's argparse rejected the new arguments. It now first asserts that the clean fixture emits, so it was red before the guard. Head, base, plan, near-miss and lifecycle tests carry the same clean-fixture control.
3. **Plan pin path cases are committed.** `docs/plan-x.md` and `.failsafe/governance/plans/plan-..md` are committed with the fixture plan's bytes, so only the path rule (pattern, `..`) can refuse them, not a hash or absence mismatch.
4. **Phase 1 fixture helpers.** Beyond the listed fixture changes, the Phase 1 module gains `write_files`, `pin_args` and a `base=` parameter on `make_repo`. `cli()` takes the six pins as `**pins` keyword overrides (`None` omits one) rather than six named parameters. `pin_args` treats a directory without `.git` like a missing one (zeros). Assertions are unchanged.
5. **Emitter refactor.** `_exec_source(name, source)` is shared by `load_tagger` and `_load_binding` (behaviour-preserving). `_git` gains a keyword `text=True` for the bytes-mode plan read.
6. **GOVERNANCE_INDEX publication census.** Registering `tools/governance/README.md` raises the registered and tracked totals, so the #722 census sentences were recounted to 80 of 112 and 17 of 112 (the second claim in `58a5fe7a`, after test:node caught it).

## Validation

| Command | Result |
|---|---|
| `qor-logic scripts ssdf_tagger --change-class governance --base-ref origin/main --repo-root .` | exit 2, `invalid choice: 'governance'` (negative control unchanged) |
| emitter `python -I -X pycache_prefix=<fresh> ... --evidence-issue 699 --session 2026-12-03T1705-beec03` with uncommitted source edits | exit 2, `pending changes outside the admissible set: 6 path(s)` (guard live on the real worktree) |
| installed `ssdf_tagger.py` / `version_applicability.py` sha256 | `055cfec8...`, `64782f68...` (equal to the pins); no change under `qor/` or `.github/` |
| `qor-logic scripts plan_text_consistency_lint --check <plan>` | exit 0 |
| `node FailSafe/extension/scripts/check-architecture-index.cjs --repo-root .` | PASS (49 rows, 3722 tracked files at the time of the run) |
| `npm run compile` | exit 0 |
| `npm run lint` | exit 0 (0 errors, 139 pre-existing warnings) |
| `npm run test:node` at `ad94b9dd` (`main-baseline` worktree) | 1283 tests, 1267 pass, 5 fail, 11 skipped |
| `npm run test:node` at `58a5fe7a` | 1283 tests, 1267 pass, 5 fail, 11 skipped; the failure set is identical to main's (raw log `4be609d7...e31c`; main `be28aaf9...2a80`) |
| `prepush-validate.ps1` (no skip flags) at `58a5fe7a` | exit 1 at the `test:all` step (branch policy, compile and release metadata passed; packaging steps not reached). Inside `test:all`: lint, runner-coverage and citation-parity passed; vscode-test 6263 passing, 4 failing: #707 tar extraction, #707 voice-pack producer (Git Bash puts MSYS `tar` first on PATH, which cannot parse drive-letter paths), and two bicameral install-handler cases (host pip resolution rejects a `pip.exe` under `node_modules/.bin`). The same command on main (`main-baseline` worktree, same shell): 6262 passing, 5 failing, the same four plus #532 governed commit link (B286). The branch failure set is a subset of main's; no new failure (raw logs `0bf3123a...b4715`, main `b200c3e0...be32`) |
| `qor-logic verify-ledger --post-anchor --boundary 382` | post-anchor clean at `58a5fe7a`, before #1064 is appended (re-run after the append is reported with the records commit) |
| `npm run governance:ledger-fork` | exit 0 at `58a5fe7a`, before the append |

Main's five test:node failures: LD20 planted-Python suite, T13 (g) planted interpreter, bundled dependencies (C2 T5) with its chokidar, braces and browser-voice subtests. The intermediate head `eb11d4d5` added a sixth (#722 census, second claim not updated), fixed in `58a5fe7a`.

## Publication boundary (Step 4.6.14 rule)

Measured at `58a5fe7a` against `ad94b9dd` (62 changed files): (a) 56 added files, 0 findings from `scan_text` (structural; no operator-local identity overlay present on this host); (b) the finding-bearing modified files keep their base counts, `docs/META_LEDGER.md` 26/26 and `docs/SHADOW_GENOME.md` 4/4; (c) `qor-logic scripts publication_boundary_lint --repo-root .` 698 findings, equal to main's 698 at `ad94b9dd`, exit 1. The exit 1 is pre-existing repository debt, not a pass. The records commit adds this report, the entry spec and the gate artifact, which are re-scanned after commit.

Raw logs (test output naming temporary directories, node logs naming the worktree) stay in local scratch; only the summaries and sha256 values above are committed. No owner identifier or local user path appears in the committed text.
