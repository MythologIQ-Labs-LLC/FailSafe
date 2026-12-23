const fs=require('fs'),path=require('path'),os=require('os');
const root=fs.mkdtempSync(path.join(os.tmpdir(),'t19alt-'));const dir=path.join(root,'d'),out=path.join(root,'o');fs.mkdirSync(dir);fs.mkdirSync(out);
console.log('platform',process.platform,'node',process.version,'O_NOFOLLOW',fs.constants.O_NOFOLLOW);
const src=path.join(dir,'src.tmp');fs.writeFileSync(src,'BYTES');
function plant(n){const l=path.join(dir,n);fs.symlinkSync(path.join(out,n+'.target'),l,'file');return l;}
function report(label,fn,n){try{fn();console.log(label,'OK');}catch(e){console.log(label,'ERR',e.code);}console.log('  outside target created:',fs.existsSync(path.join(out,n+'.target')));}
let l=plant('link');report('linkSync(src, danglingLink)',()=>fs.linkSync(src,l),'link');
l=plant('mkdir');report('mkdirSync(danglingLink)',()=>fs.mkdirSync(l),'mkdir');
l=plant('copy');report('copyFileSync(src, danglingLink, EXCL)',()=>fs.copyFileSync(src,l,fs.constants.COPYFILE_EXCL),'copy');
l=plant('wx');report('writeFileSync wx',()=>fs.writeFileSync(l,'x',{flag:'wx'}),'wx');
l=plant('lstat');report('lstat-precheck then skip',()=>{const st=fs.lstatSync(l);if(st)throw Object.assign(new Error('exists'),{code:'PRECHECK_EXISTS',isLink:st.isSymbolicLink()});},'lstat');
// temp-name-is-a-link under design B: exclusive create of the temp follows it the same way
l=plant('tempname');report('design B temp open wx on planted temp link',()=>fs.closeSync(fs.openSync(l,fs.constants.O_WRONLY|fs.constants.O_CREAT|fs.constants.O_EXCL,0o600)),'tempname');
// hard link onto live symlink
fs.writeFileSync(path.join(out,'live.target'),'OUTSIDE');const ll=path.join(dir,'live');fs.symlinkSync(path.join(out,'live.target'),ll,'file');
report('linkSync(src, liveLink)',()=>fs.linkSync(src,ll),'live');console.log('  live target bytes:',fs.readFileSync(path.join(out,'live.target'),'utf8'));
fs.rmSync(root,{recursive:true,force:true});
