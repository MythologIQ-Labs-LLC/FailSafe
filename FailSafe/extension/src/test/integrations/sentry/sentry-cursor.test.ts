// #478: a next link without exactly one usable cursor stops the import before the token is sent again.

import { strict as assert } from 'assert';
import { fetchSentryIssues, type ListDeps } from '../../../integrations/sentry/sentry-client';
import type { SentryGetFn } from '../../../integrations/sentry/sentry-transport';

const OPTIONS = { enabled: true, token: 'private-token', org: 'acme', project: 'backend' };
const PAGE = 'https://sentry.io/api/0/organizations/acme/issues/?project=backend&query=is%3Aunresolved&sort=date&limit=100';
// The same filters in another order: the loop check compares text, so it does not catch this one.
const REORDERED = 'https://sentry.io/api/0/organizations/acme/issues/?limit=100&sort=date&query=is%3Aunresolved&project=backend';
const deps = (): ListDeps => ({
  policy: { now: () => 0, sleep: async () => undefined },
  cancel: { cancelled: false, onCancel: () => () => undefined },
});

/** Answers request N with the Nth next link (none when the list ends) and records every request. */
function pages(links: string[]): { get: SentryGetFn; urls: string[] } {
  const urls: string[] = [];
  const get: SentryGetFn = async (url, headers) => {
    assert.equal(headers.Authorization, 'Bearer private-token');
    const link = links[urls.push(url) - 1];
    const body = JSON.stringify([{ id: String(urls.length), title: 'x', level: 'error' }]);
    return { status: 200, body, headers: link ? { link: `<${link}>; rel="next"; results="true"` } : {} };
  };
  return { get, urls };
}

const MALFORMED: Array<[string, string]> = [
  ['missing', REORDERED],
  ['empty', `${PAGE}&cursor=`],
  ['a bare name', `${PAGE}&cursor`],
  ['only whitespace', `${PAGE}&cursor=%20%09`],
  ['given twice with one value', `${PAGE}&cursor=1&cursor=1`],
  ['given twice with two values', `${PAGE}&cursor=1&cursor=2`],
  ['given twice, one name encoded', `${PAGE}&cursor=1&%63ursor=2`],
  ['given twice, one empty', `${PAGE}&cursor=1&cursor=`],
  ['with a NUL', `${PAGE}&cursor=1%00`],
  ['with a line break', `${PAGE}&cursor=1%0D%0AX`],
  ['with a DEL', `${PAGE}&cursor=1%7F`],
  ['with a C1 control', `${PAGE}&cursor=1%C2%85`],
];

suite('Sentry pagination cursor (#478)', () => {
  for (const [name, link] of MALFORMED) {
    test(`a cursor that is ${name} ends the import after one request`, async () => {
      const { get, urls } = pages([link]);
      const r = await fetchSentryIssues(OPTIONS, get, deps());
      assert.equal(urls.length, 1, 'the token was not sent again');
      assert.equal(r.ok, false);
      assert.deepEqual(r.items, []);
      assert.match(r.error ?? '', /malformed Sentry pagination; no risks imported/);
    });
  }

  test('a malformed cursor on page 2 discards page 1 and sends no third request', async () => {
    const { get, urls } = pages([`${PAGE}&cursor=1`, `${PAGE}&cursor=`]);
    const r = await fetchSentryIssues(OPTIONS, get, deps());
    assert.deepEqual([urls.length, r.ok, r.items.length, r.pagesFetched, r.nextCursor], [2, false, 0, 1, '1']);
  });

  for (const [name, again] of [['encoded differently', `${PAGE}&cursor=0%3A100%3A0`], ['with its filters reordered', `${REORDERED}&cursor=0:100:0`]]) {
    test(`the same cursor ${name} is a loop: the page is not requested twice`, async () => {
      const { get, urls } = pages([`${PAGE}&cursor=0:100:0`, again]);
      const r = await fetchSentryIssues(OPTIONS, get, deps());
      assert.deepEqual([urls.length, r.ok, r.items.length], [2, false, 0]);
      assert.match(r.error ?? '', /cursor loop/);
    });
  }

  test('a valid cursor is opaque: Sentry\'s own form and an unknown form are both sent unchanged', async () => {
    const links = [`${PAGE}&cursor=0%3A100%3A0`, `${PAGE}&cursor=eyJ-_.~%2F%2B%3D%20z`];
    const { get, urls } = pages(links);
    const r = await fetchSentryIssues(OPTIONS, get, deps());
    assert.deepEqual([r.ok, r.items.length], [true, 3]);
    assert.deepEqual(urls.slice(1), links);
  });
});
