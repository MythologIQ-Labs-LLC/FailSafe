# AUDIT REPORT: plan-voice-b418-rag-b419, iteration 1

**Tribunal Date**: 2026-12-23T04:15Z (UTC)
**Target**: .failsafe/governance/plans/plan-voice-b418-rag-b419.md (sha256 78759ead99e7d914a28c6617fc0a421ffe9d48fd02db80995951a71523655652)
**Patch examined**: /tmp/lanes/voice-b418-rag-b419/full.patch (sha256 4ab97b34ac2f232053c99d9fd772f406152629272153e14cf6cbec6137f2a5ba)
**Baseline**: 9736a2cc78548b2631885e54a22f2f2eb68f2b15
**Risk Grade**: L2
**Auditor**: a fresh-context AI subagent; it wrote none of the plan or the patch. No person reviewed this report.
**Human oversight**: none in this audit. Merge and release remain the owner's.

## VERDICT: VETO

## Summary

Both faults are real on today's compiled code and both code changes fix the cause. No attack on the
code succeeded beyond the limit the plan itself states. The code and the tests can stay as they are.
The veto is about four user texts that would be untrue or misleading after the change: a changelog
line that contradicts the new one beside it, a changelog promise about unverified packs that is wider
than the code, and two sentences that make `ragEnabled: false` look like more privacy than it gives.
All are small text corrections.

## Checks run (own copies under /tmp/judge/voice-b418-rag-b419)

- Author's reproductions on baseline and on the patched tree: B418 A, B, D, E and B419 as claimed.
- full.patch, phase1.patch and phase2.patch each apply on the baseline. Full tree: tsc 0, eslint 0 errors,
  `git diff --check` clean. Per-phase compile and revert were not repeated.
- New tests: baseline 1 pass (V7), 12 fail; patched 13 of 13 pass, as the plan says.
- Neighbours (ConsoleRouteRegistrar, extension/voice-pack-*, voice-pack/*, sentinel/*): 427 pass, 2 fail with
  `listen EAFNOSUPPORT ::` (no IPv6 in this sandbox, endpoint tests, not this lane).
- The five node doc and index suites of the plan: 133 of 133. FEATURE_INDEX recounted from the table:
  783 verified, 40 n/a, 16 removed, 2 partial, 1 superseded, 842 in all. Right.
- Five plan lints: exit 0. Line counts as stated; functions, nesting and ternaries within the limits.
- Seven mutations of my own: six caught (no check after a refused uninstall, no refresh at a status read, pack
  never served, setting before yaml, `||` for `??`, yaml ignored). One not caught, see N5.
- voice.cjs, over HTTP with the SPA fallback registered:
  - 12 overlapping installs and uninstalls with 72 status reads and 144 asset reads: no 5xx, no leftover, and
    at the end the served state equals the state on disk. By reading: the probe and the swap are synchronous, so
    a status result cannot be overtaken by an install between the probe and the set.
  - 15 further escapes (double encoding, sibling folder `voice-pack-evil`, absolute, backslash, overlong
    UTF-8): no leak.
  - A linked file and a linked pack folder: `corrupt` at the next status read, then not served; served again after repair.
  - Folder removed behind its back: falls through to the built-in files.
  - Auth, order, fallthrough: foreign Host gives 403 with and without a pack; POST, directories, malformed
    escapes and other `/vendor` files answer the same with and without a pack.
- rag.cjs: the same daemon stopped and resumed with a changed value follows it in both directions, and a change
  without a restart does nothing, as LD8 says. `ragEnabled` was never in a seeded sentinel.yaml (git log -S).
  Nothing but `SentinelDaemon.initializeRagStore` reads the value.
- ledger.cjs: real daemon, arbiter and VerdictEngine, stand-in ledger, `ragEnabled` false: no rag folder, one ledger entry.

## Findings that block

### B1 (medium) The Unreleased changelog would say both that the setting works and that it does not

CHANGELOG.md:44 and the same line in FailSafe/extension/CHANGELOG.md say that both documents "now say that ...
`failsafe.sentinel.ragEnabled` ... do not do what their names say". Phase 2 removes that from both documents and
adds, on the very next line, that `ragEnabled: false` now works. The plan lists only "one line" for the changelogs.
Smallest fix: take `failsafe.sentinel.ragEnabled` out of line 44 in both files and list that edit in the plan.

### B2 (low, blocks as a security claim) "only while it passes ... the checks" is wider than the code

The Phase 1 changelog line says the pack is served "only while it passes the signature and file checks" and that a
pack "that a failed install or uninstall left behind, is not served". The path holds the result of the last check
in this window. Reproduced: with a verified pack served, its folder was replaced by an unverified one without a
status read, as another window's failed install could leave it, and `/vendor/piper/piper.min.js` answered `UNVERIFIED`.
The plan's boundaries and voice-pack.md state this limit; the changelog, FEATURE_INDEX FX494 and the opening
"While it passes the check" in INTEGRATIONS.md do not.
Smallest fix: in both changelogs say when it is checked, for example "It is checked at start, after every install
or uninstall in that window and whenever its status is read; a pack that fails the check is not served from then
on." No code change is asked for.

### B3 (medium, blocks) `false` is described as storing nothing, but every judged event still goes to the ledger

`VerdictEngine.executeActions` ("Always log to ledger", :282-304) writes one entry per judged file, a plain PASS
included, with the path, the SHA-256 of the content, the decision and a summary. Reproduced with `ragEnabled`
false. The Sentinel wiki page would say "`false` stores nothing", and the README row "Store observed events
locally", so a reader who sets `false` for privacy concludes that no local record of watched files is made.
The changelog sentence is exact about `.failsafe/rag` but is silent on the ledger too.
Smallest fix: name the store and the exception. README: "Store observed events, with file excerpts, in
`.failsafe/rag`". Sentinel wiki: "`false` adds nothing to this store ...". Add once, in the Configuration
Reference or the Ledger page: "The governance ledger still records each verdict with the file path and hash."

### B4 (low, blocks because the reader's opt-out fails without a word) Only an unquoted `false` counts, and no user text says so

Reproduced: `ragEnabled: no`, `off` and `"false"` in sentinel.yaml all store events, and they do so even when the
VS Code setting is `false`, because the file wins. The plan states this in its boundaries, but the Sentinel and Ledger wiki
pages now tell users to edit that file and do not say it. For the other values a wrong type is a nuisance; here it
undoes an opt-out.
Smallest fix: one sentence in the Configuration Reference: "In `sentinel.yaml` write exactly `false`; `no`, `off`
or a quoted value counts as on." Alternative in code, if preferred: use the file's value only when it is a boolean.

## Findings that do not block

- N1 README row "Checkpoint and Sentinel RAG tables are independent" still ends "`evidenceRefs` is always `[]`". That is
  untrue today (HubSnapshotService.ts:144-147) and contradicts LD8 and the new texts. It is the row below an edited one.
- N2 Windows, by reading only: once a pack is served, a browser download can hold one of its files open while the user
  presses Update or Uninstall. The folder rename can then fail (previous pack kept), and a recursive removal
  can stop half way. The new check after a failure covers what is served. Name it in the boundaries.
- N3 Ledger-Checkpoints-and-Integrity.md names the fallback file `sentinel_observations.jsonl`; the code writes
  `sentinel-observations.jsonl`. Old, but on an edited page that tells users to delete these files.
- N4 S5 is titled "a change counts from the next start" but builds a new daemon each time. Stop and resume of one daemon,
  which LD8 names, is untested; it works (rag.cjs). One more assertion would cover it.
- N5 No test notices if the status route stops passing its result and the pack is hashed twice. Cost only.
- N6 A sentinel.yaml in a cloned repository can switch storing on against a user's own `false`. This follows the
  existing order of all values and the texts say that the file comes first. If a user-level opt-out should win, that is the owner's decision.
- N7 INTEGRATIONS.md: the new reload sentence runs into "; existing voice substrate code reaches ...". Make it two sentences.

## Questions of the audit brief

- Cause fixed: yes, in both. Smallest sensible change: yes. No control is weakened: signature, publisher, version, archive
  and path checks and the host guard are untouched, and the added state changes only come from a fresh probe.
- Cost: a status read hashes the pack once, as today; a failed install or uninstall adds one probe.
- The two rewritten FX494 tests asserted the fault. Replacing them is right, and V2 and V7 cover the null and refused cases over HTTP.
- `verified-shipped` for console-install-routes fits its definition: the routes shipped earlier and now have a route test.
- Leftovers of #732, B420 and B421 are stated honestly. Users are told that no pack can be installed yet.

## Conditions for the implementation

1. Code and tests as in the examined patch; the next iteration may be limited to texts (and B4 if done in code, then with a test).
2. Both Unreleased sections stay equal, and the cited lines are re-checked if any line moves.
3. Ledger entries, gates and the final backlog wording follow at integration.

## Not run

An installed VS Code, the VS Code test host, Windows, macOS, a real browser or speech engine, the Playwright specs, the two palette
commands, a live download, and the full test suite.

## Disposition

VETO on B1 to B4, all text. Return to the author for iteration 2; the difference will be enough to audit.
