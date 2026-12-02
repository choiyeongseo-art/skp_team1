const test=require('node:test'),assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const source=fs.readFileSync(__dirname+'/../../busan-drop/integration/shopping-pass.js','utf8');
test('checked events float to the top without mutating their base order',()=>{
 const c={};vm.createContext(c);vm.runInContext(source.slice(source.indexOf(' function selectedFirst('),source.indexOf(' function choices(')),c);
 const rows=[{id:'a'},{id:'b'},{id:'c'},{id:'d'}],before=JSON.stringify(rows),selected=new Set(['d','b']);
 assert.deepEqual(Array.from(c.selectedFirst(rows,row=>selected.has(row.id)),row=>row.id),['b','d','a','c']);assert.equal(JSON.stringify(rows),before);
 selected.delete('b');assert.deepEqual(Array.from(c.selectedFirst(rows,row=>selected.has(row.id)),row=>row.id),['d','a','b','c']);
 selected.clear();assert.deepEqual(Array.from(c.selectedFirst(rows,row=>selected.has(row.id)),row=>row.id),['a','b','c','d']);
});

test('venue choices put bookmarked events above other choices and keep selection state',()=>{
 let saved=[{eventId:'c',storeId:'branch-2'},{eventId:'d'}];
 const c={social:()=>({saved}),choiceCard:row=>row.campaign.id};
 vm.createContext(c);
 vm.runInContext(source.slice(source.indexOf(' function selectedFirst('),source.indexOf(' const stepNames=')),c);
 const rows=['a','b','c','d'].map(id=>({campaign:{id},selected:id==='b'||id==='d'}));
 const before=JSON.stringify(rows);
 assert.match(c.choices(rows),/dcba<\/section>$/);
 saved=[];
 assert.match(c.choices(rows),/bdac<\/section>$/);
 assert.equal(JSON.stringify(rows),before);
});

test('new plan titles use the current nickname and avoid existing sequence collisions',()=>{
 const c={window:{BUSAN_AUTH:{getNickname:()=> '정민욱'}}};
 vm.createContext(c);
 vm.runInContext(source.slice(source.indexOf(' function newPlanTitle('),source.indexOf(' function archivePlan(')),c);
 assert.equal(c.newPlanTitle([]),'정민욱의 드롭 플랜 01');
 assert.equal(c.newPlanTitle([{title:'이전 플랜'}]),'정민욱의 드롭 플랜 02');
 const plans=[{title:'정민욱의 드롭 플랜 02'}],before=JSON.stringify(plans);
 assert.equal(c.newPlanTitle(plans),'정민욱의 드롭 플랜 03');
 assert.equal(JSON.stringify(plans),before);
 c.window.BUSAN_AUTH.getNickname=()=> '';
 assert.equal(c.newPlanTitle([]),'부산 드롭 플랜 01');
 assert.match(source,/title:existing\?\.title\|\|newPlanTitle\(all.plans\)/);
});
