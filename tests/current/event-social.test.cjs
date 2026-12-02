const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const source=fs.readFileSync(__dirname+'/../../busan-drop/integration/event-social.js','utf8');
const tick=()=>new Promise(r=>setImmediate(r));
function setup({signed=true,initialSaved=false,base=1,guestSaved=false}={}){
 let requests=0,now=1000000;
 let owner=signed?'account':null,entries=initialSaved?[{eventId:'event'}]:[],fail=false;
 const handlers={},winHandlers={},count={textContent:''},button={dataset:{eventSocialSave:'event',eventStore:'store'},classList:{toggle(){}},setAttribute(){}};
 const c={Date:{now:()=>now},Intl,URL,URLSearchParams,Event:class{constructor(type){this.type=type;}},state:{screen:'home'},esc:String,head:()=>'',specs:{},render(){},toast(){},setTimeout(){},setInterval(){},location:{search:'',origin:'https://example.com'},fetch:async()=>{requests++;return {ok:true,json:async()=>({counts:{event:base},saved:guestSaved?[{eventId:'event'}]:[]})};},document:{querySelector:()=>null,querySelectorAll:selector=>selector==='[data-event-count]'?[{dataset:{eventCount:'event'},querySelector:()=>count}]:[button],addEventListener:(n,fn)=>handlers[n]=fn},window:{BUSAN_EVENT_CATALOG:[{id:'event',brand:'Brand'}],BUSAN_EVENT_WINDOW:{isExpired:()=>false},BUSAN_AUTH:{getUser:()=>owner?{id:owner}:null},BUSAN_ACCOUNT_STORE:{getOwner:()=>owner,getEvents:()=>entries,isLoading:()=>false,async toggleEvent(id,store,saving){if(fail)throw Error('failure');entries=saving?[{eventId:id}]:[];c.window.BUSAN_EVENT_SOCIAL.refreshAccount();}},addEventListener:(n,fn)=>winHandlers[n]=fn,dispatchEvent(){}}};
 vm.runInNewContext(source,c);
 return {c,count,requests:()=>requests,advance:ms=>{now+=ms;},async toggle(){handlers.click({target:{closest:selector=>selector==='[data-event-social-save]'?button:null}});await tick();},async refresh(){await winHandlers.focus();},async switchAccount(id,saved){owner=id;entries=saved?[{eventId:'event'}]:[];c.window.BUSAN_EVENT_SOCIAL.refreshAccount();await tick();},fail(){fail=true;}};
}
test('signed-in heart adds one to the existing banner count and unsaving removes it',async()=>{
 const h=setup();await tick();assert.equal(h.count.textContent,'1');await h.toggle();assert.equal(h.count.textContent,'2');await h.toggle();assert.equal(h.count.textContent,'1');
});
test('restored account saves, repeated hydration and aggregate refresh do not increment twice',async()=>{
 const h=setup({initialSaved:true});await tick();assert.equal(h.count.textContent,'2');for(let i=0;i<3;i++){h.c.window.BUSAN_EVENT_SOCIAL.refreshAccount();await h.refresh();}assert.equal(h.count.textContent,'2');assert.match(h.c.window.BUSAN_EVENT_SOCIAL.counter('Brand'),/<span>2<\/span>/);await h.toggle();assert.equal(h.count.textContent,'1');
});
test('switching accounts reflects each account contribution; guest totals already include their save',async()=>{
 const h=setup({initialSaved:true,guestSaved:true});await tick();assert.equal(h.count.textContent,'2');await h.switchAccount('other',false);assert.equal(h.count.textContent,'1');await h.switchAccount(null,false);assert.equal(h.count.textContent,'1');assert.equal(h.c.window.BUSAN_EVENT_SOCIAL.getState().saved.length,1);
});
test('failed account toggle keeps the count and zero totals never become negative',async()=>{
 const h=setup({base:0});await tick();h.fail();await h.toggle();assert.equal(h.count.textContent,'0');const restored=setup({base:0,initialSaved:true});await tick();assert.equal(restored.count.textContent,'1');await restored.toggle();assert.equal(restored.count.textContent,'0');
});

test('returning to the page throttles aggregate reads and refreshes after five minutes',async()=>{
 const h=setup();await tick();assert.equal(h.requests(),1);
 for(let i=0;i<10;i++)await h.refresh();assert.equal(h.requests(),1);
 h.advance(5*60*1000);await h.refresh();assert.equal(h.requests(),2);
 await h.switchAccount(null,false);assert.equal(h.requests(),3);
});

test('saved-event plan button opens the current plan screen with saved events and branch choices',async()=>{
 const h=setup({initialSaved:true});await tick();
 const html=h.c.saved(),tag=html.match(/<button[^>]*data-pass-from-saved[^>]*>/)?.[0];
 assert.ok(tag,'saved events expose a plan creation button');
 const destination=tag.match(/data-nav="([^"]+)"/)[1];
 const planSource=fs.readFileSync(__dirname+'/../../busan-drop/integration/shopping-pass.js','utf8');
 const app=fs.readFileSync(__dirname+'/../../busan-drop/app.js','utf8');
 let capture,persisted=0,rendered;
 let selection={selected:[],order:[],branches:{},completed:false};
 const c={state:{screen:'saved'},plan:{},demo:false,historyStack:[],
  selection:()=>selection,resetDraft:()=>{selection={selected:[],order:[],branches:{}};},
  ensureTripDates(){},ensureAnalyticsDraft(){},persistPass(){persisted++;},
  social:()=>({saved:[{eventId:'event',storeId:'branch-2'}]}),
  rawData:()=>({candidates:[{campaign:{id:'event'},branches:[{id:'branch-1'},{id:'branch-2'}]}]}),
  render(){rendered=c.state.screen;assert.equal(rendered,'dropplan','destination must be a renderable current screen');},
  $:()=>({innerHTML:'',scrollTop:0}),document:{addEventListener:(name,fn,useCapture)=>{if(name==='click'&&useCapture)capture=fn;}}};
 vm.createContext(c);
 vm.runInContext(planSource.slice(planSource.indexOf(' function selectSavedEvents('),planSource.indexOf(" window.addEventListener('busan-saves-updated'")),c);
 vm.runInContext(app.slice(app.indexOf('function nav('),app.indexOf('function toast(')),c);
 const button={dataset:{nav:destination}};
 capture({target:{closest:selector=>selector==='[data-pass-from-saved]'?button:null}});
 c.nav(button.dataset.nav);
 assert.equal(rendered,'dropplan');assert.equal(selection.step,1);
 assert.deepEqual(Array.from(selection.selected),['event']);
 assert.equal(selection.branches.event,'branch-2');assert.equal(persisted,1);
});
