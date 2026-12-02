const fs=require('fs'),vm=require('vm'),assert=require('assert/strict');
const R='/Users/manok2ne/Desktop/busandrop/03_개발/01_소스코드/busandrop',P='/Users/manok2ne/Desktop/busandrop/03_개발/01_소스코드/busandrop/reports/food-beauty-20261125';
const c={window:{},state:{language:'ko'},brands:[],esc:s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;'),document:{addEventListener(){},querySelector(){return null}},MutationObserver:class{},queueMicrotask,WeakMap,Map,Set};vm.createContext(c);
for(const f of ['data/i18n-translations.js','data/i18n-overrides.js','language.js','integration/i18n.js','data/event-catalog.js','data/event-details.js','data/store-locations.js','data/event-display-flow.js','integration/event-detail-popup.js'])vm.runInContext(fs.readFileSync(R+'/busan-drop/'+f,'utf8'),c);
const m=JSON.parse(fs.readFileSync(P+'/manifest.json')),before=JSON.parse(fs.readFileSync(R+'/reports/food-beauty-20261125/before-data.json'));
let assertions=0;const checks={
'sunny-wool-centum-202611-venue':['2,860,000','158,000','89,000','최대 70%','정가'],
'paradise-daniels-truth-202612-venue':['12/5','12/22','16:00','17:00','30,000','6명','12/18','12:00','촬영','051-749-2001'],
'sanabi-aniplus-busan-202611-venue':['7,000','10,000','53,000','2만원','5만원','영수증 합산 불가','11/9','30분'],
'hyatt-place-yeonsan-cake-202612-venue':['Merry Strawberry Cake','Devil’s Dark Chocolate Cake','15cm','7일','2026.12.24','2026.12.31'],
'signiel-busan':['Sunset Hour','AVENUEL Dining Privilege','Business Signature','해미진향','Timeless Noël','Fraise Collection','35,000','408,000','68,000','39,000','52,000','130,000','32,000','85,000','11/30 종료','최소 2일','최소 3일','라지 케이크 10%','4종','5종'],
'westin-josun-busan':['New Year’s Toast','23:50','스파클링 와인 1잔','11/8 예약이 마감'],
'paradise-christmas-cake-2026-venue':['180,000','170,000','130,000','85,000','95,000','90,000','64,000','57,000','55,000','11/16–12/13','12/21–25','중복 불가','레터링']};
for(const[id,terms]of Object.entries(checks)){const v=c.window.BUSAN_STORE_LOCATIONS.find(v=>v.id===id),h=c.window.BUSAN_EVENT_DETAIL_HTML(v).replace(/<[^>]+>/g,' ');for(const t of terms){assert.ok(h.includes(t),id+' missing '+t);assertions++}}
assert.ok(!c.window.BUSAN_EVENT_CATALOG.some(e=>e.id==='arabica-centum-popup-202610'));assertions++;
const modified=new Set(['시그니엘 부산','웨스틴 조선 부산','파라다이스 부티크']);
for(const e of before.BUSAN_EVENT_CATALOG)if(!modified.has(e.brand)){assert.equal(JSON.stringify(c.window.BUSAN_EVENT_CATALOG.find(v=>v.id===e.id)),JSON.stringify(e));assertions++}
for(const [b,d]of Object.entries(before.BUSAN_EVENT_DETAILS))if(!modified.has(b)){assert.equal(JSON.stringify(c.window.BUSAN_EVENT_DETAILS[b]),JSON.stringify(d));assertions++}
for(const v of before.BUSAN_STORE_LOCATIONS){assert.equal(JSON.stringify(c.window.BUSAN_STORE_LOCATIONS.find(z=>z.id===v.id)),JSON.stringify(v));assertions++}
for(const b of ['시그니엘 부산','웨스틴 조선 부산']){assert.equal(c.window.BUSAN_EVENT_CATALOG.find(e=>e.brand===b).scheduleKind,'mixed');assert.equal(c.window.BUSAN_EVENT_DETAILS[b].checked,before.BUSAN_EVENT_DETAILS[b].checked);assertions+=2}
const result={assertions,catalog:c.window.BUSAN_EVENT_CATALOG.length,details:Object.keys(c.window.BUSAN_EVENT_DETAILS).length,venues:c.window.BUSAN_STORE_LOCATIONS.length,unchangedExistingCatalog:62,unchangedExistingDetails:62,unchangedExistingVenues:80};fs.writeFileSync(P+'/semantic-results.json',JSON.stringify(result,null,2));console.log(result);
