// minimatch 11.0.10 evidence. usage: node inlined.cjs <glob dist/esm/index.min.js.map> <minimatch dist/esm/index.js.map>...
// reports which minimatch release's src/index.ts is byte-equal to the copy glob inlined into its minified bundle
const fs=require('fs');const [g,...ms]=process.argv.slice(2);const gm=JSON.parse(fs.readFileSync(g,'utf8'));
const i=gm.sources.findIndex(s=>/minimatch\/src\/index\.ts$/.test(s));if(i<0)throw new Error('no inlined minimatch source');
for(const m of ms){const src=JSON.parse(fs.readFileSync(m,'utf8')).sourcesContent[0];console.log(m,src===gm.sourcesContent[i]?'EQUAL':'differs');}
