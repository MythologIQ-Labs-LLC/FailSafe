const fs=require('fs'),path=require('path');const root=fs.mkdtempSync(path.join(process.argv[2],'j2-'));
const j=path.join(root,'dangling');try{fs.symlinkSync(path.join(root,'missing'),j,'junction');const s=fs.lstatSync(j);console.log('dangling junction created; lstat link',s.isSymbolicLink(),'existsSync',fs.existsSync(j))}catch(e){console.log('dangling junction failed',e.code)}
try{fs.renameSync(path.join(root,'x-src-missing'),j)}catch(e){console.log('rename missing',e.code)}
fs.mkdirSync(path.join(root,'d'));try{fs.renameSync(path.join(root,'d'),j);console.log('rename dir onto dangling junction: REPLACED')}catch(e){console.log('rename dir onto dangling junction refused',e.code)}
fs.rmSync(root,{recursive:true,force:true});
