const fs=require('fs'),path=require('path'),os=require('os');
const base=fs.mkdtempSync(path.join(os.tmpdir(),'semtest-'));
const d=path.join(base,'x.lock'); fs.mkdirSync(d);
const f=path.join(d,'owner-1-0123456789abcdef'); fs.writeFileSync(f,'',{flag:'wx'});
const fd=fs.openSync(f,'r');
let r={};
try{fs.unlinkSync(f);r.unlink='ok'}catch(e){r.unlink=e.code}
r.listAfterUnlink=fs.readdirSync(d);
try{fs.lstatSync(f);r.lstat='ok'}catch(e){r.lstat=e.code}
try{fs.writeFileSync(f,'',{flag:'wx'});r.recreate='ok'}catch(e){r.recreate=e.code}
try{fs.rmdirSync(d);r.rmdir='ok'}catch(e){r.rmdir=e.code}
fs.closeSync(fd);
// junction readdir follows?
const tgt=path.join(base,'outside'); fs.mkdirSync(tgt); fs.writeFileSync(path.join(tgt,'owner-2-aaaaaaaaaaaaaaaa'),'');
const j=path.join(base,'j.lock'); fs.symlinkSync(tgt,j,'junction');
r.junctionReaddir=fs.readdirSync(j); const l=fs.lstatSync(j); r.junctionLstat={isDir:l.isDirectory(),isLink:l.isSymbolicLink()};
// dir mtime changes on entry create
const d2=path.join(base,'m'); fs.mkdirSync(d2); const old=new Date(Date.now()-60000); fs.utimesSync(d2,old,old);
const m0=fs.lstatSync(d2).mtimeMs; fs.writeFileSync(path.join(d2,'a'),''); r.dirMtimeBumpOnCreate=fs.lstatSync(d2).mtimeMs-m0;
console.log(JSON.stringify(r)); fs.rmSync(base,{recursive:true,force:true});
