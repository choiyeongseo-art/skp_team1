'use strict';
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const policy=require('../internal/event-research/route-policy.json');
const digest=x=>crypto.createHash('sha256').update(JSON.stringify(x)).digest('hex');
const fileHash=file=>crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex');
const text=x=>typeof x==='string'&&!!x.trim();
function ruleFor(id){const parent=id.replace(/\[\d+\](\..*)?$/,'');const member=id.match(/\[\d+\]\.([^.]*)$/)?.[1];const group=(member&&policy.member_overrides[member])||policy.fields[parent]||Object.entries(policy.fields).filter(([k])=>parent.startsWith(k+'.')).sort((a,b)=>b[0].length-a[0].length)[0]?.[1];if(!group||!policy.groups[group])throw Error('No route policy for '+id);return {group,...policy.groups[group]};}
function collectionHash(l){return digest({event_id:l.event_id,venue_id:l.venue_id,period_scope:l.period_scope,category_review:l.category_review,contract_hash:l.contract_hash,policy_hash:l.policy_hash,facts_hash:l.facts_hash,fields:l.fields,attempts:l.attempts,sources:l.sources});}
function reviewTemplate(l){return {status:'pending',phase:'independent_review',reviewed_at:null,reviewer:'',collection_hash:collectionHash(l),checks:Object.fromEntries(policy.review_checks.map(k=>[k,{status:'pending',note:''}])),fields:Object.fromEntries(l.fields.map(f=>[f.field_id,{status:'pending',note:''}]))};}
function checkQuality(d,l,expected){
 const errors=[],warnings=[],err=(id,m)=>errors.push(`${id}: ${m}`),fields=new Map((l.fields||[]).map(f=>[f.field_id,f])),sources=new Map((l.sources||[]).map(s=>[s.source_id,s])),attempts=new Map((l.attempts||[]).map(a=>[a.attempt_id,a]));
 if(l.policy_hash!==digest(policy))err('policy','route standard changed: sync and review');
 for(const [sid,s]of sources){const p=path.resolve(l._base||'.',s.evidence_path||'');if(!fs.existsSync(p)||!fs.statSync(p).isFile()||!fs.statSync(p).size)err(sid,'nonempty captured evidence file required');if(!/^[a-f0-9]{64}$/.test(s.sha256||''))err(sid,'captured evidence SHA-256 required');else if(fs.existsSync(p)&&fs.statSync(p).isFile()&&fileHash(p)!==s.sha256)err(sid,'captured evidence changed');}
 for(const k of Object.keys(l.category_review||{})){const r=l.category_review[k];if(!Array.isArray(r.source_ids)||!r.source_ids.length||r.source_ids.some(id=>!sources.has(id)))err('category.'+k,'classification needs source references');}
 for(const spec of expected){const id=spec.id,f=fields.get(id);if(!f)continue;const rule=ruleFor(id);
  if(f.route_policy!==rule.group)err(id,'wrong field route policy');
  const routeChecks=Array.isArray(f.route_checks)?f.route_checks:[];let primary=false;
  for(const rc of routeChecks){const a=attempts.get(rc.attempt_id);if(!a||(f.attempt_ids||[]).indexOf(rc.attempt_id)<0||a.query_or_url!==rc.url)err(id,'route check does not match actual field attempt');
   if(!['primary','alternative'].includes(rc.tier)||!(rule[rc.tier]||[]).includes(rc.route_type))err(id,'route type not allowed for this field');
   else if(rc.tier==='primary'&&a&&a.access_result!=='error')primary=true;
  }
  if(!primary)err(id,'field-specific official primary route check required');
  for(const tier of ['primary','alternative'])for(const route of (f[tier+'_routes']||[]))if(!routeChecks.some(x=>x.url===route&&x.tier===tier))err(id,'planned route missing typed check: '+route);
  if(!text(f.route_review))err(id,'why checked routes suffice for this field required');
  const bindings=Array.isArray(f.evidence_bindings)?f.evidence_bindings:[];
  if(!bindings.length)err(id,'source passage/panel binding required');
  let support=false;const bound=new Set();
  for(const b of bindings){const s=sources.get(b.source_id),a=attempts.get(b.attempt_id);bound.add(b.source_id);
   if(!s||!(f.source_ids||[]).includes(b.source_id))err(id,'binding source missing from field');
   if(!a||!(f.attempt_ids||[]).includes(b.attempt_id)||!a.field_results?.[id])err(id,'binding needs actual field attempt');
   if(a&&s&&!(a.source_ids||[]).includes(b.source_id))err(id,'attempt does not link captured source');
   if(!text(b.locator)||!text(b.observation))err(id,'passage/panel/footnote locator and observed detail required');
   if(!['text_quote','image_observation','absence_review','scope_review'].includes(b.basis))err(id,'evidence binding basis required');
   if(b.basis==='text_quote'){
    if(!text(b.quote))err(id,'exact source quote required');
    else if(s){const p=path.resolve(l._base||'.',s.evidence_path||'');if(fs.existsSync(p)&&fs.statSync(p).isFile()&&!fs.readFileSync(p,'utf8').includes(b.quote))err(id,'quote not found in captured text');}
   }
   if(b.basis==='image_observation'&&b.visually_checked!==true)err(id,'panel must be visually checked');
   const dateKey=id.replace(/\[\d+\]/g,'');const expectedDateRole=policy.date_roles?.[dateKey];if(f.result==='value_found'&&expectedDateRole&&b.scope?.date_role!==expectedDateRole)err(id,'date role must be '+expectedDateRole+'; do not substitute reservation visit dates');
   const ctx=b.scope;
   if(!ctx||ctx.event_id!==d.id||ctx.venue_id!==d.venue_id||ctx.period_scope!==l.period_scope||!text(ctx.entity)||!['on_site','online','brand_general','other_venue'].includes(ctx.channel)||!text(ctx.application_reason))err(id,'event/venue/period/entity/channel applicability check required');
   if(b.verdict==='supports'&&['text_quote','image_observation'].includes(b.basis)&&a?.access_result==='success'&&a.field_results?.[id]?.result==='found')support=true;
   if(!['supports','absent_in_checked_scope','not_applicable','conflicting'].includes(b.verdict))err(id,'binding verdict required');
   if(f.result==='not_found_after_search'&&b.verdict!=='absent_in_checked_scope')err(id,'not-found binding must describe checked absence');
   if(f.result==='not_applicable'&&b.verdict!=='not_applicable')err(id,'non-applicability requires matching scope evidence');
  }
  if(f.result==='value_found'&&!support)err(id,'found value needs an exact text or visually checked panel binding');
  if(f.result==='conflicting'&&(bound.size<2||!text(f.conflict_resolution)))err(id,'conflict needs two sources and resolution/hold reasoning');
  const fact=spec.type==='sidecar'?f.fact:spec.fact;
  if(f.result==='value_found')for(const s of (fact?.sources||[]))if(!bindings.some(b=>sources.get(b.source_id)?.url===s.url))err(id,'fact cites source without passage binding');
 }
 const finalized=Date.parse(l.collection_finalized_at),reviewed=Date.parse(l.review?.reviewed_at);
 for(const [id,a]of attempts)if(Number.isFinite(finalized)&&Date.parse(a.executed_at)>finalized)err(id,'attempt happened after collection finalized');
 if(!Number.isFinite(finalized))err('collection','finalized time required before independent review');
 const review=l.review;
 if(review?.status!=='passed'||review.phase!=='independent_review'||!text(review.reviewer)||!Number.isFinite(reviewed)||reviewed<finalized)err('review','separate post-collection review required');
 if(review?.collection_hash!==collectionHash(l))err('review','collection changed after review; inspect affected fields again');
 for(const k of policy.review_checks){const c=review?.checks?.[k];if(c?.status!=='passed'||!text(c.note))err('review.'+k,'independent checklist result/note required');}
 for(const spec of expected){const r=review?.fields?.[spec.id];if(r?.status!=='passed'||!text(r.note))err(spec.id,'independent field evidence review required');}
 return {errors,warnings};
}
module.exports={policy,digest,fileHash,ruleFor,collectionHash,reviewTemplate,checkQuality};
