// usage: node glob-parity.cjs <globA commonjs index.min.js> <globB commonjs index.min.js> <cwd>
// Runs FailSafe's runtime globSync calls (ArchitectureEngine.ts lines 71, 96, 145, 190) and the test-runner
// glob() call (src/test/suite/index.ts line 20) with both glob builds; prints counts and whether outputs are equal.
'use strict';
const crypto = require('crypto');
const [a, b, cwd] = process.argv.slice(2);
const A = require(a);
const B = require(b);
const CALLS = [
  ['**/*.{ts,js,py,rs,go,java,cpp,cs}', { cwd, ignore: ['**/node_modules/**', '**/dist/**', '**/.git/**'], maxDepth: 3 }],
  ['**/{package.json,Cargo.toml,go.mod,requirements.txt,pom.xml}', { cwd, ignore: ['**/node_modules/**', '**/.agent/**'] }],
  ['**/*.{ts,js,py,rs,go}', { cwd, ignore: ['**/node_modules/**', '**/dist/**', '**/*.min.js'] }],
  ['**/package.json', { cwd, ignore: '**/node_modules/**' }],
];
const h = (xs) => crypto.createHash('sha256').update(xs.join('\n')).digest('hex').slice(0, 16);
(async () => {
  let ok = true;
  for (const [p, o] of CALLS) {
    const ra = A.globSync(p, o).sort();
    const rb = B.globSync(p, o).sort();
    const eq = h(ra) === h(rb);
    ok = ok && eq;
    console.log(`globSync ${p} ${JSON.stringify(o.ignore)} maxDepth=${o.maxDepth ?? '-'}: A=${ra.length} B=${rb.length} ${eq ? 'EQUAL' : 'DIFFER'} ${h(ra)} ${h(rb)}`);
  }
  const pa = (await A.glob('**/*.test.js', { cwd })).sort();
  const pb = (await B.glob('**/*.test.js', { cwd })).sort();
  ok = ok && h(pa) === h(pb);
  console.log(`glob **/*.test.js: A=${pa.length} B=${pb.length} ${h(pa) === h(pb) ? 'EQUAL' : 'DIFFER'}`);
  console.log(ok ? 'PARITY' : 'NO-PARITY');
  process.exitCode = ok ? 0 : 1;
})();
