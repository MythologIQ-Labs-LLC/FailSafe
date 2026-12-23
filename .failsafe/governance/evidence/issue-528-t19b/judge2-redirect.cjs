const M=require('module'),path=require('path');const orig=M._resolveFilename;const FIX=path.join(__dirname,'fixed','riskDocument.js');
M._resolveFilename=function(req,parent,...a){const r=orig.call(this,req,parent,...a);return /[\\/]out[\\/]shared[\\/]risk-store[\\/]riskDocument\.js$/.test(r)?FIX:r;};
