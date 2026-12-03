const { spawnSync } = require("child_process");
const fs = require("fs");
const path = require("path");
const { checkNativeBinary, findNativeAddons } = require("./native-targets.cjs");
const { requirePublisherPinForRelease } = require("./voice-publisher-release-gate.cjs");
const { validateRuntimeIfPresent } = require("./embedded-runtime/validate-runtime.cjs");

const root = path.resolve(__dirname, "..");

function fail(message) {
  console.error(`[FAIL] ${message}`);
  process.exit(1);
}

function runCommand(command, args) {
  const result = spawnSync(command, args, { encoding: "utf8" });
  if (result.status !== 0) {
    fail(result.stderr.trim() || `${command} ${args.join(" ")} failed`);
  }
  return result.stdout;
}

function canRun(command, args = ["--help"]) {
  const result = spawnSync(command, args, { encoding: "utf8" });
  return !result.error;
}

function resolveVsixPath(explicit, expectedVersion) {
  if (explicit) {
    const resolved = path.resolve(process.cwd(), explicit);
    if (fs.existsSync(resolved)) {
      return resolved;
    }

    const basename = path.basename(explicit);
    const strippedV = basename.replace(/-v(\d+\.\d+\.\d+(?:[-+][^.]*)?(?:\.[^.]+)*)\.vsix$/i, "-$1.vsix");
    if (strippedV !== basename) {
      const fallback = path.resolve(process.cwd(), path.join(path.dirname(explicit), strippedV));
      if (fs.existsSync(fallback)) {
        return fallback;
      }
    }

    return resolved;
  }

  const files = fs
    .readdirSync(root)
    .filter((name) => name.endsWith(".vsix"))
    .map((name) => path.join(root, name))
    .sort((a, b) => fs.statSync(b).mtimeMs - fs.statSync(a).mtimeMs);

  if (files.length === 0) {
    fail("No VSIX found. Pass a path or run packaging first.");
  }

  if (expectedVersion) {
    const exactName = `mythologiq-failsafe-${expectedVersion}.vsix`;
    const exactMatch = files.find((filePath) => path.basename(filePath) === exactName);
    if (exactMatch) {
      return exactMatch;
    }
  }

  return files[0];
}

function assertIncludes(haystack, needle, label) {
  if (!haystack.includes(needle)) {
    fail(`${label} missing: ${needle}`);
  }
}

/**
 * Only PRs and explicit release/v<version>-rc branches can package an
 * unpublished candidate while retaining the truthful published release.
 * Main and tag workflows still require the exact published version marker.
 */
function releaseMarkerMatches(readme, version, date, env = process.env) {
  if (readme.includes("**Current Release**: v" + version + " (" + date + ")")) return true;
  const candidateRef = "refs/heads/release/v" + version + "-rc";
  const ref = String(env.GITHUB_REF || "");
  const rcSuffix = ref.startsWith(candidateRef) ? ref.slice(candidateRef.length) : null;
  const allowedRc = env.GITHUB_EVENT_NAME === "push" && rcSuffix !== null && /^[0-9A-Za-z._-]*$/.test(rcSuffix);
  if (env.GITHUB_EVENT_NAME !== "pull_request" && !allowedRc) return false;
  if (!readme.includes("**Candidate Version**: v" + version + " (" + date + "), not yet published.")) return false;
  const current = readme.match(/\*\*Current Release\*\*: v(\d+\.\d+\.\d+) \(\d{4}-\d{2}-\d{2}\)/);
  if (!current) return false;
  const a = current[1].split(".").map(Number), b = version.split(".").map(Number);
  for (let i = 0; i < 3; i++) {
    if (a[i] < b[i]) return true;
    if (a[i] > b[i]) return false;
  }
  return false;
}
function requireReleaseMarker(readme, version, date, label) {
  if (!releaseMarkerMatches(readme, version, date)) {
    fail(label + " missing: expected published v" + version + " or truthful unpublished candidate on PR/RC ref");
  }
}
// @vscode/vsce 3.2.0+ renames the README/CHANGELOG archive entries to lowercase
// (extension/readme.md, extension/changelog.md) regardless of on-disk casing;
// vsce 2.x preserves casing. Resolve the actual entry case-insensitively so the
// validator tolerates both majors without weakening the ships-in-VSIX guarantee.
function resolveArchiveEntry(list, expectedPath) {
  const lower = expectedPath.toLowerCase();
  return list.split(/\r?\n/).map((s) => s.trim()).find((line) => line.toLowerCase() === lower) || null;
}

function readJson(filePath) {
  try {
    return JSON.parse(fs.readFileSync(filePath, "utf8"));
  } catch (error) {
    fail(`Unable to parse JSON at ${filePath}: ${error.message}`);
  }
}

function extractLatestRelease(changelogText) {
  const releaseMatch = changelogText.match(/^## \[(?!Unreleased\])([^\]]+)\] - (\d{4}-\d{2}-\d{2})$/m);
  if (!releaseMatch) {
    fail("Unable to determine latest release from CHANGELOG.md. Expected heading like '## [x.y.z] - YYYY-MM-DD'.");
  }
  return { version: releaseMatch[1], date: releaseMatch[2] };
}

/** Raw bytes of an archive entry (binary-safe: no utf8 decoding). */
function runCommandBuffer(command, args) {
  const result = spawnSync(command, args, { maxBuffer: 64 * 1024 * 1024 });
  if (result.status !== 0) {
    fail(String(result.stderr || "").trim() || `${command} ${args.join(" ")} failed`);
  }
  return result.stdout;
}

function createArchiveReader(vsixPath) {
  if (canRun("unzip")) {
    return {
      list: () => runCommand("unzip", ["-Z1", vsixPath]),
      read: (entry) => runCommand("unzip", ["-p", vsixPath, entry]),
      readBuffer: (entry) => runCommandBuffer("unzip", ["-p", vsixPath, entry]),
    };
  }

  return {
    list: () => runCommand("tar", ["-tf", vsixPath]),
    read: (entry) => runCommand("tar", ["-xOf", vsixPath, entry]),
    readBuffer: (entry) => runCommandBuffer("tar", ["-xOf", vsixPath, entry]),
  };
}

function main() {
  const args = process.argv.slice(2);
  const sourceOnly = args.includes("--source-only");
  const explicitVsix = args.find((arg) => !arg.startsWith("-"));

  const sourcePkg = readJson(path.join(root, "package.json"));
  const sourceReadme = fs.readFileSync(path.join(root, "README.md"), "utf8");
  const sourceChangelog = fs.readFileSync(path.join(root, "CHANGELOG.md"), "utf8");
  const latestRelease = extractLatestRelease(sourceChangelog);

  if (sourcePkg.version !== latestRelease.version) {
    fail(
      `Version mismatch between package.json (${sourcePkg.version}) and latest CHANGELOG release (${latestRelease.version}).`
    );
  }

  requireReleaseMarker(sourceReadme, sourcePkg.version, latestRelease.date, "Source README release marker");
  requirePublisherPinForRelease(sourcePkg.version, { extensionRoot: root });
  assertIncludes(sourceReadme, `## What's New in v${sourcePkg.version}`, "Source README release notes heading");
  // Validate all icon references in package.json resolve to real files
  const iconErrors = [];
  function checkIcon(label, iconPath) {
    if (!iconPath) return;
    if (!fs.existsSync(path.resolve(root, iconPath))) {
      iconErrors.push(`${label}: ${iconPath}`);
    }
  }
  checkIcon("Extension icon", sourcePkg.icon);
  (sourcePkg.contributes?.viewsContainers?.activitybar || []).forEach((c) =>
    checkIcon(`Activity bar "${c.title}"`, c.icon)
  );
  Object.values(sourcePkg.contributes?.views || {}).forEach((viewList) =>
    viewList.forEach((v) => checkIcon(`View "${v.name}"`, v.icon))
  );
  if (iconErrors.length) {
    fail("Missing icon files referenced in package.json:\n  " + iconErrors.join("\n  "));
  }

  console.log(`[PASS] Source release metadata validated: v${sourcePkg.version} (${latestRelease.date})`);

  if (sourceOnly) {
    return;
  }

  const vsixPath = resolveVsixPath(explicitVsix, sourcePkg.version);
  if (!fs.existsSync(vsixPath)) {
    fail(`VSIX not found: ${vsixPath}`);
  }

  const archive = createArchiveReader(vsixPath);
  const list = archive.list();
  requirePublisherPinForRelease(sourcePkg.version, { extensionRoot: root,
    archiveEntries: list, readPackageBytes: entry => archive.readBuffer(entry) });
  [
    "extension.vsixmanifest",
    "extension/package.json",
    "extension/docs/COMPONENT_HELP.md",
    "extension/docs/PROCESS_GUIDE.md",
    "extension/dist/extension/main.js",
    "extension/dist/extension/ui/index.html",
    "extension/dist/extension/ui/command-center.html",
    "extension/dist/extension/ui/command-center.js",
    "extension/dist/extension/ui/command-center.css",
  ].forEach((entry) => assertIncludes(list, entry, "Archive entry"));

  // README/CHANGELOG resolved case-insensitively (vsce 3.x lowercases the entry).
  const readmeEntry = resolveArchiveEntry(list, "extension/README.md");
  if (!readmeEntry) {
    fail("Archive entry missing: extension/README.md");
  }
  const changelogEntry = resolveArchiveEntry(list, "extension/CHANGELOG.md");
  if (!changelogEntry) {
    fail("Archive entry missing: extension/CHANGELOG.md");
  }

  const packagedPkg = JSON.parse(archive.read("extension/package.json"));
  if (packagedPkg.version !== sourcePkg.version) {
    fail(`Packaged package.json version mismatch: expected ${sourcePkg.version}, found ${packagedPkg.version}`);
  }
  if (packagedPkg.main !== "./dist/extension/main.js") {
    fail(`Packaged package.json main mismatch: expected ./dist/extension/main.js, found ${packagedPkg.main}`);
  }
  const packagedCommands = JSON.stringify(packagedPkg.contributes?.commands ?? []);
  assertIncludes(packagedCommands, `"failsafe.installCommitHook"`, "Packaged command");
  assertIncludes(packagedCommands, `"failsafe.removeCommitHook"`, "Packaged command");

  // #502 (FX950): SQLite needs the platform's own N-API prebuild in a targeted VSIX.
  const targetMatch = archive.read("extension.vsixmanifest").match(/TargetPlatform="([a-z0-9-]+)"/);
  const nativeError = checkNativeBinary({
    target: targetMatch ? targetMatch[1] : null,
    // FailSafe declares better-sqlite3 as an optional dependency (stub mode when absent).
    dependsOnSqlite: Boolean(packagedPkg.dependencies?.["better-sqlite3"] || packagedPkg.optionalDependencies?.["better-sqlite3"]),
    addons: findNativeAddons(list),
    readEntry: (entry) => archive.readBuffer(entry),
  });
  if (nativeError) fail(nativeError);
  console.log(`[PASS] Native SQLite binary matches target ${targetMatch ? targetMatch[1] : "(none required)"}`);

  const manifest = archive.read("extension.vsixmanifest");
  assertIncludes(manifest, `Version="${sourcePkg.version}"`, "VSIX manifest version");
  assertIncludes(manifest, `DisplayName>${sourcePkg.displayName}<`, "VSIX display name");

  const readme = archive.read(readmeEntry);
  requireReleaseMarker(readme, sourcePkg.version, latestRelease.date, "Packaged README release marker");
  assertIncludes(readme, `## What's New in v${sourcePkg.version}`, "Packaged README release notes");

  const changelog = archive.read(changelogEntry);
  assertIncludes(changelog, `## [${sourcePkg.version}] - ${latestRelease.date}`, "Packaged changelog release entry");

  // B195 acceptance gate — VSIX size ceiling. Plan: docs/plan-qor-voice-substrate-extraction.md Phase 4.
  assertVsixUnderCeiling(vsixPath, 30 * 1024 * 1024);

  // FX911 (#243 Tranche A): packaged-hygiene gate. Governance scan outputs
  // (secret-scanner findings can contain matched snippets) and native build
  // intermediates must never ship — .vscodeignore drift alone is silent, so
  // the archive listing is the durable guard.
  const hygieneViolations = list
    .split(/\r?\n/)
    .filter(
      (entry) =>
        entry.includes("/.failsafe/") ||
        entry.endsWith(".findings.json") ||
        /\/build\/Release\/obj\//.test(entry),
    );
  if (hygieneViolations.length > 0) {
    fail(
      `Packaged-hygiene violations (governance scan outputs / build intermediates must not ship): ${hygieneViolations.join(", ")}`,
    );
  }
  console.log("[PASS] Packaged hygiene: no .failsafe/, *.findings.json, or build-intermediate entries");
  const runtimeProblems = validateRuntimeIfPresent(vsixPath, args); if (runtimeProblems.length) fail(`Embedded runtime (#463): ${runtimeProblems.join(", ")}`);

  console.log(`[PASS] VSIX validated: ${vsixPath}`);
}

/**
 * Assert the produced VSIX is under the given ceiling. Defaults to 30 MB to
 * close B195. Pure size check on the produced file; runs after the existing
 * archive content validations.
 */
function assertVsixUnderCeiling(vsixPath, ceilingBytes) {
  const stat = fs.statSync(vsixPath);
  if (stat.size > ceilingBytes) {
    const mb = (stat.size / (1024 * 1024)).toFixed(2);
    const ceilingMb = (ceilingBytes / (1024 * 1024)).toFixed(0);
    throw new Error(`VSIX size ${mb} MB exceeds ${ceilingMb} MB ceiling (B195)`);
  }
}

module.exports = { assertVsixUnderCeiling, releaseMarkerMatches };

if (require.main === module) {
  main();
}
