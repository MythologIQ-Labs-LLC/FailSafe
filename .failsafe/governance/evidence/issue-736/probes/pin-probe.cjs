const fs=require('fs'),path=require('path'),crypto=require('crypto');
const [gatePath,tmpBase]=process.argv.slice(2);const {requirePublisherPinForRelease}=require(gatePath);
const cases={};const pair=crypto.generateKeyPairSync('ed25519');
const pub=pair.publicKey.export({type:'spki',format:'pem'});const priv=pair.privateKey.export({type:'pkcs8',format:'pem'});
const variants={'canonical public LF':pub,'canonical public CRLF':pub.replace(/\n/g,'\r\n'),'PKCS8 private PEM':priv,'private+public':priv+pub,'public+trailing junk':pub+'junk\n','public twice':pub+pub};
for(const [name,bytes] of Object.entries(variants)){const root=fs.mkdtempSync(path.join(tmpBase,'pin-'));try{const d=path.join(root,'src','voice-pack');fs.mkdirSync(d,{recursive:true});fs.writeFileSync(path.join(d,'publisher-public-key.pem'),bytes);
 try{requirePublisherPinForRelease('6.1.0',{extensionRoot:root});cases[name]='ACCEPTED'}catch(e){cases[name]='refused: '+e.message}}finally{fs.rmSync(root,{recursive:true,force:true})}}
console.log(cases);
