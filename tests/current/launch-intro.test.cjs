const test=require('node:test'),assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const source=fs.readFileSync(__dirname+'/../../busan-drop/integration/launch-intro.js','utf8');
const languageSource=fs.readFileSync(__dirname+'/../../busan-drop/language.js','utf8');
const appSource=fs.readFileSync(__dirname+'/../../busan-drop/app.js','utf8');
const pickerScreen='language';
function setup({path='/busandrop/login',blocked=false,animated=false,reduced=false,reload=false,completed=false,savedLanguage,returning=false,native=false}={}){
 const storage = new Map(completed ? [['busandrop-intro-completed','1']] : []);
 const events={},clicks={},windowEvents={},calls=[],timers=new Map();let timerId=0;
 const video={muted:false,loop:true,currentTime:2,play(){calls.push('play');return blocked?Promise.reject(Error('blocked')):Promise.resolve();},pause(){calls.push('pause');},addEventListener(k,f){events[k]=f;}};
 const retry={hidden:true,addEventListener(k,f){clicks.play=f;}},skip={addEventListener(k,f){clicks.skip=f;}},app={inert:false},layer={addEventListener(k,f){clicks[k]=f;},hidden:false,querySelector:s=>s==='video'?video:s==='[data-launch-play]'?retry:skip};
 const animations=[];if(animated){const animate=(frames,options)=>{const result={frames,options,cancelled:false,cancel(){this.cancelled=true;}};animations.push(result);return result;};layer.animate=animate;app.animate=animate;}
 const state={screen:'login',language:savedLanguage||'ko',pendingLanguage:savedLanguage||'ko'};
 const context=vm.createContext({state,stored:{language:savedLanguage},navigator:{userAgent:native?'BusanDropApp/1.0':''},window:{BUSAN_RETURNING_VISITOR:returning,sessionStorage:{getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v)},performance:{getEntriesByType:()=>[{type:reload?'reload':'navigate'}]},matchMedia:()=>({matches:reduced}),location:{pathname:path},addEventListener(k,f){windowEvents[k]=f;}},document:{querySelector:s=>s==='#appLaunchIntro'?layer:app},nav:s=>{state.screen=s;calls.push(s);},setTimeout:f=>{timers.set(++timerId,f);return timerId;},clearTimeout:id=>timers.delete(id)});
 vm.runInContext(languageSource,context);
 vm.runInContext(source,context);
 return {events,clicks,windowEvents,calls,video,layer,app,retry,timers,animations,storage,state,context};
}
test('every fresh launch plays once then opens language selection; duplicate completion is harmless',()=>{for(let i=0;i<2;i++){const h=setup();assert.equal(h.video.muted,true);assert.equal(h.video.loop,false);assert.equal(h.video.currentTime,0);assert.equal(h.app.inert,true);h.events.ended();h.events.error();assert.equal(h.calls.filter(v=>v===pickerScreen).length,1);assert.equal(h.storage.get('busandrop-intro-completed'),'1');assert.equal(h.layer.hidden,true);assert.equal(h.app.inert,false);}});
test('autoplay rejection opens language selection without leaving an empty intro',async()=>{const h=setup({blocked:true});await Promise.resolve();assert.equal(h.layer.hidden,true);assert.equal(h.calls.includes(pickerScreen),true);});
test('media failure and loading timeout cannot trap the visitor',()=>{const a=setup();a.events.error();assert.equal(a.layer.hidden,true);const b=setup();[...b.timers.values()][0]();assert.equal(b.layer.hidden,true);});
test('playback cancels loading timeout and restored documents keep their page',()=>{const h=setup();h.events.playing();assert.equal(h.timers.size,0);assert.equal(h.calls.includes(pickerScreen),false);h.events.ended();h.windowEvents.pageshow({persisted:true});assert.equal(h.layer.hidden,true);assert.equal(h.app.inert,false);assert.equal(h.calls.filter(v=>v==='play').length,1);});
test('OAuth return is allowed to complete without launch navigation',()=>{const h=setup({path:'/busandrop/auth/callback'});assert.equal(h.layer.hidden,true);assert.equal(h.calls.includes(pickerScreen),false);assert.equal(h.calls.includes('play'),false);});

test('last frame crossfades over the language selection before interactions unlock',()=>{
 const h=setup({animated:true});h.events.playing();h.events.ended();
 assert.equal(h.calls.filter(v=>v===pickerScreen).length,1);assert.equal(h.layer.hidden,false);assert.equal(h.app.inert,true);assert.equal(h.animations.length,1);
 assert.equal(h.animations[0].frames[0].opacity,1);assert.equal(h.animations[0].options.duration,240);
 h.animations[0].onfinish();assert.equal(h.layer.hidden,true);assert.equal(h.app.inert,false);assert.equal(h.timers.size,0);
});
test('reduced motion bypasses the transition and stalled animations have a cleanup fallback',()=>{
 const h=setup({animated:true,reduced:true});h.events.ended();assert.equal(h.animations.length,0);assert.equal(h.layer.hidden,true);
 const b=setup({animated:true});b.events.ended();[...b.timers.values()][0]();assert.equal(b.layer.hidden,true);assert.equal(b.app.inert,false);
});

test('direct page links skip intro; refreshing before a language choice opens the picker',()=>{
 for(const path of ['/busandrop/stores','/busandrop/my','/busandrop/drop-plan','/busandrop/home']){
  const h=setup({path});assert.equal(h.layer.hidden,true);assert.equal(h.calls.includes(pickerScreen),false);assert.equal(h.calls.includes('play'),false);
 }
 const h=setup({reload:true});assert.equal(h.layer.hidden,true);assert.equal(h.state.screen,'language');assert.equal(h.state.languageNext,'login');
});
test('a completed intro does not replay, and a saved language or return visit skips the picker',()=>{
 const h=setup({completed:true});assert.equal(h.layer.hidden,true);assert.equal(h.calls.includes('play'),false);assert.equal(h.state.screen,'language');
 const saved=setup({completed:true,savedLanguage:'en'});assert.equal(saved.state.screen,'login');assert.equal(saved.calls.includes(pickerScreen),false);
 const returning=setup({returning:true});assert.equal(returning.state.screen,'login');assert.equal(returning.calls.includes(pickerScreen),false);
});
test('installed apps wait for the native intro and then the existing signup route opens the picker',()=>{
 const h=setup({native:true});
 assert.equal(h.layer.hidden,true);assert.equal(h.state.screen,'login');assert.equal(h.calls.includes('play'),false);
 Object.assign(h.context,{$:()=>({innerHTML:'',scrollTop:0}),render(){}});
 const navSource=appSource.slice(appSource.indexOf('let historyStack=[];function nav('),appSource.indexOf('function toast('));
 vm.runInContext(navSource+"nav('signup');",h.context);
 assert.equal(h.state.screen,'language');assert.equal(h.state.languageNext,'login');
 vm.runInContext("nav('signup');",h.context);
 assert.equal(h.state.screen,'language');
});

test('tapping the intro fades out once and keeps the language selection still',()=>{
 const h=setup({animated:true});let prevented=0,stopped=0;
 h.clicks.click({preventDefault(){prevented++;},stopPropagation(){stopped++;}});
 assert.equal(prevented,1);assert.equal(stopped,1);
 assert.equal(h.layer.hidden,false);assert.equal(h.app.inert,true);
 assert.equal(h.animations.length,1);h.animations[0].onfinish();assert.equal(h.layer.hidden,true);assert.equal(h.app.inert,false);
 assert.equal(h.calls.filter(value=>value===pickerScreen).length,1);
 h.events.ended();h.events.error();
 assert.equal(h.calls.filter(value=>value===pickerScreen).length,1);
});
test('keyboard activation works and media errors on a hidden intro preserve direct links',()=>{
 const h=setup();
 h.clicks.keydown({key:'Enter',preventDefault(){},stopPropagation(){}});
 assert.equal(h.layer.hidden,true);
 const direct=setup({path:'/busandrop/home'});
 direct.events.error();direct.events.ended();
 assert.equal(direct.calls.includes(pickerScreen),false);
});
