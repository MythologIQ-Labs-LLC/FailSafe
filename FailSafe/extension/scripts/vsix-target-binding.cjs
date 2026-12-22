"use strict";
/**
 * #502 unit A (FX950): bind a packaged VSIX to its requested platform target.
 *
 * Used by validate-vsix.cjs. No file I/O and no process.exit: the caller reads the archive and decides
 * how to fail. The target is the TargetPlatform of the manifest's single <Identity> element, as vsce
 * publish and release-artifacts.cjs read it; a TargetPlatform anywhere else, or a second <Identity>,
 * is refused. A package built from a source that declares better-sqlite3 must keep that declaration.
 */

const { NATIVE_TARGETS, checkNativeBinary, findNativeAddons } = require("./native-targets.cjs");

const FLAG = "--expected-target";

/**
 * validate-vsix.cjs arguments. Without --expected-target the result is exactly the historical parse.
 * @param {string[]} args
 * @param {(message: string) => void} onError  called once with a message naming --expected-target
 * @returns {{ sourceOnly: boolean, explicitVsix: string | undefined, expectedTarget: string | null }}
 */
function parseValidateArgs(args, onError) {
  const sourceOnly = args.includes("--source-only");
  const flagCount = args.filter((arg) => arg === FLAG).length;
  const equalsForm = args.some((arg) => arg.startsWith(`${FLAG}=`));
  if (flagCount === 0 && !equalsForm) return { sourceOnly, explicitVsix: args.find((arg) => !arg.startsWith("-")), expectedTarget: null };
  const index = args.indexOf(FLAG);
  const value = index >= 0 ? args[index + 1] : undefined;
  const positionals = args.filter((arg, i) => !arg.startsWith("-") && !(index >= 0 && i === index + 1));
  let problem = null;
  if (equalsForm) problem = `${FLAG}=<target> is not accepted; pass ${FLAG} <target>`;
  else if (flagCount > 1) problem = `${FLAG} may be given only once`;
  else if (typeof value !== "string" || !Object.hasOwn(NATIVE_TARGETS, value)) problem = `${FLAG} needs one of ${Object.keys(NATIVE_TARGETS).join(", ")}; got ${value ?? "no value"}`;
  else if (sourceOnly) problem = `${FLAG} cannot be combined with --source-only`;
  else if (positionals.length !== 1) problem = `${FLAG} needs exactly one VSIX path; got ${positionals.length}`;
  if (problem) { onError(problem); throw new Error(problem); }
  return { sourceOnly, explicitVsix: positionals[0], expectedTarget: value };
}

/** The TargetPlatform of the manifest's single <Identity> element (null when universal), or an error. */
function manifestTarget(xml) {
  const identityCount = (xml.match(/<Identity\b/g) || []).length;
  const identityTags = xml.match(/<Identity\b[^>]*>/g) || [];
  if (identityCount !== 1 || identityTags.length !== 1) {
    return { target: null, error: `extension.vsixmanifest must have exactly one <Identity> element; found ${identityCount}` };
  }
  const own = /\sTargetPlatform="([^"]+)"/.exec(identityTags[0]);
  const outside = "extension.vsixmanifest has a TargetPlatform outside its <Identity> element, or more than one";
  if ((xml.match(/TargetPlatform\s*=/g) || []).length !== (own ? 1 : 0)) return { target: null, error: outside };
  return { target: own ? own[1] : null, error: null };
}

/** The SQLite declaration, <Identity>, requested-target and native-binary rules, in that order. */
function checkPackagedTarget({ expectedTarget, manifestXml, sourcePkg, packagedPkg, list, readEntry }) {
  const declaresSqlite = (pkg) => Boolean(pkg.dependencies?.["better-sqlite3"] || pkg.optionalDependencies?.["better-sqlite3"]);
  const dependsOnSqlite = declaresSqlite(packagedPkg);
  if (declaresSqlite(sourcePkg) && !dependsOnSqlite) return { target: null, error: "packaged package.json drops the source's better-sqlite3 declaration" };
  const declared = manifestTarget(manifestXml);
  if (declared.error) return declared;
  if (expectedTarget !== null && declared.target !== expectedTarget) {
    return { target: declared.target, error: `VSIX target mismatch: requested ${expectedTarget}, archive declares ${declared.target ?? "universal"}` };
  }
  return { target: declared.target, error: checkNativeBinary({ target: declared.target, dependsOnSqlite, addons: findNativeAddons(list), readEntry }) };
}

module.exports = { parseValidateArgs, manifestTarget, checkPackagedTarget };
