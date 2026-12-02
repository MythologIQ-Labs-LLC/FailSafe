/**
 * #463 PR-2 T2.11: the packaged verifier and PR-1's build-time verifier agree
 * (same accept/reject and the same first failing path) on every T2.2 fixture.
 */
'use strict';

const { test, after } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const { makeRuntime, EXT } = require('./embeddedRuntimeFixtures.cjs');
const { removeTempTree } = require('../shared/removeTempTree.cjs');

const pr1 = require(path.join(EXT, 'scripts', 'embedded-runtime', 'runtime-manifest.cjs'));
const pr2 = require(path.join(EXT, 'out', 'qorlogic', 'embeddedRuntimeVerify.js'));

const made = [];
after(() => { for (const d of made) removeTempTree(d); });

const mutations = {
  valid: () => {},
  changedByte: (r) => fs.writeFileSync(path.join(r.root, 'Lib/site-packages/qor/__init__.py'), '# QOR'),
  extraPyc: (r) => { fs.mkdirSync(path.join(r.root, '__pycache__')); fs.writeFileSync(path.join(r.root, '__pycache__', 'x.pyc'), 'x'); },
  deleted: (r) => fs.rmSync(path.join(r.root, 'launchers', 'qor-logic')),
  symlink: (r) => {
    const f = path.join(r.root, 'launchers', 'qor-logic');
    fs.writeFileSync(path.join(r.ext, 'outside'), 'launcher');
    fs.rmSync(f);
    try { fs.symlinkSync(path.join(r.ext, 'outside'), f); } catch { fs.writeFileSync(f, 'launcherX'); }
  },
};

test('T2.11 packaged verifyTree equals PR-1 verifyTree on every fixture', () => {
  for (const [name, mutate] of Object.entries(mutations)) {
    const r = makeRuntime();
    made.push(r.ext);
    mutate(r);
    const a = pr1.verifyTree(r.root, r.manifest);
    const b = pr2.verifyTree(r.root, r.manifest);
    assert.deepEqual(b, a, name);
    assert.equal(b.length === 0, name === 'valid', `${name} accept/reject`);
  }
});
