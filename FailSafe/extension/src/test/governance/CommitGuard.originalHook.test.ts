import { describe, it, beforeEach, afterEach } from "mocha";
import { strict as assert } from "assert";
import { spawn, spawnSync } from "child_process";
import * as fs from "fs";
import * as http from "http";
import type { AddressInfo } from "net";
import * as os from "os";
import * as path from "path";
import { CommitGuard } from "../../governance/CommitGuard";

/**
 * FailSafe may block a commit, but it must never switch off the pre-commit
 * hook that was there before it. These tests commit with real git.
 */
describe("CommitGuard keeps the original hook running", function () {
  this.timeout(30000);
  let base: string;
  let repo: string;
  let hook: string;
  let ran: string;
  let server: http.Server | null;

  /** The script v4.3.0 through v6.0.13 installed, byte for byte. */
  const releasedHook = (port: number, backup: string | null): string => [
    '#!/bin/sh',
    '# FailSafe Pre-Commit Guard — thin client querying commit-check endpoint',
    `FAILSAFE_PORT="${port}"`,
    'TOKEN_FILE="$(git rev-parse --git-dir)/failsafe-hook-token"',
    '',
    'if [ ! -f "$TOKEN_FILE" ]; then',
    '  exit 0',
    'fi',
    '',
    'TOKEN=$(cat "$TOKEN_FILE")',
    'response=$(curl -sf --max-time 2 \\',
    '  -H "X-FailSafe-Token: $TOKEN" \\',
    '  "http://127.0.0.1:${FAILSAFE_PORT}/api/v1/governance/commit-check" 2>/dev/null)',
    '',
    'if [ $? -ne 0 ]; then',
    '  exit 0',
    'fi',
    '',
    'allow=$(echo "$response" | grep -o \'"allow":true\')',
    'if [ -z "$allow" ]; then',
    '  reason=$(echo "$response" | grep -o \'"reason":"[^"]*"\' | cut -d\'"\' -f4)',
    '  echo "[FailSafe] Commit blocked: $reason"',
    '  exit 1',
    'fi',
    (backup ? `\n# Chain to original hook\n"${backup}" "$@" || exit $?\n` : '') + 'exit 0',
    '',
  ].join("\n");

  function git(...args: string[]): string {
    const r = spawnSync("git", args, { cwd: repo, encoding: "utf8" });
    assert.equal(r.status, 0, `git ${args.join(" ")} failed: ${r.stderr}`);
    return r.stdout.trim();
  }

  /** Async, so a server in this process can answer the hook. */
  function commit(cwd = repo): Promise<{ code: number | null; output: string }> {
    return new Promise((resolve, reject) => {
      const child = spawn("git", ["-c", "user.name=t", "-c", "user.email=t@t", "commit", "--allow-empty", "-m", "x"], { cwd });
      let output = "";
      child.stdout.on("data", (d) => { output += d; });
      child.stderr.on("data", (d) => { output += d; });
      child.on("error", reject);
      child.on("close", (code) => resolve({ code, output }));
    });
  }

  function original(exit: number, mode = 0o755, name = "original"): void {
    fs.writeFileSync(hook, `#!/bin/sh\necho ${name} >> "$(git rev-parse --git-common-dir)/ran"\nexit ${exit}\n`, { mode });
    fs.chmodSync(hook, mode);
  }

  const runs = (): string[] => (fs.existsSync(ran) ? fs.readFileSync(ran, "utf8").trim().split("\n") : []);

  function serve(status: number, body: unknown): Promise<number> {
    server = http.createServer((_req, res) => { res.statusCode = status; res.end(JSON.stringify(body)); });
    return new Promise((resolve) => server!.listen(0, "127.0.0.1", () => resolve((server!.address() as AddressInfo).port)));
  }

  /** A port with nothing listening on it: VS Code closed. */
  async function closedPort(): Promise<number> {
    const port = await serve(200, {});
    await new Promise((resolve) => server!.close(resolve));
    server = null;
    return port;
  }

  beforeEach(() => {
    base = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), "cg $HOME ")));
    repo = path.join(base, "repo");
    ran = path.join(repo, ".git", "ran");
    fs.mkdirSync(repo);
    git("init", "-q");
    hook = path.join(repo, ".git", "hooks", "pre-commit");
    fs.mkdirSync(path.dirname(hook), { recursive: true });
    server = null;
  });

  afterEach(async () => {
    if (server) await new Promise((resolve) => server!.close(resolve));
    try { fs.rmSync(base, { recursive: true, force: true }); } catch { /* Windows temp-dir locks */ }
  });

  describe("when FailSafe does not block", () => {
    it("runs the original hook when VS Code is closed, and its failure stops the commit", async () => {
      original(3);
      await new CommitGuard(repo, await closedPort()).install();
      assert.notEqual((await commit()).code, 0, "the failing original hook must stop the commit");
      assert.deepEqual(runs(), ["original"]);
    });

    it("runs the original hook when the token file is missing", async () => {
      original(3);
      await new CommitGuard(repo, 1).install();
      fs.unlinkSync(path.join(repo, ".git", "failsafe-hook-token"));
      assert.notEqual((await commit()).code, 0);
      assert.deepEqual(runs(), ["original"]);
    });

    it("runs the original hook when the token is stale after a VS Code restart (401)", async () => {
      original(3);
      await new CommitGuard(repo, await serve(401, { allow: false, reason: "invalid token" })).install();
      assert.notEqual((await commit()).code, 0);
      assert.deepEqual(runs(), ["original"]);
    });

    it("runs the original hook once after FailSafe allows, and a pass commits", async () => {
      original(0);
      await new CommitGuard(repo, await serve(200, { allow: true })).install();
      const r = await commit();
      assert.equal(r.code, 0, r.output);
      assert.deepEqual(runs(), ["original"]);
    });

    it("commits with no original hook when VS Code is closed", async () => {
      await new CommitGuard(repo, await closedPort()).install();
      const r = await commit();
      assert.equal(r.code, 0, r.output);
    });

    it("keeps running the original hook from a linked worktree and after the repository moves", async () => {
      original(3);
      const guard = new CommitGuard(repo, await closedPort());
      await guard.install();
      git("-c", "core.hooksPath=/dev/null", "-c", "user.name=t", "-c", "user.email=t@t", "commit", "--allow-empty", "-m", "seed");
      const worktree = path.join(base, "wt");
      git("worktree", "add", "-q", worktree);
      assert.notEqual((await commit(worktree)).code, 0);
      const moved = path.join(base, "moved");
      fs.renameSync(repo, moved);
      assert.notEqual((await commit(moved)).code, 0);
      assert.equal(fs.readFileSync(path.join(moved, ".git", "ran"), "utf8"), "original\noriginal\n");
    });
  });

  it("still blocks when FailSafe blocks, without running the original hook", async () => {
    original(0);
    await new CommitGuard(repo, await serve(200, { allow: false, reason: "no active intent" })).install();
    const r = await commit();
    assert.notEqual(r.code, 0);
    assert.match(r.output, /Commit blocked: no active intent/);
    assert.deepEqual(runs(), []);
  });

  it("skips an original hook that is not executable, as git does", async function () {
    if (process.platform === "win32") this.skip();
    original(3, 0o644);
    await new CommitGuard(repo, await closedPort()).install();
    const r = await commit();
    assert.equal(r.code, 0, r.output);
    assert.deepEqual(runs(), []);
  });

  describe("repairing a hook from an earlier release", () => {
    const backup = (): string => `${hook}.failsafe-original`;

    it("the released script skipped the original hook; the repaired one runs it, on the same port", async () => {
      const port = await closedPort();
      original(3);
      fs.renameSync(hook, backup());
      fs.writeFileSync(hook, releasedHook(port, backup()), { mode: 0o755 });
      assert.equal((await commit()).code, 0, "the released script lets the commit through");
      assert.deepEqual(runs(), [], "and never ran the original hook");

      assert.equal(await new CommitGuard(repo, 7777).repairInstalledHook(), true);
      assert.ok(fs.readFileSync(hook, "utf8").includes(`FAILSAFE_PORT="${port}"`));
      assert.notEqual((await commit()).code, 0);
      assert.deepEqual(runs(), ["original"]);
    });

    it("repairs a released script that had no original hook", async () => {
      fs.writeFileSync(hook, releasedHook(9412, null), { mode: 0o755 });
      assert.equal(await new CommitGuard(repo, 7777).repairInstalledHook(), true);
      assert.equal(await new CommitGuard(repo, 7777).repairInstalledHook(), false, "nothing left to repair");
    });

    it("leaves a hook that was switched off with chmod off", async function () {
      if (process.platform === "win32") this.skip();
      fs.writeFileSync(hook, releasedHook(9412, null), { mode: 0o644 });
      assert.equal(await new CommitGuard(repo, 7777).repairInstalledHook(), false);
      assert.equal(fs.statSync(hook).mode & 0o111, 0);
    });

    it("leaves an edited FailSafe hook, another hook and an empty hooks folder alone", async () => {
      const guard = new CommitGuard(repo, 7777);
      assert.equal(await guard.repairInstalledHook(), false);
      assert.equal(fs.existsSync(hook), false, "never installs a hook nobody asked for");
      for (const content of [releasedHook(9412, null).replace("exit 0\n", "npm test\nexit 0\n"), "#!/bin/sh\nnpm test\n"]) {
        fs.writeFileSync(hook, content, { mode: 0o755 });
        assert.equal(await guard.repairInstalledHook(), false);
        assert.equal(fs.readFileSync(hook, "utf8"), content);
      }
    });
  });

  describe("hooks that would run FailSafe again", () => {
    it("sets an edited FailSafe hook aside and still runs the original", async () => {
      original(3);
      const guard = new CommitGuard(repo, await closedPort());
      await guard.install();
      fs.appendFileSync(hook, "# my note\n");
      await guard.install();
      assert.match(fs.readFileSync(`${hook}.failsafe-edited.1`, "utf8"), /# my note/);
      assert.notEqual((await commit()).code, 0);
      assert.deepEqual(runs(), ["original"]);
      await guard.uninstall();
      assert.match(fs.readFileSync(hook, "utf8"), /echo original/);
    });

    it("never calls itself when a copy of the script stands in as the original", async () => {
      await new CommitGuard(repo, await closedPort()).install();
      fs.writeFileSync(`${hook}.failsafe-original`, fs.readFileSync(hook, "utf8") + "# copy\n", { mode: 0o755 });
      const r = await commit();
      assert.equal(r.code, 0, r.output);
    });

    it("works when the pre-commit framework is installed again over FailSafe's hook", async () => {
      // What the framework's hook does: refuse to be its own legacy hook, then run the legacy hook, then its checks.
      const framework = [
        "#!/bin/sh", "# File generated by pre-commit: https://pre-commit.com",
        '[ -n "$PRE_COMMIT_RUNNING_LEGACY" ] && { echo "migration mode bug"; exit 1; }',
        'if [ -x "$0.legacy" ]; then PRE_COMMIT_RUNNING_LEGACY=1 "$0.legacy" "$@" || exit 1; fi',
        'echo framework >> "$(git rev-parse --git-common-dir)/ran"', "",
      ].join("\n");
      fs.writeFileSync(hook, framework, { mode: 0o755 });
      const guard = new CommitGuard(repo, await closedPort());
      await guard.install();
      fs.renameSync(hook, `${hook}.legacy`);
      fs.writeFileSync(hook, framework, { mode: 0o755 });
      const first = await commit();
      assert.equal(first.code, 0, first.output);
      await guard.install();
      const second = await commit();
      assert.equal(second.code, 0, second.output);
      assert.deepEqual(runs(), ["framework", "framework"]);
    });
  });

  it("a failed write leaves the original hook in place", async function () {
    original(3);
    const guard = new CommitGuard(repo, () => { throw new Error("no port"); });
    await assert.rejects(guard.install(), /no port/);
    const full = new CommitGuard(repo, 7777);
    fs.mkdirSync(`${hook}.failsafe-${process.pid}.tmp`); // the write now fails, as on a full disk
    await assert.rejects(full.install());
    assert.match(fs.readFileSync(hook, "utf8"), /echo original/);
    assert.equal(fs.existsSync(`${hook}.failsafe-original`), false);
  });

  it("is repaired when the governance layer starts", () => {
    const source = fs.readFileSync(path.resolve(__dirname, "../../../src/extension/bootstrapGovernance.ts"), "utf8");
    assert.match(source, /^\s*void commitGuard\.repairInstalledHook\(\)/m);
  });

  describe("installing again and removing", () => {
    it("a second install never mistakes FailSafe's own hook for the original", async () => {
      const guard = new CommitGuard(repo, 7777);
      await guard.install();
      await guard.install();
      assert.equal(fs.existsSync(`${hook}.failsafe-original`), false);
      await guard.uninstall();
      assert.equal(fs.existsSync(hook), false, "removing leaves no FailSafe hook behind");
    });

    it("removes a FailSafe script that an earlier release backed up as the original", async () => {
      fs.writeFileSync(`${hook}.failsafe-original`, releasedHook(7777, null), { mode: 0o755 });
      fs.writeFileSync(hook, releasedHook(7777, `${hook}.failsafe-original`), { mode: 0o755 });
      await new CommitGuard(repo, 7777).uninstall();
      assert.equal(fs.existsSync(hook), false);
      assert.equal(fs.existsSync(`${hook}.failsafe-original`), false);
    });

    it("installing over a hook that replaced FailSafe's runs the newer one and keeps the older", async () => {
      const guard = new CommitGuard(repo, await closedPort());
      original(0, 0o755, "first");
      await guard.install();
      original(0, 0o755, "second");
      await guard.install();
      assert.equal((await commit()).code, 0);
      assert.deepEqual(runs(), ["second"]);
      assert.match(fs.readFileSync(`${hook}.failsafe-original.1`, "utf8"), /echo first/);
    });

    it("removing never overwrites a hook that replaced FailSafe's", async () => {
      const guard = new CommitGuard(repo, 7777);
      original(0, 0o755, "first");
      await guard.install();
      original(0, 0o755, "second");
      await guard.uninstall();
      assert.match(fs.readFileSync(hook, "utf8"), /echo second/);
    });
  });
});
