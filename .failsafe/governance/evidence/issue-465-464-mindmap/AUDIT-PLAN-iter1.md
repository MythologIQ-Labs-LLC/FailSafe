# Gate Tribunal: plan audit, lane mindmap-465-464, iteration 1

- Tribunal Date: 2026-12-23T01:33Z
- Target: .failsafe/governance/plans/plan-mindmap-465-464.md, sha256 609d72021f7dfe261585605c9f176e54f47ca5cb4282d69e16ca37065ee3b447
- Baseline: 1aa2466f (main)
- Risk Grade: L2 (agreed)
- Auditor: a fresh-context AI subagent. No person reviewed this audit. It wrote none of the plan or prototype.
- Human oversight: the owner decides on merge and release; nothing here approves either.

## VERDICT: VETO

## Summary

Every fault in the plan is real on the baseline. The recording half is sound: no attack made the
rollback remove an older file or follow a link, and reads stay within the checked size. The model
half stops partial changes and new evidence-looking nodes, and both twins agree. But the shared
check throws away browser-model answers that work today, against LD5 and without saying so (F1).
Two statements are also wider than the facts (F2, F3). All three fixes are small.

## Checks run (own copy, prototype applied)

- Author reproductions #465 and #464 on baseline (all faults shown) and on the prototype (gone, except S8,
  which calls the service directly and not the route, and U1/U2, which inject bad nodes into the map).
- Compile clean; eslint clean on the changed server files; 237 tests pass, 2 fail with EAFNOSUPPORT
  (no IPv6 on this machine; tests of #538, not this lane).
- Plan linters: iteration status, test, enumeration, grep, feature TDD: all rc 0.
- Vault attacks: link planted at the audio name; sidecar name taken; close fails after a full write; file
  swapped for a link during the write; 5 parallel saves; hard-linked recording read, listed and deleted;
  FIFO, directory, symlink; FIFO swapped in before the open.
- 12 realistic answers through browser and server, today against prototype.
- 200,000 generated answers through both twins, with reserved ids, prototype keys and wrong types:
  96,971 accepted, 103,029 refused, 0 differences, 0 accepted with a reserved id or a source field.
- A saved browser map that already holds invented nodes, then REPO and CLEAR LAYER.
- 5 mutations of audioVaultIo against the AudioVault and extraction suites.

## Answers to the points of attack

- Rollback: an existing audio or sidecar file is kept (EEXIST, claimed only after the exclusive open). A link
  swapped in during the write is removed itself; its target is untouched. A failed close leaves nothing.
- Bounded read: growing, cut, replaced, linked, directory and FIFO files give null or only the checked bytes.
  One exception that exists today: N1.
- Evidence-looking nodes: none by model answer, POST /node, array-valued id, prototype key or retry. PATCH
  cannot create a node; there is no import route and no incoming socket message. Saved maps: F2.
- Twins: same results.

## Findings

### F1 - blocks - working browser answers are thrown away, unstated, against LD5 (medium)

Both browser prompts in web-llm-engine.js ask only for "nodes" and "edges"; they never name id, label, the
edge fields or text ids. Today _parseJson accepts "edges" missing or null, and the map drops an edge without
usable ends and keeps the rest. Measured (today -> prototype):

| browser answer | today | prototype |
|---|---|---|
| two good nodes, no "edges" key | 2 nodes | keyword extraction |
| "edges": null | 1 node | keyword extraction |
| numeric ids 1 and 2 | 2 nodes | keyword extraction |
| two good nodes, one good edge, one edge without target | 2 nodes, 1 edge | keyword extraction |
| node without type | 1 node | keyword extraction |

The browser gets no retry, so one such slip costs the whole model answer. LD5 says small faults do not cost
the user the answer, and "What a user will notice" does not mention this.
On the server, numeric ids and an edge without an end are also accepted today and refused by the prototype.

Smallest fix, in both twins so they stay equal:
1. absent or null "edges" counts as an empty list (the server queues this today; accepting it is lenient);
2. a finite number as node id or edge end becomes text;
3. an edge object without two usable ends is left out, like an edge to an absent node (LD5), not a refusal;
4. both browser prompts state the fields, as the server prompt does. The text can be a constant in
   brainstorm-extraction.js, because web-llm-engine.js is already over 250 lines.
Add a test for each that passes on the baseline (guard) in the browser, and correct LD4, the list of nine
refused answers and the user-visible text. If one of these is kept as a refusal, say so there with the reason.

### F2 - blocks - invented nodes in a saved map survive, unstated (low)

The browser saves the map in localStorage and loads it unchecked. After the prototype, a saved node
{id: "n9", source: "codebase"} from an older model answer still survives CLEAR LAYER, and a saved "cb-g1"
still hides the real node when REPO is pressed. D1 says no model answer passes as repository evidence.
CLEAR LAYER then REPO repairs the id case; only RESET (or removing the node) repairs the source case.
Smallest fix: state it under limitations and in the changelog line, with RESET then REPO as the remedy, and
limit D1 to answers received after the update. Guessing which saved nodes are false is not needed.

### F3 - blocks - a claimed test does not exist (low)

The FX444 descriptor says a "swapped" recording returns null in AudioVaultBoundedRead.security.test.ts. No
planned or existing test covers a swap: with the dev/inode comparison removed from the prototype, all 92 tests
pass. Smallest fix: one guard test that replaces the file with another regular file of allowed size before
the open and expects null.

### Not blocking

- N1 (low, exists today): a FIFO swapped in between lstat and open makes getAudio wait without end and holds a
  worker thread. Add (fs.constants.O_NONBLOCK ?? 0) to the open flags, as riskDocument.ts and
  voice-pack-detector.ts do, or name it in the limitations.
- N2 (low): a rating given as text ("85") is shown green today and loses its color meaning (-1). Either convert
  numeric text or say so in the user-visible text.
- N3 (low): the planned BACKLOG row should also say that the edges of a second answer attach to the first
  answer's nodes (reproduced: "billing" edge between two "login" nodes).
- N4 (info): an exact repeat of one node (same id, label, type) could be kept once instead of refusing the
  answer. Refusing is defensible where the labels differ.
- N5 (info): hard-link backups of a workspace make every recording unreadable until deleted or copied. The
  plan states the effect; saving is already refused in that state.

## Conditions for the implementation

- F1 to F3 settled in a second plan iteration and audited again.
- Ledger entries and the BACKLOG number are settled at integration.
- Limits hold in the prototype: 216, 81, 207, 55, 57 and 47 lines; web-llm-engine.js must not grow past 266.

## Not run

Full test suite, Windows, macOS, a full disk, a real model, a browser or an installed VSIX. Windows behaviour
was judged by reading only.

## Disposition

VETO, plan-text and small design corrections. No owner decision is needed for them. The recording half needs
only F3. Nothing was pushed, posted, installed or entered in a ledger; the worktree was not changed.
