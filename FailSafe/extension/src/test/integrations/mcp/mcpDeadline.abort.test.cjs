'use strict';
// #682 LD6 (Codex P2 on 42410fd3, seal observation O1): a call made with an
// already-aborted signal must reject with the abort error AND still observe
// the work promise, so the SDK's own rejection of that request is never an
// unhandled rejection. Deterministic: no timers or sleeps; the clock never fires.

const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('path');

const outDir = path.join(__dirname, '..', '..', '..', '..', 'out');
const { withDeadline, McpDeadlineError } = require(path.join(outDir, 'integrations', 'mcp', 'mcpDeadline.js'));

const neverClock = { now: () => 0, schedule: () => () => undefined };

function deferred() {
  let resolve, reject;
  const promise = new Promise((res, rej) => { resolve = res; reject = rej; });
  return { promise, resolve, reject };
}

test('an already-aborted signal rejects with the abort error and leaves no unhandled work rejection', async () => {
  const unhandled = [];
  const onUnhandled = (reason) => unhandled.push(reason);
  process.on('unhandledRejection', onUnhandled);
  try {
    const controller = new AbortController();
    controller.abort();
    const work = deferred();
    const call = withDeadline(work.promise, 1000, 'tool', neverClock, controller.signal);
    await assert.rejects(call, (err) => err instanceof McpDeadlineError && /aborted/.test(err.message));
    work.reject(new Error('sdk request aborted'));
    await new Promise((res) => setImmediate(res));
    await new Promise((res) => setImmediate(res));
    assert.deepEqual(unhandled, [], 'the SDK rejection of the aborted request must be observed');
  } finally {
    process.off('unhandledRejection', onUnhandled);
  }
});

test('an already-aborted signal does not let a later successful work value through', async () => {
  const controller = new AbortController();
  controller.abort();
  const work = deferred();
  const call = withDeadline(work.promise, 1000, 'tool', neverClock, controller.signal);
  work.resolve({ ok: true });
  await assert.rejects(call, (err) => err instanceof McpDeadlineError && /aborted/.test(err.message));
});
