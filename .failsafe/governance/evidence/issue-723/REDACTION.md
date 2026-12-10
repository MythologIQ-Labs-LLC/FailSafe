# REDACTION - #723 unpushed implementation history (seal VETO #1064, S1)

**Session**: `2026-12-03T1651-b6fe26`
**Trigger**: SUBSTANTIATE VETO, ledger Entry #1064, report `SEAL-VETO.md` finding S1. Commit 11a57587 added `implement/red-phase1-isolation.txt` with lines 21, 47, 65 and 83 holding Node stack frames that named the implementer's absolute local worktree path.
**Scope**: only the two unpushed commits after the merge. The merge fc71abc3 and everything before it are unchanged. Nothing was pushed before or after.

## What changed

The four stack-frame paths in `.failsafe/governance/evidence/issue-723/implement/red-phase1-isolation.txt` now read `FailSafe/extension/src/test/shared/publicationBaselineIsolation.test.cjs:<line>:<col>` (repository-relative, forward slashes). No other byte changed. The file's sha256 (LF) went from 39e2fd17b4db148cf240babd25773d12c7772af1cc4770e3e5831f8a7858d9d4 to 7c62c1179c494a8bf5a4122ad72ae1ab008792fe5df165ce38166a8d8cdf77f9.

## Commit map

| Old commit | New commit | Old tree | New tree | Difference |
|---|---|---|---|---|
| 11a5758752962f4b0ab825231e18577a1ab2350b | 47bee2e90b7046fd3633357136ea8cefd9690c01 | 85bcb280 | f78fc6a5 | the four lines above |
| 20212e6bceb3023ee95d6df854fcea38331cc331 | 60955edf6af9bd5f70710c32dff10bee4875c738 | c3d6cb86 | cb8a9004 | the four lines above (inherited) |

Both new commits keep the parent chain (47bee2e9's parent is fc71abc3), the commit messages and the author dates. The diff 20212e6b introduces over 11a57587 is byte-identical to the diff 60955edf introduces over 47bee2e9 (both sha256 67555f30...).

## Ledger and records

No ledger entry is re-chained. Ledger #1063's content hash is the sha256 of `IMPLEMENTATION.md`, and `IMPLEMENTATION.md` embeds no hash of any redacted evidence file, so it, #1063 (content e6a165b4..., chain 302db9a8...) and the implement gate are byte-identical. They name commits 11a57587 (and, in #1064 and `SEAL-VETO.md`, 20212e6b) as at the time they were written; read those names through the table above. Ledger #1064 (the Judge's VETO, previous 302db9a8..., chain 7ab0df8035fcca06fdded87eab6cffa253c42362ba524cc25623b70d58e03e81), Shadow Genome #386, `SEAL-VETO.md` and the substantiate gate files are committed unchanged.

## Boundary claim addendum

The implementer's report claimed no publication-boundary result. The brief's figure ("repo-wide 698") was main's figure, not HEAD's. Measured through `qor.scripts.publication_boundary_lint.collect_findings` on `git archive` trees (totals and per-file counts, never the 200-line CLI listing), structural scope (no operator terms file on this host):

| Tree | Findings |
|---|---|
| main ad94b9dd | 698 |
| old head 20212e6b | 733 (698 + 4 absolute local paths + 31 foreign repository URL shapes) |
| new head 60955edf | 729 (698 + 31) |

The 31 are fictional fixture names (`acme/repo`, `acme/repo.git`, `o/r.git`) in the plan, its preserved iterations, the audit report and the red-run logs; the Judge ruled them non-blocking. No finding present on main is missing at HEAD, and the four absolute-path findings are gone.
