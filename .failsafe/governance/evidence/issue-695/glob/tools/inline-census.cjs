// usage: node inline-census.cjs <extract-root> [glob-dir ...]
// Census of every third-party module inlined into each glob release's dist/{esm,commonjs}/index.min.js.
// For each inlined package (node_modules/<pkg>/src/* or node_modules/<pkg>/dist/esm/index.min.js),
// lists the extracted releases of <pkg> whose files are byte-equal to EVERY inlined file of that package.
// A min.js source is resolved recursively through the matching release's own index.min.js.map.
'use strict';
const fs = require('fs');
const path = require('path');
const root = process.argv[2];
const only = process.argv.slice(3);
const dirs = fs.readdirSync(root);
const PKG_RE = /node_modules\/((?:@[^/]+\/)?[^/]+)\/(src\/.+|dist\/esm\/index\.min\.js)$/;

function readMap(f) { return JSON.parse(fs.readFileSync(f, 'utf8')); }
function dirFor(pkg, ver) { return path.join(root, `${pkg.replace('@', '').replace('/', '-')}-${ver}`, 'package'); }

const releases = {}; // pkg -> [ver]
for (const d of dirs) {
  const pj = path.join(root, d, 'package', 'package.json');
  if (!fs.existsSync(pj)) continue;
  const { name, version } = JSON.parse(fs.readFileSync(pj, 'utf8'));
  (releases[name] = releases[name] || []).push(version);
}

const cache = {};
function releaseFiles(pkg, ver) { // 'src/<f>' -> content, 'dist/esm/index.min.js' -> content
  const key = `${pkg}@${ver}`;
  if (cache[key]) return cache[key];
  const esm = path.join(dirFor(pkg, ver), 'dist', 'esm');
  const out = {};
  if (fs.existsSync(esm)) {
    for (const f of fs.readdirSync(esm)) {
      if (f.endsWith('.js.map')) {
        const m = readMap(path.join(esm, f));
        m.sources.forEach((s, i) => { const k = /(?:^|\/)(src\/[^]+)$/.exec(s.replace(/^(\.\.\/)+/, '')); if (k && !s.includes("node_modules") && m.sourcesContent && m.sourcesContent[i] != null) out[k[1]] = m.sourcesContent[i]; });
      }
    }
    const min = path.join(esm, 'index.min.js');
    if (fs.existsSync(min)) out['dist/esm/index.min.js'] = fs.readFileSync(min, 'utf8');
  }
  return (cache[key] = out);
}

function census(mapFile, depth) {
  const m = readMap(mapFile);
  const byPkg = {};
  m.sources.forEach((s, i) => { const k = PKG_RE.exec(s); if (k) (byPkg[k[1]] = byPkg[k[1]] || {})[k[2]] = m.sourcesContent[i]; });
  const lines = [];
  for (const [pkg, files] of Object.entries(byPkg)) {
    const eq = (releases[pkg] || []).filter((v) => {
      const rf = releaseFiles(pkg, v);
      return Object.entries(files).every(([f, c]) => rf[f] != null && c != null
        && rf[f].replace(/\n?\/\/# sourceMappingURL=.*\s*$/, '') === c.replace(/\n?\/\/# sourceMappingURL=.*\s*$/, ''));
    });
    lines.push(`${'  '.repeat(depth)}${pkg}: ${Object.keys(files).length} file(s) EQUAL to ${JSON.stringify(eq)}`);
    if (files['dist/esm/index.min.js'] && eq.length) {
      lines.push(`${'  '.repeat(depth)}  via ${pkg}@${eq[0]} index.min.js:`);
      lines.push(...census(path.join(dirFor(pkg, eq[0]), 'dist', 'esm', 'index.min.js.map'), depth + 2));
    }
  }
  return lines;
}

for (const d of dirs.filter((x) => /^glob-/.test(x) && (!only.length || only.includes(x))).sort()) {
  for (const flavor of ['esm', 'commonjs']) {
    const mapFile = path.join(root, d, 'package', 'dist', flavor, 'index.min.js.map');
    if (!fs.existsSync(mapFile)) { console.log(`${d} ${flavor}: no index.min.js.map`); continue; }
    console.log(`${d} ${flavor}:`);
    for (const l of census(mapFile, 1)) console.log(l);
  }
}
