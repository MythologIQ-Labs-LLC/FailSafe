// #723 iteration 11: differential tests for the units split out of publishAdvisory (approval,
// result report, PR-linkage hand-off). Runs in the extension host with the VS Code message
// functions stubbed and the Git context injected; nothing reaches the network.

import { strict as assert } from 'assert';
import * as vscode from 'vscode';
import { approveAdvisory, publishLinkageForHead, reportAdvisory } from '../../extension/github-checks-command';
import type { GitContext } from '../../integrations/github-checks/github-checks-client';
import {
  getIntegrationHealthStore, setIntegrationHealthStore, type IntegrationHealthStore,
} from '../../integrations/catalog/integration-health';
import { IntegrationCredentials } from '../../integrations/credentials/IntegrationCredentials';
import { FakeInspector, FakeSecretStore, RecordingLogger } from '../integrations/credentials/fakes';

type Shown = { kind: 'warn' | 'info' | 'error'; message: string; modal: boolean };
const CTX: GitContext = { remoteUrl: 'https://github.com/acme/widgets.git', headSha: 'a'.repeat(40) };
const OPTS = { enabled: true, token: 't' };

suite('#723 publishAdvisory units (approval, report, linkage hand-off)', () => {
  const win = vscode.window as unknown as Record<string, unknown>;
  const saved = { warn: win.showWarningMessage, info: win.showInformationMessage, error: win.showErrorMessage };
  let shown: Shown[] = [];
  let answer: string | undefined;
  setup(() => {
    shown = [];
    answer = undefined;
    win.showWarningMessage = async (message: string, options?: unknown) => {
      const modal = typeof options === 'object' && options !== null && (options as { modal?: boolean }).modal === true;
      shown.push({ kind: 'warn', message, modal });
      return modal ? answer : undefined;
    };
    win.showInformationMessage = async (message: string) => { shown.push({ kind: 'info', message, modal: false }); return undefined; };
    win.showErrorMessage = async (message: string) => { shown.push({ kind: 'error', message, modal: false }); return undefined; };
  });
  teardown(() => {
    win.showWarningMessage = saved.warn;
    win.showInformationMessage = saved.info;
    win.showErrorMessage = saved.error;
  });
  const reads = (...contexts: GitContext[]) => { let i = 0; return () => contexts[Math.min(i++, contexts.length - 1)]; };

  test('approveAdvisory: no origin or HEAD, and an origin not bound to the API host, refuse before the consent dialog', async () => {
    assert.ok(vscode.workspace.workspaceFolders?.[0], 'the test host opens a workspace folder');
    assert.equal(await approveAdvisory(OPTS, reads({ remoteUrl: CTX.remoteUrl })), undefined);
    assert.equal(await approveAdvisory(OPTS, reads({ remoteUrl: 'https://gitlab.com/acme/widgets.git', headSha: CTX.headSha })), undefined);
    assert.deepEqual(shown.map((s) => [s.message, s.modal]), [
      ['Could not resolve the git origin remote and HEAD — publishing a check requires both.', false],
      ['Git origin is not bound to the configured GitHub API host. No publishing attempted.', false],
    ]);
  });

  test('approveAdvisory: declined consent returns nothing; a HEAD change during consent refuses; unchanged returns the context', async () => {
    assert.equal(await approveAdvisory(OPTS, reads(CTX)), undefined);
    answer = 'Publish advisory';
    assert.equal(await approveAdvisory(OPTS, reads(CTX, { ...CTX, headSha: 'b'.repeat(40) })), undefined);
    const ok = await approveAdvisory(OPTS, reads(CTX, CTX));
    assert.deepEqual(ok?.ctx, CTX);
    assert.equal(ok?.root, vscode.workspace.workspaceFolders?.[0]?.uri.fsPath);
    const modal = shown.filter((s) => s.modal);
    assert.equal(modal.length, 3);
    assert.match(modal[0].message, /API: https:\/\/api\.github\.com\. Repository: github\.com\/acme\/widgets\. The stored GitHub token will be sent to https:\/\/api\.github\.com;/);
    assert.deepEqual(shown.filter((s) => !s.modal).map((s) => s.message), ['Git origin or HEAD changed during approval. No advisory published.']);
  });

  test('reportAdvisory: records health and shows the local-only, published or failed message', async () => {
    const creds = new IntegrationCredentials(new FakeSecretStore(), new FakeInspector(), new RecordingLogger());
    await creds.init();
    const recorded: unknown[][] = [];
    const previous = getIntegrationHealthStore();
    setIntegrationHealthStore({ record: (...args: unknown[]) => { recorded.push(args); } } as unknown as IntegrationHealthStore);
    try {
      reportAdvisory({ ok: true, localOnly: true, error: 'no token configured' }, creds);
      reportAdvisory({ ok: true, checkRunId: 42 }, creds);
      reportAdvisory({ ok: true }, creds);
      reportAdvisory({ ok: false, error: 'HTTP 500' }, creds);
      reportAdvisory({ ok: false }, creds);
    } finally {
      setIntegrationHealthStore(previous);
    }
    assert.equal(recorded.length, 5);
    assert.ok(recorded.every((args) => args[0] === 'github-checks'));
    assert.deepEqual(shown.map((s) => [s.kind, s.message]), [
      ['warn', 'No GitHub advisory was published (no token configured).'],
      ['info', 'Published neutral manual advisory (not a verified SHIELD PASS) (run #42).'],
      ['info', 'Published neutral manual advisory (not a verified SHIELD PASS).'],
      ['error', 'GitHub advisory publish failed: HTTP 500'],
      ['error', 'GitHub advisory publish failed: unknown error'],
    ]);
  });

  test('publishLinkageForHead: an origin or HEAD change since consent refuses before any PR lookup or request', async () => {
    const creds = new IntegrationCredentials(new FakeSecretStore(), new FakeInspector(), new RecordingLogger());
    await creds.init();
    const root = vscode.workspace.workspaceFolders?.[0]?.uri.fsPath ?? '';
    await publishLinkageForHead({ root, ctx: CTX }, OPTS, creds, reads({ ...CTX, remoteUrl: 'https://github.com/acme/other.git' }));
    await publishLinkageForHead({ root, ctx: CTX }, OPTS, creds, reads({ ...CTX, headSha: 'c'.repeat(40) }));
    assert.deepEqual(shown.map((s) => s.message), [
      'Git origin or HEAD changed before linkage. No PR-linkage check published.',
      'Git origin or HEAD changed before linkage. No PR-linkage check published.',
    ]);
  });
});
