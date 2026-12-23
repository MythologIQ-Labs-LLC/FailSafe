# AUDIT REPORT: plan-release-709-463, iteration 3

**Tribunal Date**: 2026-12-23T02:51Z (UTC)
**Target**: .failsafe/governance/plans/plan-release-709-463.md (sha256 0266bbac7aef8a0f4d30d3fb5cc481aba4ae00f5233c828e951904e136850c95)
**Patch**: /tmp/lanes/release-709-463/iter3/full.patch (sha256 58aa3e8d397080bc8d03e2d9a0dd1cd4c423c3d4923c8d5acad350d8a977c559, equal to D4 of the plan)
**Baseline**: fad6546e
**Risk Grade**: L2
**Auditor**: a fresh-context AI subagent; it wrote none of the plan or the patch. No person reviewed this report.
**Human oversight**: none in this audit. Merge and release remain the owner's.

## VERDICT: PASS

## Summary

The blocking finding G1 is closed: @hono/node-server 2.1.8 now stands with the security updates and its four advisories. All 16 advisory numbers in the changelog have a source, the versions match both lock files, and the reason for leaving one out is right. The new backlog item about the Voice Pack describes the fault as it is. Scope of this audit: the difference from iteration 2, the earlier findings, a clean apply, compile and the lane's tests.

## Checks run (own copies, /tmp/judge/release-709-463-i3)

- Difference computed from the two applied trees: both changelogs and docs/BACKLOG.md only. The release check, its tests, the skill text, the index row and the first backlog item are byte-identical to iteration 2.
- `git apply --index --whitespace=error-all` on fad6546e: clean, 8 files. tsc: 0. `git diff --check`: clean. Both Unreleased sections are equal; renamed to 6.1.0 the release notes parser reads 3, 7, 1, 2, 1 and 3 entries, as the plan says.
- New tests: 4 of 4 with the patch, 0 of 4 on today's script. All release*.test.cjs: 110 pass, 1 skipped, 0 fail. release-gate.test.ts 11 of 11. src/test/docs 145 of 145. `--preflight` passes on the tree. Plan lints exit 0.

## Advisory numbers

Runtime packages that differ between the lock file of tag v6.0.13 and today's:

| Package | v6.0.13 | today | Numbers in the changelog | Source |
|---|---|---|---|---|
| ws | 8.21.0 | 8.23.4 | 5 | evidence/issue-695-ws: ranges >= 8.0.0 and below 8.23.0, 8.23.2 or 8.23.4 |
| cross-spawn | 7.0.6 | 7.1.2 | 3 | pull request 751 (7.1.0 and 7.1.1, Windows only) |
| hono | 4.13.13 | 4.13.18 | 3 | pull request 671 |
| @hono/node-server | 2.1.5 | 2.1.8 | 4 | pull request 670 (2.1.6 and 2.1.7), merged as 684 |
| glob | 14.0.2 | 14.0.6 | 1 | pull request 749 |
| minimatch | 11.0.5 | 11.0.10 | not listed | see N1 |

- "command and argument injection on Windows": TRUE for the three cross-spawn numbers.
- GHSA-h25j-2p75-qj33 left out: RIGHT. Pull request 671 limits it to 4.13.16 and 4.13.17. I also compared the published hono files as data, without running them: 4.13.13 has the old mount code, and the code that the advisory is about (createMountedRequest) is in 4.13.16. A user of 6.0.13 never had that fault.
- The three hono numbers that are listed do concern 4.13.13: its serveStatic, body limit and validator code is the unfixed one.

## The Voice Pack item (B-NEW2)

Every sentence holds. setupAllRoutes reads the path once, at ConsoleServer.ts:174 in the constructor, while the field is null (line 132); wireVoicePack runs later (bootstrapServers.ts:250); setVoicePackPath only stores the value. I ran the author's reproduction on my build: after activation and after an install the path is set and the pack's own file gives 404; with the routes set up afterwards it gives 200 from the pack. .vscodeignore lines 89 and 90 leave the piper and whisper files out of the package. The repository's own copies answer in a development folder. B287 is the open item for the first signed pack.

"a review note you are typing stays when the view updates itself": TRUE, and no longer readable as a browser reload.

## Earlier findings

G1 closed, so F7 is closed. N1, N2 and N3 done.

## Findings

None that block.

- N1 (LOW, does not block): minimatch 11.0.5 -> 11.0.10 is not in the changelog. The bundled glob keeps its own copy of minimatch 11.0.5 (pull request 756), so the lock change reaches no user. The plan leaves the wording to the owner; that is the right place for it.
- N2 (LOW, does not block): the comment above wireVoicePack in bootstrapServers.ts (lines 244 to 248) still says that the mount picks up the pack. Correct it together with the fix of B-NEW2.

## Conditions for the implementation

- Apply the patch unchanged, apart from numbering B-NEW and B-NEW2 and merging changelog, index and backlog lines. The theme-601 patch also uses the name B-NEW2, for another item; number them apart.
- Both Unreleased sections stay identical, with one heading of each kind, after the merge with the other lanes.
- Ledger entries at integration. Hosted Full Test Suite green on the final head.

## Not run

The full test suites, any packaging, Windows, an installed VS Code, a real signed pack. The advisory pages themselves were not reachable from here; the numbers were checked against the pull requests and the repository's evidence. Three published hono packages were fetched into an empty folder and only read.

## Disposition

PASS. The plan may go to implementation with exactly this patch.
