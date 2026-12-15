(() => {
  const list=document.querySelector('#cleat-list'),search=document.querySelector('#match-code');
  const url='/api/cleats/review';
  search.oninput=()=>{
    for(const row of list.children)row.hidden=!row.textContent.toLowerCase().includes(search.value.trim().toLowerCase());
  };
  async function loadStories(){
    list.textContent='Loading submissions…';
    try{
      const {stories}=await api(url);
      list.textContent=stories.length?'':'No submitted stories yet.';
      for(const item of stories){
        const row=document.createElement('article');
        row.className='glass p-5 mt-4 rounded-lg';
        row.style.overflowWrap='anywhere';
        row.innerHTML='<strong></strong><p class="my-3 whitespace-pre-wrap"></p><label>Drawing filename <input class="input" style="max-width:320px" maxlength="150"></label> <button class="btn btn-primary">Save match</button> <output></output>';
        row.querySelector('strong').textContent=[item.code,item.display_name,item.class_name,item.selected_team,item.cause].filter(Boolean).join(' · ');
        row.querySelector('p').textContent=item.story;
        const input=row.querySelector('input'),out=row.querySelector('output'),button=row.querySelector('button');
        input.value=item.drawing||'';
        input.placeholder=item.code+'.png';
        out.textContent=item.drawing?'Matched':'Awaiting drawing';
        button.onclick=async()=>{
          button.disabled=input.disabled=true;
          try{
            await api(url,{method:'POST',body:JSON.stringify({code:item.code,drawing:input.value})});
            out.textContent=input.value.trim()?'Matched':'Awaiting drawing';
          }catch(e){out.textContent=e.message}
          finally{button.disabled=input.disabled=false}
        };
        list.append(row);
      }
      search.oninput();
    }catch(e){list.textContent=e.message}
  }
  document.querySelector('[data-tab="cleats"]').addEventListener('click',loadStories);
  document.querySelector('#reload-stories').onclick=loadStories;
})();

