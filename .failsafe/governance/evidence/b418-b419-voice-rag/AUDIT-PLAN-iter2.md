# AUDIT REPORT: plan-voice-b418-rag-b419, iteration 2

**Tribunal Date**: 2026-12-23T04:42Z (UTC)
**Target**: .failsafe/governance/plans/plan-voice-b418-rag-b419.md (sha256 a5de829183b0eda72a37b4c38411609cbce1cfb53a41b0fd18aa37ecd04dab57)
**Patch examined**: /tmp/lanes/voice-b418-rag-b419/iter2/full.patch (sha256 6a593a06558b6b3240b54c57f25817e41cf79688530a25b2a542bdccafcadf9f)
**Baseline**: 9736a2cc78548b2631885e54a22f2f2eb68f2b15
**Risk Grade**: L2 (my own judgement, same as the plan: it decides which signed browser files are served and it makes a privacy setting work; no signature, path, host or gate check changes)
**Auditor**: a fresh-context AI subagent; it wrote none of the plan or the patch and is not the Judge of iteration 1. No person reviewed this report.
**Human oversight**: none in this audit. Merge and release remain the owner's.

## VERDICT: PASS

## Summary

Both faults are real on the baseline and the patch fixes them at the cause. The four findings of iteration 1
are closed: B1 to B3 in the texts, B4 in the code with a test that fails without it. The changed sentences were
compared with the code and, where it was possible, run. None is wrong in a way that would mislead a user about
what is served or stored. Six small remarks are left; none blocks.

## Checks run (own copies under /tmp/judge/voice-b418-rag-b419-i2)

- Both sha256 values match. The patch applies on the baseline, touches the 20 files the plan lists and no other.
- tsc 0 on both trees, eslint 0 errors, `git diff --check` clean. Line counts are as stated.
- New tests and ConsoleRouteRegistrar: patched 29 of 29 pass. The same new tests on the baseline code: 13 fail (V1 to V6,
  V8, S1 to S6), V7 and V9 pass, as the plan says.
- Neighbours (extension/voice-pack-*, voice-pack/*, sentinel/*): 414 pass, 2 fail with `listen EAFNOSUPPORT ::`
  (no IPv6 in this sandbox; endpoint tests, not this lane).
- The five doc and index suites: 133 of 133. The five plan lints: exit 0. Both Unreleased sections are equal.
  FEATURE_INDEX recounted: 783 verified, 40 n/a, 16 removed, 2 partial, 1 superseded, 842 in all.
- Six mutations of the compiled code, all caught: check only after a good install (V4), none after an uninstall (V5),
  no refresh at a status read (V6), state ignored (V4 to V7), any value of the file counts (S6), default off (S1, S5, S6).
- Own HTTP attack (attack.test.js): 10 overlapping installs and uninstalls with 40 status reads and 40 file reads
  gave only 200 and 404, and the served path equals the state on disk at the end. Eight more escapes, `voice-pack-evil`
  beside the pack included: no leak. Foreign Host 403. After an uninstall a browser that revalidates with the old ETag does not
  get the pack file. A pack changed between checks is served until the next status read and not after it, and a
  failed update does not bring it back.
- Own setting attack (probe-rag.cjs), setting `false`: `yes`, `~`, `{}`, a wrong level, an empty file, a list, a duplicate key
  and invalid YAML with `true` inside all stay `false`; only a real YAML boolean `true` overrides. A sentinel.yaml written
  by FailSafe does not name `ragEnabled`; no production code writes the whole configuration back.
- The author's claims.cjs and records.cjs repeated on my build: same results.

## Earlier findings

| Finding | State | How checked |
|---|---|---|
| B1 changelog contradicts itself | closed | the older line no longer names `ragEnabled`, in both files |
| B2 "only while it passes" | closed | changelogs, FX494, INTEGRATIONS and voice-pack.md say when it is checked; the attack was repeated and matches the text |
| B3 "stores nothing" | closed | changelogs, README and three wiki pages name `.failsafe/rag` and the ledger; one ledger row with path and SHA-256 per file with `false` |
| B4 quoted or `no` values undo the opt-out | closed in code | LD7, S6 and my own values; the old `??` form fails S6 |
| N1, N3, N4, N5, N7 | closed | rows, file name, one Sentinel in S5, V9, two sentences |
| N2, N6 | named | boundaries; N6 also in the Configuration Reference and the backlog |

## Changed sentences against the code

- Changelogs: every sentence of the two new lines holds. Precedence, `no` and `"false"`, next start, ledger and transparency log,
  old data stays, no references, default `true`: run. Checked at activation, after each install or uninstall, failed ones
  included, and at a status read: run. "No signed pack is published yet" agrees with the two older lines on #732.
- README: settings row, step 5 and both claim rows hold; ConfigManager.ts:66, SentinelDaemon.ts:223-238 and
  HubSnapshotService.ts:144-147 point at the right code.
- Wiki: fallback file name, "up to 10 observations of the last minute" (12 stored gave 10, after 61 seconds 0), `[]` with
  `false` and in the JSONL fallback, invalid YAML, cloned repository: run.
- INTEGRATIONS, contract and portfolio: hold; cited lines resolve; `setupVoicePackRoutes` is in tag v6.0.8, so
  `verified-shipped` fits its definition. That an open page "may have to be reloaded" was only read, not run in a browser.

## Findings that block

None.

## Findings that do not block

- N1 (low) "records each verdict with the file path and the hash of the content" (changelogs, README, three wiki pages)
  is a little too wide: a deleted, unreadable or oversized file has no hash (VerdictEngine.computeArtifactHash). LD10 says so for
  unread files, the user texts do not. Wish: "and, when the file could be read, the hash".
- N2 (low) The Configuration Reference and B-NEW name only `sentinel.yaml` as the way a cloned repository can turn storing on.
  `failsafe.sentinel.ragEnabled` declares no scope, so by reading a `.vscode/settings.json` in the repository can
  do it too. Add it to B-NEW, so that the owner decides on both.
- N3 (low, old) An observation that is being written at the moment Sentinel is stopped goes to
  `sentinel-observations.jsonl`, also when Sentinel is resumed with `false`. Reproduced, the same on the baseline; a matter of
  milliseconds, and not with a window reload. Worth a backlog line, not a change here.
- N4 (low) A VS Code value that is not a boolean, such as `"false"` or `0`, stores. Named in the plan's boundaries only.
- N5 (cosmetic) The README settings row lacks the space before its last `|`. It renders.
- N6 (low) voice-capability-settings-seam.test.ts:77 cites VoicePackRoute.ts:74 in a comment; the broadcast is on line 77 now.

## Questions of the audit brief

- Smallest sensible fix: yes. No refusal or control is weakened; the served path can only come from a fresh `installed` result.
- Owner decisions: none is taken. The order file before setting is kept and handed over as B-NEW.
- Limits: functions, nesting and ternaries within the limits; files over 250 lines were so before and did not grow.

## Conditions for the implementation

1. Exactly this patch, apart from numbering B-NEW and merging changelog, index and backlog lines with other lanes. N1, N2 and N5
   may be taken in as text without a new audit.
2. If another lane moves lines in ConfigManager.ts, VoicePackRoute.ts, bootstrapVoicePack.ts or the FEATURE_INDEX totals, re-check citations and totals.
3. Run the new tests once in the VS Code test host, as the plan's CI commands say. Ledger entries follow at integration.

## Not run

An installed VS Code, the VS Code test host, Windows, macOS, a browser or speech engine, the Playwright specs, the two palette
commands (read only), a live download, and the full test suite. Per-phase compile and revert were not repeated.

## Disposition

PASS for the patch named above. A different patch needs a new look at the difference.
