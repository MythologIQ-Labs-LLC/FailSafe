// B418 / FX494: an installed Voice Pack is served under /vendor, unless its last check failed.
// A real ConsoleServer over HTTP, wired in the order bootstrapServers uses (constructor, wireVoicePack,
// routes), with packs signed by a test publisher. The repository's own vendor copies are behind the
// same address in a development folder, so the bodies are compared, not only the status.
import { strict as assert } from 'assert';
import * as fs from 'fs';
import * as http from 'http';
import type { AddressInfo } from 'net';
import * as os from 'os';
import * as path from 'path';
import type * as vscode from 'vscode';
import { reprobeAndSet, wireVoicePack } from '../../extension/bootstrapVoicePack';
import { ConsoleServer } from '../../roadmap/ConsoleServer';
import { setupVoicePackRoutes } from '../../roadmap/routes/VoicePackRoute';
import { EventBus } from '../../shared/EventBus';
import { VOICE_ASSETS } from '../../voice-pack/safe-archive';
import { installVoicePack } from '../../voice-pack';
import {
  buildFixturePackTar, installFetchStub, makeInstallFixture, sha256OfBytes, unstubFetch, type InstallFixture,
} from '../extension/voice-pack-install-test-helpers';

const VERSION = '5.2.0';
const PIPER = '/vendor/piper/piper.min.js';
const INSTALL = '/api/actions/install-voice-pack';
const UNINSTALL = '/api/actions/uninstall-voice-pack';
const STATUS = '/api/integrations/voice-pack/status';
interface Reply { status: number; body: string; type: string }

suite('Voice Pack served by the Console (B418, FX494)', function () {
  this.timeout(20000);
  let fixture: InstallFixture;
  let workspace = '';
  let port = 0;
  const cleanups: Array<() => void> = [];

  setup(() => {
    fixture = makeInstallFixture();
    workspace = fs.mkdtempSync(path.join(os.tmpdir(), 'failsafe-voice-serving-'));
  });

  teardown(() => {
    for (const step of cleanups.splice(0).reverse()) step();
    unstubFetch();
    fixture.restoreSpawn();
    fs.rmSync(fixture.globalStoragePath, { recursive: true, force: true });
    fs.rmSync(workspace, { recursive: true, force: true });
  });

  const packFile = (rel: string) => path.join(fixture.globalStoragePath, 'voice-pack', rel);

  /** The next install downloads a signed pack, or one whose signature does not match. */
  function offerPack(signature?: string): void {
    const bytes = buildFixturePackTar();
    installFetchStub([
      { url: /failsafe-voice-pack-5\.2\.0\.tar\.gz$/, body: bytes },
      { url: /\.sha256$/, body: `${sha256OfBytes(bytes)}  failsafe-voice-pack-5.2.0.tar.gz\n` },
      ...(signature ? [{ url: /voice-pack-release\.json\.sig$/, body: signature }] : []),
    ]);
  }

  /** The next move of a new pack into place fails, after the previous one was moved aside. */
  function failPromotion(first: () => void): void {
    // eslint-disable-next-line @typescript-eslint/no-var-requires
    const realFs = require('fs') as { renameSync: typeof fs.renameSync };
    const rename = realFs.renameSync;
    realFs.renameSync = (from, to) => {
      if (!String(from).includes('voice-pack.new-')) { rename(from, to); return; }
      first();
      throw new Error('promotion failed');
    };
    cleanups.push(() => { realFs.renameSync = rename; });
  }

  async function installOnDisk(): Promise<void> {
    offerPack();
    await installVoicePack({ globalStoragePath: fixture.globalStoragePath, version: VERSION });
  }

  async function startConsole(required = VERSION): Promise<void> {
    const gs = fixture.globalStoragePath;
    const server = new ConsoleServer(
      { getAllSprints: () => [], getCurrentSprint: () => null, getActivePlan: () => null } as never,
      { getLedgerManager: () => null } as never,
      { getStatus: () => ({ running: false, queueDepth: 0 }) } as never,
      new EventBus(), { workspaceRoot: workspace },
    );
    cleanups.push(() => server.stop());
    await wireVoicePack({ globalStorageUri: { fsPath: gs } } as unknown as vscode.ExtensionContext, server, required);
    setupVoicePackRoutes(server.getExpressApp(), {
      rejectIfRemote: () => false, broadcast: () => undefined, globalStoragePath: gs, extensionVersion: required,
      onPackStateChanged: (probe) => reprobeAndSet(server, gs, required, probe),
    });
    // The constructor creates .failsafe/audio without awaiting it; a late mkdir would undo the cleanup.
    const audio = path.join(workspace, '.failsafe', 'audio');
    for (const end = Date.now() + 5000; !fs.existsSync(audio) && Date.now() < end;) await new Promise((r) => setTimeout(r, 10));
    const listener = http.createServer(server.getExpressApp());
    await new Promise<void>((resolve) => listener.listen(0, '127.0.0.1', resolve));
    cleanups.push(() => { listener.close(); });
    port = (listener.address() as AddressInfo).port;
  }

  /** The path goes out as written. A built-in copy can have 46 MB, so a long body is cut off. */
  function request(method: string, rawPath: string): Promise<Reply> {
    return new Promise((resolve, reject) => {
      const req = http.request({ host: '127.0.0.1', port, method, path: rawPath, agent: false }, (res) => {
        let body = '';
        const done = () => resolve({ status: res.statusCode ?? 0, body, type: String(res.headers['content-type'] ?? '') });
        res.on('data', (c: Buffer) => {
          body += c.toString('utf8');
          if (body.length > 8192) { done(); res.destroy(); }
        });
        res.on('end', done);
      });
      req.on('error', reject);
      req.end();
    });
  }

  async function assertServed(): Promise<void> {
    for (const rel of VOICE_ASSETS) assert.equal((await request('GET', `/vendor/${rel}`)).body, `fixture:${rel}`);
  }

  async function assertNotServed(reason: string): Promise<void> {
    assert.equal((await request('GET', '/vendor/voice-pack.manifest.json')).status, 404, reason);
    for (const rel of VOICE_ASSETS) {
      const body = (await request('GET', `/vendor/${rel}`)).body;
      assert.ok(!body.startsWith('fixture:') && !body.startsWith('CHANGED'), `${reason}: ${rel} still comes from the pack`);
    }
  }

  test('V1 a pack that is there at activation is served, before the built-in copies', async () => {
    await installOnDisk();
    await startConsole();
    await assertServed();
    // The speech engine asks with HEAD first and accepts only a script type.
    const head = await request('HEAD', PIPER);
    assert.equal(head.status, 200);
    assert.match(head.type, /javascript/);
  });

  test('V2 install, uninstall and install again take effect on the running Console', async () => {
    await startConsole();
    await assertNotServed('nothing is installed');
    for (const round of [1, 2]) {
      offerPack();
      assert.equal((await request('POST', INSTALL)).status, 200, `install ${round}`);
      await assertServed();
      assert.equal((await request('POST', UNINSTALL)).status, 200, `uninstall ${round}`);
      await assertNotServed(`after uninstall ${round}`);
    }
  });

  test('V3 a failed update keeps serving the verified pack, also when it was moved and put back', async () => {
    await installOnDisk();
    await startConsole();
    offerPack(`${Buffer.alloc(64).toString('base64')}\n`);
    assert.match((await request('POST', INSTALL)).body, /Ed25519 signature mismatch/);
    await assertServed();

    let moved = false;
    failPromotion(() => { moved = !fs.existsSync(packFile('')); });
    offerPack();
    assert.match((await request('POST', INSTALL)).body, /promotion failed/);
    assert.ok(moved, 'the previous pack had been moved aside');
    await assertServed();
  });

  test('V4 a failed install that leaves another folder in place serves nothing from it', async () => {
    await installOnDisk();
    await startConsole();
    await assertServed();
    failPromotion(() => {
      fs.mkdirSync(packFile('piper'), { recursive: true });
      fs.writeFileSync(packFile('piper/piper.min.js'), 'CHANGED');
    });
    offerPack();
    assert.match((await request('POST', INSTALL)).body, /previous voice pack retained/);
    await assertNotServed('the folder was never verified');
  });

  test('V5 an uninstall that is refused stops serving a pack that no longer passes the check', async () => {
    await installOnDisk();
    await startConsole();
    await assertServed();
    fs.writeFileSync(packFile('foreign.txt'), 'not ours');
    assert.equal((await request('POST', UNINSTALL)).status, 500);
    assert.ok(fs.existsSync(packFile('piper/piper.min.js')), 'the refused uninstall removed nothing');
    await assertNotServed('a foreign file makes the pack corrupt');
  });

  test('V6 a pack changed while the Console runs is no longer served once its status is read', async () => {
    await installOnDisk();
    await startConsole();
    await assertServed();
    const original = fs.readFileSync(packFile('piper/piper.min.js'));
    fs.writeFileSync(packFile('piper/piper.min.js'), 'CHANGED');
    assert.equal(JSON.parse((await request('GET', STATUS)).body).state, 'corrupt');
    await assertNotServed('the status says corrupt');
    fs.writeFileSync(packFile('piper/piper.min.js'), original);
    assert.equal(JSON.parse((await request('GET', STATUS)).body).state, 'installed');
    await assertServed();
  });

  test('V7 a changed, an unsigned and an outdated pack are never served', async () => {
    const spoil: Array<[string, string, () => void]> = [
      ['changed', VERSION, () => fs.writeFileSync(packFile('piper/piper.min.js'), 'CHANGED')],
      ['unsigned', VERSION, () => fs.rmSync(packFile('voice-pack-release.json.sig'))],
      ['outdated', '5.3.0', () => undefined],
    ];
    for (const [name, required, act] of spoil) {
      fs.rmSync(packFile(''), { recursive: true, force: true });
      await installOnDisk();
      act();
      await startConsole(required);
      await assertNotServed(name);
    }
  });

  test('V8 no address under /vendor leaves the pack folder', async () => {
    await installOnDisk();
    fs.writeFileSync(path.join(fixture.globalStoragePath, 'secret.txt'), 'SECRET');
    await startConsole();
    await assertServed();
    for (const escape of ['../secret.txt', '%2e%2e/secret.txt', '..%2fsecret.txt', '..%5csecret.txt',
      'piper/../../secret.txt', 'piper/%2e%2e/%2e%2e/secret.txt', '/secret.txt', '%00/../secret.txt']) {
      const reply = await request('GET', `/vendor/${escape}`);
      assert.ok(!reply.body.includes('SECRET'), `${escape} answered ${reply.status} with the file beside the pack`);
    }
  });

  test('V9 one status read checks the pack once', async () => {
    await installOnDisk();
    await startConsole();
    // eslint-disable-next-line @typescript-eslint/no-var-requires
    const realFs = require('fs') as { openSync: typeof fs.openSync };
    const open = realFs.openSync;
    let checks = 0; // each check opens each pack file once
    realFs.openSync = (file, ...rest) => { checks += file === packFile('piper/piper.min.js') ? 1 : 0; return open(file, ...rest); };
    cleanups.push(() => { realFs.openSync = open; });
    assert.equal(JSON.parse((await request('GET', STATUS)).body).state, 'installed');
    assert.equal(checks, 1, 'a pack can have 160 MB, so one answer must not hash it twice');
  });
});
