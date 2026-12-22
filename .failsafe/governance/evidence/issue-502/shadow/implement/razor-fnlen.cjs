// usage: node fnlen.cjs <extRoot> <file> <srcTextFile|-> ; prints every function-like length (test bodies by title)
const path=require('path');const fs=require('fs');const E=path.resolve(process.argv[2]);
const ts=require(path.join(E,'node_modules','typescript'));
const f=process.argv[3]; const src=process.argv[4]&&process.argv[4]!=='-'?fs.readFileSync(process.argv[4],'utf8'):fs.readFileSync(path.join(E,f),'utf8');
const sf=ts.createSourceFile(f,src,ts.ScriptTarget.ES2022,true,ts.ScriptKind.TS);
const line=(p)=>sf.getLineAndCharacterOfPosition(p).line+1;
const out=[];
(function walk(n){ if(ts.isFunctionLike(n)&&n.body){ const len=line(n.end)-line(n.getStart())+1;
  let nm=(n.name&&n.name.getText())||(n.parent&&ts.isCallExpression(n.parent)?(n.parent.expression.getText()+' '+(n.parent.arguments[0]?.getText().slice(0,60)||'')):'')|| (n.parent&&ts.isVariableDeclaration(n.parent)?n.parent.name.getText():'<anon>');
  out.push([len,nm]); } ts.forEachChild(n,walk); })(sf);
const want=process.argv.slice(5);
for(const [l,n] of out){ if(!want.length||want.some(w=>n.includes(w))) console.log(String(l).padStart(4),n); }
