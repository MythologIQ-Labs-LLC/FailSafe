const fs=require('fs'),path=require('path'),os=require('os');
const root=fs.mkdtempSync(path.join(os.tmpdir(),'t19judge-'));const dir=path.join(root,'d'),out=path.join(root,'o');fs.mkdirSync(dir);fs.mkdirSync(out);
console.log('platform',process.platform,'node',process.version);
const C=fs.constants,X=C.O_WRONLY|C.O_CREAT|C.O_EXCL;
function t(label,linkType,fn){const n=label.replace(/\W+/g,'_');const l=path.join(dir,n),tg=path.join(out,n+'.target');
 try{fs.symlinkSync(tg,l,linkType);}catch(e){console.log(label,'plant ERR',e.code);return;}
 let lst;try{lst=fs.lstatSync(l);}catch(e){lst=null}
 try{fn(l);console.log(label,'OK');}catch(e){console.log(label,'ERR',e.code);}
 console.log('  lstat sees link:',!!lst&&lst.isSymbolicLink(),' outside created:',fs.existsSync(tg));}
t('junction + exclusive open','junction',l=>fs.closeSync(fs.openSync(l,X,0o600)));
t('dir symlink + exclusive open','dir',l=>fs.closeSync(fs.openSync(l,X,0o600)));
t('file symlink + open wx|FILEMAP','file',l=>fs.closeSync(fs.openSync(l,X|(C.UV_FS_O_FILEMAP||0),0o600)));
t('file symlink + \\\\?\\ prefix open','file',l=>fs.closeSync(fs.openSync('\\\\?\\'+l,X,0o600)));
t('file symlink + fs.promises open wx (sync-wrapped)','file',l=>{throw Object.assign(new Error(),{code:'SKIPPED_ASYNC'})});
t('file symlink + renameSync(src, link)','file',l=>{const s=path.join(dir,'src'+Math.random());fs.writeFileSync(s,'B');fs.renameSync(s,l);});
t('file symlink + symlinkSync over it','file',l=>fs.symlinkSync(path.join(out,'zzz'),l,'file'));
// A3: mkdtemp private dir then wx inside: a link planted inside the fresh dir is followed the same way
const p=fs.mkdtempSync(path.join(dir,'priv-'));const inner=path.join(p,'f');fs.symlinkSync(path.join(out,'a3.target'),inner,'file');
try{fs.closeSync(fs.openSync(inner,X,0o600));console.log('A3 wx inside mkdtemp on planted link OK');}catch(e){console.log('A3 ERR',e.code)}
console.log('  outside created:',fs.existsSync(path.join(out,'a3.target')));
fs.rmSync(root,{recursive:true,force:true});
