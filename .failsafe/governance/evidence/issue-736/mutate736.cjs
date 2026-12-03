// Scratch mutation runner for #736 D4: patch compiled out/ JS, run the named
// TCs, restore. Source files are never modified.
"use strict";
const fs = require("fs");
const path = require("path");
const cp = require("child_process");

const ext = path.resolve(process.argv[2]);
const out = (rel) => path.join(ext, "out", rel);
const SWAP = "voice-pack/transactional-swap.js";
const OWNED = "voice-pack/owned-dir.js";
const INSTALL = "voice-pack/install-handler.js";
const TESTS = ["out/test/voice-pack/transactional-swap-custody.test.js",
  "out/test/voice-pack/transactional-swap-substitution.test.js",
  "out/test/voice-pack/transactional-swap-isolation.test.js",
  "out/test/extension/voice-pack-install-custody.test.js"];

const MUTATIONS = [
  { id: "M1 LD14 afterCommit replaced by a direct call", file: SWAP, grep: "TC24|TC25",
    from: "function afterCommit(warnings, label, step) {\n    try {\n        step();\n    }\n    catch (e) {\n        warnings.push(label + ': ' + describeError(e));\n    }\n}",
    to: "function afterCommit(warnings, label, step) {\n    step();\n}" },
  { id: "M2 LD15 duringFailure replaced by a direct call", file: SWAP, grep: "TC26|TC27",
    from: "function duringFailure(secondaries, step) {\n    try {\n        return step();\n    }\n    catch (e) {\n        secondaries.push(asError(e));\n        return undefined;\n    }\n}",
    to: "function duringFailure(secondaries, step) {\n    return step();\n}" },
  { id: "M3 N18 describeError returns e.message unconverted", file: SWAP, grep: "TC28",
    from: "return typeof m === 'string' ? m : String(m);", to: "return m;" },
  { id: "M4 G1 LD7 in the iteration-1 order (validate, identify, move)", file: SWAP, grep: "TC20",
    from: "    const previous = identifyPrevious(final, io);\n    (0, uninstall_boundary_1.assertRemovableVoicePack)(final, io);\n    requireHeld(tx.req.storageRoot, 'storage root', io);\n    if ((0, owned_dir_1.holdsIdentity)(previous, final, io) !== 'match')\n        throw new Error(PREVIOUS_REFUSAL);",
    to: "    (0, uninstall_boundary_1.assertRemovableVoicePack)(final, io);\n    const previous = identifyPrevious(final, io);" },
  { id: "M5 custody reverted (any present path counts as held, as at d642913d)", file: OWNED,
    grep: "TC1 |TC2 |TC3|TC4|TC5|TC6|TC7|TC8|TC9|TC10|TC11|TC14|TC16|TC17|TC18|TC19|TC23",
    from: "    if (!stat.isDirectory() || stat.isSymbolicLink())\n        return 'foreign';\n    return stat.dev === id.dev && stat.ino === id.ino ? 'match' : 'foreign';",
    to: "    return 'match';" },
  { id: "M6 LD6 reportCommitted replaced by a direct emit", file: INSTALL, grep: "TC21",
    from: "    try {\n        emit(opts, evt);\n    }\n    catch { /* a reporting callback cannot undo a committed installation */ }",
    to: "    emit(opts, evt);" },
  { id: "M7 LD14 I3 staging removal unwrapped", file: INSTALL, grep: "TC22",
    from: "    try {\n        return (0, owned_dir_1.removeOwnedDir)(staging) === 'foreign' ? left + ' (not acquired by this transaction)' : undefined;\n    }\n    catch (e) {\n        return left + '; cleanup failed: ' + (0, transactional_swap_1.describeError)(e);\n    }",
    to: "    return (0, owned_dir_1.removeOwnedDir)(staging) === 'foreign' ? left + ' (not acquired by this transaction)' : undefined;" },
  { id: "M8 LD8 leftover listing removed", file: SWAP, grep: "TC23",
    from: "    for (const name of tx.io.readdirSync(tx.req.storageRoot.path)) {\n        if (LEFTOVER.test(name) && name !== own)\n            warnings.push(earlier + path.join(tx.req.storageRoot.path, name));\n    }",
    to: "" },
  { id: "M9 rollback state set before the move (d642913d unconditional rollback)", file: SWAP, grep: "TC11",
    from: "    io.renameSync(final, tx.backup);\n    tx.previous = previous;\n    tx.moved = true;\n",
    to: "    tx.previous = previous;\n    tx.moved = true;\n    io.renameSync(final, tx.backup);\n" },
];

function runGrep(grep) {
  const mocha = path.join(ext, "node_modules", "mocha", "bin", "mocha.js");
  const res = cp.spawnSync(process.execPath, [mocha, "--ui", "tdd", "--timeout", "60000",
    "--reporter", "json", "--grep", grep, ...TESTS], { cwd: ext, encoding: "utf8" });
  const start = res.stdout.indexOf("{");
  const report = JSON.parse(res.stdout.slice(start));
  return { passes: report.passes.map(t => t.title), failures: report.failures.map(t => t.title) };
}

const only = process.argv[3];
for (const m of MUTATIONS) {
  if (only && !m.id.startsWith(only)) continue;
  const file = out(m.file);
  const original = fs.readFileSync(file, "utf8").replace(/\r\n/g, "\n");
  if (!original.includes(m.from)) { console.log(`${m.id}: PATTERN NOT FOUND`); continue; }
  const base = runGrep(m.grep);
  fs.writeFileSync(file, original.replace(m.from, m.to));
  let mutated;
  try { mutated = runGrep(m.grep); } finally { fs.writeFileSync(file, original); }
  console.log(`## ${m.id}`);
  console.log(`unmutated: ${base.passes.length} pass, ${base.failures.length} fail`);
  console.log(`mutated:   ${mutated.passes.length} pass, ${mutated.failures.length} fail`);
  for (const t of mutated.failures) console.log(`  RED   ${t}`);
  for (const t of mutated.passes) console.log(`  green ${t}`);
}
