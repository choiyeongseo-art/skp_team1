/* Saved campaigns become a daily, editable shopping itinerary. */
(() => {
 const model=window.BUSAN_PASS_MODEL,routeIcon='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><circle cx="6" cy="5" r="2"/><circle cx="18" cy="19" r="2"/><path d="M6 7v6a4 4 0 0 0 4 4h4a4 4 0 0 0 0-8h-2M18 17v-2"/></svg>';
 let foodGroup='all',foodLimit=10,sightLimit=10;
 let foodData={key:'',status:'idle',places:[]};
 let tourView='list',foodView='list',tourFocused=null,tourCamera=null,tourCameraKey='',tourPopup=null;
 const nearbyKind=()=>currentStep()===4?'food':'sights';
 const nearbyView=()=>nearbyKind()==='food'?foodView:tourView;
 const mapPlaces=()=>nearbyList(nearbyKind());
 const nearbyMapIcon=()=>window.BUSAN_PLACE_CARD.mapIcon?.(nearbyKind())||tourSight;
 let draftOwner=null;let plan={days:{},origin:'',mode:'transit'},demo=false,map=null,markers=[],tourism={key:'',status:'idle',places:[],partial:false};
 try{plan={...plan,...JSON.parse(localStorage.getItem('busan-shopping-pass')||'{}')};if(!plan.days||typeof plan.days!=='object')plan.days={};}catch{}
 const categories=['전체','뷰티','패션','굿즈','팝업','디저트','숙박','로컬'];
 const category=()=>categories.includes(plan.category)?plan.category:'전체';
 plan.mode='transit';
 const today=()=>window.BUSAN_EVENT_WINDOW.koreaToday();
 const day=()=>{const start=state.visitStart||today(),end=state.visitEnd||null;if(!validVisitDate(plan.day)||plan.day<start||(end&&plan.day>end))plan.day=start;return plan.day;};
 const selection=()=>plan.tripSelection||(plan.tripSelection={selected:[],branches:{},visitDates:{},order:[],done:[],ready:false});
 function ensureAnalyticsDraft(){if(!demo&&!plan.analyticsDraftId&&window.BUSAN_ANALYTICS?.newId){plan.analyticsDraftId=window.BUSAN_ANALYTICS.newId();window.BUSAN_ANALYTICS.track('plan_creation_started',{draft_id:plan.analyticsDraftId,step:1,editing_existing:!!plan.activeSavedId});}}
 const persistPass=()=>{if(!demo&&plan.analyticsDraftId)window.BUSAN_ANALYTICS?.draft(plan);if(!demo)try{localStorage.setItem(draftOwner?'busan-shopping-pass:'+draftOwner:'busan-shopping-pass',JSON.stringify({...plan,_accountTrip:{start:state.visitStart,end:state.visitEnd}}));}catch{}};
 const social=()=>window.BUSAN_EVENT_SOCIAL.getState();
 const sample=()=>['oliveyoung-8',...window.BUSAN_STORE_LOCATIONS.filter(s=>s.brand==='몬치치').map(s=>s.id)].map(id=>{const item=window.BUSAN_STORE_LOCATIONS.find(s=>s.id===id);return {eventId:window.BUSAN_EVENT_CATALOG.find(e=>e.brand===item.brand).id,storeId:id};});
 const rawData=()=>!demo&&plan.tripSelection?.completed&&plan.savedRoute?.length?{candidates:[],route:window.BUSAN_EVENT_WINDOW.routeVisible?.(plan.savedRoute)||plan.savedRoute}:demo?model.build({saved:sample(),catalog:window.BUSAN_EVENT_WINDOW.activeCatalog?.()||window.BUSAN_EVENT_CATALOG,locations:window.BUSAN_STORE_LOCATIONS?.filter(item=>!window.BUSAN_EVENT_WINDOW.locationExpired?.(item)),events:window.BUSAN_EVENT_DETAILS,day:day(),selection:{}}):model.trip({start:hasVisit()?state.visitStart:null,end:hasVisit()?state.visitEnd:null,catalog:window.BUSAN_EVENT_WINDOW.activeCatalog?.()||window.BUSAN_EVENT_CATALOG,locations:window.BUSAN_STORE_LOCATIONS?.filter(item=>!window.BUSAN_EVENT_WINDOW.locationExpired?.(item)),events:window.BUSAN_EVENT_DETAILS,selection:{...selection(),visitDates:{}}});
 const data=()=>{const result=rawData(),order=selection().order||[];return {...result,route:result.route.slice().sort((a,b)=>{const ai=order.indexOf(a.campaign.id),bi=order.indexOf(b.campaign.id);return (ai<0?999:ai)-(bi<0?999:bi)||String(a.campaign.end||'9999').localeCompare(String(b.campaign.end||'9999'));})};};
 const venueAreas=()=>window.BUSAN_MY_LIBRARY_MODEL.venueClusters(data().route);
 const activeArea=()=>venueAreas()[Math.min(Math.max(0,Number(selection().venueIndex)||0),Math.max(0,venueAreas().length-1))];
 const activeVenue=()=>activeArea()?.entries[0];
 function venueChoice(){const s=selection(),area=activeArea();if(!area)return {sights:[],food:[],sightPlaces:[],foodPlaces:[]};s.venueChoices=s.venueChoices||{};let group=area.entries.map(c=>s.venueChoices[c.campaign.id]).find(group=>group?.regionKey===area.key);
  if(!group){group={regionKey:area.key,storeId:area.entries[0].item.id,sights:[],food:[],sightPlaces:[],foodPlaces:[]};for(const [kind,field]of [['sights','sightPlaces'],['food','foodPlaces']]){const previous=area.entries.flatMap(c=>{const old=s.venueChoices[c.campaign.id];return old?(old[field]||[]).filter(p=>(old[kind]||[]).includes(p.id)):(s[field]||[]).filter(p=>p.nearStoreId===c.item.id&&(s[kind]||[]).includes(p.id));});group[field]=[...new Map(previous.map(p=>[p.id,p])).values()];group[kind]=group[field].map(p=>p.id);}}
  for(const c of area.entries)s.venueChoices[c.campaign.id]=group;return group;
 }
 function syncVenuePlaces(){const s=selection(),index=s.venueIndex;for(const [kind,field]of [['sights','sightPlaces'],['food','foodPlaces']]){const places=[];for(let i=0;i<venueAreas().length;i++){s.venueIndex=i;const area=activeArea(),group=venueChoice();for(const p of group[field]||[]){if(!(group[kind]||[]).includes(p.id))continue;const owner=area.entries.find(c=>c.item.id===p.nearStoreId)||area.entries.slice().sort((a,b)=>(window.BUSAN_MY_LIBRARY_MODEL.stopDistance(a.item,p)??Infinity)-(window.BUSAN_MY_LIBRARY_MODEL.stopDistance(b.item,p)??Infinity))[0];places.push({...p,eventId:owner.campaign.id,nearStoreId:owner.item.id});}}s[field]=[...new Map(places.map(p=>[p.id,p])).values()];s[kind]=s[field].map(p=>p.id);}s.venueIndex=index;}
 function changeVenue(index){foodGroup='all';selection().venueIndex=index;foodLimit=10;sightLimit=10;tourFocused=null;tourView='list';foodView='list';venueChoice();}
 function deadline(c){return c.event.scheduleKind==='booking'?'예약 마감 · '+(c.campaign.end||'확인 필요'):'이벤트 종료 · '+(c.campaign.end||c.event.end||'확인 필요');}
 const dateNotice=()=>window.BUSAN_AUTH?.getUser()?'':'<div class="pass-login-prompt"><button class="pass-login-link" data-library-login><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M14 4h6v16h-6M3 12h12m-4-4 4 4-4 4"/></svg><span>로그인하고 플랜 만들기</span><span aria-hidden="true">↗</span></button></div>';
 function venueHeader(){const area=activeArea();if(!area)return '';const areas=[...new Set(area.entries.map(c=>window.BUSAN_STORE_REGION_FOR?.(c.item)?.split('/')[0]).filter(Boolean))].join(' · ');return `<section class="pass-area-events" aria-label="이 권역의 선택한 이벤트"><div class="pass-area-heading"><strong>${esc(areas||'선택한 이벤트 주변')}</strong><span>방문 권역 ${(Number(selection().venueIndex)||0)+1} / ${venueAreas().length} · 이벤트 ${area.entries.length}개</span></div><div class="pass-area-event-list">${area.entries.map(c=>`<button type="button" class="pass-area-event" data-pass-detail="${esc(c.item.id)}"><img src="assets/banners/home-20261105/${esc(c.campaign.image)}" alt=""><span><strong>${esc(c.event.title||c.campaign.title)}</strong><small>${esc(c.item.name)}</small></span></button>`).join('')}</div></section>`;}



 const origin=()=>null;
 const directions=(route,index)=>model.directions(route[index].item,index?route[index-1].item:origin(),plan.mode);
 function dispose(){const popup=tourPopup;tourPopup=null;popup?.remove();if(map&&document.querySelector('#passTourMap')){tourCamera={center:map.getCenter(),zoom:map.getZoom()};}markers.forEach(marker=>marker.remove());markers=[];map?.remove();map=null;}
 function update(startDraft=true){if(startDraft)ensureAnalyticsDraft();persistPass();const scroll=document.querySelector('#viewport').scrollTop;render();document.querySelector('#viewport').scrollTop=scroll;}
 function ensureTripDates(){if(selection().completed)return;const dates=window.BUSAN_MY_LIBRARY_MODEL.normalizeDates(state.visitStart,state.visitEnd,today());if(dates.changed){state.visitStart=dates.start;state.visitEnd=dates.end;state.tripConfigured=true;const s=selection();for(const [id,date] of Object.entries(s.visitDates||{}))if(date<dates.start||date>dates.end)s.visitDates[id]=dates.start;s.step=1;s.ready=false;persist();persistPass();}}
 function newPlanTitle(plans){
  const nickname=window.BUSAN_AUTH?.getNickname?.();
  const prefix=nickname?nickname+'의 드롭 플랜':'부산 드롭 플랜';
  let number=plans.length+1;
  const title=()=>prefix+' '+String(number).padStart(2,'0');
  while(plans.some(entry=>entry.title===title()))number++;
  return title();
 }
 function archivePlan(route){const library=window.BUSAN_MY_LIBRARY,s=selection(),all=library.get(),existing=all.plans.find(p=>p.id===plan.activeSavedId),now=new Date().toISOString(),id=existing?.id||('drop-'+(window.crypto?.randomUUID?.()||Date.now()+'-'+Math.random().toString(36).slice(2))),places=chosenPlaces();const entry={flow:'venue-groups',analyticsDraftId:plan.analyticsDraftId,id,title:existing?.title||newPlanTitle(all.plans),start:state.visitStart,end:state.visitEnd,createdAt:existing?.createdAt||now,savedAt:now,selection:JSON.parse(JSON.stringify({...s,visitDates:{},placeDates:{},foodCheckDate:undefined,itineraryOrder:s.itineraryOrder||[]})),routeSnapshot:JSON.parse(JSON.stringify(route.map(({visitDate,...stop})=>stop))),stops:route.map(c=>({id:c.campaign.id,name:c.event.title||c.item.name})),places,itinerary:fullItinerary(route)};library.savePlan(entry);window.BUSAN_ANALYTICS?.completeDraft(plan.analyticsDraftId,{plan_id:id,event_count:route.length,sight_count:places.filter(p=>p.kind==='sights').length,food_count:places.filter(p=>p.kind==='food').length,editing_existing:!!existing,save_scope:window.BUSAN_AUTH?.getUser()?'account_pending':'browser'});plan.activeSavedId=id;plan.savedRoute=entry.routeSnapshot;persistPass();return entry;}
 // Saved snapshots belong to My library; the editor keeps only unfinished work.
 function resetDraft(){foodGroup='all';dispose();demo=false;plan={days:{},origin:'',mode:'transit',visitDatesSelected:false,tripSelection:{selected:[],branches:{},visitDates:{},order:[],done:[],ready:false,step:1,completed:false}};tourView='list';foodView='list';tourFocused=null;tourCamera=null;tourCameraKey='';tourism={key:'',status:'idle',places:[],partial:false};foodData={key:'',status:'idle',places:[]};foodLimit=10;sightLimit=10;persistPass();}
 function chosenPlaces(){const index=selection().venueIndex;for(let i=0;i<venueAreas().length;i++){selection().venueIndex=i;venueChoice();}selection().venueIndex=index;syncVenuePlaces();return [...(selection().sightPlaces||[]),...(selection().foodPlaces||[])];}
 function fullItinerary(route=data().route){return window.BUSAN_MY_LIBRARY_MODEL.orderRows(window.BUSAN_MY_LIBRARY_MODEL.venueItinerary(route,chosenPlaces(),selection().venueOrders),selection().itineraryOrder);}
 function review(){return `<section class="pass-review">${window.BUSAN_MY_LIBRARY.groupedHtml({flow:'venue-groups',routeSnapshot:data().route,places:chosenPlaces(),selection:{venueOrders:selection().venueOrders,itineraryOrder:selection().itineraryOrder}},{edit:true,reorderGroups:!!plan.activeSavedId,compact:true})}</section>`;}



 const foodCategories=[['busan_local','로컬푸드'],['korean','한식'],['noodle','면류'],['seafood','해산물'],['other','기타']];
 function foodTools(places){return `<div class="pass-food-categories"><div class="pass-food-categories-heading"><span>음식 종류</span><button type="button" data-pass-food-category="all" aria-pressed="${foodGroup==='all'}">전체 보기</button></div><div class="pass-food-category-tabs" role="group" aria-label="음식 종류">${foodCategories.map(([key,label])=>`<button type="button" data-pass-food-category="${key}" aria-pressed="${foodGroup===key}">${label}<span>${window.BUSAN_MY_LIBRARY_MODEL.filterFoodCuisine(places,key).length}</span></button>`).join('')}</div></div>`;}
 function settings(){return `<section class="pass-settings"><div class="pass-section-head"><h3>STEP 01 <span>방문 일정</span></h3></div><div class="pass-fields"><label>부산 도착일<input type="date" data-pass-trip-start aria-label="부산 도착일" value="${state.visitStart||''}" min="${today()}"></label><label>마지막 날<input type="date" data-pass-trip-end aria-label="부산 방문 마지막 날" value="${state.visitEnd||''}" min="${state.visitStart||today()}"></label></div></section>`;}
 function branchPicker(c){if(c.branches.length<2)return '';return `<label class="pass-required-branch">방문할 이벤트장<select data-pass-branch="${esc(c.campaign.id)}" aria-label="${esc(c.campaign.brand)} 방문할 이벤트장"><option value="" ${!c.item?'selected':''}>방문할 지점을 선택해주세요</option>${c.branches.map(item=>`<option value="${esc(item.id)}" ${c.item?.id===item.id?'selected':''}>${esc(item.name)}</option>`).join('')}</select></label>`;}
 function choiceCard(c){
  const event=c.event,brand=c.campaign.brand,title=event.title||c.campaign.title;
  const category=window.BUSAN_STORE_BRAND_CATEGORIES?.[brand]?.[0]||'전체';
  const categoryName=window.BUSAN_CATEGORY_LABEL?.(({굿즈:'팝업'})[category]||category)||({로컬:'부산 이벤트',굿즈:'팝업'})[category]||category;
  const date=event.dateDisplay||(event.start&&event.end?event.start.replaceAll('-','.')+' – '+event.end.replaceAll('-','.'):'공식 일정 안내 전');
  const status=window.BUSAN_STORE_EVENTS?.status(event,today())||'일정 확인';
  const area=[...new Set(c.branches.map(item=>window.BUSAN_STORE_REGION_FOR?.(item)?.split('/')[0]||item.region).filter(Boolean))].join('·')||'지역 확인 중';
  const fee=Array.isArray(event.fee)?event.fee.join(' / '):String(event.fee??''),feeKind=!fee||/숙박|식사 상품|확인 전|미확인/.test(fee)?'unknown':/[1-9][0-9,]*\s*원|유료/.test(fee)?'paid':/무료|^0원$/.test(fee)?'free':'unknown';
  const feeLabel=feeKind==='free'?'무료입장':feeKind==='paid'?'유료입장':'입장료 미확인';
  return `<article class="store-event-card pass-event-choice-card ${c.selected&&c.status.blocked?'unavailable':''}"><button type="button" class="store-event-open pass-event-choice-open" data-pass-detail="${c.item?.id||c.branches[0].id}" aria-label="${esc(title)} 이벤트 자세히 보기"><span class="store-event-image"><img src="assets/banners/home-20261105/${esc(c.campaign.image)}" alt="${esc(brand)} 이벤트 배너" width="200" height="200"></span><span class="store-event-copy"><small>${esc(categoryName)} · ${esc(area)}</small><strong>${esc(title)}</strong><span class="store-event-badges"><span class="store-status-badge" data-status-kind="${status==='진행 중'?'ongoing':'neutral'}">${esc(status)}</span><span class="store-fee-badge" data-fee-kind="${feeKind}">${feeLabel}</span></span><span class="store-event-date">${event.periodLabel?`<span class="store-event-period-label">${esc(event.periodLabel)}</span>`:''}<span class="store-event-period-value">${esc(date)}</span></span></span></button><label class="pass-event-choice-check"><input type="checkbox" data-pass-choose="${esc(c.campaign.id)}" aria-label="${esc(title)} 이벤트 선택" ${c.selected?'checked':''}><span class="sr-only">이벤트 선택</span></label>${branchPicker(c)}</article>`;
 }
 function selectedFirst(items,isSelected){return [...items.filter(isSelected),...items.filter(item=>!isSelected(item))];}
 function choices(candidates){
  const savedIds=new Set((social().saved||[]).map(entry=>entry.eventId));
  const ordered=selectedFirst(candidates,c=>savedIds.has(c.campaign.id));
  return `<section class="pass-choices"><div class="pass-section-head"><h3>STEP 02 <span>이벤트 선택</span></h3></div>${ordered.map(choiceCard).join('')}</section>`;}

 const stepNames=['이벤트 고르기','','주변 관광지','주변 맛집'];
 const currentStep=()=>{const step=Number(selection().step)||1;return !data().route.length?1:step===4?4:step>1?3:1;};
 const tourKey=()=>[...new Set((activeArea()?.entries||[]).map(c=>c.item.id))].sort().join(',');
 const savedSights=()=>selection().sightPlaces||[];
 const nearbyList=kind=>{const group=venueChoice();return kind==='sights'?(tourism.key===tourKey()&&tourism.status==='ready'?tourism.places:group.sightPlaces||[]):(foodData.key===tourKey()&&foodData.status==='ready'?foodData.places:group.foodPlaces||[]);};
 function loadNearby(kind,force=false){const key=tourKey(),campaignId=activeVenue()?.campaign.id,remote=kind==='sights',current=remote?tourism:foodData;if(!key||(!force&&current.key===key&&['loading','ready','error'].includes(current.status)))return;const loading={key,status:'loading',places:[]};if(remote)tourism=loading;else foodData=loading;
  fetch('/api/busandrop/'+(remote?'nearby-attractions':'nearby-restaurants')+'?stores='+encodeURIComponent(key),{headers:{Accept:'application/json'}}).then(async response=>{if(!response.ok)throw Error('unavailable');const json=await response.json();if(!Array.isArray(json.places))throw Error('invalid');if((remote?tourism:foodData)!==loading)return;const result={key,status:'ready',places:json.places,partial:!!json.partial};if(remote)tourism=result;else foodData=result;
   const group=selection().venueChoices?.[campaignId],field=remote?'sightPlaces':'foodPlaces';if(group&&key.split(',').includes(group.storeId)){group[field]=json.places.filter(p=>(group[kind]||[]).includes(p.id));syncVenuePlaces();persistPass();}if(state.screen==='dropplan'&&tourKey()===key&&currentStep()===(remote?3:4))update(false);
  }).catch(()=>{if((remote?tourism:foodData)!==loading)return;if(remote)tourism={key,status:'error',places:[]};else foodData={key,status:'error',places:[]};if(state.screen==='dropplan'&&tourKey()===key)update(false);});
 }
 const loadTourism=(force=false)=>loadNearby('sights',force),loadFood=(force=false)=>loadNearby('food',force);
 function foodMessage(){if(foodData.key!==tourKey()||['loading','idle'].includes(foodData.status))return '<div class="pass-tour-status" role="status"><span class="pass-tour-spinner" aria-hidden="true"></span><strong>이벤트장 근처 맛집을 찾고 있어요</strong><p>부산 음식점 정보를 불러옵니다.</p></div>';if(foodData.status==='error')return '<div class="pass-tour-status" role="status"><strong>맛집 정보를 불러오지 못했어요</strong><p>다시 시도하거나 이번 단계를 건너뛸 수 있어요.</p><button data-pass-food-retry>다시 불러오기 ↻</button></div>';return '';}
 function tourismMessage(){const fresh=tourism.key===tourKey();if(!fresh||tourism.status==='loading'||tourism.status==='idle')return '<div class="pass-tour-status" role="status"><span class="pass-tour-spinner" aria-hidden="true"></span><strong>이벤트장 근처 관광지를 찾고 있어요</strong><p>부산 관광지 정보를 불러옵니다.</p></div>';if(tourism.status==='error')return '<div class="pass-tour-status" role="status"><strong>관광지 정보를 불러오지 못했어요</strong><p>다시 시도하거나 이번 단계를 건너뛸 수 있어요.</p><button data-pass-tour-retry>다시 불러오기 ↻</button></div>';return '';}
 const tourSight='<svg viewBox="0 0 40 40" fill="none" aria-hidden="true"><path d="m4 12 10-4 12 4 10-4v24l-10 4-12-4-10 4Z" fill="#FFD628" stroke="#191919" stroke-width="1.5" stroke-linejoin="round"/><path d="M14 9v23m12-19v22" stroke="#191919" stroke-width="1.3" stroke-dasharray="2 2"/><path d="M20 3a8 8 0 0 0-8 8c0 6 8 13 8 13s8-7 8-13a8 8 0 0 0-8-8Z" fill="#191919" stroke="#fff" stroke-width="1.5"/><circle cx="20" cy="11" r="3" fill="#FFD628"/><path d="m8 27 3-2m18 4 3-2" stroke="#191919" stroke-width="1.5" stroke-linecap="round"/></svg>';
 const tourDistance=p=>p.distance>=1000?(p.distance/1000).toFixed(1)+'km':p.distance+'m';
 function nearbyViewTabs(){const label=nearbyKind()==='food'?'맛집':'관광지',view=nearbyView();return `<div class="pass-tour-view" role="group" aria-label="${label} 보기 방식"><button data-tour-view="list" aria-pressed="${view==='list'}">목록</button><button data-tour-view="map" aria-pressed="${view==='map'}">지도</button></div>`;}
 function tourMapMarkup(){const food=nearbyKind()==='food',label=food?'맛집':'관광지',view=nearbyView(),venue=activeVenue(),category=window.BUSAN_EVENT_MAP_CATEGORY(venue||{}),venueIcon=window.BUSAN_PLACE_CARD.mapIcon('event');return `${view==='map'?`<div class="pass-tour-tools"><div class="pass-tour-legend"><span class="pass-venue-legend"><span class="pass-legend-category" aria-hidden="true">${venueIcon}</span>이벤트</span><span>${nearbyMapIcon()}${label}</span></div></div>`:''}${view==='map'?`<div class="pass-tour-map-wrap"><div id="passTourMap" aria-label="이벤트장 주변 ${label} 지도"></div><div class="pass-map-zoom" role="group" aria-label="지도 확대 및 축소"><button data-pass-zoom="in" aria-label="지도 확대">+</button><button data-pass-zoom="out" aria-label="지도 축소">−</button></div></div>`:''}`;}
 function revealTourPreview(panel){
  const viewport=document.querySelector('#viewport');if(!viewport||!panel)return;
  const top=Math.max(0,viewport.scrollTop+panel.getBoundingClientRect().top-viewport.getBoundingClientRect().top-12);
  const reducedMotion=window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  viewport.scrollTo({top,behavior:reducedMotion?'auto':'smooth'});
 }
 function showTourPreview(){
  const panel=document.querySelector('.pass-tour-preview');if(panel)panel.hidden=true;
  const previous=tourPopup;tourPopup=null;previous?.remove();
  const raw=mapPlaces().find(p=>p.id===tourFocused),place=raw?window.BUSAN_TOURISM_I18N.display(raw):null;
  document.querySelectorAll('[data-tour-pin]').forEach(pin=>{const selected=(venueChoice()[nearbyKind()]||[]).includes(pin.dataset.tourPin);pin.classList.toggle('is-selected',selected);pin.classList.toggle('is-focused',pin.dataset.tourPin===tourFocused);pin.setAttribute('aria-pressed',String(selected));});
  if(!place||!map||typeof mapboxgl.Popup!=='function')return;
  const food=nearbyKind()==='food',label=food?'맛집':'관광지';
  const popup=new mapboxgl.Popup({anchor:'bottom',offset:28,maxWidth:'calc(100% - 24px)',className:'pass-map-place-popup',closeButton:true,closeOnClick:false,focusAfterOpen:false})
   .setLngLat([place.lng,place.lat]).setHTML(`<article class="pass-map-place-card"><span class="pass-map-place-media">${place.image?`<img src="${esc(place.image)}" alt="${esc(place.name)}" style="object-position:${esc(place.imagePosition||'50% 50%')}">`:window.BUSAN_PLACE_CARD?.mapIcon?.(place.kind)||''}</span><div class="pass-map-place-copy"><small>${label}</small><strong translate="no">${esc(place.name)}</strong><span>직선 약 ${tourDistance(place)}</span><button type="button" data-pass-place-detail="${esc(place.id)}" data-kind="${food?'food':'sights'}">${label} 자세히 보기 ↗</button></div></article>`).addTo(map);
  map.easeTo?.({center:[place.lng,place.lat],offset:[0,70],duration:250});
  tourPopup=popup;popup.on('close',()=>{if(tourPopup!==popup)return;tourPopup=null;tourFocused=null;document.querySelectorAll('[data-tour-pin]').forEach(pin=>pin.classList.remove('is-focused'));});
 }
 function initTourMap(route){const host=document.querySelector('#passTourMap');if(!host)return;if(typeof mapboxgl==='undefined'){host.textContent='지도를 불러오지 못했어요. 목록 보기에서 장소를 선택해주세요.';return;}
 try{const places=mapPlaces().filter(p=>Number.isFinite(p.lat)&&Number.isFinite(p.lng)),cameraKey=tourKey()+':'+nearbyKind()+':'+foodGroup,same=tourCameraKey===cameraKey&&tourCamera;tourCameraKey=cameraKey;mapboxgl.accessToken=window.BUSAN_MAPBOX_CONFIG.token;map=new mapboxgl.Map({container:host,style:window.BUSAN_BASEMAP_STYLE||window.BUSAN_MAPBOX_CONFIG.style,center:same?tourCamera.center:[route[0].item.lng,route[0].item.lat],zoom:same?tourCamera.zoom:12,cooperativeGestures:true,performanceMetricsCollection:false,attributionControl:false});
   window.BUSAN_STYLE_MAP?.(map);map.addControl(new mapboxgl.AttributionControl({compact:true}),'bottom-right');
 model.coordinateGroups(route).forEach(group=>{const pin=document.createElement('button');pin.type='button';pin.className='real-store-pin pass-venue-category-pin';const categories=[...new Set(group.entries.map(({entry})=>window.BUSAN_EVENT_MAP_CATEGORY(entry)))];pin.innerHTML=categories.map(category=>window.BUSAN_PLACE_CARD.mapIcon('event')).join('');pin.dataset.pinCategory=categories.join(' ');pin.setAttribute('aria-label',categories.join(' · ')+' 이벤트장 · '+group.entries.map(e=>e.entry.item.name).join(', '));pin.addEventListener('click',()=>{
  const previous=tourPopup;tourPopup=null;previous?.remove();tourFocused=null;
  document.querySelectorAll('[data-tour-pin]').forEach(pin=>pin.classList.remove('is-focused'));
  if(typeof mapboxgl.Popup!=='function')return;
  const html=group.entries.map(({entry})=>`<article class="pass-map-place-card" data-stop-kind="event"><span class="pass-map-place-media">${entry.campaign?.image?`<img src="assets/banners/home-20261105/${esc(entry.campaign.image)}" alt="${esc(entry.campaign.brand||entry.item.name)} 이벤트 배너">`:window.BUSAN_PLACE_CARD?.mapIcon?.('event',{brand:entry.campaign?.brand||entry.item.brand})||''}</span><div class="pass-map-place-copy"><small>이벤트장</small><strong>${esc(entry.event?.title||entry.campaign?.title||entry.item.name)}</strong><span>${esc(deadline(entry))}</span><button type="button" data-pass-detail="${esc(entry.item.id)}">이벤트 자세히 보기 ↗</button></div></article>`).join('');
  const popup=new mapboxgl.Popup({anchor:'bottom',offset:28,maxWidth:'calc(100% - 24px)',className:'pass-map-place-popup',closeButton:true,closeOnClick:false,focusAfterOpen:false}).setLngLat([group.lng,group.lat]).setHTML(html).addTo(map);
  tourPopup=popup;map.easeTo?.({center:[group.lng,group.lat],offset:[0,70],duration:250});popup.on('close',()=>{if(tourPopup===popup)tourPopup=null;});
 });markers.push(new mapboxgl.Marker({element:pin}).setLngLat([group.lng,group.lat]).addTo(map));});
 places.forEach(rawPlace=>{const place=window.BUSAN_TOURISM_I18N.display(rawPlace),pin=document.createElement('button');pin.type='button';pin.className='pass-tour-pin'+(nearbyKind()==='food'?' pass-food-pin':'');pin.dataset.tourPin=place.id;pin.dataset.i18nPreserve=place.name;pin.innerHTML=nearbyMapIcon()+'<span class="pass-tour-pin-check" aria-hidden="true">✓</span>';pin.setAttribute('aria-label',place.name+' · '+(nearbyKind()==='food'?'맛집':'관광지')+' · 직선 약 '+tourDistance(place));pin.addEventListener('click',()=>{tourFocused=place.id;showTourPreview({reveal:true});});markers.push(new mapboxgl.Marker({element:pin,anchor:'center'}).setLngLat([place.lng,place.lat]).addTo(map));});
 document.querySelectorAll('[data-tour-pin],.pass-venue-category-pin').forEach(pin=>pin.setAttribute('role','button'));
 if(!same){const bounds=new mapboxgl.LngLatBounds();[...route.map(c=>c.item),...places].forEach(p=>bounds.extend([p.lng,p.lat]));map.fitBounds(bounds,{padding:{top:48,bottom:55,left:40,right:48},maxZoom:14,duration:0});}showTourPreview();
 }catch{dispose();host.textContent='지도를 불러오지 못했어요. 목록 보기에서 장소를 선택해주세요.';}}
 function foodHoursDetails(place){const h=place.hoursNormalized;if(!h||h.validationStatus!=='auto_validated')return '';return `<details class="pass-food-weekly"><summary>요일별 운영시간</summary><dl>${h.weekly.map(day=>`<div><dt>${day.dayName}</dt><dd>${day.state==='closed'?'정기휴무':day.state==='unknown'?'확인 필요':day.intervals.map(slot=>`${slot.open}–${slot.endDayOffset?'익일 ':''}${slot.close}${slot.lastOrder?' <small>주문 마감 '+slot.lastOrder+'</small>':''}`).join('<br>')}</dd></div>`).join('')}</dl><p>등록된 정규 운영시간 기준입니다. 임시휴무·공휴일은 매장에 확인해주세요.</p></details>`;}
 function optionalStep(step){
  const kind=step===3?'sights':'food',s=venueChoice(),chosen=s[kind]||[],places=nearbyList(kind),filtered=places,shown=filtered.slice(0,Math.max(kind==='food'?foodLimit:sightLimit,filtered.filter(place=>chosen.includes(place.id)).length)),remote=kind==='sights',message=remote?tourismMessage():foodMessage();
  return `<section class="pass-nearby"><div class="pass-section-head"><h3>STEP ${String((Number(selection().venueIndex)||0)*2+step).padStart(2,'0')} <span>${stepNames[step-1]}</span></h3>${nearbyViewTabs()}</div>${venueHeader()}${message||''}${!message&&places.length?tourMapMarkup():''}${!message&&remote&&tourism.partial?'<p class="pass-helper">일부 이벤트장 조회가 지연되어 불러온 결과부터 보여드려요.</p>':''}${!message&&places.length&&nearbyView()==='list'?shown.map(place=>window.BUSAN_PLACE_CARD.render(place,{selectable:true,selected:chosen.includes(place.id),saved:!!window.BUSAN_MY_LIBRARY?.hasPlace(place.id),extra:kind==='food'?`${place.businessStatus?`<small class="pass-food-business ${esc(place.businessStatus.state)}" title="${esc(place.businessStatus.notice)}">현재 기준 · ${esc(place.businessStatus.label)}</small>`:''}${foodHoursDetails(place)}`:''})).join(''):!message&&!places.length?`<div class="pass-nearby-empty">${icon(kind==='sights'?'home':'store')}<h4>${remote?'반경 3km 안의 관광지가 없어요':'반경 1.5km 안의 음식점이 없어요'}</h4><p>이번에는 건너뛰고 이벤트 중심의 계획을 저장할 수 있어요.</p></div>`:''}${!message&&places.length&&nearbyView()==='list'?`${!filtered.length?'<p class="my-library-empty">주변에 해당 종류의 맛집이 없어요. 다른 종류나 전체 보기를 선택해주세요.</p>':''}${filtered.length>shown.length?(remote?'<button class="food-more" data-tour-more>관광지 더 보기 +</button>':'<button class="food-more" data-food-more>맛집 더 보기 +</button>'):''}`:''}</section>`;
 }
 function savedAdditions(){const s=selection(),ids=[...(s.sights||[]),...(s.food||[])],places=[...savedSights(),...(s.foodPlaces||[])].filter(p=>ids.includes(p.id)&&nearbyList(p.kind).some(n=>n.id===p.id));return places.length?`<section class="pass-added-places"><h3>함께 들를 곳 <span>${places.length}</span></h3>${places.map(place=>`<article><small>${place.kind==='sights'?'주변 둘러보기':'맛집 더하기'} · ${(place.kind==='sights'?'부산 관광지':'<span translate="no">'+esc(place.category||'부산')+'</span>')}</small><strong translate="no">${esc(place.name)}</strong><p translate="no">${esc(place.address)}</p><a href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(place.name+' '+place.address)}" target="_blank" rel="noopener noreferrer">지도에서 보기 ↗</a></article>`).join('')}</section>`:'';}
 let milestoneOpen=false;
 function milestoneState(route,step,index,review,datesReady){
  const steps=[{label:'방문 일정',required:true},{label:'이벤트 선택',required:true}];
  route.forEach((venue,i)=>{const name=venue.event?.title||venue.campaign.title;steps.push({label:'주변 관광지',venue:name,venueNumber:i+1,optional:true},{label:'주변 맛집',venue:name,venueNumber:i+1,optional:true});});
  if(route.length)steps.push({label:'플랜 확인·저장',required:true});
  const current=review?steps.length:step===1?(datesReady?2:1):index*2+step;
  return {steps,current:Math.min(current,steps.length),total:steps.length,confirmed:route.length>0};
 }
 function milestone(route){
  const progress=milestoneState(venueAreas().map(area=>area.entries[0]),currentStep(),Number(selection().venueIndex)||0,selection().review,hasVisit()&&(plan.visitDatesSelected===true||!!plan.activeSavedId||(plan.visitDatesSelected==null&&selection().selected.length>0))),{steps,current,total,confirmed}=progress,active=steps[current-1],next=steps[current];
  const guidance=current===1?'도착일과 마지막 날을 선택해주세요.':current===2?'가고 싶은 이벤트를 선택하면 단계가 정해져요':active.optional?(active.label==='주변 관광지'?'이벤트 장소 근처에서 더 만나볼 부산의 관광지.':'이 이벤트 장소 주변에서 들를 맛집을 골라보세요.')+'<br>마음에 드는 곳만 선택하거나 건너뛰어도 좋아요.':'위 아래 버튼으로 방문 순서를 조정하고 저장하세요.';
  return `<section class="pass-milestone" aria-label="드롭 플랜 진행 단계"><div class="pass-milestone-top"><span class="pass-milestone-eyebrow">MY DROP PLAN</span><span class="pass-milestone-count">${confirmed?`<b>${String(current).padStart(2,'0')}</b> / ${String(total).padStart(2,'0')}`:'준비 단계'}</span></div><div class="pass-milestone-current"><span class="pass-milestone-number">${String(current).padStart(2,'0')}</span><div><strong>${esc(active.label)}</strong></div><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M5 12h14m-6-6 6 6-6 6"/></svg></div><div class="pass-milestone-track" role="progressbar" aria-label="플랜 구성 진행" aria-valuemin="1" aria-valuemax="${total}" aria-valuenow="${current}" aria-valuetext="${current}단계 · ${esc(active.label)}${confirmed?' / 전체 '+total+'단계':''}">${steps.map((_,i)=>`<span class="${i+1<current?'is-done':i+1===current?'is-current':''}"></span>`).join('')}</div><div class="pass-milestone-next">${guidance}</div><details class="pass-milestone-details" data-pass-milestone ${milestoneOpen?'open':''}><summary>전체 단계 보기<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg></summary><ol>${steps.map((item,i)=>`<li class="${i+1<current?'is-done':i+1===current?'is-current':''}" ${i+1===current?'aria-current="step"':''}><span class="pass-milestone-dot">${i+1<current?'✓':String(i+1).padStart(2,'0')}</span><div><strong>${esc(item.label)}${item.optional?'<span>선택</span>':''}</strong>${item.venue?`<small>이벤트장 ${item.venueNumber} · ${esc(item.venue)}</small>`:''}</div>${i+1===current?'<b>진행 중</b>':''}</li>`).join('')}</ol></details></section>`;
 }
 document.addEventListener('toggle',e=>{if(e.target.matches?.('[data-pass-milestone]'))milestoneOpen=e.target.open;},true);
 const view=()=>{
  ensureTripDates();if(!selection().venueFlowMigrated){const original=selection().venueIndex;for(let i=0;i<venueAreas().length;i++){selection().venueIndex=i;venueChoice();}selection().venueIndex=original;selection().venueFlowMigrated=true;syncVenuePlaces();}const {candidates,route}=data();selection().venueIndex=Math.min(Math.max(0,Number(selection().venueIndex)||0),Math.max(0,venueAreas().length-1));const step=currentStep(),complete=selection().completed&&route.length;
  const body=selection().review?review():step===1?settings()+(hasVisit()?(candidates.length?choices(candidates):`<section class="pass-empty"><h3>여행 기간에 열리는 이벤트가 없어요.</h3><p>다른 여행 기간을 선택해보세요.</p></section>`):`<section class="pass-empty">${routeIcon}<h3>여행 일정부터 정해볼까요?</h3><p>기간을 선택하면 열리는 이벤트를 모아드려요.</p></section>`):optionalStep(step);
  return `<div class="shopping-pass"><div class="pass-title"><h2>드롭 플랜</h2></div>${milestone(route)}${body}</div>`;
 };
 let dockObserver=null,lastGaStage=null;
 function syncDockSpace(){if(state.screen!=='dropplan')return;const height=document.querySelector('#detailActions')?.getBoundingClientRect?.().height;if(height>0)document.querySelector('#phone')?.style?.setProperty('--pass-dock-height',Math.ceil(height)+'px');}
 window.addEventListener('resize',syncDockSpace);
 function bind(){
  if(state.screen!=='dropplan'){lastGaStage=null;dockObserver?.disconnect();dockObserver=null;return;}
  const {candidates,route}=data(),pending=candidates.filter(c=>c.selected&&(!c.item||c.status.blocked)).length,ready=selection().ready&&route.length,next=route.findIndex(c=>!selection().done?.includes(c.campaign.id));
  const step=currentStep(),complete=selection().completed&&route.length;
  const index=Number(selection().venueIndex)||0,last=index>=venueAreas().length-1;
  const count=step===1?route.length:(venueChoice()[step===3?'sights':'food']||[]).length,reviewing=selection().review;
  if(!demo&&window.BUSAN_GA4?.allowed()){
   const stage=reviewing?'review':step===4?'food':step===3?'sights':hasVisit()?'events':'dates';
   const stageKey=stage+':'+(step>1&&!reviewing?index:'');
   if(stageKey!==lastGaStage){
    window.BUSAN_GA4.track('plan_stage_viewed',{stage,venue_index:step>1&&!reviewing?index:undefined,editing_existing:!!plan.activeSavedId});
    lastGaStage=stageKey;
   }
  }else lastGaStage=null;
  const nextLabel=reviewing?'플랜 저장':step===1?'첫 이벤트 장소 주변 둘러보기':selection().returnToReview?'변경 완료':step===3?'음식점 추천받기':last?'전체 플랜 확인':'다음 권역 둘러보기';
  document.querySelector('#detailActions').innerHTML=`<div class="pass-step-footer pass-action-dock"><div class="pass-dock-heading"><strong>${reviewing?'이벤트장별 플랜 확인':step===1?'이벤트 선택':`방문 권역 ${index+1} / ${venueAreas().length} · ${step===3?'관광지':'맛집'}`}</strong><span class="pass-selection-count ${count?'has-selection':''}">${reviewing?route.length+'개 이벤트장':`<b>${count}</b><span>곳 선택</span>`}</span></div><div class="pass-dock-actions">${reviewing||step>1?`<button class="pass-dock-back" ${reviewing?'data-review-back':'data-venue-back'}>이전</button>`:''}<button class="pass-dock-next" ${reviewing?'data-review-save':'data-pass-next'} ${!reviewing&&(!route.length||pending)?'disabled':''}><span>${nextLabel}</span><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M5 12h14m-6-6 6 6-6 6"/></svg></button></div>${!reviewing&&step>1?`<div class="pass-dock-help"><button class="pass-dock-skip" data-pass-skip="${step===3?'sights':'food'}">건너뛰기 <span aria-hidden="true">→</span></button></div>`:''}${reviewing?dateNotice():''}</div>`;
  syncDockSpace();
  if(typeof ResizeObserver!=='undefined'&&!dockObserver){dockObserver=new ResizeObserver(syncDockSpace);dockObserver.observe(document.querySelector('#detailActions'));}
  if(step===3&&!selection().review){loadTourism();initTourMap(activeArea().entries);}if(step===4&&!selection().review){loadFood();initTourMap(activeArea().entries);}
  const host=document.querySelector('#shoppingPassMap');if(!host)return;
  if(typeof mapboxgl==='undefined'){host.textContent='지도를 불러오지 못했어요. 아래 길찾기를 이용해주세요.';return;}
  try{
   mapboxgl.accessToken=window.BUSAN_MAPBOX_CONFIG.token;
   map=new mapboxgl.Map({container:host,style:window.BUSAN_BASEMAP_STYLE||window.BUSAN_MAPBOX_CONFIG.style,center:[route[0].item.lng,route[0].item.lat],zoom:11,cooperativeGestures:true,performanceMetricsCollection:false,attributionControl:false});
   window.BUSAN_STYLE_MAP?.(map);map.addControl(new mapboxgl.AttributionControl({compact:true}),'bottom-right');
   const points=route.map(c=>[c.item.lng,c.item.lat]).filter((point,i,all)=>i===0||point[0]!==all[i-1][0]||point[1]!==all[i-1][1]);if(origin())points.unshift([origin().lng,origin().lat]);
   const current=map;map.on('load',()=>{if(map!==current)return;if(points.length>1){map.addSource('pass-order',{type:'geojson',data:{type:'FeatureCollection',features:[...new Set(route.map(c=>c.visitDate))].map(date=>route.filter(c=>c.visitDate===date).map(c=>[c.item.lng,c.item.lat])).filter(coordinates=>coordinates.length>1).map(coordinates=>({type:'Feature',geometry:{type:'LineString',coordinates}}))}});map.addLayer({id:'pass-order',type:'line',source:'pass-order',paint:{'line-color':'#455465','line-width':3,'line-dasharray':[2,2]}});const bounds=new mapboxgl.LngLatBounds();points.forEach(p=>bounds.extend(p));map.fitBounds(bounds,{padding:45,maxZoom:14,duration:0});}});
   map.on('error',()=>{host.dataset.error='true';});
   if(origin()){const pin=document.createElement('div');pin.className='pass-map-origin';pin.textContent='출발';pin.setAttribute('role','img');pin.setAttribute('aria-label',plan.origin+' 출발 권역');markers.push(new mapboxgl.Marker({element:pin}).setLngLat([origin().lng,origin().lat]).addTo(map));}
   model.coordinateGroups(route).forEach(group=>{
    const multi=group.entries.length>1,pin=document.createElement('button');pin.className='pass-map-pin'+(multi?' pass-map-pin-group':'');pin.type='button';pin.dataset.passMapGroup=group.key;
    const categories=[...new Set(group.entries.map(({entry})=>window.BUSAN_EVENT_MAP_CATEGORY(entry)))];
    pin.innerHTML=`<span class="map-category-symbols">${window.BUSAN_PLACE_CARD.mapIcon('event')}</span><b class="map-category-order">${group.entries.map(({number})=>number).join('·')}</b>`;
    pin.setAttribute('aria-label',multi?`방문 순서 ${group.entries.map(e=>e.number).join(', ')} · 같은 장소의 이벤트 ${group.entries.length}개`:`${group.entries[0].number}. ${group.entries[0].entry.item.name} 이벤트 정보`);
    if(multi){pin.setAttribute('aria-expanded','false');pin.addEventListener('click',()=>{
     const panel=document.querySelector('.pass-map-group-panel'),wasOpen=pin.getAttribute('aria-expanded')==='true';document.querySelectorAll('[data-pass-map-group]').forEach(button=>button.setAttribute('aria-expanded','false'));
     if(wasOpen){panel.hidden=true;return;}pin.setAttribute('aria-expanded','true');
     panel.innerHTML=`<div class="pass-map-group-heading"><div><h4>같은 장소의 이벤트 <b>${group.entries.length}</b></h4></div><button data-pass-group-close aria-label="이벤트 목록 닫기">×</button></div>${group.entries.map(({entry,number})=>`<button class="pass-map-group-event" data-pass-detail="${entry.item.id}"><span class="pass-group-number">${number}</span><span><strong>${esc(entry.event.title||entry.campaign.title||entry.item.name)}</strong><small>${esc(entry.item.address)}</small></span><em>자세히 보기 ↗</em></button>`).join('')}`;panel.hidden=false;
    });}else pin.addEventListener('click',()=>window.BUSAN_OPEN_EVENT_DETAIL(group.entries[0].entry.item));
    markers.push(new mapboxgl.Marker({element:pin}).setLngLat([group.lng,group.lat]).addTo(map));
   });

  }catch{dispose();host.textContent='지도를 불러오지 못했어요. 아래 길찾기를 이용해주세요.';}
 }
 document.addEventListener('keydown',e=>{if(e.key==='Escape'){document.querySelectorAll('.pass-branch-picker[open]').forEach(picker=>{picker.removeAttribute('open');picker.querySelector('summary')?.focus({preventScroll:true});});}});
 window.addEventListener('busan-account-deleted',e=>{if(e.detail?.id===draftOwner){resetDraft();}});
 window.BUSAN_SHOPPING_PASS={switchAccount:owner=>{if(owner===draftOwner)return;persistPass();draftOwner=owner;let cached=null;try{cached=JSON.parse(localStorage.getItem(owner?'busan-shopping-pass:'+owner:'busan-shopping-pass')||'null');}catch{}resetDraft();if(cached){plan=cached;state.visitStart=cached._accountTrip?.start||'';state.visitEnd=cached._accountTrip?.end||'';}else{state.visitStart='';state.visitEnd='';}persist();persistPass();},view,discardSaved:id=>{if(plan.activeSavedId===id)resetDraft();},editSaved:entry=>{plan={days:{},origin:'',mode:'transit',visitDatesSelected:true,activeSavedId:entry.id,savedRoute:JSON.parse(JSON.stringify(entry.routeSnapshot)),tripSelection:{...JSON.parse(JSON.stringify(entry.selection)),completed:false,review:false,ready:false,step:1}};state.visitStart=entry.start;state.visitEnd=entry.end;state.tripConfigured=true;persist();persistPass();nav('dropplan');},newPlan:()=>{resetDraft();ensureAnalyticsDraft();const dates=window.BUSAN_MY_LIBRARY_MODEL.normalizeDates(state.visitStart,state.visitEnd,today());state.visitStart=dates.start;state.visitEnd=dates.end;persist();persistPass();nav('dropplan');}};screens.dropplan='드롭 플랜';specs.dropplan=['여행 기간에 맞춰 만드는 드롭 플랜','여행 기간의 전체 이벤트에서 방문할 이벤트·지점을 선택합니다.',['방문 일정|도착일·마지막 날|여행 기간과 겹치는 확정 이벤트 전체 표시','주변 추천|이벤트장별 관광지 → 맛집|각 단계에서 선택하거나 건너뛰기','이동|번호 지도·구간별 길찾기|Google 지도 길찾기 연결']];
 const originalRender=render;render=()=>{dispose();originalRender();bind();};
 // Migrate old completed drafts before clearing the editor; never discard an unsaved plan on failure.
 if(selection().completed&&data().route.length){try{const exists=window.BUSAN_MY_LIBRARY.get().plans.some(entry=>entry.id===plan.activeSavedId);if(!exists)archivePlan(data().route);resetDraft();}catch{}}
 // This explicit entry point seeds bookmarks before the app's navigation handler renders.
 // Ordinary tab navigation must not reselect events the user has manually unchecked.
 function selectSavedEvents(chosenIds){
  if(selection().completed||plan.activeSavedId)resetDraft();
  demo=false;ensureTripDates();
  const saved=(social().saved||[]).filter(entry=>chosenIds.includes(entry.eventId)),candidates=new Map(rawData().candidates.map(c=>[c.campaign.id,c])),s=selection();
  const ids=[];s.branches=s.branches||{};
  for(const entry of saved){
   const candidate=candidates.get(entry.eventId);if(!candidate)continue;
   ids.push(entry.eventId);
   const current=candidate.branches.some(branch=>branch.id===s.branches[entry.eventId]);
   const bookmarked=candidate.branches.find(branch=>branch.id===entry.storeId);
   if(!current&&bookmarked)s.branches[entry.eventId]=bookmarked.id;
  }
  s.selected=[...new Set(ids)];
  s.order=[...new Set(ids)];
  s.step=1;s.review=false;s.completed=false;s.ready=false;s.returnToReview=false;
  ensureAnalyticsDraft();persistPass();
 }
 let savedPickerFocus=null;
 function closeSavedPicker(){document.querySelector('.saved-plan-picker-overlay')?.remove();savedPickerFocus?.focus?.({preventScroll:true});}
 function openSavedPicker(){
  savedPickerFocus=document.activeElement;
  const entries=[...new Map((social().saved||[]).map(entry=>[entry.eventId,entry])).values()];
  const html=entries.map(entry=>{const event=window.BUSAN_EVENT_CATALOG.find(event=>event.id===entry.eventId);return event?`<label class="saved-plan-picker-row"><img src="assets/banners/home-20261105/${esc(event.image)}" alt="" width="64" height="80"><span><strong>${esc(event.title)}</strong><small>${esc(event.start?.replaceAll('-','.')||'일정 확인 중')}${event.end?' – '+esc(event.end.replaceAll('-','.')):''}</small></span><input type="checkbox" data-saved-picker-id="${esc(event.id)}" checked aria-label="${esc(event.title)} 플랜에 포함"></label>`:'';}).join('');
  document.querySelector('#modal').innerHTML=`<div class="overlay saved-plan-picker-overlay"><section class="sheet saved-plan-picker" role="dialog" aria-modal="true" aria-labelledby="savedPlanPickerTitle"><header><h3 id="savedPlanPickerTitle">플랜에 넣을 이벤트</h3><button data-saved-picker-close aria-label="닫기">×</button></header><p>이번 여행에 갈 이벤트만 체크해주세요.<br>체크를 해제해도 저장 목록에는 남아 있어요.</p><div class="saved-plan-picker-list">${html}</div><footer><button data-saved-picker-start>선택한 ${entries.length}개로 플랜 만들기</button></footer></section></div>`;
  document.querySelector('[data-saved-picker-close]')?.focus();
 }
 document.addEventListener('change',e=>{if(!e.target.matches('[data-saved-picker-id]'))return;const count=document.querySelectorAll('[data-saved-picker-id]:checked').length,button=document.querySelector('[data-saved-picker-start]');button.disabled=!count;button.textContent=`선택한 ${count}개로 플랜 만들기`;});
 document.addEventListener('keydown',e=>{const dialog=document.querySelector('.saved-plan-picker');if(!dialog)return;if(e.key==='Escape'){closeSavedPicker();return;}if(e.key==='Tab'){const controls=[...dialog.querySelectorAll('button:not(:disabled),input')],first=controls[0],last=controls.at(-1);if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus();}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus();}}},true);
 document.addEventListener('click',e=>{
  if(e.target.closest('[data-pass-from-saved]')){e.preventDefault();e.stopImmediatePropagation();openSavedPicker();}
  else if(e.target.closest('[data-saved-picker-close]')){closeSavedPicker();}
  else if(e.target.closest('[data-saved-picker-start]')){const ids=[...document.querySelectorAll('[data-saved-picker-id]:checked')].map(input=>input.dataset.savedPickerId);if(!ids.length)return;closeSavedPicker();selectSavedEvents(ids);nav('dropplan');}
  else if(e.target.closest('[data-nav="dropplan"]')&&selection().completed)resetDraft();
 },true);
 window.addEventListener('busan-saves-updated',()=>{if(state.screen==='dropplan'&&!demo&&!document.querySelector('.event-detail-dialog'))update(false);});
 window.addEventListener('busan-event-detail-closed',()=>{if(state.screen==='dropplan')update(false);});

 document.addEventListener('change',e=>{const el=e.target;if(el.matches('[data-food-date]')){if(el.value>=state.visitStart&&el.value<=state.visitEnd){selection().foodCheckDate=el.value;update();}}if(el.matches('[data-review-date]')){if(el.value>=state.visitStart&&el.value<=state.visitEnd){const s=selection();s.placeDates={...s.placeDates,[el.dataset.reviewDate]:el.value};update();}}});
 document.addEventListener('click',e=>{
  const button=e.target.closest('[data-review-place-remove]');if(!button||state.screen!=='dropplan'||!selection().review)return;
  const s=selection(),group=s.venueChoices?.[button.dataset.venueId],row=fullItinerary().find(row=>row.id===button.dataset.reviewPlaceRemove&&row.eventId===button.dataset.venueId);if(!group||!row||row.kind==='event')return;
  const kind=row.kind==='food'?'food':'sights',field=kind==='food'?'foodPlaces':'sightPlaces',place=group[field]?.find(p=>p.id===row.placeId);if(!place)return;
  group[kind]=(group[kind]||[]).filter(id=>id!==place.id);group[field]=group[field].filter(p=>p.id!==place.id);s.venueOrders=s.venueOrders||{};s.venueOrders[button.dataset.venueId]=(s.venueOrders?.[button.dataset.venueId]||[]).filter(id=>id!==row.id);s.completed=false;syncVenuePlaces();update();toast('일정에서 장소를 뺐어요. 이전 버튼에서 다시 추가할 수 있어요.');
 });
 window.addEventListener('busan-remove-plan-area',event=>{if(state.screen!=='dropplan')return;const ids=new Set(event.detail.ids),s=selection();for(const field of ['selected','order','done'])s[field]=(s[field]||[]).filter(id=>!ids.has(id));for(const field of ['venueChoices','venueOrders','branches'])for(const id of ids)if(s[field])delete s[field][id];s.completed=false;s.venueIndex=0;syncVenuePlaces();if(!data().route.length){s.review=false;s.step=1;s.ready=false;}update();toast('권역 플랜을 삭제했어요.');});
 let recommendationTimer=null;
 function showCompletionRecommendation(){
  const s=selection();if(plan.activeSavedId||s.completionRecommendationShown)return;s.completionRecommendationShown=true;persistPass();
  const today=window.BUSAN_EVENT_WINDOW.koreaToday(),selected=new Set(s.selected||[]),route=data().route;
  const candidates=window.BUSAN_EVENT_CATALOG.filter(c=>!selected.has(c.id)&&c.isActive!==false&&c.scheduleStatus==='confirmed'&&c.start&&c.end>=today&&(!hasVisit()||(c.start<=state.visitEnd&&c.end>=state.visitStart))&&window.BUSAN_STORE_LOCATIONS.some(item=>item.brand===c.brand));
  const nearest=c=>Math.min(...window.BUSAN_STORE_LOCATIONS.filter(item=>item.brand===c.brand).flatMap(item=>route.map(venue=>window.BUSAN_MY_LIBRARY_MODEL.stopDistance(item,venue.item)??Infinity)));
  candidates.sort((a,b)=>nearest(a)-nearest(b)||a.start.localeCompare(b.start));const campaign=candidates[0];if(!campaign)return;
  const modal=document.querySelector('#modal');if(!modal)return;clearTimeout(recommendationTimer);
  modal.innerHTML=`<div class="overlay pass-completion-overlay"><section class="pass-completion-dialog" role="dialog" aria-modal="true" aria-labelledby="passCompletionTitle"><div class="pass-completion-heading"><span>BUSAN DROP PICK</span><button type="button" data-completion-close aria-label="닫기">닫기</button></div><h3 id="passCompletionTitle">최적의 동선으로 설계하고 있어요.</h3><p>여행 중 이런 이벤트도 만나보세요.</p><button type="button" class="pass-completion-event" data-completion-event="${esc(campaign.id)}"><img src="assets/banners/home-20261105/${esc(campaign.image)}" alt=""><span><small>추천 이벤트</small><strong>${esc(campaign.title)}</strong><span>${esc(campaign.start.replaceAll('-','.'))} – ${esc(campaign.end.replaceAll('-','.'))}</span></span></button><div class="pass-completion-progress" aria-hidden="true"><span></span></div><p class="pass-completion-note">3초 후 내 플랜으로 이동해요.</p></section></div>`;
  const finish=()=>{clearTimeout(recommendationTimer);recommendationTimer=null;modal.querySelector('.pass-completion-overlay')?.remove();document.querySelector('[data-review-save]')?.focus({preventScroll:true});};
  modal.querySelector('[data-completion-close]').addEventListener('click',finish);
  modal.querySelector('[data-completion-event]').addEventListener('click',()=>{finish();const item=window.BUSAN_STORE_LOCATIONS.find(item=>item.brand===campaign.brand);if(item)window.BUSAN_OPEN_EVENT_DETAIL(item,campaign.id);});
  const dialog=modal.querySelector('.pass-completion-dialog');dialog.addEventListener('keydown',event=>{if(event.key==='Escape'){event.preventDefault();finish();}if(event.key==='Tab'){const buttons=dialog.querySelectorAll('button'),first=buttons[0],last=buttons[buttons.length-1];if(event.shiftKey&&document.activeElement===first){event.preventDefault();last.focus();}else if(!event.shiftKey&&document.activeElement===last){event.preventDefault();first.focus();}}});
  modal.querySelector('[data-completion-close]').focus({preventScroll:true});recommendationTimer=setTimeout(finish,3000);
 }
 let pendingVenueRemoval=null,venueRemovalFocus=null;
 function closeVenueRemoval(){pendingVenueRemoval=null;document.querySelector('#modal').innerHTML='';venueRemovalFocus?.isConnected&&venueRemovalFocus.focus({preventScroll:true});venueRemovalFocus=null;}
 document.addEventListener('keydown',e=>{if(!pendingVenueRemoval)return;if(e.key==='Escape'){e.preventDefault();closeVenueRemoval();}else if(e.key==='Tab'){const dialog=document.querySelector('[data-pass-venue-dialog]'),buttons=dialog?.querySelectorAll('button');if(!buttons?.length)return;const first=buttons[0],last=buttons[buttons.length-1];if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus();}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus();}}});
 document.addEventListener('click',e=>{
  if(e.target.closest('[data-pass-venue-remove-cancel]')||e.target.classList?.contains('pass-venue-remove-overlay')){if(pendingVenueRemoval)closeVenueRemoval();return;}
  const confirm=e.target.closest('[data-pass-venue-remove-confirm]'),button=e.target.closest('[data-venue-remove]');if(!confirm&&!button)return;
  if(state.screen!=='dropplan'||!selection().review)return;
  if(button){const venue=data().route.find(venue=>venue.campaign.id===button.dataset.venueRemove);if(!venue)return;pendingVenueRemoval=venue.campaign.id;venueRemovalFocus=button;
   document.querySelector('#modal').innerHTML=`<div class="overlay library-delete-overlay pass-venue-remove-overlay"><section class="sheet library-delete-dialog" role="dialog" aria-modal="true" aria-labelledby="passVenueRemoveTitle" aria-describedby="passVenueRemoveDescription" data-pass-venue-dialog><h3 id="passVenueRemoveTitle">이벤트 일정 삭제</h3><p class="delete-plan-title">${esc(venue.event.title||venue.campaign.title)}</p><p id="passVenueRemoveDescription">이 이벤트와 주변 플랜을 정말 삭제하시겠습니까?</p><div class="library-delete-actions"><button type="button" data-pass-venue-remove-cancel>취소</button><button type="button" data-pass-venue-remove-confirm>삭제하기</button></div></section></div>`;
   document.querySelector('[data-pass-venue-remove-cancel]')?.focus({preventScroll:true});return;
  }
  const id=pendingVenueRemoval;if(!id||!data().route.some(venue=>venue.campaign.id===id))return;
  const s=selection();closeVenueRemoval();s.selected=(s.selected||[]).filter(value=>value!==id);s.order=(s.order||[]).filter(value=>value!==id);s.done=(s.done||[]).filter(value=>value!==id);
  if(s.venueChoices)delete s.venueChoices[id];if(s.venueOrders)delete s.venueOrders[id];if(s.branches)delete s.branches[id];
  s.completed=false;syncVenuePlaces();const remaining=venueAreas().length;s.venueIndex=Math.max(0,Math.min(s.venueIndex||0,remaining-1));if(!remaining){s.review=false;s.step=1;s.ready=false;}
  update();
 });
 document.addEventListener('click',e=>{
  const button=e.target.closest('[data-venue-group-move]');if(!button||state.screen!=='dropplan'||!selection().review||!plan.activeSavedId||button.disabled)return;
  const direction=button.dataset.venueGroupMove;if(!['up','down'].includes(direction))return;
  const route=data().route,order=route.map(venue=>venue.campaign.id),index=order.indexOf(button.dataset.venueId),target=index+(direction==='up'?-1:1);
  if(index<0||target<0||target>=order.length)return;
  const motion=window.BUSAN_MY_LIBRARY.captureOrderMotion?.('[data-venue-group]','venueGroup',button),activeId=activeVenue()?.campaign.id;[order[index],order[target]]=[order[target],order[index]];
  const s=selection();s.order=order;s.venueIndex=Math.max(0,venueAreas().findIndex(area=>area.entries.some(c=>c.campaign.id===activeId)));s.completed=false;update();
  const moved=[...document.querySelectorAll('[data-venue-group-move]')].find(node=>node.dataset.venueId===button.dataset.venueId&&node.dataset.venueGroupMove===direction);
  if(motion)window.BUSAN_MY_LIBRARY.finishOrderMotion(motion);else moved?.focus({preventScroll:true});
 });
 function animateVenueSwap(positions,movedId){
  if(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches)return;
  document.querySelectorAll('.venue-stop-card').forEach(node=>{
   const previous=positions.get(node.dataset.mapStop);if(previous===undefined)return;
   const delta=previous-node.getBoundingClientRect().top;if(Math.abs(delta)<1)return;
   node.animate?.([{transform:`translateY(${delta}px)`,backgroundColor:node.dataset.mapStop===movedId?'#FFD628':'#f3f4f6',boxShadow:'0 6px 18px #00000018'},{transform:'translateY(0)',backgroundColor:'#ffffff00',boxShadow:'0 0 0 #0000'}],{duration:480,easing:'cubic-bezier(.22,1,.36,1)'});
  });
 }
 document.addEventListener('click',e=>{
  const button=e.target.closest('[data-venue-stop-move]');if(!button||state.screen!=='dropplan'||!selection().review||button.disabled)return;
  const motion=window.BUSAN_MY_LIBRARY.captureOrderMotion?.('[data-map-stop]','mapStop',button);
  const positions=new Map([...document.querySelectorAll('.venue-stop-card')].map(node=>[node.dataset.mapStop,node.getBoundingClientRect().top]));
  const s=selection(),places=chosenPlaces();s.venueOrders=window.BUSAN_MY_LIBRARY_MODEL.moveVenueStop(data().route,places,s.venueOrders,button.dataset.venueId,button.dataset.stopId,button.dataset.venueStopMove);s.completed=false;update();if(motion)window.BUSAN_MY_LIBRARY.finishOrderMotion(motion);else animateVenueSwap(positions,button.dataset.stopId);
  const moved=[...document.querySelectorAll('[data-venue-stop-move]')].find(node=>node.dataset.stopId===button.dataset.stopId&&node.dataset.venueStopMove===button.dataset.venueStopMove);
  moved?.focus({preventScroll:true});
 });
 document.addEventListener('click',e=>{if(state.screen!=='dropplan')return;const el=e.target.closest('[data-review-back],[data-review-save],[data-review-move],[data-food-more],[data-tour-more]');if(!el)return;const s=selection();if(el.hasAttribute('data-tour-more')){sightLimit+=10;update();return;}if(el.hasAttribute('data-food-more')){foodLimit+=10;update();return;}if(el.hasAttribute('data-review-back')){s.review=false;s.step=4;changeVenue(venueAreas().length-1);update();return;}if(el.dataset.reviewMove){const rows=fullItinerary(),[index,direction]=el.dataset.reviewMove.split(':'),i=Number(index),j=i+(direction==='up'?-1:1);if(!rows[j]||rows[i].date!==rows[j].date)return;const positions=new Map(Array.from(document.querySelectorAll('[data-review-stop]'),node=>[node.dataset.reviewStop,node.getBoundingClientRect().top]));[rows[i],rows[j]]=[rows[j],rows[i]];s.itineraryOrder=rows.map(row=>row.id);update();if(!window.matchMedia('(prefers-reduced-motion: reduce)').matches)document.querySelectorAll('[data-review-stop]').forEach(node=>{const delta=(positions.get(node.dataset.reviewStop)??node.getBoundingClientRect().top)-node.getBoundingClientRect().top;if(delta)node.animate([{transform:`translateY(${delta}px)`},{transform:'translateY(0)'}],{duration:480,easing:'cubic-bezier(.22,1,.36,1)'});});return;}if(el.hasAttribute('data-review-save')){const route=data().route;s.completed=true;s.savedAt=new Date().toISOString();let entry;try{entry=archivePlan(route);}catch{s.completed=false;toast('저장 공간이 부족해 플랜을 저장하지 못했어요.');update();return;}resetDraft();window.BUSAN_MY_LIBRARY.showSaved(entry.id);toast('드롭 플랜을 저장했어요.');}});
 document.addEventListener('change',e=>{
  if(state.screen!=='dropplan')return;const el=e.target,s=selection();
  if(el.matches('[data-pass-nearby]')){const group=venueChoice(),kind=el.dataset.kind;if(!['sights','food'].includes(kind)||!nearbyList(kind).some(p=>p.id===el.dataset.passNearby))return;group[kind]=(group[kind]||[]).filter(id=>id!==el.dataset.passNearby);if(el.checked)group[kind].push(el.dataset.passNearby);group[kind==='sights'?'sightPlaces':'foodPlaces']=nearbyList(kind).filter(p=>group[kind].includes(p.id));syncVenuePlaces();s.completed=false;update();return;}
  if(el.matches('[data-pass-trip-start],[data-pass-trip-end]')){if(el.value&&(!validVisitDate(el.value)||el.value<today())){toast('오늘부터 날짜를 선택할 수 있어요.');update();return;}if(el.hasAttribute('data-pass-trip-start')){state.visitStart=el.value;if(state.visitEnd&&state.visitEnd<el.value)state.visitEnd='';}else{if(el.value&&state.visitStart&&el.value<state.visitStart){toast('마지막 날은 도착일 이후여야 해요.');return;}state.visitEnd=el.value;}state.tripConfigured=hasVisit();plan.visitDatesSelected=hasVisit();s.ready=false;s.step=1;s.completed=false;persist();update();return;}
  if(el.matches('[data-pass-visit-date]')){if(!validVisitDate(el.value)||el.value<today()||el.value<state.visitStart||el.value>state.visitEnd){toast('여행 기간 안의 날짜를 선택해주세요.');return;}s.visitDates=s.visitDates||{};s.visitDates[el.dataset.passVisitDate]=el.value;s.ready=false;s.step=1;s.completed=false;}
  else if(el.matches('[data-pass-date]')){if(!el.value||el.value<(state.visitStart||today())||(state.visitEnd&&el.value>state.visitEnd)){toast('여행 기간 안의 날짜를 선택해주세요.');return;}plan.day=el.value;}
  else if(el.matches('[data-pass-choose]')){s.selected=s.selected||[];s.selected=s.selected.filter(id=>id!==el.dataset.passChoose);if(el.checked)s.selected.push(el.dataset.passChoose);s.ready=false;s.step=1;s.completed=false;}
  else if(el.matches('[data-pass-branch]')){s.branches=s.branches||{};s.branches[el.dataset.passBranch]=el.value;s.ready=false;s.step=1;s.completed=false;}
  else return;update();
 });
 document.addEventListener('click',e=>{
  const foodCategory=e.target.closest('[data-pass-food-category]');if(foodCategory&&state.screen==='dropplan'){const value=foodCategory.dataset.passFoodCategory;if(value!=='all'&&!foodCategories.some(([key])=>key===value))return;foodGroup=value;foodLimit=10;tourFocused=null;update();return;}
  const placeDetail=e.target.closest('[data-pass-place-detail]');if(placeDetail&&state.screen==='dropplan'){const kind=placeDetail.dataset.kind;if(!['sights','food'].includes(kind))return;const place=nearbyList(kind).find(p=>p.id===placeDetail.dataset.passPlaceDetail);if(place){const venue=activeVenue();window.BUSAN_OPEN_PLACE_DETAIL(place,{selected:(venueChoice()[kind]||[]).includes(place.id),onAdd:()=>{
   const current=activeVenue();if(state.screen!=='dropplan'||current?.campaign.id!==venue.campaign.id||current?.item.id!==venue.item.id)return false;
   const group=venueChoice();group[kind]=[...new Set([...(group[kind]||[]),place.id])];group[kind==='food'?'foodPlaces':'sightPlaces']=nearbyList(kind).filter(p=>group[kind].includes(p.id));syncVenuePlaces();selection().completed=false;persistPass();toast('플랜에 추가했어요.');return true;
  }});}return;}
  const placeSave=e.target.closest('[data-pass-place-save]');if(placeSave&&state.screen==='dropplan'){const place=[...nearbyList('sights'),...nearbyList('food')].find(p=>p.id===placeSave.dataset.passPlaceSave);if(!place)return;try{window.BUSAN_MY_LIBRARY.togglePlace(place);}catch{toast('플레이스를 저장하지 못했어요. 저장 공간을 확인해주세요.');return;}const on=window.BUSAN_MY_LIBRARY.hasPlace(place.id);document.querySelectorAll('[data-pass-place-save]').forEach(button=>{if(button.dataset.passPlaceSave===place.id){button.setAttribute('aria-pressed',String(on));if(!button.classList.contains('place-card-heart'))button.textContent=on?'✓ 저장됨':'플레이스 저장 +';button.dataset.i18nPreserve=window.BUSAN_TOURISM_I18N.display(place).name;button.setAttribute('aria-label',button.dataset.i18nPreserve+' '+(on?'관심 저장 해제':'플레이스 저장'));}});toast(on?'플레이스를 마이에 저장했어요.':'플레이스 저장을 해제했어요.');return;}
  const tourControl=e.target.closest('[data-tour-view],[data-tour-close],[data-tour-add]');if(tourControl&&state.screen==='dropplan'){
   if(tourControl.dataset.tourView){if(nearbyKind()==='food')foodView=tourControl.dataset.tourView;else tourView=tourControl.dataset.tourView;tourFocused=null;update();}
   else if(tourControl.hasAttribute('data-tour-close')){tourFocused=null;showTourPreview();}
   else {const s=venueChoice(),id=tourControl.dataset.tourAdd,kind=nearbyKind();if(!mapPlaces().some(p=>p.id===id))return;s[kind]=s[kind]||[];s[kind]=s[kind].includes(id)?s[kind].filter(x=>x!==id):[...s[kind],id];s[kind==='food'?'foodPlaces':'sightPlaces']=nearbyList(kind).filter(p=>s[kind].includes(p.id));syncVenuePlaces();selection().completed=false;persistPass();showTourPreview();const count=document.querySelector('.pass-selection-count b');if(count){count.textContent=s[kind].length;count.closest('.pass-selection-count').classList.toggle('has-selection',s[kind].length>0);}}
   return;
  }
  if(e.target.closest('[data-pass-food-retry]')){loadFood(true);update();return;}
  if(e.target.closest('[data-pass-tour-retry]')){loadTourism(true);update();return;}
  const zoom=e.target.closest('[data-pass-zoom]');if(zoom){if(zoom.dataset.passZoom==='in')map?.zoomIn({duration:250});else map?.zoomOut({duration:250});return;}
  if(e.target.closest('[data-pass-group-close]')){document.querySelector('.pass-map-group-panel').hidden=true;document.querySelectorAll('[data-pass-map-group]').forEach(pin=>pin.setAttribute('aria-expanded','false'));return;}
  const flow=e.target.closest('[data-pass-go],[data-pass-next],[data-pass-skip],[data-pass-confirm],[data-venue-back],[data-venue-edit]');
  if(flow){ensureAnalyticsDraft();const s=selection(),{route,candidates}=data(),step=currentStep(),index=Number(s.venueIndex)||0,wasReview=!!s.review,wasEditing=!!s.returnToReview;
   if(flow.dataset.venueEdit!==undefined){s.review=false;s.returnToReview=true;s.step=flow.dataset.venueEditKind==='food'?4:3;changeVenue(venueAreas().findIndex(area=>area.entries.some(c=>c.campaign.id===route[Number(flow.dataset.venueEdit)]?.campaign.id)));}
   else if(flow.hasAttribute('data-venue-back')){if(s.returnToReview){s.returnToReview=false;s.review=true;}else if(step===4)s.step=3;else if(index>0){changeVenue(index-1);s.step=4;}else s.step=1;}
   else if(flow.dataset.passGo){s.step=Number(flow.dataset.passGo);s.review=false;}
   else {if(!route.length||candidates.some(c=>c.selected&&(!c.item||c.status.blocked))){toast('방문할 이벤트와 지점을 확인해주세요.');return;}if(step===1){s.returnToReview=false;changeVenue(0);s.step=3;}else{const group=venueChoice();if(flow.dataset.passSkip){const kind=flow.dataset.passSkip;group[kind]=[];group[kind==='sights'?'sightPlaces':'foodPlaces']=[];syncVenuePlaces();}if(s.returnToReview){s.returnToReview=false;s.review=true;}else if(step===3)s.step=4;else if(index<venueAreas().length-1){changeVenue(index+1);s.step=3;}else{s.itineraryOrder=window.BUSAN_MY_LIBRARY_MODEL.optimizeRoute(window.BUSAN_MY_LIBRARY_MODEL.venueItinerary(data().route,chosenPlaces(),s.venueOrders));s.review=true;s.venueFlowMigrated=true;}}s.ready=true;}
   if(flow.hasAttribute('data-pass-next')||flow.hasAttribute('data-pass-skip'))window.BUSAN_ANALYTICS?.track('plan_step_completed',{draft_id:plan.analyticsDraftId,step,venue_index:index,skipped:flow.hasAttribute('data-pass-skip')});update();document.querySelector('#viewport').scrollTop=0;if(s.review&&!wasReview&&!wasEditing)showCompletionRecommendation();return;
  }
  const branch=e.target.closest('[data-pass-branch-choice]');
  if(branch){const id=branch.dataset.passCampaign,item=window.BUSAN_STORE_LOCATIONS.find(row=>row.id===branch.dataset.passBranchChoice),campaign=window.BUSAN_EVENT_CATALOG.find(row=>row.id===id);if(!item||item.brand!==campaign?.brand)return;const selected=selection();selected.branches=selected.branches||{};selected.branches[id]=item.id;selected.ready=false;selected.step=1;selected.completed=false;update();document.querySelector(`[data-pass-picker="${id}"] summary`)?.focus({preventScroll:true});return;}
  const summary=e.target.closest('.pass-branch-picker summary');
  document.querySelectorAll('.pass-branch-picker[open]').forEach(picker=>{if(picker!==summary?.parentElement&&!picker.contains(e.target))picker.removeAttribute('open');});

  const el=e.target.closest('[data-pass-settings],[data-pass-category],[data-pass-build],[data-pass-save],[data-pass-edit],[data-pass-move],[data-pass-detail],[data-pass-done],[data-pass-demo],[data-pass-exit-demo]');if(!el)return;
  const s=selection();
  if(el.hasAttribute('data-pass-settings')){openTripSettings();return;}
  if(el.dataset.passCategory){if(!categories.includes(el.dataset.passCategory))return;plan.category=el.dataset.passCategory;s.ready=false;s.step=1;s.completed=false;}
  else if(el.hasAttribute('data-pass-demo')){demo=true;plan.category='전체';plan.day=state.visitStart||today();plan.days[day()]={excluded:[],branches:{},order:[],done:[],ready:true};}
  else if(el.hasAttribute('data-pass-exit-demo')){demo=false;try{plan=JSON.parse(localStorage.getItem('busan-shopping-pass'))||{days:{},origin:'',mode:'transit'};}catch{plan={days:{},origin:'',mode:'transit'};}}
  else if(el.hasAttribute('data-pass-build')){const {candidates,route}=data();if(!route.length||candidates.some(c=>c.selected&&(!c.item||c.status.blocked))){toast('선택한 이벤트의 지점과 방문 날짜를 확인해주세요.');return;}s.ready=true;s.hasBuilt=true;}
  else if(el.hasAttribute('data-pass-save')){persistPass();toast('드롭 플랜의 편집 내용을 저장했어요.');return;}
  else if(el.hasAttribute('data-pass-edit')){s.hasBuilt=true;s.ready=false;s.step=1;s.completed=false;}
  else if(el.dataset.passMove){
   const route=data().route,ids=route.map(c=>c.campaign.id),[i,dir]=el.dataset.passMove.split(':'),j=Number(i)+(dir==='up'?-1:1);if(j<0||j>=ids.length||route[Number(i)].visitDate!==route[j].visitDate)return;
   const moved=ids[i],positions=new Map(Array.from(document.querySelectorAll('[data-pass-stop]'),node=>[node.dataset.passStop,node.getBoundingClientRect().top]));
   [ids[i],ids[j]]=[ids[j],ids[i]];s.order=ids;update();
   const reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
   document.querySelectorAll('[data-pass-stop]').forEach(node=>{
    const delta=(positions.get(node.dataset.passStop)??node.getBoundingClientRect().top)-node.getBoundingClientRect().top;
    if(delta&&!reduced){node.style.zIndex=node.dataset.passStop===moved?'2':'1';const animation=node.animate([{transform:`translateY(${delta}px)`},{transform:'translateY(0)'}],{duration:480,easing:'cubic-bezier(.22,1,.36,1)'});animation.onfinish=()=>node.style.removeProperty('z-index');}
    if(node.dataset.passStop===moved){node.querySelector('article').animate([{background:'#FFD628',borderColor:'#FFD628',boxShadow:'0 6px 18px #00000014'},{background:'#fff',borderColor:'#dce0e4',boxShadow:'0 0 0 #0000'}],{duration:reduced?0:850,easing:'ease-out'});const button=node.querySelector(`[data-pass-move="${j}:${dir}"]`);if(button&&!button.disabled)button.focus({preventScroll:true});}
   });return;
  }
  else if(el.dataset.passDetail){window.BUSAN_OPEN_EVENT_DETAIL(window.BUSAN_STORE_LOCATIONS.find(item=>item.id===el.dataset.passDetail));return;}
  else if(el.dataset.passDone){s.done=s.done||[];s.done=s.done.includes(el.dataset.passDone)?s.done.filter(id=>id!==el.dataset.passDone):[...s.done,el.dataset.passDone];}
  update();if(el.hasAttribute('data-pass-build')||el.hasAttribute('data-pass-demo')||el.hasAttribute('data-pass-edit'))document.querySelector('#viewport').scrollTop=0;
 });
})();
