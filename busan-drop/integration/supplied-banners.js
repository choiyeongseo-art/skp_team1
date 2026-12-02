/* Keep product brand indices stable; register supplied brands and artwork separately. */
(() => {
  for(const brand of [
 ...[
  {
    "name": "세상은 어떻게 읽히는가",
    "logo": "세상은 어떻게 읽히는가",
    "cat": "로컬",
    "sale": "세상은 어떻게 읽히는가",
    "desc": "을숙도에서 작품과 세계의 의미를 새롭게 해석하는 전시입니다."
  },
  {
    "name": "밀락루체페스타",
    "logo": "밀락루체페스타",
    "cat": "로컬",
    "sale": "제3회 밀락루체페스타 · 동백개화전",
    "desc": "민락수변공원에서 동백꽃을 모티프로 한 빛과 바다의 야경을 만나는 겨울 이벤트입니다.",
    "asset": "millak-luce-2026.png"
  },
  {
    "name": "해운대 북극곰축제",
    "logo": "해운대 북극곰축제",
    "cat": "로컬",
    "sale": "제40회 해운대 북극곰축제",
    "desc": "해운대 겨울바다를 무대로 전야·마켓과 바다수영 프로그램이 안내된 축제입니다.",
    "asset": "polar-bear-40-2027.png"
  },
  {
    "name": "이환 애니메이트 부산",
    "logo": "이환 애니메이트 부산",
    "cat": "팝업",
    "sale": "『이환』2026 페어 in animate · 부산점 확인 중",
    "desc": "게임 『이환』 관련 굿즈와 구매 특전이 안내된 매장 페어입니다. 부산점 조건은 재확인이 필요합니다.",
    "asset": "nte-animate-2026.jpg"
  }
],
    ...[
  {
    "name": "해운대 빛축제",
    "logo": "해운대 빛축제",
    "cat": "로컬",
    "sale": "제13회 해운대 빛축제",
    "desc": "구남로와 백사장에서 심해를 테마로 한 빛 조형물과 미디어아트를 관람할 수 있습니다."
  },
  {
    "name": "광복로 스트릿페스타",
    "logo": "광복로 스트릿페스타",
    "cat": "로컬",
    "sale": "12월 스트릿페스타 앤 발코니뮤직쇼",
    "desc": "12월 5일은 퍼레이드·거리 공연·플리마켓, 12일과 19일은 발코니 라이브 공연이 열립니다."
  },
  {
    "name": "부산브릿지마라톤",
    "logo": "부산브릿지마라톤",
    "cat": "로컬",
    "sale": "2026 부산브릿지마라톤",
    "desc": "42.195km 풀코스와 10km 로드레이스입니다. 총 모집 규모는 12,000명입니다."
  },
  {
    "name": "케이펫페어 부산",
    "logo": "케이펫페어 부산",
    "cat": "로컬",
    "sale": "2026 케이펫페어 부산 시즌2",
    "desc": "반려동물용품 박람회입니다. 사전등록 또는 현장등록으로 입장할 수 있습니다."
  },
  {
    "name": "모이프",
    "logo": "모이프",
    "cat": "팝업",
    "sale": "모이프 팝업스토어",
    "desc": "신세계 센텀시티 백화점 지하2층에서 모이프 팝업스토어가 열립니다."
  },
  {
    "name": "랑콤",
    "logo": "랑콤",
    "cat": "뷰티",
    "sale": "랑콤 2026년 홀리데이 세트",
    "desc": "신세계 센텀시티에서 랑콤의 홀리데이 세트를 소개합니다."
  },
  {
    "name": "라부르켓",
    "logo": "라부르켓",
    "cat": "뷰티",
    "sale": "라부르켓 신상품 론칭",
    "desc": "신세계 센텀시티에서 라부르켓 신상품을 소개합니다."
  },
  {
    "name": "부산식품박람회",
    "logo": "부산식품박람회",
    "cat": "푸드",
    "sale": "2026 FOOD FAIR 부산 하반기",
    "desc": "농특산물과 커피·베이커리 등을 소개하는 식품 박람회입니다."
  },
  {
    "name": "부산국제주류&와인박람회",
    "logo": "부산국제주류&와인박람회",
    "cat": "푸드",
    "sale": "2026 부산국제주류&와인박람회",
    "desc": "와인·맥주·전통주·증류주를 소개하는 박람회입니다. 입장 시 신분증을 지참해야 합니다."
  },
  {
    "name": "파라다이스 부티크",
    "logo": "파라다이스 부티크",
    "cat": "디저트",
    "sale": "THE WONDER OF CHRISTMAS · 크리스마스 케이크",
    "desc": "파라다이스 부티크의 크리스마스 케이크 컬렉션입니다. 공지 기간과 실제 픽업일은 구분해 확인해 주세요."
  },
  {
    "name": "롯데호텔 부산",
    "logo": "롯데호텔 부산",
    "cat": "숙박",
    "sale": "롯데호텔 부산 Pusan in Busan",
    "desc": "헤리티지 객실 1박과 한정판 키트·객실 키가 포함됩니다. 객실형·조식형·홈파티형이 있습니다."
  },
  {
    "name": "탑텐 블랙프라이데이",
    "logo": "탑텐 블랙프라이데이",
    "cat": "패션",
    "sale": "탑텐 2026 블랙프라이데이 · 부산 확인 중",
    "desc": "부산 매장 참여 여부와 이벤트 기간을 확인 중입니다."
  },
  {
    "name": "무신사 스탠다드",
    "logo": "무신사 스탠다드",
    "cat": "패션",
    "sale": "무신사 스탠다드 겨울 블랙프라이데이 · 부산 확인 중",
    "desc": "무신사 모이벤트는 11월 22일 19:00 시작으로 안내됐습니다. 부산 스탠다드 매장 참여와 적용 혜택은 확인 중입니다."
  }
],
    ...[
  {
    "name": "부산 핸드메이드페어",
    "logo": "부산 핸드메이드페어",
    "cat": "로컬",
    "sale": "2026 부산 핸드메이드페어 윈터",
    "desc": "공예·디자인·생활용품을 둘러보고 구매하는 겨울 전시."
  },
  {
    "name": "부산국제아동도서전",
    "logo": "부산국제아동도서전",
    "cat": "로컬",
    "sale": "2026 부산국제아동도서전",
    "desc": "그림책과 어린이 출판 콘텐츠, 작가 강연과 워크숍을 만나는 도서전."
  },
  {
    "name": "크리스마스 빌리지 부산",
    "logo": "크리스마스 빌리지 부산",
    "cat": "로컬",
    "sale": "크리스마스 빌리지 부산 2026",
    "desc": "산타 퍼레이드와 공연, 겨울 먹거리와 선물 상점을 만나는 야외 축제."
  },
  {
    "name": "오토니엘",
    "logo": "오토니엘",
    "cat": "로컬",
    "sale": "장-미셸 오토니엘 《사랑 안의 미로》",
    "desc": "유리 조형과 빛을 활용한 장-미셸 오토니엘의 개인전."
  }
],
    ...[
  {
    "name": "라푀유",
    "logo": "라푀유",
    "cat": "디저트",
    "sale": "라푀유 모찌 판매 안내 — 확인 중",
    "desc": "신세계 센텀시티의 모찌 판매 여부와 한정 이벤트 일정은 확인 전입니다."
  },
  {
    "name": "캐치! 티니핑",
    "logo": "캐치! 티니핑",
    "cat": "팝업",
    "sale": "쥬얼스타 캐치! 티니핑 팝업 — 부산 일정 확인 중",
    "desc": "제작사가 발표한 티니핑 순회 팝업. 부산 지점 세부 일정은 공식 확인 전입니다."
  }
],
    ...[
  {
    "name": "캡랩",
    "logo": "캡랩",
    "cat": "팝업",
    "sale": "삼정타워 캡랩 팝업",
    "desc": "삼정타워 2층에서 모자를 꾸미는 캡랩 팝업."
  },
  {
    "name": "노배드바이브스",
    "logo": "노배드바이브스",
    "cat": "팝업",
    "sale": "삼정타워 노배드바이브스 초코겹겹이찹쌀떡 팝업",
    "desc": "삼정타워 1층에서 12겹 초코겹겹이찹쌀떡을 소개하는 팝업."
  }
],
    {name:'몬치치',logo:'MONCHHICHI',cat:'팝업',sale:'몬치치',desc:'몬치치 브랜드와 팝업 소식',asset:'monchhichi-restored-20261112.png'},
    {name:'티파니앤코',logo:'TIFFANY & CO.',cat:'패션',sale:'티파니앤코',desc:'티파니앤코 주얼리 브랜드 소식',asset:'tiffany.jpg'},
    {name:'와키윌리',logo:'WACKY WILLY',cat:'패션',sale:'리센느 원이도 빠진 와키윌리 패션',desc:'와키윌리 × 리센느 원이 부산본점 팝업',asset:'wackywilly-user-20261106.png'},
    {name:'참치학교',logo:'TUNA SCHOOL',cat:'팝업',sale:'참치학교 광복점 팝업',desc:'광복점 B1에서 만나는 참치학교',asset:'tunaschool-photo-20261112.jpeg'},
    {"name": "원피스 무기와라 스토어", "logo": "MUGIWARA STORE", "cat": "굿즈", "sale": "무기와라 스토어 팝업", "desc": "서면에 모인 밀짚모자 굿즈. 원피스 캐릭터 상품과 한국 오리지널 굿즈를 부산본점에서 만나보세요.", "asset": "mugiwara-poster-20261112.webp"},
    {"name": "와이잭", "logo": "YJACK", "cat": "패션", "sale": "와이잭 동부산 팝업", "desc": "기장에서 만나는 와이잭 특가. 티셔츠·팬츠와 시그니처·캐시미어 라인을 동부산점 팝업에서 살펴보세요.", "asset": "yjack-user-20261106.png"},
    {"name": "젤라또 피케", "logo": "GELATO PIQUE", "cat": "패션", "sale": "젤라또 피케 룸웨어 · 부산본점", "desc": "서면에서 만나는 포근한 룸웨어. 젤라또 피케의 룸웨어와 잡화, 구매금액별 사은품을 만나보세요.", "asset": "gelatopique-user-20261106.png"},
    {"name": "리락쿠마·스미코구라시", "logo": "SAN-X", "cat": "굿즈", "sale": "리락쿠마·스미코구라시 굿즈 · 부산본점", "desc": "서면에서 만나는 산엑스 친구들. 리락쿠마·스미코구라시 캐릭터 상품과 코구마르쉐 특별상품을 만나보세요.", "asset": "sanx-user-20261112.png"},
    {"name": "메이플스토리", "logo": "MAPLESTORY", "cat": "팝업", "sale": "메이플스토리 체험·굿즈 · 롯데월드 부산", "desc": "기장에서 만나는 메이플 월드. 캐릭터 만들기·모바일 스탬프 랠리·공연·포토존과 굿즈를 즐기는 가을 시즌 축제예요.", "asset": "maplestory-poster-20261112.jpg"},
{
  "name": "시그니엘 부산",
  "logo": "시그니엘 부산",
  "cat": "숙박",
  "sale": "시그니엘 부산 · 해운대 숙박 패키지",
  "desc": "해운대 바다 곁에서 즐기는 디저트·프라이빗 다이닝·캔들 패키지와 브랜드 페스타를 살펴보세요.",
  "asset": "signiel-user-20261112.png"
},
{
  "name": "웨스틴 조선 부산",
  "logo": "웨스틴 조선 부산",
  "cat": "숙박",
  "sale": "해운대에서 누리는 쓱데이",
  "desc": "객실 단독·조식·스위트 특가와 별도 다이닝 오퍼를 선택해 해운대에서 쉬어가세요.",
  "asset": "westin-josun.svg"
},
{
  "name": "그랜드 조선 부산",
  "logo": "그랜드 조선 부산",
  "cat": "숙박",
  "sale": "그랜드 조선 부산 · 객실 패키지",
  "desc": "디럭스·키즈 객실과 조식·스위트 패키지, 별도 다이닝 오퍼로 나만의 휴식을 준비하세요.",
  "asset": "grand-josun.svg"
},
{
  "name": "해리포터 마호도코로",
  "logo": "HARRY POTTER",
  "cat": "굿즈",
  "sale": "해리포터 마호도코로 굿즈 · 서면",
  "desc": "해리포터 세계관을 담은 가방·파우치·양말 등 생활 잡화를 만나보세요. 부산점 구매 사은품과 온라인 기획전은 각각의 조건을 확인해주세요.",
  "asset": "harrypotter-user-20261112.png"
},
{
  "name": "히나쿠우",
  "logo": "HINAKUU",
  "cat": "굿즈",
  "sale": "히나쿠우 캐릭터 굿즈 · 부산 팝업",
  "desc": "히나쿠우 캐릭터 굿즈와 코지하우스 상품을 만나보세요. 구매금액별 포토카드와 SNS 후기 엽서 등 조건별 선물을 확인할 수 있어요.",
  "asset": "hinakuu-user-20261106.png"
},
{
  "name": "달달더마켓",
  "logo": "달달더마켓",
  "cat": "로컬",
  "sale": "달달더마켓 · 부산 디저트 16곳 한자리에",
  "desc": "부산 지역 디저트·간식 브랜드 16개사가 참여하는 기간 한정 판매전. 미리 만나는 크리스마스를 테마로 베이커리·천연 아이스크림·음료 등 다양한 간식을 소개해요.",
  "asset": "daldal-poster-20261112.jpg"
},
{
  "name": "광안리 M 드론×레이저쇼",
  "logo": "광안리 M 드론×레이저쇼",
  "cat": "로컬",
  "sale": "성의 수호자 with 레이저쇼",
  "desc": "11월 21일 광안리 밤하늘에서 만나는 드론과 레이저 결합 공연. 19시·21시 두 차례, 회당 약 24분 동안 진행돼요.",
  "asset": "gwangalli-poster-20261112.jpg"
},
{
  "name": "G-STAR",
  "logo": "G-STAR",
  "cat": "로컬",
  "sale": "신작 게임을 만나는 부산 벡스코",
  "desc": "11월 19~22일 벡스코에서 열리는 일반 관람 BTC 게임 전시. 관람 전날까지 온라인 예매가 필요하며 현장 판매는 없어요. 부스별 체험·굿즈·대기·연령 조건은 각각 확인해주세요.",
  "asset": "gstar-poster-20261112.jpg"
}
  ]){
    if(!brands.some(existing=>existing.name===brand.name))brands.push({...brand,verified:false,start:null,end:null,period:'공식 일정 확인 전',reported:'미등록',source:'',url:'',categories:[],supplied:true});
  }
  // Register only this research batch; existing brand indices stay stable.
  for(const brand of [
  {
    "name": "광복로·산복하늘 빛축제",
    "logo": "광복로·산복하늘 빛축제",
    "cat": "로컬",
    "sale": "2026 광복로 겨울빛 트리축제 & 산복하늘 빛의 거리 · 운영계획",
    "desc": "광복로와 중구 산복도로에 겨울 빛 조형물을 설치하는 연계 사업입니다.",
    "source": "https://eminwon.bsjunggu.go.kr/emwp/jsp/ofr/FileDown.jsp?user_file_nm=%EA%B3%BC%EC%97%85%EC%A7%80%EC%8B%9C%EC%84%9C_2026%20%EA%B4%91%EB%B3%B5%EB%A1%9C%20%EA%B2%A8%EC%9A%B8%EB%B9%9B%20%ED%8A%B8%EB%A6%AC%EC%B6%95%EC%A0%9C_%EC%83%88%EB%A1%9C%EA%B3%B5%EA%B3%A0.hwpx&sys_file_nm=%EA%B3%BC%EC%97%85%EC%A7%80%EC%8B%9C%EC%84%9C_2026%20%EA%B4%91%EB%B3%B5%EB%A1%9C%20%EA%B2%A8%EC%9A%B8%EB%B9%9B%20%ED%8A%B8%EB%A6%AC%EC%B6%95%EC%A0%9C_%EC%83%88%EB%A1%9C%EA%B3%B5%EA%B3%A0_ofr_ofr_A3DNr5U7OABSnABP_20260825171900380_2.hwpx&file_path=/ntishome/file/upload/ofr/ofr/20260825",
    "url": "https://eminwon.bsjunggu.go.kr/emwp/jsp/ofr/FileDown.jsp?user_file_nm=%EA%B3%BC%EC%97%85%EC%A7%80%EC%8B%9C%EC%84%9C_2026%20%EA%B4%91%EB%B3%B5%EB%A1%9C%20%EA%B2%A8%EC%9A%B8%EB%B9%9B%20%ED%8A%B8%EB%A6%AC%EC%B6%95%EC%A0%9C_%EC%83%88%EB%A1%9C%EA%B3%B5%EA%B3%A0.hwpx&sys_file_nm=%EA%B3%BC%EC%97%85%EC%A7%80%EC%8B%9C%EC%84%9C_2026%20%EA%B4%91%EB%B3%B5%EB%A1%9C%20%EA%B2%A8%EC%9A%B8%EB%B9%9B%20%ED%8A%B8%EB%A6%AC%EC%B6%95%EC%A0%9C_%EC%83%88%EB%A1%9C%EA%B3%B5%EA%B3%A0_ofr_ofr_A3DNr5U7OABSnABP_20260825171900380_2.hwpx&file_path=/ntishome/file/upload/ofr/ofr/20260825",
    "start": "2026-12-04",
    "end": "2027-01-31",
    "verified": false,
    "asset": null,
    "categories": [],
    "supplied": true
  },
  {
    "name": "서면 빛축제",
    "logo": "서면 빛축제",
    "cat": "로컬",
    "sale": "2026 서면 빛 축제",
    "desc": "서면1번가에서 빛 조형물과 포토존을 만나는 겨울 축제입니다.",
    "source": "https://www.busan.go.kr/eng/bsevents/1762644",
    "url": "https://www.busan.go.kr/eng/bsevents/1762644",
    "start": "2026-10-29",
    "end": "2027-02-14",
    "verified": true,
    "asset": "seomyeon-light-2026-official.jpg",
    "categories": [],
    "supplied": true
  },
  {
    "name": "온천천 빛축제",
    "logo": "온천천 빛축제",
    "cat": "로컬",
    "sale": "제4회 온천천 빛축제 · 운영계획",
    "desc": "동래역부터 세병교까지 온천천 좌안을 꾸미는 겨울 빛축제 계획입니다.",
    "source": "https://www.g2b.go.kr/pn/pnp/pnpe/UntyAtchFile/downloadFile.do?bidPbancNo=R26BK01609455&bidPbancOrd=000&fileSeq=2&fileType=&prcmBsneSeCd=03",
    "url": "https://www.g2b.go.kr/pn/pnp/pnpe/UntyAtchFile/downloadFile.do?bidPbancNo=R26BK01609455&bidPbancOrd=000&fileSeq=2&fileType=&prcmBsneSeCd=03",
    "start": "2026-12-18",
    "end": "2027-01-31",
    "verified": false,
    "asset": null,
    "categories": [],
    "supplied": true
  },
  {
    "name": "해운대 산타런",
    "logo": "해운대 산타런",
    "cat": "로컬",
    "sale": "런 웨스틴: 해운대 산타런",
    "desc": "해운대 명소를 약 4km 달리는 사전 신청형 크리스마스 러닝 이벤트입니다.",
    "source": "https://www.shinsegaegroupnewsroom.com/the-westin-josun-busan-winter-bubble-chocolat-package/",
    "url": "https://www.shinsegaegroupnewsroom.com/the-westin-josun-busan-winter-bubble-chocolat-package/",
    "start": "2026-12-06",
    "end": "2026-12-06",
    "verified": true,
    "asset": null,
    "categories": [],
    "supplied": true
  },
  {
    "name": "부산국제매직페스티벌 크리스마스",
    "logo": "부산국제매직페스티벌 크리스마스",
    "cat": "로컬",
    "sale": "2026 부산국제매직페스티벌 크리스마스특집 매직갈라쇼",
    "desc": "12월 두 주말에 서로 다른 공연장에서 열리는 크리스마스 마술 공연입니다.",
    "source": "https://www.hibimf.org/105",
    "url": "https://www.hibimf.org/105",
    "start": "2026-12-12",
    "end": "2026-12-26",
    "verified": true,
    "asset": null,
    "categories": [],
    "supplied": true
  }
])if(!brands.some(existing=>existing.name===brand.name))brands.push(brand);
  for(const brand of [
  {
    "name": "센텀 홀리데이 마켓",
    "logo": "센텀 홀리데이 마켓",
    "cat": "팝업",
    "sale": "신세계 센텀시티 홀리데이 마켓",
    "desc": "크리스마스 소품과 선물 브랜드를 만나는 시즌 마켓입니다.",
    "source": "https://www.shinsegaegroupnewsroom.com/shinsegae-christmas-reveals-landmark-square/",
    "url": "https://www.shinsegaegroupnewsroom.com/shinsegae-christmas-reveals-landmark-square/",
    "start": "2026-11-27",
    "end": "2026-12-30",
    "verified": true,
    "asset": "popup14-holiday.webp",
    "categories": [],
    "supplied": true
  },
  {
    "name": "파티스크루",
    "logo": "파티스크루",
    "cat": "팝업",
    "sale": "PATISCREW in Busan · 파티스크루 인 부산",
    "desc": "부산의 풍경을 캐릭터 굿즈와 만들기 체험으로 만나는 팝업입니다.",
    "source": "https://www.busan.go.kr/nbtnewsBU/1761762",
    "url": "https://www.busan.go.kr/nbtnewsBU/1761762",
    "start": "2026-11-02",
    "end": "2026-12-31",
    "verified": true,
    "asset": null,
    "categories": [],
    "supplied": true
  },
  {
    "name": "UGG 부산 팝업",
    "logo": "UGG 부산 팝업",
    "cat": "팝업",
    "sale": "UGG WITH WONYOUNG 팝업",
    "desc": "장원영과 함께하는 Born to Feel 캠페인의 UGG 팝업입니다.",
    "source": "https://www.lotteshopping.com/shpgnews/shpgnewsDetail?shpgNewsNo=SNM00000000000569339",
    "url": "https://www.lotteshopping.com/shpgnews/shpgnewsDetail?shpgNewsNo=SNM00000000000569339",
    "start": "2026-10-28",
    "end": "2026-12-31",
    "verified": true,
    "asset": "popup14-ugg.jpg",
    "categories": [],
    "supplied": true
  },
  {
    "name": "SUBU 부산 팝업",
    "logo": "SUBU 부산 팝업",
    "cat": "팝업",
    "sale": "SUBU 센텀시티 팝업 · 공식 확인 필요",
    "desc": "보도에서 안내한 겨울 패딩 샌들 팝업입니다.",
    "source": "https://www.industrynews.co.kr/news/articleView.html?idxno=88336",
    "url": "https://www.industrynews.co.kr/news/articleView.html?idxno=88336",
    "start": null,
    "end": "2026-12-17",
    "verified": false,
    "asset": null,
    "categories": [],
    "supplied": true
  },
  {
    "name": "빈티지뮤지엄",
    "logo": "빈티지뮤지엄",
    "cat": "팝업",
    "sale": "빈티지뮤지엄 센텀시티 Pop-Up",
    "desc": "캐릭터 인형과 생활 잡화를 선보이는 팝업입니다.",
    "source": "https://www.lotteshopping.com/shpgnews/shpgnewsDetail?shpgNewsNo=SNM00000000000561621",
    "url": "https://www.lotteshopping.com/shpgnews/shpgnewsDetail?shpgNewsNo=SNM00000000000561621",
    "start": "2026-09-27",
    "end": "2026-12-31",
    "verified": true,
    "asset": "popup14-vintage.jpg",
    "categories": [],
    "supplied": true
  },
  {
    "name": "아프리시테",
    "logo": "아프리시테",
    "cat": "팝업",
    "sale": "아프리시테 센텀시티 팝업 · 공식 확인 필요",
    "desc": "26FW Quiet Apricity 모피 컬렉션을 선보인다고 보도된 팝업입니다.",
    "source": "https://www.newspim.com/news/view/20261116000298",
    "url": "https://www.newspim.com/news/view/20261116000298",
    "start": "2026-11-13",
    "end": "2026-12-08",
    "verified": false,
    "asset": null,
    "categories": [],
    "supplied": true
  },
  {
    "name": "이루마 군 클럽데빌",
    "logo": "이루마 군 클럽데빌",
    "cat": "팝업",
    "sale": "악마에 입문했습니다! 이루마 군 「클럽★데빌」 부산 페어",
    "desc": "이루마 군 마피아 외전의 일러스트 굿즈와 구매 특전을 만나는 부산점 페어입니다.",
    "source": "https://www.animate-onlineshop.co.kr/board/view.php?bdId=event&sno=525",
    "url": "https://www.animate-onlineshop.co.kr/board/view.php?bdId=event&sno=525",
    "start": "2026-11-21",
    "end": "2026-12-06",
    "verified": true,
    "asset": "popup14-iruma.jpeg",
    "categories": [],
    "supplied": true
  },
  {
    "name": "호빵맨 겨울빵학",
    "logo": "호빵맨 겨울빵학",
    "cat": "팝업",
    "sale": "호빵맨의 겨울빵학 in BUSAN",
    "desc": "호빵맨 캐릭터 한정 굿즈와 이벤트를 만나는 겨울 팝업입니다.",
    "source": "https://www.instagram.com/p/DfyIDc-gejP/",
    "url": "https://www.instagram.com/p/DfyIDc-gejP/",
    "start": "2026-12-04",
    "end": "2027-01-03",
    "verified": true,
    "asset": null,
    "categories": [],
    "supplied": true
  },
  {
    "name": "폴뮤지엄",
    "logo": "폴뮤지엄",
    "cat": "팝업",
    "sale": "폴뮤지엄 POP-UP STORE",
    "desc": "밍크 베스트와 재킷을 선보이는 모피 브랜드 팝업입니다.",
    "source": "https://www.lotteshopping.com/shpgnews/shpgnewsDetail?shpgNewsNo=SNM00000000000572964",
    "url": "https://www.lotteshopping.com/shpgnews/shpgnewsDetail?shpgNewsNo=SNM00000000000572964",
    "start": "2026-11-20",
    "end": "2026-12-10",
    "verified": true,
    "asset": "popup14-paul.jpg",
    "categories": [],
    "supplied": true
  },
  {
    "name": "타네무라 아리나 카페",
    "logo": "타네무라 아리나 카페",
    "cat": "팝업",
    "sale": "타네무라 아리나 30주년 × 애니메이트 카페 부산점",
    "desc": "작가 데뷔 30주년을 기념한 콜라보 메뉴·굿즈·특전 행사입니다.",
    "source": "https://x.com/animatecafe_bs/status/2098335745669038304",
    "url": "https://x.com/animatecafe_bs/status/2098335745669038304",
    "start": "2026-11-20",
    "end": "2026-12-15",
    "verified": true,
    "asset": "popup14-arina.jpg",
    "categories": [],
    "supplied": true
  }
])if(!brands.some(b=>b.name===brand.name))brands.push(brand);
  for(const brand of [
  {
    "name": "써니양모",
    "logo": "써니양모",
    "cat": "패션",
    "sale": "써니양모 팝업 · 최대 70% 할인",
    "desc": "메리노 울 러그·베개·신발 등을 판매하는 롯데백화점 센텀시티점 할인 행사입니다.",
    "source": "https://www.lotteshopping.com/shpgnews/shpgnewsDetail?shpgNewsNo=SNM00000000000569433",
    "url": "https://www.lotteshopping.com/shpgnews/shpgnewsDetail?shpgNewsNo=SNM00000000000569433",
    "start": "2026-11-06",
    "end": "2026-12-10",
    "verified": true,
    "asset": "foodbeauty-sunny.jpg",
    "categories": [],
    "supplied": true
  },
  {
    "name": "DANIEL’S TRUTH × PARADISE",
    "logo": "DANIEL’S TRUTH × PARADISE",
    "cat": "뷰티",
    "sale": "SCENT YOUR PARADISE with DANIEL’S TRUTH",
    "desc": "씨메르 향 테마 배스·시향 공간, 바 닉스 칵테일과 향수 클래스를 함께 선보이는 겨울 협업입니다.",
    "source": "https://www.busanparadisehotel.co.kr/front/event/eventView?P_SEQ=6608",
    "url": "https://www.busanparadisehotel.co.kr/front/event/eventView?P_SEQ=6608",
    "start": "2026-12-01",
    "end": "2027-02-28",
    "verified": true,
    "asset": "foodbeauty-daniels.jpg",
    "categories": [],
    "supplied": true
  },
  {
    "name": "산나비 × 애니플러스",
    "logo": "산나비 × 애니플러스",
    "cat": "푸드",
    "sale": "산나비 3주년 콜라보 카페 · 부산 서면",
    "desc": "산나비 캐릭터 음료·디저트와 콜라보 굿즈를 만나는 기간 한정 카페입니다.",
    "source": "https://spotts.kr/f/popup-2026-sanabi-aniplus-seomyeon",
    "url": "https://spotts.kr/f/popup-2026-sanabi-aniplus-seomyeon",
    "start": "2026-11-05",
    "end": "2026-12-20",
    "verified": false,
    "asset": "foodbeauty-sanabi.png",
    "categories": [],
    "supplied": true
  },
  {
    "name": "하얏트 플레이스 부산 연산",
    "logo": "하얏트 플레이스 부산 연산",
    "cat": "디저트",
    "sale": "하얏트 플레이스 부산 연산 크리스마스 케이크",
    "desc": "1호 사이즈 딸기·초콜릿 케이크를 사전 예약해 픽업하는 디저트 행사입니다.",
    "source": "https://kr.acrofan.com/detail.php?number=459724",
    "url": "https://kr.acrofan.com/detail.php?number=459724",
    "start": "2026-12-01",
    "end": "2026-12-31",
    "verified": false,
    "asset": null,
    "categories": [],
    "supplied": true
  }
])if(!brands.some(b=>b.name===brand.name))brands.push(brand);
  for(const patch of [
  {
    "name": "시그니엘 부산",
    "sale": "시그니엘 부산 · 숙박·다이닝·디저트",
    "desc": "숙박 패키지와 선셋 아워, 회원 다이닝 혜택, 비즈니스 프로그램·차오란 메뉴·시즌 케이크를 프로그램별 조건으로 확인하세요.",
    "start": "2026-01-01",
    "end": "2027-07-01",
    "url": "https://app.lottehotel.com/busan-signiel/ko/offers/dining"
  },
  {
    "name": "웨스틴 조선 부산",
    "sale": "웨스틴 조선 부산 · 연말 이벤트",
    "desc": "12월 31일 업장 이용 고객을 위한 New Year’s Toast와 기존 예약 상품의 적용 조건을 구분해 확인하세요.",
    "start": "2026-10-30",
    "end": "2026-12-31",
    "url": "https://www.shinsegaegroupnewsroom.com/the-westin-josun-busan-winter-bubble-chocolat-package/"
  },
  {
    "name": "파라다이스 부티크",
    "sale": "THE WONDER OF CHRISTMAS · 크리스마스 케이크",
    "desc": "파라다이스 부티크 베이커리의 크리스마스 케이크와 온라인 얼리버드 예약 혜택입니다.",
    "start": "2026-11-16",
    "end": "2026-12-25",
    "url": "https://www.busanparadisehotel.co.kr/front/event/eventView?P_SEQ=6627"
  }
]){const brand=brands.find(b=>b.name===patch.name);if(brand)Object.assign(brand,patch);}
  // Archive TOPTEN without reassigning product and store brand indices.
  for(const brand of brands)brand.active=brand.name!=='탑텐';
  if(brands[state.brand]?.active===false)state.brand=brands.findIndex(b=>b.active);
  const uniqlo=brands.find(brand=>brand.name==='유니클로');
  if(uniqlo){uniqlo.sale='연말 이벤트 안내';uniqlo.verified=false;uniqlo.start=null;uniqlo.end=null;}
  const zara=brands.find(brand=>brand.name==='자라');
  if(zara){zara.sale='블랙프라이데이 안내';zara.verified=false;zara.start=null;zara.end=null;}
  const allSlides=[
    {brand:1,file:'oliveyoung.jpg',tone:'olive'},
    {brand:2,file:'uniqlo.jpg',tone:'fashion'},
    {brand:3,file:'zara.jpg',tone:'fashion'},
    {brand:brands.findIndex(b=>b.name==='몬치치'),file:'monchhichi-restored-20261112.png',tone:'monchhichi'},
    {brand:brands.findIndex(b=>b.name==='티파니앤코'),file:'tiffany.jpg',tone:'tiffany'},
    {brand:brands.findIndex(b=>b.name==='와키윌리'),file:'wackywilly-user-20261106.png',tone:'fashion'},
    {brand:brands.findIndex(b=>b.name==='참치학교'),file:'tunaschool-photo-20261112.jpeg',tone:'fashion'},
    {brand:brands.findIndex(b=>b.name==="원피스 무기와라 스토어"),file:"mugiwara-poster-20261112.webp",tone:'fashion'},
    {brand:brands.findIndex(b=>b.name==="와이잭"),file:"yjack-user-20261106.png",tone:'fashion'},
    {brand:brands.findIndex(b=>b.name==="젤라또 피케"),file:"gelatopique-user-20261106.png",tone:'fashion'},
    {brand:brands.findIndex(b=>b.name==="리락쿠마·스미코구라시"),file:"sanx-user-20261112.png",tone:'fashion'},
    {brand:brands.findIndex(b=>b.name==="메이플스토리"),file:"maplestory-poster-20261112.jpg",tone:'fashion'},
{brand:brands.findIndex(b=>b.name==="시그니엘 부산"),file:'signiel-user-20261112.png',tone:'fashion'},
{brand:brands.findIndex(b=>b.name==="웨스틴 조선 부산"),file:'westin-josun.svg',tone:'fashion'},
{brand:brands.findIndex(b=>b.name==="그랜드 조선 부산"),file:'grand-josun.svg',tone:'fashion'},
{brand:brands.findIndex(b=>b.name==="해리포터 마호도코로"),file:'harrypotter-user-20261112.png',tone:'magic'},
{brand:brands.findIndex(b=>b.name==="히나쿠우"),file:'hinakuu-user-20261106.png',tone:'fashion'},
{brand:brands.findIndex(b=>b.name==="달달더마켓"),file:'daldal-poster-20261112.jpg',tone:'fashion'},
{brand:brands.findIndex(b=>b.name==="광안리 M 드론×레이저쇼"),file:'gwangalli-poster-20261112.jpg',tone:'fashion'},
{brand:brands.findIndex(b=>b.name==="G-STAR"),file:'gstar-poster-20261112.jpg',tone:'fashion'}
  ];
  const homeBannerCopy={
    '올리브영':'부산 여행 파우치, 여기서 채울까?',
    '유니클로':'매일 입을 옷이 제일 중요하니까',
    '자라':'여행 사진 속 내 룩, 조금 더 과감하게',
    '몬치치':'눈 마주치면 데려오게 될걸?',
    '티파니앤코':'민트빛 설렘을 나에게 선물할 시간',
    '참치학교':'먹는 참치 아니고, 데려가는 참치!',
    '리락쿠마·스미코구라시':'귀여운 애 옆에 또 귀여운 애',
    '메이플스토리':'오늘의 퀘스트는 부산에서!',
    '시그니엘 부산':'부산 여행에 하루쯤은 이런 호사',
    '웨스틴 조선 부산':'바다 앞에서 아무것도 안 할 자유',
    '그랜드 조선 부산':'체크인하는 순간, 여기가 내 여행지',
    '달달더마켓':'밥 배 따로, 부산 디저트 배 따로',
    '광안리 M 드론×레이저쇼':'광안리의 밤, 하늘이 무대가 된다',
    'G-STAR':'화면 너머 기다리던 게임, 직접 만나러',
    '와키윌리':'이번 가을, 원이처럼 입어볼까?',
    '히나쿠우':'히나쿠우가 부산에 놀러 왔다',
    '젤라또 피케':'잠옷 입고 약속 잡고 싶어지는',
    '와이잭':'기본템 쇼핑, 여기서 끝낼까?',
    '해리포터 마호도코로':'해덕들 주목! 마법 한 스푼을 일상에',
    '원피스 무기와라 스토어':'부산에 상륙한 밀짚모자 일당'
  };
  const directory='assets/banners/home-20261105/';
  let slides=[];
  const todayInKorea=()=>window.BUSAN_EVENT_WINDOW?.koreaToday()||new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Seoul',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
  const validDay=value=>typeof value==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(value)&&!Number.isNaN(Date.parse(value))&&new Date(value+'T00:00:00Z').toISOString().slice(0,10)===value;
  const selectBannerSchedule=(campaign,today)=>{
    if(!campaign||campaign.scheduleStatus!=='confirmed'||campaign.isActive===false)return null;
    const schedules=campaign.scheduleKind==='booking'&&campaign.offers?.length?campaign.offers.map(offer=>({start:offer.bookingStart,end:offer.bookingEnd,name:offer.name})): [campaign];
    return schedules.filter(s=>validDay(s.start)&&validDay(s.end)&&s.start<=s.end&&s.end>=today).sort((a,b)=>a.end.localeCompare(b.end)||a.start.localeCompare(b.start))[0]||null;
  };
  refreshCampaigns=()=>{
    const today=todayInKorea(),currentBrand=slides[state.banner]?.brand;
    const candidates=[...allSlides];
    for(const event of window.BUSAN_EVENT_CATALOG||[]){
      const brand=brands.findIndex(b=>b.name===event.brand);
      if(brand>=0&&event.image&&!candidates.some(s=>s.brand===brand))candidates.push({brand,file:event.image,tone:'fashion'});
    }
    const likes=slide=>{const event=window.BUSAN_EVENT_CATALOG?.find(e=>e.brand===brands[slide.brand]?.name);return window.BUSAN_EVENT_SOCIAL?.getCount?.(event?.id)||0;};
    const next=candidates.map(slide=>({...slide,schedule:selectBannerSchedule(window.BUSAN_EVENT_CATALOG?.find(event=>event.brand===brands[slide.brand]?.name),today)}))
      .filter(slide=>slide.schedule&&brands[slide.brand]?.active!==false&&window.BUSAN_EVENT_DETAILS?.[brands[slide.brand].name]?.isActive!==false)
      .sort((a,b)=>likes(b)-likes(a)||a.schedule.end.localeCompare(b.schedule.end)||a.schedule.start.localeCompare(b.schedule.start)||a.brand-b.brand).slice(0,10);
    const changed=JSON.stringify(slides)!==JSON.stringify(next);
    slides=next;banners.splice(0,banners.length,...slides.map(slide=>slide.brand));
    const retained=slides.findIndex(slide=>slide.brand===currentBrand);
    state.banner=retained>=0?retained:Math.max(0,Math.min(Number.isFinite(state.banner)?state.banner:0,slides.length-1));
    return changed;
  };
  const bannerActions=()=>`<span class="supplied-poster-count" aria-label="전체 ${slides.length}장 중 ${state.banner+1}번째"><b>${state.banner+1}</b><span>/</span><span>${slides.length}</span></span>`;
  const bannerMeta=name=>{
    const campaign=slides.find(slide=>brands[slide.brand].name===name)?.schedule,details=window.BUSAN_EVENT_DETAILS?.[name];
    const rows=(window.BUSAN_STORE_LOCATIONS||[]).filter(item=>item.brand===name&&(item.eventParticipation||item.profile?.eventParticipation)!=='unconfirmed');
    const period=campaign?.start&&campaign?.end?`${campaign.start.replaceAll('-','.')} – ${campaign.end.replaceAll('-','.')}`:'이벤트 일정 안내 전';
    const place=name==='올리브영'?'부산 올리브영 전 매장':details?.bannerVenue||details?.venue||(rows.length===1?rows[0].name:'부산 · 매장별 위치 확인');
    return `<div class="supplied-banner-meta"><span class="supplied-banner-period">${details?.periodLabel?esc(details.periodLabel)+' · ':''}${esc(period)}</span><span class="supplied-banner-place">${esc(place)}</span></div>`;
  };
  campaignBanner=()=>{
    refreshCampaigns();
    if(!slides.length)return '';
    return `<div class="campaign-stage supplied-campaign supplied-natural"><div class="supplied-banner-viewport" id="hero" role="region" aria-label="이벤트 포스터 · 좌우로 넘기기" tabindex="0"><div class="supplied-banner-track">${slides.map((slide,index)=>{const brand=brands[slide.brand],campaign=window.BUSAN_EVENT_CATALOG?.find(event=>event.brand===brand.name),period=slide.schedule?`${slide.schedule.start.replaceAll('-','.')} – ${slide.schedule.end.replaceAll('-','.')}`:'일정 확인 중',title=campaign?.title||brand.sale||brand.name;return `<section class="supplied-slide" data-supplied-slide="${index}"><div class="supplied-poster-art"><img class="supplied-poster-backdrop" src="${directory+slide.file}" alt="" aria-hidden="true" draggable="false"><img class="supplied-poster-foreground" src="${directory+slide.file}" alt="${esc(brand.name)} 이벤트 포스터" decoding="async" draggable="false"><div class="supplied-poster-caption"><span class="supplied-poster-caption-period">${esc(period)}</span><strong>${esc(title)}</strong></div><button class="supplied-detail-link" data-banner-detail="${slide.brand}" aria-label="${esc(brand.name)} 이벤트 상세 보기"></button></div></section>`;}).join('')}</div></div><div class="supplied-banner-actions">${bannerActions()}</div></div>`;

  };
  switchCampaign=(next,automatic)=>{
    if(document.querySelector('.header-language[open]')){restartBannerRotation();return;}
    if(document.querySelector('.supplied-natural')){restartBannerRotation();const viewport=document.querySelector('.supplied-banner-viewport');viewport?.scrollTo({left:next*viewport.clientWidth,behavior:'smooth'});return;}
    restartBannerRotation();
    if(refreshCampaigns()){if(state.screen==='home')render();return;}
    if(document.querySelector('.header-language[open]')||!Number.isInteger(next)||next<0||next>=slides.length)return;
    state.banner=next;
    const actions=document.querySelector('.supplied-banner-actions');if(actions)actions.innerHTML=bannerActions();
    const track=document.querySelector('.supplied-banner-track');
    if(track)track.style.transform=`translate3d(${-100*next}%,0,0)`;
    document.querySelectorAll('[data-supplied-slide]').forEach(slide=>{
      const inactive=Number(slide.dataset.suppliedSlide)!==next;
      slide.setAttribute('aria-hidden',String(inactive));slide.inert=inactive;
    });
    document.querySelectorAll('[data-banner]').forEach(button=>{
      const active=Number(button.dataset.banner)===next;
      button.classList.toggle('on',active);button.setAttribute('aria-pressed',String(active));
    });
  };
  let bannerPointer=null,bannerDragged=false;
  document.addEventListener('pointerdown',event=>{
    const viewport=event.target.closest('.supplied-banner-viewport');
    if(viewport?.closest('.supplied-natural'))return;
    if(!viewport||event.isPrimary===false||(event.button!==undefined&&event.button!==0)||event.target.closest('.supplied-banner-actions'))return;
    bannerPointer={id:event.pointerId,x:event.clientX,y:event.clientY,viewport,index:state.banner,horizontal:false};bannerDragged=false;
    restartBannerRotation();
  });
  document.addEventListener('pointermove',event=>{
    if(bannerPointer?.id!==event.pointerId)return;
    const dx=event.clientX-bannerPointer.x,dy=event.clientY-bannerPointer.y;
    if(!bannerPointer.horizontal){
      if(Math.max(Math.abs(dx),Math.abs(dy))<12)return;
      if(Math.abs(dy)>=Math.abs(dx)){bannerPointer=null;bannerDragged=true;return;}
      bannerPointer.horizontal=true;bannerDragged=true;
      bannerPointer.viewport.setPointerCapture?.(event.pointerId);
    }
    restartBannerRotation();
    const track=bannerPointer.viewport.querySelector('.supplied-banner-track');
    if(track){track.style.transition='none';track.style.transform=`translate3d(calc(${-bannerPointer.index*100}% + ${dx}px),0,0)`;}
  });
  const finishBannerSwipe=(event,cancelled=false)=>{
    if(bannerPointer?.id!==event.pointerId)return;
    const pointer=bannerPointer;bannerPointer=null;
    const track=pointer.viewport.querySelector('.supplied-banner-track');
    if(track){track.style.transition='';track.style.transform=`translate3d(${-state.banner*100}%,0,0)`;}
    const dx=event.clientX-pointer.x,dy=event.clientY-pointer.y;
    if(!cancelled&&slides.length>1&&Math.abs(dx)>45&&Math.abs(dx)>Math.abs(dy)){
      bannerDragged=true;switchCampaign((state.banner+(dx<0?1:slides.length-1))%slides.length);
    }
    restartBannerRotation();
  };
  document.addEventListener('pointerup',event=>finishBannerSwipe(event));
  document.addEventListener('pointercancel',event=>finishBannerSwipe(event,true));
  document.addEventListener('click',event=>{
    const button=event.target.closest('[data-banner-detail]');
    if(!button||event.detail!==0&&bannerDragged)return;
    const brand=brands[Number(button.dataset.bannerDetail)];
    const item=(window.BUSAN_STORE_LOCATIONS||[]).find(item=>item.brand===brand?.name&&!window.BUSAN_EVENT_WINDOW?.locationExpired(item));
    if(item)window.BUSAN_OPEN_EVENT_DETAIL?.(item);
  });
  const originalBrandPage=brandPage;
  brandPage=()=>{
    const brand=brands[state.brand];if(!brand.supplied)return originalBrandPage();
    return head(brand.name+' 브랜드관',true)+`<div class="pad supplied-brand-page"><img src="${directory+brand.asset}" alt="${esc(brand.name)} 브랜드 이미지" width="1000" height="1000"><h2>${esc(brand.name)}</h2><p>${esc(brand.desc)}</p><p class="notice">이벤트 일정과 상세 정보를 준비하고 있어요.</p></div>`;
  };
  const originalStoreMap=storeMap;
  storeMap=()=>originalStoreMap().replace(/<button data-map-brand="(\d+)"[\s\S]*?<\/button>/g,(html,index)=>brands[Number(index)]?.supplied?'':html);
  const originalBind=bindView;
  bindView=()=>{
    originalBind();
    const viewport=document.querySelector('.supplied-natural .supplied-banner-viewport');
    if(viewport){
      const sync=()=>{if(!viewport.isConnected||viewport.clientWidth<=0)return;const index=Math.max(0,Math.min(slides.length-1,Math.round(viewport.scrollLeft/viewport.clientWidth)));state.banner=index;const slide=viewport.querySelectorAll('[data-supplied-slide]')[index];const page=document.querySelector('.supplied-natural-page');if(page)page.textContent=(index+1)+' / '+slides.length;const actions=document.querySelector('.supplied-banner-actions');if(actions)actions.innerHTML=bannerActions();};
      viewport.addEventListener('scroll',sync,{passive:true});viewport.querySelectorAll('img').forEach(image=>{const fit=()=>{image.classList.toggle('supplied-poster-expand-x',image.naturalWidth>0&&image.naturalWidth/image.naturalHeight<3/4);sync();};image.addEventListener('load',fit);if(image.complete)fit();});viewport.scrollLeft=state.banner*viewport.clientWidth;requestAnimationFrame(sync);
    }

    document.querySelector('.supplied-banner-viewport')?.addEventListener('keydown',event=>{
      if(!['ArrowRight','ArrowLeft'].includes(event.key))return;
      event.preventDefault();switchCampaign((state.banner+(event.key==='ArrowRight'?1:slides.length-1))%slides.length);
    });
  };
  specs.home[2][1]='캠페인 배너|좋아요가 많은 확정 이벤트 최대 10개|한국 날짜 기준 종료 이벤트 제외 · 3초마다 전환';
  document.addEventListener('visibilitychange',()=>{if(!document.hidden&&state.screen==='home'&&refreshCampaigns())render();});
  window.addEventListener('busan-saves-updated',()=>{if(refreshCampaigns()&&state.screen==='home')render();});
  refreshCampaigns();
})();
