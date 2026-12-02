const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),crypto=require('node:crypto');
const src=fs.readFileSync(__dirname+'/../../busan-drop/integration/analytics.js','utf8'),tick=()=>new Promise(r=>setImmediate(r));
function setup({consent=true,hostname='busandrop.vercel.app',search='',user=null,fail=false,storage=new Map(),detailWindow={},userAgent="iPhone"}={}){
 if(consent!==null)storage.set('busan-analytics-consent-v1',JSON.stringify(consent));const handlers={},dom={},requests=[],timers=new Map();let current=user,timer=0;const sessionMap=new Map(),store=map=>({getItem:k=>map.get(k)||null,setItem:(k,v)=>map.set(k,v)});
 const client={async rpc(name,payload){requests.push({name,payload});return {error:fail?Error('network'):null,data:{accepted:payload.p_events.length}};}};
 const c={state:{screen:'signup',language:'ko'},location:{hostname,search},navigator:{userAgent,maxTouchPoints:5},URL,URLSearchParams,Date,Math,Event:class{constructor(type){this.type=type;}},localStorage:store(storage),sessionStorage:store(sessionMap),setTimeout:fn=>{const id=++timer;timers.set(id,fn);return id;},clearTimeout:id=>timers.delete(id),setInterval(){},render(){},brands:[],document:{referrer:'https://example.com/path?email=private@example.com',hidden:false,createElement:()=>({dataset:{},style:{},setAttribute(){},innerHTML:''}),querySelector:selector=>selector==='#phone'?{append(){}}:null,addEventListener:(type,fn,capture)=>{(dom[type]??=[]).push({fn,capture});}},window:{...detailWindow,crypto:{randomUUID:crypto.randomUUID},BUSAN_AUTH:{ready:async()=>true,getUser:()=>current,getClient:()=>client},addEventListener(type,fn){handlers[type]=fn;},dispatchEvent(e){handlers[e.type]?.(e);}}};vm.runInNewContext(src,c);return {dom,c,api:c.window.BUSAN_ANALYTICS,storage,sessionMap,requests,queue:()=>JSON.parse(storage.get('busan-analytics-queue-v1')||'[]'),async auth(next){current=next;handlers['busan-auth-updated']();await tick();},async init(){await tick();},timers,runTimers(){for(const fn of timers.values())fn();timers.clear();}};
}
test('records login screen and home once per transition; rerenders do not inflate counts',()=>{const h=setup();h.c.render();h.c.render();h.c.state.screen='home';h.c.render();h.c.render();assert.deepEqual(h.queue().map(x=>[x.event.event_name,x.event.screen]),[['screen_view','signup'],['screen_view','home']]);});
test('supports email alongside Google/Apple and records guest entry separately from auth success',async()=>{const h=setup();await h.init();for(const method of ['google','apple','email']){h.api.loginStart(method);await h.auth({id:method,app_metadata:{provider:method}});await h.auth(null);}h.api.track('guest_entered');await h.api.flush();const events=h.requests.flatMap(r=>r.payload.p_events);for(const method of ['google','apple','email'])assert.ok(events.some(e=>e.event_name==='login_succeeded'&&e.properties.source===method));assert.ok(events.some(e=>e.event_name==='guest_entered'&&!e.authenticated));});
test('never sends contact fields, coordinates, plan titles, auth codes or callback query strings',async()=>{const h=setup({search:'?code=SECRET&email=private@example.com&utm_source=campaign'});await h.init();h.api.track('event_detail_viewed',{event_id:'event1',email:'private@example.com',token:'SECRET',lat:35.1,lng:129,title:'Private trip',user_id:'spoof'});await h.api.flush();const text=JSON.stringify(h.requests);assert.doesNotMatch(text,/private@example|SECRET|Private trip|"lat":|"lng":|spoof/);assert.match(text,/example\.com/);assert.match(text,/campaign/);});
test('failed delivery keeps stable event IDs for idempotent retry',async()=>{const h=setup({fail:true});await h.init();const before=h.queue().map(x=>x.event.id);await h.api.flush();assert.deepEqual(h.queue().map(x=>x.event.id),before);assert.deepEqual(Array.from(h.requests[0].payload.p_events,x=>x.id),before);});
test('queued account A events never submit with account B session',async()=>{const h=setup({user:{id:'A'},fail:true});await h.init();h.api.track('plan_saved',{plan_id:'private-A'});await h.auth({id:'B'});await h.api.flush();assert.ok(h.queue().some(x=>x.owner==='A'&&x.event.plan_id==='private-A'));assert.ok(!h.requests.at(-1).payload.p_events.some(x=>x.plan_id==='private-A'));});
test('test and localhost records are separated from production; batch size never exceeds 25',async()=>{const h=setup({hostname:'localhost'});await h.init();for(let i=0;i<40;i++)h.api.track('screen_view');await h.api.flush();assert.ok(h.requests.every(r=>r.payload.p_session.environment==='development'&&r.payload.p_events.length<=25));const marked=setup({search:'?analytics_test=1'});assert.equal(marked.queue()[0].session.environment,'test');});
test('draft completion cancels pending updates and records draft-to-plan linkage',async()=>{const h=setup();await h.init();const draft=h.api.newId();h.api.draft({analyticsDraftId:draft,tripSelection:{step:3,selected:['a'],venueChoices:{a:{sights:['s'],food:['f']}}}});h.api.completeDraft(draft,{plan_id:'p',event_count:1,save_scope:'browser'});h.runTimers();const events=h.queue().map(x=>x.event);assert.equal(events.filter(e=>e.event_name==='plan_draft_updated').length,0);assert.ok(events.some(e=>e.event_name==='plan_saved'&&e.draft_id===draft&&e.plan_id==='p'));});
test('verified existing session uses session_restored rather than a fresh login conversion',async()=>{const h=setup({user:{id:'member',app_metadata:{provider:'email'}}});await h.init();const events=h.requests.flatMap(r=>r.payload.p_events);assert.ok(events.some(e=>e.event_name==='session_restored'));assert.ok(!events.some(e=>e.event_name==='login_succeeded'));});

test('declining or not yet granting analytics creates no visitor ID and sends no telemetry',async()=>{for(const consent of [false,null]){const h=setup({consent});await h.init();assert.equal(h.requests.length,0);assert.equal(h.storage.has('busan-analytics-visitor-v1'),false);assert.equal(h.c.window.BUSAN_ANALYTICS,undefined);}});

test('consent can be granted, withdrawn and granted again without duplicate startup screens',async()=>{const h=setup({consent:null});const choose=value=>{for(const row of h.dom.submit||[])row.fn({target:{matches:()=>true},submitter:{value},preventDefault(){}});};choose('allow');await h.init();let count=()=>h.requests.flatMap(r=>r.payload.p_events).filter(e=>e.event_name==='screen_view').length;assert.equal(count(),1);choose('deny');h.c.state.screen='home';h.c.render();await h.c.window.BUSAN_ANALYTICS.flush();assert.equal(count(),1);choose('allow');await h.init();assert.equal(count(),2);});

test('opens analytics settings from My after a visitor has already declined',()=>{
 const h=setup({consent:false});
 const panels=[];
 h.c.document.querySelector=selector=>selector==='#phone'?{append:node=>panels.push(node)}:null;
 h.c.window.BUSAN_GA4={consent:{get:()=>false,copy:()=>['Google Analytics (선택)','','','','Google 데이터 처리 안내']}};
 h.c.state.screen='my';
 for(const {fn} of h.dom.click)fn({target:{closest:selector=>selector==='[data-analytics-settings]'?{}:null}});
 assert.equal(panels.length,1);
 assert.match(panels[0].innerHTML,/통계 수집 설정/);
 assert.match(panels[0].innerHTML,/name="usage"/);
 assert.match(panels[0].innerHTML,/name="ga"/);
 assert.equal(h.storage.get('busan-analytics-consent-v1'),'false');
});

function directionsClick(h,{href='',journey=false,event=false,disabled=false}={}){
 const el={href,disabled,dataset:{},matches:selector=>selector==='[data-journey-directions],.event-directions'?(journey||event):selector==='.event-directions'?event:false,hasAttribute:()=>false};
 for(const {fn} of h.dom.click||[])fn({target:{closest:selector=>selector==='button,a'?el:null}});
}
test('Saved plan navigation clicks record exactly once per click with saved screen and plan source',async()=>{
 const h=setup();await h.init();h.c.state.screen='saved';h.c.render();const count=()=>h.queue().filter(x=>x.event.event_name==='directions_clicked');
 h.c.render();h.c.render();assert.equal(count().length,0);
 directionsClick(h,{href:'https://www.google.com/maps/dir/?api=1&destination=35,129',journey:true});assert.equal(count().length,1);assert.equal(count()[0].event.screen,'saved');assert.equal(count()[0].event.properties.source,'plan');
 directionsClick(h,{href:'https://www.google.com/maps/dir/?api=1&origin=35,129&destination=36,129'});assert.equal(count().length,2);
 await h.api.flush();const sent=h.requests.flatMap(r=>r.payload.p_events).filter(e=>e.event_name==='directions_clicked');assert.equal(sent.length,2);
});
test('unrelated links and disabled directions buttons add no directions; event directions keep event source',async()=>{
 const h=setup();await h.init();directionsClick(h,{href:'https://example.com'});directionsClick(h,{journey:true,disabled:true});assert.equal(h.queue().filter(x=>x.event.event_name==='directions_clicked').length,0);
 directionsClick(h,{event:true});assert.equal(h.queue().find(x=>x.event.event_name==='directions_clicked').event.properties.source,'event');
});
test('declined analytics does not collect Saved plan navigation clicks',()=>{const h=setup({consent:false});h.c.state.screen='saved';directionsClick(h,{journey:true});assert.equal(h.queue().length,0);});

test('Saved detail records the selected campaign and branch once, excluding expired locations and rerenders',async()=>{
 const opened=[],h=setup({detailWindow:{BUSAN_OPEN_EVENT_DETAIL:item=>opened.push(item.id),BUSAN_EVENT_CATALOG:[{id:'old',brand:'Brand',expired:true},{id:'current',brand:'Brand'},{id:'other',brand:'Other'}],BUSAN_EVENT_WINDOW:{locationExpired:item=>!!item.expired,isExpired:event=>!!event.expired}}});await h.init();h.c.state.screen='saved';
 h.c.window.BUSAN_OPEN_EVENT_DETAIL({id:'branch-2',brand:'Brand'},'current');let rows=h.queue().filter(x=>x.event.event_name==='event_detail_viewed');assert.equal(rows.length,1);assert.equal(rows[0].event.event_id,'current');assert.equal(rows[0].event.store_id,'branch-2');assert.equal(rows[0].event.screen,'saved');
 h.c.render();h.c.render();assert.equal(h.queue().filter(x=>x.event.event_name==='event_detail_viewed').length,1);
 h.c.window.BUSAN_OPEN_EVENT_DETAIL({id:'branch-1',brand:'Brand'});rows=h.queue().filter(x=>x.event.event_name==='event_detail_viewed');assert.equal(rows[1].event.event_id,'current');
 h.c.window.BUSAN_OPEN_EVENT_DETAIL({id:'expired',brand:'Brand',expired:true},'current');assert.equal(h.queue().filter(x=>x.event.event_name==='event_detail_viewed').length,2);
});

test('platform requires explicit app marker, keeping iOS browsers without Safari token on web',()=>{
 for(const [userAgent,expected] of [['Mozilla iPhone CriOS/140 Mobile','web'],['Mozilla iPad FxiOS/140','web'],['Mozilla Android 14 Chrome/140','web'],['Mozilla iPhone AppleWebKit BusanDropApp/1.0','ios'],['Mozilla Macintosh AppleWebKit BusanDropApp/1.0','ios'],['Mozilla Android 14 BusanDropApp/1.0','android']]){const h=setup({userAgent});assert.equal(h.queue()[0].session.platform,expected,userAgent);}
});
