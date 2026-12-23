// #528 B224: a stale lock is recovered by one process at a time, so an update
// reported as saved is in the register. Two real processes run the product
// code; staleRecoveryChild.js pauses only their fs calls. Every forced case
// first shows from the children's logs that the ordering really happened, so it
// cannot pass by missing the race.

import { strict as assert } from 'assert';
import { ChildProcess, spawn } from 'child_process';
import * as fs from 'fs';
import * as os from 'os';
import * as path from 'path';
import type { ChildLog } from './staleRecoveryChild';

const CHILD = path.join(__dirname, 'staleRecoveryChild.js');
const OLD_OWNER = `owner-1-${'a'.repeat(24)}`;

interface Running { proc: ChildProcess; ready: Promise<void>; exited: Promise<string> }

function startChild(mode: string, ws: string, tag: string, staleMs: number): Running {
  const proc = spawn(process.execPath, [CHILD, mode, ws, tag, String(staleMs)], {
    env: { ...process.env, ELECTRON_RUN_AS_NODE: '1' }, stdio: ['ignore', 'pipe', 'pipe'],
  });
  let out = '';
  let err = '';
  proc.stderr!.on('data', (d) => { err += String(d); });
  const exited = new Promise<string>((resolve) => proc.on('close', () => resolve(out)));
  const ready = new Promise<void>((resolve, reject) => {
    proc.stdout!.on('data', (d) => { out += String(d); if (out.includes('ready\n')) resolve(); });
    proc.on('close', () => reject(new Error(`child ${tag} exited before ready: ${err.slice(0, 500)}`)));
  });
  ready.catch(() => undefined);
  return { proc, ready, exited };
}

function parse(out: string): ChildLog {
  const line = out.split('\n').find((l) => l.startsWith('{'));
  assert.ok(line, `a child reported no result: ${out}`);
  return JSON.parse(line) as ChildLog;
}

function at(child: ChildLog, what: string): number {
  const entry = child.log.find((e) => e.what === what);
  assert.ok(entry, `inconclusive: ${child.tag} never "${what}": ${JSON.stringify(child.log)}`);
  return entry.at;
}

function assertNeverGaveUp(child: ChildLog, name: string): void {
  assert.ok(!child.log.some((e) => e.what === `gave up on ${name}`), `inconclusive: ${child.tag} did not see ${name}`);
}

suite('Stale lock recovery across processes (#528 B224)', function () {
  this.timeout(60000);
  let ws = '';
  const live: ChildProcess[] = [];
  const target = (): string => path.join(ws, '.failsafe', 'risks', 'risks.json');
  const savedIds = (): string[] => JSON.parse(fs.readFileSync(target(), 'utf8')).risks.map((r: { id: string }) => r.id);
  const beside = (): string[] => fs.readdirSync(path.dirname(target())).filter((f) => f !== 'risks.json');

  setup(() => {
    ws = fs.mkdtempSync(path.join(os.tmpdir(), 'stale-recovery-'));
    fs.mkdirSync(path.dirname(target()), { recursive: true });
    fs.writeFileSync(target(), '{"risks":[]}');
  });
  teardown(() => {
    for (const p of live.splice(0)) { try { p.kill('SIGKILL'); } catch { /* gone */ } }
    try { fs.rmSync(ws, { recursive: true, force: true }); } catch { /* best effort */ }
  });

  function plantStaleLock(withOwner: boolean): void {
    const lockDir = `${target()}.lock`;
    fs.mkdirSync(lockDir);
    if (withOwner) fs.writeFileSync(path.join(lockDir, OLD_OWNER), '');
    const old = new Date(Date.now() - 60000);
    fs.utimesSync(lockDir, old, old);
  }

  async function startBoth(mode: string, staleMs: number): Promise<Running[]> {
    const both = ['A', 'B'].map((tag) => startChild(mode, ws, tag, staleMs));
    live.push(...both.map((c) => c.proc));
    await Promise.all(both.map((c) => c.ready));
    fs.writeFileSync(path.join(ws, 'go'), '');
    return both;
  }

  async function race(mode: string, staleMs: number): Promise<ChildLog[]> {
    const both = await startBoth(mode, staleMs);
    return (await Promise.all(both.map((c) => c.exited))).map(parse);
  }

  /** B judges the old lock stale, A takes over, then B goes on once it saw `seenByB`. */
  async function assertLateRemovalLosesNothing(mode: string, seenByB: string, withOwner: boolean): Promise<void> {
    plantStaleLock(withOwner);
    const [a, b] = await race(mode, 5000);
    assert.deepEqual([a.result, b.result], ['SAVED', 'SAVED']);
    assertNeverGaveUp(a, 'B.judged');
    assertNeverGaveUp(b, seenByB);
    assert.ok(at(b, 'judged stale') < at(a, 'removed'), 'inconclusive: A removed the old lock before B judged it');
    assert.deepEqual(savedIds().sort(), ['A', 'B'], 'an update that was reported as saved is missing');
    assert.deepEqual(beside(), []);
  }

  for (const withOwner of [false, true]) {
    const old = withOwner ? 'a lock with an owner file' : 'an empty lock';
    test(`B224-1 window: B removes ${old} late, after A took over and is about to save`, () =>
      assertLateRemovalLosesNothing('window', 'A.rename', withOwner));
    test(`B224-2 identity: B removes ${old} late, before A knows its new lock`, () =>
      assertLateRemovalLosesNothing('identity', 'A.mkdir', withOwner));
  }

  test('B224-3 a holder paused before its save until another process saved writes nothing', async () => {
    const [a, b] = await race('stall', 2000);
    assertNeverGaveUp(a, 'B.saved');
    assert.ok(at(a, 'about to save') < at(b, 'saved'), 'inconclusive: A was not paused while B saved');
    assert.deepEqual([a.result, b.result], ['LOCK_LOST', 'SAVED']);
    assert.deepEqual(savedIds(), ['B']);
  });

  test('B224-4 a process that exits with an expired lock leaves the new holder\'s lock', async () => {
    const [a, b] = await startBoth('exit', 2000);
    await a.exited;
    fs.writeFileSync(path.join(ws, 'A.gone'), '');
    assert.equal(parse(await b.exited).result, 'held, lock true');
    assert.deepEqual(beside(), []);
  });
});
