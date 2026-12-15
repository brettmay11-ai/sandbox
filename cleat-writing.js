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
  import('/cleats/designs.js').then(({designs})=>{
    const ideas=document.querySelector('#cp-ideas'),shoe=ideas.querySelector('img');
    const tips=['Try wavy lines to show moving water.','Pick a word you want people to remember.','Draw one small symbol for each act of kindness.','Try lightning bolts to show energy.','Use two shades of blue and one bright accent.','What colors make you think of your team?','Repeat a heart in three sizes.','Make your message stand out against a dark color.'];
    let index=0;
    function show(i){
      index=(i+designs.length)%designs.length;
      const d=designs[index],link=ideas.querySelector('a');
      shoe.src='/cleats/look'+d.i+'-0.webp';
      shoe.alt=d.word+' cleat for '+d.cause;
      link.href='/cleats/#'+d.id;
      link.textContent=d.cause+' ↗';
      document.querySelector('#cp-count').textContent=(index+1)+' / '+designs.length;
      document.querySelector('#cp-tip').textContent=tips[index];
      const colors=document.querySelector('#cp-colors');
      colors.replaceChildren();
      shoe.style.filter='';
      for(const j of [0,1,2]){
        const b=document.createElement('button');
        b.style.background='linear-gradient(135deg,'+d.a+' 50%,'+d.b+' 50%)';
        b.style.filter='hue-rotate('+j*120+'deg)';
        b.title=['Original colors','Try a new palette','Try another palette'][j];
        b.setAttribute('aria-label',b.title);
        b.setAttribute('aria-pressed',String(j===0));
        b.onclick=()=>{
          shoe.style.filter='hue-rotate('+j*120+'deg)';
          for(const item of colors.children)item.setAttribute('aria-pressed',String(item===b));
        };
        colors.append(b);
      }
    }
    const [prev,next]=ideas.querySelectorAll('.cp-preview button');
    prev.onclick=()=>show(index-1);next.onclick=()=>show(index+1);show(0);
  }).catch(()=>document.querySelector('#cp-ideas').hidden=true);
  async function load(){
    editor.textContent='Loading your story…';
    try{
      const data=await story();
      editor.innerHTML=`<form style="display:grid;gap:12px">
      <div>Write this code on your worksheet <strong style="color:#caff43;font: bold 20px monospace"></strong></div>
      <label>My cause<input name="cause" maxlength="80" required></label>
      <label>Why did you choose this cause? How do the colors or pictures on your cleat tell its story?
      <textarea name="story" rows="5" maxlength="1500" required></textarea></label>
      <small>Leave out names and contact details. Your story goes to the project organizer for review.</small>
      <div><button type="button">Save draft</button> <button type="submit">Submit story</button></div>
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
    }catch(e){
      editor.textContent=e.message+' ';
      const retry=document.createElement('button');
      retry.textContent='Try again';retry.onclick=load;editor.append(retry);
    }
  }
  load();
  const active=document.querySelector('nav a[aria-current="page"]');
  if(active)new ResizeObserver(()=>active.scrollIntoView({block:'nearest',inline:'center'})).observe(active.parentElement.parentElement);
})();

