"use strict";
// #709: a release tag is refused unless HEAD is the merge commit of a sealed release branch.

const { test, after } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { execFileSync, spawnSync } = require("node:child_process");

const SCRIPTS = path.resolve(__dirname, "..", "..", "..", "scripts");
const made = [];
after(() => made.forEach((dir) => fs.rmSync(dir, { recursive: true, force: true })));

const git = (root, ...args) => execFileSync("git", args, { cwd: root, encoding: "utf8" }).trim();
const at = (root, name) => path.join(root, ...name.split("/"));
function put(root, name, text) {
  fs.mkdirSync(path.dirname(at(root, name)), { recursive: true });
  fs.writeFileSync(at(root, name), text);
}
function commit(root, message) {
  git(root, "add", "-A");
  git(root, "commit", "-qm", message);
  return git(root, "rev-parse", "HEAD");
}

/** Every file the release check reads, naming `version`, and the scripts under test. */
function release(root, version) {
  const ext = "FailSafe/extension";
  put(root, `${ext}/package.json`, JSON.stringify({ name: "x", version }));
  put(root, `${ext}/package-lock.json`, JSON.stringify({ version, lockfileVersion: 3, packages: { "": { version } } }));
  for (const name of ["CHANGELOG.md", `${ext}/CHANGELOG.md`]) put(root, name, `## [${version}]\n`);
  put(root, `${ext}/README.md`, `## What's New in v${version}\n`);
  for (const name of ["COMPONENT_HELP", "PROCESS_GUIDE"]) put(root, `${ext}/docs/${name}.md`, `v${version}`);
  put(root, "docs/BACKLOG.md", `## Version Summary\n\n| ${version} |\n\n---\n`);
}

/** main at 6.0.13 and a release branch, checked out, that is raised to 6.1.0 but not sealed. */
function repo() {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "rs-709-"));
  made.push(root);
  git(root, "init", "-q", "-b", "main");
  for (const [key, value] of [["user.name", "t"], ["user.email", "t@t"], ["commit.gpgsign", "false"], ["tag.gpgsign", "false"], ["core.autocrlf", "false"]]) git(root, "config", key, value);
  for (const name of ["release-gate.cjs", "lib/release-seal-check.cjs"]) put(root, `FailSafe/extension/scripts/${name}`, fs.readFileSync(path.join(SCRIPTS, name)));
  put(root, "docs/META_LEDGER.md", "# Ledger\n\n### Entry #1: SESSION SEAL - other plan\n\ntext\n");
  release(root, "6.0.13");
  commit(root, "6.0.13");
  git(root, "checkout", "-qb", "release/v6.1.0");
  release(root, "6.1.0");
  commit(root, "6.1.0");
  return root;
}
function seal(root, fields = {}) {
  const { sha = git(root, "rev-parse", "HEAD"), tree = git(root, "rev-parse", "HEAD:FailSafe/extension") } = fields;
  const entry = `\n### Entry #2: SESSION SEAL - plan (v6.1.0 release)\n\n**Sealed commit**: \`${sha}\`\n**Sealed extension tree**: \`${tree}\`\n`;
  fs.appendFileSync(at(root, "docs/META_LEDGER.md"), entry);
  return commit(root, "seal");
}
function merge(root, ...how) {
  git(root, "checkout", "-q", "main");
  git(root, "merge", "-q", ...(how.length ? how : ["--no-ff", "-m", "merge"]), "release/v6.1.0");
  if (how.includes("--squash")) git(root, "commit", "-qm", "squash");
  git(root, "update-ref", "refs/remotes/origin/main", "HEAD");
}
// Started outside the repository: the tag has to land in the repository that was checked.
const cli = (root, flag) => spawnSync(process.execPath, [at(root, "FailSafe/extension/scripts/release-gate.cjs"), flag], { encoding: "utf8", cwd: os.tmpdir() });
const tags = (root) => git(root, "tag");

function refuses(root, reason) {
  for (const flag of ["--tag", "--sealed"]) {
    const result = cli(root, flag);
    assert.equal(result.status, 1, result.stdout + result.stderr);
    assert.match(result.stderr, reason);
  }
  assert.equal(tags(root), "");
}

test("#709 the merge commit of a sealed release branch may be tagged, and only --tag writes the tag", () => {
  const root = repo();
  seal(root);
  merge(root);
  const checked = cli(root, "--sealed");
  assert.equal(checked.status, 0, checked.stderr);
  assert.equal(tags(root), "");
  assert.equal(cli(root, "--tag").status, 0);
  assert.equal(git(root, "rev-parse", "v6.1.0^{commit}"), git(root, "rev-parse", "HEAD"));
});

test("#709 a release without its own seal is refused, also after the merge", () => {
  const root = repo();
  refuses(root, /has no "SESSION SEAL/);
  merge(root);
  refuses(root, /has no "SESSION SEAL/);
});

test("#709 a version bump or any other file after the seal is refused; records after the seal are not", () => {
  for (const [name, reason] of [["FailSafe/extension/package.json", /FailSafe\/extension changed after the seal/], [".github/workflows/release.yml", /first \.github\/workflows\/release\.yml/], ["docs/releases/note.md", null]]) {
    const root = repo();
    seal(root);
    put(root, name, name.endsWith("package.json") ? '{"name":"y","version":"6.1.0"}' : "changed\n");
    commit(root, "after the seal");
    merge(root);
    if (reason) refuses(root, reason);
    else assert.equal(cli(root, "--sealed").status, 0);
  }
});

test("#709 the seal record itself, a squash merge and a merge onto a moved main are refused", () => {
  const branch = repo();
  seal(branch);
  refuses(branch, /not a merge commit/);
  merge(branch, "--squash");
  refuses(branch, /is not part of HEAD/);
  const moved = repo();
  seal(moved);
  git(moved, "checkout", "-q", "main");
  put(moved, "docs/SYSTEM_STATE.md", "another change on main\n");
  commit(moved, "main moved");
  merge(moved);
  refuses(moved, /not a merge commit with exactly the tree/);
});

/** A pull request from `from` that changes one governance path only, merged into the current branch. */
function mergeRecord(root, from, message) {
  const target = git(root, "branch", "--show-current");
  git(root, "checkout", "-qb", "record", from);
  put(root, ".failsafe/governance/plans/other.md", "another plan\n");
  commit(root, "another plan");
  git(root, "checkout", "-q", target);
  git(root, "merge", "-q", "--no-ff", "-m", message, "record");
}

test("#709 a later merge of governance records is refused; the release's own merge commit still passes", () => {
  const root = repo();
  seal(root);
  merge(root);
  const release = git(root, "rev-parse", "HEAD");
  mergeRecord(root, "main", "a later pull request");
  git(root, "update-ref", "refs/remotes/origin/main", "HEAD");
  refuses(root, /another merge came after the sealed commit/);
  git(root, "checkout", "-q", "--detach", release);
  assert.equal(cli(root, "--tag").status, 0);
  assert.equal(git(root, "rev-parse", "v6.1.0^{commit}"), release);
});

test("#709 main merged into the sealed release branch is refused until it is sealed again", () => {
  const root = repo();
  seal(root);
  mergeRecord(root, "main", "update branch");
  git(root, "update-ref", "refs/heads/main", "record");
  merge(root);
  refuses(root, /another merge came after the sealed commit/);
  const again = repo();
  seal(again);
  mergeRecord(again, "main", "update branch");
  git(again, "update-ref", "refs/heads/main", "record");
  seal(again);
  merge(again);
  assert.equal(cli(again, "--sealed").status, 0);
});

test("#709 a merge that is not on origin/main, a changed tracked file and a false or empty seal are refused", () => {
  const root = repo();
  seal(root);
  merge(root);
  git(root, "update-ref", "refs/remotes/origin/main", "HEAD~1");
  refuses(root, /not on origin\/main/);
  put(root, "CHANGELOG.md", "## [6.1.0]\nedited\n");
  refuses(root, /tracked files are changed/);
  for (const [fields, reason] of [[{ tree: "a".repeat(40) }, /not the tree of the sealed commit/], [{ sha: "short" }, /does not name/], [{ sha: "b".repeat(40) }, /not part of HEAD/]]) {
    const wrong = repo();
    seal(wrong, fields);
    merge(wrong);
    refuses(wrong, reason);
  }
});
