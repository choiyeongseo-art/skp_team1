const fs=require('node:fs'),path=require('node:path');
const {createHash}=require('node:crypto');
const root=path.resolve(__dirname,'..'),source=path.join(root,'busan-drop'),target=path.join(root,'public/busandrop');
require('./check-event-thumbnails.cjs').check(root);
require('./build-event-display-flow.cjs').generate(root);
fs.mkdirSync(target,{recursive:true});
function copy(src,out){for(const entry of fs.readdirSync(src,{withFileTypes:true})){if(entry.name.startsWith('.')||entry.name.endsWith('.md'))continue;const a=path.join(src,entry.name),b=path.join(out,entry.name);if(entry.isDirectory()){fs.mkdirSync(b,{recursive:true});copy(a,b);}else fs.copyFileSync(a,b);}}
copy(source,target);
// Refresh each event script when its content changes so cached data cannot hide updated cards.
const indexFile=path.join(target,'index.html');
const index=fs.readFileSync(indexFile,'utf8').replace(
  /(data\/(?:event-catalog|event-details|event-display-flow|store-locations)\.js)(?:\?[^"']*)?/g,
  (_,script)=>{
    const hash=createHash('sha256').update(fs.readFileSync(path.join(target,script))).digest('hex').slice(0,12);
    return script+'?v='+hash;
  }
);
fs.writeFileSync(indexFile,index);
require('./build-service-pages.cjs').buildServicePages(target);
require('./production-shell.cjs').prepareProduction(target);
require('./mapbox-runtime.cjs').loadMapboxConfig().then(source=>{fs.writeFileSync(path.join(target,'integration/mapbox-config.js'),source);console.log('Built public/busandrop with runtime map configuration.');}).catch(error=>{console.error(error.message);process.exitCode=1;});
