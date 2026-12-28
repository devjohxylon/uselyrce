import './waitlist.js'
import {engines,library,build} from './prompts.js'
import {examples} from './more.js'
import {tasks} from './tasks.js'
library.splice(1,0,...tasks,...examples)
const $=s=>document.querySelector(s), all=s=>[...document.querySelectorAll(s)]
const hero=$('.hero'), track=$('.journey'), drawer=$('#drawer'),privacy=$('#privacy'),seek=$('#seek')
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
const phone=matchMedia('(max-width:740px) and (orientation:portrait), (max-aspect-ratio:4/5)')
const svg=name=>'<svg aria-hidden="true"><use href="#'+name+'"/></svg>'
const asset=name=>new URL(name,import.meta.url).href
const tabs=all('[data-scene]')
const groups=[
 [
  ['surf','Ocean','Surface','Scroll to dive','spray'],
  ['below','Diving','Beneath the buoy','Follow the chain','chain','The float pitches above you. Tension travels down the mooring, and trapped air rolls off the hull.','fade','Water transition'],
  ['reef','Kelp forest','The kelp bed','Prompt library','dive','A school parts around the mooring. Nearby fish react first, then the formation closes up beyond the chain.','kelp','Kelp motion']
 ],[
  ['rig','Construction','Crane physics','Inspect the hook','rig','Stop the trolley and the slab keeps moving. The length of cable you let out changes how long you wait for the next swing.','spotter','Co-op game idea'],
  ['hook','Rigging','Below the block','Follow the load','hook','The hook can turn before the load follows. Limit twist and maintain tension in both slings as the operator changes direction.','rig','Load swing'],
  ['deck','Placement','The final inch','Prompt library','landing','Bring the slab down across two supports. A corner touching first should tip the load, not complete the lift.','spotter','Co-op game idea']
 ],[
  ['pvp','PvP','Peeking from cover','Aim down sights','pvp','Edge past a container without pushing the camera through steel. The muzzle needs a clear path before a shot can leave the barrel.','recoil','Recoil control'],
  ['optic','Optic','Sight recovery','See the lanes','recoil','Track the opposing player through a burst. Camera kick settles independently so the player keeps control of the aim.','pvp','Corner clearance'],
  ['flank','Lane design','A second route','Prompt library','flank','Read the same fight from above. One lane gives a clear view across the yard. The other trades a longer run for cover.','pvp','Corner clearance']
 ],[
  ['harbor','Main menu','Harbor','View dispatch','harbor'],
  ['harbor','Dispatch','Dispatch','Open settings','dispatch'],
  ['harbor','Settings','Settings','Prompt library','settings']
 ]]
const metric=(kind,item)=>document.dispatchEvent(new CustomEvent('chapterMetric',{detail:{kind,item}}))
const clamp=v=>Math.max(0,Math.min(1,v)),smooth=t=>clamp(t)**2*(3-2*clamp(t))
const shots=[45,48,51,78,81,129,132,135,150,153].map(n=>n/24)
let group=0,chapter=0,before=false,playing=!reduced.matches,cinematic=false,visible=true,seeking=false,scrollFrame=0
let engine=engines[0], selected=0, output='', version=0, delay,firstDraft=false
let current,outgoing,transition=0,clockFrame=0,job=0,accepted=-1,menuStill=false,viewTimer
const clips=new Map(),canvas=$('#surface'),ctx=canvas.getContext('2d')
const part=()=>groups[group][chapter]
function filename(file){
 if(file!=='surf')return file
 return phone.matches?(before?'portrait':'swell'):(before?'ocean':'surf')
}
function getClip(file){
 if(clips.has(file))return clips.get(file)
 const p=document.createElement('div'),v=document.createElement('video')
 p.className='plate '+file
 p.style.backgroundImage='url("'+asset(file+'.jpg')+'")'
 v.muted=v.defaultMuted=v.playsInline=v.loop=true
 v.preload='none';v.poster=asset(file+'.jpg')
 p.append(v)
 v.addEventListener('seeked',()=>{if(current?.v===v&&!seeking)time()})
 if(file==='pvp'||file==='optic')p.insertAdjacentHTML('beforeend','<div class="ammo mono"><strong>30</strong> / 90</div>')
 $('#media').insertBefore(p,canvas)
 const res={p,v,file,duration:['surf','swell','ocean','portrait','below','reef'].includes(file)?10:8}
 clips.set(file,res)
 v.addEventListener('error',()=>{
  if(['ocean','portrait'].includes(file)&&v.src.endsWith('.mp4')){v.src=asset(file+'.webm');sync();return}
  if(v.error){p.classList.add('still');v.hidden=true}
 })
 return res
}
function startClip(c,reference){
 const v=c.v
 if(!v.hasAttribute('src'))v.src=asset(c.file+'.mp4')
 v.preload='auto'
 if(c.duration===10&&reference?.duration===10){
  const align=()=>{
   if(current!==c)return
   const t=reference.v.currentTime||0
   if(Math.abs(t-v.currentTime)>(playing ? .08 : .001)&&Number.isFinite(v.duration))v.currentTime=t%v.duration
  }
  if(v.readyState)align();else v.addEventListener('loadedmetadata',align,{once:true})
 }
}
function running(){return visible&&playing&&!document.hidden&&!drawer.open&&!privacy.open&&!seeking&&!(group===3&&menuStill)}
function time(){
 cancelAnimationFrame(clockFrame)
 if(!current)return
 const v=current.v
 if(!seeking&&cinematic){seek.max=v.duration||current.duration;seek.value=v.currentTime||0;seek.style.setProperty('--pos',100*seek.value/seek.max+'%')}
 const ammo=current.p.querySelector('strong')
 if(ammo)ammo.textContent=30-shots.filter(t=>v.currentTime>=t).length
 if((cinematic||ammo)&&running())clockFrame=requestAnimationFrame(time)
}
function sync(){
 const live=running()
 for(const c of clips.values()){
  if(live&&(c===current||c===outgoing)){
   if(!c.v.hasAttribute('src'))startClip(c)
   if(c.v.paused&&!c.v.hidden)c.v.play().catch(error=>{
    if(c===current&&error.name==='NotAllowedError'&&running()){playing=false;sync()}
   })
  }else c.v.pause()
 }
 const state=playing&&!(group===3&&menuStill)
 $('#toggle').innerHTML=svg(state?'pause':'play')
 $('#toggle').setAttribute('aria-label',state?'Pause':'Play')
 time()
}
// The same curve clips the underwater film and scatters the crest reflection.
function waterline(under,t,now){
 const w=canvas.width,h=canvas.height,y=h*(1.065-t*1.13),s=now/1000
 const curve=[]
 ctx.clearRect(0,0,w,h);canvas.hidden=false
 ctx.beginPath()
 for(let i=0;i<=120;i++){
  const u=i/120,z=y+h*(.024*Math.sin(7*u+s*2)+.011*Math.cos(23*u-s*1.4)+.004*Math.sin(52*u+s*3)+.0017*Math.sin(166*u+s))
  ctx.lineTo(u*w,z);curve.push((u*100).toFixed(2)+'% '+(100*z/h).toFixed(2)+'%')
 }
 under.style.clipPath='polygon(0 100%,'+curve.join(',')+',100% 100%)'
 for(const [color,size] of [['#0d252d55',.041],['#1c333b88',.018],['#708e9388',.008],['#e7f9f9bd',.0016]]){
  ctx.lineWidth=h*size;ctx.strokeStyle=color;ctx.stroke()
 }
 for(let j=0;j<98;j++){
  const u=(j*.618)%1,r=(.001+.006*((j*23)%29)/29)*h
  const a=u*w+Math.sin(j+s)*9,b=y+h*(.06+.38*((j*.279+1-t)%1)**2)
  ctx.beginPath();ctx.arc(a,b,r,0,6.29);ctx.lineWidth=.7;ctx.strokeStyle='#eaffff48';ctx.stroke()
  ctx.beginPath();ctx.arc(a,b,r,3.8,5.24);ctx.strokeStyle='#fff9';ctx.stroke()
 }
}
function endFade(){
 cancelAnimationFrame(transition);transition=0;canvas.hidden=true
 for(const c of clips.values()){
  c.p.style.opacity=c===current?'1':'0'
  c.p.style.zIndex=c===current?'2':'0'
  c.p.style.clipPath='';c.p.style.transform=''
 }
 outgoing=null
 sync()
}
function showFilm(file){
 const next=getClip(filename(file))
 if(next===current){sync();return}
 const old=current
 endFade()
 current=next;outgoing=old
 // A paused comparison must seek the other pass to the same wave crest.
 if((playing&&!reduced.matches)||(old?.v.readyState>=1&&old.duration===10&&next.duration===10))startClip(next,old)
 if(!old||reduced.matches||!visible||menuStill&&group===3){endFade();return}
 const above=f=>['surf','ocean','swell','portrait'].includes(f)
 const diving=above(old.file)&&file==='below',rising=above(next.file)&&old.file==='below'
 next.p.style.zIndex=rising?'1':'2';old.p.style.zIndex=rising?'2':'1'
 const begin=performance.now(),duration=diving||rising?1040:above(old.file)&&above(next.file)?245:675
 sync()
 function animate(now){
  const t=smooth((now-begin)/duration)
  if(t>=1){endFade();return}
  if(diving||rising){
   const depth=rising?1-t:t
   next.p.style.opacity='1'
   const top=(rising?next:old).p
   top.style.transform='translateY('+(-9*depth)+'%) scale('+(1+.19*depth)+')'
   waterline((rising?old:next).p,depth,now)
  }else{
   next.p.style.opacity=String(t)
   if(duration>300)next.p.style.transform='scale('+(1+.043*(1-t))+')'
  }
  transition=requestAnimationFrame(animate)
 }
 animate(begin)
}
function action(label,id,cls){
 const btn=document.createElement('button')
 btn.className=cls;btn.innerHTML=label+svg('diag')
 btn.onclick=()=>byId(id)
 return btn
}
function present(){
 const [file,kind,title,cue,id,desc,more,label]=part()
 const home=group===0&&chapter===0,port=group===3
 hero.dataset.stage=['ocean','rig','pvp','harbor'][group]
 hero.dataset.chapter=chapter
 hero.setAttribute('aria-label',kind+' example')
 $('#home').hidden=!home;$('#feature').hidden=home||port
 $('#port').hidden=!port;$('#chart').hidden=!(port&&chapter===1)
 $('.compare').hidden=!home
 if(!port&&!home){
  const f=$('#feature')
  f.innerHTML='<span id="category" class="mono">'+kind+'</span><h2 id="title">'+title+'</h2><p>'+desc+'</p><div class="actions"></div>'
  f.querySelector('.actions').append(action('Get this prompt',id,'primary'),action(label,more,'browse'))
 }
 if(port){
  all('.dockContent').forEach((el,i)=>el.hidden=i!==chapter)
  $('#portPrompt').innerHTML=['Get the menu prompt','Get the dispatch prompt','Get the settings prompt'][chapter]+svg('diag')
  $('#portPrompt').onclick=()=>byId(id)
 }
 const box=port?all('.dockContent')[chapter]:home?$('#home'):$('#feature')
 if(!reduced.matches&&!menuStill&&visible){
  box.getAnimations().forEach(a=>a.cancel())
  box.animate({opacity:[.12,1]},{duration:365,easing:'ease-out'})
 }
 tabs.forEach((b,i)=>b.setAttribute('aria-pressed',i===group))
 $('#down span').textContent=cue
 $('#chapters').replaceChildren(...groups[group].map((info,i)=>{
  const b=document.createElement('button')
  b.setAttribute('aria-label','Chapter '+(i+1)+' · '+info[2])
  b.setAttribute('aria-current',String(i===chapter));b.title=info[2]
  b.onclick=()=>moveTo(i)
  return b
 }))
 showFilm(file)
 const next=groups[group][chapter+1]
 if(next)getClip(filename(next[0]))
 clearTimeout(viewTimer)
 if(visible)viewTimer=setTimeout(()=>{if(visible&&!document.hidden)metric('play',kind)},800)
}
// Only explicit track selection changes the game. Scrolling can change its chapter.
function progress(){
 return clamp(-track.getBoundingClientRect().top/Math.max(1,track.offsetHeight-hero.offsetHeight))*2.34
}
function read(){
 scrollFrame=0
 if(drawer.open||privacy.open)return
 const p=progress()
 const target=p>1.52?2:p>.53?1:0
 if(target!==chapter&&Math.abs(p-(Math.min(target,chapter)+.52))>.05){
  chapter=target;present()
 }
}
function queue(){if(!scrollFrame)scrollFrame=requestAnimationFrame(read)}
function moveTo(n,which=group){
 group=which;chapter=n
 const top=scrollY+track.getBoundingClientRect().top+(track.offsetHeight-hero.offsetHeight)*n/2.34
 window.scrollTo({top:Math.round(top),behavior:'instant'})
 present()
}
tabs.forEach((b,i)=>b.onclick=()=>moveTo(0,i))
$('#down').onclick=()=>chapter<2?moveTo(chapter+1):$('#prompts').scrollIntoView({behavior:reduced.matches?'instant':'smooth'})
function resize(){
 canvas.width=Math.min(1550,hero.offsetWidth);canvas.height=Math.min(1100,hero.offsetHeight);queue()
}
function compare(plain){
 before=plain
 $('#plain').setAttribute('aria-pressed',String(plain));$('#enhanced').setAttribute('aria-pressed',String(!plain))
 if(!group&&!chapter)showFilm('surf')
}
$('#plain').onclick=()=>compare(true)
$('#enhanced').onclick=()=>compare(false)
function togglePlay(){
 if(group===3&&menuStill){$('#still').checked=false;adjust();playing=true}
 else playing=!playing
 if(!playing&&transition)endFade()
 sync()
}
$('#toggle').onclick=togglePlay
function cinema(on){
 cinematic=on;hero.classList.toggle('cinema',on)
 $('#expandFilm').innerHTML=svg(on?'collapse':'expand')
 $('#expandFilm').setAttribute('aria-label',on?'Show text':'Hide text and view animation')
 seek.hidden=!on;$('#down').hidden=on;time()
}
$('#expandFilm').onclick=()=>cinema(!cinematic)
seek.addEventListener('pointerdown',()=>{seeking=true;sync()})
seek.oninput=()=>{
 const v=current.v
 if(!v.hasAttribute('src'))startClip(current)
 const value=Number(seek.value)
 const seekTo=()=>{if(current.v===v&&Number.isFinite(v.duration))v.currentTime=Math.min(value,v.duration-.05)}
 if(v.readyState)seekTo();else v.addEventListener('loadedmetadata',seekTo,{once:true})
 seek.style.setProperty('--pos',seek.value/seek.max*100+'%')
}
function finish(){if(seeking){seeking=false;sync()}}
for(const event of ['pointerup','pointercancel','blur'])window.addEventListener(event,finish)
window.addEventListener('resize',resize)
window.addEventListener('scroll',queue,{passive:true})
window.addEventListener('pageshow',queue)
document.addEventListener('visibilitychange',sync)
privacy.addEventListener('close',()=>{sync();queue()})
$('#privacyBtn').addEventListener('click',sync)
new IntersectionObserver(([e])=>{visible=e.isIntersecting;sync()}).observe(hero)
reduced.addEventListener('change',()=>{playing=!reduced.matches;endFade()})
phone.addEventListener('change',()=>showFilm(part()[0]))
for(const a of all('a[href="#join"],header .brand'))a.onclick=e=>{
 e.preventDefault();cinema(false);moveTo(0,0)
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
document.addEventListener('keydown',e=>{
 if(drawer.open||privacy.open||!visible||e.altKey||e.ctrlKey||e.metaKey)return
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
function byId(id){const n=library.findIndex(x=>x.id===id);if(n>=0)openPrompt(n)}
for(const el of all('[data-prompt]'))el.onclick=()=>byId(el.dataset.prompt)
pick(0);resize();adjust(false);present()


const simple={
 ocean:'Make the buoy move with the waves.',spray:'Add splashes around the buoy when a wave hits it.',chain:'Make the chain under the buoy look like it is moving underwater.',
 dive:'Add a school of fish underwater.',kelp:'Make the kelp sway in the water.',hook:'Make the crane hook swing realistically.',rig:'Make the crane swing a load.',landing:'Let the player lower a slab into place.',
 pvp:'Fix the camera clipping through cover.',recoil:'Add recoil when the player fires.',flank:'Add a flanking route to this map.',harbor:'Make a harbor game menu.',dispatch:'Let me choose a job from a map.',settings:'Add settings to the menu.',
 foam:'Add whitecaps to the ocean.',lantern:'Make the signal light blink.',spotter:'Make a co-op construction game.',fade:'Make the scenes fade smoothly.',
 'Camera jitter':'Fix the shaky camera.', 'Missed jump inputs':'Make jumping more responsive.', 'Enemy search behavior':'Make the enemies smarter.', 'Salvage in heavy seas':'Make a game where you salvage lost cargo.', 'The moving blind spot':'Make a stealth game in a train yard.'
}
$('#beforeText').onclick=()=>{firstDraft=true;write()}
$('#afterText').onclick=()=>{firstDraft=false;write()}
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
 $('#beforeText').setAttribute('aria-pressed',String(firstDraft))
 $('#afterText').setAttribute('aria-pressed',String(!firstDraft))
 const contents=firstDraft?[['',simple[item.id]||simple[item.title]||item.summary+' Use '+engine+'.']]:build(item,engine)
 output=contents.map(([label,p])=>{
  if(label){const h=document.createElement('h3');h.textContent=label;article.append(h)}
  const a=document.createElement('p');a.textContent=p;article.append(a)
  return (label?label.toUpperCase()+'\n':'')+p.trim()
 }).join('\n\n')
 article.scrollTop=0
 reset()
}
function openPrompt(n){
 if(transition)endFade()
 firstDraft=before&&group===0&&chapter===0&&library[n].id==='spray'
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
  const item=library[selected]
  metric('copy',groups.flat().find(g=>g[4]===item.id)?.[1]||(item.type==='Game idea'?'Game idea':'Other'))
  $('#status').textContent='Ready to paste'
  $('#take').innerHTML=svg('ok')+'Copied'
  clearTimeout(delay); delay=setTimeout(reset,2800)
 }else{
  const r=document.createRange();r.selectNodeContents($('article'))
  const s=window.getSelection();s.removeAllRanges();s.addRange(r)
  $('#status').textContent='Text selected. Use Copy on your device.'
 }
}


