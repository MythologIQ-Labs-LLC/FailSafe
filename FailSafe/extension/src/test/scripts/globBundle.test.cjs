/**
 * #695 glob lane (plan-695-glob-bundled-minimatch, B1-B4): the shipped bundle inlines exactly one
 * glob copy, the installed glob's import entry, and that copy is a census-verified build
 * (VERIFIED_GLOB in globVerified.cjs). No production dependency brings a separately bundled
 * minimatch, path-scurry, brace-expansion, balanced-match, nonrecursive-glob-match, minipass or
 * lru-cache, and the ACP proxy bundle carries no glob.
 *
 * B1-B3 guard the bundle shape and are green before and after the glob upgrade. B4 is red on a
 * glob 14.0.6 build (Phase 1) and turns green on a glob 15.0.7 build (Phase 2).
 *
 * Reads dist/extension/main.js and dist/acp-proxy.js; run `npm run bundle` first (CI's pretest
 * builds them). A missing bundle fails, it does not skip.
 *
 * Runs standalone: node --test src/test/scripts/globBundle.test.cjs
 */

'use strict';

const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const crypto = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');
const { VERIFIED_GLOB, bundleMarkers } = require('./globVerified.cjs');

// src/test/scripts -> src/test -> src -> extension
const EXT = path.resolve(__dirname, '..', '..', '..');
const MAIN = path.join(EXT, 'dist', 'extension', 'main.js');
const ACP_PROXY = path.join(EXT, 'dist', 'acp-proxy.js');
const GLOB_DIR = path.join(EXT, 'node_modules', 'glob');
const GLOB_MARKER = /(^|\/)node_modules\/glob\//;
const STACK_MARKER =
  /(^|\/)node_modules\/(minimatch|path-scurry|brace-expansion|balanced-match|@isaacs\/nonrecursive-glob-match|minipass|lru-cache)\//;

function markersOf(bundle) {
  assert.ok(fs.existsSync(bundle), `no bundle at ${bundle}: run npm run bundle first`);
  return bundleMarkers(fs.readFileSync(bundle, 'utf8'));
}

function installedGlob() {
  return JSON.parse(fs.readFileSync(path.join(GLOB_DIR, 'package.json'), 'utf8'));
}

/** `node_modules/glob/` + the installed glob's exports["."].import.default without its leading `./`. */
function expectedGlobMarker() {
  const entry = installedGlob().exports['.'].import.default;
  return `node_modules/glob/${entry.replace(/^\.\//, '')}`;
}

describe('#695 glob: shipped bundle (B1-B4)', () => {
  it('B1 main.js inlines exactly one glob module, the installed import entry', () => {
    const globMarkers = markersOf(MAIN).filter((m) => GLOB_MARKER.test(m));
    assert.deepEqual(globMarkers, [expectedGlobMarker()]);
  });

  it('B2 main.js bundles no separate copy of a package glob inlines, at any depth', () => {
    const stack = markersOf(MAIN).filter((m) => STACK_MARKER.test(m));
    assert.deepEqual(stack, []);
  });

  it('B3 acp-proxy.js bundles no glob', () => {
    const globMarkers = markersOf(ACP_PROXY).filter((m) => GLOB_MARKER.test(m));
    assert.deepEqual(globMarkers, []);
  });

  it('B4 the inlined glob file is the census-verified esm build of the installed version', () => {
    const globMarkers = markersOf(MAIN).filter((m) => GLOB_MARKER.test(m));
    assert.equal(globMarkers.length, 1, `glob modules in main.js: ${globMarkers.join(', ')}`);
    const marker = globMarkers[0];
    const actual = crypto.createHash('sha256').update(fs.readFileSync(path.join(EXT, marker))).digest('hex');
    const version = installedGlob().version;
    const row = VERIFIED_GLOB[version];
    assert.ok(row, `installed glob ${version} (${marker} sha256 ${actual}) has no VERIFIED_GLOB row`);
    assert.equal(actual, row.esm, `${marker} is not the census-verified glob ${version} esm build`);
  });
});
