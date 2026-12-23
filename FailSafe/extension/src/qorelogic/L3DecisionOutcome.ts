import type { L3ApprovalRequest } from '../shared/types';
import { extractPersonaFromDID } from '../shared/utils/security';

/** A decision that did not go through as asked although the request exists. `httpStatus` is the Console's answer. */
export class L3DecisionError extends Error {
    constructor(message: string, readonly httpStatus: 409 | 500) {
        super(message);
    }
}

/**
 * L3DecisionClaims - one outcome per L3 request.
 *
 * A decision writes to the ledger before it leaves the queue, and other calls run in between.
 * Ids, not queue positions or queue objects, say which request is being decided, because a
 * Console snapshot replaces the queue with a copy read from the state store.
 */
export class L3DecisionClaims {
    private readonly open = new Set<string>();
    private readonly settled = new Set<string>();

    /** Reserve a request for one decision. A second decision on it is refused until release. */
    claim(id: string): void {
        if (this.open.has(id)) {
            throw new L3DecisionError(`L3 request is already being decided: ${id}`, 409);
        }
        this.open.add(id);
    }

    /** The decision was not recorded: the request is undecided again. */
    release(id: string): void {
        this.open.delete(id);
    }

    /** The outcome is final: the request may not come back from an older saved queue. */
    settle(id: string): void {
        this.open.delete(id);
        this.settled.add(id);
    }

    isOpen(id: string): boolean {
        return this.open.has(id);
    }

    isSettled(id: string): boolean {
        return this.settled.has(id);
    }
}

/** Write a recorded decision onto its request. Call it only after the ledger accepted the decision. */
export function applyDecision(
    request: L3ApprovalRequest,
    decision: 'APPROVED' | 'REJECTED',
    overseerDid: string,
    conditions?: string[]
): void {
    const hasConditions = decision === 'APPROVED' && conditions?.length;
    request.state = hasConditions ? 'APPROVED_WITH_CONDITIONS' : decision;
    request.decidedAt = new Date().toISOString();
    request.overseerDid = overseerDid;
    request.decision = decision;
    request.conditions = conditions;
}

/**
 * Only a persona DID can hold a trust score; TrustEngine refuses every other id. Most L3 requests
 * come from FailSafe's own parts (file watcher, `system`, Open Design, architecture index), which
 * have no score, so a decision on them must not try to change one. An overseer DID passes here and
 * is refused by TrustEngine; nothing queues a request with one.
 */
export function canHoldTrust(agentDid: string): boolean {
    return extractPersonaFromDID(agentDid) !== null;
}
