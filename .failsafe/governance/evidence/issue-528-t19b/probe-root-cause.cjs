const fs=require('fs'),path=require('path'),os=require('os');
const ext=process.argv[2];
const {saveCorruptCopy}=require(path.join(ext,'out/shared/risk-store/riskDocument.js'));
console.log('platform',process.platform,'node',process.version,'O_NOFOLLOW',fs.constants.O_NOFOLLOW);
const root=fs.mkdtempSync(path.join(os.tmpdir(),'t19probe-'));
const dir=path.join(root,'risks'),out=path.join(root,'outside');fs.mkdirSync(dir);fs.mkdirSync(out);
// Raw probe 1: open wx on dangling symlink
const l1=path.join(dir,'raw-dangling');fs.symlinkSync(path.join(out,'raw-absent.txt'),l1,'file');
try{const fd=fs.openSync(l1,fs.constants.O_WRONLY|fs.constants.O_CREAT|fs.constants.O_EXCL,0o600);console.log('RAW dangling open SUCCEEDED; fstat isFile',fs.fstatSync(fd).isFile());fs.closeSync(fd);}catch(e){console.log('RAW dangling open error',e.code);}
console.log('raw-absent.txt exists after:',fs.existsSync(path.join(out,'raw-absent.txt')));
// Raw probe 2: live symlink
fs.writeFileSync(path.join(out,'live.txt'),'OUTSIDE');const l2=path.join(dir,'raw-live');fs.symlinkSync(path.join(out,'live.txt'),l2,'file');
try{const fd=fs.openSync(l2,fs.constants.O_WRONLY|fs.constants.O_CREAT|fs.constants.O_EXCL,0o600);console.log('RAW live open SUCCEEDED');fs.closeSync(fd);}catch(e){console.log('RAW live open error',e.code);}
// Product probe
const risks=path.join(dir,'risks.json');const TORN=Buffer.from('{"risks":[');fs.writeFileSync(risks,TORN);
const h=require('crypto').createHash('sha256').update(TORN).digest('hex').slice(0,12);
fs.writeFileSync(path.join(out,'target.txt'),'OUTSIDE');
fs.symlinkSync(path.join(out,'target.txt'),path.join(dir,`risks.json.corrupt-${h}-000000000000.bak`),'file');
fs.symlinkSync(path.join(out,'absent.txt'),path.join(dir,`risks.json.corrupt-${h}-111111111111.bak`),'file');
const s=['000000000000','111111111111','cccccccccccc'];
const realOpen=fs.openSync;fs.openSync=function(p,f,m){try{const fd=realOpen.apply(fs,arguments);console.log('openSync',path.basename(String(p)),'flags',f,'-> fd',fd);return fd;}catch(e){console.log('openSync',path.basename(String(p)),'flags',f,'-> ERR',e.code);throw e;}};
const r=saveCorruptCopy(risks,TORN,1n,()=>s.shift());fs.openSync=realOpen;
console.log('saveCorruptCopy returned',r&&path.basename(r));
console.log('target.txt:',JSON.stringify(fs.readFileSync(path.join(out,'target.txt'),'utf8')));
const ab=path.join(out,'absent.txt');console.log('absent.txt exists:',fs.existsSync(ab),fs.existsSync(ab)?'size='+fs.statSync(ab).size:'');
console.log('outside dir:',fs.readdirSync(out));
fs.rmSync(root,{recursive:true,force:true});
