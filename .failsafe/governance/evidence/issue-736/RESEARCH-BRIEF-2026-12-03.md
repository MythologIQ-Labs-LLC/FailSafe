# Research brief: PR #736 amendment (main reconciliation, publisher-pin custody, Voice Pack transaction custody)

**Date**: 2026-12-03
**Analyst**: Governor (research step for `/qor-plan`, session `2026-12-03T1654-ce3125`)
**Inputs**: PR #736 body and all comments (owner 2026-11-24, 2026-12-02, 2026-12-03 x2; CodeQL thread 2026-11-20), issues #710 and #732 with all comments, PR head `d642913d8d10eca95433cbf20b981e17dd1f99fc`, protected `origin/main` `ad94b9dd5ee299eb05659f19a678dacb918e5ea9` (fetched 2026-12-03).
**Scope boundary**: read-only on source. No key access, signing, release, publication, GitHub write, or download. Owner evidence ZIPs are not available on this host; every claim below is re-derived from comment text and re-executed here where marked.

## Questions

1. Does a native merge of `d642913d` with current main reproduce the owner's three expected blobs, and what else conflicts?
2. Is the publisher-pin release gate's acceptance of a private PEM reproducible on this host?
3. Are the six transaction cleanup probes (2026-12-02) and the two 2026-11-24 substitution scenarios reproducible against the actual PR module on Windows?
4. Do bigint `dev`/`ino` identity and Windows junctions behave as the custody design needs on this host?
5. What Section 4 debt does the PR carry that an audit of the whole PR will see?

## Findings

### F1 Reconciliation (re-executed)

- `origin/main` is still `ad94b9dd`; merge base `b03e47b75a1e0c5f486e3b0a3051005e8719dd55`; 128 ahead / 206 behind (`git rev-list --left-right --count HEAD...origin/main`).
- `git merge-tree --write-tree --name-only HEAD origin/main` -> tree `fa4349a3f8be271840c15c600a0e8ddc04d53951`, exit 1, one content conflict: `FailSafe/extension/scripts/validate-vsix.cjs`. `release.yml` and `INTEGRATION_PORTFOLIO.md` auto-merge.
- Auto-merged blobs: `.github/workflows/release.yml` = `e8ad26bbe1b6888ebb7ff2efc561b9d307055842`, `docs/architecture/INTEGRATION_PORTFOLIO.md` = `6bd1efa51f80c86447d4e36e2624f01fe85a836f` (both equal the owner's expected values).
- The single conflict hunk is the import line (PR `requirePublisherPinForRelease` vs main `validateRuntimeIfPresent`). Keeping both in the owner's order (native-targets, publisher gate, runtime) gives blob `8fcda74762f5900966949db1f9522727a69f6e2d` (equal to expected). The resolved file has two publisher checks (lines 171, 205) and one runtime check (line 284).
- Merged `release.yml`: `tags: ["v*", "!v*-voice"]` (line 10) and four `runtime-release-block` calls (lines 138, 186, 244, 311).
- The PR does not touch `package.json` or `package-lock.json`; main did not touch `src/voice-pack/**` since the merge base (empty diff between head and merged tree for those paths).

### F2 Publisher pin custody (re-executed with synthetic in-memory keys)

`probes/pin-probe.cjs` against the PR gate (blob `d77abc40eed270ca25ac1c371050ea4563e6dc83`): canonical public LF, canonical public CRLF, PKCS8 private PEM, private+public, public+trailing text and public twice are all ACCEPTED (`probes/pin-probe.out.txt`). Cause: `crypto.createPublicKey(bytes)` at gate line 46 derives a public key from a private PEM and ignores trailing data; the gate then compares raw bytes. The same parse-then-copy pattern exists at `bundle.cjs:120-122` and `copy-ui-js.cjs:54-57`. The runtime loader (`publisher-auth.ts:32`) and the signer's pin parser (`voice-pack-auth.cjs:18`) use the same permissive parse. Every repository site that creates a pin exports `{ type: "spki", format: "pem" }` (`voice-pack-candidate.yml:112`, `voicePublisherReleaseGate.test.cjs:19`, `voice-pack-install-test-helpers.ts:28`, `serveConsoleServerUI.ts:465`), so exact canonical SPKI PEM equality is compatible with the supported provisioning format. No real key was read or created.

### F3 Transaction custody (re-executed on Windows against the transpiled PR module)

`probes/transpile.cjs` transpiles the PR's `transactional-swap.ts` and its imports unchanged; `probes/swap-probes.cjs` drives the real exported functions on NTFS (Node 24.19.0, win32). Results (`probes/swap-probes.out.txt`):

| Probe | Baseline outcome |
|---|---|
| B1 owned staging cleanup | safe (removed) |
| B2 absent staging | safe (primary error returned) |
| B3 staging path replaced by another directory | UNSAFE, foreign sentinel deleted |
| B4 staging path replaced by a junction | UNSAFE, junction removed (target survived) |
| B5 cleanup of a never-owned directory | UNSAFE, deleted |
| B6 backup substituted before rollback | UNSAFE, foreign directory promoted as final |
| B7 backup substituted after promotion (2026-11-24 #1) | UNSAFE, foreign backup deleted |
| B8 prepared substituted during copy failure (2026-11-24 #2) | UNSAFE, foreign prepared deleted (original error kept) |

This matches the owner's Linux 2/6 safe and 4/6 unsafe split (B1-B6) and the two 2026-11-24 scenarios (B7, B8), now on Windows.

### F4 Platform identity facts (re-executed on this host)

`probes/winid.cjs`, `probes/junc2.cjs`: a directory rename keeps bigint `dev` and `ino`; a recreated directory at the same path gets a new `ino`; `lstat` reports a junction as `isSymbolicLink() === true`; a junction (including a dangling one) is creatable without elevation, so directory-link tests can run on Windows; renaming a directory onto a dangling junction is refused with EPERM. File symlinks still need the Windows symlink privilege.

### F5 Section 4 debt carried by the PR (measured with the repository's TS-AST razor script, `.failsafe/governance/evidence/issue-703/razor703.cjs` method)

Production functions over 40 lines or nesting over 3 introduced or grown by the PR: `installVoicePack` 54, `verifyPrepared` 48 (file nesting 4), `requireKnownEntries` 41, `probeVoicePackState` 48 (nesting 4), `writeSignedArtifacts` 68 (nesting 5), `bundle.cjs` `main` 93 -> 111. Test helpers: `writePackFixture` 47, `setupVoicePackFixture` 45. Files over 250 lines introduced or grown by the PR: `transactional-swap.test.ts` 273, `voice-pack-detector.test.ts` 251, `serveConsoleServerUI.ts` 504 -> 559, `bundle.cjs` 296 -> 314, `validate-vsix.cjs` 300 -> 304 after merge. Main-baseline over-limit items (grandfathered at the #707 seal): `bundle.cjs` `main` 93 and `bundlePattern` 46, `validate-vsix.cjs` `main` 131, `serveConsoleServerUI.ts` `serveConsoleServerUI` 107 and `buildController` 45.

### F6 Issue closure criteria

#732 closes only when "a real customer can install and use a publisher-authenticated matching Voice Pack from an actual approved release" (issue body). No `v*-voice` release exists (0/29, 2026-11-24 comment) and the source pin is absent at `d642913d`. #710 acceptance item 6 requires Windows/macOS/Linux installed-host qualification including optional voice execution. Neither criterion can be met by source work without owner key custody and a release; this plan must not claim closure it cannot evidence.

### F7 Ledger position

Branch ledger tip is #975 (chain `b9571093...`); main's tip is #1055. The PR's 37 paths exclude `docs/META_LEDGER.md`, so a merge adopts main's ledger. Branch-local governance entries written before the merge must be re-chained after main's tip at merge time (precedent `a1922f6b`).

## Sources

PR #736 and issues #710, #732 (GitHub REST, read-only); `git` objects named above; probe scripts and outputs under `.failsafe/governance/evidence/issue-736/probes/`.
