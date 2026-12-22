// FailSafe#502 unit B: the activated extension, running the bundled dist/extension/main.js in
// the real extension host, migrates the workspace's shadow_genome.db to schema 1.3.0 with no
// cross-database foreign key, separate from soa_ledger.db.
//
// Runs only in the `architecture-index` vscode-test configuration (.vscode-test.mjs), whose
// workspace is a fresh temp git repository. It does not archive: no archive path reachable from
// the activated extension carries a persona-valid DID (plan LD8). Sink: read-only connections
// to the two database files the extension wrote.

import { strict as assert } from 'assert';
import * as fs from 'fs';
import * as path from 'path';
import * as vscode from 'vscode';
import Database from 'better-sqlite3';

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

function readOnly<T>(file: string, fn: (db: Database.Database) => T): T {
  const db = new Database(file, { readonly: true, fileMustExist: true });
  try { return fn(db); } finally { db.close(); }
}

function schemaTip(file: string): string {
  if (!fs.existsSync(file)) { return 'no file'; }
  try {
    return readOnly(file, (db) => (db.prepare('SELECT version FROM schema_version ORDER BY id DESC LIMIT 1').get() as { version?: string } | undefined)?.version ?? 'none');
  } catch (error) {
    return `unreadable: ${error instanceof Error ? error.message : String(error)}`;
  }
}

suite('#502 Shadow Genome activation (extension host, temp git workspace)', () => {
  let genomeFile = '';
  let ledgerFile = '';

  suiteSetup(async function () {
    this.timeout(90000);
    const root = vscode.workspace.workspaceFolders?.[0]?.uri.fsPath ?? '';
    assert.ok(root, 'the architecture-index configuration opens a workspace folder');
    genomeFile = path.join(root, '.failsafe', 'ledger', 'shadow_genome.db');
    ledgerFile = path.join(root, '.failsafe', 'ledger', 'soa_ledger.db');
    const ext = vscode.extensions.getExtension('MythologIQ.mythologiq-failsafe');
    if (!ext) throw new Error('Extension not found in test host');
    if (!ext.isActive) await ext.activate();
    const deadline = Date.now() + 60000;
    let tip = schemaTip(genomeFile);
    while (tip !== '1.3.0') {
      if (Date.now() > deadline) throw new Error(`shadow_genome.db never reached 1.3.0 (last: ${tip})`);
      await sleep(250);
      tip = schemaTip(genomeFile);
    }
  });

  test('the workspace shadow_genome.db is at 1.3.0 with no foreign key and no soa_ledger object', () => {
    readOnly(genomeFile, (db) => {
      assert.deepEqual(db.prepare('SELECT version FROM schema_version ORDER BY id').all().map((r) => (r as { version: string }).version),
        ['1.0.0', '1.1.0', '1.2.0', '1.3.0']);
      assert.deepEqual(db.pragma('foreign_key_list(shadow_genome)'), []);
      assert.deepEqual(db.prepare("SELECT name FROM sqlite_master WHERE name LIKE '%soa_ledger%'").all(), []);
    });
  });

  test('soa_ledger.db is a different existing file that holds soa_ledger', () => {
    assert.ok(fs.existsSync(ledgerFile), `${ledgerFile} exists`);
    assert.notEqual(fs.realpathSync(ledgerFile), fs.realpathSync(genomeFile));
    const tables = readOnly(ledgerFile, (db) => db.prepare("SELECT name FROM sqlite_master WHERE type = 'table' AND name = 'soa_ledger'").all());
    assert.deepEqual(tables, [{ name: 'soa_ledger' }]);
  });
});
