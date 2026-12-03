// Stamps every local script and stylesheet in index.html with ?v=<sha256 prefix> of the file,
// so a browser never mixes a fresh file with a cached old one. Run after changing any js/css file:
//   node scripts/version-assets.cjs
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const root=path.join(__dirname,'..'),file=path.join(root,'index.html');
const html=fs.readFileSync(file,'utf8').replace(/(<(?:script|link)\b[^>]*?\b(?:src|href)=")((?:js|css)\/[^"?]+)(?:\?v=[a-f0-9]+)?(")/g,(m,a,p,b)=>a+p+'?v='+crypto.createHash('sha256').update(fs.readFileSync(path.join(root,p))).digest('hex').slice(0,10)+b);
fs.writeFileSync(file,html);
