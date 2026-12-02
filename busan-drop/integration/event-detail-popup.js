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
      map.on('error',event=>{
        if(venueMap!==map)return;
        const status=event?.error?.status,message=String(event?.error?.message||'');
        if(status===401||status===403||/access token|unauthorized|forbidden/i.test(message)){
          disposeMap();
          container.classList.add('event-map-unavailable');
          container.textContent=window.BUSAN_I18N?.translate('지도를 불러올 수 없어요. 아래 길찾기를 이용해주세요.')||'지도를 불러올 수 없어요. 아래 길찾기를 이용해주세요.';
          container.setAttribute('role','status');
        }
      });
      if(typeof MutationObserver!=='undefined'){
        venueObserver=new MutationObserver(()=>{if(!container.isConnected)disposeMap();});
        venueObserver.observe(document.querySelector('#modal'),{childList:true});
      }
    }catch{disposeMap();container.textContent='지도를 불러올 수 없어요. 아래 길찾기를 이용해주세요.';}
  };
  const safe=value=>esc(String(value??''));
  const numberedList=items=>{
    const rows=items.filter(Boolean);
    return rows.length?`<ol class="event-overview-list" role="list">${rows.map((html,index)=>`<li class="event-overview-item"><span class="event-overview-number" aria-hidden="true">${String(index+1).padStart(2,'0')}</span>${html}</li>`).join('')}</ol>`:'';
  };
  const animatedHeading=title=>`<h3 class="event-checkpoint-heading event-content-heading"><span class="event-checkpoint-original">${safe(title)}</span><span class="event-checkpoint-fill" aria-hidden="true">${safe(title)}</span></h3>`;
  const imageUrl=value=>String(value).startsWith('assets/')?'/busandrop/'+value+(String(value).includes('?')?'&':'?')+'v=20261130-images':value;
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
    const listPattern={
      period:/\n+|\s*\/\s*|,(?=\s*\d)/,
      venue:/\n+|\s+\/\s+/,
      hours:/\n+|(?<=\d:\d{2})\s*\/\s*(?=[^\n]*?\d{1,2}:\d{2})/,
      fee:/\n+|\s+\/\s+|\s+·\s+|,(?=\s+(?:평일|주말|성인|청소년|어린이|영유아|일반|사전등록|현장))/
    }[kind]||pattern;
    return text.split(listPattern).map(s=>s.trim()).filter(Boolean);
  };
  const admissionCutoff=/(?:(?:입장\s*마감|마지막\s*입장)\s*[:：]?\s*(\d{1,2}:\d{2})|(\d{1,2}:\d{2})\s*(?:입장\s*마감|마지막\s*입장))/;
  const cutoffTime=text=>{
    const match=String(text??'').match(admissionCutoff);
    return match?.[1]||match?.[2];
  };
  const cutoffLabel=time=>`(입장 마감 ${time})`;
  const formatHours=(text,lastEntry)=>summaryLines(text,'hours').map(line=>{
    const time=cutoffTime(line);
    if(!time)return lastEntry?`${line} ${cutoffLabel(lastEntry)}`:line;
    const cutoff=admissionCutoff.exec(line);
    const before=line.slice(0,cutoff.index).replace(/(?:\s|·|\()*$/,'').trim();
    const after=line.slice(cutoff.index+cutoff[0].length).replace(/^\s*\)/,'').trim();
    return [before,cutoffLabel(time),after].filter(Boolean).join(' ');
  });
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
    const parts=summaryLines(text,'hours');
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
  // Arrays and explicit separators mark separate values. Keep shared labels such as 청소년/어린이 together.
  const fieldLines=value=>sentenceLines(Array.isArray(value)?value.join('\n'):value)
    .replace(/[ \t]+(?:\/|·|•)[ \t]+/g,'\n')
    .replace(/(\d(?:원|円|元|[ \t]*KRW)|(?:\bKRW|₩)[ \t]*[\d,]+)[ \t]*[·・、][ \t]*(?=[^\n]+?\d)/gi,'$1\n')
    .replace(/(\d{1,2}:\d{2})[ \t]*\/[ \t]*(?=[^\n]*?\d{1,2}:\d{2})/g,'$1\n');
  window.BUSAN_EVENT_FIELD_LINES=fieldLines;
  const build=(item,options={})=>{
    if(window.BUSAN_EVENT_WINDOW?.locationExpired(item))return '';
    const t=names,baseEvent=research()[item.brand],event=baseEvent?{...baseEvent,...item.eventOverrides}:null,brand=brands.find(b=>b.name===item.brand);
    const flow=window.BUSAN_EVENT_DISPLAY_FLOW;
    if(!flow)return '';
    const files={'유니클로':'uniqlo.jpg','자라':'zara.jpg','티파니앤코':'tiffany.jpg'};
    const image=event?.image||files[item.brand],title=event?.title||item.name;
    const section=(title,body)=>`<article class="event-flow-article"><h4>${safe(title)}</h4>${body}</article>`;
    const copy=value=>safe(sentenceLines(Array.isArray(value)?value.join('\n'):value)).replace(/#[\p{L}\p{N}_]+/gu,tag=>`<span translate="no">${tag}</span>`);
    const p=(value,sentences=false)=>`<p>${copy(sentences?sentenceLines(value):value)}</p>`;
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
    const benefitSections=[],productConditions=[],productNames=[],benefitNames=[];
    const renderRich=(info,key)=>{
      if(key==='benefits'){benefitSections.push(info);return '';}
      if(key==='products'){
        const offer=event?.offers?.find(offer=>offer.name===info.title);
        const columns=info.columns||[];
        // A comparison price must not replace the published sale price.
        const candidates=columns.map((label,index)=>({label,index})).filter(({label,index})=>index>0&&/가격|판매가|최저가|요금|이벤트 가격/.test(label)&&!/비교|정상/.test(label));
        const priceIndex=candidates.length?candidates[candidates.length-1].index:1;
        const entries=info.rows?.length?info.rows.map((row,index)=>({name:row[0],price:row[priceIndex],extra:row.map((text,i)=>i>0&&i!==priceIndex?`${columns[i]||'안내'}: ${text}`:null).filter(Boolean),...(info.products?.[index]||{}),image:info.products?.[index]?.image||info.rowImages?.[index]})):[{name:info.title,price:offer?.priceFrom?Number(offer.priceFrom).toLocaleString('ko-KR')+'원부터':'가격 미확인',image:info.image||offer?.image,status:info.status||offer?.status,extra:(info.items||[])}];
        productNames.push(...entries.map(product=>product.name));
        const shared=entries.length>1?[...new Set(entries[0].extra||[])].filter(text=>entries.every(product=>(product.extra||[]).includes(text))):[];
        const cards=entries.map(product=>{
          const src=typeof product.image==='string'&&/^(https?:\/\/|assets\/)[^\s]+$/.test(product.image)?product.image:'';
          const status=product.status||(offer?.bookingEnd&&offer.bookingEnd<today?'판매 종료':'');
          return `<article class="event-product-row"><div class="event-product-image">${src?`<img src="${safe(imageUrl(src))}" alt="${safe(product.name)}" loading="lazy">`:'<span>개별 이미지 미확인</span>'}</div><div class="event-product-info">${status?`<span class="event-product-status${status==='판매 종료'?' event-product-status-ended':''}">${safe(status)}</span>`:''}<h4>${copy(product.name)}</h4>${known(product.price)&&!/^(?:가격|판매가)\s*(?:미확인|확인 전)$/.test(product.price)?`<strong class="event-product-price">${copy(product.price)}</strong>`:''}${product.extra?.some(text=>!shared.includes(text))?`<ul class="event-detail-list">${product.extra.filter(text=>!shared.includes(text)).map(text=>`<li>${copy(text)}</li>`).join('')}</ul>`:''}</div></article>`;
        }).join('');
        const sharedText=[...shared,...(info.rows?.length?info.items||[]:[])];
        if(sharedText.length)productConditions.push({title:info.title,texts:sharedText});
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
        const content=`<div class="event-operation-group"><h4>${safe(info.title)}</h4>${(info.items||[]).map(text=>p(text)).join('')}${table}</div>`;
        return info.ended===true?`<div class="event-operation-group"><h4>종료된 프로그램</h4>${content}</div>`:content;
      }
      const rendered=section(info.title,table+(info.items?`<ul class="event-detail-list">${info.items.map(text=>`<li>${copy(text)}</li>`).join('')}</ul>`:''));
      const offer=event?.offers?.find(offer=>offer.name===info.title);
      return key==='products'&&offer?.bookingEnd&&offer.bookingEnd<today?`<details class="event-flow-more event-offer-ended"><summary><span>${safe(info.title)}</span> · <span>${safe('예약 마감')}</span></summary>${rendered}</details>`:rendered;
    };
    for(const info of event?.sections||[]){
      const key=info.flowSection||flow.mapping[item.brand]?.[info.title]||'content';
      const target=key==='admission'||key==='alerts'||key==='trust'?'content':key;
      (groups[target]||groups.content).push(renderRich(info,target));
    }
    const benefitCard=(benefit,condition,image='',extra='',conditionLabel='구매 조건')=>`<article class="event-benefit-card"><div class="event-benefit-thumb">${image||'<span>개별 이미지<br>미확인</span>'}</div><div class="event-benefit-copy"><div class="event-benefit-value">${benefit}</div><div class="event-benefit-condition"><span class="event-benefit-label">${safe(conditionLabel)}</span>${condition}</div>${extra}</div></article>`;
    const commonConditions=(title,content)=>`<details class="event-research-more event-common-conditions"><summary>${safe(title)}</summary>${content}</details>`;
    benefitNames.push(...benefitSections.map(info=>info.title));
    if(benefitSections.length){
      const rows=benefitSections.flatMap(info=>info.rows?.length?info.rows.map(row=>[`${info.title} · ${row[0]}`,row.slice(1).map((text,i)=>`${info.columns?.[i+1]||'안내'}: ${text}`).join(' / ')]):[[info.condition||info.title,(info.items||[]).join('\n')||'상세 조건 미확인',info.image,info.title,info.conditionLabel]]);
      groups.benefits.push(`<div class="event-benefit-list">${rows.map(([condition,benefit,src,title,conditionLabel])=>{
        const image=typeof src==='string'&&/^(https?:\/\/|assets\/)[^\s]+$/.test(src)
          ?`<img src="${safe(imageUrl(src))}" alt="${safe(title)}" loading="lazy">`:'';
        return benefitCard(copy(benefit),copy(condition),image,undefined,conditionLabel);
      }).join('')}</div>`);
      const instructions=benefitSections.flatMap(info=>[...(info.rows?.length?info.items||[]:[])].filter(Boolean).map(text=>({title:info.title,text})));
      if(instructions.length)groups.benefits.push(commonConditions('공통 적용 조건',instructions.filter((entry,index,list)=>list.findIndex(other=>other.title===entry.title&&other.text===entry.text)===index).map(entry=>`<p><strong>${safe(entry.title)}</strong> · ${copy(entry.text)}</p>`).join('')));
    }
    if(productConditions.length)groups.products.push(commonConditions('상품 공통 확인 사항',productConditions.map(entry=>`<div><h4>${safe(entry.title)}</h4>${[...new Set(entry.texts)].map(text=>p(text)).join('')}</div>`).join('')));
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
    if(!event?.start||!event?.end)groups.alerts.unshift(p('이벤트 일정과 지점 참여 여부를 확인해주세요.'));
    const hours=known(event?.openingHours||event?.hours)?schedulePairs(event?.openingHours||event?.hours):[];
    const readingValue=text=>known(text)?copy(text):'<span class="event-review-unknown">미확인</span>';
    const hoursRows=[['운영시간',hours.length?hours.map(row=>`${row.label} ${row.qualifier||''} ${row.time}${row.note?' · '+row.note:''}`).join('\n'):null],['마지막 입장',event?.lastEntry],['휴게시간',event?.breakTime]];
    groups.admission=[`<dl class="event-review-kv">${hoursRows.map(([label,text])=>`<div><dt>${safe(label)}</dt><dd>${readingValue(text)}</dd></div>`).join('')}</dl>`];
    if(item.profile)groups.content.push(section('이 매장의 특징',`<strong>${safe(item.profile.headline)}</strong>${p(item.profile.description)}<ul class="event-detail-list">${(item.profile.features||[]).map(feature=>`<li>${safe(feature)}</li>`).join('')}</ul>`));
    if(!groups.benefits.some(Boolean)&&event?.benefit)groups.benefits.push(benefitCard(copy(event.benefit),readingValue(null)));
    const participationHtml=()=>{
      const fields=window.BUSAN_EVENT_PARTICIPATION?.({...event,brand:item.brand})||{};
      const rows=[['예약 방법',fields.bookingMethod]];
      return `<dl class="event-participation-fields">${rows.map(([label,value])=>`<div><dt>${safe(label)}</dt><dd>${copy(value||'미확인')}</dd></div>`).join('')}</dl>`;
    };
    const paymentHtml=()=>{
      if(event?.paymentNotApplicable===true&&known(event.paymentScope))return `<p class="event-visitor-status">${copy(event.paymentScope)}</p>`;
      const model=window.BUSAN_EVENT_PAYMENT_METHODS||{methods:[['foreignCard','해외 발급 카드'],['cash','현금'],['alipay','알리페이'],['wechatPay','위챗페이']],statuses:{available:'가능',unavailable:'불가능',unknown:'미확인'}};
      const allUnknown=model.methods.every(([key])=>!['available','unavailable'].includes(event?.paymentMethods?.[key]?.status));
      if(allUnknown)return `<p class="event-visitor-status">${copy('해외 발급 카드·현금·간편결제 지원 여부는 미확인입니다.')}</p>`;
      const scope=known(event?.paymentScope)?`<p class="event-visitor-status">${copy(event.paymentScope)}</p>`:'';
      const knownMethod=([key])=>['available','unavailable'].includes(event?.paymentMethods?.[key]?.status);
      const methods=[...model.methods.filter(knownMethod),...model.methods.filter(method=>!knownMethod(method))];
      return scope+`<dl class="event-payment-methods">${methods.map(([key,label])=>{
        const raw=event?.paymentMethods?.[key]?.status,status=Object.hasOwn(model.statuses,raw)?raw:'unknown';
        return `<div data-payment-method="${key}" data-payment-status="${status}"><dt>${safe(label)}</dt><dd>${safe(model.statuses[status])}</dd></div>`;
      }).join('')}</dl>`;
    };
    // Compact visitor guidance without changing the researched source records.
    const passportCopy=value=>known(value)?value:'여권·증빙 조건은 미확인입니다.';
    const taxRefundHtml=(value,noteText='')=>{
      const text=[value,noteText].filter(known).join(' ');
      const phone=text.match(/(?:(?:050\d|0\d{1,2})-\d{3,4}-\d{4}|\d{4}-\d{4})/ )?.[0];
      const location=text.match(/[^.!?\n]*?(?:Tax Refund|택스\s*리펀|환급)\s*창구가 있습니다[.]?/)?.[0]?.trim();
      if(/해당 없음/.test(text))return `<p class="event-visitor-status">${copy(value)}</p>`;
      if(!location&&!phone)return `<p class="event-visitor-status">${copy('택스 리펀 적용 여부는 미확인입니다.')}</p>`;
      const rows=[['창구 위치',location?.replace(/에\s*(?:Tax Refund|택스\s*리펀|환급)\s*창구가 있습니다[.]?$/,'')||'미확인'],['문의 번호',phone||'미확인'],['행사 상품 환급','미확인']];
      return `<dl class="event-tax-refund-kv">${rows.map(([label,text])=>`<div><dt>${safe(label)}</dt><dd>${label==='문의 번호'&&phone?`<a href="tel:${safe(phone)}">${safe(phone)}</a>`:safe(text)}</dd></div>`).join('')}</dl>`;
    };
    const visitor=[['참여·예약',event?.foreign],['결제 수단',null],['택스 리펀',event?.taxFree],['여권·증빙',passportCopy(event?.passport)],['언어 지원',event?.languageSupport]];
    const infoTable=(rows,columns)=>`<div class="event-table-wrap event-field-table"><table><thead><tr>${columns.map(label=>`<th scope="col">${safe(label)}</th>`).join('')}</tr></thead><tbody>${rows.map(([label,text])=>`<tr><th scope="row">${safe(label)}</th><td>${label==='참여·예약'?participationHtml():label==='결제 수단'?paymentHtml():label==='택스 리펀'?taxRefundHtml(text):readingValue(text)}</td></tr>`).join('')}</tbody></table></div>`;
    const preservedInternational=groups.international.filter(Boolean).join('');
    groups.international=[infoTable(visitor,['항목','이용 안내'])];
    if(preservedInternational)groups.international.push(`<details class="event-research-more"><summary>해외 이용 세부 조건</summary>${preservedInternational}</details>`);
    const postalAddress=String(item.address||'').split(' · ')[0];
    const floor=String(item.address||'').split(' · ').slice(1).join(' · ');
    const fullVenue=[known(venue)?venue:null,floor&&!String(venue).includes(floor)?floor:null].filter(Boolean).join(' · ');
    const placeKvRows=[['행사 위치',fullVenue],['주소',postalAddress],['찾아가기',event?.transit]];
    const preservedLocation=groups.location.filter(Boolean).join('');
    groups.location=[`<dl class="event-place-kv">${placeKvRows.map(([label,text])=>`<div><dt>${safe(label)}</dt><dd>${readingValue(text)}</dd></div>`).join('')}</dl>${validCoordinates(item)?`<div id="eventVenueMap" class="event-venue-map" role="region" aria-label="${safe(item.name)} 위치 지도"></div>`:''}`];
    if(preservedLocation)groups.location.push(`<details class="event-research-more"><summary>찾아가기 상세</summary>${preservedLocation}</details>`);
    // Only use explicitly published SNS accounts and numbers; never borrow San-X contacts.
    const phoneLabel=event?.phoneLabel||(String(event?.phone||'').replace(/[^0-9]/g,'')==='15770001'?'롯데백화점 대표번호':'공개 문의 번호');
    const contactFieldsHtml=fields=>`<dl class="event-contact-fields">${fields.map(field=>{
      let value=readingValue(field.value);
      const url=webUrl(field.url)||webUrl(field.value);
      if(url)value=`<a href="${safe(url)}" target="_blank" rel="noopener noreferrer">${value}</a>`;
      else value=value.replace(/(?<![\d-])(?:(?:050\d|0\d{1,2})-\d{3,4}-\d{4}|\d{4}-\d{4})(?![\d-])/g,number=>`<a href="tel:${number}">${number}</a>`);
      return `<div><dt>${safe(field.label)}</dt><dd>${value}</dd></div>`;
    }).join('')}</dl>`;
    const contactRows=[['공식 SNS 계정',event?.officialSns||event?.sns||null],['문의 전화',known(event?.phone)?`${phoneLabel} · ${event.phone}`:null]];
    const phoneText=known(event?.phone)?String(event.phone):'';
    groups.trust=[contactFieldsHtml(contactRows.map(([label,value])=>({label,value})))];
    const official=/^안내 출처$/.test(event?.action||'')?'':webUrl(event?.source);
    const socialActions=window.BUSAN_EVENT_SOCIAL?.actions(item)||'';
    const displayTitle=event?.displayTitle;
    const titleHtml=displayTitle?`<span class="event-title-primary"><span>${safe(displayTitle.primary)}</span>${displayTitle.emoji?` <span class="event-title-emoji" aria-hidden="true" translate="no">${safe(displayTitle.emoji)}</span>`:''}</span><span class="event-title-secondary">${safe(displayTitle.secondary)}</span>`:safe(title);
    groups.intro.push(`${image?`<div class="event-detail-banner"><img ${event?.imageType==='logo'?'style="object-fit:contain;object-position:center;background:#fff;padding:24px;box-sizing:border-box"':''} src="${safe(imageUrl('assets/banners/home-20261105/'+image))}" alt="${safe(event?.imageAlt || (item.brand + (event?.imageType==='logo'?' 공식 로고':' 이벤트 일러스트')))}" width="1000" height="1000">${socialActions}</div>`:''}<div class="event-flow-heading">${!image?socialActions:''}<h2 id="eventDetailTitle">${titleHtml}</h2></div>`);
    // Deduplicate only explicitly shared conditions; keep scoped facts intact.
    const normalize=text=>text.replace(/<[^>]*>/g,'').replace(/\s+/g,' ').trim();
    const addressCopy=known(item.address)?`<button class="event-address-copy" data-event-copy-address="${safe(item.address)}">${t[12]} ⧉</button>`:'';
    const visitCheckpointCopy={"오픈 전·후 접수 장소": {"title": "대기 접수 장소를 확인해 주세요", "text": "백화점 오픈 전에는 지하 1층 분수광장 유니클로 맞은편 출입구의 웨이팅 기기에서 오전 8시부터 등록합니다. 오픈 후에는 팝업 매장 앞에서 접수합니다. 인원·안전 상황에 따라 접수가 더 일찍 시작되거나 장소가 바뀔 수 있습니다."}, "동반 인원 등록·15분 내 방문": {"title": "동반 인원 등록·호출 후 15분 내 방문", "text": "함께 입장할 인원을 모두 등록해 주세요. 호출 후 15분 이내에 방문하지 않으면 예약이 취소될 수 있습니다."}, "접수 조기 마감·현장 변경": {"title": "당일 접수는 일찍 마감될 수 있어요", "text": "현장예약은 당일 방문객 대상입니다. 대기 인원에 따라 접수가 일찍 마감되거나 운영 방식이 변경될 수 있습니다."}};
    const visitCheckpoint=point=>item.brand==='해리포터 마호도코로'&&visitCheckpointCopy[point.title]?{...point,...visitCheckpointCopy[point.title]}:point;
    const checkpointFields=[['entry','입장·예약'],['conditions','이용·참여 조건'],['changes','변경·주의사항']];
    const usesOperationsTemplate=Array.isArray(event?.operationDetails);
    const renderVisitCheckpoints=()=>{
      const fields=event?.visitCheckpoints??window.BUSAN_EVENT_CHECKPOINTS?.[item.brand];
      if(usesOperationsTemplate){
        const rows=checkpointFields.map(([key,title])=>{
          const paragraphs=(fields?.find(field=>field.key===key)?.items||[])
            .map(visitCheckpoint)
            .map(point=>point.text||(point.fields||[]).map(field=>field.value).filter(known).join('\n'))
            .filter(known)
            .map(text=>p(text)).join('');
          return paragraphs?`<div><dt>${safe(title)}</dt><dd>${paragraphs}</dd></div>`:'';
        }).join('');
        return rows?`<article class="event-operation-group"><h4>방문 전 확인</h4><dl class="event-review-kv">${rows}</dl></article>`:'';
      }
      // Three explicit common fields; a missing source is never interpreted as unrestricted access.
      return `<h3 class="event-checkpoint-heading event-content-heading"><span class="event-checkpoint-original">방문 전 확인</span><span class="event-checkpoint-fill" aria-hidden="true">방문 전 확인</span></h3><ol class="event-numbered-checkpoints">${checkpointFields.map(([key,title],index)=>{
        const entries=fields?.find(field=>field.key===key)?.items||[];
        const paragraphs=entries.map(visitCheckpoint).map(point=>{
          const text=point.text||(point.fields||[]).map(field=>field.value||'').filter(Boolean).join('\n');
          return text?`<p>${copy(text)}</p>`:'';
        }).join('');
        return `<li data-checkpoint-field="${key}"><span class="event-point-number" aria-hidden="true"><strong>${String(index+1).padStart(2,'0')}</strong></span><div><h4>${safe(title)}</h4>${paragraphs||'<p class="event-review-unknown">관련 안내 미확인</p>'}</div></li>`;
      }).join('')}</ol>`;
    };
    // Optional full-field inspection uses the same blocks for any event with review data.
    // Unknown values stay null in data; only this presentation layer supplies the label.
    const review=event?.detailReview?.showUnknown?event.detailReview:null;
    if(review){
      const fieldValue=value=>{
        if(value===null||value===undefined||value==='')return '<span class="event-review-unknown">미확인</span>';
        const text=Array.isArray(value)?value.join('\n'):String(value);
        if(/^https?:\/\/[^\s]+$/i.test(text))return `<a href="${safe(text)}" target="_blank" rel="noopener noreferrer">${safe(text)}</a>`;
        if(/^(?:\d{2,4}-\d{3,4}-\d{4}|\d{4}-\d{4})$/.test(text))return `<a href="tel:${safe(text)}">${safe(text)}</a>`;
        return safe(sentenceLines(text));
      };
      const fieldContent=field=>fieldValue(field?.value);
      const fieldsHtml=fields=>`<dl class="event-review-kv">${(fields||[]).map(field=>`<div><dt>${safe(field.label)}</dt><dd>${fieldContent(field)}</dd></div>`).join('')}</dl>`;
      const details=(title,fields)=>`<details class="event-research-more"${review.expanded?' open':''}><summary>${safe(title)}</summary>${fieldsHtml(fields)}</details>`;
      // Display a source region without altering the official image file.
      // Only finite pixel bounds contained in the source image are accepted.
      const evidenceImage=(item,label)=>{
        const src=typeof item.image==='string'&&/^(?:assets\/|https?:\/\/)[^\s]+$/.test(item.image)?item.image:null;
        if(!src)return '';
        const r=item.imageRegion,valid=r&&['x','y','width','height','sourceWidth','sourceHeight'].every(k=>Number.isFinite(r[k]))&&r.x>=0&&r.y>=0&&r.width>0&&r.height>0&&r.sourceWidth>0&&r.sourceHeight>0&&r.x+r.width<=r.sourceWidth&&r.y+r.height<=r.sourceHeight;
        return valid?`<svg class="event-evidence-region" role="img" aria-label="${safe(label)}" viewBox="${r.x} ${r.y} ${r.width} ${r.height}" preserveAspectRatio="xMidYMid meet"><svg x="${r.x}" y="${r.y}" width="${r.width}" height="${r.height}" viewBox="${r.x} ${r.y} ${r.width} ${r.height}" overflow="hidden"><image href="${safe(imageUrl(src))}" width="${r.sourceWidth}" height="${r.sourceHeight}" /></svg></svg>`:`<img src="${safe(imageUrl(src))}" alt="${safe(label)}" loading="lazy">`;
      };
      const blockHtml=(block,sectionKey)=>{
        if(sectionKey==='trust'&&block.fields)return `${block.title?`<h4>${safe(block.title)}</h4>`:''}${contactFieldsHtml(block.fields)}`;
        if(block.kind==='fieldTable')return `<div class="event-table-wrap event-field-table"><table><thead><tr>${(block.columns||['항목','안내']).map(label=>`<th scope="col">${safe(label)}</th>`).join('')}</tr></thead><tbody>${(block.fields||[]).map(field=>`<tr><th scope="row">${safe(field.label)}</th><td>${sectionKey==='international'&&field.label==='참여·예약'?participationHtml():sectionKey==='international'&&field.label==='결제 수단'?paymentHtml():sectionKey==='international'&&field.label==='택스 리펀'?taxRefundHtml(field.value,field.note):sectionKey==='international'&&field.label==='여권·증빙'&&!known(field.value)?safe(passportCopy(field.value)):webUrl(field.url)?`<a href="${webUrl(field.url)}" target="_blank" rel="noopener noreferrer">${fieldValue(field.value)}</a>`:fieldValue(field.value)}</td></tr>`).join('')}</tbody></table></div>`;
        if(block.kind==='checkpoints')return ''; // Render the shared three fields once below.
        if(block.kind==='programs'){
          if(item.brand==='해리포터 마호도코로'&&sectionKey==='content'){
            return (block.items||[]).map(program=>{
              let heading=program.title,description=program.description,fields=program.fields||[];
              if(program.title==='해리포터 공식 굿즈 쇼핑'){
                heading='상품 안내';
                description='해리포터 생활 잡화와 영화 25주년 기념 상품을 소개합니다. 11월 20일 부산점 공지에 아즈카반의 죄수·불의 잔 컬렉션이 추가되었습니다.';
              }else if(program.title==='온라인 기획전과 부산점의 구분'){
                heading='온라인·현장 혜택 구분';
                description=null;
                fields=fields.map(field=>field.label==='채널 구분'?{...field,label:'혜택 적용',value:'온라인 기획전은 10월 30일 시작되었습니다. 온라인 스티커 혜택과 부산점 현장 사은품은 별도로 적용됩니다.'}:field.label==='현재 운영'?{...field,label:'온라인 운영'}:field);
              }else if(program.ended){
                heading='초기 예약 안내 · 종료';
                description='10월 30일–11월 1일에만 적용된 안내입니다. 현재 입장 조건과 구분해 주세요.';
                fields=fields.filter(field=>field.label!=='적용 기간');
              }
              return `<div class="event-operation-group"><h4>${safe(heading)}</h4>${description?p(description):''}${fields.length?fieldsHtml(fields):''}</div>`;
            }).join('');
          }
          const programs=block.items||[];
          const cards=items=>`<div>${items.map(program=>`<article class="event-operation-group"><h4>${safe(program.title)}</h4>${program.description?p(program.description):''}${program.image?`<figure class="event-program-poster">${evidenceImage(program,program.title+' 공식 안내')}</figure>`:''}${program.fields?.length?fieldsHtml(program.fields):''}</article>`).join('')}</div>`;
          const active=programs.filter(program=>!program.ended),ended=programs.filter(program=>program.ended);
          return (active.length?cards(active):'')+(ended.length?`<div class="event-operation-group"><h4>종료된 프로그램</h4>${cards(ended)}</div>`:'');
        }
        if(block.kind==='products'){
          const cards=(block.items||[]).map(product=>{
            const img=typeof product.image==='string'&&/^(?:assets\/|https?:\/\/)[^\s]+$/.test(product.image)?product.image:null;
            const price=Number.isFinite(product.price)?product.price.toLocaleString('ko-KR')+'원':'';
            const showUnit=known(product.unit)&&!/미확인|확인\s*(?:전|중|필요)|unknown/i.test(product.unit);
            const info=`<div class="event-product-info"><h4>${safe(product.title)}</h4>${price?`<strong class="event-product-price">${price}</strong>`:''}${showUnit?`<span class="event-review-unit">${price?' / ':''}${safe(product.unit)}</span>`:''}${product.fields?.length?`<ul class="event-detail-list event-product-facts">${product.fields.map(field=>`<li><span>${safe(field.label)}</span> ${fieldContent(field)}</li>`).join('')}</ul>`:''}</div>`;
            const photo=img||block.showMissingImages!==false?`<div class="event-product-image">${img?evidenceImage(product,product.title):'<span class="event-review-image-unknown">개별 이미지<br>미확인</span>'}</div>`:'';
            return `<article class="event-review-product">${photo?`<div class="event-product-row">${photo}${info}</div>`:info}</article>`;
          }).join('');
          const content=`<div class="event-review-products">${cards}</div>`;
          if(known(block.moreLabel))return commonConditions(block.moreLabel,content);
          return (block.title?`<h4>${safe(block.title)}</h4>`:'')+content;
        }
        if(block.kind==='benefitComparison'||block.kind==='benefits')return `<div class="event-benefit-list">${(block.items||[]).map(benefit=>{
          const condition=benefit.fields?.[0],value=benefit.fields?.[1];
          const renderField=field=>fieldContent(field);
          const image=benefit.image?evidenceImage(benefit,benefit.title):'';
          return benefitCard(renderField(value),renderField(condition),image,(benefit.fields||[]).length>2?details('혜택 상세 조건',benefit.fields.slice(2)):'',benefit.conditionLabel);
        }).join('')}</div>`;
        if(item.brand==='해리포터 마호도코로'&&block.title==='상품 공통 확인 사항'){
          // Visitor-facing copy only; preserve research values, notes and status in the data.
          const productGuidance={
            '입고·판매 기준':{label:'판매·재고',text:'공식 안내에 소개된 상품입니다. 현재 판매 여부와 재고는 확인 전입니다.'},
            '가격·판매 단위':{label:'가격·구성',text:'부산점 판매가와 세트 구성은 확인 전입니다.'},
            '구매 제한·교환·수령':{label:'구매 조건',text:'구매 한도·수령 방법·추가 비용·취소·교환·환불 조건은 확인 전입니다.'}
          };
          return commonConditions(block.title,fieldsHtml((block.fields||[]).map(field=>productGuidance[field.label]?{...field,label:productGuidance[field.label].label,value:productGuidance[field.label].text}:field)));
        }
        if(block.title&&/공통.*(?:조건|안내|확인)|후속 상품 확인 사항|적용 한계/.test(block.title))return commonConditions(block.title,fieldsHtml(block.fields));
        return `${block.title&&block.title!==flow.sections.find(section=>section.key===sectionKey)?.title?`<h4>${safe(block.title)}</h4>`:''}${fieldsHtml(block.fields)}`;
      };
      if(review.sections?.products){
        const products=review.sections.products.filter(block=>block.kind==='products').flatMap(block=>block.items||[]);
        productNames.splice(0,productNames.length,...products.map(product=>product.title));
      }
      if(review.sections?.benefits){
        const benefits=review.sections.benefits.filter(block=>['benefitComparison','benefits'].includes(block.kind));
        benefitNames.splice(0,benefitNames.length,...benefits.flatMap(block=>(block.items||[]).map(item=>item.title)));
      }
      for(const [key,blocks]of Object.entries(review.sections||{})){
        if(!Object.hasOwn(groups,key)||key==='visit')continue;
        const content=(blocks||[]).map(block=>blockHtml(block,key)).join('');
        if(key==='intro')groups.intro.push(content);else groups[key]=[content];
      }
      if(validCoordinates(item))groups.location.push(`<div id="eventVenueMap" class="event-venue-map" role="region" aria-label="${safe(item.name)} 위치 지도"></div>`);
    }
    const visitCheckpoints=renderVisitCheckpoints();
    groups.alerts=[
      ...groups.alerts.filter(html=>normalize(html)&&!html.includes('event-checkpoint-heading')),
      usesOperationsTemplate?'':visitCheckpoints
    ];
    const operationAlerts=usesOperationsTemplate?groups.alerts:[];
    if(usesOperationsTemplate)groups.alerts=[];
    const reviewedFields=key=>(review?.sections?.[key]||[]).flatMap(block=>block.fields||[]);
    const reviewedField=(key,label)=>reviewedFields(key).find(field=>field.label===label&&known(field.value))?.value;
    const operatingHours=reviewedField('admission','운영시간')||hoursRows[0][1];
    const lastEntry=reviewedField('admission','마지막 입장')||event?.lastEntry;
    const lastEntryTime=/^\d{1,2}:\d{2}$/.test(lastEntry||'')?lastEntry:cutoffTime(lastEntry);
    const generalCutoff=lastEntryTime||(!Array.isArray(event?.openingHours)&&String(event?.hoursNote||'').match(/^\s*입장\s*마감\s+(\d{1,2}:\d{2})(?:[. ]|$)/)?.[1]);
    const operatingHourLines=formatHours(operatingHours,generalCutoff);
    const usesDepartmentStoreHours=event?.hoursBasis==='department_store'||item.brand==='리락쿠마·스미코구라시';
    const visitRows=[
      [event?.periodLabel||'기간',event?.periods||range,'period'],
      ['장소',reviewedField('location','행사 위치')||fullVenue,'venue'],
      [usesDepartmentStoreHours?'백화점 영업시간':'운영시간',operatingHourLines,'hours'],
      ['예약',event?.bookingSummary||event?.entry,'entry'],
      ['주소',reviewedField('location','주소')||postalAddress],
      ['찾아가기',reviewedField('location','찾아가기')||event?.transit],
      ['입장료',admissionFee(event?.fee),'fee'],
      ['휴점일',closureDates.length?null:event?.closureSummary],
      ['마지막 입장',operatingHourLines.length&&generalCutoff?null:lastEntry],
      ['휴게시간',reviewedField('admission','휴게시간')||event?.breakTime]
    ];
    const visibleClosures=closureDates.filter(day=>day>=today||day===visitDate);
    const nearestClosure=visibleClosures.find(day=>day>=visitDate)||visibleClosures.at(-1);
    const remainingClosures=visibleClosures.filter(day=>day!==nearestClosure);
    let closureContent=nearestClosure?closureDateHtml(nearestClosure):'';
    if(remainingClosures.length){
      closureContent=`<details class="event-closure-dates"><summary>${closureContent}<span class="event-closure-toggle"><span>나머지 휴점일 보기</span> <span translate="no">(${remainingClosures.length})</span><span class="event-closure-chevron" aria-hidden="true"></span></span></summary><div class="event-closure-remaining">${remainingClosures.map(closureDateHtml).join('')}</div></details>`;
    }
    const closureRow=closureContent?`<div class="event-summary-closed"><dt>휴점일</dt><dd>${closureContent}</dd></div>`:'';
    const visitList=visitRows.map(([label,text,kind])=>{
      const lines=summaryLines(text,kind).filter(known).flatMap(line=>kind==='fee'
        ? line.split(/(?<=무료)\s*(?=\([^)]+\))/).filter(Boolean):[line]);
      if(!lines.length){
        if(!event?.unconfirmedVisitFields?.includes(kind))return '';
        return `<div><dt>${safe(label)}</dt><dd><span class="event-review-unknown">미확인</span></dd></div>`;
      }
      return `<div><dt>${safe(label)}</dt><dd>${lines.map(line=>`<span class="event-summary-value">${copy(line)}</span>`).join('')}</dd></div>`;
    }).join('');
    const locationExtras=groups.location.filter(html=>!/^<dl class="event-(?:review-kv|place-kv)">/.test(html));
    // Legacy location markup combines its field list, map and source details in one string.
    if(!review&&groups.location[0]){
      const remainder=groups.location[0].replace(/^<dl class="event-place-kv">[\s\S]*?<\/dl>/,'');
      if(remainder&&!locationExtras.includes(remainder))locationExtras.unshift(remainder);
    }
    groups.visit=[visitList||closureRow?`<dl class="event-flow-summary">${visitList}${closureRow}</dl>`:'',...locationExtras];
    // One flat visitor layout for both legacy and reviewed event records.
    const visitorFields=(event?.detailReview?.sections?.international||[]).flatMap(block=>block.fields||[]);
    const visitorField=label=>visitorFields.find(field=>field.label===label);
    const participation=window.BUSAN_EVENT_PARTICIPATION?.({...event,brand:item.brand})||{};
    const taxField=visitorField('택스 리펀');
    const group=(title,body,variant)=>`<article class="event-visitor-group${variant?' '+variant:''}"><h4>${safe(title)}</h4>${body}</article>`;
    const reservationScope=visitorField('참여·예약');
    const bookingRows=[
      ['예약 방법',participation.bookingMethod],
      ['외국인 이용·예약',known(participation.foreignEligibility)?participation.foreignEligibility:reservationScope?.value??event?.foreign],
      ['한국 본인인증',participation.koreanIdentityVerification],
      ['여권·증빙',visitorField('여권·증빙')?.value??event?.passport]
    ].filter(([,value])=>known(value));
    const language=visitorField('언어 지원')?.value??event?.languageSupport;
    const bookingFields=bookingRows.length?bookingRows:[['예약 방법','미확인']];
    const bookingLinks=(event?.foreignBookingLinks||[]).map(({label,url})=>{
      const href=webUrl(url);
      return href&&known(label)?`<span class="event-summary-value"><a href="${href}" target="_blank" rel="noopener noreferrer">${safe(label)}</a></span>`:'';
    }).join('');
    const booking=group('방문·예약',`<dl class="event-participation-fields">${bookingFields.map(([label,value])=>`<div><dt>${safe(label)}</dt><dd>${copy(value)}${label==='예약 방법'?bookingLinks:''}</dd></div>`).join('')}</dl>`);
    const extra=known(language)?`<dl class="event-visitor-extra-fields"><div><dt>언어 지원</dt><dd>${copy(language)}</dd></div></dl>`:'';
    groups.international=[`<div class="event-visitor-groups">${booking}${group('결제 수단',paymentHtml(),'event-visitor-payment')}${group('택스 리펀',taxRefundHtml(taxField?.value??event?.taxFree,taxField?.note))}</div>${extra?commonConditions('방문 전 추가 확인',extra):''}`];
    const contactFields=(review?.sections?.trust||[]).flatMap(block=>block.fields||[]);
    const publishedContacts=contactFields.length?contactFields:contactRows.map(([label,value])=>({label,value}));
    const phoneIcon='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="M7 3H4a1 1 0 0 0-1 1c0 9.4 7.6 17 17 17a1 1 0 0 0 1-1v-3l-5-2-2 2a14 14 0 0 1-7-7l2-2-2-5Z"/></svg>';
    const socialIcon='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r=".8" fill="currentColor" stroke="none"/></svg>';
    const instagramAccount=url=>url?.match(/^https?:\/\/(?:www\.)?instagram\.com\/([a-z0-9._]+)(?:[/?#]|$)/i)?.[1];
    const isInstagram=url=>{
      const account=instagramAccount(url);
      return Boolean(account&&!/^(?:p|reel|reels|stories|explore|accounts)$/i.test(account));
    };
    const hasSocial=publishedContacts.some(field=>{
      const url=webUrl(field.url)||webUrl(field.value);
      return url&&(field.kind==='social'||isInstagram(url));
    });
    const instagramPlaceholder=hasSocial?'':`<div class="event-contact-item"><div class="event-contact-action">${socialIcon}<span class="event-contact-action-copy"><strong>${safe('공식 Instagram')}</strong><span>${safe('미확인')}</span></span></div></div>`;
    const contactButtons=publishedContacts.map(field=>{
      const raw=String(field.value||''),url=webUrl(field.url)||webUrl(raw),number=raw.match(/(?:(?:050\d|0\d{1,2})-\d{3,4}-\d{4}|\d{4}-\d{4})/)?.[0];
      if(!url&&!number&&!known(field.value)&&/SNS|인스타그램|Instagram/i.test(field.label))return '';
      if(!url&&!number)return `<div class="event-contact-other">${contactFieldsHtml([field])}</div>`;
      const instagram=isInstagram(url),label=url?(instagram&&field.kind!=='social'?'공식 Instagram':field.label):(field.label==='문의 전화'?phoneLabel:field.label);
      const detail=instagram?('@'+instagramAccount(url)):url?(raw.startsWith('http')?'':raw):number;
      return `<div class="event-contact-item"><a class="event-contact-action" href="${url||'tel:'+safe(number)}"${url?' target="_blank" rel="noopener noreferrer"':''}>${url?socialIcon:phoneIcon}<span class="event-contact-action-copy"><strong>${safe(label)}</strong>${detail?`<span>${copy(detail)}</span>`:''}</span><span class="event-contact-action-arrow" aria-hidden="true">↗</span></a></div>`;
    }).join('');
    groups.trust=[`<div class="event-contact-actions">${instagramPlaceholder}${contactButtons}</div>`];
    groups.programDetails=usesOperationsTemplate
      ? [numberedList([...event.operationDetails.map(({title,content,images=[]})=>{
          const paragraphs=(content||[]).filter(known).map(text=>p(text)).join('');
          if(!paragraphs)return '';
          const photos=images
            .filter(image=>/^assets\/[^\s<>"]+$/.test(image.src)&&known(image.alt)&&
              Number.isInteger(image.width)&&image.width>0&&Number.isInteger(image.height)&&image.height>0)
            .map(image=>`<img src="${safe(imageUrl(image.src))}" alt="${safe(image.alt)}" width="${image.width}" height="${image.height}" loading="lazy" decoding="async">`);
          const gallery=photos.length?`<div class="event-operation-gallery">${photos.join('')}</div>`:'';
          return `<article class="event-operation-group"><h4>${safe(title)}</h4>${paragraphs}${gallery}</article>`;
        }),visitCheckpoints]),...operationAlerts]
      : groups.content;
    const overviewSource=event?.overview??[
      {title:'이벤트 소개',text:known(event?.description)?event.description:title},
      {title:'판매 제품 라인업',names:groups.products.some(Boolean)?productNames:[]},
      {title:'구매·방문 혜택',names:benefitNames.length?benefitNames:[event?.benefit]}
    ];
    const overviewItems=(Array.isArray(overviewSource)?overviewSource:[{text:overviewSource}]).map(entry=>({
      title:entry.title,
      body:known(entry.text)?copy(entry.text):[...new Set((entry.names||[]).filter(known))].slice(0,3).map(name=>`<span class="event-summary-value">${copy(name)}</span>`).join('')
    })).filter(entry=>entry.body);
    groups.content=[numberedList(overviewItems.map(entry=>`<div>${entry.title?`<h4>${safe(entry.title)}</h4>`:''}<p>${entry.body}</p></div>`))];
    const sectionTitles={
      content:'어떤 이벤트인가요?',products:'판매 제품 라인업',benefits:'구매·방문 혜택',
      visit:'방문 요약',programDetails:'운영 상세',international:'해외 방문객 안내',trust:'문의·공식 채널'
    };
    const sectionOrder=['intro','content','products','benefits','visit','alerts','programDetails','international','trust'];
    const body=sectionOrder.map(key=>{
      const content=groups[key].join('');
      if(key==='intro')return `<header data-flow-section="intro">${content}</header>`;
      if(!normalize(content))return '';
      const title=sectionTitles[key];
      let heading=key==='alerts'?'':animatedHeading(title);
      if(key==='visit')heading=`<div class="event-flow-section-heading">${heading}${addressCopy}</div>`;
      return `<section class="event-info-section event-flow-section" data-flow-section="${key}">${heading}${content}</section>`;
    }).join('');
    if(event?.hideFooterActions)return detailShell(body,'');
    const destination=validCoordinates(item)?`${item.lat},${item.lng}`
      :reviewedField('location','주소')||postalAddress;
    const directionsUrl=known(destination)?webUrl('https://www.google.com/maps/dir/?api=1&destination='+(validCoordinates(item)?destination:encodeURIComponent(destination))):'';
    const footerAction=(className,label,url)=>url
      ? `<a class="${className}" href="${url}" target="_blank" rel="noopener noreferrer">${safe(label)} ↗</a>`
      : `<button class="${className}" type="button" disabled>${safe(label)}</button>`;
    return detailShell(body,footerAction('event-directions',t[10],directionsUrl)+footerAction('event-official','공식 이벤트 안내',official));
  };
  const detailShell=(body,actions)=>`<div class="event-detail-overlay"><section class="event-detail-dialog event-flow-v3" role="dialog" aria-modal="true" aria-labelledby="eventDetailTitle" tabindex="-1"><button class="event-detail-close" data-event-detail-close aria-label="닫기">×</button><div class="event-detail-scroll"><div class="event-detail-content">${body}</div></div>${actions?`<footer class="event-detail-actions">${actions}</footer>`:''}<span class="event-detail-feedback" role="status"></span></section></div>`;
  const sightRecommendationItem=text=>{
    const [title,description]=text.split(/\s+[—–]\s+([\s\S]+)/);
    return `<div class="event-sight-recommendation-copy" translate="no">
      <h5>${safe(title)}</h5>
      ${description?`<p>${safe(description)}</p>`:''}
    </div>`;
  };
  const sightRecommendations=place=>[
    ['볼거리·즐길 거리',place.highlights],
    ['이런 분께 추천해요',place.bestFor]
  ].filter(([,items])=>items?.length).map(([label,items])=>`
    <div class="event-sight-recommendation">
      <h4>${safe(label)}</h4>
      ${numberedList(items.slice(0,3).map(sightRecommendationItem))}
    </div>`).join('');
  const buildPlace=(raw,{selected=false}={})=>{
    const webUrl=value=>typeof value==='string'&&/^https?:\/\/[^\s]+$/i.test(value)?value:'';
    const place=window.BUSAN_TOURISM_I18N?.display(raw)||raw,food=place.kind==='food',kind=food?'맛집':'관광지',info=place.visitInfo||{};
    const value=text=>text?safe(text):'<span class="event-unknown">확인 전</span>';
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
      const descriptionHtml=sightLines(description).length?`<p translate="no">${safe(description)}</p>`:'';
      const recommendations=food?'':sightRecommendations(place);
      const recommendationSection=food?'':`<section class="event-info-section event-flow-section" data-flow-section="recommendations" ${recommendations?'':'hidden'}>
            ${animatedHeading('어떤 관광지인가요?')}
            <div class="event-sight-recommendations" data-sight-recommendations>${recommendations}</div>
          </section>`;
      const introduction=descriptionHtml
        ? `<section class="event-info-section event-flow-section" data-flow-section="content">${animatedHeading(food?'맛집 소개':'관광지 소개')}${descriptionHtml}</section>`
        : '';
      const fields=food?[['주소',place.address],['운영시간',foodHours?'등록된 요일별 운영시간':place.hours||info.usetime],['쉬는 날',restDay],['대표 메뉴',place.menu],['주차',info.parking],['문의',place.phone||info.infocenter]]:[['주소',place.address],['운영시간',info.usetime||place.hours],['쉬는날',info.restdate],['입장료',info.admission],['체험 활동',info.expguide||info.experience||info.experienceGuide],['주차',info.parking],['추천 체류',place.visitDuration],['문의',place.phone||info.infocenter]];
      const checkpoints=`<section class="event-info-section event-flow-section event-sight-checkpoints" data-flow-section="visit">${animatedHeading('방문 요약')}<dl class="event-place-kv">${fields.map(([label,text])=>[label,sightLines(text)]).filter(([,lines])=>lines.length).map(([label,lines])=>`<div><dt>${safe(label)}</dt><dd>${label==='운영시간'?(foodHours||sightHours(lines)):lines.map(line=>`<span class="event-sight-value-line">${safe(sentenceLines(line))}</span>`).join('')}</dd></div>`).join('')}</dl></section>`;
      const map=validCoordinates(place)?`<section class="event-info-section event-flow-section event-sight-map" data-flow-section="location"><div id="eventVenueMap" class="event-venue-map" role="region" aria-label="${safe(place.name)} 위치 지도"></div></section>`:'';
      const directions=validCoordinates(place)?'https://www.google.com/maps/dir/?api=1&destination='+place.lat+','+place.lng:mapUrl;
      return detailShell(intro+recommendationSection+introduction+checkpoints+map,`<a class="event-directions" href="${safe(directions)}" target="_blank" rel="noopener noreferrer">길찾기 ↗</a><button type="button" class="event-official" data-place-plan-add ${selected?'disabled':''}>${selected?'✓ 플랜에 추가됨':'플랜에 추가하기'}</button>`);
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
  window.BUSAN_OPEN_PLACE_DETAIL=(place,options={})=>{
    if(!place)return;
    openDetail(place,buildPlace(place,options));
    placePlanAction=options.onAdd||null;
    const recommendations=document.querySelector('#modal [data-sight-recommendations]');
    const tourism=window.BUSAN_TOURISM_I18N;
    if(!tourism||!recommendations||recommendations.children.length===2)return;
    // Older saved plans can open before the translation request finishes.
    tourism.load('sights')?.then(()=>{
      if(!recommendations.isConnected)return;
      const html=sightRecommendations(tourism.display(place));
      if(!html)return;
      recommendations.innerHTML=html;
      recommendations.parentElement.hidden=false;
    });
  };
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
