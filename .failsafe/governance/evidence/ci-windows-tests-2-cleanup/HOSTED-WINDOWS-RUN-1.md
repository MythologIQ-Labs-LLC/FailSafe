# First hosted Windows run

Pull request #767, head d7330062, workflow "Cross-platform compile", run 51267057034, job "Compile and lint (windows-latest)", 2026-12-23, 06:34 to 06:40 UTC. Node 22.

| Step | Result |
|---|---|
| Risk register lock tests on Windows | passed: 24 passing, 1 pending (`B224-7` skips itself on Windows) |
| files without a receipt | passed: 19 of 19, 0 skipped |
| restore | passed: 28 of 28, 0 skipped |
| links, reading | failed: all 54 rows pass, 0 skipped; the `after` hook ends with ENOTEMPTY at `c30\desk\ws` |
| links, writing | failed: all 88 rows pass, 0 skipped; the `after` hook ends with ENOTEMPTY at `c118\desk\ws` |

Both files ran to their end, so the crash under Node 22 that issue-592 recorded is gone. The two failures are the deletion of the tests' own temp folder. No row found a fault in the product.
