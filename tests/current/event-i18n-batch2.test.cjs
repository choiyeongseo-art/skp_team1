const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const root=path.join(__dirname,'../..'),audit=JSON.parse(fs.readFileSync(path.join(root,'reports/i18n-batch2-20261127/before/audit.json'))),first=JSON.parse(fs.readFileSync(path.join(root,'reports/i18n-batch1-20261127/before/audit.json'))),c={window:{},state:{language:'ko'},document:{addEventListener(){}},MutationObserver:class{},queueMicrotask};vm.createContext(c);for(const f of ['data/i18n-translations.js','data/i18n-overrides.js','language.js','integration/i18n.js'])vm.runInContext(fs.readFileSync(path.join(root,'busan-drop',f),'utf8'),c);
test('batch 2 covers ten new events and all 156 strings in five languages',()=>{
 assert.equal(audit.events.length,10);assert.equal(audit.rows.length,156);const prior=new Set(first.events.map(e=>e.id));for(const e of audit.events)assert.ok(!prior.has(e.id));
 for(const language of ['ko','en','ja','zh','zh-TW']){c.state.language=language;for(const row of audit.rows){const text=c.translateText(row.source);if(language==='ko')assert.equal(text,row.source);else assert.doesNotMatch(text,/[가-힣]|undefined|\[\[ID_/,language+': '+row.source);}}
});
test('food fair fees, booking cutoff, voucher conditions and concurrent admission limits survive translation',()=>{
 c.state.language='en';const t=c.translateText;assert.match(t(audit.rows[122].source),/5,000.*card payment only/);
 assert.match(t(audit.rows[123].source),/2026-11-23 12:00.*overseas.*unconfirmed/);
 const gift=t(audit.rows[133].source);for(const token of ['10,000','530','first come, first served','may end early','fishing'])assert.ok(gift.includes(token));
 assert.match(t(audit.rows[125].source),/Do not assume.*one registration.*every concurrent fair/);
 assert.match(t(audit.rows[140].source),/Minors are not admitted.*identification/);
 assert.match(t(audit.rows[51].source),/Each accompanying visitor.*separately.*may require/);
 assert.match(t(audit.rows[148].source),/groups.*must reserve in advance/);
});
test('child admission boundaries and shortened final-day hours retain their original values',()=>{
 for(const language of ['en','ja','zh','zh-TW']){c.state.language=language;for(const [index,tokens]of [[49,['14']],[66,['36']],[52,['10:00','18:00','17:30','17:00','16:30']],[65,['24','25','14,900']],[101,['42.195','10','12,000']]]){const text=c.translateText(audit.rows[index].source);for(const token of tokens)assert.ok(text.includes(token),language+': '+text);}}
 c.state.language='en';assert.match(c.translateText(audit.rows[49].source),/Under 14/);assert.match(c.translateText(audit.rows[66].source),/under 36 months.*proof/i);
});
