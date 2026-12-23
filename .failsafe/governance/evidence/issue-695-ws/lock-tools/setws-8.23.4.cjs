// #695 ws evidence, plan iteration 2. usage: node setws-8.23.4.cjs <in-lock> <out-lock>
// rewrites only version, resolved and integrity of node_modules/ws to 8.23.4 (integrity = npm pack ws@8.23.4)
const fs=require('fs');const [i,o]=process.argv.slice(2);let t=fs.readFileSync(i,'utf8');
const re=/("node_modules\/ws": \{\r?\n\s*"version": ")[^"]+(",\r?\n\s*"resolved": ")[^"]+(",\r?\n\s*"integrity": ")[^"]+(")/;
if(!re.test(t))throw new Error('node_modules/ws entry not found');
t=t.replace(re,'$18.23.4$2https://registry.npmjs.org/ws/-/ws-8.23.4.tgz$3sha512-fCvBW950sCPQdxt9hnxMvBNfEuoVX+yoX47AfFV1lrNkH2UVa51ek9M44MbNYqJ8yL6akB3JNdzSYGjeDv3DMw==$4');
fs.writeFileSync(o,t);
