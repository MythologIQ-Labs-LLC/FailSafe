"use strict";
const fs = require("node:fs");
const path = require("node:path");
const { refuse, sha256 } = require("./bytes.cjs");
const { realOutputDirectory, assertOwnedOutputDirectory, assertOwnedStaging, refuseExisting } = require("./record-paths.cjs");
const { stageOutput, syncDirectory } = require("./record-io.cjs");
const { rollbackOwned, cleanupOwned } = require("./record-cleanup.cjs");

function beginRecordTransaction(repoRoot, rels) {
  const { parent, targets } = realOutputDirectory(repoRoot, rels);
  const ownedParent = fs.lstatSync(parent);
  refuseExisting(targets, rels);
  const lock = path.join(parent, ".g4-record-" + sha256(Buffer.from([...rels].sort().join("\n"))).slice(0, 20) + ".lock");
  try { fs.mkdirSync(lock, { mode: 0o700 }); }
  catch (err) {
    if (err.code === "EEXIST") throw refuse("RECORD_BUSY",
      "an earlier writer or interrupted record owns the lock; inspect record paths and staged bytes before manual recovery");
    throw err;
  }
  const ownedLock = fs.lstatSync(lock);
  if (!ownedLock.isDirectory() || ownedLock.isSymbolicLink() || ownedLock.ino === 0) {
    throw refuse("RECORD_BUSY", "G4 lock directory ownership could not be established; inspect it manually");
  }
  return { repoRoot, rels, parent, targets, ownedParent, lock, ownedLock,
    ownedStage: null, ownedOutputs: new Map(), ownedTsaTemps: new Map(), published: [], retainLock: false };
}

function openOwnedStage(tx) {
  refuseExisting(tx.targets, tx.rels);
  const stage = fs.mkdtempSync(path.join(tx.lock, "stage-"));
  const info = fs.lstatSync(stage);
  if (!info.isDirectory() || info.isSymbolicLink() || info.ino === 0) {
    throw refuse("RECORD_BUSY", "G4 stage directory ownership could not be established; inspect it manually");
  }
  tx.ownedStage = { path: stage, dev: info.dev, ino: info.ino };
  return stage;
}

function assertStage(tx) {
  assertOwnedOutputDirectory(tx.repoRoot, tx.parent, tx.ownedParent);
  assertOwnedStaging(tx.lock, tx.ownedLock, tx.ownedStage);
}

function registerTsaTemp(tx, name, fd) {
  assertStage(tx);
  if ((name !== "request.tsq" && name !== "reply.tsr") || tx.ownedTsaTemps.has(name)) {
    throw refuse("RECORD_BUSY", "invalid or duplicate G4 temporary-file ownership claim");
  }
  const info = fd === undefined ? fs.lstatSync(path.join(tx.ownedStage.path, name)) : fs.fstatSync(fd);
  if (!info.isFile() || info.isSymbolicLink() || info.ino === 0) {
    throw refuse("RECORD_BUSY", "G4 temporary-file identity cannot be trusted");
  }
  tx.ownedTsaTemps.set(name, { dev: info.dev, ino: info.ino });
}

function stagePreparedOutputs(tx, out) {
  assertStage(tx);
  if (!out || typeof out !== "object" || Array.isArray(out) ||
      Object.keys(out).length !== tx.rels.length || tx.rels.some((rel) => !Object.hasOwn(out, rel))) {
    throw refuse("RECORD_OUTPUT", "the prepared record file set differs from the requested record");
  }
  return tx.rels.map((rel, index) => {
    assertStage(tx);
    const bytes = out[rel];
    if (!(Buffer.isBuffer(bytes) || bytes instanceof Uint8Array) || bytes.length === 0) {
      throw refuse("RECORD_OUTPUT", "record output must contain nonempty binary data");
    }
    const name = path.join(tx.ownedStage.path, `output-${index}`);
    stageOutput(name, bytes, (info) => tx.ownedOutputs.set(path.basename(name), info));
    if (!fs.readFileSync(name).equals(Buffer.from(bytes))) {
      throw refuse("RECORD_OUTPUT", "staged record bytes changed before publication");
    }
    return name;
  });
}

function publishOutputs(tx, staged) {
  assertOwnedOutputDirectory(tx.repoRoot, tx.parent, tx.ownedParent);
  refuseExisting(tx.targets, tx.rels);
  for (let i = 0; i < tx.targets.length; i++) {
    assertStage(tx);
    // Same-filesystem hardlinks never overwrite an existing destination.
    const info = fs.lstatSync(staged[i]);
    fs.linkSync(staged[i], tx.targets[i]);
    tx.published.push({ dest: tx.targets[i], dev: info.dev, ino: info.ino });
  }
  syncDirectory(tx.parent);
}

/** A retained lock or partial triplet requires manual recovery, not PASS. */
async function writeNew(repoRoot, rels, make) {
  const tx = beginRecordTransaction(repoRoot, rels);
  try {
    const stage = openOwnedStage(tx);
    const out = await make(stage, (name, fd) => registerTsaTemp(tx, name, fd), () => assertStage(tx));
    publishOutputs(tx, stagePreparedOutputs(tx, out));
    return [...rels];
  } catch (primary) {
    rollbackOwned(tx, primary);
    throw primary;
  } finally {
    if (!tx.retainLock) cleanupOwned(tx);
  }
}

module.exports = { writeNew };
