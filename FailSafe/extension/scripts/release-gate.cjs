/**
 * release-gate.cjs — Local release validation and version management.
 *
 * Exports:
 *   bumpVersion(version, level) — returns new version string
 *   preflight(version, extDir, rootDir) — returns { pass, checks[] }
 *
 * CLI:
 *   node release-gate.cjs --preflight
 *   node release-gate.cjs --bump <patch|minor|major>
 *   node release-gate.cjs --sealed   (may HEAD carry the release tag? writes nothing)
 *   node release-gate.cjs --tag
 */

const fs = require("fs");
const path = require("path");
const { execSync } = require("child_process");

// ── Pure functions (exported for testing) ──────────────────────────

function bumpVersion(version, level) {
  const match = version.match(/^(\d+)\.(\d+)\.(\d+)$/);
  if (!match) throw new Error(`Invalid version format: ${version}`);
  let [, major, minor, patch] = match.map(Number);
  switch (level) {
    case "major":
      major++;
      minor = 0;
      patch = 0;
      break;
    case "minor":
      minor++;
      patch = 0;
      break;
    case "patch":
      patch++;
      break;
    default:
      throw new Error(`Invalid bump level: ${level}`);
  }
  return `${major}.${minor}.${patch}`;
}

const readText = (file) => (fs.existsSync(file) ? fs.readFileSync(file, "utf8") : "");

const LOCK_COMMAND = "npm install --package-lock-only --ignore-scripts";

/** The version in the manifest and the two in the lock; a missing or broken file throws. */
function manifestVersions(extDir) {
  const read = (name) => JSON.parse(fs.readFileSync(path.join(extDir, name), "utf8"));
  const manifest = read("package.json").version;
  const lock = read("package-lock.json");
  const root = lock && lock.packages && lock.packages[""];
  if (!root || !lock.version || !root.version) throw new Error("package-lock.json has no root version");
  return { manifest, locked: [lock.version, root.version] };
}

/** #709: npm keeps the version in the manifest and twice in the lock; all must name the release. */
function manifestVersionCheck(version, extDir) {
  const result = (pass, message) => ({ name: "manifest-versions", pass, message });
  let found;
  try {
    found = manifestVersions(extDir);
  } catch (e) {
    return result(false, `package.json and package-lock.json must be readable: ${e.message}. Restore the file from git`);
  }
  if (found.manifest !== version) return result(false, `package.json must be at ${version}; found ${found.manifest}`);
  if (found.locked.every((v) => v === version)) {
    return result(true, `package.json and package-lock.json (two fields) are at ${version}`);
  }
  return result(false, `package-lock.json must be at ${version} in both version fields; found ${found.locked.join(", ")}. ` +
    `Run "${LOCK_COMMAND}" in FailSafe/extension, review the change and commit the lock file`);
}

/** Checks that a release document names the version. */
function documentChecks(version, extDir, rootDir) {
  const changelog = readText(path.join(extDir, "CHANGELOG.md"));
  const readme = readText(path.join(extDir, "README.md"));
  const rootChangelog = readText(path.join(rootDir, "CHANGELOG.md"));
  const help = readText(path.join(extDir, "docs", "COMPONENT_HELP.md"));
  const guide = readText(path.join(extDir, "docs", "PROCESS_GUIDE.md"));
  const check = (name, text, needle, message) => ({ name, pass: text.includes(needle), message });
  return [
    check("changelog-entry", changelog, `## [${version}]`, `CHANGELOG.md contains ## [${version}]`),
    check("readme-release-marker", readme, version, `README.md contains version ${version}`),
    // SG 2026-08-20: the v6.0.1 train shipped without this heading and only CI's validate-vsix
    // caught it; the same assertion must fail here, at the [RELEASE] commit hook, first.
    check("readme-whats-new", readme, `## What's New in v${version}`, `README.md contains ## What's New in v${version}`),
    check("root-changelog-entry", rootChangelog, `## [${version}]`, `Root CHANGELOG.md contains ## [${version}]`),
    // B108
    check("component-help-version", help, `v${version}`, `COMPONENT_HELP.md contains v${version}`),
    check("process-guide-version", guide, `v${version}`, `PROCESS_GUIDE.md contains v${version}`),
  ];
}

/** B139: no duplicate B-items, and a version summary that names the release. */
function backlogChecks(version, rootDir) {
  const backlog = readText(path.join(rootDir, "docs", "BACKLOG.md"));
  const items = [...backlog.matchAll(/\[B(\d+)\]/g)].map((m) => m[1]);
  const dupes = [...new Set(items.filter((n, i) => items.indexOf(n) !== i))];
  const summary = backlog.match(/## Version Summary[\s\S]*?(?=\n---)/);
  return [
    {
      name: "backlog-no-duplicates",
      pass: dupes.length === 0,
      message: dupes.length
        ? `Duplicate B-items: ${dupes.map((n) => "B" + n).join(", ")}`
        : "No duplicate B-items",
    },
    {
      name: "backlog-version-summary",
      pass: summary ? summary[0].includes(version) : false,
      message: `BACKLOG.md version summary includes ${version}`,
    },
  ];
}

function preflight(version, extDir, rootDir) {
  const checks = [
    ...documentChecks(version, extDir, rootDir),
    ...backlogChecks(version, rootDir),
    manifestVersionCheck(version, extDir),
  ];
  return { pass: checks.every((c) => c.pass), checks };
}

// ── Exports ────────────────────────────────────────────────────────

module.exports = { bumpVersion, preflight };

// ── CLI entrypoint ─────────────────────────────────────────────────

if (require.main === module) {
  const args = process.argv.slice(2);
  const extDir = path.resolve(__dirname, "..");
  const rootDir = path.resolve(__dirname, "../../..");

  if (args.includes("--preflight")) {
    const pkg = JSON.parse(fs.readFileSync(path.join(extDir, "package.json"), "utf8"));
    const result = preflight(pkg.version, extDir, rootDir);
    for (const c of result.checks) {
      console.log(`[${c.pass ? "PASS" : "FAIL"}] ${c.message}`);
    }
    if (result.pass) {
      console.log(`[PASS] Source release metadata validated: v${pkg.version} (${new Date().toISOString().slice(0, 10)})`);
    }
    process.exit(result.pass ? 0 : 1);
  }

  if (args.includes("--bump")) {
    const level = args[args.indexOf("--bump") + 1];
    const pkgPath = path.join(extDir, "package.json");
    const pkg = JSON.parse(fs.readFileSync(pkgPath, "utf8"));
    const oldVersion = pkg.version;
    const newVersion = bumpVersion(oldVersion, level);
    pkg.version = newVersion;
    fs.writeFileSync(pkgPath, JSON.stringify(pkg, null, 2) + "\n");
    console.log(`v${oldVersion} → v${newVersion} (${level} bump)`);
    // #709: the lock is left alone on purpose, and said so; preflight refuses until it is raised.
    console.log(`package-lock.json is unchanged. Run "${LOCK_COMMAND}" in FailSafe/extension and commit both files.`);
    process.exit(0);
  }

  if (args.includes("--sealed") || args.includes("--tag")) {
    const { releaseSealCheck } = require("./lib/release-seal-check.cjs");
    const pkg = JSON.parse(fs.readFileSync(path.join(extDir, "package.json"), "utf8"));
    // #709: the seal is checked here and not in preflight, which also runs before there can be a seal.
    const checks = [...preflight(pkg.version, extDir, rootDir).checks, releaseSealCheck(pkg.version, rootDir)];
    const failed = checks.filter((c) => !c.pass);
    if (failed.length) {
      console.error("[FAIL] Preflight or release seal failed — cannot tag.");
      failed.forEach((c) => console.error(`  - ${c.message}`));
      process.exit(1);
    }
    if (!args.includes("--tag")) {
      console.log(`[PASS] ${checks.at(-1).message}`);
      process.exit(0);
    }
    const tag = `v${pkg.version}`;
    execSync(`git tag -a ${tag} -m "${tag}"`, { stdio: "inherit", cwd: rootDir });
    console.log(`[TAG] Created annotated tag: ${tag}`);
    process.exit(0);
  }

  console.error("Usage: node release-gate.cjs --preflight | --bump <level> | --sealed | --tag");
  process.exit(1);
}
