import * as crypto from "crypto";
import * as fs from "fs";
import * as path from "path";
import {
  BACKUP_SUFFIX,
  EDITED_SUFFIX,
  HOOK_MARKER,
  commitHookPort,
  isGeneratedCommitHook,
  isOutdatedCommitHook,
  renderCommitHook,
} from "./commitHookScript";
import { resolveGitDirs, GitDirs } from "./gitDirs";

export interface HookDetection {
  exists: boolean;
  path: string;
  type: "raw" | "husky" | "pre-commit-framework" | "none";
}

export class CommitGuard {
  private token: string | null = null;
  private readonly commonDir: string;
  private readonly hookDir: string;
  private readonly hookPath: string;
  private readonly backupPath: string;
  private readonly tokenPath: string;

  constructor(
    private readonly workspaceRoot: string,
    private readonly apiPort: number | (() => number),
    dirs?: GitDirs,
  ) {
    // #83 Phase A: worktree-correct paths. In a linked worktree `.git` is a
    // FILE — hooks live in the COMMON dir (shared across worktrees; one
    // install governs all), while the token must sit in the per-checkout
    // gitDir because the hook script reads $(git rev-parse --git-dir).
    const resolved = dirs ?? resolveGitDirs(workspaceRoot);
    this.commonDir = resolved.commonDir;
    this.hookDir = path.join(resolved.commonDir, "hooks");
    this.hookPath = path.join(this.hookDir, "pre-commit");
    this.backupPath = this.hookPath + BACKUP_SUFFIX;
    this.tokenPath = path.join(resolved.gitDir, "failsafe-hook-token");
  }

  generateToken(): string {
    this.token = crypto.randomUUID();
    return this.token;
  }

  validateToken(t: string): boolean {
    if (!this.token || !t) {
      return false;
    }
    const expected = Buffer.from(this.token, "utf8");
    const received = Buffer.from(t, "utf8");
    if (expected.length !== received.length) {
      return false;
    }
    return crypto.timingSafeEqual(expected, received);
  }

  async install(): Promise<void> {
    const detection = await this.detectExistingHooks();
    // Written first, so a full disk fails before the operator's hook is moved.
    this.placeHookScript(this.resolvePort(), () => {
      this.chainExistingHook(detection);
      return true;
    });
    await this.persistToken();
  }

  /**
   * Replaces a hook written by an earlier release, which skipped the operator's
   * own hook whenever FailSafe was unreachable. Touches only that exact script,
   * and keeps its port and token, so what FailSafe checks does not change. A
   * hook that is not executable was switched off, and stays off.
   */
  async repairInstalledHook(): Promise<boolean> {
    const script = this.read(this.hookPath);
    if (script === null || !isOutdatedCommitHook(script) || !this.isExecutable(this.hookPath)) {
      return false;
    }
    return this.placeHookScript(commitHookPort(script) ?? this.resolvePort(), () => {
      // Another window may have removed or replaced the hook since it was read.
      if (this.read(this.hookPath) !== script) {
        return false;
      }
      this.dropGeneratedBackup();
      return true;
    });
  }

  async uninstall(): Promise<void> {
    this.dropGeneratedBackup();
    const hookIsOurs = await this.isInstalled();
    if (fs.existsSync(this.backupPath) && (hookIsOurs || !fs.existsSync(this.hookPath))) {
      fs.renameSync(this.backupPath, this.hookPath);
    } else if (hookIsOurs) {
      // Only remove hookPath if it is still FailSafe's own script. A prior
      // uninstall() may already have consumed the backup and restored the
      // user's real hook (or another actor may have written an unrelated
      // file there); unconditionally deleting it would destroy that file.
      fs.unlinkSync(this.hookPath);
    }
    if (fs.existsSync(this.tokenPath)) {
      fs.unlinkSync(this.tokenPath);
    }
    this.token = null;
  }

  async isInstalled(): Promise<boolean> {
    return this.read(this.hookPath)?.includes(HOOK_MARKER) ?? false;
  }

  private read(file: string): string | null {
    return fs.existsSync(file) ? fs.readFileSync(file, "utf8") : null;
  }

  /** Windows has no executable bit, so there every hook counts as executable. */
  private isExecutable(file: string): boolean {
    return process.platform === "win32" || (fs.statSync(file).mode & 0o111) !== 0;
  }

  /** Earlier releases could back up FailSafe's own script on a second install. */
  private dropGeneratedBackup(): void {
    const backup = this.read(this.backupPath);
    if (backup !== null && isGeneratedCommitHook(backup)) {
      fs.unlinkSync(this.backupPath);
    }
  }

  private async detectExistingHooks(): Promise<HookDetection> {
    if (
      fs.existsSync(path.join(this.workspaceRoot, ".pre-commit-config.yaml"))
    ) {
      return {
        exists: true,
        path: this.hookPath,
        type: "pre-commit-framework",
      };
    }
    if (this.readGitConfigHooksPath() !== null) {
      return { exists: true, path: this.hookPath, type: "husky" };
    }
    if (fs.existsSync(this.hookPath)) {
      return { exists: true, path: this.hookPath, type: "raw" };
    }
    return { exists: false, path: this.hookPath, type: "none" };
  }

  /** Reads core.hooksPath from the shared git config without spawning a shell process. */
  private readGitConfigHooksPath(): string | null {
    const gitConfigPath = path.join(this.commonDir, "config");
    if (!fs.existsSync(gitConfigPath)) {
      return null;
    }
    const content = fs.readFileSync(gitConfigPath, "utf8");
    const match = content.match(/^\s*hooksPath\s*=\s*(.+)$/m);
    return match ? match[1].trim() : null;
  }

  private chainExistingHook(detection: HookDetection): void {
    if (!detection.exists || detection.type === "none") {
      return;
    }
    this.dropGeneratedBackup();
    const current = this.read(this.hookPath);
    if (current === null || isGeneratedCommitHook(current)) {
      return;
    }
    // An edited FailSafe hook is not the repository's own hook, so it is kept
    // but no longer runs, and the backup it stood in front of stays in place.
    if (current.includes(HOOK_MARKER)) {
      fs.renameSync(this.hookPath, this.freePath(this.hookPath + EDITED_SUFFIX));
      return;
    }
    // The hook in place is the one git runs today, so it is the one to keep
    // running. An older backup is set aside, never overwritten.
    if (fs.existsSync(this.backupPath)) {
      fs.renameSync(this.backupPath, this.freePath(this.backupPath));
    }
    fs.renameSync(this.hookPath, this.backupPath);
  }

  private freePath(base: string): string {
    let n = 1;
    while (fs.existsSync(`${base}.${n}`)) n++;
    return `${base}.${n}`;
  }

  /** Lazy port: the hook carries the ConsoleServer's bound port, not a constant. */
  private resolvePort(): number {
    return typeof this.apiPort === "function" ? this.apiPort() : this.apiPort;
  }

  /**
   * Writes the script beside the hook, lets `prepare` clear the way, then
   * renames it into place, so git never runs half a script. Places nothing
   * when `prepare` returns false.
   */
  private placeHookScript(port: number | string, prepare: () => boolean): boolean {
    fs.mkdirSync(this.hookDir, { recursive: true });
    const temp = `${this.hookPath}.failsafe-${process.pid}.tmp`;
    try {
      fs.writeFileSync(temp, renderCommitHook(port), { mode: 0o755 });
      const ready = prepare();
      if (ready) fs.renameSync(temp, this.hookPath);
      return ready;
    } finally {
      fs.rmSync(temp, { force: true });
    }
  }

  private async persistToken(): Promise<void> {
    const token = this.generateToken();
    // Note: mode 0600 is POSIX-only; on Windows this has no effect (NTFS ignores POSIX permission bits)
    fs.writeFileSync(this.tokenPath, token, { mode: 0o600 });
  }
}

/**
 * The guard FailSafe runs with. Starting it also repairs a hook from an earlier
 * release, which could skip the repository's own pre-commit hook.
 */
export function startCommitGuard(
  workspaceRoot: string,
  apiPort: () => number,
  onRepairFailed: (error: unknown) => void,
): CommitGuard {
  const guard = new CommitGuard(workspaceRoot, apiPort);
  void guard.repairInstalledHook().catch(onRepairFailed);
  return guard;
}
