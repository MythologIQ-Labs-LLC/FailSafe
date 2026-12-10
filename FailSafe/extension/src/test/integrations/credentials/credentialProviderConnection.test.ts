// FX965 (#482): requireCredential and providerConnection refuse plain text, report unavailable and
// unconfigured credentials, and never pair a user credential with a workspace-chosen endpoint
// (#723: moved unchanged from credentialConsumers.test.ts).

import { strict as assert } from 'assert';
import {
  githubCustomEndpointRefusalMessage, governedCommitConnection, moveMessage, MOVE_ACTION, providerConnection, requireCredential,
  unavailableMessage,
} from '../../../integrations/credentials/credentialGates';
import { flush, h, TOKEN } from './consumerHarness';

suite('requireCredential and providerConnection (FX965 #482)', () => {
  test('value -> returned; plain text -> move message with the move action; unavailable -> unavailable message; none -> not-configured message', async () => {
    const x = await h(MOVE_ACTION);
    await x.creds.set('linear.apiKey', 'user', TOKEN);
    assert.equal(requireCredential(x.creds, 'linear.apiKey', x.ui, 'not configured'), TOKEN);
    assert.deepEqual(x.ui.warnings, []);

    x.config.set('failsafe.integrations.jira.apiToken', 'user', TOKEN);
    assert.equal(requireCredential(x.creds, 'jira.apiToken', x.ui, 'not configured'), undefined);
    await flush();
    assert.deepEqual(x.ui.warnings, [moveMessage('Jira')]);
    assert.equal(x.ui.moved, 1, 'the move action runs the migration');

    assert.equal(requireCredential(x.creds, 'sentry.token', x.ui, 'Sentry not configured'), undefined);
    assert.equal(x.ui.warnings[1], 'Sentry not configured');

    const down = await h();
    down.store.failGet = true;
    await down.creds.refresh();
    assert.equal(requireCredential(down.creds, 'linear.apiKey', down.ui, 'x'), undefined);
    assert.deepEqual(down.ui.warnings, [unavailableMessage('Linear')]);
  });

  test('precedence: a workspace plain-text copy over a stored user value -> refused with the move message', async () => {
    const x = await h();
    await x.creds.set('github.token', 'user', TOKEN);
    x.config.set('failsafe.integrations.github.token', 'workspace', 'ws_plain_value_9999');
    assert.equal(requireCredential(x.creds, 'github.token', x.ui, 'x'), undefined);
    assert.deepEqual(x.ui.warnings, [moveMessage('GitHub')]);
  });

  for (const [endpointScope, credScope, allowed] of [
    ['workspace', 'user', false],
    ['workspace', 'workspace', true],
    ['user', 'user', false],
    ['user', 'workspace', true],
    ['default', 'user', true],
  ] as const) {
    test(`endpoint trust: endpoint from ${endpointScope} + ${credScope} credential -> ${allowed ? 'allowed' : 'refused'}`, async () => {
      const x = await h();
      await x.creds.set('github.token', credScope, TOKEN);
      if (endpointScope !== 'default') x.endpoints.values.set('failsafe.integrations.github.apiBaseUrl', { value: 'https://ghe.example/api/v3', scope: endpointScope });
      const conn = providerConnection(x.creds, x.endpoints, 'github', x.ui, 'x');
      assert.equal(conn?.credential, allowed ? TOKEN : undefined);
      assert.deepEqual(x.ui.warnings, allowed ? [] :
        [githubCustomEndpointRefusalMessage()]);
    });
  }

  test('B290: a Dev Container globalValue cannot authorize user GitHub credentials to another host', async () => {
    const x = await h();
    await x.creds.set('github.token', 'user', TOKEN);
    for (const ep of ['https://ghe.attacker.example/api/v3', 'https://api.github.com.evil/api/v3',
      'https://api.github.com/other', 'not a URL']) {
      x.endpoints.values.set('failsafe.integrations.github.apiBaseUrl', { value: ep, scope: 'user' });
      assert.equal(governedCommitConnection(x.creds, x.endpoints, x.ui), undefined);
    }
    assert.deepEqual(x.ui.warnings, Array(4).fill(githubCustomEndpointRefusalMessage()));
    x.endpoints.values.set('failsafe.integrations.github.apiBaseUrl', {
      value: 'https://api.github.com', scope: 'user',
    });
    assert.equal(providerConnection(x.creds, x.endpoints, 'github', x.ui, 'unconfigured')?.credential, TOKEN);
  });
});
