// #695 ws evidence. usage: node cooling.cjs <compiled dependency-admission-core.js> <ws-time.json> <base package.json> <head package.json> [nowISO]
// applies the repository's own cooling-period functions (DEFAULT_THRESHOLD_DAYS, diffDeps, evaluateBumps) to ws releases
const fs=require('fs');const [core,timeFile,basePj,headPj,nowArg]=process.argv.slice(2);
const c=require(require('path').resolve(core));const time=JSON.parse(fs.readFileSync(timeFile,'utf8'));
const now=nowArg?new Date(nowArg):new Date();
const pub=(n,v)=>time[v]?new Date(time[v]):null;
const bumps=c.diffDeps(c.parseDirectDeps(fs.readFileSync(headPj,'utf8')),c.parseDirectDeps(fs.readFileSync(basePj,'utf8')));
console.log('now',now.toISOString(),'DEFAULT_THRESHOLD_DAYS',c.DEFAULT_THRESHOLD_DAYS);
console.log('lint view of this change (package.json diff): bumps',JSON.stringify(bumps));
for(const v of ['8.23.0','8.23.1','8.23.2','8.23.3','8.23.4']){
  const b=[{name:'ws',oldVersion:'8.21.0',newVersion:v}];
  const r14=c.evaluateBumps(b,new Set(),pub,now,c.DEFAULT_THRESHOLD_DAYS).reports[0];
  const r7=c.evaluateBumps(b,new Set(),pub,now,7).reports[0];
  const eligible14=new Date(new Date(time[v]).getTime()+c.DEFAULT_THRESHOLD_DAYS*86400000).toISOString();
  console.log(`ws@${v} published ${time[v]} ageDays ${r14.ageDays} 14d:${r14.status} 7d:${r7.status} 14d-clean-from ${eligible14}`);
}
