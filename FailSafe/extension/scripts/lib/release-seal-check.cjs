"use strict";
// #709: a release tag belongs on the merge commit of a sealed release. Reads commits only, writes nothing.
const { execFileSync } = require("node:child_process");

const EXTENSION = "FailSafe/extension";
// The governance paths of RELEASE_INTEGRATION_PATH.md: all that may change between the seal and the tag.
const AFTER_SEAL = /^(docs\/(META_LEDGER|SHADOW_GENOME|SYSTEM_STATE)\.md$|docs\/releases\/|\.agent\/staging\/|\.qor\/gates\/|\.qor\/session\/current$|\.failsafe\/governance\/|tools\/g4\/checkpoints\/)/;
const SEAL_ORDER = "See \"Order of a release seal\" in docs/releases/RELEASE_INTEGRATION_PATH.md";

function git(root, ...args) {
  const options = { cwd: root, encoding: "utf8", stdio: ["ignore", "pipe", "ignore"], maxBuffer: 256 * 1024 * 1024 };
  return execFileSync("git", args, options).trim();
}

/** The answer of a git command, or "" when git refuses it (unknown commit, no second parent). */
function ask(root, ...args) {
  try {
    return git(root, ...args);
  } catch {
    return "";
  }
}

function isAncestor(root, older, newer) {
  try {
    git(root, "merge-base", "--is-ancestor", older, newer);
    return true;
  } catch {
    return false;
  }
}

/** Sealed commit and extension tree from the newest release seal of this version; null without one. */
function findReleaseSeal(version, ledger) {
  const title = (entry) => entry.slice(0, entry.search(/\r?\n|$/));
  const wanted = ledger.split(/^(?=### Entry #)/m)
    .filter((entry) => /^### Entry #\d+: SESSION SEAL\b/.test(entry) && title(entry).includes(`(v${version} release)`));
  if (wanted.length === 0) return null;
  const field = (name) => (wanted.at(-1).match(new RegExp(`^\\*\\*${name}\\*\\*: \`([0-9a-f]{40})\``, "m")) || [])[1];
  return { commit: field("Sealed commit"), tree: field("Sealed extension tree") };
}

/** First reason why HEAD may not carry the release tag, or "" when it may. */
function sealProblem(version, root) {
  if (git(root, "status", "--porcelain", "--untracked-files=no")) return "tracked files are changed; the tag would not hold what was checked";
  const seal = findReleaseSeal(version, git(root, "show", "HEAD:docs/META_LEDGER.md"));
  if (!seal) return `docs/META_LEDGER.md at HEAD has no "SESSION SEAL ... (v${version} release)" entry`;
  if (!seal.commit || !seal.tree) return "the release seal does not name its sealed commit and sealed extension tree";
  if (!isAncestor(root, seal.commit, "HEAD")) return `the sealed commit ${seal.commit} is not part of HEAD (a shallow clone shows this too)`;
  if (ask(root, "rev-parse", `${seal.commit}:${EXTENSION}`) !== seal.tree) return "the sealed extension tree is not the tree of the sealed commit";
  if (ask(root, "rev-parse", `HEAD:${EXTENSION}`) !== seal.tree) return `${EXTENSION} changed after the seal (a version bump counts); seal again`;
  const others = git(root, "diff", "--no-renames", "--name-only", "-z", seal.commit, "HEAD").split("\0").filter((file) => file && !AFTER_SEAL.test(file));
  if (others.length) return `${others.length} other file(s) changed after the seal, first ${others[0]}; seal again`;
  const merged = ask(root, "rev-parse", "--verify", "HEAD^2^{tree}");
  if (merged !== git(root, "rev-parse", "HEAD^{tree}")) return "HEAD is not a merge commit with exactly the tree of the release branch";
  // Without this, a later merge that changes only governance paths would be tagged instead of the release.
  if (git(root, "rev-list", "--merges", `${seal.commit}..HEAD`) !== git(root, "rev-parse", "HEAD")) return "another merge came after the sealed commit; tag the release's own merge commit, or seal again if main was merged into the release branch";
  if (!isAncestor(root, "HEAD", "origin/main")) return "HEAD is not on origin/main; fetch, and tag only after the merge";
  return "";
}

/** One line for the release check: may HEAD carry the tag of this version? */
function releaseSealCheck(version, root) {
  let problem;
  try {
    problem = sealProblem(version, root);
  } catch (e) {
    problem = `git or the ledger could not be read: ${e.message.split("\n")[0]}`;
  }
  const message = problem ? `v${version} may not be tagged here: ${problem}. ${SEAL_ORDER}` : `HEAD is the merge commit of the sealed release v${version}`;
  return { name: "release-seal", pass: !problem, message };
}

module.exports = { findReleaseSeal, releaseSealCheck };
