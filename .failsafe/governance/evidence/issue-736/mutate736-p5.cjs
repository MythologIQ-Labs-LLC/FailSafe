// #736 Phase 5 (P2) mutation runner: patch the compiled test files, run the
// four changed TCs, restore. Source files are never modified.
// usage: node mutate736-p5.cjs <extRoot>
"use strict";
const fs = require("fs");
const path = require("path");
const cp = require("child_process");

const ext = path.resolve(process.argv[2]);
const SUB = path.join(ext, "out/test/voice-pack/transactional-swap-substitution.test.js");
const INST = path.join(ext, "out/test/extension/voice-pack-install-custody.test.js");
const ASIDE = "fs.renameSync(staging.path, side);";
const ASIDE_INST = "fs.renameSync(foreign, path.join(temp.root, 'side-original-staging'));";

const MUTATIONS = [
  { id: "M10 side rename dropped (the original removed, as before Phase 5)", grep: "TC3 |TC4 |TC15 |TC16 ",
    edits: [[SUB, ASIDE, "fs.rmdirSync(staging.path);", 2],
      [INST, ASIDE_INST, "fs.rmSync(foreign, { recursive: true, force: true });", 2]] },
  { id: "M11 replacement holds the recorded staging identity (models immediate inode reuse; TC3 only, TC4 substitutes a junction, foreign by type)", grep: "TC3 ",
    edits: [[SUB, ASIDE, "fs.renameSync(staging.path, side); fs.renameSync(side, staging.path); fs.mkdirSync(side);" +
      " if (!fs.lstatSync(staging.path).isDirectory()) throw new Error('setup');", 2]] },
];

function runGrep(grep) {
  const mocha = path.join(ext, "node_modules", "mocha", "bin", "mocha.js");
  const res = cp.spawnSync(process.execPath, [mocha, "--ui", "tdd", "--timeout", "60000",
    "--reporter", "json", "--grep", grep, SUB, INST], { cwd: ext, encoding: "utf8" });
  const report = JSON.parse(res.stdout.slice(res.stdout.indexOf("{")));
  return { passes: report.passes.map(t => t.title),
    failures: report.failures.map(t => t.title + " -- " + String(t.err.message).split("\n")[0]) };
}

for (const m of MUTATIONS) {
  const originals = new Map();
  for (const [file] of m.edits) originals.set(file, fs.readFileSync(file, "utf8"));
  const base = runGrep(m.grep);
  try {
    for (const [file, from, to, count] of m.edits) {
      const text = fs.readFileSync(file, "utf8");
      if (text.split(from).length - 1 !== count) throw new Error(m.id + ": pattern count mismatch in " + file);
      fs.writeFileSync(file, text.split(from).join(to));
    }
    const mutated = runGrep(m.grep);
    console.log("## " + m.id);
    console.log("unmutated: " + base.passes.length + " pass, " + base.failures.length + " fail");
    console.log("mutated:   " + mutated.passes.length + " pass, " + mutated.failures.length + " fail");
    for (const t of mutated.failures) console.log("  RED   " + t);
    for (const t of mutated.passes) console.log("  green " + t);
  } finally {
    for (const [file, text] of originals) fs.writeFileSync(file, text);
  }
}
