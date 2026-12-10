/**
 * Mocked Git ladder shared by governedCommit.test.ts and governedCommitBinding.test.ts (#723: split
 * unchanged from governedCommit.test.ts so each file meets the 250-line limit). Test-only.
 */
import type { GitRunner } from '../../extension/governedCommit';
import type { GitHubPostFn } from '../../integrations/github-checks/github-checks-client';
import { createApprovalFixture, fixtureScope } from './governedCommitApprovalFixture';

export type GitResp = { code: number; stdout: string; stderr: string };

export function defaultFor(args: string[]): GitResp {
  if (args[0] === 'rev-parse' && args.includes('--is-inside-work-tree')) return { code: 0, stdout: 'true', stderr: '' };
  const bindingOp = args.join(' ');
  if (bindingOp === 'rev-parse --verify --quiet HEAD') return { code: 0, stdout: 'a'.repeat(40), stderr: '' };
  if (bindingOp === 'rev-parse --verify HEAD') return { code: 0, stdout: 'b'.repeat(40), stderr: '' };
  if (bindingOp.startsWith('rev-parse --verify --quiet refs/heads/')) return { code: 0, stdout: 'b'.repeat(40), stderr: '' };
  if (bindingOp === 'write-tree') return { code: 0, stdout: '7'.repeat(40), stderr: '' };
  if (args[0] === 'log') return { code: 0, stdout: '7'.repeat(40) + '\0' + 'a'.repeat(40) + '\0' + REQ.message + '\n', stderr: '' };
  if (args[0] === 'rev-parse') return { code: 0, stdout: 'abc1234', stderr: '' };
  if (args[0] === 'status') return { code: 0, stdout: ' M .gitignore\n', stderr: '' };
  if (args[0] === 'symbolic-ref') return { code: 0, stdout: 'fix/organize-123', stderr: '' };
  if (args[0] === 'remote') return { code: 0, stdout: 'https://github.com/o/r.git', stderr: '' };
  return { code: 0, stdout: '', stderr: '' };
}
// #723: pushing needs the approved manifest and publication scope; the fixture answers their Git reads.
export const approval = createApprovalFixture(['.gitignore', '.editorconfig', 'prs.json']);
process.on('exit', approval.cleanup);
const fixtureGit = approval.wrap(async (args) => defaultFor(args));
export const gitWith = (handler: (args: string[]) => Partial<GitResp> | undefined = () => undefined): GitRunner =>
  async (args, cwd) => ({ ...await fixtureGit(args, cwd), ...(handler(args) || {}) });

export const okPost: GitHubPostFn = async () => ({ status: 201, body: JSON.stringify({ html_url: 'https://github.com/o/r/pull/9', number: 9 }) });
export const REQ = {
  workspaceRoot: approval.workspaceRoot, paths: ['.gitignore', '.editorconfig', 'prs.json'],
  branch: 'fix/organize-123', message: 'chore(organize): apply 3 changes', base: 'main',
  prTitle: 'Organize', prBody: 'applied changes',
};
export const pub = (remoteUrl = 'https://github.com/o/r.git') =>
  ({ ...REQ, approvedFiles: approval.approvedFiles(), approvedPublication: fixtureScope(REQ.branch, remoteUrl) });
