/**
 * #592 (LD4, FX950): scripts/package-target.cjs refuses a Node major below 22, or an
 * unreadable version, before it parses arguments or loads any local module, and is
 * transparent under Node 22 or later.
 *
 * Runs the real script as a child with nodeVersionPreload.cjs, which replaces
 * process.versions.node and reports relative module loads. The argument
 * `no-such-target` makes the normal path stop at its usage error, so nothing is
 * packaged in any case.
 *
 * Runs standalone: node --test src/test/scripts/packageTargetNodeGuard.test.cjs
 */

'use strict';

const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

// src/test/scripts -> src/test -> src -> extension
const EXT = path.resolve(__dirname, '..', '..', '..');
const SCRIPT = path.join(EXT, 'scripts', 'package-target.cjs');
const PRELOAD = path.join(__dirname, 'nodeVersionPreload.cjs');

/** Run package-target.cjs no-such-target; nodeVersion undefined keeps the real runtime. */
function runPackageTarget(nodeVersion) {
  const env = { ...process.env };
  delete env.FAILSAFE_TEST_NODE_VERSION;
  if (nodeVersion !== undefined) env.FAILSAFE_TEST_NODE_VERSION = nodeVersion;
  const result = spawnSync(process.execPath, ['--require', PRELOAD, SCRIPT, 'no-such-target'], {
    cwd: EXT,
    env,
    encoding: 'utf8',
  });
  return { status: result.status, stderr: result.stderr };
}

describe('#592 package-target.cjs Node guard', () => {
  it('G1: Node 18, 20 and 21 are refused before argument parsing and any local module load', () => {
    for (const version of ['18.20.8', '20.18.1', '21.7.3']) {
      const run = runPackageTarget(version);
      assert.equal(run.status, 1, `${version}: ${run.stderr}`);
      assert.ok(
        run.stderr.includes(`[FAIL] unsupported-packaging-node: ${version}; use Node 22 (see .nvmrc)`),
        `${version}: ${run.stderr}`,
      );
      assert.ok(!run.stderr.includes('usage:'), `${version} reached argument parsing: ${run.stderr}`);
      assert.ok(!run.stderr.includes('[preload] loaded'), `${version} loaded a local module: ${run.stderr}`);
    }
  });

  it('G2: an unreadable version is refused', () => {
    for (const version of ['', 'x', '22abc']) {
      const run = runPackageTarget(version);
      assert.equal(run.status, 1, `${JSON.stringify(version)}: ${run.stderr}`);
      assert.ok(run.stderr.includes('unsupported-packaging-node'), `${JSON.stringify(version)}: ${run.stderr}`);
    }
  });

  it('G3: Node 22 and later reach the normal path unchanged', () => {
    for (const version of ['22.0.0', '22.24.0', '24.19.0', '26.0.0']) {
      const run = runPackageTarget(version);
      assert.equal(run.status, 1, `${version}: ${run.stderr}`);
      assert.ok(run.stderr.includes('usage:'), `${version}: ${run.stderr}`);
      assert.ok(run.stderr.includes('[preload] loaded ./native-targets.cjs'), `${version}: ${run.stderr}`);
      assert.ok(!run.stderr.includes('unsupported-packaging-node'), `${version}: ${run.stderr}`);
    }
  });

  it('G4: the real runtime (Node 22 or later in every supported run) reaches the normal path', () => {
    const run = runPackageTarget(undefined);
    assert.equal(run.status, 1, run.stderr);
    assert.ok(run.stderr.includes('usage:'), run.stderr);
    assert.ok(!run.stderr.includes('unsupported-packaging-node'), run.stderr);
  });
});
