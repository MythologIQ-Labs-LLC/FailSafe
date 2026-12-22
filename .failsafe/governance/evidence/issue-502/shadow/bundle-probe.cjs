// Run from FailSafe/extension: node ../../.failsafe/governance/evidence/issue-502/shadow/bundle-probe.cjs
const path = require('path');
const os = require('os');
const { spawnSync } = require('child_process');
const esbuild = require(path.resolve('node_modules/esbuild'));
const out = path.join(os.tmpdir(), 'fs-502-bundle-probe.cjs');
esbuild.buildSync({ entryPoints: [path.join(__dirname, 'bundle-probe-entry.ts')], outfile: out, bundle: true,
  format: 'cjs', platform: 'node', target: 'node20', sourcemap: false, external: ['vscode', 'better-sqlite3'], logLevel: 'warning' });
const r = spawnSync(process.execPath, [out], { encoding: 'utf8', env: { ...process.env, NODE_PATH: path.resolve('node_modules') } });
process.stdout.write((r.stdout || '').split('\n').filter((l) => /^(RESULT|STATUS)/.test(l)).join('\n') + '\n');
if (r.status !== 0) { process.stderr.write(r.stderr || ''); }
process.exit(r.status ?? 1);
