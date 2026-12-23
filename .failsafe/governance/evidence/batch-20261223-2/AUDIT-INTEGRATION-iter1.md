# AUDIT REPORT: FailSafe batch 2 integration, iteration 1

**Tribunal Date**: 2026-12-23T05:04Z (UTC)
**Target**: local branch `fix/skill-backup-voice-pack-seal`, commit `92a94ad899e6c9e8bfd10f01aaf53273c9a372bc`, tree `8a27f5d73009e230d2e35914d319c3599e9d08cc`
**Baseline**: `63becf21` (origin/main), same tree as `9736a2cc`, on which the patches were made
**Risk Grade**: L3 (the highest grade of the three lanes)
**Auditor**: a fresh-context AI subagent that wrote none of the plans, patches or the integration. No person reviewed this audit.
**Human oversight**: none in this audit. Merge and release remain the owner's.
**Scope**: the integration, and the text commit `92a94ad8`, which no audit had seen. The three changes themselves were audited before and were not audited again.

## VERDICT: PASS

## Summary

The branch holds the three audited patches, their three plans and one commit of text corrections, and nothing else. The shared lists are a true union. Every sentence of `92a94ad8` was checked against the code, most of them by running it, and holds. The new tests of all three lanes pass together. Nothing private was found. Five small notes, none blocks.

## 1. Files against the audited patches (bytes.py)

- The three patches and the three plans on the branch have the sha256 that their audit reports name.
- Each patch was applied alone to the baseline. 48 files change on the branch: 45 from the patches, and the three plans. No patched file is missing.
- 34 files are byte for byte equal to their patch, file modes included. All product, script and test files are among them.
- 6 files equal their patch at `cef37341` and differ only by `92a94ad8`: `qor-logic-consumer.md`, `RELEASE_INTEGRATION_PATH.md` and four wiki pages (Configuration-Reference, Ledger-Checkpoints-and-Integrity, Sentinel-Enforcement-Engine, Skills-System).
- 5 files are shared lists: both changelogs, extension README, BACKLOG, FEATURE_INDEX.

## 2. Shared lists (union.py, idx.py, cites.py, bare.py)

- At `cef37341` the added and removed lines of each list are exactly the sum of the lanes. The only difference: the two B-NEW lines became B424 (choose among backups) and B425 (order of `sentinel.yaml` and the user's setting).
- Both `[Unreleased]` sections are equal. `git diff --check` is clean.
- BACKLOG: no duplicate number, no placeholder, B424 and B425 defined once each. B417, B418 and B419 are closed; B420 no longer names B419.
- FEATURE_INDEX counted: 842 rows, 842 ids, 783 verified, 40 n/a, 16 removed, 2 partial, 1 superseded. The header says the same; 93.0 and 2.3 percent are right.
- Citations: all cited BACKLOG lines are at or above line 840, before the first inserted line (842), so none moved. B371 (`ConfigManager.ts:82`) and the README rows (`ConfigManager.ts:66`, `SentinelDaemon.ts:223-238`, `HubSnapshotService.ts:144-147`) point at the right code. Eleven quoted citations moved off by one line (N2).

## 3. The sentences of `92a94ad8`

| Sentence | Result |
|---|---|
| "when the file could be read" (changelogs, README, three wiki pages) | true: `VerdictEngine.computeArtifactHash` hashes only content the caller has read; see N4 |
| B425: a `.vscode/settings.json` can do the same, no `scope` | true: `package.json` declares no `scope` for `ragEnabled` |
| Contract: no backup when neither a listed nor a replaced skill file is found, even when a receipt is replaced | true, run (wiki.cjs): receipt only gives no plan; a listed retired skill gives a backup of two files |
| Skills-System: link, more than 2,048 files, 8 MiB, 128 MiB; a size limit names the file | true, run: a link is refused, 2,048 files pass and 2,049 do not, both size refusals carry the path |
| Rehearsal with simulated clocks and gate files | true: the rehearsal script sets the clock by variable; its audit and gates were made up for it |
| Step 1: `git fetch --tags origin` | true: the version tool reads only local tags and names this command itself |
| Step 7: append the release entries again after those of `main` | right for this ledger; a second seal of the same version is what the check reads (tested) |
| Checks need `npm ci` and `npm run compile` | true, run: without `out/` exactly three governance test files fail with `test failed`; after compile all pass |
| `seal_stage` adds `.qor/intent-lock/`, which is no governance path | true: the frozen script force-adds three files there; the path is not in `AFTER_SEAL` |
| `--sealed` accepts a records-only merge after a break-glass push of R | true, run (bg.cjs): R itself is refused by `--sealed` and `--tag`, the later merge gets `[PASS] HEAD is the merge commit of the sealed release` |

This closes N2 to N5 and N7 of the seal audit, N1, N2 and N5 of the voice audit, and N1 and N3 of the skills audit. N1 of the seal audit is disclosed, not fixed, as that audit allowed.

## 4. Compile and tests in the merged tree

- `npm run compile`: clean. `eslint` on the changed .ts files: 0 errors, 25 warnings.
- `node --test` over docs, governance, `releaseSeal` and `releaseGateVersions`: 213 of 213.
- Skills lane: new and neighbouring node suites 117 of 117; containment, currency and `releaseGate` suites 100 pass, 75 skipped (Windows vectors); marketplace 87 pass, 7 pending.
- Voice lane: `VoicePackServing` 9, `ConsoleRouteRegistrar` 14, `SentinelDaemon.rag-setting` 6, `SentinelRagStore` 7, voice-pack neighbours 131, all pass.
- Sentinel suites and `release-gate`: 294 pass, 2 fail. Both fail with `listen EAFNOSUPPORT ::` (no IPv6 in this sandbox), as in the voice audit; they are LLM endpoint tests that no lane touches.
- Release preflight, currency check (0 errors, 0 warnings) and test-runner coverage: pass.
- The lanes share no source file. They meet in the Console only (voice route and marketplace routes); both suites pass on the merged build.

## 5. Public branch

All added lines and the commit messages were searched for names, mail addresses, private products or repositories, tokens, session ids and local paths. Found:

- no personal name, mail address, private product, private repository, token or session id. Commit author is the generic no-reply identity; the commits carry the usual AI co-author trailer.
- `/tmp/lanes/seal-709/` three times in `plan-seal-709.md` (lines 24, 34, 105), and relative paths such as `iter2/out/06.txt` there and `iter2/full.patch` in the voice plan. These files are not in the repository. Main has many such paths already.
- `plan-seal-709.md` F6 tells that a rehearsal damaged and restored a tool copy "on the planning machine". Not private, but of no use to a reader.
- one made-up `/tmp/__failsafe_...` path in a test, not a leak.

## Findings: binding

None.

## Findings: non-binding

- N1 (low, older) README line 24 describes the bundled runtime and the new backup under "What's New in v6.0.12", which did not have them. The base has the same fault. Move the line to the 6.1.0 section at the version step.
- N2 (low) Eleven quoted citations that were exact are now one line off, inside the tolerance of the contract test: nine in `marketplace.md` (MarketplaceInstaller.ts 22, 37 three times, 95, 104-109, 105; MarketplaceCatalog.ts 18, 337-339) and two in `qor-logic-consumer.md` (governedSkillInstall.ts 103, 138). They come from the audited skills patch.
- N3 (low) The plans still say B-NEW. Write in the IMPLEMENT entries that these are B424 (skills) and B425 (voice).
- N4 (cosmetic) An oversized file is not hashed either; it is skipped, not unreadable. "when the file was read" would be exact.
- N5 (record) `plan-seal-709.md` D4 names the patch as the whole change. The IMPLEMENT entry should name `92a94ad8` too.

N2 and N4 may be corrected as written without a new audit, if no line count changes.

## Conditions for the implementation

- Ledger entries PLAN, GATE TRIBUNAL and IMPLEMENT for all three lanes at integration; run the document tests again after them.
- The conditions of the three reports stay in force: the new voice and rag tests once in the VS Code test host; #468 and #732 stay open.
- Required checks green on the final head.

## Not run

The full suite, the VS Code test host, Playwright, Windows, macOS, a packaged VSIX, a real skill installer, the G4 checkpoint. The nine release steps were not walked again. The single commits were not built one by one. The two Sentinel failures were not repeated on the baseline.

## Disposition

PASS for exactly the commit and tree named above, with the corrections allowed under N2 and N4.
