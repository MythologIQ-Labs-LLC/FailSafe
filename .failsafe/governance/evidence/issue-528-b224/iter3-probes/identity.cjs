// V7 probe: what tells a directory re-created at the same path apart from the one it replaced?
// Compares (dev, ino, birthtimeNs) with a marker-name lookup, for immediate re-creation.
// Usage: node identity.cjs [rounds]
'use strict';
const fs = require('fs'); const os = require('os'); const path = require('path');
const rounds = Number(process.argv[2] || 200);
const base = fs.mkdtempSync(path.join(os.tmpdir(), 'b224i3-'));
const d = path.join(base, 'risks.json.lock');
const id = () => { const s = fs.lstatSync(d, { bigint: true }); return { dev: s.dev, ino: s.ino, birth: s.birthtimeNs }; };
const tally = (name) => ({ name, rounds: 0, devSame: 0, inoSame: 0, birthSame: 0, identitySame: 0, oldMarkerFound: 0 });
const out = [tally('empty: rmdir then mkdir (T21 (e)(ii) seam)'), tally('marked: rmSync recursive then mkdir')];
for (let k = 0; k < rounds; k++) {
  for (const t of out) {
    fs.mkdirSync(d);
    const m = `owner-${process.pid}-${k.toString(16).padStart(16, '0')}`;
    if (t.name.startsWith('marked')) fs.closeSync(fs.openSync(path.join(d, m), 'wx'));
    const a = id();
    if (t.name.startsWith('marked')) fs.rmSync(d, { recursive: true }); else fs.rmdirSync(d);
    fs.mkdirSync(d);
    const b = id();
    t.rounds++;
    if (a.dev === b.dev) t.devSame++;
    if (a.ino === b.ino) t.inoSame++;
    if (a.birth === b.birth) t.birthSame++;
    if (a.dev === b.dev && a.ino === b.ino && a.birth === b.birth) t.identitySame++;
    try { fs.lstatSync(path.join(d, m)); t.oldMarkerFound++; } catch (e) { if (e.code !== 'ENOENT') throw e; }
    fs.rmdirSync(d);
  }
}
fs.rmSync(base, { recursive: true, force: true });
console.log(JSON.stringify({ node: process.version, platform: `${process.platform}-${process.arch}`, results: out }, null, 1));
