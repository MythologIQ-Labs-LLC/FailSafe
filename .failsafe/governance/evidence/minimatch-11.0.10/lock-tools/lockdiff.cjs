// #750 evidence. usage: node lockdiff.cjs <old-lock.json> <new-lock.json>; lists removed, added and changed package-lock entries
const fs=require('fs');const [a,b]=process.argv.slice(2).map(f=>JSON.parse(fs.readFileSync(f,'utf8')));
const ka=new Set(Object.keys(a.packages)),kb=new Set(Object.keys(b.packages));
const add=[...kb].filter(k=>!ka.has(k)),rem=[...ka].filter(k=>!kb.has(k)),chg=[...ka].filter(k=>kb.has(k)&&JSON.stringify(a.packages[k])!==JSON.stringify(b.packages[k]));
console.log('removed',rem.length);rem.forEach(k=>console.log('  -',k,a.packages[k].version));
console.log('added',add.length);add.forEach(k=>console.log('  +',k,b.packages[k].version));
console.log('changed',chg.length);chg.forEach(k=>{const x=a.packages[k],y=b.packages[k];const f=[...new Set([...Object.keys(x),...Object.keys(y)])].filter(f=>JSON.stringify(x[f])!==JSON.stringify(y[f]));console.log('  ~',k,x.version,'->',y.version,f.join(','))});
const top=['name','version','lockfileVersion','requires'].filter(f=>JSON.stringify(a[f])!==JSON.stringify(b[f]));console.log('top-level diffs',top);
