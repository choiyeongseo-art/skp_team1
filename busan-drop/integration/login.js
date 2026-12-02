/* Layout and provider icons ported from ZEN WAY login; no ZEN WAY credentials or sessions are used. */
(()=>{
 const providerIcons=["<svg width=\"16\" height=\"16\" viewBox=\"0 0 24 24\" fill=\"none\" aria-hidden=\"true\">\n        <path d=\"M21.8 12.23c0-.76-.07-1.49-.2-2.2H12v4.17h5.49a4.7 4.7 0 0 1-2.03 3.08v2.56h3.29c1.93-1.78 3.05-4.41 3.05-7.61Z\" fill=\"#4285F4\" />\n        <path d=\"M12 22c2.76 0 5.08-.91 6.77-2.47l-3.29-2.56c-.91.61-2.07.97-3.48.97-2.67 0-4.93-1.8-5.74-4.22H2.86v2.64A10 10 0 0 0 12 22Z\" fill=\"#34A853\" />\n        <path d=\"M6.26 13.72A5.99 5.99 0 0 1 5.94 12c0-.6.11-1.18.32-1.72V7.64H2.86A10 10 0 0 0 2 12c0 1.61.39 3.13 1.09 4.36l3.17-2.64Z\" fill=\"#FFD628\" />\n        <path d=\"M12 6.06c1.5 0 2.84.52 3.89 1.53l2.92-2.92C17.08 3.06 14.76 2 12 2 8.09 2 4.72 4.24 2.86 7.64l3.4 2.64C7.07 7.86 9.33 6.06 12 6.06Z\" fill=\"#EA4335\" />\n      </svg>", "<svg width=\"16\" height=\"16\" viewBox=\"0 0 24 24\" fill=\"currentColor\" aria-hidden=\"true\">\n        <path d=\"M15.19 3.39c.82-.98 1.38-2.35 1.23-3.39-1.18.05-2.6.78-3.45 1.76-.76.87-1.42 2.26-1.24 3.58 1.31.1 2.64-.66 3.46-1.95Zm4.18 14.57c-.54 1.25-.8 1.81-1.5 2.94-.98 1.58-2.36 3.56-4.07 3.57-1.52.02-1.92-.99-3.98-.98-2.06.01-2.49 1-4.01.99-1.71-.02-3.02-1.8-4-3.37C-.92 17.2-.77 10.56 3.35 8.04c.98-.61 2.36-1.1 3.72-1.1 1.48 0 2.42 1.01 3.97 1.01 1.5 0 2.42-1.01 3.95-1.01 1.21 0 2.49.33 3.47.9-3.03 1.66-2.54 5.98.91 7.12Z\" />\n      </svg>", "<svg width=\"16\" height=\"16\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\">\n      <circle cx=\"12\" cy=\"8\" r=\"4\" />\n      <path d=\"M4 21v-2a8 8 0 0 1 16 0v2\" />\n    </svg>"];
 let legalReturnFocus=null,busy=false,identifier='',accountMode='providers';
 const callbackEntry=window.location.pathname==='/busandrop/auth/callback';
 const t=text=>typeof translateText==='function'?translateText(text):text;
 function tagline(){
  const lines={ko:['여행 중 모든 부산 이벤트 정보는','부산드랍에서'],en:['Find all Busan events during your trip','on BUSAN DROP.'],ja:['旅行中の釜山のイベント情報は、','BUSAN DROPで。'],zh:['旅行期间的釜山活动资讯，','尽在 BUSAN DROP。'],'zh-CN':['旅行期间的釜山活动资讯，','尽在 BUSAN DROP。'],'zh-TW':['旅行期間的釜山活動資訊，','盡在 BUSAN DROP。']};
  const text=lines[state.language]||lines.ko;
  return `<span class="bd-login-tagline" translate="no"><span>${esc(text[0])}</span><span class="bd-login-tagline-brand">${esc(text[1])}</span></span>`;
 }
 let destinationPromise=null;
 async function completeDestination(){
  if(destinationPromise)return destinationPromise;
  if(!callbackEntry&&state.screen!=='login')return;
  destinationPromise=(async()=>{
   await window.BUSAN_ACCOUNT_STORE?.ready();
   let plan=null;try{plan=JSON.parse(sessionStorage.getItem('busan-login-save-plan')||'null');}catch{}
   if(plan?.id&&window.BUSAN_AUTH.getUser()){
    const sync=window.BUSAN_ACCOUNT_STORE?.status();
    if(!sync||sync.loading||sync.failed){status('플랜을 저장하지 못했어요. 다시 시도해주세요.');return;}
    const current=window.BUSAN_MY_LIBRARY.get().plans.find(p=>p.id===plan.id);
    window.BUSAN_MY_LIBRARY.savePlan(current||plan);
    sessionStorage.removeItem('busan-login-save-plan');
    window.BUSAN_MY_LIBRARY.showSaved(plan.id);
   }else nav('home');
  })();try{await destinationPromise;}finally{destinationPromise=null;}
 }
 function status(text){const node=document.querySelector('.bd-auth-status');if(node)node.textContent=t(text);}
 function accountForm(){const registering=accountMode==='register';return `<form class="bd-email-form bd-account-form" data-bd-account-form><label for="bdAuthUsername">아이디</label><input id="bdAuthUsername" name="username" type="text" autocomplete="username" autocapitalize="none" spellcheck="false" ${registering?'minlength="4" maxlength="20" pattern="[A-Za-z0-9_]{4,20}" aria-describedby="bdUsernameHelp"':'maxlength="254"'} value="${esc(identifier)}" required>${registering?'<p id="bdUsernameHelp" class="bd-password-help">영문·숫자·밑줄(_) 4~20자, 대소문자는 구분하지 않아요.</p>':'<p class="bd-password-help">기존 이메일 계정도 로그인할 수 있어요.</p>'}${registering?'<label for="bdAuthNickname">닉네임</label><input id="bdAuthNickname" name="nickname" type="text" autocomplete="nickname" minlength="2" maxlength="40" required placeholder="2~20자">':''}<label for="bdAuthPassword">비밀번호</label><input id="bdAuthPassword" name="password" type="password" autocomplete="${registering?'new-password':'current-password'}" ${registering?'minlength="8"':''} required>${registering?'<p class="bd-password-help">비밀번호는 8자 이상 입력해 주세요.</p><label for="bdAuthPasswordConfirm">비밀번호 확인</label><input id="bdAuthPasswordConfirm" name="passwordConfirm" type="password" autocomplete="new-password" minlength="8" required>':''}<button type="submit" class="bd-auth-button bd-account-submit" ${busy?'disabled':''}>${registering?'가입하고 시작하기':'로그인'}</button></form>`;}
 const logo=()=>head().match(/<div class="wordmark[\s\S]*?<\/div>/)?.[0]||'<span translate="no">BUSAN DROP ↘</span>';
 signup=()=>`<section class="bd-login ${accountMode==='providers'?'':'bd-account-mode'}" aria-label="${accountMode==='register'?'회원가입':'로그인'}"><div class="bd-login-blank" aria-hidden="true"></div><div class="bd-login-content">${accountMode!=='providers'?'<button class="bd-auth-back" data-bd-auth-back>← 로그인 방법 선택</button>':''}<h1 class="bd-login-logo">${logo()}</h1><p class="bd-login-title">${accountMode==='providers'?tagline():accountMode==='register'?'회원가입':'계정으로 로그인'}</p>${accountMode==='providers'?`<div class="bd-login-providers"><button class="bd-auth-button" data-bd-provider="google" ${busy?'disabled':''}>${providerIcons[0]}<span>Google로 계속하기</span></button><button class="bd-auth-button" data-bd-provider="apple" ${busy?'disabled':''}>${providerIcons[1]}<span>Apple로 계속하기</span></button><button class="bd-auth-button" data-bd-account-open>${providerIcons[2]}<span>계정으로 로그인</span></button></div>`:accountForm()}<p class="bd-auth-status" role="status" aria-live="polite"></p>${accountMode==='register'?'<p class="bd-account-switch">이미 계정이 있나요? <button data-bd-account-open>로그인</button></p>':'<p class="bd-account-switch">아직 계정이 없나요? <button data-bd-register>회원가입</button></p>'}<div class="bd-login-divider"></div><button class="bd-login-guest" data-nav="home"><span>먼저 둘러보기</span><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg></button><nav class="bd-login-legal" aria-label="서비스 문서"><button data-bd-document="privacy">개인정보처리방침</button><button data-bd-document="terms">이용약관</button></nav></div></section>`;
 specs.login=['계정으로 로그인 / 회원가입','Google·Apple 또는 아이디·비밀번호로 로그인합니다.',['브랜드|홈과 같은 BUSAN DROP ↘|배경 이미지는 빈 흰색 영역','로그인|Google · Apple · 계정|전용 Supabase 인증 · 아이디와 비밀번호','회원가입|하단 회원가입 버튼|아이디 · 비밀번호 · 비밀번호 확인']];
 function switchMode(mode){if(busy)return;const field=document.querySelector('#bdAuthUsername');if(field)identifier=field.value.trim();accountMode=mode;render();document.querySelector('#bdAuthUsername')?.focus();}
 function closeLegal(){document.querySelector('#modal').innerHTML='';
  const consentPanel=legalReturnFocus?.closest?.('[data-analytics-consent-panel]');
  if(consentPanel)consentPanel.hidden=false;
  legalReturnFocus?.focus?.();
  legalReturnFocus=null;}
 function openLegal(type,trigger){
  const translations={privacy:window.BUSAN_PRIVACY_LOCALES,terms:window.BUSAN_TERMS_LOCALES}[type];
  const localized=translations?.[state.language]||translations?.ko;
  const doc=localized||window.BUSAN_LEGAL_DOCUMENTS?.[type];
  if(!doc)return;
  if(trigger&&!legalReturnFocus)legalReturnFocus=trigger;
  const ui=localized?.ui||{
   lang:'ko',close:'← 닫기',updated:'검토용 초안 · 최종 수정',
   contents:'목차',privacy:'개인정보처리방침',terms:'이용약관'
  };
  const blocks=doc.sections.map(([title,paragraphs],i)=>`
   <section id="bd-legal-${i}">
    <h2>${esc(title)}</h2>
    ${paragraphs.map(p=>`<p>${esc(p)}</p>`).join('')}
   </section>`).join('');
  const languageAttributes=localized?` lang="${ui.lang}" translate="no"`:'';
  document.querySelector('#modal').innerHTML=`
   <div class="bd-legal-overlay">
    <section class="bd-legal-sheet" role="dialog" aria-modal="true" aria-labelledby="bdLegalTitle"${languageAttributes}>
     <header class="bd-legal-toolbar">
      <button class="bd-legal-back" data-bd-legal-close>${esc(ui.close.replace(/^[←‹<]\s*/,''))}</button>
     </header>
     <div class="bd-legal-content">
     <h1 id="bdLegalTitle">${esc(doc.title)}</h1>
     <aside role="note">${esc(ui.updated)} ${esc(doc.updatedAt||'2026-11-13')}<br>${esc(doc.note)}</aside>
     <details class="bd-legal-toc">
      <summary>${esc(ui.contents)}</summary>
      <nav>${doc.sections.map(([title],i)=>`<a href="#bd-legal-${i}">${esc(title)}</a>`).join('')}</nav>
     </details>
     ${blocks}
     <nav class="bd-legal-footer">
      <button data-bd-document="privacy">${esc(ui.privacy)}</button>
      <button data-bd-document="terms">${esc(ui.terms)}</button>
     </nav>
     </div>
    </section>
   </div>`;
  const consentPanel=legalReturnFocus?.closest?.('[data-analytics-consent-panel]');
  if(consentPanel)consentPanel.hidden=true;
  document.querySelector('[data-bd-legal-close]')?.focus();
 }
 document.addEventListener('click',e=>{const doc=e.target.closest('[data-bd-document]');if(doc){openLegal(doc.dataset.bdDocument,doc);return;}if(e.target.closest('[data-bd-legal-close]')||e.target.classList?.contains('bd-legal-overlay')){closeLegal();return;}const provider=e.target.closest('[data-bd-provider]');if(provider){if(busy)return;busy=true;document.querySelectorAll('[data-bd-provider]').forEach(node=>node.disabled=true);status('로그인 화면으로 이동하고 있어요.');window.BUSAN_AUTH.startOAuth(provider.dataset.bdProvider).catch(err=>{status(authError(err,'oauth'));}).finally(()=>{busy=false;document.querySelectorAll('[data-bd-provider]').forEach(node=>node.disabled=false);});return;}if(e.target.closest('[data-bd-account-open]')){switchMode('login');return;}if(e.target.closest('[data-bd-register]')){switchMode('register');return;}if(e.target.closest('[data-bd-auth-back]')){switchMode('providers');return;}if(e.target.closest('[data-bd-signout]')){if(busy)return;busy=true;window.BUSAN_AUTH.signOut().then(()=>{identifier='';accountMode='providers';nav('login');toast('로그아웃했어요.');}).catch(()=>toast('로그아웃하지 못했어요. 다시 시도해주세요.')).finally(()=>{busy=false;});}});
 function authError(err,stage){window.BUSAN_ANALYTICS?.track('login_failed',{source:stage==='oauth'?'oauth':'email',error_code:err?.status===429?'rate_limited':'authentication_failed'});if(err?.code==='auth/not-configured'||err?.code==='auth/provider-disabled')return '이 로그인 방식은 현재 사용할 수 없어요. 설정 완료 후 다시 시도해주세요.';if(err?.status===429||err?.code==='over_email_send_rate_limit')return '요청이 많아요. 잠시 후 다시 시도해주세요.';if(err?.code==='auth/invalid-username')return '아이디는 영문·숫자·밑줄(_) 4~20자로 입력해 주세요.';if(err?.code==='auth/account-signup-unavailable')return '계정 생성을 완료하지 못했어요. 잠시 후 다시 시도해 주세요.';if(err?.code==='user_already_exists')return '이미 사용 중인 아이디예요. 다른 아이디를 입력해 주세요.';if(err?.code==='weak_password'||err?.code==='auth/weak-password')return '비밀번호는 8자 이상으로 입력하고 문자와 숫자를 조합해 주세요.';if(err?.code==='email_not_confirmed')return '이메일 확인이 필요한 계정이에요. 가입 안내 메일을 확인해 주세요.';return stage==='register'?'회원가입을 완료하지 못했어요. 입력한 정보를 확인하고 다시 시도해 주세요.':stage==='password'?'아이디 또는 비밀번호를 확인해 주세요.':'로그인을 완료하지 못했어요. 다시 시도해주세요.';}
 document.addEventListener('submit',async e=>{
  const form=e.target.closest('[data-bd-account-form]');if(!form)return;e.preventDefault();if(busy||!form.reportValidity())return;
  const registering=accountMode==='register',password=form.querySelector('[name="password"]').value;
  identifier=form.querySelector('[name="username"]').value.trim();
  if(registering&&!/^[A-Za-z0-9_]{4,20}$/.test(identifier)){status('아이디는 영문·숫자·밑줄(_) 4~20자로 입력해 주세요.');return;}
  if(registering&&password.length<8){status('비밀번호는 8자 이상 입력해 주세요.');return;}
  if(registering&&password!==form.querySelector('[name="passwordConfirm"]').value){status('비밀번호가 일치하지 않아요.');return;}
  let nickname='';
  if(registering){
   try{nickname=window.BUSAN_AUTH.nicknameValue(form.querySelector('[name="nickname"]').value);}
   catch{status('닉네임은 2~20자로 입력해 주세요.');return;}
  }
  busy=true;form.querySelectorAll('button,input').forEach(node=>node.disabled=true);document.querySelectorAll('[data-bd-auth-back],[data-bd-register],[data-bd-account-open]').forEach(node=>node.disabled=true);status(registering?'계정을 만들고 있어요.':'로그인하고 있어요.');
  try{
   window.BUSAN_ANALYTICS?.loginStart('email');
   if(registering){const result=await window.BUSAN_AUTH.registerAccount(identifier,password,nickname);if(!result.signedIn)throw {code:'auth/account-signup-unavailable'};}
   else await window.BUSAN_AUTH.signInAccount(identifier,password);
   identifier='';accountMode='providers';await completeDestination();toast(registering?'회원가입이 완료됐어요.':'로그인됐어요.');
  }catch(err){status(authError(err,registering?'register':'password'));}
  finally{busy=false;form.querySelectorAll('button,input').forEach(node=>node.disabled=false);form.querySelectorAll('input[type="password"]').forEach(node=>node.value='');document.querySelectorAll('[data-bd-auth-back],[data-bd-register],[data-bd-account-open]').forEach(node=>node.disabled=false);}
 });
 window.addEventListener('busan-auth-updated',()=>{if(['profile','saved'].includes(state.screen))render();if(!callbackEntry&&state.screen==='login'&&window.BUSAN_AUTH.getUser())completeDestination();});
 window.BUSAN_AUTH.ready().then(()=>{if(!callbackEntry&&state.screen==='login'&&window.BUSAN_AUTH.getUser())completeDestination();});
 if(callbackEntry){window.BUSAN_AUTH.completeCallback().then(()=>completeDestination()).catch(err=>{state.screen='login';render();status(authError(err,'oauth'));});}

 document.addEventListener('keydown',e=>{const dialog=document.querySelector('.bd-legal-sheet');if(!dialog)return;if(e.key==='Escape'){e.preventDefault();closeLegal();return;}if(e.key==='Tab'){const nodes=Array.from(dialog.querySelectorAll('button,a[href],summary')).filter(node=>node.getClientRects().length),first=nodes[0],last=nodes[nodes.length-1];if(e.shiftKey&&document.activeElement===first){e.preventDefault();last?.focus();}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first?.focus();}}});
})();
