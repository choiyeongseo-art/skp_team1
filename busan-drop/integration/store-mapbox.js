/* Brand locations on the same Mapbox style as home, without demo SVG pins. */
(() => {
  const rows=window.BUSAN_STORE_LOCATIONS||[];
  if(typeof state.mapLocal!=='boolean')state.mapLocal=true;
  if(typeof specs!=='undefined')specs.stores=['부산 매장·이벤트 찾기','지역·카테고리·브랜드로 위치를 찾고, 핀에서 이벤트 상세를 확인합니다.',['이벤트 목록|썸네일·이벤트명·기간·저장|브랜드별 이벤트를 묶고 지점별 상세 진입','지도|홈과 같은 Mapbox 지도|지역별 기본 중심·축척 공유','검색 필터|지역 → 카테고리 → 브랜드|등록된 실제 위치만 표시','이벤트 상세|배너·기간·장소·혜택·입장 조건|공식 확인과 간접 정보를 구분']];
  const regions=['해운대/마린시티','벡스코/센텀시티','송정/기장/정관','광안리/경성대','부산역','자갈치/남포동/영도','송도/다대포','서면/연산/범일','동래/온천/금정구','사상/강서/김해공항/하단'];
  // Finder-only grouping; original location records and other screens stay intact.
  const locationRegion=item=>{
    const address=String(item.address||''),text=String(item.name||'')+' '+address;
    if(/벡스코|BEXCO|센텀|APEC|영화의전당|수영강변대로/i.test(text))return '벡스코/센텀시티';
    if(/송정|기장|정관|동부산/.test(text))return '송정/기장/정관';
    if(/해운대|마린시티|달맞이|동백로/.test(text))return '해운대/마린시티';
    if(/광안|경성대|수영구|남구|대연|용호/.test(text))return '광안리/경성대';
    if(/서면|연산|범일|부산진구|연제구|자성로/.test(text))return '서면/연산/범일';
    if(/자갈치|남포|영도|중구|광복/.test(text))return '자갈치/남포동/영도';
    if(/사상|강서|김해공항|하단|하신중앙로/.test(text))return '사상/강서/김해공항/하단';
    if(/송도|다대포|다대|서구|사하구/.test(text))return '송도/다대포';
    if(/동래|온천|금정구/.test(text))return '동래/온천/금정구';
    if(/부산역|초량|동구/.test(text))return '부산역';
    const fallback={'해운대':'해운대/마린시티','서면':'서면/연산/범일','남포동':'자갈치/남포동/영도','광안리':'광안리/경성대','기장':'송정/기장/정관','센텀':'벡스코/센텀시티','부산역':'부산역'};
    return fallback[item.region]||null;
  };
  window.BUSAN_STORE_REGION_FOR=locationRegion;
  const regionViews={
    '해운대/마린시티':{center:[129.152,35.159],zoom:12.5},
    '벡스코/센텀시티':{center:[129.131,35.169],zoom:13.5},
    '송정/기장/정관':{center:[129.20,35.28],zoom:10.5},
    '광안리/경성대':{center:[129.105,35.145],zoom:12},
    '부산역':{center:[129.041,35.115],zoom:13.5},
    '자갈치/남포동/영도':{center:[129.046,35.081],zoom:11.5},
    '송도/다대포':{center:[128.99,35.062],zoom:11},
    '서면/연산/범일':{center:[129.065,35.163],zoom:11.5},
    '동래/온천/금정구':{center:[129.084,35.234],zoom:11.5},
    '사상/강서/김해공항/하단':{center:[128.965,35.15],zoom:10.5}
  };
  const categories=['전체','로컬','팝업','패션','뷰티','푸드','디저트','숙박'];
  document.addEventListener('toggle',event=>{if(event.target.matches?.('.store-refine'))state.storeRefineOpen=event.target.open;},true);
  const brandCategories={
  "달달더마켓": [
    "로컬"
  ],
  "광안리 M 드론×레이저쇼": [
    "로컬"
  ],
  "G-STAR": [
    "로컬"
  ],
  "해리포터 마호도코로": [
    "팝업"
  ],
  "히나쿠우": [
    "팝업"
  ],
  "시그니엘 부산": [
    "숙박"
  ],
  "웨스틴 조선 부산": [
    "숙박"
  ],
  "그랜드 조선 부산": [
    "숙박"
  ],
  "올리브영": [
    "뷰티"
  ],
  "유니클로": [
    "패션"
  ],
  "자라": [
    "패션"
  ],
  "몬치치": [
    "팝업"
  ],
  "티파니앤코": [
    "패션"
  ],
  "와키윌리": [
    "팝업"
  ],
  "참치학교": [
    "팝업"
  ],
  "원피스 무기와라 스토어": [
    "팝업"
  ],
  "와이잭": [
    "팝업"
  ],
  "젤라또 피케": [
    "팝업"
  ],
  "리락쿠마·스미코구라시": [
    "팝업"
  ],
  "메이플스토리": [
    "팝업"
  ]
};
  brandCategories['참치학교']=[...brandCategories['참치학교'],'푸드'];
  Object.assign(brandCategories,{
  "캡랩": [
    "팝업",
    "패션"
  ],
  "노배드바이브스": [
    "팝업",
    "디저트"
  ]
});
  Object.assign(brandCategories,{
  "라푀유": [
    "디저트"
  ],
  "캐치! 티니핑": [
    "팝업"
  ]
});
  Object.assign(brandCategories,{
  "부산 핸드메이드페어": [
    "로컬"
  ],
  "부산국제아동도서전": [
    "로컬"
  ],
  "크리스마스 빌리지 부산": [
    "로컬"
  ],
  "오토니엘": [
    "로컬"
  ]
});
  Object.assign(brandCategories,{
  "해운대 빛축제": [
    "로컬"
  ],
  "광복로 스트릿페스타": [
    "로컬"
  ],
  "부산브릿지마라톤": [
    "로컬"
  ],
  "케이펫페어 부산": [
    "로컬"
  ],
  "모이프": [
    "팝업",
    "패션"
  ],
  "랑콤": [
    "뷰티"
  ],
  "라부르켓": [
    "뷰티"
  ],
  "부산식품박람회": [
    "푸드"
  ],
  "부산국제주류&와인박람회": [
    "푸드"
  ],
  "파라다이스 부티크": [
    "디저트"
  ],
  "롯데호텔 부산": [
    "숙박"
  ],
  "탑텐 블랙프라이데이": [
    "패션"
  ],
  "무신사 스탠다드": [
    "패션"
  ]
});
  Object.assign(brandCategories,{
  "세상은 어떻게 읽히는가": [
    "로컬"
  ],
  "밀락루체페스타": [
    "로컬"
  ],
  "해운대 북극곰축제": [
    "로컬"
  ],
  "이환 애니메이트 부산": [
    "팝업"
  ]
});
  brandCategories['달달더마켓']=[...brandCategories['달달더마켓'],'디저트'];
  Object.assign(brandCategories,{"광복로·산복하늘 빛축제": ["로컬"], "서면 빛축제": ["로컬"], "온천천 빛축제": ["로컬"], "해운대 산타런": ["로컬"], "부산국제매직페스티벌 크리스마스": ["로컬"]});
  Object.assign(brandCategories,{'리니모찌':['팝업','디저트'],'명가떡집':['팝업','디저트'],'올드굿마켓':['로컬'],'정서불안김햄찌':['팝업'],'진격의거인':['로컬']});
  Object.assign(brandCategories,{"센텀 홀리데이 마켓": ["팝업"], "파티스크루": ["팝업"], "UGG 부산 팝업": ["팝업", "패션"], "SUBU 부산 팝업": ["팝업", "패션"], "빈티지뮤지엄": ["팝업"], "아프리시테": ["팝업", "패션"], "이루마 군 클럽데빌": ["팝업"], "호빵맨 겨울빵학": ["팝업"], "폴뮤지엄": ["팝업", "패션"], "타네무라 아리나 카페": ["팝업", "푸드", "디저트"]});
  Object.assign(brandCategories,{
  "써니양모": [
    "패션",
    "팝업"
  ],
  "DANIEL’S TRUTH × PARADISE": [
    "뷰티",
    "푸드",
    "숙박"
  ],
  "산나비 × 애니플러스": [
    "푸드",
    "팝업",
    "디저트"
  ],
  "하얏트 플레이스 부산 연산": [
    "디저트"
  ],
  "시그니엘 부산": [
    "숙박",
    "푸드",
    "디저트"
  ],
  "웨스틴 조선 부산": [
    "숙박",
    "푸드"
  ],
  "파라다이스 부티크": [
    "디저트"
  ]
});
  brandCategories['광안리 M 드론×레이저쇼 12월']=['로컬'];
  brandCategories["부산 드림 베이비페어"]=['로컬'];
  brandCategories["무한도전 명수는 12살"]=['팝업','패션'];
  window.BUSAN_STORE_BRAND_CATEGORIES=brandCategories;
  const category=()=>categories.includes(state.storeCategory)?state.storeCategory:'전체';
  const categoryLabel=name=>window.BUSAN_CATEGORY_LABEL?.(({굿즈:'팝업'})[name]||name)||({'로컬':'부산 이벤트'})[name]||name;
  const matchesCategory=name=>!window.BUSAN_EVENT_WINDOW?.locationExpired({brand:name})&&(brands.some(b=>b.name===name&&b.active!==false)||(!brands.some(b=>b.name===name)&&(window.BUSAN_EVENT_CATALOG||[]).some(c=>c.brand===name&&c.isActive!==false)))&&(category()==='전체'||brandCategories[name]?.includes(category()));
  const filterLabels=()=>({ko:['지역','카테고리','브랜드','부산'],en:['Area','Category','Brand','Busan'],ja:['エリア','カテゴリー','ブランド','釜山'],zh:['地区','类别','品牌','釜山']})[state.language]||['지역','카테고리','브랜드','부산'];
  const copy=()=>({ko:['전체','매장찾기','등록된 위치','등록된 위치가 없어요','매장 선택','지도 불러오는 중','지도를 불러오지 못했어요','다시 시도','길찾기'],en:['All','Find stores','locations','No locations registered','Choose a store','Loading map','Unable to load map','Retry','Directions'],ja:['すべて','店舗検索','登録地点','登録された場所はありません','店舗を選択','地図を読み込み中','地図を読み込めませんでした','再試行','ルート'],zh:['全部','查找门店','个地点','暂无登记地点','选择门店','正在加载地图','无法加载地图','重试','路线']})[state.language]||['전체','매장찾기','등록된 위치','등록된 위치가 없어요','매장 선택','지도 불러오는 중','지도를 불러오지 못했어요','다시 시도','길찾기'];
  const regionLabel=r=>{if(r==='부산 전체')return ({en:'All Busan',ja:'釜山全域',zh:'釜山全域','zh-TW':'釜山全域'})[state.language]||r;const maps={en:{'해운대/마린시티':'Haeundae / Marine City','벡스코/센텀시티':'BEXCO / Centum City','송정/기장/정관':'Songjung / Gijang / Jeonggwan','광안리/경성대':'Gwangalli / Kyungsung Univ.','부산역':'Busan Station','자갈치/남포동/영도':'Jagalchi / Nampo / Yeongdo','송도/다대포':'Songdo / Dadaepo','서면/연산/범일':'Seomyeon / Yeonsan / Beomil','동래/온천/금정구':'Dongrae / Oncheon / Geumjeong','사상/강서/김해공항/하단':'Sasang / Gangseo / Gimhae Airport'},ja:{'해운대/마린시티':'海雲台/マリンシティ','벡스코/센텀시티':'BEXCO/センタムシティ','송정/기장/정관':'松亭/機張/鼎冠','광안리/경성대':'広安里/慶星大','부산역':'釜山駅','자갈치/남포동/영도':'チャガルチ/南浦洞/影島','송도/다대포':'松島/多大浦','서면/연산/범일':'西面/蓮山/凡一','동래/온천/금정구':'東莱/温泉/金井区','사상/강서/김해공항/하단':'沙上/江西/金海空港'},'zh':{'해운대/마린시티':'海云台/海洋城市','벡스코/센텀시티':'BEXCO/Centum城','송정/기장/정관':'松亭/机张/鼎冠','광안리/경성대':'广安里/庆星大','부산역':'釜山站','자갈치/남포동/영도':'札嘎其/南浦洞/影岛','송도/다대포':'松岛/多大浦','서면/연산/범일':'西面/莲山/凡一','동래/온천/금정구':'东莱/温泉/金井区','사상/강서/김해공항/하단':'沙上/江西/金海机场'},'zh-TW':{'해운대/마린시티':'海雲台/海洋城市','벡스코/센텀시티':'BEXCO/Centum城','송정/기장/정관':'松亭/機張/鼎冠','광안리/경성대':'廣安里/慶星大','부산역':'釜山站','자갈치/남포동/영도':'札嘎其/南浦洞/影島','송도/다대포':'松島/多大浦','서면/연산/범일':'西面/蓮山/凡一','동래/온천/금정구':'東萊/溫泉/金井區','사상/강서/김해공항/하단':'沙上/江西/金海機場'}};return maps[state.language]?.[r]||r;};
  const pinCategoryFor=item=>window.BUSAN_EVENT_MAP_CATEGORY(item,category());
  const categoryPinIcon=name=>`<span class="category-pin-face">${window.BUSAN_CATEGORY_ICON(name)}</span>`;
  window.BUSAN_CATEGORY_PIN_ICON=categoryPinIcon;
  const filterTabs=[['region','지역'],['status','진행 상태'],['fee','입장료']];
  const statusOptions=[['all','전체'],['ongoing','진행 중'],['upcoming','진행 예정']];
  const feeOptions=[['all','전체'],['free','무료'],['paid','유료']];
  const admission=event=>{const fee=Array.isArray(event?.fee)?event.fee.join(' / '):String(event?.fee??'');if(!fee||/숙박|식사 상품|확인 전|미확인/.test(fee))return 'unknown';if(/[1-9][0-9,]*\s*원|유료/.test(fee))return 'paid';if(/무료|^0원$/.test(fee))return 'free';return 'unknown';};
  const matchesDetails=item=>{const campaign=window.BUSAN_EVENT_CATALOG.find(c=>c.brand===item.brand),event=window.BUSAN_EVENT_DETAILS[item.brand],today=window.BUSAN_EVENT_WINDOW.koreaToday(),start=event?.start||campaign?.start,end=event?.end||campaign?.end,status=state.storeStatus||'all',fee=state.storeFee||'all';return (status==='all'||Boolean(start&&end&&end>=today&&(status==='upcoming'?start>today:start<=today)))&&(fee==='all'||admission(event)===fee);};
  const filterBody=()=>{const selected=state.storeFilterTab||'region';return `<nav class="store-detail-tabs" role="tablist" aria-label="상세 필터">${filterTabs.map(([key,label])=>`<button type="button" role="tab" aria-selected="${selected===key}" data-store-filter-tab="${key}">${label}</button>`).join('')}</nav><div class="store-filter-group">${selected==='region'?`<nav class="home-event-regions" aria-label="지역">${[null,...regions].map(r=>`<button data-store-region="${r||''}" class="${(state.storeRegion||null)===r?'active':''}" aria-pressed="${(state.storeRegion||null)===r}">${regionLabel(r||'부산 전체')}</button>`).join('')}</nav>`:`<nav class="home-event-regions store-detail-options" aria-label="${selected==='status'?'진행 상태':'입장료'}">${(selected==='status'?statusOptions:feeOptions).map(([key,label])=>`<button data-store-${selected}="${key}" class="${(state[selected==='status'?'storeStatus':'storeFee']||'all')===key?'active':''}" aria-pressed="${(state[selected==='status'?'storeStatus':'storeFee']||'all')===key}">${label}</button>`).join('')}</nav>${selected==='fee'?'<p class="store-fee-note">입장료 미확인 이벤트는 전체에서만 표시해요.<br>조건부 무료는 유료에 포함해요.</p>':''}`}</div>`;};
  const visible=()=>rows.filter(s=>matchesDetails(s)&&!window.BUSAN_EVENT_WINDOW?.locationExpired(s)&&matchesCategory(s.brand)&&(state.mapLocal||s.brand===brands[state.brand]?.name)&&(!state.storeRegion||(regions.includes(state.storeRegion)?locationRegion(s)===state.storeRegion:s.region===state.storeRegion)));

  const results=(list,t)=>{
    const groups=window.BUSAN_STORE_EVENTS?.group(list,window.BUSAN_EVENT_CATALOG,window.BUSAN_EVENT_DETAILS)||[];
    groups.sort((a,b)=>Number(!a.event?.start)-Number(!b.event?.start));
    const toolbar=`<div class="store-results-toolbar"><div><strong>이벤트 안내 <em>${groups.length}</em></strong><span>${list.length}개 지점</span></div><div class="store-view-toggle" role="group" aria-label="결과 보기 방식"><button data-store-view="list" aria-pressed="${state.storeView!=='map'}">목록</button><button data-store-view="map" aria-pressed="${state.storeView==='map'}">지도</button></div></div>`;
    if(state.storeView==='map')return toolbar+`<div class="home-event-map-frame store-mapbox-frame"><div id="storeMapbox" aria-label="${t[1]}"></div><div class="store-map-loading home-map-status" role="status">${t[5]}</div><div class="store-map-error home-map-error" role="status" hidden><p>${t[6]}</p><button data-store-map-retry>${t[7]}</button></div><div class="home-map-controls"><button data-store-zoom="in" aria-label="지도 확대">+</button><button data-store-zoom="out" aria-label="지도 축소">−</button></div>${list.length?'':`<p class="store-map-empty">${t[3]}</p>`}<div class="store-location-detail" hidden></div></div>`;
    return toolbar+`<div class="store-event-results">${groups.length?groups.map(group=>{
      const {brand,campaign,event,items}=group;
      const image=campaign?.image,title=event?.title||campaign?.title||brand+' 이벤트 안내';
      const displayTitle=event?.displayTitle;
      const titleHtml=displayTitle?`<strong class="store-event-title-stacked"><span>${esc(displayTitle.primary)}${displayTitle.emoji?` <span aria-hidden="true" translate="no">${esc(displayTitle.emoji)}</span>`:''}</span><span>${esc(displayTitle.secondary)}</span></strong>`:`<strong>${esc(title)}</strong>`;
      const date=event?.dateDisplay|| (event?.start&&event?.end?event.start.replaceAll('-','.')+' – '+event.end.replaceAll('-','.'):'공식 일정 안내 전');
      const status=window.BUSAN_STORE_EVENTS.status(event,window.BUSAN_EVENT_WINDOW?.koreaToday()||new Date().toISOString().slice(0,10));
      const key=items[0].id;
      const areas=[...new Set(items.map(item=>item.displayArea||locationRegion(item)?.split('/')[0]||item.region).filter(Boolean))];
      const areaText=areas.length>2?`${areas.slice(0,2).join('·')} 외 ${areas.length-2}개 지역`:areas.join('·')||'지역 확인 중';
      const feeKind=admission(event),feeLabel=event?.feeLabel||(feeKind==='free'?'무료입장':feeKind==='paid'?'유료입장':'입장료 미확인');
      return `<article class="store-event-card"><button class="store-event-open" data-store-event-open="${key}" aria-label="${esc(title)} · ${items.length===1?'상세 보기':'방문 지점 선택'}" aria-expanded="false"><span class="store-event-image">${image?`<img ${campaign?.imageType==='logo'?'style="object-fit:contain;object-position:center;background:#fff;padding:8px;box-sizing:border-box"':''} src="assets/banners/home-20261105/${image}" alt="${esc(brand)} ${campaign?.imageType==='logo'?'공식 로고':'이벤트 배너'}" width="200" height="200">`:icon('store')}</span><span class="store-event-copy"><small>${esc(categoryLabel(pinCategoryFor(items[0])))} · ${esc(areaText)}</small>${titleHtml}<span class="store-event-badges"><span class="store-status-badge" data-status-kind="${status==='진행 중'?'ongoing':'neutral'}">${esc(status)}</span><span class="store-fee-badge" data-fee-kind="${feeKind}">${esc(feeLabel)}</span></span><span class="store-event-date">${event?.periodLabel?`<span class="store-event-period-label">${esc(event.periodLabel)}</span>`:''}<span class="store-event-period-value">${esc(date)}</span></span></span></button>${window.BUSAN_EVENT_SOCIAL?.saveControl(brand,items.length===1?items[0].id:null)||''}<div class="store-event-branches" data-store-event-branches="${key}" hidden><div class="branch-map-heading"><p>${branchCopy()[0]}</p><button class="branch-map-overview" data-branch-overview>${branchCopy()[4]} ↗</button></div><div class="branch-location-map" data-branch-map="${key}" aria-label="${esc(brand)} ${branchCopy()[4]}"></div><span class="branch-map-status" role="status">${branchCopy()[3]}</span><div class="branch-number-choices" role="group" aria-label="${branchCopy()[0]}">${items.map((item,i)=>`<button type="button" data-store-detail="${esc(item.id)}"><b aria-hidden="true">${i+1}</b><span class="branch-choice-name">${esc(branchName(item))}</span><span class="branch-choice-action">${branchCopy()[1]} <span aria-hidden="true">↗</span></span></button>`).join('')}</div></div></article>`;
    }).join(''):`<div class="store-results-empty">${icon('search')}<h3>선택한 조건의 이벤트가 없어요.</h3><p>다른 지역이나 카테고리로 찾아보세요.</p><button data-store-reset>전체 이벤트 보기</button></div>`}</div>`;
  };
  const branchCopy=()=>({ko:['지도나 지점명을 누르면 해당 이벤트로 이동해요','이벤트 보기','지도를 불러오지 못했어요. 아래 지점명을 눌러 이벤트를 확인하세요.','지도 불러오는 중','전체 위치'],en:['Tap a pin or branch name to view its event','View event','Map unavailable. Tap a branch name below to view its event.','Loading map','All locations'],ja:['ピンまたは店舗名を押すとイベントが開きます','イベントを見る','地図を読み込めません。下の店舗名からイベントを確認できます。','地図を読み込み中','すべての場所'],zh:['点击地图标记或门店名称查看活动','查看活动','地图加载失败，请点击下方门店名称查看活动。','正在加载地图','全部位置'],'zh-TW':['點擊地圖標記或門店名稱查看活動','查看活動','地圖載入失敗，請點擊下方門店名稱查看活動。','正在載入地圖','全部位置']})[state.language]||['지도나 지점명을 누르면 해당 이벤트로 이동해요','이벤트 보기','지도를 불러오지 못했어요. 아래 지점명을 눌러 이벤트를 확인하세요.','지도 불러오는 중','전체 위치'];
  const branchName=item=>item.name;
  let branchMap=null,branchMarkers=[],branchItems=[];
  const disposeBranches=()=>{branchMarkers.forEach(m=>m.remove());branchMarkers=[];branchMap?.remove();branchMap=null;branchItems=[];};
  const fitBranches=(duration=0)=>{
    if(!branchMap)return;
    const locations=branchItems.filter(item=>Number.isFinite(item.lat)&&Number.isFinite(item.lng));
    if(!locations.length)return;
    const bounds=new mapboxgl.LngLatBounds();locations.forEach(item=>bounds.extend([item.lng,item.lat]));
    branchMap.fitBounds(bounds,{padding:35,maxZoom:13,duration});
  };
  const mountBranches=(panel,items)=>{
    disposeBranches();branchItems=items;
    const status=panel.querySelector('.branch-map-status'),host=panel.querySelector('[data-branch-map]');
    try{
      if(!window.mapboxgl||!window.BUSAN_MAPBOX_CONFIG?.token)throw Error('Map unavailable');
      mapboxgl.accessToken=window.BUSAN_MAPBOX_CONFIG.token;
      branchMap=new mapboxgl.Map({container:host,style:window.BUSAN_BASEMAP_STYLE||window.BUSAN_MAPBOX_CONFIG.style,...window.BUSAN_MAPBOX_VIEWS.BUSAN,cooperativeGestures:true,performanceMetricsCollection:false,attributionControl:false});
   window.BUSAN_STYLE_MAP?.(branchMap);
      branchMap.addControl(new mapboxgl.AttributionControl({compact:true}),'bottom-right');
      const current=branchMap;
      branchMap.on('load',()=>{if(branchMap!==current)return;status.hidden=true;branchMap.resize();const field={ko:'name_ko',en:'name_en',ja:'name_ja',zh:'name_zh-Hans','zh-TW':'name_zh-Hant'}[state.language]||'name_en';for(const layer of ['settlement-label','settlement-subdivision-label','poi-label','road-label'])if(current.getLayer(layer))current.setLayoutProperty(layer,'text-field',['coalesce',['get',field],['get','name']]);});
      branchMap.on('error',()=>{if(branchMap===current&&!current.isStyleLoaded()){status.hidden=false;status.textContent=branchCopy()[2];}});
      items.forEach((item,i)=>{if(!Number.isFinite(item.lat)||!Number.isFinite(item.lng))return;const pin=document.createElement('button');pin.type='button';pin.className='branch-map-pin';pin.dataset.branchId=item.id;pin.innerHTML=window.BUSAN_CATEGORY_ICON(pinCategoryFor(item))+`<b class="map-category-order">${i+1}</b>`;pin.setAttribute('aria-label',`${i+1}. ${branchName(item)}`);pin.addEventListener('click',e=>{e.stopPropagation();select(item.id);});branchMarkers.push(new mapboxgl.Marker({element:pin,anchor:'center'}).setLngLat([item.lng,item.lat]).addTo(branchMap));});
      fitBranches();
    }catch{status.textContent=branchCopy()[2];}
  };
  let map=null,markers=[],retained=null,lastFilter=null;
  const dispose=()=>{markers.forEach(m=>m.remove());markers=[];map?.remove();map=null;lastFilter=null;};
  storeMap=()=>{
    if(brands[state.brand]?.active===false){state.brand=brands.findIndex(b=>b.active!==false);state.mapLocal=true;state.realStoreId=null;}
    const t=copy(),list=visible(),labels=filterLabels();
    const intro=({ko:['이벤트 둘러보기','취향에 맞는 이벤트를 찾고,','가고 싶은 매장을 발견해요.'],en:['Discover events','Find events that match your taste,','and discover your next shopping stop.'],ja:['イベントを探す','好みに合うイベントを見つけて、','行きたいお店に出会いましょう。'],zh:['发现活动','寻找符合喜好的活动，','发现想去的店铺。']})[state.language]||['이벤트 둘러보기','취향에 맞는 이벤트를 찾고,','가고 싶은 매장을 발견해요.'];
    return head()+`<section class="store-mapbox-page"><div class="pass-title store-page-intro"><h2>${intro[0]}</h2></div><div class="store-filter-group"><h3>${labels[1]}</h3><nav class="store-category-filters" aria-label="${labels[1]}">${categories.map(name=>`<button data-store-category="${name}" class="${category()===name?'active':''}" aria-pressed="${category()===name}">${window.BUSAN_CATEGORY_ICON?.(name)||''}<span>${categoryLabel(name)}</span></button>`).join('')}</nav></div><details class="store-refine" ${state.storeRefineOpen?'open':''}><summary><span><strong>필터</strong></span><span class="store-refine-value">${[regionLabel(state.storeRegion||'부산 전체'),state.storeStatus&&state.storeStatus!=='all'?statusOptions.find(([key])=>key===state.storeStatus)?.[1]:null,state.storeFee&&state.storeFee!=='all'?feeOptions.find(([key])=>key===state.storeFee)?.[1]:null].filter(Boolean).join(' · ')}<span aria-hidden="true">⌄</span></span></summary><div class="store-refine-body">${filterBody()}</div></details>${results(list,t)}</section>`;
  };
  const status=ready=>{
    const loading=document.querySelector('.store-map-loading'),error=document.querySelector('.store-map-error');
    if(loading)loading.hidden=ready!=='loading';if(error)error.hidden=ready!=='error';
    const host=document.querySelector('#storeMapbox');if(host)host.dataset.mapState=ready;
  };
  const localize=()=>{
    if(!map?.isStyleLoaded())return;
    const field={ko:'name_ko',en:'name_en',ja:'name_ja',zh:'name_zh-Hans','zh-TW':'name_zh-Hant'}[state.language]||'name_en';
    for(const id of ['country-label','state-label','settlement-label','settlement-subdivision-label','poi-label','road-label'])if(map.getLayer(id))map.setLayoutProperty(id,'text-field',['coalesce',['get',field],['get','name']]);
  };
  const select=id=>{
    const item=visible().find(s=>s.id===id);
    state.realStoreId=item?.id||null;if(!item)return;window.BUSAN_ANALYTICS?.track('event_store_selected',{event_id:window.BUSAN_EVENT_CATALOG.find(e=>e.brand===item.brand)?.id,store_id:item.id});
    window.BUSAN_OPEN_EVENT_DETAIL?.(item);
  };
  const preview=id=>{
    const item=visible().find(s=>s.id===id),panel=document.querySelector('.store-location-detail');if(!item||!panel)return;
    state.realStoreId=item.id;
    const campaign=window.BUSAN_EVENT_CATALOG.find(c=>c.brand===item.brand),event=window.BUSAN_EVENT_DETAILS[item.brand]||{},labels=({ko:['자세히 보기','소개 닫기'],en:['View details','Close preview'],ja:['詳しく見る','紹介を閉じる'],zh:['查看详情','关闭介绍']})[state.language]||['자세히 보기','소개 닫기'];
    panel.innerHTML=`<button class="store-preview-close" data-store-preview-close aria-label="${labels[1]}">×</button><div class="store-preview-heading">${campaign?.image?`<img src="assets/banners/home-20261105/${esc(campaign.image)}" alt="" width="64" height="64">`:''}<div><small>${esc(categoryLabel(pinCategoryFor(item)))}</small><strong>${esc(item.name)}</strong></div></div><p class="store-preview-address">${esc(item.address)}</p><p class="store-preview-description">${esc(item.profile?.headline||event.title||campaign?.title||item.brand)}</p><button class="store-preview-more" data-store-detail="${esc(item.id)}">${labels[0]} <span aria-hidden="true">↗</span></button>`;
    panel.hidden=false;
    document.querySelectorAll('.real-store-pin').forEach(pin=>pin.setAttribute('aria-pressed',String(pin.dataset.storePin===id)));
    map?.easeTo({center:[item.lng,item.lat],offset:[0,-100],duration:450});
  };
  const sync=()=>{
    markers.forEach(m=>m.remove());markers=[];
    const list=visible().filter(s=>Number.isFinite(s.lat)&&Number.isFinite(s.lng));
    // One physical point, one marker; preserve a selectable row for every event.
    const groups=new Map();
    for(const item of list){const key=`${item.lng},${item.lat}`;if(!groups.has(key))groups.set(key,[]);groups.get(key).push(item);}
    for(const items of groups.values()){
      const first=items[0],pin=document.createElement('button');pin.type='button';pin.className='real-store-pin';
      const pinCategory=pinCategoryFor(first);pin.dataset.pinCategory=pinCategory;
      pin.dataset.storePins=JSON.stringify(items.map(item=>item.id));
      if(items.length===1)pin.dataset.storePin=first.id;
      pin.setAttribute('aria-label',items.length===1?`${categoryLabel(pinCategory)} · ${first.name}`:`${items.map(item=>item.brand).join(' · ')} · 이벤트 ${items.length}개`);
      pin.setAttribute('aria-pressed','false');
      pin.innerHTML=categoryPinIcon(pinCategory)+(items.length>1?`<span class="store-map-group-count">${items.length}</span>`:'');
      pin.addEventListener('click',()=>{
        if(items.length===1){preview(first.id);return;}
        const panel=document.querySelector('.store-location-detail');if(!panel)return;
        panel.innerHTML=`<button class="store-preview-close" data-store-preview-close aria-label="닫기">×</button><h4>방문할 이벤트를 선택하세요 · ${items.length}개</h4><div class="store-map-group-choices">${items.map(item=>{const event={...window.BUSAN_EVENT_DETAILS[item.brand],...item.eventOverrides};return `<button type="button" data-store-detail="${esc(item.id)}"><strong>${esc(event.title||item.name)}</strong><span>${esc(item.name)}</span></button>`;}).join('')}</div>`;
        panel.hidden=false;
      });
      markers.push(new mapboxgl.Marker({element:pin,anchor:'center'}).setLngLat([first.lng,first.lat]).addTo(map));
    }
    const filter=`${category()}/${state.mapLocal?'all':state.brand}/${state.storeRegion||''}/${state.storeStatus||'all'}/${state.storeFee||'all'}/${list.map(item=>item.id).join(',')}`;
    if(filter!==lastFilter){
      if(list.length&&mapboxgl.LngLatBounds){
        const bounds=new mapboxgl.LngLatBounds();list.forEach(item=>bounds.extend([item.lng,item.lat]));
        map.fitBounds(bounds,{padding:48,maxZoom:14,duration:0});
      }else map.jumpTo({...(regionViews[state.storeRegion]||window.BUSAN_MAPBOX_VIEWS[state.storeRegion||'BUSAN']||window.BUSAN_MAPBOX_VIEWS.BUSAN),padding:0});
      lastFilter=filter;
    }

    localize();
  };
  const originalBind=bindStoreMap;
  bindStoreMap=()=>{
    if(state.screen!=='stores')return originalBind();
    const host=document.querySelector('#storeMapbox');
    const strip=document.querySelector('.store-brand-filters'),active=strip?.querySelector('.active');
    if(strip&&active)strip.scrollLeft=Math.max(0,active.offsetLeft-strip.offsetLeft-(strip.clientWidth-active.offsetWidth)/2);
    if(!host)return;
    if(!map){
      if(!window.mapboxgl||!window.BUSAN_MAPBOX_CONFIG?.token){status('error');return;}
      try{
        mapboxgl.accessToken=window.BUSAN_MAPBOX_CONFIG.token;
        map=new mapboxgl.Map({container:host,style:window.BUSAN_BASEMAP_STYLE||window.BUSAN_MAPBOX_CONFIG.style,...window.BUSAN_MAPBOX_VIEWS.BUSAN,cooperativeGestures:true,performanceMetricsCollection:false,attributionControl:false});
   window.BUSAN_STYLE_MAP?.(map);
        map.addControl(new mapboxgl.AttributionControl({compact:true}),'bottom-right');
        const current=map;
        map.on('load',()=>{if(map!==current)return;status('ready');localize();map.resize();});
        map.on('error',()=>{if(map===current&&!map.isStyleLoaded())status('error');});
        sync();
      }catch{dispose();status('error');}
    }

  };
  const originalRender=render;
  render=()=>{
    retained=state.screen==='stores'&&state.storeView==='map'&&map?document.querySelector('#storeMapbox'):null;
    if(state.screen!=='stores'||state.storeView!=='map')dispose();
    disposeBranches();
    originalRender();
    if(retained){const host=document.querySelector('#storeMapbox');if(host){host.replaceWith(retained);map.resize();sync();status(map.isStyleLoaded()?'ready':'loading');}else dispose();retained=null;}
  };
  document.addEventListener('click',e=>{
    if(e.target.closest('[data-store-preview-close]')){document.querySelector('.store-location-detail').hidden=true;state.realStoreId=null;document.querySelectorAll('.real-store-pin').forEach(pin=>pin.setAttribute('aria-pressed','false'));return;}
    const filterTab=e.target.closest('[data-store-filter-tab]');if(filterTab){state.storeFilterTab=filterTab.dataset.storeFilterTab;state.storeRefineOpen=true;render();return;}
    const detailOption=e.target.closest('[data-store-status],[data-store-fee]');if(detailOption){if(detailOption.hasAttribute('data-store-status'))state.storeStatus=detailOption.dataset.storeStatus;else state.storeFee=detailOption.dataset.storeFee;state.realStoreId=null;state.storeRefineOpen=true;render();return;}
    const view=e.target.closest('[data-store-view]');if(view){state.storeView=view.dataset.storeView;render();return;}
    const open=e.target.closest('[data-store-event-open]');if(open){const item=visible().find(s=>s.id===open.dataset.storeEventOpen);if(!item)return;const matching=visible().filter(s=>s.brand===item.brand);if(matching.length===1)select(item.id);else{const panel=document.querySelector(`[data-store-event-branches="${item.id}"]`);const opening=panel.hidden;disposeBranches();document.querySelectorAll('[data-store-event-branches]').forEach(other=>{other.hidden=true;});document.querySelectorAll('[data-store-event-open]').forEach(button=>button.setAttribute('aria-expanded','false'));panel.hidden=!opening;open.setAttribute('aria-expanded',String(opening));if(opening)mountBranches(panel,matching);}return;}
    if(e.target.closest('[data-branch-overview]')){fitBranches(500);return;}
    const detail=e.target.closest('[data-store-detail]');if(detail){select(detail.dataset.storeDetail);return;}
    if(e.target.closest('[data-store-reset]')){state.storeRegion=null;state.storeStatus='all';state.storeFee='all';state.storeCategory='전체';state.mapLocal=true;render();return;}
    const brand=e.target.closest('[data-store-brand]'),region=e.target.closest('[data-store-region]'),zoom=e.target.closest('[data-store-zoom]'),categoryButton=e.target.closest('[data-store-category]');
    if(categoryButton&&categories.includes(categoryButton.dataset.storeCategory)){state.storeCategory=categoryButton.dataset.storeCategory;state.mapLocal=true;state.realStoreId=null;render();document.querySelector('.store-results-toolbar')?.scrollIntoView?.({block:'start',behavior:window.matchMedia?.('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});}
    if(brand&& (brand.dataset.storeBrand==='all'||matchesCategory(brands[Number(brand.dataset.storeBrand)]?.name))){state.mapLocal=brand.dataset.storeBrand==='all';if(!state.mapLocal)state.brand=Number(brand.dataset.storeBrand);state.realStoreId=null;render();}
    if(region){state.storeRegion=region.dataset.storeRegion||null;state.realStoreId=null;state.storeRefineOpen=true;render();}
    if(zoom){if(zoom.dataset.storeZoom==='in')map?.zoomIn();else map?.zoomOut();}
    if(e.target.closest('[data-store-map-retry]')){dispose();status('loading');bindStoreMap();}
  });
})();
