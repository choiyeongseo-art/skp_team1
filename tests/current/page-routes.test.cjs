const test=require('node:test'),assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs'),path=require('node:path');
const source=fs.readFileSync(path.join(__dirname,'../../busan-drop/integration/page-routes.js'),'utf8');
const routes={login:'/busandrop/login',home:'/busandrop/home',stores:'/busandrop/stores',dropplan:'/busandrop/dropplan',saved:'/busandrop/saved',profile:'/busandrop/profile'};
function setup(initialPath,search='',saved=null,visited=false){const calls=[],listeners={},elements={},location={pathname:initialPath,search};const context={state:{screen:'intro'},historyStack:[],render(){calls.push('render');},document:{querySelector(s){return elements[s]??={innerHTML:'modal',scrollTop:50};}},window:{localStorage:{getItem:()=>visited?"1":null,setItem(){}},location,history:{state:saved,pushState(state,title,url){this.state=state;calls.push(['push',url,state]);location.pathname=url.split('?')[0];},replaceState(state,title,url){this.state=state;calls.push(['replace',url,state]);location.pathname=url.split('?')[0];}},addEventListener(name,fn){listeners[name]=fn;}}};vm.createContext(context);vm.runInContext(source,context);return {context,calls,listeners,location,elements};}
test('all six routes load directly and reload into their own screens, including login component',()=>{for(const [screen,url] of Object.entries(routes)){const h=setup(url);assert.equal(h.context.state.screen,screen);assert.equal(h.location.pathname,url);if(screen==='login')assert.equal(h.context.state.authMode,'login');assert.equal(setup(h.location.pathname).context.state.screen,screen);}});
test('tab switches update URLs once; renders and language selection do not duplicate history',()=>{const h=setup(routes.login);h.context.state.screen='language';h.context.render();assert.equal(h.location.pathname,routes.login);for(const [screen,url] of Object.entries(routes)){h.context.state.screen=screen;h.context.render();assert.equal(h.location.pathname,url);const n=h.calls.length;h.context.render();assert.equal(h.calls.slice(n).filter(c=>Array.isArray(c)&&c[0]==='push').length,0);}});
test('browser back/forward restore screen and clear modal/scroll without adding history',()=>{const h=setup(routes.login);for(const [screen,url]of Object.entries(routes)){h.context.state.screen='home';h.context.historyStack=['old'];h.location.pathname=url;const n=h.calls.length;h.listeners.popstate({state:{screen}});assert.equal(h.context.state.screen,screen);assert.equal(h.elements['#modal'].innerHTML,'');assert.equal(h.elements['#viewport'].scrollTop,0);assert.equal(h.context.historyStack.length,0);assert.equal(h.calls.slice(n).filter(c=>Array.isArray(c)&&c[0]==='push').length,0);}});
test('invalid or mismatched history state falls back to URL; language state can be restored at login',()=>{const h=setup(routes.home);h.location.pathname=routes.profile;h.listeners.popstate({state:{screen:'stores'}});assert.equal(h.context.state.screen,'profile');h.location.pathname=routes.login;h.listeners.popstate({state:{screen:'language'}});assert.equal(h.context.state.screen,'language');});
test('canonicalizes trailing slash and retains login query parameters',()=>{const h=setup('/busandrop/login/','?utm_source=instagram');assert.equal(h.context.state.screen,'login');assert.ok(h.calls.some(c=>Array.isArray(c)&&c[0]==='replace'&&c[1]==='/busandrop/login?utm_source=instagram'));});
test('routing boots after login and plan modules so direct links render installed screens',()=>{const index=fs.readFileSync(path.join(__dirname,'../../busan-drop/index.html'),'utf8');assert.ok(index.indexOf('integration/login.js')<index.indexOf('integration/page-routes.js'));assert.ok(index.indexOf('integration/shopping-pass.js')<index.indexOf('integration/page-routes.js'));});

test('reload retains store category and filters, scroll, and detail selection without saving credentials',()=>{const h=setup(routes.stores,'',{screen:'stores',busanView:{storeCategory:'숙박',storeRegion:'해운대',mapLocal:true,password:'secret',joined:true},scrollTop:280});assert.equal(h.context.state.screen,'stores');assert.equal(h.context.state.storeCategory,'숙박');assert.equal(h.context.state.storeRegion,'해운대');assert.equal(h.elements['#viewport'].scrollTop,280);assert.equal(h.context.state.password,undefined);assert.equal(h.context.state.joined,undefined);const d=setup(routes.home,'',{screen:'detail',busanView:{deal:8}});assert.equal(d.context.state.screen,'detail');assert.equal(d.context.state.deal,8);});

test('return visitors launch at home while explicit login navigation and callback remain available',()=>{
 for(const url of ['/','/busandrop']){
  const h=setup(url,'?utm_source=instagram',null,true);
  assert.equal(h.context.state.screen,'home');
  assert.equal(h.context.window.BUSAN_RETURNING_VISITOR,true);
  assert.equal(h.location.pathname,'/busandrop/home');
  assert.ok(h.calls.some(c=>Array.isArray(c)&&c[0]==='replace'&&c[1].endsWith('?utm_source=instagram')));
  h.context.state.screen='login';h.context.render();
  assert.equal(h.location.pathname,'/busandrop/login');
 }
 assert.equal(setup('/busandrop/stores','',null,true).context.state.screen,'stores');
 assert.equal(setup('/busandrop/auth/callback','?code=example',null,true).context.state.screen,'login');
 assert.equal(setup('/busandrop/login').context.state.screen,'login');
});

test('explicit login keeps login even with a previous home visit',()=>{const h=setup('/busandrop/login','',null,true);assert.equal(h.context.state.screen,'login');assert.equal(h.location.pathname,'/busandrop/login');});

test('first login does not qualify as a returning visitor until home is entered',()=>{
 const h=setup('/busandrop/login');
 assert.equal(h.context.window.BUSAN_RETURNING_VISITOR,false);
 assert.equal(h.context.state.screen,'login');
 // A completed intro alone is not permission to skip login on the next load.
 const completed=setup('/busandrop/login');
 completed.context.window.sessionStorage={getItem:()=> '1'};
 vm.runInContext(source,completed.context);
 assert.equal(completed.context.state.screen,'login');
});

test('legacy iOS intro destination signup resolves to the current login screen',()=>{
 const app=fs.readFileSync(path.join(__dirname,'../../busan-drop/app.js'),'utf8');
 const navSource=app.slice(app.indexOf('function nav('),app.indexOf('function toast('));
 const state={screen:'home'},context={state,historyStack:[],render(){},$:()=>({innerHTML:'',scrollTop:0})};
 vm.runInNewContext(navSource,context);
 context.nav('signup');
 assert.equal(state.screen,'login');
});

test('root redirect preserves return-visitor home entry but a fresh browser still gets login',()=>{
 assert.equal(setup('/busandrop/login','?bd_entry=launch',null,true).context.state.screen,'home');
 assert.equal(setup('/busandrop/login','?bd_entry=launch').context.state.screen,'login');
 const config=JSON.parse(fs.readFileSync(path.join(__dirname,'../../vercel.json'),'utf8'));
 for(const route of config.redirects.filter(r=>['/','/busandrop'].includes(r.source)))assert.equal(route.destination,'/busandrop/login?bd_entry=launch');
});
