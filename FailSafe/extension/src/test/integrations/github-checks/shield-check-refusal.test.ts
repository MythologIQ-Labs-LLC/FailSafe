// #723 iteration 11: refusalReason replaces a nested ternary in publishVerifiedShieldCheck. The
// expected reasons are the ternary's outcomes for each status, enumerated.

import { strict as assert } from 'assert';
import { refusalReason } from '../../../integrations/github-checks/shield-check-publish';

suite('#723 SHIELD publish refusal reason', () => {
  test('no status is transport-refused; 201 is unconfirmed-response; every other status is github-error', () => {
    assert.equal(refusalReason(undefined), 'transport-refused');
    assert.equal(refusalReason(201), 'unconfirmed-response');
    for (const status of [0, 200, 202, 302, 401, 404, 422, 500]) assert.equal(refusalReason(status), 'github-error', String(status));
  });
});
