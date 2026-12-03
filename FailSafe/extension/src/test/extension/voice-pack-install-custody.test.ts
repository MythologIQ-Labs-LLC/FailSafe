// #736 LD6, LD9, LD14: the real installer binds staging to its creation
// identity across awaits, and nothing after the commit can report failure.
import { strict as assert } from 'assert';
import * as fs from 'fs';
import * as path from 'path';
import { installVoicePack, uninstallVoicePack } from '../../voice-pack/install-handler';
import { uninstallVoicePackWith } from '../../voice-pack/voice-storage';
import { probeVoicePackState } from '../../voice-pack/voice-pack-detector';
import { InstallProgressEvent } from '../../voice-pack/types';
import { builtAtOf, old, sentinel } from '../voice-pack/transactional-swap-fixture';
import {
  buildFixturePackTar, holdFetch, installFetchStub, makeInstallFixture, sha256OfBytes,
  unstubFetch, useTempRoot, type InstallFixture,
} from './voice-pack-install-test-helpers';

const TAR = /failsafe-voice-pack-5\.2\.0\.tar\.gz$/;
const PREFIX = 'failsafe-voice-pack-staging-';
let fixture: InstallFixture;
let temp: { root: string; restore: () => void };

function stubPack(checksum?: string): void {
  const bytes = buildFixturePackTar();
  installFetchStub([{ url: TAR, body: bytes }, { url: /\.sha256$/,
    body: `${checksum ?? sha256OfBytes(bytes)}  failsafe-voice-pack-5.2.0.tar.gz\n` }]);
}
const stagings = (): string[] => fs.readdirSync(temp.root).filter(name => name.startsWith(PREFIX));
const stagingPath = (): string => path.join(temp.root, stagings()[0]);
/** P2: while the original lives at `side`, the replacement cannot share its identity. */
function assertDistinct(replacement: string, side: string): void {
  const now = fs.lstatSync(replacement, { bigint: true });
  const kept = fs.lstatSync(side, { bigint: true });
  assert.ok(now.dev !== kept.dev || now.ino !== kept.ino, 'replacement shares the side identity');
}
const install = (extra: object = {}) =>
  installVoicePack({ globalStoragePath: fixture.globalStoragePath, version: '5.2.0', ...extra });
async function assertValidPack(): Promise<void> {
  const probe = await probeVoicePackState(fixture.globalStoragePath, '5.2.0');
  assert.equal(probe.state, 'installed');
  const entries = fs.readdirSync(fixture.globalStoragePath).filter(name => /\.(old|new)-/.test(name));
  assert.deepEqual(entries, []);
}
function recorder() {
  const lines: string[] = [];
  const events: InstallProgressEvent[] = [];
  return { lines, events, output: { appendLine: (line: string) => { lines.push(line); } } };
}

suite('voice-pack installer custody #736', () => {
  setup(() => { fixture = makeInstallFixture(); temp = useTempRoot(); });
  teardown(() => {
    fixture.restoreSpawn();
    unstubFetch();
    temp.restore();
    fs.rmSync(fixture.globalStoragePath, { recursive: true, force: true });
  });

  test('TC12 an uninstall during the held download leaves one new valid pack', async () => {
    stubPack();
    await install();
    const hold = holdFetch(TAR);
    const pending = install();
    await hold.reached;
    uninstallVoicePack(fixture.globalStoragePath);
    hold.release();
    assert.equal((await pending).ok, true);
    await assertValidPack();
    assert.deepEqual(stagings(), []);
  });

  test('TC13 two held installs released in either order both commit one valid pack', async () => {
    stubPack();
    for (const order of [[0, 1], [1, 0]]) {
      const holds = [holdFetch(TAR), holdFetch(TAR)];
      const first = install();
      await holds[0].reached;
      const second = install();
      await holds[1].reached;
      for (const index of order) holds[index].release();
      const reports = await Promise.all([first, second]);
      assert.deepEqual(reports.map(report => report.ok), [true, true]);
      await assertValidPack();
      assert.deepEqual(stagings(), []);
    }
  });

  test('TC15 a foreign staging directory after the swap is a warning, not a deletion', async () => {
    stubPack();
    const rec = recorder();
    let foreign = '';
    const onProgress = (evt: InstallProgressEvent) => {
      if (evt.phase !== 'install' || evt.status !== 'success') return;
      foreign = stagingPath();
      fs.renameSync(foreign, path.join(temp.root, 'side-original-staging'));
      sentinel(foreign);
    };
    assert.equal((await install({ output: rec.output, onProgress })).ok, true);
    // Checked here, not in onProgress: the installer swallows callback errors after the commit.
    assertDistinct(foreign, path.join(temp.root, 'side-original-staging'));
    assert.ok(rec.lines.some(line => line.includes(foreign)), rec.lines.join('\n'));
    assert.equal(fs.readFileSync(path.join(foreign, 'sentinel.txt'), 'utf8'), 'FOREIGN');
  });

  test('TC16 staging replaced during the held download survives the checksum failure', async () => {
    stubPack('0'.repeat(64));
    const hold = holdFetch(TAR);
    const pending = install();
    await hold.reached;
    const foreign = stagingPath();
    fs.renameSync(foreign, path.join(temp.root, 'side-original-staging'));
    sentinel(foreign);
    assertDistinct(foreign, path.join(temp.root, 'side-original-staging'));
    hold.release();
    await assert.rejects(pending, (error: unknown) => {
      assert.ok(error instanceof AggregateError);
      assert.match((error.errors[0] as Error).message, /^sha256 mismatch/);
      return true;
    });
    assert.equal(fs.readFileSync(path.join(foreign, 'sentinel.txt'), 'utf8'), 'FOREIGN');
  });

  test('TC19 uninstall refuses a pack directory substituted during validation', () => {
    const packDir = path.join(fixture.globalStoragePath, 'voice-pack');
    const side = path.join(fixture.globalStoragePath, 'side-original');
    old(packDir);
    const manifest = path.join(packDir, 'voice-pack.manifest.json');
    let fired = false;
    const readFileSync = ((file: fs.PathOrFileDescriptor, options?: unknown) => {
      if (!fired && String(file) === manifest) {
        fired = true;
        fs.renameSync(packDir, side);
        old(packDir, 'FOREIGN-SENTINEL');
      }
      return fs.readFileSync(file, options as BufferEncoding);
    }) as typeof fs.readFileSync;
    assert.throws(() => uninstallVoicePackWith(fixture.globalStoragePath, { ...fs, readFileSync }),
      /voice pack uninstall refused/);
    assert.equal(builtAtOf(packDir), 'FOREIGN-SENTINEL');
    assert.equal(builtAtOf(side), '2026-11-01T00:00:00Z');
  });

  test('TC21 a throwing success callback cannot fail a committed installation', async () => {
    stubPack();
    const events: InstallProgressEvent[] = [];
    const onProgress = (evt: InstallProgressEvent) => {
      events.push(evt);
      if (evt.phase === 'install' && evt.status === 'success') throw new Error('callback failure');
    };
    assert.equal((await install({ onProgress })).ok, true);
    await assertValidPack();
    assert.deepEqual(stagings(), []);
    assert.equal(events.some(evt => evt.status === 'error'), false);
  });

  test('TC22 a staging removal failure after the commit is a warning', async () => {
    stubPack();
    const rec = recorder();
    const nodeFs = require('fs') as { rmSync: typeof fs.rmSync };
    const original = nodeFs.rmSync;
    nodeFs.rmSync = ((target: fs.PathLike, options?: fs.RmOptions) => {
      const file = String(target);
      if (path.dirname(file) === temp.root && path.basename(file).startsWith(PREFIX)) {
        throw Object.assign(new Error('injected EBUSY'), { code: 'EBUSY' });
      }
      return original(target, options);
    }) as typeof fs.rmSync;
    try {
      const report = await install({ output: rec.output, onProgress: (e: InstallProgressEvent) => rec.events.push(e) });
      assert.equal(report.ok, true);
    } finally { nodeFs.rmSync = original; }
    await assertValidPack();
    assert.ok(rec.lines.some(line => line.includes(stagingPath())), rec.lines.join('\n'));
    assert.equal(rec.events.some(evt => evt.status === 'error'), false);
  });
});
