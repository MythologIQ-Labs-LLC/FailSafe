/**
 * #463 PR-2 T3.1-T3.2: the runtime launcher directory on PATH through the
 * environment-variable collection, and nothing else.
 */
'use strict';

const { test } = require('node:test');
const assert = require('node:assert/strict');
const path = require('path');

const EXT = path.resolve(__dirname, '..', '..', '..');
const { applyRuntimePath } = require(path.join(EXT, 'out', 'qorlogic', 'runtimePathContribution.js'));

/** VS Code semantics: one mutator per variable; a second prepend replaces it. */
function fakeCollection() {
  const map = new Map();
  return {
    map,
    prepend: (name, value) => map.set(name, { type: 'prepend', value }),
    delete: (name) => map.delete(name),
  };
}

const rt = { launcherDir: path.join(path.sep, 'ext', 'runtime', 'launchers') };

test('T3.1 a verified runtime prepends exactly launcherDir plus the delimiter and no PYTHON variable', () => {
  const c = fakeCollection();
  applyRuntimePath(c, rt);
  assert.deepEqual([...c.map.keys()], ['PATH']);
  assert.deepEqual(c.map.get('PATH'), { type: 'prepend', value: rt.launcherDir + path.delimiter });
  assert.ok(![...c.map.keys()].some((k) => k.toUpperCase().startsWith('PYTHON')));
});

test('T3.2 undefined clears the entry, and applying twice keeps one entry', () => {
  const c = fakeCollection();
  applyRuntimePath(c, rt);
  applyRuntimePath(c, rt);
  assert.equal(c.map.size, 1);
  applyRuntimePath(c, undefined);
  assert.equal(c.map.size, 0);
});
