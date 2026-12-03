// Real-Git pre-consent discovery for the governed Organize/Initialize offer
// (#719 local Windows qualification D1-D5). Disposable repositories only; no
// remote, no token, no network.
import { strict as assert } from 'assert';
import * as fs from 'fs';
import * as os from 'os';
import * as path from 'path';
import { spawnSync } from 'child_process';
import * as crypto from 'crypto';
import { defaultGitRunner, statusPaths } from '../../extension/governedCommit';
import { snapshotExactSelection } from '../../extension/governedCommitSelection';
import { runGovernedCommitFlow } from '../../extension/governedCommitFlow';

function git(cwd: string, ...args: string[]): string {
  const r = spawnSync('git', args, { cwd, encoding: 'utf8', windowsHide: true });
  assert.equal(r.status, 0, r.stderr || args.join(' '));
  return r.stdout.trim();
}
const write = (dir: string, rel: string, text: string): void => {
  fs.mkdirSync(path.dirname(path.join(dir, rel)), { recursive: true });
  fs.writeFileSync(path.join(dir, rel), text);
};
const sha = (file: string): string => crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex');

/** A marker program Git can run through its shell on every platform. */
function markerCommand(root: string, marker: string): string {
  const script = path.join(root, 'marker.cjs');
  fs.writeFileSync(script, [
    "const fs = require('fs');",
    `fs.appendFileSync(${JSON.stringify(marker)}, process.argv.slice(2).join(' ') + '\\n');`,
    // Only a clean filter echoes its input; fsmonitor and process markers exit at
    // once, so a hook that does run fails visibly instead of waiting on Git.
    "if (process.argv[2] !== 'clean') process.exit(1);",
    "process.stdin.on('data', d => process.stdout.write(d));",
    "process.stdin.on('end', () => process.exit(0));",
  ].join('\n'));
  const q = (p: string) => '"' + p.replace(/\\/g, '/') + '"';
  return `${q(process.execPath)} ${q(script)}`;
}

/** Restores a racy tracked entry: same size, newer mtime than the index, so status must read content. */
function makeRacy(repo: string, rel: string, sameSizeText: string): void {
  fs.writeFileSync(path.join(repo, rel), sameSizeText);
  const old = new Date(Date.now() - 3600e3);
  fs.utimesSync(path.join(repo, '.git', 'index'), old, old);
  const now = new Date();
  fs.utimesSync(path.join(repo, rel), now, now);
}

// #723 LD14: submodule vendor/sub with a moved gitlink and a clean driver defined only in its own
// config. Returns dirty(), which gives vendor/sub/a.txt a newer mtime so a status inside it re-reads it.
function addSubmoduleWithLocalFilter(root: string, repo: string, marker: string): () => void {
  const src = path.join(root, 'subsrc');
  const sub = path.join(repo, 'vendor', 'sub');
  const ident = (dir: string) => [['user.name', 'FailSafe test'], ['user.email', 'fixture@failsafe.invalid'],
    ['commit.gpgsign', 'false'], ['core.autocrlf', 'false']].forEach(([k, v]) => git(dir, 'config', k, v));
  git(root, 'init', '-q', '-b', 'main', 'subsrc');
  ident(src);
  write(src, 'a.txt', 'a\n');
  write(src, '.gitattributes', 'a.txt filter=mark\n');
  git(src, 'add', '-A');
  git(src, 'commit', '-qm', 'submodule base');
  git(repo, '-c', 'protocol.file.allow=always', 'submodule', 'add', '-q', src.replace(/\\/g, '/'), 'vendor/sub');
  git(repo, 'commit', '-qm', 'add submodule');
  ident(sub);
  git(sub, 'commit', '-q', '--allow-empty', '-m', 'move the gitlink');
  git(sub, 'config', 'filter.mark.clean', markerCommand(root, marker) + ' clean');
  const dirty = () => { const f = path.join(sub, 'a.txt'), t = new Date(fs.statSync(f).mtimeMs + 60e3); fs.utimesSync(f, t, t); };
  dirty();
  return dirty;
}

function offerDeps(repo: string, prompts: string[], answer: boolean) {
  return {
    workspaceRoot: repo, git: defaultGitRunner,
    confirm: async (m: string) => { prompts.push(m); return answer; },
    recordDeclined: async () => {}, now: () => '2026-11-18T12:00:00.000Z',
  };
}

suite('#719 D1-D5 pre-consent discovery, real Git', () => {
  let root = '';
  let repo = '';
  setup(() => {
    root = fs.realpathSync.native(fs.mkdtempSync(path.join(os.tmpdir(), 'failsafe-discovery-')));
    repo = path.join(root, 'r');
    fs.mkdirSync(repo);
    git(repo, 'init', '-q', '-b', 'main');
    git(repo, 'config', 'user.name', 'FailSafe test');
    git(repo, 'config', 'user.email', 'fixture@failsafe.invalid');
    git(repo, 'config', 'commit.gpgsign', 'false');
    git(repo, 'config', 'core.autocrlf', 'false');
    write(repo, 'README.md', 'base\n');
    git(repo, 'add', '-A');
    git(repo, 'commit', '-qm', 'base');
  });
  teardown(() => fs.rmSync(root, { recursive: true, force: true }));

  test('D1: change discovery runs no fsmonitor hook, clean filter or process filter, and never rewrites the index', async () => {
    const marker = path.join(root, 'marker.txt');
    const cmd = markerCommand(root, marker);
    write(repo, '.gitattributes', 'docs/* filter=mark\n');
    write(repo, 'docs/t.txt', 'orig\n');
    git(repo, 'add', '-A');
    git(repo, 'commit', '-qm', 'filtered');
    git(repo, 'config', 'core.fsmonitor', cmd + ' fsmonitor');
    git(repo, 'config', 'filter.mark.clean', cmd + ' clean');
    git(repo, 'config', 'filter.mark.required', 'true');
    for (const variant of ['clean', 'process']) {
      if (variant === 'process') {
        git(repo, 'config', '--unset', 'filter.mark.clean');
        git(repo, 'config', 'filter.mark.process', cmd + ' process');
      }
      makeRacy(repo, 'docs/t.txt', 'orxg\n');
      fs.rmSync(marker, { force: true });
      const index = sha(path.join(repo, '.git', 'index'));
      const paths = await statusPaths(defaultGitRunner, repo);
      assert.deepEqual(paths, ['docs/t.txt'], variant);
      assert.equal(fs.existsSync(marker) ? fs.readFileSync(marker, 'utf8') : '', '', `no program ran (${variant})`);
      assert.equal(sha(path.join(repo, '.git', 'index')), index, `index unchanged (${variant})`);
    }
  });

  test('D1: the directory manifest snapshot runs no filter and never rewrites the index', async () => {
    const marker = path.join(root, 'marker.txt');
    write(repo, '.gitattributes', 'docs/* filter=mark\n');
    write(repo, 'docs/t.txt', 'orig\n');
    git(repo, 'add', '-A');
    git(repo, 'commit', '-qm', 'filtered');
    git(repo, 'config', 'filter.mark.clean', markerCommand(root, marker) + ' clean');
    makeRacy(repo, 'docs/t.txt', 'orxg\n');
    write(repo, 'docs/new.txt', 'n\n');
    const index = sha(path.join(repo, '.git', 'index'));
    const snap = await snapshotExactSelection(defaultGitRunner, repo, ['docs/']);
    assert.equal(snap.ok, true, JSON.stringify(snap));
    assert.equal(fs.existsSync(marker), false, 'no clean filter before consent');
    assert.equal(sha(path.join(repo, '.git', 'index')), index, 'index unchanged before consent');
  });

  test('D2: a non-ASCII top-level filename is reported unquoted and committed after approval', async () => {
    const before = await statusPaths(defaultGitRunner, repo);
    write(repo, 'café.md', 'x\n');
    const changed = (await statusPaths(defaultGitRunner, repo)).filter(p => !before.includes(p));
    assert.deepEqual(changed, ['café.md']);
    const prompts: string[] = [];
    const r = await runGovernedCommitFlow('organize', changed, changed, offerDeps(repo, prompts, true));
    assert.match(prompts[0], /café\.md/);
    assert.equal(r.step, 'committed', JSON.stringify(r));
    assert.equal(git(repo, '-c', 'core.quotepath=false', 'show', '--format=', '--name-only', 'HEAD'), 'café.md');
  });

  test('D3: a nested workspace reports workspace-relative paths and commits its own new file', async () => {
    write(repo, 'sub/keep.txt', 'k\n');
    write(repo, 'outside.txt', 'o\n');
    git(repo, 'add', '-A');
    git(repo, 'commit', '-qm', 'nested');
    const ws = path.join(repo, 'sub');
    const before = await statusPaths(defaultGitRunner, ws);
    write(ws, 'new.txt', 'n\n');
    write(repo, 'outside.txt', 'changed outside the workspace\n');
    const changed = (await statusPaths(defaultGitRunner, ws)).filter(p => !before.includes(p));
    assert.deepEqual(changed, ['new.txt'], 'only the workspace file, relative to the workspace');
    const r = await runGovernedCommitFlow('organize', changed, changed, offerDeps(ws, [], true));
    assert.equal(r.step, 'committed', JSON.stringify(r));
    assert.equal(git(repo, 'show', '--format=', '--name-only', 'HEAD'), 'sub/new.txt');
  });

  test('D4: an action change outside a nested workspace never commits the operator\'s same-named file', async () => {
    write(repo, 'config.json', '{"root":1}\n');
    write(repo, 'sub/config.json', '{"sub":1}\n');
    git(repo, 'add', '-A');
    git(repo, 'commit', '-qm', 'configs');
    const ws = path.join(repo, 'sub');
    write(ws, 'config.json', '{"sub":"OPERATOR UNCOMMITTED WORK"}\n');
    const before = await statusPaths(defaultGitRunner, ws);
    write(repo, 'config.json', '{"root":"ACTION CHANGE"}\n');
    const changed = (await statusPaths(defaultGitRunner, ws)).filter(p => !before.includes(p));
    assert.deepEqual(changed, []);
    const head = git(repo, 'rev-parse', 'HEAD');
    const r = await runGovernedCommitFlow('organize', changed, changed, offerDeps(ws, [], true));
    assert.equal(r.step, 'noop');
    assert.equal(git(repo, 'rev-parse', 'HEAD'), head);
    assert.match(fs.readFileSync(path.join(ws, 'config.json'), 'utf8'), /OPERATOR UNCOMMITTED WORK/);
  });

  // #723 LD8: a file-only selection names each file with its state, mode and raw blob id before consent,
  // and nothing else follows the list.
  test('D5: a file-only selection still shows the exact files before consent', async () => {
    write(repo, 'a.md', 'a\n');
    write(repo, 'b.md', 'b\n');
    const prompts: string[] = [];
    const r = await runGovernedCommitFlow('organize', ['a.md', 'b.md'], ['a', 'b'], offerDeps(repo, prompts, true));
    const line = (f: string) => ` • ${f} (??, 100644, blob ${git(repo, 'hash-object', '--no-filters', f).slice(0, 12)})`;
    assert.ok(prompts[0].endsWith(`Exact changed files to commit (2):\n${line('a.md')}\n${line('b.md')}`), prompts[0]);
    assert.equal(r.step, 'committed', JSON.stringify(r));
    assert.equal(git(repo, 'show', '--format=', '--name-only', 'HEAD'), 'a.md\nb.md');
  });

  // #723 LD14: the pre-consent manifest never enters a submodule; a gitlink is excluded, never offered.
  test('D6: a directory containing a submodule lists only its own new file and runs no submodule filter', async () => {
    const marker = path.join(root, 'marker.txt');
    const dirty = addSubmoduleWithLocalFilter(root, repo, marker);
    const own = spawnSync('git', ['config', '--name-only', '--get-regexp', '^filter\\.mark\\.'], { cwd: repo });
    assert.equal(own.status, 1, 'precondition: the driver exists only in the submodule');
    const unguarded = spawnSync('git', ['--no-optional-locks', '-c', 'core.fsmonitor=false', 'status', '--porcelain=v1',
      '-z', '--untracked-files=all', '--', ':(literal)vendor/'], { cwd: repo, encoding: 'utf8' });
    assert.equal(unguarded.stdout, ' M vendor/sub\0', 'precondition: the moved gitlink is reported');
    assert.ok(fs.existsSync(marker), 'precondition: the status without the flag runs the submodule filter');
    fs.rmSync(marker);
    write(repo, 'vendor/new.txt', 'n\n');
    const index = sha(path.join(repo, '.git', 'index'));
    for (const selector of ['vendor', 'vendor/']) {
      dirty();
      const snap = await snapshotExactSelection(defaultGitRunner, repo, [selector]);
      assert.equal(fs.existsSync(marker), false, `no submodule filter before consent (${selector})`);
      assert.equal(snap.ok, true, JSON.stringify(snap));
      const files = snap.ok ? snap.selection.files.map(f => [f.path, f.state]) : [];
      assert.deepEqual(files, [['vendor/new.txt', '??']], selector);
      assert.equal(sha(path.join(repo, '.git', 'index')), index, `index unchanged (${selector})`);
    }
  });

  test('D7: selecting the submodule refuses before the prompt; its parent directory offers only the new file', async () => {
    const marker = path.join(root, 'marker.txt');
    const dirty = addSubmoduleWithLocalFilter(root, repo, marker);
    const head = git(repo, 'rev-parse', 'HEAD');
    const gitlink = git(repo, 'ls-files', '--stage', '--', 'vendor/sub');
    const prompts: string[] = [];
    const r = await runGovernedCommitFlow('organize', ['vendor/sub'], ['vendor/sub'], offerDeps(repo, prompts, true));
    assert.equal(fs.existsSync(marker), false, 'no submodule filter before consent');
    assert.equal(r.step, 'noop', JSON.stringify(r));
    assert.match((r as { warning?: string }).warning ?? '', /no verifiable changed files/);
    assert.equal(prompts.length, 0, 'confirm is never called');
    assert.equal(git(repo, 'rev-parse', 'HEAD'), head);
    assert.equal(git(repo, 'ls-files', '--stage', '--', 'vendor/sub'), gitlink);
    write(repo, 'vendor/new.txt', 'n\n');
    dirty();
    const declined = await runGovernedCommitFlow('organize', ['vendor'], ['vendor'], offerDeps(repo, prompts, false));
    assert.equal(fs.existsSync(marker), false, 'no submodule filter before the parent prompt');
    assert.equal(declined.step, 'declined', JSON.stringify(declined));
    const blob = git(repo, 'hash-object', '--no-filters', 'vendor/new.txt').slice(0, 12);
    const fileLines = prompts[0].split('\n').filter(l => l.startsWith(' \u2022 '));
    assert.deepEqual(fileLines, [` \u2022 vendor/new.txt (??, 100644, blob ${blob})`]);
    assert.equal(prompts[0].split('\n').some(l => l.includes('vendor/sub')), false, 'no gitlink line');
  });
});
