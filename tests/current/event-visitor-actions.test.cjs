const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
function setup(){const c={window:{},state:{language:'ko'},brands:[],esc:v=>String(v??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;'),document:{activeElement:null,addEventListener(){}}};vm.createContext(c);for(const file of ['data/event-details.js','data/store-locations.js','data/event-participation.js','data/event-payment-methods.js','data/event-display-flow.js','data/event-checkpoints.js','integration/event-detail-popup.js'])vm.runInContext(fs.readFileSync(path.join(__dirname,'../../busan-drop',file),'utf8'),c);const html=brand=>c.window.BUSAN_EVENT_DETAIL_HTML(c.window.BUSAN_STORE_LOCATIONS.find(v=>v.brand===brand));return {w:c.window,html};}
const section=(html,key)=>html.match(new RegExp('data-flow-section="'+key+'">([\\s\\S]*?)<\\/section>'))[1];
test('confirmed queue method appears without unconfirmed eligibility or document rows',()=>{const {html}=setup(),visitor=section(html('해리포터 마호도코로'),'international');assert(visitor.includes('당일 현장 대기 등록'));assert(!/외국인 예약·입장 가능 여부|한국 본인인증|여권·증빙|방문 전 추가 확인/.test(visitor));assert.equal((visitor.match(/해외 발급 카드·현금·간편결제 지원 여부는 미확인입니다./g)||[]).length,1);assert(!visitor.includes('data-payment-method'));});
test('a published cash payment method is retained alongside unknown foreign methods',()=>{const {html,w}=setup(),brand=Object.keys(w.BUSAN_EVENT_DETAILS).find(b=>w.BUSAN_EVENT_DETAILS[b].paymentMethods?.cash?.status==='available');assert(brand);const visitor=section(html(brand),'international');assert(visitor.includes('data-payment-method="cash" data-payment-status="available"'));assert(visitor.includes('data-payment-method="foreignCard" data-payment-status="unknown"'));});
test('department store refund counter is separate from unconfirmed event eligibility',()=>{const {html}=setup(),visitor=section(html('해리포터 마호도코로'),'international');for(const text of ['부산본점 1층','tel:070-5070-0420','<dt>행사 상품 환급</dt><dd>미확인</dd>'])assert(visitor.includes(text),text);});
test('contact buttons retain the published Instagram URL and department store phone scope',()=>{const {html}=setup(),trust=section(html('해리포터 마호도코로'),'trust');assert.equal((trust.match(/class="event-contact-action"/g)||[]).length,2);for(const text of ['https://www.instagram.com/daewonshop/','tel:1577-0001','백화점 대표번호'])assert(trust.includes(text),text);});

test('contact link keeps the full 0507 business number', () => {
  const { html } = setup();
  const trust = section(html('부산 드림 베이비페어'), 'trust');
  assert.match(trust, /href="tel:0507-1346-8810"/);
  assert.match(trust, />0507-1346-8810</);
});
