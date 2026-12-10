/**
 * Real temp Git workspace and helpers for the #532 governed commit link suites (#723: split unchanged
 * from governedCommitLink.test.ts so each file meets the 250-line limit). Test-only.
 */
import * as fs from 'fs';
import * as path from 'path';
import { defaultGitRunner, type GitRunner } from '../../extension/governedCommit';
import { runGovernedCommitFlow, type GovernedFlowDeps } from '../../extension/governedCommitFlow';
import { offerCommittedUnderLink } from '../../extension/governedCommitLink';
import type { OperatorActionRequest, OperatorConfirmation } from '../../extension/operatorConfirmation';
import type { IntentService } from '../../governance/IntentService';
import type { DeliveryContext } from '../../governance/delivery/deliveryService';
import { deliveryWorkspace, git, intentService, type DeliveryWorkspace } from '../governance/delivery/deliveryFixtures';

export interface Run { sha: string | undefined; warning: string | undefined; step: string }
export interface LinkWorkspace { ws: DeliveryWorkspace; service: IntentService; ctx: DeliveryContext }

/** A delivery workspace the production runner can commit in, with a real IntentService. */
export function linkWorkspace(): LinkWorkspace {
  const ws = deliveryWorkspace('failsafe-governed-link-');
  // The production runner honours repository config: give the temp repo an identity, no signing and no hooks.
  const hooks = path.join(ws.root, '.failsafe', 'no-hooks');
  fs.mkdirSync(hooks, { recursive: true });
  git(ws.root, 'config', 'user.name', 'FailSafe-Test');
  git(ws.root, 'config', 'user.email', 'test@failsafe.invalid');
  git(ws.root, 'config', 'commit.gpgsign', 'false');
  git(ws.root, 'config', 'core.hooksPath', hooks);
  const service = intentService(ws.root);
  return { ws, service, ctx: { workspaceRoot: ws.root, intents: service, ledger: null } };
}

/** The history reader, confirmer, governed commit and link offer, bound to the suite's current workspace. */
export function linkHelpers(current: () => LinkWorkspace) {
  const historyLines = (): string[] => {
    const f = path.join(current().ws.root, '.failsafe', 'manifest', 'intent_history.jsonl');
    return fs.existsSync(f) ? fs.readFileSync(f, 'utf8').trim().split('\n').filter(Boolean) : [];
  };
  function confirmer(result: OperatorConfirmation) {
    const shown: OperatorActionRequest[] = [];
    return { shown, confirm: async (r: OperatorActionRequest) => { shown.push(r); return result; } };
  }

  /** A governed commit of `docs/new.md` through the production runner (optionally wrapped). */
  async function governedCommit(wrap?: (inner: GitRunner) => GitRunner, linkCommit?: GovernedFlowDeps["linkCommit"]): Promise<Run> {
    const { ws } = current();
    fs.writeFileSync(path.join(ws.root, 'docs', 'new.md'), '# New\n');
    const deps: GovernedFlowDeps = {
      workspaceRoot: ws.root, git: wrap ? wrap(defaultGitRunner) : defaultGitRunner, confirm: async () => true,
      recordDeclined: async () => {}, now: () => '2026-10-19T12:00:00.000Z', linkCommit,
    };
    const r = await runGovernedCommitFlow('organize', ['docs/new.md'], ['Add docs/new.md'], deps) as
      { step: string; commitSha?: string; warning?: string };
    return { sha: r.commitSha, warning: r.warning, step: r.step };
  }

  const offer = (sha: string | undefined, confirm: ReturnType<typeof confirmer>['confirm'] | undefined, paths = ['docs/new.md']) =>
    offerCommittedUnderLink(current().ctx, confirm, { commitSha: sha, action: 'organize', requestedPaths: paths });
  return { historyLines, confirmer, governedCommit, offer };
}
