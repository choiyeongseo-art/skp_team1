const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const path=require('node:path');
const base=path.join(__dirname,'../../busan-drop');
const context={window:{}};
for(const name of ['legal-documents.js','legal-privacy-locales.js']){
 vm.runInNewContext(fs.readFileSync(path.join(base,'data',name),'utf8'),context);
}
const source=context.window.BUSAN_LEGAL_DOCUMENTS.privacy;
const locales=context.window.BUSAN_PRIVACY_LOCALES;
const urls=text=>[...text.matchAll(/https:\/\/[a-zA-Z0-9_./?=&%-]+/g)].map(match=>match[0].replace(/\.$/,''));
test('all five privacy documents preserve sections, paragraphs, original Korean and policy date',()=>{
 assert.deepEqual(Object.keys(locales).sort(),['ko','en','ja','zh','zh-TW'].sort());
 for(const [language,doc] of Object.entries(locales)){
  assert.equal(doc.updatedAt,source.updatedAt);
  assert.equal(doc.sections.length,10);
  assert.deepEqual(Array.from(doc.sections,s=>s[1].length),Array.from(source.sections,s=>s[1].length));
  assert.equal(doc.sections.flatMap(s=>s[1]).length,44);
  assert.ok(doc.note&&doc.title&&doc.ui.close&&doc.ui.contents&&doc.ui.updated);
  if(language==='ko'){
   assert.equal(JSON.stringify(doc.sections),JSON.stringify(source.sections));
   assert.equal(doc.note,source.note);
  }else{
   assert.doesNotMatch(JSON.stringify(doc).replaceAll('정민욱',''),/[가-힣]/);
  }
 }
});
test('translated paragraphs retain contact details, provider links and numerical policy limits',()=>{
 for(const [language,doc] of Object.entries(locales)){
  const original=source.sections.flatMap(s=>s[1]),translated=doc.sections.flatMap(s=>s[1]);
  original.forEach((paragraph,index)=>{
   const result=translated[index];
   for(const url of urls(paragraph))assert.ok(result.includes(url),language+' URL '+index);
   if(paragraph.includes('manok2ne@gmail.com'))assert.ok(result.includes('manok2ne@gmail.com'));
   const numbers=new Set(paragraph.replaceAll('제3자','').replaceAll(',','').match(/\d+/g)||[]);
   const translatedNumbers=new Set(result.replaceAll(',','').match(/\d+/g)||[]);
   for(const number of numbers)assert.ok(translatedNumbers.has(number),language+' numeric value '+number+' in paragraph '+index);
  });
 }
});
