import './waitlist.js'
import {engines,library,build} from './prompts.js'
import {examples} from './more.js'
library.splice(3,0,...examples)
const $=s=>document.querySelector(s), all=s=>[...document.querySelectorAll(s)]
const hero=$('.hero'),drawer=$('#drawer'),privacy=$('#privacy'),seek=$('#seek')
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
const phone=matchMedia('(max-width:740px) and (orientation:portrait), (max-aspect-ratio:4/5)')
const svg=name=>'<svg aria-hidden="true"><use href="#'+name+'"/></svg>'
const asset=name=>new URL(name,import.meta.url).href
const sections=[
 {id:'ocean',cue:'Scroll to dive'},
 {id:'dive',type:'Underwater',title:'Fish schooling',copy:'A school splits around the kelp, then closes the gap. Each fish follows its nearest neighbors and turns at its own speed.',more:'kelp',label:'Kelp motion',cue:'Next · Construction'},
 {id:'rig',type:'Construction simulator',title:'Crane physics',copy:'Stop the trolley and watch the load keep moving. Cable length sets the rhythm of the swing as you line up the drop.',more:'landing',label:'Load placement',cue:'Next · PvP'},
 {id:'pvp',type:'Multiplayer shooter',title:'Peeking from cover',copy:'Slip past the edge of a container and fire a short burst. Keep the camera clear of the wall and let the sights settle between shots.',more:'recoil',label:'Recoil control',cue:'Next · Main menu'},
 {id:'range',cue:'Prompt library'}
]
const tabs=all('[data-scene]'),plates=all('.plate')
const films=plates.map((plate,i)=>{
 const v=document.createElement('video')
 v.playsInline=true; v.loop=true; v.muted=true; v.defaultMuted=true; v.preload='none'
 plate.append(v)
 v.addEventListener('error',()=>{
  if(v.src.endsWith('.mp4')&&i===0){v.src=asset(v.dataset.file+'.webm'); sync()}
  else if(v.error){v.hidden=true;plate.classList.add('still')}
 })
 v.addEventListener('loadedmetadata',()=>{if(i===scene)updateTime()})
 return v
})
let scene=-1,playing=!reduced.matches,visible=true,seeking=false,cinematic=false
let engine=engines[0], selected=0, output='', version=0, delay
let motion=0,timeRAF=0, active=[],jump=null,scrollFrame=0,from=0,to=0,blend=0
const surface=$('#surface'),pen=surface.getContext('2d')
const clamp=t=>Math.max(0,Math.min(1,t)),smooth=t=>clamp(t)**2*(3-2*clamp(t))
const shots=[45,48,51,78,81,129,132,135,150,153].map(n=>n/24)
plates[3].insertAdjacentHTML('beforeend','<div id="ammo" class="mono"><strong>30</strong> / 90</div>')
function updateTime(){
 const film=films[scene]
 if(!film)return
 if(scene===3)$('#ammo strong').textContent=30-shots.filter(t=>film.currentTime>=t).length
 if(!cinematic||seeking)return
 seek.max=film.duration||10
 seek.value=film.currentTime||0
 seek.style.setProperty('--pos',(seek.value/seek.max*100)+'%')
}
function clock(){
 cancelAnimationFrame(timeRAF)
 updateTime()
 if(running()&&(cinematic||scene===3))timeRAF=requestAnimationFrame(clock)
}
function running(){return visible&&playing&&!document.hidden&&!drawer.open&&!privacy.open&&!seeking}
function prepare(n,load){
 const v=films[n],file=phone.matches&&n===0?'portrait':sections[n].id
 if(v.dataset.file!==file){
  v.hidden=false;plates[n].classList.remove('still')
  v.dataset.file=file
  v.poster=asset(file+'.jpg')
  plates[n].style.backgroundImage='url("'+v.poster+'")'
  if(v.hasAttribute('src')){v.removeAttribute('src');v.load()}
 }
 if(load&&!v.hasAttribute('src')){v.src=asset(file+'.mp4');v.preload='auto'}
 return v
}
function sync(){
 const live=running()
 for(const [i,v] of films.entries()){
  if(live&&active.includes(i)){
   prepare(i,true)
   v.muted=true
   if(v.paused)v.play().catch(err=>{
    if(i===scene&&err.name==='NotAllowedError'&&running()){playing=false;sync()}
   })
  }else if(!v.paused)v.pause()
 }
 const toggle=$('#toggle')
 toggle.innerHTML=svg(playing?'pause':'play')
 toggle.setAttribute('aria-label',playing?'Pause':'Play')
 clock()
}
// Give each example its own controls. A press that starts in one scene can
// never be retargeted to the next prompt while scrolling or animating.
const actions=new Map()
const actionTemplate=$('#feature .actions')
for(const part of sections.filter(item=>item.title)){
 const group=actionTemplate.cloneNode(true)
 const primary=group.querySelector('.primary'),related=group.querySelector('.browse')
 primary.onclick=()=>byId(part.id)
 related.innerHTML=part.label+svg('diag')
 related.onclick=()=>byId(part.more)
 actions.set(part.id,group)
}
function choose(i){
 if(scene===i)return
 const part=sections[i]
 scene=i
 tabs.forEach((el,j)=>el.setAttribute('aria-pressed',String(i===j)))
 $('#down span').textContent=part.cue
 hero.dataset.stage=part.id
 hero.setAttribute('aria-label',tabs[i].getAttribute('aria-label')+' game example')
 $('#home').hidden=i!==0
 $('#feature').hidden=!part.title
 $('#menu').hidden=i!==4
 if(part.title){
  $('#category').textContent=part.type
  $('#title').textContent=part.title
  $('#explain').textContent=part.copy
  $('#feature .actions').replaceWith(actions.get(part.id))
 }
 if(!reduced.matches&&!cinematic&&visible){
  const box=i===0?$('#home'):i===4?$('#menu'):$('#feature')
  box.getAnimations().forEach(a=>a.cancel())
  box.animate([{opacity:0},{opacity:1}],{duration:350,easing:'ease-out'})
  const title=box.querySelector('h1,h2,.gameName')
  title.animate([{transform:'translateY(9px)'},{transform:'none'}],{duration:370,easing:'cubic-bezier(.2,.6,.25,1)'})
 }
 // Fetch posters for neighboring shots. Leave the video decoders idle until the transition starts.
 for(const k of [i-1,i,i+1])if(films[k])prepare(k,false)
 clock()
}
function waterline(){
 cancelAnimationFrame(motion)
 if(!(from===0&&to===1&&blend>0&&blend<1&&!reduced.matches)){
  plates[1].style.clipPath='';surface.hidden=true;return
 }
 surface.hidden=false
 const s=running()?performance.now()/1000:0
 const w=surface.width,h=surface.height,y=(1.083-1.166*blend)*h
 const edge=[]
 pen.clearRect(0,0,w,h)
 for(let i=0;i<=110;i++){
  const x=i/110,z=y+h*(.029*Math.sin(8*x+s*1.73+blend*3)+.012*Math.sin(20*x-s*1.5)+.006*Math.cos(42*x+s*2.5)+.002*Math.sin(140*x+s*3))
  edge.push([x*w,z])
 }
 plates[1].style.clipPath='polygon(0 100%,'+edge.map(([x,z])=>(x/w*100).toFixed(2)+'% '+(100*z/h).toFixed(2)+'%').join(',')+',100% 100%)'
 pen.beginPath()
 for(const [x,z] of edge)pen.lineTo(x,z)
 for(const [color,width] of [['#00506338',h*.057],['#09282c78',h*.022],['#4fb6bb99',h*.011],['#dffcffcf',1.7]]){
  pen.lineWidth=width;pen.strokeStyle=color;pen.stroke()
 }
 for(let j=0;j<132;j++){
  const [x,z]=edge[(j*31)%110],t=(j*.618+s*.34)%1, r=(.002+.008*((j*23)%29)/29)*h*(1-t*.6)
  const a=x+Math.sin(j+s)*7,b=z+h*.42*(1-t)**2
  pen.beginPath();pen.arc(a,b,r,0,Math.PI*2);pen.lineWidth=.75;pen.strokeStyle='rgba(157,222,223,'+t*.43+')';pen.stroke()
  pen.beginPath();pen.arc(a,b,r*.89,3.6,5.12);pen.strokeStyle='rgba(246,255,255,'+t*.72+')';pen.stroke()
 }
 if(running())motion=requestAnimationFrame(waterline)
}
function draw(a,b,t,direct=false){
 if(reduced.matches){a=b=t<.5?a:b;t=0}
 if(t===0)b=a
 if(t===1){a=b;t=0}
 const dive=a===0&&b===1
 from=a;to=b;blend=t
 const next=a===b?[a]:[a,b]
 const changed=next.join()!==active.join()
 if(changed)active=next
 for(const [i,p] of plates.entries()){
  if(i!==a&&i!==b){p.style.opacity='0';continue}
  p.style.zIndex=i===a?'1':'2'
  p.style.opacity=i===a||dive?'1':String(t)
  const k=i===a?t:1-t
  if(!k||reduced.matches||(dive&&i===1))p.style.transform='none'
  else if(dive)p.style.transform='translateY('+(-13*k)+'%) scale('+(1+k*.27)+')'
  else p.style.transform='scale('+(1+k*(direct ? .045 : .08))+')'
 }
 films[1].style.transform=dive?'translateY('+(6*(1-t))+'%) scale('+(1+.125*(1-t))+')':'none'
 choose(t<.5?a:b)
 waterline()
 if(changed)sync()
}
// Follow the scroll position without forcing the page to snap. Let a half-finished
// dissolve settle on the nearer example so its details stay legible at rest.
let settle=0,ease=0,lastFrame=0
function dissolve(a,b,target){
 cancelAnimationFrame(ease)
 if(reduced.matches||!visible||a===b||(from!==a&&from!==b)||(to!==a&&to!==b)){draw(a,b,target);return}
 let value=from===b?1:to===a?0:blend
 function approach(now){
  const dt=Math.min(48,Math.max(8,now-lastFrame))
  lastFrame=now
  value+=(target-value)*(1-Math.exp(-dt/72))
  if(Math.abs(value-target)<.004){draw(a,b,target);return}
  draw(a,b,value)
  ease=requestAnimationFrame(approach)
 }
 approach(performance.now())
}
function read(){
 scrollFrame=0
 if(jump||drawer.open||privacy.open)return
 const p=clamp(-$('#join').getBoundingClientRect().top/($('#join').offsetHeight-hero.offsetHeight))*4.3
 const a=Math.min(4,Math.floor(p)),b=Math.min(4,a+1)
 clearTimeout(settle);cancelAnimationFrame(ease)
 if(a===0){draw(0,1,smooth((p-.078)/.875));return}
 const t=smooth((p-a-.17)/.69)
 dissolve(a,b,t)
 if(t>0&&t<1&&!reduced.matches)settle=setTimeout(()=>dissolve(a,b,Math.round(t)),175)
}
function queue(){if(!scrollFrame)scrollFrame=requestAnimationFrame(read)}
function go(i){
 clearTimeout(settle);cancelAnimationFrame(ease)
 const prev=scene
 const destination=Math.round($('#join').offsetTop+($('#join').offsetHeight-hero.offsetHeight)*(i/4.3))
 window.scrollTo({top:destination,behavior:'instant'})
 cancelAnimationFrame(jump?.raf)
 if(reduced.matches||i===prev){jump=null;read();return}
 const start=from===0&&to===1?blend:prev===1?1:0
 const begin=performance.now()
 jump={raf:0}
 function tick(now){
  const t=clamp((now-begin)/(Math.abs(prev-i)===1&&Math.min(prev,i)===0?980:675))
  if(t===1||Math.abs(window.scrollY-destination)>3){jump=null;read();return}
  if(prev+i===1)draw(0,1,start+(i-start)*smooth(t))
  else draw(prev,i,smooth(t),true)
  jump.raf=requestAnimationFrame(tick)
 }
 tick(begin)
}
tabs.forEach((el,i)=>el.onclick=()=>go(i))
let pressedScene
$('#down').addEventListener('pointerdown',()=>{pressedScene=scene})
$('#down').onclick=event=>{
 const current=event.detail&&pressedScene!=null?pressedScene:scene
 pressedScene=null
 current===4?$('#prompts').scrollIntoView({behavior:reduced.matches?'instant':'smooth'}):go(current+1)
}
$('#toggle').onclick=()=>{playing=!playing;sync();waterline()}
function resize(){
 surface.width=Math.min(1600,hero.offsetWidth);surface.height=Math.min(1100,hero.offsetHeight)
 read()
}
window.addEventListener('resize',resize)
window.addEventListener('scroll',queue,{passive:true})
window.addEventListener('pageshow',queue)
document.addEventListener('visibilitychange',()=>{sync();waterline()})
privacy.addEventListener('close',()=>{sync();queue()})
$('#privacyBtn').addEventListener('click',sync)
new IntersectionObserver(([e])=>{visible=e.isIntersecting;sync();waterline()}).observe(hero)
reduced.addEventListener('change',()=>{playing=!reduced.matches;read();sync()})
phone.addEventListener('change',()=>{prepare(0,false);sync()})
function cinema(on){
 cinematic=on
 hero.classList.toggle('cinema',on)
 $('#expandFilm').innerHTML=svg(on?'collapse':'expand')
 $('#expandFilm').setAttribute('aria-label',on?'Show text':'Hide text and view animation')
 seek.hidden=!on
 $('#down').hidden=on
 clock()
}
$('#expandFilm').onclick=()=>cinema(!cinematic)
seek.addEventListener('pointerdown',()=>{seeking=true;sync()})
seek.addEventListener('input',()=>{
 const v=prepare(scene,true)
 if(v.readyState>=1)v.currentTime=Math.min(Number(seek.value),v.duration-.04)
 seek.style.setProperty('--pos',(seek.value/seek.max*100)+'%')
 updateTime()
})
function finishSeek(){if(seeking){seeking=false;sync()}}
for(const ev of ['pointerup','pointercancel','blur'])window.addEventListener(ev,finishSeek)
for(const a of all('a[href="#join"],header .brand'))a.onclick=e=>{
 e.preventDefault();cinema(false);go(0)
 if(a.hash==='#join')setTimeout(()=>{if(scene===0&&!$('#signup').hidden)$('#signup input[type=email]').focus({preventScroll:true})},reduced.matches?0:410)
}
let lastChoice
function menu(id,el){
 if(id!=='start')lastChoice=el
 all('#menu>div:not(.gameName)').forEach(panel=>panel.hidden=panel.id!==id)
 const focus=id==='start'?lastChoice:$('#'+id+' :is(button,input)')
 focus?.focus({preventScroll:true})
}
for(const el of all('[data-go]'))el.onclick=()=>menu(el.dataset.go,el)
$('#exposure').oninput=e=>{
 $('.range').style.filter='brightness('+e.target.value+'%)'
 e.target.style.setProperty('--pos',(e.target.value-70)*1.25+'%')
}
document.addEventListener('keydown',e=>{
 if(drawer.open||privacy.open||!visible||e.altKey||e.ctrlKey||e.metaKey)return
 if(e.key==='Escape'){if(cinematic)cinema(false);else if(scene===4&&$('#start').hidden)menu('start');return}
 if(e.target.closest('#menu')&&['ArrowDown','ArrowUp'].includes(e.key)){
  e.preventDefault()
  const options=all('#menu>div:not([hidden]) :is(button,input)')
  options[(options.indexOf(e.target)+(e.key==='ArrowDown'?1:-1)+options.length)%options.length].focus({preventScroll:true});return
 }
 if(e.target.matches('input,select,summary'))return
 if((e.key==='ArrowRight'||e.key==='ArrowLeft')&&!e.target.closest('#menu')){
  const pos=(scene+(e.key==='ArrowLeft'?4:1))%5
  go(pos);tabs[pos].focus({preventScroll:true})
 }
 if(e.key===' '&&!e.target.matches('a,button')){e.preventDefault();$('#toggle').click()}
})
resize()
function byId(id){
 const index=library.findIndex(entry=>entry.id===id)
 if(index>=0)openPrompt(index)
}
for(const el of all('[data-prompt]'))el.onclick=()=>byId(el.dataset.prompt)


const selectors=all('select')
for(const s of selectors){
 for(const e of engines)s.add(new Option(e,e))
 s.onchange=()=>{engine=s.value;document.dispatchEvent(new CustomEvent("enginechoice",{detail:engine}));selectors.forEach(x=>x.value=engine);if(drawer.open)write()}
}
function filter(type){
 all('[data-filter]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.filter===type)))
 $('#rows').replaceChildren()
 library.forEach((item,index)=>{
  if(type!=='All' && type!==item.type)return
  const b=document.createElement('button')
  b.className='entry'
  b.innerHTML='<span><strong>'+item.title+'</strong><span>'+item.summary+'</span></span>'+svg('diag')
  b.onclick=()=>openPrompt(index)
  $('#rows').append(b)
 })
}
all('[data-filter]').forEach(b=>b.onclick=()=>filter(b.dataset.filter))
filter('All')
function reset(){
 clearTimeout(delay)
 $('#status').textContent=engine+' · '+output.split(/\s+/).length+' words'
 $('#take').innerHTML=svg('copy')+'Copy prompt'
}
function write(){
 version++
 const item=library[selected]
 const extra=$('#extra')
 extra.hidden=!['foam','lantern'].includes(item.id)
 extra.replaceChildren()
 if(!extra.hidden){
  const clip=document.createElement('video')
  clip.poster=asset(item.id+'.jpg');clip.src=asset(item.id+'.mp4');clip.loop=clip.muted=clip.playsInline=clip.controls=true
  clip.preload='none';clip.autoplay=!reduced.matches;clip.setAttribute('aria-label',item.alt);extra.append(clip)
 }
 $('#kind').textContent=item.type
 $('#name').textContent=item.title
 const article=$('article')
 article.replaceChildren()
 output=build(item,engine).map(([label,p])=>{
  if(label){const h=document.createElement('h3');h.textContent=label;article.append(h)}
  const a=document.createElement('p');a.textContent=p;article.append(a)
  return (label?label.toUpperCase()+'\n':'')+p.trim()
 }).join('\n\n')
 article.scrollTop=0
 reset()
}
function openPrompt(n){
 clearTimeout(settle);cancelAnimationFrame(ease);cancelAnimationFrame(jump?.raf);jump=null
 selected=n
 write()
 drawer.showModal()
 sync()
}

$('#close').onclick=()=>drawer.close()
drawer.addEventListener('click',e=>{
 const r=drawer.getBoundingClientRect()
 if(e.target===drawer && (e.clientX<r.x||e.clientX>r.right))drawer.close()
})
drawer.addEventListener('close',()=>{version++;clearTimeout(delay);$('#extra').replaceChildren();sync();queue()})
$('#take').onclick=async()=>{
 const n=version
 let ok=false
 try{await navigator.clipboard.writeText(output);ok=true}
 catch{
  if(n!==version)return
  const a=document.createElement('textarea')
  a.style.cssText='position:fixed;top:0;left:0;opacity:0;pointer-events:none;font-size:16px'
  a.value=output;drawer.append(a);a.focus();a.select()
  try{ok=document.execCommand('copy')}catch{}
  a.remove();$('#take').focus()
 }
 if(n!==version)return
 if(ok){
  $('#status').textContent='Ready to paste'
  $('#take').innerHTML=svg('ok')+'Copied'
  clearTimeout(delay); delay=setTimeout(reset,2800)
 }else{
  const r=document.createRange();r.selectNodeContents($('article'))
  const s=window.getSelection();s.removeAllRanges();s.addRange(r)
  $('#status').textContent='Text selected. Use Copy on your device.'
 }
}

