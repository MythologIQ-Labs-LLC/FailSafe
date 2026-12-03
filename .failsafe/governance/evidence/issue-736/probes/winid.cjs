const fs=require('fs'),path=require('path'),os=require('os');
const root=fs.mkdtempSync(path.join(process.argv[2],'idprobe-'));
const id=p=>{const s=fs.lstatSync(p,{bigint:true});return {dev:s.dev,ino:s.ino,dir:s.isDirectory(),link:s.isSymbolicLink()}};
const a=path.join(root,'a'); fs.mkdirSync(a); const before=id(a);
fs.renameSync(a,path.join(root,'b')); const after=id(path.join(root,'b'));
console.log('rename keeps identity', before.dev===after.dev && before.ino===after.ino, typeof before.ino, before.ino>BigInt(Number.MAX_SAFE_INTEGER));
const num=fs.lstatSync(path.join(root,'b')); console.log('number ino exact', BigInt(num.ino)===after.ino);
fs.mkdirSync(path.join(root,'t')); fs.writeFileSync(path.join(root,'t','sentinel'),'x');
fs.symlinkSync(path.join(root,'t'),path.join(root,'j'),'junction');
const j=id(path.join(root,'j')); console.log('junction lstat link', j.link, 'dir', j.dir);
const st=fs.mkdtempSync(path.join(root,'st-')); console.log('mkdtemp id', id(st).ino>0n);
// recreate same name: new identity?
fs.rmSync(path.join(root,'b'),{recursive:true}); fs.mkdirSync(path.join(root,'b')); console.log('recreated differs', id(path.join(root,'b')).ino!==after.ino);
fs.rmSync(root,{recursive:true,force:true}); console.log('platform',process.platform,process.version);
