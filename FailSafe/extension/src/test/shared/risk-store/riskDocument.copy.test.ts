// #528 T19 (b), FX972: the saved copy of an unreadable risks.json is never
// created through a link planted at a drawn backup name. On Windows Node has
// no O_NOFOLLOW and an exclusive create follows a dangling symlink or a
// directory junction, so writeFresh must refuse an occupied name before the
// open (plan-528-t19b LD2). U5 pins the accepted residual window (LD3).

import { strict as assert } from 'assert';
import * as fs from 'fs';
import * as os from 'os';
import * as path from 'path';
import { saveCorruptCopy, sha256 } from '../../../shared/risk-store/riskDocument';

type Patchable = Record<string, unknown>;
// eslint-disable-next-line @typescript-eslint/no-var-requires
const realFs = require('fs') as Patchable;

/** Replace fs[name] on the module object riskDocument resolves through (LD5). */
function patch(name: string, impl: unknown): () => void {
  const original = realFs[name];
  realFs[name] = impl;
  return () => { realFs[name] = original; };
}

const TORN = Buffer.from('{"risks": [{"id": "old-1"}, {"id": "old-2", "ti');
const DRAWS = ['aaaaaaaaaaaa', 'bbbbbbbbbbbb', 'cccccccccccc'];
const NO_PRIVILEGE = ' [skipped: EPERM, no symlink privilege on this host]';

interface Fixture { risks: string; outside: string; risksPath: string; draw(i: number): string }

/** A symlink, or a skip naming the missing privilege when the host refuses it. */
function symlinkOrSkip(ctx: Mocha.Context, target: string, at: string): void {
  try {
    fs.symlinkSync(target, at, 'file');
  } catch (e) {
    if ((e as NodeJS.ErrnoException).code !== 'EPERM') throw e;
    if (ctx.test) ctx.test.title += NO_PRIVILEGE;
    ctx.skip();
  }
}

function draws(): () => string {
  const queue = DRAWS.slice();
  return () => queue.shift()!;
}

function absent(p: string): boolean {
  try { fs.lstatSync(p); return false; } catch (e) { return (e as NodeJS.ErrnoException).code === 'ENOENT'; }
}

suite('riskDocument saveCorruptCopy never creates through a planted link (#528 T19 (b))', () => {
  let root = '';
  let f: Fixture;
  const cleanups: Array<() => void> = [];

  setup(() => {
    root = fs.mkdtempSync(path.join(os.tmpdir(), 'fs-528-copy-'));
    const risks = path.join(root, 'risks');
    const outside = path.join(root, 'outside');
    fs.mkdirSync(risks);
    fs.mkdirSync(outside);
    const risksPath = path.join(risks, 'risks.json');
    fs.writeFileSync(risksPath, TORN);
    const prefix = `risks.json.corrupt-${sha256(TORN).slice(0, 12)}-`;
    f = { risks, outside, risksPath, draw: (i) => path.join(risks, `${prefix}${DRAWS[i]}.bak`) };
  });

  teardown(() => {
    while (cleanups.length) cleanups.pop()!();
    fs.rmSync(root, { recursive: true, force: true });
  });

  const save = (): string | null => saveCorruptCopy(f.risksPath, TORN, 1n, draws());

  test('U1 a dangling link at draw 1 is skipped and its target is never created', function () {
    const target = path.join(f.outside, 'absent.txt');
    symlinkOrSkip(this, target, f.draw(0));
    const made = save();
    assert.equal(made, f.draw(1));
    assert.deepEqual(fs.readFileSync(made!), TORN);
    assert.equal(fs.existsSync(target), false, 'the link target outside was created');
    assert.equal(fs.lstatSync(f.draw(0)).isSymbolicLink(), true);
    assert.equal(fs.readlinkSync(f.draw(0)), target);
  });

  test('U2 a live link at draw 1 is skipped and its target keeps its bytes', function () {
    const target = path.join(f.outside, 'live.txt');
    fs.writeFileSync(target, 'OUTSIDE');
    symlinkOrSkip(this, target, f.draw(0));
    assert.equal(save(), f.draw(1));
    assert.equal(fs.readFileSync(target, 'utf8'), 'OUTSIDE');
  });

  test('U3 dangling links at all three draws give no copy and create nothing outside', function () {
    const targets = DRAWS.map((d) => path.join(f.outside, `${d}.txt`));
    targets.forEach((t, i) => symlinkOrSkip(this, t, f.draw(i)));
    assert.equal(save(), null);
    for (const t of targets) assert.equal(fs.existsSync(t), false, `created ${path.basename(t)}`);
    const regular = fs.readdirSync(f.risks)
      .filter((n) => n.startsWith('risks.json.corrupt-') && fs.lstatSync(path.join(f.risks, n)).isFile());
    assert.deepEqual(regular, []);
  });

  test('U4 a name whose lstat fails is never opened and the copy moves on', () => {
    const opened: string[] = [];
    const realOpen = fs.openSync;
    const realLstat = fs.lstatSync;
    cleanups.push(patch('openSync', (p: fs.PathLike, ...rest: unknown[]) => {
      opened.push(String(p));
      return (realOpen as (...a: unknown[]) => number)(p, ...rest);
    }));
    cleanups.push(patch('lstatSync', (p: fs.PathLike, ...rest: unknown[]) => {
      if (String(p) === f.draw(0)) throw Object.assign(new Error('EACCES: lstat refused'), { code: 'EACCES' });
      return (realLstat as (...a: unknown[]) => unknown)(p, ...rest);
    }));
    const made = save();
    while (cleanups.length) cleanups.pop()!();
    assert.equal(opened.includes(f.draw(0)), false, 'draw 1 was opened');
    assert.equal(made, f.draw(1));
    assert.deepEqual(fs.readFileSync(made!), TORN);
    assert.equal(absent(f.draw(0)), true, 'an entry was left at draw 1');
  });

  test('U5 residual (LD3): a link planted at the open itself gets no bytes', function () {
    const target = path.join(f.outside, 'window.txt');
    symlinkOrSkip(this, target, path.join(f.outside, 'privilege-probe'));
    let fired = false;
    const realOpen = fs.openSync;
    cleanups.push(patch('openSync', (p: fs.PathLike, ...rest: unknown[]) => {
      if (String(p) === f.draw(0) && !fired) {
        fired = true;
        fs.symlinkSync(target, f.draw(0), 'file');
      }
      return (realOpen as (...a: unknown[]) => number)(p, ...rest);
    }));
    const made = save();
    while (cleanups.length) cleanups.pop()!();
    assert.equal(fired, true, 'the open seam never ran for draw 1');
    assert.equal(made, f.draw(1));
    assert.deepEqual(fs.readFileSync(made!), TORN);
    assert.equal(fs.lstatSync(f.draw(0)).isSymbolicLink(), true);
    assert.ok(!fs.existsSync(target) || fs.statSync(target).size === 0, 'bytes reached the link target');
  });

  test('U6 an empty folder takes the copy at draw 1', () => {
    const made = save();
    assert.equal(made, f.draw(0));
    assert.deepEqual(fs.readFileSync(made!), TORN);
    assert.equal(fs.lstatSync(made!, { bigint: true }).nlink, 1n);
  });

  test('U7 a directory junction at draw 1 is skipped and its target is never created', () => {
    const target = path.join(f.outside, 'jdir');
    fs.symlinkSync(target, f.draw(0), 'junction');
    const made = save();
    assert.equal(made, f.draw(1));
    assert.deepEqual(fs.readFileSync(made!), TORN);
    assert.equal(fs.existsSync(target), false, 'the junction target outside was created');
    assert.equal(fs.lstatSync(f.draw(0)).isSymbolicLink(), true);
  });
});
