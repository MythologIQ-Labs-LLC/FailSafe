/** One outcome per L3 request: concurrent decisions, expiry, reloads and failed writes (FX249, FX809). */
import { strict as assert } from 'assert';
import { L3ApprovalService } from '../../qorelogic/L3ApprovalService';
import { TrustEngine } from '../../qorelogic/trust/TrustEngine';
import { EventBus } from '../../shared/EventBus';
import { setupActionsRoutes } from '../../roadmap/routes/ActionsRoute';
import { RouteHarness, makeApp } from '../extension/helpers/routeTestHarness';
import { makeEnv, openLedger, rawRows } from './ledgerTestKit';

const AUTH = { method: 'vscode-webview' as const, channel: 'test' };
const tick = (): Promise<void> => new Promise((resolve) => setImmediate(resolve));
/** A persona DID: only such an actor has a trust score. */
const PERSONA = 'did:myth:scrivener:abc123';
/** Every other kind of id that FailSafe itself puts on an L3 request. */
const OWN_ACTORS = ['did:myth:system:watcher', 'system', 'did:failsafe:agent:mcp', 'did:failsafe:agent:architecture-index', 'bicameral-mcp'];
const fail = { ledger: false, trust: false, save: false };
let saveHangs = false;

interface Rig { svc: L3ApprovalService; rows: string[]; events: string[]; trust: string[]; add(file: string): Promise<string>; left(): string[] }

/** The store copies like the VS Code Memento, so a reload gives other objects than the queue holds. */
function rig(l3SLA = 3600): Rig {
  Object.assign(fail, { ledger: false, trust: false, save: false }); saveHangs = false;
  const saved: Record<string, string> = {}; const rows: string[] = []; const events: string[] = []; const trust: string[] = [];
  const bus = new EventBus();
  bus.on('qorelogic.l3Decided', (e) => {
    const p = e.payload as { decision: string; request: { filePath: string } };
    events.push(`${p.decision}:${p.request.filePath}`);
  });
  const store = {
    get: (k: string, d: unknown) => (saved[k] ? JSON.parse(saved[k]) : d),
    update: async (k: string, v: unknown) => {
      if (saveHangs) await new Promise(() => undefined);
      if (fail.save) throw new Error('save failed');
      saved[k] = JSON.stringify(v);
    },
  };
  const ledger = {
    appendEntry: async (e: { eventType: string; artifactPath: string }) => {
      await tick();
      if (fail.ledger) throw new Error('ledger failed');
      if (e.eventType !== 'L3_QUEUED') rows.push(`${e.eventType}:${e.artifactPath}`);
      return { id: 1 };
    },
  };
  const trustEngine = { updateTrust: async (_d: string, o: string) => { await tick(); if (fail.trust) throw new Error('trust failed'); trust.push(o); } };
  const svc = new L3ApprovalService(store as never, { getConfig: () => ({ qorelogic: { l3SLA } }) } as never, ledger as never, trustEngine as never, bus);
  const add = (filePath: string) => svc.queueL3Approval({ agentDid: PERSONA, agentTrust: 0.5, filePath, riskGrade: 'L3', sentinelSummary: '', flags: [] });
  return { svc, rows, events, trust, add, left: () => svc.getQueue().map((r) => `${r.filePath}:${r.state}`) };
}

/** Let the prune run now, with the named request past its deadline. */
function expireNow(svc: L3ApprovalService, file: string): void {
  const inner = svc as unknown as { lastPruneAt: number; l3Queue: Array<{ filePath: string; slaDeadline: string }> };
  inner.lastPruneAt = 0;
  for (const r of inner.l3Queue) if (r.filePath === file) r.slaDeadline = '2000-01-01T00:00:00Z';
}

/** A Console route with an operator who confirms, on the given service. */
async function postAction(svc: L3ApprovalService, action: string, body: object): Promise<{ status: number; body: Record<string, unknown> }> {
  const app = makeApp();
  setupActionsRoutes(app, {
    rejectIfRemote: () => false, broadcast: () => undefined, confirmOperatorAction: async () => 'approved',
    qorelogicManager: { getL3Queue: () => svc.getQueue(), processL3Decision: svc.processL3Decision.bind(svc) },
  } as never);
  const harness = new RouteHarness(app);
  await harness.start();
  try {
    const res = await harness.request({ method: 'POST', path: `/api/actions/${action}`, body });
    return { status: res.status, body: res.body as Record<string, unknown> };
  } finally { await harness.stop(); }
}

async function decideOnConsole(svc: L3ApprovalService, id: string): Promise<{ status: number; error: string }> {
  const res = await postAction(svc, 'decide-l3', { id, decision: 'APPROVED' });
  return { status: res.status, error: String(res.body.error) };
}

interface RealRig { svc: L3ApprovalService; trust: TrustEngine; events: string[]; add(did: string): Promise<string>; rows(kind: RegExp): string[] }

/** The service on the real ledger and the real trust engine, which refuses an actor that is not a persona. */
async function withRealTrust(run: (r: RealRig) => Promise<void>): Promise<void> {
  const env = makeEnv(); const ledger = await openLedger(env);
  try {
    const bus = new EventBus(); const events: string[] = []; const saved: Record<string, string> = {};
    bus.on('qorelogic.l3Decided', (e) => {
      const p = e.payload as { decision: string; request: { agentDid: string } };
      events.push(`${p.decision}:${p.request.agentDid}`);
    });
    const trust = new TrustEngine(ledger, bus); await trust.initialize();
    const store = { get: (k: string, d: unknown) => (saved[k] ? JSON.parse(saved[k]) : d), update: async (k: string, v: unknown) => { saved[k] = JSON.stringify(v); } };
    const svc = new L3ApprovalService(store as never, { getConfig: () => ({ qorelogic: { l3SLA: 3600 } }) } as never, ledger, trust, bus);
    await run({
      svc, trust, events,
      add: (agentDid) => svc.queueL3Approval({ agentDid, agentTrust: 0.35, filePath: 'f', riskGrade: 'L3', sentinelSummary: '', flags: [] }),
      rows: (kind) => rawRows(ledger).filter((row) => kind.test(row.event_type)).map((row) => `${row.event_type}:${row.agent_did}`),
    });
  } finally { ledger.close(); env.cleanup(); }
}

suite('L3ApprovalService: one outcome per request', () => {
  test('approving A and B at the same time leaves the undecided C, and only C', async () => {
    const r = rig(); const a = await r.add('A'); const b = await r.add('B'); await r.add('C');
    await Promise.all([r.svc.processL3Decision(a, 'APPROVED', AUTH), r.svc.processL3Decision(b, 'APPROVED', AUTH)]);
    assert.deepEqual(r.left(), ['C:QUEUED']);
    assert.deepEqual(r.rows, ['L3_APPROVED:A', 'L3_APPROVED:B']);
  });

  for (const [first, second] of [['APPROVED', 'REJECTED'], ['REJECTED', 'APPROVED'], ['APPROVED', 'APPROVED']] as const) {
    test(`${first} then ${second} for D before the first is written: only the first counts`, async () => {
      const r = rig(); const d = await r.add('D'); await r.add('E');
      const one = r.svc.processL3Decision(d, first, AUTH);
      r.svc.refreshFromWorkspace(); // a Console snapshot replaces the queue with a stored copy
      await assert.rejects(r.svc.processL3Decision(d, second, AUTH), /already being decided/);
      await one;
      assert.deepEqual(r.rows, [`L3_${first}:D`]);
      assert.deepEqual(r.events, [`${first}:D`]);
      assert.equal(r.trust.length, 1);
      assert.deepEqual(r.left(), ['E:QUEUED']);
    });
  }

  test('a deadline that passes while the approval is written does not expire the request as well', async () => {
    const r = rig(); const f = await r.add('F'); await r.add('G');
    const approval = r.svc.processL3Decision(f, 'APPROVED', AUTH);
    expireNow(r.svc, 'F'); r.svc.getQueue();
    await approval;
    assert.deepEqual(r.events, ['APPROVED:F']);
    assert.deepEqual(r.left(), ['G:QUEUED']);
  });

  test('a failed ledger write leaves the request QUEUED; it can be decided again, or expire', async () => {
    const r = rig(); const j = await r.add('J'); const k = await r.add('K');
    fail.ledger = true;
    await assert.rejects(r.svc.processL3Decision(j, 'APPROVED', AUTH), /ledger failed/);
    await assert.rejects(r.svc.processL3Decision(k, 'APPROVED', AUTH), /ledger failed/);
    assert.deepEqual(r.left(), ['J:QUEUED', 'K:QUEUED']);
    assert.deepEqual([r.events, r.trust], [[], []]);
    fail.ledger = false;
    await r.svc.processL3Decision(j, 'REJECTED', AUTH);
    expireNow(r.svc, 'K'); r.svc.getQueue();
    assert.deepEqual(r.events, ['REJECTED:J', 'EXPIRED:K']);
  });

  for (const broken of ['trust', 'save'] as const) {
    test(`a failed ${broken} write after the ledger row is reported, and the decision stands`, async () => {
      const r = rig(); const k = await r.add('K');
      fail[broken] = true;
      await assert.rejects(r.svc.processL3Decision(k, 'APPROVED', AUTH), new RegExp(`APPROVED is recorded and stands.*${broken} failed`));
      r.svc.refreshFromWorkspace();
      await assert.rejects(r.svc.processL3Decision(k, 'REJECTED', AUTH), /not found/);
      assert.deepEqual([r.rows, r.events, r.left()], [['L3_APPROVED:K'], ['APPROVED:K'], []]);
    });
  }

  test('a queue save that never ends hides neither the decision nor its trust change', async () => {
    const r = rig(); const n = await r.add('N');
    saveHangs = true;
    void r.svc.processL3Decision(n, 'REJECTED', AUTH);
    for (let i = 0; i < 5; i++) await tick();
    assert.deepEqual([r.rows, r.events, r.trust, r.left()], [['L3_REJECTED:N'], ['REJECTED:N'], ['failure'], []]);
  });

  test('the Console answers 409 while another decision is written, and 500 with the truth when a save failed', async () => {
    const r = rig(); const p = await r.add('P'); const q = await r.add('Q');
    let finish: () => void = () => undefined;
    const ledger = (r.svc as unknown as { ledgerManager: { appendEntry(e: unknown): Promise<unknown> } }).ledgerManager;
    const append = ledger.appendEntry;
    ledger.appendEntry = async (e) => { await new Promise<void>((done) => { finish = done; }); return append(e); };
    const panel = r.svc.processL3Decision(p, 'REJECTED', AUTH);
    const second = await decideOnConsole(r.svc, p);
    ledger.appendEntry = append; finish(); await panel;
    assert.deepEqual([second.status, r.rows], [409, ['L3_REJECTED:P']]);
    assert.match(second.error, /already being decided/);
    fail.trust = true;
    const partly = await decideOnConsole(r.svc, q);
    assert.equal(partly.status, 500);
    assert.match(partly.error, /APPROVED is recorded and stands.*trust failed/);
  });

  test('an expired request is announced once, also when saving the queue fails', async () => {
    const r = rig(-10); await r.add('M'); fail.save = true;
    for (let i = 0; i < 3; i++) { r.svc.refreshFromWorkspace(); expireNow(r.svc, 'M'); r.svc.getQueue(); await tick(); }
    assert.deepEqual(r.events, ['EXPIRED:M']);
  });

  for (const [decision, opposite] of [['APPROVED', 'REJECTED'], ['REJECTED', 'APPROVED']] as const) {
    test(`${decision} on a request of an actor without a trust score succeeds once and changes no trust`, () => withRealTrust(async (r) => {
      for (const did of OWN_ACTORS) {
        const id = await r.add(did);
        await r.svc.processL3Decision(id, decision, AUTH);
        r.svc.refreshFromWorkspace();
        await assert.rejects(r.svc.processL3Decision(id, opposite, AUTH), /not found/, did);
        assert.equal(r.trust.getTrustScore(did), undefined, did);
      }
      assert.deepEqual(r.svc.getQueue(), []);
      assert.deepEqual(r.events, OWN_ACTORS.map((did) => `${decision}:${did}`));
      assert.deepEqual(r.rows(/L3_(APPROVED|REJECTED)|TRUST/), OWN_ACTORS.map((did) => `L3_${decision}:${did}`));
      await r.svc.processL3Decision(await r.add(PERSONA), decision, AUTH);
      assert.deepEqual(r.rows(/TRUST/), [`TRUST_UPDATE:${PERSONA}`], 'a persona still gets its trust change');
    }));
  }

  test('the Console answers 200 for such requests, one at a time and all at once', () => withRealTrust(async (r) => {
    const one = await decideOnConsole(r.svc, await r.add(OWN_ACTORS[0]));
    assert.equal(one.status, 200, one.error);
    for (const did of OWN_ACTORS) await r.add(did);
    const all = await postAction(r.svc, 'approve-l3-batch', { decision: 'APPROVED' });
    const results = all.body.results as Array<{ ok: boolean }>;
    assert.deepEqual([all.status, results.map((x) => x.ok), r.svc.getQueue()], [200, OWN_ACTORS.map(() => true), []]);
  }));
});
