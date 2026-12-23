# Plan audit: release-709-463, iteration 2

- **Tribunal Date**: 2026-12-23T02:34Z
- **Target**: `.failsafe/governance/plans/plan-release-709-463.md`
- **Target sha256**: 6e39285ad49db5e42cc5ceba13a0479518d987899fb381769c4612cd38517c90
- **Patch**: `/tmp/lanes/release-709-463/iter2/full.patch`
- **Patch sha256**: d2a1520f01e7334864987dd42505a0a8a96625dc5692de52662d0bd9165116fc (equals D4 of the plan)
- **Baseline**: main@fad6546e (git diff to 1aa2466f is empty)
- **Risk Grade**: L2 (agreed)
- **Auditor**: a fresh-context AI subagent that wrote none of the plan and not the first audit; no person reviewed it
- **Human oversight**: none

## VERDICT: VETO

One binding finding, in one changelog line. Everything else in the patch passed.

## Summary

The release check, its tests, the skill text, the backlog item and the index row do what the plan says and
held against every attack. F1 to F6 and F8 of iteration 1 are closed. F7 is not closed at its cause: the
revised text now divides the dependency updates into "Updates with security fixes" and the rest, and puts
@hono/node-server 2.1.8 in the rest, although that update contains four security fixes.

## Binding finding

**G1 (medium, blocks; F7 not closed). The changelog files a security update as an ordinary one.**
Both changelogs list ws, cross-spawn, hono and glob under "Updates with security fixes" and then, as a
separate entry, "@hono/node-server 2.1.8." FailSafe goes from 2.1.5 (tag v6.0.13) to 2.1.8. The release
notes quoted in pull request 670 name four advisories in that range: 2.1.6 fixes GHSA-jpvv-r467-5p4w
(affects all requests), GHSA-7v5p-43qr-wch5 and GHSA-qv5m-9pm6-hqp3; 2.1.7 fixes GHSA-fj57-4f93-cfw6. The
merged pull request 684 is the replacement for 670 and names "merging security fixes" as its ground.
A reader of the release notes is told the opposite, so D1 ("every sentence holds") is not met.
The first audit did not name this package; its finding was that security updates were not marked.
Smallest fix, in both files: move it into the first entry as "@hono/node-server 2.1.8
(GHSA-jpvv-r467-5p4w, GHSA-7v5p-43qr-wch5, GHSA-qv5m-9pm6-hqp3, GHSA-fj57-4f93-cfw6)" and drop the second
entry. The plan's text, its F7 line and its entry count (Dependencies 2 becomes 1) follow.

## Earlier findings, attacked again

- F1 closed: no `.claude` or `.gemini` file in the patch; both are byte for byte the frozen payload. Only the
  `.agents` copy changes.
- F2 closed: `--bump` leaves the lock byte for byte; #709 (2026-12-06T00:10Z) is quoted correctly.
- F3 closed: reproduced again on the compiled class; the entry and the backlog item describe it correctly,
  and the four named texts do promise more.
- F4 closed: Qor-logic runs only through the embedded spawner; Bicameral, AGT and the adapter use the host's pip.
- F5, F6 closed: the block has no condition; 6.0.14 accepted, 6.1.0 and 7.0.0 refused, no key file in the source.
- F7 open, see G1. F8 closed: no licence change in the patch.

## Checks run

- Patch applies cleanly; exactly the eight files of the plan. tsc: 0.
- New tests: 0 of 4 on today's code, 4 of 4 with the patch. releaseGate and releasePdf: pass, one existing
  skip. release-gate.test.ts: 11 of 11. src/test/docs: 145 of 145.
- Eight mutations repeated in my own copy: each fails at least one new test.
- Old eight checks: identical in 260 cases. repro-709: five wrong passes today, all refused with the patch.
- `--preflight` on the real tree: exit 0. `--tag` in a scratch repository: refused with one stale field,
  tags when aligned. BOM and array locks are refused.
- The npm command, offline with an empty cache on copies of the real files: exactly two lines change.
- Limits: 181 lines, longest function 22, no nested ternary.
- eslint: seven require warnings in the new test. release-gate.cjs gives a parser error because the
  TypeScript project does not include it; the same on today's file.
- Plan lints (status, test, enumeration, grep, feature): nothing reported.
- Changelogs: `[Unreleased]` is identical in both files. Renamed to `[6.1.0]`, `sectionsFor` accepts it with
  3, 7, 1, 2, 2 and 3 entries, and still reads `[6.0.13]`.
- Every new sentence read against the code and the pull requests 671, 684, 706, 736, 740, 742, 749, 751,
  753 to 756. 97 neighbouring node tests and 26 Delivery tests pass.

## Non-binding findings

- **N1**: "a review note you are typing stays when the page refreshes" can be read as a browser reload. The
  draft is only in memory, so a reload loses it. Better: "when the view updates itself".
- **N2**: the lists for hono and cross-spawn are not complete (pull requests 671 and 751 also name
  GHSA-h25j-2p75-qj33, GHSA-74fm-fwc7-3fwp and GHSA-m6qr-m48x-3xhh), and ws has no number (GHSA-37g9 in 756). Add
  them, or write "among others".
- **N3**: outside this plan, not caused by it: an installed Voice Pack is never served. The `/vendor` mount is
  decided in the ConsoleServer constructor, before `wireVoicePack` sets the path. Seen in the Console test
  harness too. The changelog does not claim otherwise. Worth a backlog item before a first signed pack.

## Conditions for the implementation

- Only the Dependencies text (and N1, N2 if wanted) changes. The code, tests, skill text, backlog item and
  index row passed as they are in this patch; if their bytes stay the same, the next audit need not repeat them.
- Both `[Unreleased]` sections stay identical and keep one heading of each kind.
- Ledger entries and the B-NEW number are settled at integration.

## Not run

The full test suites, any packaging, any Windows run, any real runtime build, an installed VS Code host. No
package was downloaded; pull request and issue texts were read on GitHub. Whether @hono/node-server ends up in
the shipped bundle was not checked; the changelog makes no claim about it.

## Disposition

Back to the author for iteration 3, a text change to one line in two files.
