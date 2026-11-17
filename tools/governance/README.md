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

```
python tools/governance/ssdf_governance_emit.py --change-class governance --base-ref origin/main --repo-root .
```

It prints the line and exits 0, or prints `REFUSED: ...` to stderr and
exits 2. Paste the line into the seal entry and state in that entry that the
line came from this tool and why. For `hotfix`, `feature` and `breaking`,
keep using `qor-logic scripts ssdf_tagger`; this tool refuses them.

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

The Python interpreter and its module search path (a planted `hashlib.py` or
`sitecustomize.py` on `PYTHONPATH` would defeat any check written in
Python), and the `git` executable and the repository's own git configuration.
The frozen command line that Step 7.4 already runs has the same exposure.
Run it from a clean shell on your own checkout; `python -I` removes the
`PYTHONPATH` exposure.

### Tests

```
python -m unittest discover -s tools/governance -p "test_ssdf_governance_emit.py" -v
```

The tests need the installed frozen qor-logic 0.176.1 and are not run by
repository CI. Set `PYTHONDONTWRITEBYTECODE=1`, or remove
`tools/governance/__pycache__/` afterwards.

### When to retire it

When a supported native emitter accepts the class, or when the installed
qor-logic changes. The pin makes the second case automatic: the tool refuses
until someone re-audits it against the new files.

## append_epoch_entry.py (#467)

Appends the EPOCH entry that opened the verified ledger epoch at boundary
#382. Its header comment is the reference.
