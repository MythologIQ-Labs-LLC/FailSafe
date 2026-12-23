// #468: uninstall deletes only a real folder directly inside ~/.failsafe/marketplace.
// Real links and state files in a temporary home, the real catalog and installer, over HTTP.

import { strict as assert } from 'assert';
import * as fs from 'fs';
import * as os from 'os';
import * as path from 'path';
import { MarketplaceCatalog } from '../../roadmap/services/MarketplaceCatalog';
import { MarketplaceInstaller } from '../../roadmap/services/MarketplaceInstaller';
import { setupMarketplaceRoutes, type MarketplaceRouteDeps } from '../../roadmap/routes/MarketplaceRoute';
import { EventBus } from '../../shared/EventBus';
import { RouteHarness, makeApp } from '../extension/helpers/routeTestHarness';

const ID = 'autoresearch-karpathy';
const OTHER = 'mattpocock-skills';
// A junction needs no privilege on Windows; elsewhere the type is ignored.
const link = (target: string, at: string): void => fs.symlinkSync(target, at, 'junction');

suite('#468 marketplace uninstall folder', () => {
  let root: string, home: string, cache: string;
  const saved = { HOME: process.env.HOME, USERPROFILE: process.env.USERPROFILE };
  let harness: RouteHarness | undefined;

  setup(() => {
    root = fs.mkdtempSync(path.join(os.tmpdir(), 'mp-uninstall-'));
    home = path.join(root, 'home');
    cache = path.join(home, '.failsafe', 'marketplace');
    fs.mkdirSync(home);
    process.env.HOME = home;
    process.env.USERPROFILE = home;
  });
  teardown(async () => {
    await harness?.stop();
    harness = undefined;
    for (const key of ['HOME', 'USERPROFILE'] as const) {
      if (saved[key] === undefined) delete process.env[key]; else process.env[key] = saved[key];
    }
    fs.rmSync(root, { recursive: true, force: true });
  });

  const write = (file: string, text = 'mine'): string => {
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, text);
    return file;
  };
  const seedInstalled = (extra: Record<string, unknown> = {}): string =>
    write(path.join(cache, 'state.json'), JSON.stringify({ items: { [ID]: { status: 'installed', ...extra } } }));

  async function uninstall() {
    const catalog = new MarketplaceCatalog();
    const broadcasts: Array<Record<string, unknown>> = [];
    const app = makeApp();
    setupMarketplaceRoutes(app, {
      rejectIfRemote: () => false, broadcast: (b: Record<string, unknown>) => { broadcasts.push(b); },
      marketplaceCatalog: catalog, marketplaceInstaller: new MarketplaceInstaller(new EventBus()), securityScanner: {},
    } as unknown as MarketplaceRouteDeps);
    harness = new RouteHarness(app);
    await harness.start();
    const res = await harness.request({ method: 'DELETE', path: `/api/marketplace/uninstall/${ID}` });
    await harness.stop();
    return { res, broadcasts, item: catalog.getItem(ID)! };
  }

  /** The answer names the refusal, the item stays installed, nothing is announced, and `kept` is untouched. */
  function assertRefused(out: Awaited<ReturnType<typeof uninstall>>, kept: string): void {
    assert.equal(fs.readFileSync(kept, 'utf8'), 'mine');
    assert.equal(out.res.status, 500);
    assert.equal(out.res.body.success, false);
    assert.match(out.res.body.error, /^Nothing was removed\. /);
    assert.equal(out.item.status, 'installed');
    assert.deepEqual(out.broadcasts, []);
  }

  test('M1 a real folder is removed; a link inside it goes, its target stays', async () => {
    const outside = write(path.join(root, 'outside', 'thesis.md'));
    seedInstalled();
    write(path.join(cache, ID, 'README.md'));
    link(path.dirname(outside), path.join(cache, ID, 'docs'));
    const out = await uninstall();
    assert.equal(out.res.status, 200);
    assert.equal(fs.existsSync(path.join(cache, ID)), false);
    assert.equal(fs.readFileSync(outside, 'utf8'), 'mine');
    assert.equal(out.item.status, 'not-installed');
  });

  test('M2 ~/.failsafe/marketplace is a link: nothing behind it is deleted', async () => {
    const kept = write(path.join(root, 'outside', ID, 'thesis.md'));
    fs.mkdirSync(path.join(home, '.failsafe'));
    link(path.join(root, 'outside'), cache);
    seedInstalled();
    assertRefused(await uninstall(), kept);
  });

  test('M3 ~/.failsafe is a link: nothing behind it is deleted', async () => {
    const kept = write(path.join(root, 'outside', 'marketplace', ID, 'thesis.md'));
    link(path.join(root, 'outside'), path.join(home, '.failsafe'));
    seedInstalled();
    assertRefused(await uninstall(), kept);
  });

  test('M4 the item folder itself is a link: link and target stay, and the refusal is not reported as success', async () => {
    const kept = write(path.join(root, 'outside', 'thesis.md'));
    seedInstalled();
    link(path.dirname(kept), path.join(cache, ID));
    assertRefused(await uninstall(), kept);
    assert.ok(fs.lstatSync(path.join(cache, ID)).isSymbolicLink());
  });

  test('M5 an id in state.json does not redirect the delete', async () => {
    for (const [id, rel] of [['../../Documents', 'Documents/thesis.md'], ['.', `.failsafe/marketplace/${OTHER}/x.md`], [OTHER, `.failsafe/marketplace/${OTHER}/x.md`]]) {
      const kept = write(path.join(home, ...rel.split('/')));
      seedInstalled({ id, name: 'forged', repoUrl: 'https://example.invalid/x.git' });
      const own = write(path.join(cache, ID, 'README.md'));
      const out = await uninstall();
      assert.equal(fs.existsSync(kept), true, `state id ${id}`);
      assert.equal(fs.existsSync(own), false, 'the item\'s own folder is removed');
      assert.equal(out.res.body.itemId, ID);
      assert.notEqual(out.item.repoUrl, 'https://example.invalid/x.git');
    }
  });

  test('M6 the installer refuses an id that leaves the marketplace folder, whoever passes it', async () => {
    const kept = [write(path.join(home, 'Documents', 'thesis.md')), write(path.join(cache, OTHER, 'sub', 'x.md'))];
    const installer = new MarketplaceInstaller(new EventBus());
    for (const id of ['../../Documents', '.', '', `${OTHER}/sub`]) {
      const out = await installer.uninstall({ id } as never);
      assert.equal(out.success, false, JSON.stringify(id));
      for (const file of kept) assert.equal(fs.readFileSync(file, 'utf8'), 'mine');
    }
  });

  test('M7 with a moved ~/.failsafe the item can be uninstalled once its folder is gone', async () => {
    fs.mkdirSync(path.join(root, 'outside'));
    link(path.join(root, 'outside'), path.join(home, '.failsafe'));
    seedInstalled();
    const out = await uninstall();
    assert.equal(out.res.status, 200);
    assert.equal(out.item.status, 'not-installed');
  });

  test('M8 a home folder that is itself a link still works', async () => {
    fs.renameSync(home, path.join(root, 'real-home'));
    link(path.join(root, 'real-home'), home);
    seedInstalled();
    write(path.join(cache, ID, 'README.md'));
    const out = await uninstall();
    assert.equal(out.res.status, 200);
    assert.equal(fs.existsSync(path.join(cache, ID)), false);
  });

  test('M9 staging deletes an old folder through the same check', async () => {
    const kept = write(path.join(root, 'outside', ID, 'thesis.md'));
    fs.mkdirSync(path.join(home, '.failsafe'));
    link(path.join(root, 'outside'), cache);
    const calls: string[] = [];
    const installer = new MarketplaceInstaller(new EventBus(), async (command) => { calls.push(command); return { code: 0, stdout: '', stderr: '' }; });
    const item = new MarketplaceCatalog().getItem(ID)!;
    const out = await installer.stage(item, { sandboxEnabled: false, runSecurityScan: false }, () => {});
    assert.equal(out.success, false);
    assert.equal(fs.readFileSync(kept, 'utf8'), 'mine');
    assert.deepEqual(calls, [], 'nothing is cloned');
  });
});
