/** B257: the checkpoint of an L3 outcome says what the outcome was; stored rows are not touched. */
import { strict as assert } from 'assert';
import { JSDOM } from 'jsdom';
import { EventSubscriptionManager } from '../../roadmap/services/EventSubscriptionManager';
import { CHECKPOINT_TYPE_REGISTRY } from '../../roadmap/services/ConsoleServerSupport';
import { buildCheckpointRecord, persistCheckpoint, verifyCheckpointChain, type CheckpointRecord } from '../../roadmap/services/CheckpointStore';
import { EventBus } from '../../shared/EventBus';
// @ts-expect-error JS module import in TS test context
import { OverviewRenderer } from '../../roadmap/ui/modules/overview.js';
// @ts-expect-error JS module import in TS test context
import { TransparencyRenderer } from '../../roadmap/ui/modules/transparency.js';

type Row = Parameters<typeof buildCheckpointRecord>[0];
type Entry = Record<string, unknown>;

/** Send one request and its decision through the real subscriptions: the live entries and the stored ones. */
function streams(decision: string, onRow: (row: Row) => void = () => undefined): { live: Entry[]; stored: Entry[] } {
  const eventBus = new EventBus(); const live: Entry[] = []; const stored: Entry[] = [];
  new EventSubscriptionManager({
    eventBus, recordCheckpoint: onRow, broadcast: (d) => { if (d.type === 'transparency') live.push(d.payload as Entry); },
    logTransparencyEvent: (e) => stored.push(e), inferPhaseKey: () => 'plan', recordObservedFileMutation: () => undefined,
    getPlan: () => undefined, sealedSubstantiateCompletions: new Set(),
  }).subscribe();
  const request = { id: 'q1', riskGrade: 'L3', filePath: 'src/a.ts' };
  eventBus.emit('qorelogic.l3Queued', request);
  eventBus.emit('qorelogic.l3Decided', { request, decision });
  return { live, stored };
}

/** The class and text of every row the Console audit stream shows, newest first, under a severity filter. */
function shown(events: unknown[], level = 'All'): string[] {
  const g = globalThis as { document?: unknown; window?: unknown };
  const before = { document: g.document, window: g.window };
  const dom = new JSDOM('<div id="audit"></div>', { url: 'http://localhost/command-center.html#governance:audit' });
  Object.assign(g, { document: dom.window.document, window: dom.window });
  try {
    const renderer = new TransparencyRenderer('audit');
    renderer.fetchHistory = async () => undefined;
    renderer.render();
    renderer.activeLevel = level;
    events.forEach((e) => renderer.onEvent(e));
    return [...dom.window.document.querySelectorAll('.cc-transparency-record')]
      .map((row) => `${/cc-verdict--(\w+)/.exec(row.className)?.[1]} ${/l3\w+/.exec(row.textContent || '')?.[0]}`);
  } finally { Object.assign(g, before); }
}
const asLive = (e: Entry) => ({ type: 'transparency', payload: e });
const asStored = (e: Entry) => ({ type: e.type, payload: e, time: e.timestamp });

suite('B257 L3 outcome checkpoints (FX448)', () => {
  for (const [decision, type, verdict] of [
    ['APPROVED', 'override.approved', 'PASS'], ['REJECTED', 'override.rejected', 'REJECTED'],
    ['EXPIRED', 'override.expired', 'EXPIRED'], ['DEFERRED', 'override.undecided', 'UNDECIDED'],
  ]) {
    test(`${decision} is recorded once as ${type} ${verdict}, a type the store keeps`, () => {
      const rows: Row[] = [];
      const { live, stored } = streams(decision, (row) => rows.push(row));
      assert.deepEqual(rows.slice(1).map((r) => [r.checkpointType, r.policyVerdict, r.status]), [[type, verdict, 'sealed']]);
      assert.ok(CHECKPOINT_TYPE_REGISTRY.has(type), 'an unregistered type is dropped without a message');
      assert.deepEqual([live[1], stored[1]].map((e) => [e.decision, e.id]), [[decision, 'q1'], [decision, 'q1']]);
    });
  }

  test('an old row that calls a rejection approved stays as it is, and the chain goes on after it', () => {
    const memory: CheckpointRecord[] = [];
    const save = (row: Row): void => persistCheckpoint(buildCheckpointRecord(row, new Date().toISOString(), 'run', null as never, memory, 'unknown'), null as never, memory);
    save({ checkpointType: 'override.approved', actor: 'qorelogic', phase: 'plan', status: 'sealed', policyVerdict: 'PASS', evidenceRefs: [], payload: { payload: { decision: 'REJECTED' } } });
    const before = JSON.stringify(memory[0]);
    streams('REJECTED', save);
    assert.equal(JSON.stringify(memory[2]), before);
    assert.equal(memory[0].checkpointType, 'override.rejected');
    assert.equal(verifyCheckpointChain(null as never, memory), true);
  });

  for (const [decision, level] of [['REJECTED', 'violation'], ['EXPIRED', 'warn'], ['APPROVED', 'pass']]) {
    test(`the audit stream shows the request and its ${decision} decision as two rows, live and from history`, () => {
      const sent = streams(decision);
      const live = sent.live.map(asLive); const stored = sent.stored.map(asStored);
      const both = [`${level} l3Decided`, 'pass l3Queued'];
      assert.deepEqual(shown(live), both);
      assert.deepEqual(shown(stored), both);
      assert.deepEqual(shown([...live, ...stored]), both, 'history read after the live entries adds no row');
      assert.deepEqual(shown(live, 'Issues'), both.filter((row) => !row.startsWith('pass')));
    });
  }

  test('the Overview stream shows only an approval green', () => {
    const colour = (policyVerdict: string): string => Object.create(OverviewRenderer.prototype)
      .renderOperationalStream([{ policyVerdict, checkpointType: 't', timestamp: '2026-12-23T00:00:00Z' }]);
    for (const verdict of ['REJECTED', 'EXPIRED', 'UNDECIDED']) assert.doesNotMatch(colour(verdict), /accent-green/, verdict);
    assert.match(colour('PASS'), /accent-green/);
  });
});
