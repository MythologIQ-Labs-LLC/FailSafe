// usage: node final.cjs <extension> <cache> <out> <target...>: pinned offline build, then the VSIX runtime checks on its files
const fs=require("fs"),path=require("path");const [ext,cache,out,...ts]=process.argv.slice(2);const er=path.resolve(ext,"scripts/embedded-runtime");
const {buildRuntime}=require(er+"/build-runtime.cjs"),{validateRuntimeEntries}=require(er+"/validate-runtime.cjs");
const lock=JSON.parse(fs.readFileSync(er+"/runtime-lock.json")),fx=path.resolve(ext,"src/test/fixtures/qor-logic-0.176.1");
(async()=>{for(const target of ts){const dir=path.join(out,"final-"+target);
 const r=await buildRuntime({target,lock,allowlistBytes:fs.readFileSync(er+"/stdlib-allowlist.json"),apacheText:fs.readFileSync(er+"/LICENSE-Apache-2.0.txt"),cacheDir:cache,outDir:dir,offline:true,fixtureCheck:{fixtureDir:fx,sourceJson:fx+"/SOURCE.json"}});
 const es=[];(function w(d,rel){for(const e of fs.readdirSync(d,{withFileTypes:true})){const p=path.join(d,e.name),q=rel?rel+"/"+e.name:e.name;e.isDirectory()?w(p,q):es.push({name:"extension/runtime/"+q,data:fs.readFileSync(p),mode:fs.statSync(p).mode})}})(dir,"");
 console.log(target,r.manifestSha256,es.length+" files","problems:",validateRuntimeEntries(es,target,lock));}})().catch(e=>{console.error(e.message);process.exit(1)});
