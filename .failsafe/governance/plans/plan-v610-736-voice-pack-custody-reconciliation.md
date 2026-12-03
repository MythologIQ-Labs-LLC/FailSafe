# Plan: #736 amendment - main reconciliation, public-only publisher pin, Voice Pack transaction custody

**change_class**: feature
**doc_tier**: standard
**iteration**: 3
**Risk Grade**: L3 (the installer recursively deletes and renames directories in the user's VS Code storage; the release gate decides which publisher trust root ships in a VSIX)
**Baseline**: PR #736 head `d642913d8d10eca95433cbf20b981e17dd1f99fc` on `fix/732-persist-signed-voice-activation`; protected `main@ad94b9dd5ee299eb05659f19a678dacb918e5ea9`; merge base `b03e47b75a1e0c5f486e3b0a3051005e8719dd55`
**Worktree**: `.failsafe/worktrees/pr736`
**Issues**: #710, #732 (PR #736 consolidates #711/#735, closed as superseded)
**Supersedes**: the prospective, unregistered `plan-v610-710-voice-pack-rollback-candidate.md` (blob `57fd1719ca36f59aa6b74fa409532997511e0690`); its write set is carried unchanged except where this plan amends it
**Research**: `.failsafe/governance/evidence/issue-736/RESEARCH-BRIEF-2026-12-03.md` (gate `research-iter1.json`, session `2026-12-03T1654-ce3125`)
**terms**:
- term: transaction-acquired directory
  home: FailSafe/extension/src/voice-pack/owned-dir.ts
- term: canonical publisher pin
  home: FailSafe/extension/scripts/voice-publisher-release-gate.cjs

**boundaries**:
- limitations: bigint dev/ino checks are made at each phase boundary and immediately before each rename or recursive removal; they are not atomic against a concurrent same-principal process that swaps a path between the check and the operation, nor against inode reuse; Node offers no handle-relative rename or unlink, so race-free containment is not claimed; a filesystem that reports ino 0 cannot provide identity and installs on it fail closed; file-ID stability is verified on NTFS only: ReFS (Dev Drive) exposes 128-bit file IDs that Node reports through a 64-bit index and FAT/exFAT may not keep file IDs across rename, so on such volumes a post-move check can fail closed and leave `voice-pack.old-<token>` with recovery `unverified` (the next install reports it and never deletes it); when identity capture fails right after creation, the non-recursive `rmdirSync` cleanup (LD5) acts on whatever is at the path at that moment, so a junction or symlink swapped in after `mkdir` is unlinked (the link only; `rmdirSync` never recurses and never touches the link target), which is a removal of a path the transaction did not acquire and is disclosed here (N14); file-symlink cases still need the Windows symlink privilege and stay skipped on Windows (directory cases use junctions and run); the public-only pin contract checks the bytes in the repository and VSIX, not who approved the key
- non_goals: provisioning, approving or accessing any publisher key; signing, tagging, publishing or running the owner signing job; any v*-voice release; installed-host Piper/Whisper qualification; a cross-process install lock; a hardware-backed rollback counter; destination symlink custody of build output directories; changing release.yml or voice-pack-candidate.yml beyond the already reviewed PR content carried by the merge
- exclusions: none

## Iteration history

Iteration 1 registers the native plan the PR has lacked. It answers three owner inputs on PR #736: the 2026-12-02 "Parallel Voice Pack transaction qualification input" (six cleanup probes, bigint identity, plan amendment requirements), the 2026-12-03 "Ratchet admission blocker: exact three-way merge resolution" (three expected blobs, import order) and the 2026-12-03 "Publisher-pin public-only custody" (canonical SPKI public PEM, exported `readApprovedPin`). The 2026-11-24 two-scenario finding and the 2026-11-24 BigInt semver correction (already in `d642913d`) are carried. Owner evidence archives are not on this host; every load-bearing claim was re-executed here (research F1-F5).

Iteration 2 answers the iteration-1 VETO (Entry #976 on this branch, report `AUDIT-PLAN-iter1.md`; iteration 1 preserved as `.failsafe/governance/evidence/issue-736/plan-iter1.md`, sha256 `98e7acded75c1661a17e7e5468b09e4d8bd7e49e566d38259433a85a8351473c`). Disposition:

- **G1** (previous-pack identity bound after validation, no recheck before the move) -> LD7 now identifies `final` first, validates, then requires `holdsIdentity(previous, final) === "match"` immediately before `rename(final, backup)`, the LD9 order; NEW TC20 substitutes `final` during validation and is red under the iteration-1 order.
- **G2** (undeclared seams, absent razor tool, wrong line) -> LD9 declares `assertRemovableVoicePack(folder, io = fs)` with both callers; the razor script is vendored as NEW tracked `.failsafe/governance/evidence/issue-736/razor736.cjs`; the `createPrivateKey` citation is line 68.
- **G3** (nested ternary, "do not grow" contradicted, uncapped test files) -> LD11 now covers PR-touched `src/test/**` files and helpers, removes the nested ternary at `voice-pack-install-test-helpers.ts:46`, lists each grandfathered growth as a named exception E1-E3 with its cause, and caps every NEW test or fixture file at 250 lines.
- **G4** (no research ledger entry) -> RESEARCH BRIEF Entry #977 recorded on this branch after #976 as a disclosed late registration; Ledger coordination lists every branch-local entry in the re-chain map.
- **G5** (post-commit progress callback can report a committed install as failed) -> LD6 isolates every post-commit report; NEW TC21 throws from `onProgress`.
- **Notes**: N1 -> the three blob values are the binding merge check, not the tree id (LD1); N2 -> LD5 removes an empty directory it just created when capture fails; N3 -> boundaries and LD8; N4 -> LD3 `mirrorTestPin` writes with `wx` after removal; N5 -> A1 discloses the workflow's missing `timeout-minutes` and draft skip; N6 -> LD5 claim reworded; N7 -> LD9 keeps a plain function export; N8 -> LD2 maps every parse exception to the canonical refusal; N9 -> LD8 `unverified` wording.

Iteration 3 answers the iteration-2 VETO (Entry #978 on this branch, report `AUDIT-PLAN-iter2.md`; G1-G5 verified fixed; iteration 2 preserved as `.failsafe/governance/evidence/issue-736/plan-iter2.md`, sha256 `625a3b512b589a56d403e2caf61689ff627ed140d5a85bef46d855b3526debda`). Disposition:

- **H1** (post-commit staging-removal error unruled; "existing 21 cases pass" untrue) -> LD6 turns any exception from the post-commit `removeOwnedDir(staging)` into a cleanup warning through `reportCommitted` with the install still `ok`; the `transactional-swap.test.ts:194` case moves to installer-level TC22; Phase 3 lists the disposition of every changed existing case (20 remain in the file, one moved).
- **H2** (`rmdirSync` not on the io type) -> LD5 declares `OwnedDirOps`; LD7 adds `rmdirSync` to `VoiceSwapOps` (`transactional-swap.ts:15-24`); both are in Phase 3 Affected Files.
- **H3** (two promised behaviours untested) -> TC17 asserts the just-created directory is removed after an injected `ino: 0n` failure, and that the leftover path is named when removal also fails; NEW TC23 keeps a pre-existing `voice-pack.old-<token>` with a sentinel through a successful install and names it in `cleanupWarnings`.
- **Notes**: N10 -> TC20 hook matches `path.join(final, 'voice-pack.manifest.json')` exactly and fires once; N11 -> LD7 keeps the absolute-path, disjointness and tarball-placement checks; N12 -> E1-E3 and D2 use `wc -l` counts (E3's main baseline is corrected to 503, bound at most 509); N13 -> FEATURE_INDEX evidence cites `origin/main`; N14 -> boundaries.

## Open Questions

None blocking the design. Owner admission items are listed under "Owner admission" and do not change any LD.

## Owner decisions

1. Owner directive (2026-12-03, chat): complete draft PR #736 using the implementation evidence and remediation candidates in its GitHub comments, through native governance, implementation, exact-head qualification and up to merge readiness; preserve all security, acceptance, privacy and authority boundaries; no owner key access, signing, release or publication.
2. Owner comment 2026-12-03 (merge): "Do not use wholesale ours/theirs on these paths"; confirm the three expected blobs with `git hash-object` before further edits; preserve the #740 unsigned runtime publication block.
3. Owner comment 2026-12-03 (pin): require exact canonical Ed25519 SPKI public PEM (LF or CRLF); reject private, multiple PEMs and extra content before archive reads; export `readApprovedPin(root)` for both packaging sites and write the validated bytes; preserve exclusive bundle destination, missing-pin fail-closed policy, stale test-output cleanup, raw source/package equality and DER-derived identity.
4. Owner comment 2026-12-02 (custody): capture identity at exclusive creation; bind every later write, promotion, rollback and cleanup; never recursively delete a pathname not acquired by the transaction; refuse foreign rollback; report truthful recovery; real-FS tests for the six probes plus substituted parent, double rename failure, concurrent install/uninstall, post-success warning and partial preparation; test Windows junctions and identity stability; document the threat boundary.

## Owner admission (merge-time, not plan design)

- A1: owner GO for the `.github/workflows/**` content this PR carries: `release.yml` tag filter `!v*-voice` (reviewed since #734) and the new non-publishing `voice-pack-candidate.yml`. The user-level rule treats workflows as protected; this plan adds no trigger, matrix leg or permission beyond that reviewed content. Disclosure for this GO (N5): `voice-pack-candidate.yml` has `concurrency` but no `timeout-minutes` on its jobs and no draft skip on its `pull_request` trigger (lines 5-7, 42-46), so it runs on draft pushes that touch its paths. The plan does not edit the workflow; the owner decides at A1 whether to require both before merge (a separate owner-approved workflow change).
- A2: explicit owner merge GO after the seal. GitHub "mergeable" is not admission.
- A3: issue disposition. #732's own closure rule needs a real customer install from an approved publisher-authenticated release (research F6); #710 item 6 needs installed-host qualification. Merge of this PR evidences source acceptance only. The plan posts per-issue evidence and recommends keeping #732 open; #710 closes only if the owner accepts or waives item 6.

## Ledger coordination

This branch's ledger tip was #975; main's is #1055 (research F7). Every governance entry written on the branch before the Phase 1 merge is numbered after #975 and is re-chained after main's tip in the Phase 1 merge commit. Branch-local entries so far: #976 GATE TRIBUNAL iteration 1 VETO; #977 RESEARCH BRIEF (late registration of the 2026-12-03T16:59:28Z brief). Later audit iterations and the IMPLEMENT entry follow in order. `MERGE.md` records the re-chain map: for each branch-local entry, old number, new number, Content Hash (unchanged), old and new Previous Hash and Chain Hash. Precedent `a1922f6b` (`git log -1 --format=%s a1922f6b` -> `merge(main): take #739 (33e8262b) and re-chain #731 governance entries after it (LD8 round 2)`). The re-chain is recorded in `.failsafe/governance/evidence/issue-736/`. `npm run governance:ledger-fork` and `qor-logic verify-ledger --post-anchor --boundary 382` must pass after the merge commit.

## Locked decisions and evidence

- **LD1 (native merge)**: `git merge --no-ff origin/main` in the worktree. Main is `ad94b9dd` (`git rev-parse origin/main` -> `ad94b9dd5ee299eb05659f19a678dacb918e5ea9`, 2026-12-03). `git merge-tree --write-tree --name-only d642913d origin/main` -> one conflict, `FailSafe/extension/scripts/validate-vsix.cjs`. The only resolution is keeping both import lines in this order: `checkNativeBinary, findNativeAddons` from `./native-targets.cjs`, then `requirePublisherPinForRelease` from `./voice-publisher-release-gate.cjs`, then `validateRuntimeIfPresent` from `./embedded-runtime/validate-runtime.cjs`. Before any other edit, `git hash-object` must give `.github/workflows/release.yml` `e8ad26bbe1b6888ebb7ff2efc561b9d307055842`, `FailSafe/extension/scripts/validate-vsix.cjs` `8fcda74762f5900966949db1f9522727a69f6e2d`, `docs/architecture/INTEGRATION_PORTFOLIO.md` `6bd1efa51f80c86447d4e36e2624f01fe85a836f` (all three reproduced from the merge-tree output, conflict markers removed for the validator). These three blob values are the binding check (N1); the merge-tree tree id varies with HEAD and conflict-marker labels and is recorded only as context. The resolved validator has two `requirePublisherPinForRelease` calls (lines 168, 202) and one `validateRuntimeIfPresent` (line 281). Merged `release.yml` keeps `tags: ["v*", "!v*-voice"]` (line 10) and four `runtime-release-block` calls (lines 138, 186, 244, 311). If `origin/main` has moved when Phase 1 runs, the implementer recomputes merge-tree, records the new values with the reason, and stops for re-audit if any path other than the validator import conflicts.
- **LD2 (canonical publisher pin)**: NEW exported `parseCanonicalPublisherPin(bytes)` in `voice-publisher-release-gate.cjs`: `crypto.createPublicKey(bytes)`, require `asymmetricKeyType === "ed25519"`, then require `bytes` to equal exactly `key.export({ type: "spki", format: "pem" })` or the same text with every `\n` replaced by `\r\n`; otherwise throw `voice publisher release gate: pin must be exactly one canonical Ed25519 SPKI public PEM`. Every exception from `createPublicKey` (malformed, private, encrypted or unsupported PEM) is caught and replaced by that same message; the thrown error never contains input bytes or the underlying OpenSSL text (N8). Today a private PEM passes (`git show d642913d:FailSafe/extension/scripts/voice-publisher-release-gate.cjs | grep -n 'try { key = crypto.createPublicKey(bytes); }'` -> `46:`; research F2: 6/6 non-canonical inputs accepted). `readApprovedPin(root)` (`grep -n 'function readApprovedPin'` -> `17:`) keeps its regular-file, size, O_NOFOLLOW and dev/ino checks, calls the parser, and is exported with NEW `readApprovedPinIfPresent(root)` (returns `null` only when `lstat` gives ENOENT). `requirePublisherPinForRelease` still reads the source before any archive call, still compares packaged bytes byte-for-byte, and the key id stays `sha256:` of the SPKI DER.
- **LD3 (packaging writes validated bytes)**: NEW exported `writeBundledPin(root, dest)` (absent -> logs the existing fail-closed notice and returns `"absent"`; present -> `fs.writeFileSync(dest, pin.bytes, { flag: "wx" })`, keeping today's exclusive destination (`git show d642913d:FailSafe/extension/scripts/bundle.cjs | grep -n 'COPYFILE_EXCL'` -> `122:`)) and `mirrorTestPin(root, dest)` (always removes a stale `dest` first with `fs.rmSync(dest, { force: true })`, as `copy-ui-js.cjs` does today, then writes the validated bytes when present with `fs.writeFileSync(dest, pin.bytes, { flag: "wx" })`, so a link planted at `dest` between removal and write is refused rather than followed (N4)). `bundle.cjs` (lines 110-126 today) and `copy-ui-js.cjs` (lines 46-60) replace their parse-then-`copyFileSync` blocks with one call each, so neither re-reads the source pathname after validation.
- **LD4 (runtime and signer parse the same contract)**: `publisher-auth.ts` gains exported pure `parseCanonicalPinnedKey(pem: string): string` with the LD2 rule, used by `loadPinnedVoicePublisherKey` (`git show d642913d:FailSafe/extension/src/voice-pack/publisher-auth.ts | grep -n 'const k = createPublicKey(pem);'` -> `32:`), refusing with `publisher authentication refused: invalid pinned trust root`. `voice-pack-auth.cjs` `parseEd25519Public` (`grep -n 'const key = crypto.createPublicKey(pem);'` -> `18:`) calls `parseCanonicalPublisherPin`, so the signer's pin file (`voice-pack-sign-candidate.cjs` `PIN`, line 11) obeys the same contract. No private key handling in `voice-pack-auth.cjs` changes (`grep -n 'createPrivateKey' FailSafe/extension/scripts/voice-pack-auth.cjs` -> `68:`).
- **LD5 (directory identity)**: NEW `src/voice-pack/owned-dir.ts`. `interface DirIdentity { readonly path: string; readonly dev: bigint; readonly ino: bigint }`. All functions take `io: OwnedDirOps = fs`, `type OwnedDirOps = Pick<typeof fs, 'lstatSync' | 'mkdirSync' | 'mkdtempSync' | 'rmdirSync' | 'rmSync'>` (exported from `owned-dir.ts`). `createOwnedTempDir(prefix, io)` = `io.mkdtempSync` then capture; `createOwnedChildDir(dir, io)` = `io.mkdirSync(dir, { recursive: false, mode: 0o700 })` then capture; `identifyRealDir(dir, io)` captures an existing verified directory (storage root, previous final) and is not an ownership claim. Capture uses `io.lstatSync(p, { bigint: true })`, requires `isDirectory() && !isSymbolicLink()` and `ino !== 0n`, else throws `voice pack directory identity unavailable`. When capture fails right after `createOwnedChildDir` or `createOwnedTempDir` made the directory, that function removes it with non-recursive `io.rmdirSync` (it is empty and was just created) and, if that also fails, names the leftover path in the thrown error (N2). `holdsIdentity(id, at = id.path, io)` returns `"match" | "absent" | "foreign"` (foreign = present but a link, not a directory, or different dev/ino). `removeOwnedDir(id, io)` returns `"removed" | "absent" | "foreign"` and calls `io.rmSync(path, { recursive: true, force: false })` only on `"match"`. Every recursive removal in `src/voice-pack/` goes through `removeOwnedDir` on an identity, or (uninstall only) through `uninstallVoicePackWith`, which takes the storage root path, captures the pack directory identity itself and removes only on `"match"` (LD9) (N6). Research F4: rename keeps bigint dev/ino, a recreated path gets a new ino, a junction reports `isSymbolicLink() === true` on this host.
- **LD6 (staging bound across async phases)**: `installVoicePack` creates staging with `createOwnedTempDir` (today `git show d642913d:FailSafe/extension/src/voice-pack/install-handler.ts | grep -n 'const stagingDir = fs.mkdtempSync('` -> `108:`) and calls `requireHeld(staging)` (throws `voice pack staging directory changed during installation` unless `"match"`) before download, before extraction, before writing the two receipt files and before the swap. After the swap it emits `{ phase: 'install', status: 'success' }` (an existing `InstallProgressEvent` phase) before removing staging. Every report made after the swap commits (that event, its output-channel line and each cleanup warning) goes through NEW `reportCommitted(opts, evt)`, which wraps `emit` in `try { ... } catch { /* a reporting callback cannot undo a committed installation */ }`, exactly as `reportVoiceCleanupWarning` does; a throw there never reaches the catch path, so the committed install is still reported `ok` and staging is still removed (G5). The post-commit staging removal is likewise outside the failure path: `removeOwnedDir(staging)` after the swap is wrapped so that any exception (for example EBUSY or EPERM while an antivirus scanner holds a freshly written file) and a `"foreign"` result both become a cleanup warning naming the staging path, reported through `reportCommitted`; the install still returns `ok` and the warning says staging was left in place (H1). Pre-commit progress keeps the existing `emit`. Success and failure both end with `removeOwnedDir(staging)`; a `"foreign"` result is a warning on success and an `AggregateError([primary, refusal])` on failure (`preserveVoiceInstallFailure(staging: DirIdentity, original, io)`; today it removes any pathname, line 221 `try { io.rmSync(stagingDir, { recursive: true, force: true }); }`). The swap no longer removes staging (today line 174); the installer owns staging, the swap owns prepared and backup.
- **LD7 (swap custody)**: `atomicSwapVoicePack(req: { staging: DirIdentity; storageRoot: DirIdentity; stagingTarball: string }, options?: { ops?: VoiceSwapOps; token?: string })`; `final = path.join(storageRoot.path, 'voice-pack')`. `VoiceSwapOps` (`transactional-swap.ts:15-24`: `existsSync`, `lstatSync`, `readFileSync`, `readdirSync`, `mkdirSync`, `copyFileSync`, `renameSync`, `rmSync`) gains `rmdirSync: typeof fs.rmdirSync` and so satisfies `OwnedDirOps` except `mkdtempSync`, which the swap never calls (its owned-dir calls take `io` typed `Omit<OwnedDirOps, 'mkdtempSync'>`, or the swap passes `{ ...io, mkdtempSync: fs.mkdtempSync }`; the implementer picks the first). Existing test ops spread `...fs` and stay compatible. Today's `checkSwapPaths` checks are kept unchanged in meaning: staging and storage root paths must be absolute, staging and `final` must be disjoint (neither equal nor nested), and the tarball must be directly within staging (N11). The recursive parent mkdir is removed (today line 199 `io.mkdirSync(path.dirname(final), { recursive: true });`); the installer guarantees the storage root. Order: verify staging and storage root `"match"`; collision check (unchanged lstat-based refusal); `prepared = createOwnedChildDir(final + '.new-' + token)`; copy; verify prepared `"match"`; verify prepared content (unchanged rules); if a previous final exists: first `previous = identifyRealDir(final)` (refuses a link or non-directory, as `requireRealDestination` does today), then `assertRemovableVoicePack(final, io)`, then require `holdsIdentity(previous, final) === "match"`, storage root `"match"` and prepared `"match"` immediately before `rename(final, backup)`, with no other I/O in between (the LD9 order; G1). A directory swapped in during validation therefore fails the recheck and nothing is moved; after it, require `holdsIdentity(previous, backup) === "match"`; verify prepared again, then `rename(prepared, final)`. Rollback renames `backup -> final` only when `holdsIdentity(previous, backup) === "match"` and `final` is absent (today line 154 renames unconditionally). Post-success, the backup is removed only through `removeOwnedDir` on the moved identity (today line 171 removes any pathname). The catch path removes prepared only through `removeOwnedDir(prepared)` and only if it was not promoted (today line 209).
- **LD8 (truthful recovery)**: `VoiceSwapError extends AggregateError` with `readonly recovery: VoiceRecovery`, `type VoiceRecovery = { state: 'untouched' } | { state: 'restored'; path: string } | { state: 'retained'; path: string } | { state: 'unverified'; movedTo: string }`. "untouched": no previous pack was moved. "restored": verified rename back. "retained": the backup path still holds the previous pack (identity verified) but restore failed. "unverified": the directory at `final` was moved to `movedTo`, and `movedTo` no longer holds a directory with the identity recorded for the previous pack; nothing was restored or deleted. The message says exactly that and does not claim the moved directory was the previous pack (N9). A leftover `voice-pack.old-<token>` from an earlier `unverified` or `retained` outcome is never deleted automatically; a later install that finds one reports its path as a warning (N3): after a successful promotion the swap lists the storage root with `io.readdirSync` and adds one warning `previous voice pack backup from an earlier install left untouched: <path>` for every entry matching `^voice-pack\.old-[A-Za-z0-9_-]{1,64}$` other than its own backup; it never removes them. A single failure with nothing else to report rethrows the original error instance (existing behaviour, kept). `VoiceSwapResult = { cleanupWarnings: string[]; staleBackup?: string }`; `staleBackup` is set only when the backup path still holds the moved identity. A foreign backup or staging after success is a warning naming the path as "left untouched", never `staleBackup`.
- **LD9 (uninstall custody)**: NEW `src/voice-pack/voice-storage.ts` holds `requireVoiceStorageRoot` (moved unchanged from `install-handler.ts` lines 73-95) and `uninstallVoicePackWith(root, io)`: identify the pack directory, `assertRemovableVoicePack(packDir, io)`, then require `"match"` immediately before `io.rmSync(packDir, { recursive: true, force: false })` (today line 167 has no identity check). `assertRemovableVoicePack` gains the seam: `assertRemovableVoicePack(folder: string, io: VoiceDirReadOps = fs)` with `type VoiceDirReadOps = Pick<typeof fs, 'lstatSync' | 'readdirSync' | 'readFileSync'>` exported from `uninstall-boundary.ts`; its helpers (lines 16, 23, 45, 53, 66, 76 today call `fs` directly) take the same `io`. Callers: `transactional-swap.ts` (today line 125 inside `requireRealDestination`; becomes the LD7 call with the swap's `io`, `VoiceSwapOps` already includes the three members) and `voice-storage.ts` (`uninstallVoicePackWith`, replacing `install-handler.ts:166`). No other caller exists (`grep -rn assertRemovableVoicePack FailSafe/extension/src` -> `install-handler.ts:15,166`, `transactional-swap.ts:12,125`, `uninstall-boundary.ts:85`). `install-handler.ts` defines `export function uninstallVoicePack(globalStoragePath: string): void { uninstallVoicePackWith(globalStoragePath, fs); }`, a plain function export, not an `export ... from` re-export, because `crossSiteGuard.routes.test.ts:43` assigns `handler.uninstallVoicePack` (N7); so `index.ts`, `VoicePackRoute.ts`, `bootstrapServers.ts` and existing tests keep their import. The installer re-runs `requireVoiceStorageRoot` and compares the storage root identity synchronously before the swap (no `await` between).
- **LD10 (concurrency model)**: the swap is synchronous, so inside one extension host it is the critical section; interleaving happens only at the installer's `await` points, where LD6 re-checks hold. No lock is added. Cross-process concurrency (two VS Code windows sharing storage) is within the LD5 limitation: identity checks make it refuse, not delete foreign data.
- **LD11 (Section 4)**: scope is every file this PR adds or modifies under `src/voice-pack/**`, `scripts/voice-*.cjs` and `src/test/**` (tests and helpers included). In scope, every function or test body is at most 40 lines, nesting at most 3, no nested ternary, and every file at most 250 lines, except E1-E3 below. Measured with NEW tracked `.failsafe/governance/evidence/issue-736/razor736.cjs` (vendored verbatim from the unmerged `fix/703` evidence script `razor703.cjs`, commit `e13cc15a`, plus one attribution line; usage `node razor736.cjs <extRoot> <files...>`; Mocha `suite(...)` wrapper callbacks are reported but excluded; `test(...)` bodies and helpers count). Research F5 closes as follows: `installVoicePack` split into `stageAuthenticatedPack` and `promoteStagedPack`; `verifyPrepared` split into `verifyInventory`, `verifyManifestHashes` and `verifySignedReceipt` and moved with `copyPayload` to NEW `prepared-pack.ts`; `requireKnownEntries` split into `requireApprovedTopLevel`, `requireSignedReceiptFiles` and `requireGroupEntries`; `probeVoicePackState` split into `readBoundedManifest` and `classifyPack` (behaviour unchanged); `writeSignedArtifacts` split into `writeOneOwned` and `rollbackOwned`, recording bigint `fstat` identity (today Number, line 66); test helper `writePackFixture` (47) and `setupVoicePackFixture` (45) split below 40; the PR's nested ternary at `voice-pack-install-test-helpers.ts:46` (`entry?.body instanceof Uint8Array ? entry : entry?.location ? handlers.find(...) : undefined`) becomes NEW helper `terminalSignedHandler(handlers, entry)` with an early return per case; `transactional-swap.test.ts` (273) and `voice-pack-detector.test.ts` (251) go under 250 by moving fixtures out. Every NEW test or fixture file (`transactional-swap-custody.test.ts`, `voice-pack-install-custody.test.ts`, `transactional-swap-fixture.ts`, `link-fixture.ts`, `voice-pack-detector-fixture.ts`, `voicePackConsoleFixture.ts`) is at most 250 lines; if `transactional-swap-custody.test.ts` would exceed it, the substitution cases split into `transactional-swap-substitution.test.ts`. Named exceptions (main-baseline over-limit items that this PR grows):
  - **E1** `bundle.cjs`: `main` 93 lines on main (`bundlePattern` 46 unchanged) grows to at most 96 and the file from 296 to at most 300. Cause: the one LD3 `writeBundledPin` call plus its two path constants, replacing the PR's 18-line inline block (PR head `main` 111, file 314).
  - **E2** `validate-vsix.cjs`: file 300 -> 304 lines and `main` 131 -> 134. Cause: the owner-fixed merge blob `8fcda747` (one import line and the two publisher-pin calls from the PR). Not changed further by this plan.
  - **E3** `src/test/ui/helpers/serveConsoleServerUI.ts`: file 503 lines on main (`wc -l`; `razor736.cjs` prints 504) grows to at most 509, `serveConsoleServerUI` 107 to at most 109 and `buildController` 45 stays 45. Cause: one import and one call of the moved PR voice fixture (`setupVoicePackFixture`, `acquireUiVoiceTrust`, `registerVoicePackRouteOnHarness` move to NEW `src/test/ui/helpers/voicePackConsoleFixture.ts`; PR head file 559).
- **LD12 (Windows link coverage)**: NEW test helper `linkDirectory(target, at)` = `fs.symlinkSync(target, at, process.platform === 'win32' ? 'junction' : 'dir')` in `src/test/voice-pack/link-fixture.ts`. The directory-link cases that skip on win32 today run on Windows with it: `safe-archive.test.ts:123`, `transactional-swap.test.ts:213` and `:231`, `voice-pack-detector.test.ts:211` and `:224`, `voice-pack-install.test.ts:93`, `:111` and `:152` (`grep -rn "win32" src/test/voice-pack src/test/extension/voice-pack-*.ts` at `d642913d`). File-symlink cases (`transactional-swap.test.ts:134`, `voice-pack-detector.test.ts:190`, `voice-pack-restart-auth.test.ts:102`, `voicePublisherReleaseGate.test.cjs:54`) stay skipped on Windows and are disclosed.
- **LD13 (citations)**: FX1003 (`src/test/docs/integration-contracts.test.cjs`) checks every `path:line` anchor. Edits move anchors in `docs/architecture/integrations/voice-pack.md` (cites `install-handler.ts` and `transactional-swap.ts` at lines including 98, 109, 137, 151, 174, 221), `docs/architecture/INTEGRATION_PORTFOLIO.md` F07 (`install-handler.ts:30`, anchor `const RELEASE_BASE`, line 33 today) and `docs/architecture/integrations/acp-devin.md:44` (`bundle.cjs:173`). All are rebound to the new lines; the portfolio scan-count table is re-verified against the merged tree and changed only if the check demonstrates it. `voice-pack.md` gains the LD5 threat boundary and LD8 recovery states.

## Phase 1: reconciliation with main

### Affected Files

- merge commit (LD1): main's 206 commits; only `FailSafe/extension/scripts/validate-vsix.cjs` needs a manual resolution (import order)
- `docs/META_LEDGER.md` - branch-local governance entries re-chained after main's tip (Ledger coordination)
- `.failsafe/governance/evidence/issue-736/MERGE.md` - NEW: merge-tree tree id, the three `git hash-object` results, re-chain map

### Changes

Run LD1. Verify the three blobs before any other edit. Run `npm ci` (lockfile unchanged by this PR), `npm run compile`, `npm run test:node` and the focused Windows mocha run on the merged tree before Phase 2, so later failures are attributable.

### Unit Tests

- `src/test/scripts/voicePublisherReleaseGate.test.cjs`, `src/test/docs/integration-contracts.test.cjs` and the embedded-runtime validator tests already on main run unchanged on the merged tree and pass (the merged validator calls the publisher gate twice and the runtime check once).

## Phase 2: public-only publisher pin

### Affected Files

- `FailSafe/extension/src/test/scripts/voicePublisherReleaseGate.test.cjs` - pin contract and packaging-site cases (first)
- `FailSafe/extension/src/test/scripts/voicePackAuth.test.cjs` - signer pin case
- `FailSafe/extension/src/test/voice-pack/publisher-auth.test.ts` - runtime pin cases
- `FailSafe/extension/scripts/voice-publisher-release-gate.cjs` - LD2, LD3 (at most 120 lines)
- `FailSafe/extension/scripts/bundle.cjs` - one `writeBundledPin` call (LD3, LD11)
- `FailSafe/extension/scripts/copy-ui-js.cjs` - one `mirrorTestPin` call (LD3)
- `FailSafe/extension/scripts/voice-pack-auth.cjs` - LD4
- `FailSafe/extension/src/voice-pack/publisher-auth.ts` - LD4

### Changes

LD2-LD4. Every test key is generated in memory per test; no key bytes are committed or written outside a per-test temporary directory.

### Unit Tests

- `voicePublisherReleaseGate.test.cjs` (13 contract cases, matching the owner's 13/13 set): canonical public LF accepted with the DER key id; canonical public CRLF accepted; PKCS8 private refused; private then public refused; public then private refused; two public PEMs refused; trailing text refused; leading text refused; RSA public refused; non-PEM refused; refusal happens before `readPackageBytes` is called (spy count 0); a different packaged public key is refused; equal packaged bytes accepted. Existing missing-key, symlink, size, duplicate-entry and 6.0.13 cases stay.
- same file (8 packaging cases, matching the owner's 8/8 set): `writeBundledPin` with no source returns `"absent"` and creates nothing; with a canonical key writes bytes equal to the source; with a private PEM throws and `dest` does not exist; with an existing `dest` throws EEXIST and leaves it unchanged; `mirrorTestPin` with a canonical key writes equal bytes; with no source removes a stale `dest`; with a private PEM throws and the stale `dest` is gone; neither function's output contains the string `PRIVATE KEY` for any refused input.
- `voicePackAuth.test.cjs`: `publisherKeyId` of a private PEM and of a public PEM with trailing text throws; of a canonical public PEM returns the same id as before.
- `publisher-auth.test.ts`: `parseCanonicalPinnedKey` accepts LF and CRLF canonical public PEMs and refuses private, dual and trailing-text input with `invalid pinned trust root`.

## Phase 3: Voice Pack transaction custody

### Affected Files

- `FailSafe/extension/src/test/voice-pack/transactional-swap-custody.test.ts` - NEW: TC1-TC11, TC14, TC17, TC18, TC20, TC23 (first; at most 250 lines, else TC3-TC9 and TC20 move to NEW `transactional-swap-substitution.test.ts`)
- `FailSafe/extension/src/test/extension/voice-pack-install-custody.test.ts` - NEW: TC12, TC13, TC15, TC16, TC19, TC21, TC22 (at most 250 lines)
- `FailSafe/extension/src/test/voice-pack/transactional-swap-fixture.ts` - NEW: `dirs`, `old`, `opsWithRename` moved from `transactional-swap.test.ts`, plus `ownedStage` and `sentinel`
- `FailSafe/extension/src/test/voice-pack/link-fixture.ts` - NEW (LD12)
- `FailSafe/extension/src/test/voice-pack/transactional-swap.test.ts` - adapted to the LD7 signature, fixture moved out (at most 230 lines)
- `FailSafe/extension/src/test/extension/voice-pack-install-test-helpers.ts` - `holdFetch(url)` barrier, per-test temp root (`TMPDIR`, `TEMP`, `TMP` set and restored in-process), nested ternary at line 46 replaced by `terminalSignedHandler` (LD11)
- `FailSafe/extension/src/voice-pack/uninstall-boundary.ts` - `assertRemovableVoicePack(folder, io = fs)` seam and `VoiceDirReadOps` type (LD9); LD11 split of `requireKnownEntries`
- `FailSafe/extension/src/voice-pack/owned-dir.ts` - NEW (LD5: `DirIdentity`, `OwnedDirOps`, at most 110 lines)
- `FailSafe/extension/src/voice-pack/prepared-pack.ts` - NEW (LD11: `copyPayload`, split `verifyPrepared`)
- `FailSafe/extension/src/voice-pack/transactional-swap.ts` - LD7 (`VoiceSwapOps` gains `rmdirSync`; disjointness checks kept), LD8 including the leftover-backup warning (at most 230 lines)
- `FailSafe/extension/src/voice-pack/voice-storage.ts` - NEW (LD9)
- `FailSafe/extension/src/voice-pack/install-handler.ts` - LD6 (including `reportCommitted`), LD9 plain `uninstallVoicePack` wrapper, LD11 split (at most 230 lines)

### Changes

Tests first (TC3-TC9, TC11, TC16, TC19, TC21 red against `d642913d` semantics; TC20 red against both `d642913d` and the iteration-1 LD7 order; TC1, TC2, TC10, TC14, TC18 green both before and after as guards), then `owned-dir.ts`, `prepared-pack.ts`, the swap, `voice-storage.ts`, the installer. Every test uses real directories under a per-test `fs.mkdtempSync` root; no fixed sleeps (installer holds are promise barriers the test releases).

### Unit Tests

- `transactional-swap-custody.test.ts`:
  - TC1 (probe 1) owned staging: `preserveVoiceInstallFailure` removes it and returns the original error instance
  - TC2 (probe 2) absent staging: returns the original error instance, no throw
  - TC3 (probe 3) staging path replaced by another directory with a sentinel: sentinel survives; result is `AggregateError` whose `errors[0]` is the original
  - TC4 (probe 4) staging path replaced by `linkDirectory` to a directory with a sentinel: link and target sentinel both survive
  - TC5 (probe 5) an identity whose path now holds a directory created before the transaction: `removeOwnedDir` returns `"foreign"`, directory and sentinel survive
  - TC6 (probe 6) `rename(prepared, final)` fails and the backup path is substituted with a foreign directory: foreign directory not promoted (`final` absent), foreign sentinel and the moved original both survive, `VoiceSwapError.recovery` is `{ state: 'unverified', movedTo: <backup> }`
  - TC7 backup substituted after successful promotion: install result returned, foreign sentinel survives, `cleanupWarnings` names the backup path as left untouched, `staleBackup` undefined
  - TC8 prepared substituted inside a failing `copyFileSync`: foreign sentinel survives, `errors[0]` is the copy error, previous pack intact, recovery `untouched`
  - TC9 substituted parent: storage root renamed away and replaced by `linkDirectory` to an external directory before `rename(final, backup)`: refused with a storage-root identity error, external directory unchanged, previous pack intact in the moved root, recovery `untouched`
  - TC10 double rename failure: both errors kept, recovery `{ state: 'retained', path: <backup> }` and the backup holds the previous manifest
  - TC11 uninstall inside the swap boundary: an injected `renameSync` hook calls `uninstallVoicePack(storageRoot)` before `rename(final, backup)`; the swap fails with ENOENT, recovery `untouched`, prepared removed, no `.old-` or `.new-` entry remains
  - TC14 partial preparation: `copyFileSync` fails on the third asset; prepared removed, original error instance rethrown, previous pack intact
  - TC17 `identifyRealDir` and `createOwnedChildDir` refuse when injected `lstatSync` reports `ino: 0n`, a link, or a file; after `createOwnedChildDir` refuses on `ino: 0n`, the directory it just created no longer exists (N2); with `rmdirSync` also injected to throw, the thrown error message contains the leftover path and the directory still exists
  - TC23 (N3) a pre-existing `voice-pack.old-earlier` directory holding a sentinel file sits beside a valid previous pack; a successful swap leaves it and its sentinel in place and `cleanupWarnings` contains a warning naming its path
  - TC18 restored rollback: `rename(prepared, final)` fails once; previous pack restored at `final`, original error instance rethrown
  - TC20 (G1) final substituted during validation: an `io` whose `readFileSync` hook fires only when the path equals `path.join(final, 'voice-pack.manifest.json')` exactly and only once (a flag; the earlier prepared-manifest read in prepared verification is at a different path and is not intercepted) - the last validation read inside `assertRemovableVoicePack(final, io)` - and first renames `final` to a side path and creates at `final` a pack-shaped foreign directory that itself passes validation, its manifest `builtAt` set to a sentinel value; the swap refuses with the previous-pack identity error, recovery `untouched`, the foreign directory (sentinel `builtAt`) and the side-path original both survive, no `.old-` entry exists and prepared is removed. Under the iteration-1 order (validate, identify, move, remove backup by identity) the same hook leaves the foreign directory deleted, so the test is red there
- `voice-pack-install-custody.test.ts` (real `installVoicePack` with the signed fetch fixture):
  - TC12 install held at the tarball fetch, `uninstallVoicePack` runs, fetch released: install reports `ok`, `final` is the new valid pack, staging removed
  - TC13 two installs held then released in either order: both report `ok`, `final` is one valid pack, no `.old-`/`.new-` entries, both stagings removed
  - TC15 staging replaced with a foreign directory after the swap (injected from the `onProgress` callback on `{ phase: 'install', status: 'success' }`): install reports `ok`, a cleanup warning names the path, foreign sentinel survives
  - TC16 staging replaced during the held download, then the checksum fails: thrown `AggregateError` keeps the checksum error first, foreign sentinel survives
  - TC19 `uninstallVoicePackWith` with an `io` whose `readFileSync` of `voice-pack.manifest.json` (the last validation read inside `assertRemovableVoicePack(packDir, io)`) swaps in a pack-shaped foreign directory that passes validation (sentinel `builtAt`): refused, the swapped-in directory and the side-path original both survive
  - TC22 (H1; replaces `transactional-swap.test.ts:194`) after promotion, staging removal throws: the test wraps `rmSync` on the Node `fs` module (restored in `finally`, the same module-patching technique `voice-pack-install-test-helpers.ts` uses for `loadPinnedVoicePublisherKey`) to throw `EBUSY` only for the staging path; `installVoicePack` resolves `ok`, `final` is the new valid pack, a cleanup warning on the output channel names the staging path, staging still exists, and no `error` progress event is emitted
  - TC21 (G5) `onProgress` throws on `{ phase: 'install', status: 'success' }`: `installVoicePack` resolves `ok`, `final` is the new valid pack, staging is removed, and no `error` progress event is emitted
- `transactional-swap.test.ts` (21 cases today; 20 after this change): `staging cleanup failure is warning after successful promotion` (line 194) is removed and replaced by installer-level TC22, because the swap no longer removes staging; `first installation promotes prepared pack and omits downloaded tarball` (line 63) changes its tarball assertion from "the tarball no longer exists" to "`final` contains no tarball and staging still holds it"; `rejects aliasing a destination inside staging` (line 208) passes a storage root nested in staging and still expects `/disjoint/`; `failed staging cleanup retains the original failure and both error causes` (line 248) and `successful staging cleanup preserves original error instance` (line 260) pass a `DirIdentity` from `createOwnedChildDir` (line 248's io becomes `{ ...fs, rmSync: throws }`) with unchanged assertions; the other 15 cases change only the call shape to the LD7 request object, with unchanged assertions; the dangling-backup and symlink-destination cases run on Windows through `linkDirectory`

## Phase 4: Section 4 conformance, Windows links, records

### Affected Files

- `FailSafe/extension/src/test/voice-pack/voice-pack-detector-fixture.ts` - NEW: `writePackFixture` split into at most 40-line helpers, moved from `voice-pack-detector.test.ts` (test file at most 200 lines)
- `FailSafe/extension/src/test/voice-pack/voice-pack-detector.test.ts`, `safe-archive.test.ts`, `src/test/extension/voice-pack-install.test.ts` - LD12 junction cases unskipped
- `FailSafe/extension/src/test/ui/helpers/voicePackConsoleFixture.ts` - NEW (LD11); `serveConsoleServerUI.ts` imports it
- `FailSafe/extension/src/voice-pack/voice-pack-detector.ts`, `scripts/voice-pack-sign-candidate.cjs` - LD11 splits, behaviour unchanged
- `.failsafe/governance/evidence/issue-736/razor736.cjs` - NEW tracked measurement script (LD11), committed with this plan iteration
- `docs/architecture/integrations/voice-pack.md`, `docs/architecture/INTEGRATION_PORTFOLIO.md`, `docs/architecture/integrations/acp-devin.md` - LD13
- `qor/references/glossary.md` - entries `transaction-acquired directory` and `canonical publisher pin`
- `docs/FEATURE_INDEX.md` - rows per Feature Inventory Touches
- `.failsafe/governance/evidence/issue-736/` - implementation, razor and qualification records

### Changes

Behaviour-preserving splits under the existing suites, then LD12, LD13, glossary and index rows.

### Unit Tests

- Existing `voice-pack-detector.test.ts` (13 cases), `voice-pack-restart-auth.test.ts`, `verifyVoiceReleaseCandidate.test.cjs` and `voicePackAuth.test.cjs` signer cases pass unchanged in assertion after the splits (signer case #25-#27 foreign record, collision and ENOSPC behaviour kept)
- The LD12 junction cases refuse a junction on Windows exactly as a symlink on POSIX: linked Piper directory and linked pack directory are `corrupt`, linked staging directory and linked storage ancestors are refused, a dangling backup junction is a collision

## Definition of Done

### Deliverable: reconciliation

- **D1**: PR #736 contains main `ad94b9dd` (or a recorded successor) through a real merge with owner-specified resolution.
- **D2**: the three blobs equal LD1 values after the merge commit; validator has one runtime and two publisher checks; release workflow has four `runtime-release-block` calls and the `!v*-voice` filter.
- **D3**: `MERGE.md`; ledger re-chained; `governance:ledger-fork` and `verify-ledger --post-anchor --boundary 382` pass.
- **D4**: `npm run test:node` and the Phase 1 focused Windows run pass on the merge commit.

### Deliverable: public-only pin

- **D1**: only an exact canonical Ed25519 SPKI public PEM can pass the gate, be packaged, be mirrored, be loaded at runtime or be used as the signer pin.
- **D2**: LD2-LD4 signatures and exports as written.
- **D3**: glossary `canonical publisher pin`; FEATURE_INDEX row.
- **D4**: the 13 contract and 8 packaging cases pass and, run against `d642913d`'s gate, the private, dual, trailing and leading cases fail.

### Deliverable: transaction custody

- **D1**: no Voice Pack code recursively deletes, promotes or restores a directory it did not acquire; every failure reports a verified recovery state.
- **D2**: LD5-LD10 signatures; no bare-path recursive removal export in `src/voice-pack/`.
- **D3**: glossary `transaction-acquired directory`; `voice-pack.md` threat boundary; FEATURE_INDEX rows.
- **D4**: TC1-TC23 pass on Windows (this host) in the focused mocha run and on Linux in exact-head CI; TC3-TC9, TC11, TC16, TC19, TC21, TC22 and TC23 fail when the custody checks are reverted in a scratch copy, and TC20 fails when LD7 is put back in the iteration-1 order.

### Deliverable: Section 4 and qualification

- **D1**: LD11 limits hold; Windows runs the LD12 directory-link cases.
- **D2**: `razor736.cjs` output recorded for every PR-touched TS/CJS file, showing no over-limit item other than E1-E3 within their stated bounds and zero nested ternaries. File-length bounds in LD11 (250, E1-E3) are `wc -l` counts (newline characters); `razor736.cjs` prints `split` counts, one higher for a file ending in a newline, and the evidence records both (N12).
- **D3**: the RESEARCH BRIEF entry #977 and every later branch-local entry re-chained at the merge per `MERGE.md`; implement and seal ledger entries; GOVERNANCE_INDEX "Last Reviewed" refreshed with the plan and evidence registered.
- **D4**: one push after local validation; exact-head CI green with the signing job "Sign candidate with OWNER PIN (never publish)" skipped; `@codex review` requested and every finding answered; per-issue evidence comments on #710 and #732 that state what is and is not proven (Owner admission A3). PR stays draft until the seal.

**Not claimed**: race-free containment; a published or signed Voice Pack; installed-host speech; owner key custody; #732 delivery.

## Feature Inventory Touches

| entry_id | operation | test_path | test_descriptor |
|---|---|---|---|
| FX491 | MODIFIED | `src/test/voice-pack/voice-pack-detector.test.ts` | probe returns absent, installed, stale or corrupt for the same fixtures after the split, and a junctioned pack directory is corrupt on Windows |
| FX492 | MODIFIED | `src/test/extension/voice-pack-install-custody.test.ts` | install keeps staging bound to its creation identity across downloads; foreign staging is never deleted; concurrent install and uninstall leave one valid pack or none |
| NEW (Voice Pack transaction custody) | NEW | `src/test/voice-pack/transactional-swap-custody.test.ts` | swap removes, promotes or restores only directories it acquired and reports untouched, restored, retained or unverified recovery |
| NEW (Voice Pack publisher pin custody) | NEW | `src/test/scripts/voicePublisherReleaseGate.test.cjs` | gate, bundle and test mirror accept only a canonical Ed25519 SPKI public PEM and write the validated bytes |

FX491 and FX492 are at `docs/FEATURE_INDEX.md` lines 619 and 620 on main and therefore on the merged tree (`git show origin/main:docs/FEATURE_INDEX.md | grep -nE '^\| FX49[12] '` -> `619:`, `620:`; the PR does not touch `docs/FEATURE_INDEX.md`, so the merged lines are main's); NEW rows take the next free numbers after FX1024 at implementation.

## CI Commands

- `npm ci` (in `FailSafe/extension`; lockfile unchanged by this PR)
- `npm run compile`
- `npm run lint`
- `npm run test:node`
- `npx mocha --ui tdd --timeout 60000 out/test/voice-pack/*.test.js out/test/extension/voice-pack-install*.test.js out/test/extension/voice-pack-auth-install.test.js` (Windows, this host)
- `npm run test:runner-coverage`
- `npm run governance:ledger-fork`
- `qor-logic verify-ledger --post-anchor --boundary 382`
- `qor-logic scripts plan_text_consistency_lint --check .failsafe/governance/plans/plan-v610-736-voice-pack-custody-reconciliation.md`
- exact-head CI on PR #736 (signing job skipped)
