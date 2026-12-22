// Judge iter-2 independent probe of the planned 1.3.0 design against compiled baseline (no source change).
'use strict';
const path=require('path'),fs=require('fs'),os=require('os'),cp=require('child_process');
const EXT=process.argv[2];
const Database=require(path.join(EXT,'node_modules/better-sqlite3'));
const S=require(path.join(EXT,'out/qorelogic/shadow/SchemaVersionManager.js'));
const q=(fn)=>{const l=console.log,e=console.error;console.log=console.error=()=>{};try{return fn();}finally{console.log=l;console.error=e;}};
// Hand-written per plan LD2 (20 columns, baseline order, no FK)
const DDL=`CREATE TABLE shadow_genome_rebuild (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at TEXT,
    ledger_ref INTEGER,
    agent_did TEXT NOT NULL,
    input_vector TEXT NOT NULL,
    decision_rationale TEXT,
    environment_context TEXT,
    failure_mode TEXT NOT NULL CHECK (failure_mode IN ('HALLUCINATION','INJECTION_VULNERABILITY','LOGIC_ERROR','SPEC_VIOLATION','HIGH_COMPLEXITY','SECRET_EXPOSURE','PII_LEAK','DEPENDENCY_CONFLICT','TRUST_VIOLATION','OTHER')),
    causal_vector TEXT,
    negative_constraint TEXT,
    remediation_status TEXT NOT NULL DEFAULT 'UNRESOLVED' CHECK (remediation_status IN ('UNRESOLVED','IN_PROGRESS','RESOLVED','WONT_FIX','SUPERSEDED')),
    remediation_notes TEXT,
    resolved_at TEXT,
    resolved_by TEXT,
    did_hash TEXT,
    signature TEXT,
    signature_timestamp TEXT,
    created_by TEXT,
    updated_by TEXT
)`;
const COLS='id,created_at,updated_at,ledger_ref,agent_did,input_vector,decision_rationale,environment_context,failure_mode,causal_vector,negative_constraint,remediation_status,remediation_notes,resolved_at,resolved_by,did_hash,signature,signature_timestamp,created_by,updated_by';
const IDX=[['idx_shadow_agent','agent_did'],['idx_shadow_failure_mode','failure_mode'],['idx_shadow_status','remediation_status'],['idx_shadow_created','created_at'],['idx_shadow_did_hash','did_hash']];
function rebuild(db){
  const seq=db.prepare("SELECT seq FROM sqlite_sequence WHERE name='shadow_genome'").get();
  db.exec(DDL);db.exec(`INSERT INTO shadow_genome_rebuild (${COLS}) SELECT ${COLS} FROM shadow_genome`);
  db.exec('DROP TABLE shadow_genome');db.exec('ALTER TABLE shadow_genome_rebuild RENAME TO shadow_genome');
  for(const [n,c] of IDX) db.exec(`CREATE INDEX ${n} ON shadow_genome(${c})`);
  if(seq){const r=db.prepare("UPDATE sqlite_sequence SET seq = ? WHERE name = 'shadow_genome'").run(seq.seq);if(r.changes!==1)throw new Error('seq changes '+r.changes);}
  if(db.pragma('integrity_check',{simple:true})!=='ok')throw new Error('integrity');
}
const M={version:'1.3.0',description:'j',checksum:S.computeChecksum(DDL),up:rebuild,down:rebuild};
function apply(db,m){try{db.transaction(()=>{if(db.prepare('SELECT 1 FROM schema_version WHERE version = ?').get(m.version))return;m.up(db);db.prepare('INSERT INTO schema_version (version, checksum, description) VALUES (?, ?, ?)').run(m.version,m.checksum,m.description);}).immediate();return [m.version,true];}catch(e){return [m.version,false,e.code||e.message];}}
function v120(f){const db=new Database(f);db.pragma('journal_mode = WAL');const s=new S.SchemaVersionManager(db);s.initialize();db.exec(S.SHADOW_GENOME_V1_DDL);q(()=>s.migrate());return db;}
const idxInfo=(db)=>db.prepare("SELECT name,sql FROM sqlite_master WHERE type='index' AND tbl_name='shadow_genome' ORDER BY name").all().map(r=>[r.name,db.pragma(`index_info(${r.name})`).map(c=>c.name).join()]);
const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'j502d-'));
const log=(k,v)=>console.log(k+': '+JSON.stringify(v));
if(process.argv[3]==='child'){ S.MIGRATIONS.push(M); // registry as implemented
  const db=new Database(process.argv[4]);let out=[];let step='open';
  try{step='wal';db.pragma('journal_mode = WAL');step='svddl';const s=new S.SchemaVersionManager(db);s.initialize();step='v1ddl';db.exec(S.SHADOW_GENOME_V1_DDL);step='validate';q(()=>s.validateOnInit());step='migrate';
    const pend=S.MIGRATIONS.filter(m=>!db.prepare('SELECT 1 FROM schema_version WHERE version=?').get(m.version));
    for(const m of pend){const r=apply(db,m);out.push(r);if(!r[1])break;}
  }catch(e){out=['THROW',step+':'+(e.code||e.message)];}
  process.stdout.write(JSON.stringify(out));db.close();return;
}
// D1: up/down with every column populated, mixed ledger_ref, seq gap, fk on
{
  const f=path.join(tmp,'d1.db');const db=v120(f);const ref=idxInfo(db);const xref=db.pragma('table_xinfo(shadow_genome)');
  db.pragma('foreign_keys = OFF');
  const ins=db.prepare(`INSERT INTO shadow_genome (${COLS.split(',').slice(1)}) VALUES (${COLS.split(',').slice(1).map(()=>'?')})`);
  for(let i=1;i<=6;i++) ins.run('2026-01-0'+i,'u'+i,i%2?null:i*10,'did'+i,'iv'+i,'dr','ec','LOGIC_ERROR','cv','nc','RESOLVED','rn','ra','rb','dh'+i,'sig','st','cb'+i,'ub'+i);
  db.exec('DELETE FROM shadow_genome WHERE id IN (2,6)');db.pragma('foreign_keys = ON');
  const before=db.prepare('SELECT * FROM shadow_genome ORDER BY id').all();
  log('D1 fk before',db.pragma('foreign_key_list(shadow_genome)').length);
  log('D1 up',apply(db,M));
  log('D1 after up: fk / rows equal / seq / idx equal / fkpragma',[db.pragma('foreign_key_list(shadow_genome)').length,JSON.stringify(db.prepare('SELECT * FROM shadow_genome ORDER BY id').all())===JSON.stringify(before),db.prepare("SELECT seq FROM sqlite_sequence WHERE name='shadow_genome'").get().seq,JSON.stringify(idxInfo(db).map(x=>x[1]))===JSON.stringify(ref.map(x=>x[1])),db.pragma('foreign_keys',{simple:true})]);
  log('D1 xinfo equal after up',JSON.stringify(db.pragma('table_xinfo(shadow_genome)'))===JSON.stringify(xref));
  log('D1 insert after up (ledger_ref 99999) id',Number(db.prepare("INSERT INTO shadow_genome (agent_did,input_vector,failure_mode,ledger_ref) VALUES ('a','b','OTHER',99999)").run().lastInsertRowid));
  db.exec('DELETE FROM shadow_genome WHERE id=7');
  // Real SchemaVersionManager.rollback path needs registry; emulate rollbackMigration (deferred txn + delete row)
  let r;try{db.transaction(()=>{M.down(db);db.prepare('DELETE FROM schema_version WHERE version = ?').run('1.3.0');})();r='ok';}catch(e){r=e.message;}
  log('D1 down',r);
  log('D1 after down: tip / fk / rows equal / seq / xinfo equal / idx equal',[db.prepare('SELECT version FROM schema_version ORDER BY id DESC LIMIT 1').get().version,db.pragma('foreign_key_list(shadow_genome)').length,JSON.stringify(db.prepare('SELECT * FROM shadow_genome ORDER BY id').all())===JSON.stringify(before),db.prepare("SELECT seq FROM sqlite_sequence WHERE name='shadow_genome'").get().seq,JSON.stringify(db.pragma('table_xinfo(shadow_genome)'))===JSON.stringify(xref),JSON.stringify(idxInfo(db))===JSON.stringify(ref)]);
  db.close();
  // baseline 1.2.0 ShadowGenomeManager on the rolled-back file, then a real archive
  const {ShadowGenomeManager}=require(path.join(EXT,'out/qorelogic/shadow/ShadowGenomeManager.js'));
  const dir=path.join(tmp,'ws');fs.mkdirSync(path.join(dir,'ledger'),{recursive:true});fs.copyFileSync(f,path.join(dir,'ledger','shadow_genome.db'));
  for (const sfx of ['-wal','-shm']) if(fs.existsSync(f+sfx)) fs.copyFileSync(f+sfx,path.join(dir,'ledger','shadow_genome.db'+sfx));
  const m=new ShadowGenomeManager({getFailSafeDir:()=>dir,getConfig:()=>({})},{});m.enableSecurityHardening=false;
  (async()=>{
    await q(()=>m.initialize());
    let a;try{a=(await m.archiveFailure({verdict:{id:'v',eventId:'e',timestamp:'t',decision:'BLOCK',riskGrade:'L2',confidence:1,heuristicResults:[],agentDid:'did:t',agentTrustAtVerdict:1,summary:'s',details:'d',matchedPatterns:[],actions:[]},inputVector:'x'})).id;}catch(e){a=e.message;}
    log('D1 baseline manager on rolled-back file: availability / archive id',[m.getAvailability(),a]);m.close&&m.close();
    rest();
  })();
}
function rest(){
// D2: immediate + skip; B has stale list and also an open deferred read txn when A commits
{
  const f=path.join(tmp,'d2.db');const a=new Database(f),b=new Database(f);a.pragma('journal_mode = WAL');
  for(const d of [a,b]){d.exec(S.SCHEMA_VERSION_DDL);d.exec(S.SHADOW_GENOME_V1_DDL);}
  const REG=[...S.MIGRATIONS,M];
  const stale=REG.filter(m=>!b.prepare('SELECT 1 FROM schema_version WHERE version=?').get(m.version));
  for(const m of REG) apply(a,m);
  log('D2 B stale list applied',stale.map(m=>apply(b,m)));
  log('D2 rows / fk',[b.prepare('SELECT version FROM schema_version ORDER BY id').all().map(x=>x.version),b.pragma('foreign_key_list(shadow_genome)').length]);
  // contrast: same stale application with plain deferred transaction (baseline applyMigration semantics)
  const f2=path.join(tmp,'d2b.db');const a2=new Database(f2),b2=new Database(f2);a2.pragma('journal_mode = WAL');
  for(const d of [a2,b2]){d.exec(S.SCHEMA_VERSION_DDL);d.exec(S.SHADOW_GENOME_V1_DDL);}
  const st2=REG.filter(m=>!b2.prepare('SELECT 1 FROM schema_version WHERE version=?').get(m.version));
  for(const m of REG) apply(a2,m);
  log('D2 contrast baseline (no skip, deferred)',st2.map(m=>{try{b2.transaction(()=>{m.up(b2);b2.prepare('INSERT INTO schema_version (version, checksum, description) VALUES (?, ?, ?)').run(m.version,m.checksum,m.description);})();return [m.version,true];}catch(e){return [m.version,false,e.message];}}));
  // skip inside an outer transaction (nested -> savepoint, immediate ignored) still correct
  const c=new Database(path.join(tmp,'d2c.db'));c.exec(S.SCHEMA_VERSION_DDL);c.exec(S.SHADOW_GENOME_V1_DDL);
  let nested;try{c.transaction(()=>{for(const m of REG){const r=apply(c,m);if(!r[1])throw new Error(JSON.stringify(r));}})();nested='ok';}catch(e){nested=e.message;}
  log('D2 apply nested in outer transaction',nested);
  // a real failure inside up is still reported as failure (not skipped)
  const d=new Database(path.join(tmp,'d2d.db'));d.exec(S.SCHEMA_VERSION_DDL);d.exec(S.SHADOW_GENOME_V1_DDL);for(const m of S.MIGRATIONS)apply(d,m);d.exec('CREATE TABLE shadow_genome_rebuild(x)');
  log('D2 real failure reported',apply(d,M));
  log('D2 after failure fk still present / tip',[d.pragma('foreign_key_list(shadow_genome)').length,d.prepare('SELECT version FROM schema_version ORDER BY id DESC LIMIT 1').get().version]);
  a.close();b.close();a2.close();b2.close();c.close();d.close();
}
// D3: two-process, planned init sequence, existing 1.2.0 file and brand-new file
(async()=>{
  const run=(f)=>new Promise(r=>{const k=cp.spawn(process.execPath,[__filename,EXT,'child',f]);let s='';k.stdout.on('data',x=>s+=x);k.on('close',()=>r(s))});
  for(const kind of (process.argv[3]==='newonly'?['new']:['existing','new'])){
    const t={};
    for(let i=0;i<(process.argv[3]==='newonly'?40:20);i++){const f=path.join(tmp,`d3-${kind}-${i}.db`);if(kind==='existing')v120(f).close();
      const out=await Promise.all([run(f),run(f)]);
      for(const o of out){let k;try{const j=JSON.parse(o);k=j[0]==='THROW'?'throw:'+j[1]:(j.every(x=>x[1])?'ok':'fail:'+JSON.stringify(j.find(x=>!x[1])));}catch{k='crash'};t[k]=(t[k]||0)+1;}
      const db=new Database(f,{readonly:true});const v=db.prepare('SELECT group_concat(version) v FROM schema_version').get().v;const fk=db.pragma('foreign_key_list(shadow_genome)').length;db.close();
      const key='final '+v+' fk'+fk;t[key]=(t[key]||0)+1;}
    log('D3 '+kind+' 20 rounds x2',t);
  }
  try{fs.rmSync(tmp,{recursive:true,force:true});}catch{}
})();
}
