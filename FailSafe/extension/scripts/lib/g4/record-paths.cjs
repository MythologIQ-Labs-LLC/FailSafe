"use strict";
const fs = require("node:fs");
const path = require("node:path");
const { refuse } = require("./bytes.cjs");


/** Refuse linked parents and paths outside the checkout before writing any record. */
function realOutputDirectory(repoRoot, rels) {
  const root = path.resolve(repoRoot);
  const rootStat = fs.lstatSync(root);
  if (!rootStat.isDirectory() || rootStat.isSymbolicLink()) throw refuse("RECORD_PATH", "repository root must be a real directory");
  if (!rels.length || new Set(rels).size !== rels.length) throw refuse("RECORD_PATH", "record output names must be unique");
  const targets = rels.map((rel) => {
    if (typeof rel !== "string" || !rel || path.isAbsolute(rel)) throw refuse("RECORD_PATH", "record output must be relative");
    const target = path.resolve(root, rel);
    const inside = path.relative(root, target);
    if (!inside || inside === ".." || inside.startsWith(".." + path.sep) || path.isAbsolute(inside)) {
      throw refuse("RECORD_PATH", "record output escapes repository");
    }
    return target;
  });
  const parent = path.dirname(targets[0]);
  if (targets.some((target) => path.dirname(target) !== parent)) {
    throw refuse("RECORD_PATH", "one record transaction must have a single output directory");
  }
  const parentRel = path.relative(root, parent);
  let current = root;
  for (const segment of parentRel.split(path.sep).filter(Boolean)) {
    current = path.join(current, segment);
    try { fs.mkdirSync(current, { mode: 0o700 }); }
    catch (err) { if (err.code !== "EEXIST") throw err; }
    const stat = fs.lstatSync(current);
    if (!stat.isDirectory() || stat.isSymbolicLink()) throw refuse("RECORD_PATH", "record output ancestor is not a real directory");
  }
  return { parent, targets };
}

/**
 * Revalidate every ancestor and the exact output-directory inode after async
 * signing/TSA work. A pathname that now resolves to a symlink or a replacement
 * directory is not the directory in which this attempt acquired its lock.
 */
function assertOwnedOutputDirectory(repoRoot, parent, ownedParent) {
  const root = path.resolve(repoRoot);
  let current = root;
  const parts = [null, ...path.relative(root, parent).split(path.sep).filter(Boolean)];
  for (const segment of parts) {
    if (segment !== null) current = path.join(current, segment);
    let info;
    try { info = fs.lstatSync(current); }
    catch (err) {
      if (err.code === "ENOENT") throw refuse("RECORD_PATH", "record output ancestor disappeared during preparation; manual inspection required");
      throw err;
    }
    if (!info.isDirectory() || info.isSymbolicLink()) {
      throw refuse("RECORD_PATH", "record output ancestor changed into a linked or non-directory path; manual inspection required");
    }
    if (current === parent && (info.dev !== ownedParent.dev || info.ino !== ownedParent.ino)) {
      throw refuse("RECORD_PATH", "record output directory identity changed during preparation; manual inspection required");
    }
  }
}

/** Check the original lock AND stage identity before writing or publishing.
 * A malicious same-principal actor can still race between path operations,
 * but a completed asynchronous replacement must never be trusted.
 */
function assertOwnedStaging(lock, ownedLock, ownedStage) {
  for (const [dir, expected] of [[lock, ownedLock], [ownedStage.path, ownedStage]]) {
    let current;
    try { current = fs.lstatSync(dir); }
    catch { throw refuse("RECORD_BUSY", "G4 owned staging path disappeared; manual inspection required"); }
    if (!current.isDirectory() || current.isSymbolicLink() ||
        current.ino === 0 || current.dev !== expected.dev || current.ino !== expected.ino) {
      throw refuse("RECORD_BUSY", "G4 staging directory identity changed; manual inspection required");
    }
  }
}

function refuseExisting(targets, rels) {
  for (let i = 0; i < targets.length; i++) {
    try {
      fs.lstatSync(targets[i]);
      throw refuse("RECORD_EXISTS", `${rels[i]} already exists; records are never replaced`);
    } catch (err) {
      if (err.code !== "ENOENT") throw err;
    }
  }
}


module.exports = { realOutputDirectory, assertOwnedOutputDirectory, assertOwnedStaging, refuseExisting };
