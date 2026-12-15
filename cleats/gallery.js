import {designs,art} from './designs.js'
const $=s=>document.querySelector(s),main=$('main'),icon=s=>'<i data-lucide="'+s+'"></i>',icons=()=>lucide.createIcons()
const button=(id,title,s)=>'<button id="'+id+'" title="'+title+'" aria-label="'+title+'">'+icon(s)+'</button>'
const pic=(d,k=0)=>'look'+d.i+'-'+k+'.webp'
const badge=d=>'<img class=logo alt="'+d.team+'" src="'+d.id+'.png">'
const card=d=>`<a class=card href="#${d.id}"><div style="--t:${d.b}">${badge(d)}<img class=shoe src="${pic(d)}" alt="${d.word} cleat"></div><strong>${d.name}</strong>${icon('arrow-up-right')}<small>${d.cause}</small></a>`
const filters={q:'',room:'',team:'',cause:''}
let feature=0,scroll=0,viewer,loading,stage=document.createElement('div')
stage.className='stage'
$('#about').onclick=()=>$('dialog').showModal()
function gallery(){
 main.innerHTML=`<section class=hero><article><div class=kicker>FOURTH GRADE &nbsp; / &nbsp; 2026 COLLECTION</div><h1>MY CAUSE.<br><em>MY CLEATS.</em></h1><p>One pair of cleats. A cause worth playing for.</p><a class=cta href="#collection">Explore the gallery ${icon('arrow-down')}</a><div class=feature></div></article></section>
 <section class=wrap id=collection><div class=tools><h2>Student gallery</h2><label>${icon('search')}<input aria-label="Search students" placeholder="Search students" type=search></label>
 ${[['room','classes'],['team','teams'],['cause','causes']].map(([k,n])=>`<select id="${k}" aria-label="Filter by ${k}"><option value="">All ${n}</option>${[...new Set(designs.map(d=>d[k]))].sort().map(v=>'<option>'+v+'</option>').join('')}</select>`).join('')}</div><div class=grid></div></section>`
 function show(){
 let d=designs[feature]
 $('.feature').innerHTML=`<a href="#${d.id}"><img src="${pic(d,1)}" alt="${d.word}"><b>${badge(d)} ${d.name} <span>/</span> ${d.cause}</b></a><aside>${button('prev','Previous design','chevron-left')}${button('next','Next design','chevron-right')}</aside>`
 $('#prev').onclick=()=>{feature=(feature+7)%8;show()};$('#next').onclick=()=>{feature=(feature+1)%8;show()};icons()
 }
 function list(){
 const matches=designs.filter(d=>Object.keys(filters).every(k=>k==='q'?d.name.toLowerCase().includes(filters.q.trim().toLowerCase()):!filters[k]||filters[k]===d[k]))
 $('.grid').innerHTML=matches.map(card).join('')||'<p>No designs found. <button id=clear>Clear filters</button></p>'
 if($('#clear'))$('#clear').onclick=()=>{Object.keys(filters).forEach(k=>filters[k]='');gallery()}
 icons()
 }
 for(let k in filters){let el=$(k==='q'?'input':'#'+k);el.value=filters[k];el.oninput=()=>{filters[k]=el.value;list()}}
 show();list()
}
function profile(d){
 main.innerHTML=`<section class=wrap><a class=back href="#">${icon('arrow-left')} Student gallery</a><div class=profile><div><div class=media style="--t:${d.b}"></div><div class=modes><button id=photos>${icon('images')} Studio</button><button id=paper>${icon('pencil')} Drawing</button><button id=spin>${icon('box')} View in 3D</button></div></div>
 <section class=bio>${badge(d)} ${d.team}<h1>${d.name}</h1><h3>${d.cause}</h3><p>“${d.story}”</p><button class=cta id=share>${icon('share-2')} Share design</button> <a class=save download="${d.word}.webp" href="${pic(d)}">${icon('download')} Save image</a></section></div>
 <h2>More designs</h2><div class=grid>${designs.filter(x=>x!==d).sort((a,b)=>(b.cause===d.cause)-(a.cause===d.cause)).slice(0,4).map(card).join('')}</div></section>`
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
function route(){
 const d=designs.find(x=>location.hash==='#'+x.id)
 if(d&&$('#collection'))scroll=scrollY
 if(viewer)viewer.controls.autoRotate=false
 $('#home').className=d?'':'active'
 if(d)profile(d);else gallery()
 scrollTo(0,d?0:location.hash==='#collection'?$('#collection').offsetTop:scroll)
}
history.scrollRestoration='manual';onhashchange=route;route()
