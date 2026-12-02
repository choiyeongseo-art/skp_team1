const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
function check(root){
 const base=path.join(root,'busan-drop'),window={};
 vm.runInNewContext(fs.readFileSync(path.join(base,'data/event-catalog.js'),'utf8'),{window});
 const exceptions=new Set(require('./event-thumbnail-pending.json'));
 const errors=[],pending=[];let connected=0;
 for(const event of window.BUSAN_EVENT_CATALOG){
  if(!event.image){if(exceptions.has(event.id))pending.push(event.id);else errors.push(`${event.id}: thumbnail missing`);continue;}
  const file=path.resolve(base,'assets/banners/home-20261105',event.image);
  const assetRoot=path.resolve(base,'assets/banners/home-20261105')+path.sep;
  if(!file.startsWith(assetRoot)||!fs.existsSync(file)||!fs.statSync(file).isFile()||!fs.statSync(file).size)errors.push(`${event.id}: thumbnail file invalid (${event.image})`);else connected++;
 }
 if(errors.length)throw new Error('Event thumbnail check failed:\n'+errors.join('\n'));
 console.log(`Event thumbnails: ${connected} connected; ${pending.length} existing pending: ${pending.join(', ')}`);
 return {connected,pending};
}
module.exports={check};
if(require.main===module)check(path.resolve(__dirname,'..'));
