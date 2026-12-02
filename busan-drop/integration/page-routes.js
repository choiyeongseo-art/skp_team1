/* Each primary tab has a reloadable URL; restore browser history without pushing a second entry. */
(() => {
 const routes={login:'/busandrop/login',home:'/busandrop/home',stores:'/busandrop/stores',dropplan:'/busandrop/dropplan',saved:'/busandrop/saved',profile:'/busandrop/profile'};
 const screenForPath=path=>Object.keys(routes).find(screen=>routes[screen]===path.replace(/\/$/,''))||'login';
 const pathForScreen=screen=>routes[screen]||(['intro','language'].includes(screen)?routes.login:routes.home);
 const fields=['savedLibraryTab','storeCategory','storeRegion','storeRefineOpen','mapLocal','realStoreId','banner','brand','deal','place','filter','query','sort','localFilter','area','savedStoresOnly','mapRegion'];
 const snapshot=()=>Object.fromEntries(fields.filter(key=>['string','number','boolean'].includes(typeof state[key])||state[key]===null).map(key=>[key,state[key]]));
 function restore(entry){
  const screen=screenForPath(window.location.pathname),saved=entry?.screen;
  state.screen=saved&&saved!=='browse'&&pathForScreen(saved)===routes[screen]&&['intro','language',...Object.keys(routes),'brands','busan','place','detail','brand'].includes(saved)?saved:screen;
  state.languageNext=state.screen==='language'&&entry?.languageNext==='login'?'login':null;
  for(const key of fields){const value=entry?.busanView?.[key];if(value===null||typeof value==='boolean'||typeof value==='number'&&Number.isFinite(value)||typeof value==='string'&&value.length<=254)state[key]=value;}
 }
 const entry=()=>({screen:state.screen,...(state.screen==='language'&&state.languageNext==='login'?{languageNext:'login'}:{}),busanView:snapshot(),scrollTop:document.querySelector('#viewport').scrollTop});
 let restoring=false;
 const originalRender=render;
 render=()=>{
  originalRender();
  // Mark a return visit only after the visitor actually enters home.
  if(state.screen==='home')try{window.localStorage?.setItem('busandrop-visited-v1','1');}catch{}
  const path=pathForScreen(state.screen);
  if(!restoring){if(window.location.pathname!==path)window.history.pushState(entry(),'',path);else window.history.replaceState(entry(),'',path+(window.location.search||''));}
 };
 window.addEventListener('popstate',event=>{
  restoring=true;
  try{
   restore(event?.state);
   if(state.screen==='login')state.authMode='login';
   if(state.screen==='stores')state.mapShowBack=false;
   historyStack=[];
   document.querySelector('#modal').innerHTML='';
   render();
   document.querySelector('#viewport').scrollTop=0;
  }finally{restoring=false;}
 });
 let returningVisitor=false;
 try {
  returningVisitor=window.localStorage?.getItem('busandrop-visited-v1')==='1';
 } catch {}
 window.BUSAN_RETURNING_VISITOR=returningVisitor;
 restore(window.history.state);
 const launchEntry=['','/','/busandrop','/busandrop/'].includes(window.BUSAN_LAUNCH_PATH||window.location.pathname)
  || /(?:^\?|&)bd_entry=launch(?:&|$)/.test(window.location.search||'');
 if(returningVisitor&&state.screen==='login'&&launchEntry){
  state.screen='home';
 }
 if(state.screen==='login')state.authMode='login';
 if(state.screen==='stores')state.mapShowBack=false;
 const scrollTop=window.history.state?.scrollTop||0;
 window.history.replaceState(entry(),'',pathForScreen(state.screen)+(window.location.search||''));
 render();
 document.querySelector('#viewport').scrollTop=scrollTop;
 document.querySelector('#viewport').addEventListener?.('scroll',()=>{window.history.replaceState(entry(),'',window.location.pathname+(window.location.search||''));},{passive:true});
})();
