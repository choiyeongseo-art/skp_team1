const fs=require('fs'),vm=require('vm'),assert=require('assert/strict');
const root=process.argv[2]||'/Users/manok2ne/Desktop/busandrop/03_개발/01_소스코드/busandrop';
const c={window:{},state:{language:'ko'},brands:[],esc:s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;'),document:{addEventListener(){},querySelector(){return null}},MutationObserver:class{},queueMicrotask,WeakMap,Map,Set};
vm.createContext(c);
for(const f of ['data/i18n-translations.js','data/i18n-overrides.js','language.js','integration/i18n.js','data/event-catalog.js','data/event-details.js','data/store-locations.js','data/event-display-flow.js','integration/event-detail-popup.js'])vm.runInContext(fs.readFileSync(root+'/busan-drop/'+f,'utf8'),c);
const manifest=JSON.parse(fs.readFileSync('/Users/manok2ne/Desktop/busandrop/03_개발/01_소스코드/busandrop/reports/food-beauty-20261125/manifest.json'));
const ids=new Set(manifest.venues.map(v=>v.id)),missing={},venues=c.window.BUSAN_STORE_LOCATIONS.filter(v=>ids.has(v.id));
const output={catalog:c.window.BUSAN_EVENT_CATALOG.length,details:Object.keys(c.window.BUSAN_EVENT_DETAILS).length,venues:c.window.BUSAN_STORE_LOCATIONS.length,checked:[],missing};
for(const v of venues){
 const html=c.window.BUSAN_EVENT_DETAIL_HTML(v);
 assert.ok(html.includes('eventDetailTitle'),v.id);assert.doesNotMatch(html,/event-unknown|NaN/);if(!Number.isFinite(v.lat)||!Number.isFinite(v.lng))assert.doesNotMatch(html,/id="eventVenueMap"|class="event-directions"/);
 const sections=[...html.matchAll(/data-flow-section="([^"]+)"/g)].map(m=>m[1]);const order=c.window.BUSAN_EVENT_DISPLAY_FLOW.sections.map(s=>s.key);
 assert.deepEqual(sections,[...sections].sort((a,b)=>order.indexOf(a)-order.indexOf(b)),v.id);
 output.checked.push({id:v.id,sections});
 for(const loc of ['en','ja','zh','zh-TW']){c.state.language=loc;const nodes=html.replace(/<span translate="no">[^<]*<\/span>/g,'').split(/<[^>]*>/g).concat([...html.matchAll(/(?:alt|title|aria-label)="([^"]*)"/g)].map(m=>m[1]));
  for(let s of nodes){s=s.replaceAll('&amp;','&').replaceAll('&quot;','"').replaceAll('&lt;','<');if(!/[가-힣]/.test(s))continue;const tr=c.translateText(s);if(/[가-힣]/.test(tr)){(missing[s]??={})[loc]=tr;}}
 }
}
for(const loc of ['en','ja','zh','zh-TW']){c.state.language=loc;for(const e of manifest.events){const tr=c.translateText(e.title);if(/[가-힣]/.test(tr))(missing[e.title]??={})[loc]=tr;}}
process.stdout.write(JSON.stringify(output,null,2));
