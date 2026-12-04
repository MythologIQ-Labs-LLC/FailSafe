# AUDIT REPORT: plan-v610-736-voice-pack-custody-reconciliation (iteration 1)

**Date**: 2026-12-03T17:12:46Z
**Phase**: GATE (native /qor-audit, Qor-logic 0.176.1)
**Judge**: independent fresh-context Judge (did not author the plan, research or probes)
**Mode**: solo (codex-plugin capability shortfall emitted); `audit_risk_score` -> `option_b_required: false`; this audit is itself a fresh-context review
**Session**: `2026-12-03T1654-ce3125`
**Target**: `.failsafe/governance/plans/plan-v610-736-voice-pack-custody-reconciliation.md`, sha256 `98e7acded75c1661a17e7e5468b09e4d8bd7e49e566d38259433a85a8351473c` (verified, equal to the expected value)
**Worktree / HEAD**: `.failsafe/worktrees/pr736`, branch `fix/732-persist-signed-voice-activation`, local HEAD `79f3699ce5019cde9e5da828ae5f7e418c7e30ba`; PR head on remote `d642913d8d10eca95433cbf20b981e17dd1f99fc` (`git ls-remote`); `origin/main` `ad94b9dd5ee299eb05659f19a678dacb918e5ea9` (`git ls-remote`, unchanged)
**Risk Grade**: L3

## Verdict: VETO

Five grounds (G1-G5). G1 is a custody design defect: the plan binds the previous-pack identity after validating it, so a directory that never passed validation can be recursively deleted. The other four are plan-text, infrastructure and process grounds. Everything else checked holds, including the merge reconciliation, the publisher-pin rule and the TC1-TC19 coverage of the owner probes. See "Confirmed" below.

## Step 0 results

| Step | Result |
|---|---|
| governance-health `--profile skill-entry` | all OK |
| 0 prior artifact (`plan.json`) | found, valid |
| 0.3 `plan_iteration_status_lint` | exit 0 (ready) |
| 0.4 unchanged-plan short circuit | `should_skip=False` (no prior audit) |
| 0.5 cycle-count / session-total escalator | none |
| 0.6 lint ladder | `plan_test_lint`, `plan_enumeration_lint`, `plan_text_consistency_lint`, `delivery_branch_lint`, `plan_signature_widening_caller_lint`, `plan_data_round_trip_lint`, `plan_feature_tdd_lint`, `gate_schema_freeze_lint` clean; `plan_grep_lint` 13 WARN (rechecked by hand below: the four "does not reproduce" grep citations do reproduce at `d642913d`; the remaining warnings are path:line citations without a grep statement, and every one was checked by hand and holds); `ci_coverage_lint` 1 WARN (`oss-sast.yml` semgrep install, not plan-relevant); `workspace_fragility_check` HIGH (pre-anchor ledger residuals, branch count; informational); `publication_boundary_lint` 538 structural (pre-existing); `sg_closure_lint` crashes (missing consumer doctrine file; tool defect, SKIP) |
| Prompt Injection Pass | `prompt_injection_canaries` exit 0 (4 WARN `<script` inside code spans in META_LEDGER.md, pre-existing) |
| Runtime Contract Walk | 0 findings |
| `prose_test_lint --enforce` | exit 0 |
| Version applicability | `change_class: feature`, no release target; not applicable (no bump, tag or release in scope) |

## Grounds

### G1 (security-l3, coverage-gap, specification-drift): LD7 binds the previous-pack identity after validation and never rechecks it before the move, so a directory that was never validated can be recursively deleted

LD7 order: "if a previous final exists, `requireRealDestination` plus `assertRemovableVoicePack` as today, then `previous = identifyRealDir(final)`; verify storage root and prepared `"match"` immediately before `rename(final, backup)`; after it, require `holdsIdentity(previous, backup) === "match"` ... Post-success, the backup is removed only through `removeOwnedDir` on the moved identity."

The identity is captured after the multi-read validation (`assertRemovableVoicePack` performs readdir, lstat and readFile calls, which are synchronous I/O but give a concurrent process a window as wide as the whole validation). Nothing links the validated content to the captured identity. There is also no `holdsIdentity(previous, final)` check before `rename(final, backup)`. If a same-user process swaps `final` during validation, the swapped-in directory is identified as `previous`. It is moved to the backup path, passes the post-move "match", and is then recursively deleted by `removeOwnedDir(previous)` after promotion. The owner's 2026-12-02 requirement ("capture real-directory ownership ... before moving previous final ... never recursively delete a pathname that was not acquired by this transaction") is not met. Neither is the plan's own D1 ("no Voice Pack code recursively deletes ... a directory it did not acquire").

The stated limitation does not cover this. It describes the window between a check and its operation, not validation that is never bound to the identity. The plan already uses the correct order in LD9 (identify, validate, then require "match" before `rmSync`), so LD7 contradicts the plan's own discipline (Self-Application Sub-Pass, originating_remediation set).

Reproduced on NTFS in a scratch directory (real filesystem, model of the LD7 order, `scratchpad/ld7order.cjs`, scratch removed afterwards):
- plan order (validate, identify, move, delete backup by identity) -> `{ refused: false, foreignSentinelSurvives: false }`: the foreign directory and its sentinel were deleted.
- capture-first order (identify, validate, recheck "match" before the move) -> `{ refused: true, sentinel: true }`.

No TC covers a swap during final-pack validation inside the swap. TC19 covers it only for uninstall.

**Required fix (Governor: amend plan text, re-run /qor-audit):** in LD7, capture `previous = identifyRealDir(final)` before `requireRealDestination` and `assertRemovableVoicePack`, then require `holdsIdentity(previous, final) === "match"` after validation and immediately before `rename(final, backup)`. Add a swap-side TC (the analogue of TC19) in which final is substituted during validation. The test must assert the refusal, recovery `untouched`, a surviving foreign sentinel and no `.old-` entry, and it must be red under the iteration-1 order.

### G2 (infrastructure-mismatch): undeclared test seams and cited infrastructure that is absent from the tree

1. TC19 needs "an `io` whose final `readdirSync` of validation swaps the pack directory". Validation is `assertRemovableVoicePack`, and `uninstall-boundary.ts` calls `fs.readdirSync`, `fs.lstatSync` and `fs.readFileSync` directly (lines 16, 23, 45, 53, 66, 76), with no `io` parameter. LD9 gives `uninstallVoicePackWith(root, io)` but does not declare the signature change to `assertRemovableVoicePack(folder, io)`. `uninstall-boundary.ts` appears only in Phase 4 as "LD11 splits, behaviour unchanged". As written, TC19 cannot reach the swap point. The same seam is needed for the G1 swap-side test, because `requireRealDestination` in `transactional-swap.ts:125` also calls `assertRemovableVoicePack(final)` without `io`.
2. LD11 and D2 bind the Razor measurement to `.failsafe/governance/evidence/issue-703/razor703.cjs`. That file exists in neither this worktree nor `origin/main` (`git show origin/main:<path>` gives nothing). It exists only on the unmerged `fix/703` branch (commit `e13cc15a`). The measurement tool the plan relies on is not in the tree it will be run against, and it is not declared NEW.
3. LD4 says "No private key handling in `voice-pack-auth.cjs` line 70 changes", but `createPrivateKey` is at line 68 (`grep -n createPrivateKey`).

**Required fix (Governor: amend plan text):** declare `assertRemovableVoicePack(folder, io = fs)` (and the io type it takes) in LD9 and Phase 3 Affected Files, with its callers. Vendor the razor script into `.failsafe/governance/evidence/issue-736/` as a declared NEW file, or cite a tracked path and commit. Correct the line-68 citation.

### G3 (razor-overage): an unaddressed nested ternary, and "do not grow" contradicted by the plan's own budgets

1. The PR introduced a nested ternary at `FailSafe/extension/src/test/extension/voice-pack-install-test-helpers.ts:46` (`entry?.body instanceof Uint8Array ? entry : entry?.location ? handlers.find(...) : undefined`). TS-AST count: 1 at the PR head, 0 at `origin/main`. Phase 3 modifies this file (`holdFetch`), but LD11's scope is "`src/voice-pack/**` and `scripts/voice-*.cjs`", and the F5 debt list omits it. A nested ternary is a non-negotiable VETO heuristic.
2. LD11 says "Grandfathered main-baseline items do not grow", then sets budgets that grow them: `bundle.cjs` `main` 93 -> at most 96; `serveConsoleServerUI.ts` 504 -> at most 510; `validate-vsix.cjs` 301 -> 304 and `main` 131 -> 134 (measured on main and on the resolved merge blob). The validator growth comes from the owner-fixed blob `8fcda747`, so it is defensible, but the plan must declare it as an explicit exception rather than call it non-growth.
3. NEW test files (`transactional-swap-custody.test.ts` with 14 real-FS cases, `voice-pack-install-custody.test.ts`, the fixtures) carry no 250-line cap, because LD11's file-limit scope excludes `src/test/**`.

**Required fix:** `/qor-refactor`-class plan amendment. Bring PR-touched `src/test/**` files and helpers into LD11 scope, with the nested ternary at `voice-pack-install-test-helpers.ts:46` removed. Either hold grandfathered items at their main baselines or list each growth as a named exception with its cause (owner merge blob, one call site). Cap each NEW test or fixture file at 250 lines.

### G4 (specification-drift): the research phase has no ledger entry

The `/qor-research` contract (Step 8, Constraints "ALWAYS update META_LEDGER with research entry", Success Criteria) requires a RESEARCH BRIEF ledger entry. The branch ledger tip is still #975, and commit `79f3699c` states "No ... ledger entry in this step". The stated reason, that an entry would fork the chain, contradicts the plan's own "Ledger coordination" section. That section commits to writing audit and implement entries on the branch after #975 and re-chaining them after main's tip in the Phase 1 merge commit (precedent `a1922f6b`, subject verified). A research entry is no different. Another lane's audit has vetoed a research phase that lacked its contract artifacts. Applying the same rule here is consistent.

**Required fix (legitimate path):** record the RESEARCH BRIEF entry on this branch as the next entry after this audit's #976 (Content Hash = SHA256 of `RESEARCH-BRIEF-2026-12-03.md`, LF-normalized, ASCII). Disclose it as a late registration with the brief's original timestamp (2026-12-03T16:59:28Z, from `research-iter1.json`). Amend "Ledger coordination" to list every branch-local entry (research, audit #976 and its successors, implement) in the re-chain map that `MERGE.md` will record. Remove the "would fork the chain" rationale.

### G5 (specification-drift, coverage-gap): a post-commit progress callback can turn a committed install into a reported failure

LD6 adds `emit({ phase: 'install', status: 'success' })` after the swap and before staging removal, inside `installVoicePack`'s try block (TC15 even injects behaviour through that callback). `emit` calls `opts.onProgress` unguarded (`install-handler.ts:173`). If the callback throws after promotion, the catch path runs `preserveVoiceInstallFailure` and rethrows. The operator is told the install failed while `final` holds the new pack. This contradicts LD8 ("truthful recovery") and the existing rule in `transactional-swap.ts` ("Diagnostic channels may be disposed while an upgrade completes. Never misreport success."). The plan specifies no guard and no test.

**Required fix:** state in LD6 that every post-commit report (the progress event and the cleanup warnings) is isolated from the outcome, as `reportVoiceCleanupWarning` already is. Add a TC in which `onProgress` throws on `{ phase: 'install', status: 'success' }`: the install returns `ok`, `final` is the new valid pack, and staging is removed.

## Confirmed (no ground)

### Merge reconciliation (audit item 2), re-executed here
- `git merge-tree --write-tree --name-only d642913d origin/main`: one content conflict, `FailSafe/extension/scripts/validate-vsix.cjs`; `release.yml` and `INTEGRATION_PORTFOLIO.md` auto-merge. Merge base `b03e47b7`.
- Blobs: `release.yml` `e8ad26bbe1b6888ebb7ff2efc561b9d307055842`, `INTEGRATION_PORTFOLIO.md` `6bd1efa51f80c86447d4e36e2624f01fe85a836f`. The validator with both imports in the owner's order (native-targets, publisher gate, runtime) gives `8fcda74762f5900966949db1f9522727a69f6e2d` (`git hash-object`). All three equal the owner's expected values.
- The resolved validator has two `requirePublisherPinForRelease` calls (lines 168, 202) and one `validateRuntimeIfPresent` (line 281). Merged `release.yml` line 10 `tags: ["v*", "!v*-voice"]`; four `runtime-release-block` calls at 138, 186, 244, 311.
- Note N1: the tree id `fa4349a3` in LD1 depends on the conflict-marker labels and on HEAD. Here the tree is `64be3960` from `d642913d` and `d294556d` from the current HEAD `79f3699c`, and it differs from `fa4349a3` only in the marker label line. The blobs, not the tree id, are the binding check, as D2 states. The brief's validator line numbers (171/205/284) count the three marker lines; the resolved file has 168/202/281.
- A1 is fenced: the workflow content (`!v*-voice`, the new `voice-pack-candidate.yml`) is an owner admission at merge time. Non-goals forbid any workflow change beyond that content.

### Publisher pin (audit item 3), synthetic in-memory keys only
The LD2 rule (parse, require Ed25519, bytes equal `export({type:'spki',format:'pem'})` or its LF->CRLF form) was modelled against 23 inputs (`scratchpad/pinprobe.cjs`). Only canonical LF and canonical CRLF were accepted. Rejected: mixed CRLF, no final newline, trailing space, extra trailing newline, BOM, leading text, two public PEMs, private then public, public then private, PKCS8 private, encrypted PKCS8 (`ERR_OSSL_CRYPTO_INTERRUPTED_OR_CANCELLED`, no prompt), RSA, X25519, raw DER, DER base64 under a PRIVATE KEY label, lowercase header, Cyrillic-lookalike header, base64 re-wrapped, non-canonical base64 pad bits, CR-only, and a trailing NUL. `readApprovedPin` keeps its single `fd` read with `lstat`/`fstat` dev/ino/size binding (on Windows, where `O_NOFOLLOW` is absent, a link's lstat ino differs from the target's fstat ino, so the check refuses). LD3 writes the validated buffer and never re-reads the source pathname, which closes the validate-then-copy TOCTOU the owner reproduced. The gate, `bundle.cjs` and `copy-ui-js.cjs` share one module. The signer (`voice-pack-auth.cjs`) uses the gate parser. The runtime (`publisher-auth.ts`) gets the same rule in TS behind the packaging boundary, with its own tests. Every repository pin-creation site exports SPKI PEM, so the stricter contract is compatible with existing provisioning.

### Transaction custody (audit item 4)
- Re-executed on NTFS (Node 24.19.0, scratch, removed afterwards): bigint dev/ino survives rename; a case-variant path gives the same identity; a junction reports `isSymbolicLink() === true` with an ino distinct from its target. `fs.rmSync(..., {recursive:true})` unlinks junctions inside an owned tree, including a loop junction to an ancestor, and does not follow them; target sentinels survive. Junction creation needs no elevation, so the LD12 directory cases and TC4/TC9 can run unelevated here. File-symlink cases stay skipped and are disclosed.
- 8.3 short names and case-insensitive aliases cannot defeat dev/ino identity. A cross-volume rename does not arise, because prepared and backup are siblings of final under the storage root and staging is copied, not renamed. A substituted storage root (TC9) and recreated paths fail closed.
- Owner probe coverage: TC1-TC6 map to probes 1-6. The owner's extras are covered: substituted parent TC9, double rename failure TC10, concurrent install/uninstall TC11/TC12/TC13, post-success warning TC7/TC15, partial preparation TC14. Recovery states are all exercised: untouched (TC8/TC9/TC11/TC14), restored (TC18), retained (TC10), unverified (TC6). Foreign backup refusal is covered by TC6/TC7, and the uninstall re-check by TC19 (subject to G2.1). The 2026-11-24 scenarios are TC7 and TC8.
- Limitation honesty: the same-principal check-to-operation and inode-reuse disclosure is accurate, but it does not excuse G1. See N3 for file-ID stability.

### Other passes
- Security / OWASP: no auth stubs, credentials, `shell=True` or unsafe deserialization planned. A04: every custody failure fails closed (subject to G1 and G5).
- Ghost UI: no new UI. The `install`/`success` event is real progress (G5 concerns isolation, not ghosting).
- Test Functionality: every TC and pin case invokes the unit and asserts on output or filesystem state. No presence-only tests.
- Dependency audit: no new dependency.
- Macro architecture: `owned-dir.ts` keeps ownership separate from publisher authentication, as the owner requires. `voice-storage.ts` and `prepared-pack.ts` have clear boundaries and no cycles.
- Orphans: every NEW file is imported by an existing entry (install-handler, transactional-swap, the test runners).
- Feature Test Coverage: FX491/FX492 at merged `docs/FEATURE_INDEX.md` lines 619/620 (verified); NEW rows after FX1024 (verified as the current maximum); descriptors are behavioural.
- Issue disposition A3: correctly fenced. #732's closure rule (issue body: "Close this issue only when a real customer can install and use a publisher-authenticated matching Voice Pack from an actual approved release") and #710 item 6 (installed-host qualification on three OSes) are not claimed. The PR #736 body contains no closing keyword.
- Signing job: `if: github.event_name == 'workflow_dispatch' && inputs.sign_candidate == true`, so it is skipped on PR events; D4 asserts the skip.
- CI budget: one push after local validation, draft until the seal, no `ci:full` or dispatch.
- Ledger re-chain plan: precedent `a1922f6b` verified. Branch tip #975 chain `b9571093...` recomputes as SHA256(content|prev).

## Notes (non-blocking; carry into the amendment)

- N1 merge-tree tree id: see above.
- N2 `createOwnedChildDir` leaves an empty, unowned directory behind when identity capture fails after `mkdir`. Disclose it, or name the leftover in the error.
- N3 file-ID stability: NTFS is verified. ReFS (Dev Drive) exposes 128-bit file IDs that Node reports through a 64-bit index, and FAT/exFAT (portable VS Code on removable media) may not keep file IDs across rename. On such volumes the post-move check fails closed and leaves `voice-pack.old-<token>` with recovery `unverified`, which no later code cleans up. Add this to the boundaries.
- N4 `mirrorTestPin`'s write flag is unspecified (removing then writing could follow a planted link in `out/`). This is within the declared non-goal "destination symlink custody of build output directories"; stating `wx` would cost nothing.
- N5 `voice-pack-candidate.yml` has `concurrency` but no `timeout-minutes` and no draft skip on `pull_request`. Disclose this to the owner under A1 (user-level CI budget rule); the plan rightly does not edit the workflow.
- N6 LD5 says "No exported function in `src/voice-pack/` accepts a bare path for recursive removal", but `uninstallVoicePackWith(root, io)` takes a root path and binds identity internally. Reword the claim.
- N7 `uninstallVoicePack` must stay a plain function export of `install-handler.ts`, not an `export {} from` getter, because `crossSiteGuard.routes.test.ts:43` assigns it.
- N8 LD2 must map every `createPublicKey` exception (including encrypted-PEM errors) to the canonical refusal message without echoing input bytes.
- N9 Even after G1 is fixed, a swap between the pre-move recheck and the rename moves a foreign directory to the backup path. LD8 `unverified` then reports it as "the previous pack was moved"; make the wording say "the directory at final was moved; identity not the previous pack".

## Documentation Drift

Non-VETO advisory. These issues would hard-block at /qor-substantiate per `qor/references/doctrine-documentation-integrity.md`. The Governor can fix them in a follow-on amendment or accept the block at seal time.

- Glossary: the declared term 'transaction-acquired directory' has no entry in qor/references/glossary.md. Phase 4 plans the entry; it must land before the seal.

## Process Pattern Advisory

<!-- qor:veto-pattern-advisory -->
No repeated-VETO pattern detected in the last 2 sealed phases.

## Disposition

VETO. Governor: amend the plan for G1-G5 (and fold in N2-N9), record the research ledger entry (G4), and re-run `/qor-audit`. G1 is the substantive security ground. No implementation may begin.

## Constraint compliance (this audit)

No plan or source edits. No push and no GitHub write (GET only). No downloads. Synthetic keys only, in memory. Filesystem experiments were confined to the session scratchpad and removed. No environment, registry or system change. Other worktrees untouched (the razor script and typescript were read from the main checkout without modification).
