# Three changes on one branch

Branch `fix/skill-backup-voice-pack-seal`, on main 63becf21 (PR #764). One pull request instead of three, so that the hosted checks run once.

- Three changes were planned, tried and audited side by side: B417 with #468, B418 with B419, and #709. The first audit refused each plan, the second passed each. No product file on this branch was changed before its plan had a PASS.
- Each change has its own commit and can be reverted alone. They share only both changelogs, the backlog and the feature index. New backlog items: B424, B425.
- Tests on Linux with Node 22: all 149 `.test.cjs` files were run, and the only failures are the four that also fail on main because they need PowerShell or a built bundle. All 628 `.test.ts` files were run outside VS Code: no failure that main does not have. The new setting test needs a stand-in for VS Code that knows configuration events; with it, 29 of 29.
- Not run before the pull request: the hosted Full Test Suite with a real VS Code, Windows, macOS, a packaged extension.
