# FailSafe Governance Contracts

Canonical JSON Schema definitions for the FailSafe governance surface. These schemas are the **outbound interchange format** for agents, runtime engines, and external observability tools that want to participate in FailSafe governance.

## Why these exist

FailSafe internals use TypeScript types (under `src/shared/types/`). Those types are useful for in-extension code but cannot be consumed by agents written in other languages, by sibling daemons, or by downstream observability tools. The JSON Schemas in this folder are:

- **Language-neutral**: JSON Schema 2020-12 dialect, dereferenceable `$id`.
- **Stable**: changes are versioned; consumers can pin a schema version.
- **Validated**: AJV in tests confirms each schema is well-formed and that representative in-repo fixtures conform.

## The 8 contracts

| Schema | Purpose |
|---|---|
| `evaluation_request.json` | Action submitted to the governance engine for evaluation. |
| `ledger_entry.json` | A Merkle-chained record in the SOA Ledger (META_LEDGER). |
| `intent.json` | Operator/agent declared intent envelope. |
| `failure_mode.json` | Shadow Genome failure pattern record. |
| `approval.json` | L3 approval request + resolution state. |
| `checkpoint.json` | Sovereign Checkpoint Protocol snapshot. No producer since B322 (2026-10-20, the protocol was retired); kept for historical `CHECKPOINT_CREATED` rows. |
| `receipt.json` | Governance decision receipt (verdict + evidence + signature). |
| `governance_config.json` | Operator-controlled governance settings. |

## Boundary

- **Schemas only**: no engine wiring lives here. The planned B151 (universal governance interceptor) consumes these in a future cycle.
- **One-way dependency**: `src/contracts/types.ts` IMPORTS from `src/shared/types/` (LedgerEventType, FailureMode, RiskGrade, etc.). Nothing in `src/` imports from `src/contracts/` yet.
- **Hand-written TS mirror**: `types.ts` is hand-maintained to match the schemas. CI test FX546 validates in-repo fixtures against the schemas to catch drift.

## Versioning

v1.0 of each schema ships in this cycle. Future schema changes get a `$schema-version` field, with a migration matrix in this README.

| Schema | From | To | Change | Effect on an older validator |
|---|---|---|---|---|
| `ledger_entry.json` | 1.0 | 1.1 | `eventType` adds `DELIVERY_REVIEWED` (#532 B320/B321: an operator-confirmed delivery review) | a 1.0 validator rejects `DELIVERY_REVIEWED` rows; every other row validates unchanged |
| `ledger_entry.json` | 1.1 | 1.2 | `eventType` adds `INTENT_DECIDED` (B340: an operator-confirmed PASS, VETO or SEALED on the active intent) | a 1.1 validator rejects `INTENT_DECIDED` rows; every other row validates unchanged |
| `ledger_entry.json` | 1.2 | 1.3 | `agentTrustAtAction` may be null: no trust value was recorded (#473) | a 1.2 validator rejects entries whose value is null; every other entry validates unchanged |

### Reading `agentTrustAtAction`

`null` means that no trust value was recorded, so it is unknown. A number is the value the writer recorded. The number alone does not show whether it was measured, because some writers record a fixed or starting value:

- `0` in rows of system actors: Console install, removal and terminal confirmations, architecture index proposals, Open Design write requests and Bicameral drift requests, with the L3 rows that follow from them.
- `0.35`, the starting score, in Sentinel rows of any actor without a trust record, and in the L3 rows that follow from them. The file watcher is always such an actor. A newly registered agent also starts at `0.35`, and its score stays at `0.35` or more in its first 30 days.
- `0.9` or `0.7` in the L3 rows of a tier 3 evaluation. They come from the confidence of the triage, not from an agent's trust.

An L3 decision row repeats the value of its request; it is not the score at the time of the decision.

Rows written by older versions are never corrected, and these cases cannot be told apart later:

- v6.0.6 or earlier: `null` can be a lost 0.
- v6.0.7 to v6.0.13: `0` in a `GOVERNANCE_RESUMED` or `GOVERNANCE_PAUSED` row can mean that the agent had no trust record.
- v6.0.13 or earlier: `0.35` in a Sentinel row, or in an L3 row that follows from it, can be a measured 0.

JSON has no infinity. If a faulty or forged write left one in the ledger, an export shows it as `null`.

## Origin

These 8 contracts are the "mature definitions from sibling daemon contracts surface" identified in BACKLOG B190. They qualify as FREE-TIER per the FailSafe licensing posture: the schema (interchange surface) is open; the engine that consumes them differs by tier.
