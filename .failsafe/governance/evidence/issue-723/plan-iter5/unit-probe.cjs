// Evidence for plan-723 iteration 5: drive the compiled d7877bbc units.
// usage: node unit-probe.cjs <out dir> <repo> <marker> <platform|native> <mode: snapshot|flow> <selection>...
const { spawnSync } = require('child_process');
const fs = require('fs');
const path = require('path');
const [, , outDir, repo, marker, platform, mode, ...selection] = process.argv;
const original = Object.getOwnPropertyDescriptor(process, 'platform');
if (platform !== 'native') Object.defineProperty(process, 'platform', { ...original, value: platform });
const { snapshotExactSelection } = require(path.join(outDir, 'extension', 'governedCommitSelection.js'));
const { runGovernedCommitFlow } = require(path.join(outDir, 'extension', 'governedCommitFlow.js'));
const git = async (args, cwd) => {
  const r = spawnSync('git', args, { cwd, encoding: 'utf8', windowsHide: true });
  return { code: r.status ?? 1, stdout: r.stdout, stderr: r.stderr };
};
(async () => {
  fs.rmSync(marker, { force: true });
  const branchBefore = spawnSync('git', ['symbolic-ref', '--short', 'HEAD'], { cwd: repo, encoding: 'utf8' }).stdout.trim();
  let result;
  if (mode === 'snapshot') result = await snapshotExactSelection(git, repo, selection);
  else result = await runGovernedCommitFlow('organize', selection, selection, {
    workspaceRoot: repo, git, confirm: async () => true, recordDeclined: async () => {}, now: () => '2026-12-03T12:00:00.000Z' });
  const branchAfter = spawnSync('git', ['symbolic-ref', '--short', 'HEAD'], { cwd: repo, encoding: 'utf8' }).stdout.trim();
  const staged = spawnSync('git', ['-c', 'core.fsmonitor=false', 'diff', '--cached', '--name-only'], { cwd: repo, encoding: 'utf8' }).stdout.trim();
  console.log(JSON.stringify({ platform: process.platform, mode, selection, marker: fs.existsSync(marker) ? fs.readFileSync(marker, 'utf8').trim().split('\n').map(l => l.split(' ')[0]) : [],
    result, branchBefore, branchAfter, staged }));
})();
