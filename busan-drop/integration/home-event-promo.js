/* Session policy: one impression on the first home visit in this tab/WebView.
 * Internal navigation, foregrounding and reloads keep the shown record.
 * A new tab/WebView gets a new session; no daily or account-based limit.
 */
(()=>{
 const key='busan-home-shuffle-promo-20261128',brands=['해리포터 마호도코로','리락쿠마·스미코구라시','진격의거인'];let shown=false,timer,previousFocus;
 try{shown=sessionStorage.getItem(key)==='1';}catch{}
 const close=()=>{document.querySelector('.home-event-promo-overlay')?.remove();if(previousFocus?.isConnected)previousFocus.focus();};
 const tr=text=>window.BUSAN_I18N?.translate(text)||text;
 function check(){
  clearTimeout(timer);
  if(shown||state.screen!=='home')return;
  const modal=document.querySelector('#modal');
  const candidates=brands.map(brand=>({venue:window.BUSAN_STORE_LOCATIONS?.find(v=>v.brand===brand),event:window.BUSAN_EVENT_DETAILS?.[brand]})).filter(({venue,event})=>venue&&event?.image&&!window.BUSAN_EVENT_WINDOW?.locationExpired(venue));
  if(!modal||!candidates.length)return;
  if(document.hidden||modal.children.length||document.querySelector('.event-detail-overlay')||document.querySelector('#appLaunchIntro:not([hidden])')){timer=setTimeout(check,500);return;}
  const {venue,event}=candidates[Math.floor(Math.random()*candidates.length)];
  shown=true;try{sessionStorage.setItem(key,'1');}catch{}
  previousFocus=document.activeElement;
  const overlay=document.createElement('div');overlay.className='home-event-promo-overlay';
  overlay.innerHTML=`<section class="home-event-promo" role="dialog" aria-modal="true" aria-labelledby="homeEventPromoTitle"><button class="home-event-promo-close" type="button" aria-label="${esc(tr('닫기'))}">×</button><button type="button" class="home-event-promo-poster" aria-label="${esc(tr(event.title))}"><img src="/busandrop/assets/banners/home-20261105/${esc(event.image)}?v=20261130-images" alt="${esc(tr(event.title))}"></button><div class="home-event-promo-body"><h2 id="homeEventPromoTitle">${esc(tr(event.title))}</h2><button type="button" class="home-event-promo-open">${esc(tr('자세히 보기'))} ↗</button></div></section>`;
  modal.append(overlay);
  const open=()=>{close();window.BUSAN_OPEN_EVENT_DETAIL?.(venue);};
  overlay.querySelector('.home-event-promo-poster').onclick=open;
  overlay.querySelector('.home-event-promo-open').onclick=open;
  overlay.querySelector('.home-event-promo-close').onclick=close;
  overlay.addEventListener('click',e=>{if(e.target===overlay)close();});
  overlay.addEventListener('keydown',e=>{
   if(e.key==='Escape'){e.preventDefault();e.stopPropagation();close();}
   if(e.key==='Tab'){const buttons=[...overlay.querySelectorAll('button')],first=buttons[0],last=buttons.at(-1);if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus();}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus();}}
  });
  overlay.querySelector('.home-event-promo-close').focus();
 }
 const prior=render;render=function(){const result=prior.apply(this,arguments);if(state.screen!=='home')close();timer=setTimeout(check,350);return result;};
 document.addEventListener('DOMContentLoaded',()=>{timer=setTimeout(check,350);});
})();
