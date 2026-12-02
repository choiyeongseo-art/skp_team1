const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const root=path.join(__dirname,'../..'),audit=JSON.parse(fs.readFileSync(path.join(root,'reports/i18n-batch1-20261127/before/audit.json'))),c={window:{},state:{language:'ko'},document:{addEventListener(){}},MutationObserver:class{},queueMicrotask};vm.createContext(c);for(const f of ['data/i18n-translations.js','data/i18n-overrides.js','language.js','integration/i18n.js'])vm.runInContext(fs.readFileSync(path.join(root,'busan-drop',f),'utf8'),c);
test('batch 1 covers ten events and translates all 309 source strings in five languages',()=>{
 assert.equal(audit.events.length,10);assert.equal(audit.rows.length,309);
 for(const language of ['ko','en','ja','zh','zh-TW']){c.state.language=language;for(const row of audit.rows){const text=c.translateText(row.source);if(language==='ko')assert.equal(text,row.source);else{assert.doesNotMatch(text,/[가-힣]/,language+': '+row.source);assert.doesNotMatch(text,/undefined|\[\[ID_/);}}}
});
test('purchase thresholds, proof requirements, cancellation cutoff and uncertainty survive translation',()=>{
 c.state.language='en';const t=c.translateText;
 assert.match(t('부산점 구매·방문 사은품 · 1만원 이상 구매'),/10,000 or more/);
 assert.match(t('부산점 구매·방문 사은품 · 5만원 이상 구매'),/50,000 or more/);
 assert.match(t('할인 증빙 미지참 시 차액 지불. 취소는 2027-04-03 23:59까지 수수료 없음.'),/price difference.*2027-04-03 23:59/);
 assert.match(t('해외 발급 카드·현금·Alipay·WeChat Pay·기타 간편결제의 팝업 이용 가능 여부는 각각 미확인입니다.'),/individually unconfirmed/);
 const row=audit.rows[305];for(const language of ['en','ja','zh','zh-TW']){c.state.language=language;const result=t(row.source).replace(/\bTen\b/g,'10');for(const n of ['16','20,000','50,000','10'])assert.ok(result.includes(n),language+': '+n);}
 c.state.language='ja';assert.doesNotMatch(t(audit.rows[2].source),/神宮/);assert.match(t(audit.rows[2].source),/釜山鎮区/);
});
