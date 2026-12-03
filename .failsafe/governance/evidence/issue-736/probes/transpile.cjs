const ts=require(process.env.TSMOD),fs=require('fs'),path=require('path');
const [src,out]=process.argv.slice(2);
for(const f of ['transactional-swap','safe-archive','uninstall-boundary','publisher-auth','types']){
 const code=fs.readFileSync(path.join(src,f+'.ts'),'utf8');
 const r=ts.transpileModule(code,{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022,esModuleInterop:true}});
 fs.writeFileSync(path.join(out,f+'.js'),r.outputText);
}
console.log('ok');
