// #682 QST-35 real-SDK lifecycle (plan-v610-682-mcp-admission LD9, V4):
// McpClientHost against the locked @modelcontextprotocol/sdk and a real stdio
// fixture server (admission-mcp-server.ts), no mock client. Holds in the
// fixture release only when the test creates the release file; no fixed
// sleeps decide an outcome. Under vscode-test process.execPath is the
// Electron test binary, run as Node with ELECTRON_RUN_AS_NODE=1 (audit N5).
import { strict as assert } from 'assert';
import * as fs from 'fs';
import * as os from 'os';
import * as path from 'path';
import { SUPPORTED_PROTOCOL_VERSIONS } from '@modelcontextprotocol/sdk/types.js';
import { McpClientHost, type McpAdmission, type McpClientHostOptions } from '../../../integrations/mcp/McpClientHost';

const SERVER_JS = path.join(__dirname, 'admission-mcp-server.js');

suite('#682 McpClientHost against the real SDK (QST-35)', function () {
  this.timeout(30000);
  let dir: string;
  let release: string;
  const hosts: McpClientHost[] = [];

  setup(() => {
    dir = fs.mkdtempSync(path.join(os.tmpdir(), 'mcp-admission-'));
    release = path.join(dir, 'release');
  });
  teardown(async () => {
    fs.writeFileSync(release, 'go'); // never leave a fixture held
    for (const h of hosts.splice(0)) { try { await h.disconnect(); } catch { /* ignore */ } }
    try { fs.rmSync(dir, { recursive: true, force: true }); } catch { /* ignore */ }
  });

  function host(behavior: string, extra: Partial<McpClientHostOptions> = {}): McpClientHost {
    const h = new McpClientHost({
      clientName: 'admission-test', errorPrefix: 'fixture tool', notConnectedMessage: 'fixture not connected',
      command: process.execPath, args: [SERVER_JS], cwd: dir, idleDisconnectMs: 0,
      env: {
        ELECTRON_RUN_AS_NODE: '1', FIXTURE_BEHAVIOR: behavior, FIXTURE_RELEASE_PATH: release,
        ...(process.env.PATH ? { PATH: process.env.PATH } : {}),
        ...(process.env.SystemRoot ? { SystemRoot: process.env.SystemRoot } : {}),
      },
      ...extra,
    });
    hosts.push(h);
    return h;
  }

  test('QST-35.1 connect, list and call succeed and the negotiated protocol version is recorded', async () => {
    let admission: McpAdmission | undefined;
    const h = host('normal', { postConnectAssertion: (_c, a) => { admission = a; } });
    await h.connect();
    assert.equal(h.isConnected(), true);
    assert.deepEqual([...h.getCapabilities()], ['fixture.echo']);
    assert.ok(admission?.protocolVersion && SUPPORTED_PROTOCOL_VERSIONS.includes(admission.protocolVersion));
    const raw = await h.callRaw('fixture.echo', { x: 1 }) as { content: Array<{ text: string }> };
    assert.deepEqual(JSON.parse(raw.content[0].text), { echoed: { x: 1 } });
  });

  test('QST-35.2 the fixture closing mid-call rejects the call through the SDK close handler and clears that session', async () => {
    const h = host('close-mid-call');
    await h.connect();
    await assert.rejects(h.callRaw('fixture.echo', {}));
    assert.equal(h.isConnected(), false);
  });

  test('QST-35.3 a slow tool past timeoutMs rejects; a call after reconnect succeeds', async () => {
    const h = host('hold-tool');
    await h.connect();
    await assert.rejects(h.callRaw('fixture.echo', {}, { timeoutMs: 300 }), /deadline|timed out/); // SDK or host deadline, whichever fires first (LD5)
    await h.disconnect();
    fs.writeFileSync(release, 'go');
    await h.connect();
    assert.ok(await h.callRaw('fixture.echo', {}));
  });

  test('QST-35.4 an aborted signal rejects the call', async () => {
    const h = host('hold-tool');
    await h.connect();
    const ac = new AbortController();
    const p = h.callRaw('fixture.echo', {}, { signal: ac.signal });
    ac.abort();
    await assert.rejects(p, /abort/i);
  });

  test('QST-35.5 strict mode refuses a paginated or duplicate listing', async () => {
    for (const behavior of ['cursor', 'duplicate']) {
      const h = host(behavior, { requireCapabilities: true });
      await assert.rejects(h.connect(), /strict discovery refused/, behavior);
      assert.equal(h.isConnected(), false, behavior);
    }
  });

  test('QST-35.6 with initialize held, disconnect before release publishes nothing', async () => {
    const h = host('hold-initialize');
    const r = Promise.allSettled([h.connect()]);
    await h.disconnect();
    fs.writeFileSync(release, 'go');
    assert.equal((await r)[0].status, 'rejected');
    assert.equal(h.isConnected(), false);
  });

  test('QST-35.7 with initialize held, the connect deadline rejects and a later release admits nothing', async () => {
    const h = host('hold-initialize', { requireCapabilities: true, connectTimeoutMs: 1500 });
    await assert.rejects(h.connect(), /connect deadline|timed out/);
    fs.writeFileSync(release, 'go');
    assert.equal(h.isConnected(), false);
  });

  test('QST-35.8 with list held in strict mode, the list deadline rejects the attempt', async () => {
    const h = host('hold-list', { requireCapabilities: true, listTimeoutMs: 1500 });
    await assert.rejects(h.connect(), /tools\/list deadline|timed out/);
    assert.equal(h.isConnected(), false);
  });

  for (const behavior of ['output-schema', 'bad-output-schema']) {
    test(`a server's output schema is never compiled or run in the editor (${behavior})`, async () => {
      const h = host(behavior);
      await h.connect();
      assert.deepEqual([...h.getCapabilities()], ['fixture.echo'], 'the listing survives any schema');
      const raw = await h.callRaw('fixture.echo', { x: 1 }) as { content: Array<{ text: string }> };
      assert.deepEqual(JSON.parse(raw.content[0].text), { echoed: { x: 1 } });
    });
  }
});
