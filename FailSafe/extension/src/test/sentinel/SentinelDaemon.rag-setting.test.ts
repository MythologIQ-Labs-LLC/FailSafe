// B419 / FX041: `sentinel.ragEnabled: false` keeps Sentinel from storing what it observes, from the
// VS Code setting and from sentinel.yaml. A real ConfigManager and a real daemon and store over a
// temp workspace; only the VS Code settings and the verdict are stand-ins.
import { strict as assert } from 'assert';
import * as fs from 'fs';
import * as os from 'os';
import * as path from 'path';
import * as vscode from 'vscode';
import { ConfigManager } from '../../shared/ConfigManager';
import { EventBus } from '../../shared/EventBus';
import { SentinelDaemon } from '../../sentinel/SentinelDaemon';

const VERDICT = {
  decision: 'PASS', confidence: 1, riskGrade: 'L1', summary: 's', details: '', matchedPatterns: [], actions: [], agentDid: 'd',
};

suite('sentinel.ragEnabled decides whether Sentinel stores events (B419, FX041)', () => {
  const original = vscode.workspace.getConfiguration;
  let settings: Record<string, unknown> = {};
  let root = '';
  let daemon: SentinelDaemon | undefined;

  setup(() => {
    settings = {};
    root = fs.realpathSync.native(fs.mkdtempSync(path.join(os.tmpdir(), 'failsafe-rag-setting-')));
    fs.writeFileSync(path.join(root, 'a.ts'), 'const PRIVATE_CONTENT = 1;\n');
    (vscode.workspace as { getConfiguration: unknown }).getConfiguration = () => ({
      get: <T>(key: string, fallback: T): T => (key in settings ? settings[key] as T : fallback),
      inspect: () => undefined,
    });
  });

  teardown(() => {
    daemon?.stop();
    daemon = undefined;
    (vscode.workspace as { getConfiguration: unknown }).getConfiguration = original;
    fs.rmSync(root, { recursive: true, force: true });
  });

  function configManager(): ConfigManager {
    const manager = new ConfigManager({} as vscode.ExtensionContext);
    (manager as unknown as { workspaceRoot: string }).workspaceRoot = root;
    return manager;
  }

  function writeYaml(ragEnabled: boolean | string): void {
    fs.mkdirSync(path.join(root, '.failsafe', 'config'), { recursive: true });
    fs.writeFileSync(path.join(root, '.failsafe', 'config', 'sentinel.yaml'), `sentinel:\n  ragEnabled: ${ragEnabled}\n`);
  }

  function createDaemon(manager = configManager()): SentinelDaemon {
    return new SentinelDaemon(manager, {
      getMode: () => 'heuristic', checkLLMAvailability: async () => false, isLlmAvailable: () => false,
      evaluateEvent: async () => VERDICT,
    } as never, { route: async () => undefined } as never, new EventBus());
  }

  /** One start, one observed file, one stop. */
  async function observeOnce(sentinel = createDaemon()): Promise<void> {
    daemon = sentinel;
    const before = sentinel.getStatus().eventsProcessed;
    await sentinel.start();
    await sentinel.auditFile(path.join(root, 'a.ts'));
    assert.equal(sentinel.getStatus().eventsProcessed, before + 1, 'Sentinel still watches and judges');
    sentinel.stop();
  }

  const ragDir = () => path.join(root, '.failsafe', 'rag');
  /** All bytes of the store, whichever of SQLite and JSONL this host uses. */
  const stored = () => (fs.existsSync(ragDir())
    ? fs.readdirSync(ragDir()).map((f) => fs.readFileSync(path.join(ragDir(), f), 'latin1')).join('') : '');

  test('S1 stores by default', async () => {
    assert.equal(configManager().getConfig().sentinel.ragEnabled, true);
    await observeOnce();
    assert.match(stored(), /PRIVATE_CONTENT/);
  });

  test('S2 the VS Code setting false stores nothing, also with the sentinel.yaml FailSafe creates', async () => {
    settings['sentinel.ragEnabled'] = false;
    const manager = configManager();
    await manager.ensureDirectoryStructure();
    assert.ok(fs.existsSync(manager.getSentinelConfigPath()));
    await observeOnce(createDaemon(manager));
    assert.equal(fs.existsSync(ragDir()), false, 'no store is created');
  });

  test('S3 sentinel.yaml false stores nothing', async () => {
    writeYaml(false);
    await observeOnce();
    assert.equal(fs.existsSync(ragDir()), false, 'no store is created');
  });

  test('S4 sentinel.yaml wins over the VS Code setting, in both directions', async () => {
    settings['sentinel.ragEnabled'] = true;
    writeYaml(false);
    await observeOnce();
    assert.equal(fs.existsSync(ragDir()), false);
    settings['sentinel.ragEnabled'] = false;
    writeYaml(true);
    await observeOnce();
    assert.match(stored(), /PRIVATE_CONTENT/);
  });

  test('S5 a change counts when the same Sentinel is stopped and resumed, and what was stored before stays', async () => {
    const sentinel = createDaemon();
    await observeOnce(sentinel);
    const before = stored();
    assert.ok(before.includes('PRIVATE_CONTENT'));
    settings['sentinel.ragEnabled'] = false;
    await observeOnce(sentinel);
    assert.ok(stored() === before, 'nothing added and nothing removed');
    settings['sentinel.ragEnabled'] = true;
    await observeOnce(sentinel);
    assert.ok(stored() !== before, 'stores again after the next resume');
  });

  test('S6 a sentinel.yaml value that is not true or false leaves the decision to the VS Code setting', async () => {
    for (const value of ['no', 'off', '"false"', '"true"', '0', '1', '[]', '']) {
      writeYaml(value);
      settings = { 'sentinel.ragEnabled': false };
      await observeOnce();
      assert.equal(fs.existsSync(ragDir()), false, `ragEnabled: ${value} stored events over the user's false`);
      settings = {};
      assert.equal(configManager().getConfig().sentinel.ragEnabled, true, `ragEnabled: ${value} without a setting is the default`);
    }
  });
});
