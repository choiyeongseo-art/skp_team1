const {test}=require('node:test');
const assert=require('node:assert/strict');
const {template,validate}=require('../../scripts/event-operations.cjs');

const source={url:'https://example.com/event',kind:'official',checked_at:'2026-11-30',locator:'행사 공지 본문',scope:'해당 지점'};
const confirmed=value=>({status:'confirmed',value,sources:[source]});

test('template includes event information and all three previsit fields',()=>{
  const draft=template('event','venue');
  assert.deepEqual(draft.operations.map(block=>block.type),['event','previsit']);
  assert.deepEqual(Object.keys(draft.operations[1].fields),['entry_booking','participation','changes_precautions']);
  assert.deepEqual(validate(draft).errors,[]);
});

test('programs sit between event information and previsit conditions',()=>{
  const draft=template('event','venue');
  const program={id:'photo',type:'program',title:'캐릭터 포토타임',fields:{content:confirmed(['캐릭터와 함께 기념사진을 찍습니다.'])}};
  draft.operations.splice(1,0,program);
  assert.deepEqual(validate(draft).errors,[]);
  draft.operations.push(draft.operations.splice(1,1)[0]);
  assert.match(validate(draft).errors.join('\n'),/expected event/);
});

test('rejects duplicate checklist blocks and visit summary fields',()=>{
  const draft=template('event','venue');
  draft.operations[0].fields.periods=confirmed(['12월']);
  draft.operations.push({...draft.operations[1],id:'another'});
  assert.match(validate(draft).errors.join('\n'),/unknown field periods[\s\S]*one block allowed/);
});

test('keeps unchecked values null and requires evidence for confirmed content',()=>{
  const draft=template('event','venue');
  draft.operations[1].fields.participation.value=['무료'];
  draft.operations[0].fields.content={...confirmed(['체험 안내']),sources:[]};
  assert.match(validate(draft).errors.join('\n'),/source required[\s\S]*must be null/);
});
