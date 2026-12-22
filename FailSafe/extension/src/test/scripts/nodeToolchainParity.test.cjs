/**
 * #592 (LD3): one Node toolchain declaration for local, CI and packaging.
 *
 *   N1 both .nvmrc files are equal and hold a major version only;
 *   N2 every workflow `node-version:` value and every `node:<n>-` image equals that major;
 *   N3 the real scripts/package-target.cjs accepts that major and refuses the one below.
 *
 * Runs standalone: node --test src/test/scripts/nodeToolchainParity.test.cjs
 */

'use strict';

const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

// src/test/scripts -> src/test -> src -> extension -> FailSafe -> repository root
const REPO = path.resolve(__dirname, '..', '..', '..', '..', '..');
const EXT = path.join(REPO, 'FailSafe', 'extension');
const SCRIPT = path.join(EXT, 'scripts', 'package-target.cjs');
const PRELOAD = path.join(__dirname, 'nodeVersionPreload.cjs');

function readNvmrc(rel) {
  return fs.readFileSync(path.join(REPO, rel), 'utf8').trim();
}

/** Every setup-node `node-version:` value (quotes stripped) and every node:<n>- image major. */
function workflowNodeDeclarations() {
  const dir = path.join(REPO, '.github', 'workflows');
  const versions = [];
  const images = [];
  for (const name of fs.readdirSync(dir).filter((f) => f.endsWith('.yml'))) {
    const text = fs.readFileSync(path.join(dir, name), 'utf8');
    for (const match of text.matchAll(/^\s*node-version:\s*(.+?)\s*$/gm)) {
      versions.push({ name, value: match[1].replace(/["']/g, '') });
    }
    for (const match of text.matchAll(/\bnode:(\d+)-/g)) images.push({ name, value: match[1] });
  }
  return { versions, images };
}

function runPackageTarget(nodeVersion) {
  const env = { ...process.env, FAILSAFE_TEST_NODE_VERSION: nodeVersion };
  const result = spawnSync(process.execPath, ['--require', PRELOAD, SCRIPT, 'no-such-target'], {
    cwd: EXT,
    env,
    encoding: 'utf8',
  });
  return { status: result.status, stderr: result.stderr };
}

describe('#592 Node toolchain parity', () => {
  it('N1: both .nvmrc files are equal and declare a major version only', () => {
    const rootNvmrc = readNvmrc('.nvmrc');
    const extNvmrc = readNvmrc(path.join('FailSafe', 'extension', '.nvmrc'));
    assert.equal(extNvmrc, rootNvmrc);
    assert.match(rootNvmrc, /^\d+$/);
  });

  it('N2: every workflow Node declaration equals the .nvmrc major', () => {
    const major = readNvmrc('.nvmrc');
    const { versions, images } = workflowNodeDeclarations();
    assert.ok(versions.length > 0, 'no node-version declaration found under .github/workflows');
    for (const entry of [...versions, ...images]) {
      assert.equal(entry.value, major, `${entry.name} declares Node ${entry.value}; .nvmrc declares ${major}`);
    }
  });

  it('N3: package-target.cjs accepts the .nvmrc major and refuses the major below it', () => {
    const major = Number(readNvmrc('.nvmrc').split('.')[0]);
    const accepted = runPackageTarget(`${major}.0.0`);
    assert.equal(accepted.status, 1, accepted.stderr);
    assert.ok(accepted.stderr.includes('usage:'), accepted.stderr);
    assert.ok(!accepted.stderr.includes('unsupported-packaging-node'), accepted.stderr);
    const below = `${major - 1}.99.99`;
    const refused = runPackageTarget(below);
    assert.equal(refused.status, 1, refused.stderr);
    assert.ok(refused.stderr.includes(`[FAIL] unsupported-packaging-node: ${below}`), refused.stderr);
    assert.ok(!refused.stderr.includes('usage:'), refused.stderr);
  });
});
