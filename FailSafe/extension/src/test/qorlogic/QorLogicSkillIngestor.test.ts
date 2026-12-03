import { strict as assert } from 'assert';
import { createHash } from 'crypto';
import * as fs from 'fs';
import * as path from 'path';
import * as os from 'os';
import type { InstallerRun, InstallerRunResult, OutputChannelLike } from '../../qorlogic/qorRunTypes';
import {
  QorLogicSkillIngestor,
  type QorLogicHost,
} from '../../qorlogic/QorLogicSkillIngestor';
import type { EmbeddedSpawner } from '../../qorlogic/embeddedRun';
import { allowGate, fakeSpawner, variantRuntime } from './fakeEmbeddedSpawner';

/** #463 PR-2 (LD2, LD15): the activation's spawner, over a runtime whose variant manifests list the files these tests install. */
function spawnerOf(run: InstallerRun, opts: { unavailable?: boolean } = {}): EmbeddedSpawner {
  return fakeSpawner(run, { ...opts, runtime: variantRuntime(`${tmpDir}-rt`, ['skills/qor-audit/SKILL.md', 'skills/log-decision.md', 'agents/agent-architect.md']) }).spawner;
}
const ALLOW = () => allowGate; // LD14: the all-ALLOW fifth argument

interface RecordedRun {
  cmd: string;
  args: string[];
  cwd?: string;
  env?: Record<string, string | undefined>;
  timeoutMs: number;
}

function makeRun(
  responder: (call: RecordedRun) => InstallerRunResult,
): { run: InstallerRun; calls: RecordedRun[] } {
  const calls: RecordedRun[] = [];
  const run: InstallerRun = async (cmd, args, options) => {
    const call = { cmd, args: [...args], cwd: options.cwd, env: options.env, timeoutMs: options.timeoutMs };
    calls.push(call);
    return responder(call);
  };
  return { run, calls };
}

function ok(stdout = ''): InstallerRunResult {
  return { stdout, stderr: '', code: 0, timedOut: false };
}
function fail(stderr = 'install failed'): InstallerRunResult {
  return { stdout: '', stderr, code: 1, timedOut: false };
}

const sinkChannel: OutputChannelLike = { appendLine: () => undefined };

let tmpDir: string;
function withTmpDir(): string {
  return tmpDir;
}

function ensureSkillDir(host: QorLogicHost, skillName: string, ws: string): string {
  const subdir = host === 'gemini' ? 'commands' : 'skills';
  const skillDir = path.join(ws, `.${host}`, subdir, skillName);
  fs.mkdirSync(skillDir, { recursive: true });
  fs.writeFileSync(path.join(skillDir, 'SKILL.md'), '# Stub');
  return skillDir;
}

/**
 * Simulate `qorlogic install` writing the install record file. The CLI
 * creates `<base>/.qorlogic-installed.json` containing `{ files: [...] }`.
 * Our ingestor invokes the CLI via subprocess (mocked here); after a
 * successful return, it reads the record to determine what landed where.
 */
function fakeInstallRecord(host: string, base: string, files: string[]): void {
  const baseDir = path.join(withTmpDir(), `.${host}`);
  fs.mkdirSync(baseDir, { recursive: true });
  const entries = files.map((rel) => {
    const file = path.join(baseDir, rel);
    const bytes = Buffer.from(`# ${rel}\n`);
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, bytes);
    return { path: file, sha256: createHash('sha256').update(bytes).digest('hex') };
  });
  fs.writeFileSync(path.join(baseDir, '.qorlogic-installed.json'),
    JSON.stringify({ files: entries }), 'utf-8');
}

suite('QorLogicSkillIngestor: command dispatch', function () {
  this.timeout(10000);
  setup(() => { tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'ingestor-')); });
  teardown(() => { for (const d of [tmpDir, `${tmpDir}-rt`]) { try { fs.rmSync(d, { recursive: true, force: true }); } catch { /* */ } } });

  test('#463: empty or unknown host input refuses before any spawn or backup', async () => {
    const { run, calls } = makeRun(() => ok());
    const ingestor = new QorLogicSkillIngestor(withTmpDir(), spawnerOf(run), async () => undefined, sinkChannel, ALLOW);
    for (const hosts of [[], ['__proto__'], ['claude', 'claude']] as QorLogicHost[][]) {
      const result = await ingestor.ingest({ hosts, scope: 'repo' });
      assert.equal(result.ok, false);
      assert.deepEqual(result.installedHosts, []);
    }
    const direct = await ingestor.installHost('__proto__' as QorLogicHost, 'repo');
    assert.equal(direct.ok, false);
    if (!direct.ok) assert.equal(direct.error, 'host-selection-unsupported');
    assert.equal(calls.length, 0);
  });

  test('#463: explicit subset and [] refuse direct installHost with zero spawns', async () => {
    const { run, calls } = makeRun(() => ok());
    const ingestor = new QorLogicSkillIngestor(withTmpDir(), spawnerOf(run), async () => undefined, sinkChannel, ALLOW);
    for (const selection of [['qor-audit'], []]) {
      const result = await ingestor.installHost('claude', 'repo', selection);
      assert.equal(result.ok, false);
      if (!result.ok) {
        assert.match(result.error, /selective-skill-install-unsupported/);
        assert.equal(result.command, '');
      }
    }
    assert.equal(calls.length, 0, 'neither version probes nor installs may run');
  });

  test('#463: direct single-host positive stdout but no receipt is a failure', async () => {
    const { run, calls } = makeRun(() => ok('Installed 1 files to claude\n'));
    const ingestor = new QorLogicSkillIngestor(withTmpDir(), spawnerOf(run), async () => undefined, sinkChannel, ALLOW);
    const outcome = await ingestor.installHost('claude', 'repo');
    assert.equal(outcome.ok, false);
    if (!outcome.ok) assert.equal(outcome.error, 'install-receipt-missing');
    assert.equal(calls.length, 1, 'CLI ran once but did not create a receipt');
  });

  test('#463: direct host stale receipt with no positive CLI output is refused', async () => {
    fakeInstallRecord('claude', '.claude', ['skills/qor-audit/SKILL.md']);
    const { run, calls } = makeRun(() => ok(''));
    const ingestor = new QorLogicSkillIngestor(withTmpDir(), spawnerOf(run), async () => undefined, sinkChannel, ALLOW);
    const out = await ingestor.installHost('claude', 'repo');
    assert.equal(out.ok, false);
    if (!out.ok) assert.equal(out.error, 'install-confirmation-missing-or-invalid');
    assert.equal(calls.length, 1);
  });

  test('#463: direct host confirmed file count must match hashed receipt', async () => {
    fakeInstallRecord('claude', '.claude', ['skills/qor-audit/SKILL.md']);
    const { run, calls } = makeRun(() => ok('Installed 2 files to claude\n'));
    const ingestor = new QorLogicSkillIngestor(withTmpDir(), spawnerOf(run), async () => undefined, sinkChannel, ALLOW);
    const out = await ingestor.installHost('claude', 'repo');
    assert.equal(out.ok, false);
    if (!out.ok) assert.equal(out.error, 'install-output-receipt-count-mismatch');
    assert.equal(calls.length, 1);
  });

  test('#463: direct global-scope request cannot run the CLI or inspect credentials', async () => {
    const { run, calls } = makeRun(() => ok());
    const ingestor = new QorLogicSkillIngestor(withTmpDir(), spawnerOf(run), async () => undefined, sinkChannel, ALLOW);
    const outcome = await ingestor.installHost('claude', 'global');
    assert.equal(outcome.ok, false);
    if (!outcome.ok) assert.equal(outcome.error, 'global-scope-receipt-unverified');
    assert.equal(calls.length, 0);
  });

  test('invokes <embedded python> -I -B -X utf8 -m qor.cli install --host claude --scope repo', async () => {
    const { run, calls } = makeRun(() => ok());
    const spawner = spawnerOf(run);
    const ingestor = new QorLogicSkillIngestor(withTmpDir(), spawner, async () => undefined, sinkChannel, ALLOW);

    await ingestor.ingest({ hosts: ['claude'], scope: 'repo' });

    assert.equal(calls.length, 1);
    assert.equal(calls[0].cmd, spawner.runtime!.command);
    assert.deepEqual(calls[0].args, ['-I', '-B', '-X', 'utf8', '-m', 'qor.cli', 'install', '--host', 'claude', '--scope', 'repo']);
  });

  test('runs both hosts sequentially', async () => {
    const { run, calls } = makeRun(() => ok());
    const ingestor = new QorLogicSkillIngestor(withTmpDir(), spawnerOf(run), async () => undefined, sinkChannel, ALLOW);

    await ingestor.ingest({ hosts: ['claude', 'codex'], scope: 'repo' });

    assert.equal(calls.length, 2);
    assert.deepEqual(calls.map((c) => c.args[c.args.indexOf('--host') + 1]), ['claude', 'codex']);
  });

  test('per-host failure does not abort siblings', async () => {
    const { run } = makeRun((call) => {
      if (call.args.includes('claude')) return fail('claude broke');
      return ok('Installed 1 files to codex\n');
    });
    const ingestor = new QorLogicSkillIngestor(withTmpDir(), spawnerOf(run), async () => undefined, sinkChannel, ALLOW);

    const result = await ingestor.ingest({ hosts: ['claude', 'codex'], scope: 'repo' });

    assert.deepEqual(result.installedHosts, []);
    assert.equal(result.failures.length, 2);
    assert.equal(result.failures[0].host, 'claude');
    assert.match(result.failures[0].error, /claude broke/);
    assert.deepEqual(result.failures[1], { host: 'codex', error: 'install-receipt-missing' });
    assert.equal(result.ok, false);
  });

  test('passes QORLOGIC_PROJECT_DIR env and cwd=workspaceRoot', async () => {
    const { run, calls } = makeRun(() => ok());
    const ingestor = new QorLogicSkillIngestor(withTmpDir(), spawnerOf(run), async () => undefined, sinkChannel, ALLOW);

    await ingestor.ingest({ hosts: ['claude'], scope: 'repo' });

    assert.equal(calls[0].cwd, withTmpDir());
    assert.equal(calls[0].env?.QORLOGIC_PROJECT_DIR, withTmpDir());
  });

  test('honors scope=global', async () => {
    const { run, calls } = makeRun(() => ok());
    const ingestor = new QorLogicSkillIngestor(withTmpDir(), spawnerOf(run), async () => undefined, sinkChannel, ALLOW);

    const out = await ingestor.ingest({ hosts: ['claude'], scope: 'global' });
    assert.equal(out.ok, false);
    assert.equal(out.failures[0].error, 'global-scope-receipt-unverified');
    assert.equal(calls.length, 0, 'unverified global scope must not run Python');
  });
});

suite('QorLogicSkillIngestor: install record (canonical truth)', function () {
  this.timeout(10000);
  setup(() => { tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'ingestor-')); });
  teardown(() => { for (const d of [tmpDir, `${tmpDir}-rt`]) { try { fs.rmSync(d, { recursive: true, force: true }); } catch { /* */ } } });


  test('reports skillCount + destinations from the install record after successful CLI run', async () => {
    fakeInstallRecord('claude', '.claude', ['skills/qor-audit/SKILL.md', 'skills/log-decision.md', 'agents/agent-architect.md']);
    const { run } = makeRun(() => ok('Installed 3 files to claude\n'));
    const ingestor = new QorLogicSkillIngestor(withTmpDir(), spawnerOf(run), async () => undefined, sinkChannel, ALLOW);

    const result = await ingestor.ingest({ hosts: ['claude'], scope: 'repo' });

    assert.equal(result.ok, true);
    assert.equal(result.skillCount, 3);
    assert.deepEqual(result.installedHosts, ['claude']);
    assert.equal(result.hostStatuses.length, 1);
    assert.equal(result.hostStatuses[0].host, 'claude');
    assert.equal(result.hostStatuses[0].fileCount, 3);
    // Destinations include both skills/ and agents/ parent directories.
    const dests = result.hostStatuses[0].destinations.join(' ');
    assert.match(dests, /skills/);
    assert.match(dests, /agents/);
  });

  test('#463: stale valid receipt cannot substitute for a new install confirmation', async () => {
    fakeInstallRecord('claude', '.claude', ['skills/qor-audit/SKILL.md']);
    const { run } = makeRun(() => ok(''));
    const ingestor = new QorLogicSkillIngestor(withTmpDir(), spawnerOf(run), async () => undefined, sinkChannel, ALLOW);
    const result = await ingestor.ingest({ hosts: ['claude'], scope: 'repo' });
    assert.equal(result.ok, false);
    assert.deepEqual(result.installedHosts, []);
    assert.deepEqual(result.failures, [{ host: 'claude', error: 'install-confirmation-missing-or-invalid' }]);
  });

  test('#463: reported host write count must equal verified receipt count', async () => {
    fakeInstallRecord('claude', '.claude', ['skills/qor-audit/SKILL.md']);
    const { run } = makeRun(() => ok('Installed 2 files to claude\n'));
    const ingestor = new QorLogicSkillIngestor(withTmpDir(), spawnerOf(run), async () => undefined, sinkChannel, ALLOW);
    const result = await ingestor.ingest({ hosts: ['claude'], scope: 'repo' });
    assert.equal(result.ok, false);
    assert.deepEqual(result.installedHosts, []);
    assert.deepEqual(result.failures, [{ host: 'claude', error: 'install-output-receipt-count-mismatch' }]);
  });

  test('does NOT write SOURCE.yml anywhere after install (no provenance pollution)', async () => {
    const ws = withTmpDir();
    // Pre-existing user skill dir under .claude/skills/ (not from qor-logic).
    fs.mkdirSync(path.join(ws, '.claude', 'skills', 'user-custom-skill'), { recursive: true });
    fs.writeFileSync(path.join(ws, '.claude', 'skills', 'user-custom-skill', 'SKILL.md'), '# user-owned');
    fakeInstallRecord('claude', '.claude', ['skills/qor-audit/SKILL.md']);
    const { run } = makeRun(() => ok('Installed 1 files to claude\n'));
    const ingestor = new QorLogicSkillIngestor(ws, spawnerOf(run), async () => undefined, sinkChannel, ALLOW);

    await ingestor.ingest({ hosts: ['claude'], scope: 'repo' });

    // Critical: must not pollute user-owned dirs with synthesized SOURCE.yml.
    assert.equal(
      fs.existsSync(path.join(ws, '.claude', 'skills', 'user-custom-skill', 'SOURCE.yml')),
      false,
      'must not write SOURCE.yml into user-owned skill directories',
    );
  });

  test('returns hostStatuses[].installed=false when install record is absent', async () => {
    // CLI reports a positive write but creates no receipt on disk.
    const { run } = makeRun(() => ok('Installed 1 files to claude\n'));
    const ingestor = new QorLogicSkillIngestor(withTmpDir(), spawnerOf(run), async () => undefined, sinkChannel, ALLOW);

    const result = await ingestor.ingest({ hosts: ['claude'], scope: 'repo' });

    assert.equal(result.ok, false, 'zero-exit without receipt is not an install');
    assert.deepEqual(result.hostStatuses, []);
    assert.deepEqual(result.installedHosts, []);
    assert.deepEqual(result.failures, [{ host: 'claude', error: 'install-receipt-missing' }]);
  });
});

suite('QorLogicSkillIngestor: rescan + prerequisites', function () {
  this.timeout(10000);
  setup(() => { tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'ingestor-')); });
  teardown(() => { for (const d of [tmpDir, `${tmpDir}-rt`]) { try { fs.rmSync(d, { recursive: true, force: true }); } catch { /* */ } } });

  test('calls rescan exactly once after all hosts complete', async () => {
    const { run } = makeRun(() => ok());
    let rescanCount = 0;
    const ingestor = new QorLogicSkillIngestor(withTmpDir(), spawnerOf(run), async () => { rescanCount += 1; }, sinkChannel, ALLOW);

    await ingestor.ingest({ hosts: ['claude', 'codex'], scope: 'repo' });

    assert.equal(rescanCount, 1);
  });

  test('rescan is called even when all hosts fail', async () => {
    const { run } = makeRun(() => fail());
    let rescanCount = 0;
    const ingestor = new QorLogicSkillIngestor(withTmpDir(), spawnerOf(run), async () => { rescanCount += 1; }, sinkChannel, ALLOW);

    await ingestor.ingest({ hosts: ['claude'], scope: 'repo' });

    assert.equal(rescanCount, 1);
  });

  test('an unavailable embedded runtime never spawns, backs up or writes skills', async () => {
    const { run, calls } = makeRun(() => ok());
    const ingestor = new QorLogicSkillIngestor(withTmpDir(), spawnerOf(run, { unavailable: true }), async () => undefined, sinkChannel, ALLOW);
    const outcome = await ingestor.ingest({ hosts: ['claude', 'codex'], scope: 'repo' });
    assert.equal(outcome.ok, false);
    assert.deepEqual(outcome.failures.map((f) => f.error), [
      'embedded-runtime-unavailable:embedded-runtime-missing',
      'embedded-runtime-unavailable:embedded-runtime-missing',
    ]);
    const direct = await ingestor.installHost('claude', 'repo');
    assert.equal(direct.ok, false);
    if (!direct.ok) {
      assert.equal(direct.error, 'embedded-runtime-unavailable:embedded-runtime-missing');
      assert.equal(direct.command, '');
    }
    assert.equal(calls.length, 0);
    assert.equal(fs.existsSync(path.join(withTmpDir(), '.failsafe', 'backups')), false);
  });
});
