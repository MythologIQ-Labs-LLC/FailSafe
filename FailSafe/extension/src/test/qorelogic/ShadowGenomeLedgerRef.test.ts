// FailSafe#502 unit B: Shadow Genome persistence with the production layout.
// No soa_ledger stub. The real LedgerManager owns .failsafe/ledger/soa_ledger.db
// and the real ShadowGenomeManager owns .failsafe/ledger/shadow_genome.db, as in
// bootstrapQorLogic. Sink: rows read back from the shadow_genome.db file.

import { strict as assert } from 'assert';
import * as fs from 'fs';
import * as os from 'os';
import * as path from 'path';
import Database from 'better-sqlite3';
import { ShadowGenomeManager } from '../../qorelogic/shadow/ShadowGenomeManager';
import { LedgerManager } from '../../qorelogic/ledger/LedgerManager';
import { StubSecrets, quiet } from './ledgerTestKit';
import type { IConfigProvider } from '../../core/interfaces';
import type { SentinelVerdict } from '../../shared/types';

function configFor(root: string): IConfigProvider {
  const failsafeDir = path.join(root, '.failsafe');
  return {
    getWorkspaceRoot: () => root,
    getConfig: () => ({} as never),
    getFailSafeDir: () => failsafeDir,
    getLedgerPath: () => path.join(failsafeDir, 'ledger', 'soa_ledger.db'),
    getFeedbackDir: () => '',
    getSentinelConfigPath: () => '',
    onConfigChange: () => () => undefined,
  };
}

function verdict(overrides: Partial<SentinelVerdict> = {}): SentinelVerdict {
  return {
    id: 'v-502', eventId: 'e-502', timestamp: '2026-12-21T00:00:00Z', decision: 'BLOCK',
    riskGrade: 'L2', confidence: 0.9, heuristicResults: [], agentDid: 'did:myth:scrivener:test',
    agentTrustAtVerdict: 0.8, summary: '502 summary', details: '502 details',
    matchedPatterns: [], actions: [], ...overrides,
  };
}

suite('ShadowGenome ledger reference (FailSafe#502 unit B)', () => {
  let root: string;
  let open: Array<{ close(): void }>;
  const secrets = new StubSecrets();

  async function start(): Promise<{ ledger: LedgerManager; genome: ShadowGenomeManager }> {
    const cfg = configFor(root);
    const ledger = new LedgerManager(secrets as never, cfg);
    await quiet(() => ledger.initialize());
    const genome = new ShadowGenomeManager(cfg, ledger);
    (genome as unknown as { enableSecurityHardening: boolean }).enableSecurityHardening = false;
    await quiet(() => genome.initialize());
    open.push(genome, ledger);
    return { ledger, genome };
  }

  function stop(): void {
    for (const m of open.splice(0)) { m.close(); }
  }

  setup(() => {
    root = fs.mkdtempSync(path.join(os.tmpdir(), 'fs-502-sg-'));
    open = [];
  });

  teardown(() => {
    stop();
    try { fs.rmSync(root, { recursive: true, force: true }); } catch { /* OS temp sweep */ }
  });

  test('both managers are available and use separate database files', async () => {
    const { ledger, genome } = await start();
    assert.equal(ledger.isAvailable(), true);
    assert.deepEqual(genome.getAvailability(), { available: true });
    assert.equal(genome.getSchemaStatus()?.pendingMigrations, 0);
    assert.notEqual(path.resolve(ledger.getLedgerPath()), path.join(root, '.failsafe', 'ledger', 'shadow_genome.db'));
  });

  test('archiveFailure without a ledger reference persists a row', async () => {
    const { genome } = await start();
    const entry = await genome.archiveFailure({ verdict: verdict(), inputVector: 'no-ref' });
    assert.ok(entry.id > 0);
    assert.equal(genome.getEntryCount(), 1);
  });

  test('archiveFailure with a real ledger reference persists the reference', async () => {
    const { ledger, genome } = await start();
    const logged = await ledger.appendEntry({ eventType: 'AUDIT_FAIL', agentDid: 'did:myth:scrivener:test' });
    const entry = await genome.archiveFailure({ verdict: verdict({ ledgerEntryId: logged.id }), inputVector: 'with-ref' });
    assert.equal(entry.ledgerRef, logged.id);
    const rows = await genome.getUnresolvedEntries();
    assert.deepEqual(rows.map((r) => r.ledgerRef), [logged.id]);
  });

  test('write, close, reopen, write again and read both rows from the file', async () => {
    let first = await start();
    const ref = (await first.ledger.appendEntry({ eventType: 'AUDIT_FAIL', agentDid: 'did:myth:scrivener:test' })).id;
    const a = await first.genome.archiveFailure({ verdict: verdict({ ledgerEntryId: ref }), inputVector: 'before-restart' });
    stop();
    first = await start();
    const b = await first.genome.archiveFailure({ verdict: verdict(), inputVector: 'after-restart' });
    stop();
    const db = new Database(path.join(root, '.failsafe', 'ledger', 'shadow_genome.db'), { readonly: true });
    try {
      const rows = db.prepare('SELECT id, ledger_ref, input_vector FROM shadow_genome ORDER BY id').all();
      assert.deepEqual(rows, [
        { id: a.id, ledger_ref: ref, input_vector: 'before-restart' },
        { id: b.id, ledger_ref: null, input_vector: 'after-restart' },
      ]);
    } finally {
      db.close();
    }
  });

  test('an unknown ledger reference is refused and nothing is written', async () => {
    const { ledger, genome } = await start();
    const logged = await ledger.appendEntry({ eventType: 'AUDIT_FAIL', agentDid: 'did:myth:scrivener:test' });
    const request = { verdict: verdict({ ledgerEntryId: logged.id + 1000 }), inputVector: 'unknown-ref' };
    await assert.rejects(genome.archiveFailure(request), refusedAs('unknown'));
    assert.equal(genome.getEntryCount(), 0);
  });

  test('a reference cannot be verified while the ledger is unavailable', async () => {
    const { ledger, genome } = await start();
    const logged = await ledger.appendEntry({ eventType: 'AUDIT_FAIL', agentDid: 'did:myth:scrivener:test' });
    ledger.close();
    const request = { verdict: verdict({ ledgerEntryId: logged.id }), inputVector: 'unverifiable-ref' };
    await assert.rejects(genome.archiveFailure(request), refusedAs('unavailable'));
    assert.equal(genome.getEntryCount(), 0);
  });

  test('invalid references are refused', async () => {
    const { genome } = await start();
    for (const ledgerEntryId of [0, -1, 1.5, Number.MAX_SAFE_INTEGER + 2]) {
      const request = { verdict: verdict({ ledgerEntryId }), inputVector: `invalid-${ledgerEntryId}` };
      await assert.rejects(genome.archiveFailure(request), refusedAs('invalid'), String(ledgerEntryId));
    }
    assert.equal(genome.getEntryCount(), 0);
  });
});

// Identifies the refusal by name and reason, so this file compiles against the baseline source.
function refusedAs(reason: string): (error: unknown) => boolean {
  return (error: unknown) => {
    const refusal = error as { name?: string; reason?: string };
    return refusal.name === 'ShadowGenomeLedgerReferenceError' && refusal.reason === reason;
  };
}
