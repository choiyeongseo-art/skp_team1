const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const root=path.join(__dirname,'../..'),source=path.join(root,'busan-drop'),before=path.join(root,'reports/sanx-full-fields-20261126/before/busan-drop');
function setup(renderer='current'){
 const c={window:{BUSAN_EVENT_WINDOW:{koreaToday:()=> '2026-11-26',locationExpired:()=>false}},state:{language:'ko'},brands:[],esc:s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;'),document:{addEventListener(){},querySelector(){return null}}};vm.createContext(c);
 for(const f of ['data/event-details.js','data/store-locations.js','data/event-display-flow.js'])vm.runInContext(fs.readFileSync(path.join(source,f),'utf8'),c);
 vm.runInContext(fs.readFileSync(path.join(renderer==='before'?before:source,'integration/event-detail-popup.js'),'utf8'),c);return c;
}
const brand='리락쿠마·스미코구라시';
test('San-X full review renders all ten sections, required unknown rows and explicit checkpoint items',()=>{
 const c=setup(),v=c.window.BUSAN_STORE_LOCATIONS.find(v=>v.brand===brand),h=c.window.BUSAN_EVENT_DETAIL_HTML(v);
 assert.deepEqual([...h.matchAll(/data-flow-section="([^"]+)"/g)].map(m=>m[1]),['intro','visit','alerts','location','admission','content','products','benefits','international','trust']);
 const visit=h.split('data-flow-section="visit"')[1].split('</section>')[0];assert.match(visit,/<dt>예약<\/dt><dd><span class="event-summary-value">사전예약 없이 방문<\/span>/);assert.doesNotMatch(visit,/혼잡|QR|입장 스탬프/);assert.ok(h.includes('혼잡하면 현장 대기 방식으로 전환됩니다.'));
 const alerts=h.split('data-flow-section="alerts"')[1].split('</section>')[0];for(const title of ['혼잡 시 현장 대기','대기 접수·입장 마감','스페셜 상품 구매 제한'])assert.ok(alerts.includes(title));assert.doesNotMatch(alerts,/초기 예약|참여 자격·증빙|취소·변경·노쇼|종료된 포토회/);assert.doesNotMatch(h,/종료된 초기 예약 안내/);
 const intro=h.split('data-flow-section="intro"')[1].split('</header>')[0];assert.doesNotMatch(intro,/한 줄 소개|진행 형태|참여 대상|<h4>이벤트 소개/);
 assert.equal((h.match(/class="event-point-number"/g)||[]).length,3);assert.equal((h.match(/class="event-review-product"/g)||[]).length,5);assert.equal((h.match(/class="event-table-wrap event-benefit-comparison"/g)||[]).length,1);assert.ok(h.includes('event-review-unknown'));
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
test('events without review data preserve content with sentence whitespace and the requested reservation-label change',()=>{
 const current=setup(),old=setup('before');let count=0;for(const v of current.window.BUSAN_STORE_LOCATIONS){if(v.brand===brand)continue;assert.equal(current.window.BUSAN_EVENT_DETAIL_HTML(v).replace(/\s+/g,' '),old.window.BUSAN_EVENT_DETAIL_HTML(v).replace(/\s+/g,' ').replaceAll('<dt>입장 방식</dt>','<dt>예약</dt>'),v.id);count++;}assert.ok(count>=80);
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
 assert.equal((products.match(/event-product-facts/g)||[]).length,5);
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
