// #470: GET /api/v1/trust reports how many checkpoints the Console really holds and never a
// score or a passed checkpoint. Real Console routes, real HTTP and a real SQLite checkpoint table.
import { strict as assert } from 'assert';
import * as fs from 'fs';
import * as http from 'http';
import type { AddressInfo } from 'net';
import * as os from 'os';
import * as path from 'path';
import Database from 'better-sqlite3';
import { ConsoleServer } from '../../roadmap/ConsoleServer';
import type { HubSnapshotService } from '../../roadmap/services/HubSnapshotService';
import { countCheckpoints, type CheckpointRecord } from '../../roadmap/services/CheckpointStore';
import { LedgerManager } from '../../qorelogic/ledger/LedgerManager';
import { EventBus } from '../../shared/EventBus';

interface Answer { status: number; body: Record<string, unknown> }

suite('GET /api/v1/trust (#470)', () => {
  let dir = '';
  let db: Database.Database;
  let hub: HubSnapshotService;
  let server: http.Server | null = null;

  setup(() => {
    dir = fs.mkdtempSync(path.join(os.tmpdir(), 'failsafe-trust-route-'));
    db = new Database(path.join(dir, 'ledger.db'));
  });

  async function closeServer(): Promise<void> {
    const open = server;
    server = null;
    if (open) await new Promise<void>((resolve) => open.close(() => resolve()));
  }

  teardown(async () => {
    await closeServer();
    db.close();
    fs.rmSync(dir, { recursive: true, force: true, maxRetries: 5, retryDelay: 50 });
  });

  async function boot(ledger: unknown = { getDatabase: () => db, getLedgerPath: () => null, isAvailable: () => false }): Promise<void> {
    const app = new ConsoleServer(
      { getAllSprints: () => [], getCurrentSprint: () => null, getActivePlan: () => null } as never,
      {
        getLedgerManager: () => ledger, getL3Queue: () => [], getShadowGenomeManager: () => ({}),
        getTrustEngine: () => ({ getAllAgents: async () => [] }),
      } as never,
      { getStatus: () => ({ running: false, queueDepth: 0 }), getRecentObservationIds: () => [] } as never,
      new EventBus(), { workspaceRoot: dir },
    );
    // The constructor creates .failsafe/audio without awaiting it; a late mkdir would bring the
    // folder back after the cleanup.
    const audio = path.join(dir, '.failsafe', 'audio');
    for (const end = Date.now() + 5000; !fs.existsSync(audio) && Date.now() < end;) await new Promise((r) => setTimeout(r, 10));
    hub = (app as unknown as { hub: HubSnapshotService }).hub;
    const listening = app.getExpressApp().listen(0, '127.0.0.1');
    server = listening;
    await new Promise<void>((resolve) => listening.once('listening', resolve));
  }

  function trust(): Promise<Answer> {
    const { port } = server!.address() as AddressInfo;
    return new Promise((resolve, reject) => {
      http.get({ host: '127.0.0.1', port, path: '/api/v1/trust', agent: false }, (res) => {
        let text = '';
        res.on('data', (chunk) => { text += chunk; });
        res.on('end', () => resolve({ status: res.statusCode ?? 0, body: JSON.parse(text) }));
      }).on('error', reject);
    });
  }

  function record(policyVerdict: string, evidenceRefs: string[] = []): void {
    hub.recordCheckpoint({
      checkpointType: 'policy.checked', actor: 'system', phase: 'plan', status: 'validated',
      policyVerdict, evidenceRefs, payload: { policyVerdict },
    });
  }

  test('T1 an empty store answers no_evidence with a count of 0', async () => {
    await boot();
    assert.deepEqual(await trust(), {
      status: 200, body: { overall: null, status: 'no_evidence', checkpointCount: 0, passCount: 0 },
    });
  });

  test('T2 stored checkpoints are counted, and none is ever credited as a pass', async () => {
    await boot();
    const claims: Array<[string, string[]]> = [
      ['UNKNOWN', []], ['PASS', []], ['PASS', ['unverified-claim']], ['VIOLATION', ['veto-ref']], ['PENDING', ['ref']],
    ];
    for (const [index, [verdict, refs]] of claims.entries()) {
      record(verdict, refs);
      assert.deepEqual(await trust(), {
        status: 200, body: { overall: null, status: 'unverified', checkpointCount: index + 1, passCount: 0 },
      });
    }
    db.prepare("UPDATE failsafe_checkpoints SET evidence_refs = 'not json', payload_json = '' WHERE id = 1").run();
    assert.equal((await trust()).body.passCount, 0, 'a malformed row earns nothing either');
  });

  test('T3 a count that cannot be read is an error, not an empty store', async () => {
    await boot();
    record('PASS', ['ref']);
    db.exec('DROP TABLE failsafe_checkpoints');
    assert.deepEqual(await trust(), {
      status: 503, body: { overall: null, status: 'unavailable', checkpointCount: null, passCount: 0 },
    });
    assert.equal(hub.getCheckpointSummary().total, null, 'the hub does not report 0 either');
  });

  test('T4 checkpoints whose write failed are counted together with the stored ones', async () => {
    await boot();
    record('PASS'); record('PASS');
    db.exec("CREATE TRIGGER refuse BEFORE INSERT ON failsafe_checkpoints BEGIN SELECT RAISE(ABORT, 'disk full'); END");
    record('PASS');
    assert.equal((await trust()).body.checkpointCount, 3);
  });

  test('T5 a database that did not open is an error, although checkpoints are stored in it', async () => {
    const secrets = new Map<string, string>();
    const working = {
      get: async (key: string) => secrets.get(key),
      store: async (key: string, value: string) => { secrets.set(key, value); },
      delete: async (key: string) => { secrets.delete(key); },
    };
    const locked = { ...working, get: async () => { throw new Error('keyring locked'); } };
    const config = { getLedgerPath: () => path.join(dir, 'real', 'ledger.db'), getWorkspaceRoot: () => dir };
    /** One VS Code session with the real ledger manager on the same ledger file. */
    const session = async (store: typeof working, checkpoints: number): Promise<Answer> => {
      const ledger = new LedgerManager(store as never, config as never);
      await ledger.initialize();
      try {
        await boot(ledger);
        for (let i = 0; i < checkpoints; i++) record('PASS', ['ref']);
        return await trust();
      } finally { await closeServer(); ledger.close(); }
    };
    const unverified = (checkpointCount: number) => ({ status: 200, body: { overall: null, status: 'unverified', checkpointCount, passCount: 0 } });
    assert.deepEqual(await session(working, 2), unverified(2));
    const unavailable = { status: 503, body: { overall: null, status: 'unavailable', checkpointCount: null, passCount: 0 } };
    assert.deepEqual(await session(locked, 0), unavailable);
    assert.deepEqual(await session(locked, 1), unavailable, 'a checkpoint of this session is not the whole count');
    assert.equal(hub.getCheckpointSummary().total, null, 'the hub does not report a count either');
    assert.deepEqual(await session(working, 0), unverified(2));
  });

  test('T6 a count that is not a whole number from 0 up is not reported', () => {
    for (const row of [undefined, {}, { c: null }, { c: '3' }, { c: -1 }, { c: 1.5 }, { c: NaN }]) {
      const fake = { prepare: () => ({ get: () => row, all: () => [], run: () => undefined }) };
      assert.equal(countCheckpoints(fake, [] as CheckpointRecord[]), null, JSON.stringify(row));
    }
  });
});
