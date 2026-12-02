const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const base=__dirname+'/../../busan-drop/',source=fs.readFileSync(base+'integration/login.js','utf8');
function setup({restoredUser=null,pathname='/busandrop/login',language='ko',completeCallback=async()=>({id:'member'})}={}){const handlers={},modal={innerHTML:''},status={textContent:''},focus={count:0},close={focus(){focus.count++}};const c={signup:()=>'',head:()=>'<header><div class="wordmark animated-wordmark"><span class="wordmark-original">BUSAN DROP<em>↘</em></span><span class="wordmark-fill">BUSAN DROP<em>↘</em></span></div><div class="head-actions"></div></header>',esc:s=>String(s).replaceAll('<','&lt;'),specs:{},state:{screen:'login',language},render(){},nav(screen){c.state.screen=screen;},toast(){},setInterval(){},document:{addEventListener:(type,fn)=>handlers[type]=fn,querySelectorAll:()=>[],querySelector:s=>s==='#modal'?modal:s==='.bd-auth-status'?status:s==='[data-bd-legal-close]'?close:null},window:{location:{pathname},addEventListener(){},BUSAN_AUTH:{nicknameValue:value=>{if(!value||value.trim().length<2||value.trim().length>20)throw Error("invalid nickname");return value.trim();},completeCallback,ready:async()=>true,getUser:()=>restoredUser,startOAuth:async()=>{throw Object.assign(new Error('not-configured'),{code:'auth/not-configured'});}}}};vm.runInNewContext(fs.readFileSync(base+'data/legal-documents.js','utf8'),c);vm.runInNewContext(fs.readFileSync(base+'data/legal-privacy-locales.js','utf8'),c);vm.runInNewContext(fs.readFileSync(base+'data/legal-terms-locales.js','utf8'),c);vm.runInNewContext(source,c);const click=(selector,dataset={})=>handlers.click({target:{closest:s=>s===selector?{dataset,focus(){focus.count++}}:null,classList:{contains:()=>false}}});return {c,modal,status,focus,click,submit:form=>handlers.submit({target:{closest:selector=>selector==='[data-bd-account-form]'?form:null},preventDefault(){}})};}
test('ported login uses home wordmark, requested headline, blank backdrop, social providers, account login, bottom signup and guest route',()=>{const h=setup(),html=h.c.signup();assert.match(html,/모든 부산 쇼핑 정보는 부산드랍에서./);assert.match(html,/wordmark-original/);assert.match(html,/BUSAN DROP<em>↘/);assert.match(html,/bd-login-blank/);assert.doesNotMatch(html,/<img|ZEN WAY|signupForm|password/);assert.match(html,/data-bd-provider="google"/);assert.match(html,/data-bd-provider="apple"/);assert.match(html,/계정으로 로그인/);assert.match(html,/data-bd-register/);assert.ok(html.indexOf('data-bd-register')>html.indexOf('data-bd-account-open'));assert.doesNotMatch(html,/이메일로 계속하기|인증코드 받기/);assert.match(html,/data-nav="home"/);assert.match(html,/data-bd-document="privacy"/);assert.match(html,/data-bd-document="terms"/);});
test('provider clicks start the auth adapter and show an honest configuration error when unavailable',async()=>{const h=setup();h.click('[data-bd-provider]',{bdProvider:'google'});await new Promise(resolve=>setImmediate(resolve));assert.match(h.status.textContent,/현재 사용할 수 없어요/);assert.doesNotMatch(source,/completeAuthDemo|state.joined\s*=|localStorage/);assert.match(source,/BUSAN_AUTH.startOAuth/);assert.match(source,/BUSAN_AUTH.signInAccount/);assert.match(source,/BUSAN_AUTH.registerAccount/);});
test('privacy and terms open full readable draft documents and close restores focus',()=>{const h=setup();h.click('[data-bd-document]',{bdDocument:'privacy'});assert.match(h.modal.innerHTML,/aria-modal="true"/);assert.match(h.modal.innerHTML,/검토용 초안/);assert.match(h.modal.innerHTML,/GPS로 검증하거나 이동 이력을 기록하는 기능이 아닙니다/);assert.match(h.modal.innerHTML,/lang="ko" translate="no"/);h.click('[data-bd-document]',{bdDocument:'terms'});assert.match(h.modal.innerHTML,/방문 완료는 이용자의 수동 기록/);h.click('[data-bd-legal-close]');assert.equal(h.modal.innerHTML,'');assert.ok(h.focus.count>=3);});
test('login styles preserve source dimensions while replacing photography with white and readable dark controls',()=>{const css=fs.readFileSync(base+'integration/login.css','utf8');assert.match(css,/padding-top:160px/);assert.match(css,/bd-login-blank\{[^}]*background:#fff/);assert.match(css,/min-height:50px/);assert.match(css,/border-radius:0/);assert.doesNotMatch(css,/url\(/);const index=fs.readFileSync(base+'index.html','utf8');assert.ok(index.indexOf('data/legal-documents.js')<index.indexOf('integration/login.js'));assert.ok(index.indexOf('app.js?')<index.indexOf('integration/login.js'));});
test('all five UI languages support login controls while draft legal copy stays explicitly Korean',()=>{const dictionary=JSON.parse(fs.readFileSync(base+'data/i18n-overrides.json','utf8'));for(const text of ['모든 부산 쇼핑 정보는 부산드랍에서.','Google로 계속하기','Apple로 계속하기','계정으로 로그인','개인정보처리방침','이용약관','회원가입','비밀번호 확인'])for(const lang of ['en','ja','zh-CN','zh-TW'])assert.ok(dictionary[text][lang]);});

function form(values){values={nickname:'부산여행자',...values};return {reportValidity:()=>true,querySelector:selector=>({value:values[selector.match(/name="(.*?)"/)[1]]||''}),querySelectorAll:()=>[]};}
test('account login opens username and password form and goes home after verified login',async()=>{
 const h=setup(),calls=[];h.click('[data-bd-account-open]');assert.match(h.c.signup(),/autocomplete="current-password"/);assert.doesNotMatch(h.c.signup(),/name="code"|비밀번호 확인/);h.c.window.BUSAN_AUTH.signInAccount=async(email,password)=>calls.push([email,password]);await h.submit(form({username:'member@example.com',password:' password123 '}));assert.deepEqual(calls,[['member@example.com',' password123 ']]);assert.equal(h.c.state.screen,'home');
});
test('registration validates password confirmation before creating an account and goes home on success',async()=>{
 const h=setup(),calls=[];h.click('[data-bd-register]');assert.match(h.c.signup(),/회원가입/);assert.match(h.c.signup(),/name="passwordConfirm"/);assert.match(h.c.signup(),/autocomplete="new-password"/);h.c.window.BUSAN_AUTH.registerAccount=async(email,password,nickname)=>{calls.push([email,password,nickname]);return {signedIn:true};};
 await h.submit(form({username:'new_member',password:'password123',passwordConfirm:'different'}));assert.equal(calls.length,0);assert.match(h.status.textContent,/일치하지/);await h.submit(form({username:'new_member',password:'short',passwordConfirm:'short'}));assert.equal(calls.length,0);assert.match(h.status.textContent,/8자/);
 await h.submit(form({username:'new_member',password:'password123',passwordConfirm:'password123'}));assert.deepEqual(calls,[['new_member','password123','부산여행자']]);assert.equal(h.c.state.screen,'home');
});
test('pending signup and wrong passwords stay on the form without claiming a signed-in account',async()=>{
 const h=setup();h.click('[data-bd-register]');h.c.window.BUSAN_AUTH.registerAccount=async()=>({signedIn:false,confirmationRequired:true});await h.submit(form({username:'new_member',password:'password123',passwordConfirm:'password123'}));assert.equal(h.c.state.screen,'login');assert.match(h.status.textContent,/계정 생성/);
 h.click('[data-bd-account-open]');h.c.window.BUSAN_AUTH.signInAccount=async()=>{throw {code:'invalid_credentials'};};await h.submit(form({username:'member@example.com',password:'wrong'}));assert.equal(h.c.state.screen,'login');assert.match(h.status.textContent,/아이디 또는 비밀번호/);
});
test('password values are cleared after a failed submission and are never copied into rendered markup',async()=>{
 const h=setup();h.click('[data-bd-account-open]');h.c.window.BUSAN_AUTH.signInAccount=async()=>{throw Error('failed');};const secret={value:'private-password'},f=form({username:'member@example.com'});const original=f.querySelector;f.querySelector=selector=>selector==='[name="password"]'?secret:original(selector);f.querySelectorAll=selector=>selector==='input[type="password"]'?[secret]:[];await h.submit(f);assert.equal(secret.value,'');assert.doesNotMatch(h.c.signup(),/private-password/);
});

test('a verified restored session bypasses login while a guest remains on login',async()=>{const member=setup({restoredUser:{id:'member'}});await new Promise(r=>setImmediate(r));assert.equal(member.c.state.screen,'home');const guest=setup();await new Promise(r=>setImmediate(r));assert.equal(guest.c.state.screen,'login');});


test('web OAuth callback goes home after success and stays on login after failure',async()=>{
 const success=setup({pathname:'/busandrop/auth/callback'});await new Promise(r=>setImmediate(r));assert.equal(success.c.state.screen,'home');
 const failure=setup({pathname:'/busandrop/auth/callback',completeCallback:async()=>{throw Error('verification failed');}});await new Promise(r=>setImmediate(r));assert.equal(failure.c.state.screen,'login');
});

test('username signup has no email input and rejects invalid IDs before signup',async()=>{
 const h=setup();h.click('[data-bd-register]');const html=h.c.signup();assert.match(html,/name="username" type="text"/);assert.match(html,/영문·숫자·밑줄/);assert.doesNotMatch(html,/type="email"|name="email"/);let calls=0;h.c.window.BUSAN_AUTH.registerAccount=async()=>{calls++;return {signedIn:true};};await h.submit(form({username:'new@example.com',password:'password123',passwordConfirm:'password123'}));assert.equal(calls,0);assert.match(h.status.textContent,/아이디는/);
});

test('login resumes the selected guest plan after account hydration, even after an earlier guest claim',async()=>{const h=setup({restoredUser:{id:'member'}}),plan={id:'guest-selected',title:'My trip',progress:{done:['stop']}},store=new Map([['busan-login-save-plan',JSON.stringify(plan)]]),saved=[],opened=[];let hydrate;const ready=new Promise(r=>hydrate=r);h.c.sessionStorage={getItem:k=>store.get(k),removeItem:k=>store.delete(k)};h.c.window.BUSAN_ACCOUNT_STORE={ready:()=>ready,status:()=>({loading:false,failed:false})};h.c.window.BUSAN_MY_LIBRARY={get:()=>({plans:[]}),savePlan:p=>saved.push(p),showSaved:id=>{opened.push(id);h.c.state.screen='profile';}};await new Promise(r=>setImmediate(r));assert.equal(saved.length,0);hydrate();await new Promise(r=>setImmediate(r));assert.equal(saved[0].id,plan.id);assert.equal(JSON.stringify(saved[0].progress.done),'["stop"]');assert.deepEqual(opened,[plan.id]);assert.equal(store.has('busan-login-save-plan'),false);});

test('privacy opens complete language-specific documents without partial word replacement',()=>{
 const expected={ko:['개인정보처리방침','ko'],en:['Privacy Policy','en'],ja:['プライバシーポリシー','ja'],zh:['隐私政策','zh-Hans'],'zh-TW':['隱私權政策','zh-Hant']};
 for(const [language,[title,lang]] of Object.entries(expected)){
  const h=setup({language});h.click('[data-bd-document]',{bdDocument:'privacy'});
  assert.ok(h.modal.innerHTML.includes('<h1 id="bdLegalTitle">'+title+'</h1>'));
  assert.ok(h.modal.innerHTML.includes('lang="'+lang+'" translate="no"'));
  assert.equal((h.modal.innerHTML.match(/id="bd-legal-\d+"/g)||[]).length,10);
  if(language!=='ko')assert.doesNotMatch(h.modal.innerHTML.replaceAll('정민욱',''),/[가-힣]/);
  h.click('[data-bd-legal-close]');assert.equal(h.modal.innerHTML,'');
 }
});

test('terms opens a complete document in each selected language and returns between legal documents',()=>{
 const expected={ko:['이용약관','ko'],en:['Terms of Service','en'],ja:['利用規約','ja'],zh:['使用条款','zh-Hans'],'zh-TW':['使用條款','zh-Hant']};
 for(const [language,[title,lang]] of Object.entries(expected)){
  const h=setup({language});h.click('[data-bd-document]',{bdDocument:'terms'});
  assert.ok(h.modal.innerHTML.includes('<h1 id="bdLegalTitle">'+title+'</h1>'));
  assert.ok(h.modal.innerHTML.includes('lang="'+lang+'" translate="no"'));
  assert.equal((h.modal.innerHTML.match(/id="bd-legal-\d+"/g)||[]).length,11);
  if(language!=='ko')assert.doesNotMatch(h.modal.innerHTML.replaceAll('정민욱',''),/[가-힣]/);
  h.click('[data-bd-document]',{bdDocument:'privacy'});
  assert.equal((h.modal.innerHTML.match(/id="bd-legal-\d+"/g)||[]).length,10);
  h.click('[data-bd-document]',{bdDocument:'terms'});
  assert.equal((h.modal.innerHTML.match(/id="bd-legal-\d+"/g)||[]).length,11);
  h.click('[data-bd-legal-close]');assert.equal(h.modal.innerHTML,'');
 }
});
