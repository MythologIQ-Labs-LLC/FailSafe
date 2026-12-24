# Implementation: the corrupt-copy backup never creates a file through a planted link on Windows (#528, RiskStore T19 (b))

- Plan: `.failsafe/governance/plans/plan-528-t19b-dangling-symlink.md` iteration 2, sha256 2ac6e3e5961dbac9713e453bd8876dadfdd579c4c0152179b4bc8d5bb1aa0787, audited PASS (`AUDIT-PLAN-iter2.md`, ledger #1300). Session `2026-12-23T2214-6ed85b`. Written by an AI Specialist; no person reviewed this implementation. Not sealed, pushed or merged.
- Intent lock captured before any code was written (`intent_lock capture`, bound head 0c4c0761). `verdict_reconcile` on `.agent/staging/AUDIT_REPORT.md` gave one finding, `report-unreadable: no **Target** line`: the report has a Target line, but a comma follows the closing backtick, and `verdict_dialect.TARGET_RE` accepts only whitespace there (the same report-format mismatch disclosed in `issue-463/IMPLEMENTATION-PR2-iter23-C1.md`). The hash-bound report was not edited. A scratch copy with only that comma replaced by a space gave 0 findings with `--plan-digest 2ac6e3e5...`.

## Commits

- c2fae477 `test(#528 T19 (b))`: new `FailSafe/extension/src/test/shared/risk-store/riskDocument.copy.test.ts` (U1 to U7, 160 lines) and the red run `red-U1-U7-T19b-baseline.txt`. No product change.
- 796c8ad5 `fix(#528 T19 (b))`: `writeFresh` in `FailSafe/extension/src/shared/risk-store/riskDocument.ts` gains `if (exists(full)) return false;` as its first statement, and its one-line docstring becomes `Write bytes into a brand-new file: no entry may hold the name, and handle and name must agree.` Green run `green-U1-U7-RiskStore.txt`.
- a47339ea `docs(#528 T19 (b))`: FEATURE_INDEX FX972 (test column gains the new file; one note sentence) and one CHANGELOG line under `[Unreleased]` / `### Fixed` naming symbolic links and directory junctions. No version change.

## Red run (Phase 1, at c2fae477, no product change)

Windows 11, Node v24.19.0, Developer Mode on (symlinks allowed), fresh `npx tsc -p ./`.

- `riskDocument.copy.test.js`: 3 passing, 4 failing. Failing: U1 (`the link target outside was created`), U3 (`created aaaaaaaaaaaa.txt`), U4 (`draw 1 was opened`), U7 (`the junction target outside was created`). Passing: U2, U5, U6.
- `RiskStore.test.js`: 34 passing, 1 failing: T19 (b), at the `absent.txt` assertion (`true !== false`).
- This is exactly the red set of the plan's D4 (U1, U3, U4, U7 and T19 (b)) and matches the Judge's prototype (`judge2-proto-tests-0debfad1.out.txt`).

## Green run (Phase 2, at 796c8ad5)

- `riskDocument.copy.test.js`: 7 passing, 0 failing.
- `RiskStore.test.js`: 35 passing, 0 failing; T19 (a), (b), (c), (d) all pass (LD6 holds).

## Validation (at a47339ea)

- `npm run build:package`: exit 0.
- `npx eslint src/shared/risk-store src/test/shared/risk-store --ext ts`: no finding. `npm run lint`: exit 0, 0 errors, 145 warnings, none in the touched files.
- `npm run test:runner-coverage`: PASS, 841 test files, all claimed (623 vscode-test).
- `npm run test:node` (Git Bash): 1679 tests, 1667 pass, 0 fail, 12 skipped. None of the known unrelated failures appeared.
- `npm test` (PowerShell, once): exit 0; main run 6596 passing, 33 pending, 0 failing, census 623/623; architecture-index configuration 21 passing, census 6/6. U1 to U7 and T19 (b) pass in the extension host.

## Section 4 Razor

- `riskDocument.ts`: 249 to 250 lines (limit 250, no margin); `writeFresh` 25 to 26 lines (limit 40); nesting unchanged; no nested ternary.
- `riskDocument.copy.test.ts`: 160 lines; test bodies 6 to 20 lines; helpers (`patch`, `symlinkOrSkip`, `draws`, `absent`) shared at the top; no nested ternary.
- Step 9.5: one refinement, made before the red commit: U5 uses the shared `symlinkOrSkip` for its privilege probe instead of an inline copy. No other justified refinement.

## Disclosures

- Symlink tests skip on EPERM and append `[skipped: EPERM, no symlink privilege on this host]` to the test title; on this host none skipped. U7 never skips.
- U5 makes a probe symlink inside the fixture's `outside/` folder to learn whether symlinks are allowed before planting from the open seam.
- The residual window of LD3 stays open on Windows, as the plan accepts; U5 pins it (target exists with size 0 on Windows).
- Not run here: POSIX hosts, a host without symlink privilege, hosted CI. Sibling creation sites are out of scope and were not touched. Logs are redacted (`<WT>`, `<TEMP>`, `<HOME>`, `<USER>`).
