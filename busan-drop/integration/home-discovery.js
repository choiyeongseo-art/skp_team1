/* Home: pop-ups use a 2×2 grid; other categories use a single swipeable row. */
(() => {
  if(typeof specs!=='undefined')specs.home=['부산 이벤트 둘러보기','팝업은 2×2 그리드, 나머지는 가로 한 줄 슬라이드로 보여줍니다.',['팝업|2×2 카드|최대 4개 이벤트','다른 카테고리|가로 슬라이드|3개 이상이면 세 번째 카드의 약 1/3 노출']];
  const copy = () => ({
    ko:['부산에서 즐기는 전시·축제','이번 주 놓치기 아쉬운 팝업','전체 보기','로컬 콘텐츠 준비 공간','등록된 팝업 이벤트가 없습니다.'],
    en:['Local','Pop-ups','View all','Space reserved for local stories','No pop-up events available.'],
    ja:['ローカル','ポップアップ','すべて見る','ローカル情報の掲載予定スペース','掲載中のポップアップはありません。'],
    zh:['本地','快闪活动','查看全部','本地内容预留空间','暂无快闪活动。']
  })[state.language] || ['부산에서 즐기는 전시·축제','이번 주 놓치기 아쉬운 팝업','전체 보기','로컬 콘텐츠 준비 공간','등록된 팝업 이벤트가 없습니다.'];
  const hotEventIds=['haeundae-light-2026','christmas-village-busan-2026','harrypotter-busan-202610','no-bad-vibes-samjung-202611'];
  const imminentDate=item=>{const today=window.BUSAN_EVENT_WINDOW.koreaToday();return item.start>today?item.start:item.end||'9999-12-31';};
  const byImminentDate=(a,b)=>imminentDate(a).localeCompare(imminentDate(b))||(a.start||'9999').localeCompare(b.start||'9999')||String(a.id).localeCompare(String(b.id));
  function categoryEvents(category,limit=5) {
    const today=window.BUSAN_EVENT_WINDOW.koreaToday();const weekStart=new Date(today+'T00:00:00Z');weekStart.setUTCDate(weekStart.getUTCDate()-((weekStart.getUTCDay()+6)%7));const weekEnd=new Date(weekStart);weekEnd.setUTCDate(weekEnd.getUTCDate()+6);const endOfWeek=weekEnd.toISOString().slice(0,10);
    return window.BUSAN_EVENT_CATALOG.filter(campaign=>
      campaign.isActive!==false && (campaign.scheduleStatus==='confirmed' && campaign.start && campaign.start<=endOfWeek && campaign.end>=today || category==='패션' && campaign.scheduleStatus!=='confirmed' && !campaign.end) &&
      (category!=='로컬'||campaign.scheduleKind!=='booking') &&
      (window.BUSAN_STORE_BRAND_CATEGORIES[campaign.brand]||[]).includes(category) &&
      window.BUSAN_STORE_LOCATIONS.some(location=>location.brand===campaign.brand)
    ).sort(byImminentDate).slice(0,limit);
  }
  home=()=>{
    refreshCampaigns();
    const tabs=[['hot','지금 핫플'],['upcoming','오픈 임박'],['local','부산 컬쳐씬'],['style','스타일 업'],['food','맛있는 발견']],selected=tabs.some(([key])=>key===state.homeDiscoveryTab)?state.homeDiscoveryTab:'hot',categories=['hot','upcoming','로컬','스타일','먹거리'];
    const descriptions={hot:'여긴 꼭 가야한데이',upcoming:'쫌만 기다리라, 곧 열린데이',local:'부산 왔으모 이런 것도 봐야지',style:'멋 좀 내볼라카나',food:'맛난 거 묵고 가야 안 되겠나'};
    const today=window.BUSAN_EVENT_WINDOW.koreaToday();
    const ranked=window.BUSAN_EVENT_CATALOG.filter(item=>item.isActive!==false&&item.scheduleStatus==='confirmed'&&item.start&&item.end>=today&&window.BUSAN_STORE_LOCATIONS.some(location=>location.brand===item.brand)).sort((a,b)=>(window.BUSAN_EVENT_SOCIAL?.getCount(b.id)||0)-(window.BUSAN_EVENT_SOCIAL?.getCount(a.id)||0)||(a.start||'').localeCompare(b.start||''));
    const mergeCategories=keys=>[...new Map(keys.flatMap(key=>categoryEvents(key,Infinity)).map(item=>[item.id,item])).values()].sort(byImminentDate);
    const tabBar=`<nav class="home-discovery-tabs" role="tablist" aria-label="이벤트 카테고리">${tabs.map(([key,label])=>`<button type="button" role="tab" id="homeTab-${key}" aria-selected="${selected===key}" aria-controls="homeSection-${key}" data-home-discovery-tab="${key}">${label}</button>`).join('')}</nav>`;
    const titleFor=category=>category==='로컬'?t[0]:category==='팝업'?t[1]:category==='패션'?'부산에서 만나는 패션 브랜드':category==='뷰티'?'뷰티 브랜드 혜택 모아보기':category==='푸드'?'부산에서 즐기는 맛있는 한 끼':'달콤하게 즐기는 부산 디저트';
    const cardTitle=campaign=>campaign.brand==='몬치치'?'KARYLAND in BUSAN':campaign.title;
    const cardInfo=campaign=>`<small class="home-card-brand">${esc(campaign.brand)}</small><span class="home-card-title">${esc(cardTitle(campaign))}</span>`;
    const cardDate=campaign=>campaign.start&&campaign.end?`${esc(campaign.start.slice(5).replace('-','.'))} – ${esc(campaign.end.slice(5).replace('-','.'))}`:'일정 확인 중';
    const sections=categories.map((category,index)=>{
      const isPopup=category==='hot'||category==='upcoming',events=category==='hot'?hotEventIds.map(id=>ranked.find(item=>item.id===id)).filter(Boolean).sort(byImminentDate):category==='upcoming'?ranked.filter(item=>item.start>today).sort(byImminentDate).slice(0,4):category==='스타일'?mergeCategories(['패션','뷰티']):category==='먹거리'?mergeCategories(['푸드','디저트']):categoryEvents(category,Infinity),key=tabs[index][0],title=tabs[index][1],id='homeCategorySection'+index;
      const layoutClass=isPopup?'':' home-event-grid--rail home-event-grid--peek';
      return `<section class="home-event-section" id="homeSection-${key}" data-home-section="${category}" data-home-section-key="${key}" aria-labelledby="${id}"><div class="home-popup-heading"><h3 id="${id}">${descriptions[key]}</h3></div><div class="home-event-grid${layoutClass}">${events.map(campaign=>`<button class="home-event-card" data-home-popup="${esc(campaign.id)}"><span class="home-card-artwork"><img class="home-card-backdrop" src="assets/banners/home-20261105/${esc(campaign.image)}" alt="" aria-hidden="true" loading="lazy"><img class="home-card-poster" src="assets/banners/home-20261105/${esc(campaign.image)}" alt="" width="500" height="500" loading="lazy"></span>${cardInfo(campaign)}</button>`).join('')||'<p class="home-category-empty">지금 확인된 이벤트가 없어요. 새로운 소식을 준비하고 있어요.</p>'}</div></section>`;
    }).join('');
    return `<div class="home-feature-band">${head()}${campaignBanner()}</div>${tabBar}<div class="home-discovery" id="homeDiscoveryPanel">${sections}</div>`;
  };
  document.addEventListener('click',event=>{
    const tab=event.target.closest('[data-home-discovery-tab]');
    if(tab){state.homeDiscoveryTab=tab.dataset.homeDiscoveryTab;document.querySelectorAll('[data-home-discovery-tab]').forEach(button=>button.setAttribute('aria-selected',String(button===tab)));document.getElementById('homeSection-'+state.homeDiscoveryTab)?.scrollIntoView({behavior:'smooth',block:'start'});return;}
    const card=event.target.closest('[data-home-popup]');
    if(card){
      const campaign=window.BUSAN_EVENT_CATALOG.find(item=>item.id===card.dataset.homePopup);
      const location=window.BUSAN_STORE_LOCATIONS.find(item=>item.brand===campaign?.brand);
      if(location)window.BUSAN_OPEN_EVENT_DETAIL(location);
    }
  });
  let scrollFrame=0;
  document.addEventListener('scroll',()=>{if(scrollFrame)return;scrollFrame=requestAnimationFrame(()=>{scrollFrame=0;const bar=document.querySelector('#phone.home .home-discovery-tabs');if(!bar)return;const sections=[...document.querySelectorAll('[data-home-section-key]')],edge=bar.getBoundingClientRect().bottom+25;let active=sections[0];for(const section of sections){if(section.getBoundingClientRect().top<=edge)active=section;}if(!active)return;state.homeDiscoveryTab=active.dataset.homeSectionKey;document.querySelectorAll('[data-home-discovery-tab]').forEach(button=>button.setAttribute('aria-selected',String(button.dataset.homeDiscoveryTab===state.homeDiscoveryTab)));});},true);
  render();
})();
