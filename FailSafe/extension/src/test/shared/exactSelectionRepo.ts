/**
 * Disposable real-Git repository for the #715 exact-selection suites (#723: split unchanged from
 * governedCommitSelection.test.ts so each file meets the 250-line limit). Test-only.
 */
import { strict as assert } from 'assert';
import * as fs from 'fs';
import * as os from 'os';
import * as path from 'path';
import { spawnSync } from 'child_process';

export function git(cwd: string, ...args: string[]): string {
  const r = spawnSync('git', args, { cwd, encoding: 'utf8', windowsHide: true });
  assert.equal(r.status, 0, r.stderr || args.join(' '));
  return r.stdout.trim();
}

/** A fresh repository with an identity, no signing and an empty docs/ directory. */
export function initExactSelectionRepo(): string {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'failsafe-exact-directory-'));
  git(root, 'init', '-q');
  git(root, 'config', 'user.name', 'FailSafe test');
  git(root, 'config', 'user.email', 'fixture@failsafe.invalid');
  git(root, 'config', 'commit.gpgsign', 'false');
  fs.mkdirSync(path.join(root, 'docs'));
  return root;
}
