(function(root){
 const clone=value=>JSON.parse(JSON.stringify(value));
 function normalizeDates(start,end,today){const valid=value=>typeof value==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(value)&&!isNaN(Date.parse(value))&&new Date(value).toISOString().slice(0,10)===value;const nextStart=valid(start)&&start>=today?start:today,nextEnd=valid(end)&&end>=nextStart?end:nextStart;return {start:nextStart,end:nextEnd,changed:start!==nextStart||end!==nextEnd};}
 function savePlan(library,entry){if(!entry.id||!entry.stops?.length)throw new Error('invalid_plan');const next=clone(library);next.plans=next.plans||[];next.places=next.places||[];const previous=next.plans.find(p=>p.id===entry.id),saved=clone(entry);saved.progress=clone(previous?.progress||saved.progress||{done:[]});const rows=saved.itinerary||itinerary(saved.routeSnapshot||[],saved.places||[],saved.selection?.itineraryOrder,saved.selection?.placeDates,saved.start||'');const valid=new Set(rows.map(visitKey));saved.progress.done=(saved.progress.done||[]).filter(key=>valid.has(key));next.plans=[saved,...next.plans.filter(p=>p.id!==entry.id)];return next;}
 function deletePlan(library,id){if(!library.plans?.some(plan=>plan.id===id))throw new Error('missing_plan');const next=clone(library);next.plans=next.plans.filter(plan=>plan.id!==id);return next;}
 function togglePlace(library,place){const next=clone(library);next.places=next.places||[];next.plans=next.plans||[];next.places=next.places.some(p=>p.id===place.id)?next.places.filter(p=>p.id!==place.id):[clone(place),...next.places];return next;}

 function itinerary(route,places,order=[],dates={},start=''){
  const rows=route.flatMap(c=>[{id:'event:'+c.campaign.id,kind:'event',eventId:c.campaign.id,brand:c.campaign.brand,storeId:c.item.id,name:c.event.title||c.item.name,address:c.item.address,lat:c.item.lat,lng:c.item.lng,date:c.visitDate||start},...places.filter(p=>p.nearStoreId===c.item.id).map(p=>({...clone(p),id:'place:'+p.id,placeId:p.id,date:dates[p.id]||c.visitDate||start}))]);
  for(const p of places)if(!rows.some(r=>r.placeId===p.id))rows.push({...clone(p),id:'place:'+p.id,placeId:p.id,date:dates[p.id]||start});
  const unique=rows.filter((r,i)=>rows.findIndex(x=>x.id===r.id)===i);return unique.sort((a,b)=>a.date.localeCompare(b.date)||(order.includes(a.id)?order.indexOf(a.id):999)-(order.includes(b.id)?order.indexOf(b.id):999));
 }
 // Venue groups are travel options, not assignments to calendar days.
 function venueClusters(route=[],radius=1500){
  const groups=[];
  for(const entry of route){const group=groups.find(group=>group.entries.every(other=>(entry.visitDate||'')===(other.visitDate||'')&&stopDistance(entry.item,other.item)!==null&&stopDistance(entry.item,other.item)<=radius));if(group)group.entries.push(entry);else groups.push({entries:[entry]});}
  return groups.map(group=>({...group,key:group.entries.map(entry=>entry.campaign.id+'@'+entry.item.id).sort().join('|')}));
 }
 function venueGroups(route=[],places=[]){return route.map(c=>({id:c.campaign.id,campaign:c.campaign,event:c.event,item:c.item,places:places.filter(p=>p.eventId?p.eventId===c.campaign.id:p.nearStoreId===c.item.id)}));}
 function venueItinerary(route=[],places=[],orders={}){return venueGroups(route,places).flatMap(group=>{
  const currentCampaign=root.BUSAN_EVENT_CATALOG?.find(campaign=>campaign.id===group.id);
  const image=currentCampaign?.image||group.campaign.image;
  const rows=[{id:'event:'+group.id,eventId:group.id,kind:'event',brand:group.campaign.brand,storeId:group.item.id,name:group.event.title||group.campaign.title,image:image?'assets/banners/home-20261105/'+image:'',address:group.item.address,hours:group.event.hours||'',hoursNote:group.event.hoursNote||'',lat:group.item.lat,lng:group.item.lng,date:'',unavailableDates:group.event.closed||[],availableStart:group.campaign.start,availableEnd:group.campaign.end},
  ...['sights','food'].flatMap(kind=>group.places.filter(p=>p.kind===kind).map(p=>({...clone(p),id:'place:'+group.id+':'+p.id,placeId:p.id,eventId:group.id,date:'',unavailableDates:group.event.closed||[],availableStart:group.campaign.start,availableEnd:group.campaign.end})))];
  const ids=[...new Set(Array.isArray(orders?.[group.id])?orders[group.id]:[])],rank=new Map(ids.map((id,i)=>[id,i]));return rows.sort((a,b)=>(rank.get(a.id)??Infinity)-(rank.get(b.id)??Infinity));
 });}
 function moveVenueStop(route,places,orders,eventId,stopId,direction){const next=clone(orders||{});if(!['up','down'].includes(direction))return next;const rows=venueItinerary(route,places,next).filter(row=>row.eventId===eventId),index=rows.findIndex(row=>row.id===stopId),target=index+(direction==='up'?-1:1);if(index<0||target<0||target>=rows.length)return next;[rows[index],rows[target]]=[rows[target],rows[index]];next[eventId]=rows.map(row=>row.id);return next;}
 function removeSavedStop(entry,stopId){
  const next=clone(entry),row=groupedRows(next).find(stop=>stop.id===stopId);if(!row)return next;
  const s=next.selection||(next.selection={});
  if(row.kind==='event'){
   next.routeSnapshot=(next.routeSnapshot||[]).filter(venue=>venue.campaign.id!==row.eventId);next.stops=(next.stops||[]).filter(stop=>stop.id!==row.eventId);next.places=(next.places||[]).filter(place=>place.eventId?place.eventId!==row.eventId:place.nearStoreId!==entry.routeSnapshot.find(venue=>venue.campaign.id===row.eventId)?.item.id);
   for(const field of ['selected','order','done'])if(Array.isArray(s[field]))s[field]=s[field].filter(id=>id!==row.eventId);
   for(const field of ['venueChoices','venueOrders','branches'])if(s[field])delete s[field][row.eventId];
  }else{
   next.places=(next.places||[]).filter(place=>!(place.id===row.placeId&&(place.eventId?place.eventId===row.eventId:true)));
   const choice=s.venueChoices?.[row.eventId];if(choice)for(const [kind,field] of [['sights','sightPlaces'],['food','foodPlaces']]){if(choice[kind])choice[kind]=choice[kind].filter(id=>id!==row.placeId);if(choice[field])choice[field]=choice[field].filter(place=>place.id!==row.placeId);}
   if(s.venueOrders?.[row.eventId])s.venueOrders[row.eventId]=s.venueOrders[row.eventId].filter(id=>id!==stopId);
  }
  for(const [kind,field] of [['sights','sightPlaces'],['food','foodPlaces']]){s[field]=(next.places||[]).filter(place=>place.kind===kind);s[kind]=[...new Set(s[field].map(place=>place.id))];}
  next.itinerary=groupedRows(next);const valid=new Set(next.itinerary.map(visitKey));if(next.progress)next.progress.done=(next.progress.done||[]).filter(key=>valid.has(key));return next;
 }
 function reorderSavedPlan(entry,{eventId,stopId,direction}){
  const next=clone(entry);if(!['up','down'].includes(direction))return next;
  const route=next.routeSnapshot||[];next.selection={...next.selection};
  if(stopId&&next.selection.itineraryOrder?.length){const rows=groupedRows(next),i=rows.findIndex(row=>row.id===stopId),j=i+(direction==='up'?-1:1);if(i>=0&&j>=0&&j<rows.length){[rows[i],rows[j]]=[rows[j],rows[i]];next.selection.itineraryOrder=rows.map(row=>row.id);}}
  else if(stopId){next.selection.venueOrders=moveVenueStop(route,next.places||[],next.selection.venueOrders,eventId,stopId,direction);}
  else {const index=route.findIndex(venue=>venue.campaign.id===eventId),target=index+(direction==='up'?-1:1);if(index<0||target<0||target>=route.length)return next;[route[index],route[target]]=[route[target],route[index]];next.selection.order=route.map(venue=>venue.campaign.id);if(next.stops){const rank=new Map(next.selection.order.map((id,i)=>[id,i]));next.stops.sort((a,b)=>(rank.get(a.id)??Infinity)-(rank.get(b.id)??Infinity));}}
  next.itinerary=groupedRows(next);return next;
 }
 function orderRows(rows,order=[]){const ranks=new Map(order.map((id,i)=>[id,i]));return rows.slice().sort((a,b)=>(ranks.get(a.id)??Infinity)-(ranks.get(b.id)??Infinity));}
 function optimizeRoute(rows){
  if(rows.length<2)return rows.map(row=>row.id);const first=rows.find(row=>row.kind==='event')||rows[0],valid=rows.filter(row=>row!==first&&stopDistance(first,row)!==null),unknown=rows.filter(row=>row!==first&&!valid.includes(row));
  const points=[first,...valid],n=valid.length,dist=points.map(a=>points.map(b=>stopDistance(a,b)||0));let path=[0];
  if(n<=14){const size=1<<n,dp=new Float64Array(size*n).fill(Infinity),prev=new Int16Array(size*n).fill(-1);for(let j=0;j<n;j++)dp[(1<<j)*n+j]=dist[0][j+1];for(let mask=1;mask<size;mask++)for(let j=0;j<n;j++){const cost=dp[mask*n+j];if(!Number.isFinite(cost))continue;for(let k=0;k<n;k++)if(!(mask&(1<<k))){const next=mask|(1<<k),value=cost+dist[j+1][k+1];if(value<dp[next*n+k]){dp[next*n+k]=value;prev[next*n+k]=j;}}}let mask=size-1,last=0;for(let j=1;j<n;j++)if(dp[mask*n+j]<dp[mask*n+last])last=j;const tail=[];while(mask){tail.push(last+1);const before=prev[mask*n+last];mask^=1<<last;last=before;}path.push(...tail.reverse());}
  else {const remaining=new Set(valid.map((_,i)=>i+1));while(remaining.size){const last=path[path.length-1],next=[...remaining].sort((a,b)=>dist[last][a]-dist[last][b])[0];path.push(next);remaining.delete(next);}let improved=true;for(let pass=0;pass<50&&improved;pass++){improved=false;for(let i=1;i<path.length-1;i++)for(let j=i+1;j<path.length;j++){const old=dist[path[i-1]][path[i]]+(j+1<path.length?dist[path[j]][path[j+1]]:0),next=dist[path[i-1]][path[j]]+(j+1<path.length?dist[path[i]][path[j+1]]:0);if(next<old){path.splice(i,j-i+1,...path.slice(i,j+1).reverse());improved=true;}}}}
  const result=[...path.map(i=>points[i]),...unknown];const length=list=>list.slice(1).reduce((sum,row,i)=>sum+(stopDistance(list[i],row)||0),0);return (length(result)<=length(rows)?result:rows).map(row=>row.id);
 }
 function groupedRows(entry){const rows=venueItinerary(entry.routeSnapshot||[],entry.places||[],entry.selection?.venueOrders);if(entry.flow==='venue-groups')return orderRows(rows,entry.selection?.itineraryOrder);return rows.map(row=>{const previous=(entry.itinerary||itinerary(entry.routeSnapshot||[],entry.places||[],entry.selection?.itineraryOrder,entry.selection?.placeDates,entry.start||'')).find(old=>row.kind==='event'?old.id===row.id:old.placeId===row.placeId);return previous?{...row,id:previous.id,date:previous.date}:row;});}
 function venueJourney(entry,rows,today){const done=new Set(entry.progress?.done||[]),available=rows.filter(row=>(!row.availableStart||row.availableStart<=today)&&(!row.availableEnd||row.availableEnd>=today)&&!row.unavailableDates?.includes(today));return {stops:available,next:available.find(row=>!done.has(visitKey(row))),done:available.filter(row=>done.has(visitKey(row))),complete:available.length>0&&available.every(row=>done.has(visitKey(row)))};}
 function foodGroup(p){if(['japanese','chinese'].includes(p.cuisine))return p.cuisine;if(['korean','seafood','busan_local','noodle','fusion','other'].includes(p.cuisine))return 'other';const t=[p.name,p.menu].join(' ');return /커피|카페|케이크|베이커|제과|디저트/.test(t)?'cafe':/초밥|스시|오마카세|우동|돈카츠|라멘|야키토리/.test(t)?'japanese':(p.cuisine==='western'||/파스타|피자|버거|스테이크/.test(t))?'western':/중식|짜장|짬뽕|마라|우육|딤섬/.test(t)?'chinese':'other';}
 function stopDistance(a,b){if(!a||!b||![a.lat,a.lng,b.lat,b.lng].every(Number.isFinite)||Math.abs(a.lat)>90||Math.abs(b.lat)>90||Math.abs(a.lng)>180||Math.abs(b.lng)>180)return null;const rad=n=>n*Math.PI/180,dlat=rad(b.lat-a.lat),dlng=rad(b.lng-a.lng),h=Math.sin(dlat/2)**2+Math.cos(rad(a.lat))*Math.cos(rad(b.lat))*Math.sin(dlng/2)**2;return Math.round(6371000*2*Math.atan2(Math.sqrt(h),Math.sqrt(Math.max(0,1-h))));}
 function foodCuisine(p){return ['busan_local','korean','noodle','seafood'].includes(p.cuisine)?p.cuisine:'other';}
 function filterFoodCuisine(places,group='all'){return group==='all'?places:places.filter(p=>foodCuisine(p)===group);}
 function filterFood(places,query='',group='all',selected=[]){const q=query.trim().toLocaleLowerCase();return places.filter(p=>(!q||[p.name,p.menu,p.address,...['titleI18n','menuI18n','addressI18n'].flatMap(field=>Object.values(p[field]||{}))].join(' ').toLocaleLowerCase().includes(q))&&(group==='all'||group==='selected'&&selected.includes(p.id)||foodGroup(p)===group));}
 function visitHours(place,date){const h=place.hoursNormalized;if(!/^\d{4}-\d{2}-\d{2}$/.test(date)||h?.validationStatus!=='auto_validated')return {state:'unknown',intervals:[]};const day=new Date(date+'T12:00:00+09:00').getUTCDay(),row=h.weekly.find(d=>d.day===day);return row?clone(row):{state:'unknown',intervals:[]};}

 function visitKey(stop){return JSON.stringify([stop.date,stop.id]);}
 function journey(entry,rows,date){const dates=[...new Set(rows.map(row=>row.date))].sort(),selectedDate=dates.includes(date)?date:dates[0],stops=rows.filter(row=>row.date===selectedDate),done=new Set(entry.progress?.done||[]),next=stops.find(stop=>!done.has(visitKey(stop)));return {dates,date:selectedDate,stops,next,done:stops.filter(stop=>done.has(visitKey(stop))).map(stop=>stop.id),complete:stops.length>0&&!next};}
 function updateVisit(library,planId,stopId,date,completed){const next=clone(library),entry=next.plans.find(plan=>plan.id===planId);if(!entry)throw new Error('missing_plan');const rows=groupedRows(entry),stop=rows.find(row=>row.id===stopId&&row.date===date);if(!stop)throw new Error('missing_stop');const key=visitKey(stop),done=new Set(entry.progress?.done||[]);if(completed)done.add(key);else done.delete(key);entry.progress={...entry.progress,done:[...done],activeDate:date};return next;}
 function liveDirections(stop){
  const location=root.BUSAN_STORE_LOCATIONS?.find(item=>item.id===stop.storeId);
  const address=String(stop.address||location?.address||'').split(' · ')[0].trim();
  const name=stop.kind==='event'?(location?.name||''):stop.name;
  const destination=address||(name?name:(Number.isFinite(stop.lat)&&Number.isFinite(stop.lng)?stop.lat+','+stop.lng:''));
  const url=new URL('https://www.google.com/maps/dir/');url.searchParams.set('api','1');url.searchParams.set('destination',stop.kind==='event'?destination:[name,address].filter(Boolean).join(' ')||destination);
  const placeId=stop.googlePlaceId||stop.google_place_id||location?.googlePlaceId;
  if(placeId)url.searchParams.set('destination_place_id',placeId);
  url.searchParams.set('travelmode','transit');return url.toString();
 }
 const api={optimizeRoute,orderRows,venueClusters,stopDistance,foodCuisine,filterFoodCuisine,removeSavedStop,reorderSavedPlan,venueGroups,venueItinerary,moveVenueStop,groupedRows,venueJourney,normalizeDates,savePlan,deletePlan,togglePlace,itinerary,filterFood,visitHours,visitKey,journey,updateVisit,liveDirections};if(typeof module==='object'&&module.exports)module.exports=api;else root.BUSAN_MY_LIBRARY_MODEL=api;
})(typeof window==='object'?window:this);
