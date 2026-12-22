// FailSafe#502 unit B, plan iteration 2: scratch verification of the revised design against the
// compiled baseline (9c70ad92 source, `npx tsc -p ./`). The probe carries its own copy of the
// planned rebuild and of the planned applyMigration (IMMEDIATE + applied re-check); no source change.
// Run from FailSafe/extension: node <this> [child <file> <tag>]
'use strict';
const path = require('path'); const fs = require('fs'); const os = require('os'); const cp = require('child_process');
const Database = require(path.resolve('node_modules/better-sqlite3'));
const S = require(path.resolve('out/qorelogic/shadow/SchemaVersionManager.js'));
const quiet = (fn) => { const l = console.log, e = console.error; console.log = console.error = () => {}; try { return fn(); } finally { console.log = l; console.error = e; } };
const COLS = ['id','created_at','updated_at','ledger_ref','agent_did','input_vector','decision_rationale','environment_context','failure_mode','causal_vector','negative_constraint','remediation_status','remediation_notes','resolved_at','resolved_by','did_hash','signature','signature_timestamp','created_by','updated_by'];
const IDX = [['idx_shadow_agent','agent_did'],['idx_shadow_failure_mode','failure_mode'],['idx_shadow_status','remediation_status'],['idx_shadow_created','created_at'],['idx_shadow_did_hash','did_hash']];
function rebuildSql(db) { // the 1.2.0 columns without the FK (same text the plan pins as a constant)
  const sql = db.prepare("SELECT sql FROM sqlite_master WHERE name='shadow_genome'").get().sql;
  return sql.replace(/,\s*FOREIGN KEY \(ledger_ref\) REFERENCES soa_ledger\(id\)\s*\n/, '\n').replace('CREATE TABLE shadow_genome', 'CREATE TABLE shadow_genome_rebuild');
}
let ddl130;
let DDL130;
function rebuild(db) {
  const seq = db.prepare("SELECT seq FROM sqlite_sequence WHERE name='shadow_genome'").get();
  db.exec(ddl130 || DDL130);
  db.exec(`INSERT INTO shadow_genome_rebuild (${COLS}) SELECT ${COLS} FROM shadow_genome`);
  db.exec('DROP TABLE shadow_genome'); db.exec('ALTER TABLE shadow_genome_rebuild RENAME TO shadow_genome');
  for (const [n, c] of IDX) db.exec(`CREATE INDEX ${n} ON shadow_genome(${c})`);
  if (seq) { const r = db.prepare("UPDATE sqlite_sequence SET seq = ? WHERE name='shadow_genome'").run(seq.seq); if (r.changes !== 1) throw new Error(`sqlite_sequence changes ${r.changes}`); }
  if (db.pragma('integrity_check', { simple: true }) !== 'ok') throw new Error('integrity');
}
const M130 = { version: '1.3.0', description: 'probe', checksum: 'probe', up: rebuild, down: rebuild };
function apply(db, m) { // planned applyMigration body: IMMEDIATE, re-check applied inside the transaction
  try {
    db.transaction(() => {
      if (db.prepare('SELECT 1 FROM schema_version WHERE version = ?').get(m.version)) return;
      m.up(db);
      db.prepare('INSERT INTO schema_version (version, checksum, description) VALUES (?, ?, ?)').run(m.version, m.checksum, m.description);
    }).immediate();
    return [m.version, true];
  } catch (e) { return [m.version, false, e.code || e.message]; }
}
const REG = [...S.MIGRATIONS, M130];
function v120(file) {
  const db = new Database(file); db.pragma('journal_mode = WAL'); db.exec(S.SCHEMA_VERSION_DDL); db.exec(S.SHADOW_GENOME_V1_DDL);
  for (const m of S.MIGRATIONS) apply(db, m);
  return db;
}
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'fs-502-iter2-'));
{ const r = new Database(':memory:'); r.exec(S.SCHEMA_VERSION_DDL); r.exec(S.SHADOW_GENOME_V1_DDL); quiet(() => { for (const m of S.MIGRATIONS) m.up(r); }); DDL130 = rebuildSql(r); r.close(); }
if (process.argv[2] === 'child') { // V3 cross-process: run the planned migrate loop on a shared fresh file
  const db = new Database(process.argv[3]); db.pragma('journal_mode = WAL');
  ddl130 = null; db.exec(S.SCHEMA_VERSION_DDL); db.exec(S.SHADOW_GENOME_V1_DDL);
  const pending = REG.filter((m) => !db.prepare('SELECT 1 FROM schema_version WHERE version=?').get(m.version));
  const out = [];
  for (const m of pending) { const r = apply(db, m); out.push(r); if (!r[1]) break; }
  process.stdout.write(JSON.stringify(out)); db.close(); process.exit(0);
}
const log = (k, v) => console.log(`${k}: ${typeof v === 'string' ? v : JSON.stringify(v)}`);
quiet(() => 0);
// P1 (V1) down without the FK, foreign keys on, rows present; then the baseline 1.2.0 runtime opens it.
{
  const f = path.join(tmp, 'p1.db'); const db = v120(f);
  db.pragma('foreign_keys = OFF'); // fixture rows only: baseline inserts cannot run with the FK present
  const ins = db.prepare("INSERT INTO shadow_genome (agent_did,input_vector,failure_mode,ledger_ref,created_by,updated_by,did_hash) VALUES ('a','v',?, ?, 'cb','ub','dh')");
  for (let i = 1; i <= 5; i++) ins.run('OTHER', i); db.exec('DELETE FROM shadow_genome WHERE id = 5'); db.pragma('foreign_keys = ON');
  const before = db.prepare('SELECT * FROM shadow_genome ORDER BY id').all();
  ddl130 = null;
  log('P1 up 1.3.0', apply(db, M130));
  log('P1 fk after up', db.pragma('foreign_key_list(shadow_genome)'));
  // planned rollbackMigration: down + delete schema_version row in one transaction, FK on
  let down;
  try { db.transaction(() => { M130.down(db); db.prepare("DELETE FROM schema_version WHERE version='1.3.0'").run(); })(); down = 'ok'; } catch (e) { down = e.message; }
  log('P1 down to 1.2.0 (fk on)', down);
  log('P1 foreign_keys pragma', db.pragma('foreign_keys', { simple: true }));
  log('P1 tip / fk / rows equal / seq', [db.prepare('SELECT version FROM schema_version ORDER BY id DESC LIMIT 1').get().version, db.pragma('foreign_key_list(shadow_genome)').length,
    JSON.stringify(db.prepare('SELECT * FROM shadow_genome ORDER BY id').all()) === JSON.stringify(before), db.prepare("SELECT seq FROM sqlite_sequence WHERE name='shadow_genome'").get().seq]);
  log('P1 xinfo columns equal 1.2.0 fixture', JSON.stringify(db.pragma('table_xinfo(shadow_genome)')) === JSON.stringify(v120(path.join(tmp, 'ref.db')).pragma('table_xinfo(shadow_genome)')));
  db.close();
  const old = new Database(f); const svm = new S.SchemaVersionManager(old);
  log('P1 baseline 1.2.0 runtime on rolled-back file', quiet(() => { svm.validateOnInit(); return svm.getStatus(); }));
  log('P1 baseline insert after rollback id', Number(old.prepare("INSERT INTO shadow_genome (agent_did,input_vector,failure_mode) VALUES ('a','x','OTHER')").run().lastInsertRowid));
  old.close();
}
// P2 (V1) the iteration-1 down (FK restored) fails with foreign keys on; PRAGMA inside a txn is a no-op.
{
  const db = v120(path.join(tmp, 'p2.db')); ddl130 = null; apply(db, M130);
  const withFk = DDL130.replace(/\n\)$/, ',\n    FOREIGN KEY (ledger_ref) REFERENCES soa_ledger(id)\n)');
  let r; try { db.transaction(() => { db.pragma('foreign_keys = OFF'); ddl130 = withFk; try { rebuild(db); } finally { ddl130 = null; } })(); r = 'ok'; } catch (e) { r = e.message; }
  log('P2 iteration-1 down with FK restored', r); db.close();
}
// P3 (V1, other down paths) baseline rollback('0.0.0') with rows, foreign keys on: per-step success.
{
  const db = v120(path.join(tmp, 'p3.db')); db.pragma('foreign_keys = OFF');
  db.prepare("INSERT INTO shadow_genome (agent_did,input_vector,failure_mode) VALUES ('a','v','OTHER')").run(); db.pragma('foreign_keys = ON');
  const res = quiet(() => new S.SchemaVersionManager(db).rollback('0.0.0'));
  log('P3 baseline rollback 0.0.0 results', res.map((x) => [x.version, x.success, x.error || '']));
  log('P3 tables left', db.prepare("SELECT name FROM sqlite_master WHERE type='table' ORDER BY name").all().map((x) => x.name)); db.close();
}
// P3b (V1) rollback chain 1.3.0 -> 0.0.0 with the no-FK 1.3.0 down, foreign keys on, row present.
{
  const db = v120(path.join(tmp, 'p3b.db')); apply(db, M130);
  db.prepare("INSERT INTO shadow_genome (agent_did,input_vector,failure_mode,ledger_ref) VALUES ('a','v','OTHER',7)").run();
  const chain = [M130, ...[...S.MIGRATIONS].reverse()].map((m) => { try { quiet(() => db.transaction(() => { m.down(db); db.prepare('DELETE FROM schema_version WHERE version = ?').run(m.version); })()); return [m.version, true]; } catch (e) { return [m.version, false, e.message]; } });
  log('P3b rollback chain from 1.3.0', chain);
  log('P3b tables left', db.prepare("SELECT name FROM sqlite_master WHERE type='table' ORDER BY name").all().map((x) => x.name)); db.close();
}
// P4 (V3) stale pending on connection B after A migrated, with the planned IMMEDIATE + re-check.
{
  const f = path.join(tmp, 'p4.db'); const a = new Database(f), b = new Database(f); a.pragma('journal_mode = WAL');
  for (const d of [a, b]) { d.exec(S.SCHEMA_VERSION_DDL); d.exec(S.SHADOW_GENOME_V1_DDL); }
  const stale = REG.filter((m) => !b.prepare('SELECT 1 FROM schema_version WHERE version=?').get(m.version));
  ddl130 = null; for (const m of REG) apply(a, m);
  log('P4 B applies stale list', stale.map((m) => apply(b, m)));
  log('P4 schema_version rows / fk', [b.prepare('SELECT version FROM schema_version ORDER BY id').all().map((x) => x.version), b.pragma('foreign_key_list(shadow_genome)').length]);
  // B holds a read snapshot (deferred) while A commits: IMMEDIATE avoids SQLITE_BUSY_SNAPSHOT
  b.exec('BEGIN'); b.prepare('SELECT count(*) FROM schema_version').get(); b.exec('COMMIT');
  a.close(); b.close();
}
// P5 (V3) two processes migrate one fresh file at the same moment, 15 rounds.
{
  const tally = { allOk: 0, bad: [] }; const errs = [];
  (async () => {
    for (let i = 0; i < 15; i++) {
      const f = path.join(tmp, `p5b-${i}.db`);
      const run = () => new Promise((res) => { const k = cp.spawn(process.execPath, [__filename, 'child', f], { cwd: process.cwd() }); let s = ''; k.stdout.on('data', (d) => { s += d; }); k.stderr.on('data', (d) => { const m = String(d).match(/SqliteError: [^\n]*|code: '[A-Z_]+'/g); if (m) errs.push(m.join(' ')); }); k.on('close', () => res(s)); });
      const [x, y] = await Promise.all([run(), run()]);
      const db = new Database(f, { readonly: true });
      const rows = db.prepare('SELECT version FROM schema_version ORDER BY id').all().map((r) => r.version).join(',');
      const fk = db.pragma('foreign_key_list(shadow_genome)').length; db.close();
      const ok = [x, y].every((s) => s && JSON.parse(s).every((r) => r[1]));
      if (ok && rows === '1.0.0,1.1.0,1.2.0,1.3.0' && fk === 0) tally.allOk++; else tally.bad.push([x, y, rows, fk]);
    }
    log('P5 two-process rounds on a NEW file all-success / bad', [tally.allOk, tally.bad.length, tally.bad.map((b) => [b[0] ? 'ok' : 'crashed', b[1] ? 'ok' : 'crashed']), [...new Set(errs)]]);
    const t7 = { allOk: 0, bad: [] };
    for (let i = 0; i < 15; i++) {
      const f = path.join(tmp, `p7-${i}.db`); v120(f).close();
      const run = () => new Promise((res) => { const k = cp.spawn(process.execPath, [__filename, 'child', f], { cwd: process.cwd() }); let s = ''; k.stdout.on('data', (d) => { s += d; }); k.stderr.on('data', () => {}); k.on('close', () => res(s)); });
      const [x, y] = await Promise.all([run(), run()]);
      const db = new Database(f, { readonly: true });
      const rows = db.prepare('SELECT version FROM schema_version ORDER BY id').all().map((r) => r.version).join(',');
      const fk = db.pragma('foreign_key_list(shadow_genome)').length; db.close();
      const ok = [x, y].every((s) => s && JSON.parse(s).every((r) => r[1]));
      if (ok && rows === '1.0.0,1.1.0,1.2.0,1.3.0' && fk === 0) t7.allOk++; else t7.bad.push([x, y, rows, fk]);
    }
    log('P7 two-process upgrade of an EXISTING 1.2.0 WAL file all-success / bad', [t7.allOk, t7.bad]);
    // P6 (V2) baseline stub-mode ledger: appendEntry id 0, VerdictEngine passes 0 as ledgerEntryId
    const { LedgerManager } = require(path.resolve('out/qorelogic/ledger/LedgerManager.js'));
    const { VerdictEngine } = require(path.resolve('out/sentinel/engines/VerdictEngine.js'));
    const secrets = { get: async () => { throw new Error('keychain locked'); }, store: async () => {}, delete: async () => {} };
    const lm = new LedgerManager(secrets, { getLedgerPath: () => path.join(tmp, 'l', 'soa_ledger.db'), getConfig: () => ({}), getWorkspaceRoot: () => tmp });
    await quiet(() => lm.initialize());
    let seen = 'not-called';
    const sg = { archiveFailure: async (r) => { seen = r.verdict.ledgerEntryId; return { id: 1 }; } };
    const ve = new VerdictEngine({ getTrustScore: () => ({ score: 0.5 }), updateTrust: async () => {}, quarantineAgent: async () => {} }, { classifyRisk: () => 'L3' }, lm, sg);
    const v = await quiet(() => ve.generateVerdict({ id: 'e', timestamp: new Date().toISOString(), type: 'file.modified', payload: { agentDid: 'did:myth:scrivener:abc123' } }, 'src/a.ts', []));
    log('P6 stub ledger isAvailable / verdict / ledgerEntryId passed to archiveFailure / LOG action', [lm.isAvailable(), v.decision, seen, (v.actions.find((a) => a.type === 'LOG') || {}).details]);
    lm.close(); try { fs.rmSync(tmp, { recursive: true, force: true }); } catch { /* OS temp sweep */ }
  })();
}
