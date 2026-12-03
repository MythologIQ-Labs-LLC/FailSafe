"use strict";
const fs = require("node:fs");
const path = require("node:path");
const { refuse } = require("./bytes.cjs");
const { assertOwnedOutputDirectory } = require("./record-paths.cjs");
const { syncDirectory } = require("./record-io.cjs");

function assertParent(tx) {
  assertOwnedOutputDirectory(tx.repoRoot, tx.parent, tx.ownedParent);
}
function sameIdentity(info, owned) {
  return owned && info.dev === owned.dev && info.ino === owned.ino;
}
function ownedDirectory(info, owned) {
  return info.isDirectory() && !info.isSymbolicLink() && sameIdentity(info, owned);
}
function rollbackOne(item) {
  const current = fs.lstatSync(item.dest);
  if (!current.isFile() || current.isSymbolicLink() || !sameIdentity(current, item)) {
    throw new Error("published record path no longer has the inode owned by this attempt");
  }
  fs.unlinkSync(item.dest);
}
function rollbackOwned(tx, primary) {
  const cleanupErrors = [];
  if (tx.published.length) {
    try { assertParent(tx); }
    catch (pathError) {
      tx.retainLock = true;
      throw new AggregateError([primary, pathError],
        "G4 record publication failed; output directory ownership changed; retained lock requires manual inspection");
    }
  }
  for (const item of tx.published.reverse()) {
    try { rollbackOne(item); }
    catch (err) {
      tx.retainLock = true;
      cleanupErrors.push(new Error(`rollback of ${path.basename(item.dest)}: ${err.message}`));
    }
  }
  if (!cleanupErrors.length && tx.published.length) {
    try { syncDirectory(tx.parent); }
    catch (err) { tx.retainLock = true; cleanupErrors.push(err); }
  }
  if (cleanupErrors.length) {
    throw new AggregateError([primary, ...cleanupErrors],
      "G4 record publication failed; ownership-safe rollback incomplete; retained lock requires manual inspection");
  }
}
function assertCleanupLock(tx) {
  let current;
  try { current = fs.lstatSync(tx.lock); }
  catch { throw refuse("RECORD_BUSY", "G4 owned lock disappeared; manual inspection required"); }
  if (!ownedDirectory(current, tx.ownedLock)) {
    throw refuse("RECORD_BUSY", "G4 lock identity changed; foreign directory preserved for manual inspection");
  }
  const entries = fs.readdirSync(tx.lock);
  if (!tx.ownedStage) {
    if (entries.length) throw refuse("RECORD_BUSY", "G4 lock has unowned content; manual inspection required");
    return;
  }
  const stageNow = fs.lstatSync(tx.ownedStage.path);
  if (!ownedDirectory(stageNow, tx.ownedStage) || entries.length !== 1 || entries[0] !== path.basename(tx.ownedStage.path)) {
    throw refuse("RECORD_BUSY", "G4 lock contents changed; manual inspection required");
  }
}
function assertOwnedFile(tx, name) {
  const info = fs.lstatSync(path.join(tx.ownedStage.path, name));
  if (!info.isFile() || info.isSymbolicLink()) {
    throw refuse("RECORD_BUSY", "G4 stage contains nonregular files; manual inspection required");
  }
  const isOutput = name.startsWith("output-");
  const owned = (isOutput ? tx.ownedOutputs : tx.ownedTsaTemps).get(name);
  if (!sameIdentity(info, owned)) {
    throw refuse("RECORD_BUSY", isOutput
      ? "G4 stage contains unowned staged output; manual inspection required"
      : "G4 stage contains unowned TSA temporary file; manual inspection required");
  }
}
function cleanupStage(tx) {
  const allowed = new Set(["request.tsq", "reply.tsr", ...tx.rels.map((_, index) => `output-${index}`)]);
  const entries = fs.readdirSync(tx.ownedStage.path);
  if (entries.some((name) => !allowed.has(name))) {
    throw refuse("RECORD_BUSY", "G4 stage contains unowned files; manual inspection required");
  }
  // Validate every entry before unlinking any. Never recursively remove evidence.
  for (const name of entries) assertOwnedFile(tx, name);
  for (const name of entries) fs.unlinkSync(path.join(tx.ownedStage.path, name));
  fs.rmdirSync(tx.ownedStage.path);
}
function cleanupOwned(tx) {
  assertParent(tx);
  assertCleanupLock(tx);
  if (tx.ownedStage) cleanupStage(tx);
  fs.rmdirSync(tx.lock);
}
module.exports = { rollbackOwned, cleanupOwned };
