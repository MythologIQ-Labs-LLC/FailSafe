// usage: node advisory-ranges.cjs
// Plan iteration 2 prototype of the ADVISORIES table and its range function (V1).
// Selection rule: every advisory in the maintainer repository list AND every advisory in the
// global advisory database for glob and for each package that glob 14.0.6 (shipped) or
// glob 15.0.7 (target) inlines. Range = union of the two records; severity = the higher one.
// Segment: [introduced (inclusive), upper, upperInclusive]. '0.0.0' = no lower bound.
'use strict';

const X = false; // upper bound exclusive
const I = true; // upper bound inclusive
const OLD_MM = (b1, b4, b5, b6, b7, b8, b9, b10) => [['0.0.0', b1, X], ['4.0.0', b4, X], ['5.0.0', b5, X],
  ['6.0.0', b6, X], ['7.0.0', b7, X], ['8.0.0', b8, X], ['9.0.0', b9, X], ['10.0.0', b10, X]];
const OLD_BE = (b1, b2, b3, b5) => [['0.0.0', b1, X], ['2.0.0', b2, X], ['3.0.0', b3, X], ['4.0.0', b5, X]];

// [package, ghsa, severity, source, segments]
const ADVISORIES = [
  ['minimatch', 'GHSA-3ppc-4f35-3m26', 'high', 'global+repo', OLD_MM('3.1.3', '4.2.4', '5.1.7', '6.2.1', '7.4.7', '8.0.5', '9.0.6', '10.2.1')],
  ['minimatch', 'GHSA-23c5-xmqv-rm74', 'high', 'global+repo', OLD_MM('3.1.4', '4.2.5', '5.1.8', '6.2.2', '7.4.8', '8.0.6', '9.0.7', '10.2.3')],
  ['minimatch', 'GHSA-7r86-cg39-jmmj', 'high', 'global+repo', OLD_MM('3.1.3', '4.2.5', '5.1.8', '6.2.2', '7.4.8', '8.0.6', '9.0.7', '10.2.3')],
  ['minimatch', 'GHSA-g3hv-75wg-m249', 'medium', 'global+repo', [['7.0.0', '11.0.1', X]]],
  ['minimatch', 'GHSA-cf2h-pxjq-68xw', 'high', 'global+repo', [['11.0.0', '11.0.6', I]]],
  ['minimatch', 'GHSA-c859-jr93-m5j4', 'medium', 'global+repo', [['7.4.0', '11.0.7', I]]],
  ['minimatch', 'GHSA-hqmv-qgp3-jx75', 'medium', 'global+repo', [['11.0.3', '11.0.7', I]]],
  ['minimatch', 'GHSA-3924-r96c-gp9w', 'low', 'global+repo', [['11.0.6', '11.0.9', I]]],
  ['minimatch', 'GHSA-2mvf-44v5-7m6v', 'low', 'repo', [['11.0.6', '11.0.10', I]]],
  ['minimatch', 'GHSA-49wm-jrhm-7jr8', 'low', 'repo', [['11.0.3', '11.0.11', I]]],
  ['minimatch', 'GHSA-x3pc-7mcg-p4r2', 'medium', 'repo', [['11.0.8', '11.0.14', X]]],
  ['minimatch', 'GHSA-f8q6-p94x-37v3', 'high', 'global', [['0.0.0', '3.0.5', X]]],
  ['minimatch', 'GHSA-hxm2-r34f-qmc5', 'high', 'global', [['0.0.0', '3.0.2', X]]],
  ['glob', 'GHSA-ph72-6qx5-m2gq', 'low', 'repo', [['10.4.0', '15.0.4', I]]],
  ['glob', 'GHSA-c2rc-mfgr-7g6v', 'low', 'repo', [['14.0.0', '14.0.9', X], ['15.0.0', '15.0.3', X]]],
  ['glob', 'GHSA-hp5p-9wvv-f553', 'low', 'repo', [['14.0.6', '14.0.8', X], ['15.0.0', '15.0.1', X]]],
  ['glob', 'GHSA-c6wh-w8c3-cv3g', 'medium', 'global+repo', [['0.0.0', '14.0.5', I]]],
  ['glob', 'GHSA-qxr8-q827-836c', 'medium', 'global+repo', [['13.0.5', '14.0.5', I]]],
  ['glob', 'GHSA-3g3m-2fjr-6pw4', 'medium', 'global+repo', [['9.0.0', '14.0.1', I]]],
  ['glob', 'GHSA-5j98-mcp5-4vw2', 'high', 'global+repo', [['10.2.0', '10.5.0', X], ['11.0.0', '11.1.0', X]]],
  ['brace-expansion', 'GHSA-6jwq-xf8q-xcwh', 'high', 'repo', OLD_BE('1.1.22', '2.1.8', '3.0.10', '5.0.13')],
  ['brace-expansion', 'GHSA-q2hr-2g5m-vwhr', 'medium', 'global+repo', OLD_BE('1.1.21', '2.1.7', '3.0.9', '5.0.12')],
  ['brace-expansion', 'GHSA-qhr7-859c-m2p7', 'high', 'global+repo', OLD_BE('1.1.20', '2.1.6', '3.0.8', '5.0.11')],
  ['brace-expansion', 'GHSA-6j4f-fj2g-mc7p', 'high', 'global+repo', OLD_BE('1.1.19', '2.1.5', '3.0.7', '5.0.10')],
  ['brace-expansion', 'GHSA-rgw5-rvv9-x895', 'high', 'global+repo', OLD_BE('1.1.18', '2.1.4', '3.0.6', '5.0.9')],
  ['brace-expansion', 'GHSA-mh99-v99m-4gvg', 'high', 'global+repo', OLD_BE('1.1.17', '2.1.3', '3.0.3', '5.0.8')],
  ['brace-expansion', 'GHSA-3jxr-9vmj-r5cp', 'high', 'global+repo', [['0.0.0', '1.1.16', X], ['2.0.0', '2.1.2', X], ['3.0.0', '5.0.7', X]]],
  ['brace-expansion', 'GHSA-jxxr-4gwj-5jf2', 'medium', 'global+repo', [['5.0.0', '5.0.6', X]]],
  ['brace-expansion', 'GHSA-f886-m6hf-6m8v', 'medium', 'global+repo', [['0.0.0', '1.1.13', X], ['2.0.0', '2.0.3', X], ['3.0.0', '3.0.2', X], ['4.0.0', '5.0.5', X]]],
  ['brace-expansion', 'GHSA-v6h2-p8h4-qcjw', 'low', 'global', [['1.0.0', '1.1.11', I], ['2.0.0', '2.0.1', I], ['3.0.0', '3.0.0', I], ['4.0.0', '4.0.0', I]]],
  ['brace-expansion', 'GHSA-832h-xg76-4gv6', 'high', 'global', [['0.0.0', '1.1.7', X]]],
  ['path-scurry', 'GHSA-86h8-372j-hxmj', 'low', 'repo', [['0.0.0', '3.0.1', I]]],
  ['@isaacs/nonrecursive-glob-match', 'GHSA-5r2g-5pfx-4x5m', 'medium', 'repo', [['0.0.0', '1.1.4', X]]],
];
const QUERIED = ['glob', 'minimatch', '@isaacs/nonrecursive-glob-match', 'brace-expansion', 'balanced-match',
  'path-scurry', 'lru-cache', 'minipass'];

function cmp(a, b) {
  const x = a.split('.').map(Number);
  const y = b.split('.').map(Number);
  for (let i = 0; i < 3; i += 1) if (x[i] !== y[i]) return x[i] - y[i];
  return 0;
}

function inside(version, [lo, hi, incl]) {
  const top = cmp(version, hi);
  return cmp(version, lo) >= 0 && (incl ? top <= 0 : top < 0);
}

function affectedBy(pkg, version) {
  return ADVISORIES.filter(([p, , , , segs]) => p === pkg && segs.some((s) => inside(version, s))).map((a) => a[1]);
}

const CASES = [
  ['shipped glob 14.0.6 itself', 'glob', '14.0.6'],
  ['shipped inlined minimatch', 'minimatch', '11.0.5'],
  ['shipped inlined nonrecursive-glob-match', '@isaacs/nonrecursive-glob-match', '1.1.0'],
  ['shipped inlined brace-expansion', 'brace-expansion', '5.0.12'],
  ['shipped inlined path-scurry', 'path-scurry', '3.0.0'],
  ['target glob 15.0.7 itself', 'glob', '15.0.7'],
  ['target inlined minimatch (low)', 'minimatch', '11.0.14'],
  ['target inlined minimatch (lock)', 'minimatch', '11.0.15'],
  ['target inlined minimatch (high)', 'minimatch', '11.0.16'],
  ['target inlined nonrecursive-glob-match', '@isaacs/nonrecursive-glob-match', '1.1.4'],
  ['target inlined brace-expansion', 'brace-expansion', '5.1.2'],
  ['target inlined balanced-match', 'balanced-match', '4.0.4'],
  ['target inlined path-scurry', 'path-scurry', '4.1.2'],
  ['target lock nested brace-expansion', 'brace-expansion', '5.1.6'],
  ['lock minimatch on main 63bbd5cf (#756)', 'minimatch', '11.0.10'],
  ['probe boundary', 'minimatch', '11.0.0'],
  ['probe boundary', 'minimatch', '11.0.1'],
];

console.log(`ADVISORIES: ${ADVISORIES.length} records over ${new Set(ADVISORIES.map((a) => a[0])).size} packages; queried: ${QUERIED.join(', ')}`);
for (const [label, pkg, version] of CASES) {
  const hits = affectedBy(pkg, version);
  console.log(`${label}: ${pkg}@${version} -> ${hits.length ? hits.join(', ') : 'none'}`);
}
