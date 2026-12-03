"use strict";
// #736 P2 probe: does remove-then-recreate at one path reuse the bigint
// dev/ino here, and can rename-aside ever do so? Usage: node inode-recycle.cjs [trials]
const fs = require("fs");
const os = require("os");
const path = require("path");

const trials = Number(process.argv[2] || 500);
const root = fs.mkdtempSync(path.join(os.tmpdir(), "failsafe-736-inode-"));
const id = (p) => { const s = fs.lstatSync(p, { bigint: true }); return s.dev + ":" + s.ino; };
let recreateEqual = 0;
let asideEqual = 0;
try {
  for (let i = 0; i < trials; i++) {
    const dir = path.join(root, "stage-" + i);
    fs.mkdirSync(dir);
    const first = id(dir);
    fs.rmdirSync(dir);
    fs.mkdirSync(dir);
    if (id(dir) === first) recreateEqual++;
    const side = path.join(root, "side-" + i);
    fs.renameSync(dir, side);
    fs.mkdirSync(dir);
    if (id(dir) === id(side)) asideEqual++;
  }
} finally {
  fs.rmSync(root, { recursive: true, force: true });
}
console.log(JSON.stringify({ platform: process.platform, node: process.version, trials,
  removeThenRecreateEqualIdentity: recreateEqual, renameAsideEqualIdentity: asideEqual }));
