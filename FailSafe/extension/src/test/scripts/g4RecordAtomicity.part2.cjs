"use strict";
/** #660: real filesystem adversarial tests; never touch owner TPM keys or G4 releases. */
const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { writeNew } = require("../../../scripts/lib/g4/records.cjs");

const names = ["a.json", "a.sig", "a.tsr"];
const rels = names.map((x) => "tools/g4/transitions/" + x);
function fixture() {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "failsafe-g4-660-"));
  const parent = path.join(root, "tools/g4/transitions");
  const targets = rels.map((rel) => path.join(root, rel));
  const cleanup = () => fs.rmSync(root, { recursive: true, force: true });
  const maker = async () => Object.fromEntries(rels.map((rel, i) => [rel, Buffer.from("signed-test-" + i)]));
  return { root, parent, targets, cleanup, maker };
}
function checkClean(f) {
  for (const t of f.targets) assert.equal(fs.existsSync(t), false, "failed attempt must not publish " + t);
  if (fs.existsSync(f.parent)) {
    assert.deepEqual(fs.readdirSync(f.parent), [], "owned stage and lock removed on rollback");
  }
}
const errno = (code) => Object.assign(new Error("injected " + code), { code });

test("G4 #660: pre-existing file or dangling symlink never gets replaced", async (t) => {
  const f = fixture();
  try {
    fs.mkdirSync(f.parent, { recursive: true });
    fs.writeFileSync(f.targets[0], "PRESERVED");
    await assert.rejects(writeNew(f.root, rels, f.maker), /never replaced/);
    assert.equal(fs.readFileSync(f.targets[0], "utf8"), "PRESERVED");
    fs.unlinkSync(f.targets[0]);
    try { fs.symlinkSync(path.join(f.root, "missing-outside"), f.targets[0], "file"); }
    catch (err) {
      if (process.platform === "win32" && err.code === "EPERM") return t.skip("file symlink denied by runner");
      throw err;
    }
    await assert.rejects(writeNew(f.root, rels, f.maker), /never replaced/);
    assert.equal(fs.lstatSync(f.targets[0]).isSymbolicLink(), true);
  } finally { f.cleanup(); }
});

test("G4 #660: symlinked parent refuses before publication", async (t) => {
  const f = fixture();
  try {
    fs.mkdirSync(path.join(f.root, "tools/g4"), { recursive: true });
    const outside = path.join(f.root, "outside");
    fs.mkdirSync(outside);
    try { fs.symlinkSync(outside, f.parent, process.platform === "win32" ? "junction" : "dir"); }
    catch (err) {
      if (process.platform === "win32" && err.code === "EPERM") return t.skip("directory junction denied by runner");
      throw err;
    }
    await assert.rejects(writeNew(f.root, rels, f.maker), /not a real directory/);
    assert.deepEqual(fs.readdirSync(outside), []);
  } finally { f.cleanup(); }
});

test("G4 #660: mismatched record inventory cannot publish", async () => {
  const f = fixture();
  try {
    await assert.rejects(writeNew(f.root, rels, async () => ({
      [rels[0]]: Buffer.from("only one"),
    })), /prepared record file set differs/);
    checkClean(f);
    await assert.rejects(writeNew(f.root, [rels[0], "../escape"], f.maker), /escapes repository/);
    assert.equal(fs.existsSync(path.join(f.root, "escape")), false);
  } finally { f.cleanup(); }
});


test("G4 #660: replaced lock after asynchronous staging cannot delete foreign evidence", async () => {
  const f = fixture();
  try {
    let foreignLock;
    let movedLock;
    await assert.rejects(writeNew(f.root, rels, async (stage) => {
      foreignLock = path.dirname(stage);
      movedLock = foreignLock + ".owned-original";
      fs.renameSync(foreignLock, movedLock);
      fs.mkdirSync(foreignLock);
      fs.writeFileSync(path.join(foreignLock, "foreign-evidence.json"), "FOREIGN-PRESERVE");
      throw new Error("injected asynchronous lock swap");
    }), /G4 lock identity changed/);
    assert.equal(fs.readFileSync(path.join(foreignLock, "foreign-evidence.json"), "utf8"),
      "FOREIGN-PRESERVE", "an unrelated replacement lock cannot be removed by cleanup");
    assert.ok(fs.existsSync(movedLock), "original lock and staged evidence remain for inspection");
    assert.ok(f.targets.every(t => !fs.existsSync(t)));
  } finally { f.cleanup(); }
});

test("G4 #660: foreign file inside owned stage survives successful publication cleanup", async () => {
  const f = fixture();
  let injected;
  try {
    await assert.rejects(writeNew(f.root, rels, async (stage) => {
      injected = path.join(stage, "foreign-custody-proof.txt");
      fs.writeFileSync(injected, "DO-NOT-DELETE");
      return f.maker();
    }), /G4 stage contains unowned files/);
    assert.equal(fs.readFileSync(injected, "utf8"), "DO-NOT-DELETE");
    assert.equal(fs.existsSync(path.dirname(injected)), true,
      "ambiguous stage and lock must remain for investigation");
    assert.ok(f.targets.every((target) => fs.lstatSync(target).isFile()),
      "publication may already have completed; preserve actual trust files");
    await assert.rejects(writeNew(f.root, rels, f.maker), /never replaced|owns the lock/);
  } finally { f.cleanup(); }
});

test("G4 #660: foreign stage evidence survives an asynchronous builder failure", async () => {
  const f = fixture();
  let injected;
  try {
    await assert.rejects(writeNew(f.root, rels, async (stage) => {
      injected = path.join(stage, "foreign-custody-proof.txt");
      fs.writeFileSync(injected, "PRESERVE-AFTER-ERROR");
      throw new Error("injected builder failure");
    }), /G4 stage contains unowned files/);
    assert.equal(fs.readFileSync(injected, "utf8"), "PRESERVE-AFTER-ERROR");
    assert.ok(f.targets.every((target) => !fs.existsSync(target)),
      "builder failure cannot publish partial trust evidence");
    assert.equal(fs.existsSync(path.dirname(injected)), true,
      "foreign files keep the owned lock for operator inspection");
  } finally { f.cleanup(); }
});

test("G4 #660: unexpected file inside owned lock is retained for manual investigation", async () => {
  const f = fixture();
  try {
    let lock;
    await assert.rejects(writeNew(f.root, rels, async (stage) => {
      lock = path.dirname(stage);
      fs.writeFileSync(path.join(lock, "foreign-notice.json"), "DO-NOT-DELETE");
      return f.maker();
    }), /G4 lock contents changed/);
    assert.equal(fs.readFileSync(path.join(lock, "foreign-notice.json"), "utf8"), "DO-NOT-DELETE");
    assert.equal(fs.existsSync(lock), true, "lock must remain as a fail-closed incident signal");
    assert.ok(f.targets.every(t => fs.lstatSync(t).isFile()),
      "all three atomic links may already have published; never misreport rollback");
    await assert.rejects(writeNew(f.root, rels, f.maker), /never replaced/);
  } finally { f.cleanup(); }
});


test("G4 #660: replaced stage directory cannot be deleted as owned evidence", async () => {
  const f = fixture();
  try {
    let stage;
    let moved;
    await assert.rejects(writeNew(f.root, rels, async (ownedStage) => {
      stage = ownedStage;
      moved = stage + ".owned-original";
      fs.renameSync(stage, moved);
      fs.mkdirSync(stage);
      fs.writeFileSync(path.join(stage, "foreign-token.tsr"), "FOREIGN-TIMESTAMP");
      throw new Error("injected stage swap before record generation");
    }), /G4 lock contents changed/);
    assert.equal(fs.readFileSync(path.join(stage, "foreign-token.tsr"), "utf8"),
      "FOREIGN-TIMESTAMP", "unowned replacement stage content must be preserved");
    assert.ok(fs.existsSync(moved), "original owned stage is retained as evidence");
    assert.equal(fs.existsSync(path.dirname(stage)), true, "ambiguous lock stays closed");
    assert.ok(f.targets.every(t => !fs.existsSync(t)), "the aborted builder published no final records");
  } finally { f.cleanup(); }
});

test("G4 #660: a foreign file under an expected output name survives failed staging cleanup", async () => {
  const f = fixture();
  let injected;
  try {
    await assert.rejects(writeNew(f.root, rels, async (stage) => {
      injected = path.join(stage, "output-0");
      fs.writeFileSync(injected, "FOREIGN-STAGED-OUTPUT", { flag: "wx" });
      return f.maker();
    }), /G4 stage contains unowned staged output/);
    assert.equal(fs.readFileSync(injected, "utf8"), "FOREIGN-STAGED-OUTPUT",
      "cleanup must not unlink a file it did not create, even if its name is reserved");
    assert.equal(fs.existsSync(path.dirname(injected)), true,
      "ambiguous stage and lock remain for operator inspection");
    assert.ok(f.targets.every((target) => !fs.existsSync(target)),
      "a failed exclusive staged create cannot publish final trust records");
    await assert.rejects(writeNew(f.root, rels, f.maker), /earlier writer or interrupted record owns the lock/);
  } finally { f.cleanup(); }
});
