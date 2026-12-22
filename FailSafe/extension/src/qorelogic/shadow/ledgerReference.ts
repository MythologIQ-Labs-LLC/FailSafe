/**
 * Shadow Genome ledger reference check (FailSafe#502 unit B).
 *
 * shadow_genome.ledger_ref points into soa_ledger.db, a different database file, so SQLite
 * cannot enforce it as a foreign key. The reference is checked once, at archive time,
 * against the live ledger. A refused reference throws and nothing is written.
 */

import type { LedgerManager } from '../ledger/LedgerManager';

export type LedgerReferenceSource = Pick<LedgerManager, 'isAvailable' | 'getEntryById'>;

export class ShadowGenomeLedgerReferenceError extends Error {
    constructor(
        public readonly ledgerRef: unknown,
        public readonly reason: 'invalid' | 'unavailable' | 'unknown',
    ) {
        super(`Shadow Genome ledger reference ${String(ledgerRef)} refused: ${reason}`);
        this.name = 'ShadowGenomeLedgerReferenceError';
    }
}

/**
 * Resolve when `ledgerRef` is absent or names an existing ledger entry; otherwise throw
 * ShadowGenomeLedgerReferenceError. Errors from getEntryById propagate unchanged.
 */
export async function assertLedgerReference(
    source: LedgerReferenceSource,
    ledgerRef: number | undefined | null,
): Promise<void> {
    if (ledgerRef === undefined || ledgerRef === null) { return; }
    if (!Number.isSafeInteger(ledgerRef) || ledgerRef <= 0) {
        throw new ShadowGenomeLedgerReferenceError(ledgerRef, 'invalid');
    }
    if (!source.isAvailable()) {
        throw new ShadowGenomeLedgerReferenceError(ledgerRef, 'unavailable');
    }
    if (await source.getEntryById(ledgerRef) === null) {
        throw new ShadowGenomeLedgerReferenceError(ledgerRef, 'unknown');
    }
}
