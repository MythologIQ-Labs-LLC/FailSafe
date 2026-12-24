const fs=require('fs'),path=require('path'),os=require('os'),crypto=require('crypto');const assert=require('assert').strict;
const which=process.argv[2];const {saveCorruptCopy}=require(path.resolve(which,'riskDocument.js'));
const TORN=Buffer.from('{"risks":[');const h=crypto.createHash('sha256').update(TORN).digest('hex').slice(0,12);
const realL=fs.lstatSync,realO=fs.openSync;
function setup(){const root=fs.mkdtempSync(path.join(os.tmpdir(),'u528b-'));const r=path.join(root,'risks'),o=path.join(root,'outside');fs.mkdirSync(r);fs.mkdirSync(o);const risks=path.join(r,'risks.json');fs.writeFileSync(risks,TORN);return {r,o,risks,nm:d=>path.join(r,`risks.json.corrupt-${h}-${d}.bak`)};}
function draws(){const s=['d1d1d1d1d1d1','d2d2d2d2d2d2','d3d3d3d3d3d3'];return ()=>s.shift();}
function run(n,fn){let res;try{fn();res='PASS';}catch(e){res='FAIL: '+String(e.message).replace(/\s+/g,' ').slice(0,160);}finally{fs.lstatSync=realL;fs.openSync=realO;}console.log(path.basename(which),n,res);}
run('U5-open-seam',()=>{const t=setup();const d1=t.nm('d1d1d1d1d1d1');const tg=path.join(t.o,'win.txt');let planted=false;
 fs.openSync=function(p,...a){if(String(p)===d1&&!planted){planted=true;fs.symlinkSync(tg,d1,'file');}return realO.call(fs,p,...a);};
 const r=saveCorruptCopy(t.risks,TORN,1n,draws());fs.openSync=realO;
 assert.equal(planted,true);assert.equal(r,t.nm('d2d2d2d2d2d2'));assert.deepEqual(fs.readFileSync(r),TORN);assert.equal(realL(d1).isSymbolicLink(),true);
 assert.ok(!fs.existsSync(tg)||fs.statSync(tg).size===0);console.log('   U5 target exists:',fs.existsSync(tg), fs.existsSync(tg)?fs.statSync(tg).size:'');});
run('U7-junction',()=>{const t=setup();const d1=t.nm('d1d1d1d1d1d1');const tg=path.join(t.o,'jtarget');fs.symlinkSync(tg,d1,'junction');
 const r=saveCorruptCopy(t.risks,TORN,1n,draws());assert.equal(r,t.nm('d2d2d2d2d2d2'));assert.deepEqual(fs.readFileSync(r),TORN);
 assert.equal(fs.existsSync(tg),false,'junction target created');assert.equal(realL(d1).isSymbolicLink(),true);});
