// #682 admission safety (plan-v610-682-mcp-admission LD1-LD6, LD9): A1-A16 (ported candidate cases), QST-28..34,
// QST-35a, QST-36, D1 (mcpDeadline), P1 (protocolCaptureTransport). Deterministic barriers only, no fixed sleeps.
// The fake client chains transport.onclose as the SDK's Protocol.connect does (protocol.js 228-232; audit N11).
import { strict as assert } from 'assert';
import { McpClientHost } from '../../../integrations/mcp/McpClientHost';

type Fn = (...a: never[]) => unknown;
type Wrapper = { onclose?: () => void; setProtocolVersion?: (v: string) => void };
interface Fake { [k: string]: unknown; handshake?: Fn; list?: Fn; call?: Fn; close?: Fn; protocol?: string }
interface Idle { begin: number; end: number; disposed: boolean; onIdle: () => void }

const deferred = <T = unknown>() => { let resolve!: (v: T) => void; let reject!: (e: unknown) => void;
  const promise = new Promise<T>((a, b) => { resolve = a; reject = b; }); return { promise, resolve, reject }; };
const OK = { content: [{ type: 'text', text: 'ok' }], isError: false };
const TOOLS = { tools: [{ name: 'status', inputSchema: { type: 'object' } }] };
const PROTO = '2025-06-18';
const base = { clientName: 'test', errorPrefix: 'test', notConnectedMessage: 'not connected', command: '/unused', cwd: '/tmp', idleDisconnectMs: 0 };

function fixture(o: Fake = {}) {
  const clients: Array<Record<string, unknown> & { closed: number; sdkClosed: boolean }> = [];
  const transports: Array<Record<string, () => void>> = [];
  const idles: Idle[] = [];
  const seen = { calls: 0, args: [] as unknown[], timeouts: [] as Array<[string, unknown]> };
  const host = new McpClientHost({ ...base, ...o,
    idleFactory: (opts: { onIdle: () => void }) => {
      const i: Idle = { begin: 0, end: 0, disposed: false, onIdle: opts.onIdle };
      idles.push(i);
      return { beginCall: () => { i.begin++; }, endCall: () => { i.end++; }, cancel: () => undefined, dispose: () => { i.disposed = true; } };
    },
    clientFactory: () => {
      const c = { onclose: undefined as undefined | (() => void), closed: 0, sdkClosed: false,
        async connect(t: Wrapper, opt?: { timeout?: number }) {
          seen.timeouts.push(['connect', opt?.timeout]);
          const prev = t.onclose;
          t.onclose = () => { prev?.(); c.sdkClosed = true; c.onclose?.(); };
          await o.handshake?.();
          if (o.protocol) t.setProtocolVersion?.(o.protocol);
        },
        async listTools(_p?: unknown, opt?: { timeout?: number }) { seen.timeouts.push(['list', opt?.timeout]); return o.list ? o.list() : TOOLS; },
        async close() { c.closed++; await o.close?.(); c.onclose?.(); },
        async callTool(req: { arguments: unknown }, _s?: unknown, opt?: { timeout?: number }) {
          seen.calls++; seen.args.push(req.arguments); seen.timeouts.push(['call', opt?.timeout]);
          return o.call ? o.call() : OK;
        },
      };
      clients.push(c);
      return c as never;
    },
    transportFactory: () => { const t = {}; transports.push(t); return t as never; },
  } as never);
  return { host, clients, transports, idles, seen };
}
const settle = (p: Promise<unknown>) => Promise.allSettled([p]).then((r) => r[0]);
type Admission = { capabilities: Set<string>; declarations: unknown[]; protocolVersion?: string };

suite('#682 McpClientHost admission (A1-A16)', () => {
  test('A1 pending assertion is not public; a concurrent connect cannot succeed before refusal', async () => {
    const entered = deferred(), gate = deferred();
    const f = fixture({ postConnectAssertion: async () => { entered.resolve(undefined); await gate.promise; throw new Error('refusal'); } });
    const a = settle(f.host.connect()); await entered.promise;
    const b = settle(f.host.connect());
    await assert.rejects(f.host.callRaw('status', {}), /not connected/);
    const pending = { connected: f.host.isConnected(), caps: [...f.host.getCapabilities()], calls: f.seen.calls };
    gate.resolve(undefined);
    assert.deepEqual(pending, { connected: false, caps: [], calls: 0 });
    assert.deepEqual([(await a).status, (await b).status], ['rejected', 'rejected']);
    assert.equal(f.clients.length, 1);
  });
  test('A2 the assertion receives private defensive capabilities; only success exposes them', async () => {
    const entered = deferred(), gate = deferred(); let seenCaps: Set<string> | undefined;
    const f = fixture({ postConnectAssertion: async (_c: unknown, adm: Admission) => { seenCaps = adm?.capabilities; entered.resolve(undefined); await gate.promise; } });
    const p = f.host.connect(); await entered.promise;
    const publicCaps = [...f.host.getCapabilities()]; gate.resolve(undefined); await p;
    assert.deepEqual(publicCaps, []); assert.ok(seenCaps?.has('status'));
    seenCaps?.clear(); assert.deepEqual([...f.host.getCapabilities()], ['status']);
    assert.equal(await f.host.callRaw('status', {}), OK);
  });
  test('A3 disconnect during handshake revokes a late success', async () => {
    const gate = deferred(); const f = fixture({ handshake: () => gate.promise });
    const r = settle(f.host.connect()); await f.host.disconnect(); gate.resolve(undefined);
    assert.equal((await r).status, 'rejected'); assert.equal(f.host.isConnected(), false); assert.ok(f.clients[0].closed > 0);
  });
  test('A4 transport closure during listTools never admits the late result', async () => {
    const entered = deferred(), gate = deferred();
    const f = fixture({ list: () => { entered.resolve(undefined); return gate.promise; } });
    const r = settle(f.host.connect()); await entered.promise;
    f.transports[0].onclose(); gate.resolve(TOOLS);
    assert.equal((await r).status, 'rejected'); assert.equal(f.host.getCapabilities().size, 0); assert.equal(f.clients[0].sdkClosed, true);
  });
  test('A5 disconnect during the assertion never admits the revoked candidate', async () => {
    const entered = deferred(), gate = deferred();
    const f = fixture({ postConnectAssertion: () => { entered.resolve(undefined); return gate.promise; } });
    const r = settle(f.host.connect()); await entered.promise; await f.host.disconnect(); gate.resolve(undefined);
    assert.equal((await r).status, 'rejected'); assert.equal(f.host.isConnected(), false);
  });
  test('A6 a stale transport closure cannot revoke a new admitted session', async () => {
    const f = fixture(); await f.host.connect(); const old = f.transports[0].onclose;
    await f.host.disconnect(); await f.host.connect(); old();
    assert.equal(f.host.isConnected(), true); assert.deepEqual([...f.host.getCapabilities()], ['status']);
  });
  test('A7 an old in-flight response cannot acquire authority after reconnect', async () => {
    const gate = deferred(); const f = fixture({ call: () => gate.promise }); await f.host.connect();
    const r = settle(f.host.callRaw('status', {})); await f.host.disconnect(); await f.host.connect(); gate.resolve(OK);
    assert.equal((await r).status, 'rejected'); assert.equal(f.host.isConnected(), true);
  });
  test('A8 legacy clients stay degraded-connected when discovery fails without an assertion', async () => {
    const f = fixture({ list: () => { throw new Error('offline'); } }); await f.host.connect();
    assert.equal(f.host.isConnected(), true); assert.equal(f.host.getCapabilities().size, 0);
  });
  test('A9 an assertion rejecting failed discovery refuses, then a retry admits', async () => {
    let first = true;
    const f = fixture({ list: () => { if (first) { first = false; throw new Error('offline'); } return TOOLS; },
      postConnectAssertion: (_c: unknown, adm: Admission) => { if (!adm?.capabilities?.has('status')) throw new Error('missing tool'); } });
    await assert.rejects(f.host.connect(), /missing tool/); assert.equal(f.host.isConnected(), false);
    await f.host.connect(); assert.equal(f.host.isConnected(), true);
  });
  test('A10 handshake rejection closes the candidate and permits retry', async () => {
    let first = true; const f = fixture({ handshake: () => { if (first) { first = false; throw new Error('handshake'); } } });
    await assert.rejects(f.host.connect(), /handshake/); assert.ok(f.clients[0].closed > 0);
    await f.host.connect(); assert.equal(f.host.isConnected(), true);
  });
  test('A11 the SDK transport close callback stays functional', async () => {
    const f = fixture(); await f.host.connect(); f.transports[0].onclose();
    assert.equal(f.clients[0].sdkClosed, true); assert.equal(f.host.isConnected(), false);
  });
  test('A12 preCallGate keeps precedence and prevents dispatch', async () => {
    const f = fixture({ preCallGate: () => { throw new Error('policy denied'); } });
    await assert.rejects(f.host.callRaw('status', {}), /policy denied/); await f.host.connect();
    await assert.rejects(f.host.callRaw('status', {}), /policy denied/); assert.equal(f.seen.calls, 0);
  });
  test('A13 runtimeGuard stays before provider error interpretation', async () => {
    const f = fixture({ call: () => ({ isError: true, content: 'bad' }), runtimeGuard: () => { throw new Error('bad shape'); } });
    await f.host.connect(); await assert.rejects(f.host.callRaw('status', {}), /bad shape/);
  });
  test('A14 upstream error detail stays capped', async () => {
    const f = fixture({ call: () => ({ isError: true, content: [{ text: 'x'.repeat(500) }] }) }); await f.host.connect();
    await assert.rejects(f.host.callRaw('status', {}), (e: Error) => e.message.split('isError=true: ')[1].length === 200);
  });
  test('A15 ordinary parallel connects stay one spawn', async () => {
    const f = fixture(); await Promise.all([f.host.connect(), f.host.connect(), f.host.connect()]);
    assert.equal(f.clients.length, 1); assert.equal(f.host.isConnected(), true);
  });
  test('A16 the public capability result stays defensive after connection', async () => {
    const f = fixture(); await f.host.connect(); f.host.getCapabilities().clear();
    assert.deepEqual([...f.host.getCapabilities()], ['status']);
  });
});

const strict = { requireCapabilities: true, protocol: PROTO };
const reason = (r: PromiseSettledResult<unknown>) => String((r as PromiseRejectedResult).reason);
suite('#682 McpClientHost admission (QST-28..36, D1, P1)', () => {
  test('QST-28 a held assertion: second connect and a public call share the refusal, nothing dispatches', async () => {
    const gate = deferred(); const f = fixture({ postConnectAssertion: () => gate.promise });
    const a = settle(f.host.connect()), b = settle(f.host.connect()), c = settle(f.host.callRaw('status', {}));
    gate.reject(new Error('refused'));
    assert.deepEqual([(await a).status, (await b).status, (await c).status], ['rejected', 'rejected', 'rejected']);
    assert.equal(f.seen.calls, 0);
  });
  test('QST-29 disconnect during initialize, discovery and assertion publishes nothing and closes once', async () => {
    for (const phase of ['handshake', 'list', 'postConnectAssertion']) {
      const entered = deferred(), gate = deferred();
      const f = fixture({ [phase]: () => { entered.resolve(undefined); return gate.promise.then(() => (phase === 'list' ? TOOLS : undefined)); } });
      const r = settle(f.host.connect()); await entered.promise;
      await f.host.disconnect(); gate.resolve(undefined);
      assert.equal((await r).status, 'rejected', phase); assert.equal(f.host.isConnected(), false, phase);
      assert.equal(f.clients[0].closed, 1, `${phase}: closed by the host exactly once`);
    }
  });
  test('QST-30 old close, finally and idle callbacks leave the new session and its in-flight count untouched', async () => {
    const gate = deferred(); let n = 0; const f = fixture({ call: () => (++n === 1 ? gate.promise : OK) });
    await f.host.connect(); const oldClose = f.transports[0].onclose; const oldIdle = f.idles[0];
    await f.host.disconnect(); await f.host.connect();
    const r = f.host.callRaw('status', {});
    oldClose(); oldIdle.onIdle();
    assert.equal(f.clients[0].sdkClosed, true, 'old SDK cleanup still runs');
    assert.equal(f.host.isConnected(), true); assert.equal(f.idles[1].begin - f.idles[1].end, 1);
    gate.resolve(OK); await r; assert.equal(f.idles[1].begin, f.idles[1].end); assert.equal(f.idles[0].disposed, true);
  });
  test('QST-31 strict discovery refuses throwing, non-array, malformed, cursor, duplicate and oversized lists', async () => {
    const big = { name: 'big', inputSchema: { type: 'object', description: 'x'.repeat(300 * 1024) } };
    const lists: Array<() => unknown> = [() => { throw new Error('offline'); }, () => ({ tools: 'no' }), () => ({ tools: [{ name: '', inputSchema: {} }] }),
      () => ({ tools: [{ name: 'a', inputSchema: [] }] }), () => ({ ...TOOLS, nextCursor: 'p2' }), () => ({ tools: [...TOOLS.tools, ...TOOLS.tools] }),
      () => ({ tools: Array.from({ length: 129 }, (_, i) => ({ name: `t${i}`, inputSchema: {} })) }), () => ({ tools: [big] })];
    for (const [i, list] of lists.entries()) {
      const f = fixture({ ...strict, list });
      await assert.rejects(f.host.connect(), Error, `list ${i}`);
      assert.equal(f.host.isConnected(), false); assert.equal(f.host.getCapabilities().size, 0); assert.equal(f.clients[0].closed, 1);
    }
    const ok = fixture(strict); await ok.host.connect(); assert.equal(ok.host.isConnected(), true);
    await assert.rejects(fixture({ requireCapabilities: true }).host.connect(), /protocol/, 'strict refuses an undefined protocol version');
  });
  test('QST-32 an authorization pending across disconnect never dispatches; the snapshot is immutable', async () => {
    const gate = deferred(); const f = fixture({ authorizeCall: () => gate.promise }); await f.host.connect();
    const r = settle(f.host.callRaw('status', {})); await f.host.disconnect(); await f.host.connect(); gate.resolve(undefined);
    assert.equal((await r).status, 'rejected'); assert.equal(f.seen.calls, 0);
    const g2 = deferred(); let hookArgs: unknown;
    const m = fixture({ authorizeCall: (_n: string, a: unknown) => { hookArgs = a; return g2.promise; } }); await m.host.connect();
    const args: Record<string, unknown> = { a: { b: 1 } }; const p = m.host.callRaw('status', args);
    (args.a as { b: number }).b = 2; args.c = 3; g2.resolve(undefined); await p;
    assert.deepEqual(hookArgs, { a: { b: 1 } }); assert.deepEqual(m.seen.args[0], { a: { b: 1 } }); assert.ok(Object.isFrozen(m.seen.args[0]));
  });
  test('QST-33 a disconnect during the call or during runtimeGuard discards the late result', async () => {
    const gate = deferred(); const f = fixture({ call: () => gate.promise }); await f.host.connect();
    const r = settle(f.host.callRaw('status', {})); await f.host.disconnect(); gate.resolve(OK);
    const out = await r; assert.equal(out.status, 'rejected'); assert.match(reason(out), /session changed/);
    const g = fixture({ runtimeGuard: () => { void g.host.disconnect(); } }); await g.host.connect();
    await assert.rejects(g.host.callRaw('status', {}), /session changed/);
  });
  test('QST-34 deadline, abort and a stale idle timer with concurrent calls: no late success, endCall balanced', async () => {
    const gate = deferred(); const f = fixture({ call: () => gate.promise }); await f.host.connect();
    await assert.rejects(f.host.callRaw('status', {}, { timeoutMs: 5 }), /deadline/);
    const ac = new AbortController(); const aborted = f.host.callRaw('status', {}, { signal: ac.signal }); ac.abort();
    await assert.rejects(aborted, /abort/i);
    const c1 = settle(f.host.callRaw('status', {}, { timeoutMs: 5 })), c2 = settle(f.host.callRaw('status', {}, { timeoutMs: 5 }));
    f.idles[0].onIdle(); gate.resolve(OK);
    assert.deepEqual([(await c1).status, (await c2).status], ['rejected', 'rejected']);
    assert.equal(f.idles[0].begin, f.idles[0].end); assert.equal(f.idles[0].begin, 4);
  });
  test('QST-35a a legacy consumer keeps the SDK default 60000 ms; strict mode uses the shorter defaults (N13)', async () => {
    const f = fixture(); await f.host.connect(); await f.host.callRaw('status', {});
    assert.deepEqual(f.seen.timeouts, [['connect', 60000], ['list', 60000], ['call', 60000]]);
    const s = fixture(strict); await s.host.connect(); await s.host.callRaw('status', {});
    assert.deepEqual(s.seen.timeouts, [['connect', 15000], ['list', 10000], ['call', 30000]]);
  });
  test('QST-36 the host never retries: a refused or timed-out call makes exactly one attempt', async () => {
    const f = fixture({ call: () => ({ isError: true, content: [{ text: 'no' }] }) }); await f.host.connect();
    await assert.rejects(f.host.callRaw('status', {}), /isError/); assert.equal(f.seen.calls, 1);
    const t = fixture({ call: () => new Promise(() => undefined) }); await t.host.connect();
    await assert.rejects(t.host.callRaw('status', {}, { timeoutMs: 5 }), /deadline/); assert.equal(t.seen.calls, 1);
  });
  test('D1 withDeadline rejects at the deadline even when the timer fires late, and never resolves after', async () => {
    const { withDeadline } = await import('../../../integrations/mcp/mcpDeadline');
    let clock = 0; const work = deferred<string>();
    const p = settle(withDeadline(work.promise, 10, 'phase', { now: () => clock, schedule: () => () => undefined }));
    clock = 50; work.resolve('late');
    const r = await p; assert.equal(r.status, 'rejected'); assert.match(reason(r), /phase deadline/);
  });
  test('P1 protocolCaptureTransport forwards members and callbacks and records the protocol version', async () => {
    const { ProtocolCaptureTransport } = await import('../../../integrations/mcp/protocolCaptureTransport');
    const log: string[] = []; const inner: Record<string, unknown> = { sessionId: 's1',
      start: async () => { log.push('start'); }, send: async () => { log.push('send'); }, close: async () => { log.push('close'); },
      setProtocolVersion: (v: string) => { log.push(`v:${v}`); } };
    const w = new ProtocolCaptureTransport(inner as never);
    w.onmessage = () => log.push('msg'); w.onclose = () => log.push('onclose'); w.onerror = () => log.push('err');
    await w.start(); await w.send({} as never); w.setProtocolVersion(PROTO); await w.close();
    (inner.onmessage as Fn)(); (inner.onclose as Fn)(); (inner.onerror as Fn)();
    assert.equal(w.sessionId, 's1'); assert.equal(w.protocolVersion, PROTO);
    assert.deepEqual(log, ['start', 'send', `v:${PROTO}`, 'close', 'msg', 'onclose', 'err']);
  });
});
