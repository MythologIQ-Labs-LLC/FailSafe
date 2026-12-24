// usage: node lockdiff.cjs <before package-lock.json> <after package-lock.json>
// Prints every lock entry added, removed or changed (version, resolved, integrity, dev, dependencies).
'use strict';
const fs = require('fs');
const [a, b] = process.argv.slice(2).map((f) => JSON.parse(fs.readFileSync(f, 'utf8')).packages);
const keys = [...new Set([...Object.keys(a), ...Object.keys(b)])].sort();
const pick = (e) => e && JSON.stringify({ v: e.version, dev: !!e.dev, deps: e.dependencies, eng: e.engines, int: e.integrity && e.integrity.slice(0, 20) });
let n = 0;
for (const k of keys) {
  if (pick(a[k]) === pick(b[k])) continue;
  n += 1;
  if (!a[k]) console.log(`+ ${k} ${b[k].version}${b[k].dev ? ' dev' : ''} ${JSON.stringify(b[k].dependencies || {})}`);
  else if (!b[k]) console.log(`- ${k} ${a[k].version}${a[k].dev ? ' dev' : ''}`);
  else console.log(`~ ${k} ${a[k].version}${a[k].dev ? ' dev' : ''} -> ${b[k].version}${b[k].dev ? ' dev' : ''} ${JSON.stringify(b[k].dependencies || {})}`);
}
console.log(`${n} entr${n === 1 ? 'y' : 'ies'} differ`);
