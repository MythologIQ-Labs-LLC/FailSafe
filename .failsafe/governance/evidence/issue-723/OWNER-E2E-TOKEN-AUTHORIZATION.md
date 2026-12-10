# OWNER AUTHORIZATION: path-scoped E2E exemption token for `bootstrapServers.ts` (#723)

**Provenance**: three owner messages in the operator's Claude Code session, relayed to this agent verbatim by the coordinator on 2026-12-10. They are not signed or GitHub-hosted records. Each quote below is verbatim; the label before it names the message as the coordinator identified it.
**Policy**: the path-scoped token of B-B199-5, implemented in `FailSafe/extension/scripts/check-e2e-coverage.cjs` (`[no-e2e: <path-fragment> — <reason>]` excuses only files whose path contains the fragment; a token is valid in any commit message in the release range and is logged as an `[e2e-gate] AUDIT:` line).
**Context**: the admission findings at df5c8021 (`ADMISSION-FINDINGS-df5c8021.md`) record that the #476 modal consent change in `bootstrapServers.ts` has no covering automated E2E test and that the choice of remedy is the owner's. Audit #1188 (iteration 11, V2) required this choice to be cited by path and sha256.

## Verbatim owner text

1. Owner message beginning 'Continue accelerated delivery under the following owner decisions.', section 1 'E2E coverage exception', received 2026-12-10:

   > I authorize a narrowly scoped exemption token for the `bootstrapServers.ts` coverage gap introduced by #476, subject to the established governance policy permitting such an exception. The exemption applies exclusively to the modal consent-dialog behavior. Installed-host acceptance step 4 must demonstrate the expected behavior before merge admission. Record the actual result and supporting evidence. Do not represent planned manual testing as completed coverage. This does not establish a general exemption from automated E2E coverage requirements.

2. "Final #723 Correction and Delivery Directive", section 2, received 2026-12-10T07:48:50Z:

   > I authorize the established path-scoped E2E exemption token for `bootstrapServers.ts`, under the documented B-B199-5 policy. Verify that the complete PR-range change to this file remains exclusively the modal consent-dialog correction. Installed-host acceptance step 4 remains mandatory. Record it as pending until actually performed. The exemption does not establish broader authority to omit automated E2E coverage.

3. "Iteration 11 Architectural Admission Directive", section 5, received 2026-12-10 after the message in item 2:

   > Carry the authorized E2E exemption into iteration 11. Require installed-host verification of the actual modal behavior before merge admission.

## Scope as recorded

- One token, scoped to the path fragment `bootstrapServers.ts`, for the #476 modal consent-dialog change only. It grants nothing for any other file and is not a general exemption from automated E2E coverage.
- Condition: the complete PR-range change to `bootstrapServers.ts` (main 9c70ad92 to the delivered head) is exclusively the modal consent-dialog line; this is re-verified at implement and seal.
- Condition: installed-host acceptance step 4 must demonstrate the actual modal behavior before merge admission. Until it is performed it is recorded as PENDING, with an evidence template; planned manual testing is never represented as completed coverage.
- Item 3 names iteration 11. The coordinator's relayed direction of 2026-12-10 (after audit #1188) states that V2 is answered by this owner text and directs that iteration 12 cite this record; iteration 12 changes neither the file nor the remedy.
