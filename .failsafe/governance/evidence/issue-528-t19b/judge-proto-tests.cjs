const fs=require('fs'),path=require('path'),os=require('os'),crypto=require('crypto');
const which=process.argv[2];const {saveCorruptCopy}=require(path.resolve(__dirname,which,'riskDocument.js'));
const TORN=Buffer.from('{"risks":[');const h=crypto.createHash('sha256').update(TORN).digest('hex').slice(0,12);
const realL=fs.lstatSync,realO=fs.openSync;
function setup(){const root=fs.mkdtempSync(path.join(os.tmpdir(),'u528-'));const r=path.join(root,'risks'),o=path.join(root,'outside');fs.mkdirSync(r);fs.mkdirSync(o);const risks=path.join(r,'risks.json');fs.writeFileSync(risks,TORN);
 const nm=d=>path.join(r,`risks.json.corrupt-${h}-${d}.bak`);return {root,r,o,risks,nm};}
function draws(){const s=['d1d1d1d1d1d1','d2d2d2d2d2d2','d3d3d3d3d3d3'];return ()=>s.shift();}
function run(name,fn){let res;try{fn();res='PASS';}catch(e){res='FAIL: '+String(e.message).replace(/\s+/g,' ').slice(0,200);}finally{fs.lstatSync=realL;fs.openSync=realO;}console.log(which,name,res);}
const assert=require('assert').strict;
run('U1',()=>{const t=setup();const tg=path.join(t.o,'absent.txt');fs.symlinkSync(tg,t.nm('d1d1d1d1d1d1'),'file');
 const r=saveCorruptCopy(t.risks,TORN,1n,draws());assert.equal(r,t.nm('d2d2d2d2d2d2'));assert.deepEqual(fs.readFileSync(r),TORN);
 assert.equal(fs.existsSync(tg),false);assert.equal(fs.lstatSync(t.nm('d1d1d1d1d1d1')).isSymbolicLink(),true);assert.equal(fs.readlinkSync(t.nm('d1d1d1d1d1d1')),tg);});
run('U2',()=>{const t=setup();const tg=path.join(t.o,'live.txt');fs.writeFileSync(tg,'OUTSIDE');fs.symlinkSync(tg,t.nm('d1d1d1d1d1d1'),'file');
 const r=saveCorruptCopy(t.risks,TORN,1n,draws());assert.equal(r,t.nm('d2d2d2d2d2d2'));assert.equal(fs.readFileSync(tg,'utf8'),'OUTSIDE');});
run('U3',()=>{const t=setup();const ds=['d1d1d1d1d1d1','d2d2d2d2d2d2','d3d3d3d3d3d3'];ds.forEach(d=>fs.symlinkSync(path.join(t.o,d),t.nm(d),'file'));
 const r=saveCorruptCopy(t.risks,TORN,1n,draws());assert.equal(r,null);ds.forEach(d=>assert.equal(fs.existsSync(path.join(t.o,d)),false));
 assert.equal(fs.readdirSync(t.r).filter(n=>n.startsWith('risks.json.corrupt-')&&realL(path.join(t.r,n)).isFile()).length,0);});
run('U4',()=>{const t=setup();const d1=t.nm('d1d1d1d1d1d1');const opened=[];
 fs.openSync=function(p,...a){opened.push(String(p));return realO.call(fs,p,...a);};
 fs.lstatSync=function(p,...a){if(String(p)===d1)throw Object.assign(new Error('EACCES'),{code:'EACCES'});return realL.call(fs,p,...a);};
 const r=saveCorruptCopy(t.risks,TORN,1n,draws());fs.lstatSync=realL;fs.openSync=realO;
 assert.equal(opened.includes(d1),false,'opened d1');assert.equal(r,t.nm('d2d2d2d2d2d2'));assert.deepEqual(fs.readFileSync(r),TORN);assert.equal(fs.existsSync(d1),false,'d1 left');});
run('U5',()=>{const t=setup();const d1=t.nm('d1d1d1d1d1d1');const tg=path.join(t.o,'win.txt');let planted=false;
 fs.lstatSync=function(p,...a){if(String(p)===d1&&!planted){planted=true;fs.symlinkSync(tg,d1,'file');throw Object.assign(new Error('ENOENT'),{code:'ENOENT'});}return realL.call(fs,p,...a);};
 const r=saveCorruptCopy(t.risks,TORN,1n,draws());fs.lstatSync=realL;
 assert.equal(r,t.nm('d2d2d2d2d2d2'));assert.deepEqual(fs.readFileSync(r),TORN);assert.equal(realL(d1).isSymbolicLink(),true);
 assert.ok(!fs.existsSync(tg)||fs.statSync(tg).size===0);console.log('   U5 target exists:',fs.existsSync(tg));});
run('U6',()=>{const t=setup();const r=saveCorruptCopy(t.risks,TORN,1n,draws());assert.equal(r,t.nm('d1d1d1d1d1d1'));assert.deepEqual(fs.readFileSync(r),TORN);assert.equal(fs.lstatSync(r,{bigint:true}).nlink,1n);});
run('J1-junction',()=>{const t=setup();const tg=path.join(t.o,'jtarget');fs.symlinkSync(tg,t.nm('d1d1d1d1d1d1'),'junction');
 const r=saveCorruptCopy(t.risks,TORN,1n,draws());assert.equal(r,t.nm('d2d2d2d2d2d2'));assert.equal(fs.existsSync(tg),false,'junction target created');});
