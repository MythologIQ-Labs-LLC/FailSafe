# Third-Party Integrations

FailSafe v6.0.13 provides opt-in third-party capabilities in the Console's **Integrations** area. Each integration has its own trust boundary: some require local components or an MCP connection, while others, such as the Statewright AI card, only open the provider's website and do not establish an embedded connection. A visible card does not prove the provider is installed, compatible or governed by FailSafe. Check the current per-integration contract before installing software or sharing data.

What each integration does for the customer, what leaves the machine and which of its capabilities are real is recorded per integration in the [Integration portfolio](architecture/INTEGRATION_PORTFOLIO.md).

## Bicameral MCP (v1)

> **Compatibility notice (November 16, 2026):** This section documents FailSafe's **legacy** Bicameral v1 MCP integration, not a currently qualified connection to the restructured upstream Bicameral product. Bicameral's current MCP client forwards ToolRequest v2 to a separate local daemon, whose authority and review/signoff contract differs from the direct `bicameral.ratify` interface described below. The upstream consolidated product has no unified release and its Windows installed lifecycle is unqualified. **Do not use this historical setup/ratify guidance as authorization to install, upgrade, or connect a newer upstream version.** Bicameral-specific development is deferred for FailSafe v6.1.0 under [#692](https://github.com/MythologIQ-Labs-LLC/FailSafe/issues/692); the older opt-in code is retained without new compatibility claims.

[Bicameral MCP](https://github.com/BicameralAI/bicameral-mcp) maintains a per-workspace ledger of design decisions plus drift detection between those decisions and the code that bound them. When connected, FailSafe surfaces decision history, drifted bindings, and a one-click ratify/reject affordance for each open decision.

### Solo vs Team mode

The Integrations tab offers two install pickers. Both run `pip install bicameral-mcp` on your machine, then `bicameral-mcp setup` with the chosen mode flag. The choice affects only how the resulting `.bicameral/config.yaml` is laid out — there is no per-tier feature gating between the two modes:

| Mode | Picks | Suited for |
|---|---|---|
| **Solo** | `bicameral-mcp setup --mode solo` | Single-author workspaces. Decision ledger lives entirely under `.bicameral/`. |
| **Team** | `bicameral-mcp setup --mode team` | Shared workspaces. Setup expects the operator to commit `.bicameral/` to the repo so teammates inherit the ledger. |

Re-running install/setup against an already-configured workspace is safe: `pip install` is idempotent, and the setup CLI skips files that already exist.

### Supply-chain trust boundary

FailSafe **does not bundle** the Bicameral MCP server. The install action invokes `pip` against the operator's resolved Python interpreter, downloading from PyPI under the operator's credentials. This is a supply-chain trust decision: the operator is responsible for verifying the publisher (`bicameralai`) on PyPI, pinning a version, and reviewing what `bicameral-mcp setup` writes.

The spawn boundary is hardened against argv injection — `isSafeBicameralCommand()` allows only bare executable names matching `^[A-Za-z0-9][A-Za-z0-9._-]{0,63}$` or absolute paths under the operator's home tree; everything else is rejected with `not-installed`. Command-line arguments are passed as a literal array, never through a shell.

### v1 surface — four MCP tools

When the operator clicks **Connect**, FailSafe opens an MCP stdio session and calls four tools:

| Tool | Used for | Return shape (parsed) |
|---|---|---|
| `bicameral.history` | List feature-scoped decisions to render in the Integrations tab | `BicameralFeatureBrief[]` |
| `bicameral.preflight` | Decision-drift check run when a tier-3 action is queued for L3 approval (B-INT-2) | `BicameralPreflightResult` |
| `bicameral.drift` | Per-file drift status when a file path is supplied | `BicameralDriftStatus[]` |
| `bicameral.ratify` | Operator confirms or rejects a single decision | void (boolean status implicit in HTTP 200) |

The remaining 11 tools are surfaced via the **Advanced tools** section — see below.

### Advanced tools — the remaining 11 (B-INT-1)

The bicameral card carries a collapsed-by-default **"Advanced tools"** `<details>` section exposing the 11 tools beyond the v1 four. Each is a labelled invoke row with the minimal input it needs; a tool absent from the connected server's `capabilities` array (from `/api/integrations/bicameral/status`) renders disabled.

| Tool | Input | Governed |
|---|---|---|
| `ingest` | repo path | ✅ via `McpInterceptor` |
| `update` | decision id + payload | ✅ via `McpInterceptor` |
| `reset` | optional scope | ✅ via `McpInterceptor` |
| `resolveCompliance` | decision id + resolution | ✅ via `McpInterceptor` |
| `linkCommit` | commit SHA + decision id | ✅ via `McpInterceptor` |
| `search` | query | query — direct |
| `brief` | feature | query — direct |
| `judgeGaps` | feature | query — direct |
| `dashboard` | none | query — direct |
| `validateSymbols` | symbols | query — direct |
| `getNeighbors` | decision id | query — direct |

Each tool has a `POST /api/actions/bicameral-<tool>` route (`rejectIfRemote`-scoped, `409` when disconnected, `400` on a malformed body), registered via the `bicameralToolRoute` factory in `src/roadmap/routes/bicameralToolRoutes.ts`. State-changing tools route through the B151 governance interceptor seam; pure-query tools call the client directly.

### Preflight on the L3 approval card (B-INT-2)

When the governance pipeline routes a tier-3 (high-risk) action to the L3 approval queue, FailSafe runs `bicameral.preflight` against the target file. If the file conflicts with one or more prior bicameral decisions, the drift evidence is attached to the pending L3 entry (`meta.preflight`) and surfaces inline on the approval card as a "Conflicts with decision: …" line, so the operator sees the conflict *before* approving the action.

Preflight runs asynchronously, after the L3 entry is already queued — the approval card appears immediately and the conflict line is added on the next hub rebuild once preflight returns. When the Bicameral MCP client is absent or disconnected, the check is a silent no-op: the L3 entry stands without a conflict line.

### Drift in Sentinel + the Risks Register (B-BIC-17/18)

Each `bicameral.drift` and `bicameral.ratify` call also emits a `bicameral.verdict` event on the FailSafe event bus. Two governance surfaces consume it. **Sentinel** classifies the verdict (B-BIC-17): a `drifted` verdict is high-priority and notifying, while `ratified` and `in-sync` are benign — a notifying verdict is surfaced over the existing WebSocket broadcast channel (classification only; it is not turned into a Sentinel arbitration event). The **Risks Register** mirrors drift (B-BIC-18): a `drifted` verdict upserts a risk entry keyed `bicameral:{decisionId}` so it appears in the Risks tab; ratifying that decision closes the entry. The mirror is idempotent and exception-isolated — a register write failure never breaks the drift/ratify route response.

### Settings

These VS Code settings control the integration. They are machine-scoped: FailSafe reads them only from your user settings, so a workspace cannot set them.

- `failsafe.integrations.bicameral.command` (string, default `"bicameral-mcp"`) — executable to spawn for `--version` probe and MCP stdio session. Must satisfy the spawn-boundary validator described above, and is then resolved to a trusted absolute file: never one inside the workspace or the repository that contains it, and on Windows only an `.exe`. The install bridge resolves `pip` the same way and runs it from an empty temporary folder.
- `failsafe.integrations.bicameral.extraCommandRoots` (array, default `[]`) — extra anchored absolute roots accepted for the command path.
- `failsafe.integrations.bicameral.autoConnect` (boolean, default `false`) — when enabled, FailSafe runs the install-state probe at activation and opens an MCP session in the background if the workspace is already configured. Default off; the operator explicitly clicks **Connect** when ready.

The Settings tab surfaces a Bicameral MCP card with the current install state, version, autoConnect toggle, and a "Re-install / Re-setup…" shortcut that switches to the Integrations tab. The autoConnect flag is also writable from the card (HTTP `POST /api/integrations/bicameral/auto-connect` updates your user settings). Before v6.0.8 the card wrote the workspace settings; a value stored there is now ignored, so turn auto-connect on again if you had used the card.

### Route surface

All routes are local-only (gated by `rejectIfRemote`); the Console Server refuses requests originating outside `127.0.0.1`.

| Method | Path | Notes |
|---|---|---|
| `GET`  | `/api/integrations/bicameral/status` | Install probe (state + version + configPath + autoConnect). Safe to poll. |
| `POST` | `/api/actions/bicameral-install` | Bridge for the install picker. Body `{ mode: "solo" \| "team" }`. Per-step progress broadcast over WS as `bicameral.install.progress` / `bicameral.install.complete`. |
| `POST` | `/api/actions/bicameral-connect` | Opens the MCP stdio session lazily. 503 when the client is not wired. |
| `POST` | `/api/actions/bicameral-disconnect` | Closes the session. 503 / 409 on missing client / not-connected. |
| `POST` | `/api/actions/bicameral-history` | Returns `{ ok, features: BicameralFeatureBrief[] }`. |
| `POST` | `/api/actions/bicameral-drift` | Body `{ filePath: string }`. Returns `{ ok, drift: BicameralDriftStatus[] }`. |
| `POST` | `/api/actions/bicameral-ratify` | Body `{ decisionId: string, verdict: "ratify" \| "reject" }`. |
| `POST` | `/api/integrations/bicameral/auto-connect` | Body `{ enabled: boolean }`. Persists to your user VS Code settings (`FailSafe/extension/src/extension/bootstrapBicameral.ts:230` (`vscode.ConfigurationTarget.Global`)); a value in workspace settings is ignored. |

### License credit

Bicameral MCP is the work of the BicameralAI maintainers and is distributed independently of FailSafe under its own license. See the upstream README for the canonical license terms. FailSafe's wrapper code (client, install detector, install handler, route module, UI cards) is part of the FailSafe extension and ships under the FailSafe license; no Bicameral source is vendored or redistributed.

## Voice Pack (companion download)

Resolves [B195](BACKLOG.md) — the v5.0.0 VSIX hit 47.6 MB (vs 24.2 MB in v4.9.9) due to vendored Piper TTS + Whisper STT vendor binaries. Per the 2026-05-18 disposition decision, all voice functionality beyond system-native components ships as a **separate voice-pack download**. The base VSIX strips the heavy vendor binaries; voice substrate **code** stays in the extension and degrades gracefully when the pack isn't installed.

### What's in the pack

A single `failsafe-voice-pack-<version>.tar.gz` containing six vendor files (~86 MB uncompressed, ~28 MB gzipped):

| Path | Approx. size | Role |
|---|---|---|
| `piper/piper.min.js` | 46.7 MB | Piper TTS browser-side bundle |
| `piper/piper_phonemize.data` | 18.1 MB | Phoneme model data |
| `piper/piper_phonemize.wasm` | 0.6 MB | Phonemize WASM |
| `whisper/ort-wasm-simd.wasm` | 10.0 MB | ONNX Runtime SIMD (Whisper STT) |
| `whisper/ort-wasm-simd-threaded.wasm` | 10.0 MB | ONNX Runtime SIMD threaded |
| `whisper/transformers.min.js` | 0.9 MB | `@xenova/transformers` browser bundle |

The pack also contains a `voice-pack.manifest.json` declaring version, build timestamp, expected files, and SHA-256 of each.

### What stays in the base extension

Voice substrate code — controllers, audio pipeline, brainstorm voice integration — lives at `FailSafe/extension/src/roadmap/ui/modules/` (`tts-engine.js`, `stt-engine.js`, `whisper-loader.js`, `whisper-pipeline.js`, `voice-controller.js`, `voice-catalog.js`, `voice-settings.js`, `voice-status-badge.js`). All 12+ voice tests stay. None of these require the pack to load; they only require it to **execute** TTS playback or Whisper STT.

### Install / uninstall

Two operator-explicit paths:

1. **Command palette** — run `FailSafe: Install Voice Pack` (`failsafe.installVoicePack`). Companion `FailSafe: Uninstall Voice Pack` (`failsafe.uninstallVoicePack`).
2. **Settings tab → Voice Pack card** — Install / Update / Uninstall buttons; live progress per phase (download → verify → extract → manifest-verify); explicit Dismiss + Retry on error.

The pack lives at `context.globalStorageUri.fsPath/voice-pack/` (OS-correct VS Code per-user storage). The Console serves `/vendor` from that directory when the last check found a verified pack. The check runs at activation, after every install and uninstall in that window (failed ones included) and whenever the status is read, and takes effect without a restart (B418). A file changed between two checks is served as it is. A Console page that is already open may have to be reloaded before it loads an engine it could not load before. Existing voice substrate code reaches `../vendor/piper/piper.min.js` and `../vendor/whisper/transformers.min.js` without source-edits.

### Graceful degradation

When the pack is absent:

- `voice-pack-detector` reports `state: absent` (or `stale` / `corrupt`); status surfaced via `GET /api/integrations/voice-pack/status`.
- TtsEngine emits `error:piper_not_vendored` when it tries to fetch the missing piper bundle.
- Whisper-loader emits `whisper-load-failed` when transformers.min.js is unreachable.
- Voice UI elements render disabled with an "Install voice pack" affordance.
- Brainstorm text-only flow remains fully functional.

### Supply-chain trust boundary

Pack is distributed as a **GitHub Releases asset** alongside the matching extension version tag. The asset URL is constructed deterministically:

```
https://github.com/MythologIQ-Labs-LLC/FailSafe/releases/download/v<X.Y.Z>-voice/failsafe-voice-pack-<X.Y.Z>.tar.gz
```

Plus a companion `.sha256` file. Both download through `fetchAllowlisted` (`src/voice-pack/allowlisted-fetch.ts`), which follows redirects by hand, one hop at a time (#538): every hop, including the first, must be HTTPS on a GitHub download host (`github.com` / `objects.githubusercontent.com` / `codeload.github.com` / `release-assets.githubusercontent.com`, where GitHub now sends release assets) with no userinfo and the default port, and it is checked before it is requested. At most five redirects are followed. A response that the fetch redirected by itself (a wrapper that ignores manual mode) is refused before its body is read. Errors name only the requested URL's origin and path, never a signed asset link. The install report and the output log record the requested URL, the final URL (origin and path) and the tarball SHA-256. Tarball SHA-256 is verified before extraction; extraction failure leaves the prior pack intact (atomic-rename semantics). The `.sha256` file is published in the same release, so it detects a damaged download, not a replaced release. No `-voice` release is published yet (B287), so Install currently fails with HTTP 404.

This is a supply-chain trust decision consistent with other operator-installed integrations: the operator trusts GitHub Releases under MythologIQ's organization namespace, the same trust posture used for the extension itself.

### Version pinning

Pack version === extension version (single source of truth from `package.json`). Runtime accepts pack ≥ `requiredMinVersion` (downgrade-tolerant — a v5.2.0 extension keeps working with an installed v5.2.0 pack after the extension is downgraded to v5.2.0 from v5.2.1). When the extension version exceeds the installed pack version's minimum, the pack reports `state: stale` and the Settings card surfaces an **Update** button.

### Routes

All routes are local-only (gated by `rejectIfRemote`).

| Method | Path | Purpose |
|---|---|---|
| `GET`  | `/api/integrations/voice-pack/status` | Probe (state + version + manifestPath + missingFiles + requiredMinVersion + diskUsageBytes). Safe to poll. |
| `POST` | `/api/actions/install-voice-pack` | Bridge for install. Final report in body; per-phase progress over WebSocket as `voicePack.install.progress` / `voicePack.install.complete` / `voicePack.install.error`. |
| `POST` | `/api/actions/uninstall-voice-pack` | rm-rf voice-pack/; broadcasts `voicePack.uninstalled`. |

### VS Code settings

No new operator-visible settings in v1. The pack version is derived from the extension's `package.json`; redirect-allowlist is hardcoded; the download path is hardcoded to `MythologIQ-Labs-LLC/FailSafe` GitHub Releases. Future flexibility (custom GitHub repo, mirror URLs, signature verification) tracked in the Out of Scope section of the plan.

### Out of scope (v1)

- Cosign / Sigstore signed manifests (current trust: HTTPS-from-GitHub + SHA-256).
- Auto-update beyond manual reinstall.
- Per-platform pack variants (current Piper + Whisper assets are platform-neutral WASM/JS).
- Voice-pack mirror hosting / offline install.

### Test coverage

The Voice Pack **supply-chain trust boundary** is unit-covered:
`resolveVoicePackUrl()` version validation + canonical GitHub Releases asset
URL construction, the `ALLOWED_REDIRECT_HOSTS` redirect-target allowlist, and
the `installVoicePack()` SHA-256 mismatch abort are all exercised in
`src/test/extension/voice-pack-install.test.ts`. The Settings-card UI flow is
covered by the Playwright spec `src/test/ui/voice-pack.spec.ts`, which stubs the
GitHub Release download via `page.route()`.

Real Whisper transcription / Piper audio playback and a live tarball download
are a **deliberate, documented coverage trade-off** — the vendor binaries ship
as a separate companion download and are absent from CI by design. See
[`docs/TEST_COVERAGE_TRADEOFFS.md`](TEST_COVERAGE_TRADEOFFS.md) (B-B199-3 /
B-B199-6) for the full rationale and accepted residual risk.

### License credit

`piper-tts-web` is the work of its upstream maintainers. `@xenova/transformers` is the work of HuggingFace and the Transformers.js maintainers. ONNX Runtime is the work of the Microsoft ONNX Runtime project. All three are distributed under their own licenses (consult upstream READMEs). FailSafe's voice substrate code (engines, controllers, UI cards, install handler, route module) is part of the FailSafe extension and ships under the FailSafe license; no upstream source is vendored or redistributed in the base VSIX. The companion voice pack mirrors the existing license terms of each upstream.

## Open Design (nexu-io/open-design) — v1 provenance attribution

[Open Design](https://github.com/nexu-io/open-design) is an external agent dispatcher that writes generated artifacts under `.od/artifacts/<projectId>/` in the workspace cwd. FailSafe v5.3.0 ships a v1 observation-only integration that **attributes** agent runs to Open Design whenever the run's file edits land inside that subtree. This is a passive surface — FailSafe does not intercept Open Design's dispatch or gate its requests.

### Detection model — file-path-based

The detector inspects every file-edit event observed by `AgentRunRecorder.handleFileEdit(filePath)`. When the path matches `(^|/|\\).od[/\\]artifacts[/\\]<projectId>[/\\]...`, the active run gains a `provenance: { source: "open-design", projectId }` field. The Monitor Agents → Replay sub-view then surfaces an "Open Design" pill on that run's row.

The match is cross-platform (POSIX `/` and Windows `\` separators). No daemon probe, no env-var inspection, no PID lookup — purely file-path-based. This means:
- **No false positives** on workspaces without an active Open Design daemon — runs that don't touch `.od/artifacts/` are never tagged.
- **Silent false negatives** if Open Design changes its artifact-dir layout in a future release. The 0.8.x and 0.9.x layouts (`.od/artifacts/<projectId>/`) are confirmed stable; a v1.1 daemon-probe will provide a stronger signal.

### How to enable

The integration is **off by default**. Operators opt in via the VS Code setting:

```jsonc
// settings.json
{
  "failsafe.integrations.openDesign.enabled": true
}
```

Toggling the setting requires an extension reload to take effect (v1 limitation — runtime hot-toggle is tracked in the v1.1 roadmap below). When the setting is `false`, no detector is registered and `AgentRunRecorder` retains its prior behaviour exactly.

### What's surfaced

- An "Open Design" origin pill on each affected run card in the Monitor Agents → Replay sub-view.
- A `provenance: { source, projectId }` field on the persisted `AgentRun` record at `.failsafe/runs/<uuid>.json`.
- No automatic skill activation — see the discovery-vs-activation caveat below.

### Discovery vs activation caveat (qor-* skills)

FailSafe's qor-* skill suite is **discoverable** to Open Design (Open Design's skill loader can read the workspace's `.claude/skills/qor-*/SKILL.md` files), but Open Design does **not auto-activate** them when it dispatches a sub-agent run. Operators who want qor-* coverage on Open Design runs must explicitly invoke the relevant skill in their Open Design prompt (e.g., "use /qor-audit before applying these edits"). FailSafe surfaces this caveat in the Integrations tab once the operator enables the setting. An upstream PR adding auto-selection is tracked in the v2 roadmap.

### v1 limitations

- File-path detection only (no daemon probe, no env / PID).
- Per-run SSE attach is deferred to v1.1.
- Runtime toggle requires extension reload.
- Symlinks, junction points, and case-insensitive Windows path edges are not handled (v1.1 hardening).
- No L3 approval gating (interception is blocked upstream — see Q5 of the research brief).

### v1.1 roadmap

- Daemon-probe: HTTP version-probe at `127.0.0.1:7456` with TTL cache. Enriches provenance with daemon-confirmed `projectId` lookup; allows stronger signal when no `.od/` directory is present but a daemon is running.
- Vendored Open Design SSE contracts with Apache-2.0 attribution; per-run SSE attach + replay (opt-in operator consent flow).
- File-path edge cases (symlinks, case-insensitive Windows paths, junction points).
- Eliminate the "extension reload" caveat — true runtime toggle.

### Test coverage

- Provenance extractor (`extractOpenDesignProvenance`): 7 cases in `src/test/integrations/open-design/provenance.test.ts` (FX700).
- Type contracts + runtime guard: 7 cases in `src/test/integrations/open-design/contracts.test.ts` (FX701).
- `AgentRunRecorder.attachProvenance`: 4 cases appended to `src/test/sentinel/AgentRunRecorder.test.ts` (FX702).
- Detector wiring through `handleFileEdit`: 5 cases in `src/test/sentinel/AgentRunRecorder.provenance-detector.test.ts` (FX703).
- UI pill render (Playwright): 2 cases in `src/test/ui/open-design-attribution.spec.ts` (FX704).
- Bootstrap setting → detector construction: 3 cases in `src/test/extension/bootstrapSentinel-open-design.test.cjs` (FX705).

## Open Design v1.1 — MCP adapter + per-run SSE attach + daemon probe

Building on v1's file-path provenance, v1.1 adds three observation surfaces against a locally-running Open Design daemon (default `http://127.0.0.1:7456`). All three are opt-in and degrade gracefully when the daemon is unreachable.

### Surfaces

- **`OpenDesignDaemonProbe`** — `GET /api/version` HTTP probe with 5s timeout, 30s TTL cache, and discriminated failure modes (`refused`, `timeout`, `non_200`, `parse_error`). Operators get a precise hint instead of a stack trace.
- **`OpenDesignMcpClient`** — stdio MCP client (`od mcp`) transplanted from the Bicameral pattern: concurrent-connect coalescing, idle-disconnect (15min default), transport.onclose teardown, capability cache populated from `client.listTools()`, test seams via `clientFactory` + `transportFactory`. **v1.1 invariant — read-only only**: `callRaw()` rejects non-allowlisted tools at runtime with `WRITE_TOOL_NOT_ENABLED` before reaching the transport.
- **`OpenDesignSseClient`** — per-run `/api/runs/<runId>/events` SSE subscriber with line-by-line wire-format parsing, `Last-Event-ID` re-attach on reconnect, and capped exponential backoff (max 3 attempts; falls back to a `subscribe-error` sentinel event).

### MCP allowlist

Every tool name in `OpenDesignMcpAllowlist` is back-cited to the upstream `nexu-io/open-design@abe72af apps/daemon/src/mcp.ts` TOOL_DEFS by line number — no paraphrasing, no inference. The 7 read tools (`list_projects`, `get_active_context`, `get_artifact`, `get_project`, `get_file`, `search_files`, `list_files`) are admitted in v1.1; the 4 write tools (`create_artifact`, `write_file`, `delete_file`, `delete_project` — 3 of the 4 destructive) are REJECTED at runtime. `create_artifact` is refused even after an L3 approval (B-OD-8, #481); the other three stay rejected.

### Operator wizard

The `FailSafe: Register Open Design MCP Connection` command palette entry (`failsafe.openDesign.registerMcp`) runs a one-shot probe-then-connect flow. If the daemon is unreachable, the operator gets a warning with the specific reason. If reachable, the MCP client connects and surfaces the available tool count.

### Settings (all default `false`)

- `failsafe.integrations.openDesign.mcpEnabled` — pre-construct the MCP client at activation (vs. lazy construction on first wizard invocation). The daemon is NOT auto-probed at activation; the wizard runs the probe.
- `failsafe.integrations.openDesign.sseEnabled` — has no effect: the SSE client is constructed but nothing subscribes it to a run (B266).

### v1.1 limitations

- **Read-only only.** All 4 write tools rejected at runtime. `create_artifact` is refused even after an L3 approval (#481).
- **Single daemon URL** (`127.0.0.1:7456`). Multi-daemon discovery (several Open Design daemons) is planned (B-OD-10).
- **No AG-UI stream** (`/api/runs/:id/agui`) — deferred to v1.2 (B-OD-9).
- **No auto-register of FailSafe-as-MCP-server** in OD's registry. Manual wizard only (matches `feedback_no_ship_without_approval`).
- **Daemon lifecycle not managed.** FailSafe does NOT spawn or kill the OD daemon; only consumes when reachable.

### Test coverage (v1.1)

- Vendored `ChatSseEvent` contracts: 9 cases in `src/test/integrations/open-design/contracts/sse-chat.test.ts` (FX720).
- `OpenDesignDaemonProbe`: 7 cases in `src/test/integrations/open-design/OpenDesignDaemonProbe.test.ts` (FX721).
- `OpenDesignMcpClient`: 10 cases in `src/test/integrations/open-design/OpenDesignMcpClient.test.ts` (FX722).
- `OpenDesignSseClient`: 6 cases in `src/test/integrations/open-design/OpenDesignSseClient.test.ts` (FX723).
- `OpenDesignMcpAllowlist` (incl. 4-cycle Plan-Time Hallucination regression guard): 7 cases in `src/test/integrations/open-design/OpenDesignMcpAllowlist.test.ts` (FX724).
- `bootstrapOpenDesignMcp` (node:test using the require.cache vscode-stub pattern): 7 cases in `src/test/extension/bootstrapOpenDesignMcp.test.cjs` (FX725).

## Mermaid Chart MCP — installable via the governed installer (B-INT-13)

**Status:** **installable** via the governed installer — `FailSafe: Install MCP Integration (governed)` (`failsafe.mcp.installCatalog`). Picking it shows the #108 local risk score, then on modal confirm writes `{ "mcpServers": { "mermaid": { "command": "npx", "args": ["-y", "mcp-mermaid"] } } }` to `.mcp.json`. Verified install command (`mcp-mermaid`, hustcc). A discoverable Integrations-tab UI surface is the next slice (design-reference + visual verification per `feedback_design_reference_required`).

**What it is.** An MCP server exposing diagram tooling — primary tool `validate_and_render_mermaid_diagram` (validate Mermaid syntax + render). Read-only/compute; no workspace write surface.

**Why for FailSafe.** Render and *validate* governance diagrams as first-class, lint-checked artifacts instead of hand-drawn ASCII: the SHIELD lifecycle, the Bicameral decision graph, dependency/sequence graphs, and — directly relevant — the **Development Tracker's** Convergence + Recommended-Sequence sections (currently rendered as tables). A validate step means a malformed governance diagram fails fast rather than shipping broken.

**Governance posture (planned).** Govern through the existing `McpClientHost` substrate (same pattern as Bicameral/Open Design): read-only tool allowlist, no write tools, admit via the MCP-Registry scoring pattern (#108). Trust boundary: treat registration like installing a trusted extension; outbound render calls carry only diagram source, never repo/secret data.

**Open before build:** confirm transport (stdio vs remote), pin a version, decide render target (inline SVG in the console vs. a docs build step).

## Context7 MCP — installable via the governed installer (B-INT-14)

**Status:** **installable** via the governed installer — `FailSafe: Install MCP Integration (governed)` (`failsafe.mcp.installCatalog`). Picking it shows the #108 local risk score, then on modal confirm writes `{ "mcpServers": { "context7": { "command": "npx", "args": ["-y", "@upstash/context7-mcp"] } } }` to `.mcp.json`. Verified install command (`@upstash/context7-mcp`, Upstash). Read-only doc queries; the data-minimization redaction guard (queries carry only library id + topic) remains a build item before FailSafe routes any query through it.

**What it is.** An MCP server for up-to-date library/framework/SDK documentation — tools `resolve-library-id` (name → canonical id) + `query-docs` (fetch current API/config/migration docs). Read-only doc retrieval.

**Why for FailSafe.** Directly powers `/qor-research` and the **plan-time external-name verification** discipline (`feedback_verify_external_names_at_plan_time` + the B-INT-8 research-gate doctrine): before a plan's external API/SDK names ship to `/qor-audit`, Context7 verifies them against *current* docs — closing the ghost-helper / stale-API class of VETO at its source. Also useful for the integration contract reviews themselves (verifying each vendor's current auth/scope/lifecycle contract).

**Governance posture (planned).** Govern through `McpClientHost`; read-only query tools only. **Data minimization is the key control:** queries send only a library id + topic string — never repo source, plans, or secrets. Outbound network egress to the Context7 service (disclose + make opt-in, consistent with the dependency-admission lint's network-egress precedent).

**Open before build:** confirm transport + auth, pin behavior, define the redaction guard that prevents any workspace content from entering a query.

## Slack (notify-only) — B-INT-9 / #100

**Status:** shipped (v1). FailSafe posts governance **enforcement events** to a Slack **incoming webhook**. Notify-only and **non-blocking** — a Slack outage never affects any FailSafe workflow. The extension isn't agentic, so this is one-way notification posting, nothing more.

**Events posted:** `sentinel.verdict` (only on a blocking decision — VETO/BLOCK), `qorelogic.l3Queued`, `qorelogic.l3Decided`, `governance.driftDetected` → concise Block Kit cards (header + summary + a **link back to the local Command Center**). No interactive approvals (those need a full Slack app + signed verification — deferred); the operator acts in the console, not in Slack.

**Privacy:** messages carry only a sanitized path/summary — never raw prompts, content, or secrets (`mapGovernanceEvent` reads a fixed set of fields defensively).

**Config (disabled by default):**
- `failsafe.integrations.slack.enabled` — boolean.
- The incoming-webhook URL (**secret** — grants posting to the channel) is stored in VS Code Secure Storage with **FailSafe: Set Integration Credential**. Since v6.0.7 the `failsafe.integrations.slack.webhookUrl` setting is no longer read.

**Code:** `src/integrations/slack/` — `slack-notify.ts` (Block Kit builder), `slack-sender.ts` (injectable, non-blocking POST), `slack-notify-map.ts` (EventBus→notify mapping), `SlackNotifier.ts` (event subscription). FX825.

**Deferred:** full Slack-app interactivity (action callbacks, signing-secret verification) → a separate issue.
