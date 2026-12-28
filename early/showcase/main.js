import './waitlist.js'
const $=s=>document.querySelector(s), all=s=>[...document.querySelectorAll(s)]
const hero=$('.hero'),track=$('.journey'),privacy=$('#privacy'),seek=$('#seek')
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
const phone=matchMedia('(max-width:740px) and (orientation:portrait), (max-aspect-ratio:4/5)')
const svg=name=>'<svg aria-hidden="true"><use href="#'+name+'"/></svg>'
const asset=name=>new URL(name,import.meta.url).href
const tabs=all('[data-scene]')
const tracks=[
 [
 ['surf','Ocean','Breaking spray','Dive below','Make the buoy splash.','Throw spray from the side the wave hits. Let the foam drift away.'],
 ['below','Diving','Beneath the buoy','Follow the chain','Add some bubbles underwater.','Release bubbles from the rim as it dips. Let them rise into the light.'],
 ['reef','Kelp forest','The kelp bed','Roadmap','Add fish in the kelp.','Split the school around the chain. Let the trailing fish close the gap.']
 ],[
 ['rig','Construction','Crane swing','Inspect the hook','Move the slab with the crane.','When the trolley brakes, let the slab swing past it before settling.'],
 ['hook','Rigging','Below the block','Lower the slab','Put a hook on the crane.','Let the hook turn on its swivel while the rope stays seated in the sheaves.'],
 ['deck','Placement','The final inch','Roadmap','Lower the slab into place.','Show the gap under each corner. Keep the landing shadows tight as it settles.']
 ],[
 ['pvp','PvP','Peeking from cover','Aim down sights','Make the player peek.','Ease the camera around the edge. Show the dot only when the sight lines up.'],
 ['optic','Optic','Sight recovery','Deploy smoke','Make the rifle kick.','Let the sight lift on impact and settle as the other player falls.'],
 ['third','Other','Smoke screen','Roadmap','Add a smoke grenade.','Bounce the canister, then let smoke spread across the lane with the wind.']
 ],[
 ['harbor','Main menu','Berth 06','View dispatch','Put a boat in the menu.','Reflect the cabin lights in rain-streaked glass. Break the bow wave into spray.'],
 ['harbor','Dispatch','Dispatch','Open settings','Give me a mission screen.','Keep the harbor in view as the selected job draws its route on the chart.'],
 ['harbor','Settings','Settings','Roadmap','Add a settings screen.','Preview brightness over the moving boat so I can see what I changed.']
 ]]
let group=0,chapter=0,before=false,playing=!reduced.matches,cinematic=false,visible=true,seeking=false
let job=0,accepted=-1,menuStill=false,viewTimer,raf=0,timeFrame=0,last=0,position=0,target=0,transition=0
const part=()=>tracks[group][chapter],clamp=x=>Math.max(0,Math.min(1,x)),smooth=x=>clamp(x)**2*(3-2*clamp(x))
const running=()=>playing&&visible&&!document.hidden&&!privacy.open&&!seeking&&!(group===3&&menuStill)
const films=new Map()
const intro=$('#home>p').textContent
let shown=[],current=null
const source=()=>group===0&&phone.matches?'swell':tracks[group][0][0]
function clip(i){
 const name=i===0?source():tracks[group][i][0],key=(before?'before-':'')+name
 if(films.has(key))return films.get(key)
 const p=document.createElement('div'),v=document.createElement('video')
 p.className='plate '+name
 v.muted=v.defaultMuted=v.playsInline=v.loop=true
 v.setAttribute('playsinline','');v.setAttribute('muted','');v.setAttribute('webkit-playsinline','')
 v.poster=asset(key+'.jpg');v.preload='none';v.disablePictureInPicture=true
 p.style.backgroundImage='url("'+v.poster+'")'
 p.append(v);$('#media').append(p)
 const c={p,v,key,name,group,duration:group===0?10:8}
 films.set(key,c)
 v.onseeked=()=>{if(current===c)clock()}
 v.onerror=()=>{p.classList.add('still');v.hidden=true}
 return c
}
function loadClip(c,from){
 const v=c.v
 if(!v.hasAttribute('src')){
  v.autoplay=running();v.preload='auto';v.src=asset(c.key+'.mp4')
 }
 if(from&&c!==from&&from.group===c.group&&(c.group===0||from.name===c.name)){
  const align=()=>{
   if(!shown.includes(c)&&current!==c)return
   const t=from.v.currentTime%v.duration
   if(Number.isFinite(t)&&Math.abs(v.currentTime-t)>(playing ? .10 : .001))v.currentTime=t
  }
  if(v.readyState)align();else v.addEventListener('loadedmetadata',align,{once:true})
 }
}
function sync(){
 const run=running()
 for(const c of films.values()){
  const active=shown.includes(c)
  const v=c.v
  if(active&&run&&!v.hidden){
   if(!v.hasAttribute('src'))loadClip(c)
   if(v.paused)v.play().catch(err=>{
    if(c===current&&err.name==='NotAllowedError'&&running()){
     playing=false;sync()
     const retry=event=>{if(event.target.closest('#toggle'))return;window.removeEventListener('pointerdown',retry);if(!playing&&!reduced.matches&&visible){playing=true;sync()}}
     window.addEventListener('pointerdown',retry,{once:true})
    }
   })
  }else{v.autoplay=false;v.pause()}
 }
 const on=playing&&!(group===3&&menuStill)
 $('#toggle').innerHTML=svg(on?'pause':'play')
 $('#toggle').setAttribute('aria-label',on?'Pause':'Play')
 clock()
}
function clock(){
 cancelAnimationFrame(timeFrame)
 if(!cinematic||!current||seeking)return
 seek.max=current.v.duration||current.duration;seek.value=current.v.currentTime
 seek.style.setProperty('--pos',seek.value/seek.max*100+'%')
 if(running())timeFrame=requestAnimationFrame(clock)
}
function use(list,focus){
 const prior=current
 if(shown.length===list.length&&list.every((c,i)=>shown[i]===c)&&focus===current)return
 for(const c of shown)if(!list.includes(c)){
  c.p.style.opacity='0';c.p.style.transform='';c.p.style.maskImage='';c.p.style.zIndex='0'
 }
 const old=shown
 shown=list;current=focus
 for(const c of shown)if(!old.includes(c)&&(playing||prior?.v.readyState))loadClip(c,prior)
 sync()
}
function layer(c,z,opacity,transform='',mask=''){
 const s=c.p.style
 s.zIndex=z;s.opacity=opacity;s.transform=transform;s.maskImage=mask
}
function single(c){use([c],c);layer(c,1,1)}
// Scroll positions belong to the chosen scene. No wheel or touch events are intercepted.
function paint(){
 if(transition)return
 if(reduced.matches||!playing||group===3||!visible){single(clip(chapter));return}
 const i=position<1?0:1, f=smooth((position-i-.025)/.95)
 if(f<.002||f>.998){single(clip(f>.998?i+1:i));return}
 const a=clip(i),b=clip(i+1)
 use([a,b],f<.5?a:b)
 if(group===0&&i===0){
  const y=118-136*f
  layer(a,1,1,'translate3d(0,'+(-8*f)+'%,0) scale('+(1+.19*f)+')')
  layer(b,2,1,'scale('+(1+.06*(1-f))+')','linear-gradient(178deg, transparent '+(y-15)+'%, #000 '+(y+14)+'%)')
 }else if(group===0){
  const t=f*1.4-.2
  layer(a,1,1,'translate3d(0,'+(-clamp(t)*83)+'%,0)')
  layer(b,2,1,'translate3d(0,'+Math.max(0,(1-t)*83)+'%,0)','linear-gradient(transparent 0%, #000 16%)')
  if(t>1)layer(b,2,1,'','linear-gradient(rgba(0,0,0,'+clamp((t-1)/.1)+'),#000 16%)')
 }else{
  layer(a,1,1,'scale('+(1+f*.047)+')')
  layer(b,2,f,'scale('+(1+(1-f)*.064)+')')
 }
}
function switchFilm(){
 const old=current,c=clip(chapter)
 cancelAnimationFrame(transition);transition=0
 if(!old||old===c||reduced.matches||!visible){single(c);return}
 use([old,c],c)
 layer(old,1,1);layer(c,2,0)
 let start=0,at=performance.now()
 function blend(now){
  if(!start&&(c.v.readyState>=2&&!c.v.seeking||now-at>600||c.v.hidden))start=now
  const f=start?smooth((now-start)/(old.group===group?230:510)):0
  layer(c,2,f)
  if(f>=1){transition=0;single(c);paint();return}
  transition=requestAnimationFrame(blend)
 }
 transition=requestAnimationFrame(blend)
}
function snippets(){
 $('#plain').setAttribute('aria-pressed',String(before))
 $('#enhanced').setAttribute('aria-pressed',String(!before))
 const sample=part()[before?4:5]
 $('#excerpt').textContent='“'+sample+'”'
 $('#briefExample').textContent='“'+sample+'”'
 $('#portExample').textContent='“'+sample+'”'
 $('#home>p').textContent=phone.matches&&before?'“Make the buoy splash.” A coding tool still has to guess where the spray starts and when it stops.':intro
 if(accepted<0)$('#currentJob').textContent='Evening watch  ·  18:40  ·  '+(before?'Overcast':'Light rain')
 hero.classList.toggle('isBefore',before)
}
function present(){
 const [file,label,title,cue]=part(),home=group===0&&chapter===0,port=group===3
 hero.dataset.stage=['ocean','rig','pvp','harbor'][group]
 hero.dataset.chapter=chapter
 hero.setAttribute('aria-label',title+' example')
 $('#home').hidden=!home;$('#feature').hidden=home||port
 $('#port').hidden=!port;$('#chart').hidden=!(port&&chapter===1)
 $('#category').textContent=['Ocean','Construction','PvP','Harbor'][group]
 $('#title').textContent=title
 if(port)all('.dockContent').forEach((x,i)=>x.hidden=i!==chapter)
 snippets()
 const box=port?all('.dockContent')[chapter]:home?$('#home'):$('#feature')
 if(!reduced.matches&&!(port&&menuStill)&&visible){
  box.getAnimations().forEach(a=>a.cancel())
  box.animate([{opacity:.22,transform:'translateY(6px)'},{opacity:1,transform:'none'}],{duration:320,easing:'ease-out'})
 }
 tabs.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===group)))
 $('#down span').textContent=cue
 $('#chapters').replaceChildren(...tracks[group].map((info,i)=>{
  const b=document.createElement('button')
  b.setAttribute('aria-label','Chapter '+(i+1)+' · '+info[2])
  b.setAttribute('aria-current',String(i===chapter));b.title=info[2]
  b.onclick=()=>moveTo(i)
  return b
 }))
 clearTimeout(viewTimer)
 if(visible)viewTimer=setTimeout(()=>{if(visible&&!document.hidden)document.dispatchEvent(new CustomEvent('chapterMetric',{detail:{kind:'play',item:label}}))},950)
}
const span=()=>Math.max(1,track.offsetHeight-hero.offsetHeight)
const progress=()=>Math.min(2,Math.max(0,-track.getBoundingClientRect().top/span()*2.35))
// Let the page scroll natively. Keep the blend moving through a complete
// transition, even when a wheel or touch comes to rest between shots.
let velocity=0
function loop(now){
 raf=0
 const dt=last?Math.min(48,now-last):16;last=now
 const raw=progress()
 if(Math.abs(raw-target)>.53)target=Math.round(raw)
 if(reduced.matches||!visible||!playing){position=target;velocity=0}
 else {
  const k=group===0?6.7:8.3,t=dt/1000,decay=Math.exp(-k*t)
  const dist=position-target,v=velocity+k*dist
  position=target+(dist+t*v)*decay
  velocity=(velocity-t*k*v)*decay
  if(Math.abs(target-position)<.002&&Math.abs(velocity)<.03){position=target;velocity=0}
 }
 const wanted=Math.round(position)
 if(wanted!==chapter&&Math.abs(position-chapter)>.515){
  chapter=wanted
  if(transition){cancelAnimationFrame(transition);transition=0}
  present()
 }
 paint()
 if(target!==position)queue()
}
function queue(){if(!raf)raf=requestAnimationFrame(loop)}
function moveTo(n,which=group,direct=false){
 const top=scrollY+track.getBoundingClientRect().top+span()*n/2.35
 if(group!==which||direct){
  group=which;chapter=n;target=position=n;velocity=0
  window.scrollTo({top:Math.round(top),behavior:'instant'})
  present();switchFilm()
 }else window.scrollTo({top:Math.round(top),behavior:reduced.matches?'instant':'smooth'})
}
tabs.forEach((b,i)=>b.onclick=()=>moveTo(0,i))
$('#down').onclick=()=>chapter<2?moveTo(chapter+1):$('#roadmap').scrollIntoView({behavior:reduced.matches?'instant':'smooth'})
function compare(value){
 if(before===value)return
 before=value;snippets();switchFilm()
}
$('#plain').onclick=()=>compare(true)
$('#enhanced').onclick=()=>compare(false)
function togglePlay(){
 if(group===3&&menuStill){$('#still').checked=false;adjust();playing=true}
 else playing=!playing
 sync();queue()
}
$('#toggle').onclick=togglePlay
function cinema(on){
 cinematic=on;hero.classList.toggle('cinema',on)
 $('#expandFilm').innerHTML=svg(on?'collapse':'expand')
 $('#expandFilm').setAttribute('aria-label',on?'Show text':'Hide text and view animation')
 seek.hidden=!on;$('#down').hidden=on;clock()
}
$('#expandFilm').onclick=()=>cinema(!cinematic)
seek.addEventListener('pointerdown',()=>{seeking=true;sync()})
seek.oninput=()=>{
 const v=current.v,value=Number(seek.value)
 if(!v.hasAttribute('src'))loadClip(current)
 const go=()=>{if(current.v===v&&Number.isFinite(v.duration))v.currentTime=Math.min(value,v.duration-.05)}
 if(v.readyState)go();else v.addEventListener('loadedmetadata',go,{once:true})
 seek.style.setProperty('--pos',seek.value/seek.max*100+'%')
}
function finish(){if(seeking){seeking=false;sync()}}
for(const event of ['pointerup','pointercancel','blur'])window.addEventListener(event,finish)
window.addEventListener('resize',queue)
window.addEventListener('scroll',queue,{passive:true})
window.addEventListener('pageshow',()=>{sync();queue()})
document.addEventListener('visibilitychange',sync)
privacy.addEventListener('close',()=>{sync();queue()})
$('#privacyBtn').addEventListener('click',sync)
new IntersectionObserver(([e])=>{visible=e.isIntersecting;sync();queue()}).observe(hero)
reduced.addEventListener('change',()=>{playing=!reduced.matches;sync();queue()})
phone.addEventListener('change',()=>{snippets();switchFilm()})
for(const a of all('a[href="#join"],.brand'))a.onclick=e=>{
 e.preventDefault();cinema(false);moveTo(0,0,true)
 if(a.hash==='#join'&&!$('#signup').hidden)$('#signup input[type=email]').focus({preventScroll:true})
}
const jobs=[
 ['Tow a barge','Take the timber barge from berth 06 to the inner basin. Keep the towline clear of the fuel pier.','M95 163L175 154L239 112L338 100',338,100,'1.4 NM · 12 MIN'],
 ['Mark a channel','Replace the missing marker at the south cut before the next ferry enters the channel.','M95 163L190 168L216 228L291 240',291,240,'0.9 NM · 08 MIN']
]
function pick(i){
 job=i
 const [title,brief,d,x,y,a]=jobs[i]
 $('#brief').textContent=brief
 $('#trail').setAttribute('d',d)
 $('#destination').setAttribute('cx',x);$('#destination').setAttribute('cy',y)
 $('#arrival').textContent=a
 all('[data-job]').forEach((btn,j)=>btn.setAttribute('aria-pressed',String(i===j)))
}
for(const btn of all('[data-go]'))btn.onclick=()=>moveTo(+btn.dataset.go)
for(const btn of all('[data-job]'))btn.onclick=()=>pick(+btn.dataset.job)
$('#log').onclick=()=>{
 $('#logNote').hidden=!$('#logNote').hidden
 $('#log span').textContent=$('#logNote').hidden?'+':'−'
}
$('#accept').onclick=()=>{
 accepted=job;$('#currentJob').textContent='Assigned   /   '+jobs[job][0]+'   ·   '+jobs[job][5]
 $('#dock .manifest strong').textContent='Change job'
 moveTo(0)
}
function adjust(save=true){
 const value=Number($('#light').value)
 menuStill=$('#still').checked
 $('#percent').textContent=value+'%'
 hero.style.setProperty('--light',value+'%')
 $('#light').style.setProperty('--pos',((value-65)/75)*100+'%')
 if(save)try{localStorage.setItem('usely-harbor',JSON.stringify([value,menuStill]))}catch{}
 sync()
}
$('#still').onchange=$('#light').oninput=()=>adjust()
$('#defaultSettings').onclick=()=>{$('#light').value=100;$('#still').checked=false;adjust()}
try{
 const [level,still]=JSON.parse(localStorage.getItem('usely-harbor')||'[100,false]')
 $('#light').value=level;$('#still').checked=still===true
}catch{}
if(location.hash==="#analytics")$("#privacyBtn").click()
window.addEventListener("hashchange",()=>{if(location.hash==="#analytics"&&!privacy.open)$("#privacyBtn").click()})
document.addEventListener('keydown',e=>{
 if(privacy.open||!visible||e.altKey||e.ctrlKey||e.metaKey)return
 if(e.key==='Escape'){if(cinematic)cinema(false);else if(group===3&&chapter)moveTo(0);return}
 if(e.target.closest('#port')){
  if(['ArrowDown','ArrowUp'].includes(e.key)&&!e.target.matches('input[type=range]')){
   e.preventDefault()
   const list=all('#port section:not([hidden]) :is(button,input)')
   list[(list.indexOf(e.target)+(e.key==='ArrowDown'?1:-1)+list.length)%list.length].focus({preventScroll:true})
  }
  return
 }
 if(e.target.matches('input,select,summary'))return
 if(e.target.closest('.tabs')&&['ArrowRight','ArrowLeft'].includes(e.key)){
  e.preventDefault();const g=(group+(e.key==='ArrowLeft'?3:1))%4;moveTo(0,g);tabs[g].focus({preventScroll:true})
 }
 if(e.key===' '&&!e.target.matches('a,button')){e.preventDefault();togglePlay()}
})
target=position=chapter=Math.round(progress());pick(0);adjust(false);present();paint()
