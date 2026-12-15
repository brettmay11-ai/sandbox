(() => {
  const box=document.getElementById('cleat-assignment');
  if(!box)return;
  const editor=document.getElementById('cleat-editor'),state=document.getElementById('cleat-state');
  async function story(body){
    const res=await fetch('/api/cleats/story',body?{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)}:{});
    const data=await res.json();
    if(!res.ok)throw Error(data.error);
    return data;
  }
  let loaded=false;
  box.ontoggle=async()=>{
    if(!box.open||loaded)return;
    loaded=true;
    editor.textContent='Loading your story…';
    try{
      const data=await story();
      editor.innerHTML=`<form style="display:grid;gap:16px">
      <div>Write this code on your worksheet <strong style="color:#caff43;font: bold 20px monospace"></strong></div>
      <div><a style="text-decoration:underline" href="/cleats/FWCD-Cleats-2026.pdf?v=1" target="_blank">Print worksheet</a> &nbsp; · &nbsp; <a style="text-decoration:underline" href="/cleats/" target="_blank">See sample designs</a></div>
      <label>My cause<input name="cause" maxlength="80" required></label>
      <label>Why did you choose this cause? How do the colors or pictures on your cleat tell its story?
      <textarea name="story" rows="5" maxlength="1500" required></textarea></label>
      <small>Leave out names and contact details. Your story goes to the project organizer for review.</small>
      <div><button type="button" class="wl-btn px-4 py-3">Save draft</button> <button class="wl-btn wl-btn-submit px-4 py-3">Submit story</button></div>
      <output role="status"></output></form>`;
      const form=editor.querySelector('form'),{cause,story:words}=form.elements,out=form.querySelector('output');
      editor.querySelector('strong').textContent=data.code;
      cause.value=data.cause;words.value=data.story;
      for(const field of [cause,words])field.style.cssText='display:block;width:100%;padding:12px;margin-top:8px;border-radius:6px;background:white;color:#111827;font-size:16px';
      const lock=()=>{cause.readOnly=words.readOnly=true;form.querySelector('button').parentElement.hidden=true;state.textContent='Submitted';out.textContent='Story submitted. Keep your code with your drawing.'};
      if(data.submitted_at)lock();
      else if(data.story||data.cause)state.textContent='Draft saved';
      form.oninput=()=>{state.textContent='Unsaved changes';out.textContent=''};
      async function save(submit){
        if(cause.readOnly||form.dataset.busy)return;
        if(submit&&!confirm('Submit your story for review? You cannot edit it after submitting.'))return;
        form.dataset.busy='yes';out.textContent='Saving…';
        const fields=[...form.querySelectorAll('button,input,textarea')];
        fields.forEach(f=>f.disabled=true);
        try{
          await story({cause:cause.value,story:words.value,code:data.code,submit});
          if(submit)lock();else state.textContent=out.textContent='Draft saved';
        }catch(e){out.textContent=e.message}
        finally{delete form.dataset.busy;fields.forEach(f=>f.disabled=false)}
      }
      form.querySelector('button').onclick=()=>save(false);
      form.onsubmit=e=>{e.preventDefault();save(true)};
    }catch(e){loaded=false;editor.textContent=e.message+' Close and reopen to retry.'}
  };
})();

