/**
 * #463 PR-2 (LD14; renamed from restoreAuthorization.ts): the one write gate. Before skill restore, backup or
 * install writes anything, every final destination is evaluated by the activation's `EnforcementEngine` with the
 * `ProposedAction` shape `GovernanceRouter` builds for editor saves. Only an all-exactly-`ALLOW` result authorizes,
 * and only the authorized set may be written. No gate, a non-`ALLOW` verdict, a throw, a rejection or a timeout
 * refuses; a BLOCK or ESCALATE without text refuses `verdict-malformed`. No `vscode` import (`test:node` loads it).
 */

import * as path from 'path';
import type { ProposedAction, Verdict } from '../governance/types/IntentTypes';

export interface WriteGate {
  evaluateAction(action: ProposedAction): Promise<Verdict>;
  getActiveIntentId(): Promise<string | null>;
}
/** One final destination; `rel` names it in refusals and takes no part in any decision. */
export interface WriteDestination { path: string; exists: boolean; rel: string }
export type WriteOperation = 'skill-restore' | 'skill-backup' | 'skill-install';
export type WriteAuthorization = { ok: true; authorized: ReadonlySet<string> } | { ok: false; error: string };

const TIMED_OUT = Symbol('timed-out');

/** The comparison key of a destination: resolved, lower-cased on win32. */
export function destinationKey(p: string): string {
  const resolved = path.resolve(p);
  return process.platform === 'win32' ? resolved.toLowerCase() : resolved;
}

/** True when `paths` are distinct and name exactly the authorized set. */
export function sameDestinationSet(authorized: ReadonlySet<string>, paths: readonly string[]): boolean {
  const keys = new Set(paths.map(destinationKey));
  return keys.size === paths.length && keys.size === authorized.size && [...keys].every((k) => authorized.has(k));
}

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
  gate: WriteGate, dest: WriteDestination, now: () => string, timeoutMs: number,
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

/** A relative or repeated destination, named by its `rel`; undefined when the set is well formed. */
function invalidDestination(destinations: readonly WriteDestination[]): string | undefined {
  const seen = new Set<string>();
  for (const dest of destinations) {
    if (typeof dest.path !== 'string' || !path.isAbsolute(dest.path)) return dest.rel;
    const key = destinationKey(dest.path);
    if (seen.has(key)) return dest.rel;
    seen.add(key);
  }
  return undefined;
}

/** LD14: fail closed without a gate; refuse an empty or malformed set; stop at the first destination not ALLOWed. */
export async function authorizeWrites(
  gate: WriteGate | undefined, operation: WriteOperation, destinations: readonly WriteDestination[],
  now: () => string, timeoutMs = 10_000,
): Promise<WriteAuthorization> {
  if (!gate) return { ok: false, error: `${operation}-refused:enforcement-unavailable` };
  if (destinations.length === 0) return { ok: false, error: `${operation}-refused:empty-destination-set` };
  const invalid = invalidDestination(destinations);
  if (invalid !== undefined) return { ok: false, error: `${operation}-refused:destination-set-invalid:${invalid}` };
  for (const dest of destinations) {
    const refusal = await evaluateDestination(gate, dest, now, timeoutMs);
    if (refusal !== undefined) return { ok: false, error: `${operation}-refused:enforcement:${dest.rel}:${refusal}` };
  }
  return { ok: true, authorized: new Set(destinations.map((d) => destinationKey(d.path))) };
}
