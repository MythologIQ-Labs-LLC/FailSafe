import * as fs from 'fs';
import * as os from 'os';
import * as path from 'path';
import { QorScriptInvoker } from './QorScriptInvoker';
import type { ModuleResult, SubstrateFinding } from './types';
import { canonical, isWithinFolded } from '../containment';

interface GitleaksRecord {
  RuleID?: string;
  Description?: string;
  File?: string;
  StartLine?: number;
  Match?: string;
  Secret?: string;
}

/**
 * SecretScannerModule — invokes `python -m qor.scripts.secret_scanner`, which shells gitleaks v8 and writes
 * findings JSON to `findings.json` in a fresh temporary folder outside the workspace (#463 PR-2 LD17, LD18 S7),
 * removed after the read. WARN-only posture: findings surface in the substrate run report; never block.
 */
export class SecretScannerModule {
  readonly name = 'secret_scanner';

  constructor(
    private readonly invoker: QorScriptInvoker,
    private readonly workspaceRoot: string,
  ) {}

  /** A result with no findings; `error` only when given. */
  private empty(ok: boolean, startedAt: number, error?: ModuleResult['error']): ModuleResult {
    const summary = { count: 0, bySeverity: { info: 0, warn: 0, high: 0 } };
    return { module: this.name, ok, findings: [], summary, durationMs: Date.now() - startedAt, ...(error ? { error } : {}) };
  }

  /** S7, before creating anything: the canonical temporary folder, or the refusal when it is inside the workspace. */
  private tempBase(): string | { kind: 'other'; message: string } {
    let tmp: string;
    try {
      tmp = canonical(os.tmpdir());
      if (!isWithinFolded(canonical(this.workspaceRoot), tmp)) return tmp;
    } catch { return { kind: 'other', message: 'secret-scan-refused:temp-canonicalization-failed' }; }
    return { kind: 'other', message: 'secret-scan-refused:temp-inside-workspace' };
  }

  async run({ stagedOnly = true }: { stagedOnly?: boolean } = {}): Promise<ModuleResult> {
    const startedAt = Date.now();
    const base = this.tempBase();
    if (typeof base !== 'string') return this.empty(false, startedAt, base);
    const tmp = fs.mkdtempSync(path.join(base, 'failsafe-secret-scan-'));
    try { return await this.scan(path.join(tmp, 'findings.json'), stagedOnly, startedAt); } finally { fs.rmSync(tmp, { recursive: true, force: true }); }
  }

  private async scan(outPath: string, stagedOnly: boolean, startedAt: number): Promise<ModuleResult> {
    const args: string[] = [];
    if (stagedOnly) args.push('--staged');
    args.push('--out', outPath);

    const invocation = await this.invoker.invoke({ module: 'secret_scanner', args, cwd: this.workspaceRoot, timeoutMs: 90_000 });

    // Spawn/timeout/missing-module: propagate immediately, no findings expected.
    if (invocation.error && invocation.error.kind !== 'other') {
      return this.empty(false, startedAt, invocation.error);
    }

    // gitleaks v8 contract: exit 0 = no findings; exit 1 = findings present;
    // exit 2 = error. If outPath was not written (exit 0, no findings), bail
    // with a clean empty result.
    if (!fs.existsSync(outPath)) {
      return this.empty(invocation.ok, startedAt, invocation.error);
    }

    let parsed: GitleaksRecord[];
    try {
      const raw = fs.readFileSync(outPath, 'utf-8');
      const json = JSON.parse(raw);
      parsed = Array.isArray(json) ? json : [];
    } catch (err) {
      return this.empty(false, startedAt, { kind: 'parse-error', message: err instanceof Error ? err.message : String(err) });
    }

    const findings: SubstrateFinding[] = parsed.map((rec) => ({
      module: this.name,
      severity: 'warn',
      rule: rec.RuleID ?? 'unknown',
      message: rec.Description ?? 'Secret detected',
      location: { file: rec.File, line: rec.StartLine },
      raw: rec,
    }));

    const summary = { count: findings.length, bySeverity: { info: 0, warn: findings.length, high: 0 } };
    return { module: this.name, ok: true, findings, summary, durationMs: Date.now() - startedAt };
  }
}
