# Gate Tribunal: plan audit, lane mindmap-465-464, iteration 2

- Tribunal Date: 2026-12-23T02:20Z
- Target: .failsafe/governance/plans/plan-mindmap-465-464.md, sha256 0c4d5271e467b4d950f02b5087ba37704f25d949d9c5cf24d42eb76fa571de71
- Patch: /tmp/lanes/mindmap-465-464/iter2/full.patch, sha256 6f2f17f82e2eb467a5f109080ed397d713d119b0ebcde97cd460b36ae66a134e
- Baseline: fad6546e (tree 463cd0cc, equal to 1aa2466f)
- Risk Grade: L2 (agreed)
- Auditor: a fresh-context AI subagent, not the one of iteration 1. No person reviewed this audit. It wrote none of the plan or patch.
- Human oversight: the owner decides on merge and release; nothing here approves either.

## VERDICT: VETO

## Summary

The three binding findings of iteration 1 are closed, and the recording half (#465) is sound. No answer
yields an evidence-looking node, and the twins agree. Two things block. The new browser prompts tell the
model to number its ids from n1, which leads the browser into the fault the plan itself files as B-NEW: the
second dictated idea vanishes (F1). And the measurement on which the plan rests "none is lost" tested 708
different answers, not 200,000; with a working generator the same script finds losses (F2). Their cause, a
made id that meets an id of the model, needs unusual ids and would not block by itself (F3).
All fixes are small.

## Checks run (own copies of baseline and patched tree)

- Patch applies cleanly; it touches the 17 files the plan names and no others. Compile clean, eslint clean.
- Changed area, neighbouring brainstorm, prep-bay, edge-identity and engine suites: 234 pass, 2 fail with
  EAFNOSUPPORT (no IPv6 here; tests of #538, not this lane). Feature index test: 4 pass.
- New tests on the baseline: 42 fail. Those that pass are the ones marked "guard" and existing tests.
- The author's 11 mutations, rerun in my copy: all caught, the exchange of the file among them.
- Plan linters (iteration status, test, enumeration, grep, feature TDD): all rc 0.
- The author's fuzz script: unchanged, and with only its random generator replaced.
- My own fuzz of the repairs: 200,000 answers with ordinary ids and 200,000 with colliding ids.
- Browser engine, browser graph, node route and server graph wired together, baseline against patch.
- Limits: 216, 207, 85, 74 and 63 lines; web-llm-engine.js stays at 266.

## Earlier findings

- F1 (working answers thrown away): closed. Each case of the old table now gives its nodes in both twins.
- F2 (saved maps): closed; stated in the limitations, D1 and both changelogs. RESET then REPO works.
- F3 (claimed test missing): closed; the test fails without the dev/inode comparison.
- N1 pipe, N2 rating as text, N3 backlog text, N4 repeated node: closed.

## Answers to the points of attack

- Evidence-looking ids: none in 600,000 answers, by id, label, number or retry. The route refuses cb-.
- Joining two ideas, or an edge at the wrong node: not with ordinary ids (n1, 1, words, cb-1, none):
  0 in 200,000. Possible when the model itself uses ids that start with "idea-" or "id-cb-": F3.
- Simplicity: the module is as small as the repairs allow. No part of it is unused.

## Findings

### F1 - blocks - the new browser prompts lead to the loss of the second idea (medium)

ANSWER_FORMAT shows "id": "n1" and "n2". Until now the browser prompts said nothing about ids. The map takes a
known id for a known node, so when a model follows the new example, every answer has the same ids. Reproduced
in the patched browser modules with two dictations:

| ids of the model | nodes in the map | edges |
|---|---|---|
| as the new prompt shows (n1, n2) | login page, login token | both between the two login nodes |
| in words | login page, login token, billing, invoices | one per pair |
| none (server reachable) | all, with the patch and on the baseline (there shown twice) | - |

The user is told "Extracted via local browser brain" while billing and invoices are gone. The plan files this
fault for the server as B-NEW and says "the browser merges the same way", but not that this patch now asks the
browser model for exactly these ids. Not measured: what a real model answers, before or after.
Smallest fix: in ANSWER_FORMAT name the fields with ids made of words, for example "id": "login-page" and
"source": "login-page", "target": "user-database", and ask for an id that names the idea. Add one test: two
answers built with the ids of the example for two topics both reach the map; or at least that the example does
not number its ids. Limit "every model answer starts its ids at n1" in the BACKLOG row to the server.
The first audit asked for the fields in the prompts "as the server prompt does"; the fields are right, the
numbering is what does the harm.

### F2 - blocks - the measurement in the record is not what it says (medium for the record)

"200,000 generated ones: 146,310 give a usable map in the browser today, and all of them still do, with every
name and every drawn edge." The script's generator takes the low bits of a power-of-two generator, which repeat
quickly: the 200,000 answers are 708 different ones. With a sound generator (mulberry32) and nothing else
changed there are 181,131 different answers; 98,913 are usable today, none is refused, but 16 lose a name and
157 lose an edge. The edge losses I looked at have an id of one blank and do not matter; the name losses
are F3.
Also "every drawn edge" compares ids only. Under a reused id the graph library resolves an edge to the LAST
node with that id, the patch to the FIRST (as the server does today). The edge is still drawn, but may leave
from another idea than today.
Smallest fix: replace the generator, fix F3, run again, and write down the new numbers with the count of
different answers; say in the plan and in section 5 of the specification that the first idea keeps the edges
of a reused id.

### F3 - does not block by itself, but F2 needs it fixed or stated (low)

A made id can meet an id that the model gave:
- {id:"idea-auth", label:"OAuth"} and {label:"auth"}: the second idea is dropped without a word, against the
  comment "so it is not lost" and section 5 of the specification.
- [n2 "c"], [n2 "a"] and an edge from "idea-a", an id the model gave to no node: the edge now starts at "a",
  where it should be left out.
- "cb-1" and "id-cb-1" in one answer: edges to the first go to whichever node comes first.
Smallest fix, tried in my copy (5 more lines, 68 in the browser twin): collect the ids the model gave; add
"idea-" again while a made id is among them; accept an edge only if both ends are among the given ids. With it,
200,000 colliding answers lose no idea and misdirect no edge. The "id-cb-" case can stay, if stated.

### Not blocking

- N1 (low): the route cuts ids at 100 characters. An idea without a usable id whose label is over 95 characters
  comes back from the server under a shorter id and shows twice in the browser. For nodes without an id every
  length did that before, so this is mostly better than today; for a reused id it is new.
- N2 (low): "confidence": 0-100 in ANSWER_FORMAT is not valid JSON. A small model that copies it literally
  gets keyword extraction. "confidence": 80 avoids that.
- N3 (info): two nodes without an id and with the same label but different types become one, of the first type.
  Reasonable; worth half a sentence in section 5.

## Conditions for the implementation

- F1 and F2 settled in a third iteration, with F3 fixed or stated. The recording half needs no further change.
- Ledger entries and the BACKLOG number are settled at integration.

## Not run

Full test suite, Windows, macOS, a full disk, a real model, a browser page or an installed VSIX. Windows
behaviour of the open flags was judged by reading (missing constants fall back to 0).

## Disposition

VETO, one constant, a few lines in both twins and corrected record text. No owner decision is needed.
Nothing was pushed, posted, installed or entered in a ledger; the lane's worktree and files were not changed.
