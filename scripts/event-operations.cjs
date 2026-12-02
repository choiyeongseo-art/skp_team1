#!/usr/bin/env node
'use strict';
// Operations sidecar only: never changes v3 facts, service files, DB or publication.
const fs=require('node:fs');
const contract=require('../internal/event-research/operations-contract.json');
const has=x=>typeof x==='string'&&!!x.trim();
const unknown=()=>({status:'unknown',value:null,sources:[],note:''});
function template(eventId,venueId){
  if(!has(eventId)||!has(venueId))throw Error('event-id and venue-id required');
  return {schema_version:contract.version,event_id:eventId,venue_id:venueId,operations:[
    {id:'event-content',type:'event',title:'행사 내용',fields:{content:unknown()}},
    {id:'previsit',type:'previsit',title:'방문 전 확인',fields:Object.fromEntries(contract.fields_by_type.previsit.map(key=>[key,unknown()]))}
  ]};
}
function validate(d){const errors=[];const err=(p,m)=>errors.push(p+': '+m);
 function fact(f,p){if(!f||!contract.facts_statuses.includes(f.status)){err(p,'valid fact required');return;}if(!Array.isArray(f.sources))err(p,'sources array required');if(['unknown','not_applicable'].includes(f.status)){if(f.value!==null)err(p,'unknown/not_applicable must be null');if(f.status==='not_applicable'&&!has(f.note))err(p,'non-applicability reason required');return;}
 if(f.value==null||f.value===''||(Array.isArray(f.value)&&!f.value.length))err(p,'known value required');
 if(!f.sources?.length)err(p,'source required');for(const s of Array.isArray(f.sources)?f.sources:[]){let valid=false;try{valid=['https:','http:'].includes(new URL(s?.url).protocol);}catch{}if(!valid||!['official','secondary','on_site'].includes(s.kind)||!/^\d{4}-\d{2}-\d{2}$/.test(s.checked_at||'')||!has(s.locator)||!has(s.scope))err(p,'source URL/kind/date/locator/scope required');}
 if(f.status==='confirmed'&&!(Array.isArray(f.sources)&&f.sources.some(s=>s&&['official','on_site'].includes(s.kind))))err(p,'confirmed needs official/on-site evidence');}
 if(d?.schema_version!==contract.version||!has(d.event_id)||!has(d.venue_id))err('identity','schema_version=2, event_id and venue_id required');
 if(!Array.isArray(d?.operations))return {errors:[...errors,'operations: array required'],warnings:[]};
 const ids=new Set();
 const singleBlocks=new Set();
 let lastBlock=-1;
 for(const [i,o]of d.operations.entries()){
   const p=`operations[${i}]`;
   if(!o||typeof o!=='object'){err(p,'operation object required');continue;}
   if(!has(o.id)||ids.has(o.id))err(p,'unique ID required');
   ids.add(o.id);
   if(!Object.hasOwn(contract.types,o.type)||!has(o.title))err(p,'valid type and title required');
   const position=contract.display.block_order.indexOf(o.type);
   if(position<lastBlock)err(p,'expected event → program → previsit order');
   lastBlock=Math.max(lastBlock,position);
   if(o.type!=='program'){
     if(singleBlocks.has(o.type))err(p,'one block allowed for '+o.type);
     singleBlocks.add(o.type);
   }
   if(o.type==='previsit'&&o.title!==contract.types.previsit)err(p,'previsit title must be 방문 전 확인');
   for(const key of Object.keys(o))if(!['id','type','title','state','fields'].includes(key))err(p,'unknown key '+key);
   if(o.state!==undefined){
     if(o.type!=='program')err(p,'state is only for programs');
     fact(o.state,p+'.state');
     if(o.state?.value!=null&&!contract.states.includes(o.state.value))err(p,'invalid state');
   }
   const expectedFields=Object.hasOwn(contract.fields_by_type,o.type)?contract.fields_by_type[o.type]:[];
   for(const key of expectedFields){
     const entry=o.fields?.[key];
     fact(entry,p+'.'+key);
     if(entry?.value!=null&&(!Array.isArray(entry.value)||!entry.value.every(line=>has(line)&&!/[\r\n]/.test(line))))err(p+'.'+key,'array of nonempty single-line descriptions required');
   }
   for(const key of Object.keys(o.fields||{}))if(!expectedFields.includes(key))err(p,'unknown field '+key);
 }
 return {errors,warnings:['Structure validation only; research completion and screen/translation checks remain separate.']};}
function main(args){const [cmd,a,b,out]=args;if(cmd==='init'){if(!out)throw Error('init <event-id> <venue-id> <new-output.json>');fs.writeFileSync(out,JSON.stringify(template(a,b),null,2)+'\n',{flag:'wx'});return;}if(cmd==='validate'){const r=validate(JSON.parse(fs.readFileSync(a)));console.log(JSON.stringify(r,null,2));if(r.errors.length)process.exitCode=1;return;}throw Error('init / validate');}
module.exports={contract,template,validate};if(require.main===module)try{main(process.argv.slice(2));}catch(e){console.error(e.message);process.exitCode=1;}
