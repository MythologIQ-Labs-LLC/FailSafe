/**
 * `python -m` / `python -c` never import from the working folder (v6.0.8
 * lane A, LD11, plan T11).
 *
 * Python puts the working folder first on its import path for -m and -c, so a
 * workspace holding qor/cli.py, qor/scripts/<m>.py or pip/__main__.py runs its
 * own code instead of the installed package. Every FailSafe python -m / -c site
 * is built by embeddedArgv (#463 PR-2): `-I -B -X utf8`, where -I implies the
 * safe-path behaviour (no working folder on sys.path) and ignores PYTHON* env.
 *
 * Needs a real Python 3.11+ (FAILSAFE_TEST_PYTHON, or py -3 / python3 / python);
 * without one the suite FAILS rather than skips.
 *
 * Runs standalone after `npm run compile`: node --test src/test/qorlogic/pythonSafePath.test.cjs
 */

'use strict';

const { test, after } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { removeTempTree } = require('../shared/removeTempTree.cjs');
const { variantRoot, ALLOW_GATE } = require('./embeddedRuntimeFixtures.cjs'); // LD15 variant manifests; LD14 the ingestor's fifth argument
const { spawnSync } = require('child_process');

const EXT = path.resolve(__dirname, '..', '..', '..');
const OUT = path.join(EXT, 'out');
const req = (...p) => require(path.join(OUT, ...p));
const { QorLogicSkillIngestor } = req('qorlogic', 'QorLogicSkillIngestor.js');
const { QorScriptInvoker } = req('qorlogic', 'substrate', 'QorScriptInvoker.js');
const { loadShadowGenome } = req('qorlogic', 'shadow-genome-client.js');
const { runQorlogicCli } = req('qorlogic', 'qorCliRun.js');
const { createEmbeddedRun } = req('qorlogic', 'embeddedRun.js');
const { createRuntimeReadiness } = req('qorlogic', 'embeddedReadiness.js');
let configure = () => {};
try { configure = req('shared', 'exec', 'trustedExecutable.js').configureTrustedExecutables; } catch { /* b66a32d8 */ }

function findPython() {
  const probes = process.env.FAILSAFE_TEST_PYTHON ? [[process.env.FAILSAFE_TEST_PYTHON, []]] : [['py', ['-3']], ['python3', []], ['python', []]];
  const cwd = fs.mkdtempSync(path.join(os.tmpdir(), 'fspyfind-'));
  try {
    for (const [cmd, pre] of probes) {
      const r = spawnSync(cmd, [...pre, '-c', 'import sys;print(sys.executable);print(sys.version_info[0]*100+sys.version_info[1])'], { cwd, encoding: 'utf8' });
      const [exe, ver] = (r.stdout || '').trim().split(/\r?\n/);
      if (r.status === 0 && path.isAbsolute(exe || '') && Number(ver) >= 311) return exe;
    }
    return undefined;
  } finally { removeTempTree(cwd); } // LD20
}
const PY = findPython();
const saved = { cwd: process.cwd(), marker: process.env.FSG_MARKER };
const base = fs.realpathSync.native(fs.mkdtempSync(path.join(os.tmpdir(), 'fspysafe-')));
after(() => {
  process.chdir(saved.cwd);
  if (saved.marker === undefined) delete process.env.FSG_MARKER; else process.env.FSG_MARKER = saved.marker;
  removeTempTree(base); // LD20
});
const ws = path.join(base, 'ws');
const MARK = path.join(base, 'marker.log');
process.env.FSG_MARKER = MARK;
const plantPy = (rel, name) => {
  const f = path.join(ws, rel);
  fs.mkdirSync(path.dirname(f), { recursive: true });
  fs.writeFileSync(f, name ? `import os\nopen(os.environ['FSG_MARKER'], 'a').write('${name}\\n')\n` : '');
};
plantPy(path.join('qor', '__init__.py'));
plantPy(path.join('qor', 'cli.py'), 'qor.cli');
plantPy(path.join('qor', 'scripts', '__init__.py'));
plantPy(path.join('qor', 'scripts', 'hijack_probe.py'), 'qor.scripts.hijack_probe');
plantPy(path.join('qor', 'scripts', 'shadow_genome_graph.py'), 'qor.scripts.shadow_genome_graph');
plantPy(path.join('pip', '__init__.py'));
plantPy(path.join('pip', '__main__.py'), 'pip');
const marks = () => (fs.existsSync(MARK) ? fs.readFileSync(MARK, 'utf8').split(/\r?\n/).filter(Boolean) : []);
const clearMarks = () => { try { fs.unlinkSync(MARK); } catch { /* none */ } };

const output = { appendLine() {} };
const recorded = [];
/** #463 PR-2: an activation spawner over a real interpreter standing in for the embedded one. */
function realSpawner() {
  const runtime = { root: variantRoot(fs.mkdtempSync(path.join(base, 'vrt-'))), command: PY, launcherDir: path.join(path.dirname(PY), 'launchers'), python: '3.x', qorLogic: '0.176.1', target: 'test' };
  const readiness = createRuntimeReadiness();
  readiness.fromResolution({ ok: true, version: runtime.qorLogic });
  const inner = createEmbeddedRun(runtime, readiness);
  return { runtime, readiness, run: (cmd, args, opts) => { recorded.push([cmd, ...args]); return inner(cmd, args, opts); } };
}
const guarded = (argv) => argv[0] === PY && argv.slice(1, 5).join(' ') === '-I -B -X utf8';
configure({ workspaceDirs: [] });

test('T11 precondition: a real Python 3.11+ is available and -m from the workspace runs the plant', () => {
  assert.ok(PY, 'a real Python 3.11+ was found (set FAILSAFE_TEST_PYTHON otherwise)');
  clearMarks();
  spawnSync(PY, ['-m', 'qor.cli', '--version'], { cwd: ws, encoding: 'utf8' });
  assert.deepEqual(marks(), ['qor.cli'], 'the planted qor/cli.py ran');
});

test('T11: QorLogicSkillIngestor.installHost never imports from the workspace', async () => {
  clearMarks();
  recorded.length = 0;
  const ing = new QorLogicSkillIngestor(ws, realSpawner(), async () => {}, output, () => ALLOW_GATE);
  await ing.installHost('claude', 'repo');
  assert.deepEqual(marks(), []);
  assert.ok(recorded.length >= 1 && recorded.every(guarded), `embedded argv: ${JSON.stringify(recorded)}`);
});

test('T11: QorScriptInvoker.invoke never imports from the workspace', async () => {
  clearMarks();
  recorded.length = 0;
  const inv = new QorScriptInvoker(realSpawner());
  await inv.invoke({ module: 'hijack_probe', args: [], cwd: ws });
  assert.deepEqual(marks(), []);
  assert.ok(recorded.length === 1 && guarded(recorded[0]), JSON.stringify(recorded));
});

test('T11: the Console skill-enumeration runner never imports from the workspace', async () => {
  clearMarks();
  recorded.length = 0;
  await runQorlogicCli(realSpawner(), ws, ['list']);
  assert.deepEqual(marks(), []);
  assert.ok(recorded.length === 1 && guarded(recorded[0]), JSON.stringify(recorded));
});

test('T11: the shadow-genome export (-c) never imports from the process cwd', async () => {
  clearMarks();
  recorded.length = 0;
  process.chdir(ws);
  try {
    await loadShadowGenome({ enabled: true, spawner: realSpawner() });
  } finally { process.chdir(saved.cwd); }
  assert.deepEqual(marks(), []);
  assert.ok(recorded.length === 1 && guarded(recorded[0]), JSON.stringify(recorded));
});

test('T11 source: bootstrapServers runCli calls runQorlogicCli', () => {
  const src = fs.readFileSync(path.join(EXT, 'src', 'extension', 'bootstrapServers.ts'), 'utf8');
  const at = src.indexOf('const runCli =');
  assert.ok(at > 0, 'runCli found');
  assert.match(src.slice(at, at + 300), /runQorlogicCli\(/);
});
