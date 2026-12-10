// #538 lane A test harness: recording transports, a local HTTP server, credential and endpoint fakes
// and a mocked organize Git runner (#723: split unchanged from github-token-egress.test.ts so each
// file meets the 250-line limit). No live network.

import * as http from 'http';
import type { AddressInfo } from 'net';
import type { GitContext, GitHubGetFn, GitHubPostFn } from '../../../integrations/github-checks/github-checks-client';
import { IntegrationCredentials } from '../../../integrations/credentials/IntegrationCredentials';
import type { EndpointReader, EndpointScope } from '../../../integrations/credentials/credentialGates';
import type { GitRunner } from '../../../extension/governedCommit';
import { FakeInspector, FakeSecretStore, RecordingLogger } from '../credentials/fakes';

export const TOKEN = 'ghs_LANE_A_TOKEN';
export const GHE = 'https://ghe.example/api/v3';
export const CTX: GitContext = { remoteUrl: 'https://ghe.example/acme/widgets.git', headSha: 'abc123' };

export interface Sent { method: 'GET' | 'POST'; url: string; auth?: string }

export function recorder(prStatus = 200) {
  const sent: Sent[] = [];
  const get: GitHubGetFn = async (url, headers) => {
    sent.push({ method: 'GET', url, auth: headers.Authorization });
    if (/\/pulls\/\d+$/.test(url)) return { status: prStatus, body: prStatus === 200 ? JSON.stringify({ body: 'Closes #1', head: { sha: 'abc123' } }) : '' };
    return { status: 200, body: JSON.stringify([{ number: 1, state: 'open' }]) };
  };
  const post: GitHubPostFn = async (url, headers) => {
    sent.push({ method: 'POST', url, auth: headers.Authorization });
    return { status: 201, body: JSON.stringify({ id: 42, html_url: 'https://ghe.example/acme/widgets/pull/9', number: 9 }) };
  };
  return { sent, get, post };
}

export interface LocalServer { port: number; hits: Array<{ method: string; url: string; auth?: string }>; close(): Promise<void> }

export function localServer(respond: (req: http.IncomingMessage, res: http.ServerResponse) => void = (_q, r) => { r.end('{}'); }): Promise<LocalServer> {
  const hits: LocalServer['hits'] = [];
  const server = http.createServer((req, res) => {
    hits.push({ method: req.method ?? '', url: req.url ?? '', auth: req.headers.authorization });
    req.resume();
    req.on('end', () => respond(req, res));
  });
  return new Promise((resolve) => server.listen(0, '127.0.0.1', () => resolve({
    port: (server.address() as AddressInfo).port, hits,
    close: () => new Promise<void>((done) => server.close(() => done())),
  })));
}

export class FakeEndpoints implements EndpointReader {
  readonly values = new Map<string, { value?: string; scope: EndpointScope }>();
  endpoint(settingKey: string) { return this.values.get(settingKey) ?? { scope: 'default' as EndpointScope }; }
}

export class RecordingUi {
  readonly warnings: string[] = [];
  warn(message: string): PromiseLike<string | undefined> { this.warnings.push(message); return Promise.resolve(undefined); }
}

export async function credentials(token?: string, endpoint?: { value: string; scope: EndpointScope }, scope: 'user' | 'workspace' = 'user') {
  const creds = new IntegrationCredentials(new FakeSecretStore(), new FakeInspector(), new RecordingLogger());
  await creds.init();
  if (token) await creds.set('github.token', scope, token);
  const endpoints = new FakeEndpoints();
  if (endpoint) endpoints.values.set('failsafe.integrations.github.apiBaseUrl', endpoint);
  return { creds, endpoints, ui: new RecordingUi() };
}

export const fakeGit: GitRunner = async (a) => {
  if (a[0] === 'rev-parse' && a.includes('--is-inside-work-tree')) return { code: 0, stdout: 'true', stderr: '' };
  const bindingOp = a.join(' ');
  if (bindingOp === 'rev-parse --verify --quiet HEAD') return { code: 0, stdout: 'a'.repeat(40), stderr: '' };
  if (bindingOp === 'rev-parse --verify HEAD') return { code: 0, stdout: 'b'.repeat(40), stderr: '' };
  if (bindingOp.startsWith('rev-parse --verify --quiet refs/heads/')) return { code: 0, stdout: 'b'.repeat(40), stderr: '' };
  if (bindingOp === 'write-tree') return { code: 0, stdout: '7'.repeat(40), stderr: '' };
  if (a[0] === 'log') return { code: 0, stdout: '7'.repeat(40) + '\0' + 'a'.repeat(40) + '\0' + "chore(organize): apply 1 workspace change(s)\n\n- x" + '\n', stderr: '' };
  if (a[0] === 'rev-parse') return { code: 0, stdout: 'abc1234', stderr: '' };
  if (a[0] === 'status') return { code: 0, stdout: ' M .gitignore\n', stderr: '' };
  if (a[0] === 'symbolic-ref') return { code: 0, stdout: 'fix/organize-20261018000000', stderr: '' };
  if (a[0] === 'remote') return { code: 0, stdout: 'https://ghe.example/o/r.git', stderr: '' };
  return { code: 0, stdout: '', stderr: '' };
};
