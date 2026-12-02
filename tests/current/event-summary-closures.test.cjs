const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const root=path.join(__dirname,'../../busan-drop');
function setup(today='2026-11-26'){
 const c={window:{BUSAN_EVENT_WINDOW:{koreaToday:()=>today,locationExpired:()=>false}},state:{language:'ko'},brands:[],esc:s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;'),document:{addEventListener(){},querySelector(){return null}}};vm.createContext(c);
 for(const f of ['data/event-display-flow.js','integration/event-detail-popup.js'])vm.runInContext(fs.readFileSync(path.join(root,f),'utf8'),c);
 c.window.BUSAN_EVENT_DETAILS={'검수':{title:'검수',start:'2026-11-01',end:'2027-02-28',description:'행사 소개',venue:'행사장',entry:'사전 예약',fee:'10,000원',closed:['2026-12-02','2026-11-30','2026-11-09','2026-12-01','2026-11-30','2026-02-30','invalid']}};
 const item={brand:'검수',name:'검수 행사장',address:'부산'};
 const render=(options={},overrides)=>c.window.BUSAN_EVENT_DETAIL_HTML({...item,...(overrides?{eventOverrides:overrides}:{})},options);
 return {c,render,event:c.window.BUSAN_EVENT_DETAILS['검수']};
}
function summary(html){return html.split('class="event-flow-summary"')[1].split('</dl>')[0]}
test('visit summary orders entry before fee and preserves all unique dates while previewing the nearest closure',()=>{
 const {render,event}=setup(),original=JSON.stringify(event.closed),s=summary(render());
 const labels=[...s.matchAll(/<dt>(.*?)<\/dt>/g)].map(m=>m[1]);assert.deepEqual(labels,['기간','장소','예약','주소','입장료','휴점일']);
 assert.match(s,/<details class="event-closure-dates"><summary>/);assert.doesNotMatch(s,/<details[^>]*\bopen\b/);
 const preview=s.split('<summary>')[1].split('</summary>')[0];assert.match(preview,/datetime="2026-11-30"/);assert.doesNotMatch(preview,/datetime="2026-12/);assert.match(preview,/\(2\)/);
 assert.deepEqual([...s.matchAll(/datetime="([^"]+)"/g)].map(m=>m[1]),['2026-11-30','2026-12-01','2026-12-02']);assert.equal(JSON.stringify(event.closed),original);
});
test('today is included and labelled closed today',()=>{
 const {render}=setup('2026-11-30'),html=render();assert.match(summary(html),/오늘 휴점/);assert.doesNotMatch(html,/class="event-closure"|이날은 방문할 수 없어요/);
});
test('selected visit date controls the nearest closure and does not add a separate warning',()=>{
 const {render}=setup();let html=render({visitDate:'2026-12-01'}),s=summary(html);assert.match(s,/2026-11-30/);assert.match(s.split('<summary>')[1].split('</summary>')[0],/2026-12-01/);assert.match(s,/datetime="2026-12-01"/);assert.doesNotMatch(html,/class="event-closure"|이날은 방문할 수 없어요/);assert.doesNotMatch(s,/오늘 휴점/);
 s=summary(render({visitDate:'2026-12-02'}));assert.match(s,/2026-12-02/);assert.match(s,/<details/);
 assert.match(summary(render({visitDate:'2026-12-03'})).split('<summary>')[1].split('</summary>')[0],/2026-12-02/);
});
test('branch overrides and year boundaries use their own closure dates',()=>{
 const {render,event}=setup('2026-12-31');const s=summary(render({}, {closed:['2027-01-02','2027-01-01','2026-12-30']}));assert.deepEqual([...s.matchAll(/datetime="([^"]+)"/g)].map(m=>m[1]),['2027-01-01','2027-01-02']);assert.equal(event.closed[0],'2026-12-02');
});
test('unknown or empty closures do not imply a closed day or show an empty dropdown',()=>{
 const {render}=setup();for(const closed of [null,[],['invalid','2026-02-30']]){const s=summary(render({}, {closed}));assert.doesNotMatch(s,/<dt>휴점일<\/dt>/);assert.doesNotMatch(s,/event-closure-dates/);}
});
test('closure disclosure labels have translations in all four other UI languages',()=>{
 const overrides=JSON.parse(fs.readFileSync(path.join(root,'data/i18n-overrides.json'),'utf8'));
 for(const key of ['오늘 휴점','나머지 휴점일 보기'])for(const lang of ['en','ja','zh-CN','zh-TW'])assert.ok(overrides[key][lang]);
 const c={window:{}};vm.runInNewContext(fs.readFileSync(path.join(root,'data/i18n-overrides.js'),'utf8'),c);assert.deepEqual(JSON.parse(JSON.stringify(c.window.BUSAN_I18N_OVERRIDES)),overrides);
});

test('admission shows confirmed free entry or amounts while retaining eligibility and ticket conditions',()=>{
 const {render,event}=setup();
 for(const fee of ['무료','무료 관람','무료입장','0원',0])assert.match(summary(render({}, {fee})),/<dt>입장료<\/dt><dd><span class="event-summary-value">무료<\/span><\/dd>/);
 assert.match(summary(render({}, {fee:10000})),/10,000원/);
 const mixed=['성인: 10,000원','만 14세 미만: 무료 (현장 등록 필요)'];const html=summary(render({}, {fee:mixed}));assert.ok(html.includes(mixed[0]));assert.match(html,/만 14세 미만: 무료<\/span><span class="event-summary-value">\(현장 등록 필요\)/);assert.equal(event.fee,'10,000원');
 assert.match(summary(render({}, {fee:'공원 일반 이용은 무료입니다. 별도 프로그램 요금은 확인 전입니다.'})),/별도 프로그램 요금은 확인 전/);
});
test('unknown admission does not become free and product or hotel prices are not entrance fees',()=>{
 const {render}=setup();for(const fee of [null,undefined,'확인 전','유료 숙박·식사 상품','유료 파크 입장권 필요',-1]){
  const s=summary(render({}, {fee,offers:[{name:'숙박',priceFrom:200000}],sections:[{title:'상품',flowSection:'products',rows:[['굿즈','10,000원']]}]}));assert.doesNotMatch(s,/<dt>입장료<\/dt>/);
 }
});

test('past-only closures stay hidden unless the past date is selected',()=>{
 const {render}=setup(),closed=['2026-11-09'];
 assert.doesNotMatch(summary(render({}, {closed})),/<dt>휴점일<\/dt>/);
 const selected=render({visitDate:'2026-11-09'},{closed});
 assert.match(summary(selected),/지난 휴점/);
 assert.doesNotMatch(summary(selected),/<details/);
 assert.doesNotMatch(selected,/class="event-closure"|이날은 방문할 수 없어요/);
});
