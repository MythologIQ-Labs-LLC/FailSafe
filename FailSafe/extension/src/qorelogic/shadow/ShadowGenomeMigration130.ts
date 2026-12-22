/**
 * Shadow Genome schema 1.3.0 (FailSafe#502 unit B).
 *
 * Through 1.2.0, shadow_genome declared FOREIGN KEY (ledger_ref) REFERENCES soa_ledger(id),
 * but soa_ledger lives in a different database file (soa_ledger.db). With foreign keys on,
 * every INSERT and DELETE failed with "no such table: main.soa_ledger". 1.3.0 rebuilds the
 * table with the same 20 columns, constraints, indexes, rows and sequence, and without that
 * foreign key. The ledger reference is validated at archive time instead (ledgerReference.ts).
 * Foreign keys stay on throughout.
 */

import type Database from 'better-sqlite3';
import type { Migration, MigrationResult } from './SchemaVersionManager';

const FAILURE_MODES = "'HALLUCINATION', 'INJECTION_VULNERABILITY', 'LOGIC_ERROR', 'SPEC_VIOLATION', "
    + "'HIGH_COMPLEXITY', 'SECRET_EXPOSURE', 'PII_LEAK', 'DEPENDENCY_CONFLICT', 'TRUST_VIOLATION', 'OTHER'";
const REMEDIATION_STATUSES = "'UNRESOLVED', 'IN_PROGRESS', 'RESOLVED', 'WONT_FIX', 'SUPERSEDED'";

/** The 1.2.0 columns in baseline order, with their baseline definitions. */
const COLUMN_DEFINITIONS: ReadonlyArray<readonly [string, string]> = [
    ['id', 'INTEGER PRIMARY KEY AUTOINCREMENT'],
    ['created_at', "TEXT NOT NULL DEFAULT (datetime('now'))"],
    ['updated_at', 'TEXT'],
    ['ledger_ref', 'INTEGER'],
    ['agent_did', 'TEXT NOT NULL'],
    ['input_vector', 'TEXT NOT NULL'],
    ['decision_rationale', 'TEXT'],
    ['environment_context', 'TEXT'],
    ['failure_mode', `TEXT NOT NULL CHECK (failure_mode IN (${FAILURE_MODES}))`],
    ['causal_vector', 'TEXT'],
    ['negative_constraint', 'TEXT'],
    ['remediation_status', `TEXT NOT NULL DEFAULT 'UNRESOLVED' CHECK (remediation_status IN (${REMEDIATION_STATUSES}))`],
    ['remediation_notes', 'TEXT'],
    ['resolved_at', 'TEXT'],
    ['resolved_by', 'TEXT'],
    ['did_hash', 'TEXT'],
    ['signature', 'TEXT'],
    ['signature_timestamp', 'TEXT'],
    ['created_by', 'TEXT'],
    ['updated_by', 'TEXT'],
];

const COLUMN_LIST = COLUMN_DEFINITIONS.map(([name]) => name).join(', ');

const INDEXES: ReadonlyArray<readonly [string, string]> = [
    ['idx_shadow_agent', 'agent_did'],
    ['idx_shadow_failure_mode', 'failure_mode'],
    ['idx_shadow_status', 'remediation_status'],
    ['idx_shadow_created', 'created_at'],
    ['idx_shadow_did_hash', 'did_hash'],
];

/** shadow_genome at 1.3.0, created under a temporary name and renamed by the rebuild. */
export const SHADOW_GENOME_V1_3_DDL = 'CREATE TABLE shadow_genome_rebuild (\n    '
    + COLUMN_DEFINITIONS.map(([name, definition]) => `${name} ${definition}`).join(',\n    ')
    + '\n)';

/**
 * Rebuild shadow_genome without the soa_ledger foreign key, inside the caller's
 * transaction, keeping rows, ids, indexes and the AUTOINCREMENT sequence.
 */
export function rebuildShadowGenome(db: Database.Database): void {
    const sequence = db.prepare("SELECT seq FROM sqlite_sequence WHERE name = 'shadow_genome'").get() as { seq: number } | undefined;
    db.exec(SHADOW_GENOME_V1_3_DDL);
    db.exec(`INSERT INTO shadow_genome_rebuild (${COLUMN_LIST}) SELECT ${COLUMN_LIST} FROM shadow_genome`);
    db.exec('DROP TABLE shadow_genome');
    db.exec('ALTER TABLE shadow_genome_rebuild RENAME TO shadow_genome');
    for (const [name, column] of INDEXES) {
        db.exec(`CREATE INDEX ${name} ON shadow_genome(${column})`);
    }
    if (sequence) {
        const update = db.prepare("UPDATE sqlite_sequence SET seq = ? WHERE name = 'shadow_genome'").run(sequence.seq);
        if (update.changes !== 1) {
            throw new Error(`shadow_genome sequence restore changed ${update.changes} rows`);
        }
    }
    const integrity = db.pragma('integrity_check', { simple: true });
    if (integrity !== 'ok') {
        throw new Error(`shadow_genome integrity check after rebuild: ${String(integrity)}`);
    }
}

export const MIGRATION_1_3_0: Migration = {
    version: '1.3.0',
    description: 'Remove cross-database soa_ledger foreign key from shadow_genome (#502)',
    up: rebuildShadowGenome,
    down: rebuildShadowGenome,
    checksum: '99b8dddfdc15',
};

/** Log the migration results as initialize() always has, then fail on the first unsuccessful one. */
export function reportMigrations(results: MigrationResult[]): void {
    if (results.length > 0) {
        console.log(`Shadow Genome: Applied ${results.length} migration(s)`);
        results.forEach(result => {
            if (result.success) {
                console.log(`  - ${result.version}: ${result.direction}`);
            } else {
                console.error(`  - ${result.version} failed: ${result.error}`);
            }
        });
    }
    const failed = results.find(result => !result.success);
    if (failed) {
        throw new Error(`Shadow Genome migration ${failed.version} failed: ${failed.error}`);
    }
}
