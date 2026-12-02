/* Browser totals come from the save API; the current account contributes its saved state. */
(() => {
 const catalog=window.BUSAN_EVENT_CATALOG,api='/api/busandrop/event-saves';
 let snapshot={saved:[],counts:{}},loaded=false,failed=false,countsLoaded=false;
 let loading=false,lastLoadAttempt=null,countsOwner=null;
 const refreshAfterMs=5*60*1000;
 const busy=new Set(),heart='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8L12 21l8.8-8.6a5.5 5.5 0 0 0 0-7.8Z"/></svg>',share='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 15V3m-4 4 4-4 4 4M5 11v9h14v-9"/></svg>';
 const activeSaved=()=>snapshot.saved.filter(entry=>catalog.some(event=>event.id===entry.eventId&&!window.BUSAN_EVENT_WINDOW.isExpired(event)));
 const byBrand=brand=>catalog.find(e=>e.brand===brand&&!window.BUSAN_EVENT_WINDOW.isExpired(e)),isSaved=id=>snapshot.saved.some(e=>e.eventId===id);
 const storeFor=(event,storeId)=>{const rows=(window.BUSAN_STORE_LOCATIONS||[]).filter(s=>s.brand===event.brand);return rows.find(s=>s.id===storeId)||rows[0];};
 // Derive the account contribution instead of incrementing mutable totals on refresh.
 const countText=id=>loaded&&countsLoaded?new Intl.NumberFormat().format((Number(snapshot.counts[id])||0)+(window.BUSAN_ACCOUNT_STORE?.getOwner()&&isSaved(id)?1:0)):'—';
 const saveButton=(event,storeId)=>`<button class="event-save-button ${isSaved(event.id)?'is-saved':''}" data-event-social-save="${event.id}" data-event-store="${esc(storeId||'')}" aria-label="${isSaved(event.id)?'저장 취소':'이벤트 저장'}" aria-pressed="${isSaved(event.id)}" ${!loaded||busy.has(event.id)?'disabled':''}>${heart}</button>`;
 window.BUSAN_EVENT_SOCIAL={
  saveControl:(brand,storeId)=>{const event=byBrand(brand);return event?saveButton(event,storeId):'';},
  refreshAccount:()=>{const account=window.BUSAN_ACCOUNT_STORE;if(account?.getOwner()){snapshot={saved:account.getEvents(),counts:snapshot.counts};loaded=!account.isLoading();failed=false;if(countsOwner!==account.getOwner())load(true);}else{snapshot={saved:[],counts:{}};loaded=false;countsLoaded=false;load(true);}if(state.screen==='saved')render();else sync();publish();},
  getCount:id=>(Number(snapshot.counts[id])||0)+(window.BUSAN_ACCOUNT_STORE?.getOwner()&&isSaved(id)?1:0),
  getState:()=>({saved:activeSaved().map(entry=>({...entry})),loaded,failed}),
  actions:item=>{const event=byBrand(item.brand);return event?`<div class="event-social-actions">${saveButton(event,item.id)}<button class="event-share-button" data-event-share="${event.id}" data-event-store="${esc(item.id||'')}" aria-label="이벤트 공유">${share}</button></div>`:'';},
  counter:brand=>{const event=byBrand(brand);return event?`<button type="button" class="event-banner-count event-save-button ${isSaved(event.id)?'is-saved':''}" data-event-social-save="${event.id}" data-event-count="${event.id}" aria-label="${isSaved(event.id)?'저장 취소':'이벤트 저장'}" aria-pressed="${isSaved(event.id)}" ${!loaded||busy.has(event.id)?'disabled':''}>${heart}<span>${countText(event.id)}</span></button>`:'';}
 };
 saved=()=>head()+`<div class="pad saved-events"><div class="saved-events-heading"><h3>이벤트 <span>${activeSaved().length}</span></h3><span>최근 저장순</span></div>${loaded&&activeSaved().length?'<button class="saved-to-pass" data-nav="dropplan" data-pass-from-saved>저장한 이벤트로 드롭 플랜 만들기 ↗</button>':''}${!loaded?`<p class="saved-events-empty">${failed?'저장한 이벤트를 불러오지 못했어요.':'저장한 이벤트를 불러오는 중이에요.'}</p>${failed?'<button class="event-social-retry" data-event-social-retry>다시 불러오기</button>':''}`:activeSaved().length?`<div class="saved-event-list">${activeSaved().map(entry=>{
  const event=catalog.find(e=>e.id===entry.eventId);if(!event)return '';
  return `<article class="saved-event-card"><button class="saved-event-open" data-saved-event-open="${event.id}" data-event-store="${esc(entry.storeId||'')}"><img src="assets/banners/home-20261105/${event.image}" alt="${esc(event.brand)} 이벤트 배너" width="1000" height="1000"><div class="saved-event-copy"><span>${esc(event.brand)}</span><div class="saved-event-title"><h3>${esc(event.title)}</h3></div></div></button>${saveButton(event,entry.storeId)}</article>`;
 }).join('')}</div>`:'<div class="saved-events-empty"><p>아직 저장한 이벤트가 없어요.</p><span>이벤트 정보의 하트를 눌러 모아보세요.</span><button data-nav="home">이벤트 둘러보기 ↗</button></div>'}</div>`;
 specs.saved=['저장한 이벤트를 다시 만나기','최근 저장한 이벤트부터 배너로 표시합니다.',['저장 이벤트|이벤트별 한 번 저장|다른 지점에서도 동일 이벤트 저장 상태 공유','정렬|최근 저장순|저장 해제 후 다시 저장하면 맨 위로 이동','저장 수|서버 집계|브라우저별 익명 사용자 기준']];
 let lastPublished='';
 function publish(){const value=JSON.stringify({saved:snapshot.saved,counts:snapshot.counts,loaded,failed});if(value!==lastPublished){lastPublished=value;window.dispatchEvent(new Event('busan-saves-updated'));}}
 function sync(){
  document.querySelectorAll('[data-event-social-save]').forEach(button=>{const id=button.dataset.eventSocialSave,on=isSaved(id);button.classList.toggle('is-saved',on);button.setAttribute('aria-pressed',String(on));button.setAttribute('aria-label',on?'저장 취소':'이벤트 저장');button.disabled=!loaded||busy.has(id);});
  document.querySelectorAll('[data-event-count]').forEach(node=>{node.querySelector('span').textContent=countText(node.dataset.eventCount);});
 }
 async function load(force=false){
  if(loading||(!force&&lastLoadAttempt!==null&&Date.now()-lastLoadAttempt<refreshAfterMs))return;
  loading=true;lastLoadAttempt=Date.now();
  const requestOwner=window.BUSAN_ACCOUNT_STORE?.getOwner()||null;
  try{
   const client=window.BUSAN_AUTH?.getClient?.(),headers={};
   if(requestOwner&&client){const session=await client.auth.getSession();if(session.error||!session.data.session?.access_token)throw Error('session/unavailable');headers.Authorization='Bearer '+session.data.session.access_token;}
   const response=await fetch(api,{credentials:'same-origin',cache:'no-store',headers});if(!response.ok)throw Error();
   const value=await response.json(),account=window.BUSAN_ACCOUNT_STORE;
   // Fetch browser totals even when signed in; never replace account saves with guest saves.
   snapshot={counts:value.counts||{},saved:account?.getOwner()?account.getEvents():value.saved||[]};
   countsOwner=requestOwner;countsLoaded=true;loaded=account?.getOwner()?!account.isLoading():true;failed=false;
  }catch{failed=true;}
  finally{loading=false;}
  if(state.screen==='saved'&&!document.querySelector('.event-detail-dialog'))render();else sync();publish();
  if(requestOwner!==(window.BUSAN_ACCOUNT_STORE?.getOwner()||null))load(true);
 }
 function feedback(message){const node=document.querySelector('.event-detail-feedback');if(node){node.textContent=message;setTimeout(()=>{if(node.isConnected)node.textContent='';},2300);}else toast(message);}
 async function toggle(button){
  const id=button.dataset.eventSocialSave;if(!loaded||busy.has(id)||window.BUSAN_EVENT_WINDOW.isExpired(catalog.find(event=>event.id===id)))return;
  busy.add(id);sync();const saving=!isSaved(id);
  try{if(window.BUSAN_ACCOUNT_STORE?.getOwner()){await window.BUSAN_ACCOUNT_STORE.toggleEvent(id,button.dataset.eventStore,saving);feedback(saving?'이벤트를 저장했어요':'저장을 취소했어요');return;}const response=await fetch(`${api}/${id}`,{method:'PUT',credentials:'same-origin',headers:{'Content-Type':'application/json'},body:JSON.stringify({saved:saving,storeId:button.dataset.eventStore||undefined})});if(!response.ok)throw Error();const value=await response.json();if(window.BUSAN_AUTH?.getUser())return;snapshot=value;window.BUSAN_ANALYTICS?.track(saving?'event_like_added':'event_like_removed',{event_id:id,store_id:button.dataset.eventStore,save_scope:'browser'});feedback(saving?'이벤트를 저장했어요':'저장을 취소했어요');}
  catch{window.BUSAN_ANALYTICS?.track('operation_failed',{operation:'event_like',event_id:id,error_code:'request_failed'});feedback('저장하지 못했어요. 다시 시도해주세요.');}
  finally{busy.delete(id);if(state.screen==='saved'&&!document.querySelector('.event-detail-dialog'))render();else sync();publish();}
 }
 async function shareEvent(button){
  const event=catalog.find(e=>e.id===button.dataset.eventShare);if(!event||window.BUSAN_EVENT_WINDOW.isExpired(event))return;
  const url=new URL('/busandrop/home',location.origin);url.searchParams.set('event',event.id);if(button.dataset.eventStore)url.searchParams.set('store',button.dataset.eventStore);
  try{
   if(navigator.share){await navigator.share({title:event.title,text:event.title,url:url.href});return;}
   if(navigator.clipboard?.writeText)await navigator.clipboard.writeText(url.href);
   else{const field=document.createElement('textarea');field.value=url.href;field.setAttribute('aria-label','공유 링크');field.style.cssText='position:fixed;top:0;left:0;opacity:0';document.body.append(field);field.select();const copied=document.execCommand('copy');field.remove();if(!copied)throw Error();}
   feedback('이벤트 링크를 복사했어요');
  }catch(error){if(error.name!=='AbortError')feedback('링크를 복사하지 못했어요. 다시 시도해주세요.');}
 }
 let pendingUnsave=null;
 function closeUnsave(){document.querySelector('.event-unsave-overlay')?.remove();const button=pendingUnsave;pendingUnsave=null;if(button?.isConnected)button.focus();return button;}
 function confirmUnsave(button){
  if(pendingUnsave)return;pendingUnsave=button;const event=catalog.find(e=>e.id===button.dataset.eventSocialSave);
  document.querySelector('#modal').insertAdjacentHTML('beforeend',`<div class="overlay event-unsave-overlay"><section class="sheet event-unsave-dialog" role="alertdialog" aria-modal="true" aria-labelledby="unsaveTitle" aria-describedby="unsaveDescription"><span class="delete-mark" aria-hidden="true">−</span><h3 id="unsaveTitle">저장을 취소할까요?</h3><p class="delete-plan-title" id="unsaveDescription">${esc(event?.title||'선택한 이벤트')}</p><div class="library-delete-actions event-unsave-actions"><button type="button" data-unsave-cancel>계속 저장</button><button type="button" data-unsave-confirm>저장 취소</button></div></section></div>`);
  document.querySelector('[data-unsave-cancel]')?.focus();
 }
 document.addEventListener('keydown',event=>{
  if(!pendingUnsave)return;
  if(event.key==='Escape'){event.preventDefault();closeUnsave();}
  if(event.key==='Tab'){const dialog=document.querySelector('.event-unsave-dialog'),buttons=dialog?.querySelectorAll('button');if(!buttons?.length)return;const first=buttons[0],last=buttons[buttons.length-1];if(event.shiftKey&&document.activeElement===first){event.preventDefault();last.focus();}else if(!event.shiftKey&&document.activeElement===last){event.preventDefault();first.focus();}}
 });
 document.addEventListener('click',event=>{
  if(event.target.closest('[data-unsave-confirm]')){const button=closeUnsave();if(button&&isSaved(button.dataset.eventSocialSave))toggle(button);return;}
  if(event.target.closest('[data-unsave-cancel]')||event.target.classList?.contains('event-unsave-overlay')){closeUnsave();return;}
  const save=event.target.closest('[data-event-social-save]');if(save){if(state.screen==='saved'&&isSaved(save.dataset.eventSocialSave)&&loaded&&!busy.has(save.dataset.eventSocialSave))confirmUnsave(save);else toggle(save);return;}
  const share=event.target.closest('[data-event-share]');if(share){shareEvent(share);return;}
  if(event.target.closest('[data-event-social-retry]')){load(true);return;}
  const open=event.target.closest('[data-saved-event-open]');if(open){const campaign=catalog.find(e=>e.id===open.dataset.savedEventOpen),item=campaign&&storeFor(campaign,open.dataset.eventStore);if(item)window.BUSAN_OPEN_EVENT_DETAIL(item,campaign.id);}
 });
 window.addEventListener('busan-event-detail-closed',()=>{if(state.screen==='saved')render();});
 // Fetch on return only when stale; never poll storage while a page stays open.
 window.addEventListener('focus',()=>{if(!document.hidden)return load();});
 const query=new URLSearchParams(location.search),shared=catalog.find(e=>e.id===query.get('event'));
 render();load();
 if(shared){const item=storeFor(shared,query.get('store'));if(item){if(document.readyState==='complete')window.BUSAN_OPEN_EVENT_DETAIL(item);else window.addEventListener('load',()=>window.BUSAN_OPEN_EVENT_DETAIL(item),{once:true});}}
})();
