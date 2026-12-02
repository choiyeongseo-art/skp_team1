const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const root=path.join(__dirname,'../..'),source=path.join(root,'busan-drop'),before=path.join(root,'reports/sanx-full-fields-20261126/before/busan-drop');
function setup(renderer='current'){
 const c={window:{BUSAN_EVENT_WINDOW:{koreaToday:()=> '2026-11-26',locationExpired:()=>false}},state:{language:'ko'},brands:[],esc:s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;'),document:{addEventListener(){},querySelector(){return null}}};vm.createContext(c);
 for(const f of ['data/event-details.js','data/store-locations.js','data/event-display-flow.js'])vm.runInContext(fs.readFileSync(path.join(source,f),'utf8'),c);
 vm.runInContext(fs.readFileSync(path.join(renderer==='before'?before:renderer==='referenceBefore'?path.join(root,'reports/event-reference-all-20261127/before/busan-drop'):source,'integration/event-detail-popup.js'),'utf8'),c);return c;
}
const brand='리락쿠마·스미코구라시';
test('San-X full review renders all ten sections, required unknown rows and explicit checkpoint items',()=>{
 const c=setup(),v=c.window.BUSAN_STORE_LOCATIONS.find(v=>v.brand===brand),h=c.window.BUSAN_EVENT_DETAIL_HTML(v);
 assert.deepEqual([...h.matchAll(/data-flow-section="([^"]+)"/g)].map(m=>m[1]),['intro','visit','alerts','location','admission','content','products','benefits','international','trust']);
 const visit=h.split('data-flow-section="visit"')[1].split('</section>')[0];assert.match(visit,/<dt>예약<\/dt><dd><span class="event-summary-value">사전예약 없이 방문<\/span>/);assert.doesNotMatch(visit,/혼잡|QR|입장 스탬프/);assert.ok(h.includes('혼잡하면 현장 대기 방식으로 전환됩니다.'));
 const alerts=h.split('data-flow-section="alerts"')[1].split('</section>')[0];for(const title of ['혼잡 시 현장 대기','대기 접수·입장 마감','스페셜 상품 구매 제한'])assert.ok(alerts.includes(title));assert.doesNotMatch(alerts,/초기 예약|참여 자격·증빙|취소·변경·노쇼|종료된 포토회/);assert.doesNotMatch(h,/종료된 초기 예약 안내/);
 const intro=h.split('data-flow-section="intro"')[1].split('</header>')[0];assert.doesNotMatch(intro,/한 줄 소개|진행 형태|참여 대상|<h4>이벤트 소개/);
 assert.equal((h.match(/class="event-point-number"/g)||[]).length,3);assert.equal((h.match(/class="event-review-product"/g)||[]).length,9);assert.equal((h.match(/class="event-table-wrap event-benefit-comparison"/g)||[]).length,1);assert.ok(h.includes('event-review-unknown'));
 for(const value of ['입장료','미확인','지난 휴점','해외 발급 카드','환급 창구 문의','공식 SNS 계정','백화점 대표번호'])assert.ok(h.includes(value),value);
});
test('product and gift conditions survive review rendering instead of deduping repeated rules away',()=>{
 const c=setup(),v=c.window.BUSAN_STORE_LOCATIONS.find(v=>v.brand===brand),h=c.window.BUSAN_EVENT_DETAIL_HTML(v).replace(/\n/g,' ');
 for(const value of ['27,000원','32,000원','36,000원','44,000원','300개 한정','200개 한정','100개 한정','불량 상품에 한해 교환·환불 안내. 품절이면 환불로 처리.','영수증 합산·분할은 미확인.'])assert.ok(h.includes(value),value);
 assert.equal((h.match(/불량 상품에 한해 교환·환불 안내\. 품절이면 환불로 처리\./g)||[]).length,1);
});
test('past-only photo dates and old booking restrictions retain their scope',()=>{
 const c=setup(),e=c.window.BUSAN_EVENT_DETAILS[brand];const programs=e.detailReview.sections.content[0].items;assert.equal(programs[1].ended,true);assert.equal(e.detailReview.programResearchBlocks[0].items[1].fields.find(f=>f.label==='진행 상태').value,'종료된 프로그램');
 const h=c.window.BUSAN_EVENT_DETAIL_HTML(c.window.BUSAN_STORE_LOCATIONS.find(v=>v.brand===brand)).replace(/\n/g,' ');assert.ok(h.includes('현재 잔량이 아님.')); const archive=JSON.stringify(e.detailReview.operatingResearchBlocks);for(const value of ['현재 자유입장에도 적용되는지 미확인','초기 예약기간 조건. 현재 동반 조건 미확인.'])assert.ok(archive.includes(value),value);assert.equal(e.fee,null);
});
test('generic review mode safely escapes field data and rejects executable links',()=>{
 const c=setup(),v=c.window.BUSAN_STORE_LOCATIONS.find(v=>v.brand===brand);c.window.BUSAN_EVENT_DETAILS[brand].detailReview.sections.trust=[{kind:'kv',title:'안내',fields:[{label:'값',value:'<img src=x onerror=alert(1)>'},{label:'주소',value:'javascript:alert(1)'}]}];const h=c.window.BUSAN_EVENT_DETAIL_HTML(v);assert.ok(h.includes('&lt;img'));assert.doesNotMatch(h,/<img src=x|href="javascript:/);
});
test('all registered event venues use the shared location, hours and information layout',()=>{
 const c=setup();let count=0;
 for(const v of c.window.BUSAN_STORE_LOCATIONS){
  const h=c.window.BUSAN_EVENT_DETAIL_HTML(v),part=key=>h.split(`data-flow-section="${key}"`)[1]?.split('</section>')[0]||'';
  const labels=(html,pattern)=>[...html.matchAll(pattern)].map(m=>m[1]);
  assert.deepEqual(labels(part('location'),/<dt>([^<]+)<\/dt>/g),['행사 위치','주소','찾아가기'],v.id);
  assert.deepEqual(labels(part('admission'),/<dt>([^<]+)<\/dt>/g),['운영시간','마지막 입장','휴게시간','특별 운영'],v.id);
  assert.deepEqual(labels(part('international'),/<th scope="row">([^<]+)<\/th>/g).slice(0,5),['참여·예약','결제 수단','택스 리펀','여권·증빙','언어 지원'],v.id);
  assert.match(part('trust'),/<thead>/,v.id);assert.equal((h.match(/class="event-directions"/g)||[]).length,Number(Number.isFinite(v.lat)&&Number.isFinite(v.lng)),v.id);
  assert.doesNotMatch(h,/undefined|NaN/,v.id);count++;
 }
 assert.equal(count,c.window.BUSAN_STORE_LOCATIONS.length);assert.ok(count>0);
});

test('sentences start on separate lines without corrupting dates, prices, links or abbreviations',()=>{
 const f=setup().window.BUSAN_EVENT_SENTENCE_LINES;
 for(const [input,expected] of [
 ['첫 문장입니다. 다음 문장입니다.','첫 문장입니다.\n다음 문장입니다.'],
 ['첫 문장입니다.다음 문장입니다.','첫 문장입니다.\n다음 문장입니다.'],
 ['12.05 / 2026. 11. 26. / 3.5% 할인. 다음 안내.','12.05 / 2026. 11. 26. / 3.5% 할인.\n다음 안내.'],
 ['https://example.한국/path?q=3.5 공식 안내. 다음 안내.','https://example.한국/path?q=3.5 공식 안내.\n다음 안내.'],
 ['문의 a.b@example.com 또는 Dr. Kim. Next sentence.','문의 a.b@example.com 또는 Dr. Kim.\nNext sentence.'],
 ['案内です。次の案内です。','案内です。\n次の案内です。'],
 ['第一句。第二句。','第一句。\n第二句。'],
 ['첫 문장.\n다음 문장.','첫 문장.\n다음 문장.']])assert.equal(f(input),expected,input);
});
test('checkpoint prose and review field notes render sentence breaks',()=>{
 const c=setup(),v=c.window.BUSAN_STORE_LOCATIONS.find(v=>v.brand===brand),h=c.window.BUSAN_EVENT_DETAIL_HTML(v);
 assert.ok(h.includes('혼잡하면 현장 대기 방식으로 전환됩니다.\n번호표·호출·재입장 방식은 미확인입니다.'));
 assert.ok(h.includes('불량 상품에 한해 교환·환불 안내.\n품절이면 환불로 처리.'));
});

test('location presents three visitor tasks while retaining research evidence privately',()=>{
 const c=setup(),v=c.window.BUSAN_STORE_LOCATIONS.find(v=>v.brand===brand),h=c.window.BUSAN_EVENT_DETAIL_HTML(v);
 const location=h.split('data-flow-section="location"')[1].split('</section>')[0];
 assert.deepEqual([...location.matchAll(/<dt>([^<]+)<\/dt>/g)].map(m=>m[1]),['행사 위치','주소','찾아가기']);
 assert.ok(location.includes('롯데백화점 부산본점 지하 1층(B1)'));
 assert.doesNotMatch(location,/지도 좌표|35\.1568527|위치 기준|다른 팝업|팬덤스페이스|키네틱스테이지/);
 assert.ok(location.indexOf('eventVenueMap')<location.indexOf('건물 기준 위치입니다.'));
 assert.doesNotMatch(location,/입구·부스 안내|접근성·편의시설|휠체어|유모차/);
 assert.doesNotMatch(location,/data-event-directions|길찾기/);
 const evidence=c.window.BUSAN_EVENT_DETAILS[brand].detailReview.sections.location[0].researchFields;
 assert.equal(evidence.length,9);assert.ok(evidence.find(f=>f.label==='지도 좌표').value.includes('35.1568527'));
});

test('operating hours show only four fields and distinguish store hours from popup hours',()=>{
 const c=setup(),v=c.window.BUSAN_STORE_LOCATIONS.find(v=>v.brand===brand),h=c.window.BUSAN_EVENT_DETAIL_HTML(v);
 const hours=h.split('data-flow-section="admission"')[1].split('</section>')[0];
 assert.deepEqual([...hours.matchAll(/<dt>([^<]+)<\/dt>/g)].map(m=>m[1]),['운영시간','마지막 입장','휴게시간','특별 운영']);
 assert.ok(hours.includes('정상영업 10:30–20:00\n연장영업 10:30–20:30'));
 assert.ok(hours.includes('백화점 영업시간 기준이며, 팝업 운영시간은 별도 확인이 필요합니다.'));
 assert.ok(hours.includes('연장영업 적용 날짜·요일은 미확인입니다.'));
 assert.equal((hours.match(/event-review-unknown/g)||[]).length,3);
 assert.doesNotMatch(hours,/지난 휴점|입장료|현장 접수 마감|쇼핑 제한시간|초기 예약/);
 const archive=c.window.BUSAN_EVENT_DETAILS[brand].detailReview.operatingResearchBlocks;
 assert.equal(archive.length,2);assert.equal(archive[0].fields.length,12);assert.equal(archive[1].fields.length,6);
});

test('program section removes repeated visit information and collapses past programs',()=>{
 const c=setup(),v=c.window.BUSAN_STORE_LOCATIONS.find(v=>v.brand===brand),h=c.window.BUSAN_EVENT_DETAIL_HTML(v);
 const content=h.split('data-flow-section="content"')[1].split('</section>')[0];
 const active=content.split('<details')[0];
 assert.ok(active.includes('캐릭터 상품 쇼핑'));assert.ok(active.includes('리락쿠마·스미코구라시 상품과 코구마르쉐 스페셜 상품'));
 assert.doesNotMatch(active,/<dt>|자유입장|혼잡|B1|2026|미확인/);
 assert.match(content,/<details class="event-research-more event-ended-programs"><summary>종료된 프로그램<\/summary>/);
 assert.ok(content.includes('2026년 10월 31일–11월 1일'));
 assert.ok(content.includes('촬영 보조 동반인 1인'));
 assert.doesNotMatch(content,/예약 일정|후속 특별 일정|예약 오픈|현재 포토존/);
 const archive=c.window.BUSAN_EVENT_DETAILS[brand].detailReview.programResearchBlocks[0].items;
 assert.equal(archive[0].fields.length,7);assert.equal(archive[1].fields.length,10);
});

test('product rows retain unique facts on the right and shared terms appear once at the end',()=>{
 const c=setup(),v=c.window.BUSAN_STORE_LOCATIONS.find(v=>v.brand===brand),h=c.window.BUSAN_EVENT_DETAIL_HTML(v);
 const products=h.split('data-flow-section="products"')[1].split('</section>')[0];
 assert.equal((products.match(/event-product-facts/g)||[]).length,9);
 assert.doesNotMatch(products,/상품 상세 조건/);
 assert.equal((products.match(/불량 상품에 한해 교환·환불 안내/g)||[]).length,1);
 assert.equal((products.match(/종류별 1인 1개/g)||[]).length,1);
 assert.ok(products.indexOf('스페셜 상품 5종 공통 안내')>products.indexOf('후속 상품 안내'));
 assert.ok(products.includes('현재 판매·재고는 미확인입니다.'));
 const archive=c.window.BUSAN_EVENT_DETAILS[brand].detailReview.productResearchBlocks;
 assert.equal(archive[0].items.length,5);for(const item of archive[0].items)assert.equal(item.fields.length,12);
});

test('benefits compare three rewards in one table with shared conditions only once',()=>{
 const c=setup(),v=c.window.BUSAN_STORE_LOCATIONS.find(v=>v.brand===brand),h=c.window.BUSAN_EVENT_DETAIL_HTML(v);
 const benefits=h.split('data-flow-section="benefits"')[1].split('</section>')[0];
 assert.equal((benefits.match(/<table>/g)||[]).length,1);assert.equal((benefits.match(/<tbody>[\s\S]*?<\/tbody>/)[0].match(/<tr>/g)||[]).length,3);
 for(const text of ['일반 상품 포함 50,000원','코구마르쉐 상품 포함 50,000원','코구마르쉐 상품 포함 150,000원','카드스티커(공식 이미지에 2종 안내)','멀티 케이스 키링','플라워 봉제 인형'])assert.ok(benefits.includes(text),text);
 for(const text of ['공통 적용 조건','종류별 1인 1개','영수증 합산·분할은 미확인.'])assert.equal(benefits.split(text).length-1,1,text);
 assert.doesNotMatch(benefits,/혜택 상세 조건|대상 자격|해당 구매 조건을 충족한 고객/);
 assert.ok(benefits.includes('현재 잔량은 미확인입니다.'));
 const archive=c.window.BUSAN_EVENT_DETAILS[brand].detailReview.benefitResearchBlocks[0].items;
 assert.equal(archive.length,3);for(const item of archive)assert.equal(item.fields.length,11);
});

test('international guidance groups related unknowns without implying supported payment or tax eligibility',()=>{
 const c=setup(),v=c.window.BUSAN_STORE_LOCATIONS.find(v=>v.brand===brand),h=c.window.BUSAN_EVENT_DETAIL_HTML(v);
 const section=h.split('data-flow-section="international"')[1].split('</section>')[0];
 assert.deepEqual([...section.matchAll(/<th scope="row">([^<]+)<\/th>/g)].map(m=>m[1]),['참여·예약','결제 수단','택스 리펀','여권·증빙','언어 지원']);
 for(const text of ['해외 발급 카드·현금·Alipay·WeChat Pay','각각 미확인','이 팝업 상품의 환급 가능 여부·기준 금액·대상은 미확인','070-5070-0420','행사 담당 직통번호가 아닙니다.'])assert.ok(section.includes(text),text);
 assert.doesNotMatch(section,/사이트 언어 메뉴|확대하지 않음|직접 확인하지 못함/);
 assert.equal(c.window.BUSAN_EVENT_DETAILS[brand].detailReview.internationalResearchBlocks[0].fields.length,12);
});

test('international and contact sections use header tables and contacts contain SNS and the published department store number',()=>{
 const c=setup(),v=c.window.BUSAN_STORE_LOCATIONS.find(v=>v.brand===brand),h=c.window.BUSAN_EVENT_DETAIL_HTML(v);
 for(const key of ['international','trust']){const section=h.split(`data-flow-section="${key}"`)[1].split('</section>')[0];assert.match(section,/<thead>/);assert.equal((section.match(/<table>/g)||[]).length,1);}
 const trust=h.split('data-flow-section="trust"')[1].split('</section>')[0];
 assert.deepEqual([...trust.matchAll(/<th scope="row">([^<]+)<\/th>/g)].map(m=>m[1]),['공식 SNS 계정','백화점 대표번호']);
 assert.ok(trust.includes('https://www.instagram.com/kawaiitomo_/'));assert.ok(trust.includes('Instagram · @kawaiitomo_'));assert.ok(trust.includes('href="tel:1577-0001"'));
 assert.doesNotMatch(trust,/행사 직통번호|080-910-2500|051-810-2112|popcondplay|고객상담실|현재 판매 안내/);
 assert.equal(c.window.BUSAN_EVENT_DETAILS[brand].detailReview.trustResearchBlocks.length,3);
 assert.ok(h.includes('class="event-official"'));
});

test('legacy section facts, prices and branch exceptions survive the reference layout migration',()=>{
 const old=setup('referenceBefore'),current=setup();
 const norm=text=>String(text).replace(/<[^>]*>/g,'').replaceAll('&amp;','&').replaceAll('&lt;','<').replaceAll('&quot;','"').replace(/\s/g,'');let checked=0;
 for(const venue of current.window.BUSAN_STORE_LOCATIONS){if(venue.brand===brand)continue;
  const event={...current.window.BUSAN_EVENT_DETAILS[venue.brand],...venue.eventOverrides},before=norm(old.window.BUSAN_EVENT_DETAIL_HTML(venue)),after=norm(current.window.BUSAN_EVENT_DETAIL_HTML(venue));
  const facts=(event.sections||[]).flatMap(section=>[section.title,...section.items||[],...[section.visitorNote,section.note].filter(Boolean),...(section.rows||[]).flat()]);
  for(const fact of facts){if(!fact||norm(fact).length<3||!before.includes(norm(fact)))continue;assert.ok(after.includes(norm(fact)),`${venue.id}: ${fact}`);checked++;}
 }
 // Official re-research replaces legacy sections with reviewed content, so the number of legacy facts is not fixed.
 assert.ok(checked>0,'No remaining legacy facts were exercised');
});
test('sale prices remain distinct from comparison prices and product conditions are consolidated by scope',()=>{
 const c=setup(),venue=c.window.BUSAN_STORE_LOCATIONS.find(v=>v.brand==='와키윌리');
 const section=c.window.BUSAN_EVENT_DETAIL_HTML(venue).split('data-flow-section="products"')[1].split('</section>')[0];
 const event=c.window.BUSAN_EVENT_DETAILS[venue.brand],info=event.sections.find(s=>s.rows?.length);
 for(const row of info.rows){assert.ok(section.includes(row[1]));assert.ok(section.includes(`<strong class="event-product-price">${row[2]}</strong>`));}
});

test('official product regions match nine goods entries and three rewards without claiming current stock',()=>{
 const c=setup(),v=c.window.BUSAN_STORE_LOCATIONS.find(v=>v.brand===brand),h=c.window.BUSAN_EVENT_DETAIL_HTML(v);
 const sections=c.window.BUSAN_EVENT_DETAILS[brand].detailReview.sections;
 const goods=sections.products.filter(b=>b.kind==='products').flatMap(b=>b.items);
 assert.equal(goods.length,9);
 for(const item of goods){
  assert.ok(fs.existsSync(path.join(source,item.image)),item.id);
  assert.ok(item.imageSource.endsWith('/736'));
  assert.ok(item.imageRegion.x+item.imageRegion.width<=item.imageRegion.sourceWidth);
  assert.ok(item.imageRegion.y+item.imageRegion.height<=item.imageRegion.sourceHeight);
 }
 assert.deepEqual(Array.from(goods.slice(0,5),p=>p.price),[27000,27000,32000,36000,44000]);
 assert.ok(goods.slice(5).every(p=>p.price===null));
 assert.equal((h.match(/class="event-evidence-region"/g)||[]).length,12);
 assert.equal((h.match(/class="event-benefit-image"/g)||[]).length,3);
 assert.ok(h.includes('실제 입고 완료·판매 개시·가격·현재 재고는 미확인'));
 assert.ok(h.includes('포토회 운영 중 일반 고객의 포토존 이용은 제한될 수 있습니다.'));
 const products=h.split('data-flow-section="products"')[1].split('</section>')[0];
 assert.doesNotMatch(products,/개별 이미지<br>미확인/);
});
test('malformed source-image regions fall back to an image and cannot inject SVG attributes',()=>{
 const c=setup(),v=c.window.BUSAN_STORE_LOCATIONS.find(v=>v.brand===brand),item=c.window.BUSAN_EVENT_DETAILS[brand].detailReview.sections.products[0].items[0];
 item.imageRegion.x='0" onload="alert(1)';
 const h=c.window.BUSAN_EVENT_DETAIL_HTML(v);assert.doesNotMatch(h,/onload="alert/);
 const products=h.split('data-flow-section="products"')[1].split('</section>')[0];
 assert.match(products,/<img src="assets\/events\/sanx-busan-20261127\/736-2.jpg"/);
});

test('Harry Potter research keeps local products, new November items and current entry conditions separate',()=>{
 const c=setup(),brand='해리포터 마호도코로',e=c.window.BUSAN_EVENT_DETAILS[brand],v=c.window.BUSAN_STORE_LOCATIONS.find(v=>v.brand===brand),h=c.window.BUSAN_EVENT_DETAIL_HTML(v);
 const sec=key=>h.split(`data-flow-section="${key}"`)[1]?.split('</section>')[0]||'';
 const products=e.detailReview.sections.products.filter(b=>b.kind==='products').flatMap(b=>b.items);
 assert.equal(products.length,19);assert.equal(new Set(products.map(p=>p.id)).size,19);
 assert.ok(products.every(p=>p.price===null&&fs.existsSync(path.join(source,p.image))));
 assert.equal(products.filter(p=>p.imageSource.endsWith('/954')).length,6);
 assert.equal(products.filter(p=>p.imageSource.endsWith('/730')).length,13);
 assert.doesNotMatch(sec('products'),/스네이프|슬리데린 자수|34,000원|품절 아님/);
 assert.ok(sec('admission').includes('금–일 및 공휴일 10:30–20:30'));
 assert.ok(sec('alerts').includes('08:00'));assert.ok(sec('alerts').includes('15분 이내'));assert.ok(sec('alerts').includes('총 입장 인원수'));
 assert.doesNotMatch(sec('visit'),/최대 2명|10:30–12:00|12:00부터|무료/);
 assert.match(h,/<details class="event-research-more event-ended-programs">/);
 for(const x of ['10:30–11:00','11:00–11:30','11:30–12:00','현재 입장에 같은 시간·인원 제한'])assert.ok(sec('content').includes(x.replace('현재 입장에','현재 방문에')),x);
 for(const x of ['10,000원 이상','50,000원 이상','4종 중 랜덤 1개','관심 IP 등록','중복 증정되지','한정 수량','온라인 구매'])assert.ok(h.includes(x),x);
 assert.ok(sec('trust').includes('https://www.instagram.com/daewonshop/'));assert.ok(sec('trust').includes('1577-0001'));assert.equal(e.fee,null);
 assert.equal(e.checked,'2026-11-06');assert.ok(e.detailReview.researchBefore.sections.length===3);
});

test('Haeundae Light separates special programs from the opening event and preserves free viewing',()=>{
 const c=setup(),e=c.window.BUSAN_EVENT_DETAILS['해운대 빛축제'],v=c.window.BUSAN_STORE_LOCATIONS.find(v=>v.brand==='해운대 빛축제');
 vm.runInContext(fs.readFileSync(path.join(source,'data/event-checkpoints.js'),'utf8'),c);
 const html=c.window.BUSAN_EVENT_DETAIL_HTML(v);
 const operations=html.split('data-flow-section="programDetails"')[1].split('</section>')[0];
 assert.equal(e.start,'2026-11-28');assert.equal(e.end,'2027-01-10');assert.equal(e.fee,'무료');
 assert.deepEqual([...html.matchAll(/data-flow-section="([^"]+)"/g)].map(x=>x[1]),['intro','content','visit','programDetails','international','trust']);
 for(const text of ['18:00–23:00','18:00–21:00','3·5번 출구','051-749-4062','haeundae_official'])assert.ok(html.includes(text),text);
 for(const text of ['12월 31일까지','진짜 산타를 찾아라','특별 버스킹 공연','종료된 개막 프로그램','방문 전 확인'])assert.ok(operations.includes(text),text);
 assert.equal((operations.match(/class="event-overview-number"/g)||[]).length,8);
 const images=e.operationDetails.flatMap(row=>row.images||[]);
 assert.equal(images.length,4);for(const img of images){assert.ok(fs.existsSync(path.join(source,img.src)));assert.match(img.alt,/공식 연출안/);}
 assert.doesNotMatch(html,/치킨|40명|24:00|STELLAR|2027.01.18/);
 assert.equal(v.lat,35.1592056511321);assert.equal(v.lng,129.161536547468);
});

test('AOT Busan preserves ticket scope, age requirements, explicit no-closure and current rewards',()=>{
 const c=setup(),e=c.window.BUSAN_EVENT_DETAILS['진격의거인'],v=c.window.BUSAN_STORE_LOCATIONS.find(v=>v.brand==='진격의거인'),h=c.window.BUSAN_EVENT_DETAIL_HTML(v),sec=key=>h.split(`data-flow-section="${key}"`)[1]?.split('</section>')[0]||'';
 assert.equal([...h.matchAll(/data-flow-section=/g)].length,10);assert.ok(sec('visit').includes('휴관 없음'));assert.ok(sec('visit').includes('상시관람권 예매'));
 assert.ok(sec('admission').includes('17:20'));assert.ok(h.includes('만 7~12세'));assert.ok(h.includes('재입장할 수 없습니다'));assert.ok(h.includes('차액'));
 for(const text of ['26,000원','22,000원','15,000원','2026년','2007년생 이전','2027년','2008년생 이전','6종 중 랜덤 1종','입장권 30% 할인','월–금 13:00–18:00'])assert.ok(h.includes(text),text);
 assert.equal(e.detailReview.sections.products[0].items.length,3);assert.ok(e.detailReview.sections.products[0].items.every(p=>p.price===null));
 assert.ok(sec('products').includes('통화·환산 단위는 미확인'));assert.doesNotMatch(sec('products'),/9,000원|6,000원/);
 assert.match(sec('content'),/<details class="event-research-more event-ended-programs">/);assert.ok(sec('content').includes('2023년 한국 전시 사진'));
 assert.doesNotMatch(sec('benefits'),/20%할인|18,200원|20,800원/);assert.ok(sec('international').includes('모든 해외 방문객의 입장에 여권이 필수라는 의미는 아닙니다'));
 assert.ok(sec('benefits').includes('8종 전부 증정하는 의미가 아닙니다.'));assert.ok(sec('benefits').includes('대상 메뉴·주문 금액·선택/랜덤·수량 조건 미확인.'));assert.ok(sec('trust').includes('duex.official'));assert.doesNotMatch(sec('trust'),/02-2261/);assert.equal(v.lat,null);assert.equal(v.lng,null);assert.equal(e.checked,'2026-11-19');
});
test('no-closure wording is explicit and dates still override it',()=>{
 const c=setup(),v=c.window.BUSAN_STORE_LOCATIONS.find(v=>v.brand==='진격의거인'),e=c.window.BUSAN_EVENT_DETAILS['진격의거인'];
 delete e.closureSummary;assert.ok(c.window.BUSAN_EVENT_DETAIL_HTML(v).split('data-flow-section="visit"')[1].split('</section>')[0].includes('미확인'));
 e.closureSummary='휴관 없음';e.closed=['2026-11-28'];const h=c.window.BUSAN_EVENT_DETAIL_HTML(v).split('data-flow-section="visit"')[1].split('</section>')[0];assert.ok(h.includes('2026-11-28'));assert.ok(!h.includes('휴관 없음'));
});


test('Christmas Village keeps tickets, pickup locations, alcohol eligibility and channel-specific limits separate',()=>{
 const c=setup(),e=c.window.BUSAN_EVENT_DETAILS['크리스마스 빌리지 부산'],v=c.window.BUSAN_STORE_LOCATIONS.find(v=>v.brand==='크리스마스 빌리지 부산'),h=c.window.BUSAN_EVENT_DETAIL_HTML(v);
 assert.equal(e.previsitChecklist.length,3);
 assert.equal((h.match(/class="event-review-product"/g)||[]).length,9);
 assert.equal((h.match(/class="event-program-card event-review-program"/g)||[]).length,6);
 assert.match(h,/<details class="event-research-more event-ended-programs">/);
 for(const value of ['25,000원','22,000원','만19세이상','신분증','윈터 브루어리','보물창고','실제 결제금액','한국국적불가','입장권이 포함되지 않습니다','2일전00시/자정'])assert.ok(h.includes(value),value);
 const items=e.detailReview.sections.products[0].items;assert.equal(items.filter(p=>p.price===null).length,7);
 assert.equal(v.coordinateSource,'https://booking.kakao.com/detail/ticket/794202');
 assert.equal(e.closed.length,9);assert.ok(e.closed.includes('2026-11-30'));assert.ok(!e.closed.includes('2026-12-21'));
});

test('Teenieping Busan keeps photo purchase limits, staggered goods releases and six sourced prices',()=>{
 const c=setup(),v=c.window.BUSAN_STORE_LOCATIONS.find(v=>v.brand==='캐치! 티니핑'),e=c.window.BUSAN_EVENT_DETAILS[v.brand];
 vm.runInContext(fs.readFileSync(path.join(source,'data/event-checkpoints.js'),'utf8'),c);
 const h=c.window.BUSAN_EVENT_DETAIL_HTML(v);
 const operations=h.split('data-flow-section="programDetails"')[1].split('</section>')[0];
 assert.deepEqual([...operations.matchAll(/class="event-overview-number" aria-hidden="true">(\d+)/g)].map(m=>m[1]),['01','02','03','04']);
 assert.ok(operations.includes('방문 전 확인'));
 assert.match(h,/<dt>백화점 영업시간<\/dt>.*월~목\s+10:30~20:30.*금~일\s+10:30~21:00/);
 assert.equal(e.start,'2026-11-26');assert.equal(e.end,'2026-12-13');assert.equal(e.fee,null);assert.equal(e.bookingSummary,null);
 for(const text of ['지하 2층 행사장','7층 에스컬레이터 옆','회차별 선착순 60팀','시작 10분 전','온라인 참여·수령은 불가','상품별 출시 일정','18,900원','59,900원','37,900원','99,900원','119,900원','4,500원'])assert.ok(h.includes(text),text);
 assert.equal((h.match(/class="event-review-product"/g)||[]).length,6);assert.doesNotMatch(h,/<small>POINT<\/small>|10월 24일|싱어롱 공연/);
 assert.equal(e.detailReview.sections.international[0].fields.filter(f=>f.status==='unknown'&&f.value===null).length,5);
 assert.ok(e.detailReview.sections.benefits[1].fields.some(f=>f.note?.includes('중복 수령')));
});
