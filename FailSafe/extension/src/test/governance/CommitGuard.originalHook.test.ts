import { describe, it } from "mocha";
import { strict as assert } from "assert";
import * as fs from "fs";
import * as path from "path";
import { CommitGuard } from "../../governance/CommitGuard";
import { useHookRepo } from "./commitHookFixture";

/**
 * FailSafe may block a commit, but it must never switch off the pre-commit
 * hook that was there before it. These tests commit with real git.
 */
describe("CommitGuard: when FailSafe does not block", function () {
  this.timeout(30000);
  const t = useHookRepo();

  it("runs the original hook when VS Code is closed, and its failure stops the commit", async () => {
    t.original(3);
    await new CommitGuard(t.repo, await t.closedPort()).install();
    assert.notEqual((await t.commit()).code, 0, "the failing original hook must stop the commit");
    assert.deepEqual(t.runs(), ["original"]);
  });

  it("runs the original hook when the token file is missing", async () => {
    t.original(3);
    await new CommitGuard(t.repo, 1).install();
    fs.unlinkSync(path.join(t.repo, ".git", "failsafe-hook-token"));
    assert.notEqual((await t.commit()).code, 0);
    assert.deepEqual(t.runs(), ["original"]);
  });

  it("runs the original hook when the token is stale after a VS Code restart (401)", async () => {
    t.original(3);
    await new CommitGuard(t.repo, await t.serve(401, { allow: false, reason: "invalid token" })).install();
    assert.notEqual((await t.commit()).code, 0);
    assert.deepEqual(t.runs(), ["original"]);
  });

  it("runs the original hook once after FailSafe allows, and a pass commits", async () => {
    t.original(0);
    await new CommitGuard(t.repo, await t.serve(200, { allow: true })).install();
    const r = await t.commit();
    assert.equal(r.code, 0, r.output);
    assert.deepEqual(t.runs(), ["original"]);
  });

  it("commits with no original hook when VS Code is closed", async () => {
    await new CommitGuard(t.repo, await t.closedPort()).install();
    const r = await t.commit();
    assert.equal(r.code, 0, r.output);
  });

  it("keeps running the original hook from a linked worktree and after the repository moves", async () => {
    t.original(3);
    const guard = new CommitGuard(t.repo, await t.closedPort());
    await guard.install();
    t.git("-c", "core.hooksPath=/dev/null", "-c", "user.name=t", "-c", "user.email=t@t", "commit", "--allow-empty", "-m", "seed");
    const worktree = path.join(t.base, "wt");
    t.git("worktree", "add", "-q", worktree);
    assert.notEqual((await t.commit(worktree)).code, 0);
    const moved = path.join(t.base, "moved");
    fs.renameSync(t.repo, moved);
    assert.notEqual((await t.commit(moved)).code, 0);
    assert.equal(fs.readFileSync(path.join(moved, ".git", "ran"), "utf8"), "original\noriginal\n");
  });
});

describe("CommitGuard: other outcomes", function () {
  this.timeout(30000);
  const t = useHookRepo();

  it("still blocks when FailSafe blocks, without running the original hook", async () => {
    t.original(0);
    await new CommitGuard(t.repo, await t.serve(200, { allow: false, reason: "no active intent" })).install();
    const r = await t.commit();
    assert.notEqual(r.code, 0);
    assert.match(r.output, /Commit blocked: no active intent/);
    assert.deepEqual(t.runs(), []);
  });

  it("skips an original hook that is not executable, as git does", async function () {
    if (process.platform === "win32") this.skip();
    t.original(3, 0o644);
    await new CommitGuard(t.repo, await t.closedPort()).install();
    const r = await t.commit();
    assert.equal(r.code, 0, r.output);
    assert.deepEqual(t.runs(), []);
  });

  it("leaves a TOKEN the operator exported alone", async () => {
    fs.writeFileSync(t.hook, '#!/bin/sh\necho "$TOKEN" >> "$(git rev-parse --git-common-dir)/ran"\n', { mode: 0o755 });
    await new CommitGuard(t.repo, await t.closedPort()).install();
    assert.equal((await t.commit(t.repo, { TOKEN: "mine" })).code, 0);
    assert.deepEqual(t.runs(), ["mine"]);
  });

  for (const where of ["another repository", "a linked worktree"]) {
    it(`still checks a commit that the original hook makes in ${where}`, async () => {
      const other = path.join(t.base, "other");
      const guard = new CommitGuard(t.repo, 1);
      if (where === "another repository") {
        t.git("init", "-q", other);
        t.original(3);
        fs.renameSync(t.hook, path.join(other, ".git", "hooks", "pre-commit"));
        await new CommitGuard(other, 1).install();
      } else {
        t.git("-c", "user.name=t", "-c", "user.email=t@t", "commit", "--allow-empty", "-m", "seed");
        t.git("worktree", "add", "-q", other);
      }
      const inner = `[ -n "$INNER" ] && { echo inner >> '${t.repo}/.git/ran'; exit 3; }`;
      fs.writeFileSync(t.hook, `#!/bin/sh\n${inner}\nunset GIT_DIR GIT_INDEX_FILE\nINNER=1 git -C '${other}' commit --allow-empty -m x\n`, { mode: 0o755 });
      await guard.install();
      assert.notEqual((await t.commit()).code, 0);
      assert.deepEqual(t.runs(), where === "a linked worktree" ? ["inner"] : []);
    });
  }
});
