/* Structured, source-backed payment availability. Missing evidence is never rejection. */
(()=>{
 const methods=[['foreignCard','해외 발급 카드'],['cash','현금'],['alipay','알리페이'],['wechatPay','위챗페이']];
 const statuses={available:'가능',unavailable:'불가능',unknown:'미확인'};
 const normalize=record=>{
  const fields={};
  for(const [key] of methods){
   const supplied=record.paymentMethods?.[key];
   fields[key]={status:Object.hasOwn(statuses,supplied?.status)?supplied.status:'unknown',evidence:supplied?.evidence||null};
  }
  // This exact existing statement confirms cash only, not foreign cards or wallets.
  if(!record.paymentMethods?.cash&&record.payment==='현금·신용카드 가능 · 해외 발급 카드와 간편결제는 현장 확인')fields.cash={status:'available',evidence:record.payment};
  record.paymentMethods=fields;
 };
 for(const event of Object.values(window.BUSAN_EVENT_DETAILS||{}))normalize(event);
 for(const venue of window.BUSAN_STORE_LOCATIONS||[])if(venue.eventOverrides)normalize(venue.eventOverrides);
 window.BUSAN_EVENT_PAYMENT_METHODS={methods,statuses};
})();
