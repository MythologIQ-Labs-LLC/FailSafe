const fs=require("fs"),os=require("os"),path=require("path"),crypto=require("crypto");
const S=path.resolve(process.argv[2]);
const RA=require(path.join(S,"release-artifacts.cjs"));
const {storeZip}=require(path.join(S,"embedded-runtime","launchers.cjs"));
const {vsixName}=require(path.join(S,"package-all-targets.cjs"));
const {NATIVE_TARGETS}=require(path.join(S,"native-targets.cjs"));
const dir=fs.mkdtempSync(path.join(os.tmpdir(),"vs-probe-"));const v="6.0.10";
const swap={"win32-x64":"win32-arm64","win32-arm64":"win32-x64"};
const lines=[];
for(const t of Object.keys(NATIVE_TARGETS)){const actual=swap[t]||t;
 const b=storeZip([{name:"extension.vsixmanifest",data:Buffer.from(`<PackageManifest><Metadata><Identity Version="${v}" TargetPlatform="${actual}"/></Metadata></PackageManifest>`)}]);
 fs.writeFileSync(path.join(dir,vsixName(v,t)),b);lines.push(crypto.createHash("sha256").update(b).digest("hex")+"  "+vsixName(v,t));}
fs.writeFileSync(path.join(dir,"SHA256SUMS.txt"),lines.join("\n")+"\n");
fs.writeFileSync(path.join(dir,"targets.json"),JSON.stringify({version:v,targets:lines.map(l=>{const [h,f]=l.split(/\s+/);return{file:f,sha256:h}})}));
console.log(RA.verifySet(dir,v,{readManifest:RA.readManifest,validateVsix:()=>null}));
fs.rmSync(dir,{recursive:true,force:true});
