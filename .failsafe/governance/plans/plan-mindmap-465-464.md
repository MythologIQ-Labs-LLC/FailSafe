# Plan: no partial recordings, no partial or falsely marked Mind Map answers (#465, #464)

**change_class**: hotfix
**doc_tier**: standard
**terms**: none
**iteration**: 3
**Risk Grade**: L2
**Baseline**: `1aa2466f`; its tree equals `fad6546e`, main after #761
**Branch**: `fix/mindmap-465-464`

This plan is written before the change. No product or test file is changed until it has a PASS.

**boundaries**:
- limitations: tested on Linux with a real file system, real write refusals (file size limit) and injected faults; no full disk, Windows, macOS, installed VSIX, microphone or real model is run; a crash of the extension host in the middle of a save can still leave a partial file and the lock; checks by path name are not free of races against another process of the same user; a map that an earlier version saved in the browser is not checked, so ideas that a model marked as repository nodes before the update stay until they are removed or the map is RESET, and REPO then shows the real nodes
- non_goals: a retention deadline or automatic deletion; consent texts; removing files that earlier versions left behind; mapping real files and imports (#464 M1 and M2); the review step before a dictated idea is added (#464 M3)
- exclusions: any new dependency, setting or route; version bump, tag or publication

## Changes since iteration 2

Iteration 2 was refused (audit sha256 `770e34751ccf82079cd251d29976a55409d7f0a7ec84d2436503f8a144fd6252`). The recording half is unchanged, byte for byte.

- **F1 the browser example counted its ids**: LD6. The example now has ids made of words and asks for them, and is itself a valid answer. A test lets a model follow the example of each prompt for two dictations; it fails with the example of iteration 2. The BACKLOG row names the server prompt.
- **F2 the measurement**: iteration 2 said 200,000 answers, but its generator repeated itself and gave 708 different ones; that claim is withdrawn. With a sound generator (mulberry32, seed 7), 200,000 answers with ordinary ids are 181,367 different ones. 101,004 give a usable map in the browser today; none of them is refused and none loses a name. 132 lose an edge, each one at an id made only of blanks, which now counts as no id. In 82 an edge under a reused id leaves from the first idea instead of the last (LD5). Usable means that each node shows a name. The same script finds 13 answers that lose an idea in the code of iteration 2.
- **F3 made ids meeting given ones**: LD5b. 200,000 answers with ids chosen to collide (179,883 different): no idea is lost, no edge is added or left out against the rule, none is at another idea than the first with its id. In iteration 2: 316 answers lose an idea, 2,059 have an edge too many or too few, 114 have an edge at a wrong idea.
- **N1 ids cut by the route**: `POST /node` keeps 300 characters of an id, 100 more than of a label. Only an idea with a made id and a label over 294 characters still shows twice, as every idea without an id does today; its label is cut there too. **N2**: the example has plain numbers as ratings. **N3**: in the specification and pinned by a test.
- **No repair could be removed**: without the new id for a second idea under a used id, the browser would lose an idea that it shows today.

From iteration 1 (audit sha256 `5c2bb62ad479b1d8255f21fb70ebc0142e393a7de05fb00f803b3a436b5e6390`): repairs in place of refusals, the note on saved maps, the test for an exchanged file, `O_NONBLOCK`, ratings as text. Hard-link backups stay as stated below, because a second name cannot be told from a link to a private file.

## Open Questions

None for this change. Left to the owner, not decided here: whether recordings get a retention deadline, and what becomes of the retention promise in `docs/specs/VOICE_BRAINSTORM_SPEC.md` section 9.4.

## Locked Decisions

- **LD1 What was reproduced on the baseline.** #465: when the operating system refuses the rest of a 100 KiB write, a 64 KiB `.webm` without a sidecar stays, is listed and can be fetched as a recording, and the next save is refused with `AUDIO_VAULT_QUOTA_EXCEEDED`. `getAudio` returns a file outside the vault through a hard link, and returns 60 MiB when the file grows between the size check and the read. #464: one empty node or edge leaves the nodes before it in the graph while the user is told "queued"; a model answer with `source: "codebase"` or an id such as `cb-g1` is stored as given; after that, REPO cannot show the real node with this id and CLEAR LAYER keeps the invented one.
- **LD2 One write helper.** Audio and sidecar both go through `writeNewFile`: exclusive create, write, close, and on failure remove exactly what this save made. A name that already exists is never removed. The names are random 256-bit values made under the vault lock, so no inode check is added before removal; the sidecar rollback already works this way. A remainder that cannot be removed is still reported as `AUDIO_VAULT_ROLLBACK_INCOMPLETE`.
- **LD3 Reads.** Refused: a file with more than one name, a file over 50 MiB before or after opening, an exchanged file, a file cut during the read. The number of bytes read is the size checked on the open file. The open does not wait, so a pipe put in the file's place cannot hold a worker thread. Saving already refuses a vault with a hard link. The list still shows such an entry, so the user can delete it.
- **LD4 What is refused.** Only an answer with an entry that has nothing to show: no list of nodes, a node that is no object, a node with neither a label nor an id. Today a `null` node stops the merge half way, and a nameless one becomes a dot that cannot be picked or removed. The server takes the existing way, one strict retry and then the queue; the browser falls back to keyword extraction. The check runs before the graph changes.
- **LD5 What is repaired.** A slip that leaves the ideas readable does not cost the user the answer. Edges that are missing or no list count as none; an edge without both of its nodes is left out, as the repository seed does (the bundled graph library throws `node not found` for it). Numbers as ids become text. A node without a type is a `Feature`, as in `POST /node`; without a label it shows its id, as the list view does; without an id it gets `id-of-<label>`. A repeated node is kept once, as it came first; another idea under a used id also gets `id-of-<label>`, where today the server drops it. The first idea keeps the id and with it every edge that names it, as on the server today; in the browser the graph library takes the last node with that id today. A rating that is no number from 0 to 100, also written as text, becomes -1, the map's existing "not rated". Types outside the six in the prompt stay allowed, because the map and an existing test use others.
- **LD5a No false evidence.** Only the known fields are copied, so `source` never comes from a model. A reserved `cb-1` becomes `id-cb-1`, in nodes and edge ends alike. It is changed and not refused, because a model that has never seen the repository ids most likely means its own abbreviation, and the changed id can neither hide a seeded node nor survive CLEAR LAYER.
- **LD5b No two ideas meet under one id.** Made ids start with `id-of-`, changed ones with `id-cb-` or `id-id-`: a given id that already starts with `id-` gets the same prefix in front as a reserved one, in nodes and edge ends alike. So a given id can never equal a made one, in the same answer or a later one, and an edge can only end at an id that the answer gave to a node. This is one condition in each twin; the audit's way, to collect the given ids and lengthen a made one until it is free, needs five lines and does not cover a later answer.
- **LD6 The browser model is part of the same fault.** After a refusal by the server the browser asks its own model, whose answer had the same faults (reproduced). The browser has no shared bundle with the extension host, so the check is a twin with a consistency test, like the edge identity of #234. Its two prompts asked only for "nodes" and "edges" and never named the fields; both now do, through one constant in the new module. Its example ids are words (`login-page`), because the map takes a known id for a known idea: with `n1`, `n2` in every answer a second dictation would add nothing. The server prompt asks for `n1` and stays as it is (BACKLOG row). What a real small model makes of it is not measured.
- **LD7 The node route.** The browser copies its own nodes to `POST /api/v1/brainstorm/node` with their ids. A reserved id there gets 400. No current page sends one: seeded nodes are never posted.
- **LD8 Credit.** The faults and the direction come from the candidates in the comments on #465 (2026-11-25, 2026-12-04) and #464 (2026-12-05), written for an older main. The candidate for #464 refused every slip; this plan repairs them. This plan uses less code: no comparison of timestamps, no inode requirement that some file systems cannot meet.

## Phase 1: recordings (#465)

### Affected Files

- `FailSafe/extension/src/test/roadmap/AudioVaultFailedWrite.test.ts` - new
- `FailSafe/extension/src/test/roadmap/AudioVaultBoundedRead.security.test.ts` - new
- `FailSafe/extension/src/roadmap/services/audioVaultIo.ts` - `writeNewFile`, `readRecording`; `rollbackCapture` becomes private and takes a list of files (29 to 85 lines)
- `FailSafe/extension/src/roadmap/services/AudioVaultService.ts` - uses both; `writeSidecarOrRollback` goes (242 to 216 lines)

### Changes

```ts
await writeNewFile(webmPath, audioData);
await writeNewFile(sidecarPath, json, [webmPath]); // on failure the audio goes too
// getAudio
return await readRecording(path.join(root, `${hash}.webm`), MAX_CAPTURE_BYTES);
```

`readRecording` does the lstat, the open without following links or waiting, the fstat and the bounded read. `getAudio` still answers null for every refusal, so the route still answers 404.

### Unit Tests

Each fails on the baseline unless marked "guard".

- `AudioVaultFailedWrite`: a save that fails half way rejects with the original error and leaves no file and no list entry; the next recording fits the quota and an earlier one is unchanged; a remainder that cannot be removed is reported; a file that already has the name is kept (guard).
- `AudioVaultBoundedRead.security`: a hard link to a file outside the vault returns null and the file is unchanged; a file that passes the limit before the open is refused; growth after the check returns only the checked bytes; a file cut after the check is refused; a pipe put in the file's place is refused within a second (not on Windows, which has none there); another regular file put in its place is refused (guard); empty and 3 MiB recordings return whole (guard).
- The seven existing AudioVault suites pass unchanged, with the rollback of a failed sidecar among them.

## Phase 2: model answers (#464)

### Affected Files

- `FailSafe/extension/src/test/roadmap/brainstorm-extraction.test.ts` - new
- `FailSafe/extension/src/test/roadmap/brainstorm-extraction-consistency.test.ts` - new
- `FailSafe/extension/src/roadmap/services/brainstorm-extraction.ts` - new, `checkedExtraction` (83 lines)
- `FailSafe/extension/src/roadmap/services/BrainstormService.ts` - parse through it; `processTranscript` is split into request and merge, because it is over 40 lines; the comment that says edges are not checked is corrected (210 to 207 lines)
- `FailSafe/extension/src/roadmap/services/brainstorm-seed.ts` - exports `isReservedNodeId` next to the prefix
- `FailSafe/extension/src/roadmap/routes/brainstorm-graph-routes.ts` - 400 for a reserved id; ids are cut at 300 characters, not 100 (79 lines)
- `FailSafe/extension/src/roadmap/ui/modules/brainstorm-extraction.js` - new, the browser twin and `ANSWER_FORMAT` (69 lines)
- `FailSafe/extension/src/roadmap/ui/modules/web-llm-engine.js` - `_parseJson` uses it, both prompts name the fields (stays at 266 lines)

### Changes

`checkedExtraction(json)` returns new objects with only `id`, `label`, `type`, `confidence` and `source`, `target`, `label`, or throws. It runs inside the parse step, so an answer refused for a bad node now also gets the strict retry; before, it did not. An answer without edges is now used at once on the server, which queued it before.

### Unit Tests

Each fails on the baseline unless marked "guard".

- `brainstorm-extraction`, server: four refused answers each leave the graph as it was, ask the model twice and queue the transcript ("nodes" that are no list: guard); sixteen answers with a slip each give exactly the expected nodes and edges, in the graph and in the reply to the browser, with one model call, three of them with given ids that look like made or changed ones; a good second answer is used; nine ratings.
- Same file, browser: the four refused answers give keyword extraction (one guard); none of the sixteen slips costs the user the model's answer (guard, passes today); each gives the same nodes and edges as on the server (two guards); both prompts name every field that is read; a model that follows the example of either prompt adds the ideas and edges of a second dictation too.
- Same file, route: a reserved id gets 400, stores nothing and announces nothing; other ids still work (guard); the id made from a label of 200 characters comes back whole.
- `brainstorm-extraction-consistency`: server and browser give the same result or refusal for 56 answers; in neither can a given id meet a changed or made one; neither lets through the id that `seedGraphFromGenome` really gives. It cannot load on the baseline, where the modules do not exist.

## Phase 3: texts

### Affected Files

- `CHANGELOG.md`, `FailSafe/extension/CHANGELOG.md` - two lines under Unreleased, Fixed
- `docs/specs/VOICE_BRAINSTORM_SPEC.md` - section 5: what is refused, what is repaired, which idea keeps a reused id and its edges, "not rated", ids that start with `id-`, why browser ids are words, and that `source` and `cb-` ids belong to the repository seed
- `docs/FEATURE_INDEX.md` - rows FX444 and FX446
- `docs/BACKLOG.md` - one new row, `B-NEW` until integration: the server prompt asks for the ids `n1`, `n2` in every answer, so the nodes of a second dictated idea are dropped as known and its edges attach to the nodes of the first (reproduced; a browser model that counts its ids against its prompt has the same effect; not fixed here, because it changes what counts as the same idea)

`ARCHITECTURE_INDEX.md` needs no change: its voice-brainstorm row only links the specification. The wiki does not describe either behaviour.

### What a user will notice

- A save that fails leaves no broken recording in Manage saved audio, and does not use up space.
- A hard-linked recording cannot be fetched (404); it can still be deleted. A backup tool that makes hard links in the workspace has this effect on every recording it linked.
- An answer with an entry that has nothing to show adds nothing instead of a part; on the server it costs one more model call before the transcript is queued and the browser fallback starts.
- Slips no longer lose edges between numbered nodes, a second idea under a reused id, or a whole server answer without edges. A model node without a type is shown as Feature, one without a label under its id.
- In the browser, an edge under an id that the model used for two ideas now leaves from the first of them, not the last. An id made only of blanks counts as none, so an edge that names it is left out.
- A node without a usable rating gets its category color: before, a missing one was red like a low rating, and one above 100 was green.
- An idea that a model calls `cb-...` or marks as `codebase` is an ordinary idea, and CLEAR LAYER removes it. One saved with the `codebase` mark before the update stays until it is removed or the map is RESET.

### Unit Tests

- `feature-index-id-integrity.test.cjs` (guard) - ids in the index stay unique after the two rows change.

## Feature Inventory Touches

| ID | Status | Test path | Test descriptor |
|---|---|---|---|
| FX444 | MODIFIED | `FailSafe/extension/src/test/roadmap/AudioVaultFailedWrite.test.ts` | a failed audio write leaves no file, list entry or used quota |
| FX444 | MODIFIED | `FailSafe/extension/src/test/roadmap/AudioVaultBoundedRead.security.test.ts` | a linked, exchanged, cut or oversized recording, or a pipe in its place, returns null and a growing one returns only the checked bytes |
| FX446 | MODIFIED | `FailSafe/extension/src/test/roadmap/brainstorm-extraction.test.ts` | an answer with an entry that shows nothing leaves the graph unchanged and queues the transcript, and a repaired answer gives the expected nodes and edges without `source` or a reserved id |

## Definition of Done

### Deliverable: no partial recordings, no partial or falsely marked answers

- **D1**: a failed save leaves nothing behind, a read stays inside the vault and the limit, and no model answer received after the update changes the graph half way or passes as repository evidence. No answer that gives a usable map today loses it or an idea in it.
- **D2**: `writeNewFile`, `readRecording`, `checkedExtraction` and its browser twin, `ANSWER_FORMAT`, `isReservedNodeId`, `NODE_ID_MAX`; no new route, setting or dependency.
- **D3**: PLAN, GATE TRIBUNAL and IMPLEMENT entries before the merge. The session seal is a separate step and must exist before any release.
- **D4**: the four new files and the existing AudioVault and brainstorm suites pass, compile and lint are clean, and the required checks are green on the final head. Issues #465 and #464 stay open for the items under limitations and non_goals.

## CI Commands

- `cd FailSafe/extension && npm run compile` - compile sources and tests
- `cd FailSafe/extension && npm run lint` - lint
- `cd FailSafe/extension && npx mocha --ui tdd --exit "out/test/roadmap/AudioVault*.test.js" "out/test/roadmap/brainstorm-extraction*.test.js" out/test/roadmap/BrainstormService.test.js out/test/roadmap/web-llm-engine.test.js` - the changed area
- `cd FailSafe/extension && node --test src/test/governance/feature-index-id-integrity.test.cjs` - feature index
