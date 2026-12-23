// Independent prototype (Judge iter-2) of U1-U7 as plan-528 iteration 2 specifies them.
const fs=require('fs'),path=require('path'),os=require('os'),crypto=require('crypto'),assert=require('assert').strict;
const dir=path.resolve(process.argv[2]);const tag=path.basename(dir);
const {saveCorruptCopy}=require(path.join(dir,'riskDocument.js'));
const TORN=Buffer.from('{"risks":[{"id"');const H=crypto.createHash('sha256').update(TORN).digest('hex').slice(0,12);
const L=fs.lstatSync,O=fs.openSync;const D=['aaaaaaaaaaaa','bbbbbbbbbbbb','cccccccccccc'];
function mk(){const root=fs.mkdtempSync(path.join(os.tmpdir(),'j2-528-'));const r=path.join(root,'risks'),o=path.join(root,'outside');
 fs.mkdirSync(r);fs.mkdirSync(o);const p=path.join(r,'risks.json');fs.writeFileSync(p,TORN);
 return {r,o,p,n:i=>path.join(r,`risks.json.corrupt-${H}-${D[i]}.bak`)};}
const draws=()=>{const q=D.slice();return ()=>q.shift();};
function t(name,fn){let s;try{fn();s='PASS';}catch(e){s='FAIL: '+String(e.message).replace(/\s+/g,' ').slice(0,140);}finally{fs.lstatSync=L;fs.openSync=O;}console.log(tag,name,s);}
t('U1 dangling d1',()=>{const c=mk();const tg=path.join(c.o,'absent.txt');fs.symlinkSync(tg,c.n(0),'file');
 const r=saveCorruptCopy(c.p,TORN,1n,draws());assert.equal(r,c.n(1));assert.deepEqual(fs.readFileSync(r),TORN);
 assert.equal(fs.existsSync(tg),false,'target created');assert.equal(L(c.n(0)).isSymbolicLink(),true);assert.equal(fs.readlinkSync(c.n(0)),tg);});
t('U2 live d1',()=>{const c=mk();const tg=path.join(c.o,'live.txt');fs.writeFileSync(tg,'KEEP');fs.symlinkSync(tg,c.n(0),'file');
 const r=saveCorruptCopy(c.p,TORN,1n,draws());assert.equal(r,c.n(1));assert.equal(fs.readFileSync(tg,'utf8'),'KEEP');});
t('U3 dangling x3',()=>{const c=mk();const tg=D.map(d=>path.join(c.o,d));tg.forEach((x,i)=>fs.symlinkSync(x,c.n(i),'file'));
 const r=saveCorruptCopy(c.p,TORN,1n,draws());assert.equal(r,null);tg.forEach(x=>assert.equal(fs.existsSync(x),false,'target created'));
 assert.equal(fs.readdirSync(c.r).filter(n=>n.startsWith('risks.json.corrupt-')&&L(path.join(c.r,n)).isFile()).length,0,'regular copy file');});
t('U4 lstat EACCES',()=>{const c=mk();const d1=c.n(0);const opened=[];
 fs.openSync=function(p,...a){opened.push(String(p));return O.call(fs,p,...a);};
 fs.lstatSync=function(p,...a){if(String(p)===d1)throw Object.assign(new Error('EACCES'),{code:'EACCES'});return L.call(fs,p,...a);};
 const r=saveCorruptCopy(c.p,TORN,1n,draws());fs.lstatSync=L;fs.openSync=O;
 assert.equal(opened.includes(d1),false,'d1 opened');assert.equal(r,c.n(1));assert.deepEqual(fs.readFileSync(r),TORN);
 let left=true;try{L(d1);}catch{left=false;}assert.equal(left,false,'d1 entry left');});
t('U5 open seam',()=>{const c=mk();const d1=c.n(0);const tg=path.join(c.o,'win.txt');let fired=false,lstatBefore=false;
 fs.lstatSync=function(p,...a){if(String(p)===d1&&!fired)lstatBefore=true;return L.call(fs,p,...a);};
 fs.openSync=function(p,...a){if(String(p)===d1&&!fired){fired=true;fs.symlinkSync(tg,d1,'file');}return O.call(fs,p,...a);};
 const r=saveCorruptCopy(c.p,TORN,1n,draws());fs.lstatSync=L;fs.openSync=O;
 assert.equal(fired,true);assert.equal(r,c.n(1));assert.deepEqual(fs.readFileSync(r),TORN);assert.equal(L(d1).isSymbolicLink(),true);
 const ex=fs.existsSync(tg);assert.ok(!ex||fs.statSync(tg).size===0);console.log('  ',tag,'U5 lstat-of-d1-before-plant:',lstatBefore,'target exists:',ex,ex?'size '+fs.statSync(tg).size:'');});
t('U6 empty',()=>{const c=mk();const r=saveCorruptCopy(c.p,TORN,1n,draws());assert.equal(r,c.n(0));assert.deepEqual(fs.readFileSync(r),TORN);assert.equal(L(r,{bigint:true}).nlink,1n);});
t('U7 junction',()=>{const c=mk();const tg=path.join(c.o,'jdir');fs.symlinkSync(tg,c.n(0),'junction');
 const r=saveCorruptCopy(c.p,TORN,1n,draws());assert.equal(r,c.n(1));assert.deepEqual(fs.readFileSync(r),TORN);
 assert.equal(fs.existsSync(tg),false,'junction target created');assert.equal(L(c.n(0)).isSymbolicLink(),true);});
