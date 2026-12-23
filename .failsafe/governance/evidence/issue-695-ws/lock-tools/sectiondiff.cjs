// #695 ws evidence. usage: node sectiondiff.cjs <old-bundle.js> <new-bundle.js>
// splits an esbuild bundle at its "// <module path>" markers and lists the module sections that differ
const fs=require('fs');
function sections(f){const out=new Map();let key='(preamble)';let buf=[];
  for(const line of fs.readFileSync(f,'utf8').split('\n')){const m=/^\/\/ ((?:node_modules|src)\/\S+)$/.exec(line);
    if(m){out.set(key,(out.get(key)||'')+buf.join('\n'));key=m[1];buf=[];}else buf.push(line);}
  out.set(key,(out.get(key)||'')+buf.join('\n'));return out;}
const [a,b]=process.argv.slice(2).map(sections);
const keys=[...new Set([...a.keys(),...b.keys()])];
const diff=keys.filter(k=>a.get(k)!==b.get(k));
console.log('sections',a.size,b.size,'differing',diff.length);diff.forEach(k=>console.log('  ~',k,a.has(k)?'':'(new)',b.has(k)?'':'(gone)'));
