#!/usr/bin/env node
'use strict';
// Offline scope and execution gate. It checks recorded evidence, not factual truth.
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const {contract,validate:validateFacts}=require('./event-workflow.cjs');
const digest=x=>crypto.createHash('sha256').update(JSON.stringify(x)).digest('hex');
const nonempty=x=>typeof x==='string'&&!!x.trim();
const url=x=>{try{return ['https:','http:'].includes(new URL(x).protocol);}catch{return false;}};
const quality=require('./event-research-quality.cjs');
const extras=['international.language_support','trust.official_sns','trust.public_contact'];
function scope(d){
 const out=[]; const add=(id,fact,type)=>{
  out.push({id,type,fact});
  if(type==='object'&&fact?.value&&typeof fact.value==='object'){
   const walk=(value,prefix)=>{for(const [key,v]of Object.entries(value)){const child=prefix+'.'+key;if(v&&typeof v==='object'&&!Array.isArray(v))walk(v,child);else out.push({id:child,type:'object_member',row_member:true,fact:{status:v==null?'unknown':fact.status,value:v,sources:fact.sources}});}};walk(fact.value,id);
  }
  if(type.startsWith('rows:')&&Array.isArray(fact?.value))fact.value.forEach((row,i)=>{
   // Index is deliberately included: reordering requires explicit reconciliation, never silent transfer.
   const prefix=`${id}[${i}]`;
   out.push({id:prefix,type:'row',fact:row});
   for(const [key,t]of Object.entries(contract.rows[type.slice(5)]||{}))out.push({id:`${prefix}.${key}`,type:t,row_member:true,fact:{status:row?.value?.[key]==null?'unknown':row?.status,value:row?.value?.[key],sources:row?.sources}});
  });
 };
 for(const s of contract.sections)for(const f of s.fields)add(`${s.key}.${f.key}`,d.sections?.[s.key]?.[f.key],f.type);
 const profiles=[d.category,...(d.secondary_categories||[])];
 for(const key of new Set(profiles.flatMap(c=>Object.keys(contract.category_profiles[c]||{}))))add(`category_details.${key}`,d.category_details?.[key],'i18n');
 for(const id of extras)out.push({id,type:'sidecar',fact:null});
 return out;
}
function blank(f){return {route_policy:quality.ruleFor(f.id).group,route_checks:[],route_review:'',evidence_bindings:[],field_id:f.id,fact_hash:digest(f.fact??null),applicability:'undecided',applicability_reason:'',critical:['intro.name','visit.period','visit.admission','visit.booking','location.name','location.address_ko','trust.official_url'].includes(f.id),primary_routes:[],alternative_routes:[],alternative_reason:'',attempt_ids:[],execution_status:'not_started',result:null,source_ids:[],stop_reason:'',reopen_trigger:'',mapping:{status:'pending',destination:'',reason:''},...(f.type==='sidecar'?{fact:{status:'unknown',value:null,sources:[]}}:{})};}
function init(d){return {version:2,policy_hash:digest(quality.policy),collection_finalized_at:null,review:null,event_id:d.id,venue_id:d.venue_id,contract_hash:digest(contract),facts_hash:digest(d),period_scope:'',category_review:Object.fromEntries(Object.keys(contract.categories).map(k=>[k,{applicable:null,reason:''}])),fields:scope(d).map(blank),attempts:[],sources:[]};}
function sync(d,l){const old=new Map(l.fields.map(f=>[f.field_id,f]));const n=init(d);n.fields=n.fields.map(f=>{const prev=old.get(f.field_id);return prev?.fact_hash===f.fact_hash&&l.policy_hash===digest(quality.policy)?prev:{...f,...(f.fact&&prev?.fact?{fact:prev.fact}:{}),recheck:{evidence:true,ui:true,translations:true}};});return {...l,version:2,policy_hash:n.policy_hash,collection_finalized_at:null,review:null,change_summary:{reset_fields:n.fields.filter(f=>f.recheck).map(f=>f.field_id),removed_fields:l.fields.filter(f=>!n.fields.some(x=>x.field_id===f.field_id)).map(f=>f.field_id)},contract_hash:n.contract_hash,facts_hash:n.facts_hash,fields:n.fields,scope_review_required:true};}
function check(d,l){
 const errors=[],warnings=[];const err=(id,m)=>errors.push(`${id}: ${m}`);
 const facts=validateFacts(d);errors.push(...facts.errors.map(x=>'facts: '+x));
 if(l.version!==2)err('version','2 required; migrate with sync');
 if(l.event_id!==d.id||l.venue_id!==d.venue_id)err('identity','event/venue mismatch');
 if(l.contract_hash!==digest(contract))err('contract','changed: sync and review scope');
 if(l.facts_hash!==digest(d))err('facts','changed: sync and review evidence');
 if(l.scope_review_required)err('scope','review synchronized fields and set scope_review_required=false');
 if(!nonempty(l.period_scope))err('period_scope','event year/venue/period context required, even if dates unknown');
 const selected=new Set([d.category,...(d.secondary_categories||[])]);
 for(const k of Object.keys(contract.categories)){const r=l.category_review?.[k];if(typeof r?.applicable!=='boolean'||!nonempty(r.reason))err('category.'+k,'applicability decision/reason required');else if(r.applicable!==selected.has(k))err('category.'+k,'decision must match primary/secondary categories');}
 function indexed(items,key,label){const m=new Map();if(!Array.isArray(items)){err(label,'array required');return m;}for(const x of items){if(!nonempty(x?.[key])||m.has(x[key]))err(label,'missing/duplicate ID');else m.set(x[key],x);}return m;}
 const fields=indexed(l.fields,'field_id','fields'), attempts=indexed(l.attempts,'attempt_id','attempts'),sources=indexed(l.sources,'source_id','sources');
 for(const [id,s]of sources){if(!url(s.url)||!['official','secondary','on_site'].includes(s.kind)||!nonempty(s.checked_at)||!Number.isFinite(Date.parse(s.checked_at))||!nonempty(s.scope)||!nonempty(s.evidence_path))err(id,'source URL/kind/date/scope/local evidence required');else if(!fs.existsSync(path.resolve(l._base||'.',s.evidence_path)))err(id,'evidence file does not exist');}
 const expected=scope(d);const ids=new Set(expected.map(f=>f.id));
 for(const id of fields.keys())if(!ids.has(id))err(id,'unexpected/stale field; reconcile scope');
 for(const spec of expected){const id=spec.id,f=fields.get(id);if(!f){err(id,'missing field');continue;}
  if(f.fact_hash!==digest(spec.fact??null))err(id,'field fact changed: sync and recheck');
  if(!['applicable','not_applicable'].includes(f.applicability)||!nonempty(f.applicability_reason))err(id,'applicability/reason required');
  if(typeof f.critical!=='boolean')err(id,'critical flag required');
  if(f.execution_status!=='completed')err(id,`research unfinished (${f.execution_status})`);
  if(!['value_found','not_found_after_search','access_failed','conflicting','not_applicable'].includes(f.result))err(id,'result required');
  if(f.result==='access_failed')err(id,'blocked access cannot pass completed gate');
  if(!nonempty(f.stop_reason)||!nonempty(f.reopen_trigger))err(id,'stop reason/reopen trigger required');
  let fact=spec.type==='sidecar'?f.fact:spec.fact;
  if(spec.row_member&&fact?.value==null&&f.applicability==='not_applicable')fact={...fact,status:'not_applicable',value:null};
  if(!fact||!contract.statuses.includes(fact.status))err(id,'valid fact status required');
  if(f.result==='not_applicable'&&(f.applicability!=='not_applicable'||fact?.status!=='not_applicable'))err(id,'not-applicable result/fact/decision must agree');
  if(f.applicability==='not_applicable'&&f.result!=='not_applicable')err(id,'not-applicable decision needs matching result');
  if(f.result==='not_found_after_search'&&fact?.value!=null)err(id,'not-found field cannot hold a value');
  if(f.result==='value_found'&&(fact?.value==null||!['confirmed','reported'].includes(fact.status)))err(id,'found result needs reported/confirmed value');
  if(['unknown','not_applicable'].includes(fact?.status)&&fact.value!=null)err(id,'unknown/not-applicable value must be null');
  const refs=Array.isArray(f.attempt_ids)?f.attempt_ids:[];
  if(!refs.length)err(id,'actual attempt references required (also for non-applicability evidence)');
  const covered={primary:false,alternative:false};let found=false,successfulCheck=false;
  for(const aid of refs){const a=attempts.get(aid);if(!a){err(id,'unknown attempt '+aid);continue;}
   if(!nonempty(a.executed_at)||!Number.isFinite(Date.parse(a.executed_at))||!nonempty(a.query_or_url)||!nonempty(a.method)||!nonempty(a.tool_trace))err(aid,'actual time/query/method/tool trace required');
   if(!['success','blocked','not_found','error'].includes(a.access_result))err(aid,'invalid access result');
   const r=a.field_results?.[id];if(!r||!['found','not_found','not_applicable','conflicting','access_failed'].includes(r.result)||!nonempty(r.note))err(id,'attempt needs field-specific result/note');
   if(r?.result==='found'&&a.access_result==='success')found=true;
   if(['success','not_found'].includes(a.access_result)&&r&&r.result!=='access_failed')successfulCheck=true;
   for(const tier of ['primary','alternative'])if((f[tier+'_routes']||[]).includes(a.query_or_url)&&a.access_result!=='error')covered[tier]=true;
  }
  if(!successfulCheck)err(id,'no usable field check; blocked/error only');
  if(!covered.primary)err(id,'primary route was not attempted');
  if(!Array.isArray(f.primary_routes)||!f.primary_routes.every(nonempty))err(id,'primary routes must be strings');
  if(!Array.isArray(f.alternative_routes)||!f.alternative_routes.every(nonempty))err(id,'alternative routes must be strings');
  if(!covered.alternative&&!nonempty(f.alternative_reason))err(id,'alternative attempted or reason it is unnecessary/unavailable required');
  for(const route of [...(f.primary_routes||[]),...(f.alternative_routes||[])])if(!refs.some(aid=>{const a=attempts.get(aid);return a?.query_or_url===route&&a.access_result!=='error';}))err(id,'planned route unattempted: '+route);
  if(f.result==='value_found'&&!found)err(id,'no successful field finding');
  if(!Array.isArray(f.source_ids)||!f.source_ids.length)err(id,'source references required');
  for(const sid of f.source_ids||[])if(!sources.has(sid))err(id,'unknown source '+sid);
  if(f.result==='value_found'){
   const linked=(f.source_ids||[]).map(sid=>sources.get(sid)).filter(Boolean);
   if(!linked.some(s=>(fact?.sources||[]).some(x=>x.url===s.url)))err(id,'fact source and ledger source do not match');
   if(fact?.status==='confirmed'&&!linked.some(s=>['official','on_site'].includes(s.kind)))err(id,'confirmed needs official/on-site source');
  }
  if(!['mapped','unsupported','not_applicable'].includes(f.mapping?.status))err(id,'mapping decision required');
  if(f.mapping?.status==='mapped'&&!nonempty(f.mapping.destination))err(id,'mapping destination required');
  if(f.mapping?.status!=='mapped'&&!nonempty(f.mapping?.reason))err(id,'unmapped reason required');
  if(f.critical&&fact?.status==='unknown')warnings.push(id+': core unknown; publication review required');
 }
 const q=quality.checkQuality(d,l,expected);errors.push(...q.errors);warnings.push(...q.warnings);
 return {research_complete:errors.length===0,errors,warnings,field_count:expected.length,publication_ready:null,limitations:['Checks recorded execution and scope, not truth or authenticity of manually entered logs.','Does not write DB, modify UI, approve publication or deploy.']};
}
function main(args){const [cmd,input,file,out]=args;if(!['init','sync','check','review-template'].includes(cmd)||!input||!file)throw Error('init <research.json> <new-ledger.json> | sync <research.json> <ledger.json> <new-ledger.json> | review-template <research.json> <ledger.json> <new-ledger.json> | check <research.json> <ledger.json>');const d=JSON.parse(fs.readFileSync(input));let data;
 if(cmd==='init')data=init(d);else {const l=JSON.parse(fs.readFileSync(file));if(cmd==='review-template'){if(!out)throw Error('review-template requires new output path');l.collection_finalized_at=new Date().toISOString();l.review=quality.reviewTemplate(l);fs.writeFileSync(out,JSON.stringify(l,null,2)+'\n',{flag:'wx'});return;}if(cmd==='check'){l._base=path.dirname(path.resolve(file));data=check(d,l);console.log(JSON.stringify(data,null,2));if(data.errors.length)process.exitCode=1;return;}data=sync(d,l);if(!out)throw Error('sync requires new output path');}
 fs.writeFileSync(cmd==='init'?file:out,JSON.stringify(data,null,2)+'\n',{flag:'wx'});
}
if(require.main===module)try{main(process.argv.slice(2));}catch(e){console.error(e.message);process.exitCode=1;}
module.exports={scope,init,sync,check};
