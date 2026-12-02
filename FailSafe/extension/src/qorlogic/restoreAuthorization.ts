/**
 * #463 PR-2 (LD5, Restore authorization; Codex P1 on 10006693): before
 * `failsafe.qorlogic.restoreSkills` writes anything, every final destination
 * is evaluated by the activation's `EnforcementEngine.evaluateAction`, with the
 * `ProposedAction` shape `GovernanceRouter` builds for editor saves. Only an
 * all-`ALLOW` result authorizes the restore. No gate, a non-`ALLOW` verdict, a
 * throw, a rejection or a timeout (intent read included, N47) refuses; a BLOCK
 * or ESCALATE without text refuses with `verdict-malformed` (fail closed).
 * No `vscode` import, so `test:node` loads this module.
 */

import type { ProposedAction, Verdict } from '../governance/types/IntentTypes';

export interface RestoreGate {
  evaluateAction(action: ProposedAction): Promise<Verdict>;
  getActiveIntentId(): Promise<string | null>;
}
/** One final destination; `rel` (the manifest path) names it in refusals. */
export interface RestoreDestination { path: string; exists: boolean; rel?: string }
export type RestoreAuthorization = { ok: true; authorized: ReadonlySet<string> } | { ok: false; error: string };

const TIMED_OUT = Symbol('timed-out');

/** Race `work` against `timeoutMs`; the timer is cleared as soon as either settles. */
async function withinTimeout<T>(work: () => Promise<T>, timeoutMs: number): Promise<T | typeof TIMED_OUT> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const timeout = new Promise<typeof TIMED_OUT>((resolve) => { timer = setTimeout(() => resolve(TIMED_OUT), timeoutMs); });
  try {
    return await Promise.race([Promise.resolve().then(work), timeout]);
  } finally {
    clearTimeout(timer);
  }
}

/** A BLOCK violation or ESCALATE reason with visible text, else `verdict-malformed` (iteration 11, O1). */
function refusalText(text: unknown): string {
  return typeof text === 'string' && text.trim() !== '' ? text : 'verdict-malformed';
}

/** The refusal reason for one destination; undefined only for a verdict whose status is exactly 'ALLOW'. */
async function evaluateDestination(
  gate: RestoreGate, dest: RestoreDestination, now: () => string, timeoutMs: number,
): Promise<string | undefined> {
  let verdict: Verdict | typeof TIMED_OUT;
  try {
    verdict = await withinTimeout(async () => {
      const intentId = await gate.getActiveIntentId(); // read before each evaluation, as GovernanceRouter does (V22)
      return gate.evaluateAction({
        type: dest.exists ? 'file_write' : 'file_create',
        targetPath: dest.path, intentId, proposedAt: now(), proposedBy: 'vscode-user',
      });
    }, timeoutMs);
  } catch { return 'evaluation-failed'; }
  if (verdict === TIMED_OUT) return 'evaluation-timeout';
  if (verdict?.status === 'ALLOW') return undefined;
  if (verdict?.status === 'BLOCK') return refusalText(verdict.violation);
  if (verdict?.status === 'ESCALATE') return refusalText(verdict.reason);
  return 'evaluation-failed';
}

/** LD5 steps (1) and (3): fail closed without a gate; stop at the first destination not ALLOWed. */
export async function authorizeRestore(
  gate: RestoreGate | undefined, destinations: RestoreDestination[], now: () => string, timeoutMs = 10_000,
): Promise<RestoreAuthorization> {
  if (!gate) return { ok: false, error: 'skill-restore-refused:enforcement-unavailable' };
  for (const dest of destinations) {
    const refusal = await evaluateDestination(gate, dest, now, timeoutMs);
    if (refusal !== undefined) return { ok: false, error: `skill-restore-refused:enforcement:${dest.rel ?? dest.path}:${refusal}` };
  }
  return { ok: true, authorized: new Set(destinations.map((d) => d.path)) };
}
