import {designs,art} from './designs.js'
const $=s=>document.querySelector(s),main=$('main'),icon=s=>'<i data-lucide="'+s+'"></i>',icons=()=>lucide.createIcons()
const button=(id,title,s)=>'<button id="'+id+'" title="'+title+'" aria-label="'+title+'">'+icon(s)+'</button>'
const pic=(d,k=0)=>'look'+d.i+'-'+k+'.webp'
const badge=d=>'<img class=logo alt="'+d.team+'" src="'+d.id+'.png">'
const card=d=>`<a class=card href="#${d.id}"><div style="--t:${d.b}">${badge(d)}<img class=shoe src="${pic(d)}" alt="${d.word} cleat"></div><strong>${d.name}</strong>${icon('arrow-up-right')}<small>${d.cause}</small></a>`
const filters={q:'',room:'',team:'',cause:''}
let feature=0,scroll=0,viewer,loading,stage=document.createElement('div')
stage.className='stage'
const menu=$('#menu')
function toggleMenu(open){
 menu.setAttribute('aria-expanded',open)
 menu.innerHTML=icon(open?'x':'menu')
 icons()
}
menu.onclick=()=>toggleMenu(menu.ariaExpanded!=='true')
document.addEventListener('click',e=>{
 if(menu.ariaExpanded==='true'&&!menu.contains(e.target)&&!e.composedPath().includes(menu))toggleMenu(false)
})
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&menu.ariaExpanded==='true'){toggleMenu(false);menu.focus()}
})
$('#about').onclick=()=>{
 if(menu.ariaExpanded==='true'){toggleMenu(false);menu.focus()}
 $('dialog').showModal()
}
function gallery(){
 main.innerHTML=`<section class=hero><article><div class=kicker>FORT WORTH COUNTRY DAY &nbsp; / &nbsp; 2026</div><h1>MY CAUSE.<br><em>MY CLEATS.</em></h1><p>Fourth graders share the causes they care about, one cleat at a time.</p><a class=cta href="#collection">Find a student ${icon('search')}</a><div class=feature></div></article></section>
 <section class=wrap id=collection><div class=tools><div class=heading><h2>Student gallery</h2><span role=status id=count></span></div><label>${icon('search')}<input aria-label="Search students, classes, teams or causes" placeholder="Search the gallery" type=search></label>
 ${[['room','classes'],['team','teams'],['cause','causes']].map(([k,n])=>`<select id="${k}" aria-label="Filter by ${k}"><option value="">All ${n}</option>${[...new Set(designs.map(d=>d[k]))].sort().map(v=>'<option>'+v+'</option>').join('')}</select>`).join('')}</div><div class=grid></div></section>`
 function show(){
 let d=designs[feature]
 const caption=document.createElement('a')
 caption.href='#'+d.id
 caption.innerHTML=`<img src="${pic(d,1)}" alt="${d.word}"><b>${badge(d)} <span>${d.name} · ${d.cause}<q>${d.story.split('. ')[0].replace(/\.$/,'')}.</q></span></b>`
 if(!$('.feature aside')){
   $('.feature').innerHTML=`<a></a><aside>${button('prev','Previous design','chevron-left')}${button('next','Next design','chevron-right')}</aside>`
   $('#prev').onclick=()=>{feature=(feature+designs.length-1)%designs.length;show()}
   $('#next').onclick=()=>{feature=(feature+1)%designs.length;show()}
   icons()
 }
 $('.feature a').replaceWith(caption)

 }
 function list(){
 const query=filters.q.trim().toLowerCase()
 const matches=designs.filter(d=>[d.name,d.room,d.team,d.cause,d.word].join(' ').toLowerCase().includes(query)
   && ['room','team','cause'].every(k=>!filters[k]||filters[k]===d[k]))
 $('#count').textContent=matches.length+' of '+designs.length+' designs'
 $('.grid').innerHTML=matches.map(card).join('')||'<p>No designs found.</p>'
 $('#clear').hidden=!Object.values(filters).some(Boolean)
 icons()
 }
 $('.heading').insertAdjacentHTML('beforeend','<button id=clear>Clear filters</button>')
 $('#clear').onclick=()=>{
   Object.keys(filters).forEach(k=>filters[k]='')
   document.querySelectorAll('.tools input,.tools select').forEach(el=>el.value='')
   list()
   $('.tools input').focus()
 }
 for(let k in filters){let el=$(k==='q'?'.tools input':'#'+k);el.value=filters[k];el.oninput=()=>{filters[k]=el.value;list()}}
 show();list()
}
function profile(d){
 main.innerHTML=`<section class=wrap><a class=back href="#">${icon('arrow-left')} Student gallery</a><div class=profile><div><div class=media style="--t:${d.b}"></div><div class=modes><button id=photos>${icon('images')} Studio</button><button id=paper>${icon('pencil')} Drawing</button><button id=spin>${icon('box')} View in 3D</button></div></div>
 <section class=bio>${badge(d)} ${d.team}<h1>${d.name}</h1><div class=classroom>Grade 4 &nbsp; / &nbsp; ${d.room} homeroom</div><h3>${d.cause}</h3><p>“${d.story}”</p><div class=actions><button class=cta id=share>${icon('share-2')} Share design</button><button class=save id=keep>${icon('download')} Save keepsake</button></div><a class=original download="${d.word}.webp" href="${pic(d)}">Save cleat image</a></section></div>
 <h2>More designs</h2><div class=grid>${designs.filter(x=>x!==d).sort((a,b)=>(b.cause===d.cause)-(a.cause===d.cause)).slice(0,4).map(card).join('')}</div></section>`
 $('#keep').onclick=()=>saveKeepsake(d)
 const media=$('.media')
 const mode=id=>{if(viewer)viewer.controls.autoRotate=false;document.querySelectorAll('.modes button').forEach(b=>b.setAttribute('aria-pressed',b.id===id))}
 function photo(k=0){
 mode('photos');media.innerHTML=`<img class=shoe alt="${d.word} studio angle ${k+1}" src="${pic(d,k)}"><aside>${button('left','Previous angle','chevron-left')} ${k+1} / 4 ${button('right','Next angle','chevron-right')}</aside>`
 $('#left').onclick=()=>photo((k+3)%4);$('#right').onclick=()=>photo((k+1)%4);icons()
 }
 $('#photos').onclick=()=>photo()
 $('#paper').onclick=()=>{mode('paper');media.replaceChildren(art(d));media.insertAdjacentHTML('beforeend','<aside>Flat artwork · '+d.word+'</aside>')}
 $('#spin').onclick=async()=>{
 mode('spin');media.innerHTML='<img class=shoe src="'+pic(d)+'" alt=""><aside>Loading 3D…</aside>'
 try{
 loading??=import('./studio.js').then(m=>m.studio(stage))
 viewer=await loading
 if(!media.isConnected||$('#spin').ariaPressed!=='true')return
 media.replaceChildren(stage);viewer.resize();viewer.design(d)
 media.insertAdjacentHTML('beforeend','<aside>'+button('reset','Reset view','rotate-ccw')+button('play','Rotate','play')+button('expand','Fullscreen','maximize')+'</aside>')
 const play=$('#play'),ctrl=viewer.controls
 function rotate(on){ctrl.autoRotate=on;play.innerHTML=icon(on?'pause':'play');play.title=on?'Pause':'Rotate';play.setAttribute('aria-label',play.title);icons()}
 stage.onpointerdown=()=>rotate(false);play.onclick=()=>rotate(!ctrl.autoRotate)
 $('#reset').onclick=()=>{rotate(false);viewer.view()}
 $('#expand').onclick=()=>document.fullscreenElement?document.exitFullscreen():media.requestFullscreen?media.requestFullscreen():media.classList.toggle('big')
 requestAnimationFrame(()=>requestAnimationFrame(()=>{if(media.contains(stage)){viewer.view();rotate(!matchMedia('(prefers-reduced-motion: reduce)').matches)}}));icons()
 }catch{loading=null;photo();media.insertAdjacentHTML('beforeend','<small>3D unavailable. Showing studio photos.</small>')}
 }
 $('#share').onclick=async e=>{let b=e.currentTarget;try{if(navigator.share)await navigator.share({url:location.href,title:d.word});else{await navigator.clipboard.writeText(location.href);b.textContent='Link copied'}}catch(err){if(err.name!=='AbortError')prompt('Design link',location.href)}}
 photo()
}
async function saveKeepsake(d){
 const btn=$('#keep')
 btn.disabled=true
 try{
   const shoe=new Image()
   shoe.src=pic(d)
   await Promise.all([shoe.decode(),document.fonts.load('96px Display')])
   const canvas=document.createElement('canvas')
   canvas.width=1200
   const g=canvas.getContext('2d')
   const lines=[]
   g.font='46px Georgia'
   for(const word of ('“'+d.story+'”').split(/\s+/)){
     const line=lines.at(-1)
     if(!line||g.measureText(line+' '+word).width>1040)lines.push(word)
     else lines[lines.length-1]+=' '+word
   }
   canvas.height=Math.max(1500,1270+lines.length*62)
   const theme=getComputedStyle(document.documentElement)
   g.fillStyle=theme.getPropertyValue('--blue')
   g.fillRect(0,0,1200,canvas.height)
   g.fillStyle=theme.getPropertyValue('--red')
   g.fillRect(0,0,1200,16)
   g.fillStyle='#fff'
   g.font='64px Display'
   g.fillText('MY CAUSE. MY CLEATS.',80,108)
   g.font='bold 30px Arial'
   g.fillText('FWCD  /  2026',910,102)
   g.fillStyle='#edf2fa'
   g.fillRect(0,154,1200,650)
   g.save()
   g.translate(600,480)
   g.rotate(-.13)
   g.drawImage(shoe,-580,-580*shoe.height/shoe.width,1160,1160*shoe.height/shoe.width)
   g.restore()
   g.fillStyle='#fff'
   g.font='112px Display'
   g.fillText(d.name.toUpperCase(),80,950,1030)
   g.fillStyle=theme.getPropertyValue('--red')
   g.font='bold 46px Arial'
   g.fillRect(80,974,Math.min(1080,g.measureText(d.cause).width+48),64)
   g.fillStyle='#fff'
   g.fillText(d.cause,100,1020,1040)
   g.fillStyle='#fff'
   g.font='46px Georgia'
   lines.forEach((line,i)=>g.fillText(line,80,1120+i*62,1040))
   g.font='bold 30px Arial'
   g.fillText('Fort Worth Country Day   /   Fourth Grade   /   '+d.team,80,canvas.height-65,1040)
   const link=document.createElement('a')
   link.download='FWCD-'+d.word+'-2026.png'
   link.href=canvas.toDataURL()
   link.click()
 }catch{btn.textContent='Try saving again'}
 finally{btn.disabled=false}
}
function studentNav(d){
 const group=designs.filter(x=>['room','team','cause'].every(k=>!filters[k]||filters[k]===x[k]))
 const students=group.includes(d)?group:designs
 if(students.length<2)return
 const index=students.indexOf(d)
 const bar=document.createElement('div')
 bar.className='student-nav'
 const back=$('.back')
 back.before(bar)
 bar.append(back)
 bar.insertAdjacentHTML('beforeend',`
   <button id="previous-design" aria-label="Previous student">${icon('chevron-left')} Previous</button>
   <span>${index+1} / ${students.length}</span>
   <button id="next-design" aria-label="Next student">Next ${icon('chevron-right')}</button>`)
 function move(step){
   const next=students[(index+step+students.length)%students.length]
   history.replaceState(null,'','#'+next.id)
   route()
   $(step>0?'#next-design':'#previous-design').focus({preventScroll:true})
 }
 $('#previous-design').onclick=()=>move(-1)
 $('#next-design').onclick=()=>move(1)
 icons()
}
function route(){
 const d=designs.find(x=>location.hash==='#'+x.id)
 if(d&&$('#collection'))scroll=scrollY
 if(viewer)viewer.controls.autoRotate=false
 $('#browse').toggleAttribute('data-active',!!d||location.hash==='#collection')
 if(d){profile(d);studentNav(d)}
 else if(!$('#collection'))gallery()
 document.title=(d?d.name+' · '+d.cause:'My Cause My Cleats')+' | FWCD'
 if(location.hash==='#collection')$('.tools input').focus({preventScroll:true})
 scrollTo(0,d||location.hash==='#top'?0:location.hash==='#collection'?$('#collection').offsetTop:scroll)
}
history.scrollRestoration='manual';onhashchange=route;route()
