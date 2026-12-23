# Plan: an installed Voice Pack is served, and ragEnabled false stops the event store

**change_class**: hotfix
**doc_tier**: standard
**terms**: none
**iteration**: 2
**Risk Grade**: L2
**Baseline**: `9736a2cc`
**Branch**: `fix/voice-b418-rag-b419`

This plan is written before the change. No product file is changed until it has a PASS. A prototype outside the repository was used to check the design; the red and green results below come from it. The change, with tests and documents, is one patch (`iter2/full.patch`) that applies on the baseline.

**boundaries**:
- limitations: tests run on Linux with a real `ConsoleServer` over HTTP, a stubbed download and packs signed by a test key, not in an installed VS Code, not on Windows or macOS, and no speech engine is run; the two command palette commands get the same change as the Console routes, but no test runs those commands; between two checks a file changed on disk by a process of the same user is served as it is (the contract's existing threat boundary); an install or uninstall made in another VS Code window, also a failed one that leaves an unverified folder, is noticed at the next status read, install or uninstall in this window, or window reload; a Console page that is already open may have to be reloaded before it loads an engine it could not load before; on Windows, by reading only, a browser that is loading a pack file can hold it open, so that a move or removal during an update or uninstall fails; the check after a failure then decides what is served; a `sentinel.yaml` that is not valid YAML is passed over whole, as today, so a `false` in it does not count; a value in a VS Code `settings.json` that is not a boolean counts as not given, and whether VS Code hands such a value on was not tested
- not fixed here: a `sentinel.yaml` that comes with a cloned repository can turn storing on over a user's own `false`, which is today's order for every value of that file; the Configuration Reference now says so, and whether a user's `false` should win is the owner's decision (B-NEW); the rest of #732 (owner-approved publisher key, signed release, proof on installed hosts), so the issue stays open; `VscodeConfigProvider`, an adapter that nothing constructs, stays without the new value
- non_goals: B420 and B421; deleting stored events; applying `ragEnabled` to a running Sentinel; showing the setting in the Console; hashing pack files on each request
- exclusions: any change to the signature, publisher, version, archive or path checks of the pack; any change to `package.json`, to the seeded `sentinel.yaml`, to the default (`true`) or to the store; version bump, tag or publication

## Open Questions

None that this plan needs answered. Left to the owner (B-NEW): should a `false` in the user's settings win over `ragEnabled: true` in a workspace's `sentinel.yaml`? The plan keeps the order of today.

## Changes since iteration 1

The code for B418 is unchanged. The code for B419 changes in one line (B4).

- **B1**: the Unreleased line about settings that do not do what their names say no longer names `failsafe.sentinel.ragEnabled`, in both changelogs.
- **B2**: both changelogs, FX494, `docs/INTEGRATIONS.md` and D1 say when the pack is checked and that a pack that fails is not served from then on, in place of "only while it passes".
- **B3**: the changelogs, the README and the three wiki pages name `.failsafe/rag` as the store that `false` stops, and say that the governance ledger still records each verdict with path and content hash. Checked with the real ledger, daemon and engines (LD10).
- **B4**: fixed in code. A value in `sentinel.yaml` that is not a boolean is passed over and the VS Code setting decides (LD7, S6). The Configuration Reference and the changelogs say so.
- **N1, N3, N7**: README `evidenceRefs` row and the same sentence on the Ledger page, the JSONL file name, and the run-on sentence are corrected. **N2, N6**: named in the boundaries, N6 also in the Configuration Reference and the backlog. **N4**: S5 now stops and resumes one Sentinel. **N5**: V9.
- Found while revising: B371 in the backlog cites a line of `ConfigManager.ts` that moves; the citation moves with it.

## Locked Decisions

- **LD1 What is wrong today (B418), reproduced on compiled code over HTTP.** `setupAllRoutes` runs in the `ConsoleServer` constructor and mounts `/vendor` only if the pack path is known then, which it never is. After activation with a signed pack, and after an install through the Console route (answer 200), the path is set, but a file that only the pack has gives 404. When the routes are set up after the path is known, it gives 200.
- **LD2 What a working mount would expose, reproduced with that late mount.** The path is not set again when an install or uninstall fails, nor when a status read finds the pack changed. A pack that the status calls `corrupt` was still served. CHANGELOG already says that such a pack "is not used", so the mount alone would make that sentence false.
- **LD3 The path is read on each request.** The `/vendor` handler asks for the path and hands the request to the same `express.static` with the same options, or goes on to the built-in files when the path is null. Containment is that of `express.static`, as intended before. A folder that is gone falls through as well. The handler has the four lines of the old block, so no cited line in `ConsoleRouteRegistrar.ts` moves (586 lines, unchanged).
- **LD4 The path is set only from a fresh check that says `installed`.** `probeVoicePackState` is unchanged: files, manifest, signature, publisher and version. It now also runs after a failed install or uninstall, and a status read passes on the result it already has, so the pack is not hashed twice. A result of `absent`, `stale` or `corrupt`, or an error, sets null.
- **LD5 Install, uninstall and rollback need no restart.** The check after a failed update finds the previous pack when it was untouched or put back, and it stays served. When it was not put back, whatever stands in its place has to pass the check. The original error of a failed install or uninstall reaches the caller as before; `reprobeAndSet` does not throw.
- **LD6 What is wrong today (B419), reproduced with a real `ConfigManager` and `SentinelDaemon`.** `getConfig()` has no `ragEnabled`, so `initializeRagStore` falls back to `true`. With `false` in the VS Code settings or in `sentinel.yaml` one observed file still gives one stored row in `.failsafe/rag/sentinel-rag.db`.
- **LD7 Precedence as for the other values, but only booleans count.** `sentinel.yaml`, then the VS Code setting, then `true`; the first of them that is a real boolean decides. So `no`, `off`, `"false"` or an empty value in the file cannot switch storing on over a `false` in the VS Code settings. With no VS Code value the default `true` applies, and the Configuration Reference says that such values do not count. The other values of the file are not validated, as today. The file FailSafe seeds does not name `ragEnabled`, so the VS Code setting works in a seeded workspace. `SentinelDaemon.ts` needs no change: it already reads this field.
- **LD8 Read when Sentinel starts.** That is where the store is opened today. A change counts after a window reload, or after monitoring is stopped and resumed in the Console. With `false` neither the folder nor a file is created. Consumers: only `getRecentObservationIds`, which then gives an empty list, so new checkpoints carry no `evidenceRefs` (the same holds for the JSONL fallback today). Revert does not purge this store (`hub-revert-deps.ts` answers 0).
- **LD9 The type is optional.** `ragEnabled?: boolean`, absent means on, so the ACP proxy's `FileConfigProvider`, which has no Sentinel, stays as it is.

- **LD10 What `false` does not stop.** Only the store in `.failsafe/rag` stops. Run with the real daemon, engines and SQLite ledger and `false`: no `rag` folder, and for each of two files one ledger entry with path, SHA-256, decision and summary, and one line in `.failsafe/logs/transparency.jsonl` with path, decision and summary. No text of the files was found under `.failsafe`; with `true` it is in `sentinel-rag.db`. A ledger entry has no hash when the file could not be read, such as after a deletion.

## Phase 1: the Voice Pack is served (B418)

### Affected Files

- `FailSafe/extension/src/roadmap/services/ConsoleRouteRegistrar.ts` - `/vendor` reads the path on each request (586 lines, unchanged)
- `FailSafe/extension/src/roadmap/routes/VoicePackRoute.ts` - check after failed installs and uninstalls too, and pass on the status result (115 to 114 lines)
- `FailSafe/extension/src/extension/bootstrapVoicePack.ts` - `reprobeAndSet` accepts a result that was just read (62 to 64 lines)
- `FailSafe/extension/src/extension/bootstrapServers.ts` - the two commands check after a failure too (527 lines, unchanged)
- `FailSafe/extension/src/test/roadmap/VoicePackServing.test.ts` - NEW
- `FailSafe/extension/src/test/roadmap/ConsoleRouteRegistrar.test.ts` - three FX494 tests become one (346 to 324 lines)
- `docs/architecture/integrations/voice-pack.md` - how the pack is served, the cited lines that moved, and `console-install-routes` becomes `verified-shipped` with the new test
- `docs/architecture/INTEGRATION_PORTFOLIO.md` - states and test depth of the voice-pack row
- `docs/INTEGRATIONS.md` - replaces "at first route registration"
- `docs/FEATURE_INDEX.md` - row FX494
- `docs/BACKLOG.md` - B418 done; #732 and B287 stay open
- `CHANGELOG.md` and `FailSafe/extension/CHANGELOG.md` - one new line under Unreleased, Fixed

### Changes

- `setupAllRoutes`: `app.use("/vendor", (req, res, next) => ...)` with the path from `getVoicePackPath()`, still before the default static files and after the host guard.
- `onPackStateChanged(probe?)`: called in `finally` after install and uninstall, and with the result of each status probe before the answer is sent.
- `reprobeAndSet(server, storage, version, known?)`: uses `known` instead of a new probe.
- Commands: `installVoicePack({...}).finally(...)` and `try { uninstallVoicePack(gs); } finally { ... }`. Line counts are kept, because contracts cite this file.
- Two old FX494 tests expect that no `/vendor` mount exists when the path is null or missing at setup. That is the fault itself. The new unit test expects the mount in both cases, directly before the default static files; what is served in those cases is tested over HTTP (V2, V7).

### Unit Tests

All in `VoicePackServing.test.ts`, through a real `ConsoleServer` wired in the order of `bootstrapServers.ts`. Bodies are compared, because a development folder has its own copies at the same addresses. V1 to V6 and V8 fail on today's code.

- V1: a pack that is there at activation is served, all six files, before the built-in copies; HEAD answers 200 with a script type, which `tts-engine.js` asks for first
- V2: nothing is served before an install, everything after it, nothing after uninstall, twice in one running Console
- V3: after an update with a wrong signature, and after one whose last move fails and is rolled back, the previous pack is still served
- V4: a failed install that leaves an unverified folder in place: nothing from it is served
- V5: an uninstall refused because of a foreign file removes nothing, and the pack is no longer served
- V6: a file changed while the Console runs: the status says `corrupt` and serving stops; with the original bytes back it resumes at the next status read
- V7: a changed, an unsigned and an outdated pack are never served; passes today, because nothing is, and guards the new code
- V8: with the pack served, eight ways to write a path out of the folder never return a file beside it
- V9: one status read opens each pack file once, so the pack is not hashed twice; passes today and guards the result that is passed on

Checked against wrong fixes: with only the per-request read V4, V5 and V6 fail; without the check after a failed install V4 fails; with the probe's state ignored V4 to V7 fail; when the status route or `reprobeAndSet` drops the result V9 fails.

### What a user will notice

- Once a signed pack exists: the speech engines find it after activation and after an install without a restart. A pack that a check finds corrupt or outdated is not served from then on.
- Nothing changes today for users of the packaged extension, because no pack can be installed yet.

## Phase 2: ragEnabled (B419)

### Affected Files

- `FailSafe/extension/src/shared/ConfigManager.ts` - `getConfig()` carries `sentinel.ragEnabled` (380 lines, unchanged; two blank lines go)
- `FailSafe/extension/src/shared/types/config.ts` - the optional field
- `FailSafe/extension/src/test/sentinel/SentinelDaemon.rag-setting.test.ts` - NEW
- `docs/wiki/Configuration-Reference.md`, `docs/wiki/Sentinel-Enforcement-Engine.md`, `docs/wiki/Ledger-Checkpoints-and-Integrity.md` - "has no effect" becomes what it does and does not stop, when it is read, which values count, and that stored data stays; on the Ledger page also the name of the JSONL file and the sentence that `evidenceRefs` is always empty
- `FailSafe/extension/README.md` - the settings row, step 5 of "Process Reality", the claim row, and the row below it (`evidenceRefs` is not always empty; "false" with "Confirmed" becomes "implemented")
- `docs/FEATURE_INDEX.md` - FX041 from `partial` to `verified`, and the totals (783 verified, 19 other)
- `docs/BACKLOG.md` - B419 done, B420 no longer names it as open, the line cited in B371, and B-NEW for the owner decision
- `CHANGELOG.md` and `FailSafe/extension/CHANGELOG.md` - one new line under Unreleased, Fixed, and `ragEnabled` leaves the older line on settings without effect; both Unreleased sections stay equal

### Changes

- `ragEnabled: [sentinelYaml?.sentinel?.ragEnabled, config.get<boolean>('sentinel.ragEnabled')].find((v) => typeof v === 'boolean') ?? true`.

### Unit Tests

All in `SentinelDaemon.rag-setting.test.ts`: real `ConfigManager`, daemon, watcher and store in a temporary workspace. Each test also checks that Sentinel still judged the file. S1 to S6 fail on today's code; S1 only because `getConfig()` lacks the value, its storing part guards the default.

- S1: by default `getConfig()` says `true` and the event is stored
- S2: the VS Code setting `false`, with the `sentinel.yaml` that FailSafe itself creates: no store folder
- S3: `sentinel.yaml` with `false`: no store folder
- S4: `sentinel.yaml` wins over the VS Code setting in both directions
- S5: one Sentinel stores, is stopped and resumed with `false`: the store has exactly the same bytes as before; resumed with `true` it stores again
- S6: `no`, `off`, `"false"`, `"true"`, `0`, `1`, `[]` and an empty value in `sentinel.yaml` store nothing when the VS Code setting is `false`; without a setting the value is `true`

Checked against wrong code: with `??` as in iteration 1 S6 fails; with the setting before the file S4 fails; with other values as off S1, S5 and S6 fail; with the value read only at the first start S5 fails.

### What a user will notice

- `ragEnabled: false` keeps Sentinel from storing observed events, file excerpts included, from its next start. Older data stays until the user deletes `.failsafe/rag`. Checkpoints made meanwhile have no evidence references. The governance ledger and the transparency log go on as before.
- Someone who set `false` earlier, when it had no effect, gets what the setting says. For everyone else nothing changes.

## Feature Inventory Touches

| entry_id | operation | test_path | test_descriptor |
|---|---|---|---|
| FX494 | MODIFIED | `FailSafe/extension/src/test/roadmap/VoicePackServing.test.ts` | the Console serves a signed pack after activation and install, stops after uninstall, serves nothing from a pack once a check has failed, and never from outside its folder |
| FX041 | MODIFIED | `FailSafe/extension/src/test/sentinel/SentinelDaemon.rag-setting.test.ts` | false from the VS Code setting or sentinel.yaml stores no observed events, the file wins unless its value is not a boolean, the default stores |

## Definition of Done

### Deliverable: Voice Pack serving

- **D1**: a verified pack is served without a restart; a pack that failed its last check, or was removed, is not. The checks themselves are unchanged.
- **D2**: `setVoicePackPath` and `getVoicePackPath` keep their signatures; `reprobeAndSet` and `onPackStateChanged` get one optional argument; status and action answers are unchanged.
- **D3**: PLAN, GATE TRIBUNAL and IMPLEMENT entries before the merge. The session seal is a separate step and must exist before any release.
- **D4**: V1 to V6 and V8 red before and green after the change, V7 and V9 green in both; existing voice-pack and Console tests green; contract citations resolve.

### Deliverable: ragEnabled

- **D1**: a start with `false` from either source writes nothing under `.failsafe/rag`; a value in the file that is not a boolean does not override the setting.
- **D2**: one optional field in `FailSafeConfig.sentinel`; default unchanged.
- **D3**: as above.
- **D4**: S1 to S6 red before and green after the change; the setting-name and index tests green.

## CI Commands

- `cd FailSafe/extension && npx tsc -p ./` - compile sources and tests
- `cd FailSafe/extension && npx vscode-test --label default --grep "B418|B419|FX494|voice-pack|Sentinel"` - the new and neighbouring tests in the VS Code test host, where `ConfigManager` has a real `vscode`
- `cd FailSafe/extension && node --test src/test/docs/integration-contracts.test.cjs src/test/docs/doc-setting-names.test.cjs src/test/docs/architecture-index.test.cjs src/test/docs/backlog-version-status.test.cjs src/test/governance/feature-index-id-integrity.test.cjs` - cited lines, setting names and the indexes
