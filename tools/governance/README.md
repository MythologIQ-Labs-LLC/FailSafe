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
