// #723 iteration 11: headBeforeCommit replaces a nested ternary in readBeforeCommit. Expected values are
// the ternary's outcomes: a full name on exit 0 is HEAD; a silent exit 1 is unborn (null); anything
// else (a short or empty name on exit 0, exit 1 with output or an error, any other exit) is unreadable.

import { strict as assert } from 'assert';
import { headBeforeCommit } from '../../extension/governedCommit';

const SHA1 = 'a'.repeat(40);
const SHA256 = 'b'.repeat(64);

suite('#723 pre-commit HEAD classification', () => {
  test('exit 0 with a full SHA-1 or SHA-256 name is that name; any other name is unreadable', () => {
    assert.equal(headBeforeCommit({ code: 0, stderr: '' }, SHA1), SHA1);
    assert.equal(headBeforeCommit({ code: 0, stderr: 'noise' }, SHA256), SHA256);
    for (const name of ['', 'abc1234', 'A'.repeat(40), 'a'.repeat(41), 'a'.repeat(50)]) {
      assert.equal(headBeforeCommit({ code: 0, stderr: '' }, name), undefined, name);
    }
  });

  test('a silent exit 1 is unborn; exit 1 with a name or an error, and other exits, are unreadable', () => {
    assert.equal(headBeforeCommit({ code: 1, stderr: '' }, ''), null);
    assert.equal(headBeforeCommit({ code: 1, stderr: '  \n' }, ''), null);
    assert.equal(headBeforeCommit({ code: 1, stderr: 'spawn git ENOENT' }, ''), undefined);
    assert.equal(headBeforeCommit({ code: 1, stderr: '' }, SHA1), undefined);
    for (const code of [128, 2, -1]) assert.equal(headBeforeCommit({ code, stderr: '' }, ''), undefined, String(code));
  });
});
