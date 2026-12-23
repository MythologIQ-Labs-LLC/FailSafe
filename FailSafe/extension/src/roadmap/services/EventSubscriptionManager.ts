import type { EventBus } from "../../shared/EventBus";
import type { SentinelVerdict } from "../../shared/types";
import type { CheckpointStatus } from "./CheckpointStore";

interface CheckpointInput {
  checkpointType: string;
  actor: string;
  phase: string;
  status: CheckpointStatus;
  policyVerdict: string;
  evidenceRefs: string[];
  payload: unknown;
}

export interface EventSubscriptionDeps {
  eventBus: EventBus;
  recordCheckpoint: (record: CheckpointInput) => void;
  broadcast: (data: Record<string, unknown>) => void;
  logTransparencyEvent: (event: Record<string, unknown>) => void;
  inferPhaseKey: () => string;
  recordObservedFileMutation: (payload: unknown) => void;
  getPlan: (planId: string) => { phases: Array<{ id: string; title: string }> } | undefined;
  sealedSubstantiateCompletions: Set<string>;
}

/** B257: the checkpoint each L3 outcome leaves. Only an approval passes. */
const L3_OUTCOME_CHECKPOINTS = new Map<unknown, { checkpointType: string; policyVerdict: string }>([
  ["APPROVED", { checkpointType: "override.approved", policyVerdict: "PASS" }],
  ["REJECTED", { checkpointType: "override.rejected", policyVerdict: "REJECTED" }],
  ["EXPIRED", { checkpointType: "override.expired", policyVerdict: "EXPIRED" }],
]);
/** An outcome this version does not know is recorded as undecided, never as an approval. */
const UNKNOWN_L3_OUTCOME = { checkpointType: "override.undecided", policyVerdict: "UNDECIDED" };

/**
 * Wires all EventBus subscriptions for governance events, sentinel verdicts,
 * transparency logging, and agent run lifecycle broadcasts.
 * Framework-agnostic — portable to any runtime with an EventBus.
 */
export class EventSubscriptionManager {
  constructor(private deps: EventSubscriptionDeps) {}

  subscribe(): void {
    this.subscribeToSentinelEvents();
    this.subscribeToQorLogicEvents();
    this.subscribeToRunLifecycleEvents();
  }

  private subscribeToSentinelEvents(): void {
    const { eventBus, recordCheckpoint, broadcast, logTransparencyEvent, inferPhaseKey } = this.deps;

    eventBus.on("genesis.streamEvent" as never, (event: unknown) => {
      const streamPayload = this.extractEventPayload(event);
      this.maybeRecordSubstantiateCompletion(streamPayload);
      broadcast({ type: "event", payload: event });
      recordCheckpoint({
        checkpointType: "event.stream", actor: "engine",
        phase: inferPhaseKey(), status: "validated", policyVerdict: "PASS",
        evidenceRefs: [], payload: streamPayload,
      });
    });

    eventBus.on("sentinel.verdict" as never, (event: { payload: unknown }) => {
      const verdict = event.payload as SentinelVerdict;
      this.recordVerdictCheckpoint(verdict);
      this.maybeRecordAuditPassCheckpoint(verdict);
      broadcast({ type: "verdict", payload: event.payload });
      broadcast({ type: "hub.refresh" });
      const p = (event.payload ?? {}) as Record<string, unknown>;
      // Operator ruling (ui-data-point-value-test): a logged verdict must say
      // what, where, and why — not just that something happened. The verdict's
      // subject lives on `artifactPath` (SentinelVerdict has no `filePath`;
      // the alias fallback keeps legacy/test producers working).
      const transparencyPayload = {
        type: "sentinel.verdict", decision: p.decision,
        riskGrade: p.riskGrade, filePath: p.artifactPath ?? p.filePath,
        summary: p.summary, matchedPatterns: p.matchedPatterns,
        details: p.details, id: p.id,
        // Verdict origin time is the deep-link identity the Monitor sends
        // (#governance:audit?verdict=<ts>); a fresh clock here would never match.
        timestamp: typeof p.timestamp === "string" ? p.timestamp : new Date().toISOString(),
      };
      logTransparencyEvent(transparencyPayload);
      broadcast({ type: "transparency", payload: transparencyPayload });
    });

    eventBus.on("sentinel.activityObserved" as never, (event: { payload: unknown }) => {
      this.deps.recordObservedFileMutation(event.payload);
    });

    eventBus.on("transparency.prompt" as never, (event: unknown) => {
      logTransparencyEvent(event as Record<string, unknown>);
      broadcast({ type: "transparency", payload: event });
    });
  }

  private subscribeToQorLogicEvents(): void {
    const { eventBus, recordCheckpoint, broadcast, logTransparencyEvent, inferPhaseKey } = this.deps;

    eventBus.on("qorelogic.l3Queued" as never, (event: unknown) => {
      recordCheckpoint({
        checkpointType: "override.requested", actor: "qorelogic",
        phase: inferPhaseKey(), status: "proposed", policyVerdict: "ESCALATE",
        evidenceRefs: [], payload: event,
      });
      broadcast({ type: "hub.refresh" });
      const p = ((event as Record<string, unknown>)?.payload ?? event ?? {}) as Record<string, unknown>;
      logTransparencyEvent({
        type: "governance.l3Queued", filePath: p.filePath,
        riskGrade: p.riskGrade, id: p.id, timestamp: new Date().toISOString(),
      });
      broadcast({ type: "transparency", payload: {
        type: "governance.l3Queued", riskGrade: p.riskGrade, id: p.id,
      } });
    });

    eventBus.on("qorelogic.l3Decided" as never, (event: unknown) => this.recordL3Outcome(event));

    eventBus.on("qorelogic.trustUpdate" as never, () =>
      this.deps.broadcast({ type: "hub.refresh" }),
    );
  }

  private recordL3Outcome(event: unknown): void {
    const { recordCheckpoint, broadcast, logTransparencyEvent, inferPhaseKey } = this.deps;
    const p = ((event as Record<string, unknown>)?.payload ?? event ?? {}) as Record<string, unknown>;
    // The service sends { request, decision }: the id and grade are the request's.
    const request = (p.request ?? p) as Record<string, unknown>;
    recordCheckpoint({
      ...(L3_OUTCOME_CHECKPOINTS.get(p.decision) ?? UNKNOWN_L3_OUTCOME),
      actor: "qorelogic", phase: inferPhaseKey(), status: "sealed",
      evidenceRefs: [], payload: event,
    });
    broadcast({ type: "hub.refresh" });
    logTransparencyEvent({
      type: "governance.l3Decided", decision: p.decision,
      riskGrade: request.riskGrade, id: request.id, timestamp: new Date().toISOString(),
    });
    broadcast({ type: "transparency", payload: {
      type: "governance.l3Decided", decision: p.decision, id: request.id,
    } });
  }

  private subscribeToRunLifecycleEvents(): void {
    const { eventBus, broadcast } = this.deps;
    eventBus.on("agentRun.started" as never, (event: unknown) => {
      broadcast({ type: "agentRun", payload: { action: "started", ...(event as Record<string, unknown>) } });
    });
    eventBus.on("agentRun.completed" as never, (event: unknown) => {
      broadcast({ type: "agentRun", payload: { action: "completed", ...(event as Record<string, unknown>) } });
    });
    eventBus.on("agentRun.stepRecorded" as never, (event: unknown) => {
      broadcast({ type: "agentRun", payload: { action: "step", ...(event as Record<string, unknown>) } });
    });
  }

  private recordVerdictCheckpoint(verdict: SentinelVerdict): void {
    this.deps.recordCheckpoint({
      checkpointType: "policy.checked",
      actor: verdict.agentDid || "sentinel",
      phase: this.deps.inferPhaseKey(),
      status: "validated",
      policyVerdict: String(verdict.decision || "UNKNOWN"),
      evidenceRefs: [],
      payload: { decision: verdict.decision, riskGrade: verdict.riskGrade, summary: verdict.summary, timestamp: verdict.timestamp },
    });
  }

  private extractEventPayload(event: unknown): unknown {
    if (!event || typeof event !== "object") return event;
    return (event as { payload?: unknown }).payload ?? event;
  }

  private maybeRecordAuditPassCheckpoint(verdict: SentinelVerdict): void {
    if (String(verdict.decision || "").toUpperCase() !== "PASS") return;
    this.deps.recordCheckpoint({
      checkpointType: "attempt.committed", actor: verdict.agentDid || "sentinel",
      phase: "audit", status: "sealed", policyVerdict: "PASS", evidenceRefs: [],
      payload: { trigger: "audit.pass", riskGrade: verdict.riskGrade, summary: verdict.summary },
    });
  }

  private maybeRecordSubstantiateCompletion(streamPayload: unknown): void {
    if (!streamPayload || typeof streamPayload !== "object") return;
    const payload = streamPayload as {
      planEvent?: { type?: string; planId?: string; payload?: { phaseId?: string } };
    };
    const planEvent = payload.planEvent;
    if (!planEvent || String(planEvent.type || "") !== "phase.completed") return;
    const planId = String(planEvent.planId || "");
    const phaseId = String(planEvent.payload?.phaseId || "");
    if (!planId || !phaseId) return;
    const dedupeKey = `${planId}:${phaseId}`;
    if (this.deps.sealedSubstantiateCompletions.has(dedupeKey)) return;
    const plan = this.deps.getPlan(planId);
    const phase = plan?.phases.find((item) => item.id === phaseId);
    const phaseTitle = String(phase?.title || "").toLowerCase();
    if (!phaseTitle.includes("substantiat") && !phaseTitle.includes("release") && !phaseTitle.includes("ship")) return;
    this.deps.sealedSubstantiateCompletions.add(dedupeKey);
    this.deps.recordCheckpoint({
      checkpointType: "phase.exited", actor: "plan-manager", phase: "substantiate",
      status: "sealed", policyVerdict: "PASS", evidenceRefs: [],
      payload: { trigger: "phase.completed", planId, phaseId, phaseTitle: phase?.title || "Substantiate" },
    });
  }
}
