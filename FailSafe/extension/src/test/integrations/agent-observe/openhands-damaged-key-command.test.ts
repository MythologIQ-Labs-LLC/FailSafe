// #477: the import command asks before it replaces a damaged signing key.

import { strict as assert } from 'assert';
import * as fs from 'fs';
import * as os from 'os';
import * as path from 'path';
import { runOpenHandsImport, type OpenHandsImportUi } from '../../../extension/openhands-import-command';
import { evidencePath } from '../../../integrations/agent-observe/openhands-import';
import { EvidenceKeyHolder, type SecretsLike } from '../../../integrations/agent-observe/openhands-signing';

const GOOD = 'ab'.repeat(32);
const roots: string[] = [];
suiteTeardown(() => { for (const r of roots) fs.rmSync(r, { recursive: true, force: true, maxRetries: 3 }); });

interface Box { stored?: string; unreachable?: boolean; repairedWhileAsking?: boolean }

/** Runs the command; every question is recorded, and only the button named in `press` is pressed. */
async function run(root: string, box: Box, press: string[]) {
  const file = path.join(root, 'run.json');
  fs.writeFileSync(file, JSON.stringify({ version: '1.0.0', conversation_id: 'run-0001', events: [{ id: 'e1', action: { kind: 'X' }, tool_name: 'read' }] }));
  const secrets: SecretsLike = {
    get: async () => { if (box.unreachable) throw new Error('keychain locked'); return box.stored; },
    store: async (_key, value) => { box.stored = value; },
    onDidChange: () => ({ dispose: () => undefined }),
  };
  const asked: Array<{ action: string; text: string }> = [];
  const said: string[] = [];
  const ui: OpenHandsImportUi = {
    pickFile: async () => file,
    confirm: async (message, detail, action = 'Import') => {
      asked.push({ action, text: `${message} ${detail}` });
      if (action === 'Replace key' && box.repairedWhileAsking) box.stored = GOOD;
      return press.includes(action);
    },
    info: (m) => { said.push(m); }, warn: (m) => { said.push(m); }, error: (m) => { said.push(m); },
  };
  const outcome = await runOpenHandsImport({ workspaceRoot: root, enabled: true, ui, keys: new EvidenceKeyHolder(secrets) });
  return { outcome, asked, said };
}

/** A lock file left by an older version: every save is refused until the user removes it. */
function leaveOldLock(root: string): void {
  fs.mkdirSync(path.dirname(evidencePath(root)), { recursive: true });
  fs.writeFileSync(`${evidencePath(root)}.lock`, '');
}

function workspace(): string {
  const root = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), 'fs-ohk-')));
  roots.push(root);
  return root;
}

suite('OpenHands import with a damaged signing key: the user decides (#477)', () => {
  test('declined: nothing is written, the key stays, and the message says what to do', async () => {
    const root = workspace();
    const box = { stored: 'damaged' };
    const { outcome, asked, said } = await run(root, box, ['Import']);
    assert.equal(outcome?.kind, 'storage');
    assert.deepEqual(asked.map((a) => a.action), ['Import', 'Replace key']);
    assert.match(asked[1].text, /one key for all workspaces\. While it is damaged, the records signed with it cannot be verified.*helps only if you can restore it/);
    assert.equal(box.stored, 'damaged');
    assert.equal(fs.existsSync(evidencePath(root)), false);
    assert.equal(said.length, 1);
    assert.match(said[0], /NOT saved: the stored key.*is damaged.*key was not changed.*"Replace key"/);
  });

  test('accepted: a new key is stored, the event is saved, and an export imported under the old key imports again', async () => {
    const root = workspace();
    const box: Box = { stored: GOOD };
    assert.equal((await run(root, box, ['Import'])).outcome?.kind, 'imported');
    box.stored = 'damaged';
    const { outcome, asked, said } = await run(root, box, ['Import', 'Replace key']);
    assert.deepEqual(asked.map((a) => a.action), ['Import', 'Replace key']);
    assert.ok(outcome?.kind === 'imported');
    assert.deepEqual([outcome.result.imported, outcome.result.duplicates, outcome.result.unverified], [1, 0, 1]);
    assert.match(box.stored ?? '', /^[0-9a-f]{64}$/);
    assert.match(said[0], /1 records in this file could not be verified and were ignored/);
  });

  test('accepted, but the save then fails: the message says that the key was replaced, and why nothing was saved', async () => {
    const root = workspace();
    const box: Box = { stored: 'damaged' };
    leaveOldLock(root);
    const { outcome, said } = await run(root, box, ['Import', 'Replace key']);
    assert.equal(outcome?.kind, 'storage');
    assert.match(box.stored ?? '', /^[0-9a-f]{64}$/);
    assert.equal(said.length, 1);
    assert.match(said[0], /NOT saved: the damaged signing key was replaced with a new one, but then the save failed: .*lock/i);
  });

  test('repaired in another window while the question was open: the key stays, and a failed save does not claim it was replaced', async () => {
    const root = workspace();
    const box: Box = { stored: 'damaged', repairedWhileAsking: true };
    leaveOldLock(root);
    const { said } = await run(root, box, ['Import', 'Replace key']);
    assert.equal(box.stored, GOOD);
    assert.equal(said.length, 1);
    assert.match(said[0], /NOT saved: .*lock/i);
    assert.doesNotMatch(said[0], /replaced/);
  });

  const otherFailures: Array<[string, (root: string, box: Box) => void, RegExp]> = [
    ['Secret Storage cannot be reached', (_root, box) => { box.unreachable = true; }, /NOT saved: FailSafe cannot reach Secret Storage/],
    ['an old lock file blocks the save', (root) => leaveOldLock(root), /NOT saved: .*lock/i],
  ];
  for (const [name, breakIt, message] of otherFailures) {
    test(`a good key is never offered for replacement when ${name}`, async () => {
      const root = workspace();
      const box: Box = { stored: GOOD };
      breakIt(root, box);
      const { outcome, asked, said } = await run(root, box, ['Import', 'Replace key']);
      assert.equal(outcome?.kind, 'storage');
      assert.deepEqual(asked.map((a) => a.action), ['Import']);
      assert.equal(box.stored, GOOD);
      assert.equal(said.length, 1);
      assert.match(said[0], message);
      assert.doesNotMatch(said[0], /damaged|replaced/);
    });
  }

  test('a usable key is never asked about', async () => {
    const { asked } = await run(workspace(), { stored: GOOD }, ['Import', 'Replace key']);
    assert.deepEqual(asked.map((a) => a.action), ['Import']);
  });
});
