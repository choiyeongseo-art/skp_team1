#!/usr/bin/env node
'use strict';
// Saved-artifact pilot only. Never invent past browsing attempts or approve facts.
const fs=require('node:fs'),path=require('node:path');
const {scope,init,check}=require('./event-research.cjs');
const {ruleFor,fileHash}=require('./event-research-quality.cjs');
function files(dir){return fs.readdirSync(dir,{withFileTypes:true}).flatMap(x=>x.isDirectory()?files(path.join(dir,x.name)):[path.join(dir,x.name)]);}
function visibleText(s){return s.replace(/<(script|style|template|head)\b[^>]*>[\s\S]*?<\/\1\s*>/gi,' ').replace(/<!--[\s\S]*?-->/g,' ').replace(/<[^>]*>/g,' ').replace(/&nbsp;|&#160;/g,' ').replace(/&amp;/g,'&').replace(/&quot;/g,'\"').replace(/&#(\d+);/g,(_,x)=>String.fromCodePoint(Number(x))).replace(/\s+/g,' ').trim();}
function leaves(v){if(typeof v==='string')return [v];if(Array.isArray(v))return v.flatMap(leaves);if(v&&typeof v==='object')return Object.entries(v).filter(([k])=>!['sources','status','id','severity','state','kind'].includes(k)).flatMap(([,x])=>leaves(x));return [];}
function pilot(auditFile,out){if(fs.existsSync(out))throw Error('new output directory required');fs.mkdirSync(out,{recursive:true});const audit=JSON.parse(fs.readFileSync(auditFile));const summaries=[];
 for(const ev of audit.events){const input=ev.researchFile||path.join(ev.dir,'research.json'),d=JSON.parse(fs.readFileSync(input)),dir=path.dirname(input);const ledger=init(d),all=files(dir),catalogFile=path.join(dir,'sources-catalog.json');const catalog=fs.existsSync(catalogFile)?JSON.parse(fs.readFileSync(catalogFile)):{};
  const captures=all.filter(p=>p.includes('공식자료'+path.sep)&&/\.(txt|html)$/i.test(p)&&fs.statSync(p).size<4e6).map(p=>({path:p,stem:path.basename(p,path.extname(p)),text:visibleText(fs.readFileSync(p,'utf8')),sha256:fileHash(p)}));
  const observations=scope(d).map(spec=>{const rule=ruleFor(spec.id),citations=spec.fact?.sources||[],matches=[];
   for(const s of citations){const keys=Object.entries(catalog).filter(([,v])=>v?.url===s.url).map(([k])=>k);try{keys.push(path.basename(new URL(s.url).pathname));}catch{}
    const candidates=captures.filter(c=>keys.includes(c.stem));
    // Literal candidate search is not a semantic claim verification.
    const atoms=leaves(spec.fact?.value).filter(x=>x.length>=4&&!/^https?:/.test(x)&&!['popup','festival','exhibition','experience','sale','stay','other','all','free','paid','mixed','available','unavailable','conditional','confirmed','reported','unknown','not_applicable','official','secondary','important','scheduled'].includes(x)).slice(0,12);
    for(const c of candidates)for(const atom of atoms){const offset=c.text.indexOf(atom);if(offset>=0)matches.push({cited_url:s.url,candidate_capture:c.path,sha256:c.sha256,locator:`normalized visible-text UTF-16 offset ${offset}`,snippet:c.text.slice(Math.max(0,offset-100),offset+atom.length+150),literal:atom.slice(0,300),assessment:'literal_match_only; normalized visible text only; confirm raw capture provenance, scope and footnotes manually'});}
   }
   return {field_id:spec.id,fact_status:spec.fact?.status||'not_in_contract',route_group:rule.group,required_primary_types:rule.primary,required_alternative_types:rule.alternative,review_question:rule.check,cited_sources:citations,literal_candidates:matches,review_status:'not_reviewed',reason:matches.length?'Candidate text located; not independently verified':'No direct passage binding found by this saved-artifact matcher; does not prove missing information'};
  });
  const result=check(d,ledger),slug=`${d.id}--${d.venue_id}`;
  fs.writeFileSync(path.join(out,slug+'.ledger-v2.json'),JSON.stringify(ledger,null,2)+'\n');
  fs.writeFileSync(path.join(out,slug+'.observations.json'),JSON.stringify({event:ev.brand,input,input_sha256:fileHash(input),captures:captures.map(({text,...c})=>c),fields:observations},null,2)+'\n');
  fs.writeFileSync(path.join(out,slug+'.validation.json'),JSON.stringify(result,null,2)+'\n');
  summaries.push({event:ev.brand,id:d.id,venue_id:d.venue_id,fields:observations.length,captures:captures.length,fields_with_literal_candidates:observations.filter(f=>f.literal_candidates.length).length,canonical_null_product_images:d.sections?.products?.items?.value?.filter(x=>x.value?.image_url==null).length||0,secondary_categories:d.secondary_categories,legacy_field_ledger_exists:fs.existsSync(path.join(dir,'field-ledger.json')),research_complete:result.research_complete});
 }
 fs.writeFileSync(path.join(out,'summary.json'),JSON.stringify({scope:'saved-artifact matcher and new-gate pilot; no live research or factual recertification',events:summaries},null,2)+'\n');return summaries;
}
if(require.main===module)try{const [input,out]=process.argv.slice(2);if(!input||!out)throw Error('audit-event-research-quality.cjs <prior-audit.json> <new-output-dir>');console.log(JSON.stringify(pilot(input,path.resolve(out)),null,2));}catch(e){console.error(e.message);process.exitCode=1;}
module.exports={pilot,visibleText,leaves};
