/* A banner-first, scrollable detail sheet for event and store pins. */
(() => {
  let previousFocus=null,venueMap=null,venueObserver=null,placePlanAction=null;
  const validCoordinates=item=>typeof item.lat==='number'&&typeof item.lng==='number'&&Number.isFinite(item.lat)&&Number.isFinite(item.lng)&&Math.abs(item.lat)<=90&&Math.abs(item.lng)<=180;
  const disposeMap=()=>{venueObserver?.disconnect();venueObserver=null;venueMap?.remove();venueMap=null;};
  const mountMap=item=>{
    disposeMap();
    const container=document.querySelector('#eventVenueMap'),config=window.BUSAN_MAPBOX_CONFIG;
    if(!validCoordinates(item)||!container||!window.mapboxgl||!config)return;
    try{
      const map=new window.mapboxgl.Map({container,accessToken:config.token,style:window.BUSAN_BASEMAP_STYLE||config.style,center:[item.lng,item.lat],zoom:15,cooperativeGestures:true,performanceMetricsCollection:false,attributionControl:false});
      window.BUSAN_STYLE_MAP?.(map);
      venueMap=map;
      map.addControl(new window.mapboxgl.AttributionControl({compact:true}),'bottom-right');
      map.addControl(new window.mapboxgl.NavigationControl({showCompass:false}),'top-right');
      const pin=document.createElement('span');
      pin.className='bd-event-location-pin';
      pin.setAttribute('aria-hidden','true');
      pin.innerHTML='<svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"><path d="M4 10l2-5h12l2 5v2a2 2 0 0 1-4 0 2 2 0 0 1-4 0 2 2 0 0 1-4 0 2 2 0 0 1-4 0zM6 14v5h12v-5M10 19v-4h4v4"/></svg>';
      if(window.BUSAN_CATEGORY_ICON && window.BUSAN_PLACE_CARD){
        const kind=item.kind||'event';
        pin.innerHTML=window.BUSAN_PLACE_CARD.mapIcon(kind,item);
      }
      new window.mapboxgl.Marker({element:pin}).setLngLat([item.lng,item.lat]).addTo(map);
      map.on('load',()=>{if(venueMap===map)map.resize();});
      map.on('error',()=>{if(venueMap===map)container.setAttribute('aria-label','지도를 불러올 수 없어요. 아래 길찾기를 이용해주세요.');});
      if(typeof MutationObserver!=='undefined'){
        venueObserver=new MutationObserver(()=>{if(!container.isConnected)disposeMap();});
        venueObserver.observe(document.querySelector('#modal'),{childList:true});
      }
    }catch{disposeMap();container.textContent='지도를 불러올 수 없어요. 아래 길찾기를 이용해주세요.';}
  };
  const safe=value=>esc(String(value??''));
  const date=value=>value?.replaceAll('-','.');
  const research=()=>window.BUSAN_EVENT_DETAILS||{};
  // Keep one source language so the shared translator handles all five locales consistently.
  const names=['이벤트 정보','닫기','기간','운영시간','장소 · 교통','혜택 · 조건','입장 · 예약','외국인 방문 안내','방문 전 확인','확인 정보','길찾기','확인 전','주소 복사','입장료','외국인 이용·예약','해외 카드·간편결제','택스리펀','여권 필요 여부'];
  const close=()=>{
    placePlanAction=null;
    disposeMap();
    const layer=document.querySelector('.event-detail-overlay');if(!layer)return;
    layer.remove();document.querySelector('#phone')?.classList.remove('event-detail-open');
    previousFocus?.isConnected&&previousFocus.focus();previousFocus=null;
    window.dispatchEvent?.(new Event('busan-event-detail-closed'));
  };
  // Split explicit lists without breaking a date range or a building/floor name.
  const summaryLines=(input,kind)=>{
    if(Array.isArray(input))return input.flatMap(value=>summaryLines(value,kind));
    if(input==null)return [];
    if(typeof input==='object'&&input.start&&input.end)return [(input.label?String(input.label)+' · ':'')+date(input.start)+' — '+date(input.end)];
    const text=String(input).trim();
    const pattern=kind==='entry'?/\n+|\s+\/\s+|,\s+|(?<=[.!?])\s+/ : kind==='fee'?/\n+|\s+\/\s+|\s+·\s+/ : /\n+|\s+\/\s+/;
    return text.split(pattern).map(s=>s.trim()).filter(Boolean);
  };
  const schedulePairs=hours=>{
    if(Array.isArray(hours))return hours.map(row=>({label:String(row.date||row.label||''),time:String(row.time||''),note:row.note||''}));
    if(!hours)return [{label:'운영시간',time:'확인 전'}];
    const text=String(hours);
    // These published descriptions contain different milestones, not a continuous opening range.
    if(/체크인\s+\d/.test(text))return text.split(/\s+·\s+/).map(part=>{const m=part.match(/^(.*?)\s+(\d{1,2}:\d{2})$/);return m?{label:m[1],time:m[2]}:{label:'운영시간',time:part};});
    const dated=text.match(/^(\d{1,2})월\s*(\d{1,2})일\s+(.+)$/);
    if(dated){
      const label=dated[1].padStart(2,'0')+'.'+dated[2].padStart(2,'0'),rows=[];
      for(const part of dated[3].split(/\s+\/\s+|\s+·\s+|,\s*/)){
        const m=part.match(/^(.*?)\s*(\d{1,2}:\d{2})\s*(.*)$/);
        if(m)rows.push({label,time:m[2],qualifier:[m[1].trim(),m[3].trim()].filter(Boolean).join(' ')});
        else if(rows.length)rows[rows.length-1].note=part;
      }
      if(rows.length)return rows;
    }
    const parts=text.split(/\s+\/\s+/);
    return parts.map(part=>{
      const m=part.match(/^(.*?)\s*(\d{1,2}:\d{2}[–~－-]\d{1,2}:\d{2})$/);
      return m?{label:m[1].trim()||'운영시간',time:m[2]}:{label:'운영시간',time:part};
    });
  };
  // Presentation only: retain original facts, protect URL/email/date/decimal punctuation.
  const sentenceLines=value=>{
    const text=String(value);
    const protectedRanges=[...text.matchAll(/https?:\/\/[^\s<>"']+|[\w.+-]+@[\w.-]+\.[a-z]{2,}|\b\d{1,4}\.\s*\d{1,2}\.(?:\s*\d{1,2}\.?)?/gi)].map(match=>{
      const token=/^https?:/i.test(match[0])?match[0].replace(/[.!?。！？]+$/u,''):match[0];
      return [match.index,match.index+token.length];
    });
    return text.replace(/([.!?。！？])(?:[ \t]+|(?=[가-힣])|(?<=[。！？])(?=\S))/g,(match,mark,offset)=>{
      if(protectedRanges.some(([start,end])=>offset>=start&&offset<end))return match;
      const prefix=text.slice(0,offset+1);
      if(mark==='.'&&/(?:\b(?:Mr|Mrs|Ms|Dr|Prof|St|vs|etc)|\be\.g|\bi\.e)\.$/i.test(prefix))return match;
      return mark+'\n';
    });
  };
  window.BUSAN_EVENT_SENTENCE_LINES=sentenceLines;
  const build=(item,options={})=>{
    if(window.BUSAN_EVENT_WINDOW?.locationExpired(item))return '';
    const t=names,baseEvent=research()[item.brand],event=baseEvent?{...baseEvent,...item.eventOverrides}:null,brand=brands.find(b=>b.name===item.brand);
    const flow=window.BUSAN_EVENT_DISPLAY_FLOW;
    if(!flow)return '';
    const files={'유니클로':'uniqlo.jpg','자라':'zara.jpg','티파니앤코':'tiffany.jpg'};
    const image=event?.image||files[item.brand],title=event?.title||item.name;
    const section=(title,body)=>`<article class="event-flow-article"><h4>${safe(title)}</h4>${body}</article>`;
    const copy=value=>safe(sentenceLines(value)).replace(/#[\p{L}\p{N}_]+/gu,tag=>`<span translate="no">${tag}</span>`);
    const p=(value,sentences=false)=>`<p>${copy(sentences?sentenceLines(value):value)}</p>`,note=value=>known(value)?`<p class="event-section-note">${safe(sentenceLines(value))}</p>`:'';
    const webUrl=value=>typeof value==='string'&&/^https?:\/\/[^\s]+$/i.test(value)?safe(value):'';
    const today=window.BUSAN_EVENT_WINDOW?.koreaToday?.()||new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Seoul'}).format(new Date());
    const requested=options.visitDate||item.visitDate||state.visitStart;
    const visitDate=/^\d{4}-\d{2}-\d{2}$/.test(requested||'')?requested:today;
    const venue=event?.venue&&!event.venue.includes(' / ')?event.venue:item.name;
    const range=event?.start&&event?.end?`${date(event.start)} — ${date(event.end)}`:(event?.dateLabel||t[11]);
    const known=text=>text!=null&&String(text).trim()&&!/^(?:선택한 지점의 영업시간·휴무일은 확인 전|이벤트 운영시간 확인 전|별도 입장료·예약|부산 참여 지점 확인 중|개장 시각 미확인|이벤트 기간 중 휴점일·단축 운영은 확인 전)/.test(String(text).trim())&&!/^(?:확인\s*(?:전|중|필요)|미확인|정보 없음|가격 확인 중|이미지 준비 중|unknown|not_applicable)[.!。]?$/i.test(String(text).trim());
    const unknown='';
    const value=x=>x!=null?safe(sentenceLines(x)):unknown;
    const groups=Object.fromEntries(flow.sections.map(s=>[s.key,[]]));
    const benefitSections=[],productConditions=[];
    const renderRich=(info,key)=>{
      if(key==='benefits'){benefitSections.push(info);return '';}
      if(key==='products'){
        const offer=event?.offers?.find(offer=>offer.name===info.title);
        const columns=info.columns||[];
        // A comparison price must not replace the published sale price.
        const candidates=columns.map((label,index)=>({label,index})).filter(({label,index})=>index>0&&/가격|판매가|최저가|요금|이벤트 가격/.test(label)&&!/비교|정상/.test(label));
        const priceIndex=candidates.length?candidates[candidates.length-1].index:1;
        const entries=info.rows?.length?info.rows.map((row,index)=>({name:row[0],price:row[priceIndex],extra:row.map((text,i)=>i>0&&i!==priceIndex?`${columns[i]||'안내'}: ${text}`:null).filter(Boolean),...(info.products?.[index]||{}),image:info.products?.[index]?.image||info.rowImages?.[index]})):[{name:info.title,price:offer?.priceFrom?Number(offer.priceFrom).toLocaleString('ko-KR')+'원부터':'가격 미확인',image:info.image||offer?.image,status:info.status||offer?.status,extra:(info.items||[])}];
        const shared=entries.length>1?[...new Set(entries[0].extra||[])].filter(text=>entries.every(product=>(product.extra||[]).includes(text))):[];
        const cards=entries.map(product=>{
          const src=typeof product.image==='string'&&/^(https?:\/\/|assets\/)[^\s]+$/.test(product.image)?product.image:'';
          const status=product.status||(offer?.bookingEnd&&offer.bookingEnd<today?'판매 종료':'');
          return `<article class="event-product-row"><div class="event-product-image">${src?`<img src="${safe(src)}" alt="${safe(product.name)}" loading="lazy">`:'<span>개별 이미지 미확인</span>'}</div><div class="event-product-info">${status?`<span class="event-product-status">${safe(status)}</span>`:''}<h4>${copy(product.name)}</h4>${known(product.price)&&product.price!=='가격 확인 중'?`<strong class="event-product-price">${copy(product.price)}</strong>`:''}${product.extra?.some(text=>!shared.includes(text))?`<ul class="event-detail-list">${product.extra.filter(text=>!shared.includes(text)).map(text=>`<li>${copy(text)}</li>`).join('')}</ul>`:''}</div></article>`;
        }).join('');
        const sharedText=[...shared,...(info.rows?.length?info.items||[]:[])];
        if(sharedText.length||info.visitorNote||info.note)productConditions.push({title:info.title,texts:sharedText,note:info.visitorNote??info.note});
        return `${info.rows?.length?`<h4>${safe(info.title)}</h4>`:''}<div class="event-product-list">${cards}</div>`;
      }
      let table='';
      if(info.columns){
        const rows=info.rows||[],head=`<thead><tr>${info.columns.map(c=>`<th scope="col">${safe(c)}</th>`).join('')}</tr></thead>`;
        const renderTable=list=>`<div class="event-table-wrap"><table>${head}<tbody>${list.map(row=>`<tr>${row.map(c=>`<td>${copy(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
        const limit=key==='products'?3:rows.length;
        table=renderTable(rows.slice(0,limit));
        if(rows.length>limit)table+=`<details class="event-flow-more"><summary>${safe('전체 내용 보기')}</summary>${renderTable(rows.slice(limit))}</details>`;
      }
      if(key==='content'){
        const cards=`<article class="event-program-card"><h4>${safe(info.title)}</h4>${(info.items||[]).map(text=>p(text)).join('')}${table}${note(info.visitorNote??info.note)}</article>`;
        const content=`<div class="event-program-list">${cards}</div>`;
        return info.ended===true?`<details class="event-research-more event-ended-programs"><summary>종료된 프로그램</summary>${content}</details>`:content;
      }
      const rendered=section(info.title,table+(info.items?`<ul class="event-detail-list">${info.items.map(text=>`<li>${copy(text)}</li>`).join('')}</ul>`:'')+note(info.visitorNote??info.note));
      const offer=event?.offers?.find(offer=>offer.name===info.title);
      return key==='products'&&offer?.bookingEnd&&offer.bookingEnd<today?`<details class="event-flow-more event-offer-ended"><summary><span>${safe(info.title)}</span> · <span>${safe('예약 마감')}</span></summary>${rendered}</details>`:rendered;
    };
    for(const info of event?.sections||[]){
      const key=info.flowSection||flow.mapping[item.brand]?.[info.title]||'content';
      const target=key==='admission'||key==='alerts'||key==='trust'?'content':key;
      (groups[target]||groups.content).push(renderRich(info,target));
    }
    if(benefitSections.length){
      const rows=benefitSections.flatMap(info=>info.rows?.length?info.rows.map(row=>[`${info.title} · ${row[0]}`,row.slice(1).map((text,i)=>`${info.columns?.[i+1]||'안내'}: ${text}`).join(' / ')]):[[info.title,(info.items||[]).join('\n')||'상세 조건 미확인']]);
      groups.benefits.push(`<div class="event-table-wrap event-benefit-comparison"><table><thead><tr><th scope="col">구매·참여 조건</th><th scope="col">제공 혜택</th></tr></thead><tbody>${rows.map(row=>`<tr><td>${copy(row[0])}</td><td>${copy(row[1])}</td></tr>`).join('')}</tbody></table></div>`);
      const instructions=benefitSections.flatMap(info=>[...(info.rows?.length?info.items||[]:[]),info.visitorNote??info.note].filter(Boolean).map(text=>({title:info.title,text})));
      if(instructions.length)groups.benefits.push(section('공통·개별 적용 조건',instructions.filter((entry,index,list)=>list.findIndex(other=>other.title===entry.title&&other.text===entry.text)===index).map(entry=>`<p><strong>${safe(entry.title)}</strong> · ${copy(entry.text)}</p>`).join('')));
    }
    if(productConditions.length)groups.products.push(section('공통·개별 상품 조건',productConditions.map(entry=>`<div><h4>${safe(entry.title)}</h4>${[...new Set(entry.texts)].map(text=>p(text)).join('')}${note(entry.note)}</div>`).join('')));
    // Admission only: do not substitute merchandise or room prices for an entrance fee.
    const admissionFee=value=>{
      if(Array.isArray(value)){
        const rows=value.map(admissionFee).filter(value=>value!==null);
        return rows.length?rows:null;
      }
      if(typeof value==='number')return Number.isFinite(value)&&value>=0?(value===0?'무료':value.toLocaleString('ko-KR')+'원'):null;
      if(typeof value!=='string'||!known(value))return null;
      const text=value.trim();
      if(/^(?:무료(?:\s*(?:관람|입장))?|입장료\s*없음|0\s*원)[.!。]?$/.test(text))return '무료';
      // Conditional free entry and age/ticket-specific amounts retain their conditions.
      return /무료|\d[\d,]*(?:\.\d+)?\s*(?:원|KRW|USD|JPY|EUR)|[₩$¥€]\s*\d/i.test(text)?text:null;
    };
    const summaryRows=[
      [t[2],event?.periodLabel&&event.periodLabel!==t[2]?[event.periodLabel,...summaryLines(event?.periods||range,'period')]:event?.periods||range,'period'],['장소',venue,'venue'],
      ['예약',event?.bookingSummary??event?.entry,'entry'],[t[13],admissionFee(event?.fee),'fee']
    ];
    // Review the five required research fields, including unknown values and past closures.
    const closureDates=[...new Set((Array.isArray(event?.closed)?event.closed:[]).filter(d=>{
      if(typeof d!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(d))return false;
      const parsed=new Date(d+'T00:00:00Z');
      return Number.isFinite(parsed.getTime())&&parsed.toISOString().slice(0,10)===d;
    }))].sort();
    const closureDateHtml=d=>{
      const weekday=new Intl.DateTimeFormat('ko-KR',{timeZone:'Asia/Seoul',weekday:'short'}).format(new Date(d+'T00:00:00+09:00'));
      const label=d===today?'오늘 휴점':d<today?'지난 휴점':'휴점';
      return `<span class="event-summary-value event-closure-date"><time datetime="${d}" translate="no">${d.slice(5).replace('-','.')}</time><span>(<span>${weekday}</span>)</span> <span>${label}</span></span>`;
    };
    const closureSummaryHtml=()=>{
      const nearest=closureDates.find(d=>d>=visitDate)||closureDates.at(-1);
      const remaining=closureDates.filter(d=>d!==nearest);
      if(!remaining.length)return closureDateHtml(nearest);
      return `<details class="event-closure-dates"><summary>${closureDateHtml(nearest)}<span class="event-closure-toggle"><span>나머지 휴점일 보기</span> <span translate="no">(${remaining.length})</span><span class="event-closure-chevron" aria-hidden="true"></span></span></summary><div class="event-closure-remaining">${remaining.map(closureDateHtml).join('')}</div></details>`;
    };
    summaryRows.push(['휴점일',closureDates.length?closureDates:null,'closed']);
    groups.visit.unshift(`<dl class="event-flow-summary">${summaryRows.map(([label,text,kind])=>{
      const lines=summaryLines(text,kind).map(line=>known(line)&&line!==t[11]?line:'미확인');
      const content=kind==='closed'&&closureDates.length?closureSummaryHtml():(lines.length?lines:['미확인']).map(line=>`<span class="event-summary-value${line==='미확인'?' event-summary-unknown':''}">${safe(sentenceLines(line))}</span>`).join('');
      return `<div${kind==='closed'?' class="event-summary-closed"':''}><dt>${safe(label)}</dt><dd>${content}</dd></div>`;
    }).join('')}</dl>`);
    const closed=(event?.closed||[]).includes(visitDate);
    if(closed)groups.alerts.unshift(`<div class="event-closure" role="status"><time translate="no">${safe(date(visitDate))}</time> <span>${safe('휴점 · 이날은 방문할 수 없어요')}</span></div>`);
    if(!event?.start||!event?.end)groups.alerts.unshift(p('이벤트 일정과 지점 참여 여부를 확인해주세요.'));
    const hours=known(event?.openingHours||event?.hours)?schedulePairs(event?.openingHours||event?.hours):[];
    const readingValue=text=>known(text)?copy(text):'<span class="event-review-unknown">미확인</span>';
    const hoursRows=[['운영시간',hours.length?hours.map(row=>`${row.label} ${row.qualifier||''} ${row.time}${row.note?' · '+row.note:''}`).join('\n'):null],['마지막 입장',event?.lastEntry],['휴게시간',event?.breakTime],['특별 운영',event?.specialHours]];
    groups.admission=[`<dl class="event-review-kv">${hoursRows.map(([label,text])=>`<div><dt>${safe(label)}</dt><dd>${readingValue(text)}${label==='운영시간'?note(event?.hoursNote):''}</dd></div>`).join('')}</dl>`];
    if(event?.entryNote)groups.visit.push(note(event.entryNote.replace(/^2차 자료 기준[. ·]*/,'')));
    if(item.profile)groups.content.push(section('이 매장의 특징',`<strong>${safe(item.profile.headline)}</strong>${p(item.profile.description)}<ul class="event-detail-list">${(item.profile.features||[]).map(feature=>`<li>${safe(feature)}</li>`).join('')}</ul>${note(item.profile.eventNotice)}`));
    if(!groups.content.length&&known(event?.description))groups.content.push(p(event.description));
    if(!groups.benefits.some(Boolean)&&event?.benefit)groups.benefits.push(p(event.benefit)+note(event.benefitNote));
    const paymentLines=[['해외 발급 카드',event?.foreignCard],['간편결제',event?.mobilePayment]].filter(([,text])=>known(text)).map(([label,text])=>`${label}: ${text}`);
    if(known(event?.payment)&&!paymentLines.includes(event.payment))paymentLines.push(event.payment);
    const visitor=[['참여·예약',event?.foreign],['결제 수단',paymentLines.join('\n')],['택스 리펀',event?.taxFree],['여권·증빙',event?.passport],['언어 지원',event?.languageSupport]];
    const infoTable=(rows,columns)=>`<div class="event-table-wrap event-field-table"><table><thead><tr>${columns.map(label=>`<th scope="col">${safe(label)}</th>`).join('')}</tr></thead><tbody>${rows.map(([label,text])=>`<tr><th scope="row">${safe(label)}</th><td>${readingValue(text)}</td></tr>`).join('')}</tbody></table></div>`;
    const preservedInternational=groups.international.filter(Boolean).join('');
    groups.international=[infoTable(visitor,['항목','이용 안내'])];
    if(preservedInternational)groups.international.push(`<details class="event-research-more"><summary>해외 이용 세부 조건</summary>${preservedInternational}</details>`);
    const postalAddress=String(item.address||'').split(' · ')[0];
    const floor=String(item.address||'').split(' · ').slice(1).join(' · ');
    const fullVenue=[known(venue)?venue:null,floor&&!String(venue).includes(floor)?floor:null].filter(Boolean).join(' · ');
    const placeKvRows=[['행사 위치',fullVenue],['주소',postalAddress],['찾아가기',[event?.transit,event?.transitNote].filter(Boolean).join('\n')]];
    const preservedLocation=groups.location.filter(Boolean).join('');
    groups.location=[`<dl class="event-place-kv">${placeKvRows.map(([label,text])=>`<div><dt>${safe(label)}</dt><dd>${readingValue(text)}</dd></div>`).join('')}</dl>${validCoordinates(item)?`<div id="eventVenueMap" class="event-venue-map" role="region" aria-label="${safe(item.name)} 위치 지도"></div>`:''}`];
    if(preservedLocation)groups.location.push(`<details class="event-research-more"><summary>찾아가기 상세</summary>${preservedLocation}</details>`);
    // Only use explicitly published SNS accounts and numbers; never borrow San-X contacts.
    const phoneLabel=event?.phoneLabel||(String(event?.phone||'').replace(/[^0-9]/g,'')==='15770001'?'롯데백화점 대표번호':'공개 문의 번호');
    const contactRows=[['공식 SNS 계정',event?.officialSns||event?.sns||null],['문의 전화',known(event?.phone)?`${phoneLabel} · ${event.phone}`:null]];
    const phoneText=known(event?.phone)?String(event.phone):'';
    const contactHtml=infoTable(contactRows,['문의 항목','연락처·안내']);
    groups.trust=[phoneText?contactHtml.replace(copy(contactRows[1][1]),`${safe(phoneLabel)} · <a href="tel:${safe(phoneText.replace(/[^+\d-]/g,''))}">${safe(phoneText)}</a>`):contactHtml];
    const official=webUrl(event?.source);
    const socialActions=window.BUSAN_EVENT_SOCIAL?.actions(item)||'';
    groups.intro.push(`${image?`<div class="event-detail-banner"><img src="assets/banners/home-20261105/${safe(image)}" alt="${safe(item.brand)} 이벤트 일러스트" width="1000" height="1000">${socialActions}</div>`:''}<div class="event-flow-heading">${!image?socialActions:''}<h2 id="eventDetailTitle">${safe(title)}</h2></div>`);
    // Deduplicate only explicitly shared conditions; keep scoped facts intact.
    const normalize=text=>text.replace(/<[^>]*>/g,'').replace(/\s+/g,' ').trim();
    const addressCopy=known(item.address)?`<button class="event-address-copy" data-event-copy-address="${safe(item.address)}">${t[12]} ⧉</button>`:'';
    const checkpoints=event?.previsitChecklist||[];
    const checkpointSeen=new Set();
    const numbered=checkpoints.filter(point=>{const key=normalize(point.text||'');if(!known(key)||checkpointSeen.has(key))return false;checkpointSeen.add(key);return true;});
    groups.alerts.push(numbered.length?`<div class="event-checkpoint-heading" aria-label="Check Point!"><span class="event-checkpoint-original" aria-hidden="true">Check Point!</span><span class="event-checkpoint-fill" aria-hidden="true">Check Point!</span></div><ol class="event-numbered-checkpoints">${numbered.map((point,index)=>`<li><span class="event-point-number" aria-hidden="true"><small>POINT</small><strong>${String(index+1).padStart(2,'0')}</strong></span><div>${point.title&&point.title!=='방문 전 확인'?`<h4>${safe(point.title)}</h4>`:''}<p>${point.text?.includes('<')?point.text:safe(sentenceLines(point.text))}</p></div></li>`).join('')}</ol>`: '');
    // Optional full-field inspection uses the same blocks for any event with review data.
    // Unknown values stay null in data; only this presentation layer supplies the label.
    const review=event?.detailReview?.showUnknown?event.detailReview:null;
    if(review){
      const fieldValue=value=>{
        if(value===null||value===undefined||value==='')return '<span class="event-review-unknown">미확인</span>';
        const text=Array.isArray(value)?value.join(' / '):String(value);
        if(/^https?:\/\/[^\s]+$/i.test(text))return `<a href="${safe(text)}" target="_blank" rel="noopener noreferrer">${safe(text)}</a>`;
        if(/^(?:\d{2,4}-\d{3,4}-\d{4}|\d{4}-\d{4})$/.test(text))return `<a href="tel:${safe(text)}">${safe(text)}</a>`;
        return safe(sentenceLines(text));
      };
      const fieldsHtml=fields=>`<dl class="event-review-kv">${(fields||[]).map(field=>`<div><dt>${safe(field.label)}</dt><dd>${fieldValue(field.value)}${field.note?`<small class="event-review-note">${safe(sentenceLines(field.note))}</small>`:''}</dd></div>`).join('')}</dl>`;
      const details=(title,fields)=>`<details class="event-research-more"${review.expanded?' open':''}><summary>${safe(title)}</summary>${fieldsHtml(fields)}</details>`;
      // Display a source region without altering the official image file.
      // Only finite pixel bounds contained in the source image are accepted.
      const evidenceImage=(item,label)=>{
        const src=typeof item.image==='string'&&/^(?:assets\/|https?:\/\/)[^\s]+$/.test(item.image)?item.image:null;
        if(!src)return '';
        const r=item.imageRegion,valid=r&&['x','y','width','height','sourceWidth','sourceHeight'].every(k=>Number.isFinite(r[k]))&&r.x>=0&&r.y>=0&&r.width>0&&r.height>0&&r.sourceWidth>0&&r.sourceHeight>0&&r.x+r.width<=r.sourceWidth&&r.y+r.height<=r.sourceHeight;
        return valid?`<svg class="event-evidence-region" role="img" aria-label="${safe(label)}" viewBox="${r.x} ${r.y} ${r.width} ${r.height}" preserveAspectRatio="xMidYMid meet"><svg x="${r.x}" y="${r.y}" width="${r.width}" height="${r.height}" viewBox="${r.x} ${r.y} ${r.width} ${r.height}" overflow="hidden"><image href="${safe(src)}" width="${r.sourceWidth}" height="${r.sourceHeight}" /></svg></svg>`:`<img src="${safe(src)}" alt="${safe(label)}" loading="lazy">`;
      };
      const blockHtml=(block,sectionKey)=>{
        if(block.kind==='fieldTable')return `<div class="event-table-wrap event-field-table"><table><thead><tr>${(block.columns||['항목','안내']).map(label=>`<th scope="col">${safe(label)}</th>`).join('')}</tr></thead><tbody>${(block.fields||[]).map(field=>`<tr><th scope="row">${safe(field.label)}</th><td>${webUrl(field.url)?`<a href="${webUrl(field.url)}" target="_blank" rel="noopener noreferrer">${fieldValue(field.value)}</a>`:fieldValue(field.value)}${field.note?`<small class="event-review-note">${safe(sentenceLines(field.note))}</small>`:''}</td></tr>`).join('')}</tbody></table></div>`;
        if(block.kind==='checkpoints')return `<div class="event-checkpoint-heading" aria-label="Check Point!"><span class="event-checkpoint-original" aria-hidden="true">Check Point!</span><span class="event-checkpoint-fill" aria-hidden="true">Check Point!</span></div><ol class="event-numbered-checkpoints">${(block.items||[]).map((point,index)=>`<li><span class="event-point-number" aria-hidden="true"><small>POINT</small><strong>${String(index+1).padStart(2,'0')}</strong></span><div><h4>${safe(point.title)}</h4>${point.text?`<p>${safe(sentenceLines(point.text))}</p>`:fieldsHtml(point.fields)}</div></li>`).join('')}</ol>`;
        if(block.kind==='programs'){
          const programs=block.items||[];
          const cards=items=>`<div class="event-program-list">${items.map(program=>`<article class="event-program-card event-review-program"><h4>${safe(program.title)}</h4>${program.description?p(program.description):''}${program.image?`<figure class="event-program-poster">${evidenceImage(program,program.title+' 공식 안내')}${program.imageCaption?`<figcaption>${safe(program.imageCaption)}</figcaption>`:''}</figure>`:''}${program.fields?.length?fieldsHtml(program.fields):''}</article>`).join('')}</div>`;
          const active=programs.filter(program=>!program.ended),ended=programs.filter(program=>program.ended);
          return (active.length?cards(active):'')+(ended.length?`<details class="event-research-more event-ended-programs"><summary>종료된 프로그램</summary>${cards(ended)}</details>`:'');
        }
        if(block.kind==='products')return `${block.title?`<h4>${safe(block.title)}</h4>`:''}<div class="event-review-products">${(block.items||[]).map(product=>{
          const img=typeof product.image==='string'&&/^(?:assets\/|https?:\/\/)[^\s]+$/.test(product.image)?product.image:null;
          const price=Number.isFinite(product.price)?product.price.toLocaleString('ko-KR')+'원':'미확인';
          return `<article class="event-review-product"><div class="event-product-row"><div class="event-product-image">${img?evidenceImage(product,product.title):'<span class="event-review-image-unknown">개별 이미지<br>미확인</span>'}</div><div class="event-product-info"><h4>${safe(product.title)}</h4><strong class="event-product-price">${price}</strong><span class="event-review-unit"> / ${safe(product.unit||'단위 미확인')}</span>${product.fields?.length?`<ul class="event-detail-list event-product-facts">${product.fields.map(field=>`<li><span>${safe(field.label)}</span> ${fieldValue(field.value)}${field.note?`<small class="event-review-note">${safe(sentenceLines(field.note))}</small>`:''}</li>`).join('')}</ul>`:''}</div></div></article>`;
        }).join('')}</div>`;
        if(block.kind==='benefitComparison')return `<div class="event-table-wrap event-benefit-comparison"><table><thead><tr><th scope="col">구매 조건</th><th scope="col">제공 혜택</th></tr></thead><tbody>${(block.items||[]).map(benefit=>`<tr><td>${fieldValue(benefit.fields?.[0]?.value)}</td><td>${benefit.image?`<div class="event-benefit-image">${evidenceImage(benefit,benefit.title)}</div>`:''}${fieldValue(benefit.fields?.[1]?.value)}</td></tr>`).join('')}</tbody></table></div>`;
        if(block.kind==='benefits')return (block.items||[]).map(benefit=>`<article class="event-review-benefit"><h4>${safe(benefit.title)}</h4><div class="event-table-wrap"><table><thead><tr><th scope="col">구매 조건</th><th scope="col">제공 혜택</th></tr></thead><tbody><tr><td>${fieldValue(benefit.fields?.[0]?.value)}</td><td>${fieldValue(benefit.fields?.[1]?.value)}</td></tr></tbody></table></div>${details('혜택 상세 조건',(benefit.fields||[]).slice(2))}</article>`).join('');
        return `${block.title&&block.title!==flow.sections.find(section=>section.key===sectionKey)?.title?`<h4>${safe(block.title)}</h4>`:''}${fieldsHtml(block.fields)}`;
      };
      for(const [key,blocks]of Object.entries(review.sections||{})){
        if(!Object.hasOwn(groups,key)||key==='visit')continue;
        const content=(blocks||[]).map(block=>blockHtml(block,key)).join('');
        if(key==='intro')groups.intro.push(content);else groups[key]=[content];
      }
      if(validCoordinates(item))groups.location.push(`<div id="eventVenueMap" class="event-venue-map" role="region" aria-label="${safe(item.name)} 위치 지도"></div>`);
      for(const block of review.sections?.location||[])if(block.mapNote)groups.location.push(note(block.mapNote));
      if(closed)groups.alerts.unshift(`<div class="event-closure" role="status"><time translate="no">${safe(date(visitDate))}</time> <span>휴점 · 이날은 방문할 수 없어요</span></div>`);
    }
    const body=flow.sections.map(s=>{
      if(s.key==='intro')return `<header data-flow-section="intro">${groups.intro.join('')}</header>`;
      const rendered=groups[s.key].join('');
      let content=normalize(rendered)?rendered:'';
      if(!content)return '';
      if(s.key==='content'&&!content.includes('event-program-card'))content=`<div class="event-program-list"><div class="event-program-card">${content}</div></div>`;
      return content.trim()?`<section class="event-info-section event-flow-section" data-flow-section="${s.key}">${s.key==='alerts'?'':s.key==='location'?`<div class="event-flow-section-heading"><h3>${safe(s.title)}</h3>${addressCopy}</div>`:`<h3>${safe(s.key==='alerts'?'방문 전 확인':s.title)}</h3>`}${content}</section>`:'';
    }).join('');
    const directionsUrl=`https://www.google.com/maps/dir/?api=1&destination=${item.lat},${item.lng}`;
    return detailShell(body,`${validCoordinates(item)?`<a class="event-directions" href="${directionsUrl}" target="_blank" rel="noopener noreferrer">${t[10]} ↗</a>`:''}${official?`<a class="event-official" href="${official}" target="_blank" rel="noopener noreferrer">${safe(event?.action||'안내 출처')} ↗</a>`:''}`);
  };
  const detailShell=(body,actions)=>`<div class="event-detail-overlay"><section class="event-detail-dialog event-flow-v3" role="dialog" aria-modal="true" aria-labelledby="eventDetailTitle" tabindex="-1"><button class="event-detail-close" data-event-detail-close aria-label="닫기">×</button><div class="event-detail-scroll"><div class="event-detail-content">${body}</div></div><footer class="event-detail-actions">${actions}</footer><span class="event-detail-feedback" role="status"></span></section></div>`;
  const buildPlace=(raw,{selected=false}={})=>{
    const webUrl=value=>typeof value==='string'&&/^https?:\/\/[^\s]+$/i.test(value)?value:'';
    const place=window.BUSAN_TOURISM_I18N?.display(raw)||raw,food=place.kind==='food',kind=food?'맛집':'관광지',info=place.visitInfo||{};
    const value=text=>text?safe(text):'<span class="event-unknown">확인 전</span>';
    const section=(key,title,content,action='')=>`<section class="event-info-section event-flow-section" data-flow-section="${key}">${action?`<div class="event-flow-section-heading"><h3>${title}</h3>${action}</div>`:`<h3>${title}</h3>`}${content}</section>`;
    const mapUrl='https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(place.name+' '+(place.address||''));
    const cleanPlacePrice=input=>String(input??'')
      .replace(/(?:₩|￦|\\|[wW](?=\s*\d))\s*(\d[\d,]*)(?:\s*[-–—~～]\s*(?:₩|￦|\\|[wW])?\s*(\d[\d,]*))?/g,(_,from,to)=>`${from}${to?'~'+to:''}원`)
      .replace(/(\d[\d,]*)원\s*[-–—~～]\s*(\d[\d,]*)(?=원(?:\s|$)|\s|$)원?/g,'$1~$2원');
    const sightLines=input=>{
      if(Array.isArray(input))return input.flatMap(sightLines);
      const text=cleanPlacePrice(input).replace(/<br\s*\/?\s*>/gi,'\n').replace(/\r/g,'').trim();
      if(!text||/^(?:확인\s*(?:전|중|필요)|미확인|정보\s*없음|미제공|준비\s*중|unknown|not\s*(?:available|confirmed)|n\/a|[-–—])(?:[.!。])?$/i.test(text))return [];
      const parts=[];let part='',depth=0;
      for(let index=0;index<text.length;index++){
        const char=text[index];
        if('([（'.includes(char))depth++;
        if(')]）'.includes(char))depth=Math.max(0,depth-1);
        const separator=depth===0&&(char==='\n'||char===';'||char==='；'||char==='•'||char==='▪'||char==='●'||char==='/'&&/\s/.test(text[index-1]||'')&&/\s/.test(text[index+1]||'')||/[-–—]/.test(char)&&/\s/.test(text[index-1]||'')&&/\s/.test(text[index+1]||'')&&!( /\d$/.test(part.trim())&&/^\s*\d[\d,]*(?:원)?(?:\s|$)/.test(text.slice(index+1)))||char==='·'&&/\s/.test(text[index-1]||'')&&/\s/.test(text[index+1]||''));
        if(separator){if(part.trim())parts.push(part.trim());part='';}else part+=char;
      }
      if(part.trim())parts.push(part.trim());
      return parts.map(line=>line.replace(/^[-–—•▪●]\s*/, '').trim()).filter(Boolean);
    };
    const sightHours=input=>{
      const lines=sightLines(input).map(line=>line.replace(/익일\s*/g,'')),pairs=[],pending=[];
      for(const line of lines){
        const match=line.match(/^(.*?)(\d{1,2}:\d{2}\s*[~～–—-]\s*\d{1,2}:\d{2})(.*)$/);
        if(match){
          const label=match[1].replace(/[:：\s]+$/,'').trim().replace(/^매일$/,'');
          const labels=[...pending.splice(0),...(label?[label]:[])];
          pairs.push({label:labels.join(' · '),time:match[2]+match[3]});
        }else if(/월|요일|평일|주말|공휴일|하절기|동절기|성수기|비수기|봄|여름|가을|겨울/.test(line)&&!/[.!?]$/.test(line))pending.push(line);
        else pairs.push({label:'',time:line});
      }
      if(pending.length)pairs.push({label:'',time:pending.join(' · ')});
      return `<div class="event-sight-hours">${pairs.map(pair=>`<div class="event-sight-hours-row${pair.label?'':' is-unlabelled'}">${pair.label?`<span class="event-sight-hours-label">${safe(pair.label)}</span>`:''}<span class="event-sight-hours-time">${safe(pair.time)}</span></div>`).join('')}</div>`;
    };
    {
      const normalized=place.hoursNormalized;
      const weekly=food&&normalized?.validationStatus==='auto_validated'&&Array.isArray(normalized.weekly)?normalized.weekly.filter(day=>day.state!=='unknown'):null;
      const dayOrder=['월','화','수','목','금','토','일'];
      const dayLabel=days=>{
        const names=[...new Set(days.map(day=>day.replace(/요일$/,'')))].sort((a,b)=>dayOrder.indexOf(a)-dayOrder.indexOf(b));
        if(names.length===7)return '';
        const runs=[];for(const name of names){const last=runs.at(-1);if(last&&dayOrder.indexOf(name)===dayOrder.indexOf(last.at(-1))+1)last.push(name);else runs.push([name]);}
        return runs.map(run=>run.length>=3?`${run[0]}~${run.at(-1)}`:run.join('·')).join(' · ');
      };
      const schedules=new Map();
      for(const day of weekly||[]){
        if(day.state==='closed')continue;
        const time=day.intervals.map(slot=>`${slot.open}-${slot.close}${slot.lastOrder?' · 주문 마감 '+slot.lastOrder:''}`).join(' / ');
        if(!time)continue;
        if(!schedules.has(time))schedules.set(time,[]);schedules.get(time).push(day.dayName);
      }
      const groupedHours=[...schedules].sort((a,b)=>Math.min(...a[1].map(day=>dayOrder.indexOf(day.replace(/요일$/,''))))-Math.min(...b[1].map(day=>dayOrder.indexOf(day.replace(/요일$/,'')))));
      const foodHours=groupedHours.length?`<div class="event-sight-hours">${groupedHours.map(([time,days])=>`<div class="event-sight-hours-row${dayLabel(days)?'':' is-unlabelled'}">${dayLabel(days)?`<span class="event-sight-hours-label">${safe(dayLabel(days))}</span>`:''}<span class="event-sight-hours-time">${safe(time)}</span></div>`).join('')}</div>`:null;
      const closedDays=weekly?.filter(day=>day.state==='closed').map(day=>day.dayName)||[];
      const restDay=sightLines(info.restdate).length?info.restdate:closedDays.length?dayLabel(closedDays)+' 정기휴무':weekly?.length===7&&weekly.every(day=>day.state==='open')?'정기휴무 없음 (등록 운영시간 기준)':'휴무일 확인 필요';
      const intro=`<header data-flow-section="intro">${webUrl(place.image)?`<div class="event-detail-banner event-place-banner"><img src="${safe(webUrl(place.image))}" alt="${safe(place.name)}"></div>`:''}<div class="event-flow-heading"><h2 id="eventDetailTitle" translate="no">${safe(place.name)}</h2></div></header>`;
      const description=place.detailDescription||place.description;
      const introduction=sightLines(description).length?section('content',food?'맛집 소개':'관광지 소개',`<p translate="no">${safe(description)}</p>`):'';
      const heading='<div class="event-checkpoint-heading" aria-label="Check Point!"><span class="event-checkpoint-original" aria-hidden="true">Check Point!</span><span class="event-checkpoint-fill" aria-hidden="true">Check Point!</span></div>';
      const fields=food?[['주소',place.address],['운영시간',foodHours?'등록된 요일별 운영시간':place.hours||info.usetime],['쉬는 날',restDay],['대표 메뉴',place.menu],['주차',info.parking],['문의',place.phone||info.infocenter]]:[['주소',place.address],['운영시간',info.usetime||place.hours],['쉬는날',info.restdate],['입장료',info.admission],['체험 활동',info.expguide||info.experience||info.experienceGuide],['주차',info.parking],['추천 체류',place.visitDuration],['문의',place.phone||info.infocenter]];
      const checkpoints=`<section class="event-info-section event-flow-section event-sight-checkpoints" data-flow-section="alerts">${heading}<dl class="event-place-kv">${fields.map(([label,text])=>[label,sightLines(text)]).filter(([,lines])=>lines.length).map(([label,lines])=>`<div><dt>${safe(label)}</dt><dd>${label==='운영시간'?(foodHours||sightHours(lines)):lines.map(line=>`<span class="event-sight-value-line">${safe(sentenceLines(line))}</span>`).join('')}</dd></div>`).join('')}</dl></section>`;
      const map=validCoordinates(place)?`<section class="event-info-section event-flow-section event-sight-map" data-flow-section="location"><div id="eventVenueMap" class="event-venue-map" role="region" aria-label="${safe(place.name)} 위치 지도"></div></section>`:'';
      const directions=validCoordinates(place)?'https://www.google.com/maps/dir/?api=1&destination='+place.lat+','+place.lng:mapUrl;
      return detailShell(intro+introduction+checkpoints+map,`<a class="event-directions" href="${safe(directions)}" target="_blank" rel="noopener noreferrer">길찾기 ↗</a><button type="button" class="event-official" data-place-plan-add ${selected?'disabled':''}>${selected?'✓ 플랜에 추가됨':'플랜에 추가하기'}</button>`);
    }
  };
  const openDetail=(item,html)=>{
    close();previousFocus=document.activeElement;
    document.querySelector('#modal').innerHTML=html;
    document.querySelector('#phone').classList.add('event-detail-open');
    mountMap(item);
    document.querySelector('.event-detail-close')?.focus({preventScroll:true});
  };
  window.BUSAN_PLACE_DETAIL_HTML=buildPlace;
  window.BUSAN_OPEN_PLACE_DETAIL=(place,options={})=>{if(!place)return;openDetail(place,buildPlace(place,options));placePlanAction=options.onAdd||null;};
  window.BUSAN_EVENT_DETAIL_HTML=build;
  window.BUSAN_OPEN_EVENT_DETAIL=item=>{
    if(!item||window.BUSAN_EVENT_WINDOW?.locationExpired(item))return;
    openDetail(item,build(item));
  };
  document.addEventListener('click',async e=>{
    if(e.target.closest('[data-place-plan-add]')){
      if(placePlanAction?.()===true){close();return;}
      const feedback=document.querySelector('.event-detail-feedback');if(feedback)feedback.textContent='드롭 플랜의 주변 장소 선택 화면에서 추가해주세요.';return;
    }
    if(e.target.closest('[data-event-saved-list]')){close();nav('saved');return;}
    if(e.target.closest('[data-event-detail-close]')||e.target.classList?.contains('event-detail-overlay'))close();
    const copy=e.target.closest('[data-event-copy-address]');if(!copy)return;
    try{await navigator.clipboard.writeText(copy.dataset.eventCopyAddress);document.querySelector('.event-detail-feedback').textContent='주소를 복사했어요';}
    catch{document.querySelector('.event-detail-feedback').textContent='주소를 길게 눌러 복사해주세요.';}
  });
  window.addEventListener?.('busan-event-date-changed',close);
  document.addEventListener('keydown',e=>{
    const dialog=document.querySelector('.event-detail-dialog');if(!dialog)return;
    if(e.key==='Escape'){close();return;}
    if(e.key==='Tab'){
      const focusable=[...dialog.querySelectorAll('button,a[href],[tabindex="0"],summary')],first=focusable[0],last=focusable.at(-1);
      if(e.shiftKey&&document.activeElement===first){e.preventDefault();last?.focus();}
      else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first?.focus();}
    }
  },true);
})();
