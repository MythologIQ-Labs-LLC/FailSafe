# Eight changes on one branch

Branch `fix/610-blocker-batch`, on main a614fbbf (PR #763). One pull request instead of eight, so that the hosted checks run once.

- Eight changes were planned, tried and audited side by side, each on its own: #528, B257, #471 with #470, #473, #478 with #477, #465 with #464, #709 and #601. 13 audits refused a plan and 8 passed. No product file on this branch was changed before its plan had a PASS.
- Each change has its own commit (B257 has two), so one can be reverted alone. The changes share four lists only: both changelogs, the backlog and the feature index. New backlog items got the numbers B403 to B423.
- Tests on Linux with Node 22: of 625 `.test.ts` files, 588 pass outside VS Code. The other 37 are not from this branch: 35 give the same counts on main, `DeliveryRoute` ran out of time under load and passes with more time, and the auditor found the same three failing rows of `deliveryReview` on main. Most need a real VS Code, IPv6 or a newer git. All 147 `.test.cjs` files were run: 1,529 tests pass, 112 are skipped, and the 4 failures need PowerShell or a built bundle.
- Not run before the pull request: the hosted Full Test Suite with a real VS Code, Windows, macOS, a packaged extension.
- Not in this branch: the licence files for the embedded runtime (#463), the batching guard of #528 and the tracker request cost of #244.
