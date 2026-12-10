# tools/governance

Consumer-side governance tools that use frozen qor-logic 0.176.1 primitives
where the frozen command line cannot serve this repository. They do not edit
the installed package, the frozen Qor-logic source or the vendored `qor-*`
skills.

## ssdf_governance_emit.py (#699)

### Why it exists

`/qor-substantiate` Step 7.4 needs an `**SSDF Practices**:` line before a
seal. The frozen command rejects the `governance` change class:

```
qor-logic scripts ssdf_tagger --change-class governance --base-ref origin/main --repo-root .
ssdf_tagger.py: error: argument --change-class: invalid choice: 'governance' (choose from 'feature', 'breaking', 'hotfix')
```

The same frozen release accepts that class in the plan schema and in
`version_applicability.NON_RELEASE_CLASSES`, and Step 7.5 skips the version
bump and tag for it. Only the command-line argument list disagrees.

### When to use it

Only at Step 7.4, only when the audited plan's `change_class` is a
non-release class (today: `governance`).

Run it from Git Bash, from the repository root, at the pre-seal head (the
commit Step 7.4 runs at, before the seal commit):

```
python -I -X pycache_prefix="$(mktemp -d)" tools/governance/ssdf_governance_emit.py \
  --change-class governance --base-ref origin/main --repo-root . \
  --expect-head <pre-seal head> --expect-base <commit origin/main resolves to> \
  --plan .failsafe/governance/plans/plan-<name>.md --expect-plan-sha256 <audited plan sha256> \
  --evidence-issue <issue number> --session <session id>
```

All six pins are required. `-I` keeps the script directory and `PYTHONPATH`
off the module search path. `-X pycache_prefix` must name a fresh, empty
directory: an empty value silently leaves the cache unredirected, so check
that `mktemp` succeeded.

It prints the line and exits 0, or prints `REFUSED: ...` to stderr and
exits 2. Paste the line into the seal entry and state in that entry that the
line came from this tool and why. For `hotfix`, `feature` and `breaking`,
keep using `qor-logic scripts ssdf_tagger`; this tool refuses them.

### Source binding (owner comment on #699, 2026-11-17 17:26)

The line is computed from committed changes only. `ssdf_source_binding.py`
holds the checks; the emitter executes it from its source bytes, never from a
bytecode cache. The emitter refuses unless all of these hold:

| Case | Rule |
|---|---|
| 1. Source in the worktree but not in HEAD | Nothing is pending (staged, unstaged or untracked) outside the admissible set, and no index entry is flagged skip-worktree or assume-unchanged |
| 2. Untracked or staged work that belongs to the change | Refused by the same rule |
| 3. HEAD, plan or base moving after audit | `--expect-head` equals HEAD; the sha256 of the plan's committed blob at HEAD equals `--expect-plan-sha256`; `--expect-base` equals the commit `--base-ref` resolves to |
| 4. Records written by normal substantiation | Admissible, never added to the file set: `.failsafe/governance/evidence/issue-<N>/`, `.qor/gates/<session>/` and seven docs files (`META_LEDGER`, `SHADOW_GENOME`, `PROCESS_SHADOW_GENOME`, `PROCESS_SHADOW_GENOME_UPSTREAM`, `SYSTEM_STATE`, `GOVERNANCE_INDEX`, `FEATURE_INDEX`) |

Everything else pending refuses, including other issues' evidence, other
sessions' gates, `.qor/session/current` and the plans directory. Gitignored
paths are invisible to `git status`; they can contribute to the line only
once force-added and committed.

### What it does

- Reads `qor/scripts/ssdf_tagger.py` and `qor/scripts/version_applicability.py`
  from the installed `qor-logic` distribution and refuses unless the version
  is 0.176.1 and each file's SHA-256 equals the digest pinned in the tool.
- Executes exactly the verified tagger bytes. It never imports `qor`, so a
  shadow package, a stale bytecode cache or a pre-loaded module cannot change
  the result.
- Reads the release and non-release class sets from the verified validator
  bytes. A release class or an unknown class is refused. A class is never
  rewritten.
- Resolves the base reference to a commit id (plain reference names only)
  and derives the file list from `git diff --name-only <commit>...HEAD`. A
  git failure or an empty file list is refused. There is no way to pass a
  file list by hand.
- The class adds no practices. The line is the file-derived practices from
  the frozen tagger plus `PS.2.1`.
- Writes nothing. No version bump, tag, CHANGELOG stamp or ledger entry.

### What it trusts

The Python interpreter and its standard library (a planted `hashlib.py` or
`sitecustomize.py` on `PYTHONPATH` would defeat any check written in
Python), the `git` executable and the repository's own git configuration (for
example `core.fsmonitor`), and the in-tree source of the emitter and of
`ssdf_source_binding.py`. A pending edit to either is refused by the binding
itself. The frozen command line that Step 7.4 already runs has the same
interpreter and git exposure. Run it from a clean shell on your own checkout;
`python -I` removes the `PYTHONPATH` exposure.

### Tests

```
python -X pycache_prefix="$(mktemp -d)" -m unittest discover -s tools/governance -p "test_ssdf_governance_emit*.py" -v
```

The tests need the installed frozen qor-logic 0.176.1 and are not run by
repository CI. Importing a module by name reads `__pycache__`, so always pass
a fresh, empty `-X pycache_prefix` (the tests hand the same prefix to every
emitter child they start). `tools/governance/__pycache__/` is gitignored.

### When to retire it

When a supported native emitter accepts the class, or when the installed
qor-logic changes. The pin makes the second case automatic: the tool refuses
until someone re-audits it against the new files.

## append_epoch_entry.py (#467)

Appends the EPOCH entry that opened the verified ledger epoch at boundary
#382. Its header comment is the reference.

## version_applicability_nested.py (#701)

### Why it exists

The audit Version-Applicability Pass names
`version_applicability.validate(plan, '.')`. In frozen 0.176.1 that validator
reads only the root `pyproject.toml`, and raises `FileNotFoundError` here: this
repository's version lives in the nested Node manifest
`FailSafe/extension/package.json`. The same frozen release already parses Node
manifests and computes bump targets; only the manifest location is hard-wired.
This tool returns the verdict the frozen validator would return for one
explicitly named manifest, computed by the frozen functions.

### When to use it

At the audit Version-Applicability Pass for a release-class plan (`hotfix`,
`feature`, `breaking`), in place of the frozen call. Record in the audit report
that this tool was used and why. A `governance` plan does not need it: the
frozen validator answers `version-not-applicable` before reading any manifest.

Fetch tags first, then run it from Git Bash with a fresh bytecode prefix:

```
git fetch --tags origin
python -I -X pycache_prefix="$(mktemp -d)" tools/governance/version_applicability_nested.py \
  --plan .failsafe/governance/plans/plan-<name>.md \
  --manifest FailSafe/extension/package.json --repo-root .
```

All three arguments are required. `--manifest` is a plain repository-relative
path whose file name is `package.json`, `pyproject.toml` or `Cargo.toml`.

### Output and exit codes

One JSON line on stdout with the frozen `VersionVerdict` fields (`ok`,
`classification`, `change_class`, `target`, `current_highest`, `reason`) plus
`manifest`, `blob`, `head`, `plan_sha256`, `tag_count` and `highest_tag`.

| Exit | Meaning |
|---|---|
| 0 | ok: version-not-applicable, or target above the highest `vX.Y.Z` tag |
| 1 | not ok (VETO): the target is not above the highest tag |
| 2 | refused: `REFUSED: <reason>` on stderr, empty stdout, no verdict |

Compare `head` with the audited commit, `plan_sha256` with the audited plan,
and `tag_count` and `highest_tag` with `git ls-remote --tags origin`.

### What it checks

- Reads `qor/scripts/governance_helpers.py`, `version_applicability.py` and
  `version_backends.py` from the installed distribution and refuses unless the
  version is 0.176.1 and each file's SHA-256 equals its pin. It executes only
  the verified `governance_helpers` bytes and reads the class sets and manifest
  patterns from the other two with `ast`. It never imports `qor`.
- The plan must hold exactly one `**change_class**:` line, matched once by the
  frozen header pattern. The class and `plan_sha256` come from one read.
- For a release class: `--repo-root` must be the repository top level; the
  clone must not be shallow; no `refs/replace` or grafts; object format `sha1`.
  `HEAD` is resolved once and the manifest is walked through commit and tree
  objects, each hashed and compared with its id. Directories must be mode
  `40000` and the manifest `100644`.
- The working copy must equal the committed blob byte for byte, or be its exact
  CRLF image when the blob has no CR (`core.autocrlf=true` checkouts). It is
  read directly: no `git diff`, `git status`, filter or hook runs, so index
  flags (`assume-unchanged`, `skip-worktree`) and `core.fsmonitor` cannot hide
  or run anything. Any symbolic link, junction or other reparse point on the
  path is refused.
- The frozen pattern must match exactly once, and that match must equal the
  manifest's canonical root version: the root `version` of `package.json`, or
  `version` in `[project]` (`pyproject.toml`) or `[package]` (`Cargo.toml`).
  Repeated JSON keys, `NaN` or `Infinity`, and unparsable files are refused.
- At least one local tag must parse as `vX.Y.Z`; the target comes from the
  frozen `_compute_new` and must exceed the frozen `_highest_tag`.
- It writes nothing: no bump, tag, CHANGELOG stamp or ledger entry.

### Trust assumptions and limits

Trusted, not pinned: the Python interpreter and its standard library (including
the `json` and `tomllib` grammars), the git executable, the repository's git
configuration for the read-only plumbing calls it makes (`rev-parse`,
`for-each-ref`, `cat-file`, `tag --list`), the directory named by `--repo-root`
and its ancestors, and the completeness of the local tag set. The working-tree
check runs as the operator's own account and is not an isolation boundary: a
process racing it as the same user is out of scope. The verdict is always
computed from the verified blob, never from working-tree bytes.

It refuses some manifests that frozen `validate` would read: a Poetry-only root
`pyproject.toml` (version only under `[tool.poetry]`), a dynamic `[project]`
version, and a Cargo workspace-inherited version. It does not cover the
substantiate Step 7.5 version bump, which still detects only root manifests.

### Tests

```
python -X pycache_prefix="$(mktemp -d)" -m unittest discover -s tools/governance -p "test_*nested*.py" -v
```

They need the installed frozen 0.176.1 and are local evidence, not run by
repository CI. The leaf-link test skips where the host cannot create a file
symbolic link (Windows without Developer Mode or elevation).

### Retirement

Retire this tool when frozen Qor-logic is unfrozen and its validator reads a
named manifest, or when this repository gains a root manifest the frozen
validator reads. The pins make an upgrade automatic: the tool refuses until it
is re-audited against the new files.
