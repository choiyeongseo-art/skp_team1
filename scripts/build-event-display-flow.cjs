const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
function generate(root=path.resolve(__dirname,'..')){
 const contract=require(path.join(root,'internal/event-workflow/contract.json'));
 const context={window:{}};vm.createContext(context);for(const name of ['event-details','store-locations'])vm.runInContext(fs.readFileSync(path.join(root,'busan-drop/data',name+'.js'),'utf8'),context);
 const placement={'티파니앤코':[],
 '몬치치':['benefits','admission','content','products'],'올리브영':['benefits','benefits','benefits'],'유니클로':['benefits','products','international'],'자라':['products','international','trust','international'],
 '와키윌리':['products','alerts'],'참치학교':['products','content'],'원피스 무기와라 스토어':['admission','benefits','products'],'와이잭':['products','benefits','admission'],'젤라또 피케':['products','benefits','benefits','benefits'],
 '리락쿠마·스미코구라시':['admission','benefits','products','content'],'메이플스토리':['content','content','admission','admission'],
 '시그니엘 부산':['products','products','products','products','admission'],'웨스틴 조선 부산':['products','products','products','products','products','benefits','admission'],'그랜드 조선 부산':['products','products','products','products','products','alerts','benefits','admission'],
 '해리포터 마호도코로':['benefits','admission','products'],'히나쿠우':['benefits','products','admission','location'],'달달더마켓':['content'],'광안리 M 드론×레이저쇼':['content'],'G-STAR':['admission','admission']};
 Object.assign(placement,{"롯데호텔 부산":[]});
 Object.assign(placement,{"리니모찌":[],"명가떡집":["products"],"부산식품박람회":["benefits"],"정서불안김햄찌":["products","benefits"],"진격의거인":[]});
 Object.assign(placement,{
  "세상은 어떻게 읽히는가": [],
  "밀락루체페스타": [],
  "해운대 북극곰축제": [],
  "이환 애니메이트 부산": []
});
 Object.assign(placement,{"광복로·산복하늘 빛축제": [], "서면 빛축제": [], "온천천 빛축제": [], "해운대 산타런": ["benefits"], "부산국제매직페스티벌 크리스마스": ["benefits"]});
 Object.assign(placement,{"센텀 홀리데이 마켓": [], "파티스크루": [], "UGG 부산 팝업": [], "SUBU 부산 팝업": [], "빈티지뮤지엄": [], "아프리시테": [], "이루마 군 클럽데빌": [], "호빵맨 겨울빵학": [], "폴뮤지엄": [], "타네무라 아리나 카페": []});
 Object.assign(placement,{
  "시그니엘 부산": [
    "products",
    "products",
    "products",
    "products",
    "products",
    "products",
    "products",
    "benefits",
    "benefits",
    "benefits",
    "benefits",
    "benefits"
  ],
  "부산 핸드메이드페어": ["benefits", "benefits"],
  "부산국제아동도서전": ["benefits", "benefits"],
  "오토니엘": ["benefits", "benefits", "benefits", "benefits"],
  "웨스틴 조선 부산": [
    "products",
    "benefits",
    "benefits"
  ],
  "파라다이스 부티크": [],
  "써니양모": [],
  "DANIEL’S TRUTH × PARADISE": [],
  "산나비 × 애니플러스": [],
  "하얏트 플레이스 부산 연산": []
});
 const mapping={};for(const[brand,event]of Object.entries(context.window.BUSAN_EVENT_DETAILS)){
  if((event.sections||[]).length!==(placement[brand]||[]).length)throw Error('이벤트 섹션 배치 재검토 필요: '+brand);
  mapping[brand]=Object.fromEntries((event.sections||[]).map((s,i)=>[s.title,placement[brand][i]]));
 }
 Object.assign(mapping['올리브영'],{'11월 7일 · 블프라이즈 박스':'benefits','이 매장 공지의 쿠폰 조건':'benefits'});
 if(mapping['유니클로'])mapping['유니클로']['이 매장은 면세 이용 불가']='international';
 for(const v of context.window.BUSAN_STORE_LOCATIONS)for(const s of v.eventOverrides?.sections||[])if(!mapping[v.brand]?.[s.title])throw Error('지점 섹션 배치 필요: '+v.id+' '+s.title);
 const value={version:contract.schema_version,sections:contract.sections.map(({key,order,title})=>({key,order,title})),mapping};
 fs.writeFileSync(path.join(root,'busan-drop/data/event-display-flow.js'),'/* Generated from the common research contract; rebuild with npm run build. */\nwindow.BUSAN_EVENT_DISPLAY_FLOW='+JSON.stringify(value)+';\n');return value;
}
if(require.main===module)generate();module.exports={generate};
