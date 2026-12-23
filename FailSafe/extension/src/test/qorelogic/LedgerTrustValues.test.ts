// #473 (B298): an unknown trust value (null), a measured 0 and any other score stay apart from the
// ledger row to every reader. Real SQLite; the legacy rows come from the real v6.0.5 and v6.0.6 writers.

import { strict as assert } from 'assert';
import * as fs from 'fs';
import * as path from 'path';
import * as zlib from 'zlib';
import Ajv2020 from 'ajv/dist/2020';
import addFormats from 'ajv-formats';
import { CONTRACT_VERSIONS } from '../../contracts';
import { appendArchitectureProposal } from '../../governance/architecture/ArchitectureIndexBootstrap';
import { ComplianceExporter } from '../../governance/ComplianceExporter';
import { LedgerRecorder } from '../../governance/adapters/LedgerRecorder';
import { L3ApprovalService } from '../../qorelogic/L3ApprovalService';
import { LedgerManager } from '../../qorelogic/ledger/LedgerManager';
import { LedgerRetentionPolicy } from '../../qorelogic/ledger/LedgerRetentionPolicy';
import { TrustEngine } from '../../qorelogic/trust/TrustEngine';
import { recordOperatorAction } from '../../roadmap/routes/installAuthorization';
import { VerdictEngine } from '../../sentinel/engines/VerdictEngine';
import type { SentinelEvent } from '../../shared/types';
import { Env, GOLDEN, configFor, makeEnv, openLedger, quiet, rawRows, writeGoldenLedger } from './ledgerTestKit';

/** What is passed to appendEntry and what every reader must give back. */
const CASES: Array<{ did: string; given: number | undefined; want: number | null }> = [
  { did: 'did:t:omitted', given: undefined, want: null },
  { did: 'did:t:zero', given: 0, want: 0 },
  { did: 'did:t:measured', given: 0.42, want: 0.42 },
  { did: 'did:t:nan', given: NaN, want: null },
];
const SHADOW = { analyzeFailurePatterns: async () => [], getUnresolvedEntries: async () => [], archiveFailure: async () => ({ id: 1 }) };
const CONTRACTS = path.resolve(__dirname, '..', '..', '..', 'src', 'contracts');
const readSchema = (name: string) => JSON.parse(fs.readFileSync(path.join(CONTRACTS, `${name}.json`), 'utf8'));
const README = fs.readFileSync(path.join(CONTRACTS, 'README.md'), 'utf8');
const gunzipJson = (file: string) => JSON.parse(zlib.gunzipSync(fs.readFileSync(file)).toString('utf8'));

suite('Ledger trust values: unknown, zero and measured (#473, B298)', () => {
  let env: Env;
  let mgr: LedgerManager;
  const trustByDid = (entries: Array<{ agentDid: string; agentTrustAtAction: number | null }>) =>
    CASES.map((c) => entries.find((e) => e.agentDid === c.did)?.agentTrustAtAction);
  const wanted = CASES.map((c) => c.want);
  const sqlTrust = (id: number) => rawRows(mgr).find((r) => r.id === id)?.agent_trust_at_action;

  async function appendCases(): Promise<Array<number | null>> {
    const returned: Array<number | null> = [];
    for (const c of CASES) {
      returned.push((await mgr.appendEntry({ eventType: 'AUDIT_PASS', agentDid: c.did, agentTrustAtAction: c.given })).agentTrustAtAction);
    }
    return returned;
  }

  async function startTrust(): Promise<TrustEngine> {
    const trust = new TrustEngine(mgr);
    await trust.initialize();
    return trust;
  }

  /** Registers an agent and lets it fail until its real score is 0. */
  async function agentAtZero(trust: TrustEngine): Promise<string> {
    const { did } = await trust.registerAgent('scrivener', 'k');
    // Past the 30 probation days the 0.35 floor no longer applies.
    mgr.getDatabase().prepare("UPDATE agent_trust SET created_at = '2026-01-01T00:00:00.000Z' WHERE did = ?").run(did);
    for (let i = 0; i < 4; i++) { await trust.updateTrust(did, 'failure'); }
    assert.equal(trust.getTrustScore(did)?.score, 0);
    return did;
  }

  async function sentinelTrust(trust: TrustEngine, payload: Record<string, unknown>): Promise<{ verdict: number; row: unknown }> {
    const engine = new VerdictEngine(trust, { classifyRisk: () => 'L3' } as never, mgr, SHADOW as never);
    const event = { id: 'e', timestamp: new Date().toISOString(), type: 'file.modified', payload } as unknown as SentinelEvent;
    const verdict = await quiet(() => engine.generateVerdict(event, 'src/a.ts', []));
    return { verdict: verdict.agentTrustAtVerdict, row: sqlTrust(verdict.ledgerEntryId as number) };
  }

  /** The trust value of the L3_QUEUED row that a tier 3 evaluation leaves. */
  async function tier3Trust(confidence: string): Promise<unknown> {
    const service = Object.assign(Object.create(L3ApprovalService.prototype), {
      l3Queue: [], ledgerManager: mgr, stateStore: { update: async () => undefined }, eventBus: { emit: () => undefined },
      configProvider: { getConfig: () => ({ qorelogic: { l3SLA: 60 } }) }, logger: { info: () => undefined, error: console.error },
    }) as L3ApprovalService;
    const decision = { tier: 3, writeLedger: false, requiredActions: [], triage: { risk: 'R3', confidence, novelty: 'high' } };
    await service.processEvaluationDecision(decision as never, { payload: { targetPath: 'src/a.ts' } } as never);
    const last = rawRows(mgr).pop();
    assert.equal(last?.event_type, 'L3_QUEUED');
    return last?.agent_trust_at_action;
  }

  setup(async () => { env = makeEnv(); mgr = await openLedger(env); });
  teardown(() => { mgr.close(); env.cleanup(); });

  test('T1 appendEntry and every reader return what SQLite stored', async () => {
    assert.deepEqual(await appendCases(), wanted, 'appendEntry');
    assert.deepEqual(trustByDid(await mgr.getRecentEntries()), wanted, 'getRecentEntries');
    assert.deepEqual(trustByDid(await mgr.getEntriesByType('AUDIT_PASS')), wanted, 'getEntriesByType');
    for (const c of CASES) {
      const [entry] = await mgr.getEntriesByAgent(c.did);
      assert.equal(entry.agentTrustAtAction, c.want, `getEntriesByAgent ${c.did}`);
      assert.equal((await mgr.getEntryById(entry.id))?.agentTrustAtAction, c.want, `getEntryById ${c.did}`);
    }
    assert.equal((await mgr.getEntryById(1))?.agentTrustAtAction, null, 'the genesis row has no trust value');
  });

  test('T2 legacy v1 and v2 rows read as stored, keep every byte and still verify', async () => {
    const old = makeEnv({ secret: GOLDEN.ledgerSecret });
    await writeGoldenLedger(old.ledgerPath);
    const legacy = await openLedger(old);
    try {
      for (const row of GOLDEN.rows) {
        assert.equal((await legacy.getEntryById(row.id))?.agentTrustAtAction, row.agent_trust_at_action, `row ${row.id}`);
      }
      const report = await legacy.verifyLedger();
      assert.equal(report.ok, true, JSON.stringify(report.failures));
      assert.deepEqual(rawRows(legacy).slice(0, GOLDEN.rows.length), GOLDEN.rows);
    } finally { legacy.close(); old.cleanup(); }
  });

  test('T3 the archive and the compliance bundle keep the three apart and change no row', async () => {
    await appendCases();
    const before = rawRows(mgr);
    const bundle = gunzipJson(await new ComplianceExporter(mgr, SHADOW as never).exportBundle('SOC2', env.dir));
    assert.deepEqual(trustByDid(bundle.ledger), wanted, 'compliance bundle');
    assert.equal(bundle.schemaVersion, 3);
    const archiveDir = path.join(env.dir, 'archive');
    const { hash } = await new LedgerRetentionPolicy(mgr, archiveDir).archive(new Date(Date.now() + 1000));
    assert.deepEqual(trustByDid(gunzipJson(path.join(archiveDir, `ledger-archive-${hash.slice(0, 12)}.json.gz`))), wanted, 'archive');
    assert.deepEqual(rawRows(mgr).slice(0, before.length), before, 'no stored row or seal changed');
    assert.equal(mgr.verifyChain(), true);
  });

  test('T4 a disabled ledger returns the same three values in its stub entry', async () => {
    const locked = { get: async () => { throw new Error('locked'); }, store: async () => undefined };
    const stub = new LedgerManager(locked as never, configFor(env.ledgerPath, env.root));
    const warn = console.warn;
    console.warn = () => { /* expected */ };
    try { await stub.initialize(); } finally { console.warn = warn; }
    for (const c of CASES) {
      const entry = await stub.appendEntry({ eventType: 'SYSTEM_EVENT', agentDid: c.did, agentTrustAtAction: c.given });
      assert.equal(entry.signature, 'STUB_DISABLED');
      assert.equal(entry.agentTrustAtAction, c.want, c.did);
    }
  });

  test('T5 a decision is sealed as unknown without a trust record and as 0 for a real score of 0', async () => {
    const trust = await startTrust();
    const zeroDid = await agentAtZero(trust);
    const recorder = new LedgerRecorder(mgr, {} as never, trust, { enableLedger: true });
    const sealed = async (agentDid: string) => sqlTrust(Number(await recorder.record(
      { agentDid, action: 'file.write' } as never, { allowed: true, riskGrade: 'L1', conditions: [] } as never, 'n')));
    // This half passes before the change too; it guards the line the change edits.
    assert.equal(await sealed(zeroDid), 0, 'a measured 0');
    assert.equal(await sealed('did:t:new'), null, 'no trust record');
    assert.equal(mgr.verifyChain(), true);
  });

  test('T6 a real score of 0 reaches the Sentinel audit row and the verdict as 0, not as 0.35', async () => {
    const trust = await startTrust();
    const agentDid = await agentAtZero(trust);
    assert.deepEqual(await sentinelTrust(trust, { agentDid }), { verdict: 0, row: 0 });
  });

  test('T7 the published schema 1.3 admits null and still refuses a missing or out-of-range value', async () => {
    await appendCases();
    const ajv = new Ajv2020({ strict: false });
    (addFormats as unknown as (a: Ajv2020) => void)(ajv);
    const validate = ajv.compile(readSchema('ledger_entry'));
    const entries = JSON.parse(JSON.stringify(await mgr.getRecentEntries())) as Array<Record<string, unknown>>;
    for (const entry of entries) { assert.equal(validate(entry), true, JSON.stringify(validate.errors)); }
    for (const agentTrustAtAction of [-0.1, 1.1, '0', undefined]) {
      assert.equal(validate(JSON.parse(JSON.stringify({ ...entries[0], agentTrustAtAction }))), false, String(agentTrustAtAction));
    }
    const schema = readSchema('ledger_entry');
    assert.equal(schema['$schema-version'], '1.3');
    assert.match(schema.properties.agentTrustAtAction.description, /null means that no value was recorded.*fixed or starting value/);
    assert.match(README, /\| `ledger_entry\.json` \| 1\.2 \| 1\.3 \| `agentTrustAtAction` may be null/);
  });

  test('T8 CONTRACT_VERSIONS names the version each schema declares', () => {
    for (const [name, version] of Object.entries(CONTRACT_VERSIONS)) {
      assert.equal(version, `${readSchema(name)['$schema-version'] ?? '1.0'}.0`, name);
    }
  });

  test('T9 the contracts README names each value that writers record without measuring it', async () => {
    const trust = await startTrust();
    const recorded = {
      install: await recordOperatorAction(mgr, 'op', { kind: 'qorlogic-skills-prompt' }, 'test'),
      architecture: await appendArchitectureProposal(mgr, 'docs/INDEX.md', null, {}),
    };
    for (const [name, entry] of Object.entries(recorded)) {
      assert.equal(sqlTrust((entry as { entryId: number }).entryId), 0, name);
    }
    assert.deepEqual(await sentinelTrust(trust, {}), { verdict: 0.35, row: 0.35 }, 'the file watcher');
    assert.equal((await trust.registerAgent('scrivener', 'k')).trustScore, 0.35, 'a new agent');
    assert.deepEqual([await tier3Trust('high'), await tier3Trust('low')], [0.9, 0.7], 'tier 3 evaluations');
    const section = README.split('### Reading `agentTrustAtAction`')[1] ?? '';
    for (const value of ['- `0` in rows', '- `0.35`, the starting score', '- `0.9` or `0.7`']) {
      assert.ok(section.includes(value), `the README does not name ${value}`);
    }
  });
});
