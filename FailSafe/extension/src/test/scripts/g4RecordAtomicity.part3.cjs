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

test("G4 #660: an output directory replaced during async signing remains foreign and is never published", async () => {
  const f = fixture();
  let retainedParent;
  try {
    await assert.rejects(writeNew(f.root, rels, async () => {
      // The signed bytes are prepared asynchronously after the original path
      // has been checked and a lock created inside the original directory.
      retainedParent = f.parent + ".owned-original";
      fs.renameSync(f.parent, retainedParent);
      fs.mkdirSync(f.parent);
      fs.writeFileSync(path.join(f.parent, "foreign-evidence.json"), "FOREIGN-PRESERVE");
      return f.maker();
    }), /record output directory identity changed during preparation/);
    assert.deepEqual(fs.readdirSync(f.parent), ["foreign-evidence.json"],
      "a replacement directory must not receive records or have its files deleted");
    assert.equal(fs.readFileSync(path.join(f.parent, "foreign-evidence.json"), "utf8"), "FOREIGN-PRESERVE");
    assert.ok(f.targets.every((target) => !fs.existsSync(target)),
      "no final trust evidence may publish to a different output directory");
    assert.ok(fs.readdirSync(retainedParent).some((name) => name.endsWith(".lock")),
      "the original owned lock and staging directory remain for manual inspection");
  } finally { f.cleanup(); }
});

for (const tempName of ["request.tsq", "reply.tsr"]) {
  test(`G4 #660: foreign ${tempName} survives reserved-name cleanup`, async () => {
    const f = fixture();
    let foreign;
    try {
      await assert.rejects(writeNew(f.root, rels, async (stage) => {
        foreign = path.join(stage, tempName);
        fs.writeFileSync(foreign, "FOREIGN-TSA-EVIDENCE", { flag: "wx" });
        throw new Error("injected builder rejection before TSA ownership");
      }), /G4 stage contains unowned TSA temporary file/);
      assert.equal(fs.readFileSync(foreign, "utf8"), "FOREIGN-TSA-EVIDENCE");
      assert.equal(fs.existsSync(path.dirname(foreign)), true, "retained stage is inspectable");
      assert.ok(f.targets.every(target => !fs.existsSync(target)), "no G4 record published");
      await assert.rejects(writeNew(f.root, rels, f.maker), /earlier writer or interrupted record owns the lock/);
    } finally { f.cleanup(); }
  });
}

test("G4 #660: owned TSA temporary files are cleaned without blocking a valid record", async () => {
  const f = fixture();
  try {
    assert.deepEqual(await writeNew(f.root, rels, async (stage, markStageFile) => {
      for (const name of ["request.tsq", "reply.tsr"]) {
        fs.writeFileSync(path.join(stage, name), "TEST-ONLY-TSA-BYTES", { flag: "wx" });
        markStageFile(name);
      }
      return f.maker();
    }), rels);
    assert.deepEqual(fs.readdirSync(f.parent).sort(), [...names].sort());
    assert.ok(f.targets.every(target => fs.lstatSync(target).isFile()));
  } finally { f.cleanup(); }
});

test("G4 #660: stage directory replacement during successful async builder cannot publish", async () => {
  const f = fixture();
  let stage, moved;
  try {
    await assert.rejects(writeNew(f.root, rels, async (ownedStage) => {
      stage = ownedStage;
      moved = stage + ".owned-original";
      fs.renameSync(stage, moved);
      fs.mkdirSync(stage);
      fs.writeFileSync(path.join(stage, "foreign.json"), "DO-NOT-TOUCH");
      return f.maker(); // valid record bytes, not an injected builder error
    }), /G4 lock contents changed|G4 staging directory identity changed/);
    assert.equal(fs.readFileSync(path.join(stage, "foreign.json"), "utf8"), "DO-NOT-TOUCH");
    assert.ok(fs.existsSync(moved), "original staging inode is preserved for inspection");
    assert.ok(f.targets.every(target => !fs.existsSync(target)),
      "a replaced staging directory must not result in published record files");
    assert.ok(fs.readdirSync(f.parent).some(name => name.endsWith(".lock")),
      "ambiguous staging retains the owned lock");
  } finally { f.cleanup(); }
});

test("G4 #660: lock directory replacement during successful async builder cannot publish", async () => {
  const f = fixture();
  let foreignLock, moved;
  try {
    await assert.rejects(writeNew(f.root, rels, async (stage) => {
      foreignLock = path.dirname(stage);
      moved = foreignLock + ".owned-original";
      fs.renameSync(foreignLock, moved);
      fs.mkdirSync(foreignLock);
      fs.writeFileSync(path.join(foreignLock, "foreign.json"), "DO-NOT-DELETE");
      return f.maker(); // valid record bytes, but lock path changed
    }), /G4 lock identity changed|G4 staging directory identity changed/);
    assert.equal(fs.readFileSync(path.join(foreignLock, "foreign.json"), "utf8"), "DO-NOT-DELETE");
    assert.ok(fs.existsSync(moved), "original lock/stage remain inspectable");
    assert.ok(f.targets.every(target => !fs.existsSync(target)),
      "a replaced lock must not allow any final record publication");
  } finally { f.cleanup(); }
});
