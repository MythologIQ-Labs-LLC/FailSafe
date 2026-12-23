// #477: one damaged line, or a damaged signing key, must not cost the user the rest of the evidence.

import { strict as assert } from 'assert';
import * as fs from 'fs';
import * as os from 'os';
import * as path from 'path';
import { observeOpenHandsRun } from '../../../integrations/agent-observe/openhands-observer';
import { evidencePath, persistOpenHandsObservations } from '../../../integrations/agent-observe/openhands-import';
import {
  canonicalJson, EVIDENCE_KEY_ID, EvidenceKeyHolder, verifyRecord, type SecretsLike,
} from '../../../integrations/agent-observe/openhands-signing';
import { OpenHandsEvidenceReader } from '../../../integrations/agent-observe/openhands-evidence';

const GOOD = 'ab'.repeat(32);
const DAMAGED_REFUSAL = /stored key that signs OpenHands evidence is damaged.*key was not changed/;
const DAMAGED: Array<[string, string]> = [
  ['cut short', GOOD.slice(1)], ['in upper case', GOOD.toUpperCase()], ['not hexadecimal', 'z'.repeat(64)], ['with a line break', `${GOOD}\n`], ['empty', ''],
];

class Secrets {
  stores = 0;
  /** Values served one by one before `stored`, for damage that appears between two reads. */
  readonly next: Array<string | undefined> = [];
  constructor(public stored?: string) {}
  context(): SecretsLike {
    return {
      get: async () => (this.next.length ? this.next.shift() : this.stored),
      store: async (key, value) => { assert.equal(key, EVIDENCE_KEY_ID); this.stores++; this.stored = value; },
      onDidChange: () => ({ dispose: () => undefined }),
    };
  }
}

const roots: string[] = [];
function workspace(): string {
  const root = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), 'fs-ohd-')));
  roots.push(root);
  return root;
}
suiteTeardown(() => { for (const r of roots) fs.rmSync(r, { recursive: true, force: true, maxRetries: 3 }); });

function importIds(root: string, ids: string[], secrets: Secrets) {
  const raw = ids.map((id) => ({ id, timestamp: '2026-10-10T10:00:00Z', action: { kind: 'X' }, tool_name: 'execute_bash' }));
  const { records } = observeOpenHandsRun(raw, '1.0.0');
  return persistOpenHandsObservations(root, 'run.json', Buffer.from(JSON.stringify(raw)), records, {
    keys: new EvidenceKeyHolder(secrets.context()), runId: 'run-0001',
  });
}

async function shown(root: string, secrets: Secrets): Promise<[number, number]> {
  const keys = new EvidenceKeyHolder(secrets.context());
  await keys.loadKey();
  const read = new OpenHandsEvidenceReader(keys, () => [{ fsPath: root, name: 'p' }]).read();
  return [read.entries.length, read.unverified];
}

suite('OpenHands evidence with a deeply nested line (#477)', () => {
  const DEPTH = 50_000;
  const nested: Array<[string, string]> = [
    ['arrays', '['.repeat(DEPTH) + ']'.repeat(DEPTH)],
    ['objects', '{"x":'.repeat(DEPTH) + '1' + '}'.repeat(DEPTH)],
  ];
  for (const [name, value] of nested) {
    test(`nested ${name}: the lines before and after it still deduplicate and are still shown`, async () => {
      const root = workspace();
      const secrets = new Secrets(GOOD);
      const line = `{"sig":"${'a'.repeat(64)}","n":${value}}`;
      assert.throws(() => canonicalJson(JSON.parse(line)), RangeError, 'the line is deep enough to overflow the stack');
      await importIds(root, ['before', 'after'], secrets);
      const [before, after] = fs.readFileSync(evidencePath(root), 'utf8').trim().split('\n');
      fs.writeFileSync(evidencePath(root), `${before}\n${line}\n${after}\n`);
      assert.equal(verifyRecord(GOOD, root, JSON.parse(line)), false);
      assert.deepEqual(await shown(root, secrets), [2, 1]);
      const r = await importIds(root, ['before', 'after', 'new'], secrets);
      assert.deepEqual([r.imported, r.duplicates, r.unverified], [1, 2, 1]);
      assert.ok(fs.readFileSync(evidencePath(root), 'utf8').startsWith(`${before}\n${line}\n${after}\n`), 'no line was rewritten');
    });
  }
});

suite('OpenHands evidence with a damaged signing key (#477)', () => {
  for (const [name, damaged] of DAMAGED) {
    test(`a stored key that is ${name} is refused and kept, and earlier evidence verifies again once it is repaired`, async () => {
      const root = workspace();
      const secrets = new Secrets(GOOD);
      await importIds(root, ['old'], secrets);
      const file = fs.readFileSync(evidencePath(root), 'utf8');
      secrets.stored = damaged;
      await assert.rejects(importIds(root, ['new'], secrets), DAMAGED_REFUSAL);
      assert.deepEqual([secrets.stored, secrets.stores], [damaged, 0], 'the stored value was not replaced');
      assert.equal(fs.readFileSync(evidencePath(root), 'utf8'), file, 'nothing was written');
      secrets.stored = GOOD;
      assert.deepEqual(await shown(root, secrets), [1, 0]);
    });
  }

  test('damage that appears under the lock gives the same refusal and releases the lock', async () => {
    const root = workspace();
    const secrets = new Secrets('damaged');
    secrets.next.push(GOOD);
    await assert.rejects(importIds(root, ['a'], secrets), DAMAGED_REFUSAL);
    assert.equal(fs.existsSync(evidencePath(root)), false);
    assert.equal(fs.existsSync(`${evidencePath(root)}.lock`), false);
  });

  // Not only "never stored": VS Code answers the same for a key it could not decrypt or cannot read now.
  for (const none of [undefined, null]) {
    test(`a host that returns ${none} has no key to offer, so a new one is created without a refusal`, async () => {
      const secrets = new Secrets(none as unknown as undefined);
      assert.equal((await importIds(workspace(), ['a'], secrets)).imported, 1);
      assert.equal(secrets.stores, 1);
      assert.match(secrets.stored ?? '', /^[0-9a-f]{64}$/);
    });

    test(`${none} under the lock is not called damaged: Secret Storage gave no key to sign with`, async () => {
      const root = workspace();
      const secrets = new Secrets(none as unknown as undefined);
      secrets.next.push(GOOD);
      await assert.rejects(importIds(root, ['a'], secrets), /cannot reach Secret Storage/);
      assert.equal(fs.existsSync(evidencePath(root)), false);
    });
  }

  test('replaceDamagedKey replaces a damaged key, and leaves one that another window has repaired', async () => {
    const damaged = new Secrets('damaged');
    assert.equal(await new EvidenceKeyHolder(damaged.context()).replaceDamagedKey(), true);
    assert.match(damaged.stored ?? '', /^[0-9a-f]{64}$/);
    const repaired = new Secrets(GOOD);
    assert.equal(await new EvidenceKeyHolder(repaired.context()).replaceDamagedKey(), false);
    assert.deepEqual([repaired.stored, repaired.stores], [GOOD, 0]);
  });
});
