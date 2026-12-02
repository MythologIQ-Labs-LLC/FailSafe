/**
 * #463 PR-2 (LD6): the activation's runtime readiness. Resolution sets the
 * first state; the first spawn result Windows refused for policy or
 * permission sets `blocked-by-policy` or `launch-refused`, which then holds
 * for the activation. These are readiness states, never governance decisions,
 * and neither falls back to another interpreter.
 */

import type { InstallerRunResult } from './qorRunTypes';

export type RuntimeState =
  | 'unresolved'
  | 'verified'
  | 'missing'
  | 'corrupt'
  | 'target-mismatch'
  | 'blocked-by-policy'
  | 'launch-refused';

export interface ReadinessSnapshot {
  state: RuntimeState;
  reason: string;
  version: string | null;
}

export type ResolutionOutcome = { ok: true; version: string } | { ok: false; reason: string };

export interface RuntimeReadiness {
  fromResolution(result: ResolutionOutcome): void;
  observeSpawn(result: InstallerRunResult, platform: NodeJS.Platform): InstallerRunResult;
  snapshot(): ReadinessSnapshot;
}

/** 0xC0E90002 as an unsigned and a signed exit code (Code Integrity). */
const CODE_INTEGRITY_EXITS = new Set([3236495362, -1058471934]);
const LAUNCH_REFUSED_CODES = new Set(['EPERM', 'EACCES', 'UNKNOWN']);

function resolutionState(reason: string): RuntimeState {
  if (reason.startsWith('embedded-runtime-corrupt')) return 'corrupt';
  if (reason.startsWith('embedded-runtime-target-mismatch')) return 'target-mismatch';
  return 'missing';
}

export function classifySpawn(result: InstallerRunResult, platform: NodeJS.Platform): ReadinessSnapshot | null {
  if (platform !== 'win32') return null;
  if (result.code !== null && CODE_INTEGRITY_EXITS.has(result.code)) {
    return { state: 'blocked-by-policy', reason: 'embedded-runtime-blocked-by-policy', version: null };
  }
  if (result.spawnErrorCode && LAUNCH_REFUSED_CODES.has(result.spawnErrorCode)) {
    return { state: 'launch-refused', reason: 'embedded-runtime-launch-refused', version: null };
  }
  return null;
}

export function createRuntimeReadiness(): RuntimeReadiness {
  let current: ReadinessSnapshot = { state: 'unresolved', reason: 'embedded-runtime-unresolved', version: null };
  return {
    fromResolution(result) {
      current = result.ok
        ? { state: 'verified', reason: '', version: result.version }
        : { state: resolutionState(result.reason), reason: result.reason, version: null };
    },
    observeSpawn(result, platform) {
      if (current.state !== 'verified') return result;
      const classified = classifySpawn(result, platform);
      if (classified) current = { ...classified, version: current.version };
      return result;
    },
    snapshot: () => ({ ...current }),
  };
}
