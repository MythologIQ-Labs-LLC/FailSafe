// FailSafe#502 unit B probe: how a foreign key to a table absent from the
// connection's database behaves under better-sqlite3. Run from FailSafe/extension:
//   node ../../.failsafe/governance/evidence/issue-502/shadow/fk-probe.cjs
const path = require('path');
const Database = require(path.resolve('node_modules/better-sqlite3'));
const { SHADOW_GENOME_V1_DDL } = require(path.resolve('out/qorelogic/shadow/SchemaVersionManager.js'));
const out = (k, v) => console.log(`${k}: ${typeof v === 'string' ? v : JSON.stringify(v)}`);
const db = new Database(':memory:');
out('better-sqlite3', require(path.resolve('node_modules/better-sqlite3/package.json')).version);
out('sqlite_version', db.prepare('select sqlite_version() v').get().v);
out('node', process.version);
out('PRAGMA foreign_keys (default)', db.pragma('foreign_keys', { simple: true }));
db.exec(SHADOW_GENOME_V1_DDL);
out('PRAGMA foreign_key_list(shadow_genome)', db.pragma('foreign_key_list(shadow_genome)'));
out('PRAGMA foreign_key_check', (() => { try { return db.pragma('foreign_key_check'); } catch (e) { return `${e.name}: ${e.message}`; } })());
const sql = "INSERT INTO shadow_genome (agent_did, input_vector, failure_mode, ledger_ref) VALUES ('d','i','OTHER', ?)";
for (const ref of [null, 1]) {
  try { db.prepare(sql).run(ref); out(`insert ledger_ref=${ref} (fk ON)`, 'ok'); }
  catch (e) { out(`insert ledger_ref=${ref} (fk ON)`, `${e.name}: ${e.message} [code ${e.code}]`); }
}
db.pragma('foreign_keys = OFF');
try { db.prepare(sql).run(1); out('insert ledger_ref=1 (fk OFF, diagnostic only)', 'ok'); }
catch (e) { out('insert ledger_ref=1 (fk OFF, diagnostic only)', `${e.name}: ${e.message}`); }
db.close();
