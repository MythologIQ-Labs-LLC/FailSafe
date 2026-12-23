# Plan: Mind Map recordings and model answers are taken whole or not at all (#465, #464)

**change_class**: hotfix
**doc_tier**: standard
**terms**: none
**iteration**: 1
**Risk Grade**: L2
**Baseline**: `1aa2466f` (main with the text corrections of #505)
**Branch**: `fix/mindmap-465-464`

This plan is written before the change. No product or test file is changed until it has a PASS.

**boundaries**:
- limitations: tested on Linux with a real file system, real write refusals (file size limit) and injected faults; no full disk, Windows, macOS, installed VSIX, microphone or real model is run; a crash of the extension host in the middle of a save can still leave a partial file and the lock; checks by path name are not free of races against another process of the same user
- non_goals: a retention deadline or automatic deletion; consent texts; removing files that earlier versions left behind; mapping real files and imports (#464 M1 and M2); the review step before a dictated idea is added (#464 M3)
- exclusions: any new dependency, setting or route; version bump, tag or publication

## Open Questions

None for this change. Left to the owner, not decided here: whether recordings get a retention deadline, and what becomes of the retention promise in `docs/specs/VOICE_BRAINSTORM_SPEC.md` section 9.4.

## Locked Decisions

- **LD1 What was reproduced on the baseline.** #465: when the operating system refuses the rest of a 100 KiB write, a 64 KiB `.webm` without a sidecar stays, is listed and can be fetched as a recording, and the next save is refused with `AUDIO_VAULT_QUOTA_EXCEEDED`. `getAudio` returns a file outside the vault through a hard link, and returns 60 MiB when the file grows between the size check and the read. #464: one empty node or edge leaves the nodes before it in the graph while the user is told "queued"; a model answer with `source: "codebase"` or an id such as `cb-g1` is stored as given; after that, REPO cannot show the real node with this id and CLEAR LAYER keeps the invented one.
- **LD2 One write helper.** Audio and sidecar both go through `writeNewFile`: exclusive create, write, close, and on failure remove exactly what this save made. A name that already exists is never removed. The names are random 256-bit values made under the vault lock, so no inode check is added before removal; the sidecar rollback already works this way. A remainder that cannot be removed is still reported as `AUDIO_VAULT_ROLLBACK_INCOMPLETE`.
- **LD3 Reads.** Refused: a file with more than one name, a file over 50 MiB before or after opening, a swapped file, a file cut during the read. The number of bytes read is the size checked on the open file. Saving already refuses a vault with a hard link. The list still shows such an entry, so the user can delete it.
- **LD4 A model answer is checked before the graph changes.** Refused as a whole: an entry that is no object, a missing id, label or type, an id starting with `cb-`, one id for two nodes, an edge without two ends. A refused answer takes the existing way: one strict retry, then the queue. Only the known fields are copied, so `source` never comes from a model.
- **LD5 Small faults do not cost the user the answer.** A rating that is no number from 0 to 100 becomes -1, the map's existing "not rated". An edge to a node that is not in the answer is left out, as the repository seed does; the bundled graph library throws `node not found` for such an edge. Types outside the six in the prompt stay allowed, because the map and an existing test use others. The candidate in the issue refused these cases.
- **LD6 The browser model is part of the same fault.** After a refusal by the server the browser asks its own model, whose answer had the same two faults (reproduced). The browser has no shared bundle with the extension host, so the check is a twin with a consistency test, like the edge identity of #234. A refused browser answer falls back to keyword extraction.
- **LD7 The node route.** The browser copies its own nodes to `POST /api/v1/brainstorm/node` with their ids. A reserved id there gets 400. No current page sends one: seeded nodes are never posted.
- **LD8 Credit.** The faults and the direction come from the candidates in the comments on #465 (2026-11-25, 2026-12-04) and #464 (2026-12-05), written for an older main. This plan uses less code: no comparison of timestamps, no inode requirement that some file systems cannot meet.

## Phase 1: recordings (#465)

### Affected Files

- `FailSafe/extension/src/test/roadmap/AudioVaultFailedWrite.test.ts` - new
- `FailSafe/extension/src/test/roadmap/AudioVaultBoundedRead.security.test.ts` - new
- `FailSafe/extension/src/roadmap/services/audioVaultIo.ts` - `writeNewFile`, `readRecording`; `rollbackCapture` becomes private and takes a list of files (29 to about 81 lines)
- `FailSafe/extension/src/roadmap/services/AudioVaultService.ts` - uses both; `writeSidecarOrRollback` goes (242 to about 216 lines)

### Changes

```ts
await writeNewFile(webmPath, audioData);
await writeNewFile(sidecarPath, json, [webmPath]); // on failure the audio goes too
// getAudio
return await readRecording(path.join(root, `${hash}.webm`), MAX_CAPTURE_BYTES);
```

`readRecording` does the lstat, the open without following links, the fstat and the bounded read. `getAudio` still answers null for every refusal, so the route still answers 404.

### Unit Tests

Each fails on the baseline unless marked "guard".

- `AudioVaultFailedWrite`: a save that fails half way rejects with the original error and leaves no file and no list entry; the next recording fits the quota and an earlier one is unchanged; a remainder that cannot be removed is reported; a file that already has the name is kept (guard).
- `AudioVaultBoundedRead.security`: a hard link to a file outside the vault returns null and the file is unchanged; a file that passes the limit before the open is refused; growth after the check returns only the checked bytes; a file cut after the check is refused; empty and 3 MiB recordings return whole (guard).
- The seven existing AudioVault suites pass unchanged, with the rollback of a failed sidecar among them.

## Phase 2: model answers (#464)

### Affected Files

- `FailSafe/extension/src/test/roadmap/brainstorm-extraction.test.ts` - new
- `FailSafe/extension/src/test/roadmap/brainstorm-extraction-consistency.test.ts` - new
- `FailSafe/extension/src/roadmap/services/brainstorm-extraction.ts` - new, `checkedExtraction` (about 55 lines)
- `FailSafe/extension/src/roadmap/services/BrainstormService.ts` - parse through it; `processTranscript` is split into request and merge, because it is over 40 lines (210 to about 207 lines)
- `FailSafe/extension/src/roadmap/services/brainstorm-seed.ts` - exports `isReservedNodeId` next to the prefix
- `FailSafe/extension/src/roadmap/routes/brainstorm-graph-routes.ts` - 400 for a reserved id
- `FailSafe/extension/src/roadmap/ui/modules/brainstorm-extraction.js` - new, the browser twin (about 47 lines)
- `FailSafe/extension/src/roadmap/ui/modules/web-llm-engine.js` - `_parseJson` uses it (stays at 266 lines)

### Changes

`checkedExtraction(json)` returns new objects with only `id`, `label`, `type`, `confidence` and `source`, `target`, `label`, or throws. It runs inside the parse step, so a malformed answer now also gets the strict retry; before, it did not.

### Unit Tests

Each fails on the baseline unless marked "guard".

- `brainstorm-extraction`, server: nine malformed answers each leave the graph as it was, ask the model twice and queue the transcript; a good second answer is used; `source` and other extra fields reach neither the graph nor the browser; an unusable rating becomes -1; an edge to an absent node is left out and the rest stays.
- Same file, browser: the same nine answers give keyword extraction; `source` is dropped.
- Same file, route: a reserved id gets 400, stores nothing and announces nothing; other ids still work (guard).
- `brainstorm-extraction-consistency`: server and browser give the same result or refusal for 35 answers, and both refuse the id that `seedGraphFromGenome` really gives. It cannot load on the baseline, where the modules do not exist.

## Phase 3: texts

### Affected Files

- `CHANGELOG.md`, `FailSafe/extension/CHANGELOG.md` - two lines under Unreleased, Fixed
- `docs/specs/VOICE_BRAINSTORM_SPEC.md` - section 5: what is refused, "not rated", and that `source` and `cb-` ids belong to the repository seed
- `docs/FEATURE_INDEX.md` - rows FX444 and FX446
- `docs/BACKLOG.md` - one new row: every model answer starts its ids at `n1`, so a second dictated idea is dropped as a known node (reproduced; not fixed here, because it changes what counts as the same idea)

`ARCHITECTURE_INDEX.md` needs no change: its voice-brainstorm row only links the specification.

### What a user will notice

- A save that fails leaves no broken recording in Manage saved audio, and does not use up space.
- A hard-linked recording cannot be fetched (404); it can still be deleted.
- A malformed model answer adds nothing instead of a part; it costs one more model call before the transcript is queued and the browser fallback starts.
- A node without a usable rating gets its category color instead of the red of a low rating.

### Unit Tests

- `feature-index-id-integrity.test.cjs` (guard) - ids in the index stay unique after the two rows change.

## Feature Inventory Touches

| ID | Status | Test path | Test descriptor |
|---|---|---|---|
| FX444 | MODIFIED | `FailSafe/extension/src/test/roadmap/AudioVaultFailedWrite.test.ts` | a failed audio write leaves no file, list entry or used quota |
| FX444 | MODIFIED | `FailSafe/extension/src/test/roadmap/AudioVaultBoundedRead.security.test.ts` | a linked, swapped, cut or oversized recording returns null and a growing one returns only the checked bytes |
| FX446 | MODIFIED | `FailSafe/extension/src/test/roadmap/brainstorm-extraction.test.ts` | a malformed or reserved-id model answer leaves the graph unchanged and queues the transcript |

## Definition of Done

### Deliverable: recordings and model answers are whole or absent

- **D1**: a failed save leaves nothing behind, a read stays inside the vault and the limit, and no model answer changes the graph in part or passes as repository evidence.
- **D2**: `writeNewFile`, `readRecording`, `checkedExtraction` and its browser twin, `isReservedNodeId`; no new route, setting or dependency.
- **D3**: PLAN, GATE TRIBUNAL and IMPLEMENT entries before the merge. The session seal is a separate step and must exist before any release.
- **D4**: the four new files and the existing AudioVault and brainstorm suites pass, compile and lint are clean, and the required checks are green on the final head. Issues #465 and #464 stay open for the items under limitations and non_goals.

## CI Commands

- `cd FailSafe/extension && npm run compile` - compile sources and tests
- `cd FailSafe/extension && npm run lint` - lint
- `cd FailSafe/extension && npx mocha --ui tdd --exit "out/test/roadmap/AudioVault*.test.js" "out/test/roadmap/brainstorm-extraction*.test.js" out/test/roadmap/BrainstormService.test.js out/test/roadmap/web-llm-engine.test.js` - the changed area
- `cd FailSafe/extension && node --test src/test/governance/feature-index-id-integrity.test.cjs` - feature index
