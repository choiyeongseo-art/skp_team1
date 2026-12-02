/* Nicknames are stored on the authenticated Supabase user. */
(() => {
 let owner=null,trigger=null,busy=false;
 const t=text=>typeof translateText==='function'?translateText(text):text;
 const dialog=()=>document.querySelector('[data-profile-dialog]');
 function close(){
  if(busy)return;
  const panel=dialog();
  if(!panel)return;
  panel.closest('.profile-edit-overlay').remove();
  owner=null;
  trigger?.focus?.();
  trigger=null;
 }
 function open(button){
  if(busy)return;
  if(!window.BUSAN_AUTH?.getUser()){nav('login');return;}
  owner=window.BUSAN_AUTH.getUser().id;
  trigger=button;
  const name=window.BUSAN_AUTH.getNickname();
  document.querySelector('#modal').innerHTML=`
   <div class="overlay profile-edit-overlay">
    <section class="sheet profile-edit-sheet" data-profile-dialog role="dialog" aria-modal="true" aria-labelledby="profileEditTitle">
     <button type="button" class="secondary profile-edit-close" data-profile-close>${t('닫기')}</button>
     <h3 id="profileEditTitle">${t('프로필 수정')}</h3>
     <form data-profile-form>
      <label for="profileNickname">${t('닉네임')}</label>
      <input id="profileNickname" name="nickname" value="${esc(name)}" type="text" autocomplete="nickname" minlength="2" maxlength="40" required aria-describedby="profileNicknameHelp" translate="no">
      <p id="profileNicknameHelp">${t('닉네임은 2~20자로 입력해 주세요.')}</p>
      <p data-profile-status role="status" aria-live="polite"></p>
      <button class="primary" type="submit">${t('저장하기')}</button>
     </form>
    </section>
   </div>`;
  document.querySelector('#profileNickname').focus();
 }
 document.addEventListener('click',event=>{
  const button=event.target.closest('[data-profile-edit]');
  if(button){open(button);return;}
  if(event.target.closest('[data-profile-close]')||event.target.classList?.contains('profile-edit-overlay'))close();
 });
 document.addEventListener('submit',async event=>{
  const form=event.target.closest('[data-profile-form]');
  if(!form)return;
  event.preventDefault();
  if(busy||!form.reportValidity())return;
  const status=form.querySelector('[data-profile-status]');
  let nickname;
  try{nickname=window.BUSAN_AUTH.nicknameValue(form.elements.nickname.value);}
  catch{status.textContent=t('닉네임은 2~20자로 입력해 주세요.');return;}
  if(window.BUSAN_AUTH.getUser()?.id!==owner){close();return;}
  busy=true;
  form.closest('[data-profile-dialog]').querySelectorAll('button,input').forEach(node=>node.disabled=true);
  status.textContent=t('저장하고 있어요.');
  try{
   await window.BUSAN_AUTH.updateNickname(nickname);
   busy=false;
   close();
   render();
   toast(t('닉네임을 수정했어요.'));
   document.querySelector('[data-profile-edit]')?.focus();
  }catch{
   status.textContent=t('저장하지 못했어요. 다시 시도해주세요.');
  }finally{
   busy=false;
   form.closest('[data-profile-dialog]')?.querySelectorAll('button,input').forEach(node=>node.disabled=false);
  }
 });
 window.addEventListener('busan-auth-updated',()=>{
  if(owner&&window.BUSAN_AUTH.getUser()?.id!==owner){
   busy=false;
   close();
  }
 });
 document.addEventListener('keydown',event=>{
  const panel=dialog();
  if(!panel)return;
  if(event.key==='Escape'){event.preventDefault();close();}
  if(event.key==='Tab'){
   const items=Array.from(panel.querySelectorAll('button,input')).filter(node=>!node.disabled&&node.getClientRects().length);
   const first=items[0],last=items[items.length-1];
   if(event.shiftKey&&document.activeElement===first){event.preventDefault();last?.focus();}
   else if(!event.shiftKey&&document.activeElement===last){event.preventDefault();first?.focus();}
  }
 },true);
})();
