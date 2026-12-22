// FailSafe#502 unit B: migration 1.3.0 removes the cross-database soa_ledger foreign key
// from shadow_genome. File databases in a temp dir; foreign keys stay on for every
// connection. Sink: rows, schema and pragmas read back from the shadow_genome.db file.

import { strict as assert } from 'assert';
import * as crypto from 'crypto';
import * as fs from 'fs';
import * as os from 'os';
import * as path from 'path';
import Database from 'better-sqlite3';
import { ShadowGenomeManager } from '../../qorelogic/shadow/ShadowGenomeManager';
import {
  MIGRATIONS, SCHEMA_VERSION_DDL, SHADOW_GENOME_V1_DDL, SchemaVersionManager, computeChecksum,
} from '../../qorelogic/shadow/SchemaVersionManager';
import { MIGRATION_1_3_0, SHADOW_GENOME_V1_3_DDL } from '../../qorelogic/shadow/ShadowGenomeMigration130';
import type { Migration, MigrationResult } from '../../qorelogic/shadow/SchemaVersionManager';
import { quiet } from './ledgerTestKit';
import type { IConfigProvider } from '../../core/interfaces';
import type { LedgerManager } from '../../qorelogic/ledger/LedgerManager';
import type { SentinelVerdict } from '../../shared/types';

// sha256 of .failsafe/governance/evidence/issue-502/shadow/baseline-1.2.0-schema.txt (R4).
const R4_SHA256 = 'e5a076dcb21168dca779aaa9f3bdbf101c1c9eb96d913894fae8d1eed20f41aa';
const ALL_VERSIONS = ['1.0.0', '1.1.0', '1.2.0', '1.3.0'];
const FK_CLAUSE = /,\s*FOREIGN KEY \(ledger_ref\) REFERENCES soa_ledger\(id\)\s*\n/;
const TABLE_SQL = "SELECT sql FROM sqlite_master WHERE type = 'table' AND name = 'shadow_genome'";

type Db = Database.Database;
const read = <T>(file: string, fn: (db: Db) => T): T => {
  const db = new Database(file, { readonly: true });
  try { return fn(db); } finally { db.close(); }
};
const versions = (db: Db) => db.prepare('SELECT version FROM schema_version ORDER BY id').all().map((r) => (r as { version: string }).version);
const foreignKeys = (db: Db) => db.pragma('foreign_key_list(shadow_genome)') as unknown[];
const sequence = (db: Db) => (db.prepare("SELECT seq FROM sqlite_sequence WHERE name = 'shadow_genome'").get() as { seq: number }).seq;
const indexes = (db: Db) => (db.pragma('index_list(shadow_genome)') as Array<{ name: string }>)
  .map((i) => [i.name, (db.pragma(`index_info(${i.name})`) as Array<{ name: string }>).map((c) => c.name)]).sort();
const image = (db: Db) => ({ rows: db.prepare('SELECT * FROM shadow_genome ORDER BY id').all(), seq: sequence(db), indexes: indexes(db) });

// The same text baseline-schema-dump.cjs printed for R4.
function schemaDigest(db: Db): string {
  const objects = db.prepare("SELECT type, name, sql FROM sqlite_master WHERE name NOT LIKE 'sqlite_autoindex%' ORDER BY type, name").all() as Array<{ type: string; name: string; sql: string }>;
  const lines = objects.map((o) => `-- ${o.type} ${o.name}\n${o.sql};`);
  lines.push(`-- schema_version ${JSON.stringify(db.prepare('SELECT version, checksum FROM schema_version ORDER BY id').all())}`);
  lines.push(`-- foreign_key_list(shadow_genome) ${JSON.stringify(foreignKeys(db))}`);
  return crypto.createHash('sha256').update(lines.join('\n') + '\n').digest('hex');
}

// Rows cannot enter a table that declares the dangling foreign key while foreign keys
// are on (the defect), and this suite never turns them off. The fixture connection
// therefore uses SQLite's writable_schema procedure to drop the clause, inserts, and
// restores the exact baseline text, which R4's digest then pins.
function setTableSql(file: string, sql: string): void {
  const db = new Database(file);
  try {
    db.unsafeMode(true);
    db.pragma('writable_schema = ON');
    db.prepare("UPDATE sqlite_master SET sql = ? WHERE type = 'table' AND name = 'shadow_genome'").run(sql);
  } finally { db.close(); }
}

function insertRows(file: string): void {
  const db = new Database(file);
  const insert = db.prepare(`INSERT INTO shadow_genome (created_at, updated_at, ledger_ref, agent_did, input_vector,
    decision_rationale, environment_context, failure_mode, causal_vector, negative_constraint, remediation_status,
    remediation_notes, resolved_at, resolved_by, did_hash, signature, signature_timestamp, created_by, updated_by)
    VALUES (?, ?, ?, ?, ?, ?, ?, 'LOGIC_ERROR', ?, ?, 'RESOLVED', ?, ?, ?, ?, ?, ?, ?, ?)`);
  try {
    for (let n = 1; n <= 5; n++) { insert.run(`2026-01-0${n}`, 'u', n * 7, 'did:a', 'in', 'dr', 'env', 'cv', 'nc', 'rn', 'ra', 'rb', 'dh', 'sg', 'st', 'cb', 'ub'); }
    db.exec('DELETE FROM shadow_genome WHERE id = 5');
  } finally { db.close(); }
}

// The 1.2.0 database main writes, with four rows and sequence 5.
function build120(file: string, rows = true): void {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  const db = new Database(file);
  db.pragma('journal_mode = WAL');
  db.exec(SCHEMA_VERSION_DDL);
  db.exec(SHADOW_GENOME_V1_DDL);
  for (const m of MIGRATIONS.filter((x) => x.version <= '1.2.0')) {
    m.up(db);
    db.prepare('INSERT INTO schema_version (version, checksum, description) VALUES (?, ?, ?)').run(m.version, m.checksum, m.description);
  }
  const baselineSql = (db.prepare(TABLE_SQL).get() as { sql: string }).sql;
  db.close();
  if (rows) {
    setTableSql(file, baselineSql.replace(FK_CLAUSE, '\n'));
    insertRows(file);
    setTableSql(file, baselineSql);
  }
  assert.equal(read(file, schemaDigest), R4_SHA256, 'fixture must equal the baseline 1.2.0 schema (R4)');
}

suite('ShadowGenome migration 1.3.0 (FailSafe#502 unit B)', () => {
  let root: string;
  let file: string;
  let open: Array<{ close(): void }>;

  async function openGenome(): Promise<ShadowGenomeManager> {
    const failsafeDir = path.join(root, '.failsafe');
    const cfg = { getFailSafeDir: () => failsafeDir } as unknown as IConfigProvider;
    const genome = new ShadowGenomeManager(cfg, {} as LedgerManager);
    (genome as unknown as { enableSecurityHardening: boolean }).enableSecurityHardening = false;
    await quiet(() => genome.initialize());
    open.push(genome);
    return genome;
  }

  setup(() => {
    root = fs.mkdtempSync(path.join(os.tmpdir(), 'fs-502-m130-'));
    file = path.join(root, '.failsafe', 'ledger', 'shadow_genome.db');
    open = [];
  });

  teardown(() => {
    for (const m of open.splice(0)) { m.close(); }
    try { fs.rmSync(root, { recursive: true, force: true }); } catch { /* OS temp sweep */ }
  });

  test('an existing 1.2.0 database migrates to 1.3.0 keeping rows, ids, audit fields, indexes and sequence', async () => {
    build120(file);
    const before = read(file, image);
    const genome = await openGenome();
    assert.deepEqual(genome.getAvailability(), { available: true });
    assert.deepEqual(read(file, versions), ALL_VERSIONS);
    assert.deepEqual(read(file, foreignKeys), []);
    assert.deepEqual(read(file, image), before);
    const verdict = { decision: 'BLOCK', agentDid: 'did:a', summary: 's', details: 'd', matchedPatterns: [] } as unknown as SentinelVerdict;
    const entry = await genome.archiveFailure({ verdict, inputVector: 'after-1.3.0' });
    assert.equal(entry.id, before.seq + 1);
  });

  test('a fresh install reaches 1.3.0 with no foreign key and foreign keys still enforced', async () => {
    const genome = await openGenome();
    assert.deepEqual(read(file, versions), ALL_VERSIONS);
    assert.deepEqual(read(file, foreignKeys), []);
    const inner = (genome as unknown as { db: Db }).db;
    assert.equal(inner.pragma('foreign_keys', { simple: true }), 1);
  });

  test('a failure mid-migration leaves the 1.2.0 database intact', () => {
    build120(file);
    const before = read(file, image);
    const db = new Database(file);
    const failing = new Proxy(db, {
      get(target, prop) {
        if (prop !== 'exec') { const value = Reflect.get(target, prop, target); return typeof value === 'function' ? value.bind(target) : value; }
        return (sql: string) => { if (/DROP TABLE shadow_genome(?!_)/.test(sql)) { throw new Error('injected'); } return target.exec(sql); };
      },
    });
    const results = quiet(() => new SchemaVersionManager(failing).migrate());
    db.close();
    assert.deepEqual(results.map((r) => [r.version, r.success]), [['1.3.0', false]]);
    assert.equal(read(file, foreignKeys).length, 1);
    assert.deepEqual(read(file, image), before);
    assert.deepEqual(read(file, versions), ALL_VERSIONS.slice(0, 3));
    const leftovers = read(file, (d) => d.prepare("SELECT name FROM sqlite_master WHERE name = 'shadow_genome_rebuild'").all());
    assert.deepEqual(leftovers, []);
  });

  test('a failed migration makes the manager unavailable instead of claiming success', async () => {
    build120(file);
    const blocker = new Database(file);
    blocker.exec('CREATE TABLE shadow_genome_rebuild (x INTEGER)');
    blocker.close();
    const before = read(file, image);
    const genome = await openGenome();
    const availability = genome.getAvailability();
    assert.equal(availability.reason, 'initialization-error');
    assert.match(String(availability.message), /1\.3\.0/);
    assert.deepEqual(read(file, versions), ALL_VERSIONS.slice(0, 3));
    assert.equal(read(file, foreignKeys).length, 1);
    assert.deepEqual(read(file, image), before);
  });

  test('repeated initialization is idempotent', async () => {
    build120(file);
    const before = read(file, image);
    for (let cycle = 1; cycle <= 3; cycle++) {
      const genome = await openGenome();
      assert.equal(genome.getSchemaStatus()?.pendingMigrations, 0, `cycle ${cycle}`);
      genome.close();
      assert.deepEqual(read(file, versions), ALL_VERSIONS, `cycle ${cycle}`);
      assert.deepEqual(read(file, foreignKeys), [], `cycle ${cycle}`);
      assert.deepEqual(read(file, image), before, `cycle ${cycle}`);
    }
  });

  test('rollback to 1.2.0 keeps the 1.2.0 columns, rows and sequence without the foreign key', async () => {
    build120(file);
    const before = read(file, image);
    (await openGenome()).close();
    assert.deepEqual(read(file, versions), ALL_VERSIONS);
    const reference = path.join(root, 'r4.db');
    build120(reference, false);
    const db = new Database(file);
    open.push(db);
    const svm = new SchemaVersionManager(db);
    const results = quiet(() => svm.rollback('1.2.0'));
    assert.deepEqual(results, [{ success: true, version: '1.3.0', direction: 'down' }]);
    assert.deepEqual(versions(db), ALL_VERSIONS.slice(0, 3));
    assert.deepEqual(db.pragma('table_xinfo(shadow_genome)'), read(reference, (r) => r.pragma('table_xinfo(shadow_genome)')));
    assert.deepEqual(indexes(db), read(reference, indexes));
    assert.deepEqual(foreignKeys(db), []);
    assert.deepEqual(image(db), before);
    assert.equal(db.pragma('foreign_keys', { simple: true }), 1);
    assert.deepEqual(quiet(() => svm.migrate()), [{ success: true, version: '1.3.0', direction: 'up' }]);
  });

  test('a second connection with a stale pending list applies nothing twice', () => {
    fs.mkdirSync(path.dirname(file), { recursive: true });
    const a = new Database(file);
    const b = new Database(file);
    open.push(a, b);
    a.pragma('journal_mode = WAL');
    for (const d of [a, b]) { d.exec(SCHEMA_VERSION_DDL); d.exec(SHADOW_GENOME_V1_DDL); }
    const svmB = new SchemaVersionManager(b) as unknown as { getPendingMigrations(): Migration[]; applyMigration(m: Migration): MigrationResult };
    const stale = svmB.getPendingMigrations();
    quiet(() => new SchemaVersionManager(a).migrate());
    const applyStale = () => stale.map((m) => svmB.applyMigration(m));
    assert.deepEqual(applyStale().map((r) => [r.version, r.success]), ALL_VERSIONS.map((v) => [v, true]));
    assert.deepEqual(versions(b), ALL_VERSIONS);
    assert.deepEqual(foreignKeys(b), []);
    a.prepare("INSERT INTO shadow_genome (agent_did, input_vector, failure_mode) VALUES ('did:a', 'in', 'OTHER')").run();
    const rows = b.prepare('SELECT * FROM shadow_genome').all();
    assert.ok(applyStale().every((r) => r.success));
    assert.deepEqual(b.prepare('SELECT * FROM shadow_genome').all(), rows);
    assert.deepEqual(versions(b), ALL_VERSIONS);
  });

  test('the 1.3.0 checksum pins its DDL', () => {
    assert.match(MIGRATION_1_3_0.checksum, /^[0-9a-f]{12}$/);
    assert.equal(MIGRATION_1_3_0.checksum, computeChecksum(SHADOW_GENOME_V1_3_DDL));
    assert.equal(MIGRATIONS[MIGRATIONS.length - 1], MIGRATION_1_3_0);
  });
});
