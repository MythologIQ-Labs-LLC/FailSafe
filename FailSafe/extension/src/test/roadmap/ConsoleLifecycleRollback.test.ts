// #471: a start that fails after the port is bound is undone, a cancelled older start does not
// change the port of the newer one, and one failing cleanup step does not stop the others.
// Real HTTP listeners and the real server registry in a temporary home; the collaborators that
// have to fail are injected.
import { strict as assert } from 'assert';
import * as fs from 'fs';
import * as http from 'http';
import * as net from 'net';
import * as os from 'os';
import * as path from 'path';
import express from 'express';
import { ConsoleLifecycleService, type ConsoleLifecycleDeps } from '../../roadmap/services/ConsoleLifecycleService';
import { ConsoleServer } from '../../roadmap/ConsoleServer';
import { EventBus } from '../../shared/EventBus';

interface Seen { checkpoints: number; watchers: number; socketsOpen: number }
interface Fixture { service: ConsoleLifecycleService; deps: ConsoleLifecycleDeps; seen: Seen }

suite('Console start and stop with a failing step (#471)', () => {
  let home = '';
  let registry = '';
  const saved = { HOME: process.env.HOME, USERPROFILE: process.env.USERPROFILE };
  const running: ConsoleLifecycleService[] = [];

  setup(() => {
    home = fs.mkdtempSync(path.join(os.tmpdir(), 'failsafe-console-rollback-'));
    process.env.HOME = home;
    process.env.USERPROFILE = home;
    registry = path.join(home, '.failsafe', 'servers.json');
    fs.mkdirSync(path.join(home, 'docs'));
    fs.writeFileSync(path.join(home, 'docs', 'META_LEDGER.md'), '# Ledger\n');
  });

  teardown(() => {
    // A registry a test broke is removed first, so the cleanup itself can succeed.
    fs.rmSync(registry, { force: true });
    for (const service of running.splice(0)) {
      try { service.stop(); } catch { service.getServer()?.close(); }
    }
    for (const [key, value] of Object.entries(saved)) {
      if (value === undefined) delete process.env[key]; else process.env[key] = value;
    }
    fs.rmSync(home, { recursive: true, force: true });
  });

  /** Valid JSON without the server list: every registry read-modify-write throws. */
  function breakRegistry(): void {
    fs.mkdirSync(path.dirname(registry), { recursive: true });
    fs.writeFileSync(registry, '{}');
  }

  function rows(): Array<{ port: number; status: string }> {
    return fs.existsSync(registry) ? JSON.parse(fs.readFileSync(registry, 'utf8')).servers : [];
  }

  async function freePort(): Promise<number> {
    const probe = net.createServer();
    await new Promise<void>((resolve) => probe.listen(0, '127.0.0.1', resolve));
    const { port } = probe.address() as net.AddressInfo;
    await new Promise<void>((resolve) => probe.close(() => resolve()));
    return port;
  }

  function answers(port: number): Promise<boolean> {
    return new Promise((resolve) => {
      const req = http.get({ host: '127.0.0.1', port, path: '/', agent: false }, (res) => { res.resume(); resolve(true); });
      req.on('error', () => resolve(false));
    });
  }

  async function fixture(workspaceRoot = home, port?: number): Promise<Fixture> {
    const seen: Seen = { checkpoints: 0, watchers: 0, socketsOpen: 0 };
    const deps = {
      app: express(), port: port ?? await freePort(), host: '127.0.0.1', workspaceRoot,
      wsManager: { setup: () => { seen.socketsOpen = 1; }, close: () => { seen.socketsOpen = 0; } },
      hub: { inferPhaseKeyFromPlan: () => 'plan', recordCheckpoint: () => { seen.checkpoints += 1; } },
      planManager: { getActivePlan: () => null },
      broadcast: () => undefined,
      mutationBus: { registerWatcher: () => { seen.watchers += 1; return { dispose: () => { seen.watchers -= 1; } }; } },
    } as unknown as ConsoleLifecycleDeps;
    const service = new ConsoleLifecycleService(deps);
    running.push(service);
    return { service, deps, seen };
  }

  /** A whole ConsoleServer whose live file watchers are counted by name. */
  async function consoleServer(live: string[]): Promise<ConsoleServer> {
    const registerWatcher = (file: string) => {
      const name = path.basename(file);
      live.push(name);
      return { dispose: () => { live.splice(live.indexOf(name), 1); } };
    };
    const server = new ConsoleServer(
      { getAllSprints: () => [], getCurrentSprint: () => null, getActivePlan: () => null } as never,
      { getLedgerManager: () => ({ getLedgerPath: () => path.join(home, 'ledger.db') }) } as never,
      { getStatus: () => ({ running: false, queueDepth: 0 }) } as never,
      new EventBus(), { workspaceRoot: home, mutationBus: { registerWatcher } as never },
    );
    running.push((server as unknown as { lifecycle: ConsoleLifecycleService }).lifecycle);
    // The constructor creates .failsafe/audio without awaiting it; a late mkdir would bring the
    // folder back after the cleanup.
    const audio = path.join(home, '.failsafe', 'audio');
    for (const end = Date.now() + 5000; !fs.existsSync(audio) && Date.now() < end;) await new Promise((r) => setTimeout(r, 10));
    return server;
  }

  function failing(message: string): () => never {
    return () => { throw new Error(message); };
  }

  async function assertUndone(f: Fixture): Promise<void> {
    assert.equal(await answers(f.deps.port), false, 'the port no longer answers');
    assert.equal(f.service.getServer(), null);
    assert.equal(f.seen.watchers, 0, 'the ledger watcher is released');
    assert.equal(f.seen.socketsOpen, 0, 'the WebSocket service is closed');
    assert.deepEqual(rows().filter((r) => r.status === 'active'), []);
  }

  test('R1 an unusable registry undoes the start, and the next start completes on the same port', async () => {
    const f = await fixture();
    breakRegistry();
    await assert.rejects(f.service.start(), TypeError);
    fs.rmSync(registry);
    await assertUndone(f);
    assert.equal(f.seen.checkpoints, 0);
    await f.service.start();
    assert.equal(f.seen.checkpoints, 1, 'the second start really started');
    assert.deepEqual(rows().map((r) => [r.port, r.status]), [[f.deps.port, 'active']]);
  });

  test('R2 a failing startup checkpoint undoes the start and marks the registry row disconnected', async () => {
    const f = await fixture();
    f.deps.hub.recordCheckpoint = failing('checkpoint failed');
    await assert.rejects(f.service.start(), /checkpoint failed/);
    await assertUndone(f);
    assert.deepEqual(rows().map((r) => [r.port, r.status]), [[f.deps.port, 'disconnected']]);
  });

  test('R3 a failing WebSocket setup undoes the start', async () => {
    const f = await fixture();
    f.deps.wsManager.setup = failing('socket setup failed');
    await assert.rejects(f.service.start(), /socket setup failed/);
    await assertUndone(f);
  });

  test('R4 the start error is reported even when undoing the start fails too', async () => {
    const f = await fixture();
    f.deps.wsManager.setup = failing('socket setup failed');
    f.deps.wsManager.close = failing('socket close failed');
    await assert.rejects(f.service.start(), /^Error: socket setup failed$/);
    assert.equal(await answers(f.deps.port), false);
  });

  test('R5 a cancelled older start does not change the port of the newer one', async () => {
    const f = await fixture();
    const inner = f.service as unknown as { findAvailablePort: (p: number) => Promise<number> };
    const probe = inner.findAvailablePort;
    let finishOldProbe!: (port: number) => void;
    inner.findAvailablePort = () => new Promise<number>((resolve) => { finishOldProbe = resolve; });
    const older = f.service.start();
    f.service.stop();
    inner.findAvailablePort = probe;
    await f.service.start();
    finishOldProbe(f.deps.port + 1);
    await assert.rejects(older, /startup cancelled/);
    assert.equal(f.service.getPort(), f.deps.port);
    f.service.stop();
    assert.deepEqual(rows().map((r) => [r.port, r.status]), [[f.deps.port, 'disconnected']]);
  });

  test('R6 an unwritable registry does not keep the server listening, and a later stop repairs the row', async () => {
    const f = await fixture();
    await f.service.start();
    const good = fs.readFileSync(registry, 'utf8');
    breakRegistry();
    assert.throws(() => f.service.stop(), /Console cleanup failed: server registry: /);
    assert.equal(await answers(f.deps.port), false);
    assert.deepEqual([f.seen.watchers, f.seen.socketsOpen], [0, 0]);
    fs.writeFileSync(registry, good);
    f.service.stop();
    assert.deepEqual(rows().map((r) => r.status), ['disconnected']);
  });

  test('R7 every failing cleanup step is named, and the HTTP server still closes', async () => {
    const f = await fixture();
    await f.service.start();
    breakRegistry();
    f.deps.wsManager.close = failing('socket close failed');
    assert.throws(() => f.service.stop(), /server registry: .+; WebSocket: socket close failed$/);
    assert.equal(await answers(f.deps.port), false);
  });

  test('R8 ConsoleServer.stop() releases the hub watcher when the lifecycle cleanup fails', async () => {
    const live: string[] = [];
    const server = await consoleServer(live);
    assert.deepEqual(live, ['ledger.db']);
    (server as unknown as { wsManager: { close: () => void } }).wsManager.close = failing('socket close failed');
    assert.throws(() => server.stop(), /socket close failed/);
    assert.deepEqual(live, []);
  });

  test('R9 ConsoleServer.start() releases every watcher when it fails', async () => {
    const live: string[] = [];
    const server = await consoleServer(live);
    breakRegistry();
    await assert.rejects(server.start(), TypeError);
    assert.deepEqual(live, [], 'neither the hub watcher nor the ledger watcher is left');
  });

  test('R10 a late stop does not mark the Console of another window on the freed port', async () => {
    const first = await fixture();
    await first.service.start();
    const own = JSON.parse(fs.readFileSync(registry, 'utf8')).servers[0];
    breakRegistry();
    assert.throws(() => first.service.stop(), /server registry/);
    fs.writeFileSync(registry, JSON.stringify({ servers: [own] }));
    const second = await fixture(path.join(home, 'other'), first.deps.port);
    await second.service.start();
    assert.equal(second.service.getPort(), first.deps.port, 'the freed port was taken');
    first.service.stop();
    assert.deepEqual(rows().map((r) => [r.port, r.status]), [[first.deps.port, 'active']]);
    assert.equal(await answers(first.deps.port), true);
  });

  test('R11 a late stop does not mark a row that another process wrote for the same workspace', async () => {
    const f = await fixture();
    await f.service.start();
    const own = JSON.parse(fs.readFileSync(registry, 'utf8')).servers[0];
    breakRegistry();
    assert.throws(() => f.service.stop(), /server registry/);
    fs.writeFileSync(registry, JSON.stringify({ servers: [{ ...own, pid: process.ppid }] }));
    f.service.stop();
    assert.deepEqual(rows().map((r) => r.status), ['active']);
  });
});
