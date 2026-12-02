/* Fresh entry plays the intro; reloads and direct page links preserve the current page. */
(()=>{
 const layer=document.querySelector('#appLaunchIntro'),video=layer?.querySelector('video');
 if(!layer||!video)return;
 const app=document.querySelector('.studio');
 let finished=false,watchdog,transitionTimer,exitAnimation;
 function stopTimer(){clearTimeout(watchdog);}
 const completedKey='busandrop-intro-completed';
 function introCompleted(){try{return window.sessionStorage?.getItem(completedKey)==='1';}catch{return false;}}
 function rememberCompletion(){try{window.sessionStorage?.setItem(completedKey,'1');}catch{}}
 function revealPage(){clearTimeout(transitionTimer);layer.hidden=true;exitAnimation?.cancel();exitAnimation=null;if(app)app.inert=false;}
 function finish(animated=true){
  if(finished||layer.hidden)return;finished=true;stopTimer();video.pause();rememberCompletion();if(['login','language'].includes(state.screen))showLaunchLanguage();
  const reduced=window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  if(!animated||reduced||typeof layer.animate!=='function'){revealPage();return;}
  // Fade only the paused overlay: keep the underlying screen still.
  // Translating the underlying viewport and rendering it again caused a jump.
  exitAnimation=layer.animate([{opacity:1},{opacity:0}],{duration:240,easing:'ease-out',fill:'forwards'});
  exitAnimation.onfinish=revealPage;
  transitionTimer=setTimeout(revealPage,360);
 }
 function loadingGuard(){if(finished)return;stopTimer();watchdog=setTimeout(finish,15000);}
 function start(){
  const path=(window.BUSAN_LAUNCH_PATH||window.location.pathname).replace(/\/$/,'');
  const reload=window.performance?.getEntriesByType?.('navigation')?.[0]?.type==='reload';
  if(isNativeLaunch()||window.BUSAN_RETURNING_VISITOR||['/busandrop/auth/callback','/busandrop/home','/busandrop/stores','/busandrop/drop-plan','/busandrop/dropplan','/busandrop/saved','/busandrop/my','/busandrop/profile'].includes(path)){video.pause();layer.hidden=true;if(app)app.inert=false;return;}
  if(reload||introCompleted()){
   if(state.screen==='login'||state.screen==='language')showLaunchLanguage();
   video.pause();revealPage();return;
  }
  clearTimeout(transitionTimer);exitAnimation?.cancel();finished=false;layer.hidden=false;if(app)app.inert=true;video.muted=true;video.loop=false;video.currentTime=0;loadingGuard();
  const playing=video.play();playing?.catch(()=>finish(false));
 }
 video.addEventListener('ended',()=>finish());
 video.addEventListener('error',()=>finish(false));
 video.addEventListener('playing',stopTimer);
 video.addEventListener('waiting',loadingGuard);
 video.addEventListener('stalled',loadingGuard);
 function dismiss(event){
  if(layer.hidden||finished)return;
  event.preventDefault();
  event.stopPropagation();
  finish();
 }
 layer.addEventListener('click',dismiss,true);
 layer.addEventListener('keydown',event=>{
  if(event.key==='Enter'||event.key===' ')dismiss(event);
 });
 window.addEventListener('pageshow',event=>{if(event.persisted){if(!finished&&!layer.hidden)finish(false);else revealPage();}});
 start();
})();
