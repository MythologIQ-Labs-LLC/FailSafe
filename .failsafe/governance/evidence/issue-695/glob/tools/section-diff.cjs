// usage: node section-diff.cjs <base main.js> <head main.js> [--normalize]
// --normalize strips trailing digits from identifiers (esbuild collision renames such as v2 -> v) and folds
// the resulting 'x: x' property pairs to shorthand 'x' before comparing.
// Splits each esbuild bundle at its module path comments ("// src/..." / "// node_modules/...")
// and reports which sections differ. Sections are keyed by marker plus occurrence number.
'use strict';
const fs = require('fs');
const MARK = /^\/\/ ((?:src|node_modules|scripts)\/\S+)$/;
function sections(file) {
  const out = new Map();
  const seen = {};
  let key = '<preamble>';
  let buf = [];
  for (const line of fs.readFileSync(file, 'utf8').split('\n')) {
    const m = MARK.exec(line);
    if (m) {
      out.set(key, buf.join('\n'));
      seen[m[1]] = (seen[m[1]] || 0) + 1;
      key = `${m[1]}#${seen[m[1]]}`;
      buf = [];
    }
    buf.push(line);
  }
  out.set(key, buf.join('\n'));
  return out;
}
const NORM = process.argv.includes('--normalize');
const norm = (t) => (NORM ? t.replace(/\b([A-Za-z_$][A-Za-z_$]*)\d+\b/g, '$1').replace(/\b([A-Za-z_$]+): \1\b/g, '$1') : t);
const [a, b] = process.argv.slice(2, 4).map(sections);
const keys = [...new Set([...a.keys(), ...b.keys()])];
const differ = keys.filter((k) => norm(a.get(k) || '') !== norm(b.get(k) || '') || a.has(k) !== b.has(k));
console.log(`base sections ${a.size}, head sections ${b.size}, differing ${differ.length}`);
for (const k of differ) console.log(`  ${a.has(k) ? '' : '+'}${b.has(k) ? '' : '-'}${k} base=${(a.get(k) || '').length} head=${(b.get(k) || '').length}`);
