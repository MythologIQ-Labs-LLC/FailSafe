# Voice Pack integration contract

Contract id: `voice-pack` (registry row `integration-contract-voice-pack`). Recorded against main `c36b9ee2`. Feature states use the five states defined in [the integration portfolio](../INTEGRATION_PORTFOLIO.md); the disposition is the owner's work-queue decision of 2026-10-18 (#538); COMPLETE means finish the named gaps, not that the integration is complete.

Legacy review: none; no review in `docs/research/integrations/` covers the Voice Pack.

**Owned files:**
- `FailSafe/extension/src/voice-pack/`
- `FailSafe/extension/src/extension/bootstrapVoicePack.ts`
- `FailSafe/extension/src/roadmap/routes/VoicePackRoute.ts`

Not owned here: the install and uninstall commands are registered in the shared `FailSafe/extension/src/extension/bootstrapServers.ts`. The Settings card `FailSafe/extension/src/roadmap/ui/modules/voice-pack-settings-card.js` is covered by the same-origin browser prefix row.

## Customer job

A user of the Console's voice features wants higher-quality local speech recognition and synthesis than the browser provides, installed on request and verified, without the base extension carrying large model files.

## Measurable value

Metric: base VSIX size saved by shipping speech binaries as a separate download, and the share of installs passing all six pinned browser-asset hashes. This v6.1.0 candidate validates a strict seven-file archive and six SHA-256 entries before staging `FailSafe/extension/src/voice-pack/safe-archive.ts:114` (`fail('manifest sha256 mismatch:`). Published v6.0.13 remains unchanged; the source candidate implements publisher-signature checks but awaits the owner-approved key, a signed release, and installed-host acceptance (#710/#732).
Baseline: no install count or size figure is recorded in the code, so both are unverified.

## Why not simply ask an agent

An agent can download a file, but it would not pin the pack to the extension version, check the checksum and every manifest hash, refuse an untrusted redirect, or attempt a recoverable directory replacement. A process crash or failed rollback can still require operator recovery.

## API documentation

none: `docs/integrations/INTEGRATION_DOCS_INDEX.md` has no Voice Pack row; the download uses the GitHub Releases asset URL built in code `FailSafe/extension/src/voice-pack/install-handler.ts:36` (`export function resolveVoicePackUrl(version: string): string {`).

## Privileges and scopes

No credential is used; each download is an anonymous HTTPS GET made one hop at a time in manual redirect mode `FailSafe/extension/src/voice-pack/allowlisted-fetch.ts:77` (`return await fetch(hop, { redirect: 'manual' });`).
Every hop, including the first, must be HTTPS on `github.com`, `objects.githubusercontent.com`, `codeload.github.com` or `release-assets.githubusercontent.com`, with no userinfo and the default port, and is checked before it is requested `FailSafe/extension/src/voice-pack/allowlisted-fetch.ts:103` (`assertAllowedUrl(current, prefix);`) against `FailSafe/extension/src/voice-pack/types.ts:63-68` (`'release-assets.githubusercontent.com',`); at most five redirects are followed `FailSafe/extension/src/voice-pack/types.ts:71` (`export const MAX_VOICE_PACK_REDIRECTS = 5;`).
The v6.1.0 candidate parses bounded gzip/USTAR internally without spawning `tar`, rejects archive links, unexpected paths/types and duplicate entries, and verifies all six hashes before creating payload files `FailSafe/extension/src/voice-pack/safe-archive.ts:126` (`export function extractValidatedVoiceArchive(`). Unsupported PAX/GNU extensions fail closed pending producer cross-platform qualification.
The installer requires a real, absolute storage root and rejects linked or non-directory ancestors before creating missing storage folders `FailSafe/extension/src/voice-pack/voice-storage.ts:16` (`export function requireVoiceStorageRoot(root: string): string {`). This is a preflight guard, not race-free OS directory-handle containment against a concurrently mutating same-user filesystem.
Installed files are promoted under the extension's global storage directory `FailSafe/extension/src/voice-pack/install-handler.ts:153` (`path.join(storageRoot.path, 'voice-pack')`); temporary downloads and extraction are staged in the OS temporary directory `FailSafe/extension/src/voice-pack/install-handler.ts:144` (`createOwnedTempDir(path.join(os.tmpdir(), 'failsafe-voice-pack-staging-'))`).

## Feature state

| Capability | State | Symbol | Reached from | Test (depth) | Notes |
|---|---|---|---|---|---|
| pack-install | verified-shipped | `installVoicePack` `FailSafe/extension/src/voice-pack/install-handler.ts:140` (`export async function installVoicePack(opts: InstallVoicePackOptions)`) | `FailSafe/extension/src/extension/bootstrapServers.ts:370` (`registerCommand("failsafe.installVoicePack"`) | `FailSafe/extension/src/test/extension/voice-pack-install.test.ts` (unit) | The tests stub fetch; no live download `FailSafe/extension/src/test/extension/voice-pack-install.test.ts:6` (`installFetchStub`). The v6.1 source candidate fails before download without a reviewed publisher pin; no published `-voice` release exists for live install ([B287]) |
| pack-uninstall | verified-shipped | `uninstallVoicePack` `FailSafe/extension/src/voice-pack/install-handler.ts:157` (`export function uninstallVoicePack(globalStoragePath: string): void {`) | `FailSafe/extension/src/extension/bootstrapServers.ts:394` (`registerCommand("failsafe.uninstallVoicePack"`) | `FailSafe/extension/src/test/extension/voice-pack-install-guards.test.ts` (unit) | - |
| install-state-probe | verified-shipped | `probeVoicePackState` `FailSafe/extension/src/voice-pack/voice-pack-detector.ts:199` (`export async function probeVoicePackState(`) | `FailSafe/extension/src/extension/bootstrapVoicePack.ts:50` (`await probeVoicePackState(globalStoragePath, requiredMinVersion)`) | `FailSafe/extension/src/test/voice-pack/voice-pack-detector.test.ts` (unit) | - |
| activation-wiring | verified-shipped | `wireVoicePack` `FailSafe/extension/src/extension/bootstrapVoicePack.ts:20` (`export async function wireVoicePack(`) | `FailSafe/extension/src/extension/bootstrapServers.ts:250` (`await wireVoicePack(context, consoleServer, extensionVersion);`) | `FailSafe/extension/src/test/extension/voice-pack-activation.test.ts` (unit) | Never downloads at activation `FailSafe/extension/src/extension/bootstrapVoicePack.ts:9` (`never downloads at activation`) |
| console-install-routes | verified-shipped | `setupVoicePackRoutes` `FailSafe/extension/src/roadmap/routes/VoicePackRoute.ts:26` (`export function setupVoicePackRoutes(`) | `FailSafe/extension/src/extension/bootstrapServers.ts:356` (`setupVoicePackRoutes(consoleServer.getExpressApp(), {`) | `FailSafe/extension/src/test/roadmap/VoicePackServing.test.ts` (route) | Install, uninstall and status over HTTP with a stubbed download and a test key; the Playwright spec stubs the install POST `FailSafe/extension/src/test/ui/voice-pack.spec.ts:3-4` (`Stubs the actual install/uninstall POSTs via page.route()`) |

## Inbound fields

From GitHub Releases: the pack tarball and its `.sha256` file for the extension's own version `FailSafe/extension/src/voice-pack/install-handler.ts:80` (`resolveVoicePackChecksumUrl(version), stagingTarball);`).
From the bounded in-memory archive: `voice-pack.manifest.json` with the exact requested `version`, six `expectedFiles`, and each SHA-256 `FailSafe/extension/src/voice-pack/safe-archive.ts:111` (`const hash = m.sha256[name];`).

## Outbound fields and egress

Repository content: no `FailSafe/extension/src/voice-pack/install-handler.ts:177` (`async function downloadToFile(url: string, destPath: string): Promise<VoicePackDownloadProvenance> {`).
Metadata: yes, four downloads (tarball, checksum, signed release record and detached signature) that carry the extension version in the URL, each up to six requests, gated by an operator click or command `FailSafe/extension/src/voice-pack/install-handler.ts:40` (`-voice/${PACK_FILENAME(version)}`).
Graph relationships: no `FailSafe/extension/src/voice-pack/install-handler.ts:120` (`return { ok: true, version: staged.manifest.version, finalPath,`).
Governance evidence: no; the install report and the output log record provenance (requested URL, final URL as origin plus path, sha256), not a ledger entry `FailSafe/extension/src/voice-pack/install-handler.ts:174` (`[voice-pack] provenance ${what}`).
Destination: GitHub Releases of `MythologIQ-Labs-LLC/FailSafe` `FailSafe/extension/src/voice-pack/install-handler.ts:33` (`const RELEASE_BASE = 'https://github.com/MythologIQ-Labs-LLC/FailSafe/releases/download';`); GitHub answers a release asset with a 302 to `release-assets.githubusercontent.com` (observed with curl on 2026-10-18, not tested against the live service), which the allowlist accepts.

## Transformations

The extension version selects the release tag `v<version>-voice` and asset name `FailSafe/extension/src/voice-pack/install-handler.ts:32` (`failsafe-voice-pack-${version}.tar.gz`).
The tarball's SHA-256 is compared with the published checksum before extraction `FailSafe/extension/src/voice-pack/install-handler.ts:57` (`sha256 mismatch: expected`).
A redirect's `Location` is resolved against the current hop, and the final URL is kept as origin plus path only `FailSafe/extension/src/voice-pack/allowlisted-fetch.ts:108` (`finalUrl: originAndPath(current)`).
The installer stages a replacement and uses a recoverable rename transaction; an interrupted process is not a fully atomic multi-directory commit `FailSafe/extension/src/voice-pack/transactional-swap.ts:117` (`io.renameSync(tx.prepared, tx.final);`).

## Persisted artifacts

The pack directory `<globalStorage>/voice-pack/` with its manifest and binaries `FailSafe/extension/src/voice-pack/install-handler.ts:110` (`return atomicSwapVoicePack({ staging, storageRoot, stagingTarball: staged.stagingTarball });`).
A temporary staging directory is removed after successful promotion on a best-effort basis, only while it still holds the identity captured when it was created, with a visible cleanup warning on failure `FailSafe/extension/src/voice-pack/install-handler.ts:126` (`removeOwnedDir(staging) === 'foreign'`). An unsuccessful install attempts the same identity-bound cleanup without masking its original error `FailSafe/extension/src/voice-pack/transactional-swap.ts:216` (`removeOwnedDir(staging, io)`).
Nothing is written to the workspace `FailSafe/extension/src/voice-pack/install-handler.ts:144` (`createOwnedTempDir(path.join(os.tmpdir(), 'failsafe-voice-pack-staging-'))`).

## Graph links

Implemented: none `FailSafe/extension/src/voice-pack/install-handler.ts:120` (`finalPath,`).
Proposed: none; the pack holds no governance data (unverified: no proposal exists).

## Customer UI and actions

Command palette: "FailSafe: Install Voice Pack" and "FailSafe: Uninstall Voice Pack" `FailSafe/extension/package.json:247-252` (`"title": "FailSafe: Install Voice Pack"`).
Console Settings card with Install, Update and Uninstall buttons that POST `/api/actions/install-voice-pack` or `uninstall-voice-pack` `FailSafe/extension/src/roadmap/ui/modules/voice-pack-settings-card.js:191` (`/api/actions/${action}`).
Status from `/api/integrations/voice-pack/status` (state, version, missing files, disk use) `FailSafe/extension/src/roadmap/routes/VoicePackRoute.ts:43-51` (`diskUsageBytes,`).
Progress events are broadcast over the Console WebSocket `FailSafe/extension/src/roadmap/routes/VoicePackRoute.ts:64-68` (`"voicePack.install.progress"`).

## Governance policy and enforceability limits

Enforced: a hop that is not HTTPS, not on an allowlisted host, carries userinfo or names a port is refused before it is requested `FailSafe/extension/src/voice-pack/allowlisted-fetch.ts:45-56` (`redirect target rejected: host ${u.hostname} not in allowlist`).
Enforced: a response the fetch redirected by itself (`redirected`, or a response URL that is empty or differs from the requested hop) or an opaque redirect is refused before its body is read, so a fetch that ignores manual mode cannot deliver a body from another host `FailSafe/extension/src/voice-pack/allowlisted-fetch.ts:60-72` (`the fetch followed a redirect itself`).
Enforced: error text names only the requested URL's origin and path or a refused hop's host, so a signed asset query never reaches an error, a progress event or the log `FailSafe/extension/src/voice-pack/allowlisted-fetch.ts:107` (`HTTP ${res.status} for ${originAndPath(url)}`).
Enforced: a checksum or manifest-hash mismatch aborts before replacement, and the original failure is propagated `FailSafe/extension/src/voice-pack/install-handler.ts:151` (`throw failInstall(opts, staging, err);`). If promotion fails, the old pack is restored where its identity can be verified, and the error message names one of five recovery states `FailSafe/extension/src/voice-pack/transactional-swap.ts:172` (`previous voice pack retained at`); see Transaction custody and recovery states below.
Enforced: the Console routes refuse non-loopback callers `FailSafe/extension/src/extension/bootstrapServers.ts:360-364` (`Forbidden: local access only`).
Limit: a same-release checksum alone cannot authenticate the publisher. The v6.1.0 source candidate now requires an Ed25519 signed release record bound to the archive and raw manifest digests before promotion, using an owner-approved key bundled in the VSIX. No approved key or signed customer release is available yet, so the candidate correctly refuses real installation (#732) ([B287]) `FailSafe/extension/src/voice-pack/install-handler.ts:43` (`const resolveVoicePackChecksumUrl = (version: string): string =>`).
Limit: a fetch that ignores manual mode has already requested every hop it followed by the time the response is refused; the guard keeps its body out, not the request `FailSafe/extension/src/voice-pack/allowlisted-fetch.ts:60` (`function assertNotFollowed(res: Response, hop: string, prefix: string): void {`).
Limit: the Console install route starts the download with no VS Code confirmation `FailSafe/extension/src/roadmap/routes/VoicePackRoute.ts:60-63` (`const report = await installVoicePack({`).

Uninstall refuses a directory unless its bounded ownership manifest declares the canonical six assets, and all entries are known, ordinary files or directories; a corrupted or missing asset may still be removed when the manifest is valid. Unknown content and linked subdirectories cause a refusal without deleting any files. This is a preflight policy, not race-free containment against same-user concurrent mutation `FailSafe/extension/src/voice-pack/uninstall-boundary.ts:94` (`export function assertRemovableVoicePack(folder: string, io: VoiceDirReadOps = fs): void {`).

Probe safety: the installed manifest is bounded to 64 KiB, must identify exactly six canonical assets and SHA-256 digests, and never authorizes arbitrary path traversal or symlink reads. Ordinary asset reads are bounded individually and cumulatively. The installed tree must also contain the persisted signed publisher record and signature: each bounded non-link file is checked against the owner-pinned Ed25519 key and the current raw manifest hash on every activation or status probe. An unsigned, forged, linked, missing-key or foreign-content pack is CORRUPT rather than INSTALLED `FailSafe/extension/src/voice-pack/voice-pack-detector.ts:199` (`export async function probeVoicePackState(`). This is read-only preflight, not a race-free filesystem security guarantee.

Installed-version preservation in the draft: an existing, validly publisher-signed, newer Voice Pack cannot be replaced by an older requested release. This is checked before download and again immediately before promotion, without a network request. This is not a persistent anti-rollback counter after uninstall or corruption, and requires the approved release signer (#732). Source: `FailSafe/extension/src/voice-pack/signed-version-guard.ts:16` (`export async function refuseSignedVoiceDowngrade(`).

Publisher trust in the draft #732 implementation: a source-controlled, reviewed Ed25519 public key is carried into the actual VSIX bundle, and the installer refuses before network transfer if it is missing. Signed release record and detached signature bytes are fetched with the same allowlisted manual redirects, individually size bounded, and checked against canonical repository/tag/version, key identity, the downloaded archive SHA-256, and the extracted manifest SHA-256 before pack promotion. The exact signed record and detached signature are copied into the atomically promoted pack and revalidated against the manifest during later activation without a network request. Code: `FailSafe/extension/src/voice-pack/publisher-auth.ts` (`verifyVoicePublisherAttestation`), `FailSafe/extension/src/voice-pack/release-attestation-fetch.ts` (`verifyPublisherBeforePromotion`), and `FailSafe/extension/src/voice-pack/install-handler.ts:88` (`await verifyPublisherBeforePromotion`). This is **unmerged candidate behavior** and does not establish an approved key, actual release publication or installed-host speech functionality. The release validator now **refuses a v6.1.0-or-later source release with no bounded, regular Ed25519 publisher key** and rejects a packaged VSIX without the exact reviewed source key bytes. The gate preserves the published v6.0.13 baseline and is sourced from `FailSafe/extension/scripts/voice-publisher-release-gate.cjs:101` (`requirePublisherPinForRelease`). This checks packaging consistency, **not** owner signing authorization, an actual release, or full installed-host acceptance. The source key must be a canonical publisher pin: exactly one Ed25519 SPKI public-key PEM block, byte-identical to its own canonical re-export with LF or CRLF line endings and nothing else; a private key, extra text or a second block is refused. Packaging copies the bundled pin with an exclusive create and never generates or replaces it (#736).

## Transaction custody and recovery states (#736)

A transaction-acquired directory is one the installer created exclusively (`mkdtemp` or non-recursive `mkdir`) and whose bigint device and inode identity it captured at creation `FailSafe/extension/src/voice-pack/owned-dir.ts:4` (`A transaction-acquired directory is one this transaction created exclusively`). Only such a directory, while it still holds that identity, is ever recursively removed; the storage root and an existing installed pack are identified but never claimed as owned. Before the existing pack is moved aside, the swap identifies it, validates it, and then rechecks the pack, storage root and prepared identities with no other I/O in between `FailSafe/extension/src/voice-pack/transactional-swap.ts:101` (`io.renameSync(final, tx.backup);`). A rollback renames the backup back only while it holds the previous pack's identity and the destination is absent.

Threat boundary: the identity checks are made at each phase boundary and immediately before each rename or recursive removal. They are not atomic against a concurrent process running as the same user that swaps a path between the check and the operation, nor against inode reuse; Node offers no handle-relative rename or unlink, so race-free containment is not claimed. A filesystem that reports inode 0 cannot provide identity, and installs on it fail closed. File-ID stability is verified on NTFS only; on ReFS (Dev Drive) or FAT/exFAT a post-move check can fail closed and leave `voice-pack.old-<token>` with recovery `unverified`. When identity capture fails right after creation, the non-recursive `rmdirSync` cleanup acts on whatever is at the path at that moment, so a junction or symlink swapped in after `mkdir` is unlinked (the link only, never its target). Directory links are tested with Windows junctions; file-symlink cases still need the Windows symlink privilege and stay skipped there.

The original error of a failed replacement is never replaced. When the outcome is `untouched` or `restored` and no cleanup or rollback step also failed, the original error itself is rethrown. Otherwise the thrown error is an `AggregateError` whose first entry is the original error, and its message names exactly one recovery state with a fixed phrase. The states:

- `untouched`: no previous pack was moved ("no previous voice pack was moved").
- `restored`: the previous pack was renamed back after its identity was verified ("previous voice pack restored at <path>").
- `retained`: the backup path still holds the previous pack's identity but it was not restored, because the restore failed or was not attempted (destination present or its check failed) ("previous voice pack retained at <path>; restore failed").
- `unverified`: the directory at the destination was moved, and the moved-to path no longer holds the previous pack's identity; nothing was restored or deleted.
- `indeterminate`: the identity check of the moved-to path itself failed, so whether it still holds the previous pack cannot be known; no rollback was attempted and nothing was restored or deleted.

After a successful install, cleanup is best effort and reported as warnings, never as a failed installation. A leftover `voice-pack.old-<token>` from an earlier `retained` or `unverified` outcome is never deleted automatically; a later successful install lists it as a warning `FailSafe/extension/src/voice-pack/transactional-swap.ts:126` (`LEFTOVER.test(name) && name !== own`).

## Failure, offline, stale and permission semantics

Offline or HTTP error: install fails with "download failed: HTTP <status> for <URL>" ("checksum fetch failed: ..." for the checksum) and nothing changes `FailSafe/extension/src/voice-pack/allowlisted-fetch.ts:107` (`HTTP ${res.status} for`).
A pack older than the extension is reported stale and is not served `FailSafe/extension/src/extension/bootstrapVoicePack.ts:51-60` (`Only set the path when fully installed.`).
The Console serves `/vendor` from the pack and reads its path on each request `FailSafe/extension/src/roadmap/services/ConsoleRouteRegistrar.ts:171-174` (`const pack = this.host.getVoicePackPath();`). The path is set only from a check that says installed: at activation, after every install or uninstall, failed ones included, and on every status read `FailSafe/extension/src/roadmap/routes/VoicePackRoute.ts:40` (`await deps.onPackStateChanged(probe);`). Between two checks a file changed on disk by a process of the same user is served as it is.
A missing or hash-mismatched file reports corrupt with the missing files `FailSafe/extension/src/voice-pack/voice-pack-detector.ts:181` (`if (bad.length) return`).
No global storage: the command reports an error `FailSafe/extension/src/extension/bootstrapServers.ts:372` (`Voice Pack: globalStorage unavailable.`).
No `v*-voice` release exists (`gh release list`, 2026-10-18) and no workflow publishes one, so today every install fails with HTTP 404 ([B287]) (unverified in code: observed with `gh release list` on 2026-10-18).

## End-to-end scenario and measurable acceptance

Scenario: open Console Settings, click Install, watch download, verify, extract and manifest-verify progress, and see the card report installed with the extension's version `FailSafe/extension/src/voice-pack/install-handler.ts:86` (`emit(opts, { phase: 'manifest-verify', status: 'success' });`).
Metric: a checksum mismatch or an extract failure leaves the prior pack unchanged (threshold: zero changed files) `FailSafe/extension/src/test/extension/voice-pack-install.test.ts:24-37` (`SHA256 mismatch aborts before extract`); the redirect rule is held by `FailSafe/extension/src/test/extension/voice-pack-install-redirects.test.ts:95` (`V3 an off-allowlist intermediate hop is refused before it is requested`) and `FailSafe/extension/src/test/extension/voice-pack-install-redirects.test.ts:166` (`V9 a fetch that follows redirects itself despite manual mode is refused`).
Existing tests: unit tests with a stubbed fetch but genuine gzip/USTAR fixture bytes, plus `FailSafe/extension/src/test/ui/voice-pack.spec.ts:1` (`Phase 6 of plan-qor-voice-substrate-extraction`) (playwright-stubbed).
Installed-extension test: none downloads a real pack (unverified).

## Recommended disposition

Owner decision 2026-10-18 (#538), accepting the recommendation: **MAINTAIN**. Install, verify, swap and uninstall are built and tested with stubs, and the download now follows GitHub's current redirects under a per-hop allowlist; what remains is publishing a release ([B287]).

## Open defects

No Voice Pack release has been published. In the hardened source candidate, missing owner trust refuses before download; a future provisioned key with no matching signed release produces an explicit verification/download refusal [B287] `FailSafe/extension/src/voice-pack/install-handler.ts:33` (`MythologIQ-Labs-LLC/FailSafe/releases/download`).

## Build-time dependency boundary — v6.1.0 candidate (#707)

The 6.0.13 source originally carried `piper-tts-web` and `@xenova/transformers` in the **core root** `devDependencies`. This made ordinary `npm ci` attempt a native `onnxruntime-node@1.20.1` CUDA download via Piper, even though the shipped voice experience uses browser JS/WASM and the base VSIX excludes the separately downloaded voice pack. FailSafe governance is not a general-purpose inference runtime.

Draft #712 proposes removing those root devDependencies and their unreferenced lock graph, preserving already committed browser assets, and supplying an explicit version/integrity-pinned `vendor:voice` workflow which obtains only the two npm tarballs and never installs their transitive native dependencies. `vendor:piper` stays as a pinned Piper-only compatibility entrypoint; `bundle.cjs` fails if required committed assets are absent. The vendor files document exact sources, filenames, and operator actions.

The tool is split across `scripts/vendor-voice.cjs` (command and exports), `vendor-voice-source.cjs` (pins, download, archive members), `vendor-voice-fs.cjs` (path guards, the bounded hash of an existing asset, the shipped-file inventory and the committed-asset check `bundle.cjs` runs), `vendor-voice-transaction.cjs` (staged replacement and rollback) and `vendor-voice-verify.cjs` (read-only verification). An existing asset is hashed through a descriptor that never reads more than 75 MiB plus one byte; an empty or larger existing asset is refused, and the build tells the operator to remove it before re-vendoring. `.gitattributes` marks the piper and whisper vendor directories `-text`, so a Windows checkout keeps the exact committed bytes that `verify:voice-pins` compares. Native plan: `.failsafe/governance/plans/plan-707-voice-dependency-isolation.md`.

**This is a candidate, not a shipped or qualified property.** The exact-head clean `npm ci`, cross-platform build/VSIX, voice browser execution, release package integrity and native governance must pass before these claims become a release guarantee. The archive extraction/installer security issues in #710 remain independent of this build-time separation.
