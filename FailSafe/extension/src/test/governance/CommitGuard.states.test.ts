import { describe, it } from "mocha";
import { strict as assert } from "assert";
import * as fs from "fs";
import * as path from "path";
import { CommitGuard, startCommitGuard } from "../../governance/CommitGuard";
import { renderCommitHook } from "../../governance/commitHookScript";
import { releasedHook, useHookRepo } from "./commitHookFixture";

/**
 * Every state FailSafe's hook can be found in, against every action. What must
 * hold is the same each time: the repository's own failing hook runs once and
 * stops the commit, and FailSafe is in place after Install and gone after Remove.
 */
type Edit = [string, (script: string) => string];
const EDITS: Edit[] = [
  ["unedited", (s) => s],
  ["with a line under the first", (s) => {
    const [first, ...rest] = s.split("\n");
    return [first, 'export PATH="$PATH"', ...rest].join("\n");
  }],
  ["with another first line", (s) => s.replace("#!/bin/sh", "#!/usr/bin/env sh")],
  ["with a line in the middle", (s) => s.replace("\nif [ !", "\n# my note\nif [ !")],
  ["with a line at the end", (s) => s + "# my note\n"],
];
const ACTIONS: Record<string, (g: CommitGuard) => Promise<void>> = {
  "nothing more": async () => undefined,
  "Install": (g) => g.install(),
  "Remove": (g) => g.uninstall(),
  "Install, then Remove": async (g) => { await g.install(); await g.uninstall(); },
  "Remove twice, then Install": async (g) => { await g.uninstall(); await g.uninstall(); await g.install(); },
};

describe("CommitGuard: every state against every action", function () {
  this.timeout(60000);
  const t = useHookRepo();
  const hooks = (): string[] => fs.readdirSync(path.dirname(t.hook)).filter((f) => f.startsWith("pre-commit") && !f.endsWith(".sample"));

  /** Puts one state in place, as an earlier session left it. */
  function arrange(script: string, original: boolean, wrapped: boolean): void {
    for (const f of hooks()) fs.unlinkSync(path.join(path.dirname(t.hook), f));
    fs.rmSync(path.join(t.repo, ".git", "ran"), { force: true });
    if (original) {
      t.original(3);
      fs.renameSync(t.hook, `${t.hook}.failsafe-original`);
    }
    fs.writeFileSync(t.hook, script, { mode: 0o755 });
    fs.writeFileSync(path.join(t.repo, ".git", "failsafe-hook-token"), "token");
    if (wrapped) t.wrap("tool", ".old");
  }

  async function check(action: string, port: number, original: boolean, wrapped: boolean, edited: string | null): Promise<void> {
    const guard = startCommitGuard(t.repo, () => port, (e) => { throw e; });
    await ACTIONS[action](guard);
    const removed = action.endsWith("Remove");
    if (!wrapped || !removed) assert.equal(await guard.isInstalled(), !removed && (!wrapped || action !== "nothing more"), "FailSafe's hook in place");
    if (removed && !wrapped) assert.equal(fs.existsSync(t.hook), original);
    if (edited) assert.ok(hooks().some((f) => fs.readFileSync(path.join(path.dirname(t.hook), f), "utf8") === edited), "the edited hook is kept");
    const r = await t.commit();
    assert.equal(r.code === 0, !original, r.output);
    assert.deepEqual(t.runs(), [...(original ? ["original"] : []), ...(wrapped && !original ? ["tool"] : [])]);
  }

  for (const [release, render] of [
    ["FailSafe's hook", (port: number) => renderCommitHook(port)],
    ["an earlier release's hook", (port: number, backup: string | null) => releasedHook(port, backup)],
  ] as const) {
    for (const [name, edit] of EDITS) {
      for (const wrapped of [false, true]) {
        const editedRelease = name !== "unedited" && release !== "FailSafe's hook";
        if (wrapped && editedRelease) continue; // never repaired, and the tool decides when it runs
        it(`${release} ${name}${wrapped ? ", wrapped by another tool" : ""}`, async () => {
          for (const reachable of [true, false]) {
            const port = reachable ? await t.serve(200, { allow: true }) : await t.closedPort();
            for (const original of [true, false]) {
              for (const action of Object.keys(ACTIONS)) {
                if (action === "nothing more" && editedRelease) continue; // left exactly as somebody edited it
                const script = edit(render(port, original ? `${t.hook}.failsafe-original` : null));
                arrange(script, original, wrapped);
                try {
                  await check(action, port, original, wrapped, name === "unedited" ? null : script);
                } catch (error) {
                  (error as Error).message = `${action}, FailSafe ${reachable ? "allows" : "closed"}, original ${original}: ${(error as Error).message}`;
                  throw error;
                }
              }
            }
            await t.stop();
          }
        });
      }
    }
  }

  it("an earlier release's edited hook that was saved as the original is set aside, not run", async () => {
    const saved = releasedHook(1, `${t.hook}.failsafe-original`) + "# my note\n";
    for (const action of ["nothing more", "Install", "Remove"]) {
      arrange(releasedHook(await t.serve(200, { allow: true }), `${t.hook}.failsafe-original`), false, false);
      fs.writeFileSync(`${t.hook}.failsafe-original`, saved, { mode: 0o755 });
      const guard = startCommitGuard(t.repo, () => 1, (e) => { throw e; });
      await ACTIONS[action](guard);
      assert.equal((await t.commit()).code, 0);
      assert.equal(fs.existsSync(`${t.hook}.failsafe-original`), false);
      assert.equal(fs.readFileSync(`${t.hook}.failsafe-edited`, "utf8"), saved);
      await t.stop();
    }
  });
});
