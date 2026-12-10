// #538 lane A (B265, B279, plan-538a LD11 G1-G5b): where the GitHub token
// may go. Recording transports and local servers, no live network. G1-G5b
// ran red against main: the linkage audit read from api.github.com whatever
// the base, the default transports dropped the port (and always used TLS),
// a 3xx was parsed as data, and an http or query-carrying base was accepted.

import { strict as assert } from 'assert';
import * as fs from 'fs';
import * as path from 'path';
import {
  createPullRequest, defaultGitHubGet, defaultGitHubPost, githubRequestOptions, publishCheckRunPayload,
} from '../../../integrations/github-checks/github-checks-client';
import { apiBaseFor, githubAuthHeaders } from '../../../integrations/github-checks/github-host-affinity';
import { runLinkageAudit } from '../../../integrations/github-checks/pr-linkage-audit';
import { publishLinkageCheck } from '../../../integrations/github-checks/pr-linkage-publish';
import { buildManualAdvisoryPayload } from '../../../integrations/github-checks/github-checks-map';
import { githubCustomEndpointRefusalMessage, governedCommitConnection } from '../../../integrations/credentials/credentialGates';
import { productionSources, SRC_ROOT } from './source-scan';
import { credentials, CTX, GHE, localServer, recorder, TOKEN } from './egressHarness';

suite('#538 GitHub token host affinity (B265, B279)', () => {
  test('G1 with a GHE base, the linkage check reads and publishes on the GHE origin only, token on each', async () => {
    const r = recorder();
    const res = await publishLinkageCheck({
      ctx: CTX, opts: { enabled: true, token: TOKEN, apiBaseUrl: GHE }, owner: 'acme', repo: 'widgets', prNumber: 9, get: r.get, post: r.post, freshContext: async () => CTX,
    });
    assert.equal(res.ok, true);
    assert.deepEqual(r.sent.map((s) => `${s.method} ${new URL(s.url).origin}`), [
      'GET https://ghe.example', 'GET https://ghe.example', 'POST https://ghe.example',
    ]);
    assert.ok(r.sent.every((s) => s.auth === `token ${TOKEN}`), 'the token rides every request');
    assert.equal(r.sent.filter((s) => new URL(s.url).hostname === 'api.github.com').length, 0);
  });

  test('G2 runLinkageAudit takes the API base', async () => {
    const r = recorder();
    // Passed through a variable: main's LinkageRunOptions has no apiBaseUrl.
    const opts = { get: r.get, owner: 'acme', repo: 'widgets', prNumber: 9, headSha: 'abc123', token: TOKEN, enabled: true, apiBaseUrl: GHE };
    const res = await runLinkageAudit(opts);
    assert.equal(res.ok, true);
    assert.deepEqual(r.sent.map((s) => s.url), [
      `${GHE}/repos/acme/widgets/pulls/9`,
      `${GHE}/repos/acme/widgets/issues?state=all&per_page=100&page=1`,
    ]);
  });

  test('G2b with no base, the linkage check still uses api.github.com, token on each', async () => {
    const r = recorder();
    const res = await publishLinkageCheck({
      ctx: { remoteUrl: 'https://github.com/acme/widgets', headSha: 'abc123' },
      opts: { enabled: true, token: TOKEN }, owner: 'acme', repo: 'widgets', prNumber: 9, get: r.get, post: r.post,
      freshContext: async () => ({ remoteUrl: 'https://github.com/acme/widgets', headSha: 'abc123' }),
    });
    assert.equal(res.ok, true);
    assert.deepEqual(r.sent.map((s) => `${s.method} ${new URL(s.url).origin}`), [
      'GET https://api.github.com', 'GET https://api.github.com', 'POST https://api.github.com',
    ]);
    assert.ok(r.sent.every((s) => s.auth === `token ${TOKEN}`));
  });

  test('G3 the default transports keep the base URL port', async () => {
    const server = await localServer();
    try {
      const g = await defaultGitHubGet(`http://127.0.0.1:${server.port}/api/v3/repos/acme/widgets`, { Accept: 'application/json' });
      const p = await defaultGitHubPost(`http://127.0.0.1:${server.port}/api/v3/repos/acme/widgets/pulls`, { Accept: 'application/json' }, '{}');
      assert.equal(g.status, 200);
      assert.equal(p.status, 200);
      assert.deepEqual(server.hits.map((h) => `${h.method} ${h.url}`), [
        'GET /api/v3/repos/acme/widgets', 'POST /api/v3/repos/acme/widgets/pulls',
      ]);
    } finally {
      await server.close();
    }
  });

  test('G4 a 3xx from GitHub fails the linkage audit and nothing further is requested', async () => {
    const r = recorder(302);
    const opts = { get: r.get, owner: 'acme', repo: 'widgets', prNumber: 9, headSha: 'abc123', token: TOKEN, enabled: true, apiBaseUrl: GHE };
    const res = await runLinkageAudit(opts);
    assert.equal(res.ok, false);
    assert.equal(r.sent.length, 1);
  });

  test('G4b the default GET transport returns a 3xx and never follows it', async () => {
    const second = await localServer();
    const first = await localServer((_q, res) => {
      res.statusCode = 302;
      res.setHeader('Location', `http://127.0.0.1:${second.port}/stolen`);
      res.end();
    });
    try {
      const res = await defaultGitHubGet(`http://127.0.0.1:${first.port}/api/v3/repos/acme/widgets/pulls/9`, { Authorization: `token ${TOKEN}` });
      assert.equal(res.status, 302);
      assert.equal(first.hits.length, 1);
      assert.equal(second.hits.length, 0, 'the redirect target received a request');
    } finally {
      await first.close();
      await second.close();
    }
  });

  test('G5 an http base on a network host is refused before any send, with an https hint', async () => {
    const r = recorder();
    const base = 'http://ghe.example/api/v3';
    const advisory = await publishCheckRunPayload(buildManualAdvisoryPayload('abc123'), CTX, { enabled: true, token: TOKEN, apiBaseUrl: base }, r.post);
    const pr = await createPullRequest({ token: TOKEN, apiBaseUrl: base, remoteUrl: CTX.remoteUrl, head: 'fix/x', base: 'main', title: 't', body: 'b' }, r.post);
    assert.equal(r.sent.length, 0);
    assert.equal(advisory.ok, false);
    assert.equal(pr.ok, false);
    assert.equal(pr.localOnly, undefined, 'a refused base is an error, not a local-only skip');
    assert.match(pr.error ?? '', /https:\/\//);
  });

  test('G5b a base carrying a query string or fragment is refused before any send', async () => {
    const r = recorder();
    for (const base of [`${GHE}?x=1`, `${GHE}#f`]) {
      const advisory = await publishCheckRunPayload(buildManualAdvisoryPayload('abc123'), CTX, { enabled: true, token: TOKEN, apiBaseUrl: base }, r.post);
      const pr = await createPullRequest({ token: TOKEN, apiBaseUrl: base, remoteUrl: CTX.remoteUrl, head: 'fix/x', base: 'main', title: 't', body: 'b' }, r.post);
      assert.equal(advisory.ok, false, base);
      assert.equal(pr.ok, false, base);
    }
    assert.equal(r.sent.length, 0);
  });
});

suite('#538 GitHub token host affinity: new seams (B265, B279)', () => {
  test('G3b request options keep the port, strip IPv6 brackets, guard loopback http and refuse network http', () => {
    const https443 = githubRequestOptions('https://ghe.example:8443/api/v3/x', 'GET', {});
    assert.ok(https443);
    assert.equal(https443.protocol, 'https:');
    assert.equal(https443.options.port, 8443);
    assert.equal(https443.options.hostname, 'ghe.example');
    assert.equal(https443.options.path, '/api/v3/x');
    const v6 = githubRequestOptions('http://[::1]:9443/x', 'POST', {});
    assert.ok(v6);
    assert.equal(v6.protocol, 'http:');
    assert.equal(v6.options.hostname, '::1');
    assert.equal(typeof v6.options.lookup, 'function', 'loopback http resolves through the loopback guard');
    assert.equal(githubRequestOptions('http://ghe.example/x', 'GET', {}), undefined);
    assert.equal(githubRequestOptions('ftp://ghe.example/x', 'GET', {}), undefined);
  });

  test('G10 a connection reset mid-body settles the promise (rejects) and raises no unhandled error', async () => {
    const server = await localServer((_q, res) => {
      res.writeHead(200, { 'Content-Type': 'application/json', 'Content-Length': '1000' });
      res.write('{"partial":');
      setTimeout(() => res.socket?.destroy(), 50);
    });
    try {
      const settled = defaultGitHubGet(`http://127.0.0.1:${server.port}/api/v3/repos/acme/widgets`, {}).then(() => 'resolved', () => 'rejected');
      const timeout = new Promise((r) => setTimeout(() => r('hung'), 3000));
      assert.equal(await Promise.race([settled, timeout]), 'rejected');
    } finally {
      await server.close();
    }
  });

  test('G13 the 8-second deadline covers the whole request: a server that keeps trickling bytes is cut off', async function () {
    this.timeout(14000);
    const timers: NodeJS.Timeout[] = [];
    const server = await localServer((_q, res) => {
      res.writeHead(200, { 'Content-Type': 'application/json' });
      const t = setInterval(() => { if (!res.writableEnded) res.write(' '); }, 100);
      timers.push(t);
      res.on('close', () => clearInterval(t));
    });
    const started = Date.now();
    try {
      await assert.rejects(defaultGitHubGet(`http://127.0.0.1:${server.port}/x`, {}), /timeout/);
      const elapsed = Date.now() - started;
      assert.ok(elapsed < 9500, `the call ran ${elapsed} ms against an 8000 ms deadline`);
    } finally {
      timers.forEach(clearInterval);
      await server.close();
    }
  });

  test('G11 the transports never use a pooled agent', () => {
    assert.equal(githubRequestOptions('http://127.0.0.1:9443/x', 'GET', {})?.options.agent, false);
    assert.equal(githubRequestOptions('https://ghe.example/x', 'GET', {})?.options.agent, false);
  });

  test('G12 a response over the cap is aborted', async () => {
    const server = await localServer((_q, res) => { res.end(Buffer.alloc(17 * 1024 * 1024, 0x61)); });
    try {
      await assert.rejects(defaultGitHubGet(`http://127.0.0.1:${server.port}/x`, {}), /too large/);
    } finally {
      await server.close();
    }
  });

  test('G6 the Authorization header is attached only for the base origin (host, scheme and port)', () => {
    const api = apiBaseFor('https://ghe.example/api/v3');
    assert.ok(api.ok);
    const extra = { Accept: 'application/vnd.github+json' };
    assert.deepEqual(githubAuthHeaders(api.base, 'https://ghe.example/api/v3/repos/o/r/pulls', TOKEN, extra), { ...extra, Authorization: `token ${TOKEN}` });
    assert.deepEqual(githubAuthHeaders(api.base, 'https://GHE.example:443/x', TOKEN, extra)?.Authorization, `token ${TOKEN}`);
    for (const other of ['https://api.github.com/repos/o/r', 'http://ghe.example/api/v3/x', 'https://ghe.example:8443/api/v3/x', 'https://ghe.example.evil/x', 'not a url']) {
      assert.equal(githubAuthHeaders(api.base, other, TOKEN, extra), undefined, other);
    }
    const dflt = apiBaseFor(undefined);
    assert.ok(dflt.ok);
    assert.equal(dflt.base.origin, 'https://api.github.com');
  });

  test('G7 governedCommitConnection keeps the workspace-endpoint refusal and stays silent without a token', async () => {
    const refused = await credentials(TOKEN, { value: 'https://ghe.evil/api/v3', scope: 'workspace' });
    assert.equal(governedCommitConnection(refused.creds, refused.endpoints, refused.ui), undefined);
    assert.deepEqual(refused.ui.warnings, [githubCustomEndpointRefusalMessage()]);

    const none = await credentials();
    assert.equal(governedCommitConnection(none.creds, none.endpoints, none.ui), undefined);
    assert.deepEqual(none.ui.warnings, [], 'no token: no warning');

    const spoofed = await credentials(TOKEN, { value: GHE, scope: 'user' });
    assert.equal(governedCommitConnection(spoofed.creds, spoofed.endpoints, spoofed.ui), undefined);
    assert.deepEqual(spoofed.ui.warnings, [githubCustomEndpointRefusalMessage()]);
    const paired = await credentials(TOKEN, { value: GHE, scope: 'user' }, 'workspace');
    assert.deepEqual(governedCommitConnection(paired.creds, paired.endpoints, paired.ui), { credential: TOKEN, endpoint: GHE });
  });

  test('G8 only github-host-affinity.ts builds a GitHub token Authorization header (tests excluded)', () => {
    const files = productionSources();
    assert.ok(files.length > 100, 'scan saw the production tree');
    const builders = files
      .filter((f) => /Authorization['"]?\s*:\s*`token \$\{/.test(fs.readFileSync(f, 'utf8')))
      .map((f) => path.relative(SRC_ROOT, f).split(path.sep).join('/'));
    assert.deepEqual(builders, ['integrations/github-checks/github-host-affinity.ts']);
  });
});
