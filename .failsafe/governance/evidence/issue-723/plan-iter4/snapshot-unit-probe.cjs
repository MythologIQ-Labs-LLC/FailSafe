// Evidence for plan-723 iteration 4: call the compiled snapshotExactSelection (built from 215f8dd9)
// against a fixture superproject and report whether a submodule-local clean filter ran.
// usage: node snapshot-unit-probe.cjs <out/extension/governedCommitSelection.js> <superproject> <marker> <submodule file> <selection>...
const { spawnSync } = require('child_process');
const fs = require('fs');
const [, , modPath, superDir, marker, subFile, ...selections] = process.argv;
const { snapshotExactSelection } = require(modPath);
const git = async (args, cwd) => {
  const r = spawnSync('git', args, { cwd, encoding: 'utf8' });
  return { code: r.status ?? 1, stdout: r.stdout, stderr: r.stderr };
};
(async () => {
  for (const sel of selections) {
    fs.rmSync(marker, { force: true });
    const later = new Date(Date.now() + 5000);
    fs.utimesSync(subFile, later, later); // stat-dirty, same content: Git must re-read it
    const r = await snapshotExactSelection(git, superDir, [sel]);
    console.log(JSON.stringify(sel), 'marker=' + fs.existsSync(marker), JSON.stringify(r));
  }
})();
