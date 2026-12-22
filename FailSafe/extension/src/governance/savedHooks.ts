/**
 * The hooks CommitGuard moved aside: `pre-commit.failsafe-original`, then `.1`,
 * `.2` and so on, newest last.
 *
 * A saved hook is never renamed while it is kept. Another tool may have wrapped
 * FailSafe's hook, and that one still has to find what it stood in front of.
 */
import * as fs from "fs";
import * as path from "path";
import { BACKUP_SUFFIX, isFailSafeHook, isGeneratedCommitHook } from "./commitHookScript";

/** Where a FailSafe hook that somebody edited is kept when it is replaced. */
const EDITED_SUFFIX = ".failsafe-edited";

export function readHook(file: string): string | null {
  return fs.existsSync(file) ? fs.readFileSync(file, "utf8") : null;
}

export class SavedHooks {
  constructor(private readonly hookPath: string) {}

  /**
   * Clears the way for a FailSafe hook: a hook FailSafe did not write is saved,
   * and one of FailSafe's that somebody edited is kept but no longer runs.
   * Returns what puts it back, for when the new hook cannot be placed.
   */
  setCurrentAside(): () => void {
    this.clearFailSafeHooks();
    const current = readHook(this.hookPath);
    const isFile = fs.lstatSync(this.hookPath, { throwIfNoEntry: false }) !== undefined;
    if (!isFile || (current !== null && isGeneratedCommitHook(current))) {
      return () => undefined;
    }
    const edited = current !== null && isFailSafeHook(current);
    const target = edited ? this.next(EDITED_SUFFIX) : this.next(BACKUP_SUFFIX);
    fs.renameSync(this.hookPath, target);
    return () => fs.renameSync(target, this.hookPath);
  }

  /** The hook that runs after FailSafe's, or null when there is none. */
  newest(): string | null {
    return this.kept(BACKUP_SUFFIX).pop()?.file ?? null;
  }

  /** Earlier releases could save FailSafe's own script, edited or not, on a second install. */
  clearFailSafeHooks(): void {
    for (const { file } of this.kept(BACKUP_SUFFIX)) {
      const script = readHook(file) ?? "";
      if (isGeneratedCommitHook(script)) fs.unlinkSync(file);
      else if (isFailSafeHook(script)) fs.renameSync(file, this.next(EDITED_SUFFIX));
    }
  }

  private kept(suffix: string): { file: string; level: number }[] {
    const base = path.basename(this.hookPath) + suffix;
    const dir = path.dirname(this.hookPath);
    return (fs.existsSync(dir) ? fs.readdirSync(dir) : [])
      .filter((name) => name === base || (name.startsWith(`${base}.`) && /^[1-9]\d{0,2}$/.test(name.slice(base.length + 1))))
      .map((name) => ({ file: path.join(dir, name), level: Number(name.slice(base.length + 1)) }))
      .sort((a, b) => a.level - b.level);
  }

  private next(suffix: string): string {
    const last = this.kept(suffix).pop();
    return this.hookPath + suffix + (last ? `.${last.level + 1}` : "");
  }
}
