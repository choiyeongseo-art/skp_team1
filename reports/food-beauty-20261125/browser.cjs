const fs=require('fs'),assert=require('assert/strict');
const {chromium}=require('/Users/manok2ne/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
let activeBrowser;
const m=JSON.parse(fs.readFileSync('/Users/manok2ne/Desktop/busandrop/03_개발/01_소스코드/busandrop/reports/food-beauty-20261125/manifest.json'));
(async()=>{
 const browser=activeBrowser=await chromium.launch({executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:true});
 const page=await browser.newPage({viewport:{width:390,height:844},reducedMotion:'reduce'});const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.addInitScript(()=>{localStorage.setItem('bd-internal','1');localStorage.setItem('busandrop-visited-v1','1');localStorage.setItem('busan-analytics-consent-v1','false');localStorage.setItem('busan-ga4-consent-v1','no');});
 await page.goto('http://127.0.0.1:4197/busandrop/stores',{waitUntil:'domcontentloaded'});
 await page.waitForSelector('[data-store-category="전체"]');await page.click('[data-store-category="전체"]');
 const result={cards:[],details:[],errors};
 for(const e of m.events){const vs=m.venues.filter(v=>v.brand===e.brand),sel='[data-store-event-open="'+vs[0].id+'"]';const card=page.locator(sel);assert.equal(await card.count(),1,e.id);result.cards.push({id:e.id,text:await card.innerText()});
  await card.click();
  if(vs.length>1)await page.locator('[data-store-detail="'+vs[0].id+'"]').click();
  await page.waitForSelector('.event-detail-dialog');assert.ok((await page.locator('.event-detail-dialog').innerText()).includes(vs[0].eventOverrides?.title||e.title),e.id);
  await page.locator('[data-event-detail-close]').click();
 }
 for(const width of [320,390,1280]){
  await page.setViewportSize({width,height:900});await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
  for(const locale of ['ko','en','ja','zh','zh-TW'])for(const v of m.venues){
   const data=await page.evaluate(({id,locale})=>{
    state.language=locale;const venue=window.BUSAN_STORE_LOCATIONS.find(v=>v.id===id);document.querySelector('#modal').innerHTML=window.BUSAN_EVENT_DETAIL_HTML(venue);window.BUSAN_I18N.apply(document.querySelector('#modal'));
    const d=document.querySelector('.event-detail-dialog');const box=d.getBoundingClientRect();const content=d.querySelector('.event-detail-content');
    return {title:d.querySelector('h2').textContent,overflow:content.scrollWidth-content.clientWidth,offscreen:box.left< -1||box.right>innerWidth+1,unknown:!!d.querySelector('.event-unknown'),map:!!d.querySelector('#eventVenueMap'),text:d.innerText,offenders:[...d.querySelectorAll('*')].filter(e=>e.getBoundingClientRect().right>box.right+2).map(e=>({tag:e.tagName,cls:e.className,text:e.innerText?.slice(0,100),width:e.getBoundingClientRect().width,white:getComputedStyle(e).whiteSpace,overflow:getComputedStyle(e).overflowWrap})).slice(0,10),sections:[...d.querySelectorAll('[data-flow-section]')].map(s=>s.dataset.flowSection)};
   },{id:v.id,locale});
   if(data.overflow>2)console.log(JSON.stringify({id:v.id,locale,width,overflow:data.overflow,offenders:data.offenders}));assert.ok(data.overflow<=2,v.id+" "+locale+" overflow "+data.overflow);assert.ok(!data.offscreen,JSON.stringify({id:v.id,width,locale,data}));assert.ok(!data.unknown,v.id);if(!Number.isFinite(v.lat)||!Number.isFinite(v.lng))assert.ok(!data.map,v.id);if(locale!=='ko')assert.doesNotMatch(data.text,/[가-힣]/,v.id+' '+locale);
   result.details.push({id:v.id,width,locale,title:data.title,sections:data.sections,overflow:data.overflow,offenders:data.offenders});
   if(width===390&&locale==='ko'&&v.id==='paradise-daniels-truth-202612-venue')await page.locator('.event-detail-dialog').screenshot({path:'/Users/manok2ne/Desktop/busandrop/03_개발/01_소스코드/busandrop/reports/food-beauty-20261125/daniels-390.png'});
  }
 }
 fs.writeFileSync('/Users/manok2ne/Desktop/busandrop/03_개발/01_소스코드/busandrop/reports/food-beauty-20261125/browser-results.json',JSON.stringify(result,null,2));await browser.close();console.log(JSON.stringify({cards:result.cards.length,detailChecks:result.details.length,errors}));
})().catch(async e=>{console.error(e);await activeBrowser?.close();process.exitCode=1;});
