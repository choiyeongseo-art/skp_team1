/* Optional analytics starts only after the visitor allows it. Functional account storage is independent. */
(()=>{
 const consentKey='busan-analytics-consent-v1';
 const readConsent=()=>{try{return JSON.parse(localStorage.getItem(consentKey));}catch{return null;}};
 let consent=readConsent(),started=false;
 const optionCopy = {
  ko: ['서비스 이용 통계', '이벤트 조회와 플랜 이용 기록으로 서비스를 개선해요.', '쿠키와 방문 정보로 유입 경로를 분석해요.'],
  en: ['Service usage analytics', 'We use event and plan activity to improve the service.', 'Google uses cookies and visit data to measure traffic sources.'],
  ja: ['サービス利用統計', 'イベント閲覧やプランの利用記録をサービス改善に使います。', 'Cookieと訪問情報から流入元を分析します。'],
  zh: ['服务使用统计', '使用活动浏览和行程记录改善服务。', '使用 Cookie 和访问数据分析流量来源。'],
  'zh-TW': ['服務使用統計', '使用活動瀏覽與行程紀錄改善服務。', '使用 Cookie 和造訪資料分析流量來源。']
 };
 const settingsCopy = {
  ko: ['통계 수집 설정', '통계 수집은 선택 사항이며 항목별로 설정할 수 있어요.', '모두 허용', '모두 거부', '선택 저장', '개인정보처리방침'],
  en: ['Analytics preferences', 'Analytics is optional. You can manage each option separately.', 'Allow all', 'Reject all', 'Save choices', 'Privacy policy'],
  ja: ['分析データの設定', '分析データの収集は任意で、項目ごとに設定できます。', 'すべて許可', 'すべて拒否', '選択を保存', 'プライバシーポリシー'],
  zh: ['统计收集设置', '统计收集为可选项，可分别设置。', '全部允许', '全部拒绝', '保存选择', '隐私政策'],
  'zh-TW': ['統計蒐集設定', '統計蒐集為選用，可分別設定。', '全部允許', '全部拒絕', '儲存選擇', '隱私權政策']
 };
 function choose(value) {
  if (consent === value) return;
  consent = value;
  try { localStorage.setItem(consentKey, JSON.stringify(value)); } catch {}
  if (value && !started) { started = true; start(); }
  window.dispatchEvent(new Event('busan-analytics-consent-updated'));
 }
 const panelSelector = '[data-analytics-consent-panel]';
 function panel() {
  const existing = document.querySelector(panelSelector);
  const language = state.language;
  const [title, intro, allow, deny, save, privacy] = settingsCopy[language] || settingsCopy.en;
  const [usage, usageDescription, gaDescription] = optionCopy[language] || optionCopy.en;
  const closeLabel = {ko: '닫기', en: 'Close', ja: '閉じる', zh: '关闭', 'zh-TW': '關閉'}[language] || 'Close';
  const gaConsent = window.BUSAN_GA4?.consent;
  const analyticsChecked = existing?.querySelector('[name="usage"]')?.checked ?? consent;
  const gaChecked = existing?.querySelector('[name="ga"]')?.checked ?? gaConsent?.get();
  const node = document.createElement('section');
  node.dataset.analyticsConsentPanel = '';
  node.setAttribute('translate', 'no');
  node.setAttribute('role', 'dialog');
  node.setAttribute('aria-label', title);
  const option = (name, label, description, checked) => `
   <label class="analytics-consent-option">
    <span><strong>${label}</strong><small>${description}</small></span>
    <input type="checkbox" name="${name}" ${checked ? 'checked' : ''}>
   </label>`;
  const gaCopy = gaConsent?.copy(language);
  node.innerHTML = `
   <button type="button" class="analytics-consent-close" data-analytics-consent-close aria-label="${closeLabel}">×</button>
   <strong class="analytics-consent-title">${title}</strong>
   <p class="analytics-consent-intro">${intro}</p>
   <form data-analytics-consent-form>
    ${option('usage', usage, usageDescription, analyticsChecked)}
    ${gaCopy ? option('ga', gaCopy[0], gaDescription, gaChecked) : ''}
    <div class="analytics-consent-links">
     <button type="button" data-bd-document="privacy">${privacy}</button>
     ${gaCopy ? `<a href="https://policies.google.com/technologies/partner-sites" target="_blank" rel="noopener noreferrer">${gaCopy[4]}</a>` : ''}
    </div>
    <div class="analytics-consent-actions">
     <button type="submit" value="allow">${allow}</button>
     <button type="submit" value="save">${save}</button>
     <button type="submit" value="deny">${deny}</button>
    </div>
   </form>`;
  if (existing) existing.replaceWith(node);
  else document.querySelector('#phone')?.append(node);
 }
 function refreshPanelLanguage() {
  if (document.querySelector(panelSelector)) panel();
 }
 window.BUSAN_ANALYTICS_SETTINGS = {open: panel, allowed: () => consent === true};
 document.addEventListener('click', event => {
  if (event.target.closest('[data-analytics-consent-close]')) document.querySelector(panelSelector)?.remove();
  if (event.target.closest('[data-analytics-settings]')) panel();
  if (event.target.closest('[data-language-enter]')) refreshPanelLanguage();
 });
 document.addEventListener('keydown', event => {
  if (event.key === 'Escape') document.querySelector(panelSelector)?.remove();
 });
 document.addEventListener('submit', event => {
  const form = event.target;
  if (!form.matches('[data-analytics-consent-form]')) return;
  event.preventDefault();
  const action = event.submitter?.value || 'save';
  const selected = name => action === 'allow' || (action === 'save' && form.elements.namedItem(name)?.checked === true);
  const reload = window.BUSAN_GA4?.consent?.set(selected('ga'));
  choose(selected('usage'));
  document.querySelector(panelSelector)?.remove();
  if (reload) location.reload();
 });
 window.addEventListener('busan-language-changed', refreshPanelLanguage);
 const uuid=()=>window.crypto.randomUUID();
 let recordUsage=()=>{}, draftUsage=()=>{}, flushUsage=()=>{}, loginUsage=()=>{}, completeUsage=()=>{};
 function track(name,data={}){
  window.BUSAN_GA4?.track(name,data);
  recordUsage(name,data);
 }
 const analytics={
  track, flush:()=>flushUsage(), draft:plan=>draftUsage(plan), loginStart:method=>loginUsage(method),
  completeDraft:(id,data)=>{window.BUSAN_GA4?.track('plan_saved',data);completeUsage(id,data);},
  get newId(){return consent===true||window.BUSAN_GA4?.allowed()?uuid:undefined;}
 };
 const originalOpen=window.BUSAN_OPEN_EVENT_DETAIL;if(originalOpen)window.BUSAN_OPEN_EVENT_DETAIL=(item,eventId)=>{const willOpen=item&&!window.BUSAN_EVENT_WINDOW?.locationExpired(item);const result=originalOpen(item);if(willOpen)track('event_detail_viewed',{event_id:(window.BUSAN_EVENT_CATALOG.find(e=>e.id===eventId&&e.brand===item.brand)||window.BUSAN_EVENT_CATALOG.find(e=>e.brand===item.brand&&!window.BUSAN_EVENT_WINDOW?.isExpired(e)))?.id,store_id:item.id});return result;};
 window.addEventListener('busan-ga4-enabled',()=>{window.BUSAN_ANALYTICS=analytics;});
 function start(){
 window.BUSAN_ANALYTICS=analytics;
/* Product telemetry: guest-safe, no contact details/URLs/coordinates, write-only RPC. */
 const load=(store,key,fallback)=>{try{return JSON.parse(store.getItem(key))||fallback;}catch{return fallback;}},put=(store,key,value)=>{try{store.setItem(key,JSON.stringify(value));}catch{}};
 const env=location.hostname==='busandrop.vercel.app'?'production':/localhost|127\.0\.0\.1/.test(location.hostname)?'development':'test';
 const environment=new URLSearchParams(location.search).get('analytics_test')==='1'?'test':env;
 const visitor=load(localStorage,'busan-analytics-visitor-v1',null)||uuid();put(localStorage,'busan-analytics-visitor-v1',visitor);
 let session=load(sessionStorage,'busan-analytics-session-v1',null),queue=load(localStorage,'busan-analytics-queue-v1',[]),running=false,lastScreen='',lastUser=null,authResolved=false,draftTimers=new Map();
 const safeTag=x=>typeof x==='string'&&/^[a-zA-Z0-9_.-]{1,80}$/.test(x)?x:null;
 function activeSession(){const now=Date.now();if(!session||now-session.last>1800000||session.environment!==environment){const query=new URLSearchParams(location.search);let referrer=null;try{referrer=new URL(document.referrer).hostname;}catch{}session={session_id:uuid(),visitor_id:visitor,secret:uuid(),environment,device_type:/iPad|Tablet|Android(?!.*Mobile)/i.test(navigator.userAgent)||navigator.maxTouchPoints>1&&/Macintosh/.test(navigator.userAgent)?'tablet':/iPhone|Android.*Mobile/i.test(navigator.userAgent)?'mobile':'desktop',language:['ko','en','ja','zh','zh-TW'].includes(state.language)?state.language:'ko',referrer_host:referrer,utm_source:safeTag(query.get('utm_source')),utm_medium:safeTag(query.get('utm_medium')),utm_campaign:safeTag(query.get('utm_campaign')),platform:(function(){if(['ios','android'].includes(window.BUSAN_NATIVE_PLATFORM))return window.BUSAN_NATIVE_PLATFORM;var _ua=navigator.userAgent;if(/BusanDropApp/.test(_ua))return /Android/.test(_ua)?'android':'ios';return 'web';})(),last:now};lastScreen='';}session.last=now;put(sessionStorage,'busan-analytics-session-v1',session);return {...session};}
 function method(){const user=window.BUSAN_AUTH?.getUser();if(!user)return 'guest';const known=load(sessionStorage,'busan-analytics-auth-method-v1',null),value=known?.id===user.id?known.method:user.app_metadata?.provider;return ['google','apple','email'].includes(value)?value:'unknown';}
 function record(name,data={}){if(consent!==true)return;try{if(name==='login_failed')data={...data,source:load(sessionStorage,'busan-analytics-login-v1',null)?.method||data.source};const user=window.BUSAN_AUTH?.getUser(),s=activeSession(),event={id:uuid(),occurred_at:new Date().toISOString(),event_name:name,authenticated:!!user,auth_method:method(),screen:state.screen||'unknown'};
  for(const key of ['event_id','store_id','plan_id','draft_id'])if(data[key])event[key]=String(data[key]);
  const allow=['step','venue_index','event_count','sight_count','food_count','editing_existing','save_scope','operation','error_code','skipped','source','language','wanted_saved'];event.properties={};for(const key of allow)if(data[key]!==undefined)event.properties[key]=data[key];
  queue.push({session:s,event,owner:user?.id||null});queue=queue.filter(item=>Date.now()-Date.parse(item.event.occurred_at)<6*86400000).slice(-1000);put(localStorage,'busan-analytics-queue-v1',queue);
 }catch{/* Analytics must never prevent a user action. */}}
 async function flush(){if(consent!==true)return;if(running||!queue.length)return;const client=window.BUSAN_AUTH?.getClient();if(!client)return;const owner=window.BUSAN_AUTH.getUser()?.id||null,first=queue.find(item=>!item.owner||item.owner===owner);if(!first)return;
  const batch=queue.filter(item=>item.session.session_id===first.session.session_id&&(!item.owner||item.owner===owner)).slice(0,25);running=true;
  try{const {error}=await client.rpc('busan_collect_analytics',{p_session:first.session,p_events:batch.map(x=>x.event)});if(error)return;const ids=new Set(batch.map(x=>x.event.id));queue=queue.filter(x=>!ids.has(x.event.id));put(localStorage,'busan-analytics-queue-v1',queue);}catch{}finally{running=false;}}
 function screen(){const s=activeSession(),key=s.session_id+':'+state.screen;if(key===lastScreen)return;lastScreen=key;track('screen_view');}
 function auth(){const user=window.BUSAN_AUTH.getUser();if(user?.id===lastUser&&authResolved)return;const pending=load(sessionStorage,'busan-analytics-login-v1',null);if(user){if(pending&&Date.now()-pending.at<1800000)put(sessionStorage,'busan-analytics-auth-method-v1',{id:user.id,method:pending.method});track(pending&&Date.now()-pending.at<1800000?'login_succeeded':'session_restored',{source:pending?.method||method()});put(sessionStorage,'busan-analytics-login-v1',null);}else if(lastUser)track('logout_succeeded');lastUser=user?.id||null;authResolved=true;flush();}
 function draft(plan){if(consent!==true||!plan.analyticsDraftId)return;const s=plan.tripSelection||{},groups=Object.values(s.venueChoices||{}),data={draft_id:plan.analyticsDraftId,step:s.review?5:Number(s.step)||1,event_count:(s.selected||[]).length,sight_count:groups.reduce((n,g)=>n+(g.sights||[]).length,0),food_count:groups.reduce((n,g)=>n+(g.food||[]).length,0),editing_existing:!!plan.activeSavedId};clearTimeout(draftTimers.get(plan.analyticsDraftId));draftTimers.set(plan.analyticsDraftId,setTimeout(()=>{draftTimers.delete(plan.analyticsDraftId);track('plan_draft_updated',data);},700));}
 function completeDraft(id,data){clearTimeout(draftTimers.get(id));draftTimers.delete(id);record('plan_saved',{...data,draft_id:id,step:5});}
 window.addEventListener('busan-account-deleted',e=>{queue=queue.filter(item=>item.owner!==e.detail?.id);put(localStorage,'busan-analytics-queue-v1',queue);lastUser=null;});
 recordUsage=record;
 flushUsage=flush;
 draftUsage=draft;
 completeUsage=completeDraft;
 loginUsage=method=>{if(consent!==true)return;put(sessionStorage,'busan-analytics-login-v1',{method,at:Date.now()});track('login_started',{source:method});};
 const previousRender=render;render=(...args)=>{previousRender(...args);screen();};screen();
 window.addEventListener('busan-auth-updated',auth);window.BUSAN_AUTH.ready().then(auth);
 document.addEventListener('click',e=>{const el=e.target.closest('button,a');if(!el||el.disabled)return;
  if(el.matches('.bd-login-guest'))track('guest_entered');
  if(el.dataset.bdProvider){window.BUSAN_ANALYTICS.loginStart(el.dataset.bdProvider);}
  const catalog=window.BUSAN_EVENT_CATALOG||[];if(el.hasAttribute('data-banner-find-stores')||el.hasAttribute('data-stores')){const brand=brands[Number(el.dataset.bannerFindStores??el.dataset.stores)];track('event_store_find_clicked',{event_id:catalog.find(c=>c.brand===brand?.name&&!window.BUSAN_EVENT_WINDOW.isExpired(c))?.id});}
  if(el.hasAttribute('data-event-social-save'))track('event_like_clicked',{event_id:el.dataset.eventSocialSave,store_id:el.dataset.eventStore,wanted_saved:el.getAttribute('aria-pressed')!=='true',source:el.closest('.event-detail-dialog')?'event_detail':state.screen});
  if(el.hasAttribute('data-library-plan'))track('plan_opened',{plan_id:el.dataset.libraryPlan});
  if(el.matches('[data-journey-directions],.event-directions')||el.href?.startsWith('https://www.google.com/maps/dir/'))track('directions_clicked',{source:el.matches('.event-directions')?'event':'plan'});
 },true);
 window.addEventListener('busan-language-changed',()=>track('language_changed',{language:state.language}));
 document.addEventListener('click',e=>{if(e.target.closest('[data-language-enter]'))track('language_changed',{language:state.language});});
 let previousConsent=consent;window.addEventListener('busan-analytics-consent-updated',()=>{const resumed=consent===true&&previousConsent!==true;previousConsent=consent;if(resumed){lastScreen='';authResolved=false;screen();auth();}if(consent!==true){queue=[];put(localStorage,'busan-analytics-queue-v1',[]);for(const id of draftTimers.values())clearTimeout(id);draftTimers.clear();}});window.addEventListener('online',flush);window.addEventListener('pagehide',flush);document.addEventListener('visibilitychange',()=>{if(document.hidden)flush();});setInterval(flush,5000);

 }
 if (consent === true) { started = true; start(); }
 if (consent == null || window.BUSAN_GA4?.consent?.get() === null) panel();
})();
