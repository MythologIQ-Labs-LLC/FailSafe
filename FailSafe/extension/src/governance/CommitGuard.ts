import * as crypto from "crypto";
import * as fs from "fs";
import * as path from "path";
import { commitHookPort, isFailSafeHook, isOutdatedCommitHook, renderCommitHook } from "./commitHookScript";
import { resolveGitDirs, GitDirs } from "./gitDirs";
import { SavedHooks, readHook } from "./savedHooks";

export class CommitGuard {
  private token: string | null = null;
  private readonly hookDir: string;
  private readonly hookPath: string;
  private readonly saved: SavedHooks;
  private readonly tokenPath: string;

  constructor(
    workspaceRoot: string,
    private readonly apiPort: number | (() => number),
    dirs?: GitDirs,
  ) {
    // #83 Phase A: worktree-correct paths. In a linked worktree `.git` is a
    // FILE — hooks live in the COMMON dir (shared across worktrees; one
    // install governs all), while the token must sit in the per-checkout
    // gitDir because the hook script reads $(git rev-parse --git-dir).
    const resolved = dirs ?? resolveGitDirs(workspaceRoot);
    this.hookDir = path.join(resolved.commonDir, "hooks");
    this.hookPath = path.join(this.hookDir, "pre-commit");
    this.saved = new SavedHooks(this.hookPath);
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
    // Written first, so a full disk fails before the operator's hook is moved.
    this.placeHookScript(this.hookPath, this.resolvePort(), () => this.saved.setCurrentAside());
    await this.persistToken();
  }

  /**
   * Replaces hooks written by an earlier release, which skipped the operator's
   * own hook whenever FailSafe was unreachable. Looks at the whole hooks folder,
   * because a tool that wraps FailSafe's hook keeps it under another name.
   * Touches only that exact script, and keeps its port and token, so what
   * FailSafe checks does not change. A hook that is not executable was switched
   * off, and stays off.
   */
  async repairInstalledHook(): Promise<boolean> {
    const others = fs.existsSync(this.hookDir) ? fs.readdirSync(this.hookDir) : [];
    let repaired = this.repair(this.hookPath);
    for (const name of others) {
      repaired = this.repair(path.join(this.hookDir, name)) || repaired;
    }
    if (repaired) this.saved.clearFailSafeHooks();
    return repaired;
  }

  private repair(file: string): boolean {
    if (!fs.statSync(file, { throwIfNoEntry: false })?.isFile()) {
      return false;
    }
    const script = readHook(file);
    if (script === null || !isOutdatedCommitHook(script) || !this.isExecutable(file)) {
      return false;
    }
    return this.placeHookScript(file, commitHookPort(script) ?? this.resolvePort(), () => {
      // Another window may have removed or replaced the hook since it was read.
      if (readHook(file) !== script) {
        return null;
      }
      return () => undefined;
    });
  }

  async uninstall(): Promise<void> {
    // Only a hook that is still FailSafe's is removed. An earlier uninstall()
    // may have restored the operator's hook, or somebody may have written
    // another one there; both stay.
    if (!fs.existsSync(this.hookPath) || (await this.isInstalled())) {
      this.removeHook();
    }
    if (fs.existsSync(this.tokenPath)) {
      fs.unlinkSync(this.tokenPath);
    }
    this.token = null;
  }

  async isInstalled(): Promise<boolean> {
    const script = readHook(this.hookPath);
    return script !== null && isFailSafeHook(script);
  }

  private removeHook(): void {
    this.saved.setCurrentAside(); // keeps a FailSafe hook that somebody edited
    const previous = this.saved.newest();
    if (previous !== null) {
      fs.renameSync(previous, this.hookPath);
    } else {
      fs.rmSync(this.hookPath, { force: true });
    }
  }

  /** Windows has no executable bit, so there every hook counts as executable. */
  private isExecutable(file: string): boolean {
    return process.platform === "win32" || (fs.statSync(file).mode & 0o111) !== 0;
  }

  /** Lazy port: the hook carries the ConsoleServer's bound port, not a constant. */
  private resolvePort(): number {
    return typeof this.apiPort === "function" ? this.apiPort() : this.apiPort;
  }

  /**
   * Writes the script beside `file`, lets `prepare` clear the way, then renames
   * it into place, so git never runs half a script. Places nothing when
   * `prepare` returns null. What it does return undoes it if the rename fails.
   */
  private placeHookScript(file: string, port: number | string, prepare: () => (() => void) | null): boolean {
    fs.mkdirSync(this.hookDir, { recursive: true });
    const temp = `${file}.failsafe-${process.pid}.tmp`;
    try {
      fs.writeFileSync(temp, renderCommitHook(port), { mode: 0o755 });
      const undo = prepare();
      if (undo === null) return false;
      try {
        fs.renameSync(temp, file);
      } catch (error) {
        undo();
        throw error;
      }
      return true;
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
