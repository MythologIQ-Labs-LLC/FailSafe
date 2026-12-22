// FailSafe#502 unit B: bundled-form reproduction. Bundled by bundle-probe.cjs with
// the same esbuild options as scripts/bundle.cjs (cjs, node, node20, externals
// vscode + better-sqlite3), then run under plain Node with a temp workspace.
import * as fs from 'fs';
import * as os from 'os';
import * as path from 'path';
import { LedgerManager } from '../../../../../FailSafe/extension/src/qorelogic/ledger/LedgerManager';
import { ShadowGenomeManager } from '../../../../../FailSafe/extension/src/qorelogic/shadow/ShadowGenomeManager';

const root = fs.mkdtempSync(path.join(os.tmpdir(), 'fs-502-bundle-'));
const failsafeDir = path.join(root, '.failsafe');
const cfg = {
  getWorkspaceRoot: () => root, getConfig: () => ({}), getFailSafeDir: () => failsafeDir,
  getLedgerPath: () => path.join(failsafeDir, 'ledger', 'soa_ledger.db'),
  getFeedbackDir: () => '', getSentinelConfigPath: () => '', onConfigChange: () => () => undefined,
} as never;
const store = new Map<string, string>();
const secrets = { get: async (k: string) => store.get(k), store: async (k: string, v: string) => { store.set(k, v); }, delete: async (k: string) => { store.delete(k); } } as never;
const verdict = (ledgerEntryId?: number) => ({ id: 'v', eventId: 'e', timestamp: new Date().toISOString(), decision: 'BLOCK',
  riskGrade: 'L2', confidence: 0.9, heuristicResults: [], agentDid: 'did:myth:scrivener:probe', agentTrustAtVerdict: 0.8,
  summary: 's', details: 'd', matchedPatterns: [], actions: [], ledgerEntryId }) as never;

async function attempt(label: string, genome: ShadowGenomeManager, ref?: number): Promise<void> {
  try { const e = await genome.archiveFailure({ verdict: verdict(ref), inputVector: label }); console.log(`RESULT ${label}: ok id=${e.id}`); }
  catch (e) { const x = e as { name?: string; message?: string; code?: string }; console.log(`RESULT ${label}: ${x.name}: ${x.message} [code ${x.code}]`); }
}

async function session(n: number): Promise<void> {
  const ledger = new LedgerManager(secrets, cfg);
  await ledger.initialize();
  const genome = new ShadowGenomeManager(cfg, ledger);
  (genome as unknown as { enableSecurityHardening: boolean }).enableSecurityHardening = false;
  await genome.initialize();
  console.log(`STATUS session${n}: ledgerAvailable=${ledger.isAvailable()} genome=${JSON.stringify(genome.getAvailability())} schema=${JSON.stringify(genome.getSchemaStatus())}`);
  const ref = (await ledger.appendEntry({ eventType: 'AUDIT_FAIL', agentDid: 'did:myth:scrivener:probe' } as never)).id;
  await attempt(`session${n}-with-ref-${ref}`, genome, ref);
  await attempt(`session${n}-without-ref`, genome);
  genome.close(); ledger.close();
}

(async () => {
  await session(1);
  await session(2);
  fs.rmSync(root, { recursive: true, force: true });
})();
