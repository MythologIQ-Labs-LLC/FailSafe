// FailSafe#502 unit B: dump the shadow_genome.db schema the baseline (9c70ad92) ShadowGenomeManager
// writes on a fresh install. Run from FailSafe/extension after `npx tsc -p ./`:
//   node ../../.failsafe/governance/evidence/issue-502/shadow/baseline-schema-dump.cjs
const fs = require('fs'); const os = require('os'); const path = require('path');
const Database = require(path.resolve('node_modules/better-sqlite3'));
const { ShadowGenomeManager } = require(path.resolve('out/qorelogic/shadow/ShadowGenomeManager.js'));
(async () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'fs-502-schema-'));
  const cfg = { getFailSafeDir: () => path.join(root, '.failsafe') };
  const log = console.log; console.log = () => {};
  const m = new ShadowGenomeManager(cfg, {}); await m.initialize(); m.close();
  console.log = log;
  const db = new Database(path.join(root, '.failsafe', 'ledger', 'shadow_genome.db'), { readonly: true });
  for (const r of db.prepare("SELECT type, name, sql FROM sqlite_master WHERE name NOT LIKE 'sqlite_autoindex%' ORDER BY type, name").all()) {
    console.log(`-- ${r.type} ${r.name}\n${r.sql};`);
  }
  console.log('-- schema_version', JSON.stringify(db.prepare('SELECT version, checksum FROM schema_version ORDER BY id').all()));
  console.log('-- foreign_key_list(shadow_genome)', JSON.stringify(db.pragma('foreign_key_list(shadow_genome)')));
  db.close(); fs.rmSync(root, { recursive: true, force: true });
})();
