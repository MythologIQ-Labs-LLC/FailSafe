// minimatch 11.0.10 evidence. usage: node mmcopies.cjs <package-lock.json>
// lists every lock entry named minimatch with version, dev flag and engines, and each declarer that npm resolves to it
const fs=require('fs');const P=JSON.parse(fs.readFileSync(process.argv[2],'utf8')).packages;
const FIELDS=['dependencies','devDependencies','optionalDependencies','peerDependencies'];
function resolveFrom(key){let cur=key;for(;;){const c=(cur?cur+'/':'')+'node_modules/minimatch';if(P[c])return c;if(!cur)return null;const i=cur.lastIndexOf('/node_modules/');cur=i<0?'':cur.slice(0,i);}}
for(const [k,v] of Object.entries(P)){if(!/(^|\/)node_modules\/minimatch$/.test(k))continue;
 console.log(k,v.version,v.dev?'dev':'prod','engines='+JSON.stringify(v.engines));
 for(const [rk,rv] of Object.entries(P))for(const f of FIELDS)if(rv[f]&&rv[f].minimatch&&resolveFrom(rk)===k)console.log('   <-',(rk||'(root)')+'@'+(rv.version||''),f,rv[f].minimatch);}
