// #723 iteration 11: buildCredentialSnapshot's plain-setting value no longer uses a nested ternary.
// Expected values are the ternary's outcomes: true is true, a string is true when it has a
// non-blank character, and every other value is false.

import { strict as assert } from 'assert';
import { buildCredentialSnapshot } from '../../../integrations/credentials/credentialGates';
import { h } from './consumerHarness';

suite('#723 credential snapshot of a plain setting', () => {
  test('true -> true; non-blank string -> true; blank string, false and non-string values -> false', async () => {
    const x = await h();
    const values: Array<[unknown, boolean]> = [
      [true, true], ['x', true], [' y ', true], ['false', true],
      [false, false], ['', false], ['   ', false], ['\t\n', false],
      [1, false], [0, false], [null, false], [undefined, false], [{}, false], [['x'], false],
    ];
    for (const [value, want] of values) {
      const snap = buildCredentialSnapshot(x.creds, x.endpoints, () => value, ['failsafe.example.plainSetting']);
      assert.deepEqual(snap, { 'failsafe.example.plainSetting': want }, JSON.stringify(value));
    }
  });
});
