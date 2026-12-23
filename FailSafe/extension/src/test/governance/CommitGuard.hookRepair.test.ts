import { describe, it } from "mocha";
import { strict as assert } from "assert";
import * as fs from "fs";
import nodeFs from "fs";
import * as path from "path";
import { CommitGuard, startCommitGuard } from "../../governance/CommitGuard";
import { releasedHook, useHookRepo } from "./commitHookFixture";

describe("CommitGuard: repairing a hook from an earlier release", function () {
  this.timeout(30000);
  const t = useHookRepo();

  const backup = (): string => `${t.hook}.failsafe-original`;

  it("the released script skipped the original hook; the repaired one runs it, on the same port", async () => {
    const port = await t.closedPort();
    t.original(3);
    fs.renameSync(t.hook, backup());
    fs.writeFileSync(t.hook, releasedHook(port, backup()), { mode: 0o755 });
    assert.equal((await t.commit()).code, 0, "the released script lets the commit through");
    assert.deepEqual(t.runs(), [], "and never ran the original hook");

    assert.equal(await new CommitGuard(t.repo, 7777).repairInstalledHook(), true);
    assert.ok(fs.readFileSync(t.hook, "utf8").includes(`FAILSAFE_PORT="${port}"`));
    assert.notEqual((await t.commit()).code, 0);
    assert.deepEqual(t.runs(), ["original"]);
  });

  it("repairs a released script that had no original hook", async () => {
    fs.writeFileSync(t.hook, releasedHook(9412, null), { mode: 0o755 });
    assert.equal(await new CommitGuard(t.repo, 7777).repairInstalledHook(), true);
    assert.equal(await new CommitGuard(t.repo, 7777).repairInstalledHook(), false, "nothing left to repair");
  });

  it("leaves a hook that was switched off with chmod off", async function () {
    if (process.platform === "win32") this.skip();
    fs.writeFileSync(t.hook, releasedHook(9412, null), { mode: 0o644 });
    assert.equal(await new CommitGuard(t.repo, 7777).repairInstalledHook(), false);
    assert.equal(fs.statSync(t.hook).mode & 0o111, 0);
  });

  it("repairs a released script that another tool wrapped and keeps under its own name", async () => {
    const port = await t.closedPort();
    t.original(3);
    fs.renameSync(t.hook, backup());
    fs.writeFileSync(t.hook, releasedHook(port, backup()), { mode: 0o755 });
    t.wrap("tool", ".old");
    assert.equal((await t.commit()).code, 0, "the released script skips the original");
    assert.equal(await new CommitGuard(t.repo, 7777).repairInstalledHook(), true);
    assert.notEqual((await t.commit()).code, 0);
    assert.deepEqual(t.runs(), ["tool", "original"]);
  });

  it("does not replace a hook that somebody else changes during the repair", async () => {
    fs.writeFileSync(t.hook, releasedHook(9412, null).replace("9412", ""), { mode: 0o755 });
    const other = "#!/bin/sh\nnpm test\n";
    const guard = new CommitGuard(t.repo, () => { fs.writeFileSync(t.hook, other); return 7777; });
    assert.equal(await guard.repairInstalledHook(), false);
    assert.equal(fs.readFileSync(t.hook, "utf8"), other);
  });

  it("leaves an edited FailSafe hook, another hook and an empty hooks folder alone", async () => {
    const guard = new CommitGuard(t.repo, 7777);
    assert.equal(await guard.repairInstalledHook(), false);
    assert.equal(fs.existsSync(t.hook), false, "never installs a hook nobody asked for");
    for (const content of [releasedHook(9412, null).replace("exit 0\n", "npm test\nexit 0\n"), "#!/bin/sh\nnpm test\n"]) {
      fs.writeFileSync(t.hook, content, { mode: 0o755 });
      assert.equal(await guard.repairInstalledHook(), false);
      assert.equal(fs.readFileSync(t.hook, "utf8"), content);
    }
  });
});

describe("CommitGuard: installing again and removing", function () {
  this.timeout(30000);
  const t = useHookRepo();

  it("a second install never mistakes FailSafe's own hook for the original", async () => {
    const guard = new CommitGuard(t.repo, 7777);
    await guard.install();
    await guard.install();
    assert.equal(fs.existsSync(`${t.hook}.failsafe-original`), false);
    await guard.uninstall();
    assert.equal(fs.existsSync(t.hook), false, "removing leaves no FailSafe hook behind");
  });

  it("removes a FailSafe script that an earlier release backed up as the original", async () => {
    fs.writeFileSync(`${t.hook}.failsafe-original`, releasedHook(7777, null), { mode: 0o755 });
    fs.writeFileSync(t.hook, releasedHook(7777, `${t.hook}.failsafe-original`), { mode: 0o755 });
    await new CommitGuard(t.repo, 7777).uninstall();
    assert.equal(fs.existsSync(t.hook), false);
    assert.equal(fs.existsSync(`${t.hook}.failsafe-original`), false);
  });

  it("installing over a hook that replaced FailSafe's runs the newer one and keeps the older", async () => {
    const guard = new CommitGuard(t.repo, await t.closedPort());
    t.original(0, 0o755, "first");
    await guard.install();
    t.original(0, 0o755, "second");
    await guard.install();
    assert.equal((await t.commit()).code, 0);
    assert.deepEqual(t.runs(), ["second"]);
    assert.match(fs.readFileSync(`${t.hook}.failsafe-original`, "utf8"), /echo first/);
  });

  it("removing never overwrites a hook that replaced FailSafe's", async () => {
    const guard = new CommitGuard(t.repo, 7777);
    t.original(0, 0o755, "first");
    await guard.install();
    t.original(0, 0o755, "second");
    await guard.uninstall();
    assert.match(fs.readFileSync(t.hook, "utf8"), /echo second/);
  });
});

describe("CommitGuard: failure and startup", function () {
  this.timeout(30000);
  const t = useHookRepo();

  it("a failed write leaves the original hook in place", async function () {
    t.original(3);
    const guard = new CommitGuard(t.repo, () => { throw new Error("no port"); });
    await assert.rejects(guard.install(), /no port/);
    const full = new CommitGuard(t.repo, 7777);
    fs.mkdirSync(`${t.hook}.failsafe-${process.pid}.tmp`); // the write now fails, as on a full disk
    await assert.rejects(full.install());
    assert.match(fs.readFileSync(t.hook, "utf8"), /echo original/);
    assert.equal(fs.existsSync(`${t.hook}.failsafe-original`), false);
  });

  it("puts the original hook back when FailSafe's cannot be put in its place", async () => {
    t.original(3);
    const real = nodeFs.renameSync;
    nodeFs.renameSync = (from, to) => {
      if (String(from).endsWith(".tmp")) throw new Error("rename refused");
      real(from, to);
    };
    try {
      await assert.rejects(new CommitGuard(t.repo, 7777).install(), /rename refused/);
    } finally {
      nodeFs.renameSync = real;
    }
    assert.match(fs.readFileSync(t.hook, "utf8"), /echo original/);
    assert.deepEqual(fs.readdirSync(path.dirname(t.hook)).filter((f) => f.includes("failsafe")), []);
  });

  it("starting the guard repairs the installed hook", () => {
    const failures: unknown[] = [];
    fs.writeFileSync(t.hook, releasedHook(9412, null), { mode: 0o755 });
    startCommitGuard(t.repo, () => 7777, (e) => failures.push(e));
    assert.match(fs.readFileSync(t.hook, "utf8"), /run_original_hook/);
    assert.deepEqual(failures, []);
  });

  it("starting the guard reports a repair that could not be written", async () => {
    const failures: unknown[] = [];
    const released = releasedHook(9412, null);
    fs.writeFileSync(t.hook, released, { mode: 0o755 });
    fs.mkdirSync(`${t.hook}.failsafe-${process.pid}.tmp`); // the write now fails, as on a full disk
    startCommitGuard(t.repo, () => 7777, (e) => failures.push(e));
    await new Promise((resolve) => setImmediate(resolve));
    assert.equal(failures.length, 1);
    assert.equal(fs.readFileSync(t.hook, "utf8"), released);
  });
});
