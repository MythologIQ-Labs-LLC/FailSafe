/**
 * #463 PR-2 (LD4, LD6, V6): the hub's `QorLogicVersionStatus` from the
 * embedded runtime. `installed` comes from the verified manifest; `minimum`,
 * `testedAgainst` and `matchesTested` from the hostLayouts constants, never
 * from the runtime's own claim. The optional `runtime` and `legacy` fields
 * carry readiness and existing-install state to the readiness panel.
 */

import type { EmbeddedRuntime } from './embeddedRuntime';
import type { ReadinessSnapshot } from './embeddedReadiness';
import { MIN_QOR_LOGIC_VERSION, TESTED_AGAINST_QOR_LOGIC_VERSION } from './hostLayouts';
import { classifyLegacyInstalls, type LegacyClassification } from './legacyInstalls';
import type { QorLogicVersionStatus } from './qorLogicInstallRecord';
import { compareVersions } from './qorVersion';
import { newestBackup } from './skillBackups';

export function embeddedRuntimeStatus(
  runtime: EmbeddedRuntime | undefined,
  readiness: ReadinessSnapshot,
  legacy?: LegacyClassification,
): QorLogicVersionStatus {
  const installed = runtime && readiness.state === 'verified' ? runtime.qorLogic : null;
  return {
    installed,
    minimum: MIN_QOR_LOGIC_VERSION,
    meetsFloor: installed !== null && compareVersions(installed, MIN_QOR_LOGIC_VERSION) >= 0,
    testedAgainst: TESTED_AGAINST_QOR_LOGIC_VERSION,
    matchesTested: installed === TESTED_AGAINST_QOR_LOGIC_VERSION,
    runtime: { state: readiness.state, reason: readiness.reason, version: readiness.version },
    ...(legacy ? { legacy } : {}),
  };
}

/**
 * LD5 classification plus the newest backup per host (the restore hint's
 * source). `hint` is a set `failsafe.qorlogic.pythonPath`, read only as a
 * detection hint and never executed.
 */
export function collectLegacy(workspaceRoot: string, runtime: EmbeddedRuntime | undefined, hint?: string): LegacyClassification {
  const legacy = classifyLegacyInstalls(workspaceRoot, runtime, { pythonPathHint: hint });
  for (const [host, state] of Object.entries(legacy.hosts)) {
    const b = newestBackup(workspaceRoot, host);
    if (b) state.backup = { timestamp: b.timestamp, fileCount: b.fileCount };
  }
  return legacy;
}
