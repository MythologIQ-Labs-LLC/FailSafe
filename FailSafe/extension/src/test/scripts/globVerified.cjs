/**
 * #695 glob lane (plan-695-glob-bundled-minimatch, LD3 and LD4): the census-verified glob builds and
 * the advisory table that the glob tests (globInlinedMatcher.test.cjs, globBundle.test.cjs) check
 * the lockfile, the installed glob and the shipped bundle against.
 *
 * glob ships a self-contained minified build that esbuild copies into dist/extension/main.js, so
 * the code that ships is glob's own inlined copy of minimatch, brace-expansion, balanced-match,
 * path-scurry and @isaacs/nonrecursive-glob-match, not the lockfile's entries. `npm audit` reads only
 * the lockfile and cannot see it.
 *
 * VERIFIED_GLOB, keyed by glob version: the sha256 of dist/esm/index.min.js and
 * dist/commonjs/index.min.js, the inlined package set (source-map `node_modules/<pkg>/` prefixes),
 * and, per inlined package, every published version whose files are byte-equal to the inlined
 * ones (census on freshly packed tarballs). A glob update without a new row fails G2, G3 and B4.
 *
 * ADVISORIES: every advisory listed by the maintainer repository
 * (`gh api repos/<owner>/<repo>/security-advisories`) and by the global database
 * (`gh api -X GET advisories -f ecosystem=npm -f affects=<pkg>`) for every package in QUERIED, as
 * of QUERIED_ON. A record in both sources is one row: range = union, severity = the higher one.
 * A segment is [introduced (inclusive), upper, upperInclusive]; '0.0.0' means no lower bound.
 *
 * Plain data and pure functions; no I/O.
 */

'use strict';

const QUERIED_ON = '2026-12-22';

const QUERIED = Object.freeze([
  'glob', 'minimatch', '@isaacs/nonrecursive-glob-match', 'brace-expansion', 'balanced-match',
  'path-scurry', 'lru-cache', 'minipass',
]);

const VERIFIED_GLOB = Object.freeze({
  '15.0.7': {
    esm: 'e3493811b65b96a31dc2157523b1252beca477f5b4388d25cc54639cce29b3a8',
    commonjs: '2a860ac14b89f9646edae7dedb0b73f1a171ca485cb09c12534491017c486305',
    inlined: ['minimatch', '@isaacs/nonrecursive-glob-match', 'brace-expansion', 'balanced-match', 'path-scurry'],
    census: {
      minimatch: ['11.0.14', '11.0.15', '11.0.16'],
      '@isaacs/nonrecursive-glob-match': ['1.1.4'],
      'brace-expansion': ['5.1.2'],
      // Judge observation O3 (audit #1174): the inlined file is byte-equal to 4.0.2, 4.0.3 and 4.0.4.
      'balanced-match': ['4.0.2', '4.0.3', '4.0.4'],
      'path-scurry': ['4.1.2'],
    },
  },
});

const X = false; // upper bound exclusive
const I = true; // upper bound inclusive

/** minimatch < 3.x.y; 4.x < b4; ...; 10.x < b10 (the pre-11 major-line advisories). */
function oldMinimatch(b1, b4, b5, b6, b7, b8, b9, b10) {
  return [['0.0.0', b1, X], ['4.0.0', b4, X], ['5.0.0', b5, X], ['6.0.0', b6, X],
    ['7.0.0', b7, X], ['8.0.0', b8, X], ['9.0.0', b9, X], ['10.0.0', b10, X]];
}

/** brace-expansion < 1.x.y; 2.x < b2; 3.x < b3; then the 4.0.0 onwards segment as given. */
function oldBrace(b1, b2, b3, last) {
  return [['0.0.0', b1, X], ['2.0.0', b2, X], ['3.0.0', b3, X], last];
}

function row(pkg, ghsa, severity, source, segments) {
  return Object.freeze({ pkg, ghsa, severity, source, segments });
}

const ADVISORIES = Object.freeze([
  row('minimatch', 'GHSA-cf2h-pxjq-68xw', 'high', 'global+repo', [['11.0.0', '11.0.6', I]]),
  row('minimatch', 'GHSA-c859-jr93-m5j4', 'medium', 'global+repo', [['7.4.0', '11.0.7', I]]),
  row('minimatch', 'GHSA-hqmv-qgp3-jx75', 'medium', 'global+repo', [['11.0.3', '11.0.7', I]]),
  row('minimatch', 'GHSA-49wm-jrhm-7jr8', 'low', 'repo', [['11.0.3', '11.0.11', I]]),
  row('minimatch', 'GHSA-3924-r96c-gp9w', 'low', 'global+repo', [['11.0.6', '11.0.9', I]]),
  row('minimatch', 'GHSA-2mvf-44v5-7m6v', 'low', 'repo', [['11.0.6', '11.0.10', I]]),
  row('minimatch', 'GHSA-x3pc-7mcg-p4r2', 'medium', 'repo', [['11.0.8', '11.0.14', X]]),
  row('minimatch', 'GHSA-g3hv-75wg-m249', 'medium', 'global+repo', [['7.0.0', '11.0.1', X]]),
  row('minimatch', 'GHSA-3ppc-4f35-3m26', 'high', 'global+repo',
    oldMinimatch('3.1.3', '4.2.4', '5.1.7', '6.2.1', '7.4.7', '8.0.5', '9.0.6', '10.2.1')),
  row('minimatch', 'GHSA-23c5-xmqv-rm74', 'high', 'global+repo',
    oldMinimatch('3.1.4', '4.2.5', '5.1.8', '6.2.2', '7.4.8', '8.0.6', '9.0.7', '10.2.3')),
  row('minimatch', 'GHSA-7r86-cg39-jmmj', 'high', 'global+repo',
    oldMinimatch('3.1.3', '4.2.5', '5.1.8', '6.2.2', '7.4.8', '8.0.6', '9.0.7', '10.2.3')),
  row('minimatch', 'GHSA-f8q6-p94x-37v3', 'high', 'global', [['0.0.0', '3.0.5', X]]),
  row('minimatch', 'GHSA-hxm2-r34f-qmc5', 'high', 'global', [['0.0.0', '3.0.2', X]]),
  row('glob', 'GHSA-ph72-6qx5-m2gq', 'low', 'repo', [['10.4.0', '15.0.4', I]]),
  row('glob', 'GHSA-c2rc-mfgr-7g6v', 'low', 'repo', [['14.0.0', '14.0.9', X], ['15.0.0', '15.0.3', X]]),
  row('glob', 'GHSA-hp5p-9wvv-f553', 'low', 'repo', [['14.0.6', '14.0.8', X], ['15.0.0', '15.0.1', X]]),
  row('glob', 'GHSA-c6wh-w8c3-cv3g', 'medium', 'global+repo', [['0.0.0', '14.0.5', I]]),
  row('glob', 'GHSA-qxr8-q827-836c', 'medium', 'global+repo', [['13.0.5', '14.0.5', I]]),
  row('glob', 'GHSA-3g3m-2fjr-6pw4', 'medium', 'global+repo', [['9.0.0', '14.0.1', I]]),
  row('glob', 'GHSA-5j98-mcp5-4vw2', 'high', 'global+repo', [['10.2.0', '10.5.0', X], ['11.0.0', '11.1.0', X]]),
  row('brace-expansion', 'GHSA-6jwq-xf8q-xcwh', 'high', 'repo', oldBrace('1.1.22', '2.1.8', '3.0.10', ['4.0.0', '5.0.13', X])),
  row('brace-expansion', 'GHSA-q2hr-2g5m-vwhr', 'medium', 'global+repo', oldBrace('1.1.21', '2.1.7', '3.0.9', ['4.0.0', '5.0.12', X])),
  row('brace-expansion', 'GHSA-qhr7-859c-m2p7', 'high', 'global+repo', oldBrace('1.1.20', '2.1.6', '3.0.8', ['4.0.0', '5.0.11', X])),
  row('brace-expansion', 'GHSA-6j4f-fj2g-mc7p', 'high', 'global+repo', oldBrace('1.1.19', '2.1.5', '3.0.7', ['4.0.0', '5.0.10', X])),
  row('brace-expansion', 'GHSA-rgw5-rvv9-x895', 'high', 'global+repo', oldBrace('1.1.18', '2.1.4', '3.0.6', ['4.0.0', '5.0.9', X])),
  row('brace-expansion', 'GHSA-mh99-v99m-4gvg', 'high', 'global+repo', oldBrace('1.1.17', '2.1.3', '3.0.3', ['4.0.0', '5.0.7', I])),
  row('brace-expansion', 'GHSA-3jxr-9vmj-r5cp', 'high', 'global+repo',
    [['0.0.0', '1.1.16', X], ['2.0.0', '2.1.2', X], ['3.0.0', '5.0.7', X]]),
  row('brace-expansion', 'GHSA-jxxr-4gwj-5jf2', 'medium', 'global+repo', [['5.0.0', '5.0.6', X]]),
  row('brace-expansion', 'GHSA-f886-m6hf-6m8v', 'medium', 'global+repo', oldBrace('1.1.13', '2.0.3', '3.0.2', ['4.0.0', '5.0.5', X])),
  row('brace-expansion', 'GHSA-v6h2-p8h4-qcjw', 'low', 'global',
    [['1.0.0', '1.1.11', I], ['2.0.0', '2.0.1', I], ['3.0.0', '3.0.0', I], ['4.0.0', '4.0.0', I]]),
  row('brace-expansion', 'GHSA-832h-xg76-4gv6', 'high', 'global', [['0.0.0', '1.1.7', X]]),
  row('path-scurry', 'GHSA-86h8-372j-hxmj', 'low', 'repo', [['0.0.0', '3.0.1', I]]),
  row('@isaacs/nonrecursive-glob-match', 'GHSA-5r2g-5pfx-4x5m', 'medium', 'repo', [['0.0.0', '1.1.4', X]]),
]);

function parseVersion(v) {
  const m = /^(\d+)\.(\d+)\.(\d+)$/.exec(String(v));
  if (!m) throw new Error(`not an x.y.z version: ${v}`);
  return [Number(m[1]), Number(m[2]), Number(m[3])];
}

/** Negative, zero or positive as `a` is below, equal to or above `b` (x.y.z only). */
function compareVersions(a, b) {
  const x = parseVersion(a);
  const y = parseVersion(b);
  for (let i = 0; i < 3; i += 1) {
    if (x[i] !== y[i]) return x[i] - y[i];
  }
  return 0;
}

function inSegment(version, [introduced, upper, upperInclusive]) {
  const top = compareVersions(version, upper);
  return compareVersions(version, introduced) >= 0 && (upperInclusive ? top <= 0 : top < 0);
}

/** The GHSA ids in ADVISORIES whose ranges contain `pkg@version`, in table order. */
function affectedBy(pkg, version) {
  return ADVISORIES
    .filter((a) => a.pkg === pkg && a.segments.some((s) => inSegment(version, s)))
    .map((a) => a.ghsa);
}

/** Every esbuild module marker (`// node_modules/...` comment line) of a bundle, in order, duplicates kept. */
function bundleMarkers(text) {
  return [...String(text).matchAll(/^\/\/ (\S*node_modules\/\S+)$/gm)].map((m) => m[1]);
}

module.exports = {
  QUERIED_ON, QUERIED, VERIFIED_GLOB, ADVISORIES, compareVersions, affectedBy, bundleMarkers,
};
