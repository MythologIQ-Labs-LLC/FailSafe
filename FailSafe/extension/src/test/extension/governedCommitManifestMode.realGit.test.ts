// #723 Phase 5 (LD15, LD16): the approved mode before consent, over real Git and a PATH Git
// runner (never trustedGit, so the one-process platform override can reach both branches).
// M1 the cached-mode lookup runs no fsmonitor hook; M2 core.filemode false through the flow;
// M3 an unverifiable core.filemode refuses before hashing; M4 core.filemode true or unset
// through the flow. Disposable repositories only; no remote, token or network. No vscode import.
import { strict as assert } from 'assert';
import * as fs from 'fs';
import * as os from 'os';
import * as path from 'path';
import type { GitRunner } from '../../extension/governedCommit';
import { runGovernedCommitFlow } from '../../extension/governedCommitFlow';
import { snapshotExactSelection } from '../../extension/governedCommitSelection';
import { mustGit, runGit, runner, setupGitEnv, teardownGitEnv } from '../shared/publicationGitFixture';
import { recordingRunner, type RecordedCall } from '../shared/preConsentAllowlist';

const NOW = '2026-12-03T12:00:00.000Z';

function write(repo: string, rel: string, text: string): void {
  fs.mkdirSync(path.dirname(path.join(repo, rel)), { recursive: true });
  fs.writeFileSync(path.join(repo, rel), text);
}

/** A marker program Git can start through its shell; it records its argv and fails at once. */
function markerCommand(root: string, marker: string): string {
  const script = path.join(root, 'marker.cjs');
  fs.writeFileSync(script, `require('fs').appendFileSync(${JSON.stringify(marker)}, process.argv.slice(2).join(' ') + '\\n');\nprocess.exit(1);\n`);
  const quote = (p: string) => '"' + p.replace(/\\/g, '/') + '"';
  return `${quote(process.execPath)} ${quote(script)}`;
}

function makeRepo(root: string, name: string): string {
  const repo = path.join(root, name);
  fs.mkdirSync(repo);
  mustGit(repo, ['init', '-q', '-b', 'main']);
  mustGit(repo, ['config', 'commit.gpgsign', 'false']);
  mustGit(repo, ['config', 'core.autocrlf', 'false']);
  return repo;
}

/** Commits rel at index mode 100755 (the disk bit is not changed), then edits its content. */
function trackExecutable(repo: string, rel: string): void {
  write(repo, rel, 'echo base\n');
  mustGit(repo, ['add', '--', rel]);
  mustGit(repo, ['update-index', '--chmod=+x', '--', rel]);
  mustGit(repo, ['commit', '-qm', 'base']);
  write(repo, rel, 'echo edited content\n');
}

const hasFsmonitorPair = (args: string[]) =>
  args.some((token, index) => token === '-c' && args[index + 1] === 'core.fsmonitor=false');
const isFilemodeRead = (args: string[]) => args.includes('config') && args.includes('core.filemode');
const committedMode = (repo: string, rel: string) => runGit(repo, ['ls-tree', 'HEAD', '--', rel]).stdout.split(' ')[0];

async function flowYes(repo: string, rel: string) {
  let prompt = '';
  const result = await runGovernedCommitFlow('organize', [rel], ['edit ' + rel], {
    workspaceRoot: repo, git: runner, now: () => NOW, recordDeclined: async () => {},
    confirm: async message => { prompt = message; return true; },
  });
  return { result, prompt, committed: committedMode(repo, rel) };
}

suite('#723 approved mode before consent (real Git)', function () {
  this.timeout(60000);
  let root = '';
  suiteSetup(setupGitEnv);
  suiteTeardown(teardownGitEnv);
  setup(() => { root = fs.realpathSync.native(fs.mkdtempSync(path.join(os.tmpdir(), 'failsafe-723-mode-'))); });
  teardown(() => fs.rmSync(root, { recursive: true, force: true }));

  test('M1: with core.filemode false the cached-mode lookup runs under the guard and no fsmonitor hook runs', async () => {
    const repo = makeRepo(root, 'm1');
    trackExecutable(repo, 'docs/a.txt');
    mustGit(repo, ['config', 'core.filemode', 'false']);
    const marker = path.join(root, 'marker.txt');
    mustGit(repo, ['config', 'core.fsmonitor', markerCommand(root, marker) + ' fsmonitor']);
    const log: RecordedCall[] = [];
    const result = await snapshotExactSelection(recordingRunner(runner, log), repo, ['docs/']);
    assert.equal(fs.existsSync(marker), false, 'the pre-consent snapshot ran the configured fsmonitor hook');
    assert.equal(result.ok, true, JSON.stringify(result));
    if (!result.ok) return;
    assert.deepEqual(result.selection.files.map(file => [file.path, file.mode]), [['docs/a.txt', '100755']]);
    const lookups = log.filter(call => call.args.includes('ls-files') && call.args.includes('--stage'));
    assert.ok(lookups.length > 0, 'no cached-mode lookup was issued');
    assert.ok(lookups.every(call => hasFsmonitorPair(call.args)), lookups.map(call => call.args.join(' ')).join('; '));
  });

  test('M2: with core.filemode false a content edit of a tracked executable is approved and committed as 100755', async () => {
    const repo = makeRepo(root, 'm2');
    trackExecutable(repo, 'run.sh');
    mustGit(repo, ['config', 'core.filemode', 'false']);
    const blob12 = mustGit(repo, ['hash-object', '--no-filters', '--', 'run.sh']).slice(0, 12);
    const run = await flowYes(repo, 'run.sh');
    assert.ok(run.prompt.includes(`run.sh ( M, 100755, blob ${blob12})`), run.prompt);
    assert.equal(run.result.step, 'committed', JSON.stringify(run.result));
    assert.equal(run.committed, '100755');
  });

  test('M3: an unverifiable core.filemode refuses before any file is hashed; a real invalid value refuses earlier', async () => {
    const repo = makeRepo(root, 'm3');
    write(repo, 'a.txt', 'base\n');
    mustGit(repo, ['add', '--', 'a.txt']);
    mustGit(repo, ['commit', '-qm', 'base']);
    write(repo, 'a.txt', 'edited content\n');
    for (const answer of [{ code: 128, stdout: '', stderr: 'fatal' }, { code: 0, stdout: 'perhaps', stderr: '' }]) {
      const log: RecordedCall[] = [];
      const injecting: GitRunner = async (args, cwd) => isFilemodeRead(args) ? answer : runner(args, cwd);
      const result = await snapshotExactSelection(recordingRunner(injecting, log), repo, ['a.txt']);
      assert.equal(result.ok, false, `${answer.code}: ${JSON.stringify(result)}`);
      if (!result.ok) assert.match(result.warning, /Git file mode could not be verified/);
      assert.ok(log.some(call => isFilemodeRead(call.args)), 'the core.filemode read was not issued');
      const hashing = log.filter(call => call.args.includes('hash-object') || call.args.includes('--stage'));
      assert.deepEqual(hashing.map(call => call.args.join(' ')), [], 'a file was read around the refused filemode read');
    }
    fs.appendFileSync(path.join(repo, '.git', 'config'), '[core]\n\tfilemode = maybe\n');
    const invalid = await snapshotExactSelection(runner, repo, ['a.txt']);
    assert.equal(invalid.ok, false, JSON.stringify(invalid));
    if (!invalid.ok) assert.match(invalid.warning, /not a verified Git worktree/);
  });

  test('M4: with core.filemode true or unset the approved mode is the committed mode (100644 on Windows)', async () => {
    for (const setting of ['true', 'unset']) {
      const repo = makeRepo(root, 'm4-' + setting);
      trackExecutable(repo, 'run.sh');
      if (setting === 'unset') mustGit(repo, ['config', '--unset', 'core.filemode']);
      else mustGit(repo, ['config', 'core.filemode', setting]);
      const run = await flowYes(repo, 'run.sh');
      const approved = /run\.sh \( M, (100644|100755), blob [0-9a-f]{12}\)/.exec(run.prompt);
      assert.ok(approved, run.prompt);
      assert.equal(run.result.step, 'committed', `${setting}: ${JSON.stringify(run.result)}`);
      assert.equal(run.committed, approved[1], setting);
      if (process.platform === 'win32') assert.equal(run.committed, '100644', setting);
    }
  });

  test('M5: POSIX owner execute bit alone controls approved and committed modes for new and tracked files', async function () {
    if (process.platform === 'win32') { this.skip(); return; }
    const modes = [
      [0o644, '100644'], [0o645, '100644'], [0o654, '100644'], [0o655, '100644'],
      [0o744, '100755'], [0o745, '100755'], [0o754, '100755'], [0o755, '100755'],
    ] as const;
    for (const prior of ['new', 'tracked']) {
      for (const [diskMode, expected] of modes) {
        const label = prior + '-' + diskMode.toString(8);
        const repo = makeRepo(root, 'm5-' + label);
        mustGit(repo, ['config', 'core.filemode', 'true']);
        mustGit(repo, ['commit', '--allow-empty', '-qm', 'base']);
        if (prior === 'tracked') {
          write(repo, 'run.sh', 'base\n');
          mustGit(repo, ['add', '--', 'run.sh']);
          mustGit(repo, ['commit', '-qm', 'tracked']);
        }
        write(repo, 'run.sh', 'edited\n');
        fs.chmodSync(path.join(repo, 'run.sh'), diskMode);
        assert.equal(fs.statSync(path.join(repo, 'run.sh')).mode & 0o777, diskMode, label);
        const run = await flowYes(repo, 'run.sh');
        const state = prior === 'new' ? '??' : ' M';
        assert.ok(run.prompt.includes(`run.sh (${state}, ${expected}, blob `), label + ': ' + run.prompt);
        assert.equal(run.result.step, 'committed', label + ': ' + JSON.stringify(run.result));
        assert.equal(run.committed, expected, label);
      }
    }
  });

  test('M6: the approved mode follows the owner execute bit alone on every platform (reported permissions injected)', async () => {
    const repo = makeRepo(root, 'm6');
    mustGit(repo, ['config', 'core.filemode', 'true']);
    write(repo, 'run.sh', 'edited\n');
    const disk = path.join(repo, 'run.sh');
    // eslint-disable-next-line @typescript-eslint/no-var-requires
    const realFs = require('fs') as typeof fs;
    const original = realFs.lstatSync;
    const cases = [[0o645, '100644'], [0o654, '100644'], [0o655, '100644'], [0o744, '100755'], [0o700, '100755']] as const;
    try {
      for (const [permissions, expected] of cases) {
        (realFs as { lstatSync: unknown }).lstatSync = ((p: fs.PathLike, ...rest: unknown[]) => {
          const info = (original as (...a: unknown[]) => fs.Stats)(p, ...rest);
          if (path.resolve(String(p)) === disk) info.mode = (info.mode & ~0o777) | permissions;
          return info;
        }) as typeof fs.lstatSync;
        const result = await snapshotExactSelection(runner, repo, ['run.sh']);
        assert.equal(result.ok, true, JSON.stringify(result));
        if (result.ok) assert.deepEqual(result.selection.files.map(file => file.mode), [expected], permissions.toString(8));
      }
    } finally {
      (realFs as { lstatSync: unknown }).lstatSync = original;
    }
  });
});
