# Plan audit: release-709-463, iteration 1

- **Tribunal Date**: 2026-12-23T01:50Z
- **Target**: `.failsafe/governance/plans/plan-release-709-463.md`
- **Target sha256**: 9e3b938f591f455d3e5cd009c47d216bd7de95d83b851292ba816046f867727f
- **Baseline**: main@fad6546e; experiments on 1aa2466f (git diff between the two is empty)
- **Risk Grade**: L2 (agreed)
- **Auditor**: a fresh-context AI subagent that wrote none of the plan; no person reviewed it
- **Human oversight**: none

## VERDICT: VETO

- Phase 1 (release check and bump): VETO. The code design passed every attack. F1 and F2 block.
- Phase 3 (changelogs): VETO. F3 to F7 block. All are text fixes.
- Phase 2 (runtime licences): VETO, not ready. F8. Judged separately; nothing was downloaded.
- Phases 1 and 3 can stand alone. They share no file with Phase 2 except FEATURE_INDEX (FX1013), which
  must then stay out. No Phase 3 entry claims a Phase 2 result.

## Summary

Both faults are real. The new check only adds a refusal: the eight old checks are unchanged and all nine
must pass, so nothing refused before can pass now. The plan fails on its edit to a frozen skill copy, on
an instruction in #709 that it does not quote, and on changelog entries that say more than the code does.

## Callers of release-gate.cjs

- package.json scripts `release:preflight`, `release:bump`, `release:tag`
- tools/release-commit-msg.sh (`--preflight`, on `[RELEASE]` commits)
- tests release-gate.test.ts and releaseGate.test.cjs
- instructions in .agents, .claude and .gemini `qor-repo-release`
- No workflow calls it. release.yml "Release metadata preflight" and prepush-validate.ps1 run
  `validate-vsix.cjs --source-only`. voice-pack-candidate.yml uses a different file,
  voice-publisher-release-gate.cjs. So no workflow state can be newly refused, and CI does not get the
  lock check either.

## Checks run

- repro-709 on today's code: all five stale, broken or missing locks wrongly pass; `--bump`
  leaves the lock at 6.0.13. On the prototype all cases are as wanted.
- diff-preflight: identical in 260 cases. `--preflight` with the prototype on the real tree: exit 0.
- Five new tests: 0 of 5 pass today, 5 of 5 on the prototype. releaseGate, releasePdf: pass (one existing
  skip). release-gate.test.ts: fails without the planned fixture lock, 11 of 11 with it. tsc: 0.
- `--bump` on copies of the real files: one line changes in package.json, two in the lock.
- `--bump` attacks: lock ahead, inner field stale, hand-raised manifest, lock version 1 and 2, CRLF, BOM,
  merge conflict text, array lock, no versions, prerelease, bad level. Each either aligns all three fields
  or refuses with both files untouched. Second write fails: the check reports it, and a second `--bump`
  gives 6.1.0, not 6.2.0. Lock-first order is right.
- Limits: 186 lines, longest function 22 lines, no nested ternary.
- Plan lints: status, test, enumeration, grep and feature lints report nothing.
- Phase 2 synthetic tests: 0 of 4 today; 41 of 41 with the prototype (4 new, 37 existing).
- Changelog entries read against the code and pull requests 671, 682, 684, 706, 736, 740, 742, 749, 751,
  753 to 756, and parsed with `sectionsFor`.

## Binding findings

**F1 (high, Phase 1). LD4 edits a frozen skill copy.** `.claude/skills/qor-repo-release/SKILL.md` is byte
for byte the frozen Qor-logic 0.176.1 payload (sha256 32361ed3...). The body of #709 says "No edits to
frozen Qor-logic or the installed package", and the plans for #699 and #701 exclude "any vendored qor-*
skill". I found no single repository-wide rule file; this is the recorded practice. The edit would also do
nothing: that `git add` line fails with exit 128 from the repository root (no `./package.json`) and from
the extension folder (no `docs/BACKLOG.md`). `.gemini/commands/qor-repo-release.toml` is a third copy, also
identical to the payload, and the plan does not mention it. The `.agents` copy differs from the payload and
has FailSafe's own paths, so that edit is allowed.
Fix: drop the `.claude` edit, name all three copies and why only `.agents` changes. Let `--bump` print both
file names to commit, and state the limit in N1.

**F2 (medium, Phase 1). A contrary instruction is not quoted.** #709, 2026-12-06T00:10Z, posted from the
owner's account: "Do not silently add lockfile writes to --bump", and "Govern actual bump transaction and
tag separately". LD2 only says that the candidate "left `--bump` alone".
Fix: quote both and say why an open, tested change meets them and does not replace the governed bump; or
leave the lock writes out.

**F3 (high, Phase 3). The backup entry is false in a case that loses files.** Backups cover only files
listed in an install receipt. Reproduced with the compiled installer class and the repository's own
fixtures: an own edited `qor-plan/SKILL.md` without a receipt is overwritten, the install reports success,
and no backup folder exists. With a receipt a backup is made.
Fix: "backs up the skill files that an earlier Qor-logic install recorded. Skill files without such a record
are replaced without a backup." Report the behaviour itself as a separate issue.

**F4 (high, Phase 3). "It no longer uses a Python, pip or Qor-logic installed on your machine" is false for
FailSafe as a whole.** The Bicameral install runs `pip install`, and AdapterService runs host python and
pip. The entry also omits a visible change: the runtime's launcher folder is put first on PATH in VS Code
terminals, so `qor-logic` there is now the bundled one.
Fix: limit the sentence to running Qor-logic, and add the PATH change.

**F5 (high, Phase 3). The runtime block entry is a promise.** `runtimeReleaseBlock` refuses every package
with the runtime, without any condition. Signing alone does not end it; its own header asks for signing,
signed-file verification and the eight-target qualification gate.
Fix: "The release pipeline refuses every package that contains the bundled runtime. Signing, a check of the
signed files and the qualification of all eight platforms have to be added before that changes (#463)."

**F6 (high, Phase 3). The Voice Pack limitation is incomplete.** (a) `requirePublisherPinForRelease`
refuses version 6.1.0 and later while the publisher key is missing (run: 6.0.14 accepted, 6.1.0 refused).
That is a second release block and the entry is silent on it. (b) A key in the repository does not help an
installed version: the key must be inside the installed FailSafe version, and the pack must be published
for that same version.
Fix: say both. In "Left open", name the missing key as a block of the 6.1.0 release.

**F7 (medium, Phase 3). Only ws is marked as a security fix.** cross-spawn 7.1.1 fixes a Windows command
injection (GHSA-w3gc-668g-rf8f, high), hono 4.13.18 fixes GHSA-92p4-j3wq-jmqx and GHSA-39q9-qp46-w8xg, and
the glob update includes GHSA-qxr8-q827-836c, all per the merged pull requests.
Fix: mark them too, without claiming that FailSafe was exploitable.

**F8 (high, Phase 2). Not ready.** Two digests are unknown, `distlib.licenseMember` is unproven for 0.4.4,
and the download is not approved. The plan asks for the lane lead's go-ahead; the approval is the owner's.
Fix: move Phase 2 to its own plan or keep it on hold, and name the owner. Its order of proof (reproduce
today's digests first, then compare exact differences) is sound.

## Non-binding findings

- **N1**: the check reads the working folder, not the commit. Reproduced: bump, commit only package.json,
  `--tag` still tags a commit with the old lock. The commit hook has the same limit. Not new, but D1 should
  say it.
- **N2**: "keeps or puts back the previous pack": if putting back fails, the pack stays under a backup name
  and the message says so. Better: "or tells you where it is".
- **N3**: `THIRD_PARTY_NOTICES.md` already says each licence text ships. That stays untrue if Phase 2 waits.
- **N4**: glob ships minimatch 11.0.5 with a maintainer advisory (#756). Leaving it out of the changelog is
  an owner decision; list it under "Left open".
- **N5**: leaving #682 out is acceptable; I did not check every consumer.

Entries found true: embedded runtime on eight targets (run 46471074706, 13 of 13 steps on each), files
checked before use, Console states, Voice Pack signature and downgrade refusal, uninstall refusal, Shadow
Genome, #703, #502 packaging, Node 22, dependency versions.

## Conditions for the implementation

- Merge the new Fixed entries into the existing `### Fixed`. A second heading makes the release notes
  parser refuse the section (reproduced); one merged heading parses.
- Both `[Unreleased]` sections stay identical.
- Without Phase 2: no FX1013 change, no edit to runtime-lock.json, build-runtime.cjs or the notices file,
  and #463 keeps the licence gap.
- Ledger entries are written at integration.

## Not run

The full test suites, any packaging, any Windows run, any download, any real runtime build, the CPython
licence texts, an installed VS Code host.

## Disposition

Back to the author for iteration 2. F1 to F7 are small. If Phase 2 stays in the plan it needs its own hold,
so that a PASS for Phases 1 and 3 cannot be read as one for Phase 2.
