const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const root=path.join(__dirname,'../..'),read=n=>JSON.parse(fs.readFileSync(path.join(root,`reports/i18n-batch${n}-20261127/before/audit.json`))),audit=read(4),prior=new Set([1,2,3].flatMap(n=>read(n).events.map(e=>e.id))),c={window:{},state:{language:'ko'},document:{addEventListener(){}},MutationObserver:class{},queueMicrotask};vm.createContext(c);for(const f of ['data/i18n-translations.js','data/i18n-overrides.js','language.js','integration/i18n.js'])vm.runInContext(fs.readFileSync(path.join(root,'busan-drop',f),'utf8'),c);
const normalizeNumbers=s=>s.replace(/,/g,'').replace(/(\d+)[万萬]/g,(_,n)=>String(Number(n)*10000));
test('batch 4 covers ten new events and all 318 strings in five languages',()=>{
 assert.equal(audit.events.length,10);assert.equal(audit.venues.length,10);assert.equal(audit.rows.length,318);for(const e of audit.events)assert.ok(!prior.has(e.id));for(const language of ['ko','en','ja','zh','zh-TW']){c.state.language=language;for(const row of audit.rows){const text=c.translateText(row.source);if(language==='ko')assert.equal(text,row.source);else {assert.doesNotMatch(text,/[가-힣]|undefined|\[\[ID_/,language+': '+row.source);assert.doesNotMatch(c.translateText(row.source.replace(/\. /g,'.\n')),/[가-힣]/,language+': wrapped '+row.source);}}}
});
test('hotel and product prices, clock times and contact numbers survive translation',()=>{
 for(const language of ['en','ja','zh','zh-TW']){c.state.language=language;for(const row of audit.rows){const output=normalizeNumbers(c.translateText(row.source));for(const match of row.source.matchAll(/([\d,]+)(만)?원/g)){const amount=String(Number(match[1].replaceAll(',',''))*(match[2]?10000:1));assert.ok(output.includes(amount),language+': '+row.source);}for(const value of row.source.match(/\d{2}:\d{2}|\d{2,3}-\d{3,4}-\d{4}/g)||[])assert.ok(output.includes(value),language+': '+value);}}
});
test('breakfast, facility discounts, reservation deadlines and refund limits retain their scope',()=>{
 c.state.language='en';const t=c.translateText;
 assert.match(t(audit.rows[50].source),/Not all rates include breakfast/);
 assert.match(t(audit.rows[150].source),/fitness access for 2 adults, and 50% off sauna use for 2 adults/);
 assert.match(t(audit.rows[137].source),/20% off at Camellia, designated O’Kims sets, and 10% off Panorama/);
 assert.match(t(audit.rows[27].source),/not combined.*Do not assume.*spa treatment/);
 assert.match(t(audit.rows[260].source),/6 places.*2 people.*12\/18 12:00.*no refunds after/);
 assert.match(t(audit.rows[314].source),/7 days.*size 1.*15cm/);
 assert.match(t(audit.rows[271].source),/30 minutes.*no-show.*23:59 two days.*not assumed/);
 c.state.language='zh';assert.match(t(audit.rows[50].source),/并非所有/);c.state.language='zh-TW';assert.match(t(audit.rows[150].source),/7歲及以上.*13歲及以上.*16歲及以上/);
});
