const fs=require('fs'),path=require('path'),crypto=require('crypto');
const [modDir,tmpBase]=process.argv.slice(2);
const {atomicSwapVoicePack,preserveVoiceInstallFailure}=require(path.join(modDir,'transactional-swap.js'));
const {VOICE_ASSETS}=require(path.join(modDir,'safe-archive.js'));
const out=[];
function fx(name,run){const root=fs.mkdtempSync(path.join(tmpBase,'swp-'));try{out.push([name,run(root)])}catch(e){out.push([name,'THREW '+e.message])}finally{fs.rmSync(root,{recursive:true,force:true})}}
function pack(dir,ver,tag){const sha={};for(const n of VOICE_ASSETS){const f=path.join(dir,n);fs.mkdirSync(path.dirname(f),{recursive:true});const b=tag+n;fs.writeFileSync(f,b);sha[n]=crypto.createHash('sha256').update(b).digest('hex')}
 fs.writeFileSync(path.join(dir,'voice-pack.manifest.json'),JSON.stringify({version:ver,builtAt:'2026-12-03T00:00:00Z',expectedFiles:[...VOICE_ASSETS],sha256:sha}));}
function setup(root){const stage=path.join(root,'stage');fs.mkdirSync(stage);pack(stage,'6.0.13','new:');const tar=path.join(stage,'failsafe-voice-pack-6.0.13.tar.gz');fs.writeFileSync(tar,'t');
 const final=path.join(root,'storage','voice-pack');fs.mkdirSync(final,{recursive:true});pack(final,'6.0.12','old:');return {stage,tar,final};}
const sentinel=d=>{fs.mkdirSync(d,{recursive:true});fs.writeFileSync(path.join(d,'foreign-evidence'),'foreign')};
const alive=d=>fs.existsSync(path.join(d,'foreign-evidence'));
fx('B1 owned staging cleanup',root=>{const d=path.join(root,'s');fs.mkdirSync(d);preserveVoiceInstallFailure(d,new Error('p'));return fs.existsSync(d)?'UNSAFE kept':'safe removed'});
fx('B2 absent staging',root=>{const e=preserveVoiceInstallFailure(path.join(root,'none'),new Error('p'));return e.message==='p'?'safe primary':'?'});
fx('B3 replacement staging dir',root=>{const d=path.join(root,'s');fs.mkdirSync(d);fs.renameSync(d,d+'.owned');sentinel(d);preserveVoiceInstallFailure(d,new Error('p'));return alive(d)?'safe':'UNSAFE foreign deleted'});
fx('B4 junction-substituted staging',root=>{const d=path.join(root,'s'),t=path.join(root,'target');sentinel(t);fs.symlinkSync(t,d,'junction');let e;try{preserveVoiceInstallFailure(d,new Error('p'))}catch(x){e=x}
 let link=true;try{fs.lstatSync(d)}catch{link=false}return (link?'link kept':'UNSAFE link removed')+'; target '+(alive(t)?'survives':'DELETED')});
fx('B5 never-owned dir',root=>{const d=path.join(root,'preexisting');sentinel(d);preserveVoiceInstallFailure(d,new Error('p'));return alive(d)?'safe':'UNSAFE never-owned deleted'});
fx('B6 foreign backup rollback',root=>{const {stage,tar,final}=setup(root);let backup;const ops={...fs,renameSync(a,b){a=String(a);b=String(b);if(b.includes('.old-'))backup=b;
 if(a.includes('.new-')){fs.renameSync(backup,backup+'.owned');sentinel(backup);throw Object.assign(new Error('inj'),{code:'EIO'})}return fs.renameSync(a,b)}};
 try{atomicSwapVoicePack(stage,final,tar,{ops,token:'t1'})}catch(e){} return alive(final)?'UNSAFE foreign promoted as final':'safe'});
fx('B7 post-success backup substitution',root=>{const {stage,tar,final}=setup(root);let backup;const ops={...fs,renameSync(a,b){a=String(a);b=String(b);if(b.includes('.old-'))backup=b;fs.renameSync(a,b);
 if(a.includes('.new-')){fs.renameSync(backup,backup+'.owned');sentinel(backup)}}};atomicSwapVoicePack(stage,final,tar,{ops,token:'t2'});return alive(backup)?'safe':'UNSAFE foreign backup deleted'});
fx('B8 copy-failure prepared substitution',root=>{const {stage,tar,final}=setup(root);let n=0;const prepared=final+'.new-t3';const ops={...fs,copyFileSync(a,b,m){if(n++===0){fs.renameSync(prepared,prepared+'.owned');sentinel(prepared);throw new Error('copy inj')}return fs.copyFileSync(a,b,m)}};
 let err;try{atomicSwapVoicePack(stage,final,tar,{ops,token:'t3'})}catch(e){err=e.message}return (alive(prepared)?'safe':'UNSAFE foreign prepared deleted')+'; err='+err});
for(const [n,r] of out)console.log(n.padEnd(40),r);console.log(process.platform,process.version);
