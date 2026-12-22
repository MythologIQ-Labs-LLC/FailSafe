// FailSafe#502 unit B: a Sentinel failure verdict reaches the Shadow Genome through the
// real VerdictEngine, the real LedgerManager and the real ShadowGenomeManager with security
// hardening on (the production default). The policy stub classifies L3, so the verdict is
// ESCALATE, as in Engines.test.ts. Sink: rows read back from the shadow_genome.db file.

import { strict as assert } from 'assert';
import * as fs from 'fs';
import * as os from 'os';
import * as path from 'path';
import Database from 'better-sqlite3';
import { ShadowGenomeManager } from '../../qorelogic/shadow/ShadowGenomeManager';
import { LedgerManager } from '../../qorelogic/ledger/LedgerManager';
import { VerdictEngine } from '../../sentinel/engines/VerdictEngine';
import { StubSecrets, quiet } from './ledgerTestKit';
import type { IConfigProvider } from '../../core/interfaces';
import type { SentinelEvent, SentinelVerdict } from '../../shared/types';

const AGENT_DID = 'did:myth:scrivener:5020b';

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

suite('ShadowGenome Sentinel verdict path (FailSafe#502 unit B)', () => {
  let root: string;
  let open: Array<{ close(): void }>;

  async function runVerdict(secrets: StubSecrets): Promise<{ ledger: LedgerManager; verdict: SentinelVerdict }> {
    const cfg = configFor(root);
    const ledger = new LedgerManager(secrets as never, cfg);
    await quiet(() => ledger.initialize());
    const genome = new ShadowGenomeManager(cfg, ledger);
    await quiet(() => genome.initialize());
    open.push(genome, ledger);
    const trust = { getTrustScore: () => ({ score: 0.5 }), updateTrust: async () => undefined, quarantineAgent: async () => undefined };
    const engine = new VerdictEngine(trust as never, { classifyRisk: () => 'L3' } as never, ledger, genome);
    const event = { id: 'evt-502', timestamp: new Date().toISOString(), type: 'file.modified', payload: { agentDid: AGENT_DID } };
    const verdict = await quiet(() => engine.generateVerdict(event as unknown as SentinelEvent, 'src/a.ts', []));
    assert.equal(verdict.decision, 'ESCALATE');
    return { ledger, verdict };
  }

  function archivedRows(): unknown[] {
    const db = new Database(path.join(root, '.failsafe', 'ledger', 'shadow_genome.db'), { readonly: true });
    try { return db.prepare('SELECT ledger_ref, agent_did FROM shadow_genome ORDER BY id').all(); } finally { db.close(); }
  }

  const archiveAction = (verdict: SentinelVerdict) => verdict.actions.find((a) => a.type === 'SHADOW_ARCHIVE');

  setup(() => {
    root = fs.mkdtempSync(path.join(os.tmpdir(), 'fs-502-vp-'));
    open = [];
  });

  teardown(() => {
    for (const m of open.splice(0)) { m.close(); }
    try { fs.rmSync(root, { recursive: true, force: true }); } catch { /* OS temp sweep */ }
  });

  test('a Sentinel failure with a stub-mode ledger is archived without a ledger reference', async () => {
    const secrets = new StubSecrets();
    secrets.throwGet = () => true;
    const { ledger, verdict } = await runVerdict(secrets);
    assert.equal(ledger.isAvailable(), false);
    assert.equal(verdict.ledgerEntryId, undefined);
    assert.equal(archiveAction(verdict)?.status, 'completed', archiveAction(verdict)?.details);
    for (const m of open.splice(0)) { m.close(); }
    assert.deepEqual(archivedRows(), [{ ledger_ref: null, agent_did: AGENT_DID }]);
  });

  test('a Sentinel failure with a live ledger is archived with its AUDIT_FAIL reference', async () => {
    const { ledger, verdict } = await runVerdict(new StubSecrets());
    assert.equal(ledger.isAvailable(), true);
    assert.ok(typeof verdict.ledgerEntryId === 'number' && verdict.ledgerEntryId > 0, `ledgerEntryId ${verdict.ledgerEntryId}`);
    const logged = await ledger.getEntryById(verdict.ledgerEntryId);
    assert.deepEqual([logged?.id, logged?.eventType], [verdict.ledgerEntryId, 'AUDIT_FAIL']);
    assert.equal(archiveAction(verdict)?.status, 'completed', archiveAction(verdict)?.details);
    for (const m of open.splice(0)) { m.close(); }
    assert.deepEqual(archivedRows(), [{ ledger_ref: verdict.ledgerEntryId, agent_did: AGENT_DID }]);
  });
});
