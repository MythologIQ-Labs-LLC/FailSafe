import { describe, it } from "mocha";
import { strict as assert } from "assert";
import * as fs from "fs";
import { CommitGuard } from "../../governance/CommitGuard";
import { useHookRepo } from "./commitHookFixture";

/**
 * Other tools install a hook that keeps FailSafe's under another name and calls
 * it. Installing FailSafe again on top must still run every hook that ran
 * before, once each, and the commit must return.
 */
describe("CommitGuard: installing again over a tool that wraps FailSafe's hook", function () {
  this.timeout(30000);
  const t = useHookRepo();

  for (const [state, status] of [["cannot be reached", 401], ["allows the commit", 200]] as const) {
    for (const tool of ["framework", "tool"]) {
      it(`still runs the repository's own hook under the ${tool} when FailSafe ${state}`, async () => {
        t.original(3);
        const guard = new CommitGuard(t.repo, await t.serve(status, { allow: true }));
        await guard.install();
        if (tool === "framework") t.framework(); else t.wrap("tool", ".old");
        assert.notEqual((await t.commit()).code, 0, "stopped before installing again");
        await guard.install();
        assert.notEqual((await t.commit()).code, 0, "and still stopped after");
        assert.deepEqual(t.runs(), ["original", "original"]);
      });
    }
  }

  // A tool may refuse to run inside itself, as the framework does.
  const refuses = '[ -n "$TOOL_RUNS" ] && { echo "already running"; exit 1; }\nexport TOOL_RUNS=1';
  for (const [kind, body] of [["a tool", ""], ["a tool that refuses to run inside itself", refuses]]) {
    it(`runs each hook once after every install of FailSafe and of ${kind}`, async () => {
      t.original(0);
      const guard = new CommitGuard(t.repo, await t.closedPort());
      await guard.install();
      for (let round = 1; round <= 3; round++) {
        for (const install of [() => t.wrap("tool", ".old", body), () => guard.install()]) {
          await install();
          const before = t.runs().length;
          const r = await t.commit();
          assert.equal(r.code, 0, r.output);
          assert.deepEqual(t.runs().slice(before), ["original", "tool"], `round ${round}`);
        }
      }
    });
  }

  it("runs each hook once when the framework and another tool both wrap it", async () => {
    t.original(0);
    const guard = new CommitGuard(t.repo, await t.closedPort());
    await guard.install();
    t.wrap("tool", ".old");
    await guard.install();
    t.framework();
    t.wrap("tool", ".old");
    await guard.install();
    const r = await t.commit();
    assert.equal(r.code, 0, r.output);
    assert.deepEqual(t.runs(), ["original", "framework", "tool"]);
  });

  it("returns when there is no hook of the repository's own", async () => {
    const guard = new CommitGuard(t.repo, await t.closedPort());
    await guard.install();
    t.wrap("tool", ".old");
    await guard.install();
    const r = await t.commit();
    assert.equal(r.code, 0, r.output);
    assert.deepEqual(t.runs(), ["tool"]);
  });

  it("keeps a saved hook's name, so a hook that calls it by name still finds it", async () => {
    t.original(0);
    const guard = new CommitGuard(t.repo, await t.closedPort());
    await guard.install();
    fs.rmSync(t.hook);
    t.wrap("mine", ".failsafe-original");
    await guard.install();
    const r = await t.commit();
    assert.equal(r.code, 0, r.output);
    assert.deepEqual(t.runs(), ["original", "mine"]);
  });

  it("works when the framework was there first and is installed again", async () => {
    t.framework();
    const guard = new CommitGuard(t.repo, await t.closedPort());
    await guard.install();
    t.framework();
    await guard.install();
    const r = await t.commit();
    assert.equal(r.code, 0, r.output);
    assert.deepEqual(t.runs(), ["framework"]);
  });

  it("removing FailSafe restores the tool's hook and keeps the original running", async () => {
    t.original(3);
    const guard = new CommitGuard(t.repo, await t.closedPort());
    await guard.install();
    t.wrap("tool", ".old");
    await guard.install();
    await guard.uninstall();
    assert.match(fs.readFileSync(t.hook, "utf8"), /echo tool/);
    assert.notEqual((await t.commit()).code, 0);
    assert.deepEqual(t.runs(), ["original"]);
  });
});

describe("CommitGuard: a FailSafe hook that somebody edited", function () {
  this.timeout(30000);
  const t = useHookRepo();
  const edited = (): string => fs.readFileSync(`${t.hook}.failsafe-edited`, "utf8");

  it("is kept aside by a new install, and the original still runs", async () => {
    t.original(3);
    const guard = new CommitGuard(t.repo, await t.closedPort());
    await guard.install();
    fs.appendFileSync(t.hook, "# my note\n");
    await guard.install();
    assert.match(edited(), /# my note/);
    assert.notEqual((await t.commit()).code, 0);
    assert.deepEqual(t.runs(), ["original"]);
  });

  for (const withOriginal of [true, false]) {
    it(`is kept aside when FailSafe is removed ${withOriginal ? "and the original restored" : "with no original"}`, async () => {
      if (withOriginal) t.original(3);
      const guard = new CommitGuard(t.repo, 7777);
      await guard.install();
      fs.appendFileSync(t.hook, "# my note\n");
      await guard.uninstall();
      assert.match(edited(), /# my note/);
      assert.equal(fs.existsSync(t.hook), withOriginal);
      if (withOriginal) assert.match(fs.readFileSync(t.hook, "utf8"), /echo original/);
    });
  }

  it("never calls itself when a copy stands in as the original", async () => {
    await new CommitGuard(t.repo, await t.closedPort()).install();
    fs.writeFileSync(`${t.hook}.failsafe-original`, fs.readFileSync(t.hook, "utf8") + "# copy\n", { mode: 0o755 });
    const r = await t.commit();
    assert.equal(r.code, 0, r.output);
  });

  it("is not what a hook of the repository's own is taken for when it mentions FailSafe", async () => {
    fs.writeFileSync(t.hook, "#!/bin/sh\n# runs after FailSafe Pre-Commit Guard\nexit 3\n", { mode: 0o755 });
    const guard = new CommitGuard(t.repo, await t.closedPort());
    await guard.install();
    assert.notEqual((await t.commit()).code, 0, "it still runs");
    await guard.uninstall();
    assert.match(fs.readFileSync(t.hook, "utf8"), /exit 3/);
  });
});
