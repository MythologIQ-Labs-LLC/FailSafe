# INSTALLED-HOST ACCEPTANCE, STEP 4: governed-commit modal consent dialog (#723, #476)

**Status**: PENDING. Not performed. This file is a checklist entry and an evidence template. It is not coverage, and nothing in it may be reported as coverage until the result section below is filled in from an actual run.
**Defined by**: plan-723 iteration 14, Phase 8, "E2E coverage gate", which states that no repository artifact defined step 4 before this entry (audit #1190 N1). Drafted at the stopped iteration-13 implement and committed with the iteration-14 implement (ledger #1196).
**Authority**: `OWNER-E2E-TOKEN-AUTHORIZATION.md` (sha256 2ef061a4881186633e9ed30e55c53705146154df9f597d36e45af94a15bc91b8). Its conditions: the path-scoped token `[no-e2e: bootstrapServers.ts — ...]` covers only the modal consent-dialog change; step 4 must demonstrate the actual modal behavior before merge admission; until performed it is recorded as PENDING; planned manual testing is never represented as completed coverage.
**Scope**: step 4 only. The other installed-host acceptance steps belong to owner item O2 (installed Windows VS Code and Dev Container acceptance on the final candidate) and are not defined here.

## The change under acceptance

The complete PR-range change to `FailSafe/extension/src/extension/bootstrapServers.ts` (main 9c70ad92 to the implement head) is one line in `offerGovernedCommit` (line 70), recorded in `implement-iter14/bootstrapServers-pr-range.diff`:

- before: `confirm: async (msg) => (await vscode.window.showInformationMessage(msg, "Yes", "No")) === "Yes",`
- after: `confirm: async (msg) => (await vscode.window.showWarningMessage(msg, { modal: true }, "Yes", "No")) === "Yes",`

## Step 4 procedure (installed host, final candidate VSIX)

1. Install the final candidate VSIX in VS Code on the acceptance host (Windows VS Code; repeat in the Dev Container if O2 requires it). Record the VSIX file name and its sha256.
2. Open a disposable Git workspace that has a remote and at least one file that an Organize or Initialize action changes.
3. Run the Organize or Initialize action so that it changes files and FailSafe offers the governed commit.
4. Observe the consent dialog. Expected:
   - (a) it is a modal dialog: the editor cannot be used until it is answered;
   - (b) it is a warning-style dialog with the buttons Yes and No, and its text names the repository, the base ref and SHA, the branch and each file's content identity;
   - (c) nothing is pushed while the dialog is open.
5. Answer No (and, in a second run, close the dialog without answering). Expected: no commit is published, the output channel shows `commit declined`, and `.failsafe/governance/workspace-actions.jsonl` gains one line with `"committed": false`.
6. In a third run, answer Yes. Expected: the governed commit proceeds as before (committed, pushed or PR, according to the credentials present).

## Result (to be filled in from the actual run; leave PENDING until then)

| Field | Value |
|---|---|
| Performed | PENDING |
| Date and time (UTC) | |
| Operator | |
| Host (OS, VS Code version; Dev Container yes or no) | |
| Candidate VSIX file name and sha256 | |
| Candidate commit | |
| 4(a) modal | |
| 4(b) warning style, Yes and No, consent text | |
| 4(c) nothing pushed while open | |
| 5 No: declined, nothing published, jsonl line | |
| 5 dismissed: declined, nothing published, jsonl line | |
| 6 Yes: proceeds | |
| Evidence (screenshot or recording file names and sha256; no account names, drive paths or e-mail addresses) | |
| Outcome (PASS or FAIL, with any deviation) | PENDING |
