/**
 * #695 glob lane (plan-695-glob-bundled-minimatch, G1-G6): the declared, locked and installed glob
 * is a census-verified build (VERIFIED_GLOB) whose inlined code, and every production lock entry
 * of a queried package, is outside the ADVISORIES table (globVerified.cjs).
 *
 * G1-G5 are red on glob 14.0.6 (Phase 1) and turn green with glob 15.0.7 (Phase 2). G6 guards the
 * data and is green before and after.
 *
 * Reads package.json, package-lock.json and the installed node_modules/glob.
 * Runs standalone: node --test src/test/scripts/globInlinedMatcher.test.cjs
 */

'use strict';

const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const crypto = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');
const { QUERIED, VERIFIED_GLOB, compareVersions, affectedBy } = require('./globVerified.cjs');

// src/test/scripts -> src/test -> src -> extension
const EXT = path.resolve(__dirname, '..', '..', '..');
const GLOB_DIR = path.join(EXT, 'node_modules', 'glob');
const NESTED_GLOB = 'node_modules/glob/node_modules/';
// The package after the LAST node_modules/ segment, so a nested copy is named by itself.
const INLINED_RE = /^(?:.*\/)?node_modules\/((?:@[^/]+\/)?[^/]+)\//;

function readJson(file) {
  return JSON.parse(fs.readFileSync(file, 'utf8'));
}

function lockPackages() {
  return readJson(path.join(EXT, 'package-lock.json')).packages;
}

function sha256(file) {
  return crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex');
}

/** The package name of a lockfile key: the part after its last `node_modules/`. */
function lockName(key) {
  const at = key.lastIndexOf('node_modules/');
  return key.slice(at + 'node_modules/'.length);
}

/** The sorted set of `node_modules/<pkg>/` packages named by a source map's `sources`. */
function inlinedPackages(mapFile) {
  const names = new Set();
  for (const source of readJson(mapFile).sources) {
    const m = INLINED_RE.exec(source);
    if (m) names.add(m[1]);
  }
  return [...names].sort();
}

function lockedGlobVersion() {
  return lockPackages()['node_modules/glob'].version;
}

describe('#695 glob: declared, locked and installed glob (G1-G3)', () => {
  it('G1 package.json declares glob as a caret range with a floor >= 15.0.7', () => {
    const declared = readJson(path.join(EXT, 'package.json')).dependencies.glob;
    const m = /^\^(\d+\.\d+\.\d+)$/.exec(declared);
    assert.ok(m, `glob is declared as ${declared}, not a caret range`);
    assert.ok(compareVersions(m[1], '15.0.7') >= 0, `glob floor ${m[1]} is below 15.0.7`);
  });

  it('G2 the locked glob has a VERIFIED_GLOB row and no nested glob lock entry', () => {
    const locked = lockedGlobVersion();
    assert.ok(Object.hasOwn(VERIFIED_GLOB, locked), `locked glob ${locked} has no VERIFIED_GLOB row`);
    const nested = Object.keys(lockPackages()).filter((k) => k.startsWith(NESTED_GLOB));
    assert.deepEqual(nested, []);
  });

  it('G3 the installed glob equals the locked version and its row\'s esm and commonjs sha256', () => {
    const locked = lockedGlobVersion();
    const installed = readJson(path.join(GLOB_DIR, 'package.json')).version;
    assert.equal(installed, locked, 'installed glob differs from the lockfile');
    const esm = sha256(path.join(GLOB_DIR, 'dist', 'esm', 'index.min.js'));
    const cjs = sha256(path.join(GLOB_DIR, 'dist', 'commonjs', 'index.min.js'));
    const row = VERIFIED_GLOB[installed];
    assert.ok(row, `installed glob ${installed} (esm ${esm}, commonjs ${cjs}) has no VERIFIED_GLOB row`);
    assert.equal(esm, row.esm, 'dist/esm/index.min.js is not the census-verified build');
    assert.equal(cjs, row.commonjs, 'dist/commonjs/index.min.js is not the census-verified build');
  });
});

describe('#695 glob: inlined set and locked advisories (G4-G5)', () => {
  it('G4 the packages inlined by the installed esm and commonjs builds equal the row\'s set', () => {
    const installed = readJson(path.join(GLOB_DIR, 'package.json')).version;
    for (const flavor of ['esm', 'commonjs']) {
      const actual = inlinedPackages(path.join(GLOB_DIR, 'dist', flavor, 'index.min.js.map'));
      const row = VERIFIED_GLOB[installed];
      assert.ok(row, `installed glob ${installed} has no VERIFIED_GLOB row; ${flavor} inlines ${actual.join(', ')}`);
      assert.deepEqual(actual, [...row.inlined].sort(), `${flavor} inlined package set`);
    }
  });

  it('G5a the locked minimatch is >= 11.0.15', () => {
    const minimatch = lockPackages()['node_modules/minimatch'].version;
    assert.ok(compareVersions(minimatch, '11.0.15') >= 0, `locked minimatch ${minimatch} is below 11.0.15`);
  });

  it('G5b no production lock entry of a queried package is inside an advisory', () => {
    const hits = [];
    for (const [key, entry] of Object.entries(lockPackages())) {
      if (!key || entry.dev || !QUERIED.includes(lockName(key))) continue;
      const ids = affectedBy(lockName(key), entry.version);
      if (ids.length) hits.push(`${key}@${entry.version}: ${ids.join(', ')}`);
    }
    assert.deepEqual(hits, []);
  });
});

describe('#695 glob: VERIFIED_GLOB and ADVISORIES data guard (G6)', () => {
  it('G6a every verified glob and every census version is outside every advisory', () => {
    const hits = [];
    for (const [globVersion, row] of Object.entries(VERIFIED_GLOB)) {
      const pairs = [['glob', globVersion]];
      for (const [pkg, versions] of Object.entries(row.census)) pairs.push(...versions.map((v) => [pkg, v]));
      for (const [pkg, v] of pairs) {
        const ids = affectedBy(pkg, v);
        if (ids.length) hits.push(`${pkg}@${v}: ${ids.join(', ')}`);
      }
    }
    assert.deepEqual(hits, []);
  });

  it('G6b glob and every inlined package of every row were queried', () => {
    const named = ['glob'];
    for (const row of Object.values(VERIFIED_GLOB)) named.push(...row.inlined, ...Object.keys(row.census));
    assert.deepEqual(named.filter((pkg) => !QUERIED.includes(pkg)), []);
  });

  it('G6c known vulnerable versions map to exactly their advisories', () => {
    const probes = [
      ['minimatch', '11.0.5', ['GHSA-cf2h-pxjq-68xw', 'GHSA-c859-jr93-m5j4', 'GHSA-hqmv-qgp3-jx75', 'GHSA-49wm-jrhm-7jr8']],
      ['minimatch', '11.0.10', ['GHSA-2mvf-44v5-7m6v', 'GHSA-49wm-jrhm-7jr8', 'GHSA-x3pc-7mcg-p4r2']],
      ['minimatch', '11.0.0', ['GHSA-g3hv-75wg-m249', 'GHSA-cf2h-pxjq-68xw', 'GHSA-c859-jr93-m5j4']],
      ['minimatch', '11.0.1', ['GHSA-cf2h-pxjq-68xw', 'GHSA-c859-jr93-m5j4']],
      ['glob', '14.0.6', ['GHSA-ph72-6qx5-m2gq', 'GHSA-c2rc-mfgr-7g6v', 'GHSA-hp5p-9wvv-f553']],
      ['brace-expansion', '5.0.12', ['GHSA-6jwq-xf8q-xcwh']],
      ['brace-expansion', '5.1.6', []],
    ];
    for (const [pkg, version, expected] of probes) {
      assert.deepEqual(affectedBy(pkg, version).sort(), [...expected].sort(), `${pkg}@${version}`);
    }
  });
});
