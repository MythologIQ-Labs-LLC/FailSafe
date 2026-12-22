// minimatch 11.0.10 evidence. usage: node setmm.cjs <in-lock> <out-lock>
// rewrites only version, resolved and integrity of node_modules/minimatch to 11.0.10 (integrity = npm pack minimatch@11.0.10)
const fs=require('fs');const [i,o]=process.argv.slice(2);let t=fs.readFileSync(i,'utf8');
const re=/("node_modules\/minimatch": \{\r?\n\s*"version": ")[^"]+(",\r?\n\s*"resolved": ")[^"]+(",\r?\n\s*"integrity": ")[^"]+(")/;
if(!re.test(t))throw new Error('node_modules/minimatch entry not found');
t=t.replace(re,'$111.0.10$2https://registry.npmjs.org/minimatch/-/minimatch-11.0.10.tgz$3sha512-L3/cjhQ5E6lft0VCp/2mO3Ic74RnutKy3rz7iGwp/6w1hKcO262g2rbfacFyw6eBig5OdI0nu5PpuA0/WQs9Tw==$4');
fs.writeFileSync(o,t);
