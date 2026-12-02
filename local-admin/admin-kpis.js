(function(root){
 'use strict';
 function retention(rows,offset){const eligible=rows.filter(r=>r['day'+offset+'_complete']===true);const base=eligible.reduce((s,r)=>s+Number(r.cohort_browsers||0),0),returned=eligible.reduce((s,r)=>s+Number(r['day'+offset+'_returned']||0),0);return {base,returned,pct:base?Math.round(returned/base*1000)/10:null};}
 function build(data){const t=data.totals,f=data.funnel,d7=data.filters.environment==='production'?retention(data.retention||[],7):{base:0,returned:0,pct:null};return [
  {key:'completed',category:'CORE VALUE',label:'신규 플랜 완성',value:t.completedDrafts,unit:'건',detail:'선택 기간에 시작한 새 플랜의 현재 저장 완료 수',href:'#plans',primary:true},
  {key:'visitors',category:'ACQUISITION',label:'방문 브라우저',value:t.visitors,unit:'개',detail:'선택 기간 내 고유 브라우저 · 중복 제거',href:'#acquisition'},
  {key:'discovery',category:'DISCOVERY',label:'이벤트 매장찾기',value:f.findVisitors,unit:'개',detail:'이벤트에서 매장찾기를 누른 고유 브라우저',href:'#campaigns'},
  {key:'interest',category:'INTEREST',label:'좋아요 브라우저',value:f.likeVisitors,unit:'개',detail:'좋아요 추가를 실행한 고유 브라우저',href:'#campaigns'},
  {key:'completion',category:'ACTIVATION',label:'플랜 작성 완성률',value:t.completionPct,unit:'%',detail:`완성 ${t.completedDrafts}건 / 새 초안 ${t.drafts}건 · 기존 편집 제외`,href:'#plans'},
  {key:'retention',category:'RETENTION',label:'D7 재방문율',value:d7.pct,unit:'%',detail:data.filters.environment!=='production'?'운영 환경에서만 제공':d7.base?`재방문 ${d7.returned}개 / 관찰 완료 ${d7.base}개 브라우저`:'7일 관찰이 끝난 코호트가 아직 없습니다',href:'#retention'}
 ];}
 const api={build,retention};if(typeof module==='object'&&module.exports)module.exports=api;else root.AdminKpis=api;
})(typeof window==='undefined'?{}:window);
