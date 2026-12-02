const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const root=path.join(__dirname,'../..'),read=n=>JSON.parse(fs.readFileSync(path.join(root,`reports/i18n-batch${n}-20261127/before/audit.json`))),audit=read(3),prior=new Set([1,2].flatMap(n=>read(n).events.map(e=>e.id))),c={window:{},state:{language:'ko'},document:{addEventListener(){}},MutationObserver:class{},queueMicrotask};vm.createContext(c);for(const f of ['data/i18n-translations.js','data/i18n-overrides.js','language.js','integration/i18n.js'])vm.runInContext(fs.readFileSync(path.join(root,'busan-drop',f),'utf8'),c);
test('batch 3 covers ten new events, twelve venues and 219 source strings in five languages',()=>{
 assert.equal(audit.events.length,10);assert.equal(audit.venues.length,12);assert.equal(audit.rows.length,219);for(const e of audit.events)assert.ok(!prior.has(e.id));for(const language of ['ko','en','ja','zh','zh-TW']){c.state.language=language;for(const row of audit.rows){const text=c.translateText(row.source);if(language==='ko')assert.equal(text,row.source);else assert.doesNotMatch(text,/[가-힣]|undefined|\[\[ID_/,language+': '+row.source);}}
});
test('all advertised prices, original prices and stock limits retain their numbers',()=>{
 for(const language of ['en','ja','zh','zh-TW']){c.state.language=language;for(const row of audit.rows){const prices=[...row.source.matchAll(/([\d,]+)원/g)].map(m=>m[1]);for(const amount of prices)assert.ok(c.translateText(row.source).includes(amount),language+': '+row.source);}for(const index of [119,122]){const text=c.translateText(audit.rows[index].source);assert.ok(text.includes('50'));assert.match(text,/unverified|未確認|未确认/);}}
});
test('planned schedules, gift alternatives and unconfirmed benefits remain qualified',()=>{
 c.state.language='en';const t=c.translateText;assert.match(t(audit.rows[49].source),/planning documents.*final announcement/i);
 assert.match(t(audit.rows[62].source),/planned.*12\/18–31.*18:00–20:00.*differ/);
 assert.match(t(audit.rows[76].source),/hat or reindeer.*plus 1/);
 const benefit=t(audit.rows[190].source);assert.match(benefit,/Media reports.*up to 15%.*unconfirmed/);assert.doesNotMatch(benefit,/15% off/);
 assert.match(t(audit.rows[88].source),/80.*70.*neither has an intermission/);
 assert.doesNotMatch(t(audit.rows[82].source),/Haneulyeon/);
 assert.match(t(audit.rows[105].source),/displays and sales.*mug decorating.*four-cut.*Confirm/);
});
