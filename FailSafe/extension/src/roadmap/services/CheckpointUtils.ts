/**
 * CheckpointUtils - Pure utility functions for checkpoint hashing,
 * row mapping, and phase inference. Extracted from CheckpointStore.ts.
 */
import * as crypto from "crypto";
import type { CheckpointDb } from "../../shared/types/database";
import type { CheckpointRecord, CheckpointStatus } from "./CheckpointStore";

export function stableStringify(value: unknown): string {
  const normalize = (input: unknown): unknown => {
    if (Array.isArray(input)) return input.map((i) => normalize(i));
    if (input && typeof input === "object") {
      const obj = input as Record<string, unknown>;
      return Object.keys(obj).sort().reduce<Record<string, unknown>>(
        (acc, key) => { acc[key] = normalize(obj[key]); return acc; }, {},
      );
    }
    return input;
  };
  return JSON.stringify(normalize(value));
}

export function hash(value: string): string {
  return crypto.createHash("sha256").update(value).digest("hex");
}

export function mapCheckpointRow(row: Record<string, unknown>): CheckpointRecord {
  const evidence = parseEvidenceRefs(row.evidence_refs);
  return {
    checkpointId: String(row.checkpoint_id || ""),
    runId: String(row.run_id || ""),
    checkpointType: String(row.checkpoint_type || ""),
    phase: String(row.phase || ""),
    status: String(row.status || "validated") as CheckpointStatus,
    timestamp: String(row.timestamp || ""),
    parentId: row.parent_id ? String(row.parent_id) : null,
    gitHash: String(row.git_hash || "unknown"),
    policyVerdict: String(row.policy_verdict || "UNKNOWN"),
    evidenceRefs: evidence,
    actor: String(row.actor || "system"),
    payloadJson: String(row.payload_json || "{}"),
    payloadHash: String(row.payload_hash || ""),
    entryHash: String(row.entry_hash || ""),
    prevHash: String(row.prev_hash || "GENESIS_CHECKPOINT"),
  };
}

function parseEvidenceRefs(raw: unknown): string[] {
  if (typeof raw !== "string" || raw.length === 0) return [];
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.map((i) => String(i)) : [];
  } catch { return []; }
}

export function inferPhaseKeyFromPlan(plan: unknown): string {
  const phases = Array.isArray((plan as { phases?: unknown[] } | null)?.phases)
    ? (plan as { phases: Array<{ id?: string; title?: string; status?: string }> }).phases
    : [];
  const cpId = (plan as { currentPhaseId?: string } | null)?.currentPhaseId;
  const active = phases.find((p) => p.id === cpId) ||
    phases.find((p) => p.status === "active") || phases[0] || null;
  const title = String(active?.title || "").toLowerCase();
  if (title.includes("substantiat") || title.includes("release") || title.includes("ship")) return "substantiate";
  if (title.includes("debug") || title.includes("fix") || title.includes("stabil")) return "debug";
  if (title.includes("implement") || title.includes("build") || title.includes("develop")) return "implement";
  if (title.includes("audit") || title.includes("review") || title.includes("verify")) return "audit";
  return "plan";
}

/**
 * How many checkpoints the Console holds, or null when the stored ones cannot be counted.
 * A failed query is not an empty store, and neither is a database that did not open: its file
 * can hold any number of them (#470). A checkpoint whose write failed is only in memory, so
 * those are added.
 */
export function countCheckpoints(db: CheckpointDb, memory: CheckpointRecord[]): number | null {
  if (!db) return null;
  try {
    const row = db.prepare("SELECT count(*) as c FROM failsafe_checkpoints").get() as { c?: unknown } | undefined;
    const stored = row?.c;
    if (typeof stored !== "number" || !Number.isSafeInteger(stored) || stored < 0) return null;
    return stored + memory.length;
  } catch (err) {
    console.warn("[CheckpointStore] checkpoint count failed:", err);
    return null;
  }
}
