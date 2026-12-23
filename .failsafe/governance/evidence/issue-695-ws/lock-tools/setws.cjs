// #695 ws evidence. usage: node setws.cjs <in-lock> <out-lock>
// rewrites only version, resolved and integrity of node_modules/ws to 8.23.2 (integrity = npm pack ws@8.23.2)
const fs=require('fs');const [i,o]=process.argv.slice(2);let t=fs.readFileSync(i,'utf8');
const re=/("node_modules\/ws": \{\r?\n\s*"version": ")[^"]+(",\r?\n\s*"resolved": ")[^"]+(",\r?\n\s*"integrity": ")[^"]+(")/;
if(!re.test(t))throw new Error('node_modules/ws entry not found');
t=t.replace(re,'$18.23.2$2https://registry.npmjs.org/ws/-/ws-8.23.2.tgz$3sha512-k8Zc7HsqpROHbKpQHKLrwhmxCjtQjinQaM0+9KTmMvwl+kKvLKS3DZWvJYcBVcc1bRX0lo9T0zgVwmmclQ9V7g==$4');
fs.writeFileSync(o,t);
