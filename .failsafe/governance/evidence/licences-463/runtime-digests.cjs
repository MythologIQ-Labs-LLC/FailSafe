// Build targets with the today and the candidate builder from the same pinned inputs and compare the two manifests.
// usage: node runtime-digests.cjs <today ext> <candidate ext> <empty cache folder> <out folder> [--offline] <target...>
// Downloads only the URLs in runtime-lock.json (each file is refused unless its sha256 matches the lock).
const fs=require("fs"),path=require("path");
const a=process.argv.slice(2),offline=a.includes("--offline");const [today,cand,cache,out,...targets]=a.filter(x=>x!=="--offline");
async function one(ext,target,dir){
  const er=path.resolve(ext,"scripts/embedded-runtime"),fx=path.resolve(ext,"src/test/fixtures/qor-logic-0.176.1");
  const lock=JSON.parse(fs.readFileSync(path.join(er,"runtime-lock.json")));const pinned=lock.targets[target].manifestSha256;
  const {buildRuntime}=require(path.join(er,"build-runtime.cjs"));
  const run=()=>buildRuntime({target,lock,allowlistBytes:fs.readFileSync(path.join(er,"stdlib-allowlist.json")),apacheText:fs.readFileSync(path.join(er,"LICENSE-Apache-2.0.txt")),cacheDir:path.resolve(cache),outDir:path.resolve(dir),offline,fixtureCheck:{fixtureDir:fx,sourceJson:path.join(fx,"SOURCE.json")}});
  try{await run()}catch(e){const m=/^embedded-runtime-manifest-drift:[^:]+:([0-9a-f]{64})$/.exec(e.message);if(!m)throw e;lock.targets[target].manifestSha256=m[1];await run()}
  const files=JSON.parse(fs.readFileSync(path.join(dir,"MANIFEST.json"))).files;
  return{pinned,got:lock.targets[target].manifestSha256,files:new Map(files.map(f=>[f.path,f.sha256]))};
}
(async()=>{for(const t of targets){
  const o=await one(today,t,path.join(out,"today-"+t)),n=await one(cand,t,path.join(out,"candidate-"+t));
  console.log(`${t}: today ${o.got} ${o.got===o.pinned?"= pin":"DIFFERS FROM PIN"}; candidate ${n.got} ${n.got===n.pinned?"= pin":"new"}`);
  for(const [p,h] of n.files)if(o.files.get(p)!==h)console.log(o.files.has(p)?"  changed":"  added",p,h);
  for(const p of o.files.keys())if(!n.files.has(p))console.log("  removed",p);
}})().catch(e=>{console.error(e.message);process.exit(1)});
