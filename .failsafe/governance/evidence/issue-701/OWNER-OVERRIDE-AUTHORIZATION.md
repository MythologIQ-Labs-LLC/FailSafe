# OWNER AUTHORIZATION: human_oversight "override" on three named gates

**Received**: 2026-12-10T00:47:29Z (UTC, recorded when the agent received it)
**Provenance**: the repository owner's message in the operator's Claude Code session, relayed verbatim below by the agent. It is not a signed or GitHub-hosted record. The owner can confirm it on the PR or the issue.
**Context**: the agent established that under frozen qor-logic 0.176.1, `human_oversight: override` records a human operator's override decision (Art. 14; gates/chain.md "Override semantics"). It is not a value for AI-only assurance. The agent asked the owner for authorization before recording it.

## Verbatim owner text (authorization portion)

> I explicitly authorize the use of `human_oversight: "override"` for the following three gates:
>
> - #701 seal-refresh gate.
> - #723 iteration-7 audit gate.
> - #723 corresponding substantiation gate.
>
> This authorization is limited to the human-oversight requirement. It does not override technical findings, adversarial audit verdicts, security requirements, failed tests, intent locks, branch protection or merge admission requirements.
>
> Independent AI adversarial review remains mandatory. Any technical VETO must be remediated through the established native procedure.
>
> Record this owner authorization accurately, including its scope and provenance. Preserve the historical correction records.
>
> [...]
>
> This exception does not establish a standing policy for future gates. It does not authorize merging, release publication, version changes or credential provisioning.

## Scope as recorded

- Covers exactly three gate artifacts: the #701 seal-refresh substantiate gate, the #723 plan-723 iteration-7 audit gate, and the substantiate gate of that #723 cycle.
- What `override` means here: no human reviewed the gate; an independent AI adversarial Judge did. The owner authorized recording the gate with `override` instead of a human verdict.
- It does not override technical findings, audit verdicts, security requirements, failed tests, intent locks, branch protection or merge admission. A technical VETO still goes through native remediation.
- It is not a standing policy. It does not authorize merging, publication, version changes or credential provisioning.
- It does not cover the #723 audit gate committed earlier with `override` (94ffa2db, reverted in 414a2177). That gate was recorded before this authorization existed; its revert stands, and the gate is rewritten under this authorization.
